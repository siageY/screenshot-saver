import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { z } from "zod";
import {
  getGeminiClient,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/gemini/client";
import type { Capture } from "@/types/database";

const searchRequestSchema = z.object({
  query: z.string().trim().min(1).max(200),
  captures: z.array(z.any()).default([]),
});

interface RankedSearchHit {
  captureId: string;
  score: number;
  matchedReason: string;
  matchedSnippet?: string;
}

function localIntentExpandAndScore(
  query: string,
  captures: Capture[]
): { expandedKeywords: string[]; hits: RankedSearchHit[] } {
  const stopWords = new Set([
    "에서",
    "으로",
    "하는",
    "있는",
    "들어가는",
    "찾아줘",
    "보여줘",
    "본",
    "것",
    "거",
    "좀",
    "원대",
    "관련",
  ]);

  const rawTokens = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 1 && !stopWords.has(t));

  // 가격대 자연어 보정 (예: "2만", "2만원대" -> "20,000", "21", "22", "23", "24", "25", "28", "29")
  const expanded = new Set<string>(rawTokens);
  const priceMatch = query.match(/(\d+)\s*만\s*원?/);
  const targetTenThousand = priceMatch ? Number(priceMatch[1]) : null;

  const hits: RankedSearchHit[] = [];

  for (const capture of captures) {
    const d = capture.extracted_data;
    const corpus = [
      capture.title,
      capture.summary,
      capture.ocr_full_text,
      ...capture.folder_path,
      ...capture.tags,
      d.store ?? "",
      d.merchant ?? "",
      d.product_name ?? "",
      d.price ?? "",
      d.location ?? "",
      d.keyword ?? "",
      ...(d.ingredients ?? []),
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    const matchedTerms: string[] = [];

    for (const token of expanded) {
      if (corpus.includes(token)) {
        score += capture.title.toLowerCase().includes(token) ? 3 : 2;
        if (capture.ocr_full_text.toLowerCase().includes(token)) score += 1.5;
        matchedTerms.push(token);
      }
    }

    // 가격대 범위 매칭 (예: "2만 원대" -> 20,000 ~ 29,999원)
    if (targetTenThousand !== null && d.price) {
      const numericPrice = Number(d.price.replace(/[^\d]/g, ""));
      if (
        numericPrice >= targetTenThousand * 10000 &&
        numericPrice < (targetTenThousand + 1) * 10000
      ) {
        score += 4;
        matchedTerms.push(`${targetTenThousand}만원대(${d.price})`);
      }
    }

    if (score > 0) {
      let matchedSnippet: string | undefined;
      const ocrLower = capture.ocr_full_text.toLowerCase();
      for (const term of matchedTerms) {
        const idx = ocrLower.indexOf(term.toLowerCase());
        if (idx !== -1) {
          const start = Math.max(0, idx - 18);
          const end = Math.min(capture.ocr_full_text.length, idx + 48);
          matchedSnippet =
            (start > 0 ? "…" : "") +
            capture.ocr_full_text.slice(start, end) +
            (end < capture.ocr_full_text.length ? "…" : "");
          break;
        }
      }

      hits.push({
        captureId: capture.id,
        score,
        matchedReason: `매칭 키워드: ${Array.from(new Set(matchedTerms)).slice(0, 4).join(", ")}`,
        matchedSnippet,
      });
    }
  }

  hits.sort((a, b) => b.score - a.score);
  return {
    expandedKeywords: Array.from(expanded),
    hits,
  };
}

/**
 * POST /api/search
 * 자연어 질문(예: "대파 들어가는 간장 레시피", "쿠팡에서 본 2만 원대 물티슈")의 의도를
 * Gemini API로 확장해 OCR 텍스트·구조화 데이터에서 가장 연관도 높은 캡처를 랭킹 반환합니다.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = searchRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "유효한 검색어(query)가 필요합니다." },
        { status: 400 }
      );
    }

    const { query } = parsed.data;
    const captures = parsed.data.captures as Capture[];

    if (!isGeminiConfigured() || captures.length === 0) {
      const local = localIntentExpandAndScore(query, captures);
      return NextResponse.json({
        mode: "local",
        query,
        expandedKeywords: local.expandedKeywords,
        hits: local.hits,
      });
    }

    const ai = getGeminiClient();
    const compactCatalog = captures.slice(0, 50).map((c) => ({
      id: c.id,
      title: c.title,
      folder_path: c.folder_path.join(" > "),
      summary: c.summary,
      ocr_full_text: c.ocr_full_text.slice(0, 260),
      price: c.extracted_data.price ?? "",
      store: c.extracted_data.store ?? c.extracted_data.merchant ?? "",
      ingredients: c.extracted_data.ingredients ?? [],
      tags: c.tags,
    }));

    const response = await ai.models.generateContent({
      model: getGeminiModel(),
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `사용자 검색 질의: "${query}"\n\n아래 스크린샷 아카이브 목록에서 질의 의도(식재료, 가격대, 쇼핑몰, OCR 텍스트 포함)와 가장 연관도가 높은 항목을 최대 10개 찾아 JSON으로 반환하세요.\n\n${JSON.stringify(compactCatalog)}`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            expandedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            hits: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  captureId: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  matchedReason: { type: Type.STRING },
                  matchedSnippet: { type: Type.STRING },
                },
                required: ["captureId", "score", "matchedReason"],
              },
            },
          },
          required: ["expandedKeywords", "hits"],
        },
        temperature: 0.1,
      },
    });

    const parsedAi = JSON.parse(response.text || "{}");
    return NextResponse.json({
      mode: "gemini",
      query,
      expandedKeywords: parsedAi.expandedKeywords ?? [],
      hits: parsedAi.hits ?? [],
    });
  } catch (error) {
    console.error("[POST /api/search] error:", error);
    return NextResponse.json(
      { error: "AI 의미 검색 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
