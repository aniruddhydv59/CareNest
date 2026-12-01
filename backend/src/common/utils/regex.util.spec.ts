import { buildIsoDateRangeFilter, escapeRegex } from './regex.util';

describe('regex.util', () => {
  it('escapes regex metacharacters cleanly', () => {
    expect(escapeRegex('c++ [test](1)*?')).toBe('c\\+\\+ \\[test\\]\\(1\\)\\*\\?');
  });

  it('extends date-only YYYY-MM-DD dateTo to end of UTC day and ignores invalid dates', () => {
    const range = buildIsoDateRangeFilter('2026-12-01', '2026-12-05');
    expect(range?.$gte?.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(range?.$lte?.toISOString()).toBe('2026-12-05T23:59:59.999Z');

    expect(buildIsoDateRangeFilter('not-a-date', 'also-invalid')).toBeUndefined();
  });
});
