import React from 'react';
import { History, ChevronRight, Copy, Check } from 'lucide-react';
import type { Company, SearchResult } from '../types/company';
import { formatCapitalCompact, formatDate } from '../utils/formatters';
import { HighlightText } from './HighlightText';
import { StatusBadge } from './StatusBadge';
import { MatchBadge } from './MatchBadge';

interface CompanyTableProps {
  results: SearchResult[];
  query: string;
  selectedCin: string | null;
  copiedCin: string | null;
  showMatchBadges: boolean;
  getDuplicateCount: (company: Company) => number;
  onSelectCompany: (result: SearchResult) => void;
  onCopyCin: (cin: string, event: React.MouseEvent) => void;
}

export const CompanyTable: React.FC<CompanyTableProps> = ({
  results,
  query,
  selectedCin,
  copiedCin,
  showMatchBadges,
  getDuplicateCount,
  onSelectCompany,
  onCopyCin,
}) => {
  return (
    <div className="glass-panel overflow-hidden rounded-2xl">
      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9AA9C5]">
              <th scope="col" className="py-3.5 pl-5 pr-3">Company</th>
              <th scope="col" className="px-3 py-3.5 whitespace-nowrap">CIN / Reg. No.</th>
              <th scope="col" className="px-3 py-3.5 whitespace-nowrap">State</th>
              <th scope="col" className="px-3 py-3.5 whitespace-nowrap">Status</th>
              <th scope="col" className="px-3 py-3.5 whitespace-nowrap">Incorporated</th>
              <th
                scope="col"
                className="hidden xl:table-cell px-3 py-3.5 text-right whitespace-nowrap"
              >
                Paid-Up Capital
              </th>
              <th scope="col" className="py-3.5 pl-2 pr-4 w-8">
                <span className="sr-only">Open details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {results.map((result) => {
              const { company } = result;
              const isSelected = selectedCin === company.companyNumber;
              const isCopied = copiedCin === company.companyNumber;
              const duplicateCount = getDuplicateCount(company);

              return (
                <tr
                  key={company.companyNumber}
                  onClick={() => onSelectCompany(result)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCompany(result);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${company.name} (${company.companyNumber})`}
                  className={`group cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00D9FF] ${
                    isSelected
                      ? 'bg-[#477BFF]/20'
                      : 'hover:bg-white/[0.045]'
                  }`}
                >
                  <td className="py-4 pl-5 pr-3 align-top max-w-[340px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <HighlightText
                        text={company.name}
                        query={query}
                        className="text-sm font-semibold text-white group-hover:text-[#7CEBFF] transition-colors leading-snug"
                      />
                      {showMatchBadges && (
                        <MatchBadge label={result.matchLabel} reason={result.matchReason} />
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      {company.oldName && (
                        <span className="inline-flex items-center gap-1 text-[#C4B5FD]">
                          <History className="h-3 w-3 shrink-0 text-[#8765FF]" />
                          <span className="text-[#9AA9C5]">Formerly:</span>
                          <HighlightText
                            text={company.oldName}
                            query={query}
                            className="font-medium text-[#DDD6FE]"
                          />
                        </span>
                      )}
                      {duplicateCount > 1 && (
                        <span
                          className="rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-[#9AA9C5]"
                          title="Multiple entities share this registered name; differentiate using CIN and State."
                        >
                          {duplicateCount} share name
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-4 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <HighlightText
                        text={company.companyNumber}
                        query={query}
                        className="font-mono text-xs text-[#CBD5E1]"
                      />
                      <button
                        type="button"
                        onClick={(e) => onCopyCin(company.companyNumber, e)}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 rounded-lg p-1 text-[#9AA9C5] hover:bg-white/10 hover:text-[#00D9FF] transition-all"
                        aria-label={`Copy CIN ${company.companyNumber}`}
                        title="Copy CIN"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="px-3 py-4 align-top whitespace-nowrap text-xs text-[#CBD5E1]">
                    {company.state}
                  </td>

                  <td className="px-3 py-4 align-top whitespace-nowrap">
                    <StatusBadge status={company.status} />
                  </td>

                  <td className="px-3 py-4 align-top whitespace-nowrap text-xs text-[#9AA9C5] tabular-nums">
                    {formatDate(company.incorporated)}
                  </td>

                  <td className="hidden xl:table-cell px-3 py-4 align-top text-right whitespace-nowrap text-xs font-medium text-white/90 tabular-nums">
                    {formatCapitalCompact(company.paidUpCapitalInr)}
                  </td>

                  <td className="py-4 pl-2 pr-4 align-middle text-right">
                    <ChevronRight className="h-4 w-4 text-[#9AA9C5]/40 group-hover:text-[#00D9FF] group-hover:translate-x-0.5 transition-all" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <ul className="md:hidden divide-y divide-white/[0.06]">
        {results.map((result) => {
          const { company } = result;
          const isSelected = selectedCin === company.companyNumber;
          const isCopied = copiedCin === company.companyNumber;
          const duplicateCount = getDuplicateCount(company);

          return (
            <li key={company.companyNumber}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelectCompany(result)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCompany(result);
                  }
                }}
                className={`p-4 transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#477BFF]/20' : 'active:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <HighlightText
                      text={company.name}
                      query={query}
                      className="text-sm font-semibold text-white leading-snug"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={company.status} />
                      {showMatchBadges && (
                        <MatchBadge label={result.matchLabel} reason={result.matchReason} />
                      )}
                      {duplicateCount > 1 && (
                        <span className="rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-[#9AA9C5]">
                          {duplicateCount} share name
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9AA9C5]/60 mt-1" />
                </div>

                {company.oldName && (
                  <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#C4B5FD]">
                    <History className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#8765FF]" />
                    <span>
                      <span className="text-[#9AA9C5]">Formerly: </span>
                      <HighlightText text={company.oldName} query={query} className="font-medium" />
                    </span>
                  </p>
                )}

                <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[#9AA9C5]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <HighlightText
                      text={company.companyNumber}
                      query={query}
                      className="font-mono text-[11px] text-[#CBD5E1] truncate"
                    />
                    <button
                      type="button"
                      onClick={(e) => onCopyCin(company.companyNumber, e)}
                      className="rounded p-1 text-[#9AA9C5] hover:bg-white/10 hover:text-[#00D9FF]"
                      aria-label={`Copy CIN ${company.companyNumber}`}
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <span className="shrink-0">{company.state}</span>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#9AA9C5]/75 tabular-nums">
                  <span>Inc: {formatDate(company.incorporated)}</span>
                  <span>Capital: {formatCapitalCompact(company.paidUpCapitalInr)}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
