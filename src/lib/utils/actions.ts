import type { Capture } from "@/types/database";
import type { CategoryKind } from "@/types/ui";

export function detectCategoryKind(folderPath: string[]): CategoryKind {
  const joined = folderPath.join(" ").toLowerCase();

  if (
    joined.includes("요리") ||
    joined.includes("레시피") ||
    joined.includes("베이킹") ||
    joined.includes("이유식") ||
    joined.includes("조리")
  ) {
    return "recipe";
  }

  if (
    joined.includes("맛집") ||
    joined.includes("카페") ||
    joined.includes("식당") ||
    joined.includes("브런치") ||
    joined.includes("디저트") ||
    joined.includes("커피") ||
    joined.includes("베이커리")
  ) {
    return "food";
  }

  if (
    joined.includes("쇼핑") ||
    joined.includes("결제") ||
    joined.includes("위시") ||
    joined.includes("패션") ||
    joined.includes("구매")
  ) {
    return "shopping";
  }

  if (
    joined.includes("쿠폰") ||
    joined.includes("티켓") ||
    joined.includes("기프티콘") ||
    joined.includes("바코드")
  ) {
    return "coupon";
  }

  if (
    joined.includes("공부") ||
    joined.includes("인사이트") ||
    joined.includes("개발") ||
    joined.includes("학습") ||
    joined.includes("아티클")
  ) {
    return "study";
  }

  return "general";
}

export function buildNaverMapUrl(capture: Capture): string {
  const query =
    capture.extracted_data.location ||
    capture.extracted_data.keyword ||
    capture.title;
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}

const CONTEXT_HINTS: { match: string[]; token: string }[] = [
  { match: ["육아", "아동", "유아", "아기", "베이비", "신생아", "이유식"], token: "아기" },
  { match: ["하이체어"], token: "하이체어" },
  { match: ["강아지", "반려견", "애견"], token: "강아지" },
  { match: ["고양이", "반려묘"], token: "고양이" },
  { match: ["차량", "자동차"], token: "차량용" },
  { match: ["캠핑"], token: "캠핑" },
];

export function buildNaverShoppingUrl(capture: Capture): string {
  const d = capture.extracted_data;
  const parts: string[] = [];

  const addIfMissing = (raw?: string) => {
    const cleaned = (raw ?? "")
      .replace(/[+]/g, " ")
      .replace(/\bset\b/gi, "세트")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return;
    const current = parts.join(" ").toLowerCase();
    if (!current.includes(cleaned.toLowerCase())) {
      parts.push(cleaned);
    }
  };

  // 1. 브랜드명 최우선 포함 (없으면 3단계 폴더명이 일반 쇼핑몰이 아닐 때 활용)
  const genericStores = new Set([
    "쿠팡",
    "네이버",
    "네이버 쇼핑",
    "무신사",
    "29cm",
    "지그재그",
    "올리브영",
    "카카오톡 선물하기",
  ]);
  const brand =
    d.brand?.trim() ||
    (capture.folder_path[2] &&
    !genericStores.has(capture.folder_path[2].trim().toLowerCase())
      ? capture.folder_path[2].trim()
      : "");
  addIfMissing(brand);

  // 2. 대상/카테고리 핵심 수식어 (예: 육아/아동 -> '아기', 하이체어 -> '하이체어')
  const contextCorpus = [
    ...capture.folder_path,
    ...capture.tags,
    capture.summary,
    capture.title,
  ]
    .join(" ")
    .toLowerCase();

  for (const hint of CONTEXT_HINTS) {
    if (hint.match.some((m) => contextCorpus.includes(m))) {
      addIfMissing(hint.token);
    }
  }

  // 3. 핵심 상품명 / AI 검색 키워드 / 제목 결합
  const coreProduct = d.product_name || d.keyword || capture.title;
  addIfMissing(coreProduct);

  const query = parts.join(" ").replace(/\s+/g, " ").trim() || capture.title;
  return `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(query)}`;
}

export function buildStudyCopyText(capture: Capture): string {
  const lines = [
    `[${capture.folder_path.join(" > ")}] ${capture.title}`,
    "",
    capture.summary,
  ];
  if (capture.tags.length > 0) {
    lines.push("", capture.tags.map((t) => `#${t}`).join(" "));
  }
  return lines.join("\n");
}

export function buildRecipeCopyText(capture: Capture): string {
  const lines = [`🍳 ${capture.title}`];
  if (capture.extracted_data.cooking_time) {
    lines.push(`⏱️ 조리 시간: ${capture.extracted_data.cooking_time}`);
  }
  if (capture.extracted_data.ingredients?.length) {
    lines.push(
      "",
      "[재료]",
      ...capture.extracted_data.ingredients.map((ing) => `- ${ing}`)
    );
  }
  if (capture.extracted_data.cooking_steps?.length) {
    lines.push(
      "",
      "[조리 순서]",
      ...capture.extracted_data.cooking_steps.map((step, i) => `${i + 1}. ${step}`)
    );
  }
  return lines.join("\n");
}
