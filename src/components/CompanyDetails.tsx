import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Copy,
  Check,
  Building2,
  MapPin,
  Calendar,
  IndianRupee,
  History,
  Hash,
  Info,
} from 'lucide-react';
import type { SearchResult } from '../types/company';
import { extractCinMetadata } from '../utils/normalization';
import { formatCapitalCompact, formatCapitalExact, formatDate } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';
import { MatchBadge } from './MatchBadge';

interface CompanyDetailsProps {
  selectedResult: SearchResult | null;
  copiedCin: string | null;
  showMatchInfo: boolean;
  onClose: () => void;
  onCopyCin: (cin: string) => void;
}

export const CompanyDetails: React.FC<CompanyDetailsProps> = ({
  selectedResult,
  copiedCin,
  showMatchInfo,
  onClose,
  onCopyCin,
}) => {
  useEffect(() => {
    if (!selectedResult) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedResult, onClose]);

  const company = selectedResult?.company ?? null;
  const isCopied = company ? copiedCin === company.companyNumber : false;
  const cinMeta = company ? extractCinMetadata(company.companyNumber) : null;

  return (
    <AnimatePresence>
      {selectedResult && company && cinMeta && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="company-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#040712]/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Glass Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#477BFF]/25 bg-[#0C1428]/95 backdrop-blur-2xl shadow-drawer"
          >
            {/* Subtle top luminous accent bar */}
            <div className="h-[2px] w-full bg-gradient-to-r from-[#477BFF] via-[#00D9FF] to-[#8765FF]" />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 sm:px-6 py-5">
              <div className="min-w-0 flex-1">
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <StatusBadge status={company.status} size="md" />
                  {showMatchInfo && (
                    <MatchBadge
                      label={selectedResult.matchLabel}
                      reason={selectedResult.matchReason}
                    />
                  )}
                </div>
                <h2
                  id="company-drawer-title"
                  className="text-lg sm:text-xl font-bold tracking-tight text-white leading-snug"
                >
                  {company.name}
                </h2>
                {company.oldName && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#C4B5FD]">
                    <History className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#8765FF]" />
                    <span>
                      <span className="text-[#9AA9C5]">Previously known as </span>
                      <span className="font-semibold text-[#DDD6FE]">{company.oldName}</span>
                    </span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#9AA9C5] hover:border-white/25 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Close company details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto scrollbar-thin px-5 sm:px-6 py-5 space-y-6">
              {/* CIN Highlight Card */}
              <div className="rounded-2xl border border-[#477BFF]/35 bg-gradient-to-br from-[#101A32] to-[#0C152B] p-4 shadow-[0_0_24px_rgba(71,123,255,0.12)]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00D9FF]">
                    <Hash className="h-3.5 w-3.5" />
                    Corporate Identification Number
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm sm:text-[15px] font-semibold text-white tracking-wide break-all">
                    {company.companyNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopyCin(company.companyNumber)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                      isCopied
                        ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                        : 'border-[#477BFF]/50 bg-[#477BFF]/20 text-[#7CEBFF] hover:bg-[#477BFF]/35 hover:text-white shadow-[0_0_16px_rgba(71,123,255,0.2)]'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy CIN
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Core Dataset Fields */}
              <div>
                <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                  Registered Record Details
                </h3>
                <dl className="divide-y divide-white/[0.06] rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <Building2 className="h-4 w-4 text-[#00D9FF] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-medium text-[#9AA9C5]">
                        Current Registered Name
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-white">{company.name}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <History className="h-4 w-4 text-[#8765FF] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-medium text-[#9AA9C5]">
                        Previous Company Name
                      </dt>
                      <dd className="mt-0.5 text-sm text-white">
                        {company.oldName ? (
                          <span className="font-medium text-[#DDD6FE]">{company.oldName}</span>
                        ) : (
                          <span className="text-[#9AA9C5]/65">No previous name recorded</span>
                        )}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <MapPin className="h-4 w-4 text-[#477BFF] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-medium text-[#9AA9C5]">
                        State of Registration
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-white">{company.state}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <Calendar className="h-4 w-4 text-[#00D9FF] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-medium text-[#9AA9C5]">
                        Date of Incorporation
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-white tabular-nums">
                        {formatDate(company.incorporated)}
                        {company.incorporated && (
                          <span className="ml-2 font-mono text-[11px] font-normal text-[#9AA9C5]/75">
                            ({company.incorporated})
                          </span>
                        )}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 px-4 py-3.5">
                    <IndianRupee className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[11px] font-medium text-[#9AA9C5]">
                        Paid-Up Capital (INR)
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-white tabular-nums">
                        {formatCapitalExact(company.paidUpCapitalInr)}
                        {company.paidUpCapitalInr !== null && (
                          <span className="ml-2 text-xs font-normal text-[#9AA9C5]">
                            ({formatCapitalCompact(company.paidUpCapitalInr)})
                          </span>
                        )}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              {/* Factual CIN Structural Breakdown */}
              {cinMeta.isValidFormat && (
                <div>
                  <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9AA9C5]">
                    CIN Structure Breakdown
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <p className="text-[11px] text-[#9AA9C5]">Listing Status</p>
                      <p className="mt-0.5 text-xs font-semibold text-white">
                        {cinMeta.listingStatus}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <p className="text-[11px] text-[#9AA9C5]">Company Class</p>
                      <p className="mt-0.5 text-xs font-semibold text-white">
                        {cinMeta.companyClass}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <p className="text-[11px] text-[#9AA9C5]">ROC State Code</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#7CEBFF]">
                        {cinMeta.stateCode}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <p className="text-[11px] text-[#9AA9C5]">Registration Sequence</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#7CEBFF]">
                        {cinMeta.registrationNumber}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Match Explanation */}
              {showMatchInfo && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#477BFF]/30 bg-[#477BFF]/12 p-3.5 text-xs text-[#CBD5E1]">
                  <Info className="h-4 w-4 text-[#00D9FF] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Why this company matched</p>
                    <p className="mt-0.5 text-[#9AA9C5]">{selectedResult.matchReason}.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 bg-[#080D1B]/80 px-5 sm:px-6 py-3.5">
              <p className="text-[11px] text-[#9AA9C5]/80 leading-relaxed">
                Every field shown comes directly from the verified FileSure CSV dataset. No
                fabricated or external attributes are added.
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
