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
  gradient: string;
  isVault?: boolean;
  isHero?: boolean;
}

const INK = "#2D2A3E";

const BENTO_TILES: BentoTileDefinition[] = [
  {
    key: "shopping",
    title: "쇼핑/결제",
    subtitle: "위시리스트 · 주문/결제 내역",
    imageUrl: `${FLUENT_BASE}/Objects/Shopping%20Bags.png`,
    fallbackEmoji: "🛍️",
    matchNames: ["쇼핑/결제", "쇼핑/위시", "쇼핑"],
    gridClass: "col-span-2 sm:row-span-2",
    gradient: "linear-gradient(135deg, #EDE9FE 0%, #D1FAE5 50%, #FCE7F3 100%)",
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
    gradient: "linear-gradient(135deg, #D1FAE5 0%, #E0F2FE 55%, #EDE9FE 100%)",
  },
  {
    key: "recipe",
    title: "요리/레시피",
    subtitle: "식재료 · 조리법",
    imageUrl: `${FLUENT_BASE}/Food/Kitchen%20Knife.png`,
    fallbackEmoji: "🔪",
    matchNames: ["요리/레시피", "레시피", "요리"],
    gridClass: "col-span-1",
    gradient: "linear-gradient(135deg, #FEF9C3 0%, #D1FAE5 55%, #E0F2FE 100%)",
  },
  {
    key: "restaurant",
    title: "맛집",
    subtitle: "식당 · 메뉴",
    imageUrl: `${FLUENT_BASE}/Food/Chopsticks.png`,
    fallbackEmoji: "🥢",
    matchNames: ["맛집", "맛집/카페"],
    gridClass: "col-span-1",
    gradient: "linear-gradient(135deg, #FFE4D6 0%, #FCE7F3 52%, #EDE9FE 100%)",
  },
  {
    key: "coupon",
    title: "쿠폰/티켓",
    subtitle: "바코드 · 만료일",
    imageUrl: `${FLUENT_BASE}/Activities/Admission%20Tickets.png`,
    fallbackEmoji: "🎟️",
    matchNames: ["쿠폰/티켓", "쿠폰"],
    gridClass: "col-span-1",
    gradient: "linear-gradient(135deg, #FCE7F3 0%, #FEF9C3 50%, #E0F2FE 100%)",
  },
  {
    key: "study",
    title: "공부/인사이트",
    subtitle: "개발 · 아티클 · 메모",
    imageUrl: `${FLUENT_BASE}/Objects/Fountain%20Pen.png`,
    fallbackEmoji: "✒️",
    matchNames: ["공부/인사이트", "공부", "인사이트"],
    gridClass: "col-span-1 sm:col-span-2",
    gradient: "linear-gradient(135deg, #E0F2FE 0%, #EDE9FE 52%, #D1FAE5 100%)",
  },
  {
    key: "vault",
    title: "보안 금고",
    subtitle: "4자리 PIN 잠금",
    imageUrl: `${FLUENT_BASE}/Objects/Locked.png`,
    fallbackEmoji: "🔒",
    matchNames: ["보안 금고", "보안금고"],
    gridClass: "col-span-1 sm:col-span-2",
    gradient: "linear-gradient(135deg, #E2E8F0 0%, #EDE9FE 50%, #E0F2FE 100%)",
    isVault: true,
  },
];

const tileVariants: Variants = {
  rest: {
    y: 0,
    boxShadow: `0 8px 0 ${INK}, 0 15px 25px rgba(45, 42, 62, 0.12)`,
  },
  hover: {
    y: -4,
    boxShadow: `0 12px 0 ${INK}, 0 24px 34px rgba(45, 42, 62, 0.18)`,
    transition: { type: "spring", stiffness: 300, damping: 18 },
  },
  tap: {
    y: 4,
    boxShadow: `0 4px 0 ${INK}, 0 8px 14px rgba(45, 42, 62, 0.1)`,
  },
};

const objectVariants: Variants = {
  rest: {
    scale: 1,
    y: 0,
    rotate: 0,
    filter: "drop-shadow(0px 10px 8px rgba(45,42,62,0.22))",
  },
  hover: {
    scale: 1.18,
    y: -12,
    rotate: -4,
    filter: "drop-shadow(0px 22px 14px rgba(45,42,62,0.32))",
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
        style={{ fontSize: "3.2rem" }}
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

    // '빨려 들어가는 줌인 포털' 연출 후 폴더 아카이브 뷰 열기
    setPortalTile(tile);
    window.setTimeout(() => {
      onSelectFolder(matchedFolder?.id ?? null, tile.title);
      setPortalTile(null);
    }, 520);
  };

  return (
    <section className="relative space-y-5">
      <div className="flex items-center justify-between px-1">
        <span className="text-[13.5px] font-bold tracking-tight text-[var(--text-primary)]">
          스마트 벤토 폴더
        </span>
        <button
          type="button"
          onClick={onSelectAll}
          className="rounded-full border-[1.5px] border-[#2D2A3E]/25 bg-white/75 px-3 py-1 text-[12px] font-semibold text-[#2D2A3E] backdrop-blur-sm transition hover:border-[#2D2A3E] hover:bg-white dark:border-white/20 dark:bg-white/10 dark:text-slate-200"
        >
          전체 보기 ({totalCount})
        </button>
      </div>

      {/* 3D 공간 모형 보드: 살짝 기울어진 원근 테이블 위에 벤토 타일 배치 */}
      <div className="bento-stage" style={{ perspective: "1400px" }}>
        <motion.div
          initial={{ rotateX: 18, opacity: 0, y: 18 }}
          animate={{ rotateX: 8, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
          style={{ transformStyle: "preserve-3d", transformOrigin: "50% 100%" }}
          className="relative rounded-[30px] border-[1.5px] border-[#2D2A3E] bg-gradient-to-br from-[#FCE7F3] via-[#EDE9FE] to-[#D1FAE5] p-3.5 pb-5 shadow-[0_14px_0_#2D2A3E,0_30px_50px_rgba(45,42,62,0.18)] sm:p-5 sm:pb-6"
        >
          {/* 보드 표면 모눈 패턴 */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[30px] opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(rgba(45,42,62,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(45,42,62,0.08) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative grid grid-cols-2 gap-3.5 pb-2 sm:auto-rows-[154px] sm:grid-cols-4 sm:gap-4">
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
                  variants={tileVariants}
                  style={{
                    background: tile.gradient,
                    border: `1.5px solid ${INK}`,
                  }}
                  className={cn(
                    "group relative flex min-h-[152px] flex-col justify-between overflow-hidden rounded-[22px] p-4 text-left focus:outline-none sm:min-h-0",
                    tile.gridClass
                  )}
                >
                  {/* 홀로그램 광택 */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.75),transparent_50%)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-white/30 blur-2xl"
                  />

                  {/* 상단 개수 / 잠금 뱃지 */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#2D2A3E]/25 bg-white/70 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#2D2A3E] backdrop-blur-sm">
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

                  {/* 3D 오브제: 호버 시 scale 1.18 / y -12 / rotate -4 스프링 팝업 */}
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

                  {/* 폴더명 */}
                  <div className="relative z-10">
                    <p
                      className={cn(
                        "truncate font-extrabold tracking-tight text-[#2D2A3E]",
                        tile.isHero ? "text-[18px]" : "text-[14.5px]"
                      )}
                    >
                      {tile.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#2D2A3E]/65">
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
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: portalTile.gradient }}
              initial={{ scale: 1, opacity: 0.4, borderRadius: "40px" }}
              animate={{ scale: 1.8, opacity: 1, borderRadius: "0px" }}
              transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
            />
            <motion.div
              className="relative flex flex-col items-center"
              initial={{ scale: 0.6, y: 30, opacity: 0 }}
              animate={{ scale: 1.8, y: -10, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
            >
              <ObjectImage
                tile={portalTile}
                className="h-24 w-24 drop-shadow-[0_18px_16px_rgba(45,42,62,0.3)]"
              />
              <p className="mt-2 text-[15px] font-extrabold tracking-tight text-[#2D2A3E]">
                {portalTile.title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
