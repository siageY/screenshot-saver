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
    joined.includes("디저트")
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

export function buildNaverShoppingUrl(capture: Capture): string {
  const query =
    capture.extracted_data.product_name ||
    capture.extracted_data.keyword ||
    [capture.extracted_data.brand, capture.title].filter(Boolean).join(" ");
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
