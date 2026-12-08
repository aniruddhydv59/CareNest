import type { ClientSession, Connection, Model } from 'mongoose';

export type BulkWriteOp<TSchema> = Parameters<Model<TSchema>['bulkWrite']>[0][number];

export const DEFAULT_BULK_CHUNK_SIZE = 500;

export interface BulkUpsertSummary {
  totalOperations: number;
  batches: number;
  upsertedCount: number;
  modifiedCount: number;
  matchedCount: number;
}

/**
 * Splits an array into fixed-size chunks to prevent oversized bulk statements
 * or long-running collection locks on large write batches.
 */
export function chunkArray<T>(items: readonly T[], chunkSize = DEFAULT_BULK_CHUNK_SIZE): T[][] {
  if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
    throw new Error(`chunkSize must be a positive integer, received ${chunkSize}`);
  }
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

/**
 * Executes chunked `bulkWrite` operations for a collection, reducing N individual
 * insert/update round trips down to ceil(N / chunkSize) batched operations.
 */
export async function bulkUpsertInChunks<TSchema, TItem>(
  model: Pick<Model<TSchema>, 'bulkWrite'>,
  items: readonly TItem[],
  buildOp: (item: TItem) => BulkWriteOp<TSchema>,
  options: {
    chunkSize?: number;
    ordered?: boolean;
    session?: ClientSession;
  } = {},
): Promise<BulkUpsertSummary> {
  if (items.length === 0) {
    return {
      totalOperations: 0,
      batches: 0,
      upsertedCount: 0,
      modifiedCount: 0,
      matchedCount: 0,
    };
  }

  const chunkSize = options.chunkSize ?? DEFAULT_BULK_CHUNK_SIZE;
  const ordered = options.ordered ?? false;
  const chunks = chunkArray(items, chunkSize);

  let upsertedCount = 0;
  let modifiedCount = 0;
  let matchedCount = 0;

  for (const chunk of chunks) {
    const ops = chunk.map(buildOp);
    const result = await model.bulkWrite(ops, {
      ordered,
      ...(options.session ? { session: options.session } : {}),
    });
    upsertedCount += result.upsertedCount ?? 0;
    modifiedCount += result.modifiedCount ?? 0;
    matchedCount += result.matchedCount ?? 0;
  }

  return {
    totalOperations: items.length,
    batches: chunks.length,
    upsertedCount,
    modifiedCount,
    matchedCount,
  };
}

/**
 * Runs a multi-write callback inside a MongoDB transaction when the deployment supports
 * sessions/replica-set transactions, falling back cleanly on standalone instances.
 */
export async function runInOptionalTransaction<T>(
  connection: Pick<Connection, 'startSession'> | undefined,
  work: (session?: ClientSession) => Promise<T>,
): Promise<T> {
  if (!connection || typeof connection.startSession !== 'function') {
    return work(undefined);
  }

  const session = await connection.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isStandaloneNoTx =
      /Transaction numbers are only allowed on a replica set member or mongos/i.test(message) ||
      /sessions are not supported/i.test(message);

    if (isStandaloneNoTx) {
      return work(undefined);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}
