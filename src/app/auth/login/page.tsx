"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail, Sparkles } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

type AuthMode = "signin" | "signup" | "magic";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    if (!isSupabaseConfigured()) {
      setIsError(true);
      setStatusMessage(
        ".env.local에 Supabase 환경 변수를 설정하면 로그인이 활성화됩니다."
      );
      return;
    }

    setLoading(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setStatusMessage(
          "로그인 링크를 이메일로 보냈습니다. 메일함에서 링크를 클릭해 주세요."
        );
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/");
          router.refresh();
          return;
        }
        setStatusMessage(
          "회원가입이 완료되었습니다! 이메일 인증 링크를 확인한 뒤 로그인해 주세요."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setIsError(true);
      setStatusMessage(
        err instanceof Error ? err.message : "인증 처리 중 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4">
      <div className="w-full max-w-md rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          아카이브로 돌아가기
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3182f6] text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold tracking-tight text-[var(--text-primary)]">
              스크린샷세이버 시작하기
            </h1>
            <p className="text-[13px] text-[var(--text-secondary)]">
              로그인하면 Supabase DB·스토리지에 영구 저장됩니다.
            </p>
          </div>
        </div>

        {/* 모드 전환 탭 */}
        <div className="mt-5 grid grid-cols-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 text-[12.5px] font-semibold">
          {(
            [
              { id: "signin", label: "로그인" },
              { id: "signup", label: "회원가입" },
              { id: "magic", label: "매직 링크" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setStatusMessage(null);
              }}
              className={cn(
                "rounded-xl py-2 transition",
                mode === tab.id
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-[12.5px] font-semibold text-[var(--text-secondary)]"
            >
              이메일 주소
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-10 pr-4 text-[14px] text-[var(--text-primary)] outline-none focus:border-[#3182f6]"
              />
            </div>
          </div>

          {mode !== "magic" && (
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[12.5px] font-semibold text-[var(--text-secondary)]"
              >
                비밀번호 (6자 이상)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-10 pr-4 text-[14px] text-[var(--text-primary)] outline-none focus:border-[#3182f6]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-2xl bg-[#3182f6] text-[14px] font-semibold text-white transition hover:bg-[#2272eb] disabled:opacity-50"
          >
            {loading
              ? "처리 중..."
              : mode === "signin"
                ? "이메일로 로그인"
                : mode === "signup"
                  ? "새 계정 만들기"
                  : "이메일 매직 링크 보내기"}
          </button>
        </form>

        {statusMessage && (
          <p
            className={cn(
              "mt-4 rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed",
              isError
                ? "bg-[#f04452]/12 text-[#f04452]"
                : "bg-emerald-500/12 text-emerald-500"
            )}
          >
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  );
}
