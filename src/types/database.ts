export type FolderDepth = 1 | 2 | 3;

export interface Folder {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  depth: FolderDepth;
  icon: string;
  created_at: string;
}

export interface FolderTreeNode extends Folder {
  children: FolderTreeNode[];
  /** 직접 속한 캡처 수 */
  directCount: number;
  /** 하위 폴더 포함 누적 캡처 수 */
  totalCount: number;
  /** 루트부터 현재 노드까지의 경로 배열 */
  path: string[];
}

export interface ExtractedData {
  // 공통 / 검색 키워드
  keyword?: string;
  raw_text?: string;

  // 쇼핑 / 결제
  product_name?: string;
  store?: string;
  merchant?: string;
  order_number?: string;
  price?: string;
  brand?: string;

  // 요리 / 레시피
  ingredients?: string[];
  cooking_time?: string;
  cooking_steps?: string[];

  // 맛집 / 카페 / 쿠폰 / 티켓
  location?: string;
  expiry_date?: string;
  barcode_number?: string;
}

export interface Capture {
  id: string;
  user_id: string;
  folder_id: string | null;
  image_url: string;
  image_hash?: string | null;
  folder_path: string[];
  title: string;
  summary: string;
  ocr_full_text: string;
  extracted_data: ExtractedData;
  tags: string[];
  is_resolved: boolean;
  gallery_cleaned: boolean;
  last_reminded_at: string | null;
  created_at: string;
}

export interface PendingCapture {
  id: string;
  source: "folder_scan" | "file_picker" | "webhook" | "ios_shortcut" | "demo";
  fileName: string;
  mimeType: string;
  previewUrl: string;
  createdAt: string;
  file?: File;
  status: "pending" | "analyzing" | "done" | "error";
  assignedPath?: string[];
  errorMessage?: string;
}

export interface RemindBriefingItem {
  captureId: string;
  captureTitle: string;
  folderPath: string[];
  daysAgo: number;
  message: string;
  ctaLabel: string;
}

export interface DuplicateMatch {
  existingCapture: Capture;
  similarity: number; // 0 ~ 1
  reason: "hash" | "text_similarity";
}
