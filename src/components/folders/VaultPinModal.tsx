"use client";

import { useEffect, useState } from "react";
import { Delete, Lock, ShieldCheck, X } from "lucide-react";

interface VaultPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}

const PIN_STORAGE_KEY = "ss-vault-pin-v1";

export function VaultPinModal({
  isOpen,
  onClose,
  onUnlocked,
}: VaultPinModalProps) {
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const stored = window.localStorage.getItem(PIN_STORAGE_KEY);
    setSavedPin(stored);
    setInput("");
    setError(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const isSetupMode = !savedPin;

  const handleDigit = (digit: string) => {
    if (input.length >= 4) return;
    const next = input + digit;
    setInput(next);
    setError(null);

    if (next.length === 4) {
      if (isSetupMode) {
        window.localStorage.setItem(PIN_STORAGE_KEY, next);
        setTimeout(() => {
          onUnlocked();
        }, 180);
      } else if (next === savedPin) {
        setTimeout(() => {
          onUnlocked();
        }, 180);
      } else {
        setError("비밀번호가 일치하지 않습니다. 다시 입력해 주세요.");
        setTimeout(() => setInput(""), 350);
      }
    }
  };

  const handleBackspace = () => {
    setInput((prev) => prev.slice(0, -1));
    setError(null);
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs rounded-[28px] border border-white/75 bg-white/85 p-6 text-center shadow-[0_24px_50px_rgba(56,68,102,0.22)] backdrop-blur-xl dark:border-white/15 dark:bg-[#1C212E]/95"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E293B]/20 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-[#1E293B]">
            {isSetupMode ? (
              <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-[#1E293B]" />
            )}
            보안 금고
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-4 text-[17px] font-bold text-[var(--text-primary)]">
          {isSetupMode ? "4자리 PIN 설정" : "4자리 PIN 입력"}
        </h3>
        <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">
          {isSetupMode
            ? "보안 금고를 열 때 사용할 4자리 숫자를 정해 주세요."
            : "보안 금고 잠금을 해제하려면 PIN을 입력하세요."}
        </p>

        {/* PIN 점 표시 */}
        <div className="mt-5 flex items-center justify-center gap-3.5">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-3.5 w-3.5 rounded-full border-[1.5px] border-[#1E293B] transition-all ${
                idx < input.length
                  ? "scale-110 bg-[#1E293B] dark:bg-violet-400"
                  : "bg-white/70 dark:bg-white/10"
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="mt-3 text-[12px] font-semibold text-[#E11D48]">
            {error}
          </p>
        )}

        {/* 숫자 키패드 */}
        <div className="mt-6 grid grid-cols-3 gap-2.5">
          {keys.map((key, idx) => {
            if (key === "") {
              return <div key={`empty-${idx}`} />;
            }
            if (key === "back") {
              return (
                <button
                  key="back"
                  type="button"
                  onClick={handleBackspace}
                  aria-label="지우기"
                  className="flex h-12 items-center justify-center rounded-2xl border-[1.5px] border-[#1E293B]/20 bg-white/80 text-[var(--text-primary)] transition hover:bg-white active:scale-95 dark:bg-white/5"
                >
                  <Delete className="h-4.5 w-4.5" />
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleDigit(key)}
                className="flex h-12 items-center justify-center rounded-2xl border-[1.5px] border-[#1E293B]/25 bg-white/85 text-[17px] font-bold text-[#1E293B] shadow-[2px_2px_0px_rgba(30,41,59,0.12)] transition hover:bg-white active:scale-95 dark:border-white/15 dark:bg-white/10 dark:text-white"
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
