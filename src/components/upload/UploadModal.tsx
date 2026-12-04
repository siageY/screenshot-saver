"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  FolderTree,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { UploadQueueItem } from "@/types/ui";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalyzeFile: (
    file: File,
    previewUrl: string
  ) => Promise<{ assignedPath: string[] }>;
}

export function UploadModal({
  isOpen,
  onClose,
  onAnalyzeFile,
}: UploadModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const enqueueFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const validFiles = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    const items: UploadQueueItem[] = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      status: "queued",
    }));
    setQueue((prev) => [...prev, ...items]);
  };

  const handleStartAnalyze = async () => {
    const pending = queue.filter((item) => item.status === "queued");
    if (pending.length === 0) return;

    setIsProcessing(true);

    const pendingIds = new Set(pending.map((p) => p.id));
    setQueue((prev) =>
      prev.map((q) =>
        pendingIds.has(q.id)
          ? {
              ...q,
              status: "analyzing",
              progressMessage: "경량화 및 Gemini 고속 분석 중...",
            }
          : q
      )
    );

    await Promise.allSettled(
      pending.map(async (item) => {
        try {
          const result = await onAnalyzeFile(item.file, item.previewUrl);
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    status: "done",
                    assignedPath: result.assignedPath,
                  }
                : q
            )
          );
        } catch (err) {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    status: "error",
                    errorMessage:
                      err instanceof Error ? err.message : "분류에 실패했습니다.",
                  }
                : q
            )
          );
        }
      })
    );

    setIsProcessing(false);
  };

  const handleClose = () => {
    if (isProcessing) return;
    setQueue([]);
    onClose();
  };

  const pendingCount = queue.filter((q) => q.status === "queued").length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-[28px]"
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#3182f6]" />
            <h2 className="text-[17px] font-bold text-[var(--text-primary)]">
              스크린샷 일괄 업로드 & AI 분류
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isProcessing}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 드래그 앤 드롭 영역 */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              enqueueFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition",
              isDragging
                ? "border-[#3182f6] bg-[var(--accent-soft)]"
                : "border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[#3182f6]/60"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => enqueueFiles(e.target.files)}
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[#3182f6]">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-3 text-[15px] font-semibold text-[var(--text-primary)]">
              스크린샷을 드래그하거나 클릭해서 선택하세요
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">
              여러 장 동시 업로드 지원 · Gemini가 기존 폴더를 참고해 2~3단계로 자동 정리합니다
            </p>
          </div>

          {/* 대기/처리 큐 */}
          {queue.length > 0 && (
            <div className="space-y-2.5">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5"
                >
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {item.file.name}
                    </p>
                    {item.status === "queued" && (
                      <p className="text-[12px] text-[var(--text-muted)]">
                        분류 대기 중
                      </p>
                    )}
                    {item.status === "analyzing" && (
                      <p className="flex items-center gap-1 text-[12px] text-[#3182f6]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        {item.progressMessage}
                      </p>
                    )}
                    {item.status === "done" && item.assignedPath && (
                      <p className="flex items-center gap-1 truncate text-[12px] font-medium text-[#22c55e]">
                        <FolderTree className="h-3 w-3 shrink-0" />
                        {item.assignedPath.join(" › ")}
                      </p>
                    )}
                    {item.status === "error" && (
                      <p className="text-[12px] text-[#f04452]">
                        {item.errorMessage}
                      </p>
                    )}
                  </div>
                  {item.status === "done" && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22c55e]" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] px-5 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={isProcessing}
            className="rounded-2xl border border-[var(--border-subtle)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-40"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={handleStartAnalyze}
            disabled={pendingCount === 0 || isProcessing}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#3182f6] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2272eb] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI 자동 분류 중...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {pendingCount > 0
                  ? `${pendingCount}장 AI 자동 분류 시작`
                  : "이미지를 추가해 주세요"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
