type ClassInput = string | false | null | undefined;

/**
 * Lightweight zero-dependency utility to join conditional CSS class names.
 */
export function cn(...inputs: readonly ClassInput[]): string {
  return inputs.filter((value): value is string => typeof value === 'string' && value.trim().length > 0).join(' ');
}
