import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '@/utils';

export interface EmptyStateProps {
  readonly title: string;
  readonly description: string;
  readonly icon?: ReactNode;
  readonly action?: ReactNode;
  readonly secondaryAction?: ReactNode;
  readonly className?: string;
}

/**
 * Constructive empty-data state guiding the user toward a clear next action.
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface-card p-6 text-center sm:p-8',
        className,
      )}
    >
      <div
        className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-surface-subtle text-ink-muted"
        aria-hidden="true"
      >
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
        <p className="text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>

      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
