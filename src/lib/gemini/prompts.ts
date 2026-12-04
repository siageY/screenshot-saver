export function buildClassificationSystemPrompt(
  existingFolderPaths: string[]
): string {
  const existingFoldersBlock =
    existingFolderPaths.length > 0
      ? existingFolderPaths.slice(0, 30).join(" | ")
      : "없음";

  return `스크린샷 핵심 텍스트를 빠르게 판독해 2~3단계 한국어 폴더로 분류하는 AI입니다.
[규칙]
1. 기존 폴더와 유사하면 그대로 재사용: ${existingFoldersBlock}
2. 표준 대분류: 쇼핑/결제, 요리/레시피, 맛집/카페, 쿠폰/티켓, 공부/인사이트
3. search_keywords는 전체 복사가 아닌 검색용 핵심 단어·수치만 100자 이내로 압축.
4. 쇼핑 캡처는 brand, product_name, keyword에 반드시 브랜드명과 대상(예: 아기/유아/남성/차량용)을 포함해 최저가 검색 정확도를 높일 것.
5. extracted_data는 해당되는 항목만 간결히 채우고 없는 항목은 생략. JSON만 출력.`;
}

export const CLASSIFICATION_USER_PROMPT =
  "이미지를 분석해 지정된 JSON 스키마로 간결하게 반환하세요.";
