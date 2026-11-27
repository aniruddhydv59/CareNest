import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils';

export interface ErrorStateProps {
  readonly title?: string;
  readonly description: string;
  readonly details?: string;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
  readonly className?: string;
}

/**
 * Accessible alert-role error state explaining failure cause with an optional safe retry action.
 */
export function ErrorState({
  title = 'Unable to load view',
  description,
  details,
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-xl border border-status-danger-border bg-status-danger-bg p-5 text-status-danger-text sm:p-6',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-status-danger-accent"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="text-base font-semibold">{title}</h3>
          <p className="text-sm leading-relaxed">{description}</p>
          {details && (
            <p className="rounded-md border border-status-danger-border bg-surface-card px-3 py-2 font-mono text-xs break-words text-ink-secondary">
              {details}
            </p>
          )}
          {onRetry && (
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={onRetry}
              >
                {retryLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
