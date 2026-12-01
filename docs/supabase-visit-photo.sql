-- 왈슨 친구 방 놀러 가기 — 흔적 + 두 강아지 기념사진(2026-12-01 가르시아 "기념사진은 서버에 두고" → "그대로 진행해서 서버 표 붙여줘").
-- docs/supabase-friends.sql을 먼저 실행한 같은 프로젝트에서, SQL Editor에 통째로 붙여 넣고 [Run] 한 번. 다시 실행해도 괜찮다.
-- 시안: friend-visit-sian.html · 기획: hq notes/petwalk-sns-plan-1201-review.md
--
-- 무엇을 두나:
--   walson_guests.k        흔적 번호(0 인사 · 1 간식 · 2 하트 · 3 발자국) — 방명록 한 줄에 칸 하나 더함
--   walson_visit_photos    기념사진 한 장 — 놀러 간 쪽 휴대폰이 앱 안 그림(친구 방 + 두 강아지 캐릭터 + 이름·날짜·한마디)을 720×900 webp로 구워 올린 것
--                          (도트 그림이라 한 장 50KB 안팎 — 80KB 넘으면 안 받는다). 같은 친구 방은 하루 한 장(또 찍으면 바뀜).
-- 두지 않는 것: 진짜 사진(카메라·앨범에서 고른 사진) · 장소 · 시각(날짜까지만) · 자유 글.
-- 서버는 전달용 우체통: 친구가 받아 가면(자기 휴대폰 앨범에 옮김) 30일 뒤, 안 받아 가도 60일 뒤 지운다. 앨범은 각자 휴대폰에.
-- 누가 보나: 받는 강아지 주인만(주인 열쇠) — 서로 넣은 사이이고 서로 막지 않았을 때만. 사이가 끊기면(빼기·막기·끄기) 정리 때 지운다.
-- 용량: 사진은 이 표(데이터베이스)에 둔다 — Supabase 무료 판 데이터베이스는 500MB(지금 기준, 확인 필요). 한 장 50KB × 30일 보관이면
--   하루 300장쯤까지 여유. 넘을 것 같으면 앱의 화질을 낮추거나(34KB) 저장소(Storage)로 옮긴다.

alter table public.walson_guests add column if not exists k smallint check (k is null or k between 0 and 3);

create table if not exists public.walson_visit_photos (
  host        text not null check (host ~ '^[a-z0-9]{8}$'),
  guest       text not null references public.walson_dogs(id) on delete cascade,
  day         date not null default current_date,
  img         bytea not null check (octet_length(img) between 200 and 81920),
  created_at  timestamptz not null default now(),
  got_at      timestamptz,
  primary key (host, guest, day)
);
create index if not exists walson_visit_photos_host on public.walson_visit_photos(host, day desc);
alter table public.walson_visit_photos enable row level security;
revoke all on public.walson_visit_photos from anon, authenticated;

-- 놀러 가기(방명록 한 줄 + 흔적 + 기념사진) — walson_visit과 같은 규칙(서로 넣은 사이 · 하루 한 줄 · 하루 50곳)에 흔적·사진을 더한다.
-- p_img: webp(또는 jpeg) 그림을 base64로. 없거나 이상하면 사진만 빼고 방명록은 남긴다. 돌려주는 값: 'ok'(사진까지) · 'line'(사진 없이) · 'no'
create or replace function public.walson_visit_photo(p_id text, p_key text, p_host text, p_m smallint, p_k smallint, p_img text)
returns text
language plpgsql security definer set search_path = public as $$
declare b bytea;
begin
  if not walson_key_ok(p_id, p_key) then raise exception 'bad key'; end if;
  if p_host !~ '^[a-z0-9]{8}$' or p_host = p_id or not walson_mutual(p_id, p_host) then return 'no'; end if;
  if p_m is not null and (p_m < 0 or p_m > 7) then p_m := null; end if;
  if p_k is not null and (p_k < 0 or p_k > 3) then p_k := null; end if;
  if (select count(*) from walson_guests where guest = p_id and day = current_date) >= 50
     and not exists (select 1 from walson_guests where guest = p_id and host = p_host and day = current_date) then return 'no'; end if;
  insert into walson_guests (host, guest, day, m, k) values (p_host, p_id, current_date, p_m, p_k)
  on conflict (host, guest, day) do update set m = coalesce(excluded.m, walson_guests.m), k = coalesce(excluded.k, walson_guests.k), created_at = now();
  update walson_dogs set touched_at = now() where id = p_id;
  if p_img is null or length(p_img) > 110000 then return 'line'; end if;
  begin b := decode(p_img, 'base64'); exception when others then return 'line'; end;
  -- webp(RIFF....WEBP) · jpeg(FFD8FF)만
  if octet_length(b) < 200 or octet_length(b) > 81920 or not (
       (substring(b from 1 for 4) = '\x52494646'::bytea and substring(b from 9 for 4) = '\x57454250'::bytea)
       or substring(b from 1 for 3) = '\xffd8ff'::bytea) then return 'line'; end if;
  insert into walson_visit_photos (host, guest, day, img) values (p_host, p_id, current_date, b)
  on conflict (host, guest, day) do update set img = excluded.img, created_at = now(), got_at = null;
  return 'ok';
end $$;

-- 받은 기념사진 가져오기 — p_since 날짜부터(그 앞은 이미 받아 둔 것). 서로 넣은 사이·막지 않은 친구 것만, 최근 30장.
-- 가져간 사진은 받은 때(got_at)를 적는다 — 30일 뒤 정리
create or replace function public.walson_visit_photos_inbox(p_id text, p_key text, p_since date)
returns table (guest text, n text, day date, k smallint, m smallint, img text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not walson_key_ok(p_id, p_key) then raise exception 'bad key'; end if;
  return query
    with got as (
      update walson_visit_photos p set got_at = coalesce(p.got_at, now())
      where p.host = p_id and p.day >= coalesce(p_since, current_date - 60) and walson_mutual(p_id, p.guest)
      returning p.guest, p.day, p.img, p.created_at)
    select g.guest, d.n, g.day, w.k, w.m, encode(g.img, 'base64')
    from got g join walson_dogs d on d.id = g.guest
    left join walson_guests w on w.host = p_id and w.guest = g.guest and w.day = g.day
    order by g.day desc, g.created_at desc limit 30;
end $$;

-- 방명록 받아 오기에 흔적(k)을 같이 — walson_guestbook과 같고 칸 하나 더(앱이 새 판이면 이걸 부른다)
create or replace function public.walson_guestbook2(p_id text, p_key text)
returns table (guest text, n text, day date, m smallint, k smallint, ph boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not walson_key_ok(p_id, p_key) then raise exception 'bad key'; end if;
  return query select g.guest, d.n, g.day, g.m, g.k,
      exists (select 1 from walson_visit_photos p where p.host = g.host and p.guest = g.guest and p.day = g.day)
    from walson_guests g join walson_dogs d on d.id = g.guest
    where g.host = p_id and walson_mutual(p_id, g.guest)
    order by g.day desc, g.created_at desc limit 200;
end $$;

-- 끄고 지우기에 기념사진도(받은 것 — 남긴 것은 guest cascade로 같이 지워진다)
create or replace function public.walson_dog_delete(p_id text, p_key text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not walson_key_ok(p_id, p_key) then raise exception 'bad key'; end if;
  delete from walson_visit_photos where host = p_id;
  delete from walson_adds where friend = p_id;
  delete from walson_guests where host = p_id;
  delete from walson_blocks where blocked = p_id;
  delete from walson_dogs where id = p_id;   -- 넣은 것·남긴 방명록·남긴 사진·막은 것은 cascade로 같이
  return true;
end $$;

revoke all on function public.walson_visit_photo(text, text, text, smallint, smallint, text) from public;
revoke all on function public.walson_visit_photos_inbox(text, text, date) from public;
revoke all on function public.walson_guestbook2(text, text) from public;
revoke all on function public.walson_dog_delete(text, text) from public;
grant execute on function public.walson_visit_photo(text, text, text, smallint, smallint, text) to anon;
grant execute on function public.walson_visit_photos_inbox(text, text, date) to anon;
grant execute on function public.walson_guestbook2(text, text) to anon;
grant execute on function public.walson_dog_delete(text, text) to anon;

-- 정리: 받아 간 지 30일 · 안 받아 가도 60일 · 사이가 끊긴(서로 넣지 않거나 막은) 사진
create or replace function public.walson_visit_photos_cleanup()
returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  with d as (delete from walson_visit_photos
    where (got_at is not null and got_at < now() - interval '30 days')
       or created_at < now() - interval '60 days'
       or not walson_mutual(host, guest)
    returning 1) select count(*)::int into n from d;
  return n;
end $$;
revoke all on function public.walson_visit_photos_cleanup() from public, anon, authenticated;

-- 용량 보기: select count(*), pg_size_pretty(sum(octet_length(img))) from walson_visit_photos;
-- 손으로 정리: select public.walson_visit_photos_cleanup();
-- 매일 자동(pg_cron을 켰으면): select cron.schedule('walson-visit-photos-cleanup', '37 4 * * *', 'select public.walson_visit_photos_cleanup()');
