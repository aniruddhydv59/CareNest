export type PaginationToken = number | 'ellipsis-start' | 'ellipsis-end';

/**
 * Computes compact desktop page number tokens with start/end ellipsis boundaries.
 */
export function buildPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PaginationToken[] {
  if (totalPages <= 0) {
    return [];
  }

  const clampedCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const totalSlots = siblingCount * 2 + 5;

  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(clampedCurrent - siblingCount, 1);
  const rightSibling = Math.min(clampedCurrent + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + siblingCount * 2;
    const leftRange = Array.from({ length: leftCount }, (_, index) => index + 1);
    return [...leftRange, 'ellipsis-end', totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + siblingCount * 2;
    const startPage = totalPages - rightCount + 1;
    const rightRange = Array.from({ length: rightCount }, (_, index) => startPage + index);
    return [1, 'ellipsis-start', ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, index) => leftSibling + index,
  );
  return [1, 'ellipsis-start', ...middleRange, 'ellipsis-end', totalPages];
}
