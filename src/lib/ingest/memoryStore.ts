import type { PendingCapture } from "@/types/database";

declare global {
  var __ssPendingIngestStore: PendingCapture[] | undefined;
}

function getStore(): PendingCapture[] {
  if (!globalThis.__ssPendingIngestStore) {
    globalThis.__ssPendingIngestStore = [];
  }
  return globalThis.__ssPendingIngestStore;
}

export function listMemoryIngestedCaptures(): PendingCapture[] {
  return [...getStore()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function addMemoryIngestedCapture(item: PendingCapture): void {
  const store = getStore();
  store.unshift(item);
  // 로컬 메모리 보호: 최대 50개 유지
  if (store.length > 50) {
    store.length = 50;
  }
}

export function removeMemoryIngestedCapture(id: string): boolean {
  const store = getStore();
  const idx = store.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  store.splice(idx, 1);
  return true;
}
