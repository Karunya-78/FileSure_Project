import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Company, FilterState, SearchResult, SortOption } from '../types/company';
import { formatCount } from '../utils/formatters';
import { CompanyTable } from './CompanyTable';
import { EmptyState } from './EmptyState';
import { LoadingSkeleton } from './LoadingSkeleton';

const PAGE_SIZE = 25;

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  isSearching: boolean;
  filters: FilterState;
  activeFilterCount: number;
  selectedCin: string | null;
  copiedCin: string | null;
  onSortChange: (sort: SortOption) => void;
  onToggleState: (state: string) => void;
  onToggleStatus: (status: string) => void;
  onToggleHasPreviousName: () => void;
  onClearAllFilters: () => void;
  onClearSearch: () => void;
  onSelectCompany: (result: SearchResult) => void;
  onCopyCin: (cin: string, event: React.MouseEvent) => void;
  getDuplicateCount: (company: Company) => number;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  query,
  results,
  isSearching,
  filters,
  activeFilterCount,
  selectedCin,
  copiedCin,
  onSortChange,
  onToggleState,
  onToggleStatus,
  onToggleHasPreviousName,
  onClearAllFilters,
  onClearSearch,
  onSelectCompany,
  onCopyCin,
  getDuplicateCount,
}) => {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [query, filters.states, filters.statuses, filters.hasPreviousName, filters.sort]);

  if (isSearching) {
    return <LoadingSkeleton rows={6} />;
  }

  const totalResults = results.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginated = results.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="min-w-0 flex-1 space-y-4"
    >
      {/* Toolbar: result count + sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-[#9AA9C5]">
          <span className="font-bold text-white tabular-nums">
            {formatCount(totalResults)}
          </span>{' '}
          {totalResults === 1 ? 'company' : 'companies'} found
          {query && (
            <>
              {' '}
              for <span className="font-semibold text-[#7CEBFF]">&ldquo;{query}&rdquo;</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="filesure-sort-select"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9AA9C5] shrink-0"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#00D9FF]" />
            Sort
          </label>
          <select
            id="filesure-sort-select"
            value={filters.sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-9 rounded-xl border border-white/15 bg-[#101A32]/85 px-3 text-xs font-medium text-white hover:border-[#477BFF]/60 focus:border-[#00D9FF] focus:outline-none transition-colors"
          >
            {query && <option value="relevance">Best Relevance</option>}
            <option value="name_asc">Company Name (A → Z)</option>
            <option value="name_desc">Company Name (Z → A)</option>
            <option value="date_desc">Incorporated (Newest)</option>
            <option value="date_asc">Incorporated (Oldest)</option>
            <option value="capital_desc">Paid-Up Capital (High → Low)</option>
          </select>
        </div>
      </div>

      {/* Active filter pills */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.statuses.map((status) => (
            <button
              key={`status-${status}`}
              type="button"
              onClick={() => onToggleStatus(status)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#477BFF]/40 bg-[#477BFF]/15 px-3 py-1 text-xs font-medium text-[#7FB0FF] hover:bg-[#477BFF]/25 transition-colors"
            >
              Status: {status}
              <X className="h-3 w-3" />
            </button>
          ))}
          {filters.states.map((state) => (
            <button
              key={`state-${state}`}
              type="button"
              onClick={() => onToggleState(state)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/12 px-3 py-1 text-xs font-medium text-[#7CEBFF] hover:bg-[#00D9FF]/20 transition-colors"
            >
              State: {state}
              <X className="h-3 w-3" />
            </button>
          ))}
          {filters.hasPreviousName && (
            <button
              type="button"
              onClick={onToggleHasPreviousName}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8765FF]/45 bg-[#8765FF]/15 px-3 py-1 text-xs font-medium text-[#C4B5FD] hover:bg-[#8765FF]/25 transition-colors"
            >
              Has previous name
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onClearAllFilters}
            className="ml-1 text-xs font-medium text-[#9AA9C5] hover:text-white underline-offset-2 hover:underline transition-colors"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results table or No-results state */}
      {totalResults === 0 ? (
        <EmptyState
          variant="no-results"
          query={query}
          hasActiveFilters={activeFilterCount > 0}
          onClearFilters={onClearAllFilters}
          onClearSearch={onClearSearch}
        />
      ) : (
        <>
          <CompanyTable
            results={paginated}
            query={query}
            selectedCin={selectedCin}
            copiedCin={copiedCin}
            showMatchBadges={query.trim().length > 0}
            getDuplicateCount={getDuplicateCount}
            onSelectCompany={onSelectCompany}
            onCopyCin={onCopyCin}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="glass-panel flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <p className="text-xs text-[#9AA9C5] tabular-nums">
                Showing{' '}
                <span className="font-semibold text-white">
                  {formatCount(startIdx + 1)}–{formatCount(Math.min(startIdx + PAGE_SIZE, totalResults))}
                </span>{' '}
                of <span className="font-semibold text-white">{formatCount(totalResults)}</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={safePage === 1}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                <span className="px-2 text-xs font-medium text-[#9AA9C5] tabular-nums">
                  Page <span className="text-white">{safePage}</span> / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={safePage === totalPages}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};
