"use client";

import { Plus } from "lucide-react";

interface FloatingUploadButtonProps {
  onClick: () => void;
}

export function FloatingUploadButton({ onClick }: FloatingUploadButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="스크린샷 업로드 및 AI 자동 분류"
      className="group fixed bottom-6 right-5 z-40 flex h-14 items-center gap-2 rounded-full bg-[#3182f6] px-5 text-white shadow-xl shadow-[#3182f6]/35 transition hover:scale-[1.03] hover:bg-[#2272eb] active:scale-[0.98] sm:bottom-8 sm:right-8"
    >
      <Plus className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90" />
      <span className="text-[14px] font-semibold">캡처 추가</span>
    </button>
  );
}
