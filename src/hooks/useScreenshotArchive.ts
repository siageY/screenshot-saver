"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_DEMO_PENDING_CAPTURES,
  INITIAL_MOCK_CAPTURES,
  INITIAL_MOCK_FOLDERS,
} from "@/data/mockData";
import {
  buildFolderTree,
  collectDescendantFolderIds,
  flattenFolderOptions,
  formatExistingFolderPaths,
  getFolderBreadcrumb,
} from "@/lib/folders/tree";
import {
  clearDirectoryHandle,
  isFileSystemAccessSupported,
  loadDirectoryHandle,
  saveDirectoryHandle,
  scanRecentScreenshotsFromDirectory,
  verifyDirectoryPermission,
  type DirectoryHandleWithPermission,
} from "@/lib/storage/directoryHandle";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  computeTextFingerprint,
  findDuplicateCapture,
} from "@/lib/utils/similarity";
import { resizeImageForAI } from "@/lib/utils/imageResize";
import type { OptimisticCaptureItem } from "@/components/captures/CaptureSkeletonCard";
import type { GeminiAnalysisResult } from "@/types/ai";
import type {
  Capture,
  DuplicateMatch,
  Folder,
  FolderDepth,
  PendingCapture,
  RemindBriefingItem,
} from "@/types/database";
import type { ResolveFilter, ViewMode } from "@/types/ui";

export interface AuthUserSummary {
  id: string;
  email: string;
}

export interface SearchHighlightInfo {
  matchedReason: string;
  matchedSnippet?: string;
}

export interface PendingDuplicatePrompt {
  fileName: string;
  match: DuplicateMatch;
  resolve: (saveAnyway: boolean) => void;
}

function upsertLocalFolderPath(
  currentFolders: Folder[],
  folderPath: string[],
  leafIcon: string
): { nextFolders: Folder[]; leafFolder: Folder } {
  const nextFolders = [...currentFolders];
  let parentId: string | null = null;
  let leafFolder: Folder | null = null;

  const cleanPath = folderPath.map((s) => s.trim()).filter(Boolean).slice(0, 3);

  for (let i = 0; i < cleanPath.length; i++) {
    const name = cleanPath[i];
    const depth = (i + 1) as FolderDepth;
    const existing = nextFolders.find(
      (f) =>
        f.parent_id === parentId &&
        f.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      leafFolder = existing;
      parentId = existing.id;
      continue;
    }

    const created: Folder = {
      id: `local-folder-${crypto.randomUUID().slice(0, 8)}`,
      user_id: "00000000-0000-0000-0000-000000000001",
      parent_id: parentId,
      name,
      depth,
      icon: i === cleanPath.length - 1 ? leafIcon : "📁",
      created_at: new Date().toISOString(),
    };

    nextFolders.push(created);
    leafFolder = created;
    parentId = created.id;
  }

  return {
    nextFolders,
    leafFolder: leafFolder!,
  };
}

function inferDemoAnalysisFromFilename(fileName: string): GeminiAnalysisResult {
  const lower = fileName.toLowerCase();

  if (lower.includes("간장계란밥") || lower.includes("중복테스트")) {
    return {
      folder_path: ["요리/레시피", "한식", "간장계란밥"],
      folder_icon: "🍳",
      title: "5분 완성 대파 기름 간장계란밥 황금 레시피",
      summary:
        "식용유에 송송 썬 대파를 먼저 볶아 파기름을 낸 뒤 진간장과 굴소스를 살짝 태우듯 볶아 감칠맛을 극대화한 5분 한 그릇 레시피.",
      ocr_full_text:
        "초간단 대파 기름 간장계란밥 레시피 | 재료: 따뜻한 밥 1공기, 대파 1/2대, 계란 2개, 진간장 1.5큰술, 굴소스 0.5큰술, 참기름 1큰술, 통깨 | 1. 팬에 기름을 두르고 대파를 볶아 파기름을 낸다.",
      extracted_data: {
        cooking_time: "5분",
        ingredients: ["대파 1/2대", "계란 2개", "진간장 1.5T", "굴소스 0.5T"],
        keyword: "대파 간장계란밥 레시피",
      },
      tags: ["간장계란밥", "대파레시피", "5분요리"],
    };
  }

  if (
    lower.includes("레시피") ||
    lower.includes("요리") ||
    lower.includes("베이킹") ||
    lower.includes("소금빵") ||
    lower.includes("recipe")
  ) {
    return {
      folder_path: ["요리/레시피", "베이킹", "소금빵"],
      folder_icon: "🥐",
      title: "겉바속촉 홈베이킹 소금빵 황금 레시피",
      summary:
        "강력분 250g과 가염버터 60g으로 만드는 바삭한 바닥의 소금빵 레시피. 200도 예열 오븐에서 14분 구워 완성합니다.",
      ocr_full_text:
        "겉바속촉 소금빵 홈베이킹 레시피 | 강력분 250g, 가염버터 60g, 우유 150ml, 드라이이스트 4g, 말돈 소금 | 1차 발효 50분, 성형 후 200도 오븐 14분 굽기",
      extracted_data: {
        cooking_time: "14분 (발효 별도)",
        ingredients: [
          "강력분 250g",
          "가염버터 60g",
          "우유 150ml",
          "인스턴트 드라이이스트 4g",
          "말돈 소금 약간",
        ],
        cooking_steps: [
          "강력분, 우유, 이스트를 반죽해 1차 발효(50분)한다.",
          "반죽을 분할해 가염버터 스틱을 넣고 돌돌 말아 성형한다.",
          "2차 발효 후 말돈 소금을 뿌려 200도 오븐에서 14분 굽는다.",
        ],
        keyword: "소금빵 베이킹 레시피",
      },
      tags: ["소금빵", "베이킹", "홈베이킹레시피"],
    };
  }

  if (
    lower.includes("쿠팡") ||
    lower.includes("결제") ||
    lower.includes("주문") ||
    lower.includes("쇼핑") ||
    lower.includes("에어프라이어") ||
    lower.includes("shop")
  ) {
    return {
      folder_path: ["쇼핑/결제", "가전", "쿠팡·에어프라이어"],
      folder_icon: "🛒",
      title: "쿠팡 스텐 에어프라이어 6L 로켓배송 결제",
      summary:
        "쿠팡 로켓배송으로 스텐 대용량 에어프라이어 6L를 79,900원에 주문 완료했습니다. 내일 새벽 도착 예정.",
      ocr_full_text:
        "쿠팡 로켓배송 주문완료 | 스텐 대용량 에어프라이어 6L | 결제금액 79,900원 | 주문번호 20261204-552910 | 내일 새벽 도착",
      extracted_data: {
        product_name: "스텐 대용량 에어프라이어 6L",
        store: "쿠팡",
        merchant: "쿠팡",
        price: "79,900원",
        order_number: "20261204-552910",
        brand: "홈플래닛",
        keyword: "스텐 에어프라이어 6L",
      },
      tags: ["쿠팡", "에어프라이어", "결제내역", "가전"],
    };
  }

  return {
    folder_path: ["공부/인사이트", "AI·개발", "자동아카이브"],
    folder_icon: "💡",
    title: `${fileName.replace(/\.[^.]+$/, "")} 캡처 요약`,
    summary:
      "AI가 이미지 속 텍스트를 OCR로 읽고 기존 폴더 트리를 참고해 가장 적합한 3단계 폴더에 자동 분류했습니다.",
    ocr_full_text: `자동 OCR 추출 텍스트: ${fileName}`,
    extracted_data: {
      keyword: fileName.replace(/\.[^.]+$/, ""),
    },
    tags: ["스크린샷세이버", "OCR자동분류"],
  };
}

export function useScreenshotArchive() {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [isLoadingArchive, setIsLoadingArchive] = useState(false);

  const [folders, setFolders] = useState<Folder[]>(INITIAL_MOCK_FOLDERS);
  const [captures, setCaptures] = useState<Capture[]>(INITIAL_MOCK_CAPTURES);
  const capturesRef = useRef<Capture[]>(INITIAL_MOCK_CAPTURES);
  capturesRef.current = captures;

  const isLiveMode = Boolean(user);
  const isLiveModeRef = useRef(isLiveMode);
  isLiveModeRef.current = isLiveMode;

  const [pendingCaptures, setPendingCaptures] = useState<PendingCapture[]>(
    INITIAL_DEMO_PENDING_CAPTURES
  );
  const [selectedPendingIds, setSelectedPendingIds] = useState<Set<string>>(
    () => new Set(INITIAL_DEMO_PENDING_CAPTURES.map((p) => p.id))
  );

  const [savedDirHandle, setSavedDirHandle] =
    useState<DirectoryHandleWithPermission | null>(null);
  const [connectedFolderName, setConnectedFolderName] = useState<string | null>(
    null
  );
  const [isScanningFolder, setIsScanningFolder] = useState(false);
  const [isBatchOrganizing, setIsBatchOrganizing] = useState(false);
  const [optimisticItems, setOptimisticItems] = useState<
    OptimisticCaptureItem[]
  >([]);
  const [fsSupported, setFsSupported] = useState(false);

  const [duplicatePrompt, setDuplicatePrompt] =
    useState<PendingDuplicatePrompt | null>(null);

  const [remindItems, setRemindItems] = useState<RemindBriefingItem[]>([]);
  const [isLoadingRemind, setIsLoadingRemind] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSemanticSearching, setIsSemanticSearching] = useState(false);
  const [semanticResultIds, setSemanticResultIds] = useState<string[] | null>(
    null
  );
  const [semanticHighlights, setSemanticHighlights] = useState<
    Record<string, SearchHighlightInfo>
  >({});
  const [semanticExpandedKeywords, setSemanticExpandedKeywords] = useState<
    string[]
  >([]);

  const [viewMode, setViewMode] = useState<ViewMode>("tree");
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [resolveFilter, setResolveFilter] = useState<ResolveFilter>("all");
  const [activeCaptureId, setActiveCaptureId] = useState<string | null>(null);

  const refreshRemindBriefing = useCallback(async (targetCaptures?: Capture[]) => {
    setIsLoadingRemind(true);
    try {
      const res = await fetch("/api/remind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          captures: targetCaptures ?? capturesRef.current,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRemindItems((data.items ?? []) as RemindBriefingItem[]);
      }
    } catch {
      // 무시
    } finally {
      setIsLoadingRemind(false);
    }
  }, []);

  // 로그인된 사용자의 실제 Supabase folders + captures 로드
  const loadLiveArchive = useCallback(async () => {
    setIsLoadingArchive(true);
    try {
      const [foldersRes, capturesRes, ingestRes] = await Promise.all([
        fetch("/api/folders"),
        fetch("/api/captures"),
        fetch("/api/ingest"),
      ]);

      if (foldersRes.ok && capturesRes.ok) {
        const foldersJson = await foldersRes.json();
        const capturesJson = await capturesRes.json();
        const liveFolders = (foldersJson.folders ?? []) as Folder[];
        const liveCaptures = (capturesJson.captures ?? []) as Capture[];

        setFolders(liveFolders);
        setCaptures(liveCaptures);
        setSelectedFolderId(null);
        refreshRemindBriefing(liveCaptures);
      }

      if (ingestRes.ok) {
        const ingestJson = await ingestRes.json();
        const ingested = (ingestJson.items ?? []) as PendingCapture[];
        setPendingCaptures(ingested);
        setSelectedPendingIds(new Set(ingested.map((i) => i.id)));
      } else {
        setPendingCaptures([]);
        setSelectedPendingIds(new Set());
      }
    } catch (err) {
      console.error("[loadLiveArchive] error:", err);
    } finally {
      setIsLoadingArchive(false);
    }
  }, [refreshRemindBriefing]);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUser(null);
    setFolders(INITIAL_MOCK_FOLDERS);
    setCaptures(INITIAL_MOCK_CAPTURES);
    setPendingCaptures(INITIAL_DEMO_PENDING_CAPTURES);
    setSelectedPendingIds(
      new Set(INITIAL_DEMO_PENDING_CAPTURES.map((p) => p.id))
    );
    setSelectedFolderId(null);
    setActiveCaptureId(null);
    refreshRemindBriefing(INITIAL_MOCK_CAPTURES);
  }, [refreshRemindBriefing]);

  // 1) Supabase Auth 세션 감지 & Live DB 로드  2) IndexedDB 폴더 핸들 복원  3) 데모 시 /api/ingest & 리마인드 로드
  useEffect(() => {
    setFsSupported(isFileSystemAccessSupported());
    let cancelled = false;

    const initAuthAndData = async () => {
      let signedInUser: AuthUserSummary | null = null;

      if (isSupabaseConfigured()) {
        try {
          const supabase = createSupabaseBrowserClient();
          const {
            data: { user: authUser },
          } = await supabase.auth.getUser();

          if (!cancelled && authUser) {
            signedInUser = {
              id: authUser.id,
              email: authUser.email ?? "사용자",
            };
            setUser(signedInUser);
            await loadLiveArchive();
          }
        } catch {
          // Supabase 연결 불가 시 데모 모드 유지
        }
      }

      if (!cancelled && !signedInUser) {
        refreshRemindBriefing(INITIAL_MOCK_CAPTURES);
        try {
          const res = await fetch("/api/ingest");
          if (res.ok) {
            const data = await res.json();
            const ingested = (data.items ?? []) as PendingCapture[];
            if (!cancelled && ingested.length > 0) {
              setPendingCaptures((prev) => {
                const existingIds = new Set(prev.map((p) => p.id));
                const fresh = ingested.filter(
                  (item) => !existingIds.has(item.id)
                );
                return [...fresh, ...prev];
              });
              setSelectedPendingIds((prev) => {
                const next = new Set(prev);
                ingested.forEach((item) => next.add(item.id));
                return next;
              });
            }
          }
        } catch {
          // 무시
        }
      }

      // IndexedDB에 저장된 폴더 핸들 복원
      const handle = await loadDirectoryHandle();
      if (!cancelled && handle) {
        setSavedDirHandle(handle);
        setConnectedFolderName(handle.name);
        const granted = await verifyDirectoryPermission(handle, false);
        if (granted && !cancelled) {
          setIsScanningFolder(true);
          try {
            const scanned = await scanRecentScreenshotsFromDirectory(handle, 20);
            if (!cancelled && scanned.length > 0) {
              setPendingCaptures((prev) => {
                const existingIds = new Set(prev.map((p) => p.id));
                const fresh = scanned.filter((s) => !existingIds.has(s.id));
                return [...fresh, ...prev];
              });
              setSelectedPendingIds((prev) => {
                const next = new Set(prev);
                scanned.forEach((s) => next.add(s.id));
                return next;
              });
            }
          } finally {
            if (!cancelled) setIsScanningFolder(false);
          }
        }
      }
    };

    initAuthAndData();

    let unsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email ?? "사용자",
          });
        } else {
          setUser(null);
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    }

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [loadLiveArchive, refreshRemindBriefing]);

  const patchCaptureInDb = useCallback(
    async (captureId: string, payload: Record<string, unknown>) => {
      if (!isLiveModeRef.current) return;
      try {
        await fetch(`/api/captures/${encodeURIComponent(captureId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch (err) {
        console.error("[PATCH capture] error:", err);
      }
    },
    []
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setSemanticResultIds(null);
      setSemanticHighlights({});
      setSemanticExpandedKeywords([]);
    }
  }, []);

  const runSemanticSearch = useCallback(
    async (overrideQuery?: string) => {
      const q = (overrideQuery ?? searchQuery).trim();
      if (!q) {
        setSemanticResultIds(null);
        setSemanticHighlights({});
        setSemanticExpandedKeywords([]);
        return;
      }

      if (overrideQuery !== undefined) {
        setSearchQuery(overrideQuery);
      }

      setIsSemanticSearching(true);
      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: q,
            captures: capturesRef.current,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const hits = (data.hits ?? []) as {
            captureId: string;
            matchedReason: string;
            matchedSnippet?: string;
          }[];
          setSemanticResultIds(hits.map((h) => h.captureId));
          const map: Record<string, SearchHighlightInfo> = {};
          for (const hit of hits) {
            map[hit.captureId] = {
              matchedReason: hit.matchedReason,
              matchedSnippet: hit.matchedSnippet,
            };
          }
          setSemanticHighlights(map);
          setSemanticExpandedKeywords((data.expandedKeywords ?? []) as string[]);
        }
      } finally {
        setIsSemanticSearching(false);
      }
    },
    [searchQuery]
  );

  const folderTree = useMemo(
    () => buildFolderTree(folders, captures),
    [folders, captures]
  );

  const folderOptions = useMemo(
    () => flattenFolderOptions(folderTree),
    [folderTree]
  );

  const breadcrumb = useMemo(
    () => getFolderBreadcrumb(folders, selectedFolderId),
    [folders, selectedFolderId]
  );

  const filteredCaptures = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const allowedFolderIds =
      viewMode === "tree" && selectedFolderId
        ? collectDescendantFolderIds(folders, selectedFolderId)
        : null;

    if (semanticResultIds !== null) {
      const orderMap = new Map(semanticResultIds.map((id, i) => [id, i]));
      return captures
        .filter((capture) => {
          if (!orderMap.has(capture.id)) return false;
          if (
            allowedFolderIds &&
            (!capture.folder_id || !allowedFolderIds.has(capture.folder_id))
          ) {
            return false;
          }
          if (resolveFilter === "resolved" && !capture.is_resolved) return false;
          if (resolveFilter === "unresolved" && capture.is_resolved) return false;
          return true;
        })
        .sort(
          (a, b) =>
            (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
        );
    }

    const tokens = query.split(/\s+/).filter((t) => t.length > 0);

    return captures
      .filter((capture) => {
        if (
          allowedFolderIds &&
          (!capture.folder_id || !allowedFolderIds.has(capture.folder_id))
        ) {
          return false;
        }

        if (resolveFilter === "resolved" && !capture.is_resolved) return false;
        if (resolveFilter === "unresolved" && capture.is_resolved) return false;

        if (tokens.length === 0) return true;

        const d = capture.extracted_data;
        const searchable = [
          capture.title,
          capture.summary,
          capture.ocr_full_text,
          ...capture.folder_path,
          ...capture.tags,
          d.product_name ?? "",
          d.store ?? "",
          d.merchant ?? "",
          d.order_number ?? "",
          d.brand ?? "",
          d.price ?? "",
          d.location ?? "",
          d.keyword ?? "",
          d.cooking_time ?? "",
          ...(d.ingredients ?? []),
          ...(d.cooking_steps ?? []),
        ]
          .join(" ")
          .toLowerCase();

        return tokens.every((token) => searchable.includes(token));
      })
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }, [
    captures,
    folders,
    resolveFilter,
    searchQuery,
    selectedFolderId,
    semanticResultIds,
    viewMode,
  ]);

  const activeCapture = useMemo(
    () => captures.find((c) => c.id === activeCaptureId) ?? null,
    [captures, activeCaptureId]
  );

  const toggleResolved = useCallback(
    (captureId: string) => {
      const target = capturesRef.current.find((c) => c.id === captureId);
      const nextValue = target ? !target.is_resolved : true;

      setCaptures((prev) =>
        prev.map((item) =>
          item.id === captureId ? { ...item, is_resolved: nextValue } : item
        )
      );
      setRemindItems((prev) =>
        prev.filter((item) => item.captureId !== captureId)
      );
      patchCaptureInDb(captureId, { is_resolved: nextValue });
    },
    [patchCaptureInDb]
  );

  const toggleGalleryCleaned = useCallback(
    (captureId: string) => {
      const target = capturesRef.current.find((c) => c.id === captureId);
      const nextValue = target ? !target.gallery_cleaned : true;

      setCaptures((prev) =>
        prev.map((item) =>
          item.id === captureId
            ? { ...item, gallery_cleaned: nextValue }
            : item
        )
      );
      patchCaptureInDb(captureId, { gallery_cleaned: nextValue });
    },
    [patchCaptureInDb]
  );

  const markAllGalleryCleaned = useCallback(() => {
    const targets = capturesRef.current.filter((c) => !c.gallery_cleaned);
    setCaptures((prev) =>
      prev.map((item) => ({ ...item, gallery_cleaned: true }))
    );
    if (isLiveModeRef.current) {
      Promise.all(
        targets.map((t) => patchCaptureInDb(t.id, { gallery_cleaned: true }))
      ).catch(() => {});
    }
  }, [patchCaptureInDb]);

  const executeFromRemind = useCallback(
    (captureId: string) => {
      const now = new Date().toISOString();
      setCaptures((prev) =>
        prev.map((item) =>
          item.id === captureId ? { ...item, last_reminded_at: now } : item
        )
      );
      setActiveCaptureId(captureId);
      patchCaptureInDb(captureId, { last_reminded_at: now });
    },
    [patchCaptureInDb]
  );

  const resolveFromRemind = useCallback(
    (captureId: string) => {
      toggleResolved(captureId);
    },
    [toggleResolved]
  );

  const moveCaptureToFolder = useCallback(
    (captureId: string, targetFolderId: string) => {
      const targetOption = folderOptions.find((opt) => opt.id === targetFolderId);
      if (!targetOption) return;

      setCaptures((prev) =>
        prev.map((item) =>
          item.id === captureId
            ? {
                ...item,
                folder_id: targetFolderId,
                folder_path: targetOption.path,
              }
            : item
        )
      );
      patchCaptureInDb(captureId, {
        folder_id: targetFolderId,
        folder_path: targetOption.path,
      });
    },
    [folderOptions, patchCaptureInDb]
  );

  const deleteCapture = useCallback((captureId: string) => {
    setCaptures((prev) => prev.filter((item) => item.id !== captureId));
    setRemindItems((prev) => prev.filter((item) => item.captureId !== captureId));
    setActiveCaptureId((prev) => (prev === captureId ? null : prev));

    if (isLiveModeRef.current) {
      fetch(`/api/captures/${encodeURIComponent(captureId)}`, {
        method: "DELETE",
      }).catch((err) => console.error("[DELETE capture] error:", err));
    }
  }, []);

  const askDuplicateConfirmation = useCallback(
    (fileName: string, match: DuplicateMatch): Promise<boolean> => {
      return new Promise((resolve) => {
        setDuplicatePrompt({
          fileName,
          match,
          resolve: (saveAnyway) => {
            setDuplicatePrompt(null);
            resolve(saveAnyway);
          },
        });
      });
    },
    []
  );

  const scanRecentFromFolder = useCallback(
    async (
      forcePickNew = false
    ): Promise<{ count: number; cancelled?: boolean }> => {
      if (!isFileSystemAccessSupported() || !window.showDirectoryPicker) {
        return { count: 0 };
      }

      setIsScanningFolder(true);
      try {
        let handle = forcePickNew ? null : savedDirHandle;

        if (handle) {
          const ok = await verifyDirectoryPermission(handle, true);
          if (!ok) handle = null;
        }

        if (!handle) {
          handle = await window.showDirectoryPicker({
            id: "screenshot-saver-dir",
            mode: "read",
            startIn: "desktop",
          });
          await saveDirectoryHandle(handle);
          setSavedDirHandle(handle);
          setConnectedFolderName(handle.name);
        }

        const scanned = await scanRecentScreenshotsFromDirectory(handle, 24);
        setPendingCaptures((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const fresh = scanned.filter((s) => !existingIds.has(s.id));
          return [...fresh, ...prev];
        });
        setSelectedPendingIds((prev) => {
          const next = new Set(prev);
          scanned.forEach((s) => next.add(s.id));
          return next;
        });

        return { count: scanned.length };
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return { count: 0, cancelled: true };
        }
        throw err;
      } finally {
        setIsScanningFolder(false);
      }
    },
    [savedDirHandle]
  );

  const disconnectSavedFolder = useCallback(async () => {
    await clearDirectoryHandle();
    setSavedDirHandle(null);
    setConnectedFolderName(null);
  }, []);

  const toggleSelectPending = useCallback((id: string) => {
    setSelectedPendingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAllPending = useCallback(() => {
    const actionable = pendingCaptures.filter((p) => p.status === "pending");
    setSelectedPendingIds((prev) => {
      const allSelected =
        actionable.length > 0 && actionable.every((p) => prev.has(p.id));
      if (allSelected) return new Set();
      return new Set(actionable.map((p) => p.id));
    });
  }, [pendingCaptures]);

  const removePendingCapture = useCallback((id: string) => {
    setPendingCaptures((prev) => prev.filter((p) => p.id !== id));
    setSelectedPendingIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (id.startsWith("ingest-") || !id.startsWith("demo-")) {
      fetch(`/api/ingest?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  }, []);

  const analyzeAndAddFile = useCallback(
    async (
      file: File | undefined,
      fileName: string,
      previewUrl: string
    ): Promise<{ assignedPath: string[]; skippedDuplicate?: boolean }> => {
      let analysis: GeminiAnalysisResult;
      let serverCapture: Capture | null = null;
      let serverCreatedFolders: Folder[] = [];
      let imageHash: string | null = null;

      if (file) {
        const existingPaths = formatExistingFolderPaths(folders);

        // 1. 클라이언트에서 800px JPEG 경량 이미지 생성 + Live 모드면 원본을 Supabase Storage에 직접 업로드 (Vercel 4.5MB 413 제한 우회!)
        let uploadedStoragePath: string | null = null;
        const [aiResizedFile] = await Promise.all([
          resizeImageForAI(file, 800, 0.7),
          (async () => {
            if (!isLiveModeRef.current || !user?.id || !isSupabaseConfigured()) {
              return;
            }
            try {
              const supabase = createSupabaseBrowserClient();
              const ext = file.name.split(".").pop()?.toLowerCase() || "png";
              const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
              const { error } = await supabase.storage
                .from("screenshots")
                .upload(path, file, {
                  contentType: file.type || "image/png",
                  upsert: false,
                });
              if (!error) {
                uploadedStoragePath = path;
              }
            } catch {
              // 직접 업로드 실패 시 아래 fallback으로 경량 파일 전송
            }
          })(),
        ]);

        // Storage 직접 업로드 성공 시 Vercel /api/analyze에는 ~60KB 경량 aiFile + storagePath만 전송 (HTTP 413 완전 차단)
        const buildForm = (force = false) => {
          const fd = new FormData();
          if (uploadedStoragePath) {
            fd.append("aiFile", aiResizedFile);
            fd.append("storagePath", uploadedStoragePath);
          } else {
            fd.append("file", file.size > 3_500_000 ? aiResizedFile : file);
            fd.append("aiFile", aiResizedFile);
          }
          fd.append("existingFolderPaths", JSON.stringify(existingPaths));
          if (force) fd.append("force", "true");
          return fd;
        };

        try {
          const res = await fetch("/api/analyze", {
            method: "POST",
            body: buildForm(false),
          });

          if (res.status === 409) {
            const dupData = await res.json();
            const existingCapture = capturesRef.current.find(
              (c) => c.id === dupData.duplicate?.existingId
            ) ?? {
              id: dupData.duplicate?.existingId ?? "existing",
              user_id: user?.id ?? "",
              folder_id: null,
              image_url: previewUrl,
              folder_path: dupData.analysis?.folder_path ?? [],
              title: dupData.duplicate?.existingTitle ?? "기존 캡처",
              summary: "",
              ocr_full_text: "",
              extracted_data: {},
              tags: [],
              is_resolved: false,
              gallery_cleaned: false,
              last_reminded_at: null,
              created_at: new Date().toISOString(),
            };

            const saveAnyway = await askDuplicateConfirmation(fileName, {
              existingCapture,
              similarity: dupData.duplicate?.similarity ?? 0.9,
              reason: dupData.duplicate?.reason ?? "text_similarity",
            });

            if (!saveAnyway) {
              return { assignedPath: ["중복 건너뜀"], skippedDuplicate: true };
            }

            // 사용자가 중복 저장을 승인한 경우 force=true로 실제 DB 저장 재요청
            const forceRes = await fetch("/api/analyze", {
              method: "POST",
              body: buildForm(true),
            });
            if (forceRes.ok) {
              const forceData = await forceRes.json();
              serverCapture = (forceData.capture as Capture) ?? null;
              serverCreatedFolders = (forceData.createdFolders ?? []) as Folder[];
              analysis = forceData.analysis as GeminiAnalysisResult;
            } else {
              analysis = dupData.analysis as GeminiAnalysisResult;
            }
          } else if (res.ok) {
            const data = await res.json();
            imageHash = data.imageHash ?? null;
            if (data.mode === "live" && data.capture) {
              serverCapture = data.capture as Capture;
              serverCreatedFolders = (data.createdFolders ?? []) as Folder[];
              analysis = data.analysis as GeminiAnalysisResult;
            } else if (data.analysis) {
              analysis = data.analysis as GeminiAnalysisResult;
            } else {
              analysis = inferDemoAnalysisFromFilename(fileName);
            }
          } else {
            const errBody = await res.json().catch(() => ({}));
            if (isLiveModeRef.current) {
              throw new Error(
                errBody.error ||
                  `서버 저장 실패 (HTTP ${res.status}). 다시 시도해 주세요.`
              );
            }
            await new Promise((r) => setTimeout(r, 500));
            analysis = inferDemoAnalysisFromFilename(fileName);
          }
        } catch (err) {
          if (isLiveModeRef.current) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, 500));
          analysis = inferDemoAnalysisFromFilename(fileName);
        }
      } else {
        await new Promise((r) => setTimeout(r, 500));
        analysis = inferDemoAnalysisFromFilename(fileName);
      }

      if (serverCapture) {
        if (serverCreatedFolders.length > 0) {
          setFolders((prev) => {
            const existingIds = new Set(prev.map((f) => f.id));
            const fresh = serverCreatedFolders.filter(
              (f) => !existingIds.has(f.id)
            );
            return [...prev, ...fresh];
          });
        }
        setCaptures((prev) => [serverCapture!, ...prev]);
        return { assignedPath: serverCapture.folder_path };
      }

      const fingerprint =
        imageHash ??
        computeTextFingerprint(analysis.title, analysis.ocr_full_text);

      const duplicate = findDuplicateCapture(
        {
          title: analysis.title,
          ocr_full_text: analysis.ocr_full_text,
          image_hash: imageHash,
        },
        capturesRef.current,
        0.85
      );

      if (duplicate) {
        const saveAnyway = await askDuplicateConfirmation(fileName, duplicate);
        if (!saveAnyway) {
          return {
            assignedPath: ["중복 건너뜀"],
            skippedDuplicate: true,
          };
        }
      }

      let assignedLeafId = "";
      setFolders((prevFolders) => {
        const { nextFolders, leafFolder } = upsertLocalFolderPath(
          prevFolders,
          analysis.folder_path,
          analysis.folder_icon
        );
        assignedLeafId = leafFolder.id;
        return nextFolders;
      });

      const newCapture: Capture = {
        id: `local-capture-${crypto.randomUUID().slice(0, 8)}`,
        user_id: user?.id ?? "00000000-0000-0000-0000-000000000001",
        folder_id: assignedLeafId || null,
        image_url: previewUrl,
        image_hash: fingerprint,
        folder_path: analysis.folder_path,
        title: analysis.title,
        summary: analysis.summary,
        ocr_full_text: analysis.ocr_full_text,
        extracted_data: analysis.extracted_data,
        tags: analysis.tags,
        is_resolved: false,
        gallery_cleaned: false,
        last_reminded_at: null,
        created_at: new Date().toISOString(),
      };

      setCaptures((prev) => [newCapture, ...prev]);
      return { assignedPath: analysis.folder_path };
    },
    [askDuplicateConfirmation, folders, user?.id]
  );

  const addFilesToTray = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const valid = Array.from(fileList).filter((f) =>
        f.type.startsWith("image/")
      );
      if (valid.length === 0) return;

      const items: PendingCapture[] = valid
        .sort((a, b) => b.lastModified - a.lastModified)
        .map((file) => ({
          id: `picker-${crypto.randomUUID().slice(0, 8)}`,
          source: "file_picker",
          fileName: file.name,
          mimeType: file.type || "image/png",
          previewUrl: URL.createObjectURL(file),
          createdAt: new Date(file.lastModified).toISOString(),
          file,
          status: "analyzing",
        }));

      // 첨부 즉시 트레이 + 낙관적 스켈레톤 카드에 추가하고 병렬 AI 분석 시작
      setPendingCaptures((prev) => [...items, ...prev]);
      setOptimisticItems((prev) => [
        ...items.map((t) => ({
          id: t.id,
          fileName: t.fileName,
          previewUrl: t.previewUrl,
        })),
        ...prev,
      ]);
      setIsBatchOrganizing(true);

      Promise.allSettled(
        items.map(async (item) => {
          try {
            const { assignedPath } = await analyzeAndAddFile(
              item.file,
              item.fileName,
              item.previewUrl
            );
            setOptimisticItems((prev) => prev.filter((o) => o.id !== item.id));
            setPendingCaptures((prev) =>
              prev.map((p) =>
                p.id === item.id ? { ...p, status: "done", assignedPath } : p
              )
            );
          } catch (err) {
            setOptimisticItems((prev) => prev.filter((o) => o.id !== item.id));
            setPendingCaptures((prev) =>
              prev.map((p) =>
                p.id === item.id
                  ? {
                      ...p,
                      status: "error",
                      errorMessage:
                        err instanceof Error ? err.message : "분류 실패",
                    }
                  : p
              )
            );
          }
        })
      ).finally(() => {
        setIsBatchOrganizing(false);
        setTimeout(() => {
          setPendingCaptures((prev) => prev.filter((p) => p.status !== "done"));
        }, 1200);
      });
    },
    [analyzeAndAddFile]
  );

  const organizePendingCaptures = useCallback(
    async (mode: "selected" | "all") => {
      const targets = pendingCaptures.filter(
        (item) =>
          item.status === "pending" &&
          (mode === "all" || selectedPendingIds.has(item.id))
      );

      if (targets.length === 0) return;

      setIsBatchOrganizing(true);

      // 1. 낙관적 UI: 버튼 클릭 즉시 모든 대상의 스켈레톤 로딩 카드를 화면에 먼저 표시
      const targetIds = new Set(targets.map((t) => t.id));
      setOptimisticItems((prev) => [
        ...targets.map((t) => ({
          id: t.id,
          fileName: t.fileName,
          previewUrl: t.previewUrl,
        })),
        ...prev,
      ]);
      setPendingCaptures((prev) =>
        prev.map((p) =>
          targetIds.has(p.id) ? { ...p, status: "analyzing" } : p
        )
      );

      // 2. 다중 이미지 병렬 처리 (Promise.allSettled): 완료되는 순서대로 즉시 개별 카드 렌더링 및 DB 반영
      await Promise.allSettled(
        targets.map(async (item) => {
          try {
            let fileToSend = item.file;
            if (
              !fileToSend &&
              (item.previewUrl.startsWith("http") ||
                (item.previewUrl.startsWith("data:image/") &&
                  !item.previewUrl.startsWith("data:image/svg")))
            ) {
              const res = await fetch(item.previewUrl);
              const blob = await res.blob();
              fileToSend = new File([blob], item.fileName, {
                type: item.mimeType,
              });
            }

            const { assignedPath } = await analyzeAndAddFile(
              fileToSend,
              item.fileName,
              item.previewUrl
            );

            // 완료 즉시 해당 스켈레톤 제거 & 트레이 상태 갱신
            setOptimisticItems((prev) => prev.filter((o) => o.id !== item.id));
            setPendingCaptures((prev) =>
              prev.map((p) =>
                p.id === item.id ? { ...p, status: "done", assignedPath } : p
              )
            );

            if (item.source === "ios_shortcut" || item.source === "webhook") {
              fetch(`/api/ingest?id=${encodeURIComponent(item.id)}`, {
                method: "DELETE",
              }).catch(() => {});
            }
          } catch (err) {
            setOptimisticItems((prev) => prev.filter((o) => o.id !== item.id));
            setPendingCaptures((prev) =>
              prev.map((p) =>
                p.id === item.id
                  ? {
                      ...p,
                      status: "error",
                      errorMessage:
                        err instanceof Error ? err.message : "분류 실패",
                    }
                  : p
              )
            );
          }
        })
      );

      setIsBatchOrganizing(false);

      setTimeout(() => {
        setPendingCaptures((prev) => prev.filter((p) => p.status !== "done"));
        setSelectedPendingIds(new Set());
      }, 1200);
    },
    [analyzeAndAddFile, pendingCaptures, selectedPendingIds]
  );

  return {
    user,
    isLiveMode,
    isLoadingArchive,
    signOut,
    folders,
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
    isLoadingRemind,
    folderTree,
    folderOptions,
    breadcrumb,
    filteredCaptures,
    searchQuery,
    setSearchQuery: handleSearchChange,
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
    analyzeAndAddFile: (file: File, previewUrl: string) =>
      analyzeAndAddFile(file, file.name, previewUrl),
  };
}
