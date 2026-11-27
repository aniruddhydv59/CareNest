import { cn } from '@/utils';

export type SkeletonVariant = 'text' | 'circular' | 'rectangular';

export interface SkeletonProps {
  readonly variant?: SkeletonVariant;
  readonly width?: string | number;
  readonly height?: string | number;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: 'h-4 w-full rounded-xs',
  circular: 'h-10 w-10 rounded-full',
  rectangular: 'h-24 w-full rounded-lg',
};

/**
 * Reduced-motion-safe placeholder block used during simulated loading states.
 */
export function Skeleton({
  variant = 'rectangular',
  width,
  height,
  className,
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      style={{ width, height }}
      className={cn(
        'block animate-pulse bg-surface-muted',
        VARIANT_CLASSES[variant],
        className,
      )}
    />
  );
}

export interface SkeletonTextProps {
  readonly lines?: number;
  readonly className?: string;
}

export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  const safeLines = Math.max(1, Math.min(lines, 10));

  return (
    <div aria-hidden="true" className={cn('space-y-2.5', className)}>
      {Array.from({ length: safeLines }, (_, index) => (
        <Skeleton
          key={index}
          variant="text"
          className={index === safeLines - 1 && safeLines > 1 ? 'w-2/3' : 'w-full'}
        />
      ))}
    </div>
  );
}
