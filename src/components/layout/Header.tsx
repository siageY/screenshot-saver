"use client";

import Link from "next/link";
import { LogOut, Moon, Sparkles, Sun, User } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { AuthUserSummary } from "@/hooks/useScreenshotArchive";

interface HeaderProps {
  user: AuthUserSummary | null;
  isLiveMode: boolean;
  onSignOut: () => void;
  totalCount: number;
  unresolvedCount: number;
  pendingCount: number;
}

export function Header({
  user,
  isLiveMode,
  onSignOut,
  totalCount,
  unresolvedCount,
  pendingCount,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3182f6] text-white shadow-sm shadow-[#3182f6]/30">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
                스크린샷세이버
              </h1>
              {isLiveMode ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live DB
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#3182f6]">
                  데모 모드
                </span>
              )}
            </div>
            <p className="text-[12px] text-[var(--text-muted)]">
              정리됨 {totalCount}개 · 미실행 {unresolvedCount}개
              {pendingCount > 0 ? ` · 미정리 트레이 ${pendingCount}장` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="테마 전환"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden max-w-[160px] truncate rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] md:inline-block">
                {user.email}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[13px] font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3182f6] px-3.5 text-[13px] font-semibold text-white transition hover:bg-[#2272eb]"
            >
              <User className="h-3.5 w-3.5" />
              <span>로그인</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
