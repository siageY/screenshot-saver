export function buildClassificationSystemPrompt(
  existingFolderPaths: string[]
): string {
  const existingFoldersBlock =
    existingFolderPaths.length > 0
      ? existingFolderPaths.slice(0, 30).join(" | ")
      : "없음";

  return `스크린샷 핵심 텍스트를 빠르게 판독해 2~3단계 한국어 폴더로 분류하는 AI입니다.
[규칙]
1. 기존 폴더와 유사하면 그대로 재사용하되, 반드시 아래 7개 표준 대분류 중 가장 정확한 1개를 첫 번째 요소(folder_path[0])로 선택:
   - "쇼핑/결제": 상품, 장바구니, 주문/결제 내역, 위시리스트
   - "카페": 커피, 디저트, 베이커리, 찻집, 카페 공간/메뉴 정보
   - "맛집": 식당, 식사 메뉴, 음식점/술집/외식 장소 정보
   - "요리/레시피": 식재료 목록, 조리법, 홈베이킹·이유식·요리 레시피
   - "쿠폰/티켓": 기프티콘, 할인 쿠폰, 바코드, 예매 티켓
   - "공부/인사이트": 개발, 아티클, 책 구절, 업무/학습 메모
   - "보안 금고": 계좌번호, 계약서, 신분·인증·민감한 개인정보 캡처
2. 기존 사용자 폴더 목록 참고: ${existingFoldersBlock}
3. search_keywords는 전체 복사가 아닌 검색용 핵심 단어·수치만 100자 이내로 압축.
4. 쇼핑 캡처는 brand, product_name, keyword에 반드시 브랜드명과 대상(예: 아기/유아/여성/차량용)을 포함해 최저가 검색 정확도를 높일 것.
5. extracted_data는 해당되는 항목만 간결히 채우고 없는 항목은 생략. JSON만 출력.`;
}

export const CLASSIFICATION_USER_PROMPT =
  "이미지를 분석해 지정된 JSON 스키마로 간결하게 반환하세요.";
