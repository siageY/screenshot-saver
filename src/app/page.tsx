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

  const visibleCaptures =
    emptyTileTitle && !activeRootFolderId ? [] : filteredCaptures;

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
    <div className="studio-clay-bg min-h-screen pb-24">
      <Header
        user={user}
        isLiveMode={isLiveMode}
        uncleanedCount={uncleanedCount}
        onOpenGalleryDiet={() => setIsGalleryDietOpen(true)}
        onSignOut={signOut}
        onResetHome={handleResetHome}
      />

      <main className="mx-auto max-w-3xl space-y-6 px-5 pt-4 sm:pt-7">
        {/* 1. 메인 최상단: 3D 매트 클레이 데스크 오거나이저 폴더 트레이 (또는 드릴다운 / 검색 결과) */}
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
                className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/55 px-3.5 py-1.5 text-[13.5px] font-semibold text-[#252C3B] backdrop-blur-md transition hover:bg-white/85 dark:bg-white/10 dark:text-slate-200"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>트레이 홈</span>
                </button>

                <span className="text-[13px] font-medium text-[var(--text-secondary)]">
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
                      "rounded-full border px-3.5 py-1.5 text-[13px] font-semibold backdrop-blur-md transition",
                      selectedFolderId === activeRootNode.id
                        ? "border-[#6C7FB8] bg-[#6C7FB8] text-white"
                        : "border-white/75 bg-white/60 text-[#3B465E] hover:bg-white/85 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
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
                        "rounded-full border px-3.5 py-1.5 text-[13px] font-semibold backdrop-blur-md transition",
                        selectedFolderId === chip.id
                          ? "border-[#6C7FB8] bg-[#6C7FB8] text-white"
                          : "border-white/75 bg-white/60 text-[#3B465E] hover:bg-white/85 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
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
            <IridescentBentoGrid
              rootFolders={folderTree}
              totalCount={captures.length}
              onSelectFolder={handleOpenRootFolder}
              onSelectAll={handleOpenAllCaptures}
              onRequestVaultUnlock={handleRequestVaultUnlock}
            />

            {optimisticItems.length > 0 && (
              <section className="space-y-3">
                <p className="px-1 text-[13.5px] font-semibold text-[var(--text-secondary)]">
                  AI가 실시간으로 트레이에 담는 중 ({optimisticItems.length}장)
                </p>
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  {optimisticItems.map((item) => (
                    <CaptureSkeletonCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* 2. 메인 폴더 아래: 자연어 검색바 + 1줄 리마인더 + 이미지 첨부 칸 */}
        <section className="space-y-3.5 pt-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSemanticSearch();
            }}
            className="relative flex items-center"
          >
            <Search className="pointer-events-none absolute left-4.5 h-5 w-5 text-[#6C7FB8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="스크린샷 속 텍스트, 레시피 재료, 쇼핑 금액을 자연어로 검색..."
              className="h-14 w-full rounded-[22px] border border-white/75 bg-white/65 pl-12 pr-24 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-[0_12px_28px_-10px_rgba(56,68,102,0.14)] backdrop-blur-xl outline-none transition focus:border-[#8597C9] focus:bg-white/85 dark:border-white/15 dark:bg-white/[0.07]"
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
              className="absolute right-2 inline-flex h-10 items-center justify-center rounded-2xl bg-gradient-to-r from-[#879AC9] to-[#6C7FB8] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-35"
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
              className="flex w-full items-center gap-2 px-2 text-left text-[13px] text-[#3B465E]/85 transition hover:text-[#252C3B] dark:text-slate-300"
            >
              <span className="shrink-0">💡</span>
              <span className="truncate">{primaryReminder.message}</span>
            </button>
          )}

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
        </section>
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
