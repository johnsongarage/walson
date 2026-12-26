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
  // 이 휴대폰 기록이 어느 카카오 것인지 { uid } — 로그아웃해도 남는다. 다른 카카오로 들어오면 섞기 전에 묻는다(finish → choose, 12/24 가르시아 "그대로 두고 고쳐줘")
  var OWNER = 'walson_account_owner';
  var pendingCode = null, pendingError = null, pendingState = null, refreshing = null;

  // 스위치: true = 모두 · 'admin' = 운영자 기기(GitHub 토큰 petwalk_admin_token — 모델하우스 편집과 같은 것)에서만 · 그 밖 = 끔(12/03 가르시아 "배포해 두고 관리자만").
  //   'admin'은 화면만 가리는 것 — 진짜 문은 서버(docs/supabase-account.sql 가입 문: 처음 한 명만 받고 그 뒤 새 가입은 서버가 거절)
  function adminDevice() { try { return !!localStorage.getItem('petwalk_admin_token'); } catch (e) { return false; } }
  // 초대(12/03 가르시아 "원하는 유저만 열어 주는 기능"): 운영자가 보낸 링크 ?invite=코드로 들어오면 이 휴대폰에 기억(walson_invite — 백업·옮기기 파일엔 안 실음).
  //   'admin' 동안엔 운영자 기기와 초대받은 기기에만 보인다. 서버도 코드를 확인한다(walson_invite_open·confirm).
  //   12/24 링크 하나로 여러 명(hq walson/docs/supabase-invite-link.sql, 만들기 invite-admin.html) — 한 번 가입한 사람은 링크가 차거나 닫혀도 다시 들어온다.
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
  // 모두에게 열리면(true) 초대는 더 묻지 않는다 — 예전 링크를 눌렀던 휴대폰이 '자리가 다 찼어요'로 막히지 않게(12/26)
  function isOpen() { return (window.WALSON_CONFIG || {}).account === true; }
  function invited() { return !isOpen() && !adminDevice() && !!invite(); }
  var SHUT = '지금은 새로 가입할 수 없어요. 잠시 뒤 다시 해 주세요.';   // 앱은 열렸는데 서버 문이 닫혀 있을 때(여는 날 사이 · 급히 닫은 때)
  var NO_SEAT = '초대 자리가 다 찼거나 닫혔어요. 보낸 사람에게 물어봐 주세요.';
  // 초대 상태(화면에 먼저 알리기): open · full · closed · none. 못 물어보면 open으로 보고 나아간다 — 진짜 확인은 서버가 가입 때 한다
  function inviteState() {
    if (!invited() || !conf()) return Promise.resolve('');
    return fetch(base() + '/rest/v1/rpc/walson_invite_state', { method: 'POST', headers: headers(), body: JSON.stringify({ p_code: invite() }) })
      .then(answer).then(function (s) { return /^(open|full|closed|none)$/.test(s) ? s : 'open'; }, function () { return 'open'; });
  }
  // 로그인만(12/24 가르시아 "로그인 버튼이 달린 화면" — login.html): 이미 가입한 사람이 초대 링크 없이 들어온다. 새 가입은 여기로 안 된다(finish가 서버에 물어봄).
  //   로그인했거나 했던 휴대폰(KEY·OWNER)과 카카오에 다녀오는 30분 동안은 이 기능이 열려 있다
  var NOT_JOINED = '이 카카오로는 아직 가입하지 않았어요. 초대 링크로 먼저 가입해 주세요.';
  var loginGo = (function () { var p = read(PKCE); return !!(p && p.lo && Date.now() - p.at < 30 * 60 * 1000); })();
  function known() { return loginGo || !!read(KEY) || !!read(OWNER); }
  function conf() {
    var c = window.WALSON_CONFIG || {}, b = c.cloudBackup;
    if (!(b && b.url && b.anonKey)) return null;
    return c.account === true || (c.account === 'admin' && (adminDevice() || !!invite() || known())) ? b : null;
  }
  function base() { return conf().url.replace(/\/$/, ''); }
  // 카카오에 닉네임만 묻기(12/12 가르시아 "그러자"): Supabase의 카카오 로그인은 이메일·프로필 사진을 늘 같이 묻는다(supabase/auth kakao.go가 박아 둠).
  //   그래서 키가 있으면 앱이 카카오에 openid·profile_nickname만 물어 받은 신분증(id_token)을 Supabase에 건넨다(grant_type=id_token).
  //   키(카카오 REST API 키 — 주소에 실리는 공개 값)를 site-config.js kakaoLogin.key에 넣기 전엔 예전 길(Supabase가 카카오로 보냄) 그대로.
  //   준비(hq 남은 일): 카카오 앱 OpenID Connect 켬 · Redirect URI에 profile.html · 클라이언트 시크릿 '사용 안 함'(브라우저는 비밀 값을 못 가짐)
  //   · Supabase Kakao 공급자 Client IDs에 같은 키 · 'Allow users without an email' 켬.
  function kakaoKey() { var k = (window.WALSON_CONFIG || {}).kakaoLogin; return k && /^[0-9a-f]{20,64}$/i.test(k.key || '') ? k.key : ''; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } }
  function write(k, v) { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) { /* 이번만 */ } }
  function sample() { try { return localStorage.getItem('petwalk_sample_mode') === '1' || !!localStorage.getItem('walson_trial_backup'); /* 12/22 5분 체험 중의 가짜 산책이 내 계정에 올라가지 않게 */ } catch (e) { return false; } }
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
        e.status = r.status; e.code = String((j && (j.error_code || j.error || j.code)) || ''); e.text = String((j && (j.error_description || j.msg || j.message)) || '');
        if (r.status === 429) e.message = '지금 들어오는 사람이 많아요. 잠시 뒤 다시 해 주세요.';
        throw e;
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
    if (old.hold) s.hold = 1;
    write(KEY, s);
    return s;
  }
  function own(uid) { if (uid) write(OWNER, { uid: uid }); }
  function ended(e) {
    return e.status >= 400 && e.status < 500 && e.status !== 429 &&
      (/^(refresh_token_not_found|refresh_token_already_used|session_not_found|session_expired|user_not_found|user_banned|invalid_grant)$/.test(e.code || '') || /refresh token/i.test(e.text || ''));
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
        var now = read(KEY); if (now && now.rt && now.rt !== s.rt) return now;   // 다른 창이 먼저 갱신함
        // 12/24 붐빔(429)·점검 같은 잠깐의 거절은 로그인을 그대로 두고 다음에 다시. 서버가 '이 로그인은 끝났다'고 할 때만 푼다
        if (ended(e)) { own(s.uid); write(KEY, null); throw new Error('로그인이 풀렸어요. 카카오로 다시 들어와 주세요.'); }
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
  // login — 로그인만(가입 동의 없이). 운영자·초대 표시가 없는 휴대폰은 늘 로그인만
  function start(login) {
    login = login === true || ((window.WALSON_CONFIG || {}).account === 'admin' && !adminDevice() && !invite());
    if (login) { loginGo = true; try { localStorage.removeItem('walson_account_locwant'); } catch (e) { /* 그대로 */ } }   // 로그인만 할 땐 앞서 누르다 만 위치 동의를 쓰지 않는다
    if (!conf()) return Promise.reject(new Error('카카오 로그인이 아직 준비되지 않았어요.'));
    if (sample()) return Promise.reject(new Error('샘플 기록을 보는 중이에요. 샘플을 끄고 다시 해 주세요.'));
    var v = b64url(crypto.getRandomValues(new Uint8Array(32)));
    // 초대받은 기기는 카카오로 가기 직전 서버에 코드를 보여 10분짜리 표를 연다(운영자 기기는 건너뜀)
    var gate = invited() && !login ? fetch(base() + '/rest/v1/rpc/walson_invite_open', { method: 'POST', headers: headers(), body: JSON.stringify({ p_code: invite() }) })
      .then(answer, offline).then(function (ok) { if (ok !== true) throw new Error('없는 초대예요. 받은 링크를 다시 눌러 주세요.'); }) : Promise.resolve();
    if (kakaoKey()) {
      var nonce = b64url(crypto.getRandomValues(new Uint8Array(24))), state = b64url(crypto.getRandomValues(new Uint8Array(12))), ch;
      return gate.then(function () { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)); }).then(function (h) {
        ch = b64url(new Uint8Array(h));
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce));
      }).then(function (nh) {
        write(PKCE, { v: v, at: Date.now(), k: 1, n: nonce, st: state, lo: login ? 1 : 0 });
        location.assign('https://kauth.kakao.com/oauth/authorize?response_type=code&client_id=' + encodeURIComponent(kakaoKey()) +
          '&redirect_uri=' + encodeURIComponent(backUrl()) + '&scope=openid,profile_nickname&nonce=' + hex(nh) + '&state=' + state +
          '&code_challenge=' + ch + '&code_challenge_method=S256');
      });
    }
    return gate.then(function () { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)); }).then(function (h) {
      write(PKCE, { v: v, at: Date.now(), lo: login ? 1 : 0 });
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
      pendingCode = code || null; pendingError = err ? String(err) : null; pendingState = q.get('state');
      ['code', 'error', 'error_code', 'error_description', 'state'].forEach(function (k) { q.delete(k); });
      var left = q.toString(), hash = hq.get('error') ? '' : location.hash;
      history.replaceState(history.state, '', location.pathname + (left ? '?' + left : '') + hash);
    } catch (e) { /* 그대로 */ }
  })();
  // 돌아온 화면(profile.html)이 부른다 → { remote: 서버에 맡긴 기록(없으면 null) } — 합치기·되찾기는 화면이 정한다
  function finish() {
    var p = read(PKCE), login = !!(p && p.lo); write(PKCE, null);
    if (login) return finishWith(p, true).then(null, function (e) { e.login = true; e.nojoin = e.message === NOT_JOINED; throw e; });
    return finishWith(p, false);
  }
  function finishWith(p, login) {
    if (pendingError) { var why = pendingError; pendingError = null; pendingCode = null; if (login && /saving new user/i.test(why)) return Promise.reject(new Error(NOT_JOINED)); if (/saving new user/i.test(why)) return Promise.reject(new Error(invited() ? NO_SEAT : SHUT)); return Promise.reject(new Error(/denied/i.test(why) ? '로그인을 취소했어요.' : '카카오 로그인을 마치지 못했어요(' + why + ').')); }
    var code = pendingCode; pendingCode = null;
    if (!code || !p || !p.v) return Promise.reject(new Error('카카오 로그인을 처음부터 다시 해 주세요.'));
    var signIn;
    if (p.k) {
      // 카카오에서 바로 돌아옴: 코드 → 카카오 토큰(id_token) → Supabase 세션. 카카오가 준 토큰은 여기서만 쓰고 두지 않는다
      if (!pendingState || pendingState !== p.st) { pendingState = null; return Promise.reject(new Error('카카오 로그인을 처음부터 다시 해 주세요.')); }
      pendingState = null;
      signIn = fetch('https://kauth.kakao.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
        body: new URLSearchParams({ grant_type: 'authorization_code', client_id: kakaoKey(), redirect_uri: backUrl(), code: code, code_verifier: p.v }).toString() })
        .then(answer, offline).then(function (t) {
          if (!t || !t.id_token) throw new Error('카카오가 로그인 정보를 주지 않았어요(OpenID Connect 설정을 확인해 주세요).');
          return fetch(base() + '/auth/v1/token?grant_type=id_token', { method: 'POST', headers: headers(),
            body: JSON.stringify({ provider: 'kakao', id_token: t.id_token, access_token: t.access_token, nonce: p.n }) }).then(answer, offline);
        });
    } else {
      signIn = fetch(base() + '/auth/v1/token?grant_type=pkce', { method: 'POST', headers: headers(), body: JSON.stringify({ auth_code: code, code_verifier: p.v }) })
        .then(answer, offline);
    }
    return signIn.then(null, function (e) { throw /saving new user/i.test(e.text || '') ? new Error(login ? NOT_JOINED : invited() ? NO_SEAT : SHUT) : e; })
      .then(function (r) {
        keep(r, { hold: 1 });   // 누구 기록인지 가리기 전엔 저절로 올리지 않게(hold)
        if (login ? adminDevice() : !invited()) return sameOwner();
        // 로그인만: 빈 코드로 물으면 이미 가입한 사람만 true(walson_invite_confirm) — 아니면 들이지 않는다
        if (login) return rest('POST', '/rest/v1/rpc/walson_invite_confirm', { p_code: '' }).then(function (x) {
          if (x.j !== true) return logout().then(function () { throw new Error(NOT_JOINED); });
          return sameOwner();
        });
        // 초대받은 기기: 같은 코드로 한 번 더 확인해야 서버가 기록 칸을 열어 준다
        return rest('POST', '/rest/v1/rpc/walson_invite_confirm', { p_code: invite() }).then(function (x) {
          if (x.j !== true) { write(KEY, null); throw new Error(NO_SEAT); }
          return sameOwner();
        });
      });
  }
  // 이 휴대폰 기록이 지금 들어온 카카오 것인가 → 맞으면 { remote }, 다른 사람 것이면 { other: { name, walks } }(화면이 묻고 choose를 부른다)
  function aside() { return script('account-aside.js?v=1', function () { return !!window.WalsonAside; }).then(function () { return window.WalsonAside; }); }
  function hereInfo() { var p = read('petwalk_profile') || {}; return { name: String(p.name || '').slice(0, 20), walks: localWalks().length }; }
  function sameOwner() {
    var s = read(KEY), o = read(OWNER), h = hereInfo(), has = !!(h.name || h.walks);
    return (o && o.uid ? Promise.resolve(o.uid !== s.uid) : asideOf(s.uid).then(function (l) { return l.length > 0; }, function () { return false; })).then(function (other) {
      if (other && has) return { other: h };
      if (other) return choose('new');   // 섞일 기록이 없음 — 따로 둔 것이 있으면 돌려받는다
      return fetchMine().then(function (m) { release(); return { remote: m }; }, function (e) { release(); throw e; });
    });
  }
  function asideOf(uid) { return aside().then(function (W) { return W.list(); }).then(function (l) { return l.filter(function (r) { return r.uid === uid; }); }); }
  function release() { var s = read(KEY); if (s) { delete s.hold; own(s.uid); write(KEY, s); } }
  // mode: 'new' = 앞 기록은 이 휴대폰에 따로 두고 새로 · 'bring' = 이 카카오에 합치기 · 'cancel' = 로그인 안 하기(아무것도 안 바뀜)
  function choose(mode) {
    var s = read(KEY), o = read(OWNER);
    if (!s || !s.hold) return Promise.reject(new Error('카카오 로그인을 처음부터 다시 해 주세요.'));
    if (mode === 'cancel') return logout().then(function () { return { cancel: true }; });
    var W = null, put = null, back = [], remote = null;
    function mergeBack(list) { return list.reduce(function (j, r) { return j.then(function () { return window.WalsonBackup.importAll({ app: 'walson', kind: 'backup', v: 2, data: r.data, photos: {} }, true, { sync: true }); }); }, Promise.resolve()); }
    function finishUp() {
      release();
      return back.reduce(function (j, r) { return j.then(function () { return W.drop(r.id); }); }, Promise.resolve()).then(null, function () { /* 남아도 기록은 이미 돌아옴 */ })
        .then(function () { return { remote: remote, back: back.length, fresh: mode === 'new' }; });
    }
    if (mode === 'new' && (localStorage.getItem('petwalk_active_walk') || localStorage.getItem('petwalk_active_route'))) return Promise.reject(new Error('산책 중이에요. 산책을 끝낸 뒤 다시 해 주세요.'));
    // 먼저 서버에 닿는지 보고(닿지 않으면 아무것도 안 바꿈), 그다음 옮긴다
    return rest('GET', '/rest/v1/' + TABLE + '?select=updated_at&user_id=eq.' + encodeURIComponent(s.uid)).then(aside).then(function (w) { W = w; return asideOf(s.uid); }).then(function (l) {
      back = l;
      if (mode === 'bring') return fetchMine().then(function (m) { remote = m; return mergeBack(back); }).then(finishUp);
      var h = hereInfo();
      return (h.name || h.walks ? W.put(o && o.uid) : Promise.resolve(null)).then(function (row) {
        put = row; var was = row ? row.data : W.snap();
        return Promise.resolve().then(function () {
          W.clear(); write(BASE, null);
          if (back[0]) W.fill(back[0].data);
          return mergeBack(back.slice(1));
        }).then(fetchMine).then(function (m) { remote = m; W.clearRoomShot(); return finishUp(); }).then(null, function (e) {
          // 도중에 막히면 처음 모습으로 되돌리고 로그인도 푼다. 따로 둔 것은 되돌린 게 확실할 때만 지운다
          W.clear(); W.fill(was); write(KEY, null);
          return (put ? W.drop(put.id) : Promise.resolve()).then(null, function () {}).then(function () { throw e; });
        });
      });
    });
  }
  // 이 휴대폰에 따로 둔 기록들(프로필에 보여 줌) · 지금 카카오로 가져오기
  function asides() { return aside().then(function (W) { return W.list(); }).then(function (l) { return l.map(function (r) { return { id: r.id, name: r.name, walks: r.walks, at: r.at }; }); }); }
  function bringAside(id) {
    var s = read(KEY); if (!s || s.hold) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    return aside().then(function (W) {
      return W.list().then(function (l) {
        var r = l.filter(function (x) { return x.id === id; })[0]; if (!r) throw new Error('따로 둔 기록을 찾지 못했어요.');
        return window.WalsonBackup.importAll({ app: 'walson', kind: 'backup', v: 2, data: r.data, photos: {} }, true, {}).then(function () { return save(); }).then(function (x) { return W.drop(id).then(function () { return x; }); });
      });
    });
  }

  // ── 산책 사진 맡기기(저화질, 12/12 가르시아 "그러자") ──
  // 카카오로 가입한 사람이 따로 켰을 때만(PH_ON '1', 미리 켜 두지 않음) 산책 사진을 긴 변 800px WebP로 줄여 비공개 저장소 walson-photos/<uid>/<사진 열쇠>에.
  //   잠그지 않아 운영자가 볼 수 있다(동의 칸·개인정보 안내 #account). 우리 개 그림·워킹패스 사진은 아래 PIC_ON으로 따로, 위치는 싣지 않는다.
  //   어느 산책 사진인지는 기록 줄 data.ph [{ d: 산책을 가리는 칸, k: [열쇠] }]에만 — 서버 SQL은 hq walson/docs/supabase-photo-backup.sql.
  //   앱에서 사진을 빼면 다음 저장 때 서버에서도 지우고, 끄거나 탈퇴하면 폴더를 비운다. 스위치 site-config.js photoBackup(true · 'admin' · 끔).
  var PH_ON = 'walson_photo_backup';   // '1' = 켬 — 백업·옮기기 파일엔 안 실음(cloud-backup.js·backup.js SKIP)
  var PH_UP = 'walson_photo_up';       // { uid, keys: { 열쇠: 1 } } — 서버에 있는 것으로 아는 사진
  var BUCKET = 'walson-photos', PH_DIM = 800, PH_BATCH = 12;
  var WALK_ID = ['date', 'durationMin', 'distanceKm', 'loggedAt', 'endedAt'];   // cloud-backup.js locPlain과 같은 칸
  function photoSwitch() {
    var v = (window.WALSON_CONFIG || {}).photoBackup;
    return !!conf() && (v === true || (v === 'admin' && (adminDevice() || !!invite())));
  }
  function photoOn() { try { return photoSwitch() && localStorage.getItem(PH_ON) === '1'; } catch (e) { return false; } }
  function keysOf(w) {
    if (window.WalkPhotos) return WalkPhotos.keysOf(w);
    var ks = w && Array.isArray(w.photoKeys) ? w.photoKeys.filter(function (k) { return typeof k === 'string' && k; }) : [];
    if (w && w.photoKey && ks.indexOf(w.photoKey) < 0) ks.unshift(w.photoKey);
    return ks;
  }
  function localWalks() { try { return JSON.parse(localStorage.getItem('petwalk_walks') || '[]') || []; } catch (e) { return []; } }
  function localKeys() { var all = []; localWalks().forEach(function (w) { keysOf(w).forEach(function (k) { if (/^[\w.-]{1,80}$/.test(k) && all.indexOf(k) < 0) all.push(k); }); }); return all; }
  function upRec(uid) { var r = read(PH_UP); return r && r.uid === uid && r.keys ? r : { uid: uid, keys: {} }; }
  function objUrl(uid, k) { return base() + '/storage/v1/object/' + BUCKET + '/' + encodeURIComponent(uid) + '/' + encodeURIComponent(k); }
  function storageHead(s, type) { var h = { apikey: conf().anonKey, Authorization: 'Bearer ' + s.at }; if (type) h['Content-Type'] = type; return h; }
  function okOrThrow(r) { if (!r.ok) { var e = new Error('사진을 서버에 맡기지 못했어요(' + r.status + ').'); e.status = r.status; throw e; } return r; }
  // 이 휴대폰 사진 → 긴 변 800px WebP(WebP를 못 만드는 브라우저는 JPEG)
  function small(blob) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var k = Math.min(1, PH_DIM / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) {
          if (b && b.type === 'image/webp') return resolve(b);
          c.toBlob(function (j) { if (j) resolve(j); else reject(new Error('사진을 줄이지 못했어요')); }, 'image/jpeg', 0.8);
        }, 'image/webp', 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('사진을 읽지 못했어요')); };
      img.src = url;
    });
  }
  function dropRemote(s, uid, keys) {
    if (!keys.length) return Promise.resolve();
    return fetch(base() + '/storage/v1/object/' + BUCKET, { method: 'DELETE', headers: storageHead(s, 'application/json'),
      body: JSON.stringify({ prefixes: keys.map(function (k) { return uid + '/' + k; }) }) }).then(okOrThrow, offline);
  }
  // 맞추기: 빠진 사진 올리기(한 번에 PH_BATCH장까지 — 남으면 다음에) · 기록에서 빠진 사진 지우기 → { ph, left }
  function photoSync(s) {
    var uid = s.uid, rec = upRec(uid), have = localKeys();
    var gone = Object.keys(rec.keys).filter(function (k) { return have.indexOf(k) < 0; });
    var todo = window.WalkPhotos ? have.filter(function (k) { return !rec.keys[k]; }) : [];
    var batch = todo.slice(0, PH_BATCH);
    var job = dropRemote(s, uid, gone).then(function () { gone.forEach(function (k) { delete rec.keys[k]; }); write(PH_UP, rec); });
    batch.forEach(function (k) {
      job = job.then(function () { return WalkPhotos.get(k); }).then(function (b) {
        if (!b) return;   // 이 휴대폰에 없는 사진(기록만 있음) — 건너뜀
        return small(b).then(function (sb) {
          return fetch(objUrl(uid, k), { method: 'POST', headers: Object.assign(storageHead(s, sb.type), { 'x-upsert': 'true' }), body: sb }).then(okOrThrow, offline);
        }).then(function () { rec.keys[k] = 1; write(PH_UP, rec); });
      });
    });
    return job.then(function () {
      var ph = [];
      localWalks().forEach(function (w) {
        var ks = keysOf(w).filter(function (k) { return rec.keys[k]; });
        if (!ks.length) return;
        var d = {}; WALK_ID.forEach(function (f) { if (w[f] != null) d[f] = w[f]; });
        ph.push({ d: d, k: ks });
      });
      return { ph: ph, left: todo.length - batch.length };
    });
  }
  // 서버 사진 폴더 비우기(끄기·탈퇴) — 목록을 읽어 다 지운다. only: 'walk' = 산책 사진만 · 'pic' = 우리 개 그림·프로필 사진만 · 없으면 모두
  function photoWipe(only) {
    return session().then(function (s) {
      var all = [];
      function page(off) {
        return fetch(base() + '/storage/v1/object/list/' + BUCKET, { method: 'POST', headers: storageHead(s, 'application/json'),
          body: JSON.stringify({ prefix: s.uid + '/', limit: 1000, offset: off }) }).then(okOrThrow, offline).then(function (r) { return r.json(); }).then(function (list) {
          (list || []).forEach(function (o) { if (o && o.name && (!only || (only === 'pic') === PIC_NAME.test(o.name))) all.push(o.name); });
          if (list && list.length === 1000) return page(off + 1000);
        });
      }
      return page(0).then(function () {
        var job = Promise.resolve();
        for (var i = 0; i < all.length; i += 100) (function (part) { job = job.then(function () { return dropRemote(s, s.uid, part); }); })(all.slice(i, i + 100));
        return job;
      }).then(function () { if (only !== 'pic') write(PH_UP, null); });
    });
  }
  // 되찾을 때: 기록 줄의 ph로 산책에 사진 열쇠를 다시 달고, 이 휴대폰에 없는 사진만 받아 { 열쇠: dataURL }로
  function photoFetch(s, ph, data) {
    var photos = {};
    if (!Array.isArray(ph) || !ph.length || !data || !data.petwalk_walks || !photoSwitch()) return Promise.resolve(photos);
    var walks; try { walks = JSON.parse(data.petwalk_walks) || []; } catch (e) { return Promise.resolve(photos); }
    var keys = [];
    ph.forEach(function (e) {
      if (!e || !e.d || !Array.isArray(e.k)) return;
      var w = walks.filter(function (x) { return x && WALK_ID.every(function (f) { return e.d[f] == null ? x[f] == null : x[f] === e.d[f]; }); })[0];
      if (!w) return;
      var ks = e.k.filter(function (k) { return typeof k === 'string' && /^[\w.-]{1,80}$/.test(k); }).slice(0, 10);
      if (!ks.length) return;
      w.photoKey = ks[0]; if (ks.length > 1) w.photoKeys = ks; else delete w.photoKeys;
      ks.forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    });
    data.petwalk_walks = JSON.stringify(walks);
    var rec = upRec(s.uid);
    try { localStorage.setItem(PH_ON, '1'); } catch (e) { /* 그대로 */ }   // 맡겨 둔 사진이 있으면 이 휴대폰도 이어서 맡김
    var queue = keys.slice();
    function worker() {
      var k = queue.shift(); if (!k) return Promise.resolve();
      var mine = window.WalkPhotos ? WalkPhotos.get(k).catch(function () { return null; }) : Promise.resolve(null);
      return mine.then(function (b) {
        if (b) { rec.keys[k] = 1; return; }   // 이미 이 휴대폰에 있음
        return fetch(base() + '/storage/v1/object/authenticated/' + BUCKET + '/' + encodeURIComponent(s.uid) + '/' + encodeURIComponent(k), { headers: storageHead(s) })
          .then(function (r) { return r.ok ? r.blob() : null; }, function () { return null; })
          .then(function (bl) {
            if (!bl) return;
            return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { photos[k] = fr.result; rec.keys[k] = 1; res(); }; fr.onerror = function () { res(); }; fr.readAsDataURL(bl); });
          });
      }).then(worker);
    }
    return Promise.all([worker(), worker(), worker()]).then(function () { write(PH_UP, rec); return photos; });
  }
  // 켜고 끄기(프로필) — 끄면 서버 폴더를 비우고 기록 줄의 ph도 다음 저장 때 빠진다
  function setPhoto(on) {
    try { if (on) localStorage.setItem(PH_ON, '1'); else localStorage.removeItem(PH_ON); } catch (e) { /* 그대로 */ }
    if (!read(KEY)) return Promise.resolve();
    return (on ? Promise.resolve() : photoWipe('walk')).then(function () { return save(); });
  }
  function photoSig() { if (!photoOn()) return '-'; var ks = localKeys(); return ks.length + ':' + ks.join(',').length + ':' + (ks[ks.length - 1] || ''); }

  // ── 우리 개 그림·프로필 사진 맡기기(12/22 가르시아 "저것도 카카오가 하게 해주면 안 돼? · 카카오 로그인으로 옮기는 기능") ──
  // 사진으로 그린 우리 개(캐릭터·받은 그림 목록·동작·역할 옷), 아지트 방 강아지 그림, 워킹패스 강아지 사진(같이 사는 아이까지)을
  //   카카오로 다시 들어온 휴대폰에서 그대로 되찾게. 산책 사진과 따로 켠다(PIC_ON '1', 미리 켜지 않음) — 스위치는 photoBackup을 같이 쓴다.
  // 담는 법: 그림은 같은 비공개 저장소 walson-photos/<uid>/pic-<내용 해시>에 한 장씩(같은 그림은 한 번만), 어느 칸의 그림인지는 기록 줄 data.pics에만
  //   { v, j: 칸 모양 JSON — 그림 자리는 @pic:해시:형식 }. 휴대폰에 둔 크기 그대로(위치 정보는 이미 빠져 있음).
  // 되찾기: 로그인하면 표를 PIC_WAIT에 두고, 다음 save()가 먼저 그림을 받아 비어 있는 칸만 채운다. 다 못 받으면 PIC_WAIT를 남겨
  //   서버 표·그림을 그대로 두고(덮거나 지우지 않음) 다음에 다시 받는다.
  var PIC_ON = 'walson_pic_backup', PIC_WAIT = 'walson_pic_wait';   // 백업·옮기기 파일엔 안 실음(backup.js SKIP)
  var PIC_NAME = /^pic-[0-9a-f]{40}$/, PIC_REF = /@pic:([0-9a-f]{40}):(png|jpeg|webp)/g, PIC_DATA = /data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+\/=]+)/g;
  var PIC_LS = ['walson_dog_art', 'walson_dog_outfit', 'walson_dog_motion', 'walson_dog_art_got'], PIC_PROF = ['photo', 'photoOrig', 'photoFrame'];
  function picOn() { try { return photoSwitch() && localStorage.getItem(PIC_ON) === '1'; } catch (e) { return false; } }
  function picWait() { try { return localStorage.getItem(PIC_WAIT) || ''; } catch (e) { return ''; } }
  function photoPart(o) { var c = null; PIC_PROF.forEach(function (f) { if (o && o[f]) { c = c || {}; c[f] = o[f]; } }); return c && c.photo ? c : null; }
  // 지금 이 휴대폰의 그림 칸 모양(그림 그대로 든 JSON 글자)
  function picPack() {
    var o = { ls: {}, main: null, others: {}, azit: null, kids: {} }, p = read('petwalk_profile') || {}, a = read('petwalk_azit') || {};
    PIC_LS.forEach(function (k) { var v = read(k); if (v) o.ls[k] = v; });
    o.main = photoPart(p);
    (Array.isArray(p.others) ? p.others : []).forEach(function (d) { var c = d && d.id != null && photoPart(d); if (c) o.others[d.id] = c; });
    if (a.photoDog) o.azit = { photoDog: a.photoDog, dogPhoto: a.dogPhoto === true };
    Object.keys(a.kids || {}).forEach(function (k) { var d = a.kids[k]; if (d && d.png) o.kids[k] = { png: d.png, art: d.art }; });
    return JSON.stringify(o);
  }
  function picSig() {
    if (picWait()) return 'wait';
    if (!picOn()) return '-';
    var s = picPack(), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return s.length + ':' + h;
  }
  function sigAll() { var p = picSig(); return photoSig() + (p === '-' ? '' : '|' + p); }
  function picList(s) {   // 서버에 지금 있는 그림 이름 — 다른 휴대폰이 지웠을 수 있어 늘 서버 목록을 믿는다
    return fetch(base() + '/storage/v1/object/list/' + BUCKET, { method: 'POST', headers: storageHead(s, 'application/json'),
      body: JSON.stringify({ prefix: s.uid + '/', search: 'pic-', limit: 1000, offset: 0 }) }).then(okOrThrow, offline).then(function (r) { return r.json(); })
      .then(function (l) { return (l || []).map(function (o) { return o && o.name; }).filter(function (n) { return PIC_NAME.test(n || ''); }); });
  }
  function bytesOf(b64) { var b = atob(b64), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function each(list, n, job) {   // n개씩 나란히
    var q = list.slice(); function next() { return q.length ? job(q.shift()).then(next) : Promise.resolve(); }
    var w = []; for (var i = 0; i < n; i++) w.push(next()); return Promise.all(w);
  }
  // 없는 그림만 올리기 → { pics: 기록 줄에 실을 표, drop: 이제 안 쓰는 서버 그림(줄을 저장한 뒤 지움) }
  function picSync(s) {
    var text = picPack(), found = {}, m; PIC_DATA.lastIndex = 0;
    while ((m = PIC_DATA.exec(text))) found[m[0]] = { type: m[1], b64: m[2] };
    var urls = Object.keys(found);
    return each(urls, 4, function (u) {
      found[u].bytes = bytesOf(found[u].b64);
      return crypto.subtle.digest('SHA-256', found[u].bytes).then(function (h) { found[u].h = hex(h).slice(0, 40); });
    }).then(function () { return picList(s); }).then(function (have) {
      var use = {}, todo = [];
      urls.forEach(function (u) { var n = 'pic-' + found[u].h; if (!use[n] && have.indexOf(n) < 0) todo.push(u); use[n] = 1; });
      return each(todo, 3, function (u) {
        var f = found[u], type = 'image/' + f.type;
        return fetch(objUrl(s.uid, 'pic-' + f.h), { method: 'POST', headers: Object.assign(storageHead(s, type), { 'x-upsert': 'true' }), body: new Blob([f.bytes], { type: type }) }).then(okOrThrow, offline);
      }).then(function () {
        return { pics: { v: 1, j: text.replace(PIC_DATA, function (u) { return '@pic:' + found[u].h + ':' + found[u].type; }) }, n: Object.keys(use).length,
          drop: have.filter(function (n) { return !use[n]; }) };
      });
    });
  }
  // PIC_WAIT의 그림을 받아 이 휴대폰의 빈칸만 채운다 → 채운 그림 수(다 못 받으면 거절 — PIC_WAIT는 그대로)
  function picRestore(s) {
    var w = read(PIC_WAIT), got = {}, m, names = [];
    if (!w || typeof w.j !== 'string') { write(PIC_WAIT, null); return Promise.resolve(0); }
    if (window.__walsonAzitLive) return Promise.reject(new Error('아지트 밖에서 이어서'));   // 아지트가 열려 있으면 방 상태가 곧 덮어쓴다
    PIC_REF.lastIndex = 0;
    while ((m = PIC_REF.exec(w.j))) if (!got[m[1]]) { got[m[1]] = 1; names.push([m[1], m[2]]); }
    return each(names, 4, function (n) {
      return fetch(base() + '/storage/v1/object/authenticated/' + BUCKET + '/' + encodeURIComponent(s.uid) + '/pic-' + n[0], { headers: storageHead(s) }).then(okOrThrow, offline)
        .then(function (r) { return r.arrayBuffer(); }).then(function (b) {
          var a = new Uint8Array(b), t = ''; for (var i = 0; i < a.length; i += 8192) t += String.fromCharCode.apply(null, a.subarray(i, i + 8192));
          got[n[0]] = 'data:image/' + n[1] + ';base64,' + btoa(t);
        });
    }).then(function () {
      var o = JSON.parse(w.j.replace(PIC_REF, function (x, h) { return got[h]; }));
      function put(k, v) { localStorage.setItem(k, JSON.stringify(v)); }   // 자리가 모자라면 던짐 — 표는 남겨 둔다
      var a = read('petwalk_azit') || {}, ch = false;
      if (o.ls.walson_dog_art && !read('walson_dog_art')) put('walson_dog_art', o.ls.walson_dog_art);
      if (o.azit && !a.photoDog) { a.photoDog = o.azit.photoDog; a.dogPhoto = o.azit.dogPhoto; ch = true; }
      Object.keys(o.kids || {}).forEach(function (k) { var d = a.kids && a.kids[k]; if (d && !d.png) { d.png = o.kids[k].png; if (o.kids[k].art) d.art = o.kids[k].art; ch = true; } });
      if (ch) put('petwalk_azit', a);
      var p = read('petwalk_profile'), pc = false;
      function fill(d, part) { if (d && part && !d.photo) { PIC_PROF.forEach(function (f) { if (part[f]) d[f] = part[f]; }); pc = true; } }
      if (p) { fill(p, o.main); (Array.isArray(p.others) ? p.others : []).forEach(function (d) { if (d) fill(d, o.others[d.id]); }); if (pc) put('petwalk_profile', p); }
      ['walson_dog_outfit', 'walson_dog_motion'].forEach(function (k) { if (o.ls[k] && !read(k)) put(k, o.ls[k]); });
      if (o.ls.walson_dog_art_got && !read('walson_dog_art_got')) put('walson_dog_art_got', o.ls.walson_dog_art_got);
      write(PIC_WAIT, null);
      try { localStorage.setItem(PIC_ON, '1'); } catch (e) { /* 그대로 */ }   // 맡겨 둔 그림이 있으면 이 휴대폰도 이어서 맡김
      return names.length;
    });
  }
  // 저장 한 번의 그림 몫 → { pics, drop, n, back(되찾은 수), fail }
  function picJob() {
    var back = 0;
    if (!picWait() && !picOn()) return Promise.resolve({});
    return session().then(function (s) {
      return (picWait() ? picRestore(s) : Promise.resolve(0)).then(function (n) { back = n; return picOn() ? picSync(s) : {}; });
    }).then(function (r) { r.back = back; return r; }, function (e) {
      return { fail: true, why: e && e.message, back: back, pics: read(PIC_WAIT) || (read(KEY) || {}).pics || null };   // 예전 표 그대로 — 서버 그림을 잃지 않게
    });
  }
  function setPic(on) {
    try { if (on) localStorage.setItem(PIC_ON, '1'); else { localStorage.removeItem(PIC_ON); localStorage.removeItem(PIC_WAIT); } } catch (e) { /* 그대로 */ }
    if (!read(KEY)) return Promise.resolve();
    return (on ? Promise.resolve() : photoWipe('pic')).then(save).then(function (r) {
      if (on && r.picFail) throw new Error('그림을 다 맡기지 못했어요 — 다음에 앱을 열 때 다시 해요.' + (r.picWhy ? ' (' + r.picWhy + ')' : ''));
      return r;
    });
  }

  // ── 맡기기·꺼내기 ──
  // ── 두 곳에서 번갈아 쓰기(12/22 가르시아 "두 곳 저장 고치기") ──
  // 카톡 창과 사파리·폰 두 대처럼 저장 공간이 다른 곳에서 같은 계정을 쓰면, 예전엔 나중에 저장한 쪽이 서버 기록을 통째로 덮었다.
  // 이제 올리기 전에 서버가 그새 바뀌었는지(저장 시각) 먼저 보고, 바뀌었으면 받아서 합친 다음 올린다.
  // BASE = 마지막으로 서버와 맞춘 때의 { uid, at, k: { 칸: 요약 } } — 그때와 견줘 어느 쪽이 바꾼 칸인지 가린다:
  //   서버만 바꾼 칸 → 서버 값 · 여기만 바꾼 칸 → 여기 값 · 둘 다 → backup.js 합치기. 산책·보상은 늘 양쪽을 합치고, 지운 산책은 walson_walk_gone으로 뺀다
  var BASE = 'walson_account_base', ALWAYS = ['walson_movein', 'petwalk_walks', 'walson_walk_gone', 'petwalk_azit_kept_v1', 'petwalk_gift_v1', 'walson_cafe_rush', 'walson_cafe_regular', 'walson_star_memory', 'petwalk_dex'];
  function norm(v) {   // 목록 순서·칸 순서가 달라도 같은 내용이면 같게
    if (Array.isArray(v)) return v.map(norm).map(function (x) { return JSON.stringify(x); }).sort();
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).sort().forEach(function (k) { if (k !== 'photoKey' && k !== 'photoKeys') o[k] = norm(v[k]); }); return o; }
    return v;
  }
  function hashOf(t) { var s; try { s = JSON.stringify(norm(JSON.parse(t))); } catch (e) { s = String(t); } var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }
  function hashes(data) { var o = {}; Object.keys(data || {}).forEach(function (k) { o[k] = hashOf(data[k]); }); return o; }
  function sameHashes(a, b) { var ks = Object.keys(a); return ks.length === Object.keys(b).length && ks.every(function (k) { return a[k] === b[k]; }); }
  function setBase(uid, at, data) { write(BASE, { uid: uid, at: at || '', k: hashes(data) }); }
  function getBase(uid) { var b = read(BASE); return b && b.uid === uid && b.k ? b : null; }
  function script(src, ok) {
    return ok() ? Promise.resolve() : new Promise(function (res, rej) {
      var e = document.createElement('script'); e.src = src; e.onload = function () { if (ok()) res(); else rej(new Error('불러오지 못했어요.')); }; e.onerror = function () { rej(new Error('인터넷 연결을 확인해 주세요.')); }; document.head.appendChild(e);
    });
  }
  // 서버가 그새 바뀌었으면 받아서 합친다 → 이 휴대폰 기록이 달라졌으면 true. may — 합쳐도 되는 때인지(저절로 맞출 때만), 안 되면 멈춘다
  function pull(may) {
    var s0 = read(KEY), C = window.WalsonCloud, b = getBase(s0.uid);
    return rest('GET', '/rest/v1/' + TABLE + '?select=at:data->>at&user_id=eq.' + encodeURIComponent(s0.uid)).then(function (x) {
      var row = x.j && x.j[0];
      if (!row || (b && (row.at || '') === b.at)) return false;
      if (may && may.pushOnly) { var o = new Error('나중에 맞춰요.'); o.later = true; throw o; }   // 산책 끝 — 다른 곳에서 올린 게 있으면 합치지 않고 다음에 열 때로
      return script('walk-photos.js?v=2', function () { return !!window.WalkPhotos; }).then(function () { return script('backup.js?v=33', function () { return !!window.WalsonBackup; }); })
        .then(fetchMine).then(function (r) {
          if (!r) return false;
          if (may && !may()) { /* 받는 사이 화면을 만지기 시작함 */ var w = new Error('나중에 맞춰요.'); w.later = true; throw w; }
          var here = C.payload(); if (!here) throw new Error('잠시 뒤 다시 해 주세요.');
          var was = hashes(here), srv = hashes(r.obj.data), raw = Object.assign({}, r.obj.data), take = {};
          if (b) Object.keys(raw).forEach(function (k) {
            if (ALWAYS.indexOf(k) >= 0 || was[k] == null) return;
            if (srv[k] === b.k[k]) delete raw[k];              // 서버는 그대로 — 여기 값
            else if (was[k] === b.k[k]) take[k] = 1;           // 서버만 바뀜 — 서버 값
          });
          if (raw.petwalk_azit && !take.petwalk_azit) delete take.walson_kit_room;   // 방을 합칠 땐 창·문도 고른 방 것
          if (may) window.__walsonNoSave = true;               // 열려 있는 아지트가 옛 방을 다시 쓰지 않게 — 곧 화면을 다시 엶
          return window.WalsonBackup.importAll(Object.assign({}, r.obj, { data: raw }), true, { sync: true, take: take }).then(function () {
            // 지도 기록: 서버에 있던 것을 이어 간다. 여기서 끈 것(전엔 맞춰 뒀는데 지금 꺼짐)이면 받지 않음
            var off = b && b.loc && C.locOn && !C.locOn() && !(C.locPending && C.locPending());
            return r.loc && C.locReceive && !off ? C.locReceive(r.loc) : false;
          }).then(function () {
            setBase(s0.uid, r.at, r.obj.data);
            var ch = !sameHashes(was, hashes(C.payload())); if (ch) moved = true; return ch;
          });
        });
    });
  }

  // ── 핀·걸은 길 이어 보기(12/24 가르시아 "저 기록연동이 빠진다면 엄청 손해야" → "둘 다 진행해줘") — loc-sync.js ──
  // 스위치 site-config.js locSync가 꺼져 있으면 파일도 안 부르고 아무것도 안 묻는다. 켜는 건 위치기반서비스사업 신고를 마친 뒤.
  function locSwitch() { var v = (window.WALSON_CONFIG || {}).locSync; return !!conf() && (v === true || (v === 'admin' && adminDevice())); }
  function locVer() { return String(((window.WALSON_CONFIG || {}).locTerms || {}).date || '시험'); }
  function locOpts(more) {
    return Object.assign({ uid: (read(KEY) || {}).uid, ver: locVer(), rpc: function (n, b) { return rest('POST', '/rest/v1/rpc/' + n, b).then(function (x) { return x.j; }); } }, more);
  }
  function locMod() {
    var s = read(KEY);
    if (!locSwitch() || !s || !s.uid || s.hold || sample()) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    return script('backup.js?v=33', function () { return !!window.WalsonBackup; }).then(function () { return script('loc-sync.js?v=1', function () { return !!window.WalsonLocSync; }); }).then(function () { return window.WalsonLocSync; });
  }
  function locSync(may, due) {
    if (!locSwitch()) return Promise.resolve(null);
    return locMod().then(function (L) { return L.run(locOpts({ may: may && !may.pushOnly ? may : null, pushOnly: !!(may && may.pushOnly), due: due })); })
      .then(function (r) { if (r && r.changed) moved = true; return r; });
  }
  function save(may) {
    return saveRow(may).then(function (r) {   // 핀·길이 안 맞춰져도 산책 기록은 이미 저장됨 — 다음에 다시
      return locSync(typeof may === 'function' ? may : null).then(function (l) { r.loc = l; return r; }, function () { r.locFail = true; return r; });
    });
  }
  function saveRow(may) {
    may = typeof may === 'function' ? may : null;
    var C = window.WalsonCloud, s0 = read(KEY);
    if (!s0 || !s0.uid || s0.hold) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    if (sample()) return Promise.reject(new Error('샘플 기록을 보는 중이라 올리지 않았어요. 샘플을 끄고 다시 해 주세요.'));
    var data = C && C.payload ? C.payload() : null;
    if (!data) return Promise.reject(new Error('잠시 뒤 다시 해 주세요.'));
    var sum = '', at = '', phr = null, pcr = {}, pulled = false, hasLoc = false;
    // 사진(켠 사람만): 세션을 먼저 받아 저장소에 맞춘다 — 사진이 실패해도 기록은 올림(다음에 다시)
    return pull(may).then(function (p) { pulled = p; return photoOn() ? session().then(photoSync).then(function (r) { phr = r; }, function () { phr = { fail: true }; }) : null; }).then(picJob).then(function (r) {
      pcr = r; data = C.payload(); sum = C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-') + '|' + sigAll();   // 그림을 되찾은 뒤의 내용으로
      return C.locPack ? C.locPack() : null;
    }).then(function (loc) {
      at = new Date().toISOString(); hasLoc = !!loc;
      var row = { app: 'walson', kind: 'account', v: 1, at: at, data: data };
      if (loc) row.loc = loc;   // 잠긴 지도 기록(없으면 칸째 빠져 서버에서도 빠진다)
      if (phr && phr.ph) row.ph = phr.ph;
      else if (phr && phr.fail) { var old = (read(KEY) || {}).ph; if (old) row.ph = old; }   // 사진 맞추기가 실패하면 예전 표 그대로
      if (pcr.pics) row.pics = pcr.pics;
      return rest('POST', '/rest/v1/' + TABLE + '?on_conflict=user_id', { user_id: s0.uid, data: row }, 'resolution=merge-duplicates,return=minimal');
    }).then(function (x) {
      var s = read(KEY) || x.s; s.savedAt = at;
      s.sum = pcr.fail || (phr && (phr.fail || phr.left > 0)) ? sum + '|more' : sum;   // 남은 사진이 있으면 다음에 앱을 열 때 이어서
      if (phr && phr.ph) s.ph = phr.ph; else if (!photoOn()) delete s.ph;
      if (pcr.pics) s.pics = pcr.pics; else delete s.pics;
      write(KEY, s); own(s0.uid);
      setBase(s0.uid, at, data); if (hasLoc) { var nb = read(BASE); nb.loc = 1; write(BASE, nb); }
      if (pcr.drop && pcr.drop.length) dropRemote(s, s.uid, pcr.drop).catch(function () { /* 다음 저장 때 다시 */ });
      return { at: at, walks: walksIn(data), pics: pcr.back || 0, picFail: !!pcr.fail, picWhy: pcr.why || '', pulled: pulled };
    });
  }
  // 서버에 맡긴 내 기록 → { obj(backup.js importAll이 받는 모양), at, walks, name } 또는 null
  function fetchMine() {
    var s0 = read(KEY);
    if (!s0 || !s0.uid) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    return rest('GET', '/rest/v1/' + TABLE + '?select=data,updated_at&user_id=eq.' + encodeURIComponent(s0.uid)).then(function (x) {
      var row = x.j && x.j[0], d = row && row.data;
      if (!d || !d.data) return null;
      try {   // 합칠 때 방은 서버 것으로 바뀌는데 서버 방엔 그림이 없다 — 이 휴대폰 방의 우리 개 그림은 지킨다
        var az = read('petwalk_azit'), azN = d.data.petwalk_azit && JSON.parse(d.data.petwalk_azit);
        if (az && az.photoDog && azN && !azN.photoDog) { azN.photoDog = az.photoDog; azN.dogPhoto = az.dogPhoto === true; d.data.petwalk_azit = JSON.stringify(azN); }
      } catch (e) { /* 그대로 */ }
      if (d.pics && typeof d.pics.j === 'string') write(PIC_WAIT, d.pics); else write(PIC_WAIT, null);   // 그림은 불러온 뒤 save()가 받는다
      var p = {}; try { p = JSON.parse(d.data.petwalk_profile || '{}') || {}; } catch (e) { p = {}; }
      return photoFetch(x.s, d.ph, d.data).catch(function () { return {}; }).then(function (photos) {
        return { obj: { app: 'walson', kind: 'backup', v: 2, at: d.at, data: d.data, photos: photos }, at: d.at || row.updated_at, walks: walksIn(d.data), name: p.name || '', loc: d.loc || null, photos: Object.keys(photos).length };
      });
    });
  }
  // 로그아웃 — 이 휴대폰에서만(기록은 그대로, 서버에 맡긴 것도 그대로)
  function logout() {
    var s = read(KEY);
    if (s && !s.hold) { own(s.uid); write(BASE, null); }   // 고르기 전에 그만두면(hold) 이 휴대폰 기록의 주인은 그대로
    write(KEY, null);
    if (!s || !s.at || !conf()) return Promise.resolve();
    return fetch(base() + '/auth/v1/logout?scope=local', { method: 'POST', headers: headers(s.at) }).then(function () {}, function () {});
  }
  // 탈퇴 — 계정과 서버에 맡긴 기록을 지운다(docs/supabase-account.sql walson_account_delete). 이 휴대폰 기록은 그대로
  function remove() {
    // 사진 폴더를 먼저 비운다(Supabase는 SQL로 저장소 파일을 못 지움) — 켠 적이 없어도 한 번 살핌(목록이 비면 그냥 지나감)
    var wipe = photoSwitch() ? photoWipe().catch(function (e) { if (e && e.status === 400) return; throw e; }) : Promise.resolve();
    return wipe.then(function () { return rest('POST', '/rest/v1/rpc/walson_account_delete', {}); }).then(function () { write(KEY, null); write(BASE, null); write(OWNER, null); write(PH_UP, null); try { localStorage.removeItem(PH_ON); localStorage.removeItem(PIC_ON); localStorage.removeItem(PIC_WAIT); localStorage.removeItem('walson_loc_sync'); } catch (e) { /* 그대로 */ } });
  }
  // 화면을 열 때: 로그인해 있으면 조용히 맞춘다(10분에 한 번까지) — 여기 내용이 바뀌었으면 올리고(올리기 전에 서버 새 기록부터 합침), 안 바뀌었어도 다른 곳에서 올린 게 있나 본다.
  //   다른 곳 기록이 합쳐져 여기 화면이 옛것이 되면 한 번 다시 연다. 이미 만지기 시작했거나 놀이·꾸미기 같은 특별 화면이면 합치지 않고(올리지도 않고) 다음에 열 때로 미룬다
  var touched = false, moved = false;   // moved — 다른 곳 기록이 이 휴대폰에 합쳐짐(화면이 옛것)
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { window.addEventListener(t, function () { touched = true; }, { capture: true, passive: true }); });
  function calm() {
    var pg = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
    return !touched && !document.hidden && window.top === window.self && ['index', 'azit', 'town'].indexOf(pg) >= 0 && !/[?&](shop|house|play|meme|tour|first|arttry|sample|trial)=/.test(location.search);
  }
  function stamp(k) { try { if (Date.now() - Number(sessionStorage.getItem(k) || 0) < 10 * 60 * 1000) return false; sessionStorage.setItem(k, String(Date.now())); return true; } catch (e) { return true; } }
  function autoSync() {
    if (!conf() || !read(KEY) || read(KEY).hold || sample() || pendingCode || pendingError || window.__walsonNoSave) return;
    var C = window.WalsonCloud, data = C && C.payload ? C.payload() : null; if (!data) return;
    var changed = C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-') + '|' + sigAll() !== (read(KEY) || {}).sum;
    // 핀만 바뀐 때는 기록이 그대로라 따로 본다(여기 핀이 바뀌었을 때만, 10분에 한 번)
    if (!stamp(changed ? 'walson_account_try' : 'walson_account_look')) { if (!locSwitch()) return; locSync(calm, function () { return stamp('walson_account_ltry'); }).then(null, function () {}).then(function () { if (moved) location.reload(); else window.__walsonNoSave = false; }); return; }
    var job = changed ? save(calm) : pull(calm).then(function (p) { return p ? save(calm) : locSync(calm); });
    var end = function () { if (moved) location.reload(); else window.__walsonNoSave = false; };
    job.then(end, end);   // 못 올렸으면 다음에 다시
  }

  // 산책을 마치면 바로(12/24 가르시아 "산책 마치면 바로 백업되게 고쳐줘") — 산책 끝 화면(walk-end.html)이 열릴 때 10분 제한 없이 한 번.
  //   이 화면이 방금 산책을 들고 고쳐 쓰는 중이라 합치기는 안 함(올리기만). 못 올렸거나 여기서 더 적은 것은 다음에 [산책]·[아지트]를 열 때 autoSync가
  function endSync() {
    if (!conf() || !read(KEY) || read(KEY).hold || sample() || picWait() || window.__walsonNoSave || window.top !== window.self) return;
    var C = window.WalsonCloud, data = C && C.payload ? C.payload() : null; if (!data) return;
    if (C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-') + '|' + sigAll() === (read(KEY) || {}).sum) return;
    var only = function () { return false; }; only.pushOnly = true;
    save(only).then(null, function () { /* 다음에 열 때 다시 */ });
  }

  // 고르다 만 로그인(화면을 닫음)은 없던 것으로 — 기록은 그대로
  (function () { var s = read(KEY); if (s && s.hold) write(KEY, null); })();
  // 다른 창·뒤로 가기로 살아난 화면이 앞사람 방을 다시 쓰지 않게: 주인이 바뀌었으면 새로 연다
  var ownerAt = (read(OWNER) || {}).uid || '';
  function ownerCheck() { var u = (read(OWNER) || {}).uid || ''; if (ownerAt && u && u !== ownerAt) { window.__walsonNoSave = true; location.reload(); } else if (u) ownerAt = u; }
  window.addEventListener('storage', function (e) { if (e.key === OWNER) ownerCheck(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) ownerCheck(); });

  window.WalsonAccount = {
    available: function () { return !!conf() && !!(window.crypto && crypto.subtle) && !!(window.WalsonCloud && WalsonCloud.payload); },
    signedIn: function () { var s = read(KEY); return !!(conf() && s && s.rt && !s.hold); },
    state: function () { return read(KEY); },
    open: function () { return !!conf(); },   // 12/15 이 휴대폰에 카카오 가입이 열려 있는지(동작 판 신청)
    token: function () { return session().then(function (s) { return s.at; }); },   // 12/15 서버 함수가 계정을 확인할 토큰(dog-art.js 동작 판)
    rpc: function (name, body) { return rest('POST', '/rest/v1/rpc/' + name, body || {}).then(function (x) { return x.j; }); },   // 12/23 로그인한 사람이 부르는 서버 함수(message.js)
    invited: invited, inviteState: inviteState,
    returning: function () { return !!(pendingCode || pendingError); },
    photoAllowed: photoSwitch, photoOn: photoOn, setPhoto: setPhoto, picOn: picOn, setPic: setPic,
    // 핀·길 이어 보기: locAllowed 스위치 · locState { on, paused, at } · setLocSync 켜고 끄기(끄면 서버에서 바로 지움) · pauseLocSync · locLog 내 이용 기록
    locAllowed: locSwitch, locState: function () { var s = read('walson_loc_sync'), me = read(KEY); return s && me && s.uid === me.uid ? s : { on: false }; },
    setLocSync: function (on) { return locMod().then(function (L) { return L.set(locOpts(), on); }); },
    pauseLocSync: function (on) { return locMod().then(function (L) { return L.pause(locOpts(), on); }); },
    locLog: function () { return rest('POST', '/rest/v1/rpc/walson_loc_mylog', {}).then(function (x) { return x.j || []; }); },
    locWant: function (on) { write('walson_account_locwant', on && locSwitch() ? { ver: locVer(), at: Date.now() } : null); },
    mark: function (r) { var s = read(KEY); if (s && r && r.obj) setBase(s.uid, r.at, r.obj.data); }, start: start, finish: finish, choose: choose, asides: asides, bringAside: bringAside, save: function () { return save(); }, fetchMine: fetchMine, logout: logout, remove: remove
  };
  if (/\/walk-end(\.html)?$/.test(location.pathname)) setTimeout(endSync, 400);   // 바로 닫아도 올라가게 그림을 기다리지 않음
  else if (document.readyState === 'complete') setTimeout(autoSync, 1800);
  else window.addEventListener('load', function () { setTimeout(autoSync, 1800); });
})();
