"use client";

import { Lock, Plus } from "lucide-react";
import type { FolderTreeNode } from "@/types/database";

interface WatercolorGrapeClusterProps {
  rootFolders: FolderTreeNode[];
  totalCount: number;
  onSelectFolder: (folderId: string) => void;
  onSelectAll: () => void;
  onEmptyGrapeClick: () => void;
}

interface GrapePalette {
  filledGradient: string;
  emptyGradient: string;
  glow: string;
  isDark?: boolean;
}

const WATERCOLOR_PALETTES: Record<string, GrapePalette> = {
  lavender: {
    // 맑은 라벤더 퍼플 (#DDD6FE ~ #8B5CF6)
    filledGradient:
      "radial-gradient(circle at 30% 26%, rgba(245,243,255,0.92) 0%, rgba(221,214,254,0.88) 38%, rgba(139,92,246,0.68) 84%, rgba(124,58,237,0.55) 100%)",
    emptyGradient:
      "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.88) 0%, rgba(237,233,254,0.62) 55%, rgba(196,181,253,0.38) 100%)",
    glow: "0 12px 26px -6px rgba(139,92,246,0.28), inset 0 0 18px rgba(255,255,255,0.58)",
  },
  violet: {
    // 딥 와인 바이올렛 (#C084FC ~ #6D28D9)
    filledGradient:
      "radial-gradient(circle at 32% 26%, rgba(250,245,255,0.9) 0%, rgba(192,132,252,0.82) 40%, rgba(109,40,217,0.66) 85%, rgba(91,33,182,0.52) 100%)",
    emptyGradient:
      "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.86) 0%, rgba(243,232,255,0.58) 55%, rgba(216,180,254,0.34) 100%)",
    glow: "0 12px 28px -6px rgba(109,40,217,0.3), inset 0 0 18px rgba(255,255,255,0.5)",
  },
  mint: {
    // 청포도 빛 세이지 민트 (#A7F3D0 ~ #34D399)
    filledGradient:
      "radial-gradient(circle at 32% 28%, rgba(236,253,245,0.94) 0%, rgba(167,243,208,0.86) 38%, rgba(52,211,153,0.68) 84%, rgba(16,185,129,0.52) 100%)",
    emptyGradient:
      "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.88) 0%, rgba(209,250,229,0.58) 55%, rgba(167,243,208,0.34) 100%)",
    glow: "0 12px 26px -6px rgba(52,211,153,0.28), inset 0 0 18px rgba(255,255,255,0.58)",
  },
  peach: {
    // 피치 로즈 (#FED7AA ~ #FB923C)
    filledGradient:
      "radial-gradient(circle at 32% 28%, rgba(255,247,237,0.94) 0%, rgba(254,215,170,0.86) 42%, rgba(251,146,60,0.64) 85%, rgba(249,115,22,0.48) 100%)",
    emptyGradient:
      "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.88) 0%, rgba(255,237,213,0.58) 55%, rgba(253,186,116,0.32) 100%)",
    glow: "0 12px 26px -6px rgba(251,146,60,0.26), inset 0 0 18px rgba(255,255,255,0.58)",
  },
  vault: {
    // 보안 금고: 짙은 인디고·먹물 수채화 톤 (#334155 ~ #1E293B)
    filledGradient:
      "radial-gradient(circle at 30% 25%, rgba(100,116,139,0.88) 0%, rgba(51,65,85,0.92) 45%, rgba(30,41,59,0.96) 85%, rgba(15,23,42,0.98) 100%)",
    emptyGradient:
      "radial-gradient(circle at 30% 25%, rgba(226,232,240,0.72) 0%, rgba(148,163,184,0.42) 60%, rgba(100,116,139,0.28) 100%)",
    glow: "0 14px 30px -6px rgba(30,41,59,0.42), inset 0 0 16px rgba(148,163,184,0.25)",
    isDark: true,
  },
};

/**
 * 전체 포도송이 실루엣을 이루는 고정 9알 좌표 (3 → 3 → 2 → 1 역삼각형 포도송이)
 * 자료가 없어도 전체 포도송이 알들은 사라지지 않고 맑은 빈 수채화 알로 유지됩니다.
 */
const GRAPE_SLOTS = [
  // Row 1 (어깨 3알)
  { left: "23%", top: "17%", size: 102, radius: "53% 47% 52% 48% / 47% 54% 46% 53%", defaultTone: "lavender" },
  { left: "50%", top: "14%", size: 108, radius: "48% 52% 47% 53% / 53% 46% 54% 47%", defaultTone: "violet" },
  { left: "77%", top: "17%", size: 102, radius: "52% 48% 55% 45% / 48% 52% 48% 52%", defaultTone: "mint" },
  // Row 2 (몸통 3알)
  { left: "25%", top: "40%", size: 100, radius: "46% 54% 49% 51% / 54% 47% 53% 46%", defaultTone: "mint" },
  { left: "50%", top: "38%", size: 108, radius: "55% 45% 48% 52% / 46% 55% 45% 54%", defaultTone: "peach" },
  { left: "75%", top: "40%", size: 100, radius: "49% 51% 54% 46% / 52% 48% 52% 48%", defaultTone: "lavender" },
  // Row 3 (허리 2알)
  { left: "37%", top: "62%", size: 98, radius: "52% 48% 49% 51% / 48% 53% 47% 52%", defaultTone: "violet" },
  { left: "63%", top: "62%", size: 98, radius: "48% 52% 53% 47% / 52% 48% 51% 49%", defaultTone: "peach" },
  // Row 4 (끝단 1알)
  { left: "50%", top: "82%", size: 92, radius: "51% 49% 54% 46% / 47% 52% 48% 53%", defaultTone: "lavender" },
] as const;

function pickPaletteForFolder(name: string, fallbackTone: string): GrapePalette {
  const lower = name.toLowerCase();
  if (lower.includes("보안") || lower.includes("금고") || lower.includes("비밀")) {
    return WATERCOLOR_PALETTES.vault;
  }
  if (lower.includes("요리") || lower.includes("레시피") || lower.includes("맛집") || lower.includes("카페")) {
    return WATERCOLOR_PALETTES.mint;
  }
  if (lower.includes("쇼핑") || lower.includes("결제") || lower.includes("위시")) {
    return WATERCOLOR_PALETTES.lavender;
  }
  if (lower.includes("쿠폰") || lower.includes("티켓")) {
    return WATERCOLOR_PALETTES.peach;
  }
  if (lower.includes("공부") || lower.includes("인사이트") || lower.includes("개발")) {
    return WATERCOLOR_PALETTES.violet;
  }
  return WATERCOLOR_PALETTES[fallbackTone] ?? WATERCOLOR_PALETTES.lavender;
}

export function WatercolorGrapeCluster({
  rootFolders,
  totalCount,
  onSelectFolder,
  onSelectAll,
  onEmptyGrapeClick,
}: WatercolorGrapeClusterProps) {
  // 9개 고정 포도알에 실제 폴더를 채우고, 9개를 초과하는 폴더가 있으면 하단에 추가
  const extraFolders = rootFolders.slice(GRAPE_SLOTS.length);

  return (
    <section className="relative flex flex-col items-center py-1">
      {/* SVG 수채화 번짐(feTurbulence) 필터 */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="watercolor-bleed" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.03"
              numOctaves="3"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="5.5"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 손그림 감성 포도 잎사귀(다엽형 포도잎) & 갈색 덩굴 꼭지 */}
      <div className="relative z-10 -mb-7 flex justify-center">
        <svg
          width="250"
          height="112"
          viewBox="0 0 250 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="grapeLeafL" cx="42%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#CBE4B8" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#86AD8B" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#4F7963" stopOpacity="0.72" />
            </radialGradient>
            <radialGradient id="grapeLeafR" cx="58%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#D7EBC7" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#94B997" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#58816B" stopOpacity="0.7" />
            </radialGradient>
          </defs>

          {/* 갈색 포도 줄기 & 감긴 덩굴손 */}
          <path
            d="M125 106 C125 78, 122 50, 129 18"
            stroke="#7C5A43"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M127 42 C145 24, 168 14, 179 25 C188 34, 176 46, 168 38 C163 33, 170 25, 176 29"
            stroke="#9C7A60"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />

          {/* 왼쪽 3갈래 포도잎 수채화 */}
          <path
            d="M123 70 C102 74, 80 72, 62 62 C52 56, 40 42, 46 34 C54 25, 70 32, 76 34 C72 22, 82 12, 95 18 C108 24, 118 46, 123 70 Z"
            fill="url(#grapeLeafL)"
            style={{ filter: "url(#watercolor-bleed)" }}
          />
          <path
            d="M121 67 C98 56, 76 46, 54 38 M104 58 C96 42, 92 30, 90 22"
            stroke="#446854"
            strokeOpacity="0.42"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* 오른쪽 3갈래 포도잎 수채화 */}
          <path
            d="M128 74 C150 78, 172 74, 190 64 C202 57, 212 44, 204 36 C196 28, 182 35, 174 37 C178 26, 168 18, 155 24 C142 30, 132 50, 128 74 Z"
            fill="url(#grapeLeafR)"
            style={{ filter: "url(#watercolor-bleed)" }}
          />
          <path
            d="M130 71 C154 60, 176 50, 196 42 M148 61 C154 46, 158 36, 160 28"
            stroke="#446854"
            strokeOpacity="0.38"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* 전체 포도송이 캔버스 (9알 고정 실루엣: 비어있어도 절대 사라지지 않음) */}
      <div className="relative h-[375px] w-[332px] sm:h-[410px] sm:w-[370px]">
        {GRAPE_SLOTS.map((slot, idx) => {
          const folder = rootFolders[idx] ?? null;
          const palette = folder
            ? pickPaletteForFolder(folder.name, slot.defaultTone)
            : WATERCOLOR_PALETTES[slot.defaultTone];
          const isFilled = Boolean(folder);
          const isVault = Boolean(folder && palette.isDark);

          return (
            <button
              key={folder ? folder.id : `empty-grape-${idx}`}
              type="button"
              onClick={() => {
                if (folder) {
                  onSelectFolder(folder.id);
                } else {
                  onEmptyGrapeClick();
                }
              }}
              aria-label={
                folder
                  ? `${folder.name} 폴더 (${folder.totalCount}개)`
                  : "빈 포도알 — 눌러서 스크린샷 추가"
              }
              className="grape-bubble group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center p-2 text-center focus:outline-none"
              style={{
                left: slot.left,
                top: slot.top,
                width: `${slot.size}px`,
                height: `${slot.size}px`,
              }}
            >
              {/* 수채화 물감 레이어 (알들이 겹치는 경계에서 mix-blend-multiply 자연 혼색) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 dark:mix-blend-normal mix-blend-multiply"
                style={{
                  borderRadius: slot.radius,
                  background: isFilled
                    ? palette.filledGradient
                    : palette.emptyGradient,
                  boxShadow: isFilled
                    ? palette.glow
                    : "inset 0 0 14px rgba(255,255,255,0.7), 0 6px 16px -6px rgba(139,92,246,0.12)",
                  filter: "url(#watercolor-bleed)",
                }}
              />

              {/* 빈 포도알 은은한 수채화 테두리 힌트 */}
              {!isFilled && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] border border-dashed border-[#C4B5FD]/55 dark:border-violet-400/20"
                  style={{ borderRadius: slot.radius }}
                />
              )}

              {/* 물방울 광택 하이라이트 */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[18%] top-[14%] h-[24%] w-[30%] rounded-full bg-white/45 blur-[5px]"
              />

              {/* 포도알 내부 콘텐츠 */}
              {folder ? (
                <span className="relative z-10 flex flex-col items-center justify-center px-1">
                  {isVault ? (
                    <Lock className="h-4.5 w-4.5 text-slate-100" />
                  ) : (
                    <span className="text-[22px] leading-none drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)]">
                      {folder.icon}
                    </span>
                  )}
                  <span
                    className={`mt-1 max-w-[82px] truncate text-[12.5px] font-bold tracking-tight ${
                      isVault ? "text-slate-100" : "text-[#1E293B]"
                    }`}
                  >
                    {folder.name}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                      isVault ? "text-slate-300" : "text-[#1E293B]/70"
                    }`}
                  >
                    {folder.totalCount}개
                  </span>
                </span>
              ) : (
                <span className="relative z-10 flex flex-col items-center justify-center opacity-55 transition group-hover:opacity-95">
                  <Plus className="h-4 w-4 text-[#7C8594]" />
                  <span className="mt-0.5 text-[10.5px] font-medium text-[#7C8594]">
                    비어있음
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 9개를 초과하는 추가 폴더가 있을 때 하단에 이어서 표시 */}
      {extraFolders.length > 0 && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {extraFolders.map((folder, idx) => {
            const palette = pickPaletteForFolder(folder.name, "lavender");
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="grape-bubble relative flex h-[86px] w-[86px] flex-col items-center justify-center p-2 text-center"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 dark:mix-blend-normal mix-blend-multiply"
                  style={{
                    borderRadius:
                      GRAPE_SLOTS[idx % GRAPE_SLOTS.length].radius,
                    background: palette.filledGradient,
                    boxShadow: palette.glow,
                    filter: "url(#watercolor-bleed)",
                  }}
                />
                <span className="relative z-10 flex flex-col items-center">
                  <span className="text-[18px] leading-none">{folder.icon}</span>
                  <span className="mt-1 max-w-[70px] truncate text-[11.5px] font-bold text-[#1E293B]">
                    {folder.name}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#1E293B]/70">
                    {folder.totalCount}개
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 포도송이 하단 전체 보관함 링크 */}
      <button
        type="button"
        onClick={onSelectAll}
        className="mt-3 rounded-full border border-[#DDD6FE]/80 bg-white/65 px-4 py-1.5 text-[12.5px] font-semibold text-[#475569] backdrop-blur-md transition hover:bg-white/90 hover:text-[#1E293B] dark:border-violet-400/20 dark:bg-white/5 dark:text-slate-300"
      >
        전체 스크린샷 보기 ({totalCount})
      </button>
    </section>
  );
}
