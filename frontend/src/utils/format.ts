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
