import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

/**
 * Dark-luxury corporate status badge:
 * - Active: luminous emerald
 * - Strike Off / Inactive: cool slate
 * - Amalgamated: subtle violet
 * - Under Liquidation: warm amber
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const normalized = status.trim().toLowerCase();

  let badgeClass = 'bg-slate-500/15 text-[#9AA9C5] border-slate-400/25';
  let dotClass = 'bg-slate-400';

  if (normalized === 'active') {
    badgeClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
    dotClass = 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]';
  } else if (
    normalized === 'strike off' ||
    normalized === 'inactive' ||
    normalized === 'dissolved'
  ) {
    badgeClass = 'bg-slate-500/15 text-[#9AA9C5] border-slate-400/25';
    dotClass = 'bg-slate-400';
  } else if (normalized === 'amalgamated') {
    badgeClass = 'bg-[#8765FF]/15 text-[#C4B5FD] border-[#8765FF]/35';
    dotClass = 'bg-[#8765FF] shadow-[0_0_8px_rgba(135,101,255,0.7)]';
  } else if (normalized.includes('liquidation')) {
    badgeClass = 'bg-amber-500/15 text-amber-300 border-amber-400/30';
    dotClass = 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]';
  }

  const sizeClass =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-2'
      : 'px-2.5 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border font-medium leading-none ${sizeClass} ${badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
      {status}
    </span>
  );
};
