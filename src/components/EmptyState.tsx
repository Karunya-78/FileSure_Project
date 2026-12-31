import React from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  SearchX,
  AlertTriangle,
  RotateCcw,
  Building2,
  History,
  ArrowRight,
  Clock,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { DatasetSummary } from '../types/company';
import { formatCount, getIncorporationYear } from '../utils/formatters';

interface EmptyStateProps {
  variant: 'initial' | 'no-results' | 'error';
  query?: string;
  errorMessage?: string;
  summary?: DatasetSummary | null;
  recentSearches?: string[];
  hasActiveFilters?: boolean;
  onSelectQuery?: (q: string) => void;
  onClearFilters?: () => void;
  onClearSearch?: () => void;
  onBrowseActive?: () => void;
  onBrowseWithOldName?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant,
  query,
  errorMessage,
  summary,
  recentSearches = [],
  hasActiveFilters = false,
  onSelectQuery,
  onClearFilters,
  onClearSearch,
  onBrowseActive,
  onBrowseWithOldName,
}) => {
  if (variant === 'error') {
    return (
      <div className="glass-panel mx-auto max-w-xl rounded-2xl border-rose-500/35 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 border border-rose-400/30">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-white">Unable to load company dataset</h3>
        <p className="mt-2 text-sm text-[#9AA9C5]">
          {errorMessage || 'An unexpected error occurred while reading the CSV file.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#477BFF] to-[#00C6F0] px-4 py-2 text-sm font-semibold text-white shadow-btn-glow hover:brightness-110 transition-all"
        >
          <RotateCcw className="h-4 w-4" />
          Reload Application
        </button>
      </div>
    );
  }

  if (variant === 'no-results') {
    return (
      <div className="glass-panel rounded-2xl px-6 py-12 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/10 text-[#9AA9C5]">
          <SearchX className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-white">
          No companies found for your search.
        </h3>
        {query && (
          <p className="mt-1.5 text-sm text-[#9AA9C5]">
            No verified records matched{' '}
            <span className="font-semibold text-[#7CEBFF]">&ldquo;{query}&rdquo;</span>
            {hasActiveFilters ? ' with the active filters applied' : ''}.
          </p>
        )}

        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00D9FF] mb-2">
            Search Tips
          </p>
          <ul className="space-y-1.5 text-xs text-[#9AA9C5] list-disc pl-4">
            <li>Check spelling or try fewer keywords.</li>
            <li>Try the full registered company name.</li>
            <li>Search using the 21-character CIN or a partial CIN number.</li>
            <li>Try a previous company name if the entity was renamed.</li>
            {hasActiveFilters && <li>Remove one or more state/status filters.</li>}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Remove Filters
            </button>
          )}
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#477BFF] to-[#00C6F0] px-4 py-2 text-xs font-semibold text-white shadow-btn-glow hover:brightness-110 transition-all"
            >
              <Search className="h-3.5 w-3.5" />
              Start New Search
            </button>
          )}
        </div>
      </div>
    );
  }

  // Initial dark-luxury discovery band below Hero
  const activeCount = summary?.statuses.find((s) => s.name === 'Active')?.count ?? 0;
  const earliestYear = getIncorporationYear(summary?.earliestIncorporation ?? null);
  const latestYear = getIncorporationYear(summary?.latestIncorporation ?? null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Capability Bento Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 transition-all hover:border-[#477BFF]/40 hover:shadow-glass-hover">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#477BFF]/18 border border-[#477BFF]/35 text-[#7FB0FF]">
            <Sparkles className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-white">Intelligent Ranked Search</h3>
          <p className="mt-1.5 text-xs text-[#9AA9C5] leading-relaxed">
            Prioritizes exact CIN, registered name, previous identity, and calibrated Fuse.js fuzzy matches.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 transition-all hover:border-[#8765FF]/45 hover:shadow-glass-hover">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8765FF]/18 border border-[#8765FF]/35 text-[#C4B5FD]">
            <History className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-white">Previous Name Discovery</h3>
          <p className="mt-1.5 text-xs text-[#9AA9C5] leading-relaxed">
            Trace renamed companies instantly across{' '}
            <span className="text-white font-medium tabular-nums">
              {summary?.withPreviousNameCount ?? 90}
            </span>{' '}
            verified historical name links.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 transition-all hover:border-[#00D9FF]/45 hover:shadow-glass-hover">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D9FF]/15 border border-[#00D9FF]/30 text-[#00D9FF]">
            <Zap className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-white">Instant Local Lookup</h3>
          <p className="mt-1.5 text-xs text-[#9AA9C5] leading-relaxed">
            All {summary ? formatCount(summary.totalCompanies) : '600'} CSV records are indexed right in your browser for sub-millisecond filtering.
          </p>
        </div>
      </div>

      {/* Interactive Explore CTA + Verified Registry Stats */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold tracking-tight text-white">
              Your next company discovery starts here.
            </h2>
            <p className="mt-2 text-sm text-[#9AA9C5] leading-relaxed">
              Jump directly into active Indian corporate records or inspect entities with
              recorded previous names.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {onBrowseActive && (
                <button
                  type="button"
                  onClick={onBrowseActive}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#477BFF] to-[#00C6F0] px-4 py-2.5 text-xs font-semibold text-white shadow-btn-glow hover:brightness-110 transition-all"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Explore Active Companies ({formatCount(activeCount)})
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              {onBrowseWithOldName && summary && (
                <button
                  type="button"
                  onClick={onBrowseWithOldName}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#8765FF]/40 bg-[#8765FF]/15 px-4 py-2.5 text-xs font-semibold text-[#DDD6FE] hover:bg-[#8765FF]/25 hover:text-white transition-colors"
                >
                  <History className="h-3.5 w-3.5" />
                  With Previous Names ({formatCount(summary.withPreviousNameCount)})
                </button>
              )}
            </div>
          </div>

          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 lg:min-w-[270px]">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                  Indexed
                </p>
                <p className="mt-1 text-xl font-bold text-white tabular-nums">
                  {formatCount(summary.totalCompanies)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                  States
                </p>
                <p className="mt-1 text-xl font-bold text-[#00D9FF] tabular-nums">
                  {summary.states.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                  Active
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-400 tabular-nums">
                  {formatCount(activeCount)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                  Span
                </p>
                <p className="mt-1 text-base font-bold text-[#C4B5FD] tabular-nums leading-7">
                  {earliestYear && latestYear ? `${earliestYear}–${latestYear}` : '—'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && onSelectQuery && (
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="mb-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
              <Clock className="h-3.5 w-3.5 text-[#00D9FF]" />
              Recent Searches
            </p>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSelectQuery(term)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-white/90 hover:border-[#00D9FF]/45 hover:bg-[#477BFF]/15 hover:text-[#7CEBFF] transition-all"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
