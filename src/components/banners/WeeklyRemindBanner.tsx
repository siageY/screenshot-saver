"use client";

import { ArrowUpRight, BellRing, Check, RefreshCw } from "lucide-react";
import type { RemindBriefingItem } from "@/types/database";

interface WeeklyRemindBannerProps {
  items: RemindBriefingItem[];
  isLoading: boolean;
  onRefresh: () => void;
  onExecuteNow: (captureId: string) => void;
  onResolveFromBanner: (captureId: string) => void;
}

export function WeeklyRemindBanner({
  items,
  isLoading,
  onRefresh,
  onExecuteNow,
  onResolveFromBanner,
}: WeeklyRemindBannerProps) {
  if (items.length === 0 && !isLoading) {
    return null;
  }

  return (
    <section className="rounded-[24px] border border-[#3182f6]/25 bg-gradient-to-br from-[#3182f6]/12 via-[var(--bg-surface)] to-[var(--bg-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#3182f6] text-white shadow-sm shadow-[#3182f6]/30">
            <BellRing className="h-3.5 w-3.5" />
          </span>
          <div>
            <h2 className="text-[14px] font-bold tracking-tight text-[var(--text-primary)]">
              주간 리마인드 브리핑
            </h2>
            <p className="text-[11.5px] text-[var(--text-muted)]">
              7일 이상 잠들어 있던 미완료 캡처를 AI가 깨워드려요
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          aria-label="브리핑 새로고침"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.captureId}
            className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-3.5"
          >
            <div>
              <span className="inline-flex rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#3182f6]">
                {item.folderPath.join(" › ")} · {item.daysAgo}일 전
              </span>
              <p className="mt-1.5 text-[13.5px] font-semibold leading-snug text-[var(--text-primary)]">
                &ldquo;{item.message}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onExecuteNow(item.captureId)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#3182f6] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#2272eb]"
              >
                <span>{item.ctaLabel || "오늘 실행하기"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onResolveFromBanner(item.captureId)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[12px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>보관함에서 정리</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
