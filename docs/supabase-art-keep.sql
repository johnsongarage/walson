-- 왈슨 그림 공장 — 시범 기간 동안 "그린 그림" 보관(2026-11-30 가르시아 "오픈 전까지는 버리지 않는 걸로" → "그렇게 하자").
-- Supabase SQL Editor에 통째로 붙여 넣고 [Run] 한 번. 다시 실행해도 괜찮다.
--
-- 무엇을 두나: Gemini가 그린 결과 그림(우리 개 캐릭터·역할 옷·역할 사진·동작 그림)과 운영자가 손으로 올린 옷 그림만.
--   진짜 사진(사용자가 고른 사진)도 기본으로 같이 둔다(11/30 "컴플레인 오면 원본을 봐야" — dog-art.js walson_keep_photo → 서버 keepPhoto, 개인정보 안내 [사진 보관]에서 끄면 버림).
-- 어디에: 비공개 저장소 칸 walson-art(공개 주소 없음) + 아래 색인 표(언제·어떤 그림·어느 휴대폰 번호 — 무작위 글자).
-- 언제까지: 서버 함수 KEEP_UNTIL(2027-01-31) — 그날이 지나면 새로 보관하지 않고, 운영자 화면 [모두 지우기]로 저장소·표를 비운다.
-- 누가 보나: 운영자 화면(outfit-queue.html, 열쇠 QUEUE_KEY)에서만. 사용자는 개인정보 안내의 [내 그림 지우기]로 자기 것만 지울 수 있다.

insert into storage.buckets (id, name, public) values ('walson-art', 'walson-art', false)
on conflict (id) do nothing;

create table if not exists public.walson_art_kept (
  id      bigserial primary key,
  at      timestamptz not null default now(),
  dev     text not null check (dev ~ '^[a-z0-9]{1,12}$'),   -- 이 휴대폰 번호(dog-art.js dev — 사람을 알 수 없는 무작위 글자), 모르면 'etc'
  layout  text not null,                                    -- char · outfit · scene · 3x3 … · hand(운영자가 올린 옷)
  suit    text,                                             -- 역할(옷·장면일 때)
  path    text not null unique                              -- 저장소 안 자리
);
create index if not exists walson_art_kept_at on public.walson_art_kept(at desc);
create index if not exists walson_art_kept_dev on public.walson_art_kept(dev);
alter table public.walson_art_kept enable row level security;
revoke all on public.walson_art_kept from anon, authenticated;
