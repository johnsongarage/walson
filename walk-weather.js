// 날씨 — [산책] 탭 하늘의 날씨 칸(12/12 가르시아 "넣어" — 출처 Open-Meteo, 무료·키 없음).
// 보내는 것: 사용자가 처음 한 번 고른 시·군·구의 대표 좌표(wx-places.js, 소수 둘째 자리) 하나뿐 — 지금 위치(GPS)는 읽지도 보내지도 않는다.
// 받는 때: [산책] 탭을 열 때 한 시간에 한 번까지(walson_wx 캐시). 이름·기기 번호·산책 기록은 싣지 않는다.
// 저장: walson_wx_place {pv, n, lat, lon} · walson_wx {at, key, t, feel, code, kind, day, pm} — 이 휴대폰에만(백업·옮기기에 실을 필요 없음).
(function () {
  var PK = 'walson_wx_place', CK = 'walson_wx', HOUR = 36e5;
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function wr(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 다음에 다시 */ } }
  function place() { var p = rd(PK); return p && isFinite(p.lat) && isFinite(p.lon) ? p : null; }
  function keyOf(p) { return p.lat.toFixed(2) + ',' + p.lon.toFixed(2); }
  // WMO 날씨 코드 → 산책 기록 하늘 값(day-sky.js·walk-edit.js와 같은 다섯)
  function kindOf(c) {
    if (c <= 1) return 'clear'; if (c === 2) return 'partly'; if (c === 3 || c === 45 || c === 48) return 'cloudy';
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow'; return 'rain';
  }
  function labelOf(c) {
    if (c === 45 || c === 48) return '안개'; if (c >= 51 && c <= 57) return '이슬비'; if (c >= 95) return '뇌우';
    return { clear: '맑음', partly: '구름 조금', cloudy: '흐림', rain: '비', snow: '눈' }[kindOf(c)];
  }
  // 미세먼지 — 환경부 기준(PM10 30/80/150, PM2.5 15/35/75), 둘 중 나쁜 쪽
  function dustOf(pm10, pm25) {
    if (pm10 == null && pm25 == null) return null;
    var g = Math.max(pm10 == null ? 0 : pm10 <= 30 ? 0 : pm10 <= 80 ? 1 : pm10 <= 150 ? 2 : 3, pm25 == null ? 0 : pm25 <= 15 ? 0 : pm25 <= 35 ? 1 : pm25 <= 75 ? 2 : 3);
    return ['좋음', '보통', '나쁨', '매우 나쁨'][g];
  }
  function cached() { var c = rd(CK), p = place(); return c && p && c.key === keyOf(p) ? c : null; }
  function get(cb) {
    var p = place(); if (!p) { cb(null); return; }
    var c = cached();
    if (c && Date.now() - c.at < HOUR) { cb(c); return; }
    var q = '?latitude=' + p.lat.toFixed(2) + '&longitude=' + p.lon.toFixed(2) + '&timezone=Asia%2FSeoul';
    var j = function (u) { return fetch(u, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); };
    Promise.all([
      j('https://api.open-meteo.com/v1/forecast' + q + '&current=temperature_2m,apparent_temperature,weather_code,is_day'),
      j('https://air-quality-api.open-meteo.com/v1/air-quality' + q + '&current=pm10,pm2_5').catch(function () { return null; })
    ]).then(function (r) {
      var cu = r[0] && r[0].current; if (!cu || cu.temperature_2m == null) throw 0;
      var a = r[1] && r[1].current || {};
      var o = { at: Date.now(), key: keyOf(p), t: Math.round(cu.temperature_2m), feel: Math.round(cu.apparent_temperature), code: cu.weather_code | 0, day: cu.is_day ? 1 : 0, pm: dustOf(a.pm10, a.pm2_5) };
      o.kind = kindOf(o.code); o.label = labelOf(o.code);
      wr(CK, o); cb(o);
    }).catch(function () { cb(c && Date.now() - c.at < 3 * HOUR ? c : null); });   // 못 받으면 3시간 안 것만, 아니면 칸 숨김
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
      '<p class="wwx-n">고른 시·군·구의 대표 좌표만 날씨 서비스(Open-Meteo)에 보내요. 지금 위치는 쓰지 않아요.</p><div class="wwx-g"></div></div>';
    document.body.appendChild(box);
    var g = box.querySelector('.wwx-g'), back = box.querySelector('.wwx-back'), cur = place();
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.querySelector('.wwx-x').onclick = close;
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
  window.WalsonWeather = { place: place, get: get, pick: pick, cached: cached, kindOf: kindOf };
})();
