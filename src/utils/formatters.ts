const inrExactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats paid-up capital in compact Indian units (Cr / L) with fallback.
 */
export function formatCapitalCompact(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return 'Not disclosed';
  if (amount >= 1_00_00_000) {
    return `₹${(amount / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (amount >= 1_00_000) {
    return `₹${(amount / 1_00_000).toFixed(2)} L`;
  }
  return inrExactFormatter.format(amount);
}

/**
 * Formats paid-up capital with exact Indian digit grouping (e.g. ₹1,42,00,000).
 */
export function formatCapitalExact(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return 'Not disclosed';
  return inrExactFormatter.format(amount);
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Formats an ISO YYYY-MM-DD date string deterministically (e.g. "22 Jul 2023")
 * without timezone drift.
 */
export function formatDate(isoDate: string | null): string {
  if (!isoDate) return 'Not available';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const [, year, monthStr, dayStr] = match;
  const monthIdx = Number(monthStr) - 1;
  const monthName = MONTH_NAMES[monthIdx];
  if (!monthName) return isoDate;
  return `${Number(dayStr)} ${monthName} ${year}`;
}

/**
 * Returns year extracted from ISO date string.
 */
export function getIncorporationYear(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const match = isoDate.match(/^(\d{4})-/);
  return match ? match[1] : null;
}

/**
 * Formats a plain count using Indian number grouping.
 */
export function formatCount(count: number): string {
  return new Intl.NumberFormat('en-IN').format(count);
}
