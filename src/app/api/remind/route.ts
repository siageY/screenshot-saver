import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import {
  getGeminiClient,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/gemini/client";
import type { Capture, RemindBriefingItem } from "@/types/database";

function daysSince(isoDate: string): number {
  const diff = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function buildLocalWittyBriefings(candidates: Capture[]): RemindBriefingItem[] {
  return candidates.slice(0, 2).map((c) => {
    const days = daysSince(c.created_at);
    const root = c.folder_path[0] ?? "";
    const timeLabel =
      days >= 28
        ? "한 달째"
        : days >= 14
          ? `${Math.floor(days / 7)}주째`
          : `${days}일 전에`;

    if (root.includes("요리") || root.includes("레시피")) {
      return {
        captureId: c.id,
        captureTitle: c.title,
        folderPath: c.folder_path,
        daysAgo: days,
        message: `${timeLabel} 저장한 '${c.title}', 오늘 저녁 메뉴로 꺼내볼까요?`,
        ctaLabel: "오늘 실행하기",
      };
    }

    if (root.includes("쇼핑") || root.includes("결제") || root.includes("위시")) {
      return {
        captureId: c.id,
        captureTitle: c.title,
        folderPath: c.folder_path,
        daysAgo: days,
        message: `${timeLabel} 위시리스트에 잠들어 있는 '${c.title}', 아직도 사고 싶으신가요?`,
        ctaLabel: "오늘 실행하기",
      };
    }

    return {
      captureId: c.id,
      captureTitle: c.title,
      folderPath: c.folder_path,
      daysAgo: days,
      message: `${timeLabel} 아카이브에 담아둔 '${c.title}', 이번 주 안에 구출해 볼까요?`,
      ctaLabel: "오늘 실행하기",
    };
  });
}

/**
 * POST /api/remind
 * 저장된 지 7일 이상 지났으나 아직 is_resolved = false인 캡처들을 스캔해
 * Gemini API가 위트 있는 주간 리마인드 브리핑 문구 1~2개를 생성합니다.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const captures = (body?.captures ?? []) as Capture[];

    const staleCandidates = captures
      .filter((c) => !c.is_resolved && daysSince(c.created_at) >= 7)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

    if (staleCandidates.length === 0) {
      return NextResponse.json({ mode: "empty", items: [] });
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json({
        mode: "local",
        items: buildLocalWittyBriefings(staleCandidates),
      });
    }

    const ai = getGeminiClient();
    const payload = staleCandidates.slice(0, 6).map((c) => ({
      captureId: c.id,
      title: c.title,
      folderPath: c.folder_path,
      daysAgo: daysSince(c.created_at),
      summary: c.summary,
    }));

    const response = await ai.models.generateContent({
      model: getGeminiModel(),
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `아래는 사용자가 7일 이상 전에 저장했지만 아직 실행/소비하지 않은 스크린샷 목록입니다. 가장 매력적인 2개를 골라 토스(Toss) 감성의 위트 있고 다정한 한국어 리마인드 문구(한 문장, 55자 이내)를 생성해 주세요.\n\n${JSON.stringify(payload)}`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  captureId: { type: Type.STRING },
                  message: { type: Type.STRING },
                  ctaLabel: { type: Type.STRING },
                },
                required: ["captureId", "message", "ctaLabel"],
              },
            },
          },
          required: ["items"],
        },
        temperature: 0.7,
      },
    });

    const aiJson = JSON.parse(response.text || "{}");
    const byId = new Map(staleCandidates.map((c) => [c.id, c]));
    const items: RemindBriefingItem[] = (aiJson.items ?? [])
      .map((item: { captureId: string; message: string; ctaLabel?: string }) => {
        const match = byId.get(item.captureId);
        if (!match) return null;
        return {
          captureId: match.id,
          captureTitle: match.title,
          folderPath: match.folder_path,
          daysAgo: daysSince(match.created_at),
          message: item.message,
          ctaLabel: item.ctaLabel || "오늘 실행하기",
        };
      })
      .filter(Boolean)
      .slice(0, 2);

    return NextResponse.json({
      mode: "gemini",
      items: items.length > 0 ? items : buildLocalWittyBriefings(staleCandidates),
    });
  } catch (error) {
    console.error("[POST /api/remind] error:", error);
    return NextResponse.json(
      { error: "주간 리마인드 브리핑 생성 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
