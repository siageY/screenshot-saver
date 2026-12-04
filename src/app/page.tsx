"use client";

import { useState } from "react";
import { FolderTree, LayoutGrid, Loader2, Search, Sparkles, X } from "lucide-react";
import { GalleryDietBanner } from "@/components/banners/GalleryDietBanner";
import { WeeklyRemindBanner } from "@/components/banners/WeeklyRemindBanner";
import { CaptureDetailModal } from "@/components/captures/CaptureDetailModal";
import { CaptureMasonryGrid } from "@/components/captures/CaptureMasonryGrid";
import { FolderBreadcrumb } from "@/components/folders/FolderBreadcrumb";
import { FolderTreeSidebar } from "@/components/folders/FolderTreeSidebar";
import { FloatingUploadButton } from "@/components/layout/FloatingUploadButton";
import { Header } from "@/components/layout/Header";
import { RecentScreenshotsTray } from "@/components/tray/RecentScreenshotsTray";
import { DuplicateAlertModal } from "@/components/upload/DuplicateAlertModal";
import { UploadModal } from "@/components/upload/UploadModal";
import { useScreenshotArchive } from "@/hooks/useScreenshotArchive";
import { cn } from "@/lib/utils/cn";
import type { ResolveFilter } from "@/types/ui";

const FILTER_OPTIONS: { value: ResolveFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "unresolved", label: "미실행" },
  { value: "resolved", label: "실행 완료" },
];

const QUICK_SEARCH_EXAMPLES = [
  "대파 들어가는 간장 레시피",
  "쿠팡에서 본 2만 원대 물티슈",
  "스타벅스 바코드",
];

export default function HomePage() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);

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
    duplicatePrompt,
    remindItems,
    isLoadingRemind,
    folderTree,
    folderOptions,
    breadcrumb,
    filteredCaptures,
    searchQuery,
    setSearchQuery,
    isSemanticSearching,
    semanticResultIds,
    semanticHighlights,
    semanticExpandedKeywords,
    runSemanticSearch,
    viewMode,
    setViewMode,
    selectedFolderId,
    setSelectedFolderId,
    resolveFilter,
    setResolveFilter,
    activeCapture,
    setActiveCaptureId,
    toggleResolved,
    toggleGalleryCleaned,
    markAllGalleryCleaned,
    refreshRemindBriefing,
    executeFromRemind,
    resolveFromRemind,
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

  const unresolvedCount = captures.filter((c) => !c.is_resolved).length;
  const pendingCount = pendingCaptures.filter((p) => p.status === "pending").length;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
      <Header
        user={user}
        isLiveMode={isLiveMode}
        onSignOut={signOut}
        totalCount={captures.length}
        unresolvedCount={unresolvedCount}
        pendingCount={pendingCount}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6">
        {/* 1. 최상단: 주간 리마인드 브리핑 배너 + 갤러리 다이어트(구출 완료) 상태 배너 */}
        <div className="space-y-3">
          <WeeklyRemindBanner
            items={remindItems}
            isLoading={isLoadingRemind}
            onRefresh={() => refreshRemindBriefing()}
            onExecuteNow={executeFromRemind}
            onResolveFromBanner={resolveFromRemind}
          />
          <GalleryDietBanner
            captures={captures}
            onToggleGalleryCleaned={toggleGalleryCleaned}
            onMarkAllCleaned={markAllGalleryCleaned}
          />
        </div>

        {/* 2. 상단 트레이: 최근 스크린샷 한 번에 불러오기 + AI 한 번에 정리 */}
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

        {/* 3. 중단: 초정밀 OCR·자연어 의미 검색창 + [폴더 트리 뷰] / [전체 카드 뷰] 전환 탭 */}
        <section className="space-y-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runSemanticSearch();
              }}
              className="relative flex flex-1 items-center"
            >
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='예: "대파 들어가는 간장 레시피", "쿠팡에서 본 2만 원대 물티슈"...'
                className="h-12 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-28 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[#3182f6] focus:ring-2 focus:ring-[#3182f6]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="검색어 지우기"
                  className="absolute right-[98px] rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                disabled={!searchQuery.trim() || isSemanticSearching}
                className="absolute right-1.5 inline-flex h-9 items-center gap-1 rounded-xl bg-[#3182f6] px-3 text-[12px] font-semibold text-white transition hover:bg-[#2272eb] disabled:opacity-40"
              >
                {isSemanticSearching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>AI 검색</span>
              </button>
            </form>

            <div
              role="tablist"
              aria-label="보기 모드 전환"
              className="grid grid-cols-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "tree"}
                onClick={() => setViewMode("tree")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition",
                  viewMode === "tree"
                    ? "bg-[#3182f6] text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <FolderTree className="h-4 w-4" />
                폴더 트리 뷰
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "timeline"}
                onClick={() => setViewMode("timeline")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition",
                  viewMode === "timeline"
                    ? "bg-[#3182f6] text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
                전체 카드 뷰
              </button>
            </div>
          </div>

          {/* 자연어 검색 추천 칩 또는 AI 의미 검색 결과 요약 */}
          <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
            {semanticResultIds !== null ? (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-[#3182f6]">
                <span className="font-semibold">
                  AI 초정밀 OCR 의미 검색 결과 {filteredCaptures.length}건
                </span>
                {semanticExpandedKeywords.length > 0 && (
                  <span className="text-[11.5px] opacity-85">
                    (확장 키워드: {semanticExpandedKeywords.slice(0, 5).join(", ")})
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="ml-1 underline hover:opacity-80"
                >
                  초기화
                </button>
              </div>
            ) : (
              <>
                <span className="text-[var(--text-muted)]">자연어 검색 예시:</span>
                {QUICK_SEARCH_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => runSemanticSearch(example)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-secondary)] transition hover:border-[#3182f6]/50 hover:text-[#3182f6]"
                  >
                    &ldquo;{example}&rdquo;
                  </button>
                ))}
              </>
            )}
          </div>
        </section>

        {/* 4. 하단 메인: 계층형 폴더 아코디언 트리 + 핀터레스트 2열 매거진 카드 그리드 */}
        <div
          className={cn(
            "grid grid-cols-1 gap-5",
            viewMode === "tree" && "lg:grid-cols-[290px_1fr]"
          )}
        >
          {viewMode === "tree" && (
            <div className="lg:sticky lg:top-[84px] lg:self-start">
              <FolderTreeSidebar
                tree={folderTree}
                selectedFolderId={selectedFolderId}
                totalCaptureCount={captures.length}
                onSelectFolder={setSelectedFolderId}
              />
            </div>
          )}

          <section className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
              {viewMode === "tree" ? (
                <FolderBreadcrumb
                  items={breadcrumb}
                  onSelectFolder={setSelectedFolderId}
                />
              ) : (
                <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  전체 카드{" "}
                  <span className="ml-1 text-[var(--text-muted)]">
                    ({filteredCaptures.length})
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-elevated)] p-1">
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setResolveFilter(opt.value)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-[12px] font-semibold transition",
                      resolveFilter === opt.value
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <CaptureMasonryGrid
              captures={filteredCaptures}
              highlights={semanticHighlights}
              onSelectCapture={(capture) => setActiveCaptureId(capture.id)}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          </section>
        </div>
      </main>

      <FloatingUploadButton onClick={() => setIsUploadOpen(true)} />

      <CaptureDetailModal
        capture={activeCapture}
        folderOptions={folderOptions}
        onClose={() => setActiveCaptureId(null)}
        onToggleResolved={toggleResolved}
        onToggleGalleryCleaned={toggleGalleryCleaned}
        onMoveFolder={moveCaptureToFolder}
        onDelete={deleteCapture}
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
