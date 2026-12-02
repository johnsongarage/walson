// 그날 하늘(2026-12-01 가르시아 "그날 하늘부터 넣고 날씨는 산책 끝 한 번 누르기로 시안 만들어줘") — 전역 window.WalsonDaySky.
// 3D 하늘(sky.html)에서 별 하나에 다가가면 뒤 하늘이 그 산책의 하늘로 바뀐다:
//   해 뜰 무렵 · 낮 · 노을 전 · 해 질 녘 · 어스름 · 밤 — 그날 해 뜨고 지는 시각으로 나눈다(계절 따라 같은 저녁 6시도 낮이었다 밤이었다).
//   밤·어스름·해 뜰 무렵엔 그날 그 시각의 달(모양 + 그 시각에 떠 있었는지 — 달은 차오른 만큼 늦게 남중, 남중 앞뒤 6시간쯤만).
//   휴대폰이 날짜·시각만으로 계산한다 — 위치는 쓰지 않는다(해 시각은 전국 가운데로 어림, star-memory.js 해 지는 시각과 같은 식).
// 날씨(산책 기록 weather — clear 맑음 · partly 구름 조금 · cloudy 흐림 · rain 비 · snow 눈)는 산책 끝에 한 번 누르기 시안(walk-weather-sian.html)에서 먼저 —
//   앱 산책 끝 질문은 아직 없어서 하늘 화면엔 그날 하늘만 깔린다. 그리는 칸은 여기 한 곳(구름·빗줄기·눈송이 — 보는 동안만 움직임, 동작 줄이기면 멈춘 한 장).
// 층 둘: 하늘 색(아래 화면에 '스크린'으로 더해 별·빛덩어리가 그대로 비침) · 위 칸(날씨 그림 + 달). 둘 다 누르기는 아래로 통과.
(function () {
  'use strict';
  var HOME = { lat: 36.5, lon: 127.8 };   // 전국 가운데 어림(남북 끝 차이 20분 안팎) — 위치는 쓰지 않는다
  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ── 해·달(날짜·시각만으로) ──
  function sunTimes(date) {   // NOAA 근사식 — 한국 시각(분): { rise, set }
    var d = new Date(date + 'T12:00:00+09:00'), y0 = new Date(date.slice(0, 4) + '-01-01T12:00:00+09:00');
    var N = Math.round((d - y0) / 864e5) + 1, g = 2 * Math.PI / 365 * (N - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = HOME.lat * Math.PI / 180, ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(dec)) - Math.tan(la) * Math.tan(dec)) * 180 / Math.PI;
    return { rise: Math.round(720 - 4 * (HOME.lon + ha) - eq + 540), set: Math.round(720 - 4 * (HOME.lon - ha) - eq + 540) };
  }
  function moonAge(date, min) {   // 0 = 삭, 0.5 = 보름(기준 삭 2000-01-06 18:14 UTC, 삭망월 29.53일)
    var t = new Date(date + 'T00:00:00+09:00').getTime() + (min == null ? 21 * 60 : min) * 6e4;
    var a = ((t / 864e5 + 2440587.5 - 2451550.26) / 29.530588853) % 1; return a < 0 ? a + 1 : a;
  }
  function moonName(a) {
    return a < 0.03 || a > 0.97 ? '그믐' : a < 0.22 ? '초승달' : a < 0.29 ? '상현달' : a < 0.46 ? '차오르는 달' : a < 0.54 ? '보름달'
      : a < 0.71 ? '기우는 달' : a < 0.78 ? '하현달' : '그믐달';
  }
  function moonUp(a, min) {   // 달은 12시 + 차오른 만큼(하루 × 나이)에 남중 — 그 앞뒤 6시간쯤 떠 있다고 어림
    var tr = (720 + a * 1440) % 1440, d = Math.abs(((min - tr) % 1440 + 1440) % 1440);
    return Math.min(d, 1440 - d) < 360;
  }
  function phaseOf(date, min) {
    var s = sunTimes(date);
    if (min < s.rise - 40 || min > s.set + 50) return 'night';
    if (min < s.rise + 50) return 'dawn';
    if (min < s.set - 70) return 'day';
    if (min < s.set - 15) return 'golden';
    if (min <= s.set + 20) return 'sunset';
    return 'dusk';
  }
  var PHASE_NAME = { dawn: '해 뜰 무렵', day: '낮', golden: '노을 전', sunset: '해 질 녘', dusk: '어스름', night: '밤' };
  // 하늘 색 — 위 → 아래(밤하늘 위에 스크린으로 더하니 거의 이 색이 된다. 글씨가 흰색이라 너무 밝지 않게) + 해 빛 자리·색·세기
  var SKY = {
    dawn: { top: [62, 64, 122], bot: [196, 134, 128], glow: [0.2, 1.04, [255, 192, 146], 0.5, 0.78] },
    day: { top: [52, 96, 160], bot: [100, 146, 196], glow: [0.82, -0.06, [255, 250, 226], 0.34, 0.72] },
    golden: { top: [64, 64, 120], bot: [210, 146, 92], glow: [0.76, 1.02, [255, 198, 120], 0.5, 0.82] },
    sunset: { top: [50, 38, 100], bot: [212, 104, 86], glow: [0.5, 1.06, [255, 140, 84], 0.6, 0.86] },
    dusk: { top: [16, 18, 54], bot: [80, 58, 118], glow: [0.5, 1.12, [182, 112, 162], 0.3, 0.72] },
    night: { top: [4, 6, 20], bot: [20, 24, 58], glow: null }
  };
  var LIGHT = { dawn: 1, day: 1, golden: 1, sunset: 1 };   // 밝은 하늘(구름·빗줄기 색이 달라짐)
  // 하늘이 비치는 세기(12/02 가르시아 "너무 환한 바탕에 글이 올라가는 느낌" → "그렇게 진행해줘"): 낮처럼 쨍하게 칠하지 않고 밤하늘 위에 그날 색이 비치는 정도 —
  // 가장 밝은 낮도 노을·어스름쯤에서 멈춘다(색으로 시간대는 알리고 밝기는 낮게, 흰 글씨가 읽히게)
  var TINT = { dawn: 0.62, day: 0.5, golden: 0.62, sunset: 0.68, dusk: 0.85, night: 1 };
  // B 낮처럼(12/02 가르시아 "초반에는 b로 가서 극적으로 보이게" — 비교 시안 day-sky-compare-sian.html B): 밝은 시간대(해 뜰 무렵·낮·노을 전·해 질 녘)는
  // 밤하늘을 덮고 진짜 하늘색으로 칠한다(섞지 않고 덮음). 흐림·비·눈이면 회색 하늘. 어스름·밤은 예전처럼 밤하늘 위에 비침.
  // 글씨·빛덩어리는 sky.html이 show()가 돌려주는 light로 바꾼다(진한 글씨 · 흰 원). 모두에게 되돌리려면 PAINT = false(그땐 TINT 비침) · 한 사람은 설정 판 [기록 속 낮 하늘]로(walson_day_paint 'off')
  var PAINT = true;
  var BRIGHT = { dawn: [[143, 166, 214], [243, 195, 164]], day: [[95, 155, 224], [207, 228, 247]], golden: [[127, 143, 208], [245, 194, 126]], sunset: [[91, 79, 160], [240, 134, 106]] };
  var GREY = { cloudy: [[154, 166, 184], [213, 218, 226]], snow: [[170, 180, 196], [226, 230, 236]], rain: [[112, 124, 144], [172, 182, 196]] };

  // ── 산책 끝 질문 칸(시안 · 나중에 walk-end.html) — 그림은 walk-end 다른 질문과 같은 선 그림(32 칸, 굵기 2.4) ──
  var CLOUD = 'M8.5 26a4.6 4.6 0 0 1 .9-9.1 7.2 7.2 0 0 1 13.8-1.7 5.3 5.3 0 0 1 1.3 10.8z';
  var WEATHER = [
    { id: 'clear', name: '맑음', svg: '<circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 3.5v3.4M16 25.1v3.4M3.5 16h3.4M25.1 16h3.4M7.2 7.2l2.4 2.4M22.4 22.4l2.4 2.4M7.2 24.8l2.4-2.4M22.4 9.6l2.4-2.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' },
    { id: 'partly', name: '구름 조금', short: '구름', svg: '<circle cx="11" cy="11" r="4.4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M11 2.4v2.2M2.4 11h2.2M5 5l1.6 1.6M17 5l-1.6 1.6M5 17l1.6-1.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M13 27.5a4 4 0 0 1 .8-7.9 6.2 6.2 0 0 1 11.9-1.5 4.6 4.6 0 0 1 1.1 9.4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>' },
    { id: 'cloudy', name: '흐림', svg: '<path d="M9 12.6a5.6 5.6 0 0 1 10.2-3.1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="' + CLOUD + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>' },
    { id: 'rain', name: '비', svg: '<path d="M8.5 19.5a4.6 4.6 0 0 1 .9-9.1 7.2 7.2 0 0 1 13.8-1.7 5.3 5.3 0 0 1 1.3 10.8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.5 23l-1.6 4.4M17 23l-1.6 4.4M22.5 23l-1.6 4.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' },
    { id: 'snow', name: '눈', svg: '<g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M16 3.5v25M5.2 9.8l21.6 12.4M5.2 22.2l21.6-12.4"/><path d="M12.8 5.8l3.2 2.6 3.2-2.6M12.8 26.2l3.2-2.6 3.2 2.6M5.4 13.9l3.9-1.4-.7-4.1M26.6 18.1l-3.9 1.4.7 4.1M5.4 18.1l3.9 1.4-.7 4.1M26.6 13.9l-3.9-1.4.7-4.1"/></g>' }
  ];

  // ── 그리기 ──
  var CSS = '.dsk-sky,.dsk-top{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s ease}' +
    '.dsk-sky{mix-blend-mode:screen}.dsk-fixed{position:fixed}' +
    '.dsk-sky.on{opacity:var(--dsk-o,1);transition:opacity 1.5s ease .45s}.dsk-top.on{opacity:1;transition:opacity 1.1s ease .8s}' +
    '.dsk-top canvas{position:absolute;display:block}.dsk-wx{left:0;top:0;width:100%;height:100%}' +
    '.dsk-moon{width:44px;height:44px;right:20px;top:var(--dsk-top,88px);opacity:0;transition:opacity .9s ease .7s}.dsk-moon.up{opacity:var(--dsk-moon-o,1)}' +
    '.dsk-reset,.dsk-reset *{transition:none!important}' +
    '@media (prefers-reduced-motion:reduce){.dsk-sky,.dsk-top,.dsk-moon{transition:none!important}}';
  function css() { if (document.getElementById('dsk-css')) return; var s = document.createElement('style'); s.id = 'dsk-css'; s.textContent = CSS; document.head.appendChild(s); }
  function rgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; }
  function rnd(seed) { var a = seed | 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function drawMoon(cv, a) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), S = 44, x = S / 2, y = S / 2, r = 10.5;
    cv.width = cv.height = Math.round(S * dpr);
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S);
    var gl = g.createRadialGradient(x, y, r * 0.7, x, y, S / 2); gl.addColorStop(0, 'rgba(255,246,214,.3)'); gl.addColorStop(1, 'rgba(255,246,214,0)');
    g.fillStyle = gl; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(205,214,240,.13)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();   // 어두운 쪽 — 희미하게
    var off = document.createElement('canvas'); off.width = off.height = cv.width; var o = off.getContext('2d'); o.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.fillStyle = '#fff5d4'; o.beginPath(); o.arc(x, y, r, 0, Math.PI * 2); o.fill();
    if (Math.abs(a - 0.5) > 0.03) {   // 차오르는 달은 오른쪽이 밝고, 기우는 달은 왼쪽이 밝다(그림자 원을 지움)
      var k = 2 * r * (1 - Math.abs(a - 0.5) * 2); o.globalCompositeOperation = 'destination-out';
      o.beginPath(); o.arc(a < 0.5 ? x - k : x + k, y, r + 0.6, 0, Math.PI * 2); o.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(off, 0, 0);
  }
  // 구름 한 덩이 — 흐린 원 다섯을 겹쳐 한 번 그려 둔다(움직일 땐 그림을 옮기기만)
  function cloudImg(size, col, alpha, seed, dpr) {
    var R = rnd(seed), w = Math.round(size * 2.2), h = Math.round(size * 1.3), c = document.createElement('canvas');
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    [[-0.52, 0.12, 0.5], [-0.18, -0.12, 0.66], [0.2, -0.04, 0.62], [0.54, 0.14, 0.46], [0.02, 0.2, 0.6]].forEach(function (p) {
      var x = w / 2 + p[0] * size * (0.9 + R() * 0.2), y = h / 2 + p[1] * size * (0.9 + R() * 0.2), r = p[2] * size * (0.85 + R() * 0.3);
      var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgb(col, alpha)); gr.addColorStop(0.55, rgb(col, alpha * 0.7)); gr.addColorStop(1, rgb(col, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    });
    return { c: c, w: w, h: h };
  }
  var CLOUD_COL = { night: [76, 84, 116], dusk: [104, 88, 128], dawn: [206, 172, 186], day: [234, 238, 246], golden: [238, 200, 166], sunset: [232, 150, 134] };   // 밤 구름은 달·동네 불빛에 살짝 밝은 회색

  function create(host, opt) {
    opt = opt || {};
    css();
    var sky = document.createElement('div'), top = document.createElement('div'), wx = document.createElement('canvas'), moon = document.createElement('canvas');
    sky.className = 'dsk-sky'; top.className = 'dsk-top'; wx.className = 'dsk-wx'; moon.className = 'dsk-moon';
    [sky, top].forEach(function (e) { e.setAttribute('aria-hidden', 'true'); if (opt.fixed) e.classList.add('dsk-fixed'); e.style.zIndex = opt.z == null ? 1 : opt.z; });
    top.appendChild(wx); top.appendChild(moon);
    if (opt.before) { host.insertBefore(sky, opt.before); host.insertBefore(top, opt.before); } else { host.appendChild(sky); host.appendChild(top); }
    var W = 0, H = 0, dpr = 1, raf = 0, last = 0, on = false, seen = true, scene = null, hideT = 0;
    function size() { var r = top.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; dpr = Math.min(2, window.devicePixelRatio || 1); wx.width = Math.round(W * dpr); wx.height = Math.round(H * dpr); }
    function build(o, ph) {
      var R = rnd(Math.round((Date.parse(o.date) || 0) / 864e5) * 131 + (o.min | 0)), kind = o.weather || '', lightSky = !!LIGHT[ph];
      var col = CLOUD_COL[ph] || CLOUD_COL.night, dark = (kind === 'rain' ? 0.74 : 1) * (lightSky && !PAINT ? 0.7 : 1),   // 밝은 하늘도 이제 낮게 비치니 구름도 흰색 대신 회청색으(12/02)
         cols = col.map(function (v) { return Math.round(v * dark); });
      var nC = kind === 'partly' ? 3 : kind === 'cloudy' || kind === 'rain' ? 6 : kind === 'snow' ? 4 : 0, clouds = [], parts = [], area = W * H;
      for (var i = 0; i < nC; i++) {
        var s = Math.max(W, H) * (kind === 'partly' ? 0.13 : 0.2) * (0.75 + R() * 0.5);
        // 구름은 위쪽에(가운데 빛덩어리·문장은 덜 가리게)
        clouds.push({ img: cloudImg(s, cols, (lightSky ? (PAINT ? 0.62 : 0.3) : 0.5) + (kind === 'partly' ? 0 : 0.08), i * 977 + 13, dpr), x: (R() * 1.3 - 0.15) * W, y: (0.04 + R() * (kind === 'partly' ? 0.28 : 0.36)) * H, v: 5 + R() * 7 });
      }
      if (kind === 'rain') for (i = 0; i < Math.round(area / 3000); i++) parts.push({ x: R() * W * 1.25, y: R() * H * 2 - H, l: 12 + R() * 10, v: 680 + R() * 280 });
      if (kind === 'snow') for (i = 0; i < Math.round(area / 5200); i++) parts.push({ x: R() * W, y: R() * H * 2 - H, r: 1.1 + R() * 2.1, v: 22 + R() * 30, p: R() * 6.3 });
      var haze = kind === 'cloudy' || kind === 'rain' ? (lightSky ? (PAINT ? [236, 240, 246, 0.14] : [150, 160, 180, 0.08]) : [40, 46, 70, 0.2]) : kind === 'snow' ? (lightSky ? [200, 208, 224, 0.06] : [64, 70, 96, 0.14]) : null;
      return { kind: kind, clouds: clouds, parts: parts, haze: haze, rainCol: lightSky ? 'rgba(96,112,140,.42)' : 'rgba(200,212,240,.42)', snowDark: lightSky };
    }
    function draw(dt) {
      var g = wx.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (!scene || !scene.kind) return;
      if (scene.haze) { g.fillStyle = rgb(scene.haze, scene.haze[3]); g.fillRect(0, 0, W, H); }
      scene.clouds.forEach(function (c) {
        c.x += c.v * dt; if (c.x - c.img.w / 2 > W) c.x = -c.img.w / 2;
        g.drawImage(c.img.c, c.x - c.img.w / 2, c.y - c.img.h / 2, c.img.w, c.img.h);
      });
      if (scene.kind === 'rain') {
        g.strokeStyle = scene.rainCol; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath();
        scene.parts.forEach(function (p) {
          p.y += p.v * dt; p.x -= p.v * dt * 0.2; if (p.y > H + 30 || p.x < -30) { p.y = -20 - Math.random() * H * 0.3; p.x = Math.random() * W * 1.25; }
          g.moveTo(p.x, p.y); g.lineTo(p.x + p.l * 0.2, p.y - p.l);
        });
        g.stroke();
      } else if (scene.kind === 'snow') {
        scene.parts.forEach(function (p) {
          p.y += p.v * dt; p.p += dt * 0.9; var x = p.x + Math.sin(p.p) * 10; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
          if (scene.snowDark) { g.fillStyle = 'rgba(70,82,104,.18)'; g.beginPath(); g.arc(x + 0.4, p.y + 0.6, p.r + 0.6, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, p.y, p.r, 0, Math.PI * 2); g.fill();
        });
      }
    }
    function loop(t) {
      raf = 0; if (!on) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      if (seen && !document.hidden) draw(dt);
      if (!REDUCE && scene && scene.kind && scene.kind !== 'clear') raf = requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen && on && !raf && !REDUCE) { last = 0; raf = requestAnimationFrame(loop); } }).observe(top);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && on && !raf && !REDUCE) { last = 0; raf = requestAnimationFrame(loop); } });

    // o = { date: 'YYYY-MM-DD', min: 그 산책 한가운데 시각(분 — 모르면 null), weather } → { phase, label, moon }
    function show(o) {
      clearTimeout(hideT);
      var ph = o && o.date && o.min != null ? phaseOf(o.date, o.min) : null, sk = ph && SKY[ph];
      if (!sk) { hide(); return { phase: null, label: '', moon: null }; }
      // 다른 별로 바로 옮겨 가면 처음부터 다시 스며들게
      [sky, top].forEach(function (e) { e.classList.add('dsk-reset'); e.classList.remove('on'); });
      void sky.offsetWidth;
      var userOff = false; try { userOff = localStorage.getItem('walson_day_paint') === 'off'; } catch (e) { userOff = false; }   // 설정 판 [기록 속 낮 하늘] 끄기(quick-set.js)
      var paint = PAINT && !userOff && !!BRIGHT[ph], gw = /cloudy|rain|snow/.exec(o.weather || ''), pal = paint ? (gw ? GREY[gw[0]] : BRIGHT[ph]) : [sk.top, sk.bot];
      var G = sk.glow, bg = 'linear-gradient(180deg,' + rgb(pal[0]) + ' 0%,' + rgb(pal[1]) + ' 100%)';
      var glowA = G ? G[3] * (o.weather === 'clear' ? 1.25 : gw ? (paint ? 0 : 0.45) : 1) * (paint ? 1.5 : 1) : 0;
      sky.style.setProperty('--dsk-o', paint ? 1 : TINT[ph] == null ? 1 : TINT[ph]);
      sky.style.mixBlendMode = paint ? 'normal' : '';
      sky.style.background = (G ? 'radial-gradient(circle at ' + (G[0] * 100) + '% ' + (G[1] * 100) + '%,' + rgb(G[2], glowA.toFixed(2)) + ' 0%,' + rgb(G[2], 0) + ' ' + (G[4] * 100) + '%),' : '') + bg;
      // 달 — 그 시각에 떠 있던 달만(구름·비·눈이면 흐리게·안 보이게)
      var a = moonAge(o.date, o.min), up = /night|dusk|dawn/.test(ph) && a > 0.03 && a < 0.97 && moonUp(a, o.min) && !/rain|snow/.test(o.weather || '');
      if (up) drawMoon(moon, a);
      moon.classList.toggle('up', up); top.style.setProperty('--dsk-moon-o', o.weather === 'cloudy' ? '0.35' : '1');
      size(); scene = build(o, ph); last = 0; draw(0);
      [sky, top].forEach(function (e) { e.classList.remove('dsk-reset'); e.classList.add('on'); });
      on = true; cancelAnimationFrame(raf); raf = 0;
      if (!REDUCE && scene.kind && scene.kind !== 'clear') raf = requestAnimationFrame(loop);
      return { phase: ph, light: !!LIGHT[ph], paint: paint, label: ph === 'dawn' ? '해 뜰 무렵' : ph === 'sunset' ? '해 질 녘' : up ? moonName(a) : '', moon: up ? moonName(a) : null };
    }
    function hide() {
      if (!on) { sky.classList.remove('on'); top.classList.remove('on'); return; }
      on = false; sky.classList.remove('on'); top.classList.remove('on');
      cancelAnimationFrame(raf); raf = 0;
      hideT = setTimeout(function () { if (!on) { scene = null; wx.getContext('2d').clearRect(0, 0, wx.width, wx.height); } }, 400);
    }
    window.addEventListener('resize', function () { if (on && scene) { var keep = scene; size(); scene = keep; draw(0); } });
    return { show: show, hide: hide, sky: sky, top: top };
  }

  window.WalsonDaySky = { create: create, WEATHER: WEATHER, PHASE_NAME: PHASE_NAME, phaseOf: phaseOf, sunTimes: sunTimes, moonAge: moonAge, moonName: moonName, moonUp: moonUp };
})();
