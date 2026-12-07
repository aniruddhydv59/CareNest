const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const INDIAN_PIN_CODE_PATTERN = /^[1-9][0-9]{5}$/;

/**
 * Formats a numeric INR amount using Indian numbering conventions.
 */
export function formatInrCurrency(amount: number): string {
  return inrFormatter.format(amount);
}

/**
 * Validates a 6-digit Indian postal PIN code (first digit 1-9, followed by 5 digits).
 */
export function isValidIndianPinCode(pin: string): boolean {
  return INDIAN_PIN_CODE_PATTERN.test(pin.trim());
}

/**
 * Formats an ISO timestamp string in Asia/Kolkata (IST) for display.
 */
export function formatIstDateTime(
  isoTimestamp: string | null | undefined,
  language: 'en' | 'hi' = 'en',
): string | null {
  if (!isoTimestamp) {
    return null;
  }
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const formatted = new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
  return `${formatted} IST`;
}
