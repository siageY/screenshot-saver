-- ============================================================================
-- 스크린샷세이버 (Screenshot Saver) — Initial Database Schema
-- ============================================================================
-- 설계 원칙:
--   1. folders(계층 트리)와 captures(스크린샷 메타데이터) 분리 설계
--   2. 모든 테이블에 RLS 활성화 및 (select auth.uid()) 최적화 적용
--   3. 외래키·검색용 GIN·중복 방지 유니크 인덱스 구성
--   4. Supabase Storage 'screenshots' 버킷 및 사용자별 접근 정책 구성
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. folders 테이블: 1~3단계 계층형 폴더 구조 (self-referencing FK)
-- ----------------------------------------------------------------------------
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.folders(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  depth smallint not null check (depth between 1 and 3),
  icon text not null default '📁',
  created_at timestamptz not null default now(),

  -- depth 1은 반드시 parent_id가 null, depth 2~3은 반드시 parent_id가 존재해야 함
  constraint folders_depth_parent_consistency check (
    (depth = 1 and parent_id is null) or
    (depth > 1 and parent_id is not null)
  )
);

-- 동일 사용자·동일 상위 폴더 내 대소문자 무시 중복 폴더명 방지
create unique index if not exists folders_user_parent_lower_name_uidx
  on public.folders (
    user_id,
    coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid),
    lower(trim(name))
  );

-- 계층 탐색 및 사용자별 조회 최적화 인덱스
create index if not exists folders_user_id_depth_idx
  on public.folders (user_id, depth, created_at);

create index if not exists folders_parent_id_idx
  on public.folders (parent_id)
  where parent_id is not null;

-- ----------------------------------------------------------------------------
-- 2. captures 테이블: 스크린샷 원본 + AI 분석 결과 + 폴더 매핑
-- ----------------------------------------------------------------------------
create table if not exists public.captures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references public.folders(id) on delete set null,
  image_url text not null,
  folder_path text[] not null default '{}',
  title text not null,
  summary text not null default '',
  extracted_data jsonb not null default '{}'::jsonb,
  tags text[] not null default '{}',
  is_resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 타임라인 최신순 조회, 폴더별 조회, 미구출 필터링 인덱스
create index if not exists captures_user_created_at_idx
  on public.captures (user_id, created_at desc);

create index if not exists captures_user_folder_id_idx
  on public.captures (user_id, folder_id);

create index if not exists captures_user_unresolved_idx
  on public.captures (user_id, created_at desc)
  where is_resolved = false;

-- 배열 및 JSONB 검색 최적화 GIN 인덱스
create index if not exists captures_folder_path_gin_idx
  on public.captures using gin (folder_path);

create index if not exists captures_tags_gin_idx
  on public.captures using gin (tags);

create index if not exists captures_extracted_data_gin_idx
  on public.captures using gin (extracted_data jsonb_path_ops);

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS) 정책
-- ----------------------------------------------------------------------------
alter table public.folders enable row level security;
alter table public.captures enable row level security;

-- folders RLS
create policy "Users can view their own folders"
  on public.folders
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own folders"
  on public.folders
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own folders"
  on public.folders
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own folders"
  on public.folders
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- captures RLS
create policy "Users can view their own captures"
  on public.captures
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own captures"
  on public.captures
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own captures"
  on public.captures
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own captures"
  on public.captures
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 4. Supabase Storage 버킷 및 정책 ('screenshots')
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'screenshots',
  'screenshots',
  false,
  10485760, -- 10MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/heic']
)
on conflict (id) do nothing;

-- 사용자는 자신의 user_id 하위 경로({user_id}/*)에만 업로드/조회/삭제 가능
create policy "Users can view own screenshot files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'screenshots'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can upload own screenshot files"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'screenshots'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete own screenshot files"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'screenshots'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
