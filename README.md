# 스크린샷세이버 (Screenshot Saver)

스마트폰 갤러리에 방치된 스크린샷을 업로드하면 멀티모달 AI(Gemini)가 내용을 분석해 **대분류 → 중분류 → 세부 폴더**로 자동 계층화하고, 핵심 요약과 카테고리별 원클릭 액션 버튼을 제공하는 지능형 스크린샷 아카이브 웹앱입니다.

## 주요 기능

- **AI 자동 계층 폴더화**: 기존 사용자의 폴더 트리를 참고해 2~3단계 깊이의 폴더 경로(`folder_path`)를 자동 추론 및 Upsert
- **Toss & Apple 미니멀 UI**: 다크 모드 기본 + 라이트 모드 토글, 모바일 퍼스트 2열 매거진 카드 그리드
- **듀얼 뷰 탐색**: Mac Finder/Notion 스타일 `[폴더 트리 뷰]` (아코디언 + 브레드크럼 + 캡처 개수 뱃지) 및 `[전체 타임라인 뷰]`
- **카테고리별 원클릭 스마트 액션**:
  - 맛집/카페 → 네이버 지도에서 위치 보기
  - 쇼핑/위시 → 네이버 쇼핑 최저가 검색
  - 쿠폰/티켓 → 바코드 크게 보기 + D-Day 뱃지
  - 공부/인사이트 → 요약 텍스트 원클릭 복사
- **데모 모드 내장**: Supabase/Gemini 키를 설정하기 전에도 즉시 UI/UX와 업로드 플로우를 체험할 수 있습니다.

## 문서

- [서비스 기획안 (PRD)](./docs/PRD.md)
- [시스템 아키텍처 & 폴더 구조](./docs/ARCHITECTURE.md)

## 시작하기

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env.example`을 복사해 `.env.local`을 생성하고 키를 입력합니다.
```bash
cp .env.example .env.local
```

### 3. Supabase 데이터베이스 마이그레이션
`supabase/migrations/20261204000001_initial_schema.sql` 파일을 Supabase SQL Editor에서 실행하거나 Supabase CLI로 적용합니다.
```bash
supabase db push
```

### 4. 개발 서버 실행
```bash
npm run dev
```
브라우저에서 `http://localhost:3000`으로 접속합니다.
