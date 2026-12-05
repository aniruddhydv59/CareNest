import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, mongo } from 'mongoose';
import * as crypto from 'crypto';
import type { Readable } from 'stream';
import {
  DocumentStoragePort,
  StoredFileResult,
  UploadFileInput,
} from '@/infrastructure/integrations/ports/document-storage.port';
import { validateDocumentBufferAndHash } from './document-validation.util';

@Injectable()
export class GridFsDocumentStorageAdapter implements DocumentStoragePort {
  private readonly logger = new Logger(GridFsDocumentStorageAdapter.name);
  private readonly bucketName = 'citizen_documents';

  constructor(
    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  private getBucket(): mongo.GridFSBucket {
    if (!this.connection.db) {
      throw new InternalServerErrorException(
        'Database connection is not ready for GridFS document storage',
      );
    }
    return new mongo.GridFSBucket(this.connection.db, {
      bucketName: this.bucketName,
    });
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    const sha256 = validateDocumentBufferAndHash(input);
    const bucket = this.getBucket();

    const ext =
      input.mimeType === 'application/pdf'
        ? '.pdf'
        : input.mimeType === 'image/jpeg'
          ? '.jpg'
          : '.png';

    const storedFilename = `doc_${input.userId}_${Date.now()}_${crypto.randomBytes(8).toString('hex')}${ext}`;

    const storageKey = await new Promise<string>((resolve, reject) => {
      const uploadStream = bucket.openUploadStream(storedFilename, {
        metadata: {
          userId: input.userId,
          originalFileName: input.originalFileName,
          mimeType: input.mimeType,
          fileSizeBytes: input.fileSizeBytes,
          sha256,
        },
      });

      uploadStream.on('error', (err) => reject(err));
      uploadStream.on('finish', () => {
        resolve(uploadStream.id.toString());
      });

      uploadStream.end(input.fileBuffer);
    });

    this.logger.log(`[GRIDFS_STORAGE] File stored in MongoDB GridFS: ${storageKey}`);
    return { storageKey, sha256 };
  }

  async getSignedDownloadUrl(
    storageKey: string,
    _expiresInSeconds = 300,
  ): Promise<string> {
    return `/api/v1/citizen/documents/${encodeURIComponent(storageKey)}/stream`;
  }

  async openDownloadStream(storageKey: string): Promise<Readable | null> {
    if (!mongo.ObjectId.isValid(storageKey)) {
      return null;
    }

    const bucket = this.getBucket();
    const fileId = new mongo.ObjectId(storageKey);
    const files = await bucket.find({ _id: fileId }).limit(1).toArray();
    if (files.length === 0) {
      return null;
    }

    return bucket.openDownloadStream(fileId);
  }

  async delete(storageKey: string): Promise<boolean> {
    if (!mongo.ObjectId.isValid(storageKey)) {
      return false;
    }

    const bucket = this.getBucket();
    try {
      await bucket.delete(new mongo.ObjectId(storageKey));
      return true;
    } catch {
      return false;
    }
  }
}
