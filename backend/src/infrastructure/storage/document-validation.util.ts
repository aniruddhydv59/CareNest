import { BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import type { UploadFileInput } from '@/infrastructure/integrations/ports/document-storage.port';

export const MAX_DOCUMENT_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Verifies magic bytes of a file buffer to prevent extension/MIME spoofing attacks.
 */
export function verifyDocumentMagicBytes(
  buffer: Buffer,
  declaredMime: 'application/pdf' | 'image/jpeg' | 'image/png',
): boolean {
  if (!buffer || buffer.length < 4) return false;

  if (declaredMime === 'application/pdf') {
    return (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46
    );
  }

  if (declaredMime === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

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

/**
 * Validates size (<= 2 MB) and magic bytes, then computes SHA-256 digest.
 */
export function validateDocumentBufferAndHash(input: UploadFileInput): string {
  if (input.fileSizeBytes > MAX_DOCUMENT_FILE_SIZE_BYTES) {
    throw new BadRequestException('File exceeds maximum allowed size of 2 MB');
  }

  const isValidMagic = verifyDocumentMagicBytes(input.fileBuffer, input.mimeType);
  if (!isValidMagic) {
    throw new BadRequestException(
      `File magic-byte signature does not match declared MIME type '${input.mimeType}'. File rejected for security.`,
    );
  }

  return crypto.createHash('sha256').update(input.fileBuffer).digest('hex');
}
