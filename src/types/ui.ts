export type ViewMode = "tree" | "timeline";

export type ResolveFilter = "all" | "unresolved" | "resolved";

export type CategoryKind =
  | "food"
  | "shopping"
  | "recipe"
  | "coupon"
  | "study"
  | "general";

export interface UploadQueueItem {
  id: string;
  file: File;
  previewUrl: string;
  status: "queued" | "analyzing" | "done" | "error";
  progressMessage?: string;
  assignedPath?: string[];
  errorMessage?: string;
}
