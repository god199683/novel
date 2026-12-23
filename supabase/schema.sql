-- ============================================================================
-- 서재 (Novel Archive) — Supabase Schema & Row Level Security
-- Supabase Dashboard > SQL Editor 에서 이 전체 스크립트를 실행해 주세요.
-- (이미 테이블이 있는 상태에서도 기존 데이터를 유지하며 안전하게 재실행됩니다.)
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
  cover_color text not null default '#3B96EA',
  is_favorite boolean not null default false,
  custom_categories jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 기존 novel_spaces 테이블에 custom_categories 컬럼이 없으면 추가
alter table public.novel_spaces
  add column if not exists custom_categories jsonb not null default '[]'::jsonb;

create index if not exists idx_novel_spaces_user_updated
  on public.novel_spaces (user_id, updated_at desc);

-- 2. 소설 자료 항목(novel_entries) 테이블
create table if not exists public.novel_entries (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.novel_spaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  category text not null check (char_length(trim(category)) > 0),
  title text not null check (char_length(trim(title)) > 0),
  content text not null default '',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 기존 고정 10개 카테고리 CHECK 제약이 있다면 제거하고 커스텀 카테고리 허용
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'public.novel_entries'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%category%'
  loop
    execute format('alter table public.novel_entries drop constraint if exists %I', constraint_name);
  end loop;
end $$;

alter table public.novel_entries
  add constraint novel_entries_category_nonempty check (char_length(trim(category)) > 0);

create index if not exists idx_novel_entries_space_category
  on public.novel_entries (space_id, category, is_pinned desc, updated_at desc);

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

drop trigger if exists trg_novel_entries_updated_at on public.novel_entries;
create trigger trg_novel_entries_updated_at
  before update on public.novel_entries
  for each row
  execute function public.set_updated_at();

-- 4. Row Level Security — novel_spaces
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

-- 5. Row Level Security — novel_entries
alter table public.novel_entries enable row level security;

drop policy if exists "Users can view own novel entries" on public.novel_entries;
create policy "Users can view own novel entries"
  on public.novel_entries
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own novel entries" on public.novel_entries;
create policy "Users can create own novel entries"
  on public.novel_entries
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own novel entries" on public.novel_entries;
create policy "Users can update own novel entries"
  on public.novel_entries
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own novel entries" on public.novel_entries;
create policy "Users can delete own novel entries"
  on public.novel_entries
  for delete
  to authenticated
  using (auth.uid() = user_id);
