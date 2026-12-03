-- 왈슨 역할 옷 신청 줄 — Supabase SQL Editor에 통째로 붙여 넣고 [Run] 한 번. (2026-11-30, 다시 실행해도 괜찮다)
-- 가르시아 "신청하면 게이지가 차오르고 얼마나 걸릴지 알려 주고, 내가 수동으로 만들어 주고, 못 했을 땐 API를 태우는 거" → "그렇게 해 주자".
--
-- 무엇을 두나: 신청 번호(무작위), 이 휴대폰 번호(사람을 알 수 없는 무작위 글자 — dog-art.js dev()), 역할, 우리 개 캐릭터 그림(앱이 그린 그림 — 진짜 사진 아님),
--   신청·마감 시각, 상태, 다 그린 옷 그림.
-- 두지 않는 것: 진짜 사진·위치·견주 이름·연락처.
-- 지우는 때: 휴대폰이 옷 그림을 받아 가면 그 줄을 바로 지운다(dog-sheet q:'got'). 받아 가지 않은 줄은 7일 뒤 지운다(아래 정리 줄 — 함수가 신청 받을 때 같이 돌림).
-- 누가 부르나: 서버 함수(dog-sheet)만 — service_role. 앱(공개 키)은 표를 못 건드린다.

create table if not exists public.walson_outfit_q (
  id        uuid primary key default gen_random_uuid(),
  dev       text not null check (dev ~ '^[a-z0-9]{1,12}$'),
  kind      text not null check (kind ~ '^[a-z]{1,16}$'),
  ref       text,                                   -- 우리 개 캐릭터 그림(base64 png) — 다 그리면 지운다
  at        timestamptz not null default now(),
  due       timestamptz not null,
  state     text not null default 'wait' check (state in ('wait', 'drawing', 'done')),
  by        text check (by in ('hand', 'api')),
  result    text,                                   -- 옷 입은 그림(base64)
  mime      text,
  done_at   timestamptz
);
create index if not exists walson_outfit_q_dev on public.walson_outfit_q(dev);
create index if not exists walson_outfit_q_state on public.walson_outfit_q(state, due);
alter table public.walson_outfit_q enable row level security;
revoke all on public.walson_outfit_q from anon, authenticated;

-- 운영자가 보는 법(SQL Editor) — 보통은 운영자 화면(outfit-queue.html)에서:
--   select kind, state, by, at, due from walson_outfit_q order by at desc;

-- ── 출시판 옷 횟수(2026-12-03 가르시아 "초기에는 역할 옷 두 번까지만, 사장님·요리사만") ──
-- 휴대폰 번호(dev)마다 옷을 그려 받은 횟수 — 바로 그리기를 끝냈을 때·신청을 받았을 때 한 줄. 서버 dog-sheet OUTFIT_MAX(2)에 닿으면 더 안 그린다.
-- 이 표가 없으면 서버는 세지 않는다(예전처럼 열림). 위 신청 줄과 달리 7일 뒤 지우지 않는다(지우면 다시 그릴 수 있게 되므로) — 그림·사진은 없고 번호·역할·시각만.
create table if not exists public.walson_outfit_used (
  id    bigserial primary key,
  dev   text not null check (dev ~ '^[a-z0-9]{1,12}$'),
  kind  text not null check (kind ~ '^[a-z]{1,16}$'),
  at    timestamptz not null default now()
);
create index if not exists walson_outfit_used_dev on public.walson_outfit_used(dev);
alter table public.walson_outfit_used enable row level security;
revoke all on public.walson_outfit_used from anon, authenticated;
-- 한 휴대폰 횟수를 풀어 줄 때(운영자): delete from walson_outfit_used where dev = '번호';
