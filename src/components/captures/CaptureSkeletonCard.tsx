"use client";

export interface OptimisticCaptureItem {
  id: string;
  fileName: string;
  previewUrl: string;
}

export function CaptureSkeletonCard({ item }: { item: OptimisticCaptureItem }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-[var(--bg-elevated)]">
        <img
          src={item.previewUrl}
          alt={item.fileName}
          className="h-full w-full scale-105 object-cover opacity-55 blur-[2px]"
        />
        <div className="absolute inset-0 animate-pulse bg-gradient-to-tr from-transparent via-white/25 to-transparent" />
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          AI 분석 중...
        </span>
      </div>

      <div className="space-y-2.5 p-4 sm:p-5">
        <div className="h-4 w-3/4 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
        <div className="h-3.5 w-1/2 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}
