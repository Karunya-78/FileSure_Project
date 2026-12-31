import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { SearchResult, ToastMessage } from './types/company';
import { useCompanySearch } from './hooks/useCompanySearch';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FilterPanel } from './components/FilterPanel';
import { SearchResults } from './components/SearchResults';
import { CompanyDetails } from './components/CompanyDetails';
import { EmptyState } from './components/EmptyState';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { ToastContainer } from './components/ToastContainer';
import { AboutModal } from './components/AboutModal';

export function App() {
  const {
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
    displayedResults,
    suggestions,
    recentSearches,
    removeRecentSearch,
    clearRecentSearches,
    getDuplicateCount,
  } = useCompanySearch();

  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [copiedCin, setCopiedCin] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [aboutOpen, setAboutOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Global keyboard shortcut: '/' or 'Ctrl/Cmd + K' focuses the search bar
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAboutOpen(false);
        setSelectedResult(null);
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (e.key === '/' && !isEditable && !aboutOpen && !selectedResult) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, [aboutOpen, selectedResult]);

  // Copy CIN with Clipboard API + textarea fallback
  const handleCopyCin = useCallback(
    async (cin: string, event?: React.MouseEvent) => {
      if (event) {
        event.stopPropagation();
      }

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(cin);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = cin;
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }

        setCopiedCin(cin);
        pushToast(`Copied CIN ${cin}`, 'success');

        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedCin((prev) => (prev === cin ? null : prev));
        }, 1800);
      } catch {
        pushToast('Unable to copy CIN to clipboard.', 'error');
      }
    },
    [pushToast]
  );

  const handleSelectHome = useCallback(() => {
    setAboutOpen(false);
    setSelectedResult(null);
    clearSearch();
    clearAllFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearSearch, clearAllFilters]);

  const handleBrowseActive = useCallback(() => {
    clearSearch();
    clearAllFilters();
    toggleStatusFilter('Active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearSearch, clearAllFilters, toggleStatusFilter]);

  const handleBrowseWithOldName = useCallback(() => {
    clearSearch();
    clearAllFilters();
    toggleHasPreviousName();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearSearch, clearAllFilters, toggleHasPreviousName]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#080D1B] text-white overflow-x-clip">
      {/* Ambient dark-luxury atmospheric background */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute -top-40 -left-32 h-[540px] w-[540px] rounded-full bg-[#477BFF]/14 blur-[130px]" />
        <div className="absolute top-20 -right-24 h-[520px] w-[520px] rounded-full bg-[#00D9FF]/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-[#8765FF]/10 blur-[140px]" />
        <div className="absolute inset-0 bg-cosmic-grid opacity-80" />
      </div>

      {/* Main content layered cleanly above ambient glow */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          totalIndexed={summary?.totalCompanies ?? 0}
          activeView={aboutOpen ? 'about' : 'search'}
          onSelectHome={handleSelectHome}
          onExploreCompanies={handleBrowseActive}
          onOpenAbout={() => setAboutOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            query={query}
            onChange={setQuery}
            onSubmit={submitSearch}
            onClear={clearSearch}
            isSearching={isSearching}
            suggestions={suggestions}
            recentSearches={recentSearches}
            onRemoveRecent={removeRecentSearch}
            onClearRecent={clearRecentSearches}
            onSelectCompany={setSelectedResult}
            inputRef={searchInputRef}
            compact={hasActiveSearchOrFilter}
            totalIndexed={summary?.totalCompanies ?? 0}
            withPreviousNameCount={summary?.withPreviousNameCount ?? 0}
            statesCount={summary?.states.length ?? 0}
          />

          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 pb-12 sm:pb-16">
            {datasetError ? (
              <EmptyState variant="error" errorMessage={datasetError} />
            ) : isLoadingDataset ? (
              <LoadingSkeleton rows={6} />
            ) : !hasActiveSearchOrFilter ? (
              <EmptyState
                variant="initial"
                summary={summary}
                recentSearches={recentSearches}
                onSelectQuery={submitSearch}
                onBrowseActive={handleBrowseActive}
                onBrowseWithOldName={handleBrowseWithOldName}
              />
            ) : (
              <div className="flex flex-col lg:flex-row gap-6 items-start">
                {summary && (
                  <FilterPanel
                    summary={summary}
                    filters={filters}
                    activeFilterCount={activeFilterCount}
                    onToggleState={toggleStateFilter}
                    onToggleStatus={toggleStatusFilter}
                    onToggleHasPreviousName={toggleHasPreviousName}
                    onClearAll={clearAllFilters}
                  />
                )}

                <SearchResults
                  query={debouncedQuery}
                  results={displayedResults}
                  isSearching={isSearching}
                  filters={filters}
                  activeFilterCount={activeFilterCount}
                  selectedCin={selectedResult?.company.companyNumber ?? null}
                  copiedCin={copiedCin}
                  onSortChange={setSort}
                  onToggleState={toggleStateFilter}
                  onToggleStatus={toggleStatusFilter}
                  onToggleHasPreviousName={toggleHasPreviousName}
                  onClearAllFilters={clearAllFilters}
                  onClearSearch={() => {
                    clearSearch();
                    clearAllFilters();
                    searchInputRef.current?.focus();
                  }}
                  onSelectCompany={setSelectedResult}
                  onCopyCin={handleCopyCin}
                  getDuplicateCount={getDuplicateCount}
                />
              </div>
            )}
          </section>
        </main>

        <footer className="border-t border-white/10 bg-[#080D1B]/70 backdrop-blur-md py-6">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-[#9AA9C5]">
            <p>
              <span className="font-semibold text-white">FileSure</span> – Intelligent Company Discovery
              {summary ? ` · ${summary.totalCompanies} verified records indexed locally` : ''}
            </p>
            <p>
              Built with React, TypeScript, Three.js, Framer Motion &amp; Fuse.js
            </p>
          </div>
        </footer>
      </div>

      <CompanyDetails
        selectedResult={selectedResult}
        copiedCin={copiedCin}
        showMatchInfo={debouncedQuery.length > 0}
        onClose={() => setSelectedResult(null)}
        onCopyCin={(cin) => handleCopyCin(cin)}
      />

      <AboutModal
        isOpen={aboutOpen}
        summary={summary}
        onClose={() => setAboutOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
