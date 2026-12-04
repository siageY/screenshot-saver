"use client";

import { AlertTriangle, CopyCheck, X } from "lucide-react";
import type { DuplicateMatch } from "@/types/database";

interface DuplicateAlertModalProps {
  fileName: string;
  match: DuplicateMatch;
  onSkip: () => void;
  onSaveAnyway: () => void;
}

export function DuplicateAlertModal({
  fileName,
  match,
  onSkip,
  onSaveAnyway,
}: DuplicateAlertModalProps) {
  const percent = Math.round(match.similarity * 100);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                중복 캡처가 감지되었어요
              </h3>
              <p className="text-[12px] text-[var(--text-muted)]">
                {match.reason === "hash"
                  ? "원본 이미지 해시 100% 일치"
                  : `OCR 텍스트·제목 유사도 ${percent}%`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          이미 저장된{" "}
          <strong className="font-bold text-[var(--text-primary)]">
            &apos;{match.existingCapture.title}&apos;
          </strong>{" "}
          캡처와 유사합니다.{" "}
          <span className="text-[var(--text-muted)]">({fileName})</span>
          <br />
          중복 저장할까요?
        </p>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <img
            src={match.existingCapture.image_url}
            alt={match.existingCapture.title}
            className="h-12 w-12 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-[#3182f6]">
              {match.existingCapture.folder_path.join(" › ")}
            </p>
            <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
              {match.existingCapture.title}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-3 text-[13.5px] font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)]"
          >
            <CopyCheck className="h-4 w-4 text-emerald-500" />
            중복 건너뛰기
          </button>
          <button
            type="button"
            onClick={onSaveAnyway}
            className="rounded-2xl bg-[#3182f6] py-3 text-[13.5px] font-semibold text-white transition hover:bg-[#2272eb]"
          >
            그래도 저장하기
          </button>
        </div>
      </div>
    </div>
  );
}
