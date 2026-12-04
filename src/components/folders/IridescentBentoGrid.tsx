"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { FolderTreeNode } from "@/types/database";
import { BentoObject3D, type BentoTileKey } from "./BentoObjects3D";

export interface BentoTileDefinition {
  key: BentoTileKey;
  title: string;
  subtitle: string;
  matchNames: string[];
  spanClass: string;
  gradient: string;
  isVault?: boolean;
}

const BENTO_TILES: BentoTileDefinition[] = [
  {
    key: "shopping",
    title: "쇼핑/결제",
    subtitle: "위시 · 주문내역",
    matchNames: ["쇼핑/결제", "쇼핑/위시", "쇼핑"],
    spanClass: "col-span-2",
    gradient:
      "linear-gradient(135deg, #FDE2E4 0%, #E9D5FF 48%, #DBEAFE 100%)",
  },
  {
    key: "cafe",
    title: "카페",
    subtitle: "커피 · 디저트",
    matchNames: ["카페"],
    spanClass: "col-span-1",
    gradient:
      "linear-gradient(135deg, #CCFBF1 0%, #E0E7FF 56%, #F3E8FF 100%)",
  },
  {
    key: "recipe",
    title: "요리/레시피",
    subtitle: "식재료 · 조리법",
    matchNames: ["요리/레시피", "레시피", "요리"],
    spanClass: "col-span-1",
    gradient:
      "linear-gradient(135deg, #FEF9C3 0%, #DCFCE7 55%, #CCFBF1 100%)",
  },
  {
    key: "restaurant",
    title: "맛집",
    subtitle: "식당 · 메뉴",
    matchNames: ["맛집", "맛집/카페"],
    spanClass: "col-span-1",
    gradient:
      "linear-gradient(135deg, #FED7AA 0%, #FBCFE8 54%, #E9D5FF 100%)",
  },
  {
    key: "coupon",
    title: "쿠폰/티켓",
    subtitle: "바코드 · 만료일",
    matchNames: ["쿠폰/티켓", "쿠폰"],
    spanClass: "col-span-1",
    gradient:
      "linear-gradient(135deg, #FEF08A 0%, #FDE2E4 50%, #DBEAFE 100%)",
  },
  {
    key: "study",
    title: "공부/인사이트",
    subtitle: "개발 · 아티클",
    matchNames: ["공부/인사이트", "공부", "인사이트"],
    spanClass: "col-span-1",
    gradient:
      "linear-gradient(135deg, #DBEAFE 0%, #E0E7FF 52%, #CCFBF1 100%)",
  },
  {
    key: "vault",
    title: "보안 금고",
    subtitle: "PIN 잠금",
    matchNames: ["보안 금고", "보안금고"],
    spanClass: "col-span-1",
    gradient:
      "linear-gradient(135deg, #CBD5E1 0%, #E2E8F0 45%, #C7D2FE 100%)",
    isVault: true,
  },
];

interface IridescentBentoGridProps {
  rootFolders: FolderTreeNode[];
  totalCount: number;
  onSelectFolder: (folderId: string | null, fallbackTitle?: string) => void;
  onSelectAll: () => void;
  onRequestVaultUnlock: (vaultFolderId: string | null) => void;
}

export function IridescentBentoGrid({
  rootFolders,
  totalCount,
  onSelectFolder,
  onSelectAll,
  onRequestVaultUnlock,
}: IridescentBentoGridProps) {
  const [zoomingTile, setZoomingTile] = useState<BentoTileDefinition | null>(
    null
  );

  const findMatchingFolder = (
    tile: BentoTileDefinition
  ): FolderTreeNode | null => {
    for (const candidate of tile.matchNames) {
      const exact = rootFolders.find(
        (f) => f.name.trim().toLowerCase() === candidate.toLowerCase()
      );
      if (exact) return exact;
    }
    return null;
  };

  const handleTileClick = (
    tile: BentoTileDefinition,
    matchedFolder: FolderTreeNode | null
  ) => {
    if (tile.isVault) {
      onRequestVaultUnlock(matchedFolder?.id ?? null);
      return;
    }

    // 클릭 시 해당 타일과 3D 오브제가 화면 가득 확대되며 내부 폴더로 빨려 들어가는 줌인 전환 모션
    setZoomingTile(tile);
    setTimeout(() => {
      setZoomingTile(null);
      onSelectFolder(matchedFolder?.id ?? null, tile.title);
    }, 260);
  };

  return (
    <section className="relative space-y-4">
      <div className="flex items-center justify-between px-1">
        <span className="text-[13.5px] font-bold tracking-tight text-[var(--text-primary)]">
          스마트 벤토 폴더
        </span>
        <button
          type="button"
          onClick={onSelectAll}
          className="rounded-full border-[1.5px] border-[#1E293B]/20 bg-white/75 px-3 py-1 text-[12px] font-semibold text-[#1E293B] backdrop-blur-sm transition hover:bg-white dark:border-white/20 dark:bg-white/10 dark:text-slate-200"
        >
          전체 보기 ({totalCount})
        </button>
      </div>

      {/* 7개 3D 파스텔 이리데슨트 벤토 타일 */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
        {BENTO_TILES.map((tile) => {
          const matched = findMatchingFolder(tile);
          const count = matched?.totalCount ?? 0;
          const isWide = tile.key === "shopping";

          return (
            <button
              key={tile.key}
              type="button"
              onClick={() => handleTileClick(tile, matched)}
              style={{ background: tile.gradient }}
              className={cn(
                "bento-tile group relative flex flex-col justify-between overflow-hidden rounded-[22px] border-[1.5px] border-[#1E293B] p-4 text-left shadow-[4px_4px_0px_#1E293B] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-[7px_9px_0px_#1E293B] active:translate-y-0 active:scale-[0.98] sm:p-5",
                tile.spanClass,
                isWide ? "min-h-[158px] sm:min-h-[172px]" : "min-h-[158px] sm:min-h-[172px]"
              )}
            >
              {/* 이리데슨트 유리 광택 오버레이 */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(255,255,255,0.68),transparent_52%)]"
              />

              {/* 상단: 개수 뱃지 / 잠금 표시 */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#1E293B]/20 bg-white/65 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#1E293B] backdrop-blur-sm">
                  {tile.isVault ? (
                    <>
                      <Lock className="h-3 w-3" />
                      <span>잠금</span>
                    </>
                  ) : (
                    <span>{count}개</span>
                  )}
                </span>
              </div>

              {/* 중앙/우측: 3D 입체 오브제 (hover 시 scale 1.06, y -6px 부드럽게 떠오름) */}
              <div
                className={cn(
                  "bento-object relative z-10 flex items-center justify-center transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.08]",
                  isWide ? "my-1 self-end pr-2 sm:pr-4" : "my-1 self-center"
                )}
              >
                <BentoObject3D
                  kind={tile.key}
                  className={isWide ? "h-20 w-24 sm:h-24 sm:w-28" : "h-[74px] w-[78px] sm:h-20 sm:w-20"}
                />
              </div>

              {/* 하단: 선명한 폴더명 + 보조 설명 */}
              <div className="relative z-10 mt-auto">
                <p className="truncate text-[15px] font-extrabold tracking-tight text-[#1E293B]">
                  {tile.title}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#1E293B]/70">
                  {tile.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 클릭 시 화면 가득 확대되며 빨려 들어가는 줌인 전환 모션 오버레이 */}
      {zoomingTile && (
        <div
          className="bento-zoom-overlay fixed inset-0 z-[80] flex flex-col items-center justify-center"
          style={{ background: zoomingTile.gradient }}
        >
          <div className="bento-zoom-object flex flex-col items-center">
            <BentoObject3D kind={zoomingTile.key} className="h-32 w-32" />
            <p className="mt-3 text-[22px] font-extrabold tracking-tight text-[#1E293B]">
              {zoomingTile.title}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
