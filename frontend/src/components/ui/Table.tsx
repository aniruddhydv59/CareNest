import type { ReactNode } from 'react';
import { cn } from '@/utils';
import { EmptyState } from '../feedback/EmptyState';
import { ErrorState } from '../feedback/ErrorState';
import { Skeleton } from './Skeleton';

export interface TableColumn<T> {
  readonly key: string;
  readonly header: string;
  readonly align?: 'left' | 'center' | 'right';
  readonly widthClass?: string;
  readonly render: (row: T) => ReactNode;
}

export interface TableProps<T> {
  readonly columns: readonly TableColumn<T>[];
  readonly rows: readonly T[];
  readonly rowKey: (row: T) => string;
  readonly caption?: string;
  readonly compact?: boolean;
  readonly isLoading?: boolean;
  readonly loadingRows?: number;
  readonly errorMessage?: string | null;
  readonly onRetry?: () => void;
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
  readonly emptyAction?: ReactNode;
  readonly onRowClick?: (row: T) => void;
  readonly className?: string;
}

/**
 * Reusable accessible data table with built-in loading skeletons, empty state, and error recovery.
 */
export function Table<T>({
  columns,
  rows,
  rowKey,
  caption,
  compact = false,
  isLoading = false,
  loadingRows = 4,
  errorMessage,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no matching items to display right now.',
  emptyAction,
  onRowClick,
  className,
}: TableProps<T>) {
  if (errorMessage) {
    return (
      <ErrorState
        title="Unable to load table data"
        description={errorMessage}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  if (isLoading) {
    return (
      <div
        className={cn(
          'overflow-hidden rounded-lg border border-border-subtle bg-surface-card p-4 shadow-xs',
          className,
        )}
        aria-busy="true"
        aria-label="Loading table rows"
      >
        <div className="space-y-3">
          {Array.from({ length: loadingRows }, (_, idx) => (
            <Skeleton key={idx} variant="rectangular" className="h-10 w-full rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    );
  }

  const cellPad = compact ? 'px-3 py-2' : 'px-4 py-3';
  const alignClass = (align?: 'left' | 'center' | 'right') =>
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  return (
    <div
      className={cn(
        'overflow-x-auto rounded-lg border border-border-subtle bg-surface-card shadow-xs',
        className,
      )}
    >
      <table className="w-full border-collapse text-sm text-ink-primary">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-border-subtle bg-surface-subtle text-xs font-semibold uppercase tracking-wide text-ink-secondary">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(cellPad, alignClass(col.align), col.widthClass)}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'transition-colors duration-150',
                onRowClick
                  ? 'cursor-pointer hover:bg-surface-subtle focus-visible:bg-surface-subtle'
                  : 'hover:bg-surface-subtle/60',
              )}
            >
              {columns.map((col) => (
                <td key={col.key} className={cn(cellPad, alignClass(col.align), col.widthClass)}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
