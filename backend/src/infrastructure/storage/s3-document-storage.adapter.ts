import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { mongo } from 'mongoose';
import * as crypto from 'crypto';
import type { Readable } from 'stream';
import {
  DocumentStoragePort,
  StoredFileResult,
  UploadFileInput,
} from '@/infrastructure/integrations/ports/document-storage.port';
import { validateDocumentBufferAndHash } from './document-validation.util';
import { GridFsDocumentStorageAdapter } from './gridfs-document-storage.adapter';

/**
 * S3-compatible document storage adapter (supports Supabase Storage, Cloudflare R2, and AWS S3).
 * Falls back to MongoDB GridFS for legacy 24-hex ObjectId keys and when S3 credentials are absent.
 */
@Injectable()
export class S3DocumentStorageAdapter implements DocumentStoragePort {
  private readonly logger = new Logger(S3DocumentStorageAdapter.name);
  private readonly client: S3Client | null;
  private readonly bucket: string | null;

  constructor(
    private readonly configService: ConfigService,
    private readonly gridFsAdapter: GridFsDocumentStorageAdapter,
  ) {
    const endpoint = this.configService.get<string>('S3_ENDPOINT')?.trim();
    const region = this.configService.get<string>('S3_REGION')?.trim() || 'ap-south-1';
    const bucket = this.configService.get<string>('S3_BUCKET')?.trim();
    const accessKeyId = this.configService.get<string>('S3_ACCESS_KEY_ID')?.trim();
    const secretAccessKey = this.configService.get<string>('S3_SECRET_ACCESS_KEY')?.trim();
    const forcePathStyle =
      this.configService.get<string>('S3_FORCE_PATH_STYLE')?.trim().toLowerCase() !== 'false';

    if (bucket && accessKeyId && secretAccessKey) {
      this.bucket = bucket;
      this.client = new S3Client({
        region,
        ...(endpoint ? { endpoint } : {}),
        forcePathStyle,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.logger.log(
        `[S3_STORAGE] Initialized S3-compatible storage (bucket: ${bucket}, region: ${region})`,
      );
    } else {
      this.bucket = null;
      this.client = null;
      this.logger.warn(
        '[S3_STORAGE] S3 credentials not configured; falling back to MongoDB GridFS.',
      );
    }
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    if (!this.client || !this.bucket) {
      return this.gridFsAdapter.upload(input);
    }

    const sha256 = validateDocumentBufferAndHash(input);
    const ext =
      input.mimeType === 'application/pdf'
        ? '.pdf'
        : input.mimeType === 'image/jpeg'
          ? '.jpg'
          : '.png';

    const storageKey = `documents/${input.userId}/${Date.now()}_${crypto.randomBytes(8).toString('hex')}${ext}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: input.fileBuffer,
        ContentType: input.mimeType,
        Metadata: {
          userid: input.userId,
          sha256,
        },
      }),
    );

    this.logger.log(`[S3_STORAGE] Uploaded object: ${storageKey}`);
    return { storageKey, sha256 };
  }

  async getSignedDownloadUrl(
    storageKey: string,
    _expiresInSeconds = 300,
  ): Promise<string> {
    return `/api/v1/citizen/documents/${encodeURIComponent(storageKey)}/stream`;
  }

  async openDownloadStream(storageKey: string): Promise<Readable | null> {
    if (mongo.ObjectId.isValid(storageKey)) {
      return this.gridFsAdapter.openDownloadStream(storageKey);
    }

    if (!this.client || !this.bucket) {
      return null;
    }

    try {
      const response = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucket,
          Key: storageKey,
        }),
      );
      return (response.Body as Readable) ?? null;
    } catch (error) {
      this.logger.warn(`[S3_STORAGE] Failed to read ${storageKey}: ${(error as Error).message}`);
      return null;
    }
  }

  async delete(storageKey: string): Promise<boolean> {
    if (mongo.ObjectId.isValid(storageKey)) {
      return this.gridFsAdapter.delete(storageKey);
    }

    if (!this.client || !this.bucket) {
      return false;
    }

    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: storageKey,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }
}
