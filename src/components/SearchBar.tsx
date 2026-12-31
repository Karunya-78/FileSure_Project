import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  Loader2,
  Clock,
  History,
  ArrowUpRight,
  CornerDownLeft,
  Trash2,
} from 'lucide-react';
import type { SearchResult } from '../types/company';
import { HighlightText } from './HighlightText';
import { StatusBadge } from './StatusBadge';
import { MatchBadge } from './MatchBadge';

interface SearchBarProps {
  query: string;
  onChange: (value: string) => void;
  onSubmit: (value?: string) => void;
  onClear: () => void;
  isSearching: boolean;
  suggestions: SearchResult[];
  recentSearches: string[];
  onRemoveRecent: (term: string) => void;
  onClearRecent: () => void;
  onSelectCompany: (result: SearchResult) => void;
  inputRef: React.RefObject<HTMLInputElement>;
  compact?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onChange,
  onSubmit,
  onClear,
  isSearching,
  suggestions,
  recentSearches,
  onRemoveRecent,
  onClearRecent,
  onSelectCompany,
  inputRef,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasQuery = query.trim().length >= 2;
  const showSuggestions = hasQuery && suggestions.length > 0;
  const showRecent = !hasQuery && recentSearches.length > 0;
  const dropdownVisible = isOpen && (showSuggestions || showRecent);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query, showSuggestions, showRecent]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const totalItems = showSuggestions
    ? suggestions.length
    : showRecent
    ? recentSearches.length
    : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      if (!dropdownVisible && (showSuggestions || showRecent)) {
        setIsOpen(true);
        return;
      }
      if (totalItems > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % totalItems);
      }
    } else if (e.key === 'ArrowUp') {
      if (totalItems > 0 && dropdownVisible) {
        e.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (dropdownVisible && activeIndex >= 0) {
        if (showSuggestions && suggestions[activeIndex]) {
          const picked = suggestions[activeIndex];
          onSubmit(picked.company.name);
          onSelectCompany(picked);
          setIsOpen(false);
          return;
        }
        if (showRecent && recentSearches[activeIndex]) {
          onSubmit(recentSearches[activeIndex]);
          setIsOpen(false);
          return;
        }
      }
      onSubmit(query);
      setIsOpen(false);
    } else if (e.key === 'Escape') {
      if (dropdownVisible) {
        setIsOpen(false);
      } else if (query) {
        onClear();
      } else {
        inputRef.current?.blur();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`relative flex items-center rounded-2xl border backdrop-blur-xl transition-all duration-200 ${
          isOpen
            ? 'border-[#477BFF]/80 bg-[#101A32]/90 shadow-search-glow'
            : 'border-white/15 bg-[#101A32]/72 hover:border-[#477BFF]/45 shadow-[0_12px_36px_rgba(2,6,23,0.55)]'
        } ${compact ? 'h-12' : 'h-14 sm:h-[62px]'}`}
      >
        <div className="flex items-center justify-center pl-4 sm:pl-5 pr-2.5 text-[#00D9FF]">
          {isSearching ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#00D9FF]" />
          ) : (
            <Search className="h-5 w-5" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search by company name, previous name or CIN..."
          aria-label="Search companies by registered name, previous name, or CIN"
          aria-expanded={dropdownVisible}
          aria-autocomplete="list"
          aria-controls="filesure-search-listbox"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          className={`h-full w-full flex-1 bg-transparent pr-2 text-white placeholder:text-[#9AA9C5]/70 focus:outline-none ${
            compact ? 'text-sm' : 'text-[15px] sm:text-base'
          }`}
        />

        <div className="flex items-center gap-1.5 pr-2 sm:pr-2.5">
          {query && (
            <button
              type="button"
              onClick={() => {
                onClear();
                inputRef.current?.focus();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-[#9AA9C5] hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Clear search"
              title="Clear search (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {!query && (
            <kbd
              className="hidden sm:inline-flex items-center rounded-lg border border-white/15 bg-white/[0.06] px-2 py-1 font-mono text-[11px] font-medium text-[#9AA9C5]"
              title="Press / or Ctrl+K to focus search"
            >
              /
            </kbd>
          )}

          <button
            type="button"
            onClick={() => {
              onSubmit(query);
              setIsOpen(false);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#477BFF] to-[#00C6F0] px-4 sm:px-5 font-semibold text-white shadow-btn-glow transition-all hover:brightness-110 active:scale-[0.98] ${
              compact ? 'h-9 text-xs' : 'h-10 sm:h-11 text-sm'
            }`}
          >
            <span className="hidden sm:inline">Search</span>
            <Search className="h-4 w-4 sm:hidden" />
          </button>
        </div>
      </div>

      {/* Futuristic Glass Dropdown */}
      <AnimatePresence>
        {dropdownVisible && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            id="filesure-search-listbox"
            role="listbox"
            className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-2xl border border-[#477BFF]/30 bg-[#0D162C]/95 backdrop-blur-2xl shadow-[0_24px_60px_rgba(2,6,23,0.85)]"
          >
            {showSuggestions && (
              <div>
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00D9FF]">
                    Top Matches
                  </span>
                  <span className="text-[11px] text-[#9AA9C5]/75 hidden sm:inline">
                    ↑↓ navigate · Enter to open · Esc to close
                  </span>
                </div>
                <ul className="max-h-[340px] overflow-y-auto scrollbar-thin divide-y divide-white/[0.06]">
                  {suggestions.map((result, idx) => {
                    const isActive = idx === activeIndex;
                    const { company } = result;
                    return (
                      <li key={company.companyNumber} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onSubmit(query);
                            onSelectCompany(result);
                            setIsOpen(false);
                          }}
                          className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                            isActive ? 'bg-[#477BFF]/18' : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <HighlightText
                                text={company.name}
                                query={query}
                                className="text-sm font-semibold text-white truncate"
                              />
                              <MatchBadge label={result.matchLabel} reason={result.matchReason} />
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#9AA9C5]">
                              <HighlightText
                                text={company.companyNumber}
                                query={query}
                                className="font-mono text-[11px] text-[#9AA9C5]"
                              />
                              <span>{company.state}</span>
                              {company.oldName && result.matchedField === 'oldName' && (
                                <span className="flex items-center gap-1 text-[#C4B5FD]">
                                  <History className="h-3 w-3 shrink-0" />
                                  <HighlightText
                                    text={`Formerly: ${company.oldName}`}
                                    query={query}
                                  />
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 pt-0.5">
                            <StatusBadge status={company.status} />
                            <ArrowUpRight className="h-4 w-4 text-[#9AA9C5]/60" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    onSubmit(query);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center justify-between border-t border-white/10 bg-[#477BFF]/10 px-4 py-2.5 text-xs font-medium text-[#7CEBFF] hover:bg-[#477BFF]/20 transition-colors"
                >
                  <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                  <CornerDownLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {showRecent && (
              <div>
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                    <Clock className="h-3.5 w-3.5 text-[#00D9FF]" />
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClearRecent();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9AA9C5] hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear
                  </button>
                </div>
                <ul className="py-1.5">
                  {recentSearches.map((term, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li
                        key={term}
                        role="option"
                        aria-selected={isActive}
                        className={`flex items-center justify-between px-4 py-2 transition-colors ${
                          isActive ? 'bg-[#477BFF]/18' : 'hover:bg-white/[0.05]'
                        }`}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onSubmit(term);
                            setIsOpen(false);
                          }}
                          className="flex flex-1 items-center gap-2.5 text-left text-sm text-white/90 min-w-0"
                        >
                          <Clock className="h-3.5 w-3.5 text-[#9AA9C5]/70 shrink-0" />
                          <span className="truncate">{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveRecent(term);
                          }}
                          className="ml-2 rounded-lg p-1 text-[#9AA9C5]/70 hover:bg-white/10 hover:text-white transition-colors"
                          aria-label={`Remove "${term}" from recent searches`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
