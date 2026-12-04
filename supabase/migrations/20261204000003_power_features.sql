-- ============================================================================
-- 스크린샷세이버 — Migration 003: pgvector, 중복 감지, 초정밀 OCR, 갤러리 다이어트, 주간 리마인드
-- ============================================================================

-- 1. pgvector 확장 활성화 (의미 기반 임베딩 검색 지원)
create extension if not exists vector;

-- 2. captures 테이블 확장 컬럼 추가
alter table public.captures
  add column if not exists image_hash text,
  add column if not exists ocr_full_text text not null default '',
  add column if not exists gallery_cleaned boolean not null default false,
  add column if not exists last_reminded_at timestamptz,
  add column if not exists embedding vector(768);

-- 3. 인덱스 최적화
-- 중복 이미지 해시 고속 조회
create index if not exists captures_user_image_hash_idx
  on public.captures (user_id, image_hash)
  where image_hash is not null;

-- 갤러리 원본 미삭제(다이어트 대상) 항목 고속 조회
create index if not exists captures_user_gallery_uncleaned_idx
  on public.captures (user_id, created_at desc)
  where gallery_cleaned = false;

-- 주간 리마인드 브리핑 대상(미완료 + 7일 경과) 고속 조회
create index if not exists captures_user_remind_candidates_idx
  on public.captures (user_id, created_at asc)
  where is_resolved = false;

-- pgvector HNSW 코사인 유사도 인덱스
create index if not exists captures_embedding_hnsw_idx
  on public.captures
  using hnsw (embedding vector_cosine_ops);
