// 날씨 — [산책] 탭 하늘의 날씨 칸(12/12 가르시아 "넣어" → "A로가": Open-Meteo는 상업용 유료라 공공데이터 — 기상청 초단기예보 + 에어코리아 시군구 평균).
// 휴대폰은 우리 서버 함수(supabase/functions/weather — 공공데이터 키는 거기에만)에 묻고, 함수가 기상청·에어코리아에서 받아 넘긴다.
// 보내는 것: 시·군·구 이름과 그 대표 좌표(wx-places.js, 소수 둘째 자리)뿐 — 함수는 저장·로그 안 함.
// 동네 정하기(12/14 가르시아 "동네 굳이 정해야 해?" → "자동으로 위치 찾기"): [+ 날씨]를 누르면 바로 위치를 물어 가장 가까운 시·군·구를 휴대폰 안에서 찾고(GPS 좌표는 밖으로 안 나감),
//   위치를 이미 허락한 휴대폰은 [산책] 탭을 열 때 묻지 않고 하루 한 번 다시 찾는다 — 손으로 고른 동네(auto 없음)는 건드리지 않음. 거절·실패면 목록에서 고르기.
// 받는 때: [산책] 탭을 열 때 한 시간에 한 번까지(walson_wx 캐시). 이름·기기 번호·산책 기록은 싣지 않는다.
// 저장: walson_wx_place {pv, n, lat, lon} · walson_wx {at, key, t, feel, kind, label, pm} · walson_wx_ready(서버에 키가 있는지, 6시간) — 이 휴대폰에만.
(function () {
  var PK = 'walson_wx_place', CK = 'walson_wx', HOUR = 36e5;
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function wr(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 다음에 다시 */ } }
  function place() { var p = rd(PK); return p && isFinite(p.lat) && isFinite(p.lon) ? p : null; }
  function keyOf(p) { return p.lat.toFixed(2) + ',' + p.lon.toFixed(2); }
  function cached() { var c = rd(CK), p = place(); return c && p && c.key === keyOf(p) ? c : null; }
  var CB = (window.WALSON_CONFIG || {}).cloudBackup || {};
  var FN = CB.url ? String(CB.url).replace(/\/+$/, '') + '/functions/v1/weather' : '';
  function post(body) {
    return fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CB.anonKey || '' }, body: JSON.stringify(body), credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  // 서버가 날씨를 줄 수 있는지(함수가 올라가 있고 공공데이터 키가 들어 있는지) — 아니면 [+ 날씨]도 숨김
  var pingP = null;
  function ready(cb) {
    if (!FN) { cb(false); return; }
    var r = rd('walson_wx_ready');
    if (r && Date.now() - r.at < 6 * HOUR) { cb(!!r.ok); return; }
    if (!pingP) pingP = post({ ping: 1 }).then(function (j) { var ok = !!(j && j.ok && j.key); wr('walson_wx_ready', { at: Date.now(), ok: ok }); return ok; },
      function () { wr('walson_wx_ready', { at: Date.now() - 5 * HOUR, ok: false }); return false; });   // 못 닿으면 한 시간 뒤 다시
    pingP.then(cb);
  }
  function get(cb) {
    var p = place(); if (!p || !FN) { cb(null); return; }
    var c = cached();
    if (c && Date.now() - c.at < HOUR) { cb(c); return; }
    post({ lat: Number(p.lat.toFixed(2)), lon: Number(p.lon.toFixed(2)), pv: p.pv, n: p.n }).then(function (j) {
      if (!j || !j.ok || !isFinite(j.t)) throw 0;
      var o = { at: Date.now(), key: keyOf(p), t: j.t, feel: isFinite(j.feel) ? j.feel : j.t, kind: j.kind, label: j.label, pm: j.pm || null };
      wr(CK, o); cb(o);
    }).catch(function () { cb(c && Date.now() - c.at < 3 * HOUR ? c : null); });   // 못 받으면 3시간 안 것만, 아니면 칸 숨김
  }
  // 위치로 가장 가까운 시·군·구(휴대폰 안에서만) — GPS 좌표는 저장도 전송도 안 함
  var LK = 'walson_wx_loc_at';
  function nearest(lat, lon) {
    var best = null, bd = 1e9, k = Math.cos(lat * Math.PI / 180);
    Object.keys(WALSON_WX_PLACES).forEach(function (pv) { WALSON_WX_PLACES[pv].forEach(function (r) {
      var dy = r[1] - lat, dx = (r[2] - lon) * k, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = { pv: pv, n: r[0], lat: r[1], lon: r[2], auto: 1 }; }
    }); });
    return bd < 0.6 * 0.6 ? best : null;   // 약 65km 넘게 떨어지면(나라 밖 등) 못 찾은 걸로
  }
  function locate(cb) {   // cb(찾은 동네 | null)
    if (!navigator.geolocation) { cb(null); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      loadPlaces(function () {
        var p = nearest(pos.coords.latitude, pos.coords.longitude); wr(LK, Date.now());
        if (!p) { cb(null); return; }
        var o = place(); if (!o || o.pv !== p.pv || o.n !== p.n) { wr(PK, p); }
        cb(p);
      });
    }, function () { cb(null); }, { enableHighAccuracy: false, maximumAge: 6 * HOUR, timeout: 10000 });
  }
  function autoLocate(cb) {   // 위치를 이미 허락했고, 손으로 고른 동네가 아니고, 오늘 안 찾았으면 — 묻는 창 없이
    var p = place(); if (p && !p.auto) return;
    var at = rd(LK); if (p && at && Date.now() - at < 24 * HOUR) return;
    if (!navigator.permissions || !navigator.permissions.query) return;
    navigator.permissions.query({ name: 'geolocation' }).then(function (st) {
      if (st.state !== 'granted') return;
      var before = place();
      locate(function (q) { if (q && (!before || before.pv !== q.pv || before.n !== q.n)) cb(q); });
    }).catch(function () {});
  }
  // 동네 고르기 판 — 시·도 → 시·군·구 두 단계
  var box;
  function css() {
    if (document.getElementById('wwx-css')) return;
    var s = document.createElement('style'); s.id = 'wwx-css';
    s.textContent = '.wwx{position:fixed;inset:0;z-index:3000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.42);}' +
      '.wwx-p{width:100%;max-width:520px;max-height:82dvh;overflow-y:auto;padding:18px 16px calc(18px + env(safe-area-inset-bottom, 0px));border-radius:20px 20px 0 0;background:var(--bg,#fff);color:var(--ink,#222);box-sizing:border-box;}' +
      '.wwx-h{display:flex;align-items:center;gap:8px;margin-bottom:4px;}.wwx-h b{flex:1;font-size:18px;font-weight:800;}' +
      '.wwx-h button{border:0;background:none;color:inherit;font:inherit;font-size:22px;line-height:1;padding:4px 8px;cursor:pointer;}' +
      '.wwx-n{margin:0 0 12px;font-size:13px;line-height:1.45;color:var(--ink-soft,#666);}' +
      '.wwx-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;}' +
      '.wwx-g button{min-height:46px;padding:6px;border:1px solid var(--line,#ccc);border-radius:12px;background:var(--panel,#fff);color:inherit;font:inherit;font-size:15px;font-weight:700;cursor:pointer;}' +
      '.wwx-g button.on{border-width:2px;border-color:var(--ink,#222);}' +
      '.wwx-loc{display:block;width:100%;min-height:46px;margin:0 0 12px;border:2px solid var(--ink,#222);border-radius:12px;background:var(--panel,#fff);color:inherit;font:inherit;font-size:15px;font-weight:800;cursor:pointer;}.wwx-loc:disabled{opacity:.7;}' +
      '.wwx-off{display:block;margin:14px auto 0;border:0;background:none;color:var(--ink-soft,#666);font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;}';
    document.head.appendChild(s);
  }
  function loadPlaces(cb) {
    if (window.WALSON_WX_PLACES) { cb(); return; }
    var sc = document.createElement('script'); sc.src = 'wx-places.js?v=1'; sc.onload = cb; sc.onerror = function () { close(); }; document.head.appendChild(sc);
  }
  function close() { if (box) { box.remove(); box = null; } }
  function pick(done) {
    css(); close();
    box = document.createElement('div'); box.className = 'wwx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '날씨 볼 동네');
    box.innerHTML = '<div class="wwx-p"><div class="wwx-h"><button type="button" class="wwx-back" aria-label="뒤로" hidden>‹</button><b>날씨 볼 동네</b><button type="button" class="wwx-x" aria-label="닫기">×</button></div>' +
      '<p class="wwx-n">시·군·구 이름과 대표 좌표만 왈슨 서버를 거쳐 기상청·에어코리아에 물어요. 위치로 찾을 때도 좌표는 휴대폰 밖으로 보내지 않아요.</p><button type="button" class="wwx-loc">지금 위치로 찾기</button><div class="wwx-g"></div></div>';
    document.body.appendChild(box);
    var g = box.querySelector('.wwx-g'), back = box.querySelector('.wwx-back'), cur = place();
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.querySelector('.wwx-x').onclick = close;
    var lb = box.querySelector('.wwx-loc');
    lb.onclick = function () { lb.disabled = true; lb.textContent = '찾는 중…'; locate(function (p) { if (p) { close(); if (done) done(p); } else { lb.disabled = false; lb.textContent = '위치를 못 찾았어요 — 아래에서 골라 주세요'; } }); };
    function btn(t, on, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (on) b.className = 'on'; b.onclick = fn; g.appendChild(b); }
    function step1() {
      back.hidden = true; g.innerHTML = '';
      Object.keys(WALSON_WX_PLACES).forEach(function (pv) { btn(pv, cur && cur.pv === pv, function () { step2(pv); }); });
      if (cur) { var off = document.createElement('button'); off.type = 'button'; off.className = 'wwx-off'; off.textContent = '날씨 안 볼래요';
        off.onclick = function () { wr(PK, null); wr(CK, null); close(); if (done) done(null); }; g.parentNode.appendChild(off); }
    }
    function step2(pv) {
      back.hidden = false; back.onclick = function () { var o = box.querySelector('.wwx-off'); if (o) o.remove(); step1(); }; g.innerHTML = '';
      WALSON_WX_PLACES[pv].forEach(function (r) {
        btn(r[0], cur && cur.pv === pv && cur.n === r[0], function () {
          var p = { pv: pv, n: r[0], lat: r[1], lon: r[2] }; wr(PK, p); close(); if (done) done(p);
        });
      });
      g.scrollIntoView && box.querySelector('.wwx-p').scrollTo(0, 0);
    }
    loadPlaces(step1);
  }
  window.WalsonWeather = { place: place, get: get, pick: pick, cached: cached, ready: ready, locate: locate, autoLocate: autoLocate };
})();
