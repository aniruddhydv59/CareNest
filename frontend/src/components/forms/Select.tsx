import { useId, type ComponentPropsWithRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils';
import { FormField } from './FormField';
import { getFieldDescribedBy } from './formFieldUtils';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps extends ComponentPropsWithRef<'select'> {
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly placeholder?: string;
  readonly hint?: string;
  readonly error?: string;
  readonly optionalText?: string;
  readonly wrapperClassName?: string;
}

/**
 * Accessible native select control styled cleanly for React Hook Form and keyboard navigation.
 */
export function Select({
  id,
  label,
  options,
  placeholder,
  hint,
  error,
  required = false,
  optionalText,
  wrapperClassName,
  className,
  'aria-describedby': externalDescribedBy,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hasError = Boolean(error);
  const describedBy = getFieldDescribedBy(selectId, {
    hasHint: Boolean(hint),
    hasError,
    externalDescribedBy,
  });

  return (
    <FormField
      id={selectId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      optionalText={optionalText}
      className={wrapperClassName}
    >
      <div className="relative flex items-center">
        <select
          id={selectId}
          required={required}
          aria-required={required || undefined}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full appearance-none rounded-md border bg-surface-card py-2 pr-10 pl-3 text-base text-ink-primary transition-colors duration-150 sm:text-sm',
            'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted disabled:opacity-75',
            hasError
              ? 'border-status-danger-accent focus-visible:outline-focus-ring-danger'
              : 'border-border-control hover:border-ink-secondary',
            className,
          )}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 h-4 w-4 text-ink-muted"
          aria-hidden="true"
        />
      </div>
    </FormField>
  );
}
