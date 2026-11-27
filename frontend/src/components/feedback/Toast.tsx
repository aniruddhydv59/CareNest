import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils';
import { FEEDBACK_VARIANTS, type FeedbackVariant } from './feedbackStyles';

export type ToastVariant = FeedbackVariant;
export type ToastViewportPosition = 'bottom-right' | 'top-right';

export interface ToastProps {
  readonly id?: string;
  readonly variant?: ToastVariant;
  readonly title: string;
  readonly description?: string;
  readonly action?: ReactNode;
  readonly onDismiss?: () => void;
  readonly className?: string;
}

/**
 * Presentation-only ephemeral toast banner for immediate client feedback (not a notification inbox).
 */
export function Toast({
  id,
  variant = 'info',
  title,
  description,
  action,
  onDismiss,
  className,
}: ToastProps) {
  const { iconClass, Icon } = FEEDBACK_VARIANTS[variant];
  const isAssertive = variant === 'danger';

  return (
    <div
      id={id}
      role={isAssertive ? 'alert' : 'status'}
      aria-live={isAssertive ? 'assertive' : 'polite'}
      className={cn(
        'pointer-events-auto w-full rounded-xl border border-border-subtle bg-surface-elevated p-4 text-ink-primary shadow-toast',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconClass)} aria-hidden="true" />

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold text-ink-primary">{title}</p>
          {description && (
            <p className="text-xs leading-relaxed text-ink-secondary">{description}</p>
          )}
          {action && <div className="pt-1.5">{action}</div>}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss toast"
            className="-mt-1 -mr-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors duration-150 hover:bg-surface-subtle hover:text-ink-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export interface ToastViewportProps {
  readonly position?: ToastViewportPosition;
  readonly className?: string;
  readonly children: ReactNode;
}

const VIEWPORT_POSITION_CLASSES: Record<ToastViewportPosition, string> = {
  'bottom-right': 'bottom-4',
  'top-right': 'top-4',
};

/**
 * Fixed viewport region stacking active presentation toasts cleanly across mobile and desktop widths.
 */
export function ToastViewport({
  position = 'bottom-right',
  className,
  children,
}: ToastViewportProps) {
  return (
    <div
      aria-label="Transient status messages"
      className={cn(
        'pointer-events-none fixed right-4 left-4 z-50 flex flex-col gap-2.5 sm:left-auto sm:w-full sm:max-w-sm',
        VIEWPORT_POSITION_CLASSES[position],
        className,
      )}
    >
      {children}
    </div>
  );
}
