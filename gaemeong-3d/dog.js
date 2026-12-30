// 개멍 3D — 개. 거리장으로 이어 붙인 한 덩어리 몸(creature.js) + 뼈대 + 절차적 움직임(클립 없음). 비글 몸만 가져온 틀(dog-beagle-data.js — Quaternius, CC0)을 고쳐 쓴다.
// 개는 제자리에서 +Z를 보고 발바닥이 y=0. 왼쪽이 +X.
import { THREE, clamp, lerp, damp, smooth, rng } from './core.js?v=10';
import { buildCreature } from './creature.js?v=10';
import { loopSubdivide } from './subdiv.js?v=10';
import BEAGLE from './dog-beagle-data.js?v=10';

// 품종 — 같은 뼈대·움직임에 비율과 색만 다르다
const BREEDS = {
  beagle: { mesh: BEAGLE, scale: 1.1, leg: 1, len: 1, head: 1, girth: 1, ear: 'drop', tail: 'flag', base: '#c98444', ear2: '#a5642c', dark: '#2b2421', white: '#fbf5ea', saddle: 1, blaze: 1, socks: 1 },
  corgi: { scale: 0.95, leg: 0.6, len: 1.1, head: 1.04, girth: 1.1, earS: 1.3, ear: 'prick', tail: 'stub', base: '#e3a257', ear2: '#d18c41', dark: '#2b2421', white: '#fdf8ee', saddle: 0, blaze: 1, socks: 1 },
  shiba: { scale: 0.98, leg: 0.9, len: 0.94, head: 1.07, girth: 1.1, redLegs: 1, ear: 'prick', tail: 'curl', base: '#dc9550', ear2: '#c67c38', dark: '#2b2421', white: '#fbf1df', saddle: 0, blaze: 0, socks: 0.8 },
  maltese: { scale: 0.72, leg: 0.7, len: 0.9, head: 1.14, girth: 1.26, fluff: 1, ear: 'drop', tail: 'plume', base: '#fbf7f0', ear2: '#f1ebe0', dark: '#2b2421', white: '#ffffff', saddle: 0, blaze: 0, socks: 0 }
};
const LEGS = ['FL', 'FR', 'HL', 'HR'];

// 쉬는 자세의 관절 자리(몸 기준)
function dims(B) {
  const L = B.leg, bl = B.len, gi = B.girth, hs = B.head, D = { L, gi, hs };
  D.yS = 0.035 + 0.235 * L; D.yH = 0.035 + 0.255 * L; D.yB = D.yH + 0.045; D.zH = -0.15 * bl; D.zC = 0.12 * bl; D.zS = 0.14 * bl;
  D.hips = [0, D.yB, D.zH]; D.spine = [0, D.yB + 0.005, (D.zH + D.zC) / 2]; D.chest = [0, D.yB - 0.005, D.zC];
  D.neck = [0, D.yB + 0.03, D.zC + 0.055]; D.headJ = [0, D.yB + 0.13, D.zC + 0.135]; D.headC = [0, D.headJ[1] + 0.022 * hs, D.headJ[2] + 0.03 * hs];
  D.muz = [0, D.headC[1] - 0.022 * hs, D.headC[2] + 0.1 * hs];
  D.leg = {};
  [1, -1].forEach((sx) => {
    const s = sx > 0 ? 'L' : 'R', xf = sx * 0.066 * gi, xh = sx * 0.074 * gi;
    D.leg['F' + s] = { sx, j: [[xf, D.yS, D.zS], [xf, 0.04 + 0.118 * L, D.zS - 0.022 * L], [xf, 0.042, D.zS - 0.004]], paw: [xf, 0.027, D.zS + 0.016] };
    D.leg['H' + s] = { sx, j: [[xh, D.yH, D.zH - 0.01], [xh, 0.04 + 0.14 * L, D.zH + 0.04 * L], [xh, 0.04 + 0.072 * L, D.zH - 0.055 * L], [xh, 0.04, D.zH - 0.035 * L]], paw: [xh, 0.027, D.zH - 0.014 * L] };
  });
  const tb = [0, D.yB + 0.03, D.zH - 0.085];
  if (B.tail === 'flag') D.tail = [tb, [0, tb[1] + 0.085, tb[2] - 0.055], [0, tb[1] + 0.165, tb[2] - 0.075], [0, tb[1] + 0.235, tb[2] - 0.06]];
  else if (B.tail === 'curl') D.tail = [tb, [0, tb[1] + 0.085, tb[2] - 0.005], [0, tb[1] + 0.11, tb[2] + 0.065], [0, tb[1] + 0.055, tb[2] + 0.095]];
  else if (B.tail === 'plume') D.tail = [tb, [0, tb[1] + 0.085, tb[2] - 0.02], [0, tb[1] + 0.13, tb[2] + 0.045], [0, tb[1] + 0.095, tb[2] + 0.1]];
  else D.tail = [tb, [0, tb[1] + 0.02, tb[2] - 0.03], [0, tb[1] + 0.03, tb[2] - 0.045], [0, tb[1] + 0.035, tb[2] - 0.055]];
  return D;
}

// 가져온 몸 틀(dog-beagle-data.js)로 만드는 개 — 몸은 그 그물을 두 번 나눠 쓰고, 귀·꼬리만 덩어리로 빚어 붙인다. 뼈대 이름과 움직임은 다른 개와 같다
function makeBlueprintMesh(B) {
  const M = B.mesh, d = M.D, hj = d.headJ, D = { mesh: true, L: (d.leg.FL.j[0][1] - 0.035) / 0.235, gi: 1, hs: 1, hips: d.hips, spine: d.spine, chest: d.chest, neck: d.neck, headJ: hj, jaw: d.jaw, yB: d.hips[1], zH: d.hips[2], zC: d.leg.FL.j[0][2], zS: d.leg.FL.j[0][2], yS: d.leg.FL.j[0][1], yH: d.leg.HL.j[0][1], leg: {} };
  D.headC = [hj[0], hj[1] + 0.02, hj[2] + 0.03]; D.muz = [hj[0], d.jaw[1] + 0.01, d.jaw[2] + 0.07];
  LEGS.forEach((n) => { D.leg[n] = { sx: n[1] === 'L' ? 1 : -1, j: d.leg[n].j, paw: d.leg[n].paw }; });
  const tb = d.tailBase; D.tail = [tb, [0, tb[1] + 0.065, tb[2] - 0.07], [0, tb[1] + 0.14, tb[2] - 0.092], [0, tb[1] + 0.205, tb[2] - 0.085]];
  const bones = [{ name: 'hips', pos: D.hips }, { name: 'spine', parent: 'hips', pos: D.spine }, { name: 'chest', parent: 'spine', pos: D.chest }, { name: 'neck', parent: 'chest', pos: D.neck }, { name: 'head', parent: 'neck', pos: hj }, { name: 'jaw', parent: 'head', pos: d.jaw }], prims = [];
  const cx = (M.eyes[0][0] + M.eyes[1][0]) / 2, ey = (M.eyes[0][1] + M.eyes[1][1]) / 2, ez = (M.eyes[0][2] + M.eyes[1][2]) / 2;
  [1, -1].forEach((sx) => {   // 늘어진 귀 — 눈 뒤, 머리 옆에서 턱 아래까지
    const s = sx > 0 ? 'L' : 'R', er = [cx + sx * 0.055, ey + 0.012, ez - 0.06], em = [cx + sx * 0.08, ey - 0.045, ez - 0.05];
    bones.push({ name: 'ear' + s, parent: 'head', pos: er }, { name: 'ear2' + s, parent: 'ear' + s, pos: em });
    prims.push({ bone: 'ear' + s, a: [cx + sx * 0.068, ey - 0.02, ez - 0.056], s: [0.014, 0.046, 0.042], rot: [0.12, 0, sx * 0.32], color: B.ear2, k: 0.016, w: 1.4 });
    prims.push({ bone: 'ear2' + s, a: [cx + sx * 0.083, ey - 0.088, ez - 0.04], s: [0.013, 0.056, 0.05], rot: [0.1, 0, sx * 0.06], color: B.ear2, k: 0.016, w: 1.6 });
  });
  const T = D.tail, tr = [0.025, 0.02, 0.015, 0.01];
  for (let i = 0; i < 3; i++) { bones.push({ name: 'tail' + (i + 1), parent: i ? 'tail' + i : 'hips', pos: T[i] }); prims.push({ bone: 'tail' + (i + 1), a: i ? T[i] : [T[0][0], T[0][1] + 0.012, T[0][2] - 0.02], b: T[i + 1], r: [tr[i], tr[i + 1]], color: B.base, k: 0.02, w: 1.3 }); }
  LEGS.forEach((n) => { const j = D.leg[n].j; if (n[0] === 'F') bones.push({ name: 'u' + n, parent: 'chest', pos: j[0] }, { name: 'l' + n, parent: 'u' + n, pos: j[1] }, { name: 'p' + n, parent: 'l' + n, pos: j[2] }); else bones.push({ name: 'u' + n, parent: 'hips', pos: j[0] }, { name: 'l' + n, parent: 'u' + n, pos: j[1] }, { name: 'm' + n, parent: 'l' + n, pos: j[2] }, { name: 'p' + n, parent: 'm' + n, pos: j[3] }); });
  // 몸 그물 — 자리 3 + 뼈 무게(틀의 뼈 차례) + 코·입안 표시 2 를 한 줄로 놓고 두 번 나눈다
  const nbn = M.bones.length, st = 3 + nbn + 2, nv0 = M.pos.length / 3; let A = new Float32Array(nv0 * st), I = Uint32Array.from(M.tri);
  for (let i = 0; i < nv0; i++) { const o = i * st; A[o] = M.pos[i * 3] / 10000; A[o + 1] = M.pos[i * 3 + 1] / 10000; A[o + 2] = M.pos[i * 3 + 2] / 10000; for (let k = 0; k < 4; k++) A[o + 3 + M.wi[i * 4 + k]] += M.ww[i * 4 + k] / 255; A[o + 3 + nbn] = M.flag[i] & 1; A[o + 4 + nbn] = M.flag[i] & 2 ? 1 : 0; }
  for (let k = 0; k < (B.subdiv == null ? 2 : B.subdiv); k++) ({ A, I } = loopSubdivide(A, I, st));
  const nv = A.length / st, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), colA = new Float32Array(nv * 3), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), bix = M.bones.map((n) => bones.findIndex((b) => b.name === n));
  for (let i = 0; i < nv; i++) { pos[i * 3] = A[i * st]; pos[i * 3 + 1] = A[i * st + 1]; pos[i * 3 + 2] = A[i * st + 2]; }
  for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const q of [a, b, c]) { nor[q] += nx; nor[q + 1] += ny; nor[q + 2] += nz; } }
  const cDark = new THREE.Color(B.dark), cWhite = new THREE.Color(B.white), cBase = new THREE.Color(B.base), cNose = new THREE.Color('#1d1716'), cMouth = new THREE.Color('#6b2a30'), col = new THREE.Color(), W = (o, n) => A[o + 3 + M.bones.indexOf(n)];
  const noseC = [0, 0, 0]; let noseN = 0; for (let i = 0; i < nv; i++) { const fn = A[i * st + 3 + nbn]; if (fn > 0.5) { noseC[0] += pos[i * 3] * fn; noseC[1] += pos[i * 3 + 1] * fn; noseC[2] += pos[i * 3 + 2] * fn; noseN += fn; } } noseC[0] /= noseN; noseC[1] /= noseN; noseC[2] /= noseN;
  for (let i = 0; i < nv; i++) {
    const o = i * st, x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1, nx = nor[i * 3] /= l, ny = nor[i * 3 + 1] /= l, nz = nor[i * 3 + 2] /= l;
    // 뼈 무게 — 큰 것 넷
    let tot = 0; for (let s = 0; s < 4; s++) { let bi = 0, bv = -1; for (let j = 0; j < nbn; j++) if (A[o + 3 + j] > bv) { bv = A[o + 3 + j]; bi = j; } si[i * 4 + s] = bix[bi]; sw[i * 4 + s] = Math.max(bv, 0); tot += Math.max(bv, 0); A[o + 3 + bi] = -2 - bv; } for (let s = 0; s < 4; s++) sw[i * 4 + s] /= tot;
    for (let j = 0; j < nbn; j++) if (A[o + 3 + j] <= -2) A[o + 3 + j] = -2 - A[o + 3 + j];
    // 비글 삼색 — 등은 검은 안장, 머리·어깨·허벅지는 갈색, 주둥이·이마 줄·가슴·배·다리는 흰색
    const head = W(o, 'head') + W(o, 'jaw'), neck = W(o, 'neck'), torso = W(o, 'hips') + W(o, 'spine') + W(o, 'chest') + W(o, 'tail1'), lowF = W(o, 'lFL') + W(o, 'pFL') + W(o, 'lFR') + W(o, 'pFR'), lowH = W(o, 'lHL') + W(o, 'mHL') + W(o, 'pHL') + W(o, 'lHR') + W(o, 'mHR') + W(o, 'pHR'), upF = W(o, 'uFL') + W(o, 'uFR'), upH = W(o, 'uHL') + W(o, 'uHR');
    col.copy(cBase);
    const wob = Math.sin(z * 31) * 0.008 + Math.sin(z * 67 + 1.3) * 0.004, sad = smooth(D.yB - 0.07 + wob, D.yB - 0.045 + wob, y) * smooth(D.zC + 0.01, D.zC - 0.05, z + (D.yB - y) * 0.35) * (torso + upH * 0.6 + neck * 0.0);
    col.lerp(cDark, clamp(sad, 0, 1) * 0.95);
    let wh = lowF + smooth(0.5, 0.2, y / D.yS) * 0 + lowH * smooth(D.leg.HL.j[2][1] + 0.05, D.leg.HL.j[2][1] + 0.0, y) + (W(o, 'pHL') + W(o, 'pHR') + W(o, 'mHL') + W(o, 'mHR'));
    wh += upF * smooth(D.yS - 0.01, D.yS - 0.06, y); wh += (torso + upF + upH * 0.3) * smooth(-0.25, -0.7, ny) * smooth(D.yB - 0.09, D.yB - 0.13, y);   // 배
    wh += (neck + W(o, 'chest') + upF * 0.5) * smooth(0.15, 0.55, nz * 0.9 - ny * 0.45) * smooth(0.075, 0.045, Math.abs(x)) * smooth(D.zC - 0.03, D.zC + 0.03, z);   // 가슴 · 목 앞
    const muz = smooth(ez + 0.012, ez + 0.032, z) + W(o, 'jaw') * 1.2 + smooth(M.lipY + 0.004, M.lipY - 0.012, y) * smooth(ez - 0.02, ez + 0.01, z), bw = 0.007 + 0.016 * smooth(ez - 0.02, ez + 0.03, z), blaze = smooth(bw + 0.006, bw, Math.abs(x - cx)) * smooth(hj[2] - 0.005, hj[2] + 0.025, z) * smooth(ey - 0.01, ey + 0.004, y);
    wh += head * clamp(muz + blaze, 0, 1);
    col.lerp(cWhite, clamp(wh, 0, 1));
    col.multiplyScalar(0.9 + 0.12 * smooth(-0.9, 0.5, ny));
    const fn = A[o + 3 + nbn], fm = A[o + 4 + nbn]; if (head > 0.5) { const nd2 = Math.hypot((x - noseC[0]) / 0.03, (y - noseC[1] - 0.002) / 0.019, (z - noseC[2] - 0.004) / 0.024); if (nd2 < 1.3) col.lerp(cNose, smooth(1.12, 0.82, nd2)); } if (fm > 0.02) col.lerp(cMouth, clamp(fm * 2.2, 0, 1));
    colA[i * 3] = col.r; colA[i * 3 + 1] = col.g; colA[i * 3 + 2] = col.b;
  }
  function paint(p, c2) { if (p.z < D.zH) c2.lerp(cWhite, smooth(T[3][1] - 0.06, T[3][1] - 0.035, p.y)).lerp(cDark, smooth(T[1][1] + 0.03, T[1][1] - 0.02, p.y) * 0.9); }
  const cr = buildCreature({ voxel: 0.006, k: 0.02, skinSoft: 0.017, colorSoft: 0.007, bones, prims, paint, merge: { pos, nor, col: colA, si, sw, idx: I } });
  const nm = M.collarC, nd = new THREE.Vector3(...M.neckDir), collarR = M.collarR + 0.003;
  const tint = (g, hex) => { const c3 = new THREE.Color(hex), n3 = g.attributes.position.count, ca = new Float32Array(n3 * 3); for (let i = 0; i < n3; i++) { ca[i * 3] = c3.r; ca[i * 3 + 1] = c3.g; ca[i * 3 + 2] = c3.b; } g.setAttribute('color', new THREE.BufferAttribute(ca, 3)); return g.index ? g.toNonIndexed() : g; };
  const band = tint(new THREE.TorusGeometry(collarR, 0.0085, 10, 44).scale(1, 1, 1.5), '#4ec9b0'), tagG = tint(new THREE.CylinderGeometry(0.012, 0.012, 0.003, 14).rotateX(Math.PI / 2).translate(0, -collarR - 0.015, 0.004), '#e9c46a');
  const cg = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a1 = band.attributes[k].array, a2 = tagG.attributes[k].array, o = new Float32Array(a1.length + a2.length); o.set(a1); o.set(a2, a1.length); cg.setAttribute(k, new THREE.BufferAttribute(o, 3)); }
  return { B, D, cr, eyes: M.eyes.map((e) => [e[0], e[1], e[2], [e[3], e[4], e[5]]]), noseP: noseC, collarC: nm, collarR, neckDir: nd, collarRigid: cg };
}

function makeBlueprint(B) {
  if (B.mesh) return makeBlueprintMesh(B);
  const D = dims(B), gi = D.gi, hs = D.hs, L = D.L, hc = D.headC;
  const bones = [{ name: 'hips', pos: D.hips }, { name: 'spine', parent: 'hips', pos: D.spine }, { name: 'chest', parent: 'spine', pos: D.chest }, { name: 'neck', parent: 'chest', pos: D.neck }, { name: 'head', parent: 'neck', pos: D.headJ }];
  const prims = [];
  // 몸통 — 엉덩이 · 허리 · 가슴(가슴이 조금 더 깊다)
  prims.push({ bone: 'hips', a: [0, D.yB - 0.004, D.zH + 0.0], s: [0.1 * gi, 0.098 * gi, 0.105], color: B.base, k: 0.05 });
  prims.push({ bone: 'spine', a: [0, D.yB + 0.004, D.zH + 0.05], b: [0, D.yB + 0.004, D.zC - 0.05], r: [0.097 * gi, 0.1 * gi], color: B.base, k: 0.05 });
  prims.push({ bone: 'chest', a: [0, D.yB - 0.01, D.zC + 0.0], s: [0.104 * gi, 0.112 * gi, 0.105], color: B.base, k: 0.05 });
  prims.push({ bone: 'chest', a: [0, D.yB - 0.03, D.zC + 0.07], s: [0.07 * gi, 0.075 * gi, 0.055], color: B.white, k: 0.05 });   // 앞가슴
  // 목 · 머리 · 주둥이(윗부분만 — 아래턱은 따로 달아 입이 벌어진다)
  prims.push({ bone: 'neck', a: [0, D.neck[1] - 0.012, D.neck[2] - 0.012], b: [0, D.headJ[1] - 0.012, D.headJ[2] - 0.006], r: [0.078 * gi, 0.064 * gi], color: B.base, k: 0.05 });
  prims.push({ bone: 'head', a: hc, s: [0.087 * hs, 0.08 * hs, 0.09 * hs], color: B.base, k: 0.03 });
  prims.push({ bone: 'head', a: [0, hc[1] - 0.012 * hs, hc[2] + 0.05 * hs], s: [0.07 * hs, 0.05 * hs, 0.05 * hs], color: B.base, k: 0.03 });   // 볼 · 눈두덩
  prims.push({ bone: 'head', a: [0, D.muz[1] + 0.004, D.muz[2] - 0.035 * hs], b: [0, D.muz[1], D.muz[2] + 0.012 * hs], r: [0.046 * hs, 0.037 * hs], color: B.white, k: 0.03 });
  if (B.fluff) {
    prims.push({ bone: 'head', a: [0, hc[1] + 0.055 * hs, hc[2] + 0.012 * hs], s: [0.07 * hs, 0.045 * hs, 0.07 * hs], color: B.white, k: 0.03 });
    [1, -1].forEach((sx) => prims.push({ bone: 'head', a: [sx * 0.04 * hs, D.muz[1] - 0.014 * hs, D.muz[2] - 0.012 * hs], s: [0.034 * hs, 0.036 * hs, 0.04 * hs], color: B.white, k: 0.025 }));
    prims.push({ bone: 'neck', a: [0, D.neck[1] - 0.03, D.neck[2] + 0.02], s: [0.092 * gi, 0.075, 0.075], color: B.white, k: 0.04 });
  }
  // 귀
  [1, -1].forEach((sx) => {
    const s = sx > 0 ? 'L' : 'R';
    if (B.ear === 'drop') {
      const er = [sx * 0.074 * hs, hc[1] + 0.045 * hs, hc[2] - 0.022 * hs], em = [sx * 0.098 * hs, hc[1] - 0.025 * hs, hc[2] - 0.016 * hs];
      bones.push({ name: 'ear' + s, parent: 'head', pos: er }, { name: 'ear2' + s, parent: 'ear' + s, pos: em });
      prims.push({ bone: 'ear' + s, a: [sx * 0.09 * hs, hc[1] + 0.008 * hs, hc[2] - 0.02 * hs], s: [0.016, 0.05 * hs, 0.042 * hs], rot: [0.1, 0, sx * 0.22], color: B.ear2, k: 0.016, w: 1.4 });
      prims.push({ bone: 'ear2' + s, a: [sx * 0.103 * hs, hc[1] - 0.062 * hs, hc[2] - 0.008 * hs], s: [0.015, 0.052 * hs, 0.047 * hs], rot: [0.05, 0, sx * 0.08], color: B.ear2, k: 0.016, w: 1.6 });
    } else {
      const er = [sx * 0.05 * hs, hc[1] + 0.06 * hs, hc[2] - 0.02 * hs], em = [sx * 0.062 * hs, hc[1] + 0.105 * hs, hc[2] - 0.022 * hs];
      bones.push({ name: 'ear' + s, parent: 'head', pos: er }, { name: 'ear2' + s, parent: 'ear' + s, pos: em });
      prims.push({ bone: 'ear' + s, a: [sx * 0.052 * hs, hc[1] + 0.085 * hs, hc[2] - 0.02 * hs], s: [0.034 * hs * (B.earS || 1), 0.045 * hs * (B.earS || 1), 0.018], rot: [-0.12, 0, -sx * 0.22], color: B.ear2, k: 0.014, w: 1.4 });
      prims.push({ bone: 'ear2' + s, a: [sx * 0.064 * hs, hc[1] + 0.118 * hs, hc[2] - 0.023 * hs], b: [sx * (0.064 + 0.01 * (B.earS || 1)) * hs, hc[1] + (0.118 + 0.034 * (B.earS || 1)) * hs, hc[2] - 0.026 * hs], r: [0.02 * (B.earS || 1), 0.007], color: B.ear2, k: 0.014, w: 1.6 });
    }
  });
  // 꼬리
  const T = D.tail, tr = B.tail === 'plume' ? [0.04, 0.05, 0.05, 0.036] : B.tail === 'curl' ? [0.036, 0.042, 0.042, 0.032] : B.tail === 'stub' ? [0.03, 0.026, 0.022, 0.016] : [0.03, 0.024, 0.019, 0.012];
  for (let i = 0; i < 3; i++) { bones.push({ name: 'tail' + (i + 1), parent: i ? 'tail' + i : 'hips', pos: T[i] }); prims.push({ bone: 'tail' + (i + 1), a: T[i], b: T[i + 1], r: [tr[i], tr[i + 1]], color: B.base, k: 0.022, w: 1.3 }); }
  // 다리
  LEGS.forEach((n) => {
    const g = D.leg[n], j = g.j, sx = g.sx;
    if (n[0] === 'F') {
      bones.push({ name: 'u' + n, parent: 'chest', pos: j[0] }, { name: 'l' + n, parent: 'u' + n, pos: j[1] }, { name: 'p' + n, parent: 'l' + n, pos: j[2] });
      prims.push({ bone: 'u' + n, a: [j[0][0], j[0][1] + 0.01, j[0][2]], b: j[1], r: [0.05 * gi, 0.038 * gi], color: B.redLegs ? B.base : B.white, k: 0.04 });
      prims.push({ bone: 'l' + n, a: j[1], b: j[2], r: [0.037 * gi, 0.032 * gi], color: B.redLegs ? B.base : B.white, k: 0.025 });
      prims.push({ bone: 'p' + n, a: g.paw, s: [0.04 * gi, 0.028, 0.052], color: B.white, k: 0.02, w: 1.3 });
    } else {
      bones.push({ name: 'u' + n, parent: 'hips', pos: j[0] }, { name: 'l' + n, parent: 'u' + n, pos: j[1] }, { name: 'm' + n, parent: 'l' + n, pos: j[2] }, { name: 'p' + n, parent: 'm' + n, pos: j[3] });
      prims.push({ bone: 'u' + n, a: [j[0][0] - sx * 0.006, j[0][1] + 0.012, j[0][2] + 0.01], b: j[1], r: [0.07 * gi, 0.046 * gi], color: B.base, k: 0.045 });
      prims.push({ bone: 'l' + n, a: j[1], b: j[2], r: [0.042 * gi, 0.031 * gi], color: B.redLegs ? B.base : B.white, k: 0.025 });
      prims.push({ bone: 'm' + n, a: j[2], b: j[3], r: [0.03 * gi, 0.029 * gi], color: B.white, k: 0.02 });
      prims.push({ bone: 'p' + n, a: g.paw, s: [0.039 * gi, 0.028, 0.05], color: B.white, k: 0.02, w: 1.3 });
    }
  });

  // 무늬 — 쉬는 자세 좌표로 부드럽게 칠한다
  const cDark = new THREE.Color(B.dark), cWhite = new THREE.Color(B.white), cBase = new THREE.Color(B.base), tmp = new THREE.Color();
  function paint(p, col, n) {
    const x = Math.abs(p.x), y = p.y, z = p.z, inHead = smooth(D.zC + 0.085, D.zC + 0.115, z) * smooth(D.yB + 0.06, D.yB + 0.1, y), body = 1 - inHead;
    const tailZone = smooth(D.zH - 0.1, D.zH - 0.125, z) * smooth(D.yB + 0.03, D.yB + 0.06, y);
    if (B.saddle) {   // 등의 검정 안장 — 어깨 뒤부터 꼬리 밑동까지, 옆구리로 흘러내린다
      const s = smooth(D.yB - 0.03, D.yB + 0.03, y - x * 0.18) * smooth(D.zC + 0.02, D.zC - 0.08, z) * body;
      col.lerp(cDark, clamp(s, 0, 1) * 0.96);
      col.lerp(cDark, tailZone * smooth(D.tail[3][1] - 0.075, D.tail[3][1] - 0.11, y) * 0.9);
    }
    if (B.socks) {   // 배 · 다리 아래쪽은 흰색
      const belly = smooth(-0.25, -0.75, n.y) * smooth(D.yB - 0.03, D.yB - 0.075, y) * body;
      col.lerp(cWhite, belly * B.socks);
      const bib = smooth(D.zC + 0.02, D.zC + 0.075, z) * smooth(D.yB + 0.07, D.yB + 0.01, y) * smooth(0.075, 0.03, x) * (1 - smooth(D.zC + 0.12, D.zC + 0.14, z) * smooth(D.yB + 0.03, D.yB + 0.06, y));
      col.lerp(cWhite, clamp(bib, 0, 1) * B.socks);
    }
    if (B.blaze) {   // 이마의 흰 줄 — 주둥이 쪽으로 넓어진다
      const w = 0.006 + 0.022 * smooth(hc[2] + 0.03 * hs, hc[2] + 0.1 * hs, z), m = smooth(w + 0.01, w, x) * smooth(hc[2] - 0.025 * hs, hc[2] + 0.02 * hs, z) * smooth(hc[1] - 0.03, hc[1], y) * inHead;
      col.lerp(cWhite, m * B.blaze);
    }
    if (B.tail === 'flag') col.lerp(cWhite, tailZone * smooth(D.tail[3][1] - 0.08, D.tail[3][1] - 0.045, y));
    if (B === BREEDS.shiba) { const ch = inHead * smooth(hc[1] + 0.005, hc[1] - 0.03, y) * smooth(hc[2] - 0.01, hc[2] + 0.04, z); col.lerp(cWhite, ch * 0.85); col.lerp(cWhite, tailZone * smooth(0, 1, n.z * 0.5 + 0.5) * 0.5); }
    if (B === BREEDS.corgi) { const rump = smooth(D.zH - 0.03, D.zH - 0.1, z) * smooth(D.yB + 0.03, D.yB - 0.04, y); col.lerp(cWhite, rump * 0.75); }
    // 아래를 보는 면은 살짝 어둡게(배 밑 그늘) · 위는 살짝 밝게
    col.multiplyScalar(0.9 + 0.12 * smooth(-0.9, 0.5, n.y));
  }
  const cr = buildCreature({ voxel: 0.008, k: 0.03, skinSoft: 0.017, colorSoft: 0.007, bones, prims, paint });
  // 눈·코 자리는 몸 겉에 딱 붙인다(안에서 밖으로 걸어 나가 겉을 찾는다)
  function surf(o, d) { const l = Math.hypot(d[0], d[1], d[2]), u = [d[0] / l, d[1] / l, d[2] / l]; let t = 0; while (t < 0.4 && cr.sdf(o[0] + u[0] * t, o[1] + u[1] * t, o[2] + u[2] * t) < 0) t += 0.001; return [o[0] + u[0] * t, o[1] + u[1] * t, o[2] + u[2] * t, u]; }
  const eyes = [1, -1].map((sx) => surf([sx * 0.02 * hs, hc[1] + 0.016 * hs, hc[2] + 0.02 * hs], [sx * 0.47, 0.16, 0.87]));
  const noseP = surf([0, D.muz[1] + 0.012, D.muz[2] - 0.01], [0, 0.25, 1]);
  const nm = [D.neck[0], lerp(D.neck[1], D.headJ[1], 0.5) - 0.012, lerp(D.neck[2], D.headJ[2], 0.5) - 0.01], nd = new THREE.Vector3(0, D.headJ[1] - D.neck[1], D.headJ[2] - D.neck[2]).normalize();
  const up = new THREE.Vector3(0, nd.z, -nd.y), rr = [[1, 0, 0], [up.x, up.y, up.z], [-up.x, -up.y, -up.z]].map((d) => { const s = surf(nm, d); return Math.hypot(s[0] - nm[0], s[1] - nm[1], s[2] - nm[2]); });
  const collarR = Math.max(rr[0], (rr[1] + rr[2]) / 2) + 0.004, tilt = -Math.atan2(nd.y, nd.z), m4 = new THREE.Matrix4().compose(new THREE.Vector3(...nm), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)), new THREE.Vector3(1, 1, 1));
  const band = new THREE.TorusGeometry(collarR, 0.0085, 10, 40).scale(1, 1, 1.7), tagG = new THREE.CylinderGeometry(0.012, 0.012, 0.003, 14).rotateX(Math.PI / 2).translate(0, -collarR - 0.015, 0.004);
  const cg = skinLike(cr.geometry, [[band, '#4ec9b0'], [tagG, '#e9c46a']], m4);
  return { B, D, cr, eyes, noseP, collarC: nm, collarR, neckDir: nd, collarGeo: cg };
}

// 따로 만든 도형(목걸이 등)을 몸과 같은 뼈 무게로 묶는다 — 꼭짓점마다 가장 가까운 몸 꼭짓점을 찾아 그 무게를 베낀다
function skinLike(body, parts, m4) {
  const bp = body.attributes.position.array, bi = body.attributes.skinIndex.array, bw = body.attributes.skinWeight.array, nb = bp.length / 3, P = [], N = [], C = [], SI = [], SW = [], I = [], col = new THREE.Color(); let vo = 0;
  parts.forEach(([g, color]) => {
    g.applyMatrix4(m4); col.set(color); const gp = g.attributes.position.array, gn = g.attributes.normal.array, n = gp.length / 3;
    for (let i = 0; i < n; i++) {
      const x = gp[i * 3], y = gp[i * 3 + 1], z = gp[i * 3 + 2]; let best = 0, bd = 1e9;
      for (let j = 0; j < nb; j++) { const dx = bp[j * 3] - x, dy = bp[j * 3 + 1] - y, dz = bp[j * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; best = j; } }
      P.push(x, y, z); N.push(gn[i * 3], gn[i * 3 + 1], gn[i * 3 + 2]); C.push(col.r, col.g, col.b); for (let k = 0; k < 4; k++) { SI.push(bi[best * 4 + k]); SW.push(bw[best * 4 + k]); }
    }
    for (let i = 0; i < g.index.count; i++) I.push(g.index.array[i] + vo); vo += n;
  });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  out.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); out.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); out.setIndex(I); return out;
}

// 털 재질 — 꼭짓점 색 + 가장자리가 살짝 밝아지는 솜털 느낌(빛 · 그림자 · 안개는 그대로)
function furMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float furRim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);\n outgoingLight += diffuseColor.rgb * furRim * 0.34;\n#include <opaque_fragment>'); };
  return m;
}

// 프레임마다 새로 만들지 않도록 미리 잡아 둔 것들
const X = new THREE.Vector3(1, 0, 0), Yv = new THREE.Vector3(0, 1, 0), Zv = new THREE.Vector3(0, 0, 1);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), vK = new THREE.Vector3(), vE = new THREE.Vector3(), vH = new THREE.Vector3(), vT = new THREE.Vector3(), vA = new THREE.Vector3(), vM = new THREE.Vector3();
const qH = new THREE.Quaternion(), qS = new THREE.Quaternion(), qC = new THREE.Quaternion(), qN = new THREE.Quaternion(), qI = new THREE.Quaternion(), qU = new THREE.Quaternion(), qL = new THREE.Quaternion(), qM = new THREE.Quaternion(), qP = new THREE.Quaternion();
const pS = new THREE.Vector3(), pC = new THREE.Vector3(), pN = new THREE.Vector3(), pHd = new THREE.Vector3();
const POSE = {   // 자세마다 어디를 얼마나 — hip·chest: 높이(m, 다리 길이에 곱함), neck·headP: 고개 숙임(rad, +가 아래), ff·hf: 앞·뒷발을 앞으로, hx·fx: 발을 옆으로, meta: 뒷발목을 눕힘, tail: 꼬리 들기
  stand: {}, sniff: { hip: -0.006, chest: -0.085, neck: 0.95, headP: 0.14, tail: 0.1, spine: 0.05 },
  sit: { hip: -0.196, chest: 0.012, hf: 0.118, hx: 0.022, meta: 1, neck: 0.05, tail: -0.5, kneeOut: 1 },
  lie: { hip: -0.215, chest: -0.2, ff: 0.15, hf: 0.14, hx: 0.035, fx: 0.01, meta: 1, neck: -0.25, tail: -1.1, kneeOut: 1, elbowDown: 1 },
  pee: { roll: 0.2, lift: 1, tail: 0.15, neck: 0.1 }, poop: { hip: -0.1, chest: 0.0, spine: 0.5, hf: 0.07, hx: 0.02, tail: 0.55, meta: 0.35, neck: 0.25 },
  bow: { hip: 0.012, chest: -0.185, ff: 0.1, fx: 0.012, neck: -0.3, headP: -0.08, tail: 0.3, elbowDown: 0.7 }
};
POSE.beg = POSE.sit;
// 기분 — 얼굴(눈꺼풀·입·혀)과 몸(귀·꼬리·목·앞발)을 같이 바꾼다. 뒤에서도 읽히게 꼬리·귀·엉덩이가 먼저 말한다.
// lid: 윗눈꺼풀 열림(0 감음~1 활짝), squint: 아랫눈꺼풀 올림, brow: 눈매(+ 처진 눈, - 치켜뜬 눈), jaw·tongue: 입 벌림·혀, earUp·earBack: 귀 들기·젖히기,
// tail: 꼬리 들기(- 내림), wagMin: 저절로 흔드는 만큼, stiff: 꼬리 굳힘, neck·headP: 고개(+ 숙임), tilt: 갸웃, paw: 앞발 들기, bounce: 들썩임
const MOOD = {
  happy: { lid: 0.86, squint: 0.4, jaw: 0.13, tongue: 0.4, tail: 0.1, wagMin: 0.3 },
  excited: { lid: 1, squint: 0.5, jaw: 0.3, tongue: 0.75, earUp: 0.25, tail: 0.25, wagMin: 1, neck: -0.1, bounce: 1 },
  alert: { lid: 1, brow: -0.3, earUp: 0.6, earBack: -0.32, tail: 0.3, stiff: 1, neck: -0.22, paw: 1 },
  curious: { lid: 1, brow: 0.12, earUp: 0.35, tail: 0.05, wagMin: 0.12, tilt: 0.42, neck: -0.08 },
  tired: { lid: 0.5, brow: 0.3, jaw: 0.24, tongue: 1, earUp: -0.12, earBack: 0.15, tail: -1.5, neck: 0.28, headP: 0.1 },
  beg: { lid: 0.9, brow: 0.8, earUp: -0.1, earBack: 0.35, tail: -0.8, wagMin: 0.4, neck: 0.1, headP: -0.25 }
};
const MKEYS = ['lid', 'squint', 'brow', 'jaw', 'tongue', 'earUp', 'earBack', 'tail', 'wagMin', 'stiff', 'neck', 'headP', 'tilt', 'paw', 'bounce'];
const PKEYS = ['hip', 'chest', 'neck', 'headP', 'ff', 'hf', 'hx', 'fx', 'meta', 'tail', 'spine', 'roll', 'lift', 'kneeOut', 'elbowDown'];

function makeDog(bp, B, kit, opts) {
  const D = bp.D, L = D.L, c = bp.cr.spawn(kit.fur), bn = c.bones, group = new THREE.Group(), rig = new THREE.Group(), sc = B.scale * (opts.scale || 1);
  rig.scale.setScalar(sc); group.add(rig); rig.add(c.mesh);
  ['hips', 'spine', 'chest', 'neck', 'head'].forEach((k) => { bn[k].rotation.order = 'YXZ'; });
  const rnd = rng(opts.seed || 7), hj = D.headJ, hs = D.hs;
  // 눈(반짝임까지) · 코 · 아래턱 · 혀 · 목걸이 — 머리·목 뼈에 붙인다
  const eyes = bp.eyes.map((e, i) => {
    const g = new THREE.Group(), r = (D.mesh ? 0.0185 : 0.021) * hs, sink = D.mesh ? 0.8 : 0.62; g.userData.r = r; g.position.set(e[0] - e[3][0] * r * sink - hj[0], e[1] - e[3][1] * r * sink - hj[1], e[2] - e[3][2] * r * sink - hj[2]);
    const ball = new THREE.Mesh(kit.sphere, kit.eye); ball.scale.set(r, r * 1.08, r); g.add(ball);
    const hl = new THREE.Mesh(kit.sphere, kit.glint); hl.scale.setScalar(r * 0.24); hl.position.set(e[3][0] * r * 0.62 + (i ? 0.3 : -0.1) * r, e[3][1] * r * 0.6 + r * 0.42, e[3][2] * r * 0.8); g.add(hl);
    const hl2 = new THREE.Mesh(kit.sphere, kit.glint); hl2.scale.setScalar(r * 0.11); hl2.position.set(e[3][0] * r * 0.7 + (i ? -0.25 : 0.4) * r, e[3][1] * r * 0.6 - r * 0.25, e[3][2] * r * 0.85); g.add(hl2);
    g.userData.glints = [hl, hl2]; bn.head.add(g); return g;
  });
  // 눈꺼풀 — 눈알을 덮는 반구 둘(위·아래). 위 것을 내리면 졸린 눈, 기울이면 처진 눈·치켜뜬 눈, 아래 것을 올리면 웃는 눈
  const lidMat = bp.lidMat || (bp.lidMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(B.lid || B.base).multiplyScalar(B.fluff ? 0.93 : 0.84) }));
  const lids = bp.eyes.map((e, i) => {
    const n = new THREE.Vector3(e[3][0], e[3][1], e[3][2]).normalize(), a = new THREE.Vector3().crossVectors(n, Yv).normalize(), q0 = new THREE.Quaternion().setFromUnitVectors(Yv, n), r = eyes[i].userData.r * 1.13;
    const up = new THREE.Mesh(kit.lid, lidMat), lo = new THREE.Mesh(kit.lid, lidMat); up.scale.setScalar(r); lo.scale.setScalar(r * 0.99); eyes[i].add(up, lo); return { n, a, q0, up, lo, sx: i ? -1 : 1 };
  });
  const nose = new THREE.Mesh(kit.sphere, kit.nose); nose.visible = !D.mesh; nose.scale.set(0.02 * hs, 0.015 * hs, 0.015 * hs); nose.position.set(bp.noseP[0] - hj[0], bp.noseP[1] - hj[1] - 0.002, bp.noseP[2] - hj[2] - 0.004); bn.head.add(nose);
  const mouth = new THREE.Mesh(kit.sphere, kit.mouth); mouth.visible = !D.mesh; mouth.scale.set(0.03 * hs, 0.008, 0.04 * hs); mouth.position.set(0, D.muz[1] - 0.026 * hs - hj[1], D.muz[2] - 0.02 * hs - hj[2]); bn.head.add(mouth);
  const jaw = D.mesh ? bn.jaw : new THREE.Group(); if (!D.mesh) { jaw.position.set(0, D.muz[1] - 0.024 * hs - hj[1], D.muz[2] - 0.062 * hs - hj[2]); bn.head.add(jaw); }
  const jawM = new THREE.Mesh(kit.sphere, kit.jaw); jawM.scale.set(0.034 * hs, 0.017 * hs, 0.046 * hs); jawM.position.set(0, -0.006, 0.04 * hs); jawM.castShadow = true; jawM.visible = !D.mesh; jaw.add(jawM);
  const tongue = new THREE.Mesh(kit.sphere, kit.tongue); tongue.scale.set(0.02 * hs, 0.005, 0.032 * hs); tongue.position.set(0, 0.008, 0.05 * hs); jaw.add(tongue);
  const ring = new THREE.Group(); ring.position.set(bp.collarC[0] - D.neck[0], bp.collarC[1] - D.neck[1], bp.collarC[2] - D.neck[2]); ring.rotation.x = -Math.atan2(bp.neckDir.y, bp.neckDir.z); bn.neck.add(ring);
  if (bp.collarRigid) { const band = new THREE.Mesh(bp.collarRigid, kit.collar); band.castShadow = true; ring.add(band); }
  else { const band = new THREE.SkinnedMesh(bp.collarGeo, kit.collar); band.bind(c.mesh.skeleton, c.mesh.bindMatrix); band.frustumCulled = false; band.castShadow = true; rig.add(band); }
  const collar = new THREE.Object3D(); collar.position.set(0, bp.collarR + 0.006, 0); ring.add(collar);

  // 다리마다 쉬는 자세의 마디 방향·길이
  const legs = LEGS.map((n, i) => {
    const g = D.leg[n], j = g.j, front = n[0] === 'F', o = { n, i, front, sx: g.sx, u: bn['u' + n], l: bn['l' + n], m: bn['m' + n], p: bn['p' + n], wasSwing: false, lift: 0 };
    o.dU = new THREE.Vector3(j[1][0] - j[0][0], j[1][1] - j[0][1], j[1][2] - j[0][2]); o.l1 = o.dU.length(); o.dU.normalize();
    o.dL = new THREE.Vector3(j[2][0] - j[1][0], j[2][1] - j[1][1], j[2][2] - j[1][2]); o.l2 = o.dL.length(); o.dL.normalize();
    if (!front) { o.dM = new THREE.Vector3(j[3][0] - j[2][0], j[3][1] - j[2][1], j[3][2] - j[2][2]); o.l3 = o.dM.length(); o.dM.normalize(); }
    o.rest = new THREE.Vector3().fromArray(front ? j[2] : j[3]); o.hipRest = o.u.userData.rest.clone(); return o;
  });
  const Lb = D.zC - D.zH, P = {}, tgt = {}; PKEYS.forEach((k) => { P[k] = 0; });
  const inp = { speed: 0, turn: 0, act: 'stand', look: null, wag: 0, pant: 0, mood: 'happy' };
  const E = {}; MKEYS.forEach((k) => { E[k] = MOOD.happy[k] || 0; });
  const S = { lidB: 0, t: rnd() * 10, phase: rnd(), sp: 0, turn: 0, yaw: 0, pit: 0, wag: 0, pant: 0, wagT: 0, blink: 2 + rnd() * 3, blinkT: 0, fx: null, fxT: 0, fxD: 1, earF: [0, 0], earV: [0, 0], earS: [0, 0], earSV: [0, 0], headY: 0, headYv: 0, glance: 0, glanceT: 1, peeSide: opts.peeSide || 1, tired: 0, alert: 0, jaw: 0 };
  const dog = { group, collar, nose, head: bn.head, bones: bn, mesh: c.mesh, breed: B, busy: false, footDown: null, input: inp };
  dog.set = (o) => { for (const k in o) inp[k] = o[k]; return dog; };
  dog.trigger = (name) => { const d = { shake: 1.5, bark: 0.34, sneeze: 0.5 }[name]; if (!d) return; S.fx = name; S.fxT = 0; S.fxD = d; dog.busy = true; };

  // 두 마디 역운동학 — 뿌리 H에서 목표 T까지, 무릎은 pole 쪽으로. vK(무릎)·vE(끝)를 채운다
  function ik(H, T, l1, l2, pole) {
    v1.subVectors(T, H); let d = v1.length() || 1e-6; v1.multiplyScalar(1 / d); d = clamp(d, Math.abs(l1 - l2) + 0.004, l1 + l2 - 0.0008);
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
    v2.copy(pole).addScaledVector(v1, -pole.dot(v1)); if (v2.lengthSq() < 1e-8) v2.set(0, 1, 0); v2.normalize();
    vK.copy(H).addScaledVector(v1, a).addScaledVector(v2, h); vE.copy(H).addScaledVector(v1, d);
  }

  dog.update = (dt) => {
    dt = Math.min(dt, 0.05); S.t += dt; const t = S.t;
    if (inp.peeSide) S.peeSide = inp.peeSide > 0 ? 1 : -1;
    const act = POSE[inp.act] ? inp.act : 'stand', pose = POSE[act];
    for (let i = 0; i < PKEYS.length; i++) { const k = PKEYS[i]; P[k] = damp(P[k], pose[k] || 0, k === 'lift' ? 9 : 6.5, dt); }
    S.sp = damp(S.sp, Math.max(0, inp.speed || 0) / sc, 7, dt); S.turn = damp(S.turn, inp.turn || 0, 6, dt); S.wag = damp(S.wag, inp.wag || 0, 5, dt); S.pant = damp(S.pant, inp.pant || 0, 4, dt);
    const md = MOOD[inp.mood] || MOOD.happy; for (let i = 0; i < MKEYS.length; i++) { const k = MKEYS[i]; E[k] = damp(E[k], md[k] || 0, k === 'tail' || k === 'neck' ? 3.5 : 6, dt); }
    const v = S.sp, g = smooth(0.03, 0.3, v), trot = smooth(1.15, 1.8, v), run = smooth(2.5, 3.2, v);
    // 걸음 — 발이 미끄러지지 않게 보폭과 주기를 빠르기에서 뽑는다
    const sf = lerp(lerp(0.62, 0.5, trot), 0.4, run), Smax = 0.27 * Math.pow(L, 0.75); let Tc = lerp(lerp(0.6, 0.44, trot), 0.36, run), St = v * sf * Tc; if (St > Smax) { St = Smax; Tc = St / (v * sf); }
    if (v > 0.02) S.phase = (S.phase + dt / Tc) % 1;
    const ph = S.phase, w2 = ph * Math.PI * 2, liftH = (0.032 + 0.022 * trot + 0.03 * run) * g * L;
    // 한 번 하고 끝나는 동작(털기 · 짖기 · 재채기)
    let shk = 0, shkW = 0, bark = 0, snz = 0;
    if (S.fx) { S.fxT += dt; const u = S.fxT / S.fxD; if (u >= 1) { S.fx = null; dog.busy = false; } else if (S.fx === 'shake') { shk = Math.pow(Math.sin(Math.PI * u), 0.7); shkW = S.fxT * Math.PI * 2 * 7.5; } else if (S.fx === 'bark') bark = Math.sin(Math.PI * u); else if (S.fx === 'sneeze') snz = Math.pow(Math.sin(Math.PI * u), 2); }
    // 고개 — 보고 싶은 곳, 없으면 가끔 두리번
    let ly = 0, lp = 0;
    if (inp.look) { ly = inp.look[0]; lp = inp.look[1] || 0; }
    else { S.glanceT -= dt; if (S.glanceT < 0) { S.glanceT = 1.2 + rnd() * 3.5; S.glance = g > 0.3 || act === 'sniff' ? (rnd() - 0.5) * 0.25 : (rnd() - 0.5) * 1.1; } ly = S.glance; }
    S.yaw = damp(S.yaw, clamp(ly, -2.6, 2.6), 5, dt); S.pit = damp(S.pit, clamp(lp, -0.9, 0.9), 5, dt);
    const yaw = S.yaw * (act === 'sniff' ? 0.35 : 1), wagging = Math.max(S.wag, E.wagMin, P.tail > 0.25 && act === 'bow' ? 0.9 : 0) * (1 - E.stiff);
    S.wagT += dt * (5 + wagging * 9); const wagS = Math.sin(S.wagT), breath = Math.sin(t * (1.7 + S.pant * 9));

    // 몸통 — 엉덩이·가슴 높이에서 기울기를 뽑고, 걸음에 맞춰 들썩이고 엇갈린다
    const runP = Math.sin(w2 + 0.6) * 0.11 * run, hipOff = P.hip * L + (-Math.cos(2 * w2) * (0.005 + 0.006 * trot) + Math.sin(w2) * 0.022 * run) * g + Math.abs(shk) * 0 - bark * 0.004;
    const chestOff = P.chest * L + (-Math.cos(2 * w2 + 1.3) * (0.004 + 0.005 * trot) - Math.sin(w2) * 0.018 * run) * g + bark * 0.012 + breath * 0.0015 + Math.abs(Math.sin(t * 8.5)) * 0.013 * E.bounce * (1 - g) * (act === 'stand' ? 1 : 0.3);
    const pitch = Math.asin(clamp((hipOff - chestOff) / Lb, -0.95, 0.95)) + runP;
    bn.hips.position.set(Math.sin(w2) * 0.007 * g * (1 - run) + wagS * wagging * 0.006, D.hips[1] + hipOff, D.hips[2] + (P.hf > 0.05 ? -P.meta * 0.01 : 0));
    bn.hips.rotation.set(pitch, Math.sin(w2) * 0.07 * g * (1 - run) - S.turn * 0.07 + yaw * 0.04 + wagS * wagging * 0.075, Math.cos(w2) * 0.045 * g * (1 - run) + P.roll * S.peeSide + Math.sin(shkW - 2.4) * 0.22 * shk - S.turn * 0.03);
    bn.spine.rotation.set(P.spine - pitch * 0.12 - Math.cos(w2 + 0.6) * 0.12 * run, yaw * 0.11 + S.turn * 0.07 - Math.sin(w2) * 0.05 * g * (1 - run), Math.sin(shkW - 1.6) * 0.3 * shk - P.roll * S.peeSide * 0.5);
    bn.chest.rotation.set(-pitch * 0.3 - P.spine * 0.55, yaw * 0.13 + S.turn * 0.08 - Math.sin(w2) * 0.06 * g * (1 - run), -Math.cos(w2) * 0.05 * g * (1 - run) + Math.sin(shkW - 0.8) * 0.3 * shk - P.roll * S.peeSide * 0.4);
    const cs = 1 + breath * (0.008 + S.pant * 0.014); bn.chest.scale.set(cs, cs, 1);
    const nod = Math.sin(2 * w2 + 0.9) * 0.035 * g + Math.sin(t * 1.1) * 0.012, sniffW = act === 'sniff' ? 1 : 0, lookUp = (1 - Math.cos(yaw * 1.02)) * pitch * 0.32;   // 몸이 기운 채 돌아보면 고개가 처진다 — 그만큼 든다
    bn.neck.rotation.set(P.neck + lookUp - pitch * 0.48 - P.spine * 0.3 - S.pit * 0.5 + nod + E.neck - bark * 0.22 + snz * 0.35 + run * 0.25 + trot * 0.08, yaw * 0.36 + Math.sin(t * 7.3) * 0.1 * sniffW * (P.neck > 0.6 ? 1 : 0), Math.sin(shkW - 0.3) * 0.3 * shk);
    bn.head.rotation.set(P.headP + E.headP + lookUp - S.pit * 0.5 - nod * 0.6 + snz * 0.45 - bark * 0.12 - pitch * 0.08 - run * 0.2, yaw * 0.38 + Math.sin(t * 7.3 + 0.7) * 0.12 * sniffW * (P.neck > 0.6 ? 1 : 0), Math.sin(shkW) * 0.55 * shk + Math.sin(t * 0.7) * 0.03 + yaw * 0.06 + E.tilt);
    // 몸 기준 자리·방향을 손으로 따라간다(다리 뿌리 자리를 알아야 발을 놓는다)
    qH.copy(bn.hips.quaternion); pS.copy(bn.spine.userData.rest).applyQuaternion(qH).add(bn.hips.position); qS.copy(qH).multiply(bn.spine.quaternion);
    pC.copy(bn.chest.userData.rest).applyQuaternion(qS).add(pS); qC.copy(qS).multiply(bn.chest.quaternion);
    pN.copy(bn.neck.userData.rest).applyQuaternion(qC).add(pC); qN.copy(qC).multiply(bn.neck.quaternion); pHd.copy(bn.head.userData.rest).applyQuaternion(qN).add(pN);
    const hv = (pHd.y - S.headY) / dt; S.headYv = damp(S.headYv, Math.abs(hv) < 5 ? hv : 0, 20, dt); S.headY = pHd.y;

    // 다리 — 발 목표점을 놓고 마디를 푼다
    for (let i = 0; i < 4; i++) {
      const lg = legs[i], front = lg.front, off = front ? (lg.sx > 0 ? lerp(lerp(0.25, 0.5, trot), 0.5, run) : lerp(lerp(0.75, 1, trot), 0.62, run)) : (lg.sx > 0 ? 0 : lerp(0.5, 0.12, run));
      const lp2 = (ph + off) % 1, swing = lp2 >= sf; let fz, fy = 0, su = 0;
      if (!swing) fz = St * (0.5 - lp2 / sf); else { su = (lp2 - sf) / (1 - sf); fz = St * (-0.5 + su * su * (3 - 2 * su)); fy = Math.sin(Math.PI * su) * liftH; }
      if (lg.wasSwing && !swing && g > 0.3 && dog.footDown) dog.footDown(i); lg.wasSwing = swing;
      vT.copy(lg.rest); vT.z += fz + (front ? P.ff : P.hf * L) ; vT.x += lg.sx * (front ? P.fx : P.hx) - S.turn * 0.012 * (front ? 1 : -1) * g; vT.y += fy;
      const pawUp = front && lg.sx > 0 ? E.paw * (1 - g) * (act === 'stand' ? 1 : 0) : 0; if (pawUp > 0.001) { vT.y += 0.075 * L * pawUp; vT.z += 0.035 * pawUp; }
      if (front) {
        vH.copy(lg.hipRest).applyQuaternion(qC).add(pC);
        v3.set(lg.sx * 0.12, -0.9 * P.elbowDown, -1); ik(vH, vT, lg.l1, lg.l2, v3);
        v4.subVectors(vK, vH).normalize(); qU.setFromUnitVectors(lg.dU, v4); qI.copy(qC).invert(); lg.u.quaternion.copy(qI).multiply(qU);
        v4.subVectors(vE, vK).normalize(); qL.setFromUnitVectors(lg.dL, v4); qI.copy(qU).invert(); lg.l.quaternion.copy(qI).multiply(qL);
        qP.setFromAxisAngle(X, Math.sin(Math.PI * su) * 0.9 * g * (swing ? 1 : 0) + pawUp * 1.0); qI.copy(qL).invert(); lg.p.quaternion.copy(qI).multiply(qP);
      } else {
        const lift = P.lift * (lg.sx === S.peeSide ? 1 : 0);
        if (lift > 0.001) { vT.x += lg.sx * 0.13 * lift; vT.y += 0.17 * L * lift; vT.z += 0.03 * lift; }
        // 발목(뒷발 허리)은 발 위·뒤 — 앉으면 바닥에 눕는다
        const mf = clamp(P.meta, 0, 1), sw = Math.sin(Math.PI * su) * (swing ? 1 : 0) * g;
        vM.set(lg.dM.x, lerp(lg.dM.y, -0.12, mf) , lerp(lg.dM.z, 0.99, mf) + sw * 0.5 - lift * 0.3).normalize(); if (lift > 0.001) { vM.x += lg.sx * 0.5 * lift; vM.normalize(); }
        vA.copy(vT).addScaledVector(vM, -lg.l3);
        vH.copy(lg.hipRest).applyQuaternion(qH).add(bn.hips.position);
        v3.set(lg.sx * (0.1 + 0.9 * P.kneeOut + 0.8 * lift), 0.5 * P.kneeOut + lift, 1); ik(vH, vA, lg.l1, lg.l2, v3);
        v4.subVectors(vK, vH).normalize(); qU.setFromUnitVectors(lg.dU, v4); qI.copy(qH).invert(); lg.u.quaternion.copy(qI).multiply(qU);
        v4.subVectors(vE, vK).normalize(); qL.setFromUnitVectors(lg.dL, v4); qI.copy(qU).invert(); lg.l.quaternion.copy(qI).multiply(qL);
        qM.setFromUnitVectors(lg.dM, vM); qI.copy(qL).invert(); lg.m.quaternion.copy(qI).multiply(qM);
        qP.setFromAxisAngle(X, sw * 0.7 + lift * 0.6); qI.copy(qM).invert(); lg.p.quaternion.copy(qI).multiply(qP);
      }
    }

    // 꼬리 — 기분에 따라 들고, 밑동부터 끝으로 번지며 흔든다
    const tl = P.tail + E.tail * (P.tail < -0.3 ? 0.3 : 1) + trot * 0.1 + Math.sin(t * 31) * 0.02 * E.stiff, amp = (0.12 + wagging * 0.62) * (B.tail === 'stub' ? 1.6 : 1), tw = (B.tail === 'curl' || B.tail === 'plume') ? 0.45 : 1;
    bn.tail1.rotation.set(tl * tw - pitch * 0.5 + Math.sin(2 * w2) * 0.05 * g, 0, wagS * amp * tw + Math.sin(shkW - 2.8) * 0.5 * shk);
    bn.tail2.rotation.set(tl * 0.25 * tw, 0, Math.sin(S.wagT - 0.7) * amp * 0.75 * tw); bn.tail3.rotation.set(tl * 0.15 * tw, 0, Math.sin(S.wagT - 1.4) * amp * 0.7 * tw);
    // 귀 — 머리가 움직이면 한 박자 늦게 따라온다
    for (let e = 0; e < 2; e++) {
      const sx = e ? -1 : 1, drop = B.ear === 'drop', tf = clamp(-S.headYv * 0.5, -0.1, 0.75) * (drop ? 1 : 0.15) + Math.abs(Math.sin(shkW + e * 1.2)) * shk * (drop ? 1.3 : 0.3) + run * 0.35 * (drop ? 1 : 0) + E.earUp * (drop ? 0.3 : 0.12) + (Math.sin(t * 0.9 + e * 2) > 0.985 ? 0.3 : 0);
      S.earV[e] += ((tf - S.earF[e]) * 140 - S.earV[e] * 11) * dt; S.earF[e] += S.earV[e] * dt;
      const ts = (v > 0.1 ? Math.sin(2 * w2 + e) * 0.07 * g : 0) + run * 0.5 * (drop ? 1 : 0.2); S.earSV[e] += ((ts - S.earS[e]) * 90 - S.earSV[e] * 9) * dt; S.earS[e] += S.earSV[e] * dt;
      const eb = bn['ear' + (e ? 'R' : 'L')], e2 = bn['ear2' + (e ? 'R' : 'L')], f = clamp(S.earF[e], -0.25, 1.4);
      if (drop) eb.position.y = eb.userData.rest.y + 0.014 * E.earUp;
      eb.rotation.set(S.earS[e] * 0.5 + E.earBack * (drop ? 1 : 0.45), 0, sx * (f * 0.55 - (drop ? 0 : E.earBack * 0.5))); e2.rotation.set(S.earS[e] * 0.7, 0, sx * f * 0.75);
    }
    // 입 · 혀 · 눈
    const jw = Math.max(S.pant * 0.3, E.jaw * (act === 'sniff' ? 0.2 : 1)) + (S.pant + E.tongue * 0.5) * Math.sin(t * 34) * 0.03 + bark * 0.55 + snz * 0.1; S.jaw = damp(S.jaw, jw, 30, dt); jaw.rotation.x = S.jaw;
    const tg = clamp(Math.max(S.pant * 1.2, E.tongue * (act === 'sniff' ? 0 : 1)), 0, 1); tongue.visible = S.jaw > 0.04; tongue.position.z = (0.046 + 0.03 * tg) * hs; tongue.rotation.x = 0.1 + tg * (0.35 + Math.sin(t * 34 + 1) * 0.06); tongue.position.y = 0.008 - tg * 0.006;
    S.blink -= dt; if (S.blink < 0) { S.blink = 1.8 + rnd() * 4; S.blinkT = 0.14; } if (S.blinkT > 0) S.blinkT -= dt;
    S.lidB = damp(S.lidB, (S.blinkT > 0 || snz > 0.2) ? 1 : 0, 45, dt);
    const open = E.lid * (1 - Math.max(S.lidB, shk * 0.85)), thU = lerp(0.55, 2.42, open), thL = lerp(2.55, 1.78, Math.max(E.squint, S.lidB * 0.6));
    for (let i = 0; i < 2; i++) { const l = lids[i]; qU.setFromAxisAngle(l.a, thU); qL.setFromAxisAngle(l.n, -E.brow * l.sx); l.up.quaternion.copy(qL).multiply(qU).multiply(l.q0); qU.setFromAxisAngle(l.a, -thL); l.lo.quaternion.copy(qU).multiply(l.q0); const gl = eyes[i].userData.glints; gl[0].visible = gl[1].visible = open > 0.45; }
  };
  dog.update(0.016);
  return dog;
}

export function createDogKit() {
  const cache = {}, sphere = new THREE.SphereGeometry(1, 20, 14), lid = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const kit = {
    fur: furMaterial(), sphere, lid,
    eye: new THREE.MeshPhongMaterial({ color: '#1a1412', specular: '#8a8a8a', shininess: 90 }), glint: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    nose: new THREE.MeshPhongMaterial({ color: '#1d1716', specular: '#777777', shininess: 60 }), jaw: new THREE.MeshLambertMaterial({ color: '#f3ebdd' }), mouth: new THREE.MeshLambertMaterial({ color: '#5a2226' }),
    tongue: new THREE.MeshLambertMaterial({ color: '#f08fa0' }), collar: new THREE.MeshLambertMaterial({ vertexColors: true })
  };
  return {
    breeds: Object.keys(BREEDS),
    spawn(breed = 'beagle', opts = {}) { const B = BREEDS[breed] || BREEDS.beagle, key = BREEDS[breed] ? breed : 'beagle', bp = cache[key] || (cache[key] = makeBlueprint(B)); return makeDog(bp, B, kit, opts); },
    info(breed = 'beagle') { const bp = cache[breed]; return bp ? { verts: bp.cr.verts, tris: bp.cr.tris } : null; }
  };
}
