import {
  bulkUpsertInChunks,
  chunkArray,
  runInOptionalTransaction,
} from './bulk-write.util';

describe('Database Bulk Write Utilities', () => {
  describe('chunkArray', () => {
    it('splits large payloads into bounded chunks and validates chunkSize', () => {
      const items = Array.from({ length: 1250 }, (_, i) => i);
      const chunks = chunkArray(items, 500);

      expect(chunks.map((c) => c.length)).toEqual([500, 500, 250]);
      expect(() => chunkArray(items, 0)).toThrow(/positive integer/i);
      expect(() => chunkArray(items, -5)).toThrow(/positive integer/i);
    });
  });

  describe('bulkUpsertInChunks', () => {
    it('skips DB calls when input array is empty', async () => {
      const bulkWrite = jest.fn();
      const summary = await bulkUpsertInChunks(
        { bulkWrite } as never,
        [],
        (item: { slug: string }) => ({
          updateOne: {
            filter: { slug: item.slug },
            update: { $set: item },
            upsert: true,
          },
        }),
      );

      expect(bulkWrite).not.toHaveBeenCalled();
      expect(summary).toEqual({
        totalOperations: 0,
        batches: 0,
        upsertedCount: 0,
        modifiedCount: 0,
        matchedCount: 0,
      });
    });

    it('batches 1,200 operations into 3 chunked bulkWrite calls and aggregates counts', async () => {
      const bulkWrite = jest.fn().mockImplementation(async (ops: unknown[]) => ({
        upsertedCount: ops.length,
        modifiedCount: 0,
        matchedCount: 0,
      }));

      const items = Array.from({ length: 1200 }, (_, i) => ({
        slug: `hospital-${i + 1}`,
        name: `Hospital ${i + 1}`,
      }));

      const summary = await bulkUpsertInChunks(
        { bulkWrite } as never,
        items,
        (item) => ({
          updateOne: {
            filter: { slug: item.slug },
            update: { $set: item },
            upsert: true,
          },
        }),
        { chunkSize: 500 },
      );

      expect(bulkWrite).toHaveBeenCalledTimes(3);
      expect(bulkWrite.mock.calls[0][0]).toHaveLength(500);
      expect(bulkWrite.mock.calls[1][0]).toHaveLength(500);
      expect(bulkWrite.mock.calls[2][0]).toHaveLength(200);
      expect(summary).toEqual({
        totalOperations: 1200,
        batches: 3,
        upsertedCount: 1200,
        modifiedCount: 0,
        matchedCount: 0,
      });
    });

    it('completes 1,200 writes far faster in chunked bulkWrite than individual round trips', async () => {
      const roundTripMs = 2;
      const delay = () => new Promise((resolve) => setTimeout(resolve, roundTripMs));

      const items = Array.from({ length: 300 }, (_, i) => ({ slug: `item-${i}` }));

      // Sequential N individual writes
      const seqStart = performance.now();
      for (let i = 0; i < items.length; i++) {
        await delay();
      }
      const seqElapsedMs = performance.now() - seqStart;

      // Chunked bulkWrite (chunkSize 100 -> 3 round trips instead of 300)
      const bulkWrite = jest.fn().mockImplementation(async (ops: unknown[]) => {
        await delay();
        return { upsertedCount: ops.length, modifiedCount: 0, matchedCount: 0 };
      });

      const bulkStart = performance.now();
      const summary = await bulkUpsertInChunks(
        { bulkWrite } as never,
        items,
        (item) => ({
          updateOne: {
            filter: { slug: item.slug },
            update: { $set: item },
            upsert: true,
          },
        }),
        { chunkSize: 100 },
      );
      const bulkElapsedMs = performance.now() - bulkStart;

      expect(summary.batches).toBe(3);
      expect(bulkWrite).toHaveBeenCalledTimes(3);
      expect(bulkElapsedMs).toBeLessThan(seqElapsedMs * 0.25);
    });
  });

  describe('runInOptionalTransaction', () => {
    it('executes work inside a transaction session when supported', async () => {
      const fakeSession = {
        withTransaction: jest.fn(async (cb: () => Promise<void>) => cb()),
        endSession: jest.fn(async () => undefined),
      };
      const connection = {
        startSession: jest.fn(async () => fakeSession),
      };

      const result = await runInOptionalTransaction(connection as never, async (session) => {
        expect(session).toBe(fakeSession);
        return 'ok';
      });

      expect(result).toBe('ok');
      expect(fakeSession.withTransaction).toHaveBeenCalledTimes(1);
      expect(fakeSession.endSession).toHaveBeenCalledTimes(1);
    });

    it('falls back gracefully on standalone MongoDB without transaction support', async () => {
      const fakeSession = {
        withTransaction: jest.fn(async () => {
          throw new Error(
            'Transaction numbers are only allowed on a replica set member or mongos',
          );
        }),
        endSession: jest.fn(async () => undefined),
      };
      const connection = {
        startSession: jest.fn(async () => fakeSession),
      };

      const sessionsSeen: Array<unknown> = [];
      const result = await runInOptionalTransaction(connection as never, async (session) => {
        sessionsSeen.push(session);
        return 'fallback-ok';
      });

      expect(result).toBe('fallback-ok');
      expect(sessionsSeen).toEqual([undefined]);
      expect(fakeSession.endSession).toHaveBeenCalledTimes(1);
    });
  });
});
