import type { CinMetadata } from '../types/company.ts';

const ABBREVIATION_MAP: Record<string, string> = {
  pvt: 'private',
  ltd: 'limited',
  llp: 'llp',
  co: 'company',
  corp: 'corporation',
  intl: 'international',
  mfg: 'manufacturing',
  engg: 'engineering',
  inds: 'industries',
  indl: 'industrial',
};

const LEGAL_SUFFIX_TOKENS = new Set([
  'private',
  'public',
  'limited',
  'company',
  'llp',
  'opc',
]);

/**
 * Normalizes a company name or search query for reliable matching:
 * - Lowercases text
 * - Normalizes ampersands to "and"
 * - Strips punctuation and parentheses so "(India)" matches "India"
 * - Collapses extra whitespace
 * - Expands common Indian corporate abbreviations (e.g. "Pvt Ltd" -> "private limited")
 */
export function normalizeCompanyName(input: string): string {
  if (!input) return '';

  const cleaned = input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  return cleaned
    .split(' ')
    .map((token) => ABBREVIATION_MAP[token] ?? token)
    .join(' ');
}

/**
 * Strips generic corporate suffixes (Private, Limited, Company, etc.)
 * to compare core business names cleanly.
 */
export function extractCoreCompanyName(normalizedName: string): string {
  if (!normalizedName) return '';
  const tokens = normalizedName
    .split(' ')
    .filter((t) => t.length > 0 && !LEGAL_SUFFIX_TOKENS.has(t));
  return tokens.join(' ').trim();
}

/**
 * Normalizes a CIN / registration number by uppercasing and removing spaces/punctuation.
 */
export function normalizeCin(input: string): string {
  if (!input) return '';
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Normalizes general user search input by trimming and collapsing whitespace.
 */
export function cleanSearchQuery(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

/**
 * Checks if a query looks like an Indian CIN or partial CIN fragment.
 */
export function isLikelyCinQuery(rawQuery: string): boolean {
  const compact = normalizeCin(rawQuery);
  if (compact.length < 4) return false;

  // Full 21-char CIN format: U63241UP2023PTC100000
  if (/^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(compact)) return true;

  // Partial CIN prefixes/fragments containing digits and no spaces
  const hasSpaces = /\s/.test(rawQuery.trim());
  if (!hasSpaces && /[0-9]/.test(compact)) {
    if (/^[UL]\d{2,}/.test(compact)) return true;
    if (/^\d{5,6}$/.test(compact)) return true;
    if (/^[A-Z]{2}\d{4}/.test(compact)) return true;
    if (/(PTC|PLC)\d{1,6}$/.test(compact)) return true;
    if (/^[UL]\d{5}[A-Z]{2}/.test(compact)) return true;
  }

  return false;
}

/**
 * Tokenizes a normalized query for highlighting and token-based matching.
 * Deduplicates and ignores single-character noise tokens unless query is 1 char.
 */
export function getQueryTokens(rawQuery: string): string[] {
  const normalized = cleanSearchQuery(rawQuery)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  const tokens = normalized.split(' ');
  const expanded: string[] = [];

  for (const token of tokens) {
    if (!token) continue;
    expanded.push(token);
    const mapped = ABBREVIATION_MAP[token];
    if (mapped && mapped !== token) {
      expanded.push(mapped);
    }
    // Also add reverse abbreviation if user typed "private" / "limited" and CSV has "Pvt" / "Ltd"
    if (token === 'private') expanded.push('pvt');
    if (token === 'limited') expanded.push('ltd');
  }

  // Unique tokens sorted longest first so regex prefers full matches
  return Array.from(new Set(expanded)).sort((a, b) => b.length - a.length);
}

/**
 * Escapes special RegExp characters in user input safely.
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Factually decodes structural segments encoded inside an Indian CIN string.
 * Does NOT invent or infer any external registry facts.
 */
export function extractCinMetadata(cin: string): CinMetadata {
  const normalized = normalizeCin(cin);
  const match = normalized.match(/^([UL])(\d{5})([A-Z]{2})(\d{4})(PTC|PLC)(\d{6})$/);

  if (!match) {
    return {
      listingStatus: 'Unknown',
      stateCode: null,
      incorporationYear: null,
      companyClass: 'Unknown',
      registrationNumber: null,
      isValidFormat: false,
    };
  }

  const [, listingChar, , stateCode, year, classCode, regNo] = match;

  return {
    listingStatus: listingChar === 'L' ? 'Listed' : 'Unlisted',
    stateCode,
    incorporationYear: year,
    companyClass: classCode === 'PLC' ? 'Public Limited' : 'Private Limited',
    registrationNumber: regNo,
    isValidFormat: true,
  };
}

/**
 * Computes normalized Levenshtein similarity between two strings in [0, 1].
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }

  return prev[b.length];
}
