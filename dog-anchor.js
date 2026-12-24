// 강아지 그림의 부착 자리 재기(12/10 가르시아 "얼굴에 붙이는 에셋 위치를 다시 · 사용자 사진에도 쉽게 · 새 강아지 에셋은 부착 자리가 기록되게")
// 한 규칙을 두 곳이 같이 쓴다:
//   · _dev/dog-anchors.mjs — 견종 카툰 컷을 모두 재서 dog-anchor-data.js(window.WALSON_ANCHORS)에 적음(받은 그림을 자를 때마다 다시 돌림)
//   · azit.html — 표에 없는 그림(사진으로 그린 우리 개·움직이는 우리 개·역할 옷)은 휴대폰이 불러올 때 이걸로 한 번 잼
// 돌려주는 값은 모두 그림 안 비율(0~1):
//   hx, hy = 정수리(모자·리본 — 귀 사이 머리 꼭대기) · hw = 머리 너비 · fx, fy = 얼굴 가운데 · nx, ny = 턱 아래 목(나비넥타이·명찰)
//   mx, my = 입(문 공·장난감·간식 — 12/10, 없으면 mouth()가 얼굴·턱으로 어림)
//   a = 머리 기울기(라디안, 시계 방향 +, 그림이 오른쪽을 볼 때 기준) · dir = 'f' 정면 | 'r' 오른쪽 | 'l' 왼쪽 · by = 'auto'
// 찾는 법: 진한 색으로 꽉 찬 작은 덩어리(눈·코 — 가는 외곽선은 깎아 내면 사라짐)를 찾는다.
//   눈 둘이 나란하고 그 아래 가운데 코 = 정면 · 아니면 실루엣 끝에 붙은 덩어리 = 코(옆모습), 그 뒤 위 = 눈.
//   그래서 꼬리·등을 머리로 잡지 않는다(예전 headOf는 맨 위 띠의 가장 넓은 덩어리라 놀자 자세에선 꼬리, 킁킁에선 등을 잡았음).
// 못 찾으면 null — 부르는 쪽이 예전 headOf로.
(function () {
  var N = 240;   // 재는 크기(긴 변) — 사진 캐릭터도 휴대폰에서 한 번이라 가볍게

  function grab(src) {
    var w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height;
    if (!w0 || !h0) return null;
    var k = Math.min(1, N / Math.max(w0, h0)), w = Math.max(8, Math.round(w0 * k)), h = Math.max(8, Math.round(h0 * k));
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(src, 0, 0, w, h);
    return { w: w, h: h, d: g.getImageData(0, 0, w, h).data };
  }

  // 4방향으로 r번 깎기(가는 외곽선은 사라지고 꽉 찬 눈·코는 남음)
  function erode(m, w, h, r) {
    for (var t = 0; t < r; t++) {
      var o = new Uint8Array(w * h);
      for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) {
        var p = y * w + x;
        o[p] = m[p] && m[p - 1] && m[p + 1] && m[p - w] && m[p + w] ? 1 : 0;
      }
      m = o;
    }
    return m;
  }

  function blobs(m, w, h) {
    var lab = new Int32Array(w * h), out = [], st = [], n = 0, p, q, x, y, b;
    for (p = 0; p < w * h; p++) {
      if (!m[p] || lab[p]) continue;
      n++; b = { n: 0, sx: 0, sy: 0, x0: w, x1: 0, y0: h, y1: 0 }; st.push(p); lab[p] = n;
      while (st.length) {
        q = st.pop(); x = q % w; y = (q - x) / w;
        b.n++; b.sx += x; b.sy += y;
        if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y;
        if (x > 0 && m[q - 1] && !lab[q - 1]) { lab[q - 1] = n; st.push(q - 1); }
        if (x < w - 1 && m[q + 1] && !lab[q + 1]) { lab[q + 1] = n; st.push(q + 1); }
        if (y > 0 && m[q - w] && !lab[q - w]) { lab[q - w] = n; st.push(q - w); }
        if (y < h - 1 && m[q + w] && !lab[q + w]) { lab[q + w] = n; st.push(q + w); }
      }
      b.x = b.sx / b.n; b.y = b.sy / b.n; out.push(b);
    }
    return out;
  }

  // 머리 꼭대기 높이 — 열 [xa, xb]의 맨 위 불투명 점 중 가운데값(귀 끝이 아니라 귀 사이 정수리 쪽)
  function topIn(top, xa, xb, w) {
    xa = Math.max(0, Math.round(xa)); xb = Math.min(w - 1, Math.round(xb));
    var v = []; for (var x = xa; x <= xb; x++) if (top[x] >= 0) v.push(top[x]);
    if (!v.length) return -1;
    v.sort(function (a, b) { return a - b; });
    return v[Math.floor(v.length * 0.6)];
  }


  // 옆모습 주둥이 끝(12/10) — 머리 쪽 띠(실루엣 위 60%)에서 보는 쪽으로 가장 튀어나온 점 = 코끝, 입은 그 조금 뒤 아래.
  // 눈·코 덩어리를 잘못 잡은 컷(검은 털·주름 많은 개)도 실루엣 끝은 틀리지 않아서 입은 이걸로. sd = 1 오른쪽 · -1 왼쪽을 볼 때
  function snoutOf(im, sd) {
    var w = im.w, h = im.h, d = im.d, x, y, y0 = -1, y1 = -1;
    for (y = 0; y < h && y0 < 0; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) { y0 = y; break; }
    for (y = h - 1; y >= 0 && y1 < 0; y--) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) { y1 = y; break; }
    if (y0 < 0) return null;
    var H = y1 - y0 + 1, best = -1, ex = [], run = H * 0.12;
    // 귀 끝처럼 가늘게 튀어나온 줄은 뺌 — 끝에서 안쪽으로 이어진 불투명이 머리 키 0.12보다 짧으면(코끝 줄은 주둥이·머리로 길게 이어짐)
    for (y = y0; y <= y0 + H * 0.5; y++) {
      var e = -1, r = 0, xx;
      if (sd > 0) { for (x = w - 1; x >= 0; x--) if (d[(y * w + x) * 4 + 3] > 128) { e = x; break; } for (xx = e; xx >= 0 && d[(y * w + xx) * 4 + 3] > 128; xx--) r++; }
      else { for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) { e = w - 1 - x; break; } for (xx = x; xx < w && d[(y * w + xx) * 4 + 3] > 128; xx++) r++; }
      if (e < 0 || r < run) continue;
      ex.push([y, e]); if (e > best) best = e;
    }
    // 코끝 줄부터 아래로 앞쪽 끝이 머리 키 0.08 안에 이어지는 가장 아랫줄 = 아래턱 앞(물건을 무는 자리) — 귀가 코보다 앞으로 뻗은 3/4 얼굴(치와와)도 턱은 맞음
    // 코끝 = 앞쪽 끝이면서 조금 아래일수록 앞에(위로 뻗은 귀 끝보다 코) — 앞쪽 끝 + 내려온 높이 × 0.18이 가장 큰 줄
    var i0 = -1, i, sc = -1e9;
    for (i = 0; i < ex.length; i++) { var v = ex[i][1] + (ex[i][0] - y0) * 0.18; if (v > sc) { sc = v; i0 = i; } }
    if (i0 < 0) return null;
    best = ex[i0][1]; var yTip = ex[i0][0];
    var lo = ex[i0];   // 코끝 줄에서 아래로 이어지는 동안만(목에서 끊기면 그만 — 가슴을 턱으로 잡지 않게)
    for (i = i0 + 1; i < ex.length && ex[i][0] === ex[i - 1][0] + 1 && ex[i][0] - yTip <= H * 0.1 && ex[i][1] >= best - H * 0.08; i++) lo = ex[i];
    var tx = sd > 0 ? lo[1] : w - 1 - lo[1];
    return { x: (tx - sd * H * 0.05) / w, y: Math.min(1, (lo[0] - H * 0.01) / h) };
  }
  // 실루엣 코끝 입(sn)과 얼굴·턱 어림 입(mouth — 눈·코를 맞게 잡은 컷이면 정확) 고르기: 코끝 입이 얼굴 어림보다 머리 하나쯤(0.1) 아래면
  // 털 많은 3/4 얼굴(진도·포메·셸티)의 앞가슴을 코끝으로 잡은 것 — 그땐 얼굴 어림을 씀
  function pickMouth(sn, a) {
    var d = a ? mouth({ fx: a.fx, fy: a.fy, ny: a.ny, hw: a.hw, dir: a.dir }) : null;
    if (!sn) return d;
    if (d && a.dir !== 'f' && sn.y - d.y > 0.1) return d;
    return sn;
  }
  function snout(src, sd) { try { var im = grab(src); return im ? snoutOf(im, sd) : null; } catch (e) { return null; } }

  function measure(src, hint) {
    try {
      var im = grab(src); if (!im) return null;
      var w = im.w, h = im.h, d = im.d, A = new Uint8Array(w * h), D = new Uint8Array(w * h), top = [], p, x, y;
      for (p = 0; p < w * h; p++) {
        var a = d[p * 4 + 3] > 128; A[p] = a ? 1 : 0;
        // 진한 색: 밝기 낮고 거의 무채색이거나 짙은 갈색(눈·코) — 외곽선도 진하지만 가늘어서 깎으면 사라짐
        var r = d[p * 4], g = d[p * 4 + 1], b = d[p * 4 + 2], L = 0.3 * r + 0.59 * g + 0.11 * b;
        D[p] = a && L < 72 ? 1 : 0;
      }
      for (x = 0; x < w; x++) { top[x] = -1; for (y = 0; y < h; y++) if (A[y * w + x]) { top[x] = y; break; } }
      var ys = top.filter(function (t) { return t >= 0; }); if (!ys.length) return null;
      var y0 = Math.min.apply(null, ys), y1 = 0;
      for (p = w * h - 1; p >= 0; p--) if (A[p]) { y1 = Math.floor(p / w); break; }
      var H = y1 - y0 + 1, S = Math.max(w, H);
      var rad = Math.max(1, Math.round(S / 200));
      var bl = blobs(erode(D, w, h, rad), w, h).filter(function (b) {
        var bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1, area = b.n;
        return area >= S * S * 0.00015 && area <= S * S * 0.03 && bw < S * 0.2 && bh < S * 0.2 && b.y < y0 + H * 0.8;
      });
      // 덩어리가 실루엣 가로 끝에서 얼마나 떨어졌나(그 줄 기준) — 코는 옆모습에서 끝에 붙어 있음
      function edgeGap(b, side) {
        var yy = Math.round(b.y), row = yy * w, e = -1, xx;
        if (side > 0) { for (xx = w - 1; xx >= 0; xx--) if (A[row + xx]) { e = xx; break; } return e < 0 ? 1e9 : e - b.x1; }
        for (xx = 0; xx < w; xx++) if (A[row + xx]) { e = xx; break; } return e < 0 ? 1e9 : b.x0 - e;
      }
      var res = null;
      // 정면: 크기 비슷한 눈 둘이 나란하고 그 아래 사이에 코
      {
        var best = null;
        for (var i = 0; i < bl.length; i++) for (var j = 0; j < bl.length; j++) {
          var L1 = bl[i], R1 = bl[j]; if (L1.x >= R1.x) continue;
          var dx = R1.x - L1.x, dy = R1.y - L1.y;
          if (dx < S * 0.07 || dx > S * 0.4 || Math.abs(dy) > dx * 0.35) continue;
          if (Math.max(L1.n, R1.n) > 2.6 * Math.min(L1.n, R1.n)) continue;
          var mx = (L1.x + R1.x) / 2, my = (L1.y + R1.y) / 2;
          for (var k2 = 0; k2 < bl.length; k2++) {
            var Nn = bl[k2]; if (k2 === i || k2 === j) continue;
            if (Nn.y <= my + dx * 0.12 || Nn.y > my + dx * 1.3 || Math.abs(Nn.x - mx) > dx * 0.5) continue;
            if (hint === 'f' && Math.abs(Nn.x - mx) > dx * 0.3) continue;
            if (Nn.n < Math.min(L1.n, R1.n) * 0.2) continue;   // 코는 털 결 점보다 큼
            // 큰 눈일수록(털 결 점이 아니라 진짜 눈) 앞에
            var sc = Math.abs(Nn.x - mx) / dx + Math.abs(dy) / dx + (Nn.y - my) / dx * 0.2 + my / H * 0.3 - Math.min(1.5, Math.min(L1.n, R1.n) / (S * S * 0.002)) * 0.4;
            if (!best || sc < best.sc) best = { sc: sc, L: L1, R: R1, N: Nn };
          }
        }
        if (best) {
          var dd = best.R.x - best.L.x, ex = (best.L.x + best.R.x) / 2, ey = (best.L.y + best.R.y) / 2, ny0 = best.N.y;
          var ht = topIn(top, ex - dd * 0.6, ex + dd * 0.6, w);
          // 코가 두 눈 가운데서 한쪽으로 치우치면 3/4 옆모습 — 머리 가운데는 코 반대쪽(뒤통수)으로 조금
          var off = (best.N.x - ex) / dd, dr = hint === 'f' ? 'f' : off > 0.15 ? 'r' : off < -0.15 ? 'l' : 'f', back = dr === 'f' ? 0 : -off * dd * 0.6;
          var hc = ex + back, ht = topIn(top, hc - dd * 0.55, hc + dd * 0.55, w);
          // 턱(ny) — 코 아래 어림과 '머리 키 ≈ 머리 너비 0.8' 중 더 아래
          res = { dir: dr, hx: hc, hy: ht < 0 ? ey - dd : ht, hw: dd * (dr === 'f' ? 2.5 : 2.3), fx: (ex + best.N.x) / 2, fy: (ey + ny0) / 2,
            nx: (ex + best.N.x) / 2 + back * 0.5, ny: Math.max(ny0 + (ny0 - ey) * 1.25, (ht < 0 ? ey - dd : ht) + dd * (dr === 'f' ? 2.5 : 2.3) * 0.8), a: Math.atan2(best.R.y - best.L.y, dd),
            mx: best.N.x, my: ny0 + dd * 0.3, eyes: [[best.L.x, best.L.y], [best.R.x, best.R.y]], nose: [best.N.x, best.N.y] };
        }
      }
      // 옆모습: 실루엣 끝에 붙은 덩어리 = 코, 그 뒤 조금 위 = 눈
      if (!res && bl.length && hint !== 'f') {   // 정면 그림(앉은 기본·사진 캐릭터)은 옆모습으로 보지 않음
        var cand = [];
        [1, -1].forEach(function (sd) {
          if ((hint === 'r' && sd < 0) || (hint === 'l' && sd > 0)) return;
          bl.forEach(function (b) {
            var gap = edgeGap(b, sd); if (gap > S * 0.06) return;
            // 눈: 코보다 뒤(반대쪽)·높거나 비슷, 거리 0.06~0.3
            var eye = null;
            bl.forEach(function (e) {
              if (e === b) return;
              var ddx = (b.x - e.x) * sd, ddy = b.y - e.y, ln = Math.sqrt(ddx * ddx + ddy * ddy);
              if (ddx < S * 0.04 || ln < S * 0.06 || ln > S * 0.32 || ddy < -ln * 0.5) return;
              if (!eye || ln < eye.ln) eye = { b: e, ln: ln };
            });
            if (eye) cand.push({ sd: sd, N: b, E: eye.b, ln: eye.ln, sc: gap / S + b.y / H * 0.2 });
          });
        });
        cand.sort(function (a, b) { return a.sc - b.sc; });
        var c0 = cand[0];
        if (c0) {
          var sd2 = c0.sd, E = c0.E, Nn2 = c0.N, ln2 = c0.ln;
          var xa = E.x - sd2 * ln2 * 1.1, xb = E.x + sd2 * ln2 * 0.15;
          var ht2 = topIn(top, Math.min(xa, xb), Math.max(xa, xb), w);
          var ang = Math.atan2(Nn2.y - E.y, (Nn2.x - E.x) * sd2) - 0.42;   // 0.42 ≈ 서 있을 때 눈→코 기울기(견종 서기 컷 가운데값)
          res = { dir: sd2 > 0 ? 'r' : 'l', hx: E.x - sd2 * ln2 * 0.45, hy: ht2 < 0 ? E.y - ln2 : ht2, hw: ln2 * 2.3,
            fx: (E.x + Nn2.x) / 2, fy: (E.y + Nn2.y) / 2, nx: E.x - sd2 * ln2 * 0.35, ny: Nn2.y + ln2 * 0.75, a: Math.max(-0.9, Math.min(0.9, ang)),
            mx: Nn2.x - sd2 * ln2 * 0.12, my: Nn2.y + ln2 * 0.4, eyes: [[E.x, E.y]], nose: [Nn2.x, Nn2.y] };
        }
      }
      if (!res) return null;
      if (res.dir !== 'f' && hint !== 'f') {   // 옆모습 입은 실루엣 코끝에서(가슴을 잡았으면 얼굴 어림)
        var sn = snoutOf(im, res.dir === 'r' ? 1 : -1), pm = pickMouth(sn, { fx: res.fx / w, fy: res.fy / h, ny: res.ny / h, hw: res.hw / w, dir: res.dir });
        if (pm) { res.mx = pm.x * w; res.my = pm.y * h; }
      }
      // 말이 안 되는 값은 버림(털이 검은 개는 진한 털 덩어리를 눈·코로 잡기도 함) — 부르는 쪽이 예전 headOf로, 표는 손으로 고침
      var inM = function (fx, fy) { var xx = Math.round(fx), yy = Math.round(fy); return xx >= 0 && yy >= 0 && xx < w && yy < h && A[yy * w + xx]; };
      if (res.dir === 'f') res.hw = Math.min(res.hw, w * 0.9);   // 눈이 큰 개(치와와)는 눈 사이로 어림한 머리가 그림보다 넓게 나옴
      if (!inM(res.fx, res.fy) || res.hw > w * 0.9 || res.hy > res.fy || res.ny < res.fy) return null;
      if (res.dir === 'f' || hint === 'f') res.a = Math.max(-0.3, Math.min(0.3, res.a));   // 정면·3/4는 눈 선이 원근으로도 기울어 — 크게 돌리지 않음
      var R = function (v) { return Math.round(v * 1000) / 1000; };
      return { hx: R(res.hx / w), hy: R(res.hy / h), hw: R(Math.min(1, res.hw / w)), fx: R(res.fx / w), fy: R(res.fy / h),
        nx: R(res.nx / w), ny: R(Math.min(1, res.ny / h)), mx: R(res.mx / w), my: R(Math.min(1, res.my / h)), a: R(res.a), dir: res.dir, by: 'auto',
        // 눈·코 자리(12/14 상반신 별자리 — dog-constellation.js 'bust'가 별로 씀) — 표(dog-anchor-data.js)엔 안 적음
        eyes: (res.eyes || []).map(function (q) { return [R(q[0] / w), R(q[1] / h)]; }), nose: res.nose ? [R(res.nose[0] / w), R(res.nose[1] / h)] : null };
    } catch (e) { return null; }
  }

  // 표(dog-anchor-data.js) + 이 기기 고친 초안(walson_anchor_draft — 자리 고치기 시안의 [앱에 바로 보기])
  function table() {
    var t = {}, k, base = window.WALSON_ANCHORS || {}, dr = {};
    try { dr = JSON.parse(localStorage.getItem('walson_anchor_draft') || '{}') || {}; } catch (e) {}
    for (k in base) t[k] = base[k];
    if (localStorage.getItem('petwalk_admin_token')) for (k in dr) t[k] = dr[k];
    return t;
  }
  // key = '견종/컷'(예: pom/stand, pom/dex) — 표에 있으면 그 값, 없으면 그림을 잼
  function of(key, src, hint) {
    var t = table()[String(key).replace(/^sketch_/, '')];   // 스케치 강아지는 견종 그림과 자리가 같음(12/24)
    return t || (src ? measure(src, hint) : null);
  }
  // 입 자리(12/10 가르시아 "물어 오는 것들 — 걷는 동작이 생기면서 물체랑 입이 안 맞아, 입 위치 주변에 물체를 매칭") — 그림 안 비율 { x, y }
  // 잰 값(mx·my — 코 바로 아래, 옆모습은 코에서 조금 뒤 아래)이 있으면 그것, 없으면(손으로 고친 예전 값) 얼굴·턱·보는 쪽으로 어림:
  // 정면은 얼굴 가운데 아래 턱 쪽으로 · 옆모습은 얼굴 가운데에서 코 쪽(보는 쪽)으로 머리 너비 0.14만큼 나가고 턱 쪽으로 반쯤
  function mouth(a) {
    if (!a || a.fy == null || a.ny == null) return null;
    if (a.mx != null && a.my != null) return { x: a.mx, y: a.my };
    var sd = a.dir === 'r' ? 1 : a.dir === 'l' ? -1 : 0;
    return { x: a.fx + sd * (a.hw || 0.3) * 0.14, y: a.fy + (a.ny - a.fy) * (sd ? 0.55 : 0.45) };
  }
  // 그림이 왼쪽·오른쪽으로 뒤집혀 그려질 때(걸어서 방향을 바꿈) 쓰는 기울기 — 뒤집으면 반대로
  window.WalsonAnchor = { measure: measure, of: of, table: table, mouth: mouth, snout: snout, pickMouth: pickMouth };
})();
