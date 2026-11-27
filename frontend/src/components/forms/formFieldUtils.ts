export interface FieldDescribedByOptions {
  readonly hasHint?: boolean;
  readonly hasError?: boolean;
  readonly externalDescribedBy?: string;
}

/**
 * Builds deterministic aria-describedby token lists linking hint, error, and custom descriptions.
 */
export function getFieldDescribedBy(
  fieldId: string,
  { hasHint = false, hasError = false, externalDescribedBy }: FieldDescribedByOptions,
): string | undefined {
  const tokens: string[] = [];

  if (hasError) {
    tokens.push(`${fieldId}-error`);
  }
  if (hasHint) {
    tokens.push(`${fieldId}-hint`);
  }
  if (externalDescribedBy) {
    tokens.push(externalDescribedBy);
  }

  return tokens.length > 0 ? tokens.join(' ') : undefined;
}
