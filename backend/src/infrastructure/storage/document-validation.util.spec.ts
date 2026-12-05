import { BadRequestException } from '@nestjs/common';
import {
  MAX_DOCUMENT_FILE_SIZE_BYTES,
  validateDocumentBufferAndHash,
} from './document-validation.util';

describe('document-validation.util', () => {
  it('accepts a valid PDF under 2 MB and returns sha256', () => {
    const buffer = Buffer.from('%PDF-1.4 valid content');
    const hash = validateDocumentBufferAndHash({
      fileBuffer: buffer,
      originalFileName: 'aadhaar.pdf',
      mimeType: 'application/pdf',
      fileSizeBytes: buffer.length,
      userId: 'user_1',
    });

    expect(hash).toHaveLength(64);
  });

  it('rejects files larger than 2 MB', () => {
    const buffer = Buffer.from('%PDF-1.4 oversized');
    expect(() =>
      validateDocumentBufferAndHash({
        fileBuffer: buffer,
        originalFileName: 'big.pdf',
        mimeType: 'application/pdf',
        fileSizeBytes: MAX_DOCUMENT_FILE_SIZE_BYTES + 1,
        userId: 'user_1',
      }),
    ).toThrow(BadRequestException);
  });

  it('rejects spoofed MIME types whose magic bytes do not match', () => {
    const exeBuffer = Buffer.from('MZ executable payload');
    expect(() =>
      validateDocumentBufferAndHash({
        fileBuffer: exeBuffer,
        originalFileName: 'fake.pdf',
        mimeType: 'application/pdf',
        fileSizeBytes: exeBuffer.length,
        userId: 'user_1',
      }),
    ).toThrow(BadRequestException);
  });
});
