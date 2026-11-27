import type { ReactNode } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/utils';

export interface SuccessStateProps {
  readonly title: string;
  readonly description: string;
  readonly notice?: string;
  readonly action?: ReactNode;
  readonly secondaryAction?: ReactNode;
  readonly className?: string;
}

/**
 * Accessible status confirmation panel with explicit compliance/simulation notice support.
 */
export function SuccessState({
  title,
  description,
  notice,
  action,
  secondaryAction,
  className,
}: SuccessStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'rounded-xl border border-status-success-border bg-surface-card p-5 shadow-card sm:p-6',
        className,
      )}
    >
      <div className="flex items-start gap-3.5">
        <span
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-status-success-border bg-status-success-bg text-status-success-accent"
          aria-hidden="true"
        >
          <CheckCircle2 className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
            <p className="text-sm leading-relaxed text-ink-secondary">{description}</p>
          </div>

          {notice && (
            <div className="flex items-start gap-2 rounded-lg border border-status-info-border bg-status-info-bg px-3 py-2.5 text-xs leading-relaxed text-status-info-text">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-status-info-accent" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          {(action || secondaryAction) && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {action}
              {secondaryAction}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
