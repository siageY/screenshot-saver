"use client";

import { Lock } from "lucide-react";
import type { FolderTreeNode } from "@/types/database";

interface WatercolorGrapeClusterProps {
  rootFolders: FolderTreeNode[];
  totalCount: number;
  onSelectFolder: (folderId: string) => void;
  onSelectAll: () => void;
}

interface GrapePalette {
  gradient: string;
  glow: string;
  isDark?: boolean;
}

const WATERCOLOR_PALETTES: Record<string, GrapePalette> = {
  mint: {
    // 청포도 빛 세이지 민트 (#A7F3D0 ~ #34D399)
    gradient:
      "radial-gradient(circle at 32% 28%, rgba(236,253,245,0.92) 0%, rgba(167,243,208,0.82) 38%, rgba(52,211,153,0.68) 82%, rgba(16,185,129,0.52) 100%)",
    glow: "0 14px 32px -6px rgba(52,211,153,0.34), inset 0 0 22px rgba(255,255,255,0.55)",
  },
  lavender: {
    // 맑은 라벤더 퍼플 (#DDD6FE ~ #8B5CF6)
    gradient:
      "radial-gradient(circle at 30% 26%, rgba(245,243,255,0.92) 0%, rgba(221,214,254,0.86) 40%, rgba(139,92,246,0.62) 85%, rgba(124,58,237,0.48) 100%)",
    glow: "0 14px 32px -6px rgba(139,92,246,0.32), inset 0 0 22px rgba(255,255,255,0.55)",
  },
  violet: {
    // 딥 와인 바이올렛 (#C084FC ~ #6D28D9)
    gradient:
      "radial-gradient(circle at 34% 26%, rgba(250,245,255,0.88) 0%, rgba(192,132,252,0.78) 42%, rgba(109,40,217,0.62) 86%, rgba(91,33,182,0.5) 100%)",
    glow: "0 14px 34px -6px rgba(109,40,217,0.34), inset 0 0 20px rgba(255,255,255,0.48)",
  },
  peach: {
    // 피치 로즈 (#FED7AA ~ #FB923C)
    gradient:
      "radial-gradient(circle at 32% 28%, rgba(255,247,237,0.94) 0%, rgba(254,215,170,0.85) 42%, rgba(251,146,60,0.62) 85%, rgba(249,115,22,0.46) 100%)",
    glow: "0 14px 32px -6px rgba(251,146,60,0.32), inset 0 0 22px rgba(255,255,255,0.55)",
  },
  vault: {
    // 보안 금고: 짙은 인디고·먹물 수채화 톤 (#334155 ~ #1E293B)
    gradient:
      "radial-gradient(circle at 30% 25%, rgba(100,116,139,0.88) 0%, rgba(51,65,85,0.92) 45%, rgba(30,41,59,0.96) 85%, rgba(15,23,42,0.98) 100%)",
    glow: "0 16px 36px -6px rgba(30,41,59,0.48), inset 0 0 18px rgba(148,163,184,0.28)",
    isDark: true,
  },
};

const ORGANIC_RADII = [
  "54% 46% 52% 48% / 47% 54% 46% 53%",
  "47% 53% 46% 54% / 53% 46% 54% 47%",
  "52% 48% 55% 45% / 48% 52% 48% 52%",
  "46% 54% 49% 51% / 54% 47% 53% 46%",
  "55% 45% 48% 52% / 46% 55% 45% 54%",
  "49% 51% 54% 46% / 52% 48% 52% 48%",
];

function pickPaletteForFolder(name: string, index: number): GrapePalette {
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

  const cycle = [
    WATERCOLOR_PALETTES.lavender,
    WATERCOLOR_PALETTES.mint,
    WATERCOLOR_PALETTES.violet,
    WATERCOLOR_PALETTES.peach,
  ];
  return cycle[index % cycle.length];
}

/**
 * 폴더들을 역삼각형 포도송이 행(예: 3개 → 2개 → 1개)으로 자연스럽게 배치
 */
function arrangeIntoGrapeRows(nodes: FolderTreeNode[]): FolderTreeNode[][] {
  if (nodes.length <= 3) return [nodes];
  if (nodes.length === 4) return [nodes.slice(0, 2), nodes.slice(2, 4)];
  if (nodes.length === 5) return [nodes.slice(0, 3), nodes.slice(3, 5)];
  if (nodes.length === 6) {
    return [nodes.slice(0, 3), nodes.slice(3, 5), nodes.slice(5, 6)];
  }
  const rows: FolderTreeNode[][] = [];
  let idx = 0;
  let rowSize = 3;
  while (idx < nodes.length) {
    rows.push(nodes.slice(idx, idx + rowSize));
    idx += rowSize;
    rowSize = rowSize === 3 ? 2 : 3;
  }
  return rows;
}

export function WatercolorGrapeCluster({
  rootFolders,
  totalCount,
  onSelectFolder,
  onSelectAll,
}: WatercolorGrapeClusterProps) {
  const rows = arrangeIntoGrapeRows(rootFolders);

  if (rootFolders.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center backdrop-blur-md">
        <span className="text-[36px]">🍇</span>
        <p className="mt-3 text-[15.5px] font-bold text-[var(--text-primary)]">
          첫 포도알을 맺어볼까요?
        </p>
        <p className="mt-1.5 text-[13px] text-[var(--text-muted)]">
          아래에서 스크린샷을 선택하면 AI가 수채화 폴더 포도송이로 자동 정리해 드립니다.
        </p>
      </section>
    );
  }

  return (
    <section className="relative flex flex-col items-center py-2">
      {/* SVG 수채화 번짐(feTurbulence) 필터 정의 */}
      <svg
        className="pointer-events-none absolute h-0 w-0"
        aria-hidden="true"
      >
        <defs>
          <filter id="watercolor-bleed" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.032"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 수채화 포도 잎사귀 & 갈색 줄기 덩굴 꼭지 일러스트 */}
      <div className="relative z-10 -mb-5 flex justify-center">
        <svg
          width="210"
          height="92"
          viewBox="0 0 210 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-sm"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="leafLeft" cx="38%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#C7E0B5" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#84A98C" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#52796F" stopOpacity="0.72" />
            </radialGradient>
            <radialGradient id="leafRight" cx="62%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#D4E7C5" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#95B89B" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#5F8670" stopOpacity="0.7" />
            </radialGradient>
          </defs>

          {/* 갈색 포도 줄기 & 덩굴손 */}
          <path
            d="M104 88 C104 64, 102 44, 108 18"
            stroke="#7C5A43"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M106 38 C122 24, 140 16, 150 26 C158 34, 146 44, 141 36"
            stroke="#9C7A60"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* 왼쪽 올리브 그린 수채화 잎사귀 */}
          <path
            d="M102 58 C78 62, 52 54, 34 36 C48 24, 72 22, 92 34 C98 38, 102 48, 102 58 Z"
            fill="url(#leafLeft)"
            style={{ filter: "url(#watercolor-bleed)" }}
          />
          <path
            d="M100 56 C80 48, 60 42, 42 36"
            stroke="#4A6B5D"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* 오른쪽 올리브 그린 수채화 잎사귀 */}
          <path
            d="M108 62 C132 66, 158 58, 174 42 C162 28, 138 26, 118 38 C111 43, 108 52, 108 62 Z"
            fill="url(#leafRight)"
            style={{ filter: "url(#watercolor-bleed)" }}
          />
          <path
            d="M110 60 C130 52, 148 47, 166 42"
            stroke="#4A6B5D"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* 거대 수채화 포도송이 버블 클러스터 */}
      <div className="flex flex-col items-center">
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center justify-center"
            style={{
              marginTop: rowIndex === 0 ? "0px" : "-18px",
            }}
          >
            {row.map((folder, colIndex) => {
              const globalIdx = rowIndex * 3 + colIndex;
              const palette = pickPaletteForFolder(folder.name, globalIdx);
              const isVault = Boolean(palette.isDark);
              const radius = ORGANIC_RADII[globalIdx % ORGANIC_RADII.length];

              // 캡처 수에 따라 포도알 크기를 자연스럽게 조절 (118px ~ 142px)
              const sizePx = Math.min(
                142,
                Math.max(114, 116 + Math.min(folder.totalCount, 12) * 2.2)
              );

              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onSelectFolder(folder.id)}
                  className="grape-bubble group relative -mx-2 flex flex-col items-center justify-center p-3 text-center focus:outline-none sm:-mx-2.5"
                  style={{
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                  }}
                >
                  {/* 수채화 물감 번짐 레이어 (겹치는 부분에서 mix-blend-multiply로 자연 혼색) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 dark:mix-blend-normal mix-blend-multiply"
                    style={{
                      borderRadius: radius,
                      background: palette.gradient,
                      boxShadow: palette.glow,
                      filter: "url(#watercolor-bleed)",
                    }}
                  />

                  {/* 물감 위 은은한 하이라이트 광택 */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[18%] top-[14%] h-[26%] w-[32%] rounded-full bg-white/40 blur-[6px]"
                  />

                  {/* 선명한 다크 차콜 타이포그래피 ([이모지 + 폴더명 + 개수]) */}
                  <span className="relative z-10 flex flex-col items-center justify-center px-1">
                    {isVault ? (
                      <Lock className="h-5 w-5 text-slate-100" />
                    ) : (
                      <span className="text-[24px] leading-none drop-shadow-[0_1px_2px_rgba(255,255,255,0.6)]">
                        {folder.icon}
                      </span>
                    )}
                    <span
                      className={`mt-1.5 max-w-[96px] truncate text-[13.5px] font-bold tracking-tight ${
                        isVault ? "text-slate-100" : "text-[#1E293B]"
                      }`}
                    >
                      {folder.name}
                    </span>
                    <span
                      className={`mt-0.5 text-[11.5px] font-semibold tabular-nums ${
                        isVault ? "text-slate-300" : "text-[#1E293B]/70"
                      }`}
                    >
                      {folder.totalCount}개
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* 포도송이 하단 전체 보관함 링크 */}
      <button
        type="button"
        onClick={onSelectAll}
        className="mt-5 rounded-full border border-[#DDD6FE]/80 bg-white/65 px-4 py-1.5 text-[12.5px] font-semibold text-[#475569] backdrop-blur-md transition hover:bg-white/90 hover:text-[#1E293B] dark:border-violet-400/20 dark:bg-white/5 dark:text-slate-300"
      >
        전체 스크린샷 보기 ({totalCount})
      </button>
    </section>
  );
}
