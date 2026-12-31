import Fuse from 'fuse.js';
import type {
  Company,
  FilterState,
  MatchedField,
  SearchMatchLabel,
  SearchResult,
  SortOption,
} from '../types/company.ts';
import {
  cleanSearchQuery,
  extractCoreCompanyName,
  isLikelyCinQuery,
  levenshteinDistance,
  normalizeCin,
  normalizeCompanyName,
} from './normalization.ts';

/**
 * Computes token coverage ratio: fraction of query tokens matched in target tokens
 * (exact or strong prefix/fuzzy match).
 */
function tokenCoverage(
  queryTokens: string[],
  targetTokens: string[]
): { exactCount: number; prefixCount: number; fuzzyCount: number; ratio: number } {
  if (!queryTokens.length || !targetTokens.length) {
    return { exactCount: 0, prefixCount: 0, fuzzyCount: 0, ratio: 0 };
  }

  let exactCount = 0;
  let prefixCount = 0;
  let fuzzyCount = 0;

  for (const qt of queryTokens) {
    if (targetTokens.includes(qt)) {
      exactCount++;
      continue;
    }
    if (qt.length >= 2 && targetTokens.some((tt) => tt.startsWith(qt))) {
      prefixCount++;
      continue;
    }
    // Mild typo tolerance per token (max 1 edit for len 4..6, max 2 for len >= 7)
    const maxDist = qt.length >= 7 ? 2 : qt.length >= 4 ? 1 : 0;
    if (
      maxDist > 0 &&
      targetTokens.some((tt) => Math.abs(tt.length - qt.length) <= maxDist && levenshteinDistance(qt, tt) <= maxDist)
    ) {
      fuzzyCount++;
    }
  }

  const weighted = exactCount * 1.0 + prefixCount * 0.85 + fuzzyCount * 0.7;
  return {
    exactCount,
    prefixCount,
    fuzzyCount,
    ratio: weighted / queryTokens.length,
  };
}

/**
 * Builds an efficient, reusable hybrid search engine backed by Fuse.js
 * with strict priority ranking and noise filtering.
 *
 * Priority tiers:
 *   1. Exact CIN
 *   2. Exact current company name (raw or normalized, incl. Pvt Ltd <-> Private Limited & (India) <-> India)
 *   3. Exact previous company name (raw or normalized)
 *   4. Strong partial matches (CIN fragments, prefix, substring, or full token coverage)
 *   5. Calibrated Fuse.js fuzzy matches (typo tolerance without irrelevant noise)
 */
export class CompanySearchEngine {
  private readonly companies: Company[];
  private readonly fuseName: Fuse<Company>;
  private readonly fuseOldName: Fuse<Company>;
  private readonly cinMap: Map<string, Company>;
  private readonly nameMap: Map<string, Company[]>;
  private readonly oldNameMap: Map<string, Company[]>;

  constructor(companies: Company[]) {
    this.companies = companies;
    this.cinMap = new Map();
    this.nameMap = new Map();
    this.oldNameMap = new Map();

    const withOldName: Company[] = [];

    for (const company of companies) {
      this.cinMap.set(company.normalizedCin, company);

      const nameList = this.nameMap.get(company.normalizedName) ?? [];
      nameList.push(company);
      this.nameMap.set(company.normalizedName, nameList);

      if (company.oldName && company.normalizedOldName) {
        withOldName.push(company);
        const oldList = this.oldNameMap.get(company.normalizedOldName) ?? [];
        oldList.push(company);
        this.oldNameMap.set(company.normalizedOldName, oldList);
      }
    }

    this.fuseName = new Fuse(companies, {
      keys: [
        { name: 'coreName', weight: 0.55 },
        { name: 'normalizedName', weight: 0.35 },
        { name: 'name', weight: 0.1 },
      ],
      includeScore: true,
      threshold: 0.33,
      ignoreLocation: true,
      minMatchCharLength: 2,
      findAllMatches: false,
      shouldSort: true,
    });

    this.fuseOldName = new Fuse(withOldName, {
      keys: [
        { name: 'coreOldName', weight: 0.55 },
        { name: 'normalizedOldName', weight: 0.35 },
        { name: 'oldName', weight: 0.1 },
      ],
      includeScore: true,
      threshold: 0.33,
      ignoreLocation: true,
      minMatchCharLength: 2,
      findAllMatches: false,
      shouldSort: true,
    });
  }

  /**
   * Returns a count map of normalized company names for homonym differentiation.
   */
  public getDuplicateCount(company: Company): number {
    return this.nameMap.get(company.normalizedName)?.length ?? 1;
  }

  /**
   * Returns all companies matching the normalized query, ordered by strict priority.
   * Empty/whitespace query returns an empty array (UI handles browse/initial state).
   */
  public search(rawQuery: string): SearchResult[] {
    const cleaned = cleanSearchQuery(rawQuery);
    if (!cleaned) return [];

    const normCin = normalizeCin(cleaned);
    const normQuery = normalizeCompanyName(cleaned);
    const coreQuery = extractCoreCompanyName(normQuery);

    // Reject pure symbol queries like "???" or "---"
    if (!normCin && !normQuery) return [];

    const resultsByCin = new Map<string, SearchResult>();

    const upsertResult = (candidate: SearchResult) => {
      const existing = resultsByCin.get(candidate.company.companyNumber);
      if (!existing) {
        resultsByCin.set(candidate.company.companyNumber, candidate);
        return;
      }
      // Prefer lower tier (higher priority), then higher relevanceScore
      if (
        candidate.tier < existing.tier ||
        (candidate.tier === existing.tier && candidate.relevanceScore > existing.relevanceScore)
      ) {
        resultsByCin.set(candidate.company.companyNumber, candidate);
      }
    };

    // ------------------------------------------------------------------
    // TIER 1: Exact CIN match
    // ------------------------------------------------------------------
    const exactCinCompany = this.cinMap.get(normCin);
    if (exactCinCompany) {
      upsertResult({
        company: exactCinCompany,
        matchLabel: 'Exact Match',
        matchedField: 'cin',
        matchReason: 'Exact CIN match',
        relevanceScore: 1.0,
        tier: 1,
      });
    }

    // ------------------------------------------------------------------
    // TIER 2: Exact current company name match (raw or normalized)
    // ------------------------------------------------------------------
    if (normQuery) {
      const exactNames = this.nameMap.get(normQuery);
      if (exactNames) {
        for (const company of exactNames) {
          const isCharExact =
            company.name.toLowerCase() === cleaned.toLowerCase();
          upsertResult({
            company,
            matchLabel: 'Exact Match',
            matchedField: 'name',
            matchReason: isCharExact
              ? 'Exact registered name match'
              : 'Exact name match (normalized format)',
            relevanceScore: isCharExact ? 0.99 : 0.97,
            tier: 2,
          });
        }
      }
    }

    // ------------------------------------------------------------------
    // TIER 3: Exact previous company name match (raw or normalized)
    // ------------------------------------------------------------------
    if (normQuery) {
      const exactOldNames = this.oldNameMap.get(normQuery);
      if (exactOldNames) {
        for (const company of exactOldNames) {
          const isCharExact =
            (company.oldName ?? '').toLowerCase() === cleaned.toLowerCase();
          upsertResult({
            company,
            matchLabel: 'Previous Name Match',
            matchedField: 'oldName',
            matchReason: isCharExact
              ? 'Exact previous company name match'
              : 'Exact previous name match (normalized)',
            relevanceScore: isCharExact ? 0.95 : 0.93,
            tier: 3,
          });
        }
      }
    }

    // ------------------------------------------------------------------
    // TIER 4A: CIN fragment / partial CIN search
    // ------------------------------------------------------------------
    if (normCin.length >= 4 && isLikelyCinQuery(cleaned)) {
      for (const company of this.companies) {
        if (company.normalizedCin === normCin) continue; // Already Tier 1
        if (company.normalizedCin.includes(normCin)) {
          const startsWith = company.normalizedCin.startsWith(normCin);
          const ratio = normCin.length / company.normalizedCin.length;
          upsertResult({
            company,
            matchLabel: 'Similar Name',
            matchedField: 'cin',
            matchReason: startsWith
              ? 'Matches CIN prefix'
              : 'Matches CIN registration fragment',
            relevanceScore: Math.min(0.92, 0.72 + ratio * 0.18 + (startsWith ? 0.04 : 0)),
            tier: 4,
          });
        }
      }
    }

    // If the user typed a full 21-char valid CIN that wasn't in our dataset,
    // do NOT fall through to fuzzy name matching and return junk.
    if (/^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(normCin) && !exactCinCompany) {
      return [];
    }

    // ------------------------------------------------------------------
    // TIER 4B: Strong partial & token-coverage matches on name & oldName
    // ------------------------------------------------------------------
    const queryTokens = (coreQuery || normQuery)
      .split(' ')
      .filter((t) => t.length > 0);

    // If query is only generic legal words (e.g. "Private Limited"), use full normQuery tokens
    const effectiveTokens =
      queryTokens.length > 0 ? queryTokens : normQuery.split(' ').filter(Boolean);
    const effectiveQuery = coreQuery || normQuery;

    if (effectiveQuery.length >= 2 && !isLikelyCinQuery(cleaned)) {
      for (const company of this.companies) {
        // Check current name
        const targetCore = company.coreName || company.normalizedName;
        const targetTokens = targetCore.split(' ').filter(Boolean);
        const namePrefix =
          company.normalizedName.startsWith(normQuery) ||
          targetCore.startsWith(effectiveQuery);
        const nameSubstring =
          !namePrefix &&
          (company.normalizedName.includes(normQuery) ||
            targetCore.includes(effectiveQuery));
        const nameCov = tokenCoverage(effectiveTokens, targetTokens);

        const isCoreExact =
          coreQuery.length > 0 &&
          company.coreName === coreQuery &&
          company.normalizedName !== normQuery;

        if (isCoreExact) {
          upsertResult({
            company,
            matchLabel: 'Similar Name',
            matchedField: 'name',
            matchReason: 'Same core name with different entity type',
            relevanceScore: 0.91,
            tier: 4,
          });
        } else if (namePrefix) {
          const lengthRatio = Math.min(1, effectiveQuery.length / Math.max(1, targetCore.length));
          upsertResult({
            company,
            matchLabel: 'Similar Name',
            matchedField: 'name',
            matchReason: 'Starts with search term',
            relevanceScore: 0.8 + lengthRatio * 0.1,
            tier: 4,
          });
        } else if (nameSubstring) {
          const lengthRatio = Math.min(1, effectiveQuery.length / Math.max(1, targetCore.length));
          upsertResult({
            company,
            matchLabel: 'Similar Name',
            matchedField: 'name',
            matchReason: 'Contains exact search phrase',
            relevanceScore: 0.74 + lengthRatio * 0.08,
            tier: 4,
          });
        } else if (
          effectiveTokens.length >= 2 &&
          nameCov.exactCount + nameCov.prefixCount === effectiveTokens.length
        ) {
          upsertResult({
            company,
            matchLabel: 'Similar Name',
            matchedField: 'name',
            matchReason: 'Matches all keywords in company name',
            relevanceScore: 0.73 + (nameCov.exactCount / effectiveTokens.length) * 0.07,
            tier: 4,
          });
        }

        // Check previous name
        if (company.oldName && company.normalizedOldName) {
          const oldCore = company.coreOldName || company.normalizedOldName;
          const oldTokens = oldCore.split(' ').filter(Boolean);
          const oldPrefix =
            company.normalizedOldName.startsWith(normQuery) ||
            oldCore.startsWith(effectiveQuery);
          const oldSubstring =
            !oldPrefix &&
            (company.normalizedOldName.includes(normQuery) ||
              oldCore.includes(effectiveQuery));
          const oldCov = tokenCoverage(effectiveTokens, oldTokens);
          const isOldCoreExact =
            coreQuery.length > 0 &&
            company.coreOldName === coreQuery &&
            company.normalizedOldName !== normQuery;

          if (isOldCoreExact || oldPrefix || oldSubstring || (effectiveTokens.length >= 2 && oldCov.exactCount + oldCov.prefixCount === effectiveTokens.length)) {
            upsertResult({
              company,
              matchLabel: 'Previous Name Match',
              matchedField: 'oldName',
              matchReason: isOldCoreExact
                ? 'Matches previous core company name'
                : oldPrefix
                ? 'Previous name starts with search term'
                : 'Matches previous company name',
              relevanceScore: isOldCoreExact ? 0.87 : oldPrefix ? 0.79 : 0.73,
              tier: 4,
            });
          }
        }
      }
    }

    // ------------------------------------------------------------------
    // TIER 5: Typo-tolerant Fuse.js fuzzy matching (strict noise control)
    // ------------------------------------------------------------------
    // Only invoke fuzzy search for meaningful text queries (len >= 3) that are not CINs
    const fuzzyQuery = effectiveQuery.length >= 3 ? effectiveQuery : '';
    if (fuzzyQuery && !isLikelyCinQuery(cleaned)) {
      const nameHits = this.fuseName.search(fuzzyQuery);
      for (const hit of nameHits) {
        const fuseScore = hit.score ?? 1;
        // Strict cutoff avoids irrelevant filler results
        if (fuseScore > 0.34) continue;

        const targetCore = hit.item.coreName || hit.item.normalizedName;
        const targetTokens = targetCore.split(' ').filter(Boolean);
        const cov = tokenCoverage(effectiveTokens, targetTokens);

        // Require at least meaningful token alignment so unrelated words never sneak in
        if (effectiveTokens.length === 1) {
          const single = effectiveTokens[0];
          const maxDist = single.length >= 7 ? 2 : single.length >= 4 ? 1 : 0;
          const hasCloseToken = targetTokens.some(
            (tt) =>
              tt.startsWith(single) ||
              (single.length >= 4 && tt.includes(single)) ||
              (maxDist > 0 && levenshteinDistance(single, tt) <= maxDist)
          );
          if (!hasCloseToken) continue;
        } else if (cov.ratio < 0.55) {
          continue;
        }

        const label: SearchMatchLabel = fuseScore <= 0.18 ? 'Similar Name' : 'Possible Match';
        upsertResult({
          company: hit.item,
          matchLabel: label,
          matchedField: 'name' as MatchedField,
          matchReason:
            label === 'Similar Name'
              ? 'Close spelling match on registered name'
              : 'Fuzzy match on registered name',
          relevanceScore: Math.max(0.35, 0.7 - fuseScore * 0.8),
          tier: 5,
        });
      }

      const oldHits = this.fuseOldName.search(fuzzyQuery);
      for (const hit of oldHits) {
        const fuseScore = hit.score ?? 1;
        if (fuseScore > 0.34) continue;

        const targetCore = hit.item.coreOldName || hit.item.normalizedOldName;
        const targetTokens = targetCore.split(' ').filter(Boolean);
        const cov = tokenCoverage(effectiveTokens, targetTokens);

        if (effectiveTokens.length === 1) {
          const single = effectiveTokens[0];
          const maxDist = single.length >= 7 ? 2 : single.length >= 4 ? 1 : 0;
          const hasCloseToken = targetTokens.some(
            (tt) =>
              tt.startsWith(single) ||
              (single.length >= 4 && tt.includes(single)) ||
              (maxDist > 0 && levenshteinDistance(single, tt) <= maxDist)
          );
          if (!hasCloseToken) continue;
        } else if (cov.ratio < 0.55) {
          continue;
        }

        upsertResult({
          company: hit.item,
          matchLabel: 'Previous Name Match',
          matchedField: 'oldName',
          matchReason: 'Fuzzy match on previous company name',
          relevanceScore: Math.max(0.32, 0.68 - fuseScore * 0.8),
          tier: 5,
        });
      }
    }

    // Final deterministic sort: priority tier -> relevance score -> Active first -> name asc
    const results = Array.from(resultsByCin.values());
    results.sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (Math.abs(b.relevanceScore - a.relevanceScore) > 0.001) {
        return b.relevanceScore - a.relevanceScore;
      }
      const aActive = a.company.status === 'Active' ? 0 : 1;
      const bActive = b.company.status === 'Active' ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return a.company.name.localeCompare(b.company.name);
    });

    return results;
  }

  /**
   * Returns up to `limit` fast autocomplete suggestions for the search dropdown.
   */
  public getSuggestions(rawQuery: string, limit = 6): SearchResult[] {
    if (cleanSearchQuery(rawQuery).length < 2) return [];
    return this.search(rawQuery).slice(0, limit);
  }
}

/**
 * Applies state, status, previous-name filters, and sorting to a list of SearchResults.
 */
export function filterAndSortResults(
  results: SearchResult[],
  filters: FilterState,
  sortOverride?: SortOption
): SearchResult[] {
  const sort = sortOverride ?? filters.sort;

  const filtered = results.filter(({ company }) => {
    if (filters.states.length > 0 && !filters.states.includes(company.state)) {
      return false;
    }
    if (filters.statuses.length > 0 && !filters.statuses.includes(company.status)) {
      return false;
    }
    if (filters.hasPreviousName && !company.oldName) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];

  switch (sort) {
    case 'name_asc':
      sorted.sort((a, b) => {
        const cmp = a.company.name.localeCompare(b.company.name);
        return cmp !== 0 ? cmp : a.company.companyNumber.localeCompare(b.company.companyNumber);
      });
      break;
    case 'name_desc':
      sorted.sort((a, b) => {
        const cmp = b.company.name.localeCompare(a.company.name);
        return cmp !== 0 ? cmp : a.company.companyNumber.localeCompare(b.company.companyNumber);
      });
      break;
    case 'date_desc':
      sorted.sort((a, b) =>
        (b.company.incorporated ?? '').localeCompare(a.company.incorporated ?? '')
      );
      break;
    case 'date_asc':
      sorted.sort((a, b) =>
        (a.company.incorporated ?? '9999').localeCompare(b.company.incorporated ?? '9999')
      );
      break;
    case 'capital_desc':
      sorted.sort(
        (a, b) => (b.company.paidUpCapitalInr ?? -1) - (a.company.paidUpCapitalInr ?? -1)
      );
      break;
    case 'relevance':
    default:
      // Already ordered by relevance when coming from search()
      break;
  }

  return sorted;
}
