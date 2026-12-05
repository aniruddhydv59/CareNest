import {
  BadRequestException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import type { Readable } from 'stream';
import type { DocumentStoragePort } from '@/infrastructure/integrations/ports/document-storage.port';

export interface DocumentDownloadPayload {
  stream?: Readable;
  filePath?: string;
  fileName: string;
  mimeType: string;
}

/**
 * Resolves a readable stream (GridFS) or filesystem path (Local) from the active DocumentStoragePort.
 */
export async function resolveStorageDownloadPayload(
  storageAdapter: DocumentStoragePort | undefined,
  storageKey: string,
  fileName: string,
  mimeType: string,
): Promise<DocumentDownloadPayload> {
  if (!storageAdapter) {
    throw new BadRequestException('Document storage adapter is not configured');
  }

  if (typeof storageAdapter.openDownloadStream === 'function') {
    const stream = await storageAdapter.openDownloadStream(storageKey);
    if (!stream) {
      throw new NotFoundException('File not found in GridFS storage');
    }
    return { stream, fileName, mimeType };
  }

  if (typeof storageAdapter.getFilePath === 'function') {
    const fullPath = storageAdapter.getFilePath(storageKey);
    if (!fullPath) {
      throw new NotFoundException('Physical file not found in storage');
    }
    return { filePath: fullPath, fileName, mimeType };
  }

  throw new BadRequestException(
    'Direct streaming not supported on configured storage provider',
  );
}

/**
 * Writes safe download headers and streams either a GridFS stream or local disk file to Express Response.
 */
export function sendDocumentDownloadResponse(
  res: Response,
  payload: DocumentDownloadPayload,
): void {
  const safeFileName = (payload.fileName || 'document').replace(/["\r\n\\]/g, '_');
  res.setHeader('Content-Type', payload.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (payload.stream) {
    payload.stream.on('error', () => {
      if (!res.headersSent) {
        res.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'Unable to stream document from storage',
        });
      } else {
        res.end();
      }
    });
    payload.stream.pipe(res);
    return;
  }

  if (payload.filePath) {
    res.sendFile(payload.filePath);
  }
}
