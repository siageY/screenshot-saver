"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  FolderInput,
  Maximize2,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import type { FolderSelectOption } from "@/lib/folders/tree";
import { cn } from "@/lib/utils/cn";
import { calculateDDay } from "@/lib/utils/dday";
import type { Capture } from "@/types/database";
import { SmartActionButtons } from "./SmartActionButtons";

interface CaptureDetailModalProps {
  capture: Capture | null;
  folderOptions: FolderSelectOption[];
  onClose: () => void;
  onToggleResolved: (captureId: string) => void;
  onToggleGalleryCleaned: (captureId: string) => void;
  onMoveFolder: (captureId: string, targetFolderId: string) => void;
  onDelete: (captureId: string) => void;
}

export function CaptureDetailModal({
  capture,
  folderOptions,
  onClose,
  onToggleResolved,
  onToggleGalleryCleaned,
  onMoveFolder,
  onDelete,
}: CaptureDetailModalProps) {
  const [zoomMode, setZoomMode] = useState<"none" | "image" | "barcode">("none");
  const [showFullOcr, setShowFullOcr] = useState(false);

  if (!capture) return null;

  const d = capture.extracted_data;
  const dday = calculateDDay(d.expiry_date);
  const storeName = d.store || d.merchant;

  const tableRows: { label: string; value: string; badge?: string }[] = [];
  if (storeName) tableRows.push({ label: "구매처 / 쇼핑몰", value: storeName });
  if (d.product_name) tableRows.push({ label: "상품명", value: d.product_name });
  if (d.brand && d.brand !== storeName)
    tableRows.push({ label: "브랜드", value: d.brand });
  if (d.price) tableRows.push({ label: "결제 금액 / 가격", value: d.price });
  if (d.order_number) tableRows.push({ label: "주문번호", value: d.order_number });
  if (d.cooking_time) tableRows.push({ label: "조리 시간", value: d.cooking_time });
  if (d.location) tableRows.push({ label: "위치 / 매장", value: d.location });
  if (d.expiry_date)
    tableRows.push({
      label: "만료일",
      value: d.expiry_date,
      badge: dday?.label,
    });
  if (d.barcode_number)
    tableRows.push({ label: "바코드 번호", value: d.barcode_number });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-[28px]"
      >
        {/* 상단 바: AI 배정 브레드크럼 + 닫기 */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex min-w-0 flex-wrap items-center gap-1 text-[12.5px] font-semibold text-[#3182f6]">
            {capture.folder_path.map((segment, idx) => (
              <span
                key={`${segment}-${idx}`}
                className="inline-flex items-center gap-1"
              >
                {idx > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                )}
                <span className="rounded-lg bg-[var(--accent-soft)] px-2 py-0.5">
                  {segment}
                </span>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 모달 닫기"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 스크롤 본문 */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:grid-cols-12">
          {/* 왼쪽: 원본 이미지 + 확대 버튼 */}
          <div className="md:col-span-5">
            <div className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <img
                src={capture.image_url}
                alt={capture.title}
                className="h-auto w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setZoomMode("image")}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md transition hover:bg-black/80"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                원본 확대
              </button>
            </div>
          </div>

          {/* 오른쪽: 요약, 구조화 표, OCR 접기/펼치기, 폴더 이동, 토글 */}
          <div className="flex flex-col gap-4 md:col-span-7">
            <div>
              <h2 className="text-[20px] font-bold leading-snug tracking-tight text-[var(--text-primary)]">
                {capture.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {capture.summary}
              </p>
            </div>

            {/* AI OCR 구조화 정보 표 */}
            {(tableRows.length > 0 ||
              (d.ingredients && d.ingredients.length > 0) ||
              (d.cooking_steps && d.cooking_steps.length > 0)) && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <div className="border-b border-[var(--border-subtle)] px-3.5 py-2 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  구조화된 핵심 데이터
                </div>

                {tableRows.length > 0 && (
                  <table className="w-full text-left text-[13px]">
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {tableRows.map((row) => (
                        <tr key={row.label}>
                          <th className="w-[36%] bg-[var(--bg-surface)]/40 px-3.5 py-2.5 font-medium text-[var(--text-muted)]">
                            {row.label}
                          </th>
                          <td className="px-3.5 py-2.5 font-medium text-[var(--text-primary)]">
                            <span className="flex items-center justify-between gap-2">
                              <span>{row.value}</span>
                              {row.badge && (
                                <span className="shrink-0 rounded-full bg-[#f04452]/15 px-2 py-0.5 text-[11px] font-bold text-[#f04452]">
                                  {row.badge}
                                </span>
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {d.ingredients && d.ingredients.length > 0 && (
                  <div className="border-t border-[var(--border-subtle)] px-3.5 py-3">
                    <p className="text-[12px] font-semibold text-[var(--text-muted)]">
                      핵심 재료 목록 ({d.ingredients.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {d.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)]"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {d.cooking_steps && d.cooking_steps.length > 0 && (
                  <div className="border-t border-[var(--border-subtle)] px-3.5 py-3">
                    <p className="text-[12px] font-semibold text-[var(--text-muted)]">
                      조리 순서
                    </p>
                    <ol className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                      {d.cooking_steps.map((step, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[11px] font-bold text-[#3182f6]">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {/* AI가 읽어낸 전체 텍스트 (OCR) 접기/펼치기 */}
            {capture.ocr_full_text && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <button
                  type="button"
                  onClick={() => setShowFullOcr((prev) => !prev)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-[12.5px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#3182f6]" />
                    AI가 읽어낸 전체 텍스트 (OCR)
                  </span>
                  {showFullOcr ? (
                    <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                  )}
                </button>
                {showFullOcr && (
                  <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 px-3.5 py-3 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                    {capture.ocr_full_text}
                  </div>
                )}
              </div>
            )}

            {/* 폴더 수동 이동 드롭다운 */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
              <label
                htmlFor="move-folder-select"
                className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-muted)]"
              >
                <FolderInput className="h-3.5 w-3.5 text-[#3182f6]" />
                폴더 수동 이동
              </label>
              <select
                id="move-folder-select"
                value={capture.folder_id ?? ""}
                onChange={(e) => onMoveFolder(capture.id, e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[13.5px] font-medium text-[var(--text-primary)] outline-none focus:border-[#3182f6]"
              >
                {folderOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.icon} {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {capture.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {capture.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-[12px] text-[var(--text-secondary)]"
                  >
                    <Tag className="h-3 w-3 text-[var(--text-muted)]" />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* 실행 완료 & 갤러리 원본 삭제 완료 토글 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={cn(
                      "h-5 w-5",
                      capture.is_resolved
                        ? "text-[#22c55e]"
                        : "text-[var(--text-muted)]"
                    )}
                  />
                  <div>
                    <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      실행 완료
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)]">
                      방문·구매·조리·사용을 완료했다면 체크하세요
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={capture.is_resolved}
                  onClick={() => onToggleResolved(capture.id)}
                  className={cn(
                    "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors",
                    capture.is_resolved
                      ? "bg-[#22c55e]"
                      : "bg-[var(--border-strong)]"
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block h-5 w-5 translate-y-1 rounded-full bg-white shadow transition-transform",
                      capture.is_resolved ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck
                    className={cn(
                      "h-5 w-5",
                      capture.gallery_cleaned
                        ? "text-emerald-500"
                        : "text-[var(--text-muted)]"
                    )}
                  />
                  <div>
                    <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      갤러리 원본 삭제 완료
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)]">
                      폰 갤러리에서 원본을 지웠다면 체크해 용량을 기록하세요
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={capture.gallery_cleaned}
                  onClick={() => onToggleGalleryCleaned(capture.id)}
                  className={cn(
                    "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors",
                    capture.gallery_cleaned
                      ? "bg-emerald-500"
                      : "bg-[var(--border-strong)]"
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block h-5 w-5 translate-y-1 rounded-full bg-white shadow transition-transform",
                      capture.gallery_cleaned ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 스마트 원클릭 액션 바 */}
        <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
          <div className="flex-1">
            <SmartActionButtons
              capture={capture}
              onOpenBarcodeZoom={() => setZoomMode("barcode")}
            />
          </div>
          <button
            type="button"
            onClick={() => onDelete(capture.id)}
            aria-label="캡처 삭제"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] transition hover:border-[#f04452]/40 hover:text-[#f04452]"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* 원본 확대 / 바코드 고대비 확대 오버레이 */}
      {zoomMode !== "none" && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setZoomMode("none");
          }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 p-6"
        >
          <button
            type="button"
            onClick={() => setZoomMode("none")}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {zoomMode === "barcode" && d.barcode_number && (
            <div className="mb-4 rounded-2xl bg-white px-6 py-4 text-center text-black shadow-2xl">
              <p className="text-[12px] font-semibold text-slate-500">
                매장 스캔용 바코드 번호
              </p>
              <p className="mt-1 font-mono text-[22px] font-bold tracking-widest">
                {d.barcode_number}
              </p>
            </div>
          )}

          <img
            src={capture.image_url}
            alt={capture.title}
            className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
