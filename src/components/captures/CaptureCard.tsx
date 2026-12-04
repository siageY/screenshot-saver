"use client";

import {
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import type { SearchHighlightInfo } from "@/hooks/useScreenshotArchive";
import { cn } from "@/lib/utils/cn";
import { calculateDDay } from "@/lib/utils/dday";
import type { Capture } from "@/types/database";

interface CaptureCardProps {
  capture: Capture;
  highlight?: SearchHighlightInfo;
  onSelect: (capture: Capture) => void;
}

export function CaptureCard({
  capture,
  highlight,
  onSelect,
}: CaptureCardProps) {
  const dday = calculateDDay(capture.extracted_data.expiry_date);
  const leafFolder =
    capture.folder_path[capture.folder_path.length - 1] ?? "미분류";
  const d = capture.extracted_data;
  const ingredientsPreview = d.ingredients?.slice(0, 3) ?? [];
  const storeName = d.store || d.merchant;

  return (
    <article
      onClick={() => onSelect(capture)}
      className={cn(
        "group mb-3.5 break-inside-avoid cursor-pointer overflow-hidden rounded-3xl border bg-[var(--bg-surface)] transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/15",
        highlight
          ? "border-[#3182f6] ring-2 ring-[#3182f6]/20"
          : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
        capture.is_resolved && "opacity-75"
      )}
    >
      {/* 썸네일 */}
      <div className="relative overflow-hidden bg-[var(--bg-elevated)]">
        <img
          src={capture.image_url}
          alt={capture.title}
          className="h-auto w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />

        {/* 좌상단 폴더 뱃지 */}
        <div className="absolute left-2.5 top-2.5 flex max-w-[72%] items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <span className="truncate">{leafFolder}</span>
        </div>

        {/* 우상단 상태 뱃지 */}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1">
          {dday && !capture.is_resolved && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-sm",
                dday.urgency === "urgent" || dday.urgency === "expired"
                  ? "bg-[#f04452]"
                  : dday.urgency === "soon"
                    ? "bg-amber-500"
                    : "bg-black/60 backdrop-blur-md"
              )}
            >
              <Clock className="h-3 w-3" />
              {dday.label}
            </span>
          )}
          {capture.is_resolved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#22c55e] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              <CheckCircle2 className="h-3 w-3" />
              실행 완료
            </span>
          )}
        </div>

        {/* 좌하단 갤러리 삭제 완료 표시 */}
        {capture.gallery_cleaned && (
          <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600/85 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            <ShieldCheck className="h-3 w-3" />
            원본 정리됨
          </span>
        )}
      </div>

      {/* 본문 메타데이터 */}
      <div className="p-3.5">
        {/* AI 의미 검색 하이라이트 배지 */}
        {highlight && (
          <div className="mb-2 rounded-xl bg-[var(--accent-soft)] px-2.5 py-1.5 text-[11px] text-[#3182f6]">
            <p className="flex items-center gap-1 font-bold">
              <Sparkles className="h-3 w-3 shrink-0" />
              <span className="truncate">{highlight.matchedReason}</span>
            </p>
            {highlight.matchedSnippet && (
              <p className="mt-0.5 line-clamp-2 text-[10.5px] text-[var(--text-secondary)]">
                OCR: &ldquo;{highlight.matchedSnippet}&rdquo;
              </p>
            )}
          </div>
        )}

        <p className="text-[11px] font-medium text-[var(--text-muted)]">
          {capture.folder_path.join(" › ")}
        </p>

        <h3 className="mt-1 line-clamp-2 text-[14.5px] font-bold leading-snug tracking-tight text-[var(--text-primary)]">
          {capture.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
          {capture.summary}
        </p>

        {(storeName || d.price || d.location || ingredientsPreview.length > 0) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
            {(storeName || d.price) && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]">
                <CreditCard className="h-3 w-3 shrink-0 text-[#3182f6]" />
                <span>{[storeName, d.price].filter(Boolean).join(" · ")}</span>
              </span>
            )}
            {ingredientsPreview.length > 0 && (
              <span className="inline-flex max-w-full items-center gap-1 truncate rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--text-secondary)]">
                <ChefHat className="h-3 w-3 shrink-0 text-amber-500" />
                <span className="truncate">
                  {ingredientsPreview.join(", ")}
                  {(d.ingredients?.length ?? 0) > 3 ? " 외" : ""}
                </span>
              </span>
            )}
            {d.location && (
              <span className="inline-flex max-w-full items-center gap-1 truncate rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5">
                <MapPin className="h-3 w-3 shrink-0 text-[#3182f6]" />
                <span className="truncate">{d.location}</span>
              </span>
            )}
          </div>
        )}

        {capture.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {capture.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-0.5 rounded-md bg-[var(--bg-hover)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]"
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
