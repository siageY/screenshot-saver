"use client";

import type { SearchHighlightInfo } from "@/hooks/useScreenshotArchive";
import type { Capture } from "@/types/database";
import { CaptureCard } from "./CaptureCard";
import {
  CaptureSkeletonCard,
  type OptimisticCaptureItem,
} from "./CaptureSkeletonCard";

interface CaptureMasonryGridProps {
  captures: Capture[];
  optimisticItems?: OptimisticCaptureItem[];
  highlights?: Record<string, SearchHighlightInfo>;
  onSelectCapture: (capture: Capture) => void;
  onOpenUpload: () => void;
}

export function CaptureMasonryGrid({
  captures,
  optimisticItems = [],
  highlights,
  onSelectCapture,
  onOpenUpload,
}: CaptureMasonryGridProps) {
  if (captures.length === 0 && optimisticItems.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
        <p className="text-[15px] font-semibold text-[var(--text-primary)]">
          표시할 스크린샷이 없어요
        </p>
        <p className="mt-1.5 text-[13px] text-[var(--text-muted)]">
          다른 검색어나 폴더를 선택하거나 새 스크린샷을 추가해 보세요.
        </p>
        <button
          type="button"
          onClick={onOpenUpload}
          className="mt-5 rounded-2xl bg-[#3182f6] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2272eb]"
        >
          스크린샷 추가하기
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
      {optimisticItems.map((item) => (
        <CaptureSkeletonCard key={item.id} item={item} />
      ))}
      {captures.map((capture) => (
        <CaptureCard
          key={capture.id}
          capture={capture}
          highlight={highlights?.[capture.id]}
          onSelect={onSelectCapture}
        />
      ))}
    </div>
  );
}
