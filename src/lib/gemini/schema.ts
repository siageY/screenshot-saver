import { Type, type Schema } from "@google/genai";
import { z } from "zod";

export const extractedDataSchema = z.object({
  location: z.string().optional().default(""),
  price: z.string().optional().default(""),
  expiry_date: z.string().optional().default(""),
  keyword: z.string().optional().default(""),
  product_name: z.string().optional().default(""),
  store: z.string().optional().default(""),
  merchant: z.string().optional().default(""),
  order_number: z.string().optional().default(""),
  brand: z.string().optional().default(""),
  ingredients: z.array(z.string().trim().min(1)).optional().default([]),
  cooking_time: z.string().optional().default(""),
  cooking_steps: z.array(z.string().trim().min(1)).optional().default([]),
});

export const geminiAnalysisZodSchema = z
  .object({
    folder_path: z
      .array(z.string().trim().min(1))
      .min(1)
      .max(3)
      .transform(
        (arr) =>
          arr.slice(0, 3) as
            | [string]
            | [string, string]
            | [string, string, string]
      ),
    folder_icon: z.string().trim().min(1).default("📁"),
    title: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    search_keywords: z.string().trim().default(""),
    extracted_data: extractedDataSchema.default({}),
    tags: z.array(z.string().trim().min(1)).max(5).default([]),
  })
  .transform((data) => ({
    folder_path: data.folder_path,
    folder_icon: data.folder_icon,
    title: data.title,
    summary: data.summary,
    // DB 호환성을 위해 간결한 search_keywords(100자 이내)를 ocr_full_text에 매핑
    ocr_full_text: data.search_keywords,
    extracted_data: data.extracted_data,
    tags: data.tags,
  }));

/**
 * 응답 토큰 수를 최소화한 고속 Structured Output 스키마
 */
export const geminiResponseJsonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    folder_path: {
      type: Type.ARRAY,
      description: "2~3단계 폴더 경로 (예: ['쇼핑/결제','생필품','쿠팡'])",
      items: { type: Type.STRING },
      minItems: "2",
      maxItems: "3",
    },
    folder_icon: {
      type: Type.STRING,
      description: "이모지 1개",
    },
    title: {
      type: Type.STRING,
      description: "핵심 한 줄 제목 (25자 이내)",
    },
    summary: {
      type: Type.STRING,
      description: "1~2줄 핵심 요약 (80자 이내)",
    },
    search_keywords: {
      type: Type.STRING,
      description:
        "이미지 속 검색에 꼭 필요한 핵심 텍스트·상품명·재료·상호 요약 (100자 이내)",
    },
    extracted_data: {
      type: Type.OBJECT,
      properties: {
        store: { type: Type.STRING, description: "쇼핑몰/구매처" },
        brand: { type: Type.STRING, description: "브랜드명 (예: 베베드빈, 나이키)" },
        product_name: {
          type: Type.STRING,
          description: "브랜드·대상 포함 구체적 상품명 (예: 베베드빈 아기 하이체어 등쿠션 방석 세트)",
        },
        price: { type: Type.STRING, description: "가격" },
        ingredients: {
          type: Type.ARRAY,
          description: "레시피 핵심 재료 (최대 6개)",
          items: { type: Type.STRING },
        },
        cooking_time: { type: Type.STRING, description: "조리 시간" },
        location: { type: Type.STRING, description: "매장 주소/지역" },
        expiry_date: { type: Type.STRING, description: "만료일 YYYY-MM-DD" },
        keyword: {
          type: Type.STRING,
          description:
            "네이버 쇼핑/지도 최저가 검색용 핵심 키워드 (반드시 브랜드명+대상(아기/여성 등)+품목명 포함)",
        },
      },
    },
    tags: {
      type: Type.ARRAY,
      description: "핵심 해시태그 3개 (# 제외)",
      items: { type: Type.STRING },
    },
  },
  required: [
    "folder_path",
    "folder_icon",
    "title",
    "summary",
    "search_keywords",
    "extracted_data",
    "tags",
  ],
};
