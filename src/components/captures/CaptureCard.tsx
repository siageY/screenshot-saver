"use client";

import { Check } from "lucide-react";
import type { SearchHighlightInfo } from "@/hooks/useScreenshotArchive";
import { cn } from "@/lib/utils/cn";
import type { Capture } from "@/types/database";

interface CaptureCardProps {
  capture: Capture;
  highlight?: SearchHighlightInfo;
  onSelect: (capture: Capture) => void;
}

function getMinimalSubtitle(capture: Capture): string {
  const d = capture.extracted_data;
  const store = d.store || d.merchant;

  if (store && d.price) return `${store} · ${d.price}`;
  if (d.price) return d.price;
  if (d.ingredients && d.ingredients.length > 0) {
    return d.ingredients.slice(0, 3).join(", ");
  }
  if (d.location) return d.location;
  return capture.summary;
}

export function CaptureCard({
  capture,
  highlight,
  onSelect,
}: CaptureCardProps) {
  const subtitle = getMinimalSubtitle(capture);

  return (
    <article
      onClick={() => onSelect(capture)}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-[20px] border bg-[var(--bg-surface)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/[0.05]",
        highlight
          ? "border-[#3182f6]/60"
          : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
        capture.is_resolved && "opacity-65"
      )}
    >
      {/* 깔끔한 비율의 이미지 썸네일 */}
      <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-[var(--bg-elevated)]">
        <img
          src={capture.image_url}
          alt={capture.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />

        {capture.is_resolved && (
          <span
            title="실행 완료"
            className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm"
          >
            <Check className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      {/* 굵고 짧은 한 줄 제목 + 회색 보조 텍스트 1줄 */}
      <div className="p-4 sm:p-5">
        <h3 className="truncate text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
          {capture.title}
        </h3>
        <p className="mt-1 truncate text-[13px] text-[var(--text-muted)]">
          {subtitle}
        </p>

        {highlight && (
          <p className="mt-2 truncate text-[11.5px] font-medium text-[#3182f6]">
            {highlight.matchedSnippet
              ? `“${highlight.matchedSnippet}”`
              : highlight.matchedReason}
          </p>
        )}
      </div>
    </article>
  );
}
