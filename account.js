// 카카오로 기록 지키기(가입) — 전역 window.WalsonAccount. (2026-12-01 가르시아 "사용 중에 가입을 유도하는 걸 말한 거야 — 써 보다가 가입을 권하는" → "그러자")
// 왜: 복구 코드 백업(cloud-backup.js)은 긴 코드를 따로 챙겨야 한다 — 카카오로 다시 들어오기만 하면 되찾게.
//   처음엔 가입 없이 쓰고, 산책 기록이 5일 쌓이면 [산책]에서 권한다(cloud-backup.js askDue — 이 스위치가 켜져 있으면 [카카오로 시작하기]).
// 흐름: 프로필 동의 칸(만 14세·동의 체크) → [동의하고 카카오로 시작] → Supabase 로그인(PKCE — 주소엔 한 번 쓰는 코드만 오고 토큰은 안 실린다) →
//   카카오 → profile.html?code=… 로 돌아와 세션으로 바꿈 → 서버에 맡긴 기록이 있으면 되찾거나(이 휴대폰에 기록이 없을 때) 합치고(있을 때),
//   없으면 이 휴대폰 기록을 맡긴다. 로그인한 동안은 화면을 열 때 바뀐 게 있으면 자동으로 다시 올린다(10분에 한 번까지).
// 올리는 것: 서버 백업과 같다(cloud-backup.js payload — 걸은 길·좌표·핀·가게 방문 도장·사진·토큰 빼고).
//   잠그지 않는다 — 카카오만으로 되찾으려면 서버가 풀 수 있어야 해서. 그래서 운영자가 볼 수 있다(개인정보 안내 #account, 동의 칸에 적음).
//   지도 기록(위치)은 다르다(12/04 가르시아 "위치는 암호화해서 저장해"): 따로 동의하면 본인 비밀번호로 잠근 덩어리를 같은 줄 data.loc에 — 운영자도 못 읽음(cloud-backup.js locPack).
//   12/04 가르시아 "비회원은 서버 백업 못 한다" — 서버에 맡기는 길은 이것 하나(복구 코드 백업은 새로 못 켬).
// 받는 곳: site-config.js cloudBackup(같은 Supabase)에 account: true일 때만 — 아니면 화면에 안 보이고 아무것도 보내지 않는다.
//   서버 쪽: docs/supabase-account.sql(본인 칸만 읽고 쓰기 · 탈퇴 함수). 카카오 앱·Supabase 공급자 설정은 hq 남은 일(가르시아).
//   가입을 여는 날 = 위치기반서비스사업 '사업 개시'로 볼 수 있다(11/23 위치정보지원센터 답) — 켜기 전에 신고 준비(LBS_REPORT_DRAFT.md).
(function () {
  var KEY = 'walson_account';        // { at, rt, exp(ms), uid, name, since, savedAt, sum } — 백업·옮기기 파일에 싣지 않는다(cloud-backup.js·backup.js SKIP)
  var PKCE = 'walson_account_pkce';  // { v(검증 글자), at } — 카카오에 다녀오는 동안만
  var TABLE = 'walson_account_backups';
  var pendingCode = null, pendingError = null, refreshing = null;

  // 스위치: true = 모두 · 'admin' = 운영자 기기(GitHub 토큰 petwalk_admin_token — 모델하우스 편집과 같은 것)에서만 · 그 밖 = 끔(12/03 가르시아 "배포해 두고 관리자만").
  //   'admin'은 화면만 가리는 것 — 진짜 문은 서버(docs/supabase-account.sql 가입 문: 처음 한 명만 받고 그 뒤 새 가입은 서버가 거절)
  function adminDevice() { try { return !!localStorage.getItem('petwalk_admin_token'); } catch (e) { return false; } }
  // 초대(12/03 가르시아 "원하는 유저만 열어 주는 기능"): 운영자가 보낸 링크 ?invite=코드로 들어오면 이 휴대폰에 기억(walson_invite — 백업·옮기기 파일엔 안 실음).
  //   'admin' 동안엔 운영자 기기와 초대받은 기기에만 보인다. 서버도 코드를 확인한다(supabase-account.sql walson_invite_open·confirm — 코드는 한 번만).
  var INVITE = 'walson_invite';
  function invite() { try { var v = localStorage.getItem(INVITE) || ''; return /^[A-F0-9]{8}$/.test(v) ? v : ''; } catch (e) { return ''; } }
  (function catchInvite() {
    try {
      var q = new URLSearchParams(location.search), v = String(q.get('invite') || '').trim().toUpperCase();
      if (!q.has('invite')) return;
      if (/^[A-F0-9]{8}$/.test(v)) localStorage.setItem(INVITE, v);
      q.delete('invite');
      var left = q.toString();
      history.replaceState(history.state, '', location.pathname + (left ? '?' + left : '') + location.hash);
    } catch (e) { /* 그대로 */ }
  })();
  function invited() { return !adminDevice() && !!invite(); }
  function conf() {
    var c = window.WALSON_CONFIG || {}, b = c.cloudBackup;
    if (!(b && b.url && b.anonKey)) return null;
    return c.account === true || (c.account === 'admin' && (adminDevice() || !!invite())) ? b : null;
  }
  function base() { return conf().url.replace(/\/$/, ''); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } }
  function write(k, v) { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) { /* 이번만 */ } }
  function sample() { try { return localStorage.getItem('petwalk_sample_mode') === '1'; } catch (e) { return false; } }
  function b64url(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function headers(token) {
    var h = { 'Content-Type': 'application/json', apikey: conf().anonKey };
    if (token) h.Authorization = 'Bearer ' + token;   // 로그인한 사람의 토큰(공개 키는 apikey에만 — cloud-backup.js와 같음)
    return h;
  }
  function answer(r) {
    return r.text().then(function (t) {
      var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
      if (!r.ok) {
        var e = new Error((j && (j.error_description || j.msg || j.message)) ? '서버가 받지 않았어요(' + (j.error_description || j.msg || j.message) + ').' : '서버에 닿지 못했어요(' + r.status + '). 잠시 뒤 다시 해 주세요.');
        e.status = r.status; throw e;
      }
      return j;
    });
  }
  function offline() { throw new Error('인터넷 연결을 확인해 주세요.'); }
  function walksIn(data) { try { return (JSON.parse((data && data.petwalk_walks) || '[]') || []).length; } catch (e) { return 0; } }

  // 로그인·갱신 답 → 이 휴대폰에 남길 세션(닉네임은 카카오가 준 것 — 화면에 "○○로 로그인됨"만)
  function keep(r, old) {
    old = old || {};
    var u = r.user || {}, m = u.user_metadata || {};
    var s = { at: r.access_token, rt: r.refresh_token,
      exp: r.expires_at ? r.expires_at * 1000 : Date.now() + (Number(r.expires_in) || 3600) * 1000,
      uid: u.id || old.uid, name: String(m.name || m.full_name || m.user_name || m.preferred_username || old.name || '').slice(0, 20),
      since: old.since || new Date().toISOString(), savedAt: old.savedAt || null, sum: old.sum || null };
    write(KEY, s);
    return s;
  }
  // 쓸 수 있는 세션(시간이 다 됐으면 갱신 — 갱신이 거절되면 로그아웃된 것으로)
  function session() {
    var s = read(KEY);
    if (!s || !s.rt) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    if (s.at && s.exp - 60000 > Date.now()) return Promise.resolve(s);
    if (refreshing) return refreshing;
    refreshing = fetch(base() + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: headers(), body: JSON.stringify({ refresh_token: s.rt }) })
      .then(answer, offline)
      .then(function (r) { refreshing = null; return keep(r, s); }, function (e) {
        refreshing = null;
        if (e.status >= 400 && e.status < 500) { write(KEY, null); throw new Error('로그인이 풀렸어요. 카카오로 다시 들어와 주세요.'); }
        throw e;
      });
    return refreshing;
  }
  function rest(method, path, body, prefer) {
    return session().then(function (s) {
      var h = headers(s.at); if (prefer) h.Prefer = prefer;
      return fetch(base() + path, { method: method, headers: h, body: body == null ? undefined : JSON.stringify(body) })
        .then(answer, offline).then(function (j) { return { s: s, j: j }; });
    });
  }

  // ── 카카오로 다녀오기 ──
  // 돌아올 곳은 늘 profile.html(Supabase 대시보드 Redirect URLs에 이 주소를 넣어야 한다 — hq 설정 목록)
  function backUrl() { return location.origin + location.pathname.replace(/[^/]*$/, '') + 'profile.html'; }
  function start() {
    if (!conf()) return Promise.reject(new Error('카카오 로그인이 아직 준비되지 않았어요.'));
    if (sample()) return Promise.reject(new Error('샘플 기록을 보는 중이에요. 샘플을 끄고 다시 해 주세요.'));
    var v = b64url(crypto.getRandomValues(new Uint8Array(32)));
    // 초대받은 기기는 카카오로 가기 직전 서버에 코드를 보여 10분짜리 표를 연다(운영자 기기는 건너뜀)
    var gate = invited() ? fetch(base() + '/rest/v1/rpc/walson_invite_open', { method: 'POST', headers: headers(), body: JSON.stringify({ p_code: invite() }) })
      .then(answer, offline).then(function (ok) { if (ok !== true) throw new Error('초대 코드를 쓸 수 없어요(이미 썼거나 없는 코드예요). 보낸 사람에게 물어봐 주세요.'); }) : Promise.resolve();
    return gate.then(function () { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)); }).then(function (h) {
      write(PKCE, { v: v, at: Date.now() });
      location.assign(base() + '/auth/v1/authorize?provider=kakao&redirect_to=' + encodeURIComponent(backUrl()) +
        '&code_challenge=' + b64url(new Uint8Array(h)) + '&code_challenge_method=s256');
    });
  }
  // 돌아오면 주소의 코드·오류를 바로 걷어 낸다(주소창·뒤로 가기·공유에 남지 않게) — 마무리는 화면이 finish()로
  (function catchReturn() {
    try {
      if (!read(PKCE)) return;   // 우리가 보낸 로그인이 아니면 손대지 않음
      var q = new URLSearchParams(location.search), hq = new URLSearchParams(location.hash.replace(/^#/, ''));
      var code = q.get('code'), err = q.get('error_description') || q.get('error') || hq.get('error_description') || hq.get('error');
      if (!code && !err) return;
      pendingCode = code || null; pendingError = err ? String(err) : null;
      ['code', 'error', 'error_code', 'error_description', 'state'].forEach(function (k) { q.delete(k); });
      var left = q.toString(), hash = hq.get('error') ? '' : location.hash;
      history.replaceState(history.state, '', location.pathname + (left ? '?' + left : '') + hash);
    } catch (e) { /* 그대로 */ }
  })();
  // 돌아온 화면(profile.html)이 부른다 → { remote: 서버에 맡긴 기록(없으면 null) } — 합치기·되찾기는 화면이 정한다
  function finish() {
    var p = read(PKCE); write(PKCE, null);
    if (pendingError) { var why = pendingError; pendingError = null; pendingCode = null; return Promise.reject(new Error('카카오 로그인을 마치지 못했어요(' + why + ').')); }
    var code = pendingCode; pendingCode = null;
    if (!code || !p || !p.v) return Promise.reject(new Error('카카오 로그인을 처음부터 다시 해 주세요.'));
    return fetch(base() + '/auth/v1/token?grant_type=pkce', { method: 'POST', headers: headers(), body: JSON.stringify({ auth_code: code, code_verifier: p.v }) })
      .then(answer, offline)
      .then(function (r) {
        keep(r, null);
        if (!invited()) return fetchMine();
        // 초대받은 기기: 같은 코드로 한 번 더 확인해야 서버가 기록 칸을 열어 준다
        return rest('POST', '/rest/v1/rpc/walson_invite_confirm', { p_code: invite() }).then(function (x) {
          if (x.j !== true) { write(KEY, null); throw new Error('초대 코드를 확인하지 못했어요. 보낸 사람에게 새 코드를 받아 주세요.'); }
          return fetchMine();
        });
      })
      .then(function (remote) { return { remote: remote }; });
  }

  // ── 맡기기·꺼내기 ──
  function save() {
    var C = window.WalsonCloud, s0 = read(KEY);
    if (!s0 || !s0.uid) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    if (sample()) return Promise.reject(new Error('샘플 기록을 보는 중이라 올리지 않았어요. 샘플을 끄고 다시 해 주세요.'));
    var data = C && C.payload ? C.payload() : null;
    if (!data) return Promise.reject(new Error('잠시 뒤 다시 해 주세요.'));
    var sum = C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-'), at = new Date().toISOString();
    return (C.locPack ? C.locPack() : Promise.resolve(null)).then(function (loc) {
      var row = { app: 'walson', kind: 'account', v: 1, at: at, data: data };
      if (loc) row.loc = loc;   // 잠긴 지도 기록(없으면 칸째 빠져 서버에서도 빠진다)
      return rest('POST', '/rest/v1/' + TABLE + '?on_conflict=user_id', { user_id: s0.uid, data: row }, 'resolution=merge-duplicates,return=minimal');
    }).then(function (x) {
      var s = read(KEY) || x.s; s.savedAt = at; s.sum = sum; write(KEY, s);
      return { at: at, walks: walksIn(data) };
    });
  }
  // 서버에 맡긴 내 기록 → { obj(backup.js importAll이 받는 모양), at, walks, name } 또는 null
  function fetchMine() {
    var s0 = read(KEY);
    if (!s0 || !s0.uid) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    return rest('GET', '/rest/v1/' + TABLE + '?select=data,updated_at&user_id=eq.' + encodeURIComponent(s0.uid)).then(function (x) {
      var row = x.j && x.j[0], d = row && row.data;
      if (!d || !d.data) return null;
      var p = {}; try { p = JSON.parse(d.data.petwalk_profile || '{}') || {}; } catch (e) { p = {}; }
      return { obj: { app: 'walson', kind: 'backup', v: 2, at: d.at, data: d.data, photos: {} }, at: d.at || row.updated_at, walks: walksIn(d.data), name: p.name || '', loc: d.loc || null };
    });
  }
  // 로그아웃 — 이 휴대폰에서만(기록은 그대로, 서버에 맡긴 것도 그대로)
  function logout() {
    var s = read(KEY);
    write(KEY, null);
    if (!s || !s.at || !conf()) return Promise.resolve();
    return fetch(base() + '/auth/v1/logout?scope=local', { method: 'POST', headers: headers(s.at) }).then(function () {}, function () {});
  }
  // 탈퇴 — 계정과 서버에 맡긴 기록을 지운다(docs/supabase-account.sql walson_account_delete). 이 휴대폰 기록은 그대로
  function remove() {
    return rest('POST', '/rest/v1/rpc/walson_account_delete', {}).then(function () { write(KEY, null); });
  }
  // 화면을 열 때: 로그인해 있고 내용이 바뀌었으면 조용히 올린다(10분에 한 번까지)
  function autoSync() {
    if (!conf() || !read(KEY) || sample() || pendingCode || pendingError) return;
    var last = 0; try { last = Number(sessionStorage.getItem('walson_account_try') || 0); } catch (e) { last = 0; }
    if (Date.now() - last < 10 * 60 * 1000) return;
    var C = window.WalsonCloud, data = C && C.payload ? C.payload() : null;
    if (!data || C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-') === (read(KEY) || {}).sum) return;
    try { sessionStorage.setItem('walson_account_try', String(Date.now())); } catch (e) { /* 그대로 */ }
    save().catch(function () { /* 다음에 다시 */ });
  }

  window.WalsonAccount = {
    available: function () { return !!conf() && !!(window.crypto && crypto.subtle) && !!(window.WalsonCloud && WalsonCloud.payload); },
    signedIn: function () { var s = read(KEY); return !!(conf() && s && s.rt); },
    state: function () { return read(KEY); },
    returning: function () { return !!(pendingCode || pendingError); },
    start: start, finish: finish, save: save, fetchMine: fetchMine, logout: logout, remove: remove
  };
  if (document.readyState === 'complete') setTimeout(autoSync, 1800);
  else window.addEventListener('load', function () { setTimeout(autoSync, 1800); });
})();
