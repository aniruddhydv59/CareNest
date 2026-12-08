import { BadRequestException } from '@nestjs/common';
import { buildCursorPage, decodeCursor, encodeCursor } from './cursor-pagination.dto';

describe('Cursor Pagination Utility', () => {
  it('encodes and decodes opaque cursors and rejects malformed cursors', () => {
    const token = encodeCursor('67521abc1234567890abcdef');
    expect(decodeCursor(token)).toBe('67521abc1234567890abcdef');
    expect(() => decodeCursor('not-valid-base64-json!')).toThrow(BadRequestException);
  });

  it('computes nextCursor and hasMore from limit + 1 rows', () => {
    const rows = [{ _id: '1' }, { _id: '2' }, { _id: '3' }];
    const page1 = buildCursorPage(rows, 2, (r) => r._id);

    expect(page1.items).toEqual([{ _id: '1' }, { _id: '2' }]);
    expect(page1.meta.hasMore).toBe(true);
    expect(page1.meta.limit).toBe(2);
    expect(decodeCursor(page1.meta.nextCursor!)).toBe('2');

    const lastPage = buildCursorPage([{ _id: '3' }], 2, (r) => r._id);
    expect(lastPage.meta.hasMore).toBe(false);
    expect(lastPage.meta.nextCursor).toBeNull();
  });
});
