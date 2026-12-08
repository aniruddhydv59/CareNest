import { BadRequestException } from '@nestjs/common';

export interface CursorPageMeta {
  limit: number;
  nextCursor: string | null;
  hasMore: boolean;
}

export function encodeCursor(id: string): string {
  return Buffer.from(JSON.stringify({ id }), 'utf8').toString('base64url');
}

export function decodeCursor(cursor: string): string {
  try {
    const decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as {
      id?: unknown;
    };
    if (typeof decoded.id === 'string' && decoded.id.trim().length > 0) {
      return decoded.id.trim();
    }
  } catch {
    // Fall through to BadRequestException
  }
  throw new BadRequestException('Invalid pagination cursor');
}

/**
 * Builds a cursor-paginated slice from `limit + 1` fetched rows.
 */
export function buildCursorPage<T>(
  fetchedRows: readonly T[],
  limit: number,
  getId: (row: T) => string | undefined,
): { items: T[]; meta: CursorPageMeta } {
  const hasMore = fetchedRows.length > limit;
  const items = hasMore ? fetchedRows.slice(0, limit) : [...fetchedRows];
  const lastItem = items.length > 0 ? items[items.length - 1] : undefined;
  const lastId = lastItem ? getId(lastItem) : undefined;
  const nextCursor = hasMore && lastId ? encodeCursor(lastId) : null;

  return {
    items,
    meta: {
      limit,
      nextCursor,
      hasMore,
    },
  };
}
