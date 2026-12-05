/// <reference types="node" />
import type { Readable } from 'stream';

export interface UploadFileInput {
  fileBuffer: Buffer;
  originalFileName: string;
  mimeType: 'application/pdf' | 'image/jpeg' | 'image/png';
  fileSizeBytes: number;
  userId: string;
}

export interface StoredFileResult {
  storageKey: string;
  sha256: string;
}

export interface DocumentStoragePort {
  /**
   * Uploads a file buffer to private storage (S3 bucket, GridFS, or local).
   */
  upload(input: UploadFileInput): Promise<StoredFileResult>;

  /**
   * Generates a temporary, short-lived signed URL or download stream for authorized users.
   */
  getSignedDownloadUrl(storageKey: string, expiresInSeconds?: number): Promise<string>;

  /**
   * Opens a readable binary stream for authorized downloads (e.g. GridFS).
   */
  openDownloadStream?(storageKey: string): Promise<Readable | null>;

  /**
   * Resolves a local filesystem path when backed by local disk storage.
   */
  getFilePath?(storageKey: string): string | null;

  /**
   * Removes a file from storage upon soft-delete or purge.
   */
  delete(storageKey: string): Promise<boolean>;
}

export const DOCUMENT_STORAGE_PORT = Symbol('DOCUMENT_STORAGE_PORT');
