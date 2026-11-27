import { useId, type ComponentPropsWithRef } from 'react';
import { cn } from '@/utils';
import { FormField } from './FormField';
import { getFieldDescribedBy } from './formFieldUtils';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly optionalText?: string;
  readonly showCharCount?: boolean;
  readonly currentLength?: number;
  readonly wrapperClassName?: string;
}

/**
 * Accessible multi-line textarea control with optional character counter and WCAG error wiring.
 */
export function Textarea({
  id,
  label,
  hint,
  error,
  required = false,
  optionalText,
  showCharCount = false,
  currentLength,
  maxLength,
  rows = 4,
  value,
  wrapperClassName,
  className,
  'aria-describedby': externalDescribedBy,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hasError = Boolean(error);
  const describedBy = getFieldDescribedBy(textareaId, {
    hasHint: Boolean(hint),
    hasError,
    externalDescribedBy,
  });

  const resolvedLength =
    currentLength ?? (typeof value === 'string' ? value.length : undefined);

  const counterAddon =
    showCharCount && resolvedLength !== undefined ? (
      <span className="text-xs font-normal text-ink-muted tabular-nums">
        {maxLength !== undefined ? `${resolvedLength} / ${maxLength}` : `${resolvedLength} chars`}
      </span>
    ) : undefined;

  return (
    <FormField
      id={textareaId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      optionalText={optionalText}
      headerAddon={counterAddon}
      className={wrapperClassName}
    >
      <textarea
        id={textareaId}
        rows={rows}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-required={required || undefined}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={cn(
          'min-h-24 w-full resize-y rounded-md border bg-surface-card px-3 py-2.5 text-base leading-relaxed text-ink-primary placeholder:text-ink-placeholder transition-colors duration-150 sm:text-sm',
          'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted disabled:opacity-75',
          hasError
            ? 'border-status-danger-accent focus-visible:outline-focus-ring-danger'
            : 'border-border-control hover:border-ink-secondary',
          className,
        )}
        {...rest}
      />
    </FormField>
  );
}
