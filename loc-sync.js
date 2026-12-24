// 핀·걸은 길 이어 보기(위치 자동 연동) — 전역 window.WalsonLocSync. (2026-12-24 가르시아 "저 기록연동이 빠진다면 엄청 손해야 … 백업이 번거롭다면 바로 이탈하겠지" → "둘 다 진행해줘")
// 왜: 산책 기록은 카카오로 이어지는데 핀·걸은 길은 지금 쓰는 앱(브라우저)에만 남아, 카톡 창 → 크롬처럼 여는 곳만 바꿔도 사라져 보였다.
// 무엇을: 걸은 길·산책 중 남긴 자리·들른 공원·내 핀·가게 방문 도장. 카카오로 로그인하고 [위치 이용약관]에 따로 동의한 사람만, 비밀번호 없이 저절로.
// 어디에: 다른 기록과 칸을 나눠 서버가 잠가 둔다(hq walson/docs/supabase-loc-sync.sql). 저장·불러오기 기록도 서버가 저절로 남긴다.
// 스위치: site-config.js locSync(false · 'admin' · true). 꺼져 있으면 account.js가 이 파일을 부르지도 않는다. 서버에도 따로 문이 있다(walson_loc_gate).
//   위치기반서비스사업 신고를 마친 뒤에만 켠다(privacy.html 약속).
// 맞추는 법: 저장 번호(rev)가 서버와 다르면 받아서 합치고, 여기 것이 다르면 올린다. 그새 다른 곳이 올렸으면 서버가 받지 않아 다시 합친다.
//   지운 핀은 walson_pin_gone(store.js savePins)·지운 산책은 walson_walk_gone으로 되살아나지 않게, 고친 핀은 나중에 고친 쪽으로.
(function () {
  var ST = 'walson_loc_sync';                // { uid, on, paused, rev, sum, at } — 백업·옮기기 파일엔 안 실음(backup.js SKIP)
  var WANT = 'walson_account_locwant';       // 가입 칸에서 동의하고 카카오로 갔다 { ver, at } — 돌아와 처음 맞출 때 서버에 남긴다
  var FIELDS = ['route', 'stampRoute', 'poopMarks', 'peeMarks', 'friendMarks', 'parks'];   // cloud-backup.js LOC_FIELDS와 같게
  var ID = ['date', 'durationMin', 'origMin', 'distanceKm', 'loggedAt', 'endedAt', 'startedAt'];
  function rd(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function wr(k, v) { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function walkKey(w) { return [w.date, w.origMin || w.durationMin, w.distanceKm || 0, w.loggedAt || w.endedAt || w.startedAt || ''].join('|'); }   // backup.js와 같은 칸(사진 열쇠만 뺌)
  function pinKey(p) { return String(p.id || [p.lat, p.lng, p.memo].join('|')); }
  function visitKey(v) { return v.s + '|' + v.d; }
  function by(f) { return function (a, b) { a = f(a); b = f(b); return a < b ? -1 : a > b ? 1 : 0; }; }
  function goneSet(list) { var o = {}; arr(list).forEach(function (id) { o['_' + id] = 1; }); return o; }

  // 이 휴대폰의 위치 기록(늘 같은 순서로)
  function plain() {
    var walks = [];
    arr(rd('petwalk_walks')).forEach(function (w) {
      if (!w) return;
      var o = {}, has = false;
      FIELDS.forEach(function (f) { if (Array.isArray(w[f]) && w[f].length) { o[f] = w[f]; has = true; } });
      if (!has) return;
      ID.forEach(function (f) { if (w[f] != null) o[f] = w[f]; });
      walks.push(o);
    });
    return { v: 1, walks: walks.sort(by(walkKey)), pins: arr(rd('petwalk_pins')).filter(Boolean).sort(by(pinKey)),
      visits: arr(rd('petwalk_visits')).filter(Boolean).sort(by(visitKey)), pinGone: arr(rd('walson_pin_gone')).map(String).sort() };
  }
  function norm(v) {   // 칸 순서가 달라도 같은 내용이면 같게(서버 jsonb는 칸 순서를 바꾼다)
    if (Array.isArray(v)) return v.map(norm);
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = norm(v[k]); }); return o; }
    return v;
  }
  function sumOf(p) { var s = JSON.stringify(norm(p)), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }

  // 서버 것을 이 휴대폰에 합친다 → 바뀌었으면 true. 자리가 모자라면 던진다(그러면 번호를 안 올려 다음에 다시)
  function merge(r) {
    var was = sumOf(plain()), gone = goneSet(rd('walson_pin_gone')), wGone = goneSet(rd('walson_walk_gone'));
    var all = arr(rd('walson_pin_gone')).map(String); arr(r.pinGone).forEach(function (id) { if (!gone['_' + id]) { gone['_' + id] = 1; all.push(String(id)); } });
    var pins = arr(rd('petwalk_pins')).filter(Boolean), at = {};
    pins.forEach(function (p, i) { at['_' + pinKey(p)] = i; });
    arr(r.pins).forEach(function (p) {
      if (!p) return;
      var i = at['_' + pinKey(p)];
      if (i == null) { at['_' + pinKey(p)] = pins.length; pins.push(p); }
      else if ((Number(p.edited) || 0) > (Number(pins[i].edited) || 0)) pins[i] = p;
    });
    pins = pins.filter(function (p) { return !gone['_' + pinKey(p)]; });
    var visits = arr(rd('petwalk_visits')).filter(Boolean), seen = {};
    visits.forEach(function (v) { seen['_' + visitKey(v)] = 1; });
    arr(r.visits).forEach(function (v) { if (v && !seen['_' + visitKey(v)]) { seen['_' + visitKey(v)] = 1; visits.push(v); } });
    var walks = arr(rd('petwalk_walks')), add = [], used = [];
    arr(r.walks).forEach(function (x) {
      if (!x || wGone['_' + walkKey(x)]) return;
      var k = walkKey(x), i = -1;
      for (var n = 0; n < walks.length; n++) if (walks[n] && used.indexOf(n) < 0 && walkKey(walks[n]) === k) { i = n; break; }
      if (i < 0) { add.push(x); return; }   // 산책 기록이 아직 안 온 것 — 나머지 칸은 기록을 맞출 때 채워진다(backup.js 합치기)
      used.push(i);
      FIELDS.forEach(function (f) { if (!arr(walks[i][f]).length && arr(x[f]).length) walks[i][f] = x[f]; });
    });
    if (add.length) walks = walks.concat(add).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    wr('petwalk_walks', walks); wr('petwalk_pins', pins); wr('petwalk_visits', visits);
    if (all.length) wr('walson_pin_gone', all.slice(-300));
    return sumOf(plain()) !== was;
  }

  function state(uid) { var s = rd(ST); return s && s.uid === uid ? s : { uid: uid, on: false, rev: 0 }; }
  function keep(s) { try { wr(ST, s); } catch (e) { /* 다음에 다시 */ } }
  function later() { var e = new Error('나중에 맞춰요.'); e.later = true; return e; }

  // 한 번 맞추기. o: { uid, rpc, may: 합쳐도 되는 때인지(없으면 늘), pushOnly: 올리기만, due: 여기 것이 바뀌었을 때만 묻는 제한 }
  // → { on, paused, changed: 이 휴대폰 기록이 달라짐, sent }
  function run(o) {
    var s = state(o.uid), changed = false, tries = 0;
    function want() {
      var w = rd(WANT);
      if (!w || o.pushOnly) return Promise.resolve();
      wr(WANT, null);
      if (!(Date.now() - Number(w.at) < 60 * 60 * 1000)) return Promise.resolve();
      return o.rpc('walson_loc_on', { p_ver: w.ver }).then(null, function (e) { wr(WANT, w); throw e; });
    }
    function done(sent) { return { on: !!s.on, paused: !!s.paused, changed: changed, sent: !!sent }; }
    function look() {
      return o.rpc('walson_loc_get', { p_rev: s.rev || 0 }).then(function (r) {
        r = r || {};
        if (r.open === false) return done();                                    // 서버 문이 닫힘 — 여기 표시는 그대로 두고 아무것도 안 보냄
        if (!r.on) { s = { uid: o.uid, on: false, rev: 0 }; keep(s); return done(); }   // 동의 안 함 · 다른 곳에서 껐음
        s.on = true; s.paused = !!r.paused;
        if (s.paused) { keep(s); return done(); }
        if (r.data) {
          if (o.may && !o.may()) throw later();
          var clean = window.WalsonBackup.safeVal(r.data);                      // 바깥에서 온 글은 늘 거른다(backup.js)
          if (o.may) window.__walsonNoSave = true;
          if (merge(clean)) changed = true;
          s.sum = sumOf({ v: 1, walks: arr(clean.walks).slice().sort(by(walkKey)), pins: arr(clean.pins).slice().sort(by(pinKey)), visits: arr(clean.visits).slice().sort(by(visitKey)), pinGone: arr(clean.pinGone).map(String).sort() });
        }
        s.rev = r.rev || 0; keep(s);
        return push();
      });
    }
    function push() {
      var p = plain(), sum = sumOf(p);
      if (sum === s.sum) return done();
      if (!s.rev && !p.walks.length && !p.pins.length && !p.visits.length) return done();
      return o.rpc('walson_loc_put', { p_rev: s.rev || 0, p_data: p }).then(function (r) {
        if (r && r.ok) { s.rev = r.rev; s.sum = sum; s.at = new Date().toISOString(); keep(s); return done(true); }
        if (r && r.open !== false && !r.on) { s = { uid: o.uid, on: false, rev: 0 }; keep(s); return done(); }
        if (r && r.paused) { s.paused = true; keep(s); return done(); }
        if (!r || r.open === false || o.pushOnly || ++tries > 2) return done();
        return look();                                                          // 그새 다른 곳이 올림 — 받아서 합치고 다시
      });
    }
    if (o.pushOnly) return s.on && !s.paused ? Promise.resolve().then(push) : Promise.resolve(done());
    if (o.due && (!s.on || s.paused || sumOf(plain()) === s.sum || !o.due())) return Promise.resolve(done());
    return want().then(look);
  }
  // 켜기(약관에 동의) · 끄기(서버의 위치와 이용 기록을 바로 지움 — 이 휴대폰 것은 그대로) · 잠시 멈추기
  function set(o, on) {
    if (!on) return o.rpc('walson_loc_off', {}).then(function () { wr(WANT, null); keep({ uid: o.uid, on: false, rev: 0 }); return { on: false }; });
    return o.rpc('walson_loc_on', { p_ver: o.ver }).then(function (r) {
      if (!r || !r.on) throw new Error('아직 켤 수 없어요. 잠시 뒤 다시 해 주세요.');
      keep({ uid: o.uid, on: true, rev: 0 });
      return run(o);
    });
  }
  function pause(o, on) {
    return o.rpc('walson_loc_pause', { p_on: !!on }).then(function () { var s = state(o.uid); s.paused = !!on; keep(s); return on ? { on: true, paused: true } : run(o); });
  }
  window.WalsonLocSync = { run: run, set: set, pause: pause, state: state, plain: plain };
})();
