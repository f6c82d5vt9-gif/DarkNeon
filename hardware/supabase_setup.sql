-- MORAE · Hourlight Wi-Fi 연결용 Supabase 설정
-- Supabase 대시보드 → SQL Editor → New query 에 전체를 붙여 넣고 Run 하세요. 여러 번 실행해도 괜찮아요.

-- 1) 조명이 보내는 신호: flip / shake / time_up
create table if not exists public.lamp_events (
  id         bigint generated always as identity primary key,
  lamp_id    text        not null,
  type       text        not null,
  created_at timestamptz not null default now()
);
create index if not exists lamp_events_lamp_id_id on public.lamp_events (lamp_id, id desc);

-- 2) 앱이 조명에 보내는 명령: 밝기
create table if not exists public.commands (
  id         bigint generated always as identity primary key,
  lamp_id    text        not null,
  type       text        not null,
  value      jsonb,
  created_at timestamptz not null default now()
);

-- 3) 공개 키(anon / publishable)에 읽기·쓰기 권한 주기 (새 프로젝트는 자동으로 안 줌)
grant usage on schema public to anon, authenticated;
grant select, insert on public.lamp_events to anon, authenticated;
grant select, insert on public.commands    to anon, authenticated;

-- 4) 보안 규칙: 공개 키로는 정해진 신호만 넣고 읽을 수 있음 (수정·삭제 불가)
alter table public.lamp_events enable row level security;
alter table public.commands    enable row level security;

drop policy if exists "lamp events insert" on public.lamp_events;
create policy "lamp events insert" on public.lamp_events for insert to anon, authenticated
  with check (type in ('flip', 'shake', 'time_up') and char_length(lamp_id) <= 32);
drop policy if exists "lamp events read" on public.lamp_events;
create policy "lamp events read" on public.lamp_events for select to anon, authenticated using (true);

drop policy if exists "commands insert" on public.commands;
create policy "commands insert" on public.commands for insert to anon, authenticated
  with check (type = 'brightness' and char_length(lamp_id) <= 32);
drop policy if exists "commands read" on public.commands;
create policy "commands read" on public.commands for select to anon, authenticated using (true);

-- 5) 앱이 신호를 실시간으로 받도록 Realtime 켜기
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'lamp_events') then
    alter publication supabase_realtime add table public.lamp_events;
  end if;
end $$;
