import { useId, type ComponentPropsWithRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils';
import { getFieldDescribedBy } from './formFieldUtils';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  readonly label: string;
  readonly description?: string;
  readonly error?: string;
  readonly wrapperClassName?: string;
}

/**
 * Touch-friendly accessible checkbox control with label, optional description, and inline error alert.
 */
export function Checkbox({
  id,
  label,
  description,
  error,
  disabled = false,
  required = false,
  wrapperClassName,
  className,
  'aria-describedby': externalDescribedBy,
  ...rest
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const hasError = Boolean(error);
  const describedBy = getFieldDescribedBy(checkboxId, {
    hasHint: Boolean(description),
    hasError,
    externalDescribedBy,
  });

  return (
    <div className={cn('space-y-1', wrapperClassName)}>
      <label
        htmlFor={checkboxId}
        className={cn(
          'flex min-h-11 items-start gap-3 rounded-md py-1.5',
          disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
        )}
      >
        <input
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          required={required}
          aria-required={required || undefined}
          aria-invalid={hasError}
          aria-labelledby={`${checkboxId}-label`}
          aria-describedby={describedBy}
          className={cn(
            'mt-0.5 h-5 w-5 shrink-0 rounded-xs border border-border-control bg-surface-card accent-brand-700',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            className,
          )}
          {...rest}
        />
        <span className="min-w-0 space-y-0.5">
          <span id={`${checkboxId}-label`} className="block text-sm font-medium text-ink-primary">
            {label}
            {required && (
              <span className="ml-0.5 text-status-danger-text" aria-hidden="true">
                *
              </span>
            )}
          </span>
          {description && (
            <span id={`${checkboxId}-hint`} className="block text-xs leading-relaxed text-ink-muted">
              {description}
            </span>
          )}
        </span>
      </label>

      {error && (
        <p
          id={`${checkboxId}-error`}
          role="alert"
          className="flex items-start gap-1.5 pl-8 text-xs font-medium text-status-danger-text"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
