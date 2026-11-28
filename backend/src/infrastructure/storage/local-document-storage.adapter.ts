import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import {
  DocumentStoragePort,
  UploadFileInput,
  StoredFileResult,
} from '@/infrastructure/integrations/ports/document-storage.port';

@Injectable()
export class LocalDocumentStorageAdapter implements DocumentStoragePort {
  private readonly logger = new Logger(LocalDocumentStorageAdapter.name);
  private readonly baseUploadDir: string;

  constructor() {
    this.baseUploadDir = path.resolve(
      process.env.STORAGE_LOCAL_DIR || './uploads',
      'private-documents',
    );
    if (!fs.existsSync(this.baseUploadDir)) {
      fs.mkdirSync(this.baseUploadDir, { recursive: true });
    }
  }

  /**
   * Verifies magic bytes of the file buffer to prevent extension-spoofing attacks.
   */
  private verifyMagicBytes(
    buffer: Buffer,
    declaredMime: 'application/pdf' | 'image/jpeg' | 'image/png',
  ): boolean {
    if (!buffer || buffer.length < 4) return false;

    // PDF Magic Bytes: %PDF- (0x25 0x50 0x44 0x46)
    if (declaredMime === 'application/pdf') {
      return (
        buffer[0] === 0x25 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x44 &&
        buffer[3] === 0x46
      );
    }

    // JPEG Magic Bytes: 0xFF 0xD8 0xFF
    if (declaredMime === 'image/jpeg') {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }

    // PNG Magic Bytes: 0x89 0x50 0x4E 0x47 0x0D 0x0A 0x1A 0x0A
    if (declaredMime === 'image/png') {
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    }

    return false;
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    if (input.fileSizeBytes > 5 * 1024 * 1024) {
      throw new BadRequestException('File exceeds maximum allowed size of 5 MB');
    }

    const isValidMagic = this.verifyMagicBytes(input.fileBuffer, input.mimeType);
    if (!isValidMagic) {
      throw new BadRequestException(
        `File magic-byte signature does not match declared MIME type '${input.mimeType}'. File rejected for security.`,
      );
    }

    const sha256 = crypto
      .createHash('sha256')
      .update(input.fileBuffer)
      .digest('hex');

    const ext =
      input.mimeType === 'application/pdf'
        ? '.pdf'
        : input.mimeType === 'image/jpeg'
          ? '.jpg'
          : '.png';

    const storageKey = `doc_${input.userId}_${Date.now()}_${crypto.randomBytes(8).toString('hex')}${ext}`;
    const targetFilePath = path.join(this.baseUploadDir, storageKey);

    fs.writeFileSync(targetFilePath, input.fileBuffer);
    this.logger.log(`[SECURE_STORAGE] File stored under private key: ${storageKey}`);

    return { storageKey, sha256 };
  }

  async getSignedDownloadUrl(
    storageKey: string,
    _expiresInSeconds = 300,
  ): Promise<string> {
    // In local dev adapter, return the local secure stream route
    return `/api/v1/citizen/documents/${encodeURIComponent(storageKey)}/stream`;
  }

  getFilePath(storageKey: string): string | null {
    const safeKey = path.basename(storageKey); // prevent path traversal
    const fullPath = path.join(this.baseUploadDir, safeKey);
    return fs.existsSync(fullPath) ? fullPath : null;
  }

  async delete(storageKey: string): Promise<boolean> {
    const safeKey = path.basename(storageKey);
    const fullPath = path.join(this.baseUploadDir, safeKey);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
    return false;
  }
}
