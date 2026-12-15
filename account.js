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
  var pendingCode = null, pendingError = null, pendingState = null, refreshing = null;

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
  // 카카오에 닉네임만 묻기(12/12 가르시아 "그러자"): Supabase의 카카오 로그인은 이메일·프로필 사진을 늘 같이 묻는다(supabase/auth kakao.go가 박아 둠).
  //   그래서 키가 있으면 앱이 카카오에 openid·profile_nickname만 물어 받은 신분증(id_token)을 Supabase에 건넨다(grant_type=id_token).
  //   키(카카오 REST API 키 — 주소에 실리는 공개 값)를 site-config.js kakaoLogin.key에 넣기 전엔 예전 길(Supabase가 카카오로 보냄) 그대로.
  //   준비(hq 남은 일): 카카오 앱 OpenID Connect 켬 · Redirect URI에 profile.html · 클라이언트 시크릿 '사용 안 함'(브라우저는 비밀 값을 못 가짐)
  //   · Supabase Kakao 공급자 Client IDs에 같은 키 · 'Allow users without an email' 켬.
  function kakaoKey() { var k = (window.WALSON_CONFIG || {}).kakaoLogin; return k && /^[0-9a-f]{20,64}$/i.test(k.key || '') ? k.key : ''; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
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
    if (kakaoKey()) {
      var nonce = b64url(crypto.getRandomValues(new Uint8Array(24))), state = b64url(crypto.getRandomValues(new Uint8Array(12))), ch;
      return gate.then(function () { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)); }).then(function (h) {
        ch = b64url(new Uint8Array(h));
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce));
      }).then(function (nh) {
        write(PKCE, { v: v, at: Date.now(), k: 1, n: nonce, st: state });
        location.assign('https://kauth.kakao.com/oauth/authorize?response_type=code&client_id=' + encodeURIComponent(kakaoKey()) +
          '&redirect_uri=' + encodeURIComponent(backUrl()) + '&scope=openid,profile_nickname&nonce=' + hex(nh) + '&state=' + state +
          '&code_challenge=' + ch + '&code_challenge_method=S256');
      });
    }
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
      pendingCode = code || null; pendingError = err ? String(err) : null; pendingState = q.get('state');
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
    return signIn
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

  // ── 산책 사진 맡기기(저화질, 12/12 가르시아 "그러자") ──
  // 카카오로 가입한 사람이 따로 켰을 때만(PH_ON '1', 미리 켜 두지 않음) 산책 사진을 긴 변 800px WebP로 줄여 비공개 저장소 walson-photos/<uid>/<사진 열쇠>에.
  //   잠그지 않아 운영자가 볼 수 있다(동의 칸·개인정보 안내 #account). 강아지 그림 원본·워킹패스 사진·위치는 싣지 않는다.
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
  // 서버 사진 폴더 비우기(끄기·탈퇴) — 목록을 읽어 다 지운다
  function photoWipe() {
    return session().then(function (s) {
      var all = [];
      function page(off) {
        return fetch(base() + '/storage/v1/object/list/' + BUCKET, { method: 'POST', headers: storageHead(s, 'application/json'),
          body: JSON.stringify({ prefix: s.uid + '/', limit: 1000, offset: off }) }).then(okOrThrow, offline).then(function (r) { return r.json(); }).then(function (list) {
          (list || []).forEach(function (o) { if (o && o.name) all.push(o.name); });
          if (list && list.length === 1000) return page(off + 1000);
        });
      }
      return page(0).then(function () {
        var job = Promise.resolve();
        for (var i = 0; i < all.length; i += 100) (function (part) { job = job.then(function () { return dropRemote(s, s.uid, part); }); })(all.slice(i, i + 100));
        return job;
      }).then(function () { write(PH_UP, null); });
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
    return (on ? Promise.resolve() : photoWipe()).then(function () { return save(); });
  }
  function photoSig() { if (!photoOn()) return '-'; var ks = localKeys(); return ks.length + ':' + ks.join(',').length + ':' + (ks[ks.length - 1] || ''); }

  // ── 맡기기·꺼내기 ──
  function save() {
    var C = window.WalsonCloud, s0 = read(KEY);
    if (!s0 || !s0.uid) return Promise.reject(new Error('카카오로 다시 들어와 주세요.'));
    if (sample()) return Promise.reject(new Error('샘플 기록을 보는 중이라 올리지 않았어요. 샘플을 끄고 다시 해 주세요.'));
    var data = C && C.payload ? C.payload() : null;
    if (!data) return Promise.reject(new Error('잠시 뒤 다시 해 주세요.'));
    var sum = C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-') + '|' + photoSig(), at = new Date().toISOString(), phr = null;
    // 사진(켠 사람만): 세션을 먼저 받아 저장소에 맞춘다 — 사진이 실패해도 기록은 올림(다음에 다시)
    var photoJob = photoOn() ? session().then(photoSync).then(function (r) { phr = r; }, function () { phr = { fail: true }; }) : Promise.resolve();
    return photoJob.then(function () { return C.locPack ? C.locPack() : null; }).then(function (loc) {
      var row = { app: 'walson', kind: 'account', v: 1, at: at, data: data };
      if (loc) row.loc = loc;   // 잠긴 지도 기록(없으면 칸째 빠져 서버에서도 빠진다)
      if (phr && phr.ph) row.ph = phr.ph;
      else if (phr && phr.fail) { var old = (read(KEY) || {}).ph; if (old) row.ph = old; }   // 사진 맞추기가 실패하면 예전 표 그대로
      return rest('POST', '/rest/v1/' + TABLE + '?on_conflict=user_id', { user_id: s0.uid, data: row }, 'resolution=merge-duplicates,return=minimal');
    }).then(function (x) {
      var s = read(KEY) || x.s; s.savedAt = at;
      s.sum = phr && (phr.fail || phr.left > 0) ? sum + '|more' : sum;   // 남은 사진이 있으면 다음에 앱을 열 때 이어서
      if (phr && phr.ph) s.ph = phr.ph; else if (!photoOn()) delete s.ph;
      write(KEY, s);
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
      return photoFetch(x.s, d.ph, d.data).catch(function () { return {}; }).then(function (photos) {
        return { obj: { app: 'walson', kind: 'backup', v: 2, at: d.at, data: d.data, photos: photos }, at: d.at || row.updated_at, walks: walksIn(d.data), name: p.name || '', loc: d.loc || null, photos: Object.keys(photos).length };
      });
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
    // 사진 폴더를 먼저 비운다(Supabase는 SQL로 저장소 파일을 못 지움) — 켠 적이 없어도 한 번 살핌(목록이 비면 그냥 지나감)
    var wipe = photoSwitch() ? photoWipe().catch(function (e) { if (e && e.status === 400) return; throw e; }) : Promise.resolve();
    return wipe.then(function () { return rest('POST', '/rest/v1/rpc/walson_account_delete', {}); }).then(function () { write(KEY, null); write(PH_UP, null); try { localStorage.removeItem(PH_ON); } catch (e) { /* 그대로 */ } });
  }
  // 화면을 열 때: 로그인해 있고 내용이 바뀌었으면 조용히 올린다(10분에 한 번까지)
  function autoSync() {
    if (!conf() || !read(KEY) || sample() || pendingCode || pendingError) return;
    var last = 0; try { last = Number(sessionStorage.getItem('walson_account_try') || 0); } catch (e) { last = 0; }
    if (Date.now() - last < 10 * 60 * 1000) return;
    var C = window.WalsonCloud, data = C && C.payload ? C.payload() : null;
    if (!data || C.summaryOf(data) + '|' + (C.locSum ? C.locSum() : '-') + '|' + photoSig() === (read(KEY) || {}).sum) return;
    try { sessionStorage.setItem('walson_account_try', String(Date.now())); } catch (e) { /* 그대로 */ }
    save().catch(function () { /* 다음에 다시 */ });
  }

  window.WalsonAccount = {
    available: function () { return !!conf() && !!(window.crypto && crypto.subtle) && !!(window.WalsonCloud && WalsonCloud.payload); },
    signedIn: function () { var s = read(KEY); return !!(conf() && s && s.rt); },
    state: function () { return read(KEY); },
    open: function () { return !!conf(); },   // 12/15 이 휴대폰에 카카오 가입이 열려 있는지(동작 판 신청)
    token: function () { return session().then(function (s) { return s.at; }); },   // 12/15 서버 함수가 계정을 확인할 토큰(dog-art.js 동작 판)
    returning: function () { return !!(pendingCode || pendingError); },
    photoAllowed: photoSwitch, photoOn: photoOn, setPhoto: setPhoto,
    start: start, finish: finish, save: save, fetchMine: fetchMine, logout: logout, remove: remove
  };
  if (document.readyState === 'complete') setTimeout(autoSync, 1800);
  else window.addEventListener('load', function () { setTimeout(autoSync, 1800); });
})();
