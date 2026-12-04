import type { GeminiAnalysisResult } from "@/types/ai";
import { getGeminiClient, getGeminiModel } from "./client";
import {
  buildClassificationSystemPrompt,
  CLASSIFICATION_USER_PROMPT,
} from "./prompts";
import {
  geminiAnalysisZodSchema,
  geminiResponseJsonSchema,
} from "./schema";

export interface AnalyzeScreenshotInput {
  imageBuffer: Buffer;
  mimeType: string;
  existingFolderPaths: string[];
}

function parseJsonSafely(rawText: string): unknown {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // 앞뒤 불필요한 텍스트가 섞였을 경우 첫 '{' ~ 마지막 '}' 추출 시도
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("AI 응답 JSON이 중간에 잘렸습니다. 다시 시도해 주세요.");
  }
}

export async function analyzeScreenshotWithGemini({
  imageBuffer,
  mimeType,
  existingFolderPaths,
}: AnalyzeScreenshotInput): Promise<GeminiAnalysisResult> {
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const callModel = async () => {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBuffer.toString("base64"),
              },
            },
            { text: CLASSIFICATION_USER_PROMPT },
          ],
        },
      ],
      config: {
        systemInstruction: buildClassificationSystemPrompt(existingFolderPaths),
        responseMimeType: "application/json",
        responseSchema: geminiResponseJsonSchema,
        temperature: 0.1,
        // 한국어 JSON + 모델별 thinking 토큰 여유를 위해 충분한 출력 토큰 확보
        maxOutputTokens: 2048,
        ...(model.includes("2.5-flash")
          ? { thinkingConfig: { thinkingBudget: 0 } }
          : {}),
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Gemini API로부터 빈 응답을 받았습니다.");
    }

    const parsedJson = parseJsonSafely(rawText);
    return geminiAnalysisZodSchema.parse(parsedJson);
  };

  // 일시적 JSON 파싱/네트워크 오류 시 1회 자동 재시도
  try {
    return await callModel();
  } catch {
    return await callModel();
  }
}
