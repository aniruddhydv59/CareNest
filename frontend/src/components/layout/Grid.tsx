import type { ReactNode } from 'react';
import { cn } from '@/utils';

export type GridColumns = 1 | 2 | 3 | 4;
export type GridGap = 'sm' | 'md' | 'lg';

export interface GridProps {
  readonly cols?: GridColumns;
  readonly smCols?: GridColumns;
  readonly mdCols?: GridColumns;
  readonly lgCols?: GridColumns;
  readonly xlCols?: GridColumns;
  readonly gap?: GridGap;
  readonly className?: string;
  readonly children: ReactNode;
}

const BASE_COL_CLASSES: Record<GridColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

const SM_COL_CLASSES: Record<GridColumns, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
};

const MD_COL_CLASSES: Record<GridColumns, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
};

const LG_COL_CLASSES: Record<GridColumns, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
};

const XL_COL_CLASSES: Record<GridColumns, string> = {
  1: 'xl:grid-cols-1',
  2: 'xl:grid-cols-2',
  3: 'xl:grid-cols-3',
  4: 'xl:grid-cols-4',
};

const GAP_CLASSES: Record<GridGap, string> = {
  sm: 'gap-3',
  md: 'gap-4 sm:gap-5',
  lg: 'gap-6',
};

/**
 * Mobile-first CSS Grid primitive with explicit breakpoint column mappings.
 */
export function Grid({
  cols = 1,
  smCols,
  mdCols,
  lgCols,
  xlCols,
  gap = 'md',
  className,
  children,
}: GridProps) {
  return (
    <div
      className={cn(
        'grid',
        BASE_COL_CLASSES[cols],
        smCols && SM_COL_CLASSES[smCols],
        mdCols && MD_COL_CLASSES[mdCols],
        lgCols && LG_COL_CLASSES[lgCols],
        xlCols && XL_COL_CLASSES[xlCols],
        GAP_CLASSES[gap],
        className,
      )}
    >
      {children}
    </div>
  );
}
