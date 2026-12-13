// 우리 개 별자리 — 그림 한 장에서 윤곽(빛나는 선)과 별 15개 자리를 뽑는다(12/13 가르시아 "산책탭 별자리 퀄리티가 감동이 없다" → 온몸 옆모습 시안 → "앱에 적용해줘")
// 한 규칙을 셋이 같이 쓴다:
//   · _dev/dog-constellation-gen.js — 견종 카툰 옆으로 걷는 그림(walk6 첫 장)을 모두 재서 icons/walk-home/fig2/<견종>.webp + dog-constellation-data.js(window.WALSON_DOG_STARS)
//   · 휴대폰 — 사진으로 그린 우리 개(앉은 정면 walson_dog_art.hi, 움직이는 우리 개가 있으면 그 옆으로 걷는 컷)를 한 번 재서 별 자리는 walson_dog_stars에 두고, 윤곽 그림은 열 때마다 다시 만듦
//   · dog-constellation-sian.html — 시안
// 별 차례 = 켜지는 차례(걸은 날 8일에 15개). 눈은 맨 끝 — 다 켜지면 눈을 뜸. 별 자리 단위 = 윤곽 그림 6점(walk-stars.js FIG_S와 같은 셈)
(function () {
  'use strict';
  const NAMES = ['chest', 'throat', 'nose', 'ear', 'back1', 'back2', 'hip', 'tail', 'fKnee', 'fPawA', 'fPawB', 'hKnee', 'hPawA', 'hPawB', 'eye'];
  const EDGES = [['throat', 'chest'], ['throat', 'nose'], ['nose', 'ear'], ['ear', 'throat'], ['chest', 'back1'], ['back1', 'back2'], ['back2', 'hip'], ['hip', 'tail'],
    ['chest', 'fKnee'], ['fKnee', 'fPawA'], ['chest', 'fPawB'], ['hip', 'hKnee'], ['hKnee', 'hPawA'], ['hKnee', 'hPawB']];
  // 앉은 정면(사진으로 그린 우리 개 — 지금 저장된 그림이 이 자세) — 눈 둘이 맨 끝
  const NAMES_F = ['chest', 'chin', 'nose', 'head', 'shL', 'shR', 'belly', 'pawL', 'pawR', 'hauL', 'hauR', 'earL', 'earR', 'eyeL', 'eyeR'];
  const EDGES_F = [['chin', 'chest'], ['nose', 'chin'], ['head', 'nose'], ['earL', 'head'], ['head', 'earR'], ['chest', 'shL'], ['chest', 'shR'], ['shL', 'pawL'], ['shR', 'pawR'],
    ['chest', 'belly'], ['belly', 'hauL'], ['belly', 'hauR']];
  const idxOf = (names) => Object.fromEntries(names.map((n, i) => [n, i]));

  function analyze(im0, o) {
    // 크기를 긴 변 600쯤으로(작은 그림은 부드럽게 키움) · 초록 바탕 그림은 바탕을 뺌
    const k0 = 600 / Math.max(im0.naturalWidth, im0.naturalHeight);
    const W = Math.round(im0.naturalWidth * k0), H = Math.round(im0.naturalHeight * k0);
    const im = document.createElement('canvas'); im.width = W; im.height = H;
    const sx = im.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high'; sx.drawImage(im0, 0, 0, W, H);
    if (o.key) { const d = sx.getImageData(0, 0, W, H); const a = d.data; for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2]; if (gg > 140 && gg > r * 1.35 && gg > b * 1.35) a[i + 3] = 0; } sx.putImageData(d, 0, 0); }
    const D = sx.getImageData(0, 0, W, H).data;
    const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : D[(y * W + x) * 4 + 3];
    const L = (x, y) => { const k = (y * W + x) * 4; return 0.3 * D[k] + 0.59 * D[k + 1] + 0.11 * D[k + 2]; };
    const IN = (x, y) => A(x | 0, y | 0) > 128;
    // 몸 상자 · 열마다 위·아래 끝
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    const top = new Int32Array(W).fill(-1), bot = new Int32Array(W).fill(-1);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (A(x, y) > 128) { if (top[x] < 0) top[x] = y; bot[x] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bw = x1 - x0, bh = y1 - y0;
    function snap(p) {   // 몸 밖이면 가장 가까운 몸 안으로
      if (IN(p.x, p.y)) return p;
      for (let r = 1; r < bw * 0.2; r++) for (let a = 0; a < 16; a++) { const q = { x: p.x + Math.cos(a / 16 * 6.283) * r, y: p.y + Math.sin(a / 16 * 6.283) * r }; if (IN(q.x, q.y)) return q; }
      return p;
    }
    const inset = (p, dx, dy) => snap({ x: p.x + dx, y: p.y + dy });
    let P, names, edges;
    if (o.mode === 'front') {
      P = frontStars(im, { A, L, IN, snap, top, bot, x0, x1, y0, y1, bw, bh, W, H });
      names = NAMES_F; edges = EDGES_F;
    } else {
    // 코 = 위쪽 55%에서 가장 오른쪽 · 꼬리 = 위쪽 65%에서 가장 왼쪽
    let nose = null, tail = null;
    for (let x = x1; x >= x0 && !nose; x--) for (let y = y0; y < y0 + bh * 0.55; y++) if (IN(x, y)) { nose = { x, y }; break; }
    for (let x = x0; x <= x1 && !tail; x++) for (let y = y0; y < y0 + bh * 0.65; y++) if (IN(x, y)) { tail = { x, y }; break; }
    // 코는 그 열의 몸 가운데 높이로
    { let ys = [], x = nose.x; for (let y = y0; y < y0 + bh * 0.6; y++) if (IN(x - 3, y)) ys.push(y); if (ys.length) nose.y = ys[ys.length >> 1]; }
    // 머리 꼭대기(귀) = 오른쪽 45% 안 가장 높은 곳
    let ear = null;
    for (let x = Math.round(x0 + bw * 0.55); x <= x1; x++) if (top[x] >= 0 && (!ear || top[x] < ear.y)) ear = { x, y: top[x] };
    // 발 = 바닥 7% 안에 닿는 열 묶음
    const runs = []; let cur = null;
    for (let x = x0; x <= x1; x++) {
      const on = bot[x] >= y1 - bh * 0.07;
      if (on) { if (cur && x - cur.b <= bw * 0.02) cur.b = x; else { cur = { a: x, b: x }; runs.push(cur); } }
    }
    const mid = (tail.x + nose.x) / 2;
    const pawsOf = (list, side) => {
      let pts = [];
      list.forEach((r) => { const w = r.b - r.a; if (w > bw * 0.13) { pts.push(r.a + w * 0.25, r.b - w * 0.25); } else pts.push((r.a + r.b) / 2); });
      pts.sort((a, b) => a - b);
      if (side === 'f') pts = pts.slice(-2); else pts = pts.slice(0, 2);
      if (pts.length === 0) pts = [side === 'f' ? x0 + bw * 0.75 : x0 + bw * 0.3];
      if (pts.length === 1) pts.push(pts[0] + (side === 'f' ? -bw * 0.06 : bw * 0.06));
      return pts.map((x) => snap({ x, y: y1 - bh * 0.03 }));
    };
    const front = pawsOf(runs.filter((r) => (r.a + r.b) / 2 >= mid), 'f');
    const hind = pawsOf(runs.filter((r) => (r.a + r.b) / 2 < mid), 'h');
    const fx = (front[0].x + front[1].x) / 2, hx = (hind[0].x + hind[1].x) / 2;
    const colY = (x, f) => { x = Math.round(x); const t = top[x] >= 0 ? top[x] : y0; return t + f * (y1 - t); };
    const chest = snap({ x: fx + bw * 0.03, y: colY(fx + bw * 0.03, 0.36) });
    const hip = snap({ x: hx + bw * 0.02, y: colY(hx + bw * 0.02, 0.3) });
    const back1 = snap({ x: chest.x + (hip.x - chest.x) / 3, y: chest.y + (hip.y - chest.y) / 3 - bh * 0.04 });
    const back2 = snap({ x: chest.x + (hip.x - chest.x) * 2 / 3, y: chest.y + (hip.y - chest.y) * 2 / 3 - bh * 0.04 });
    const throat = snap({ x: ear.x - bw * 0.02, y: Math.min(nose.y + bh * 0.1, chest.y - bh * 0.06) });
    const knee = (paws, top0) => snap({ x: (paws[0].x + paws[1].x) / 2 + (paws[0].x - paws[1].x) * 0.15, y: (top0.y + paws[0].y) / 2 + bh * 0.06 });
    const fKnee = knee(front, chest), hKnee = knee(hind, hip);
    // 눈 = 머리 안 진한 점(코 빼고)의 가운데
    let ex = 0, ey = 0, en = 0;
    const hy1 = nose.y + bh * 0.04;
    for (let y = Math.max(0, ear.y); y < hy1; y++) for (let x = Math.round(ear.x - bw * 0.12); x < nose.x - bw * 0.07; x++) {
      if (A(x, y) > 200 && L(x, y) < 55) { ex += x; ey += y; en++; }
    }
    const eye = en > 8 ? { x: ex / en, y: ey / en } : snap({ x: (ear.x + nose.x) / 2, y: (ear.y + nose.y) / 2 + bh * 0.04 });
    P = {
      chest, throat, nose: inset(nose, -bw * 0.03, 0), ear: inset(ear, 0, bh * 0.035), back1, back2, hip, tail: inset(tail, bw * 0.025, bh * 0.01),
      fKnee, fPawA: front[1], fPawB: front[0], hKnee, hPawA: hind[0], hPawB: hind[1], eye,
    };
    names = NAMES; edges = EDGES;
    }
    const stars = names.map((n) => P[n]);
    // 윤곽 고리: 몸을 둥글게 r만큼 넓혀 칠한 뒤 원래 몸을 지움 → 몸 바로 바깥 선
    const pad = 24, CW = W + pad * 2, CH = H + pad * 2;
    const sil = document.createElement('canvas'); sil.width = W; sil.height = H;
    const lx = sil.getContext('2d'); lx.drawImage(im, 0, 0); lx.globalCompositeOperation = 'source-in'; lx.fillStyle = '#fff'; lx.fillRect(0, 0, W, H);
    const ring = document.createElement('canvas'); ring.width = CW; ring.height = CH;
    const rx = ring.getContext('2d');
    const r = Math.max(3, W * 0.007);
    for (let a = 0; a < 24; a++) rx.drawImage(sil, pad + Math.cos(a / 24 * 6.283) * r, pad + Math.sin(a / 24 * 6.283) * r);
    rx.globalCompositeOperation = 'destination-out'; rx.drawImage(sil, pad, pad);
    rx.globalCompositeOperation = 'source-in'; rx.fillStyle = '#c4d2ff'; rx.fillRect(0, 0, CW, CH);
    // 털선: 밝기가 확 바뀌는 곳(몸 가장자리 6점 안쪽만)
    const det = document.createElement('canvas'); det.width = CW; det.height = CH;
    const dx = det.getContext('2d'); const out = dx.createImageData(CW, CH); const O = out.data;
    const deep = (x, y) => A(x, y) > 220 && A(x - 7, y) > 200 && A(x + 7, y) > 200 && A(x, y - 7) > 200 && A(x, y + 7) > 200;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!deep(x, y)) continue;
      const gx = L(x + 1, y - 1) + 2 * L(x + 1, y) + L(x + 1, y + 1) - L(x - 1, y - 1) - 2 * L(x - 1, y) - L(x - 1, y + 1);
      const gy = L(x - 1, y + 1) + 2 * L(x, y + 1) + L(x + 1, y + 1) - L(x - 1, y - 1) - 2 * L(x, y - 1) - L(x + 1, y - 1);
      const m = Math.sqrt(gx * gx + gy * gy);
      if (m > 150) { const k = ((y + pad) * CW + x + pad) * 4; O[k] = 196; O[k + 1] = 210; O[k + 2] = 255; O[k + 3] = Math.min(255, (m - 150) * 1.6); }
    }
    dx.putImageData(out, 0, 0);
    // 빛 번짐판(한 번만 굽기)
    const glow = (c) => { const g = document.createElement('canvas'); g.width = CW; g.height = CH; const x = g.getContext('2d'); x.shadowColor = 'rgba(140,170,255,.9)'; x.shadowBlur = W * 0.02; x.drawImage(c, 0, 0); x.shadowBlur = W * 0.008; x.drawImage(c, 0, 0); x.drawImage(c, 0, 0); return g; };
    // 다 켰을 때 몸 안을 아주 옅게
    const fill = document.createElement('canvas'); fill.width = CW; fill.height = CH;
    const fx2 = fill.getContext('2d'); fx2.drawImage(sil, pad, pad); fx2.globalCompositeOperation = 'source-in';
    const gr = fx2.createLinearGradient(0, pad, 0, pad + H); gr.addColorStop(0, 'rgba(150,175,255,.16)'); gr.addColorStop(1, 'rgba(120,140,230,.05)'); fx2.fillStyle = gr; fx2.fillRect(0, 0, CW, CH);
    return { W, H, pad, box: { x0, y0, x1, y1 }, stars, names, edges, idx: idxOf(names), mode: o.mode, ring: glow(ring), det: glow(det), fill };
  }

  function frontStars(im, M) {
    const { A, L, IN, snap, top, bot, x0, x1, y0, y1, bw, bh } = M;
    const a = window.WalsonAnchor && WalsonAnchor.measure(im);
    let hx, hy, hw, fx, fy, nx, ny, my;
    if (a) { hx = a.hx * M.W; hy = a.hy * M.H; hw = a.hw * M.W; fx = a.fx * M.W; fy = a.fy * M.H; nx = a.nx * M.W; ny = a.ny * M.H; my = (a.my != null ? a.my : (a.fy + a.ny) / 2) * M.H; }
    else { hx = (x0 + x1) / 2; hy = y0; hw = bw * 0.6; fx = hx; fy = y0 + bh * 0.28; nx = hx; ny = y0 + bh * 0.45; my = y0 + bh * 0.36; }
    const cx = fx;
    // 진한 덩어리 가운데로 다듬기(눈·코)
    const darkNear = (g, r) => { let sx = 0, sy = 0, n = 0, lim = 60; for (let pass = 0; pass < 2 && n < 6; pass++, lim += 30) { sx = sy = n = 0; for (let y = Math.round(g.y - r); y <= g.y + r; y++) for (let x = Math.round(g.x - r); x <= g.x + r; x++) if (x >= 0 && y >= 0 && x < M.W && y < M.H && A(x, y) > 200 && L(x, y) < lim) { sx += x; sy += y; n++; } } return n >= 6 ? { x: sx / n, y: sy / n } : g; };
    const eyeL = darkNear({ x: fx - hw * 0.2, y: fy - hw * 0.04 }, hw * 0.1), eyeR = darkNear({ x: fx + hw * 0.2, y: fy - hw * 0.04 }, hw * 0.1);
    const nose = darkNear({ x: fx, y: (fy + my) / 2 + hw * 0.02 }, hw * 0.08);
    // 귀 끝: 머리 너비 안 양쪽에서 가장 높은 곳
    let earL = null, earR = null;
    for (let x = Math.round(cx - hw * 0.75); x <= cx + hw * 0.75; x++) { if (x < 0 || x >= M.W || top[x] < 0) continue; const p = { x, y: top[x] }; if (x < cx - hw * 0.12) { if (!earL || p.y < earL.y) earL = p; } else if (x > cx + hw * 0.12) { if (!earR || p.y < earR.y) earR = p; } }
    earL = snap({ x: (earL || { x: cx - hw * 0.4 }).x + hw * 0.04, y: (earL || { y: hy }).y + bh * 0.03 });
    earR = snap({ x: (earR || { x: cx + hw * 0.4 }).x - hw * 0.04, y: (earR || { y: hy }).y + bh * 0.03 });
    const head = snap({ x: hx, y: hy + bh * 0.04 });
    const chin = snap({ x: nx, y: ny });
    const rowEdge = (y, dir) => { y = Math.round(y); if (dir < 0) { for (let x = x0; x <= x1; x++) if (IN(x, y)) return x; } else { for (let x = x1; x >= x0; x--) if (IN(x, y)) return x; } return cx; };
    const yb = ny + (y1 - ny);
    const chest = snap({ x: cx, y: ny + (y1 - ny) * 0.24 });
    const ys = ny + (y1 - ny) * 0.3;
    const shL = snap({ x: rowEdge(ys, -1) + bw * 0.09, y: ys }), shR = snap({ x: rowEdge(ys, 1) - bw * 0.09, y: ys });
    const belly = snap({ x: cx, y: ny + (yb - ny) * 0.62 });
    // 발: 바닥에 닿는 열 묶음 중 가운데에 가까운 둘 = 앞발, 몸 양 끝 아래쪽 = 엉덩이·뒷발 쪽
    const runs = []; let cur = null;
    for (let x = x0; x <= x1; x++) { const on = bot[x] >= y1 - bh * 0.05; if (on) { if (cur && x - cur.b <= bw * 0.02) cur.b = x; else { cur = { a: x, b: x }; runs.push(cur); } } }
    let pts = []; runs.forEach((r) => { const w = r.b - r.a; if (w > bw * 0.22) pts.push(r.a + w * 0.3, r.b - w * 0.3); else pts.push((r.a + r.b) / 2); });
    const pl = pts.filter((x) => x < cx).sort((p, q) => q - p)[0], pr = pts.filter((x) => x >= cx).sort((p, q) => p - q)[0];
    const pawL = snap({ x: pl != null ? pl : cx - bw * 0.12, y: y1 - bh * 0.03 }), pawR = snap({ x: pr != null ? pr : cx + bw * 0.12, y: y1 - bh * 0.03 });
    const yh = y1 - bh * 0.16;
    const hauL = snap({ x: rowEdge(yh, -1) + bw * 0.06, y: yh }), hauR = snap({ x: rowEdge(yh, 1) - bw * 0.06, y: yh });
    return { chest, chin, nose, head, shL, shR, belly, pawL, pawR, hauL, hauR, earL, earR, eyeL, eyeR };
  }

  // 윤곽 그림 한 장(빛 번짐까지 구움) + 별 자리(그림 6점 = 1)
  const FIG_S = 6;
  function shapeOf(r) {
    const CW = r.W + r.pad * 2, CH = r.H + r.pad * 2;
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const x = c.getContext('2d'); x.drawImage(r.ring, 0, 0); x.globalAlpha = 0.7; x.drawImage(r.det, 0, 0); x.globalAlpha = 1;
    const d = x.getImageData(0, 0, CW, CH).data; let a0 = CW, b0 = CH, a1 = 0, b1 = 0;
    for (let y = 0; y < CH; y++) for (let xx = 0; xx < CW; xx++) if (d[(y * CW + xx) * 4 + 3] > 6) { if (xx < a0) a0 = xx; if (xx > a1) a1 = xx; if (y < b0) b0 = y; if (y > b1) b1 = y; }
    a0 = Math.max(0, a0 - 2); b0 = Math.max(0, b0 - 2); a1 = Math.min(CW - 1, a1 + 2); b1 = Math.min(CH - 1, b1 + 2);
    const fig = document.createElement('canvas'); fig.width = a1 - a0 + 1; fig.height = b1 - b0 + 1;
    fig.getContext('2d').drawImage(c, -a0, -b0);
    const R = (v) => Math.round(v * 10) / 10;
    const pts = r.stars.map((p) => [R((p.x + r.pad - a0) / FIG_S), R((p.y + r.pad - b0) / FIG_S)]);
    const edges = r.edges.map(([p, q]) => [r.idx[p], r.idx[q]]);
    return { pts, names: r.names, edges, mode: r.mode, fig };
  }
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

  // ── 이 휴대폰의 우리 개 ──
  const KEY = 'walson_dog_stars';
  function srcMine() {   // 움직이는 우리 개의 옆으로 걷는 컷 → 앉은 정면 그림
    let a = null, m = null;
    try { a = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); } catch (e) { a = null; }
    if (!a || !a.hi) return null;
    try { m = JSON.parse(localStorage.getItem('walson_dog_motion') || 'null'); } catch (e) { m = null; }
    if (m && m.art === a.at && m.cuts && m.cuts.walk1) return { url: m.cuts.walk1, mode: 'side', at: a.at + ':w' };
    return { url: a.hi, mode: 'front', at: a.at + ':f' };
  }
  function mine() {
    const s = srcMine(); if (!s) return null;
    try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.at === s.at && c.v === 1 && Array.isArray(c.pts) && c.pts.length === 15 ? c : null; } catch (e) { return null; }
  }
  let figMemo = null;
  function measureMine() {
    const s = srcMine(); if (!s) return Promise.resolve(null);
    if (figMemo && figMemo.at === s.at) return figMemo.p;
    const p = loadImg(s.url).then((im) => {
      const sh = shapeOf(analyze(im, s));
      try { localStorage.setItem(KEY, JSON.stringify({ v: 1, at: s.at, pts: sh.pts, names: sh.names, edges: sh.edges, mode: sh.mode })); } catch (e) {}
      return sh;
    }).catch(() => null);
    figMemo = { at: s.at, p };
    return p;
  }
  // 별 자리가 없거나 그림이 바뀌었으면 잼 — 새로 쟀으면 true
  function ensure() { if (mine() || !srcMine()) return Promise.resolve(false); return measureMine().then((sh) => !!sh); }
  // 윤곽 그림 주소: 견종은 받아 둔 그림, 우리 개는 이 휴대폰에서 만든 그림
  function figUrl(id) {
    if (id === 'me') return measureMine().then((sh) => (sh ? sh.fig.toDataURL('image/png') : null));
    const D = window.WALSON_DOG_STARS;
    return Promise.resolve(D && D[id] ? 'icons/walk-home/fig2/' + id + '.webp?v=' + (D._v || 1) : null);
  }

  window.WalsonDogStars = { analyze, shapeOf, mine, ensure, figUrl, FIG_S, NAMES, NAMES_F };
  // 우리 개 그림이 있는데 아직 안 쟀으면 화면이 뜨고 조금 뒤 한 번 재 둠(다음에 여는 별자리부터 우리 개 모양)
  setTimeout(() => { const go = () => ensure(); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else go(); }, 2500);
})();
