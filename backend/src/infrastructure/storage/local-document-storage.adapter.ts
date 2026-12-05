import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import {
  DocumentStoragePort,
  UploadFileInput,
  StoredFileResult,
} from '@/infrastructure/integrations/ports/document-storage.port';
import { validateDocumentBufferAndHash } from './document-validation.util';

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

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    const sha256 = validateDocumentBufferAndHash(input);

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
