import {
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils';
import { OTP_LENGTH } from '../data/authSimulation';

export interface OtpDigitInputProps {
  readonly id: string;
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly getDigitAriaLabel: (digitNumber: number, total: number) => string;
}

/**
 * Accessible 6-digit OTP input supporting auto-advance, Backspace, arrow-key navigation, and paste.
 */
export function OtpDigitInput({
  id,
  value,
  onChange,
  label,
  hint,
  error,
  disabled = false,
  getDigitAriaLabel,
}: OtpDigitInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => value[idx] ?? '');
  const hasError = Boolean(error);
  const describedBy = [hint ? `${id}-hint` : undefined, hasError ? `${id}-error` : undefined]
    .filter(Boolean)
    .join(' ') || undefined;

  function focusIndex(index: number): void {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  }

  function updateDigitAt(index: number, rawInput: string): void {
    const cleanDigits = rawInput.replace(/\D/g, '');
    if (cleanDigits.length === 0) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    if (cleanDigits.length > 1) {
      const merged = [...digits];
      for (let offset = 0; offset < cleanDigits.length && index + offset < OTP_LENGTH; offset += 1) {
        merged[index + offset] = cleanDigits[offset] ?? '';
      }
      onChange(merged.join(''));
      focusIndex(Math.min(index + cleanDigits.length, OTP_LENGTH - 1));
      return;
    }

    const next = [...digits];
    next[index] = cleanDigits[0] ?? '';
    onChange(next.join(''));
    if (index < OTP_LENGTH - 1) {
      focusIndex(index + 1);
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        onChange(next.join(''));
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = '';
        onChange(next.join(''));
        focusIndex(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (index > 0) {
        focusIndex(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (index < OTP_LENGTH - 1) {
        focusIndex(index + 1);
      }
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusIndex(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusIndex(OTP_LENGTH - 1);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>): void {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) {
      return;
    }
    onChange(pasted);
    focusIndex(Math.min(pasted.length, OTP_LENGTH - 1));
  }

  return (
    <fieldset className="space-y-2 border-0 p-0">
      <legend className="text-sm font-medium text-ink-primary">
        {label}
        <span className="ml-0.5 text-status-danger-text" aria-hidden="true">
          *
        </span>
      </legend>

      <div
        role="group"
        aria-label={label}
        aria-describedby={describedBy}
        className="flex items-center justify-center gap-2 sm:gap-3 my-3"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            id={index === 0 ? id : `${id}-${index}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={digit}
            disabled={disabled}
            aria-label={getDigitAriaLabel(index + 1, OTP_LENGTH)}
            aria-invalid={hasError}
            aria-describedby={describedBy}
            onChange={(event) => updateDigitAt(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            className={cn(
              'h-12 w-11 sm:h-14 sm:w-14 rounded-xl border bg-surface-card text-center font-mono text-xl sm:text-2xl font-bold text-ink-primary tabular-nums transition-all duration-150 shadow-sm focus:border-brand-700 focus:ring-2 focus:ring-brand-700/20 focus:outline-none',
              hasError
                ? 'border-status-danger-accent focus-visible:outline-focus-ring-danger'
                : 'border-border-control hover:border-brand-700',
              disabled && 'cursor-not-allowed bg-surface-subtle opacity-65',
            )}
          />
        ))}
      </div>

      {hint && (
        <p id={`${id}-hint`} className="text-center text-xs leading-relaxed text-ink-muted">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center justify-center gap-1.5 text-xs font-medium text-status-danger-text text-center"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}
