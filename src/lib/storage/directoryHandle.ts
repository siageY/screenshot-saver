import type { PendingCapture } from "@/types/database";

const DB_NAME = "screenshot-saver-fs";
const STORE_NAME = "handles";
const HANDLE_KEY = "recent-screenshots-dir";

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "heic", "gif"]);

export interface DirectoryHandleWithPermission extends FileSystemDirectoryHandle {
  queryPermission?: (descriptor?: {
    mode?: "read" | "readwrite";
  }) => Promise<PermissionState>;
  requestPermission?: (descriptor?: {
    mode?: "read" | "readwrite";
  }) => Promise<PermissionState>;
  values: () => AsyncIterableIterator<FileSystemHandle>;
}

declare global {
  interface Window {
    showDirectoryPicker?: (options?: {
      id?: string;
      mode?: "read" | "readwrite";
      startIn?: "desktop" | "documents" | "downloads" | "pictures";
    }) => Promise<DirectoryHandleWithPermission>;
  }
}

export function isFileSystemAccessSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.showDirectoryPicker === "function"
  );
}

function openHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveDirectoryHandle(
  handle: DirectoryHandleWithPermission
): Promise<void> {
  const db = await openHandleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadDirectoryHandle(): Promise<DirectoryHandleWithPermission | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const db = await openHandleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(HANDLE_KEY);
      req.onsuccess = () =>
        resolve((req.result as DirectoryHandleWithPermission | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearDirectoryHandle(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openHandleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function verifyDirectoryPermission(
  handle: DirectoryHandleWithPermission,
  requestIfNeeded: boolean
): Promise<boolean> {
  if (typeof handle.queryPermission === "function") {
    const current = await handle.queryPermission({ mode: "read" });
    if (current === "granted") return true;
  }

  if (requestIfNeeded && typeof handle.requestPermission === "function") {
    const next = await handle.requestPermission({ mode: "read" });
    return next === "granted";
  }

  return false;
}

function isImageFileName(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return IMAGE_EXTENSIONS.has(ext);
}

/**
 * 지정된 폴더 핸들에서 최신 이미지 파일들을 lastModified 내림차순으로 스캔합니다.
 */
export async function scanRecentScreenshotsFromDirectory(
  handle: DirectoryHandleWithPermission,
  limit = 24
): Promise<PendingCapture[]> {
  const files: File[] = [];

  for await (const entry of handle.values()) {
    if (entry.kind !== "file") continue;
    if (!isImageFileName(entry.name)) continue;

    try {
      const fileHandle = entry as FileSystemFileHandle;
      const file = await fileHandle.getFile();
      files.push(file);
    } catch {
      // 읽기 권한 없는 개별 파일은 건너뜀
    }
  }

  files.sort((a, b) => b.lastModified - a.lastModified);

  return files.slice(0, limit).map((file) => ({
    id: `fs-${file.name}-${file.lastModified}`,
    source: "folder_scan",
    fileName: file.name,
    mimeType: file.type || "image/png",
    previewUrl: URL.createObjectURL(file),
    createdAt: new Date(file.lastModified).toISOString(),
    file,
    status: "pending",
  }));
}
