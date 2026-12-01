/**
 * Escapes special regular-expression characters in user-supplied filter terms
 * so MongoDB `$regex` queries cannot fail with `SyntaxError` or trigger ReDoS.
 */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a bounded MongoDB date-range filter (`$gte` / `$lte`) from optional ISO date strings.
 * Invalid date strings are ignored; date-only `YYYY-MM-DD` upper bounds extend to `23:59:59.999Z`
 * so records created on `dateTo` are included.
 */
export function buildIsoDateRangeFilter(
  dateFrom?: string,
  dateTo?: string,
): { $gte?: Date; $lte?: Date } | undefined {
  const range: { $gte?: Date; $lte?: Date } = {};

  if (dateFrom) {
    const start = new Date(dateFrom.trim());
    if (!Number.isNaN(start.getTime())) {
      range.$gte = start;
    }
  }

  if (dateTo) {
    const trimmed = dateTo.trim();
    const normalizedEnd = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
      ? `${trimmed}T23:59:59.999Z`
      : trimmed;
    const end = new Date(normalizedEnd);
    if (!Number.isNaN(end.getTime())) {
      range.$lte = end;
    }
  }

  return range.$gte || range.$lte ? range : undefined;
}
