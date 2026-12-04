"use client";

import Link from "next/link";
import { HardDrive, Layers, LogOut, Moon, Sun, User } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { AuthUserSummary } from "@/hooks/useScreenshotArchive";

interface HeaderProps {
  user: AuthUserSummary | null;
  isLiveMode: boolean;
  totalCount: number;
  uncleanedCount: number;
  onOpenAllCaptures: () => void;
  onOpenGalleryDiet: () => void;
  onSignOut: () => void;
  onResetHome: () => void;
}

export function Header({
  user,
  isLiveMode,
  totalCount,
  uncleanedCount,
  onOpenAllCaptures,
  onOpenGalleryDiet,
  onSignOut,
  onResetHome,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="relative z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <button
          type="button"
          onClick={onResetHome}
          className="inline-flex items-center gap-2 rounded-full border border-white/55 bg-white/40 px-4 py-2 text-left backdrop-blur-md transition hover:bg-white/65 dark:border-white/10 dark:bg-white/[0.06]"
        >
          <span className="text-[14.5px] font-bold tracking-tight text-[#252C3B] dark:text-slate-100">
            스크린샷세이버
          </span>
          <span
            title={isLiveMode ? "Supabase Live DB 연결됨" : "데모 모드"}
            className={`h-2 w-2 rounded-full ${
              isLiveMode ? "bg-[#3EB489]" : "bg-[#8D99B5]"
            }`}
          />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAllCaptures}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/55 bg-white/45 px-3.5 text-[12.5px] font-semibold text-[#2E384D] backdrop-blur-md transition hover:bg-white/75 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
          >
            <Layers className="h-3.5 w-3.5 text-[#6C7FB8]" />
            <span>전체</span>
            <span className="tabular-nums text-[#5A6782] dark:text-slate-400">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenGalleryDiet}
            title="갤러리 청소함"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/55 bg-white/45 px-3 text-[12.5px] font-medium text-[#3B465E] backdrop-blur-md transition hover:bg-white/75 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
          >
            <HardDrive className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">청소함</span>
            {uncleanedCount > 0 && (
              <span className="tabular-nums font-semibold">
                {uncleanedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="테마 전환"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/55 bg-white/45 text-[#3B465E] backdrop-blur-md transition hover:bg-white/75 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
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
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/55 bg-white/45 px-3 text-[12.5px] font-medium text-[#3B465E] backdrop-blur-md transition hover:bg-white/75 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/65 bg-white/60 px-3.5 text-[12.5px] font-semibold text-[#2E384D] backdrop-blur-md transition hover:bg-white/85 dark:border-white/15 dark:bg-white/10 dark:text-slate-100"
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
