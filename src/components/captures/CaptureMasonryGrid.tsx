"use client";

import { Inbox } from "lucide-react";
import type { SearchHighlightInfo } from "@/hooks/useScreenshotArchive";
import type { Capture } from "@/types/database";
import { CaptureCard } from "./CaptureCard";

interface CaptureMasonryGridProps {
  captures: Capture[];
  highlights?: Record<string, SearchHighlightInfo>;
  onSelectCapture: (capture: Capture) => void;
  onOpenUpload: () => void;
}

export function CaptureMasonryGrid({
  captures,
  highlights,
  onSelectCapture,
  onOpenUpload,
}: CaptureMasonryGridProps) {
  if (captures.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-elevated)] text-[var(--text-muted)]">
          <Inbox className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-[16px] font-bold text-[var(--text-primary)]">
          조건에 맞는 스크린샷이 없어요
        </h3>
        <p className="mt-1.5 max-w-sm text-[13.5px] text-[var(--text-secondary)]">
          다른 검색어나 폴더를 선택하거나, 새 스크린샷을 업로드해 AI 자동 분류를 시작해 보세요.
        </p>
        <button
          type="button"
          onClick={onOpenUpload}
          className="mt-5 rounded-2xl bg-[#3182f6] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2272eb]"
        >
          스크린샷 업로드하기
        </button>
      </div>
    );
  }

  return (
    <div className="columns-2 gap-3.5 lg:columns-3">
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
