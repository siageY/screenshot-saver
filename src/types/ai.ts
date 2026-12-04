import type { ExtractedData } from "./database";

export interface GeminiAnalysisResult {
  folder_path: [string] | [string, string] | [string, string, string];
  folder_icon: string;
  title: string;
  summary: string;
  ocr_full_text: string;
  extracted_data: ExtractedData;
  tags: string[];
}
