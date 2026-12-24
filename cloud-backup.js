// 서버 백업(복구 코드) — 전역 window.WalsonCloud. (2026-11-23 가르시아 "supabase로 가자", "사진은 초기엔 빼고 퍼지면 하고")
// 왜: 기록은 이 휴대폰 브라우저에만 있어서 폰을 바꾸거나 사이트 데이터가 지워지면(아이폰 사파리는 7일 안 열면 지움) 되살릴 수 없다.
//   기기 번호로 묶는 백업은 기기 번호도 같이 사라져서 못 쓴다 → 사용자가 따로 보관하는 "복구 코드"로 묶는다. 회원 가입은 없다.
// 흐름: 사용자가 직접 켠다(동의 화면) → 복구 코드를 만들어 보여 줌 → 기록을 이 휴대폰에서 코드로 잠가(AES-GCM) Supabase에 올림.
//   켠 뒤엔 화면을 열 때 바뀐 게 있으면 자동으로 다시 올린다(끌 수 있음). 새 폰에선 코드를 넣어 내려받아 푼다.
// 올리는 것: 워킹패스(사진 빼고), 산책 기록(날짜·시간·거리·답·특이 사항), 산책마다 발도장을 받은 장소(지도에 공개된 발도장 장소의 가운데 점 —
//   backup.js 옮기기 주소와 같은 방식, 걸은 길·실제 좌표는 아님), 키링·꾸준함 등 앱 설정.
// 올리지 않는 것: 걸은 길·실제 좌표·내 핀·가게 방문 도장·진행 중 산책, 사진, 운영자 토큰, 샘플·통계 대기열, 이 복구 코드.
//   12/04부터: 지도 기록(걸은 길·자리·핀·가게 방문 도장)은 스위치 + 따로 동의했을 때만 맡긴다(아래 LOC_KEY). 진행 중 산책·사진은 여전히 빼고.
//   발도장 장소: 2026-11-23 위치정보지원센터에 가르시아가 물어봄 — "폰에서 잠가 운영자가 못 푸는, 이름·연락처 없는 백업이면 신고 필요 없다".
// 받는 곳: site-config.js cloudBackup { url, anonKey } — 비어 있으면 이 기능은 화면에 안 보이고 아무것도 보내지 않는다.
// 서버 쪽: docs/supabase-backup.sql(함수 셋 — 넣기·꺼내기·지우기, 표는 직접 못 읽음).
// 묻기(2026-12-01 가르시아 "데이터를 5일 이상 쌓으면 기본으로 켜게 물어보게"): 산책 기록이 있는 날이 ASK_DAYS일 이상 쌓였는데 꺼져 있으면
//   [산책](index.html)에서 아래 판으로 묻는다 — [백업 켜기]가 큰 기본 버튼(프로필 동의 화면 #cloud-start로), [나중에]·바깥 누르기는 ASK_AGAIN일 뒤 다시.
//   묻지 않고 켜거나 동의 칸을 미리 체크해 두지 않는다 — 서버로 보내는 일이라 본인 동의·만 14세 확인을 거친다(동의 내용은 프로필 한 곳).
//   하루 한 번까지 · 샘플·산책 중·앱 안 브라우저(카톡 등 — 그쪽은 "크롬으로 옮기기" 안내가 먼저)에선 묻지 않는다.
//   12/01 카카오로 기록 지키기(account.js · site-config.js account)가 켜져 있으면 같은 판이 [카카오로 시작하기](#account-start)로 가입을 권하고, 로그인해 있으면 묻지 않는다.
(function () {
  var KEY = 'walson_cloud';   // { code, auto, at(마지막 성공), sum(그때 내용 요약), consentAt }
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';   // 헷갈리는 0·1·I·O 뺌
  // 11/30 walson_dog_art(사진으로 그린 우리 개 캐릭터 — 사진처럼 이 휴대폰에만) · walson_art_dev(그림 한도 세는 번호) · walson_suit_test(현장 시험 기록)도 뺀다
  var SKIP = /^(petwalk_admin_token|petwalk_spot_draft|petwalk_sample_.*|walson_track_queue|walson_cloud|walson_cloud_ask|walson_account|walson_account_base|walson_account_pkce|walson_invite|walson_visit_days|walson_loc_backup|walson_loc_key|walson_loc_pending|walson_azit_admin|walson_photo_backup|walson_photo_up|walson_show|petwalk_location_explained|petwalk_active_walk|petwalk_active_route|petwalk_course_builder_state|petwalk_mock_db|petwalk_mock_server|petwalk_demo_.*|petwalk_infra_shown|walson_dog_art|walson_dog_art_got|walson_dog_outfit|walson_outfit_q|walson_outfit_free|walson_queue_key|walson_art_dev|walson_suit_test|walson_cafe_party|walson_device|walson_from_first|walson_from_last|walson_open_day|walson_start_sent|walson_track_consent|walson_dog_motion|walson_trace|walson_trace_last|walson_trace_prev|walson_trace_tap|walson_anchor_draft|walson_ride_draft|walson_shop_draft|walson_todo_draft|walson_item_scale)$/;
  // 12/11 가르시아 "최소화 — 1번 지금해": 빼는 목록(SKIP) 대신 실을 것 목록 — 새 휴대폰에서 되살릴 기록·설정만 맡긴다.
  //   예전엔 petwalk_·walson_로 시작하는 칸을 다 실어 한 번 보고 지나간 표시·시안·운영자 초안까지 서버에 갔다(188칸 중 136칸).
  //   새 기록 칸을 만들어 카카오로 되찾게 하려면 여기에 한 줄 더한다(안 적으면 이 휴대폰에만 남는다). 위치 칸은 여기 말고 locPack.
  //   기록: 산책·워킹패스(사진 빼고)·아지트·받은 소품·선물·만난 친구·워킹패스 카드·별 문장·친구 목록(열쇠 빼고)·방명록·원조 자격·입주 선물·방 구조·역할·멍카페 단계·그림 횟수
  //   설정: 화면 색·그림체·지도 모양·낮 하늘·산책 중 밤 화면·말버릇·소리·[동네] 더 보기·사진 보관·[더 적기]·같이 간 아이·산책 위치 쓰기·행성 접기
  var ALLOW = new RegExp('^(' + [
    'petwalk_walks', 'walson_walk_gone', 'petwalk_profile', 'petwalk_azit', 'petwalk_azit_kept_v1', 'petwalk_gift_v1',
    'petwalk_dex', 'petwalk_dex_me', 'petwalk_dex_pending', 'petwalk_reward_card', 'petwalk_keyring', 'petwalk_walk_type',
    'walson_star_memory', 'walson_friends', 'walson_guestbook', 'walson_guestbook2', 'walson_sky_met',
    'walson_early', 'walson_tour_v1', 'walson_tour_gift', 'walson_kit_room', 'walson_azit_role', 'walson_azit_show', 'walson_azit_cups', 'walson_home_dev', 'walson_movein',
    'walson_cafe_rush', 'walson_cafe_regular', 'walson_cafe_review', 'walson_art_tries', 'walson_art_asked', 'walson_art_reasked', 'walson_outfit_used',
    'walson_pass_dot', 'walson_pass_dog',
    'walson_theme', 'walson_palette', 'walson_palette_custom', 'walson_mono_tint', 'walson_mono_bg', 'walson_soft',
    'walson_map_style', 'walson_map_labels', 'walson_day_paint', 'walson_walk_night', 'walson_voice', 'walson_cafe_mute', 'walson_cafe_sfx',
    'walson_town_more', 'walson_keep_photo', 'walson_note_more', 'walson_with_last', 'petwalk_walk_location', 'walson_sky_planets'
  ].join('|') + ')$');
  // 12/11 출시 점검 — 통계 기기 번호·유입 코드는 카카오 기록과 잇지 않는다(안내 약속) · 움직이는 우리 개 그림은 캐릭터 그림처럼 이 휴대폰에만 · 운영자 초안·화면 기록기는 기기 것

  function cfg() { var c = window.WALSON_CONFIG && WALSON_CONFIG.cloudBackup; return c && c.url && c.anonKey ? c : null; }
  function state() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function setState(s) { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) { /* 이번만 */ } }

  // ── 묻기(12/01) — 맨 위 머리말 참고 ──
  var ASK_KEY = 'walson_cloud_ask', ASK_DAYS = 5, ASK_AGAIN = 7;   // { last: 마지막으로 물은 날, until: 이 날 전까진 안 묻기 }
  function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function askState() { try { return JSON.parse(localStorage.getItem(ASK_KEY)) || {}; } catch (e) { return {}; } }
  function setAsk(a) { try { localStorage.setItem(ASK_KEY, JSON.stringify(a)); } catch (e) { /* 이번만 */ } }
  // 열어 본 날(12/04 가르시아 "앱 사용 3번으로" → 서로 다른 3일) — 날짜만 최근 30일, 위치와 상관없음. 이 휴대폰·이 브라우저에서만 센다
  var VISIT_KEY = 'walson_visit_days', ASK_VISITS = 3;
  function visitList() { try { var v = JSON.parse(localStorage.getItem(VISIT_KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function recordVisit() {
    if (document.prerendering || localStorage.getItem('petwalk_sample_mode') === '1' || localStorage.getItem('petwalk_admin_token')) return;
    if (/[?&]warm=1/.test(location.search)) return;   // 아지트 미리 받기 칸은 안 센다
    var t = dayKey(new Date()), v = visitList();
    if (v.indexOf(t) >= 0) return;
    v.push(t);
    try { localStorage.setItem(VISIT_KEY, JSON.stringify(v.slice(-30))); } catch (e) { /* 이번만 */ }
  }
  try { if (document.prerendering) document.addEventListener('prerenderingchange', recordVisit, { once: true }); else recordVisit(); } catch (e) { /* 그대로 */ }
  function walkedDays() {
    var seen = {}, n = 0, walks = [];
    try { walks = (window.WalsonStore ? WalsonStore.walks() : JSON.parse(localStorage.getItem('petwalk_walks') || '[]')) || []; } catch (e) { walks = []; }
    walks.forEach(function (w) { if (w && typeof w.date === 'string' && !seen[w.date]) { seen[w.date] = 1; n++; } });
    return n;
  }

  // ── 복구 코드: WALSON-XXXX-XXXX-XXXX-XXXX(80비트) ──
  function newCode() {
    var b = new Uint8Array(16), out = '';
    crypto.getRandomValues(b);
    for (var i = 0; i < 16; i++) out += ALPHA[b[i] & 31] + ((i % 4 === 3 && i < 15) ? '-' : '');
    return 'WALSON-' + out;
  }
  function normCode(s) {
    var t = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^WALSON/, '');
    if (t.length !== 16 || /[^2-9A-HJ-NP-Z]/.test(t)) return null;
    return 'WALSON-' + t.match(/.{4}/g).join('-');
  }
  var enc = new TextEncoder();
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function idOf(code) { return crypto.subtle.digest('SHA-256', enc.encode('walson-backup-id|' + code)).then(hex); }
  function keyOf(code) {
    return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('walson-backup-key-v1'), iterations: 150000, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { var bin = atob(s), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function lock(code, text) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return keyOf(code).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(text)); })
      .then(function (ct) { return 'w1.' + b64(iv) + '.' + b64(new Uint8Array(ct)); });
  }
  function unlock(code, packed) {
    var p = String(packed || '').split('.');
    if (p[0] !== 'w1' || p.length !== 3) return Promise.reject(new Error('백업 형식을 읽지 못했어요.'));
    return keyOf(code).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[1]) }, k, unb64(p[2])); })
      .then(function (buf) { return new TextDecoder().decode(buf); }, function () { throw new Error('복구 코드가 맞지 않아요.'); });
  }

  // ── 올릴 내용(위치·사진 빼고) ──
  // ── 지도 기록(위치)도 맡기기(2026-12-04 가르시아 "핀 꽂으면 지도에 기록이 돼 · 산책 기능인 이상 지도 위에 뭔가를 남겨야 해 · 백업하면 날아가면 기능에 문제 · 진행해. 그리고 확장해") ──
  // 걸은 길(route·stampRoute)·산책 중 남긴 자리(응가·소변·친구)·내가 꽂은 핀·가게 방문 도장을 카카오 기록에 같이 맡긴다.
  // 같은 날 가르시아 "위치는 암호화해서 저장해, 그게 안전해 보인다": 지도 기록만 따로 이 휴대폰에서 본인이 정한 비밀번호로 잠가(AES-GCM, PBKDF2) 보낸다 —
  //   서버·운영자는 못 읽고, 비밀번호를 잊으면 지도 기록만 못 되찾는다(나머지 기록은 카카오로 그대로). 비밀번호에서 뽑은 열쇠는 이 휴대폰에만(LOC_KEYSTORE — 백업·옮기기 파일에 안 실음).
  //   새 휴대폰에서 카카오로 되찾으면 잠긴 지도 기록은 LOC_PENDING에 그대로 두고(덮어써서 잃지 않게 — 저장할 때도 그대로 다시 보냄) 비밀번호를 넣으면 풀어서 합친다.
  // 위치정보라 ① site-config.js locBackup 스위치가 켜져 있고(위치기반서비스사업 신고 뒤에 켠다 — privacy.html 약속) ② 이 휴대폰에서
  //   따로 동의했을 때만(LOC_KEY, 기본 꺼짐 · 다른 휴대폰으로 옮겨 가지 않음 — SKIP). 둘 중 하나라도 아니면 위치는 하나도 안 보낸다.
  //   payload()(서버 백업·카카오 기록의 평문 칸)에는 위치를 절대 넣지 않는다 — 잠긴 지도 기록은 account.js가 따로 칸(loc)에 싣는다.
  // 그 전엔 자리 좌표(poopMarks 등)가 의도와 달리 실려 갔다(12/03 자리 남기기 때 빼는 처리를 빠뜨림) — 12/04 고침.
  var LOC_KEY = 'walson_loc_backup';     // { on: true, at }
  var LOC_KEYSTORE = 'walson_loc_key';   // { s: 소금 b64, k: 열쇠 b64 } — 비밀번호에서 뽑은 것
  var LOC_PENDING = 'walson_loc_pending';  // 서버에서 받아 왔지만 아직 못 푼 잠긴 지도 기록(그대로 다시 보낸다)
  var LOC_FIELDS = ['route', 'stampRoute', 'poopMarks', 'peeMarks', 'friendMarks', 'parks'];   // parks: 들른 공원 이름·자리(12/09 walk-merit.js)
  var LOC_ITER = 310000;
  function locSwitch() {
    var v = window.WALSON_CONFIG && WALSON_CONFIG.locBackup;
    if (v === true) return true;
    if (v !== 'admin') return false;
    try { return !!localStorage.getItem('petwalk_admin_token'); } catch (e) { return false; }
  }
  function rd(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function wr(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { /* 이번만 */ } }
  function locKey() { var v = rd(LOC_KEYSTORE); return v && v.s && v.k ? v : null; }
  function locOn() {
    if (!locSwitch()) return false;
    var v = rd(LOC_KEY); return !!(v && v.on && locKey());
  }
  function locPending() {
    if (!locSwitch()) { wr(LOC_PENDING, null); return null; }   // 12/24 스위치를 끄면 못 푼 덩어리도 다시 보내지 않는다(다음 저장에서 서버에서도 빠짐)
    try { var v = localStorage.getItem(LOC_PENDING); return /^l1\./.test(v || '') ? v : null; } catch (e) { return null; } }
  // 비밀번호 + 소금 → 열쇠 바이트(32)
  function locDerive(pw, salt) {
    return crypto.subtle.importKey('raw', enc.encode(String(pw)), 'PBKDF2', false, ['deriveBits']).then(function (base) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: LOC_ITER, hash: 'SHA-256' }, base, 256);
    }).then(function (bits) { return new Uint8Array(bits); });
  }
  function aes(raw, use) { return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, [use]); }
  // 켜기: 새 소금으로 열쇠를 만들어 이 휴대폰에 두고 동의 표시 — 실제로 올리는 건 화면이 account.save()
  function setLoc(on, pw) {
    if (!on) { wr(LOC_KEY, null); wr(LOC_KEYSTORE, null); return Promise.resolve(); }
    if (!pw || String(pw).length < 6) return Promise.reject(new Error('비밀번호는 6글자 이상으로 정해 주세요.'));
    var salt = crypto.getRandomValues(new Uint8Array(16));
    return locDerive(pw, salt).then(function (raw) {
      wr(LOC_KEYSTORE, { s: b64(salt), k: b64(raw) });
      wr(LOC_KEY, { on: true, at: new Date().toISOString() });
      wr(LOC_PENDING, null);
    });
  }
  // 산책을 가리는 칸(backup.js ARRAY_MERGE petwalk_walks와 같은 칸 — 사진 열쇠는 빼고: 서버 기록엔 사진 열쇠가 없어서)
  var WALK_ID = ['date', 'durationMin', 'origMin', 'distanceKm', 'loggedAt', 'endedAt', 'startedAt'];
  function locPlain() {
    var walks = rd('petwalk_walks') || [], out = { v: 1, walks: [], pins: rd('petwalk_pins') || [], visits: rd('petwalk_visits') || [] };
    walks.forEach(function (w) {
      if (!w) return;
      var o = {}, has = false;
      LOC_FIELDS.forEach(function (f) { if (Array.isArray(w[f]) && w[f].length) { o[f] = w[f]; has = true; } });
      if (!has) return;
      WALK_ID.forEach(function (f) { if (w[f] != null) o[f] = w[f]; });
      out.walks.push(o);
    });
    return out;
  }
  // 올릴 잠긴 지도 기록: 못 푼 것이 있으면 그것 그대로(덮어쓰지 않게) → 켜져 있으면 지금 것을 잠가서 → 아니면 null(서버에서 빠짐)
  function locPack() {
    var pend = locPending();
    if (pend) return Promise.resolve(pend);
    if (!locOn()) return Promise.resolve(null);
    var k = locKey(), iv = crypto.getRandomValues(new Uint8Array(12));
    return aes(unb64(k.k), 'encrypt').then(function (key) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(locPlain()))); })
      .then(function (ct) { return 'l1.' + k.s + '.' + b64(iv) + '.' + b64(new Uint8Array(ct)); });
  }
  // 바뀌었는지 볼 요약(평문은 이 휴대폰 안에서만)
  function locSum() { var p = locPending(); return p ? 'p' + summaryOf(p) : locOn() ? summaryOf(locPlain()) : '-'; }
  // 비밀번호로 풀기 → 이 휴대폰 기록에 합치고 열쇠를 그 소금 그대로 둔다(다음 저장도 같은 비밀번호)
  function locUnlock(pw, packed) {
    packed = packed || locPending();
    var p = String(packed || '').split('.');
    if (p.length !== 4 || p[0] !== 'l1') return Promise.reject(new Error('풀 지도 기록이 없어요.'));
    var raw;
    return locDerive(pw, unb64(p[1])).then(function (r) { raw = r; return aes(r, 'decrypt'); })
      .then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, key, unb64(p[3])); })
      .then(null, function () { throw new Error('비밀번호가 맞지 않아요.'); })
      .then(function (buf) {
        var plain = JSON.parse(new TextDecoder().decode(buf)) || {};
        var obj = { app: 'walson', kind: 'backup', v: 2, data: {
          petwalk_walks: JSON.stringify(plain.walks || []), petwalk_pins: JSON.stringify(plain.pins || []), petwalk_visits: JSON.stringify(plain.visits || []) }, photos: {} };
        return window.WalsonBackup.importAll(obj, true).then(function () {
          wr(LOC_KEYSTORE, { s: p[1], k: b64(raw) });
          wr(LOC_KEY, { on: true, at: new Date().toISOString() });
          wr(LOC_PENDING, null);
          return { walks: (plain.walks || []).length, pins: (plain.pins || []).length };
        });
      });
  }
  // 서버에서 받아 온 잠긴 지도 기록 — 이 휴대폰 열쇠로 풀리면 바로 합치고, 아니면 비밀번호를 기다린다(true = 비밀번호 필요)
  function locReceive(packed) {
    if (!/^l1\./.test(packed || '')) return Promise.resolve(false);
    var k = locKey(), p = packed.split('.');
    if (k && k.s === p[1]) {
      return aes(unb64(k.k), 'decrypt').then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[2]) }, key, unb64(p[3])); })
        .then(function (buf) {
          var plain = JSON.parse(new TextDecoder().decode(buf)) || {};
          return window.WalsonBackup.importAll({ app: 'walson', kind: 'backup', v: 2, data: {
            petwalk_walks: JSON.stringify(plain.walks || []), petwalk_pins: JSON.stringify(plain.pins || []), petwalk_visits: JSON.stringify(plain.visits || []) }, photos: {} }, true);
        }).then(function () { return false; }, function () { if (!locSwitch()) return false; wr(LOC_PENDING, packed); return true; });
    }
    if (!locSwitch()) return Promise.resolve(false);   // 꺼져 있으면 비밀번호를 묻지 않는다
    wr(LOC_PENDING, packed);
    return Promise.resolve(true);
  }
  // 비밀번호를 잊었어요 — 못 푼 지도 기록을 버린다(다음 저장부터 서버에서도 빠지거나, 켜져 있으면 이 휴대폰 것으로 바뀐다)
  function locForget() { wr(LOC_PENDING, null); }

  function payload() {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (ALLOW.test(k) && !SKIP.test(k)) data[k] = localStorage.getItem(k);   // 12/11 실을 것 목록(ALLOW)에 있는 것만
    }
    delete data.petwalk_pins; delete data.petwalk_visits;   // 지도 기록은 평문 칸에 안 싣는다 — 잠가서 따로(locPack)
    if (data.petwalk_walks) {
      // 발도장 장소를 알아야 하므로 장소 목록(reward-rules.js)이 없는 화면에서는 올리지 않는다(발도장 없는 백업으로 덮어쓰지 않게).
      // 11/24 전국판 — 발도장이 꺼져 있으면(STAMPS_ON false) 목록이 비어 있는 게 맞다: 그때는 받은 발도장 점 없이 올린다
      // (예전엔 빈 목록이면 "못 읽었어요"로 멈춰서 백업이 늘 실패했을 것)
      var RRb = window.RewardRules, places = RRb && RRb.PLACES;
      if (!places || (!places.length && RRb.STAMPS_ON !== false)) return null;
      try {
        data.petwalk_walks = JSON.stringify((JSON.parse(data.petwalk_walks) || []).map(function (w) {
          var o = {}; Object.keys(w || {}).forEach(function (f) { if (LOC_FIELDS.indexOf(f) < 0 && f !== 'photoKey' && f !== 'photoKeys') o[f] = w[f]; });
          // 걸은 점 대신 '받은 발도장 장소의 가운데 점'만(되살리면 reward-rules.js가 같은 발도장으로 판정한다)
          var hit = [];
          (w && (w.stampRoute || w.route) || []).forEach(function (pt) {
            places.forEach(function (pl) {
              if (pl.pending || !pl.center || hit.indexOf(pl) >= 0) return;
              var dLat = (pt[0] - pl.center[0]) * 111.32, dLng = (pt[1] - pl.center[1]) * 111.32 * Math.cos(pl.center[0] * Math.PI / 180);
              if (Math.sqrt(dLat * dLat + dLng * dLng) <= pl.radiusKm) hit.push(pl);
            });
          });
          if (hit.length) o.stampRoute = hit.map(function (pl) { return [pl.center[0], pl.center[1]]; });
          return o;
        }));
      } catch (e) { delete data.petwalk_walks; }
    }
    if (data.petwalk_profile) {
      try {
        var p = JSON.parse(data.petwalk_profile) || {}; delete p.photo; delete p.photoOrig; delete p.photoFrame;
        // 12/04 버그: 같이 사는 아이(12/03 others)의 사진·원본이 그대로 실려 "사진 빼고"가 아니었고 백업이 몇 MB로 커졌다 — 아이들 사진도 뺀다
        if (Array.isArray(p.others)) p.others = p.others.map(function (o) { var c = {}; Object.keys(o || {}).forEach(function (f) { if (f !== 'photo' && f !== 'photoOrig' && f !== 'photoFrame') c[f] = o[f]; }); return c; });
        data.petwalk_profile = JSON.stringify(p);
      } catch (e) { delete data.petwalk_profile; }
    }
    if (data.walson_friends) {   // 12/11 친구 서버 주인 열쇠는 서버엔 해시만 있으니 평문으로 맡기지 않는다(되찾은 휴대폰은 친구를 다시 켬 — 이 휴대폰 열쇠는 backup.js가 지킴)
      try { var fr = JSON.parse(data.walson_friends) || {}; delete fr.key; data.walson_friends = JSON.stringify(fr); } catch (e) { delete data.walson_friends; }
    }
    if (data.petwalk_azit) {   // 아지트의 워킹패스 사진 도트(사진에서 만든 그림, 11/24)도 사진처럼 빼고 보낸다
      try { var az = JSON.parse(data.petwalk_azit) || {}; delete az.photoDog; delete az.dogPhoto; if (az.kids) Object.keys(az.kids).forEach(function (k) { if (az.kids[k]) { delete az.kids[k].png; delete az.kids[k].art; } }); data.petwalk_azit = JSON.stringify(az); } catch (e) { delete data.petwalk_azit; }
    }
    return data;
  }
  function summaryOf(data) { var s = JSON.stringify(data), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }

  function rpc(name, args) {
    var c = cfg();
    if (!c) return Promise.reject(new Error('서버 백업이 아직 준비되지 않았어요.'));
    return fetch(c.url.replace(/\/$/, '') + '/rest/v1/rpc/' + name, {
      method: 'POST',
      // 새 공개 키(sb_publishable_…)는 apikey 머리말로만 — 예전 anon 키(JWT)일 때만 Authorization도 붙인다
      headers: /^sb_/.test(c.anonKey) ? { 'Content-Type': 'application/json', apikey: c.anonKey }
        : { 'Content-Type': 'application/json', apikey: c.anonKey, Authorization: 'Bearer ' + c.anonKey },
      body: JSON.stringify(args)
    }).then(function (r) {
      if (!r.ok) throw new Error('서버에 닿지 못했어요(' + r.status + '). 잠시 뒤 다시 해 주세요.');
      return r.json();
    }, function () { throw new Error('인터넷 연결을 확인해 주세요.'); });
  }

  function upload(code) {
    if (localStorage.getItem('petwalk_sample_mode') === '1' || localStorage.getItem('walson_trial_backup')) return Promise.reject(new Error('샘플 기록을 보는 중이라 백업하지 않았어요. 샘플을 끄고 다시 해 주세요.'));
    var data = payload();
    if (!data) return Promise.reject(new Error('잠시 뒤 다시 해 주세요(발도장 장소를 아직 못 읽었어요).'));
    var sum = summaryOf(data);
    var obj = { app: 'walson', kind: 'cloud', v: 1, at: new Date().toISOString(), data: data };
    return Promise.all([idOf(code), lock(code, JSON.stringify(obj))]).then(function (a) {
      return rpc('walson_backup_save', { p_id: a[0], p_data: a[1] });
    }).then(function () {
      var s = state() || {};
      s.code = code; s.at = obj.at; s.sum = sum;
      setState(s);
      var walks = 0; try { walks = (JSON.parse(data.petwalk_walks || '[]') || []).length; } catch (e) { walks = 0; }
      return { at: obj.at, walks: walks };
    });
  }

  var api = {
    available: function () { return !!cfg() && !!(window.crypto && crypto.subtle); },
    state: state,
    // 올릴 내용·요약 — 카카오로 기록 지키기(account.js)도 같은 것을 맡긴다(무엇을 싣는지는 여기 ALLOW·SKIP·payload 한 곳)
    payload: payload, summaryOf: summaryOf,
    // 지도 기록(위치)도 맡기기 — locSwitch: 운영자 스위치(신고 뒤) · locOn: 이 휴대폰 동의·열쇠까지 · setLoc(on, 비밀번호): 켜기·끄기(끄면 화면이 바로 다시 올려 서버에서 뺀다)
    // locPack·locSum: account.js가 따로 칸에 싣는 잠긴 지도 기록 · locReceive·locUnlock·locForget: 새 휴대폰에서 받아 풀기
    locSwitch: locSwitch, locOn: locOn, setLoc: setLoc, locPack: locPack, locSum: locSum,
    locPending: function () { return !!locPending(); }, locUnlock: locUnlock, locReceive: locReceive, locForget: locForget,
    normCode: normCode,
    // 처음 켜기(동의 뒤) — 코드를 만들고 첫 백업. 실패하면 켜지 않는다
    // 12/04 가르시아 "비회원은 서버 백업 못 한다": 새로 켜기는 막는다 — 서버 백업은 카카오로 기록 지키기(account.js) 하나로.
    //   이미 켠 휴대폰은 그대로 올리고(기록이 낡지 않게)·코드로 되찾기·지우기도 그대로 — 위치는 이 길로 안 보낸다.
    canStart: function () { return false; },
    enable: function () {
      return Promise.reject(new Error('서버 백업은 카카오로 기록 지키기로 바뀌었어요.'));
    },
    _enableOld: function () {
      var code = newCode();
      setState({ code: code, auto: true, consentAt: new Date().toISOString() });
      return upload(code).then(function (r) { r.code = code; return r; }, function (e) { setState(null); throw e; });
    },
    backupNow: function () { var s = state(); return s && s.code ? upload(s.code) : Promise.reject(new Error('서버 백업이 꺼져 있어요.')); },
    setAuto: function (on) { var s = state(); if (s) { s.auto = !!on; setState(s); } },
    // 서버에서 지우고 끄기
    disable: function () {
      var s = state();
      if (!s || !s.code) { setState(null); return Promise.resolve(); }
      return idOf(s.code).then(function (id) { return rpc('walson_backup_delete', { p_id: id }); }).then(function () { setState(null); });
    },
    // 코드로 꺼내기 → { obj(backup.js importAll이 받는 모양), at, walks, name }
    fetchByCode: function (raw) {
      var code = normCode(raw);
      if (!code) return Promise.reject(new Error('복구 코드를 다시 확인해 주세요(WALSON-으로 시작하는 16글자).'));
      return idOf(code).then(function (id) { return rpc('walson_backup_load', { p_id: id }); }).then(function (rows) {
        if (!rows || !rows.length) throw new Error('이 코드로 맡긴 백업이 없어요.');
        return unlock(code, rows[0].data);
      }).then(function (text) {
        var obj = JSON.parse(text), p = {};
        try { p = JSON.parse(obj.data.petwalk_profile || '{}') || {}; } catch (e) { p = {}; }
        var walks = 0; try { walks = (JSON.parse(obj.data.petwalk_walks || '[]') || []).length; } catch (e) { walks = 0; }
        return { code: code, obj: { app: 'walson', kind: 'backup', v: 2, at: obj.at, data: obj.data, photos: {} }, at: obj.at, walks: walks, name: p.name || '' };
      });
    },
    // 되살린 뒤 같은 코드로 계속 백업(되살리기는 이 기기 기록을 바꾸며 이 칸도 지워지므로 다시 적는다)
    adopt: function (code) { setState({ code: code, auto: true, consentAt: new Date().toISOString(), at: null, sum: null, saved: true }); },
    // 복구 코드를 보관했다고 누름(11/23 — 안 챙기면 백업이 있어도 못 찾으니, 누를 때까지 [오늘]에 한 줄로 알린다)
    markSaved: function () { var s = state(); if (s) { s.saved = true; setState(s); } },
    // [오늘] 맨 위 한 줄: 켰는데 코드 보관을 아직 안 눌렀으면
    remind: function (before) {
      var s = state();
      if (!api.available() || !s || !s.code || s.saved || !before || !before.parentNode) return;
      var a = document.createElement('a');
      a.href = 'profile.html#cloud';
      a.style.cssText = 'display:block;margin:0 0 12px;padding:10px 14px;border-radius:14px;border:1.5px dashed var(--accent);background:var(--panel);color:var(--ink);font-size:13px;font-weight:800;text-decoration:none;line-height:1.5;';
      a.textContent = '복구 코드를 보관하셨나요? 코드가 없으면 서버 백업을 되찾을 수 없어요 — [프로필]에서 보기';
      before.parentNode.insertBefore(a, before);
    },
    // 묻기 — 지금 물을 때면 산책 기록이 있는 날 수, 아니면 0([산책]이 부른다)
    // 지금 물을 때면 { n, why } — why 'walk' = 산책 기록 있는 날 5일, 'visit' = 서로 다른 3일 열어 봄(12/04). 아니면 null
    dueInfo: function () {
      var s = state(), a = askState(), t = dayKey(new Date());
      if (!api.available() || (s && s.code)) return null;
      if (!(window.WalsonAccount && WalsonAccount.available && WalsonAccount.available())) return null;   // 12/04 비회원 서버 백업 없음 — 카카오가 열린 기기에서만 묻는다
      if (window.WalsonAccount && WalsonAccount.signedIn && WalsonAccount.signedIn()) return null;   // 카카오로 이미 지키는 중(account.js)
      try {
        if (localStorage.getItem('petwalk_sample_mode') === '1' || localStorage.getItem('walson_trial_backup') || localStorage.getItem('petwalk_active_walk') || localStorage.getItem('petwalk_active_route')) return null;
      } catch (e) { return null; }
      if (window.WalsonInApp && WalsonInApp.name) return null;
      if (a.until && t < a.until) return null;
      var n = walkedDays(), v = visitList().length;
      if (n >= ASK_DAYS) return { n: n, why: 'walk' };
      if (v >= ASK_VISITS) return { n: v, why: 'visit' };
      return null;
    },
    // 판으로 묻기는 하루 한 번까지, 방 위 띠(아지트)는 [나중에]·✕ 전까지 늘
    askDue: function () { var d = api.dueInfo(), a = askState(); return d && a.last !== dayKey(new Date()) ? d.n : 0; },
    askWhy: function () { var d = api.dueInfo(); return d ? d.why : ''; },
    bandDue: function () { return !!api.dueInfo(); },
    askShown: function () { var a = askState(); a.last = dayKey(new Date()); setAsk(a); },
    askLater: function () { var a = askState(), d = new Date(); d.setDate(d.getDate() + ASK_AGAIN); a.until = dayKey(d); setAsk(a); },
    // 화면을 열 때: 켜져 있고 자동이고 내용이 바뀌었으면 조용히 올린다(10분에 한 번까지)
    autoSync: function () {
      var s = state();
      if (!api.available() || !s || !s.code || s.auto === false) return;
      if (localStorage.getItem('petwalk_sample_mode') === '1' || localStorage.getItem('walson_trial_backup')) return;
      var last = Number(sessionStorage.getItem('walson_cloud_try') || 0);
      if (Date.now() - last < 10 * 60 * 1000) return;
      var pl = payload();
      if (!pl || summaryOf(pl) === s.sum) return;
      try { sessionStorage.setItem('walson_cloud_try', String(Date.now())); } catch (e) { /* 그대로 */ }
      upload(s.code).catch(function () { /* 다음에 다시 */ });
    }
  };
  window.WalsonCloud = api;
  if (document.readyState === 'complete') setTimeout(api.autoSync, 1500);
  else window.addEventListener('load', function () { setTimeout(api.autoSync, 1500); });
})();
