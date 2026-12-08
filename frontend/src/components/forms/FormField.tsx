import type { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils';

export interface FormFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly required?: boolean;
  readonly optionalText?: string;
  readonly headerAddon?: ReactNode;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * Shared accessible label, hint, and alert-role error wrapper for Swasth Bharat Yojna form inputs.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  optionalText,
  headerAddon,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink-primary">
          {label}
          {required && (
            <span className="ml-0.5 text-status-danger-text" aria-hidden="true">
              *
            </span>
          )}
          {!required && optionalText && (
            <span className="ml-1.5 text-xs font-normal text-ink-muted">({optionalText})</span>
          )}
        </label>
        {headerAddon}
      </div>

      {children}

      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-status-danger-text"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
