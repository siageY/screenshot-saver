"use client";

import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { FolderTreeNode } from "@/types/database";

const FLUENT_BASE =
  "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis";

export interface BentoTileDefinition {
  key: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  fallbackEmoji: string;
  matchNames: string[];
  gridClass: string;
  floorBg: string;
  rimColor: string;
  isVault?: boolean;
  isHero?: boolean;
}

/**
 * 첨부한 3D 매트 클레이 데스크 오거나이저 레퍼런스 컬러 팔레트
 * - 하드한 검은 테두리 없이, 부드러운 매트 외벽(rim) + 오목한 내부 음영(recessed floor)으로 구성
 */
const BENTO_TILES: BentoTileDefinition[] = [
  {
    key: "shopping",
    title: "쇼핑/결제",
    subtitle: "위시 · 주문내역",
    imageUrl: `${FLUENT_BASE}/Objects/Shopping%20Bags.png`,
    fallbackEmoji: "🛍️",
    matchNames: ["쇼핑/결제", "쇼핑/위시", "쇼핑"],
    gridClass: "col-span-2 sm:row-span-2",
    // 소프트 스카이-미스트 블루 트레이
    floorBg: "linear-gradient(145deg, #BFD7E3 0%, #D4E6EE 55%, #E4F0F4 100%)",
    rimColor: "#B3CEDC",
    isHero: true,
  },
  {
    key: "cafe",
    title: "카페",
    subtitle: "커피 · 디저트",
    imageUrl: `${FLUENT_BASE}/Food/Hot%20Beverage.png`,
    fallbackEmoji: "☕",
    matchNames: ["카페"],
    gridClass: "col-span-1",
    // 블러시 라벤더-핑크 트레이 (레퍼런스 머그컵 칸)
    floorBg: "linear-gradient(145deg, #DFCEDF 0%, #EBDFEA 58%, #F3EAF2 100%)",
    rimColor: "#C8C2DF",
  },
  {
    key: "recipe",
    title: "요리/레시피",
    subtitle: "식재료 · 조리법",
    imageUrl: `${FLUENT_BASE}/Food/Kitchen%20Knife.png`,
    fallbackEmoji: "🔪",
    matchNames: ["요리/레시피", "레시피", "요리"],
    gridClass: "col-span-1",
    // 파스텔 말차-세이지 트레이
    floorBg: "linear-gradient(145deg, #C7D8AA 0%, #DAE6C4 58%, #E7EED8 100%)",
    rimColor: "#E5D2B5",
  },
  {
    key: "restaurant",
    title: "맛집",
    subtitle: "식당 · 메뉴",
    imageUrl: `${FLUENT_BASE}/Food/Chopsticks.png`,
    fallbackEmoji: "🥢",
    matchNames: ["맛집", "맛집/카페"],
    gridClass: "col-span-1",
    // 웜 샌드-베이지 트레이 (레퍼런스 화분 칸)
    floorBg: "linear-gradient(145deg, #D9C39E 0%, #E7D7BA 58%, #F0E4CE 100%)",
    rimColor: "#D6C19D",
  },
  {
    key: "coupon",
    title: "쿠폰/티켓",
    subtitle: "바코드 · 만료일",
    imageUrl: `${FLUENT_BASE}/Activities/Admission%20Tickets.png`,
    fallbackEmoji: "🎟️",
    matchNames: ["쿠폰/티켓", "쿠폰"],
    gridClass: "col-span-1",
    // 소프트 페리윙클-라일락 트레이
    floorBg: "linear-gradient(145deg, #BEBBE0 0%, #D3D1EE 58%, #E4E3F6 100%)",
    rimColor: "#B4B1DB",
  },
  {
    key: "study",
    title: "공부/인사이트",
    subtitle: "개발 · 아티클 · 메모",
    imageUrl: `${FLUENT_BASE}/Objects/Fountain%20Pen.png`,
    fallbackEmoji: "✒️",
    matchNames: ["공부/인사이트", "공부", "인사이트"],
    gridClass: "col-span-1 sm:col-span-2",
    // 쿨 민트-화이트 트레이 (레퍼런스 우측 노트 칸)
    floorBg: "linear-gradient(145deg, #DCE7EC 0%, #EAF1F4 58%, #F5F9FA 100%)",
    rimColor: "#B3D8DF",
  },
  {
    key: "vault",
    title: "보안 금고",
    subtitle: "4자리 PIN 잠금",
    imageUrl: `${FLUENT_BASE}/Objects/Locked.png`,
    fallbackEmoji: "🔒",
    matchNames: ["보안 금고", "보안금고"],
    gridClass: "col-span-1 sm:col-span-2",
    // 뮤티드 슬레이트-미스트 트레이
    floorBg: "linear-gradient(145deg, #C3CDDC 0%, #D6DFEB 58%, #E7EDF4 100%)",
    rimColor: "#A9B6CA",
    isVault: true,
  },
];

const cellVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
  },
  hover: {
    y: -3,
    scale: 1.015,
    transition: { type: "spring", stiffness: 280, damping: 20 },
  },
  tap: {
    y: 1,
    scale: 0.985,
  },
};

const objectVariants: Variants = {
  rest: {
    scale: 1,
    y: 0,
    rotate: 0,
    filter: "drop-shadow(0px 12px 10px rgba(52, 62, 88, 0.22))",
  },
  hover: {
    scale: 1.18,
    y: -12,
    rotate: -4,
    filter: "drop-shadow(0px 22px 16px rgba(52, 62, 88, 0.30))",
    transition: { type: "spring", stiffness: 300, damping: 14 },
  },
};

function ObjectImage({
  tile,
  className,
}: {
  tile: BentoTileDefinition;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={cn(
          "flex items-center justify-center leading-none",
          className
        )}
        style={{ fontSize: "3rem" }}
      >
        {tile.fallbackEmoji}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tile.imageUrl}
      alt={tile.title}
      draggable={false}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("select-none object-contain", className)}
    />
  );
}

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
  const [portalTile, setPortalTile] = useState<BentoTileDefinition | null>(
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

    setPortalTile(tile);
    window.setTimeout(() => {
      onSelectFolder(matchedFolder?.id ?? null, tile.title);
      setPortalTile(null);
    }, 480);
  };

  return (
    <section className="relative space-y-4">
      <div className="flex items-center justify-between px-1">
        <span className="text-[14px] font-semibold tracking-tight text-[#252C3B]/80 dark:text-slate-200">
          내 아카이브 트레이
        </span>
        <button
          type="button"
          onClick={onSelectAll}
          className="rounded-full bg-white/55 px-3.5 py-1 text-[12px] font-semibold text-[#3B465E] shadow-xs backdrop-blur-md transition hover:bg-white/80 dark:bg-white/10 dark:text-slate-200"
        >
          전체 보기 ({totalCount})
        </button>
      </div>

      {/* 3D 소프트 매트 클레이 데스크 오거나이저 본체 */}
      <div style={{ perspective: "1500px" }}>
        <motion.div
          initial={{ rotateX: 12, opacity: 0, y: 16 }}
          animate={{ rotateX: 5, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 130, damping: 20 }}
          style={{ transformStyle: "preserve-3d", transformOrigin: "50% 100%" }}
          className="rounded-[30px] border border-white/75 bg-white/45 p-3 shadow-[0_28px_55px_-12px_rgba(56,68,102,0.22),0_10px_20px_-6px_rgba(56,68,102,0.12),inset_0_2px_4px_rgba(255,255,255,0.85)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.06] sm:p-4"
        >
          <div className="grid grid-cols-2 gap-2.5 sm:auto-rows-[154px] sm:grid-cols-4 sm:gap-3">
            {BENTO_TILES.map((tile) => {
              const matched = findMatchingFolder(tile);
              const count = matched?.totalCount ?? 0;

              return (
                <motion.button
                  key={tile.key}
                  type="button"
                  onClick={() => handleTileClick(tile, matched)}
                  initial="rest"
                  animate="rest"
                  whileHover="hover"
                  whileTap="tap"
                  variants={cellVariants}
                  style={{
                    background: tile.floorBg,
                    border: `4px solid ${tile.rimColor}`,
                  }}
                  className={cn(
                    "clay-tray-cell group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[22px] p-4 text-left focus:outline-none sm:min-h-0",
                    tile.gridClass
                  )}
                >
                  {/* 상단 부드러운 외벽 하이라이트 */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[18px] bg-[linear-gradient(145deg,rgba(255,255,255,0.38)_0%,transparent_42%,rgba(74,88,122,0.06)_100%)]"
                  />

                  {/* 상단 개수 / 잠금 필 */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/65 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#3B465E] backdrop-blur-sm">
                      {tile.isVault ? (
                        <>
                          <Lock className="h-3 w-3" />
                          잠금
                        </>
                      ) : (
                        `${count}개`
                      )}
                    </span>
                  </div>

                  {/* 칸 안에 놓인 3D 매트 오브제 */}
                  <motion.div
                    variants={objectVariants}
                    className={cn(
                      "relative z-10 flex items-center justify-center",
                      tile.isHero
                        ? "my-2 self-center sm:my-0 sm:flex-1"
                        : "my-1 self-end"
                    )}
                  >
                    <ObjectImage
                      tile={tile}
                      className={
                        tile.isHero
                          ? "h-24 w-24 sm:h-36 sm:w-36"
                          : "h-14 w-14 sm:h-16 sm:w-16"
                      }
                    />
                  </motion.div>

                  {/* 폴더 라벨 */}
                  <div className="relative z-10">
                    <p
                      className={cn(
                        "truncate font-bold tracking-tight text-[#252C3B]",
                        tile.isHero ? "text-[17px]" : "text-[14.5px]"
                      )}
                    >
                      {tile.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#4E596D]/80">
                      {tile.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* 클릭 시 '빨려 들어가는 줌인 포털' 전환 */}
      <AnimatePresence>
        {portalTile && (
          <motion.div
            key={`portal-${portalTile.key}`}
            className="fixed inset-0 z-[80] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.22 } }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: portalTile.floorBg }}
              initial={{ scale: 1, opacity: 0.45, borderRadius: "36px" }}
              animate={{ scale: 1.8, opacity: 1, borderRadius: "0px" }}
              transition={{ duration: 0.46, ease: [0.65, 0, 0.35, 1] }}
            />
            <motion.div
              className="relative flex flex-col items-center"
              initial={{ scale: 0.65, y: 24, opacity: 0 }}
              animate={{ scale: 1.75, y: -10, opacity: 1 }}
              transition={{ duration: 0.46, ease: [0.65, 0, 0.35, 1] }}
            >
              <ObjectImage
                tile={portalTile}
                className="h-24 w-24 drop-shadow-[0_18px_16px_rgba(52,62,88,0.28)]"
              />
              <p className="mt-2 text-[15px] font-bold tracking-tight text-[#252C3B]">
                {portalTile.title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
