"use client";

import { ChevronRight, Home } from "lucide-react";
import type { Folder } from "@/types/database";

interface FolderBreadcrumbProps {
  items: Folder[];
  onSelectFolder: (folderId: string | null) => void;
}

export function FolderBreadcrumb({
  items,
  onSelectFolder,
}: FolderBreadcrumbProps) {
  return (
    <nav
      aria-label="폴더 경로"
      className="flex flex-wrap items-center gap-1 text-[13px] text-[var(--text-secondary)]"
    >
      <button
        type="button"
        onClick={() => onSelectFolder(null)}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
      >
        <Home className="h-3.5 w-3.5" />
        <span>홈</span>
      </button>

      {items.map((folder, index) => {
        const isLast = index === items.length - 1;
        return (
          <div key={folder.id} className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <button
              type="button"
              onClick={() => onSelectFolder(folder.id)}
              className={
                isLast
                  ? "inline-flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[#3182f6]"
                  : "inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              }
            >
              <span>{folder.icon}</span>
              <span>{folder.name}</span>
            </button>
          </div>
        );
      })}
    </nav>
  );
}
