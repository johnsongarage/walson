// 산책 하나의 작은 지도(2026-12-08 가르시아 "배포하고 1번부터" — 산책 지도 '시간이 뼈대'(2번)의 다음: 남긴 자리 중심). 전역 window.WalsonWalkMap.
//   WalsonWalkMap.has(산책)        → 그릴 것(길 조각·응가·소변·친구 자리)이 있는지
//   WalsonWalkMap.mount(칸, 산책)  → 칸 안에 지도를 그린다(Leaflet은 처음 부를 때 받아 옴). 돌려주는 함수를 부르면 치움
// 보이는 것: 화면을 켜 둔 동안 걸은 길 조각(routeBreaks에서 끊음 — 예전 기록은 한 줄, 끊긴 사이는 점선 12/11) · 출발 점 · 응가·소변·친구 자리(산책 중 누른 그 자리, 옆에 시작부터 'N분').
// 움직이지 않는 그림 지도(끌기·확대 없음 — 아래 판을 밀 때 지도가 손가락을 뺏지 않게). 위치는 이 휴대폰 안에서만 쓰고,
// 지도 그림을 받을 때 보는 지역이 지도 서버(OpenStreetMap)에 가는 건 다른 지도와 같다(privacy.html).
(function () {
  'use strict';
  var KINDS = [
    ['poopMarks', '응가', '#8a5a2b'],
    ['peeMarks', '소변', '#e3c048'],
    ['friendMarks', '친구', '#5d9bd5']
  ];
  var CSS = '.wmap{position:relative;margin:0 0 14px}' +
    '.wmap .m{height:180px;border-radius:14px;overflow:hidden;background:#dfe3ea}' +
    '.wmap .m .leaflet-tile-pane{filter:saturate(55%) hue-rotate(220deg) brightness(112%) contrast(92%)}' +
    '.wmap .m .leaflet-control-attribution{font-size:10px;background:rgba(255,255,255,.7)}' +
    '.wmap .lg{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin:8px 0 0;font-size:14px;color:inherit;opacity:.85}' +
    '.wmap .m .wm-min{background:rgba(255,255,255,.92);border:0;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.25);padding:1px 6px;font:700 12px/1.4 Pretendard,system-ui,sans-serif;color:#3a2a20}' +
    '.wmap .m .wm-min:before{display:none}' +
    '.wmap .lg i{display:inline-block;width:10px;height:10px;margin-right:5px;border-radius:50%;border:2px solid #fff;vertical-align:-1px}';

  function pts(list) {
    return (Array.isArray(list) ? list : []).filter(function (p) { return Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]); });
  }
  // 길 조각들 — routeBreaks(둘째 조각부터 시작 번호)에서 끊는다
  function parts(w) {
    var r = pts(w && w.route), br = (w && Array.isArray(w.routeBreaks) ? w.routeBreaks : []).slice().sort(function (a, b) { return a - b; });
    var out = [], from = 0;
    br.concat([r.length]).forEach(function (to) { if (to - from > 1) out.push(r.slice(from, to)); from = Math.max(from, to); });
    return out;
  }
  // 산책 시작부터 몇 분째에 남긴 자리인지(12/08 "3번" — 자리 옆 작은 글씨). 시각을 모르면 빈 글자
  function minOf(w, p) {
    var t = Number(p && p[2]), st = Number(w && w.startedAt);
    if (!t || !st || t < st) return '';
    return Math.round((t - st) / 60000) + '분';
  }
  function has(w) {
    if (!w || w.logged === 'after') return false;
    return parts(w).length > 0 || KINDS.some(function (k) { return pts(w[k[0]]).length > 0; });
  }

  var loading = null;
  function addTag(tag, attrs) {
    return new Promise(function (res, rej) {
      var el = document.createElement(tag);
      Object.keys(attrs).forEach(function (k) { el[k] = attrs[k]; });
      el.onload = res; el.onerror = rej;
      document.head.appendChild(el);
    });
  }
  function leaflet() {
    if (window.L && L.map) return Promise.resolve();
    if (!loading) {
      loading = Promise.all([
        addTag('link', { rel: 'stylesheet', href: 'vendor/leaflet/leaflet.css?v=1.9.4' }).catch(function () {}),
        addTag('script', { src: 'vendor/leaflet/leaflet.js?v=1.9.4' })
      ]).catch(function (e) { loading = null; throw e; });
    }
    return loading;
  }
  function style() {
    if (document.getElementById('wmap-css')) return;
    var s = document.createElement('style'); s.id = 'wmap-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function mount(box, w) {
    if (!box || !has(w)) return function () {};
    style();
    var lines = parts(w), dead = false, map = null;
    var legend = KINDS.map(function (k) { var n = pts(w[k[0]]).length; return n ? '<span><i style="background:' + k[2] + '"></i>' + k[1] + ' ' + n + '</span>' : ''; }).join('');
    box.innerHTML = '<div class="wmap"><div class="m" role="img" aria-label="이 산책 지도"></div>' + (legend ? '<p class="lg">' + legend + '</p>' : '') + '</div>';
    var el = box.querySelector('.m');
    leaflet().then(function () {
      if (dead || !el.isConnected) return;
      map = L.map(el, { zoomControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false, attributionControl: true });
      if (window.WalsonMapTiles) WalsonMapTiles(map);
      else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
      var all = [], tags = [];
      lines.forEach(function (l, k) {
        // 화면이 꺼져 있던 사이는 앞 조각 끝 → 다음 조각 처음을 점선으로(12/11 가르시아 "앱을 안 켠 구간은 점선으로 이어서")
        if (k) L.polyline([lines[k - 1][lines[k - 1].length - 1], l[0]], { color: '#b8563a', weight: 3, opacity: 0.8, dashArray: '2 8', lineCap: 'round', interactive: false }).addTo(map);
        L.polyline(l, { color: '#b8563a', weight: 4, opacity: 0.9, interactive: false }).addTo(map); all = all.concat(l);
      });
      if (lines.length) L.circleMarker(lines[0][0], { radius: 5, color: '#fff', weight: 2, fillColor: '#b8563a', fillOpacity: 1, interactive: false }).addTo(map);
      KINDS.forEach(function (k) {
        pts(w[k[0]]).forEach(function (p) {
          // 12/21 흐린 자리(넷째 칸 = 오차 m)는 또렷한 점 대신 옅은 '이 근처' 동그라미(반지름 = 오차, 300m까지)
          if (Number(p[3]) > 0) { L.circle([p[0], p[1]], { radius: Math.min(300, Number(p[3])), color: k[2], weight: 1, opacity: 0.6, fillColor: k[2], fillOpacity: 0.12, dashArray: '3 5', interactive: false }).addTo(map); all.push([p[0], p[1]]); return; }
          var mk = L.circleMarker([p[0], p[1]], { radius: 7, color: '#fff', weight: 2, fillColor: k[2], fillOpacity: 1, interactive: false }).addTo(map);
          var m = minOf(w, p);
          if (m) tags.push({ mk: mk, m: m, t: Number(p[2]) });
          all.push([p[0], p[1]]);
        });
      });
      if (all.length === 1) map.setView(all[0], 17);
      else map.fitBounds(L.latLngBounds(all), { padding: [22, 22], maxZoom: 17 });
      // 'N분' 글씨 — 먼저 남긴 자리부터, 이미 단 글씨와 겹치면(가로 46·세로 20점 안) 그 자리는 글씨 없이
      var put = [];
      tags.sort(function (a, b) { return a.t - b.t; }).forEach(function (g) {
        var pt = map.latLngToContainerPoint(g.mk.getLatLng());
        if (put.some(function (q) { return Math.abs(q.x - pt.x) < 46 && Math.abs(q.y - pt.y) < 20; })) return;
        put.push(pt);
        g.mk.bindTooltip(g.m, { permanent: true, direction: 'right', offset: [7, 0], className: 'wm-min', interactive: false }).openTooltip();
      });
    }).catch(function () { if (!dead) box.innerHTML = ''; });   // 지도 도구를 못 받으면 칸을 비움
    return function () { dead = true; if (map) { try { map.remove(); } catch (e) { /* 이미 치움 */ } } box.innerHTML = ''; };
  }

  window.WalsonWalkMap = { has: has, mount: mount, parts: parts, minOf: minOf };
})();
