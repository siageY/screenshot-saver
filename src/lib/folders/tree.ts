import type { Capture, Folder, FolderTreeNode } from "@/types/database";

/**
 * 평탄화된 Folder 배열과 Capture 배열로부터
 * 계층형 FolderTreeNode[]와 누적 캡처 수를 계산합니다.
 */
export function buildFolderTree(
  folders: Folder[],
  captures: Capture[]
): FolderTreeNode[] {
  const directCountMap = new Map<string, number>();
  for (const capture of captures) {
    if (!capture.folder_id) continue;
    directCountMap.set(
      capture.folder_id,
      (directCountMap.get(capture.folder_id) ?? 0) + 1
    );
  }

  const nodeMap = new Map<string, FolderTreeNode>();
  for (const folder of folders) {
    nodeMap.set(folder.id, {
      ...folder,
      children: [],
      directCount: directCountMap.get(folder.id) ?? 0,
      totalCount: directCountMap.get(folder.id) ?? 0,
      path: [],
    });
  }

  const roots: FolderTreeNode[] = [];
  for (const node of nodeMap.values()) {
    if (node.parent_id && nodeMap.has(node.parent_id)) {
      nodeMap.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const finalize = (node: FolderTreeNode, parentPath: string[]): number => {
    node.path = [...parentPath, node.name];
    node.children.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    let subTotal = node.directCount;
    for (const child of node.children) {
      subTotal += finalize(child, node.path);
    }
    node.totalCount = subTotal;
    return subTotal;
  };

  roots.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  for (const root of roots) {
    finalize(root, []);
  }

  return roots;
}

/**
 * 선택된 폴더 ID와 모든 하위 폴더 ID를 Set으로 반환합니다.
 */
export function collectDescendantFolderIds(
  folders: Folder[],
  targetFolderId: string
): Set<string> {
  const childrenByParent = new Map<string, string[]>();
  for (const folder of folders) {
    if (!folder.parent_id) continue;
    const list = childrenByParent.get(folder.parent_id) ?? [];
    list.push(folder.id);
    childrenByParent.set(folder.parent_id, list);
  }

  const result = new Set<string>([targetFolderId]);
  const stack = [targetFolderId];

  while (stack.length > 0) {
    const current = stack.pop()!;
    const children = childrenByParent.get(current) ?? [];
    for (const childId of children) {
      if (!result.has(childId)) {
        result.add(childId);
        stack.push(childId);
      }
    }
  }

  return result;
}

/**
 * 특정 폴더 ID까지의 브레드크럼(Folder[]) 경로를 반환합니다.
 */
export function getFolderBreadcrumb(
  folders: Folder[],
  folderId: string | null
): Folder[] {
  if (!folderId) return [];
  const byId = new Map(folders.map((f) => [f.id, f]));
  const chain: Folder[] = [];
  let cursor: Folder | undefined = byId.get(folderId);

  while (cursor) {
    chain.unshift(cursor);
    cursor = cursor.parent_id ? byId.get(cursor.parent_id) : undefined;
  }

  return chain;
}

/**
 * Gemini 프롬프트 주입용 "대분류 > 중분류 > 세부분류" 경로 문자열 배열 생성
 */
export function formatExistingFolderPaths(folders: Folder[]): string[] {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const paths: string[] = [];

  for (const folder of folders) {
    const names: string[] = [];
    let cursor: Folder | undefined = folder;
    while (cursor) {
      names.unshift(cursor.name);
      cursor = cursor.parent_id ? byId.get(cursor.parent_id) : undefined;
    }
    paths.push(names.join(" > "));
  }

  return Array.from(new Set(paths)).sort((a, b) => a.localeCompare(b, "ko"));
}

/**
 * 폴더 이동 드롭다운용 플랫 옵션 리스트 생성
 */
export interface FolderSelectOption {
  id: string;
  label: string;
  path: string[];
  icon: string;
  depth: number;
}

export function flattenFolderOptions(
  tree: FolderTreeNode[]
): FolderSelectOption[] {
  const options: FolderSelectOption[] = [];

  const walk = (nodes: FolderTreeNode[]) => {
    for (const node of nodes) {
      options.push({
        id: node.id,
        label: node.path.join(" > "),
        path: node.path,
        icon: node.icon,
        depth: node.depth,
      });
      if (node.children.length > 0) {
        walk(node.children);
      }
    }
  };

  walk(tree);
  return options;
}
