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
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("AI 응답 JSON 파싱에 실패했습니다. 다시 시도해 주세요.");
  }
}

export async function analyzeScreenshotWithGemini({
  imageBuffer,
  mimeType,
  existingFolderPaths,
}: AnalyzeScreenshotInput): Promise<GeminiAnalysisResult> {
  const ai = getGeminiClient();
  const primaryModel = getGeminiModel();
  const candidateModels = Array.from(
    new Set([primaryModel, "gemini-flash-latest", "gemini-3.5-flash"])
  );

  const callModel = async (model: string) => {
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
        maxOutputTokens: 2048,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Gemini API로부터 빈 응답을 받았습니다.");
    }

    const parsedJson = parseJsonSafely(rawText);
    return geminiAnalysisZodSchema.parse(parsedJson);
  };

  let lastError: unknown;
  for (const model of candidateModels) {
    try {
      return await callModel(model);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Gemini 이미지 분석에 실패했습니다.");
}
