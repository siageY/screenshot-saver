"use client";

import { useState } from "react";
import {
  Barcode,
  Check,
  ChefHat,
  Copy,
  ExternalLink,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import {
  buildNaverMapUrl,
  buildNaverShoppingUrl,
  buildRecipeCopyText,
  buildStudyCopyText,
  detectCategoryKind,
} from "@/lib/utils/actions";
import { calculateDDay } from "@/lib/utils/dday";
import type { Capture } from "@/types/database";

interface SmartActionButtonsProps {
  capture: Capture;
  onOpenBarcodeZoom: () => void;
}

export function SmartActionButtons({
  capture,
  onOpenBarcodeZoom,
}: SmartActionButtonsProps) {
  const [copied, setCopied] = useState(false);
  const category = detectCategoryKind(capture.folder_path);
  const dday = calculateDDay(capture.extracted_data.expiry_date);

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // 클립보드 권한 미허용 환경 무시
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {category === "food" && (
        <a
          href={buildNaverMapUrl(capture)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#03c75a] px-4 py-3 text-[14px] font-semibold text-white transition hover:brightness-105"
        >
          <MapPin className="h-4 w-4" />
          <span>네이버 지도에서 위치 보기</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
        </a>
      )}

      {category === "shopping" && (
        <a
          href={buildNaverShoppingUrl(capture)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#3182f6] px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-[#2272eb]"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>네이버 쇼핑 최저가 검색</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
        </a>
      )}

      {category === "recipe" && (
        <button
          type="button"
          onClick={() => handleCopyText(buildRecipeCopyText(capture))}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#3182f6] px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-[#2272eb]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>재료·레시피 복사 완료!</span>
            </>
          ) : (
            <>
              <ChefHat className="h-4 w-4" />
              <span>장보기 재료 & 레시피 복사</span>
            </>
          )}
        </button>
      )}

      {category === "coupon" && (
        <button
          type="button"
          onClick={onOpenBarcodeZoom}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#3182f6] px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-[#2272eb]"
        >
          <Barcode className="h-4 w-4" />
          <span>바코드 크게 보기</span>
          {dday && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
              {dday.label}
            </span>
          )}
        </button>
      )}

      {(category === "study" || category === "general") && (
        <button
          type="button"
          onClick={() => handleCopyText(buildStudyCopyText(capture))}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#3182f6] px-4 py-3 text-[14px] font-semibold text-white transition hover:bg-[#2272eb]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>요약 텍스트 복사 완료!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>요약 텍스트 원클릭 복사</span>
            </>
          )}
        </button>
      )}

      {category !== "study" &&
        category !== "general" &&
        category !== "recipe" && (
          <button
            type="button"
            onClick={() => handleCopyText(buildStudyCopyText(capture))}
            aria-label="요약 복사"
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-3 text-[13px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--success)]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{copied ? "복사됨" : "복사"}</span>
          </button>
        )}
    </div>
  );
}
