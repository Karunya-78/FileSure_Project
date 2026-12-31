import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import companiesCsvRaw from '../data/companies.csv?raw';
import type {
  Company,
  DatasetSummary,
  FilterState,
  SearchResult,
  SortOption,
} from '../types/company';
import { parseCompaniesCsv } from '../utils/csvParser';
import { cleanSearchQuery } from '../utils/normalization';
import { CompanySearchEngine, filterAndSortResults } from '../utils/searchEngine';

const RECENT_SEARCHES_KEY = 'filesure_recent_searches_v1';
const MAX_RECENT_SEARCHES = 8;

const DEFAULT_FILTERS: FilterState = {
  states: [],
  statuses: [],
  hasPreviousName: false,
  sort: 'relevance',
};

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

function saveRecentSearches(items: string[]): void {
  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or privacy-mode errors safely
  }
}

export interface UseCompanySearchReturn {
  companies: Company[];
  summary: DatasetSummary | null;
  datasetError: string | null;
  isLoadingDataset: boolean;
  isSearching: boolean;
  query: string;
  debouncedQuery: string;
  setQuery: (value: string) => void;
  submitSearch: (value?: string) => void;
  clearSearch: () => void;
  filters: FilterState;
  toggleStateFilter: (state: string) => void;
  toggleStatusFilter: (status: string) => void;
  toggleHasPreviousName: () => void;
  setSort: (sort: SortOption) => void;
  clearAllFilters: () => void;
  activeFilterCount: number;
  hasActiveSearchOrFilter: boolean;
  rawSearchResults: SearchResult[];
  displayedResults: SearchResult[];
  suggestions: SearchResult[];
  recentSearches: string[];
  removeRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  getDuplicateCount: (company: Company) => number;
  totalMatchingCount: number;
}

export function useCompanySearch(): UseCompanySearchReturn {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [datasetError, setDatasetError] = useState<string | null>(null);
  const [isLoadingDataset, setIsLoadingDataset] = useState(true);

  const [query, setQueryState] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());

  const searchTimerRef = useRef<number | null>(null);

  // Parse the real bundled CSV dataset on mount
  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      try {
        const parsed = parseCompaniesCsv(companiesCsvRaw);
        if (cancelled) return;
        setCompanies(parsed.companies);
        setSummary(parsed.summary);
        setDatasetError(null);
      } catch (err) {
        if (cancelled) return;
        setDatasetError(
          err instanceof Error
            ? err.message
            : 'Unable to load the company dataset. Please verify the CSV file.'
        );
      } finally {
        if (!cancelled) {
          setIsLoadingDataset(false);
        }
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  // Build search engine once when dataset loads
  const engine = useMemo(() => {
    if (companies.length === 0) return null;
    return new CompanySearchEngine(companies);
  }, [companies]);

  // Debounce user query for responsive typing with realistic brief search state
  useEffect(() => {
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
    }

    const cleaned = cleanSearchQuery(query);
    if (!cleaned) {
      setDebouncedQuery('');
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimerRef.current = window.setTimeout(() => {
      setDebouncedQuery(cleaned);
      setIsSearching(false);
    }, 120);

    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
    };
  }, [query]);

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
  }, []);

  const addRecentSearch = useCallback((term: string) => {
    const cleaned = cleanSearchQuery(term);
    if (cleaned.length < 2) return;
    setRecentSearches((prev) => {
      const next = [
        cleaned,
        ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, MAX_RECENT_SEARCHES);
      saveRecentSearches(next);
      return next;
    });
  }, []);

  const submitSearch = useCallback(
    (value?: string) => {
      const target = cleanSearchQuery(value ?? query);
      if (value !== undefined) {
        setQueryState(value);
      }
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
      setDebouncedQuery(target);
      setIsSearching(false);
      if (target) {
        addRecentSearch(target);
      }
    },
    [query, addRecentSearch]
  );

  const clearSearch = useCallback(() => {
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
    }
    setQueryState('');
    setDebouncedQuery('');
    setIsSearching(false);
  }, []);

  const removeRecentSearch = useCallback((term: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== term);
      saveRecentSearches(next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    saveRecentSearches([]);
  }, []);

  const toggleStateFilter = useCallback((state: string) => {
    setFilters((prev) => ({
      ...prev,
      states: prev.states.includes(state)
        ? prev.states.filter((s) => s !== state)
        : [...prev.states, state],
    }));
  }, []);

  const toggleStatusFilter = useCallback((status: string) => {
    setFilters((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  }, []);

  const toggleHasPreviousName = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      hasPreviousName: !prev.hasPreviousName,
    }));
  }, []);

  const setSort = useCallback((sort: SortOption) => {
    setFilters((prev) => ({ ...prev, sort }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters((prev) => ({
      states: [],
      statuses: [],
      hasPreviousName: false,
      sort: prev.sort === 'relevance' ? 'relevance' : 'relevance',
    }));
  }, []);

  const activeFilterCount =
    filters.states.length +
    filters.statuses.length +
    (filters.hasPreviousName ? 1 : 0);

  const hasActiveSearchOrFilter =
    debouncedQuery.length > 0 || activeFilterCount > 0;

  // Instant autocomplete suggestions computed from live query
  const suggestions = useMemo(() => {
    if (!engine) return [];
    const cleaned = cleanSearchQuery(query);
    if (cleaned.length < 2) return [];
    return engine.getSuggestions(cleaned, 6);
  }, [engine, query]);

  // Base search results (before state/status filters)
  const rawSearchResults = useMemo<SearchResult[]>(() => {
    if (!engine) return [];
    if (debouncedQuery.length > 0) {
      return engine.search(debouncedQuery);
    }
    // When user applies filters without a search query, browse all matching companies
    if (activeFilterCount > 0) {
      return companies.map((company) => ({
        company,
        matchLabel: 'Exact Match',
        matchedField: 'name',
        matchReason: 'Filtered from indexed registry',
        relevanceScore: 1,
        tier: 1,
      }));
    }
    return [];
  }, [engine, debouncedQuery, activeFilterCount, companies]);

  // Apply combined filters and sorting
  const displayedResults = useMemo(() => {
    if (rawSearchResults.length === 0) return [];
    const effectiveSort: SortOption =
      debouncedQuery.length === 0 && filters.sort === 'relevance'
        ? 'name_asc'
        : filters.sort;
    return filterAndSortResults(rawSearchResults, filters, effectiveSort);
  }, [rawSearchResults, filters, debouncedQuery]);

  const getDuplicateCount = useCallback(
    (company: Company) => {
      return engine ? engine.getDuplicateCount(company) : 1;
    },
    [engine]
  );

  return {
    companies,
    summary,
    datasetError,
    isLoadingDataset,
    isSearching,
    query,
    debouncedQuery,
    setQuery,
    submitSearch,
    clearSearch,
    filters,
    toggleStateFilter,
    toggleStatusFilter,
    toggleHasPreviousName,
    setSort,
    clearAllFilters,
    activeFilterCount,
    hasActiveSearchOrFilter,
    rawSearchResults,
    displayedResults,
    suggestions,
    recentSearches,
    removeRecentSearch,
    clearRecentSearches,
    getDuplicateCount,
    totalMatchingCount: displayedResults.length,
  };
}
