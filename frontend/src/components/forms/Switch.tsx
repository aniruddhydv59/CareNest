import { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils';
import { getFieldDescribedBy } from './formFieldUtils';

export interface SwitchProps {
  readonly id?: string;
  readonly label: string;
  readonly description?: string;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly error?: string;
  readonly className?: string;
}

/**
 * Accessible binary toggle switch (role="switch") for security and account settings controls.
 */
export function Switch({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  error,
  className,
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const hasError = Boolean(error);
  const describedBy = getFieldDescribedBy(switchId, {
    hasHint: Boolean(description),
    hasError,
  });

  return (
    <div className={cn('space-y-1', className)}>
      <div
        className={cn(
          'flex min-h-11 items-start justify-between gap-4 rounded-lg border border-border-subtle bg-surface-card p-3.5',
          disabled && 'opacity-70',
        )}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <label
            id={labelId}
            htmlFor={switchId}
            className={cn(
              'block text-sm font-medium text-ink-primary',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            )}
          >
            {label}
          </label>
          {description && (
            <p id={`${switchId}-hint`} className="text-xs leading-relaxed text-ink-muted">
              {description}
            </p>
          )}
        </div>

        <button
          id={switchId}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          disabled={disabled}
          onClick={() => onCheckedChange(!checked)}
          className={cn(
            'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150',
            'after:pointer-events-none after:absolute after:-inset-y-2.5 after:-inset-x-1 after:content-[""]',
            checked
              ? 'border-brand-700 bg-brand-700'
              : 'border-border-control bg-surface-subtle',
            disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none inline-block h-4 w-4 rounded-full shadow-xs transition-transform duration-150',
              checked
                ? 'translate-x-5.5 bg-ink-inverse'
                : 'translate-x-1 bg-ink-secondary',
            )}
          />
        </button>
      </div>

      {error && (
        <p
          id={`${switchId}-error`}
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
