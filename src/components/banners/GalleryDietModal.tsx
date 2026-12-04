"use client";

import { CheckCircle2, HardDrive, X } from "lucide-react";
import type { Capture } from "@/types/database";

interface GalleryDietModalProps {
  isOpen: boolean;
  captures: Capture[];
  onClose: () => void;
  onToggleGalleryCleaned: (captureId: string) => void;
  onMarkAllCleaned: () => void;
}

const ESTIMATED_MB_PER_SCREENSHOT = 2.4;

export function GalleryDietModal({
  isOpen,
  captures,
  onClose,
  onToggleGalleryCleaned,
  onMarkAllCleaned,
}: GalleryDietModalProps) {
  if (!isOpen) return null;

  const uncleaned = captures.filter((c) => !c.gallery_cleaned);
  const cleanedCount = captures.length - uncleaned.length;
  const savedMb = (cleanedCount * ESTIMATED_MB_PER_SCREENSHOT).toFixed(1);
  const reclaimableMb = (uncleaned.length * ESTIMATED_MB_PER_SCREENSHOT).toFixed(
    1
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-[24px]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-5">
          <div>
            <h2 className="text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
              갤러리 청소함
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
              안전하게 구출 완료! 이제 폰 갤러리에서 원본을 지워도 돼요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-6 py-3.5 text-[13px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
            <HardDrive className="h-4 w-4 text-[var(--text-muted)]" />
            절약됨 <strong className="text-[var(--text-primary)]">{savedMb}MB</strong>
            {uncleaned.length > 0 && (
              <span className="text-[var(--text-muted)]">
                · 정리 가능 {reclaimableMb}MB
              </span>
            )}
          </span>
          {uncleaned.length > 0 && (
            <button
              type="button"
              onClick={onMarkAllCleaned}
              className="font-semibold text-[#3182f6] hover:underline"
            >
              전체 완료 체크
            </button>
          )}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-5">
          {captures.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-[var(--text-muted)]">
              저장된 스크린샷이 아직 없습니다.
            </p>
          ) : (
            captures.map((capture) => (
              <button
                key={capture.id}
                type="button"
                onClick={() => onToggleGalleryCleaned(capture.id)}
                className="flex w-full items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left transition hover:bg-[var(--bg-hover)]"
              >
                <img
                  src={capture.image_url}
                  alt={capture.title}
                  className="h-11 w-11 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                    {capture.title}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                    {capture.gallery_cleaned
                      ? "원본 삭제 완료"
                      : `삭제 시 약 ${ESTIMATED_MB_PER_SCREENSHOT}MB 절약`}
                  </p>
                </div>
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${
                    capture.gallery_cleaned
                      ? "text-[#3182f6]"
                      : "text-[var(--border-strong)]"
                  }`}
                />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
