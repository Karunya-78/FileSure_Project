import React from 'react';
import type { SearchMatchLabel } from '../types/company';

interface MatchBadgeProps {
  label: SearchMatchLabel;
  reason?: string;
}

export const MatchBadge: React.FC<MatchBadgeProps> = ({ label, reason }) => {
  let classes = 'bg-slate-500/15 text-[#9AA9C5] border-slate-400/25';

  switch (label) {
    case 'Exact Match':
      classes = 'bg-[#477BFF]/15 text-[#7FB0FF] border-[#477BFF]/35';
      break;
    case 'Previous Name Match':
      classes = 'bg-[#8765FF]/15 text-[#C4B5FD] border-[#8765FF]/35';
      break;
    case 'Similar Name':
      classes = 'bg-[#00D9FF]/12 text-[#5CE8FF] border-[#00D9FF]/30';
      break;
    case 'Possible Match':
      classes = 'bg-slate-500/15 text-[#9AA9C5] border-slate-400/25';
      break;
  }

  return (
    <span
      title={reason}
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${classes}`}
    >
      {label}
    </span>
  );
};
