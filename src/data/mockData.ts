import type { Capture, Folder, PendingCapture } from "@/types/database";

const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

export function createPosterDataUri(
  bgStart: string,
  bgEnd: string,
  emoji: string,
  eyebrow: string,
  headline: string,
  subline: string,
  isBarcode = false
): string {
  const barcodeBlock = isBarcode
    ? `<g transform="translate(80, 310)">
        <rect x="0" y="0" width="240" height="72" rx="12" fill="#FFFFFF" />
        <g fill="#0B0D11" transform="translate(18, 12)">
          <rect x="0" width="4" height="36" />
          <rect x="7" width="2" height="36" />
          <rect x="13" width="6" height="36" />
          <rect x="22" width="2" height="36" />
          <rect x="28" width="5" height="36" />
          <rect x="37" width="3" height="36" />
          <rect x="44" width="6" height="36" />
          <rect x="54" width="2" height="36" />
          <rect x="60" width="4" height="36" />
          <rect x="68" width="7" height="36" />
          <rect x="79" width="2" height="36" />
          <rect x="85" width="5" height="36" />
          <rect x="94" width="3" height="36" />
          <rect x="102" width="6" height="36" />
          <rect x="112" width="2" height="36" />
          <rect x="118" width="5" height="36" />
          <rect x="127" width="4" height="36" />
          <rect x="135" width="2" height="36" />
          <rect x="141" width="6" height="36" />
          <rect x="151" width="3" height="36" />
          <rect x="158" width="5" height="36" />
          <rect x="167" width="2" height="36" />
          <rect x="173" width="6" height="36" />
          <rect x="183" width="3" height="36" />
          <rect x="190" width="6" height="36" />
          <rect x="200" width="4" height="36" />
        </g>
        <text x="120" y="62" text-anchor="middle" font-family="monospace" font-size="11" fill="#334155">9204 8812 3490 1128</text>
      </g>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="460" viewBox="0 0 400 460">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="400" height="460" fill="url(#g)" />
    <circle cx="340" cy="70" r="95" fill="rgba(255,255,255,0.08)" />
    <circle cx="50" cy="400" r="110" fill="rgba(255,255,255,0.06)" />
    <rect x="32" y="34" width="144" height="28" rx="14" fill="rgba(255,255,255,0.16)" />
    <text x="104" y="53" text-anchor="middle" font-family="-apple-system, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF">${eyebrow}</text>
    <text x="40" y="156" font-size="56">${emoji}</text>
    <text x="40" y="218" font-family="-apple-system, sans-serif" font-size="23" font-weight="700" fill="#FFFFFF">${headline}</text>
    <text x="40" y="254" font-family="-apple-system, sans-serif" font-size="14" fill="rgba(255,255,255,0.82)">${subline}</text>
    ${barcodeBlock}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_MOCK_FOLDERS: Folder[] = [
  // Depth 1
  {
    id: "f-shop",
    user_id: DEMO_USER_ID,
    parent_id: null,
    name: "쇼핑/결제",
    depth: 1,
    icon: "💳",
    created_at: "2026-10-20T09:00:00Z",
  },
  {
    id: "f-recipe",
    user_id: DEMO_USER_ID,
    parent_id: null,
    name: "요리/레시피",
    depth: 1,
    icon: "🍳",
    created_at: "2026-10-20T09:05:00Z",
  },
  {
    id: "f-food",
    user_id: DEMO_USER_ID,
    parent_id: null,
    name: "맛집/카페",
    depth: 1,
    icon: "🍽️",
    created_at: "2026-10-21T09:00:00Z",
  },
  {
    id: "f-coupon",
    user_id: DEMO_USER_ID,
    parent_id: null,
    name: "쿠폰/티켓",
    depth: 1,
    icon: "🎟️",
    created_at: "2026-10-22T09:00:00Z",
  },
  {
    id: "f-study",
    user_id: DEMO_USER_ID,
    parent_id: null,
    name: "공부/인사이트",
    depth: 1,
    icon: "💡",
    created_at: "2026-10-23T09:00:00Z",
  },

  // Depth 2
  {
    id: "f-shop-fashion",
    user_id: DEMO_USER_ID,
    parent_id: "f-shop",
    name: "패션·잡화",
    depth: 2,
    icon: "👜",
    created_at: "2026-10-24T09:00:00Z",
  },
  {
    id: "f-shop-daily",
    user_id: DEMO_USER_ID,
    parent_id: "f-shop",
    name: "생필품",
    depth: 2,
    icon: "🧻",
    created_at: "2026-10-24T10:00:00Z",
  },
  {
    id: "f-recipe-korean",
    user_id: DEMO_USER_ID,
    parent_id: "f-recipe",
    name: "한식",
    depth: 2,
    icon: "🍲",
    created_at: "2026-10-24T11:00:00Z",
  },
  {
    id: "f-food-ilsan",
    user_id: DEMO_USER_ID,
    parent_id: "f-food",
    name: "일산동구",
    depth: 2,
    icon: "📍",
    created_at: "2026-10-25T09:00:00Z",
  },
  {
    id: "f-coupon-sbux",
    user_id: DEMO_USER_ID,
    parent_id: "f-coupon",
    name: "스타벅스",
    depth: 2,
    icon: "☕",
    created_at: "2026-10-26T09:00:00Z",
  },
  {
    id: "f-study-ai",
    user_id: DEMO_USER_ID,
    parent_id: "f-study",
    name: "AI·개발",
    depth: 2,
    icon: "⚡",
    created_at: "2026-10-27T09:00:00Z",
  },

  // Depth 3
  {
    id: "f-shop-fashion-bag",
    user_id: DEMO_USER_ID,
    parent_id: "f-shop-fashion",
    name: "가방",
    depth: 3,
    icon: "🎒",
    created_at: "2026-10-28T09:00:00Z",
  },
  {
    id: "f-shop-daily-coupang",
    user_id: DEMO_USER_ID,
    parent_id: "f-shop-daily",
    name: "쿠팡·물티슈",
    depth: 3,
    icon: "🛒",
    created_at: "2026-10-29T09:00:00Z",
  },
  {
    id: "f-recipe-korean-soup",
    user_id: DEMO_USER_ID,
    parent_id: "f-recipe-korean",
    name: "소고기 무국",
    depth: 3,
    icon: "🥣",
    created_at: "2026-11-24T09:00:00Z",
  },
  {
    id: "f-recipe-korean-egg",
    user_id: DEMO_USER_ID,
    parent_id: "f-recipe-korean",
    name: "간장계란밥",
    depth: 3,
    icon: "🍳",
    created_at: "2026-11-29T09:00:00Z",
  },
  {
    id: "f-food-ilsan-pasta",
    user_id: DEMO_USER_ID,
    parent_id: "f-food-ilsan",
    name: "양식·파스타",
    depth: 3,
    icon: "🍝",
    created_at: "2026-11-30T09:00:00Z",
  },
  {
    id: "f-coupon-sbux-dec",
    user_id: DEMO_USER_ID,
    parent_id: "f-coupon-sbux",
    name: "2026년 12월",
    depth: 3,
    icon: "🗓️",
    created_at: "2026-12-01T09:00:00Z",
  },
  {
    id: "f-study-ai-rag",
    user_id: DEMO_USER_ID,
    parent_id: "f-study-ai",
    name: "RAG·DB설계",
    depth: 3,
    icon: "🧠",
    created_at: "2026-12-02T09:00:00Z",
  },
];

export const INITIAL_MOCK_CAPTURES: Capture[] = [
  {
    id: "c-recipe-egg",
    user_id: DEMO_USER_ID,
    folder_id: "f-recipe-korean-egg",
    image_url: createPosterDataUri(
      "#7C2D12",
      "#431407",
      "🍳",
      "RECIPE OCR",
      "대파 기름 간장계란밥",
      "대파 1/2대 · 진간장 1.5T · 반숙 계란 2알"
    ),
    image_hash: "demo-hash-egg-rice",
    folder_path: ["요리/레시피", "한식", "간장계란밥"],
    title: "5분 완성 대파 기름 간장계란밥 황금 레시피",
    summary:
      "식용유에 송송 썬 대파를 먼저 볶아 파기름을 낸 뒤 진간장과 굴소스를 살짝 태우듯 볶아 감칠맛을 극대화한 5분 한 그릇 레시피.",
    ocr_full_text:
      "초간단 대파 기름 간장계란밥 레시피 | 재료: 따뜻한 밥 1공기, 대파 1/2대, 계란 2개, 진간장 1.5큰술, 굴소스 0.5큰술, 참기름 1큰술, 통깨 | 1. 팬에 기름을 두르고 대파를 볶아 파기름을 낸다. 2. 계란을 반숙으로 굽고 진간장을 팬 가장자리에 둘러 향을 낸다.",
    extracted_data: {
      cooking_time: "5분",
      ingredients: [
        "대파 1/2대",
        "계란 2개",
        "진간장 1.5T",
        "굴소스 0.5T",
        "참기름 1T",
        "밥 1공기",
      ],
      cooking_steps: [
        "팬에 식용유를 두르고 송송 썬 대파를 중불에 볶아 파기름을 낸다.",
        "계란 2개를 깨 넣어 반숙 프라이로 익힌다.",
        "팬 가장자리에 진간장 1.5T와 굴소스 0.5T를 살짝 끓여 밥 위에 올린다.",
      ],
      keyword: "대파 간장계란밥 레시피",
    },
    tags: ["간장계란밥", "대파레시피", "5분요리", "자취요리"],
    is_resolved: false,
    gallery_cleaned: false,
    last_reminded_at: null,
    created_at: "2026-12-03T19:20:00Z",
  },
  {
    id: "c-shop-wipes",
    user_id: DEMO_USER_ID,
    folder_id: "f-shop-daily-coupang",
    image_url: createPosterDataUri(
      "#0F172A",
      "#1E3A8A",
      "🧻",
      "COUPANG CART",
      "쿠팡 도톰한 아기 물티슈",
      "75gsm 캡형 10팩 · 로켓배송 23,900원"
    ),
    image_hash: "demo-hash-coupang-wipes",
    folder_path: ["쇼핑/결제", "생필품", "쿠팡·물티슈"],
    title: "쿠팡 베베숲 도톰한 캡형 물티슈 10팩 (23,900원)",
    summary:
      "쿠팡 로켓배송 2만 원대 가성비 도톰한 75gsm 엠보싱 물티슈 10팩. 와우회원 무료배송 및 정기배송 시 5% 추가 할인 가능.",
    ocr_full_text:
      "쿠팡 로켓배송 | 베베숲 센시티브 도톰한 아기 물티슈 캡형 70매 x 10팩 | 판매가 23,900원 (10매당 341원) | 피부자극 테스트 완료 | 내일(금) 새벽 7시 전 도착 보장",
    extracted_data: {
      product_name: "베베숲 센시티브 도톰한 물티슈 캡형 70매 x 10팩",
      store: "쿠팡",
      merchant: "쿠팡",
      price: "23,900원",
      brand: "베베숲",
      keyword: "쿠팡 도톰한 물티슈 10팩",
    },
    tags: ["쿠팡", "물티슈", "생필품", "2만원대"],
    is_resolved: false,
    gallery_cleaned: false,
    last_reminded_at: null,
    created_at: "2026-12-02T14:10:00Z",
  },
  {
    id: "c-recipe-soup",
    user_id: DEMO_USER_ID,
    folder_id: "f-recipe-korean-soup",
    image_url: createPosterDataUri(
      "#3F2E21",
      "#78350F",
      "🥣",
      "WEEKLY REMIND",
      "맑은 소고기 무국 레시피",
      "양지 300g · 무 1/3개 · 국간장 2T · 25분"
    ),
    image_hash: "demo-hash-beef-soup",
    folder_path: ["요리/레시피", "한식", "소고기 무국"],
    title: "깊은 국물 소고기 무국 황금 레시피",
    summary:
      "소고기 양지와 나박 썬 무를 참기름에 달달 볶다가 쌀뜨물을 부어 끓이는 맑은 소고기 무국. 9일 전에 저장해 둔 저녁 국물 메뉴.",
    ocr_full_text:
      "백종원 스타일 소고기 무국 레시피 | 소고기 양지 300g, 무 1/3개, 대파 1대, 다진마늘 1T, 국간장 2T, 참치액 1T, 참기름 1.5T | 참기름에 고기와 무를 5분 볶고 물 1.5L를 부어 20분 푹 끓인다.",
    extracted_data: {
      cooking_time: "25분",
      ingredients: [
        "소고기 양지 300g",
        "무 1/3개",
        "대파 1대",
        "다진마늘 1T",
        "국간장 2T",
        "참치액 1T",
      ],
      cooking_steps: [
        "참기름에 양지와 나박 썬 무를 5분간 볶는다.",
        "물 1.5L를 붓고 끓어오르면 거품을 걷어낸다.",
        "국간장 2T, 참치액 1T, 다진마늘 1T, 대파를 넣고 15분 더 끓인다.",
      ],
      keyword: "소고기 무국 레시피",
    },
    tags: ["소고기무국", "국물요리", "한식레시피"],
    is_resolved: false,
    gallery_cleaned: true,
    last_reminded_at: null,
    created_at: "2026-11-25T10:00:00Z", // 9일 전 -> 주간 리마인드 대상!
  },
  {
    id: "c-shop-bag",
    user_id: DEMO_USER_ID,
    folder_id: "f-shop-fashion-bag",
    image_url: createPosterDataUri(
      "#18181B",
      "#3F3F46",
      "🎒",
      "WISHLIST 32D",
      "미니멀 레더 크로스백",
      "천연 소가죽 블랙 · 148,000원"
    ),
    image_hash: "demo-hash-leather-bag",
    folder_path: ["쇼핑/결제", "패션·잡화", "가방"],
    title: "미니멀 레더 크로스백 블랙",
    summary:
      "출근룩과 데일리룩 모두 어울리는 미니멀 소가죽 크로스백. 한 달 전에 저장해 둔 위시리스트 아이템.",
    ocr_full_text:
      "29CM 위시리스트 | 미니멀 레더 크로스백 블랙 | 천연 소가죽 | 정가 168,000원 -> 할인가 148,000원 | 스트랩 길이 조절 가능",
    extracted_data: {
      product_name: "미니멀 레더 크로스백 블랙",
      store: "29CM",
      merchant: "29CM",
      price: "148,000원",
      keyword: "미니멀 레더 크로스백 블랙",
    },
    tags: ["가방", "위시리스트", "크로스백", "29CM"],
    is_resolved: false,
    gallery_cleaned: false,
    last_reminded_at: null,
    created_at: "2026-11-02T08:15:00Z", // 32일 전 -> 주간 리마인드 대상!
  },
  {
    id: "c-coupon-1",
    user_id: DEMO_USER_ID,
    folder_id: "f-coupon-sbux-dec",
    image_url: createPosterDataUri(
      "#064E3B",
      "#0F172A",
      "☕",
      "GIFTICON",
      "스타벅스 아메리카노 T",
      "유효기간 2026-12-10 까지 사용 가능",
      true
    ),
    image_hash: "demo-hash-sbux-coupon",
    folder_path: ["쿠폰/티켓", "스타벅스", "2026년 12월"],
    title: "스타벅스 아이스 아메리카노 T 기프티콘",
    summary:
      "카카오톡 선물하기로 받은 스타벅스 아메리카노 Tall 1잔 교환권. 만료일이 일주일 이내로 임박했습니다.",
    ocr_full_text:
      "스타벅스 아이스 카페 아메리카노 T | 유효기간 2026.12.10 | 교환처: 스타벅스 전 매장 | 바코드 번호 9204 8812 3490 1128",
    extracted_data: {
      location: "스타벅스 전 매장",
      price: "4,500원",
      expiry_date: "2026-12-10",
      keyword: "스타벅스 아메리카노",
      barcode_number: "9204 8812 3490 1128",
      brand: "스타벅스",
    },
    tags: ["스타벅스", "기프티콘", "만료임박"],
    is_resolved: false,
    gallery_cleaned: true,
    last_reminded_at: null,
    created_at: "2026-12-03T11:30:00Z",
  },
  {
    id: "c-study-1",
    user_id: DEMO_USER_ID,
    folder_id: "f-study-ai-rag",
    image_url: createPosterDataUri(
      "#172554",
      "#1E1B4B",
      "🧠",
      "TECH INSIGHT",
      "Supabase pgvector & RLS",
      "HNSW 코사인 인덱스 + (select auth.uid()) 캐싱"
    ),
    image_hash: "demo-hash-pgvector",
    folder_path: ["공부/인사이트", "AI·개발", "RAG·DB설계"],
    title: "Supabase pgvector HNSW 인덱스 및 RLS 최적화",
    summary:
      "pgvector HNSW 인덱스로 자연어 의미 검색 속도를 높이고, RLS 정책에 (select auth.uid())를 적용해 쿼리당 1회만 평가되도록 최적화하는 패턴.",
    ocr_full_text:
      "create extension if not exists vector; create index on captures using hnsw (embedding vector_cosine_ops); RLS: using ((select auth.uid()) = user_id);",
    extracted_data: {
      keyword: "Supabase pgvector HNSW RLS optimization",
    },
    tags: ["Supabase", "pgvector", "PostgreSQL", "RLS"],
    is_resolved: true,
    gallery_cleaned: true,
    last_reminded_at: null,
    created_at: "2026-12-01T19:45:00Z",
  },
];

export const INITIAL_DEMO_PENDING_CAPTURES: PendingCapture[] = [
  {
    id: "demo-pending-1",
    source: "ios_shortcut",
    fileName: "IMG_4821_쿠팡_에어프라이어_결제.png",
    mimeType: "image/png",
    previewUrl: createPosterDataUri(
      "#0F172A",
      "#1D4ED8",
      "🛒",
      "COUPANG ORDER",
      "쿠팡 로켓배송 주문",
      "스텐 에어프라이어 6L · 79,900원"
    ),
    createdAt: "2026-12-04T04:10:00Z",
    status: "pending",
  },
  {
    id: "demo-pending-2",
    source: "ios_shortcut",
    fileName: "IMG_4822_소금빵_베이킹_레시피.png",
    mimeType: "image/png",
    previewUrl: createPosterDataUri(
      "#451A03",
      "#92400E",
      "🥐",
      "BAKING RECIPE",
      "겉바속촉 소금빵 레시피",
      "강력분 250g · 가염버터 60g · 200도 14분"
    ),
    createdAt: "2026-12-04T04:05:00Z",
    status: "pending",
  },
  {
    id: "demo-pending-3",
    source: "demo",
    fileName: "IMG_4823_대파_간장계란밥_중복테스트.png",
    mimeType: "image/png",
    previewUrl: createPosterDataUri(
      "#7C2D12",
      "#431407",
      "🍳",
      "DUPLICATE TEST",
      "대파 기름 간장계란밥",
      "중복 감지(85%+) 테스트용 캡처"
    ),
    createdAt: "2026-12-04T03:58:00Z",
    status: "pending",
  },
];
