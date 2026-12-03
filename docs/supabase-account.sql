-- 왈슨 카카오로 기록 지키기(가입) — Supabase SQL Editor에 통째로 붙여 넣고 [Run] 한 번. (2026-12-01 가르시아 "써 보다가 가입을 권하는" → "그러자")
-- 다시 실행해도 괜찮다(있으면 건너뛰거나 바꾼다). 앱 쪽은 account.js, 켜는 스위치는 site-config.js account.
--
-- 무엇을 두나: 카카오로 로그인한 사람마다 한 칸 — 그 사람의 기록 덩어리(cloud-backup.js payload와 같은 것: 걸은 길·좌표·핀·사진·토큰 빼고).
--   복구 코드 백업(walson_backups)과 달리 잠그지 않는다 — 카카오로 다시 들어오기만 하면 되찾게 하려면 서버가 풀 수 있어야 해서.
--   그래서 운영자는 볼 수 있다(개인정보 안내 #account에 적음). 로그인 정보(카카오 회원번호·닉네임·프로필 사진 주소)는 Supabase가 auth.users에 둔다.
-- 누가 무엇을 할 수 있나: 로그인한 본인만 자기 칸을 읽고·넣고·바꾸고·지운다(RLS). 로그인 안 한 앱(anon)은 아무것도 못 한다.
-- 탈퇴: walson_account_delete() — 로그인한 본인의 계정을 지우면 기록 칸도 같이 지워진다(on delete cascade).
--
-- 가입 문(2026-12-03 가르시아 "배포해 두고 관리자만 · 혹시 새더라도 서버에서 거를 장치"):
--   앱의 account: 'admin'은 화면만 가린다. 진짜 문은 여기 — 문이 닫혀 있으면(open = false) 새 가입(auth.users에 새 사람)을 서버가 거절한다.
--   다만 admin_slots만큼은 받아 허용 목록(walson_account_allow)에 넣는다 — 처음 1명 = 가르시아(운영자 기기에서 가장 먼저 가입).
--   그 뒤 새 가입은 카카오에서 돌아올 때 "Database error saving new user"로 막히고, 허용 목록에 없는 사람은 기록 칸을 읽고 쓰지 못한다.
--   운영자 자리 하나 더: update public.walson_account_gate set admin_slots = admin_slots + 1 where id = 1;
--   모두에게 열 때(신고 뒤, 스위치 true와 같이): update public.walson_account_gate set open = true where id = 1;
--   이 문은 이 Supabase 프로젝트의 모든 로그인 가입에 걸린다(지금 로그인을 쓰는 건 카카오로 기록 지키기 하나).

create table if not exists public.walson_account_gate (
  id          int primary key default 1 check (id = 1),
  open        boolean not null default false,
  admin_slots int not null default 1 check (admin_slots >= 0)
);
insert into public.walson_account_gate (id) values (1) on conflict (id) do nothing;
create table if not exists public.walson_account_allow (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.walson_account_gate enable row level security;
alter table public.walson_account_allow enable row level security;
revoke all on public.walson_account_gate from anon, authenticated;
revoke all on public.walson_account_allow from anon, authenticated;

-- 초대(2026-12-03 가르시아 "원하는 유저만 열어 주는 기능"): 운영자가 SQL Editor에서 코드를 만들어 링크로 보낸다 —
--   select public.walson_invite_new('콩이 엄마');   → 'A1B2C3D4' → https://johnsongarage.co.kr/walson/profile.html?invite=A1B2C3D4#account-start
--   보기: select code, memo, created_at, used_at, user_id from public.walson_invites order by created_at desc;
--   거두기(아직 안 쓴 코드): delete from public.walson_invites where code = 'A1B2C3D4' and used_at is null;
--   흐름: 받은 사람 앱이 카카오로 가기 직전 walson_invite_open(코드) → 그 코드에 10분짜리 표가 열림 → 새 가입이 들어오면 문지기가 열린 표를 그 사람에게 묶음
--   → 돌아와서 walson_invite_confirm(코드)로 한 번 더 확인해야 허용 목록에. 그 10분 사이 남이 끼어들어 가입해도 코드가 없으면 확인을 못 해 기록 칸을 못 쓴다.
--   코드는 한 번만(묶이면 끝). 묶였는데 확인 안 된 계정 찾기: select * from public.walson_invites where user_id is not null and user_id not in (select user_id from public.walson_account_allow);
create table if not exists public.walson_invites (
  code       text primary key check (code ~ '^[A-F0-9]{8}$'),
  memo       text check (length(memo) <= 100),
  created_at timestamptz not null default now(),
  opened_at  timestamptz,
  user_id    uuid references auth.users (id) on delete set null,
  used_at    timestamptz
);
alter table public.walson_invites enable row level security;
revoke all on public.walson_invites from anon, authenticated;

create or replace function public.walson_invite_new(p_memo text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  loop
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (select 1 from public.walson_invites where code = c);
  end loop;
  insert into public.walson_invites (code, memo) values (c, p_memo);
  return c;
end $$;
revoke all on function public.walson_invite_new(text) from public, anon, authenticated;   -- 운영자(SQL Editor)만

-- 받은 사람 앱: 카카오로 가기 직전(로그인 전이라 anon). 안 쓴 코드면 10분짜리 표를 연다
create or replace function public.walson_invite_open(p_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_code is null or upper(p_code) !~ '^[A-F0-9]{8}$' then return false; end if;
  update public.walson_invites set opened_at = now() where code = upper(p_code) and used_at is null;
  return found;
end $$;
revoke all on function public.walson_invite_open(text) from public;
grant execute on function public.walson_invite_open(text) to anon, authenticated;

-- 새 가입마다: 열려 있으면 통과 · 운영자 자리가 남았으면 받아 허용 목록에 · 10분 안에 열린 초대 표가 있으면 그 사람에게 묶음 · 아니면 거절(가입 자체가 취소된다)
create or replace function public.walson_account_gatekeep()
returns trigger language plpgsql security definer set search_path = '' as $$
declare g record; c text;
begin
  select open, admin_slots into g from public.walson_account_gate where id = 1 for update;
  if g.open is true then return new; end if;
  if coalesce(g.admin_slots, 0) > 0 then
    update public.walson_account_gate set admin_slots = admin_slots - 1 where id = 1;
    insert into public.walson_account_allow (user_id) values (new.id) on conflict (user_id) do nothing;
    return new;
  end if;
  select code into c from public.walson_invites
    where used_at is null and opened_at > now() - interval '10 minutes' order by opened_at limit 1 for update skip locked;
  if c is not null then
    update public.walson_invites set user_id = new.id, used_at = now() where code = c;
    return new;   -- 허용 목록엔 아직 아님 — 돌아와서 walson_invite_confirm(코드)로
  end if;
  raise exception 'walson: sign-up closed';
end $$;

-- 받은 사람 앱: 로그인한 뒤 같은 코드로 확인 → 허용 목록에
create or replace function public.walson_invite_confirm(p_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or p_code is null then return false; end if;
  if not exists (select 1 from public.walson_invites where code = upper(p_code) and user_id = me) then return false; end if;
  insert into public.walson_account_allow (user_id) values (me) on conflict (user_id) do nothing;
  return true;
end $$;
revoke all on function public.walson_invite_confirm(text) from public, anon;
grant execute on function public.walson_invite_confirm(text) to authenticated;
drop trigger if exists walson_account_gatekeep on auth.users;
create trigger walson_account_gatekeep after insert on auth.users
  for each row execute function public.walson_account_gatekeep();

-- 기록 칸을 쓸 수 있나: 문이 열렸거나 허용 목록에 있는 사람
create or replace function public.walson_account_allowed()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select open from public.walson_account_gate where id = 1), false)
      or exists (select 1 from public.walson_account_allow where user_id = auth.uid());
$$;
revoke all on function public.walson_account_allowed() from public, anon;
grant execute on function public.walson_account_allowed() to authenticated;

create table if not exists public.walson_account_backups (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  data        jsonb not null check (pg_column_size(data) <= 3000000),   -- 사진을 빼면 보통 수십 KB
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.walson_account_backups enable row level security;
revoke all on public.walson_account_backups from anon, authenticated;
grant select, insert, update, delete on public.walson_account_backups to authenticated;

drop policy if exists "본인 칸 읽기" on public.walson_account_backups;
drop policy if exists "본인 칸 넣기" on public.walson_account_backups;
drop policy if exists "본인 칸 바꾸기" on public.walson_account_backups;
drop policy if exists "본인 칸 지우기" on public.walson_account_backups;
create policy "본인 칸 읽기" on public.walson_account_backups for select to authenticated using ((select auth.uid()) = user_id and (select public.walson_account_allowed()));
create policy "본인 칸 넣기" on public.walson_account_backups for insert to authenticated with check ((select auth.uid()) = user_id and (select public.walson_account_allowed()));
create policy "본인 칸 바꾸기" on public.walson_account_backups for update to authenticated using ((select auth.uid()) = user_id and (select public.walson_account_allowed())) with check ((select auth.uid()) = user_id and (select public.walson_account_allowed()));
create policy "본인 칸 지우기" on public.walson_account_backups for delete to authenticated using ((select auth.uid()) = user_id);

-- 바꿀 때마다 updated_at
create or replace function public.walson_account_touch()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists walson_account_touch on public.walson_account_backups;
create trigger walson_account_touch before update on public.walson_account_backups
  for each row execute function public.walson_account_touch();

-- 탈퇴(사용자가 [탈퇴하기]) — 로그인한 본인의 계정만 지운다. 기록 칸은 cascade로 같이 지워진다.
create or replace function public.walson_account_delete()
returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from public.walson_account_backups where user_id = me;
  delete from auth.users where id = me;
  return found;
end $$;

revoke all on function public.walson_account_delete() from public, anon;
grant execute on function public.walson_account_delete() to authenticated;
