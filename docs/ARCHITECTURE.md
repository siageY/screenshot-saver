# 시스템 아키텍처 및 폴더 구조 가이드

## 1. 기술 스택

| 영역 | 기술 | 선정 이유 |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, TypeScript) | 풀스택 Route Handlers, 서버 컴포넌트, SEO 및 빠른 초기 렌더링 |
| **Styling** | Tailwind CSS + Lucide Icons | 모바일 퍼스트 반응형, 다크/라이트 CSS 변수 기반 디자인 토큰 |
| **Backend & DB** | Supabase (Auth, PostgreSQL, Storage) | 계층형 SQL 쿼리, 강력한 RLS 보안, 이미지 스토리지 통합 |
| **AI Engine** | Google Gemini API (`@google/genai`) | 멀티모달 이미지 이해 + Structured Output(JSON Schema) 보장 |
| **Validation** | Zod | AI 응답 및 API 요청/응답 런타임 스키마 검증 |

---

## 2. 디렉토리 및 폴더 구조

```text
스크린샷세이버/
├── docs/
│   ├── PRD.md                                  # 서비스 기획안 및 기능 명세
│   └── ARCHITECTURE.md                         # 아키텍처, 파이프라인, 폴더 구조 문서
├── supabase/
│   ├── config.toml                             # Supabase 로컬 CLI 설정
│   └── migrations/
│       └── 20261204000001_initial_schema.sql   # folders/captures 테이블, 인덱스, RLS, Storage 정책
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # 루트 레이아웃, 테마 프로바이더, 폰트
│   │   ├── globals.css                         # Toss/Apple 감성 다크·라이트 테마 토큰
│   │   ├── page.tsx                            # 메인 스크린샷 아카이브 페이지
│   │   ├── auth/
│   │   │   ├── login/page.tsx                  # 로그인 페이지 (Supabase Auth)
│   │   │   └── callback/route.ts               # OAuth 콜백 핸들러
│   │   └── api/
│   │       ├── analyze/route.ts                # POST: 이미지 업로드 + Gemini 분석 + 계층 폴더 Upsert
│   │       ├── folders/route.ts                # GET: 폴더 목록 조회 / POST: 폴더 수동 생성
│   │       └── captures/
│   │           ├── route.ts                    # GET: 캡처 검색/필터 조회
│   │           └── [id]/route.ts               # PATCH: 폴더 이동·구출 토글 / DELETE: 캡처 삭제
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx                      # 자연어 통합 검색창, 뷰 전환 탭, 테마 토글
│   │   │   └── FloatingUploadButton.tsx        # 하단 우측 플로팅 '+' 버튼
│   │   ├── folders/
│   │   │   ├── FolderTreeSidebar.tsx           # 아코디언 폴더 트리 + 캡처 수 뱃지
│   │   │   └── FolderBreadcrumb.tsx            # 계층 브레드크럼 네비게이션
│   │   ├── captures/
│   │   │   ├── CaptureMasonryGrid.tsx          # 2열 매거진 카드 그리드
│   │   │   ├── CaptureCard.tsx                 # 스크린샷 카드 (요약, 배지, D-Day, 구출 상태)
│   │   │   ├── CaptureDetailModal.tsx          # 상세 모달 (폴더 이동, 이미지 확대, 구출 토글)
│   │   │   └── SmartActionButtons.tsx          # 카테고리별 원클릭 스마트 액션 버튼
│   │   ├── upload/
│   │   │   └── UploadModal.tsx                 # 다중 드래그&드롭 업로드 및 일괄 AI 분류 모달
│   │   └── providers/
│   │       └── ThemeProvider.tsx               # 다크 모드 기본 + 라이트 모드 토글
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                       # 클라이언트 컴포넌트용 Supabase 인스턴스
│   │   │   ├── server.ts                       # 서버 컴포넌트/API용 Supabase 인스턴스
│   │   │   └── middleware.ts                   # Auth 세션 갱신 헬퍼
│   │   ├── gemini/
│   │   │   ├── client.ts                       # Gemini SDK 클라이언트
│   │   │   ├── prompts.ts                      # 기존 폴더 컨텍스트 주입 프롬프트 빌더
│   │   │   ├── schema.ts                       # Gemini JSON Response Schema & Zod 검증기
│   │   │   └── analyze.ts                      # 이미지 분석 실행 함수
│   │   ├── folders/
│   │   │   ├── tree.ts                         # Flat 폴더 → 트리 변환, 하위 ID 수집, 카운트 집계
│   │   │   └── upsert.ts                       # folder_path 배열 → DB 계층 폴더 Upsert
│   │   └── utils/
│   │       ├── cn.ts                           # 클래스명 병합 유틸
│   │       ├── dday.ts                         # 만료일 D-Day 계산 유틸
│   │       └── actions.ts                      # 네이버 지도/쇼핑 URL 생성 등 액션 헬퍼
│   ├── hooks/
│   │   └── useScreenshotArchive.ts             # 아카이브 상태/검색/필터/액션 통합 훅
│   ├── types/
│   │   ├── database.ts                         # DB 테이블 및 도메인 엔티티 타입
│   │   ├── ai.ts                               # Gemini 응답 타입
│   │   └── ui.ts                               # UI 뷰 모드 및 필터 타입
│   └── data/
│       └── mockData.ts                         # 로컬 미리보기 및 데모 모드용 샘플 데이터
├── .env.example                                # 환경 변수 템플릿
├── next.config.ts                              # Next.js 이미지/보안 설정
├── package.json
└── README.md
```

---

## 3. AI 자동 폴더 구조화 파이프라인 흐름

```text
[사용자 다중 이미지 업로드]
        │
        ▼
POST /api/analyze (multipart/form-data)
        │
        ├─ 1. 사용자 인증 확인 (Supabase Auth)
        ├─ 2. 기존 사용자 folders 테이블 조회 → 트리 경로 문자열 목록 생성
        ├─ 3. Supabase Storage (`screenshots/{user_id}/{uuid}.{ext}`)에 원본 업로드
        ├─ 4. Gemini API 호출 (이미지 + 기존 폴더 목록 + JSON Schema 강제)
        │       └─ 반환: { folder_path, folder_icon, title, summary, extracted_data, tags }
        ├─ 5. Zod 스키마 검증 및 folder_path 정규화 (최소 1단계 ~ 최대 3단계)
        ├─ 6. upsertFolderPath():
        │       depth 1 (parent_id = null) → 조회 또는 생성
        │       depth 2 (parent_id = d1.id) → 조회 또는 생성
        │       depth 3 (parent_id = d2.id) → 조회 또는 생성
        ├─ 7. captures 테이블 INSERT (folder_id = leafFolder.id)
        │
        ▼
[클라이언트에 생성된 capture + updated folders 반환 → 트리 및 그리드 즉시 반영]
```

---

## 4. API 엔드포인트 명세

| 메서드 | 경로 | 설명 |
| :--- | :--- | :--- |
| `POST` | `/api/analyze` | 이미지 업로드, SHA-256 중복 감지, Gemini 멀티모달 OCR 분석, 계층 폴더 Upsert 및 캡처 저장 |
| `GET / POST / DELETE` | `/api/ingest` | iOS 단축어 등 외부 자동화 미분류 스크린샷 웹훅 수신 및 상단 트레이 연동 |
| `POST` | `/api/search` | Gemini 기반 자연어 의도 확장 및 `ocr_full_text` 초정밀 의미 검색·하이라이트 랭킹 |
| `POST` | `/api/remind` | 7일 이상 지난 미완료(`is_resolved = false`) 캡처 대상 주간 리마인드 브리핑 생성 |
| `GET` | `/api/folders` | 현재 사용자의 전체 폴더 목록 조회 |
| `POST` | `/api/folders` | 사용자 수동 폴더 생성 (`parent_id`, `name`, `icon`) |
| `GET` | `/api/captures` | 캡처 목록 조회 (`q`, `folderId`, `resolved` 쿼리 필터 지원) |
| `PATCH` | `/api/captures/[id]` | 캡처의 폴더 이동(`folder_id`, `folder_path`) 또는 구출 완료(`is_resolved`) 토글 |
| `DELETE` | `/api/captures/[id]` | 캡처 레코드 및 Storage 이미지 삭제 |
