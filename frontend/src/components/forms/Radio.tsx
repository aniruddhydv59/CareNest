import { useId, type ComponentPropsWithRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils';
import { getFieldDescribedBy } from './formFieldUtils';

export type RadioVariant = 'default' | 'card';
export type RadioGroupOrientation = 'vertical' | 'horizontal';

export interface RadioOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface RadioProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  readonly label: string;
  readonly description?: string;
  readonly variant?: RadioVariant;
  readonly wrapperClassName?: string;
}

/**
 * Single accessible radio input control supporting default inline and card-style presentation.
 */
export function Radio({
  id,
  label,
  description,
  variant = 'default',
  disabled = false,
  wrapperClassName,
  className,
  'aria-describedby': externalDescribedBy,
  ...rest
}: RadioProps) {
  const generatedId = useId();
  const radioId = id ?? generatedId;
  const describedBy =
    [description ? `${radioId}-desc` : undefined, externalDescribedBy]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <label
      htmlFor={radioId}
      className={cn(
        'flex min-h-11 items-start gap-3 transition-colors duration-150',
        variant === 'card'
          ? 'rounded-lg border border-border-strong bg-surface-card p-3.5 hover:border-brand-600 has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50/60'
          : 'rounded-md py-1.5',
        disabled ? 'cursor-not-allowed opacity-65' : 'cursor-pointer',
        wrapperClassName,
      )}
    >
      <input
        id={radioId}
        type="radio"
        disabled={disabled}
        aria-labelledby={`${radioId}-label`}
        aria-describedby={describedBy}
        className={cn(
          'mt-0.5 h-5 w-5 shrink-0 border border-border-control bg-surface-card accent-brand-700',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          className,
        )}
        {...rest}
      />
      <span className="min-w-0 space-y-0.5">
        <span id={`${radioId}-label`} className="block text-sm font-medium text-ink-primary">
          {label}
        </span>
        {description && (
          <span id={`${radioId}-desc`} className="block text-xs leading-relaxed text-ink-muted">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export interface RadioGroupProps {
  readonly name: string;
  readonly legend: string;
  readonly options: readonly RadioOption[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
  readonly hint?: string;
  readonly error?: string;
  readonly required?: boolean;
  readonly orientation?: RadioGroupOrientation;
  readonly variant?: RadioVariant;
  readonly disabled?: boolean;
  readonly className?: string;
}

/**
 * Semantic fieldset-based radio group with accessible legend, hint, and alert error binding.
 */
export function RadioGroup({
  name,
  legend,
  options,
  value,
  defaultValue,
  onChange,
  hint,
  error,
  required = false,
  orientation = 'vertical',
  variant = 'default',
  disabled = false,
  className,
}: RadioGroupProps) {
  const groupId = useId();
  const hasError = Boolean(error);
  const describedBy = getFieldDescribedBy(groupId, {
    hasHint: Boolean(hint),
    hasError,
  });

  return (
    <fieldset
      aria-invalid={hasError || undefined}
      aria-describedby={describedBy}
      className={cn('space-y-2 border-0 p-0', className)}
    >
      <legend className="text-sm font-medium text-ink-primary">
        {legend}
        {required && (
          <span className="ml-0.5 text-status-danger-text" aria-hidden="true">
            *
          </span>
        )}
      </legend>

      {hint && (
        <p id={`${groupId}-hint`} className="text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      )}

      <div
        className={cn(
          orientation === 'horizontal'
            ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'
            : 'flex flex-col gap-2',
        )}
      >
        {options.map((option) => {
          const isControlled = value !== undefined;
          return (
            <Radio
              key={option.value}
              name={name}
              value={option.value}
              label={option.label}
              description={option.description}
              variant={variant}
              disabled={disabled || option.disabled}
              checked={isControlled ? value === option.value : undefined}
              defaultChecked={!isControlled && defaultValue !== undefined ? defaultValue === option.value : undefined}
              onChange={onChange ? (event) => onChange(event.target.value) : undefined}
            />
          );
        })}
      </div>

      {error && (
        <p
          id={`${groupId}-error`}
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-status-danger-text"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}
