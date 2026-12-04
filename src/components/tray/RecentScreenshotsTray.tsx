"use client";

import { useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  FolderOpen,
  FolderSync,
  ImagePlus,
  Loader2,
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

const SOURCE_LABELS: Record<PendingCapture["source"], string> = {
  folder_scan: "폴더 스캔",
  file_picker: "직접 선택",
  ios_shortcut: "iOS 단축어",
  webhook: "웹훅 수신",
  demo: "샘플",
};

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
  const [showWebhookGuide, setShowWebhookGuide] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const pendingItems = items.filter((item) => item.status === "pending");
  const selectedPendingCount = pendingItems.filter((item) =>
    selectedIds.has(item.id)
  ).length;
  const allSelected =
    pendingItems.length > 0 && selectedPendingCount === pendingItems.length;

  const handlePrimaryFetch = () => {
    if (fsSupported) {
      onScanFolder(false);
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
      // 클립보드 권한 미허용 시 무시
    }
  };

  return (
    <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          onFilesPicked(e.target.files);
          e.target.value = "";
        }}
      />

      {/* 상단 액션 바 */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#3182f6]">
              <FolderSync className="h-4 w-4" />
            </span>
            <h2 className="text-[15.5px] font-bold tracking-tight text-[var(--text-primary)]">
              최근 스크린샷 스캔 트레이
            </h2>
          </div>

          {items.length > 0 && (
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[12px] font-bold text-[#3182f6]">
              미정리 {pendingItems.length}장
            </span>
          )}

          {connectedFolderName && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--text-secondary)]">
              <FolderOpen className="h-3 w-3 text-[#3182f6]" />
              {connectedFolderName}
              <button
                type="button"
                onClick={onDisconnectFolder}
                aria-label="연결된 폴더 해제"
                className="ml-0.5 rounded-full p-0.5 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 원클릭 최근 스크린샷 불러오기 (Chrome/Edge 폴더 스캔 또는 모바일 다중 선택) */}
          <button
            type="button"
            onClick={handlePrimaryFetch}
            disabled={isScanning || isOrganizing}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#3182f6]/35 bg-[var(--accent-soft)] px-3.5 py-2 text-[13px] font-semibold text-[#3182f6] transition hover:bg-[#3182f6]/20 disabled:opacity-50"
          >
            {isScanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FolderOpen className="h-4 w-4" />
            )}
            <span>
              {fsSupported
                ? connectedFolderName
                  ? "최근 스크린샷 다시 스캔"
                  : "최근 스크린샷 한 번에 불러오기"
                : "최근 스크린샷 한 번에 불러오기"}
            </span>
          </button>

          {/* 데스크톱에서도 파일 직접 선택 Fallback 제공 */}
          {fsSupported && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isOrganizing}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-[12.5px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              파일 선택
            </button>
          )}

          {/* iOS 단축어 / 외부 웹훅 연동 가이드 */}
          <button
            type="button"
            onClick={() => setShowWebhookGuide((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-[12.5px] font-medium transition",
              showWebhookGuide
                ? "border-[#3182f6] bg-[var(--accent-soft)] text-[#3182f6]"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">iOS 단축어 연동</span>
          </button>

          {/* 전체 AI 자동 정리하기 CTA */}
          {pendingItems.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onOrganize(selectedPendingCount > 0 && !allSelected ? "selected" : "all")
              }
              disabled={isOrganizing}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#3182f6] px-4 py-2 text-[13px] font-semibold text-white shadow-sm shadow-[#3182f6]/30 transition hover:bg-[#2272eb] disabled:opacity-50"
            >
              {isOrganizing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI OCR 분석 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {selectedPendingCount > 0 && !allSelected
                    ? `선택 ${selectedPendingCount}장 AI 정리`
                    : `전체 AI 자동 정리하기 (${pendingItems.length})`}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* iOS 단축어 /api/ingest 웹훅 안내 패널 */}
      {showWebhookGuide && (
        <div className="mt-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-[12.5px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[var(--text-primary)]">
              iOS 단축어(Shortcuts) 자동 전송 웹훅
            </p>
            <button
              type="button"
              onClick={handleCopyWebhook}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 text-[11.5px] font-semibold text-[#3182f6] hover:brightness-110"
            >
              {copiedWebhook ? (
                <>
                  <Check className="h-3 w-3" />
                  복사됨
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  엔드포인트 복사
                </>
              )}
            </button>
          </div>
          <p className="mt-1 text-[var(--text-secondary)]">
            iOS 단축어에서 &apos;최근 스크린샷 가져오기 → URL 내용 가져오기(POST, multipart/form-data, 필드명{" "}
            <code className="rounded bg-[var(--bg-surface)] px-1 py-0.5 text-[11px]">
              file
            </code>
            )&apos;로 설정하면, 앱을 열 때마다 상단 트레이에 자동으로 대기합니다.
          </p>
          <code className="mt-2 block overflow-x-auto rounded-xl bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11.5px] text-[var(--text-primary)]">
            POST {webhookEndpoint}
          </code>
        </div>
      )}

      {/* 가로 스크롤 썸네일 트레이 */}
      {items.length > 0 ? (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-[12px] text-[var(--text-muted)]">
            <button
              type="button"
              onClick={onToggleSelectAll}
              className="font-medium hover:text-[var(--text-primary)]"
            >
              {allSelected ? "전체 선택 해제" : "전체 선택"} ({selectedPendingCount}/
              {pendingItems.length})
            </button>
            <span>체크 후 AI 정리를 누르면 텍스트(OCR)를 읽어 자동 폴더화합니다</span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1.5">
            {items.map((item) => {
              const isSelected = selectedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.status === "pending") onToggleSelect(item.id);
                  }}
                  className={cn(
                    "group relative w-[142px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border bg-[var(--bg-elevated)] transition",
                    isSelected && item.status === "pending"
                      ? "border-[#3182f6] ring-2 ring-[#3182f6]/25"
                      : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[var(--bg-canvas)]">
                    <img
                      src={item.previewUrl}
                      alt={item.fileName}
                      className="h-full w-full object-cover"
                    />

                    {/* 좌상단 체크박스 */}
                    {item.status === "pending" && (
                      <div
                        className={cn(
                          "absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-md border text-white transition",
                          isSelected
                            ? "border-[#3182f6] bg-[#3182f6]"
                            : "border-white/70 bg-black/45"
                        )}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </div>
                    )}

                    {/* 우상단 제거 버튼 */}
                    {item.status === "pending" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveItem(item.id);
                        }}
                        aria-label="트레이에서 제거"
                        className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition hover:bg-black/80 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}

                    {/* 출처 뱃지 */}
                    <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                      {SOURCE_LABELS[item.source]}
                    </span>

                    {/* 분석 중 / 완료 오버레이 */}
                    {item.status === "analyzing" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 text-white backdrop-blur-[2px]">
                        <Loader2 className="h-5 w-5 animate-spin text-[#3182f6]" />
                        <span className="mt-1.5 text-[11px] font-semibold">
                          OCR 분석 중...
                        </span>
                      </div>
                    )}

                    {item.status === "done" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-950/80 px-2 text-center text-white backdrop-blur-[2px]">
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        <span className="mt-1 line-clamp-2 text-[10.5px] font-semibold leading-tight">
                          {item.assignedPath?.join(" › ") ?? "분류 완료"}
                        </span>
                      </div>
                    )}

                    {item.status === "error" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-950/85 px-2 text-center text-white backdrop-blur-[2px]">
                        <X className="h-5 w-5 text-rose-400" />
                        <span className="mt-1 line-clamp-3 text-[10px] font-semibold leading-tight">
                          {item.errorMessage || "저장 실패"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="px-2.5 py-2">
                    <p className="truncate text-[11.5px] font-semibold text-[var(--text-primary)]">
                      {item.fileName}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-3.5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/60 px-4 py-6 text-center">
          <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
            모든 최근 스크린샷이 깔끔하게 정리되었어요 ✨
          </p>
          <p className="mt-1 text-[12px] text-[var(--text-muted)]">
            상단 [최근 스크린샷 한 번에 불러오기]를 누르거나 iOS 단축어로 캡처를 보내면 여기에 바로 표시됩니다.
          </p>
        </div>
      )}
    </section>
  );
}
