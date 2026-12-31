import React from 'react';

interface LoadingSkeletonProps {
  rows?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ rows = 6 }) => {
  return (
    <div
      className="glass-panel overflow-hidden rounded-2xl"
      role="status"
      aria-label="Loading company records"
    >
      <div className="border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
        <div className="h-3.5 w-44 rounded-full bg-white/10 animate-pulse" />
      </div>
      <div className="divide-y divide-white/[0.06]">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-2.5 flex-1">
              <div className="h-4 w-2/3 max-w-sm rounded-full bg-white/10 animate-pulse" />
              <div className="flex gap-3">
                <div className="h-3 w-40 rounded-full bg-[#477BFF]/15 animate-pulse" />
                <div className="h-3 w-24 rounded-full bg-white/[0.07] animate-pulse" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-5 w-20 rounded-full bg-[#00D9FF]/10 animate-pulse" />
              <div className="h-4 w-20 rounded-full bg-white/[0.07] animate-pulse hidden sm:block" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
