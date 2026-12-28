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
    // 상반신(12/14 가르시아 "얼굴 위주로 우리 개 느낌만 — 반신상 · 초기 별자리처럼"): 얼굴 둘레 타원 밖을 지움 → 머리·가슴만 남음
    const bust = o.bust ? bustMask(im, sx, W, H, o) : null;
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
    if (o.mode === 'outline') {
      const r0 = bust ? bustStars(im, { A, L, IN, snap, x0, x1, y0, y1, bw, bh, W, H, bust }, o) || outlineStars(im, { A, L, IN, snap, x0, x1, y0, y1, bw, bh, W, H }, o)
        : outlineStars(im, { A, L, IN, snap, x0, x1, y0, y1, bw, bh, W, H }, o);
      P = r0.P; names = r0.names; edges = r0.edges; var paths = r0.paths, contour = r0.contour, pickI = r0.pick, openC = !!r0.open, noseC = !!r0.nose;
    } else if (o.mode === 'front') {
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
    // 상반신: 잘린 자리(타원 둘레) 쪽 빛을 부드럽게 지움 — 초기 별자리처럼 아래가 스러짐
    if (bust) {
      const sm = Math.max(4, Math.round(W / 50)), cw = Math.ceil(CW / sm), ch = Math.ceil(CH / sm);
      const cm = document.createElement('canvas'); cm.width = W; cm.height = H;
      const cmx = cm.getContext('2d'), cd = cmx.createImageData(W, H);
      for (let i = 0; i < W * H; i++) if (bust.cut[i]) cd.data[i * 4 + 3] = 255;
      cmx.putImageData(cd, 0, 0);
      const lo = document.createElement('canvas'); lo.width = cw; lo.height = ch;
      const lx2 = lo.getContext('2d'); lx2.imageSmoothingEnabled = true; lx2.drawImage(cm, pad / sm, pad / sm, W / sm, H / sm);
      const soft = document.createElement('canvas'); soft.width = CW; soft.height = CH;
      const sx2 = soft.getContext('2d'); sx2.imageSmoothingEnabled = true; sx2.imageSmoothingQuality = 'high';
      for (let t = 0; t < 3; t++) sx2.drawImage(lo, 0, 0, CW, CH);
      [ring, det, fill].forEach((c) => { const x = c.getContext('2d'); x.globalCompositeOperation = 'destination-out'; for (let t = 0; t < 4; t++) x.drawImage(soft, 0, 0); x.globalCompositeOperation = 'source-over'; });
    }
    return { W, H, pad, box: { x0, y0, x1, y1 }, open: typeof openC !== 'undefined' ? openC : false, nose: typeof noseC !== 'undefined' ? noseC : false, stars, names, edges, idx: idxOf(names), mode: o.mode, paths: typeof paths !== 'undefined' ? paths : null, contour: typeof contour !== 'undefined' ? contour : null, pick: typeof pickI !== 'undefined' ? pickI : null, ring: glow(ring), det: glow(det), fill };
  }

  // 어떤 모양이든(우리 개 여러 동작·강아지 물건): 바깥 윤곽을 따라가며 도드라진 꼭짓점에 별 →
  // 선은 윤곽을 한 바퀴. 강아지면 별 14개 + 눈(맨 끝), 물건이면 별 15개. 켜지는 차례는 윤곽을 따라 머리에서 끝남
  function outlineStars(im, M, o) {
    const { A, L, IN, snap, W, H, bw, bh } = M;
    const K = o.eye === false ? 15 : 14;
    // 가장 큰 덩어리의 바깥 윤곽(무어 이웃 따라가기)
    const m = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = A(x, y) > 128 ? 1 : 0;
    const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
    // 가장 큰 덩어리 고르기
    const lab = new Int32Array(W * H); let best = 0, bestN = 0, id = 0;
    for (let i = 0; i < W * H; i++) {
      if (!m[i] || lab[i]) continue; id++; let n = 0; const st = [i]; lab[i] = id;
      while (st.length) { const j = st.pop(); n++; const x = j % W, y = (j / W) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const xx = x + dx, yy = y + dy; if (on(xx, yy) && !lab[yy * W + xx]) { lab[yy * W + xx] = id; st.push(yy * W + xx); } }); }
      if (n > bestN) { bestN = n; best = id; }
    }
    const inB = (x, y) => on(x, y) && lab[y * W + x] === best;
    let sx = -1, sy = -1;
    for (let y = 0; y < H && sx < 0; y++) for (let x = 0; x < W; x++) if (inB(x, y)) { sx = x; sy = y; break; }
    const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const C = []; let cx = sx, cy = sy, d = 6, guard = W * H;
    do {
      C.push([cx, cy]);
      let k = 0, moved = false;
      for (; k < 8; k++) { const nd = (d + 6 + k) % 8; const nx = cx + DIR[nd][0], ny = cy + DIR[nd][1]; if (inB(nx, ny)) { cx = nx; cy = ny; d = nd; moved = true; break; } }
      if (!moved) break;
    } while ((cx !== sx || cy !== sy) && --guard > 0);
    // 잔털 없애기: 윤곽을 앞뒤로 고르게
    const n0 = C.length, sw = Math.max(2, Math.round(n0 / 160));
    const S = C.map((_, i) => { let ax = 0, ay = 0; for (let j = -sw; j <= sw; j++) { const p = C[(i + j + n0) % n0]; ax += p[0]; ay += p[1]; } return [ax / (2 * sw + 1), ay / (2 * sw + 1)]; });
    // 빛나는 윤곽 고리(몸 바깥 r)와 같은 자리로 — 윤곽을 바깥쪽으로 고리 두께 반만큼 밂
    { let ar = 0; for (let i = 0; i < n0; i++) { const p = S[i], q = S[(i + 1) % n0]; ar += p[0] * q[1] - q[0] * p[1]; }
      const sg = ar > 0 ? -1 : 1, push = Math.max(3, W * 0.007) * 0.9, k2 = Math.max(2, sw * 2);
      const N = S.map((_, i) => { const p = S[(i - k2 + n0) % n0], q = S[(i + k2) % n0], tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty) || 1; return [ty / l * -sg, -tx / l * -sg]; });
      for (let i = 0; i < n0; i++) S[i] = [S[i][0] + N[i][0] * push, S[i][1] + N[i][1] * push]; }
    // 닫힌 윤곽 단순화(RDP) — 꼭짓점이 K개쯤 되는 크기를 찾음
    const segDist = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy; let t = l ? ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - vx * t, p[1] - a[1] - vy * t); };
    function rdp(i0, i1, eps, out) {
      let md = 0, mi = -1;
      for (let i = i0 + 1; i < i1; i++) { const dd = segDist(S[i % n0], S[i0 % n0], S[i1 % n0]); if (dd > md) { md = dd; mi = i; } }
      if (md > eps && mi > 0) { rdp(i0, mi, eps, out); out.push(mi % n0); rdp(mi, i1, eps, out); }
    }
    // 시작 = 가장 왼쪽, 반대편 = 그 점에서 가장 먼 점
    let ia = 0; S.forEach((p, i) => { if (p[0] < S[ia][0]) ia = i; });
    let ib = ia, fd = 0; S.forEach((p, i) => { const dd = Math.hypot(p[0] - S[ia][0], p[1] - S[ia][1]); if (dd > fd) { fd = dd; ib = i; } });
    if (ib < ia) { const t = ia; ia = ib; ib = t; }
    const simp = (eps) => { const out = [ia]; rdp(ia, ib, eps, out); out.push(ib); rdp(ib, ia + n0, eps, out); return out; };
    let lo = 0.5, hi = Math.max(bw, bh), pick = simp(hi);
    for (let it = 0; it < 30; it++) { const mid = (lo + hi) / 2, r = simp(mid); if (r.length > K) lo = mid; else { hi = mid; pick = r; } }
    // 모자라면 가장 긴 변 가운데에 더함
    pick = pick.slice().sort((a, b) => a - b);
    while (pick.length < K) {
      let gi = 0, gl = -1;
      for (let i = 0; i < pick.length; i++) { const a = pick[i], b = pick[(i + 1) % pick.length], len = (b - a + n0) % n0; if (len > gl) { gl = len; gi = i; } }
      pick.splice(gi + 1, 0, (pick[gi] + Math.round(gl / 2)) % n0); pick.sort((a, b) => a - b);
    }
    // 무게중심 쪽으로 조금 들여 몸 안에
    let mx = 0, my = 0; C.forEach((p) => { mx += p[0]; my += p[1]; }); mx /= n0; my /= n0;
    const ins = Math.max(bw, bh) * 0.03;
    let pts = pick.map((i) => ({ x: S[i][0], y: S[i][1] }));   // 별은 윤곽 위 — 선이 윤곽을 그대로 따라감
    // 눈: 진한 동그란 덩어리 안에 흰 반짝임이 있는 것(카툰 눈) 중 얼굴 자리에 가장 가까운 것.
    //     없으면(감은 눈) 얼굴 자리 둘레 진한 점의 가장 높은 덩어리
    let eye = null;
    if (o.eye !== false) {
      const a = o.anchor || (window.WalsonAnchor && WalsonAnchor.measure(im));
      const fx = a ? a.fx * W : mx, fy = a ? a.fy * H : M.y0 + bh * 0.25, hr = a ? Math.max(8, a.hw * W * 0.5) : bw * 0.2;
      const area = bestN, lab2 = new Int32Array(W * H), cand = [], shut = [];
      const dark = (x, y) => A(x, y) > 200 && L(x, y) < 70;
      let id2 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (lab2[i] || !dark(x, y)) continue;
        id2++; lab2[i] = id2; const st = [i]; let n = 0, ax = 0, ay = 0, a0 = x, a1 = x, b0 = y, b1 = y;
        while (st.length) { const j = st.pop(), jx = j % W, jy = (j / W) | 0; n++; ax += jx; ay += jy; if (jx < a0) a0 = jx; if (jx > a1) a1 = jx; if (jy < b0) b0 = jy; if (jy > b1) b1 = jy;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const xx = jx + dx, yy = jy + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !lab2[yy * W + xx] && dark(xx, yy)) { lab2[yy * W + xx] = id2; st.push(yy * W + xx); } }); }
        const w = a1 - a0 + 1, h = b1 - b0 + 1;
        if (n < area * 0.0004 || n > area * 0.025) continue;
        if (w / h > 2.2 || h / w > 2.2 || n / (w * h) < 0.45) {   // 감은 눈(가는 곡선) 후보
          if (w / h > 1.6 && w / h < 6 && n < area * 0.008) shut.push({ x: ax / n, y: ay / n, d: Math.hypot(ax / n - fx, ay / n - fy) });
          continue;
        }
        // 덩어리 상자 안의 흰 반짝임(덩어리에 둘러싸인 밝은 점)
        let hi = 0;
        for (let yy = b0 + 1; yy < b1; yy++) for (let xx = a0 + 1; xx < a1; xx++) if (A(xx, yy) > 200 && L(xx, yy) > 205) hi++;
        if (hi < 2 || hi > n * 0.8) continue;
        cand.push({ x: ax / n, y: ay / n, d: Math.hypot(ax / n - fx, ay / n - fy) });
      }
      // 코도 반짝임이 있으니: 얼굴 둘레 안 후보 중 위쪽 것(눈은 코보다 위)
      const near = cand.filter((c) => c.d < hr * 1.3).sort((p, q) => p.y - q.y);
      if (near.length) eye = { x: near[0].x, y: near[0].y };
      else if (cand.length) { cand.sort((p, q) => p.d - q.d); eye = { x: cand[0].x, y: cand[0].y }; }
      else { const sh = shut.filter((c) => c.d < hr * 1.2).sort((p, q) => p.d - q.d)[0]; eye = sh ? { x: sh.x, y: sh.y } : snap({ x: fx, y: fy - hr * 0.1 }); }
    }
    // 켜지는 차례: 눈에서 가장 가까운 별 다음부터 한 바퀴 → 머리에서 끝 → 눈
    let s0 = 0;
    if (eye) { let bd = 1e9; pts.forEach((p, i) => { const dd = Math.hypot(p.x - eye.x, p.y - eye.y); if (dd < bd) { bd = dd; s0 = i; } }); s0 = (s0 + 1) % pts.length; }
    else { pts.forEach((p, i) => { if (p.y > pts[s0].y) s0 = i; }); }   // 물건은 맨 아래에서
    pts = pts.slice(s0).concat(pts.slice(0, s0)); pick = pick.slice(s0).concat(pick.slice(0, s0));
    const names = pts.map((_, i) => 'o' + i), P = {};
    pts.forEach((p, i) => { P[names[i]] = p; });
    const edges = names.map((nm, i) => [nm, names[(i + 1) % names.length]]);
    if (eye) { names.push('eye'); P.eye = eye; edges.push(['eye', names[K - 1]]); }
    // 별 사이 선 = 윤곽 그대로(곧은 줄로 가로지르지 않음) — 별 i → i+1 사이 윤곽 점들
    const stp = Math.max(1, Math.round(n0 / 360));
    const paths = pick.map((a0, i) => { const b0 = pick[(i + 1) % pick.length], len = (b0 - a0 + n0) % n0, out = []; for (let k = 0; k <= len; k += stp) { const q = S[(a0 + k) % n0]; out.push([q[0], q[1]]); } out.push([S[b0][0], S[b0][1]]); return out; });
    return { P, names, edges, paths, contour: S, pick };
  }

  // ── 상반신(12/14 가르시아 "3x3에서 상반신으로 활용하기 좋은 사진 골라내서 · 얼굴 위주로 우리 개 느낌만 — 반신상 ·
  //    몸 전체를 별로 감싸려다 무리한 곡선 · 초기 별자리처럼") ──
  // 얼굴 가운데(dog-anchor.js)를 둘레로 한 타원(위는 귀까지 넉넉히, 아래는 턱 아래 가슴까지) 밖을 지우고,
  // 윤곽은 남은 머리·가슴 둘레를 따라가되 잘린 자리(타원 둘레)는 잇지 않음 — 별 사이 선이 열린 줄. 눈·코에 별(맨 끝에 켜짐)
  function bustMask(im, sx, W, H, o) {
    if (o.box) return boxMask(im, sx, W, H, o);
    let a = null;
    try { a = window.WalsonAnchor ? WalsonAnchor.measure(im, o.hint || '') : null; } catch (e) { a = null; }
    if (!a && o.akey) try { a = WalsonAnchor.table()[o.akey] || null; } catch (e) { a = null; }   // 못 재면 표(견종/컷) — 눈·코 자리는 없음
    const d = sx.getImageData(0, 0, W, H), Q = d.data;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Q[(y * W + x) * 4 + 3] > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    let fx, fy, hw, ny;
    if (a) {
      fx = a.fx * W; fy = a.fy * H; hw = a.hw * W; ny = a.ny * H;
      // 옆·3/4 얼굴은 얼굴 가운데(눈과 코 사이)가 주둥이 쪽 — 타원 가운데를 정수리 쪽으로 옮기고 조금 넓게(뒤통수·귀가 안 잘리게)
      if (a.dir && a.dir !== 'f' && a.hx != null) { fx = (fx + a.hx * W) / 2; hw *= 1.2; }
    } else { hw = Math.min(x1 - x0, y1 - y0) * 0.62; fx = (x0 + x1) / 2; fy = y0 + hw * 0.6; ny = fy + hw * 0.55; }
    hw = Math.min(hw, (x1 - x0) * 0.85);   // 눈 사이로 어림한 머리가 몸보다 넓게 나오는 개(큰 눈) — 몸 너비 안으로
    // 위쪽(얼굴 가운데 위)은 귀 끝까지 넉넉히 — 네모에 가까운 둥근 꼴(지수 PU)이라 귀가 솟은 모서리가 안 잘림(12/14 가르시아 "정면사진 귀가 짤리니까 범위 좀더 여유있게 설정가능하게")
    //   pad = 위·옆 여유(1 = 기본, 시안에서 동작·견종마다 고침), wideD = 턱 아래 폭(엎드린 컷은 머리 옆 꼬리가 안 들어오게 좁게)
    const pad = o.pad || 1, PU = o.wide && o.wide < 1 ? 2 : 3;   // 엎드려(위 폭을 좁힌 컷)는 둥근 타원 — 머리 옆 꼬리가 모서리로 안 들어오게
    const rx = hw * (o.wide || 1.15) * pad, rxD = hw * (o.wideD || o.wide || 0.95) * pad, ryU = hw * 2.2 * pad;
    // 아래는 늘 조금은 자름(몸이 다 들어오면 반신상이 아님)
    const ryD = Math.min(Math.max(hw * 0.8, (ny - fy) + hw * (o.chest || 0.45)), (y1 - fy) - (y1 - y0) * 0.2);
    o._ell = { fx: fx / W, fy: fy / H, rx: rx / W, rxD: rxD / W, ryU: ryU / H, ryD: ryD / H, pu: PU };   // 시안이 남길 자리를 그려 보이려고
    const cut = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (Q[i * 4 + 3] <= 128) { Q[i * 4 + 3] = 0; continue; }
      const up = y < fy, dx = Math.abs((x - fx) / (up ? rx : rxD)), dy = Math.abs((y - fy) / (up ? ryU : ryD));
      if ((up ? dx ** PU + dy ** PU : dx * dx + dy * dy) > 1) { cut[i] = 1; Q[i * 4 + 3] = 0; }
    }
    // 타원 안에 따로 떨어져 남은 조각(엎드린 개 머리 옆으로 솟은 꼬리 등)은 지움 — 얼굴과 이어진 덩어리만
    const lab = new Uint8Array(W * H), st = [];
    let s0 = Math.round(fy) * W + Math.round(fx);
    if (!(Q[s0 * 4 + 3] > 0)) { let bd = 1e9; for (let i = 0; i < W * H; i++) if (Q[i * 4 + 3] > 0) { const dd = (i % W - fx) ** 2 + ((i / W | 0) - fy) ** 2; if (dd < bd) { bd = dd; s0 = i; } } }
    if (Q[s0 * 4 + 3] > 0) {
      lab[s0] = 1; st.push(s0);
      while (st.length) { const j = st.pop(), x = j % W, y = (j / W) | 0; for (const [ddx, ddy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ddx, yy = y + ddy, k = yy * W + xx; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !lab[k] && Q[k * 4 + 3] > 0) { lab[k] = 1; st.push(k); } } }
      for (let i = 0; i < W * H; i++) if (!lab[i]) Q[i * 4 + 3] = 0;
    }
    sx.putImageData(d, 0, 0);
    return { a, cut, fx, fy, hw };
  }
  // 정해 둔 네모(12/14 가르시아 "영역을 검출하기 어렵다면 어느 동작에선 어느 범위만 보게 지정") — 그림 비율 [x0, y0, x1, y1],
  //   동작마다 기본 + 견종마다 고친 것(constellation-box-data.js). 네모 안 둥근 네모(모서리만 살짝 깎음) 밖을 지우고 가운데와 이어진 덩어리만,
  //   눈·코는 남은 그림에서 다시 잼(옆 얼굴도 머리만 남아 덜 빗나감)
  function boxMask(im, sx, W, H, o) {
    const [bx0, by0, bx1, by1] = o.box, cx = (bx0 + bx1) / 2 * W, cy = (by0 + by1) / 2 * H, rx = Math.max(4, (bx1 - bx0) / 2 * W), ry = Math.max(4, (by1 - by0) / 2 * H);
    const d = sx.getImageData(0, 0, W, H), Q = d.data, cut = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (Q[i * 4 + 3] <= 128) { Q[i * 4 + 3] = 0; continue; }
      const dx = Math.abs(x - cx) / rx, dy = Math.abs(y - cy) / ry;
      if (dx > 1 || dy > 1 || dx ** 4 + dy ** 4 > 1) { cut[i] = 1; Q[i * 4 + 3] = 0; }
    }
    // 가장 큰 덩어리만(네모 안에 따로 걸린 꼬리 끝 등은 지움)
    const lab = new Int32Array(W * H); let best = 0, bestN = 0, id = 0;
    for (let i = 0; i < W * H; i++) {
      if (!(Q[i * 4 + 3] > 0) || lab[i]) continue; id++; let n = 0; const st = [i]; lab[i] = id;
      while (st.length) { const j = st.pop(), x = j % W, y = (j / W) | 0; n++; for (const [ddx, ddy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ddx, yy = y + ddy, k = yy * W + xx; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !lab[k] && Q[k * 4 + 3] > 0) { lab[k] = id; st.push(k); } } }
      if (n > bestN) { bestN = n; best = id; }
    }
    for (let i = 0; i < W * H; i++) if (lab[i] !== best) Q[i * 4 + 3] = 0;
    sx.putImageData(d, 0, 0);
    let a = null;
    try { a = window.WalsonAnchor ? WalsonAnchor.measure(im, o.hint || '') : null; } catch (e) { a = null; }
    const hw = a && a.hw ? Math.min(a.hw * W, rx * 2) : rx;
    return { a, cut, fx: cx, fy: cy, hw };
  }
  function bustStars(im, M, o) {
    const { A, L, IN, W, H, bust } = M, cut = bust.cut;
    // 가장 큰 덩어리의 바깥 윤곽(outlineStars와 같은 무어 이웃 따라가기)
    const m = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = A(x, y) > 128 ? 1 : 0;
    const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
    const lab = new Int32Array(W * H); let best = 0, bestN = 0, id = 0;
    for (let i = 0; i < W * H; i++) {
      if (!m[i] || lab[i]) continue; id++; let n = 0; const st = [i]; lab[i] = id;
      while (st.length) { const j = st.pop(); n++; const x = j % W, y = (j / W) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const xx = x + dx, yy = y + dy; if (on(xx, yy) && !lab[yy * W + xx]) { lab[yy * W + xx] = id; st.push(yy * W + xx); } }); }
      if (n > bestN) { bestN = n; best = id; }
    }
    if (!best) return null;
    const inB = (x, y) => on(x, y) && lab[y * W + x] === best;
    let sx = -1, sy = -1;
    for (let y = 0; y < H && sx < 0; y++) for (let x = 0; x < W; x++) if (inB(x, y)) { sx = x; sy = y; break; }
    const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const C = []; let cx = sx, cy = sy, d = 6, guard = W * H;
    do {
      C.push([cx, cy]); let moved = false;
      for (let k = 0; k < 8; k++) { const nd = (d + 6 + k) % 8; const nx = cx + DIR[nd][0], ny = cy + DIR[nd][1]; if (inB(nx, ny)) { cx = nx; cy = ny; d = nd; moved = true; break; } }
      if (!moved) break;
    } while ((cx !== sx || cy !== sy) && --guard > 0);
    const n0 = C.length; if (n0 < 40) return null;
    const sw = Math.max(2, Math.round(n0 / 160));
    const S = C.map((_, i) => { let ax = 0, ay = 0; for (let j = -sw; j <= sw; j++) { const p = C[(i + j + n0) % n0]; ax += p[0]; ay += p[1]; } return [ax / (2 * sw + 1), ay / (2 * sw + 1)]; });
    { let ar = 0; for (let i = 0; i < n0; i++) { const p = S[i], q = S[(i + 1) % n0]; ar += p[0] * q[1] - q[0] * p[1]; }
      const sg = ar > 0 ? -1 : 1, push = Math.max(3, W * 0.007) * 0.9, k2 = Math.max(2, sw * 2);
      const N = S.map((_, i) => { const p = S[(i - k2 + n0) % n0], q = S[(i + k2) % n0], tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty) || 1; return [ty / l * -sg, -tx / l * -sg]; });
      for (let i = 0; i < n0; i++) S[i] = [S[i][0] + N[i][0] * push, S[i][1] + N[i][1] * push]; }
    // 잘린 자리 = 둘레 3점 안에 지운 몸이 있는 윤곽 점 → 안 잘린 가장 긴 줄이 별 사이 선
    const rr = 3, isCut = C.map(([x, y]) => { for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && cut[yy * W + xx]) return true; } return false; });
    let s0 = isCut.indexOf(true); if (s0 < 0) return null;   // 잘린 데가 없으면(몸이 다 들어옴) 예전 둘레 별자리로
    let bestA = -1, bestL = 0;
    for (let t = 0, runA = -1, runL = 0; t <= n0; t++) {
      const i = (s0 + t) % n0, c = t === n0 ? true : isCut[i];
      if (!c) { if (runA < 0) { runA = i; runL = 0; } runL++; }
      else if (runA >= 0) { if (runL > bestL) { bestL = runL; bestA = runA; } runA = -1; }
    }
    if (bestL < n0 * 0.25) return null;
    const ch = []; for (let t = 0; t < bestL; t++) ch.push((bestA + t) % n0);
    // 눈·코(재 둔 자리를 진한 점 가운데로 다듬음) — 감은 눈·못 찾으면 없이
    const a = bust.a, hw = bust.hw;
    const darkNear = (g, r) => { let ax = 0, ay = 0, n = 0; for (let y = Math.round(g[1] - r); y <= g[1] + r; y++) for (let x = Math.round(g[0] - r); x <= g[0] + r; x++) if (x >= 0 && y >= 0 && x < W && y < H && A(x, y) > 200 && L(x, y) < 70) { ax += x; ay += y; n++; } return n >= 4 ? [ax / n, ay / n] : g; };
    const inner = [];
    if (o.face) {   // 시안에서 손으로 찍은 눈·코(그림 비율) — 그 자리 그대로, 다듬지 않음
      if (o.face.nose) inner.push({ n: 'nose', p: [o.face.nose[0] * W, o.face.nose[1] * H] });
      const es = (o.face.eyes || []).map((q) => [q[0] * W, q[1] * H]).sort((p, q) => p[0] - q[0]);
      es.forEach((q, i) => inner.push({ n: es.length > 1 ? (i ? 'eyeR' : 'eyeL') : 'eye', p: q }));
    } else {
    if (a && a.nose && IN(a.nose[0] * W, a.nose[1] * H)) inner.push({ n: 'nose', p: darkNear([a.nose[0] * W, a.nose[1] * H], hw * 0.06) });
    if (a && a.eyes) {
      const es = a.eyes.map((q) => [q[0] * W, q[1] * H]).filter((q) => IN(q[0], q[1])).sort((p, q) => p[0] - q[0]);
      es.forEach((q, i) => inner.push({ n: es.length > 1 ? (i ? 'eyeR' : 'eyeL') : 'eye', p: darkNear(q, hw * 0.05) }));
    }
    }
    const K = Math.max(11, 15 - inner.length);
    // 열린 줄 단순화(RDP) — 양 끝 포함 K개쯤
    const Qn = ch.length, P = (j) => S[ch[j]];
    const segDist = (p, a2, b) => { const vx = b[0] - a2[0], vy = b[1] - a2[1], l = vx * vx + vy * vy; let t = l ? ((p[0] - a2[0]) * vx + (p[1] - a2[1]) * vy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a2[0] - vx * t, p[1] - a2[1] - vy * t); };
    function rdp(i0, i1, eps, out) {
      let md = 0, mi = -1;
      for (let i = i0 + 1; i < i1; i++) { const dd = segDist(P(i), P(i0), P(i1)); if (dd > md) { md = dd; mi = i; } }
      if (md > eps && mi > 0) { rdp(i0, mi, eps, out); out.push(mi); rdp(mi, i1, eps, out); }
    }
    const simp = (eps) => { const out = [0]; rdp(0, Qn - 1, eps, out); out.push(Qn - 1); return out; };
    let lo = 0.5, hi = Math.max(W, H), sel = simp(hi);
    for (let it = 0; it < 30; it++) { const mid = (lo + hi) / 2, r = simp(mid); if (r.length > K) lo = mid; else { hi = mid; sel = r; } }
    while (sel.length < K) {   // 모자라면 가장 긴 칸 가운데에
      let gi = 0, gl = -1; for (let i = 0; i + 1 < sel.length; i++) { const l2 = sel[i + 1] - sel[i]; if (l2 > gl) { gl = l2; gi = i; } }
      if (gl < 2) break; sel.splice(gi + 1, 0, sel[gi] + Math.round(gl / 2));
    }
    const pick = sel.map((j) => ch[j]);   // 켜지는 차례: 한쪽 끝에서 머리를 돌아 다른 끝 → 코 → 눈
    const pts = pick.map((i) => ({ x: S[i][0], y: S[i][1] }));
    const names = pts.map((_, i) => 'o' + i), P2 = {};
    pts.forEach((p, i) => { P2[names[i]] = p; });
    const edges = []; for (let i = 0; i + 1 < names.length; i++) edges.push([names[i], names[i + 1]]);
    const near = (p, list) => { let bi = list[0], bd = 1e18; list.forEach((nm) => { const q = P2[nm], dd = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (dd < bd) { bd = dd; bi = nm; } }); return bi; };
    const nose = inner.find((t) => t.n === 'nose');
    inner.forEach((t) => { const p = { x: t.p[0], y: t.p[1] }; P2[t.n] = p; if (t.n === 'nose') { if (inner.length === 1) edges.push([t.n, near(p, names.slice(0, pts.length))]); } else edges.push([t.n, nose ? 'nose' : near(p, names.slice(0, pts.length))]); names.push(t.n); });
    const stp = Math.max(1, Math.round(n0 / 360));
    const paths = pick.slice(0, -1).map((a0, i) => { const b0 = pick[i + 1], len = (b0 - a0 + n0) % n0, out = []; for (let k = 0; k <= len; k += stp) { const q = S[(a0 + k) % n0]; out.push([q[0], q[1]]); } out.push([S[b0][0], S[b0][1]]); return out; });
    return { P: P2, names, edges, paths, contour: S, pick, open: true, nose: !!nose };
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

  // 눈·코·입 자리 판(12/18) — 별 이름 eye*·nose 자리로: 눈 둘레 동그라미 · 코와 그 아래 입 둘레 타원. 눈·코가 없으면 null(안쪽 선 없이 테두리만)
  function faceMask(r, CW, CH) {
    const pt = (n) => { const i = r.names.indexOf(n); return i >= 0 && r.stars[i] ? { x: r.stars[i].x + r.pad, y: r.stars[i].y + r.pad } : null; };
    const eyes = r.names.filter((n) => n.indexOf('eye') === 0).map(pt).filter(Boolean), nose = pt('nose');
    if (!eyes.length && !nose) return null;
    const ed = eyes.length === 2 ? Math.hypot(eyes[0].x - eyes[1].x, eyes[0].y - eyes[1].y) : r.W * 0.16;
    const m = document.createElement('canvas'); m.width = CW; m.height = CH; const g = m.getContext('2d');
    const blob = (cx, cy, rx, ry) => { g.save(); g.translate(cx, cy); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, rx * 0.55, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 6.3); g.fill(); g.restore(); };
    eyes.forEach((e) => blob(e.x, e.y, ed * 0.34, ed * 0.3));
    if (nose) { blob(nose.x, nose.y, ed * 0.32, ed * 0.26); blob(nose.x, nose.y + ed * 0.42, ed * 0.62, ed * 0.34); }
    return m;
  }
  // 윤곽 그림 한 장(빛 번짐까지 구움) + 별 자리(그림 6점 = 1)
  const FIG_S = 6;
  function shapeOf(r) {
    const CW = r.W + r.pad * 2, CH = r.H + r.pad * 2;
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    const x = c.getContext('2d'); x.drawImage(r.ring, 0, 0);
    // 12/18 가르시아 "테두리를 그대로 남기고 털 묘사는 제거" → 같은 날 "털결 빼고 눈코입 중간만": 안쪽 선(r.det)은 눈·코·입 둘레만 남기고(가장자리는 부드럽게 스러짐) 0.55 세기로
    const face = faceMask(r, CW, CH);
    if (face) { const dd = document.createElement('canvas'); dd.width = CW; dd.height = CH; const dg = dd.getContext('2d'); dg.drawImage(r.det, 0, 0); dg.globalCompositeOperation = 'destination-in'; dg.drawImage(face, 0, 0); x.globalAlpha = 0.55; x.drawImage(dd, 0, 0); x.globalAlpha = 1; }
    const d = x.getImageData(0, 0, CW, CH).data; let a0 = CW, b0 = CH, a1 = 0, b1 = 0;
    for (let y = 0; y < CH; y++) for (let xx = 0; xx < CW; xx++) if (d[(y * CW + xx) * 4 + 3] > 6) { if (xx < a0) a0 = xx; if (xx > a1) a1 = xx; if (y < b0) b0 = y; if (y > b1) b1 = y; }
    a0 = Math.max(0, a0 - 2); b0 = Math.max(0, b0 - 2); a1 = Math.min(CW - 1, a1 + 2); b1 = Math.min(CH - 1, b1 + 2);
    const fig = document.createElement('canvas'); fig.width = a1 - a0 + 1; fig.height = b1 - b0 + 1;
    fig.getContext('2d').drawImage(c, -a0, -b0);
    const R = (v) => Math.round(v * 10) / 10;
    const pts = r.stars.map((p) => [R((p.x + r.pad - a0) / FIG_S), R((p.y + r.pad - b0) / FIG_S)]);
    const edges = r.edges.map(([p, q]) => [r.idx[p], r.idx[q]]);
    const out = { pts, names: r.names, edges, mode: r.mode, fig };
    // 윤곽 모양(별 사이 선이 윤곽을 따라감): 윤곽 점(그림 단위) c · 윤곽 별의 윤곽 번호 k · 그림 안 비율 → 그림 단위 m
    if (r.contour && r.pick) {
      const n0 = r.contour.length, st = Math.max(1, Math.round(n0 / 240)), keep = new Set();
      for (let i = 0; i < n0; i += st) keep.add(i); r.pick.forEach((i) => keep.add(i));
      const ks = [...keep].sort((a, b) => a - b), pos = new Map(ks.map((v, i) => [v, i]));
      out.c = ks.map((i) => [R((r.contour[i][0] + r.pad - a0) / FIG_S), R((r.contour[i][1] + r.pad - b0) / FIG_S)]);
      out.k = r.pick.map((i) => pos.get(i));
      out.m = [r.W, r.H, r.pad - a0, r.pad - b0];
      if (r.open) { out.open = 1; if (r.nose) out.nose = 1; }   // 상반신 — 끝 별과 첫 별을 잇지 않음 · 안쪽 별 첫째가 코
    }
    return out;
  }
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

  // ── 이 휴대폰의 우리 개 ──
  const KEY = 'walson_dog_stars';
  function srcMine() {   // 사진으로 그린 우리 개(앉은 정면) — 상반신
    let a = null;
    try { a = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); } catch (e) { a = null; }
    if (!a || !a.hi) return null;
    // 12/14 상반신 — 얼굴이 잘 보이는 앉은 정면 그림 하나로(옆으로 걷는 컷은 얼굴이 작게 잡힘)
    return { url: a.hi, mode: 'outline', bust: true, hint: 'f', at: a.at + ':b' };
  }
  function mine() {
    const s = srcMine(); if (!s) return null;
    try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.at === s.at && c.v === 3 && Array.isArray(c.pts) && c.pts.length === 15 ? c : null; } catch (e) { return null; }
  }
  let figMemo = null;
  function measureMine() {
    const s = srcMine(); if (!s) return Promise.resolve(null);
    if (figMemo && figMemo.at === s.at) return figMemo.p;
    const p = loadImg(s.url).then((im) => {
      const sh = shapeOf(analyze(im, s));
      try { localStorage.setItem(KEY, JSON.stringify({ v: 3, at: s.at, pts: sh.pts, names: sh.names, edges: sh.edges, mode: sh.mode, c: sh.c, k: sh.k, m: sh.m, open: sh.open, nose: sh.nose })); } catch (e) {}
      return sh;
    }).catch(() => null);
    figMemo = { at: s.at, p };
    return p;
  }
  // 별 자리가 없거나 그림이 바뀌었으면 잼 — 새로 쟀으면 true
  function ensure() { if (mine() || !srcMine()) return Promise.resolve(false); return measureMine().then((sh) => !!sh); }
  // 윤곽 그림 주소: 견종은 받아 둔 그림, 우리 개는 이 휴대폰에서 만든 그림
  let figUrl = function (id) {
    if (id === 'me' || String(id).indexOf('me:') === 0) return measureMine().then((sh) => (sh ? sh.fig.toDataURL('image/png') : null));
    const D = window.WALSON_DOG_STARS;
    return Promise.resolve(D && D[id] ? 'icons/walk-home/fig2/' + id + '.webp?v=' + (D._v || 1) : null);
  }

  // ── 달마다 바뀌는 별자리(12/14 가르시아 "12 개월 바뀌는거 별자리에도 반영해주고" — 시안 constellation-variety-sian.html 규칙 ②) ──
  // 열쇠 = '동작:견종'(물건은 '물건:-') — 시안 [점 편집] 열쇠와 같음. 그림은 견종 카툰 동작 컷(물건은 소품 그림)을 이 휴대폰에서 재서
  // 별 자리는 walson_dog_stars_t에 두고(그림이 같으니 한 번만), 윤곽 그림은 열 때마다 다시 만듦. 고르는 차례(어느 달 무엇)는 walk-stars.js THEMES
  const THING = { bone: 'icons/azit-hd/toy_bone.webp', house: 'icons/soft/fix2/house_roof.webp', bowl: 'icons/soft/items/feeder.webp', bed: 'icons/soft/items/bed.webp', chicken: 'icons/azit-hd/toy_chicken.webp', ball: 'icons/azit-hd/ball_tennis.webp',
    tree: 'icons/soft/new/park_tree.webp', umbrella: 'icons/soft/new/house_umbrella.webp', shoes: 'icons/soft/new/house_shoes.webp', pole: 'icons/soft/new/pole.webp' };   // 12/14 12개월 표 용품
  // 12/14 상반신(가르시아 "3x3에서 상반신으로 활용하기 좋은 사진 골라내서"): 몸 자세 판(pose9) 아홉 컷 중 얼굴이 크게·바로 보이는 것만 —
  //   앉은 정면 dex(앉아) · 서기(산책 가자 — 옆 얼굴) · 조르기(손 주세요 — 든 앞발까지) · 놀자(낮춘 머리) · 엎드려(정면 머리·앞발)
  //   뺀 것: 킁킁(얼굴이 바닥) · 배 보이기(거꾸로) · 잠(웅크려 얼굴이 몸에 묻힘) · 으르렁(이 드러냄) · 응가(옆 온몸) · 꼬리콥터·폴짝(옆 온몸 동작)
  //   chest = 턱 아래로 얼마나 담나(머리 너비 배) — 앞발을 든·내민 컷은 깊게 · wideD = 턱 아래 폭
  //   옆 얼굴 컷(서기·놀자)은 얼굴 자리를 자동으로 잡으면 꼬리·등이 같이 잡혀서, 정해 둔 네모(BOX)만 봄(12/14 가르시아 "어느 동작에선 어느 범위만 보게")
  const POSE = { sit: [null, 'f', 0.3], walk: ['pose9/stand', ''], beg: ['pose9/beg', 'f', 0.55], bow: ['pose9/bow', ''], lie: ['pose9/lie', 'f', 0.5, 0.7, 0.9] };
  const CUT = { sit: 'dex', walk: 'stand', beg: 'beg', bow: 'bow', lie: 'lie' };   // 네모 표의 컷 이름
  // 네모 = 그림 비율 [x0, y0, x1, y1]. 동작 기본(pose) + 견종마다 고친 것('컷/견종') — constellation-box-data.js, 시안 constellation-box-sian.html에서 고침
  //   운영자 토큰이 있는 기기는 시안의 [앱에 바로 보기] 초안(walson_const_box_draft)을 위에 얹음
  function boxData() {
    const D = window.WALSON_CONST_BOX || {}, out = { pose: Object.assign({}, D.pose || {}), breed: Object.assign({}, D.breed || {}), face: Object.assign({}, D.face || {}), fit: Object.assign({}, D.fit || {}) };
    try {
      if (localStorage.getItem('petwalk_admin_token')) {
        const dr = JSON.parse(localStorage.getItem('walson_const_box_draft') || 'null');
        if (dr && typeof dr === 'object') { Object.assign(out.pose, dr.pose || {}); Object.keys(dr.breed || {}).forEach((k) => { if (dr.breed[k]) out.breed[k] = dr.breed[k]; else delete out.breed[k]; }); Object.keys(dr.face || {}).forEach((k) => { if (dr.face[k]) out.face[k] = dr.face[k]; else delete out.face[k]; }); Object.keys(dr.fit || {}).forEach((k) => { if (dr.fit[k]) out.fit[k] = dr.fit[k]; else delete out.fit[k]; }); }
      }
    } catch (e) {}
    return out;
  }
  function boxOf(cut, breed) {
    const D = boxData(), b = D.breed[cut + '/' + breed] || D.pose[cut];
    return Array.isArray(b) && b.length === 4 && b.every((v) => typeof v === 'number') ? b.map((v) => Math.round(v * 1000) / 1000) : null;
  }
  // 눈·코 = 그림 비율 점({ eyes: [[x, y], …] 둘까지, nose: [x, y] | null }) — '컷/견종'마다(12/14 시안 constellation-box-sian.html [눈·코]), 줄이 없으면 자동(얼굴 자리 재기)
  const P2 = (q) => Array.isArray(q) && q.length === 2 && q.every((v) => typeof v === 'number') ? q.map((v) => Math.round(v * 1000) / 1000) : null;
  function faceOf(cut, breed) {
    const f = boxData().face[cut + '/' + breed];
    if (!f || typeof f !== 'object') return null;
    const eyes = (Array.isArray(f.eyes) ? f.eyes : []).map(P2).filter(Boolean).slice(0, 2), nose = P2(f.nose);
    return { eyes, nose };   // 둘 다 비었으면 눈·코 없이(시안에서 다 뺀 것)
  }
  function faceKey(f) { return f ? 'f' + (f.nose ? f.nose.join(',') : '-') + ';' + f.eyes.map((q) => q.join(',')).join(';') : ''; }
  // 네모가 없을 때 얼굴 둘레 꼴의 여유 — { pad: 위·옆(1 = 기본), chest: 턱 아래 깊이(머리 너비 배) }, 동작('컷') 위에 견종('컷/견종')을 얹음
  function fitOf(cut, breed) {
    const D = boxData().fit, o = Object.assign({}, D[cut] || {}, D[cut + '/' + breed] || {}), out = {};
    if (typeof o.pad === 'number' && o.pad > 0.4 && o.pad < 3) out.pad = Math.round(o.pad * 100) / 100;
    if (typeof o.chest === 'number' && o.chest > 0 && o.chest < 3) out.chest = Math.round(o.chest * 100) / 100;
    return out;
  }
  const fitKey = (f) => (f.pad ? 'p' + f.pad : '') + (f.chest ? 'c' + f.chest : '');
  const KEYT = 'walson_dog_stars_t', TV = 6;
  function themeKey(theme, breed) { return THING[theme] ? theme + ':-' : theme + ':' + breed; }
  function themeSrc(key) {
    const [t, b] = key.split(':');
    if (THING[t]) return { url: THING[t], mode: 'outline', eye: false };
    const P = POSE[t]; if (!P) return null;
    const box = boxOf(CUT[t], b), face = faceOf(CUT[t], b), fit = fitOf(CUT[t], b);
    return { url: P[0] ? 'icons/soft/' + b + '/' + P[0] + '.webp' : 'icons/soft/dex/' + b + '.webp?v=1', mode: 'outline', bust: true, hint: P[1], chest: fit.chest || P[2], wideD: P[3], wide: P[4], pad: fit.pad, box, face, bk: (box ? box.join(',') : '') + faceKey(face) + fitKey(fit), akey: b + '/' + CUT[t] };
  }
  function tCache() { try { const c = JSON.parse(localStorage.getItem(KEYT) || '{}'); return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; } }
  const tMemo = {};
  function measureTheme(key) {
    if (tMemo[key]) return tMemo[key];
    const s = themeSrc(key); if (!s) return Promise.resolve(null);
    const b = key.split(':')[1];
    const p = loadImg(s.url).catch(() => (s.bust ? loadImg('icons/soft/dex/' + b + '.webp?v=1').then((im) => { s.hint = 'f'; s.akey = b + '/dex'; s.box = boxOf('dex', b); s.face = faceOf('dex', b); const ft = fitOf('dex', b); s.pad = ft.pad; s.wide = s.wideD = undefined; s.chest = ft.chest || POSE.sit[2]; return im; }) : Promise.reject())).then((im) => {   // 그 컷이 없는 견종은 앉은 정면
      const sh = shapeOf(analyze(im, s));
      if (sh.c && sh.k) try { const c = tCache(); c[key] = { v: TV, bk: s.bk, pts: sh.pts, c: sh.c, k: sh.k, m: sh.m, open: sh.open, nose: sh.nose }; localStorage.setItem(KEYT, JSON.stringify(c)); } catch (e) {}
      return sh;
    }).catch(() => null);
    tMemo[key] = p;
    p.then((sh) => { if (!sh) delete tMemo[key]; });
    return p;
  }
  // 12/28 가르시아 "열자마자 누를 때 끊기는 것도 줄여줘" — 별 자리 재기는 한 번에 1~2초(느린 휴대폰) 화면을 붙든다. [아지트]처럼 급하지 않은 화면(WALSON_CONST_LATE)은
  //   연 지 20초가 넘고 10초 동안 손을 안 댔을 때(또는 화면이 가려졌을 때)만 잼
  let touched = 0;
  if (window.WALSON_CONST_LATE) ['pointerdown', 'pointermove', 'wheel', 'keydown'].forEach((t) => window.addEventListener(t, () => { touched = performance.now(); }, { capture: true, passive: true }));
  function quiet() {
    if (!window.WALSON_CONST_LATE) return Promise.resolve();
    return new Promise((ok) => (function w() {
      const n = performance.now();
      if (document.hidden || (n > 20000 && n - touched > 10000)) { if (window.requestIdleCallback) requestIdleCallback(ok, { timeout: 2000 }); else ok(); } else setTimeout(w, 1000);
    })());
  }
  // 재 둔 별 자리(없으면 null — 부르는 쪽은 산책 가자 모양으로 대신하고, 조금 뒤 재 둠)
  function themed(key) {
    const c = tCache()[key], s = themeSrc(key);
    if (c && c.v === TV && (c.bk || '') === (s && s.bk || '') && Array.isArray(c.pts) && c.pts.length === 15 && c.c && c.k) return c;
    if (s) {   // 12/20 렉 — [아지트]처럼 별자리가 작은 그림일 뿐인 화면(WALSON_CONST_LATE)은 방이 다 뜨고 휴대폰이 쉴 때 잼
      if (window.WALSON_CONST_LATE) quiet().then(() => measureTheme(key));
      else setTimeout(() => measureTheme(key), 2500);
    }
    return null;
  }
  // 미리 재 두기(이번 달·다음 달) — 차례로 하나씩
  function warm(keys) {
    const c = tCache(), todo = keys.filter((k) => { const s = k && themeSrc(k); return s && !(c[k] && c[k].v === TV && (c[k].bk || '') === s.bk); });
    todo.reduce((p, k) => p.then(quiet).then(() => measureTheme(k)), Promise.resolve());
  }
  const figUrl0 = figUrl;
  figUrl = function (id) {
    if (typeof id === 'string' && id.indexOf('t:') === 0) return measureTheme(id.slice(2).split('@')[0]).then((sh) => (sh ? sh.fig.toDataURL('image/png') : null));
    return figUrl0(id);
  };

  window.WalsonDogStars = { analyze, shapeOf, mine, ensure, figUrl, themeKey, themed, warm, measure: measureTheme, themeSrc, boxOf, faceOf, fitOf, POSE, CUT, FIG_S, NAMES, NAMES_F };
  // 우리 개 그림이 있는데 아직 안 쟀으면 화면이 뜨고 조금 뒤 한 번 재 둠(다음에 여는 별자리부터 우리 개 모양)
  setTimeout(() => { const go = () => quiet().then(() => ensure()); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else go(); }, 2500);
})();
