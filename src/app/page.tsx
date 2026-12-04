"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Loader2, Search, X } from "lucide-react";
import { GalleryDietModal } from "@/components/banners/GalleryDietModal";
import { CaptureDetailModal } from "@/components/captures/CaptureDetailModal";
import { CaptureMasonryGrid } from "@/components/captures/CaptureMasonryGrid";
import { CaptureSkeletonCard } from "@/components/captures/CaptureSkeletonCard";
import { WatercolorGrapeCluster } from "@/components/folders/WatercolorGrapeCluster";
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
  const [showAllCaptures, setShowAllCaptures] = useState(false);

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
  const isDrilldown = Boolean(activeRootFolderId) || showAllCaptures;

  const handleOpenRootFolder = (folderId: string) => {
    setActiveRootFolderId(folderId);
    setSelectedFolderId(folderId);
    setShowAllCaptures(false);
  };

  const handleOpenAllCaptures = () => {
    setActiveRootFolderId(null);
    setSelectedFolderId(null);
    setShowAllCaptures(true);
  };

  const handleResetHome = () => {
    setActiveRootFolderId(null);
    setSelectedFolderId(null);
    setShowAllCaptures(false);
    setSearchQuery("");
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
        {/* 중앙 메인: 거대 수채화 포도송이 클러스터 OR 폴더 드릴다운 / 검색 결과 */}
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
          <section className="space-y-5">
            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                onClick={handleResetHome}
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>포도송이 홈</span>
              </button>

              <span className="text-[13px] font-medium text-[var(--text-muted)]">
                {filteredCaptures.length}개의 스크린샷
              </span>
            </div>

            <div className="px-1">
              <h2 className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-[var(--text-primary)]">
                {activeRootNode ? (
                  <>
                    <span>{activeRootNode.icon}</span>
                    <span>{activeRootNode.name}</span>
                  </>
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
                    "rounded-full border px-3.5 py-1.5 text-[13px] font-medium backdrop-blur-md transition",
                    selectedFolderId === activeRootNode.id
                      ? "border-[#8B5CF6] bg-[#8B5CF6]/90 text-white"
                      : "border-[#DDD6FE]/80 bg-white/70 text-[var(--text-secondary)] hover:bg-white dark:border-violet-400/20 dark:bg-white/5"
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
                      "rounded-full border px-3.5 py-1.5 text-[13px] font-medium backdrop-blur-md transition",
                      selectedFolderId === chip.id
                        ? "border-[#8B5CF6] bg-[#8B5CF6]/90 text-white"
                        : "border-[#DDD6FE]/80 bg-white/70 text-[var(--text-secondary)] hover:bg-white dark:border-violet-400/20 dark:bg-white/5"
                    )}
                  >
                    {chip.name} ({chip.totalCount})
                  </button>
                ))}
              </div>
            )}

            <CaptureMasonryGrid
              captures={filteredCaptures}
              optimisticItems={optimisticItems}
              highlights={semanticHighlights}
              onSelectCapture={(capture) => setActiveCaptureId(capture.id)}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          </section>
        ) : (
          <div className="space-y-5">
            {/* 거대 수채화 포도송이 클러스터 */}
            <WatercolorGrapeCluster
              rootFolders={folderTree}
              totalCount={captures.length}
              onSelectFolder={handleOpenRootFolder}
              onSelectAll={handleOpenAllCaptures}
              onEmptyGrapeClick={() => setIsUploadOpen(true)}
            />

            {/* 실시간 AI 분석 중인 낙관적 스켈레톤 카드 */}
            {optimisticItems.length > 0 && (
              <section className="space-y-3">
                <p className="px-1 text-[13.5px] font-semibold text-[var(--text-muted)]">
                  AI가 실시간으로 포도알에 담는 중 ({optimisticItems.length}장)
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

        {/* 하단 라벤더-퍼플 반투명 글래스 컨트롤: 자연어 검색바 + 1줄 리마인더 + 최근 스크린샷 액션 바 */}
        <section className="space-y-3.5 pt-1">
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
              className="h-14 w-full rounded-[22px] border border-[#DDD6FE]/85 bg-white/75 pl-12 pr-24 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-sm shadow-violet-500/[0.04] backdrop-blur-md outline-none transition focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/12 dark:border-violet-400/20 dark:bg-white/[0.06]"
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
              className="absolute right-2 inline-flex h-10 items-center justify-center rounded-2xl border border-[#C4B5FD]/60 bg-gradient-to-r from-[#8B5CF6]/85 to-[#7C3AED]/85 px-4 text-[13px] font-semibold text-white backdrop-blur-md transition hover:brightness-105 disabled:opacity-35"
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
