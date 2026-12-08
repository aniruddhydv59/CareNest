import compression = require('compression');
import type { Request, RequestHandler, Response } from 'express';

const DEFAULT_COMPRESSION_THRESHOLD_BYTES = 1024;

const ALREADY_COMPRESSED_MIME_PREFIXES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'video/',
  'audio/',
  'font/woff',
  'font/woff2',
  'application/pdf',
  'application/zip',
  'application/gzip',
  'application/x-gzip',
  'application/x-brotli',
  'application/x-bzip2',
  'application/x-7z-compressed',
  'application/x-rar-compressed',
  'application/octet-stream',
];

function getNormalizedContentType(res: Response): string {
  const raw = res.getHeader('Content-Type');
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.split(';')[0].trim().toLowerCase();
}

/**
 * Filter callback for Express compression middleware.
 * Compresses JSON and text responses while skipping pre-compressed payloads
 * and binary/media MIME types to avoid double-compression.
 */
export function shouldCompressResponse(req: Request, res: Response): boolean {
  if (req.headers['x-no-compression']) {
    return false;
  }

  if (res.getHeader('Content-Encoding')) {
    return false;
  }

  const contentType = getNormalizedContentType(res);
  if (
    contentType &&
    ALREADY_COMPRESSED_MIME_PREFIXES.some((prefix) => contentType.startsWith(prefix))
  ) {
    return false;
  }

  return compression.filter(req, res);
}

/**
 * Creates HTTP response compression middleware (Brotli / Gzip / Deflate)
 * negotiated via the client's Accept-Encoding header for responses >= 1 KB.
 */
export function createCompressionMiddleware(
  threshold = DEFAULT_COMPRESSION_THRESHOLD_BYTES,
): RequestHandler {
  return compression({
    threshold,
    filter: shouldCompressResponse,
  });
}
