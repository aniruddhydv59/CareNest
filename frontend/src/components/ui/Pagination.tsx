import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils';
import { buildPaginationRange } from './paginationUtils';

export interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
  readonly siblingCount?: number;
  readonly className?: string;
}

/**
 * Responsive accessible pagination bar showing compact page indicator on mobile and numbered buttons on desktop.
 */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  siblingCount = 1,
  className,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const clampedCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const tokens = buildPaginationRange(clampedCurrent, totalPages, siblingCount);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      <button
        type="button"
        disabled={clampedCurrent <= 1}
        onClick={() => onPageChange(clampedCurrent - 1)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border-control bg-surface-card px-3 py-2 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Previous</span>
      </button>

      <span className="text-sm font-medium text-ink-secondary tabular-nums sm:hidden">
        Page {clampedCurrent} of {totalPages}
      </span>

      <ul className="hidden items-center gap-1 sm:flex">
        {tokens.map((token) => {
          if (token === 'ellipsis-start' || token === 'ellipsis-end') {
            return (
              <li
                key={token}
                aria-hidden="true"
                className="inline-flex min-h-11 min-w-9 items-center justify-center text-sm text-ink-muted"
              >
                &hellip;
              </li>
            );
          }

          const isCurrent = token === clampedCurrent;
          return (
            <li key={token}>
              <button
                type="button"
                aria-label={`Page ${token}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onPageChange(token)}
                className={cn(
                  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-2 text-sm font-medium tabular-nums transition-colors duration-150',
                  isCurrent
                    ? 'border-brand-700 bg-brand-700 text-ink-inverse'
                    : 'border-border-subtle bg-surface-card text-ink-primary hover:bg-surface-subtle',
                )}
              >
                {token}
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        disabled={clampedCurrent >= totalPages}
        onClick={() => onPageChange(clampedCurrent + 1)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border-control bg-surface-card px-3 py-2 text-sm font-medium text-ink-primary transition-colors duration-150 hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>Next</span>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
    </nav>
  );
}
