"use client";

import type { FolderTreeNode } from "@/types/database";

interface SmartFolderGridProps {
  rootFolders: FolderTreeNode[];
  totalCount: number;
  onSelectFolder: (folderId: string) => void;
  onSelectAll: () => void;
}

export function SmartFolderGrid({
  rootFolders,
  totalCount,
  onSelectFolder,
  onSelectAll,
}: SmartFolderGridProps) {
  if (rootFolders.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
        <p className="text-[15px] font-semibold text-[var(--text-primary)]">
          아직 정리된 폴더가 없어요
        </p>
        <p className="mt-1.5 text-[13px] text-[var(--text-muted)]">
          위에서 스크린샷을 불러오면 AI가 자동으로 스마트 폴더를 만들어 드립니다.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-[14px] font-semibold text-[var(--text-muted)]">
          스마트 폴더
        </h2>
        <button
          type="button"
          onClick={onSelectAll}
          className="text-[13px] font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
        >
          전체 보기 ({totalCount})
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4">
        {rootFolders.map((folder) => (
          <button
            key={folder.id}
            type="button"
            onClick={() => onSelectFolder(folder.id)}
            className="group flex flex-col justify-between rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-md hover:shadow-black/[0.04]"
          >
            <div className="flex items-start justify-between">
              <span className="text-[28px] leading-none">{folder.icon}</span>
              <span className="text-[13px] font-semibold tabular-nums text-[var(--text-muted)]">
                {folder.totalCount}
              </span>
            </div>

            <div className="mt-7">
              <p className="truncate text-[15.5px] font-bold tracking-tight text-[var(--text-primary)]">
                {folder.name}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                {folder.children.length > 0
                  ? `${folder.children.length}개의 세부 폴더`
                  : `${folder.totalCount}개의 캡처`}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
