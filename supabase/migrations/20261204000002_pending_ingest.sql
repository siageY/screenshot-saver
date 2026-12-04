-- ============================================================================
-- 스크린샷세이버 — Migration 002: 외부 자동화(iOS 단축어 등) 미분류 수신함(pending_captures)
-- ============================================================================

create table if not exists public.pending_captures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null default 'webhook', -- 'webhook' | 'ios_shortcut' | 'manual'
  file_name text not null,
  mime_type text not null default 'image/png',
  storage_path text not null,
  image_url text not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'processed', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists pending_captures_user_status_created_idx
  on public.pending_captures (user_id, created_at desc)
  where status = 'pending';

alter table public.pending_captures enable row level security;

create policy "Users can view their own pending captures"
  on public.pending_captures
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own pending captures"
  on public.pending_captures
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own pending captures"
  on public.pending_captures
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own pending captures"
  on public.pending_captures
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
