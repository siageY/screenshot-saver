"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HardDrive,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Capture } from "@/types/database";

interface GalleryDietBannerProps {
  captures: Capture[];
  onToggleGalleryCleaned: (captureId: string) => void;
  onMarkAllCleaned: () => void;
}

const ESTIMATED_MB_PER_SCREENSHOT = 2.4;

export function GalleryDietBanner({
  captures,
  onToggleGalleryCleaned,
  onMarkAllCleaned,
}: GalleryDietBannerProps) {
  const [expanded, setExpanded] = useState(false);

  const uncleaned = captures.filter((c) => !c.gallery_cleaned);
  const cleanedCount = captures.length - uncleaned.length;
  const savedMb = (cleanedCount * ESTIMATED_MB_PER_SCREENSHOT).toFixed(1);
  const reclaimableMb = (uncleaned.length * ESTIMATED_MB_PER_SCREENSHOT).toFixed(
    1
  );

  return (
    <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 sm:items-center">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
            <ShieldCheck className="h-4.5 w-4.5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13.5px] font-bold text-[var(--text-primary)]">
                갤러리 청소함 (다이어트)
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                <HardDrive className="h-3 w-3" />
                절약됨 {savedMb}MB
              </span>
              {uncleaned.length > 0 && (
                <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                  삭제 가능 {uncleaned.length}장 (약 {reclaimableMb}MB)
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
              {uncleaned.length > 0
                ? "안전하게 구출 완료! 이제 폰 갤러리에서 원본을 지워도 돼요."
                : "구출된 모든 스크린샷의 갤러리 원본 정리를 완료했어요!"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {uncleaned.length > 0 && (
            <button
              type="button"
              onClick={onMarkAllCleaned}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-emerald-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>전체 원본 삭제 완료 체크</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[12px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <span>목록 {expanded ? "접기" : "보기"}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3.5 grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {captures.slice(0, 9).map((capture) => (
            <button
              key={capture.id}
              type="button"
              onClick={() => onToggleGalleryCleaned(capture.id)}
              className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-left transition hover:border-[var(--border-strong)]"
            >
              <img
                src={capture.image_url}
                alt={capture.title}
                className="h-10 w-10 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-[var(--text-primary)]">
                  {capture.title}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {capture.gallery_cleaned
                    ? "갤러리 원본 삭제 완료"
                    : `삭제 시 약 ${ESTIMATED_MB_PER_SCREENSHOT}MB 절약`}
                </p>
              </div>
              <CheckCircle2
                className={`h-4.5 w-4.5 shrink-0 ${
                  capture.gallery_cleaned
                    ? "text-emerald-500"
                    : "text-[var(--text-muted)]"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
