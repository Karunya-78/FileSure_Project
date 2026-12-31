import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Search, History, Filter, Database } from 'lucide-react';
import type { DatasetSummary } from '../types/company';
import { formatCount, getIncorporationYear } from '../utils/formatters';

interface AboutModalProps {
  isOpen: boolean;
  summary: DatasetSummary | null;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, summary, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const earliest = getIncorporationYear(summary?.earliestIncorporation ?? null);
  const latest = getIncorporationYear(summary?.latestIncorporation ?? null);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#040712]/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[#477BFF]/30 bg-[#0C1428]/95 backdrop-blur-2xl shadow-[0_24px_80px_rgba(2,6,23,0.9)]"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-[#477BFF] via-[#00D9FF] to-[#8765FF]" />

            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#477BFF] to-[#00D9FF] text-white shadow-[0_0_20px_rgba(71,123,255,0.45)]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 id="about-modal-title" className="text-lg font-bold text-white">
                    FileSure – Company Intelligence
                  </h2>
                  <p className="text-xs text-[#9AA9C5]">
                    Discover. Verify. Connect.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#9AA9C5] hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Close about dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5 text-sm text-[#9AA9C5] leading-relaxed">
              <p>
                FileSure is a futuristic, client-side Indian company discovery platform built for
                business professionals, chartered accountants, financial analysts, lawyers, and
                researchers. All search and filtering run directly against the provided CSV
                dataset with zero backend dependencies.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <Search className="h-4 w-4 text-[#00D9FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Hybrid Ranked Search</p>
                    <p className="text-[11px] text-[#9AA9C5] mt-0.5">
                      Exact CIN, exact name, previous name, partial phrases, then calibrated Fuse.js fuzzy matches.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <History className="h-4 w-4 text-[#8765FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Previous Name Resolution</p>
                    <p className="text-[11px] text-[#9AA9C5] mt-0.5">
                      Matches normalized corporate suffixes like Pvt Ltd and Private Limited seamlessly.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <Filter className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Dynamic Faceted Filters</p>
                    <p className="text-[11px] text-[#9AA9C5] mt-0.5">
                      States and statuses are extracted live from the CSV and combine with search &amp; sorting.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <Database className="h-4 w-4 text-[#477BFF] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-white">Verified CSV Source</p>
                    <p className="text-[11px] text-[#9AA9C5] mt-0.5">
                      {summary
                        ? `${formatCount(summary.totalCompanies)} records · ${summary.states.length} states · ${earliest && latest ? `${earliest}–${latest}` : 'verified'}`
                        : 'Loaded from local CSV dataset'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-[#9AA9C5]">
                <strong className="text-white">Keyboard Shortcuts:</strong> Press{' '}
                <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">
                  /
                </kbd>{' '}
                or{' '}
                <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">
                  Ctrl+K
                </kbd>{' '}
                anywhere to focus search. Use arrow keys for suggestions and{' '}
                <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">
                  Esc
                </kbd>{' '}
                to close drawers or modals.
              </div>
            </div>

            <div className="flex justify-end border-t border-white/10 bg-[#080D1B]/80 px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-gradient-to-r from-[#477BFF] to-[#00C6F0] px-4 py-2 text-xs font-semibold text-white shadow-btn-glow hover:brightness-110 transition-all"
              >
                Back to Explorer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
