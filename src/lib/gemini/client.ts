import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

const DEPRECATED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.0-flash"]);

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY 환경 변수가 설정되지 않았습니다.");
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }

  return cachedClient;
}

export function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (!configured || DEPRECATED_MODELS.has(configured)) {
    return "gemini-flash-latest";
  }
  return configured;
}
