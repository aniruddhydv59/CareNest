import { Loader2 } from 'lucide-react';
import { cn } from '@/utils';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';

export type LoadingStateVariant = 'spinner' | 'skeleton';

export interface LoadingStateProps {
  readonly title?: string;
  readonly description?: string;
  readonly variant?: LoadingStateVariant;
  readonly compact?: boolean;
  readonly className?: string;
}

/**
 * Accessible loading placeholder supporting spinner and reduced-motion-safe skeleton modes.
 */
export function LoadingState({
  title = 'Loading content',
  description = 'Preparing requested Swasth Bharat Yojna view...',
  variant = 'spinner',
  compact = false,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cn(
        'rounded-xl border border-border-subtle bg-surface-card',
        compact ? 'p-4' : 'p-6 sm:p-8',
        className,
      )}
    >
      {variant === 'skeleton' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton variant="circular" className="h-10 w-10 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton variant="text" className="w-1/3" />
              <Skeleton variant="text" className="w-1/2" />
            </div>
          </div>
          <SkeletonText lines={compact ? 2 : 4} />
          <span className="sr-only">
            {title}. {description}
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-brand-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink-primary">{title}</p>
            {description && <p className="text-xs text-ink-muted sm:text-sm">{description}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
