"use client";

import Link from "next/link";
import { HardDrive, LogOut, Moon, Sun, User } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { AuthUserSummary } from "@/hooks/useScreenshotArchive";

interface HeaderProps {
  user: AuthUserSummary | null;
  isLiveMode: boolean;
  uncleanedCount: number;
  onOpenGalleryDiet: () => void;
  onSignOut: () => void;
  onResetHome: () => void;
}

export function Header({
  user,
  isLiveMode,
  uncleanedCount,
  onOpenGalleryDiet,
  onSignOut,
  onResetHome,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
        <button
          type="button"
          onClick={onResetHome}
          className="flex items-center gap-2 text-left transition hover:opacity-80"
        >
          <span className="text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
            스크린샷세이버
          </span>
          <span
            title={isLiveMode ? "Supabase Live DB 연결됨" : "데모 모드"}
            className={`h-2 w-2 rounded-full ${
              isLiveMode ? "bg-[#00b87c]" : "bg-[var(--border-strong)]"
            }`}
          />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenGalleryDiet}
            title="갤러리 청소함"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-[12.5px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <HardDrive className="h-4 w-4" />
            <span className="hidden sm:inline">청소함</span>
            {uncleanedCount > 0 && (
              <span className="text-[11.5px] font-semibold text-[var(--text-secondary)]">
                {uncleanedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="테마 전환"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`${user.email} 로그아웃`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#C4B5FD]/60 bg-[#8B5CF6]/15 px-3.5 text-[13px] font-semibold text-[#6D28D9] backdrop-blur-md transition hover:bg-[#8B5CF6]/25 dark:text-violet-200"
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
