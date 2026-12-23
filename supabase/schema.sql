-- ============================================================================
-- 서재 (Novel Archive) — Supabase Schema & Row Level Security
-- Supabase Dashboard > SQL Editor 에서 이 전체 스크립트를 실행해 주세요.
--
-- [중요] 아이디 + 비밀번호만으로 즉시 회원가입/로그인하려면:
-- Supabase Dashboard > Authentication > Providers > Email 에서
-- "Confirm email" 옵션을 꺼 주세요 (OFF).
-- ============================================================================

-- 1. 소설 공간(novel_spaces) 테이블
create table if not exists public.novel_spaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null check (char_length(trim(title)) > 0),
  description text not null default '',
  genre text not null default '',
  status text not null default 'planning' check (status in ('planning', 'writing', 'completed', 'archived')),
  tags text[] not null default '{}',
  cover_color text not null default '#3D5A80',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 조회 성능을 위한 인덱스
create index if not exists idx_novel_spaces_user_updated
  on public.novel_spaces (user_id, updated_at desc);

-- 3. updated_at 자동 갱신 트리거
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_novel_spaces_updated_at on public.novel_spaces;
create trigger trg_novel_spaces_updated_at
  before update on public.novel_spaces
  for each row
  execute function public.set_updated_at();

-- 4. Row Level Security (계정별 데이터 완전 격리)
alter table public.novel_spaces enable row level security;

drop policy if exists "Users can view own novel spaces" on public.novel_spaces;
create policy "Users can view own novel spaces"
  on public.novel_spaces
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own novel spaces" on public.novel_spaces;
create policy "Users can create own novel spaces"
  on public.novel_spaces
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own novel spaces" on public.novel_spaces;
create policy "Users can update own novel spaces"
  on public.novel_spaces
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own novel spaces" on public.novel_spaces;
create policy "Users can delete own novel spaces"
  on public.novel_spaces
  for delete
  to authenticated
  using (auth.uid() = user_id);
