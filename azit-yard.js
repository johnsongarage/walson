// 아지트 바깥 마당 — 12/28 가르시아 "아지트 벽 주변에 색깔이 비어 있는데 여기를 채워 주면 좋을 만한 게 있어?" → "마당 잔디 시안 만들기" → "앱에 넣고 배포".
// 내 방 그림 바깥(예전엔 한 가지 베이지)에 하늘 + 연한 잔디 + 디딤돌·덤불·꽃을 바탕 판에 그린다(움직임 없음). 방 안 색은 건드리지 않는다.
// 시간은 창밖(skyNow)을 따라가고, 비·눈이면 흐린 하늘(내리는 것은 창 안에서만). 소품이 아니라 배경이라 누르거나 옮길 수 없다.
// 모델하우스·친구 방·멍카페·편집 화면은 예전 베이지. 비교: ?yard=0(끔) · ?yard=day|dusk|night(시간 고정) — 시안 azit-yard-sian.html.
(function () {
  'use strict';
  var C = {   // 하늘 위·지평선 · 먼 덤불 둘 · 잔디 두 톤(밝은 칸·어두운 칸) · 풀잎 · 방 그늘 · 장식에 입힐 빛
    day:   { sky: ['#cfe6ee', '#f3f4e4'], far: ['#c5dcb4', '#aecd97'], g: ['#cfe0ab', '#c6daa0'], tuft: '#a5c37c', shade: 'rgba(84, 96, 46, .20)', tint: null },
    dusk:  { sky: ['#f0c9a4', '#fbe6c8'], far: ['#cdbd8c', '#b5ab78'], g: ['#d3d79f', '#c8cd92'], tuft: '#a3aa68', shade: 'rgba(96, 70, 40, .22)', tint: 'rgba(236, 160, 96, .20)' },
    cloudy: { sky: ['#c9d3d6', '#e9ebe2'], far: ['#b9cbb0', '#a3bb95'], g: ['#c5d3a9', '#bbca9e'], tuft: '#9cb27e', shade: 'rgba(74, 84, 60, .20)', tint: 'rgba(150, 160, 160, .14)' },
    night: { sky: ['#28335f', '#4d5a86'], far: ['#35506a', '#2f465a'], g: ['#456067', '#3f595f'], tuft: '#5c7a78', shade: 'rgba(14, 20, 38, .34)', tint: 'rgba(34, 44, 86, .50)' }
  };
  var STRONG = { g: ['#b2d385', '#a7cb78'], tuft: '#86b058' };   // [잔디 또렷하게] — 낮만
  // 장식 [그림, 방 앞 모서리에서 x, y, 폭(방 점), 뒤집기] — 방 앞쪽 가장자리에만. 덤불·꽃은 방 안 소품보다 작고 흐리게
  var DECO = [['stones', 4, 32, 40], ['stones', -8, 62, 44, 1], ['bush', -128, -26, 32], ['bush', -103, -12, 25, 1], ['flowers', 116, -22, 24], ['bush', 143, -38, 30], ['flowers', -60, 30, 20, 1], ['bush', 74, 44, 28]];
  var IM = {}, tintC = {}, ground = null, other = null, rough = null, lastZ = 0, zAt = 0, zRun = -1e9, late = 0, pre = 0, Y = { mode: 'auto', strong: false, deco: true, on: true, ready: null };

  Y.load = function (loadImg, done) {   // 셋이 다 오면 한 번만 다시 그림
    var left = 3, fin = function () { if (!--left) done(); };
    ['stones', 'bush', 'flowers'].forEach(function (n) { loadImg('icons/soft/new/house_' + n + '.webp?v=yard1').then(function (im) { if (im) IM[n] = im; fin(); }, fin); });
  };
  Y.reset = function () { tintC = {}; ground = other = rough = null; };
  Y.trim = function () { other = null; };
  Y.sky = function () { return Y.mode === 'dusk' ? 'sunset' : Y.mode; };   // 창밖도 같은 시간으로

  function tinted(n, tint) {
    var im = IM[n]; if (!im || !tint) return im || null;
    var k = n + tint; if (tintC[k]) return tintC[k];
    var c = document.createElement('canvas'), w = Math.min(220, im.naturalWidth); c.width = w; c.height = Math.round(w * im.naturalHeight / im.naturalWidth);
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height);
    return (tintC[k] = c);
  }
  function rnd(n) { var v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }

  // g — 방 점 단위로 맞춘 바탕 판 · o { x0, y0, x1, y1 보이는 방 점, cx 뒤 모서리 x, cy 바닥 뒤 모서리 y, fi, fj 방 넓이, cell, sky 'day|sunset|night|rain|snow', night }
  //   12/28 가르시아 "속도에 영향을 얼마나 미치는지도 체크해줘" — 끌기·확대는 바탕 판을 틀마다 새로 만들어서, 하늘·잔디를 매번 처음부터 그리면 초당 장수가 반으로 줄었다
  //   → 지금 배율에 딱 맞춘 한 장(보이는 곳 + 사방 25%)을 두고 픽셀 그대로 붙이기만. 확대·축소가 움직이는 동안은 앞 장을 거칠게 늘려 붙이고, 멈추면 한 번 새로(o.soft — 방이 미끄러지는 중, 끝나면 azit.html softStep이 다시 부름)
  function modeOf(o) { var wet = o.sky === 'rain' || o.sky === 'snow'; return Y.mode !== 'auto' ? Y.mode : o.sky === 'sunset' ? 'dusk' : o.sky === 'night' || (wet && o.night) ? 'night' : wet ? 'cloudy' : 'day'; }
  function keyOf(o, m) { return [m, Y.strong, Y.deco, Object.keys(IM).length, o.cx, o.cy, o.fi, o.fj].join('|'); }
  Y.warm = function (o) {   // 12/28 — 다른 크기([방 전체]) 한 장을 한가할 때 미리. 만들었으면 true
    var m = modeOf(o), key = keyOf(o, m), b = other;
    if (!ground || ground.key !== key || ground.z === o.z) return false;
    if (b && b.key === key && b.z === o.z && b.x0 <= o.x0 && b.y0 <= o.y0 && b.x1 >= o.x1 && b.y1 >= o.y1) return false;
    other = plate(o, m, key, o.z, o.x0, o.y0, o.x1, o.y1); return true;
  };
  Y.draw = function (g, o) {
    var m = modeOf(o), t = g && g.getTransform(), z = o.z || t.a;   // o.z — 판 배율(getTransform 값은 끝자리가 조금 달라 미리 구운 장을 못 알아봤다)
    var key = keyOf(o, m), a = ground, now = performance.now();
    if (!o.live) { paint(g, o, m); if (Y.deco) deco(g, o, C[m]); return; }   // 방 사진·짤 — 그 배율로 또렷하게 바로(화면용 판은 그대로 둠)
    if (z !== lastZ) { if (lastZ && now - zAt < 200) zRun = now; zAt = now; lastZ = z; }   // 200ms 안에 배율이 또 바뀌면 움직이는 중
    var moving = o.soft || now - zRun < 160, has = function (b) { return !!b && b.key === key && b.x0 <= o.x0 && b.y0 <= o.y0 && b.x1 >= o.x1 && b.y1 >= o.y1; };
    if (moving && !o.soft) { clearTimeout(late); late = setTimeout(function () { zRun = -1e9; if (Y.redraw) Y.redraw(); }, 200); }
    if (!(has(a) && a.z === z) && has(other) && other.z === z) { a = other; other = ground; ground = a; }   // 앞 크기 것을 기억해 둔 것([방 전체]·[우리 개] 오가기)
    if (moving && !(has(a) && a.z === z)) {   // 움직이는 동안 쓰는 작은 밑그림(방 점 1 = 1.5픽셀) — 방 둘레 전체를 한 번만
      if (!has(rough)) rough = small(o, m, key);
      a = rough;
    } else if (!has(a) || a.z !== z) {
      var pd = o.pad == null ? 0.25 : o.pad, px = (o.x1 - o.x0) * pd, py = (o.y1 - o.y0) * pd;   // 방이 다 보이면(pad 0) 옮길 일이 없어 여백 없이
      if (a && a.z !== z) other = a;
      a = ground = plate(o, m, key, z, o.x0 - px, o.y0 - py, o.x1 + px, o.y1 + py);
      clearTimeout(pre); pre = setTimeout(function () { if (!has(rough)) rough = small(o, m, key); }, 400);   // 밑그림은 한가할 때 미리 — 확대·축소가 시작되는 순간 멈칫하지 않게
    }
    if (o.prep) return;
    var soft = o.soft && a.z !== z;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    var x = Math.round(a.x0 * z + t.e), y = Math.round(a.y0 * z + t.f);
    if (a.z === z) g.drawImage(a.c, x, y); else g.drawImage(a.c, x, y, Math.round(a.c.width * z / a.z), Math.round(a.c.height * z / a.z));
    g.restore();
    if (soft) return 'soft';
  };
  function small(o, m, key) { return plate(o, m, key, 1.5, Math.min(o.x0 - 60, o.cx - 300), Math.min(o.y0 - 60, o.cy - 330), Math.max(o.x1 + 60, o.cx + 300), Math.max(o.y1 + 60, o.cy + 430)); }
  function plate(o, m, key, k, x0, y0, x1, y1) {   // k — 방 점 하나의 픽셀 수. 왼쪽 위를 픽셀 칸에 맞춰야 붙일 때 번지지도 느리지도 않음
    var a = { key: key, z: k, x0: Math.floor(x0 * k) / k, y0: Math.floor(y0 * k) / k }, c = a.c = document.createElement('canvas');
    c.width = Math.ceil((x1 - a.x0) * k); c.height = Math.ceil((y1 - a.y0) * k); a.x1 = a.x0 + c.width / k; a.y1 = a.y0 + c.height / k;
    var g = c.getContext('2d', { alpha: false }), q = { x0: a.x0, y0: a.y0, x1: a.x1, y1: a.y1, cx: o.cx, cy: o.cy, fi: o.fi, fj: o.fj, cell: o.cell };
    g.setTransform(k, 0, 0, k, -a.x0 * k, -a.y0 * k); paint(g, q, m); if (Y.deco) deco(g, q, C[m]);
    return a;
  }
  function deco(g, o, c) {
    var fx = o.cx + 2 * (o.fi - o.fj), fy = o.cy + o.fi + o.fj; g.imageSmoothingQuality = 'medium'; g.globalAlpha = 0.9;
    DECO.forEach(function (d) {
      var im = tinted(d[0], c.tint); if (!im) return; var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, dh = d[3] * ih / iw;
      if (fx + d[1] + d[3] < o.x0 || fx + d[1] - d[3] > o.x1 || fy + d[2] < o.y0 || fy + d[2] - dh > o.y1) return;   // 안 보이는 것은 건너뜀
      g.save(); g.translate(fx + d[1], fy + d[2]); if (d[4]) g.scale(-1, 1); g.drawImage(im, -d[3] / 2, -dh, d[3], dh); g.restore();
    });
  }
  function paint(g, o, m) {
    var c = C[m];
    var G = Y.strong && m === 'day' ? STRONG : c, w = o.x1 - o.x0, hz = o.cy + 34;   // hz — 잔디가 시작하는 높이(방 뒤에 반쯤 가려짐)
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    var s = g.createLinearGradient(0, o.cy - 200, 0, hz); s.addColorStop(0, c.sky[0]); s.addColorStop(1, c.sky[1]);
    g.fillStyle = s; g.fillRect(o.x0, o.y0, w, Math.max(0, hz - o.y0) + 2);
    if (m === 'night') {
      g.fillStyle = '#fff3c9';
      for (var a = 0; a < 46; a++) { g.globalAlpha = 0.25 + rnd(a + 5) * 0.5; g.beginPath(); g.arc(o.cx - 260 + rnd(a) * 520, o.cy - 330 + rnd(a + 90) * 330, 0.5 + rnd(a + 40) * 0.7, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    } else {
      g.fillStyle = 'rgba(255, 253, 246, .62)';
      [[-128, -108, 1], [118, -136, .8], [-40, -196, .9], [150, -30, .6]].forEach(function (q) { [[0, 0, 15], [14, -5, 12], [27, 0, 13], [-13, 2, 10]].forEach(function (b) { g.beginPath(); g.ellipse(o.cx + q[0] + b[0] * q[2], o.cy + q[1] + b[1] * q[2], b[2] * q[2], b[2] * 0.55 * q[2], 0, 0, 7); g.fill(); }); });
    }
    [0, 1].forEach(function (r) {   // 먼 덤불 두 줄 — 하늘과 잔디 사이 금을 가림
      g.fillStyle = c.far[r]; g.beginPath(); g.rect(o.x0, hz - 5 + r * 5, w, 16);
      for (var x = Math.floor(o.x0 / 24) * 24; x < o.x1 + 24; x += 24) { var e = 13 + rnd(x + r * 7) * 9 - r * 3; g.moveTo(x + r * 11 + e, hz + r * 6); g.arc(x + r * 11, hz + r * 6, e, 0, 7); }
      g.fill();
    });
    g.fillStyle = G.g[0]; g.fillRect(o.x0, hz + 9, w, Math.max(0, o.y1 - hz));
    g.save(); g.beginPath(); g.rect(o.x0, hz + 9, w, Math.max(0, o.y1 - hz)); g.clip();
    var E = o.cell, u, v, N = 14;   // 방 바닥과 같은 2:1 칸 — 깎은 잔디처럼 번갈아
    g.fillStyle = G.g[1]; g.beginPath();
    for (u = -N; u < N + 6; u++) for (v = -N; v < N + 6; v++) {
      if ((u + v) & 1) continue;
      var X = o.cx + 2 * E * (u - v), Q = o.cy + E * (u + v); if (X < o.x0 - 2 * E || X > o.x1 + 2 * E || Q > o.y1 || Q < hz - 2 * E) continue;
      g.moveTo(X, Q); g.lineTo(X + 2 * E, Q + E); g.lineTo(X, Q + 2 * E); g.lineTo(X - 2 * E, Q + E); g.closePath();
    }
    g.fill();
    g.strokeStyle = G.tuft; g.lineWidth = 1; g.lineCap = 'round'; g.beginPath();
    for (var t = 0; t < 190; t++) { var tx = o.cx - 300 + rnd(t + 300) * 600, ty = hz + 16 + rnd(t + 700) * 260; g.moveTo(tx, ty); g.lineTo(tx - 1.7, ty - 3.6); g.moveTo(tx + .8, ty); g.lineTo(tx + 2.6, ty - 3.2); }
    g.stroke();
    // 방이 잔디 위에 앉은 그늘 — 바닥 마름모를 조금 키워 두 겹
    [[9, 8], [5, 5]].forEach(function (z) { var i = o.fi + z[0], j = o.fj + z[0], d = z[1]; g.fillStyle = c.shade; g.beginPath(); g.moveTo(o.cx, o.cy - 4); g.lineTo(o.cx + 2 * i, o.cy + i + d); g.lineTo(o.cx + 2 * (i - j), o.cy + i + j + d); g.lineTo(o.cx - 2 * j, o.cy + j + d); g.closePath(); g.fill(); });
    g.restore();
    g.restore();
  }
  window.WalsonAzitYard = Y;
})();
