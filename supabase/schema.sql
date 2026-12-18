-- ============================================================================
-- Exile Forge — PoE 2 Build Planner: Supabase Schema (Auth + Community Builds)
-- Выполните этот скрипт целиком в Supabase -> SQL Editor
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Таблица пользовательских билдов сообщества
create table if not exists public.community_builds (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null,
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 120),
  subtitle text not null default '' check (char_length(subtitle) <= 180),
  description text not null default '' check (char_length(description) <= 4000),
  class_id text not null,
  ascendancy_id text not null default '',
  tags text[] not null default '{}',
  is_public boolean not null default true,
  payload jsonb not null,
  likes_count integer not null default 0 check (likes_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_community_builds_public_created
  on public.community_builds (is_public, created_at desc);

create index if not exists idx_community_builds_author
  on public.community_builds (author_id, updated_at desc);

create index if not exists idx_community_builds_class
  on public.community_builds (class_id);

-- Авто-обновление updated_at
create or replace function public.set_community_build_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_community_builds_updated_at on public.community_builds;
create trigger trg_community_builds_updated_at
  before update on public.community_builds
  for each row
  execute function public.set_community_build_updated_at();

-- 2. Таблица лайков
create table if not exists public.build_likes (
  build_id uuid not null references public.community_builds (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (build_id, user_id)
);

-- 3. Row Level Security (RLS)
alter table public.community_builds enable row level security;
alter table public.build_likes enable row level security;

-- Чтение: публичные билды видны всем, черновики (is_public = false) только автору
drop policy if exists "Public or own builds are readable" on public.community_builds;
create policy "Public or own builds are readable"
  on public.community_builds
  for select
  using (is_public = true or auth.uid() = author_id);

-- Создание: только авторизованный пользователь от своего author_id
drop policy if exists "Authenticated users can create own builds" on public.community_builds;
create policy "Authenticated users can create own builds"
  on public.community_builds
  for insert
  to authenticated
  with check (auth.uid() = author_id);

-- Обновление: только автор
drop policy if exists "Authors can update own builds" on public.community_builds;
create policy "Authors can update own builds"
  on public.community_builds
  for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Удаление: только автор
drop policy if exists "Authors can delete own builds" on public.community_builds;
create policy "Authors can delete own builds"
  on public.community_builds
  for delete
  to authenticated
  using (auth.uid() = author_id);

-- Лайки: чтение всем, запись/удаление только своих
drop policy if exists "Likes are readable by everyone" on public.build_likes;
create policy "Likes are readable by everyone"
  on public.build_likes
  for select
  using (true);

drop policy if exists "Users can insert own likes" on public.build_likes;
create policy "Users can insert own likes"
  on public.build_likes
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own likes" on public.build_likes;
create policy "Users can delete own likes"
  on public.build_likes
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. RPC-функция безопасного переключения лайка
create or replace function public.toggle_build_like(p_build_id uuid)
returns table (liked boolean, likes_count integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_exists boolean;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select exists(
    select 1 from public.build_likes
    where build_id = p_build_id and user_id = v_uid
  ) into v_exists;

  if v_exists then
    delete from public.build_likes
    where build_id = p_build_id and user_id = v_uid;
  else
    insert into public.build_likes (build_id, user_id)
    values (p_build_id, v_uid)
    on conflict do nothing;
  end if;

  select count(*)::integer into v_count
  from public.build_likes
  where build_id = p_build_id;

  update public.community_builds
  set likes_count = v_count
  where id = p_build_id;

  return query select (not v_exists) as liked, v_count as likes_count;
end;
$$;

grant usage on schema public to anon, authenticated;
grant select on public.community_builds to anon, authenticated;
grant insert, update, delete on public.community_builds to authenticated;
grant select on public.build_likes to anon, authenticated;
grant insert, delete on public.build_likes to authenticated;
grant execute on function public.toggle_build_like(uuid) to authenticated;
