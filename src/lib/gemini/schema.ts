import { Type, type Schema } from "@google/genai";
import { z } from "zod";

export const extractedDataSchema = z.object({
  location: z.string().default(""),
  price: z.string().default(""),
  expiry_date: z.string().default(""),
  keyword: z.string().default(""),
  raw_text: z.string().default(""),
  product_name: z.string().default(""),
  store: z.string().default(""),
  merchant: z.string().default(""),
  order_number: z.string().default(""),
  brand: z.string().default(""),
  ingredients: z.array(z.string().trim().min(1)).default([]),
  cooking_time: z.string().default(""),
  cooking_steps: z.array(z.string().trim().min(1)).default([]),
});

export const geminiAnalysisZodSchema = z.object({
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
  ocr_full_text: z.string().trim().default(""),
  extracted_data: extractedDataSchema,
  tags: z.array(z.string().trim().min(1)).max(8).default([]),
});

export const geminiResponseJsonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    folder_path: {
      type: Type.ARRAY,
      description:
        "2~3단계 계층형 폴더 경로 배열 (예: ['쇼핑/결제', '생필품', '쿠팡'], ['요리/레시피', '한식', '간장계란밥'])",
      items: { type: Type.STRING },
      minItems: "2",
      maxItems: "3",
    },
    folder_icon: {
      type: Type.STRING,
      description: "폴더 성격에 가장 잘 어울리는 이모지 1개",
    },
    title: {
      type: Type.STRING,
      description: "스크린샷의 핵심을 찌르는 직관적인 한국어 한 줄 제목 (30자 이내)",
    },
    summary: {
      type: Type.STRING,
      description:
        "핵심 내용을 2~3줄 이내로 압축한 한국어 요약 (쇼핑은 금액·구매처 중심, 레시피는 핵심 재료·조리 포인트 중심)",
    },
    ocr_full_text: {
      type: Type.STRING,
      description:
        "이미지 내부에서 OCR로 추출한 전체 원본 텍스트 (초정밀 검색 및 중복 감지에 사용됨)",
    },
    extracted_data: {
      type: Type.OBJECT,
      properties: {
        product_name: {
          type: Type.STRING,
          description: "쇼핑/결제 스크린샷의 상품명 (없으면 빈 문자열)",
        },
        store: {
          type: Type.STRING,
          description: "쇼핑몰/구매처/결제처 (예: 쿠팡, 무신사, 네이버페이)",
        },
        merchant: {
          type: Type.STRING,
          description: "결제처 또는 매장명",
        },
        order_number: {
          type: Type.STRING,
          description: "주문번호 또는 예약번호 (없으면 빈 문자열)",
        },
        price: {
          type: Type.STRING,
          description: "가격 또는 결제 금액 (예: '24,900원', 없으면 빈 문자열)",
        },
        brand: {
          type: Type.STRING,
          description: "브랜드명 (없으면 빈 문자열)",
        },
        ingredients: {
          type: Type.ARRAY,
          description: "요리/레시피 스크린샷에서 추출한 핵심 식재료 배열",
          items: { type: Type.STRING },
        },
        cooking_time: {
          type: Type.STRING,
          description: "예상 조리 시간 (예: '15분', 없으면 빈 문자열)",
        },
        cooking_steps: {
          type: Type.ARRAY,
          description: "요리/레시피의 핵심 조리 순서 배열 (최대 5단계)",
          items: { type: Type.STRING },
        },
        location: {
          type: Type.STRING,
          description: "매장 주소, 지역명 또는 장소명 (없으면 빈 문자열)",
        },
        expiry_date: {
          type: Type.STRING,
          description: "쿠폰/티켓/이벤트 만료일 YYYY-MM-DD 형식 (없으면 빈 문자열)",
        },
        keyword: {
          type: Type.STRING,
          description: "지도/쇼핑 검색에 바로 사용할 핵심 검색 키워드",
        },
      },
      required: [
        "product_name",
        "store",
        "merchant",
        "order_number",
        "price",
        "brand",
        "ingredients",
        "cooking_time",
        "cooking_steps",
        "location",
        "expiry_date",
        "keyword",
      ],
    },
    tags: {
      type: Type.ARRAY,
      description: "검색에 유용한 3~5개의 한국어 해시태그 (# 기호 제외)",
      items: { type: Type.STRING },
    },
  },
  required: [
    "folder_path",
    "folder_icon",
    "title",
    "summary",
    "ocr_full_text",
    "extracted_data",
    "tags",
  ],
};
