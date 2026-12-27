import { useId, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils';
import { FormField } from './FormField';
import { getFieldDescribedBy } from './formFieldUtils';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly optionalText?: string;
  readonly leftIcon?: ReactNode;
  readonly rightAddon?: ReactNode;
  readonly wrapperClassName?: string;
}

/**
 * Accessible text input field compatible with React Hook Form ref forwarding and WCAG 2.2 AA error wiring.
 * Password inputs automatically include a show/hide eye toggle unless a custom rightAddon is passed.
 */
export function Input({
  id,
  label,
  hint,
  error,
  required = false,
  optionalText,
  leftIcon,
  rightAddon,
  wrapperClassName,
  className,
  type = 'text',
  'aria-describedby': externalDescribedBy,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPasswordToggleable = type === 'password' && !rightAddon;
  const resolvedType = isPasswordToggleable && passwordVisible ? 'text' : type;
  const hasError = Boolean(error);
  const describedBy = getFieldDescribedBy(inputId, {
    hasHint: Boolean(hint),
    hasError,
    externalDescribedBy,
  });

  return (
    <FormField
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      optionalText={optionalText}
      className={wrapperClassName}
    >
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3 inline-flex items-center text-ink-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          type={resolvedType}
          required={required}
          aria-required={required || undefined}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full rounded-md border bg-surface-card px-3 py-2 text-base text-ink-primary placeholder:text-ink-placeholder transition-colors duration-150 sm:text-sm',
            'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted disabled:opacity-75',
            hasError
              ? 'border-status-danger-accent focus-visible:outline-focus-ring-danger'
              : 'border-border-control hover:border-ink-secondary',
            Boolean(leftIcon) && 'pl-10',
            (Boolean(rightAddon) || isPasswordToggleable) && 'pr-12',
            className,
          )}
          {...rest}
        />
        {isPasswordToggleable ? (
          <button
            type="button"
            onClick={() => setPasswordVisible((prev) => !prev)}
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            aria-pressed={passwordVisible}
            className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-700"
          >
            {passwordVisible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : (
          rightAddon && (
            <span className="absolute right-3 inline-flex items-center text-xs text-ink-muted">
              {rightAddon}
            </span>
          )
        )}
      </div>
    </FormField>
  );
}
