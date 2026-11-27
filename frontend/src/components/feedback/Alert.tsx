import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils';
import { FEEDBACK_VARIANTS, type FeedbackVariant } from './feedbackStyles';

export type AlertVariant = FeedbackVariant;

export interface AlertProps {
  readonly variant?: AlertVariant;
  readonly title?: string;
  readonly children: ReactNode;
  readonly action?: ReactNode;
  readonly onDismiss?: () => void;
  readonly role?: 'alert' | 'status';
  readonly className?: string;
}

/**
 * Inline semantic alert banner pairing WCAG AA contrast colors with explicit icons and labels.
 */
export function Alert({
  variant = 'info',
  title,
  children,
  action,
  onDismiss,
  role,
  className,
}: AlertProps) {
  const { containerClass, iconClass, Icon } = FEEDBACK_VARIANTS[variant];
  const resolvedRole = role ?? (variant === 'danger' ? 'alert' : 'status');

  return (
    <div
      role={resolvedRole}
      className={cn('rounded-lg border p-4', containerClass, className)}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconClass)} aria-hidden="true" />

        <div className="min-w-0 flex-1 space-y-1">
          {title && <p className="text-sm font-semibold">{title}</p>}
          <div className="text-xs leading-relaxed sm:text-sm">{children}</div>
          {action && <div className="pt-2">{action}</div>}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss alert"
            className="-mt-1 -mr-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md transition-colors duration-150 hover:bg-surface-card/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
