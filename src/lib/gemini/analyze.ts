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

export async function analyzeScreenshotWithGemini({
  imageBuffer,
  mimeType,
  existingFolderPaths,
}: AnalyzeScreenshotInput): Promise<GeminiAnalysisResult> {
  const ai = getGeminiClient();
  const model = getGeminiModel();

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
      maxOutputTokens: 512,
      // gemini-2.5-flash 고속 응답을 위해 불필요한 thinking 토큰 비활성화
      ...(model.includes("2.5-flash")
        ? { thinkingConfig: { thinkingBudget: 0 } }
        : {}),
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Gemini API로부터 빈 응답을 받았습니다.");
  }

  const parsedJson = JSON.parse(rawText);
  return geminiAnalysisZodSchema.parse(parsedJson);
}
