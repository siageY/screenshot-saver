import type { SupabaseClient } from "@supabase/supabase-js";
import type { Folder, FolderDepth } from "@/types/database";

const ROOT_DEFAULT_ICONS: Record<string, string> = {
  "쇼핑/결제": "🛍️",
  "쇼핑/위시": "🛍️",
  "카페": "☕",
  "요리/레시피": "🔪",
  "맛집": "🥢",
  "맛집/카페": "🥢",
  "쿠폰/티켓": "🎟️",
  "공부/인사이트": "✒️",
  "보안 금고": "🔒",
};

function resolveIconForDepth(
  name: string,
  depth: FolderDepth,
  leafIcon: string,
  isLeaf: boolean
): string {
  if (isLeaf && leafIcon) return leafIcon;
  if (depth === 1 && ROOT_DEFAULT_ICONS[name]) {
    return ROOT_DEFAULT_ICONS[name];
  }
  return depth === 1 ? "📂" : "📁";
}

/**
 * AI가 반환한 folder_path(["대분류", "중분류", "세부분류"])를
 * Supabase folders 테이블에 parent_id로 연결해 계층형 Upsert합니다.
 */
export async function upsertFolderPath(
  supabase: SupabaseClient,
  userId: string,
  folderPath: string[],
  leafIcon = "📁"
): Promise<{ leafFolder: Folder; createdFolders: Folder[] }> {
  const sanitizedPath = folderPath
    .map((segment) => segment.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (sanitizedPath.length === 0) {
    throw new Error("folder_path는 최소 1개 이상의 폴더명을 포함해야 합니다.");
  }

  let parentId: string | null = null;
  let currentFolder: Folder | null = null;
  const createdFolders: Folder[] = [];

  for (let i = 0; i < sanitizedPath.length; i++) {
    const name = sanitizedPath[i];
    const depth = (i + 1) as FolderDepth;
    const isLeaf = i === sanitizedPath.length - 1;

    // 1. 동일 user_id + parent_id + name(대소문자 무시) 기존 폴더 검색
    let query = supabase
      .from("folders")
      .select("*")
      .eq("user_id", userId)
      .ilike("name", name);

    query = parentId === null ? query.is("parent_id", null) : query.eq("parent_id", parentId);

    const { data: existing, error: selectError } = await query.maybeSingle();

    if (selectError) {
      throw new Error(`폴더 조회 실패(${name}): ${selectError.message}`);
    }

    if (existing) {
      currentFolder = existing as Folder;
      parentId = currentFolder.id;
      continue;
    }

    // 2. 없으면 새 계층 폴더 생성
    const icon = resolveIconForDepth(name, depth, leafIcon, isLeaf);

    const { data: inserted, error: insertError } = await supabase
      .from("folders")
      .insert({
        user_id: userId,
        parent_id: parentId,
        name,
        depth,
        icon,
      })
      .select("*")
      .single();

    if (insertError) {
      // 동시성 충돌(unique violation) 시 재조회로 안전 복구
      if (insertError.code === "23505") {
        let retryQuery = supabase
          .from("folders")
          .select("*")
          .eq("user_id", userId)
          .ilike("name", name);
        retryQuery =
          parentId === null
            ? retryQuery.is("parent_id", null)
            : retryQuery.eq("parent_id", parentId);

        const { data: recovered, error: retryError } =
          await retryQuery.single();
        if (retryError || !recovered) {
          throw new Error(`폴더 동시성 복구 실패(${name}): ${insertError.message}`);
        }
        currentFolder = recovered as Folder;
        parentId = currentFolder.id;
        continue;
      }

      throw new Error(`폴더 생성 실패(${name}): ${insertError.message}`);
    }

    currentFolder = inserted as Folder;
    parentId = currentFolder.id;
    createdFolders.push(currentFolder);
  }

  if (!currentFolder) {
    throw new Error("최종 폴더를 결정하지 못했습니다.");
  }

  return { leafFolder: currentFolder, createdFolders };
}
