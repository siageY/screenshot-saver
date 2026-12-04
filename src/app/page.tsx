"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2, Search, X } from "lucide-react";
import { GalleryDietModal } from "@/components/banners/GalleryDietModal";
import { CaptureDetailModal } from "@/components/captures/CaptureDetailModal";
import { CaptureMasonryGrid } from "@/components/captures/CaptureMasonryGrid";
import { CaptureSkeletonCard } from "@/components/captures/CaptureSkeletonCard";
import { IridescentBentoGrid } from "@/components/folders/IridescentBentoGrid";
import { VaultPinModal } from "@/components/folders/VaultPinModal";
import { Header } from "@/components/layout/Header";
import { RecentScreenshotsTray } from "@/components/tray/RecentScreenshotsTray";
import { DuplicateAlertModal } from "@/components/upload/DuplicateAlertModal";
import { UploadModal } from "@/components/upload/UploadModal";
import { useScreenshotArchive } from "@/hooks/useScreenshotArchive";
import { cn } from "@/lib/utils/cn";
import type { FolderTreeNode } from "@/types/database";

function findNodeInTree(
  nodes: FolderTreeNode[],
  targetId: string | null
): FolderTreeNode | null {
  if (!targetId) return null;
  for (const node of nodes) {
    if (node.id === targetId) return node;
    const found = findNodeInTree(node.children, targetId);
    if (found) return found;
  }
  return null;
}

function collectSubChips(root: FolderTreeNode): FolderTreeNode[] {
  const chips: FolderTreeNode[] = [];
  for (const child of root.children) {
    chips.push(child);
    for (const grand of child.children) {
      chips.push(grand);
    }
  }
  return chips;
}

export default function HomePage() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isGalleryDietOpen, setIsGalleryDietOpen] = useState(false);
  const [activeRootFolderId, setActiveRootFolderId] = useState<string | null>(
    null
  );
  const [emptyTileTitle, setEmptyTileTitle] = useState<string | null>(null);
  const [showAllCaptures, setShowAllCaptures] = useState(false);

  // 보안 금고 PIN 모달 상태
  const [isVaultPinOpen, setIsVaultPinOpen] = useState(false);
  const [pendingVaultFolderId, setPendingVaultFolderId] = useState<
    string | null
  >(null);

  const {
    user,
    isLiveMode,
    signOut,
    captures,
    pendingCaptures,
    selectedPendingIds,
    connectedFolderName,
    fsSupported,
    isScanningFolder,
    isBatchOrganizing,
    optimisticItems,
    duplicatePrompt,
    remindItems,
    folderTree,
    folderOptions,
    filteredCaptures,
    searchQuery,
    setSearchQuery,
    isSemanticSearching,
    semanticResultIds,
    semanticHighlights,
    runSemanticSearch,
    selectedFolderId,
    setSelectedFolderId,
    activeCapture,
    setActiveCaptureId,
    toggleResolved,
    toggleGalleryCleaned,
    markAllGalleryCleaned,
    executeFromRemind,
    moveCaptureToFolder,
    deleteCapture,
    scanRecentFromFolder,
    disconnectSavedFolder,
    addFilesToTray,
    toggleSelectPending,
    toggleSelectAllPending,
    removePendingCapture,
    organizePendingCaptures,
    analyzeAndAddFile,
  } = useScreenshotArchive();

  const uncleanedCount = captures.filter((c) => !c.gallery_cleaned).length;
  const primaryReminder = remindItems[0] ?? null;

  const activeRootNode = useMemo(
    () => findNodeInTree(folderTree, activeRootFolderId),
    [folderTree, activeRootFolderId]
  );

  const subFolderChips = useMemo(
    () => (activeRootNode ? collectSubChips(activeRootNode) : []),
    [activeRootNode]
  );

  const isSearching = Boolean(searchQuery.trim()) || semanticResultIds !== null;
  const isDrilldown =
    Boolean(activeRootFolderId) || Boolean(emptyTileTitle) || showAllCaptures;

  // 빈 타일(아직 DB 폴더가 없는 대분류)을 열었을 때는 빈 배열 표시
  const visibleCaptures = emptyTileTitle && !activeRootFolderId
    ? []
    : filteredCaptures;

  const handleOpenRootFolder = (
    folderId: string | null,
    fallbackTitle?: string
  ) => {
    if (folderId) {
      setActiveRootFolderId(folderId);
      setSelectedFolderId(folderId);
      setEmptyTileTitle(null);
      setShowAllCaptures(false);
    } else if (fallbackTitle) {
      setActiveRootFolderId(null);
      setSelectedFolderId(null);
      setEmptyTileTitle(fallbackTitle);
      setShowAllCaptures(false);
    }
  };

  const handleOpenAllCaptures = () => {
    setActiveRootFolderId(null);
    setSelectedFolderId(null);
    setEmptyTileTitle(null);
    setShowAllCaptures(true);
  };

  const handleResetHome = () => {
    setActiveRootFolderId(null);
    setSelectedFolderId(null);
    setEmptyTileTitle(null);
    setShowAllCaptures(false);
    setSearchQuery("");
  };

  const handleRequestVaultUnlock = (vaultFolderId: string | null) => {
    setPendingVaultFolderId(vaultFolderId);
    setIsVaultPinOpen(true);
  };

  const handleVaultUnlocked = () => {
    setIsVaultPinOpen(false);
    handleOpenRootFolder(pendingVaultFolderId, "보안 금고");
  };

  return (
    <div className="watercolor-paper min-h-screen pb-24">
      <Header
        user={user}
        isLiveMode={isLiveMode}
        uncleanedCount={uncleanedCount}
        onOpenGalleryDiet={() => setIsGalleryDietOpen(true)}
        onSignOut={signOut}
        onResetHome={handleResetHome}
      />

      <main className="mx-auto max-w-3xl space-y-6 px-5 pt-3 sm:pt-6">
        {/* 상단 검색바 + 1줄 리마인더 */}
        <section className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSemanticSearch();
            }}
            className="relative flex items-center"
          >
            <Search className="pointer-events-none absolute left-4.5 h-5 w-5 text-[#8B5CF6]/75" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="스크린샷 속 텍스트, 레시피 재료, 쇼핑 금액을 자연어로 검색..."
              className="h-14 w-full rounded-[20px] border-[1.5px] border-[#1E293B]/20 bg-white/80 pl-12 pr-24 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs backdrop-blur-md outline-none transition focus:border-[#1E293B] dark:border-violet-400/25 dark:bg-white/[0.06]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="검색어 지우기"
                className="absolute right-[78px] rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={!searchQuery.trim() || isSemanticSearching}
              className="absolute right-2 inline-flex h-10 items-center justify-center rounded-2xl border-[1.5px] border-[#1E293B] bg-gradient-to-r from-[#E9D5FF] to-[#DBEAFE] px-4 text-[13px] font-bold text-[#1E293B] transition hover:brightness-95 disabled:opacity-40"
            >
              {isSemanticSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "검색"
              )}
            </button>
          </form>

          {primaryReminder && !isSearching && (
            <button
              type="button"
              onClick={() => executeFromRemind(primaryReminder.captureId)}
              className="flex w-full items-center gap-2 px-2 text-left text-[13px] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              <span className="shrink-0">💡</span>
              <span className="truncate">{primaryReminder.message}</span>
            </button>
          )}
        </section>

        {/* 최근 스크린샷 액션 바 */}
        <RecentScreenshotsTray
          items={pendingCaptures}
          selectedIds={selectedPendingIds}
          connectedFolderName={connectedFolderName}
          fsSupported={fsSupported}
          isScanning={isScanningFolder}
          isOrganizing={isBatchOrganizing}
          onScanFolder={scanRecentFromFolder}
          onDisconnectFolder={disconnectSavedFolder}
          onFilesPicked={addFilesToTray}
          onToggleSelect={toggleSelectPending}
          onToggleSelectAll={toggleSelectAllPending}
          onRemoveItem={removePendingCapture}
          onOrganize={organizePendingCaptures}
        />

        {/* 메인: 3D 파스텔 이리데슨트 벤토 그리드 OR 드릴다운 / 검색 결과 */}
        {isSearching ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                검색 결과{" "}
                <span className="text-[var(--text-muted)]">
                  {filteredCaptures.length}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-[13px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                초기화
              </button>
            </div>

            <CaptureMasonryGrid
              captures={filteredCaptures}
              optimisticItems={optimisticItems}
              highlights={semanticHighlights}
              onSelectCapture={(capture) => setActiveCaptureId(capture.id)}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          </section>
        ) : isDrilldown ? (
          <AnimatePresence mode="wait">
            <motion.section
              key={activeRootFolderId ?? emptyTileTitle ?? "all-captures"}
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="space-y-5"
            >
            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                onClick={handleResetHome}
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>벤토 홈</span>
              </button>

              <span className="text-[13px] font-medium text-[var(--text-muted)]">
                {visibleCaptures.length}개의 스크린샷
              </span>
            </div>

            <div className="px-1">
              <h2 className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-[var(--text-primary)]">
                {activeRootNode ? (
                  <>
                    <span>{activeRootNode.icon}</span>
                    <span>{activeRootNode.name}</span>
                  </>
                ) : emptyTileTitle ? (
                  <span>{emptyTileTitle}</span>
                ) : (
                  <span>전체 보관함</span>
                )}
              </h2>
            </div>

            {activeRootNode && subFolderChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFolderId(activeRootNode.id)}
                  className={cn(
                    "rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-semibold transition",
                    selectedFolderId === activeRootNode.id
                      ? "border-[#1E293B] bg-[#1E293B] text-white"
                      : "border-[#1E293B]/20 bg-white/80 text-[var(--text-secondary)] hover:border-[#1E293B] dark:border-white/15 dark:bg-white/5"
                  )}
                >
                  전체 ({activeRootNode.totalCount})
                </button>
                {subFolderChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setSelectedFolderId(chip.id)}
                    className={cn(
                      "rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-semibold transition",
                      selectedFolderId === chip.id
                        ? "border-[#1E293B] bg-[#1E293B] text-white"
                        : "border-[#1E293B]/20 bg-white/80 text-[var(--text-secondary)] hover:border-[#1E293B] dark:border-white/15 dark:bg-white/5"
                    )}
                  >
                    {chip.name} ({chip.totalCount})
                  </button>
                ))}
              </div>
            )}

            <CaptureMasonryGrid
              captures={visibleCaptures}
              optimisticItems={optimisticItems}
              highlights={semanticHighlights}
              onSelectCapture={(capture) => setActiveCaptureId(capture.id)}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
            </motion.section>
          </AnimatePresence>
        ) : (
          <div className="space-y-6">
            {optimisticItems.length > 0 && (
              <section className="space-y-3">
                <p className="px-1 text-[13.5px] font-semibold text-[var(--text-muted)]">
                  AI가 실시간으로 분류 중 ({optimisticItems.length}장)
                </p>
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  {optimisticItems.map((item) => (
                    <CaptureSkeletonCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            <IridescentBentoGrid
              rootFolders={folderTree}
              totalCount={captures.length}
              onSelectFolder={handleOpenRootFolder}
              onSelectAll={handleOpenAllCaptures}
              onRequestVaultUnlock={handleRequestVaultUnlock}
            />
          </div>
        )}
      </main>

      <CaptureDetailModal
        capture={activeCapture}
        folderOptions={folderOptions}
        onClose={() => setActiveCaptureId(null)}
        onToggleResolved={toggleResolved}
        onToggleGalleryCleaned={toggleGalleryCleaned}
        onMoveFolder={moveCaptureToFolder}
        onDelete={deleteCapture}
      />

      <GalleryDietModal
        isOpen={isGalleryDietOpen}
        captures={captures}
        onClose={() => setIsGalleryDietOpen(false)}
        onToggleGalleryCleaned={toggleGalleryCleaned}
        onMarkAllCleaned={markAllGalleryCleaned}
      />

      <VaultPinModal
        isOpen={isVaultPinOpen}
        onClose={() => setIsVaultPinOpen(false)}
        onUnlocked={handleVaultUnlocked}
      />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAnalyzeFile={analyzeAndAddFile}
      />

      {duplicatePrompt && (
        <DuplicateAlertModal
          fileName={duplicatePrompt.fileName}
          match={duplicatePrompt.match}
          onSkip={() => duplicatePrompt.resolve(false)}
          onSaveAnyway={() => duplicatePrompt.resolve(true)}
        />
      )}
    </div>
  );
}
