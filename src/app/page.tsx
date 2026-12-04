"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Loader2, Search, X } from "lucide-react";
import { GalleryDietModal } from "@/components/banners/GalleryDietModal";
import { CaptureDetailModal } from "@/components/captures/CaptureDetailModal";
import { CaptureMasonryGrid } from "@/components/captures/CaptureMasonryGrid";
import { CaptureSkeletonCard } from "@/components/captures/CaptureSkeletonCard";
import { SmartFolderGrid } from "@/components/folders/SmartFolderGrid";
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
    <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
      <Header
        user={user}
        isLiveMode={isLiveMode}
        uncleanedCount={uncleanedCount}
        onOpenGalleryDiet={() => setIsGalleryDietOpen(true)}
        onSignOut={signOut}
        onResetHome={handleResetHome}
      />

      <main className="mx-auto max-w-3xl space-y-6 px-5 pt-4 sm:pt-8">
        {/* 1. 상단 히어로 영역: 큼직한 자연어 검색바 + 1줄 텍스트 리마인더 */}
        <section className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSemanticSearch();
            }}
            className="relative flex items-center"
          >
            <Search className="pointer-events-none absolute left-4.5 h-5 w-5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="스크린샷 속 텍스트, 레시피 재료, 쇼핑 금액을 자연어로 검색..."
              className="h-14 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-12 pr-24 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs outline-none transition focus:border-[#3182f6] focus:ring-4 focus:ring-[#3182f6]/10"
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
              className="absolute right-2 inline-flex h-10 items-center justify-center rounded-2xl bg-[#3182f6] px-4 text-[13px] font-semibold text-white transition hover:bg-[#2272eb] disabled:opacity-35"
            >
              {isSemanticSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "검색"
              )}
            </button>
          </form>

          {/* 심플한 1줄 텍스트 리마인더 */}
          {primaryReminder && !isSearching && (
            <button
              type="button"
              onClick={() => executeFromRemind(primaryReminder.captureId)}
              className="flex w-full items-center gap-2 px-1.5 text-left text-[13px] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              <span className="shrink-0">💡</span>
              <span className="truncate">{primaryReminder.message}</span>
            </button>
          )}
        </section>

        {/* 2. 최근 스크린샷 액션 바 (평소엔 깔끔한 단일 카드 버튼 → 클릭 시 펼침) */}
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

        {/* 3. 스마트 폴더 그리드 OR 폴더 드릴다운 / 검색 결과 */}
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
              highlights={semanticHighlights}
              onSelectCapture={(capture) => setActiveCaptureId(capture.id)}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          </section>
        ) : isDrilldown ? (
          <section className="space-y-5">
            {/* 상단 뒤로가기 + 폴더 제목 */}
            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                onClick={handleResetHome}
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>스마트 폴더</span>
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

            {/* 세부 하위 폴더 칩(Chip) */}
            {activeRootNode && subFolderChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFolderId(activeRootNode.id)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition",
                    selectedFolderId === activeRootNode.id
                      ? "border-[#3182f6] bg-[#3182f6] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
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
                      "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition",
                      selectedFolderId === chip.id
                        ? "border-[#3182f6] bg-[#3182f6] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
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
          <div className="space-y-6">
            {optimisticItems.length > 0 && (
              <section className="space-y-3">
                <p className="px-1 text-[13.5px] font-semibold text-[var(--text-muted)]">
                  AI가 실시간으로 정리 중 ({optimisticItems.length}장)
                </p>
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  {optimisticItems.map((item) => (
                    <CaptureSkeletonCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            <SmartFolderGrid
              rootFolders={folderTree}
              totalCount={captures.length}
              onSelectFolder={handleOpenRootFolder}
              onSelectAll={handleOpenAllCaptures}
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
