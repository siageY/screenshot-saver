"use client";

import { useState } from "react";
import { ChevronRight, Layers } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { FolderTreeNode } from "@/types/database";

interface FolderTreeSidebarProps {
  tree: FolderTreeNode[];
  selectedFolderId: string | null;
  totalCaptureCount: number;
  onSelectFolder: (folderId: string | null) => void;
}

function FolderNodeRow({
  node,
  selectedFolderId,
  onSelectFolder,
  expandedIds,
  onToggleExpand,
}: {
  node: FolderTreeNode;
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedFolderId === node.id;

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-1 rounded-xl py-1.5 pr-2.5 text-[13.5px] transition",
          isSelected
            ? "bg-[var(--accent-soft)] font-semibold text-[#3182f6]"
            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        )}
        style={{ paddingLeft: `${(node.depth - 1) * 14 + 8}px` }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) onToggleExpand(node.id);
          }}
          aria-label={isExpanded ? "폴더 접기" : "폴더 펼치기"}
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition",
            hasChildren
              ? "hover:bg-[var(--bg-hover)]"
              : "pointer-events-none opacity-0"
          )}
        >
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 transition-transform duration-150",
              isExpanded && "rotate-90"
            )}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectFolder(node.id)}
          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
        >
          <span className="flex min-w-0 items-center gap-2 truncate">
            <span className="shrink-0 text-[15px]">{node.icon}</span>
            <span className="truncate">{node.name}</span>
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
              isSelected
                ? "bg-[#3182f6] text-white"
                : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
            )}
          >
            {node.totalCount}
          </span>
        </button>
      </div>

      {hasChildren && isExpanded && (
        <div className="mt-0.5 space-y-0.5">
          {node.children.map((child) => (
            <FolderNodeRow
              key={child.id}
              node={child}
              selectedFolderId={selectedFolderId}
              onSelectFolder={onSelectFolder}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FolderTreeSidebar({
  tree,
  selectedFolderId,
  totalCaptureCount,
  onSelectFolder,
}: FolderTreeSidebarProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const root of tree) {
      initial.add(root.id);
      for (const child of root.children) {
        initial.add(child.id);
      }
    }
    return initial;
  });

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <aside className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
      <div className="mb-2 flex items-center justify-between px-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          AI 자동 폴더 트리
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">3단계 계층</span>
      </div>

      <button
        type="button"
        onClick={() => onSelectFolder(null)}
        className={cn(
          "mb-1.5 flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13.5px] transition",
          selectedFolderId === null
            ? "bg-[var(--accent-soft)] font-semibold text-[#3182f6]"
            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        )}
      >
        <span className="flex items-center gap-2">
          <Layers className="h-4 w-4" />
          <span>전체 폴더</span>
        </span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
            selectedFolderId === null
              ? "bg-[#3182f6] text-white"
              : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
          )}
        >
          {totalCaptureCount}
        </span>
      </button>

      <div className="space-y-0.5">
        {tree.map((node) => (
          <FolderNodeRow
            key={node.id}
            node={node}
            selectedFolderId={selectedFolderId}
            onSelectFolder={onSelectFolder}
            expandedIds={expandedIds}
            onToggleExpand={handleToggleExpand}
          />
        ))}
      </div>
    </aside>
  );
}
