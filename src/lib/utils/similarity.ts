import type { Capture, DuplicateMatch } from "@/types/database";

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildBigrams(text: string): Set<string> {
  const compact = normalizeText(text).replace(/\s+/g, "");
  const bigrams = new Set<string>();
  if (compact.length < 2) {
    if (compact) bigrams.add(compact);
    return bigrams;
  }
  for (let i = 0; i < compact.length - 1; i++) {
    bigrams.add(compact.slice(i, i + 2));
  }
  return bigrams;
}

/**
 * 한국어·영문 혼합 텍스트에 강한 2-gram Dice 계수 유사도 (0 ~ 1)
 */
export function computeTextSimilarity(a: string, b: string): number {
  const setA = buildBigrams(a);
  const setB = buildBigrams(b);

  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const gram of setA) {
    if (setB.has(gram)) intersection++;
  }

  return (2 * intersection) / (setA.size + setB.size);
}

/**
 * 텍스트 지문(Fingerprint) 생성: 이미지 해시가 없는 경우 OCR+제목 기반 경량 해시
 */
export function computeTextFingerprint(title: string, ocrFullText: string): string {
  const base = normalizeText(`${title} ${ocrFullText}`).slice(0, 180);
  let hash = 2166136261;
  for (let i = 0; i < base.length; i++) {
    hash ^= base.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fp-${(hash >>> 0).toString(16)}`;
}

/**
 * 기존 captures 목록과 비교하여 85% 이상 유사하거나 동일 해시인 중복 캡처를 탐지합니다.
 */
export function findDuplicateCapture(
  candidate: {
    title: string;
    ocr_full_text: string;
    image_hash?: string | null;
  },
  existingCaptures: Capture[],
  threshold = 0.85
): DuplicateMatch | null {
  let bestMatch: DuplicateMatch | null = null;

  for (const existing of existingCaptures) {
    if (
      candidate.image_hash &&
      existing.image_hash &&
      candidate.image_hash === existing.image_hash
    ) {
      return {
        existingCapture: existing,
        similarity: 1,
        reason: "hash",
      };
    }

    const titleSim = computeTextSimilarity(candidate.title, existing.title);
    const ocrSim = computeTextSimilarity(
      candidate.ocr_full_text,
      existing.ocr_full_text
    );
    const combinedSim = Math.max(
      titleSim,
      ocrSim,
      titleSim * 0.45 + ocrSim * 0.55
    );

    if (
      combinedSim >= threshold &&
      (!bestMatch || combinedSim > bestMatch.similarity)
    ) {
      bestMatch = {
        existingCapture: existing,
        similarity: Number(combinedSim.toFixed(2)),
        reason: "text_similarity",
      };
    }
  }

  return bestMatch;
}
