import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Database, History, Compass, ShieldCheck } from 'lucide-react';
import type { SearchResult } from '../types/company';
import { formatCount } from '../utils/formatters';
import { SearchBar } from './SearchBar';
import { CorporateGlobe3D } from './CorporateGlobe3D';

interface HeroSectionProps {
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
  compact: boolean;
  totalIndexed: number;
  withPreviousNameCount: number;
  statesCount: number;
}

const EXAMPLE_QUERIES = [
  { label: 'Bluepeak', description: 'Partial name' },
  { label: 'Everline Foods Pvt Ltd', description: 'Previous name' },
  { label: 'U63241UP2023PTC100000', description: 'Exact CIN' },
  { label: 'Chandika Textils', description: 'Typo tolerant' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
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
  compact,
  totalIndexed,
  withPreviousNameCount,
  statesCount,
}) => {
  // Compact top search mode when actively exploring results
  if (compact) {
    return (
      <section className="relative z-30 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="mx-auto max-w-3xl">
          <SearchBar
            query={query}
            onChange={onChange}
            onSubmit={onSubmit}
            onClear={onClear}
            isSearching={isSearching}
            suggestions={suggestions}
            recentSearches={recentSearches}
            onRemoveRecent={onRemoveRecent}
            onClearRecent={onClearRecent}
            onSelectCompany={onSelectCompany}
            inputRef={inputRef}
            compact
          />
          <p className="mt-2.5 text-center text-[11px] text-[#9AA9C5]/80">
            Search across <span className="text-white font-medium tabular-nums">{formatCount(totalIndexed)}</span> verified Indian company records · Supports exact names, previous names, CIN &amp; fuzzy typos
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-10 sm:pb-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
        {/* LEFT SIDE: Typography + Search Experience */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative z-20"
        >
          {/* Premium badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/30 bg-[#101A32]/75 px-3.5 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(0,217,255,0.12)] mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span className="text-[11px] font-semibold tracking-[0.16em] text-[#7CEBFF] uppercase">
              Intelligence for the Corporate World
            </span>
          </div>

          {/* Striking Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-[-0.035em] text-white leading-[1.06]">
            Discover.{' '}
            <span className="text-gradient-cyan">Verify.</span>
            <br />
            <span className="text-gradient-brand">Connect.</span>
          </h1>

          {/* Supporting Description */}
          <p className="mt-5 max-w-xl text-base sm:text-[17px] text-[#9AA9C5] leading-relaxed">
            Explore India&apos;s corporate ecosystem with intelligent company discovery,
            accurate search and powerful data exploration.
          </p>

          {/* Prominent Search Interface */}
          <div className="mt-8 max-w-2xl">
            <SearchBar
              query={query}
              onChange={onChange}
              onSubmit={onSubmit}
              onClear={onClear}
              isSearching={isSearching}
              suggestions={suggestions}
              recentSearches={recentSearches}
              onRemoveRecent={onRemoveRecent}
              onClearRecent={onClearRecent}
              onSelectCompany={onSelectCompany}
              inputRef={inputRef}
            />

            {/* Quick sample queries sourced from actual CSV */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#9AA9C5]/75 font-medium">Try:</span>
              {EXAMPLE_QUERIES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => onSubmit(sample.label)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-white/90 hover:border-[#00D9FF]/45 hover:bg-[#477BFF]/15 hover:text-[#7CEBFF] transition-all"
                >
                  <span className="font-medium">{sample.label}</span>
                  <span className="text-[10px] text-[#9AA9C5]/70 hidden sm:inline">
                    {sample.description}
                  </span>
                </button>
              ))}
            </div>

            {/* Trust Indicator showing actual dataset count */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#9AA9C5]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#00D9FF]" />
                <span>
                  <strong className="text-white tabular-nums">
                    {totalIndexed > 0 ? formatCount(totalIndexed) : '—'}
                  </strong>{' '}
                  verified records indexed
                </span>
              </span>
              <span className="hidden sm:inline text-white/20">•</span>
              <span className="inline-flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-[#8765FF]" />
                <span>
                  <strong className="text-white tabular-nums">
                    {withPreviousNameCount}
                  </strong>{' '}
                  previous names linked
                </span>
              </span>
              <span className="hidden sm:inline text-white/20">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[#477BFF]" />
                <span>
                  <strong className="text-white tabular-nums">{statesCount}</strong> states covered
                </span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* RIGHT SIDE: 3D Digital Data Globe + Floating Glassmorphism Cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative h-[320px] sm:h-[400px] lg:h-[480px] flex items-center justify-center"
        >
          <CorporateGlobe3D />

          {/* Floating Glass Card 1: Verified Companies Count */}
          <div className="glass-card animate-float-slow pointer-events-none absolute top-4 left-2 sm:top-8 sm:left-0 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#477BFF]/20 text-[#00D9FF] border border-[#477BFF]/35">
              <Database className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-bold text-white tabular-nums">
                {totalIndexed > 0 ? `${formatCount(totalIndexed)} Companies` : '600 Companies'}
              </p>
              <p className="text-[10px] text-[#9AA9C5]">Verified CSV registry</p>
            </div>
          </div>

          {/* Floating Glass Card 2: Intelligent Search */}
          <div className="glass-card animate-float-delayed pointer-events-none absolute bottom-10 left-3 sm:bottom-12 sm:left-4 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-bold text-white">Intelligent Search</p>
              <p className="text-[10px] text-[#9AA9C5]">CIN, fuzzy &amp; exact tiers</p>
            </div>
          </div>

          {/* Floating Glass Card 3: Corporate Discovery */}
          <div className="glass-card animate-float-reverse pointer-events-none absolute top-1/2 -translate-y-1/2 right-1 sm:-right-2 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#8765FF]/20 text-[#C4B5FD] border border-[#8765FF]/35">
              <History className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-bold text-white">Corporate Discovery</p>
              <p className="text-[10px] text-[#9AA9C5]">
                {withPreviousNameCount} former identities
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
