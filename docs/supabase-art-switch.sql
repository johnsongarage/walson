-- 왈슨 그림 공장 켜기·끄기(2026-11-30 가르시아 "지금 오픈된 부분 막아야 될 게 토큰으로 이미지 생성하는 부분 — 관리자가 온오프 할 수 있게").
-- Supabase SQL Editor에 통째로 붙여 넣고 [Run] 한 번. 다시 실행해도 괜찮다.
-- 켜고 끄는 건 보통 운영자 화면(outfit-queue.html 맨 위 "그림 만들기 켜기·끄기")에서. 줄이 없으면 켜짐으로 본다.
--   all     모두(이게 꺼지면 아래가 다 꺼짐)
--   char    우리 개 캐릭터(사진 → 그림 — 첫 만남·방 꾸미기)
--   outfit  역할 옷 바로 그리기(첫 한 벌) — 꺼지면 앱이 [옷 신청하기]로 받는다(운영자가 손으로)
--   autoapi 역할 옷 신청 마감 때 자동으로 API — 꺼지면 마감이 지나도 운영자가 손으로/버튼으로
--   role    역할 사진(role-photo.html)
--   hyodo   효도 카드(hyodo.html)
--   suit    수트 짤 현장 시험(suit-sian.html)
--   sheet   동작 그림 3×3 등(지금 앱 화면에선 안 씀 — 시험용)
--   hand    맡긴 사진(캐릭터 신청)을 운영자가 손으로 받기 — 끄면 API가 바로 그림(12/08)

create table if not exists public.walson_switch (
  k   text primary key check (k in ('all', 'char', 'outfit', 'autoapi', 'role', 'hyodo', 'suit', 'sheet', 'hand')),
  on_ boolean not null default true,
  at  timestamptz not null default now()
);
alter table public.walson_switch enable row level security;
revoke all on public.walson_switch from anon, authenticated;

-- 처음엔 앱 화면에서 안 쓰는 시험용 둘만 꺼 둔다(가르시아가 운영자 화면에서 바꿈)
insert into public.walson_switch (k, on_) values ('sheet', false), ('suit', false) on conflict (k) do nothing;

-- 12/08 hand 칸 더하기 — 이미 표를 만든 곳은 아래만 다시 [Run]
alter table public.walson_switch drop constraint if exists walson_switch_k_check;
alter table public.walson_switch add constraint walson_switch_k_check check (k in ('all', 'char', 'outfit', 'autoapi', 'role', 'hyodo', 'suit', 'sheet', 'hand'));
