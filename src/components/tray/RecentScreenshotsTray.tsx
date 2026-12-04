"use client";

import { useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FolderOpen,
  ImagePlus,
  Loader2,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { PendingCapture } from "@/types/database";

interface RecentScreenshotsTrayProps {
  items: PendingCapture[];
  selectedIds: Set<string>;
  connectedFolderName: string | null;
  fsSupported: boolean;
  isScanning: boolean;
  isOrganizing: boolean;
  onScanFolder: (forcePickNew?: boolean) => Promise<unknown>;
  onDisconnectFolder: () => void;
  onFilesPicked: (files: FileList | null) => void;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onRemoveItem: (id: string) => void;
  onOrganize: (mode: "selected" | "all") => void;
}

export function RecentScreenshotsTray({
  items,
  selectedIds,
  connectedFolderName,
  fsSupported,
  isScanning,
  isOrganizing,
  onScanFolder,
  onDisconnectFolder,
  onFilesPicked,
  onToggleSelect,
  onToggleSelectAll,
  onRemoveItem,
  onOrganize,
}: RecentScreenshotsTrayProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showWebhookGuide, setShowWebhookGuide] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const pendingItems = items.filter((item) => item.status === "pending");
  const selectedPendingCount = pendingItems.filter((item) =>
    selectedIds.has(item.id)
  ).length;
  const allSelected =
    pendingItems.length > 0 && selectedPendingCount === pendingItems.length;

  const handlePrimaryFetch = async () => {
    setIsExpanded(true);
    if (fsSupported) {
      await onScanFolder(false);
    } else {
      fileInputRef.current?.click();
    }
  };

  const webhookEndpoint =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/ingest`
      : "/api/ingest";

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookEndpoint);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 1800);
    } catch {
      // 무시
    }
  };

  return (
    <section className="overflow-hidden rounded-[22px] border border-[#DDD6FE]/80 bg-white/70 shadow-sm shadow-violet-500/[0.04] backdrop-blur-md transition-all dark:border-violet-400/20 dark:bg-white/[0.05]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            setIsExpanded(true);
            onFilesPicked(e.target.files);
          }
          e.target.value = "";
        }}
      />

      {/* 평소 접혀 있는 단일 카드 버튼 헤더 (모바일에서는 탭 한 번에 바로 사진 선택 → 즉시 AI 자동 분석) */}
      <div className="flex w-full items-center justify-between gap-2 p-5">
        <button
          type="button"
          onClick={() => {
            if (!fsSupported) {
              fileInputRef.current?.click();
            } else {
              setIsExpanded((prev) => !prev);
            }
          }}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left transition hover:opacity-80"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#C4B5FD]/70 bg-gradient-to-br from-[#EDE9FE]/90 to-[#DDD6FE]/80 text-[#6D28D9] shadow-xs dark:border-violet-400/30 dark:from-violet-500/30 dark:to-purple-600/30 dark:text-violet-200">
            {isOrganizing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Plus className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
              {isOrganizing
                ? "AI가 스크린샷을 자동 정리하고 있어요..."
                : "스크린샷 선택하면 바로 AI 자동 정리"}
            </p>
            <p className="mt-0.5 truncate text-[13px] text-[var(--text-muted)]">
              {connectedFolderName
                ? `연결된 폴더: ${connectedFolderName}`
                : "사진 첨부 즉시 OCR 분석 후 스마트 폴더에 저장"}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {pendingItems.length > 0 && (
            <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[12px] font-semibold text-[var(--text-secondary)]">
              {pendingItems.length}장
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? "트레이 접기" : "트레이 펼치기"}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            {isExpanded ? (
              <ChevronUp className="h-4.5 w-4.5" />
            ) : (
              <ChevronDown className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </div>

      {/* 클릭 시 부드럽게 펼쳐지는 수평 썸네일 트레이 */}
      {isExpanded && (
        <div className="border-t border-[var(--border-subtle)] p-5 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrimaryFetch}
                disabled={isScanning || isOrganizing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-[13px] font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)] disabled:opacity-50"
              >
                {isScanning ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FolderOpen className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                )}
                <span>
                  {fsSupported
                    ? connectedFolderName
                      ? "폴더 다시 스캔"
                      : "폴더 스캔하기"
                    : "사진 선택하기"}
                </span>
              </button>

              {fsSupported && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isOrganizing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span>파일 선택</span>
                </button>
              )}

              {connectedFolderName && (
                <button
                  type="button"
                  onClick={onDisconnectFolder}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <span>폴더 해제</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowWebhookGuide((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>iOS 단축어</span>
              </button>
            </div>

            {pendingItems.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onOrganize(
                    selectedPendingCount > 0 && !allSelected ? "selected" : "all"
                  )
                }
                disabled={isOrganizing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4B5FD]/70 bg-gradient-to-r from-[#8B5CF6]/90 to-[#7C3AED]/90 px-4 py-2 text-[13px] font-semibold text-white shadow-sm shadow-violet-500/20 backdrop-blur-md transition hover:brightness-105 disabled:opacity-50"
              >
                {isOrganizing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    AI 정리 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    {selectedPendingCount > 0 && !allSelected
                      ? `선택 ${selectedPendingCount}장 정리`
                      : `AI 한 번에 정리 (${pendingItems.length})`}
                  </>
                )}
              </button>
            )}
          </div>

          {showWebhookGuide && (
            <div className="mt-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-[12.5px]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-[var(--text-primary)]">
                  iOS 단축어 자동 전송 주소
                </p>
                <button
                  type="button"
                  onClick={handleCopyWebhook}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#3182f6]"
                >
                  {copiedWebhook ? (
                    <>
                      <Check className="h-3 w-3" />
                      복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      복사
                    </>
                  )}
                </button>
              </div>
              <code className="mt-2 block overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11.5px] text-[var(--text-secondary)]">
                POST {webhookEndpoint}
              </code>
            </div>
          )}

          {items.length > 0 ? (
            <div className="mt-4">
              <div className="mb-2.5 flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={onToggleSelectAll}
                  className="font-medium hover:text-[var(--text-primary)]"
                >
                  {allSelected ? "전체 해제" : "전체 선택"} ({selectedPendingCount}/
                  {pendingItems.length})
                </button>
                <span>선택한 이미지를 AI가 자동으로 분류합니다</span>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-1">
                {items.map((item) => {
                  const isSelected = selectedIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (item.status === "pending") onToggleSelect(item.id);
                      }}
                      className={cn(
                        "group relative w-[124px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border bg-[var(--bg-canvas)] transition",
                        isSelected && item.status === "pending"
                          ? "border-[#3182f6] ring-2 ring-[#3182f6]/15"
                          : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div className="relative aspect-[4/4.2] w-full overflow-hidden">
                        <img
                          src={item.previewUrl}
                          alt={item.fileName}
                          className="h-full w-full object-cover"
                        />

                        {item.status === "pending" && (
                          <div
                            className={cn(
                              "absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-md border text-white transition",
                              isSelected
                                ? "border-[#3182f6] bg-[#3182f6]"
                                : "border-white/80 bg-black/35"
                            )}
                          >
                            {isSelected && <Check className="h-3 w-3" />}
                          </div>
                        )}

                        {item.status === "pending" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveItem(item.id);
                            }}
                            aria-label="제거"
                            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition group-hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}

                        {item.status === "analyzing" && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white">
                            <Loader2 className="h-4.5 w-4.5 animate-spin" />
                            <span className="mt-1 text-[10.5px] font-medium">
                              분석 중
                            </span>
                          </div>
                        )}

                        {item.status === "done" && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 px-2 text-center text-white">
                            <CheckCircle2 className="h-4.5 w-4.5 text-[#00b87c]" />
                            <span className="mt-1 line-clamp-2 text-[10px] font-medium leading-tight">
                              {item.assignedPath?.join(" › ") ?? "완료"}
                            </span>
                          </div>
                        )}

                        {item.status === "error" && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 px-2 text-center text-white">
                            <X className="h-4.5 w-4.5 text-[#f04452]" />
                            <span className="mt-1 line-clamp-3 text-[10px] leading-tight">
                              {item.errorMessage || "저장 실패"}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="px-2.5 py-2">
                        <p className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                          {item.fileName}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-[var(--bg-canvas)] py-6 text-center text-[13px] text-[var(--text-muted)]">
              불러온 스크린샷이 없습니다. 위 버튼을 눌러 사진을 가져와 보세요.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
