import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  History,
  Check,
} from 'lucide-react';
import type { DatasetSummary, FilterState } from '../types/company';

interface FilterPanelProps {
  summary: DatasetSummary;
  filters: FilterState;
  activeFilterCount: number;
  onToggleState: (state: string) => void;
  onToggleStatus: (status: string) => void;
  onToggleHasPreviousName: () => void;
  onClearAll: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  summary,
  filters,
  activeFilterCount,
  onToggleState,
  onToggleStatus,
  onToggleHasPreviousName,
  onClearAll,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const filterContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#00D9FF]" />
          <h2 className="text-sm font-semibold text-white">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#477BFF] px-1.5 text-[11px] font-semibold text-white tabular-nums shadow-[0_0_12px_rgba(71,123,255,0.5)]">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#00D9FF] hover:text-white transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Company Status Filter */}
      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
          Company Status
        </h3>
        <div className="space-y-1.5">
          {summary.statuses.map((item) => {
            const checked = filters.statuses.includes(item.name);
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onToggleStatus(item.name)}
                aria-pressed={checked}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                  checked
                    ? 'border-[#477BFF]/55 bg-[#477BFF]/18 text-white font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/15 text-[#CBD5E1]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-[#00D9FF] bg-[#477BFF] text-white shadow-[0_0_8px_rgba(0,217,255,0.4)]'
                        : 'border-white/20 bg-white/[0.04]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="ml-2 text-[11px] text-[#9AA9C5]/80 tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Previous Name Toggle */}
      <div className="border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={onToggleHasPreviousName}
          aria-pressed={filters.hasPreviousName}
          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
            filters.hasPreviousName
              ? 'border-[#8765FF]/60 bg-[#8765FF]/20 text-white font-medium shadow-[0_0_16px_rgba(135,101,255,0.2)]'
              : 'border-white/10 bg-white/[0.03] text-[#CBD5E1] hover:bg-white/[0.07] hover:border-white/20'
          }`}
        >
          <span className="flex items-center gap-2">
            <History
              className={`h-3.5 w-3.5 shrink-0 ${
                filters.hasPreviousName ? 'text-[#C4B5FD]' : 'text-[#9AA9C5]'
              }`}
            />
            <span>Has previous name</span>
          </span>
          <span className="text-[11px] text-[#9AA9C5]/80 tabular-nums">
            {summary.withPreviousNameCount}
          </span>
        </button>
      </div>

      {/* State Filter */}
      <div className="border-t border-white/10 pt-5">
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
          State
        </h3>
        <div className="max-h-72 space-y-1 overflow-y-auto scrollbar-thin pr-1">
          {summary.states.map((item) => {
            const checked = filters.states.includes(item.name);
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onToggleState(item.name)}
                aria-pressed={checked}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-xs transition-all ${
                  checked
                    ? 'border-[#477BFF]/55 bg-[#477BFF]/18 text-white font-medium'
                    : 'border-transparent hover:bg-white/[0.05] text-[#CBD5E1]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-[#00D9FF] bg-[#477BFF] text-white'
                        : 'border-white/20 bg-white/[0.04]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="ml-2 text-[11px] text-[#9AA9C5]/80 tabular-nums">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <aside aria-label="Filter companies" className="w-full lg:w-64 shrink-0">
      {/* Mobile collapsible trigger */}
      <div className="lg:hidden mb-3">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="glass-panel flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-white"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#00D9FF]" />
            <span>Filter Results</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#477BFF] px-1.5 text-[11px] font-semibold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </span>
          {mobileOpen ? (
            <ChevronUp className="h-4 w-4 text-[#9AA9C5]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#9AA9C5]" />
          )}
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="glass-panel mt-2 rounded-2xl p-4">
                {filterContent}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop sticky glass panel */}
      <div className="hidden lg:block sticky top-24 glass-panel rounded-2xl p-4">
        {filterContent}
      </div>
    </aside>
  );
};
