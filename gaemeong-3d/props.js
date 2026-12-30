// 개멍 3D — 동네 공원 소품. 그림 파일 없이 코드로만 만든다(모서리를 굴린 상자 · 돌려 깎은 도형 · 휜 튜브 + 꼭짓점 색).
// 모든 소품: 원점은 바닥 가운데, 앞은 +Z, 단위 m. 소품 하나는 도형을 합쳐 메시 1~2개. 불 켜지는 곳만 재질이 따로다(glow).
import { THREE, rng, clamp, lerp, smooth, tint, at, mergeGeos, paintMat, noise2, fbm } from './core.js?v=10';

const MAT = paintMat();
// 밤에 main이 emissiveIntensity를 올린다 — 가로등 갓 · 집 창문(모든 소품이 같이 쓴다)
export const glow = {
  lamp: new THREE.MeshLambertMaterial({ color: '#fff3d6', emissive: '#ffc777', emissiveIntensity: 0.12 }),
  window: new THREE.MeshLambertMaterial({ color: '#a9c4d2', emissive: '#ffd08a', emissiveIntensity: 0 }),
};
const WOOD = ['#b98a5a', '#b08152', '#c1936a', '#a97c50'], WOOD_D = '#8a5f3c', IRON = '#454a4c', STONE = '#9aa0a0', CREAM = '#f3e9d6', TILE = '#5d6b7a', TERRA = '#a9584a', MINT = '#4ec9b0';
const V3 = THREE.Vector3, _col = new THREE.Color(), _up = new V3(0, 1, 0);

// ───────── 도형 도우미 ─────────
// 모서리를 굴린 상자(108세모). lite면 그냥 상자(12세모 — 얇은 널빤지용)
function rbox(w, h, d, r = 0.015, lite = false) {
  if (lite) return new THREE.BoxGeometry(w, h, d);
  r = Math.min(r, w / 2, h / 2, d / 2) * 0.98;
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], v = [0, 0, 0], c = [0, 0, 0], dv = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i);
    for (let k = 0; k < 3; k++) { const t = Math.abs(v[k]) > H[k] * 0.6 ? Math.sign(v[k]) * H[k] : Math.sign(v[k]) * (H[k] - r); c[k] = clamp(t, -(H[k] - r), H[k] - r); dv[k] = t - c[k]; }
    const l = Math.hypot(dv[0], dv[1], dv[2]) || 1;
    p.setXYZ(i, c[0] + dv[0] / l * r, c[1] + dv[1] / l * r, c[2] + dv[2] / l * r); n.setXYZ(i, dv[0] / l, dv[1] / l, dv[2] / l);
  }
  return g;
}
// 바닥이 y=0인 원기둥(위 반지름, 아래 반지름)
function cyl(rt, rb, h, seg = 10) { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1); g.translate(0, h / 2, 0); return g; }
// 두 점을 잇는 막대
function rod(a, b, r, seg = 6, r2 = r) {
  const va = new V3(...a), d = new V3(...b).sub(va), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, seg, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_up, d.clone().normalize())); g.translate(va.x + d.x / 2, va.y + d.y / 2, va.z + d.z / 2); return g;
}
// 돌려 깎기 — [[반지름, 높이], …]
function lathe(pts, seg = 14) { return new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(Math.max(q[0], 0.0001), q[1])), seg); }
// 점들을 따라가는 튜브
function tube(pts, r, seg = 12, rad = 6) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new V3(...q))), seg, r, rad, false); }
function ball(r, ws = 10, hs = 7) { return new THREE.SphereGeometry(r, ws, hs); }
// 번호 없는 도형에 번호를 붙인다(합칠 때 경고가 나지 않게)
function ix(g) { if (!g.index) { const n = g.attributes.position.count, a = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); } return g; }
// 색 입히기 — 밑색 + 위는 밝고 따뜻하게 · 아래는 어둡게 · 바닥 가까이 그늘(ao: [y0, y1]) · 잔무늬(dir: 결 방향)
function paint(geo, hex, o = {}) {
  const base = new THREE.Color(hex), ao = o.ao, grain = o.grain == null ? 0.05 : o.grain, gs = o.gs || 5, warm = o.warm == null ? 0.05 : o.warm, dir = o.dir;
  return tint(ix(geo), (x, y, z, ny) => {
    let f = 1 + 0.1 * ny; if (ao) f *= lerp(o.aoK || 0.68, 1, smooth(ao[0], ao[1], y));
    const n = dir === 'x' ? noise2(x * 1.3 + 7, (y + z) * 40) : dir === 'y' ? noise2((x + z) * 40, y * 1.3 + 3) : dir === 'z' ? noise2(z * 1.3 + 5, (x + y) * 40) : noise2(x * gs + z * gs * 0.7 + 11, y * gs + z * gs * 0.5 + 3);
    f *= 1 + (n - 0.5) * 2 * grain; _col.copy(base).multiplyScalar(f);
    if (ny > 0) { _col.r += warm * ny; _col.g += warm * 0.7 * ny; }
    if (o.fn) o.fn(_col, x, y, z, ny); return _col;
  });
}
// 합쳐서 메시 하나로
function solid(parts, mat = MAT) { const m = new THREE.Mesh(mergeGeos(parts.map(ix)), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function group(...kids) { const g = new THREE.Group(); kids.forEach((k) => k && g.add(k)); return g; }
// 글자 판(canvas) — 투명 바탕에 글자만
function label(text, w, h, color = '#4a3324') {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(32, Math.round(512 * h / w)); const g = c.getContext('2d');
  let fs = Math.round(c.height * 0.64); g.font = '800 ' + fs + 'px Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  const tw = g.measureText(text).width; if (tw > 470) { fs = Math.floor(fs * 470 / tw); g.font = '800 ' + fs + 'px Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif'; }
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, c.height / 2 + fs * 0.04);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}
// 화분(흙 화분 + 둥근 잎 + 꽃 점)
function pot(x, z, s = 1, seed = 1, flower = '#f2b8c6') {
  const R = rng(seed * 977 + 13), out = [];
  out.push(paint(at(lathe([[0, 0], [0.11, 0], [0.15, 0.22], [0.165, 0.24], [0.15, 0.26], [0, 0.25]], 10), [x, 0, z], [0, 0, 0], s), TERRA, { grain: 0.06 }));
  for (let i = 0; i < 4; i++) { const a = R() * 6.28, r = i ? 0.09 : 0; out.push(paint(at(ball(0.12 + R() * 0.05, 7, 5), [x + Math.cos(a) * r * s, (0.33 + R() * 0.12) * s, z + Math.sin(a) * r * s], [0, 0, 0], s), i % 2 ? '#6fa85a' : '#5c9650', { grain: 0.12, gs: 14 })); }
  for (let i = 0; i < 5; i++) { const a = R() * 6.28, r = 0.08 + R() * 0.1; out.push(paint(at(ball(0.028, 5, 4), [x + Math.cos(a) * r * s, (0.42 + R() * 0.12) * s, z + Math.sin(a) * r * s], [0, 0, 0], s), flower, { grain: 0 })); }
  return out;
}

// ───────── 벤치 ─────────
export function bench() {
  const P = [];
  for (let i = 0; i < 4; i++) P.push(paint(at(rbox(1.5, 0.034, 0.092, 0.012), [0, 0.447 + (i === 0 ? -0.014 : i === 3 ? 0.008 : 0), 0.175 - i * 0.107], [i === 0 ? 0.12 : -0.03, 0, 0]), WOOD[i % 4], { dir: 'x', grain: 0.08 }));
  for (let i = 0; i < 3; i++) P.push(paint(at(rbox(1.5, 0.098, 0.03, 0.012), [0, 0.615 + i * 0.118, -0.2 - i * 0.031], [-0.255, 0, 0]), WOOD[(i + 2) % 4], { dir: 'x', grain: 0.08 }));
  for (const sx of [-1, 1]) {
    const x = sx * 0.62, I = (g) => P.push(paint(g, IRON, { ao: [0, 0.3], grain: 0.03, warm: 0.02 }));
    I(at(rbox(0.05, 0.46, 0.055, 0.014), [x, 0.23, 0.185]));                                     // 앞다리
    I(at(rbox(0.05, 0.46, 0.055, 0.014), [x, 0.23, -0.19]));                                     // 뒷다리
    I(at(rbox(0.045, 0.5, 0.045, 0.014), [x, 0.685, -0.262], [-0.255, 0, 0]));                   // 등받이 받침
    I(at(rbox(0.05, 0.05, 0.46, 0.014), [x, 0.405, 0]));                                         // 자리 받침
    I(at(rbox(0.05, 0.04, 0.42, 0.014), [x, 0.12, 0]));                                          // 아래 가로대
    I(at(rbox(0.042, 0.2, 0.042, 0.012), [x, 0.54, 0.19]));                                      // 팔걸이 기둥
    P.push(paint(at(rbox(0.07, 0.034, 0.5, 0.014), [x, 0.652, -0.02]), WOOD_D, { dir: 'z', grain: 0.07 }));   // 팔걸이
  }
  P.push(paint(at(rbox(1.2, 0.035, 0.035, 0.01), [0, 0.405, 0]), IRON, { grain: 0.02 }));
  const m = solid(P); m.userData.seat = { y: 0.465, z: 0.02, halfWidth: 0.55 }; return m;
}

// ───────── 공원 가로등 ─────────
export function lampPost() {
  const P = [], I = (g, c = IRON) => P.push(paint(g, c, { ao: [0, 0.5], grain: 0.03, warm: 0.03 }));
  I(lathe([[0, 0], [0.17, 0], [0.175, 0.04], [0.13, 0.09], [0.1, 0.13], [0.085, 0.3], [0.062, 0.42], [0.075, 0.455], [0.052, 0.5], [0.044, 1.5], [0.037, 2.48], [0.052, 2.52], [0.037, 2.56], [0.032, 2.62], [0.085, 2.665], [0.11, 2.69], [0, 2.69]], 12));
  P.push(paint(at(cyl(0.051, 0.052, 0.045, 12), [0, 1.18, 0]), MINT, { grain: 0, fn: (c) => c.multiplyScalar(0.82) }));     // 민트 띠
  I(rod([-0.17, 2.44, 0], [0.17, 2.44, 0], 0.012, 6)); I(at(ball(0.022, 6, 5), [-0.17, 2.44, 0])); I(at(ball(0.022, 6, 5), [0.17, 2.44, 0]));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + 0.5236; I(rod([Math.cos(a) * 0.105, 2.69, Math.sin(a) * 0.105], [Math.cos(a) * 0.158, 3.01, Math.sin(a) * 0.158], 0.01, 4)); }
  I(lathe([[0.21, 3.0], [0.2, 3.025], [0.11, 3.11], [0.04, 3.16], [0.028, 3.19], [0.045, 3.215], [0.03, 3.24], [0, 3.25]], 12));
  const g = new THREE.CylinderGeometry(0.15, 0.1, 0.32, 6, 1); g.translate(0, 2.85, 0);
  const lamp = new THREE.Mesh(g, glow.lamp), body = solid(P), out = group(body, lamp);
  out.userData.glow = lamp; out.userData.lightPos = new V3(0, 2.85, 0); return out;
}

// ───────── 전봇대 ─────────
export function utilityPole() {
  const P = [], S = (g, c = '#6c7276') => P.push(paint(g, c, { grain: 0.04, warm: 0.03 }));
  // 콘크리트 기둥 — 아래쪽에 은은한 회색 띠
  P.push(paint(lathe([[0, 0], [0.175, 0], [0.17, 0.02], [0.112, 8.0], [0.09, 8.03], [0, 8.03]], 12), '#aaa9a2', { ao: [0, 0.8], aoK: 0.78, grain: 0.06, gs: 3, fn: (c, x, y) => { if (y > 0.5 && y < 1.7) c.multiplyScalar(Math.floor((y - 0.5) / 0.2) % 2 ? 0.86 : 1.05); } }));
  P.push(paint(at(rbox(0.2, 0.28, 0.02, 0.008), [0, 2.0, 0.158], [0.006, 0, 0]), CREAM, { grain: 0.02 }));                // 번호판
  for (let i = 0; i < 9; i++) { const y = 2.3 + i * 0.45, s = i % 2 ? 1 : -1, r = lerp(0.17, 0.112, y / 8); S(rod([s * (r - 0.02), y, 0], [s * (r + 0.15), y, 0], 0.012, 5), '#5b6064'); }   // 발판 못
  const ins = (x, y, z = 0) => P.push(paint(at(lathe([[0.03, 0], [0.048, 0.03], [0.03, 0.06], [0.052, 0.09], [0.03, 0.12], [0.022, 0.16], [0, 0.165]], 8), [x, y, z]), '#ebe6d8', { grain: 0.02 }));
  // 위 가로대(애자 셋) · 아래 가로대(애자 둘)
  S(at(rbox(1.9, 0.08, 0.08, 0.012), [0, 7.55, 0.13])); S(rod([-0.7, 7.52, 0.13], [-0.1, 7.0, 0.1], 0.016, 5)); S(rod([0.7, 7.52, 0.13], [0.1, 7.0, 0.1], 0.016, 5));
  S(at(rbox(0.12, 0.12, 0.14, 0.01), [0, 7.55, 0.07])); ins(-0.82, 7.59, 0.13); ins(0.82, 7.59, 0.13); ins(0, 8.03, 0);
  S(at(rbox(1.3, 0.07, 0.07, 0.012), [0, 6.85, 0.125])); S(at(rbox(0.12, 0.1, 0.13, 0.01), [0, 6.85, 0.07])); ins(-0.56, 6.885, 0.125); ins(0.56, 6.885, 0.125);
  // 변압기 통
  P.push(paint(at(lathe([[0, 0], [0.2, 0], [0.215, 0.03], [0.215, 0.56], [0.2, 0.6], [0.06, 0.63], [0, 0.63]], 12), [0.37, 5.75, 0]), '#7d8991', { grain: 0.04, ao: [5.75, 6.0], aoK: 0.8 }));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 3.1416 - 1.5708; S(at(rbox(0.035, 0.4, 0.012, 0.004), [0.37 + Math.cos(a) * 0.225, 6.05, Math.sin(a) * 0.225], [0, -a + 1.5708, 0]), '#6f7b83'); }
  ins(0.3, 6.38, 0.08); ins(0.44, 6.38, -0.08); S(at(rbox(0.3, 0.06, 0.1, 0.01), [0.16, 5.85, 0])); S(at(rbox(0.3, 0.06, 0.1, 0.01), [0.16, 6.25, 0]));
  S(rod([0.3, 6.54, 0.08], [0.56, 6.92, 0.125], 0.008, 4), '#2f3134');
  // 통신선 걸이
  S(at(rbox(0.1, 0.07, 0.34, 0.01), [0, 5.1, 0]), '#5b6064'); S(at(ball(0.035, 6, 5), [0, 5.1, 0.17]), '#2f3134'); S(at(ball(0.035, 6, 5), [0, 5.1, -0.17]), '#2f3134');
  const m = solid(P);
  // 전선 거는 자리(로컬) — 위 셋(고압) · 아래 둘 · 통신선 하나. 전선은 ±Z로 뻗는다
  m.userData.wireAnchors = [new V3(-0.82, 7.755, 0.13), new V3(0, 8.195, 0), new V3(0.82, 7.755, 0.13), new V3(-0.56, 7.05, 0.125), new V3(0.56, 7.05, 0.125), new V3(0, 5.1, 0.17)];
  m.userData.height = 8.03; return m;
}
// 두 점(Vector3 또는 [x,y,z]) 사이 처진 전선
export function wire(a, b, sag = 0.6) {
  const A = a.isVector3 ? a : new V3(...a), B = b.isVector3 ? b : new V3(...b), pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([lerp(A.x, B.x, t), lerp(A.y, B.y, t) - sag * 4 * t * (1 - t), lerp(A.z, B.z, t)]); }
  const m = new THREE.Mesh(paint(tube(pts, 0.013, 12, 4), '#2f3134', { grain: 0 }), MAT); m.castShadow = false; return m;
}

// ───────── 낮은 나무 울타리 한 토막(X 방향으로 이어 붙인다) ─────────
export function fence(len = 2, opts = {}) {
  const R = rng((opts.seed || 1) * 131 + 7), h = opts.h || 0.7, P = [];
  const post = (x) => { const c = WOOD[Math.floor(R() * 4)], t = (R() - 0.5) * 0.04;
    P.push(paint(at(rbox(0.09, h, 0.09, 0.016), [x, h / 2, 0], [t, R() * 0.3, -t]), c, { dir: 'y', grain: 0.09, ao: [0, 0.3] }));
    P.push(paint(at(new THREE.ConeGeometry(0.068, 0.06, 4), [x, h + 0.02, 0], [0, 0.7854, 0]), WOOD_D, { grain: 0.05 })); };
  post(-len / 2); if (opts.endPost) post(len / 2);
  for (const y of [h * 0.42, h * 0.8]) P.push(paint(at(rbox(len - 0.03, 0.078, 0.032, 0.012), [0, y + (R() - 0.5) * 0.02, 0.03], [0, 0, (R() - 0.5) * 0.025]), WOOD[Math.floor(R() * 4)], { dir: 'x', grain: 0.1 }));
  const m = solid(P); m.userData.len = len; return m;
}

// ───────── 아치 나무다리(Z 방향으로 건넌다) ─────────
export function bridge(len = 7, w = 2.2) {
  const rise = 0.5 * len / 7, P = [], deckY = (z) => rise * Math.max(0, 1 - (2 * z / len) * (2 * z / len)), slope = (z) => -8 * rise * z / (len * len);
  const n = Math.round(len / 0.235), pl = len / n;
  for (let i = 0; i < n; i++) { const z = -len / 2 + (i + 0.5) * pl; P.push(paint(at(rbox(w - 0.14, 0.05, pl - 0.02, 0, true), [0, deckY(z), z], [-Math.atan(slope(z)), 0, 0]), WOOD[(i * 7 + (i >> 1)) % 4], { dir: 'x', grain: 0.1 })); }
  const arc = (x, dy, z0 = -len / 2, z1 = len / 2, k = 10) => { const pts = []; for (let i = 0; i <= k; i++) { const z = lerp(z0, z1, i / k); pts.push([x, deckY(z) + dy, z]); } return pts; };
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 - 0.05);
    P.push(paint(tube(arc(sx * (w / 2 - 0.22), -0.115), 0.09, 14, 4), WOOD_D, { grain: 0.06, fn: (c) => c.multiplyScalar(0.8) }));       // 밑 들보
    P.push(paint(tube(arc(x, 0.86), 0.046, 18, 6), WOOD_D, { dir: 'z', grain: 0.08 }));                                                  // 손잡이
    P.push(paint(tube(arc(x, 0.46), 0.028, 14, 5), WOOD[1], { dir: 'z', grain: 0.08 }));                                                 // 가운데 난간
    const m = Math.max(2, Math.round(len / 1.17));
    for (let j = 0; j <= m; j++) { const z = -len / 2 + j * len / m, end = j === 0 || j === m, s = end ? 0.13 : 0.09, hh = end ? 1.12 : 0.98, y0 = deckY(z) - 0.12;
      P.push(paint(at(rbox(s, hh, s, 0.018), [x, y0 + hh / 2, z]), end ? WOOD_D : WOOD[j % 4], { dir: 'y', grain: 0.09 }));
      if (end) P.push(paint(at(ball(0.075, 8, 6), [x, y0 + hh + 0.04, z]), WOOD_D, { grain: 0.04 })); }
    for (const zz of [-len * 0.2, len * 0.2]) P.push(paint(at(cyl(0.085, 0.1, 1.5 + deckY(zz), 8), [sx * (w / 2 - 0.22), -1.6, zz]), WOOD_D, { dir: 'y', grain: 0.08, fn: (c, px, py) => c.multiplyScalar(lerp(0.55, 0.85, smooth(-1.2, 0.2, py))) }));   // 물속 말뚝
  }
  for (const zz of [-len * 0.2, len * 0.2]) P.push(paint(at(rbox(w - 0.2, 0.1, 0.12, 0.015), [0, deckY(zz) - 0.2, zz]), WOOD_D, { grain: 0.05, fn: (c) => c.multiplyScalar(0.8) }));
  const mesh = solid(P);
  // 바닥 높이: userData.deckY(z) — 다리 가운데가 z=0, 양 끝(z=±len/2)에서 0
  mesh.userData = { deckY: (z) => (Math.abs(z) <= len / 2 ? deckY(z) + 0.025 : 0), len, w, rise, axis: 'z' }; return mesh;
}

// ───────── 정자(사모정 — 네모 마루에 처마가 들린 기와지붕) ─────────
function roofY(R, H, lift, u, v) { return H * Math.pow(Math.max(v, 0), 1.55) + lift * Math.pow(Math.abs(u), 2.6) * (1 - v) * (1 - v) + (v < 0 ? v * H * 0.5 : 0); }
function roofSide(R, H, lift, under, U = 14, Vn = 8) {
  const P = [], I = [];
  for (let j = 0; j <= Vn; j++) for (let i = 0; i <= U; i++) { const u = i / U * 2 - 1, v = j / Vn, hw = R * (1 - v); P.push(u * hw, roofY(R, H, lift, u, v) - (under ? 0.09 * Math.min(1, v * 7) : 0), hw); }
  for (let j = 0; j < Vn; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; if (under) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function pavilion() {
  const P = [], half = 1.6, R = 2.85, H = 1.65, lift = 0.42, y0 = 3.0;
  const stone = (g) => P.push(paint(g, '#a6a8a1', { ao: [0, 0.25], aoK: 0.8, grain: 0.09, gs: 3 }));
  stone(at(rbox(4.7, 0.3, 4.7, 0.07), [0, 0.15, 0])); stone(at(rbox(1.5, 0.15, 0.45, 0.05), [0, 0.075, 2.5])); stone(at(rbox(1.2, 0.14, 0.4, 0.05), [0, 0.37, 2.05]));
  // 기둥(주춧돌 위, 배흘림) · 마루 · 난간
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    stone(at(lathe([[0, 0], [0.2, 0], [0.21, 0.05], [0.17, 0.14], [0, 0.14]], 10), [sx * half, 0.3, sz * half]));
    P.push(paint(at(lathe([[0, 0], [0.115, 0], [0.125, 0.8], [0.118, 1.6], [0.1, 2.42], [0, 2.42]], 12), [sx * half, 0.44, sz * half]), WOOD_D, { dir: 'y', grain: 0.07, ao: [0.44, 0.9], aoK: 0.8 }));
    P.push(paint(at(rbox(0.34, 0.14, 0.34, 0.03), [sx * half, 2.9, sz * half]), '#7a5236', { grain: 0.05 }));        // 기둥머리
  }
  for (let k = 0; k < 4; k++) {            // 네 면을 돌려 가며
    const S = [], rot = k * Math.PI / 2, W = (g, c = WOOD_D, o = {}) => S.push(paint(g, c, Object.assign({ grain: 0.07, dir: 'x' }, o)));
    W(at(rbox(3.5, 0.16, 0.16, 0.025), [0, 0.7, half]), '#7a5236');                                   // 마루 테
    W(at(rbox(3.4, 0.17, 0.13, 0.025), [0, 2.76, half]), '#7a5236');                                  // 창방
    W(at(rbox(3.42, 0.05, 0.14, 0, true), [0, 2.635, half]), MINT, { grain: 0.02, fn: (c) => c.multiplyScalar(0.72) });   // 민트 띠(단청 흉내)
    S.push(paint(at(rod([-1.9, 2.98, half + 0.02], [1.9, 2.98, half + 0.02], 0.085, 8), [0, 0, 0]), WOOD_D, { grain: 0.05 }));   // 도리
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.72; S.push(paint(rod([x * 0.72, 3.02, 1.5], [x * 1.0, y0 + roofY(R, H, lift, x / R, 0) - 0.1, R - 0.12], 0.045, 5), '#7a5236', { grain: 0.04 })); }   // 서까래
    if (k !== 0) {                         // 난간(앞은 터 둔다)
      W(at(rbox(3.0, 0.06, 0.07, 0.016), [0, 1.2, half]), WOOD[0]); W(at(rbox(3.0, 0.045, 0.05, 0, true), [0, 0.9, half]), WOOD[1]);
      for (let i = 0; i < 9; i++) S.push(paint(at(rbox(0.045, 0.4, 0.045, 0, true), [(i - 4) * 0.35, 1.0, half]), WOOD[i % 4], { dir: 'y', grain: 0.07 }));
    } else for (const sx of [-1, 1]) {
      W(at(rbox(0.85, 0.06, 0.07, 0.016), [sx * 1.07, 1.2, half]), WOOD[0]); W(at(rbox(0.85, 0.045, 0.05, 0, true), [sx * 1.07, 0.9, half]), WOOD[1]);
      for (let i = 0; i < 3; i++) S.push(paint(at(rbox(0.045, 0.4, 0.045, 0, true), [sx * (0.72 + i * 0.3), 1.0, half]), WOOD[i % 4], { dir: 'y', grain: 0.07 }));
    }
    // 지붕 한 면 — 기와 바탕 · 밑면 · 기왓골 · 귀마루
    const top = roofSide(R, H, lift, false); top.translate(0, y0, 0);
    S.push(paint(top, TILE, { grain: 0.08, gs: 2.5, warm: 0.03, fn: (c, x, y) => c.multiplyScalar(lerp(0.86, 1.1, smooth(y0, y0 + H, y))) }));
    const un = roofSide(R, H, lift, true, 10, 4); un.translate(0, y0 - 0.005, 0); S.push(paint(un, '#6d4a33', { grain: 0.05, warm: 0 }));
    for (let i = -7; i <= 7; i++) { const x = i * 0.355, vmax = 1 - Math.abs(x) / R - 0.03, pts = []; if (vmax < 0.08) continue;
      for (let t = 0; t <= 5; t++) { const v = lerp(-0.025, vmax, t / 5), hw = R * (1 - v); pts.push([x, y0 + roofY(R, H, lift, x / hw, v) + 0.028, hw]); }
      S.push(paint(tube(pts, 0.056, 4, 4), '#6a7887', { grain: 0.05, warm: 0.03 })); S.push(paint(at(ball(0.062, 5, 3), pts[0]), '#77838f', { grain: 0 })); }
    const hip = []; for (let t = 0; t <= 6; t++) { const v = lerp(-0.03, 0.97, t / 6), hw = R * (1 - v); hip.push([hw, y0 + roofY(R, H, lift, 1, v) + 0.05, hw]); }
    S.push(paint(tube(hip, 0.095, 8, 6), '#55626f', { grain: 0.04 })); S.push(paint(at(ball(0.12, 8, 6), hip[0]), '#6a7887', { grain: 0 }));
    const g = mergeGeos(S.map(ix)); g.rotateY(rot); P.push(g);
  }
  // 마루 널 · 절병통(꼭대기 장식)
  for (let i = 0; i < 12; i++) P.push(paint(at(rbox(3.2, 0.045, 0.262, 0, true), [0, 0.765, -1.47 + i * 0.267]), WOOD[(i * 5) % 4], { dir: 'x', grain: 0.09 }));
  P.push(paint(at(rbox(3.3, 0.3, 3.3, 0.03), [0, 0.52, 0]), '#5a4030', { grain: 0.03, warm: 0 }));     // 마루 밑(어둡게 막는다)
  P.push(paint(at(lathe([[0.2, 0], [0.24, 0.07], [0.12, 0.16], [0.17, 0.25], [0.08, 0.36], [0.035, 0.47], [0, 0.5]], 10), [0, y0 + H - 0.06, 0]), '#6a7887', { grain: 0.03 }));
  const m = solid(P); m.userData = { floorY: 0.79, half, roofTop: y0 + H + 0.44, entrance: new V3(0, 0, 2.7) }; return m;
}

// ───────── 동네 집(0: 크림 벽 기와집 · 1: 살구색 이층 박공지붕 · 2: 연하늘 벽 평지붕 + 옥상 물탱크) ─────────
export function house(variant = 0) {
  const v = ((variant % 3) + 3) % 3, C = [
    { w: 5.4, d: 4.2, h: 2.6, wall: CREAM, roof: TILE, pitch: 0.5, door: MINT, doorK: 0.8, flower: '#f2b8c6' },
    { w: 4.4, d: 4.0, h: 4.9, wall: '#f0cdae', roof: TERRA, pitch: 0.72, door: '#8a5f3c', doorK: 1, flower: '#fff1b8' },
    { w: 5.8, d: 3.9, h: 2.8, wall: '#cfe0e8', roof: '#8b979f', pitch: 0, door: TERRA, doorK: 0.95, flower: '#f6c9a8' }][v];
  const { w, d, h } = C, P = [], G = [], yb = 0.25, trim = '#fbf6ea';
  P.push(paint(at(rbox(w + 0.14, yb + 0.05, d + 0.14, 0.04), [0, (yb + 0.05) / 2, 0]), STONE, { grain: 0.1, gs: 3, ao: [0, 0.2], aoK: 0.8 }));
  P.push(paint(at(rbox(w, h, d, 0.06), [0, yb + h / 2, 0]), C.wall, { grain: 0.035, gs: 1.6, ao: [yb, yb + 0.9], aoK: 0.84, warm: 0.02 }));
  // 창 하나 — 틀은 몸에, 유리는 불 켜지는 메시에. face: 0 앞(+Z) 1 오른쪽(+X) 2 뒤 3 왼쪽
  const win = (face, u, y, ww = 1.0, wh = 0.9, box = false) => {
    const rot = [0, face * Math.PI / 2, 0], off = (face % 2 ? w : d) / 2, T = (g, c, o) => { const q = at(g, [0, 0, 0], rot); P.push(paint(q, c, Object.assign({ grain: 0.03 }, o))); };
    T(at(rbox(ww + 0.14, wh + 0.14, 0.1, 0.02), [u, y, off]), trim); T(at(rbox(ww + 0.26, 0.06, 0.18, 0.015), [u, y - wh / 2 - 0.08, off + 0.03]), trim);
    T(at(rbox(0.04, wh, 0.03, 0.008), [u, y, off + 0.055]), trim); T(at(rbox(ww, 0.04, 0.03, 0.008), [u, y + wh * 0.12, off + 0.055]), trim);
    G.push(at(at(rbox(ww, wh, 0.04, 0, true), [u, y, off + 0.035]), [0, 0, 0], rot));
    if (box) { T(at(rbox(ww + 0.1, 0.16, 0.2, 0.03), [u, y - wh / 2 - 0.2, off + 0.13]), WOOD[0], { dir: 'x', grain: 0.08 });
      for (let i = 0; i < 5; i++) { T(at(ball(0.1, 6, 5), [u + (i - 2) * ww * 0.2, y - wh / 2 - 0.1, off + 0.13]), i % 2 ? '#6fa85a' : '#5c9650', { grain: 0.12, gs: 14 }); T(at(ball(0.035, 5, 4), [u + (i - 2) * ww * 0.2 + 0.03, y - wh / 2 - 0.02, off + 0.17]), C.flower, { grain: 0 }); } }
  };
  // 문(앞) · 디딤돌 · 처마
  const dx = v === 1 ? -0.9 : v === 2 ? 1.5 : 0.0;
  P.push(paint(at(rbox(1.08, 2.1, 0.12, 0.025), [dx, yb + 1.05, d / 2]), trim, { grain: 0.03 }));
  P.push(paint(at(rbox(0.9, 1.98, 0.07, 0.02), [dx, yb + 1.0, d / 2 + 0.04]), C.door, { dir: 'y', grain: 0.06, fn: (c) => c.multiplyScalar(C.doorK) }));
  P.push(paint(at(rbox(0.62, 0.5, 0.03, 0.012), [dx, yb + 1.5, d / 2 + 0.07]), C.door, { grain: 0.03, fn: (c) => c.multiplyScalar(C.doorK * 0.86) }));
  P.push(paint(at(rbox(0.62, 0.7, 0.03, 0.012), [dx, yb + 0.75, d / 2 + 0.07]), C.door, { grain: 0.03, fn: (c) => c.multiplyScalar(C.doorK * 0.86) }));
  P.push(paint(at(ball(0.04, 7, 5), [dx + 0.33, yb + 1.05, d / 2 + 0.1]), '#d8c08a', { grain: 0 }));
  P.push(paint(at(rbox(1.3, 0.16, 0.5, 0.05), [dx, 0.08, d / 2 + 0.3]), STONE, { grain: 0.1, gs: 3 }));
  P.push(...pot(dx - 0.85, d / 2 + 0.3, 1, v * 3 + 1, C.flower), ...pot(dx + 0.85, d / 2 + 0.32, 0.8, v * 3 + 2, C.flower));
  P.push(paint(at(rbox(0.3, 0.2, 0.16, 0.03), [dx + 0.95, yb + 1.3, d / 2 + 0.09]), MINT, { grain: 0.02, fn: (c) => c.multiplyScalar(0.8) }));   // 우편함
  const y1 = yb + 1.45;
  if (v === 0) { win(0, -1.7, y1, 1.1, 0.95); win(0, 1.7, y1, 1.1, 0.95); win(1, 0, y1); win(3, 0, y1); win(2, -1.2, y1); win(2, 1.2, y1); }
  if (v === 1) { win(0, 0.95, y1, 1.2, 1.0, true); win(0, -0.9, yb + 3.6, 0.95, 0.95, true); win(0, 0.95, yb + 3.6, 0.95, 0.95, true); win(1, 0, y1); win(1, 0, yb + 3.6); win(3, 0, yb + 3.6); win(3, 0.4, y1); win(2, 0, yb + 3.6, 1.4, 0.9); win(2, 0, y1, 1.4, 0.9); }
  if (v === 2) { win(0, -1.4, y1 + 0.05, 1.6, 1.0); win(0, 0.2, y1 + 0.05, 0.7, 1.0); win(1, 0, y1); win(3, 0, y1); win(2, -1.3, y1); win(2, 1.3, y1); }
  const yt = yb + h;
  if (C.pitch > 0) {
    // 박공지붕 — 용마루는 X 방향. 박공벽(세모) + 기운 지붕 판 둘 + 마루
    const D = d / 2 + 0.5, a = Math.atan(C.pitch), rh = D * C.pitch, L = D / Math.cos(a), gw = (d / 2) * C.pitch, lenX = w + 0.8;
    const tri = new THREE.Shape(); tri.moveTo(-d / 2 + 0.02, 0); tri.lineTo(d / 2 - 0.02, 0); tri.lineTo(0, gw - 0.02); tri.closePath();
    const gab = new THREE.ExtrudeGeometry(tri, { depth: w - 0.04, bevelEnabled: false }); gab.translate(0, 0, -(w - 0.04) / 2); gab.rotateY(Math.PI / 2); gab.translate(0, yt - 0.03, 0);
    P.push(paint(gab, C.wall, { grain: 0.035, gs: 1.6, warm: 0.02 }));
    for (const s of [-1, 1]) {
      const slab = at(rbox(lenX, 0.13, L + 0.06, 0.04), [0, yt + rh / 2 - 0.13, s * D / 2], [s * a, 0, 0]);
      P.push(paint(slab, C.roof, { grain: 0.07, gs: 2.5, warm: 0.03, fn: (c, x, y) => { c.multiplyScalar(lerp(0.88, 1.08, smooth(yt - 0.3, yt + rh, y)) * (v === 1 ? (Math.floor((x + 50) / 0.3) % 2 ? 0.93 : 1.04) : 1)); } }));
      if (v === 0) for (let i = 0; i <= Math.floor(lenX / 0.32); i++) { const x = -lenX / 2 + 0.08 + i * 0.32; P.push(paint(rod([x, yt + rh - 0.08, s * 0.08], [x, yt - 0.215 + 0.02, s * (D + 0.02)], 0.052, 5), '#6a7887', { grain: 0.05, warm: 0.03 })); P.push(paint(at(ball(0.06, 6, 4), [x, yt - 0.2, s * (D + 0.02)]), '#77838f', { grain: 0 })); }
      else for (let j = 1; j < 5; j++) P.push(paint(at(rbox(lenX + 0.02, 0.03, 0.05, 0.01), [0, yt + rh - 0.13 - (rh / 5) * j + 0.075 * Math.cos(a), s * (D / 5) * j + s * 0.075 * Math.sin(a)], [s * a, 0, 0]), C.roof, { grain: 0.03, fn: (c) => c.multiplyScalar(0.82) }));
    }
    const rc = v === 0 ? '#75818d' : '#8f4a3f';
    P.push(paint(rod([-lenX / 2 - 0.02, yt + rh - 0.06, 0], [lenX / 2 + 0.02, yt + rh - 0.06, 0], 0.1, 8), rc, { grain: 0.04 }));
    for (const s of [-1, 1]) P.push(paint(at(ball(v === 0 ? 0.15 : 0.11, 8, 6), [s * (lenX / 2 + 0.02), yt + rh - 0.04 + (v === 0 ? 0.04 : 0), 0]), rc, { grain: 0 }));
    if (v === 1) { P.push(paint(at(rbox(0.5, 1.5, 0.5, 0.04), [1.2, yt + rh * 0.55, -0.9]), '#c9a58a', { grain: 0.08, gs: 4 })); P.push(paint(at(rbox(0.62, 0.12, 0.62, 0.03), [1.2, yt + rh * 0.55 + 0.78, -0.9]), STONE, { grain: 0.05 })); }
    if (v === 0) P.push(paint(at(rbox(1.7, 0.08, 0.9, 0.03), [dx, yb + 2.32, d / 2 + 0.4], [0.2, 0, 0]), '#6a7887', { grain: 0.05 }));     // 문 위 작은 처마
  } else {
    // 평지붕 — 난간 벽 + 옥상 물탱크 + 문 위 줄무늬 차양
    P.push(paint(at(rbox(w + 0.3, 0.16, d + 0.3, 0.04), [0, yt + 0.06, 0]), C.roof, { grain: 0.06, gs: 2 }));
    for (const s of [-1, 1]) { P.push(paint(at(rbox(w + 0.3, 0.34, 0.12, 0.03), [0, yt + 0.3, s * (d / 2 + 0.09)]), C.wall, { grain: 0.03, fn: (c) => c.multiplyScalar(0.96) })); P.push(paint(at(rbox(0.12, 0.34, d + 0.06, 0.03), [s * (w / 2 + 0.09), yt + 0.3, 0]), C.wall, { grain: 0.03, fn: (c) => c.multiplyScalar(0.96) })); }
    P.push(paint(at(lathe([[0, 0], [0.55, 0], [0.57, 0.04], [0.57, 0.95], [0.5, 1.08], [0.2, 1.2], [0.12, 1.27], [0, 1.28]], 14), [-1.7, yt + 0.55, -0.5]), '#a8d9cc', { grain: 0.04, ao: [yt + 0.5, yt + 0.9], aoK: 0.85, fn: (c, x, y) => { if (Math.abs(((y - yt - 0.55) % 0.3) - 0.15) < 0.02) c.multiplyScalar(0.9); } }));
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; P.push(paint(at(rbox(0.07, 0.42, 0.07, 0.012), [-1.7 + Math.cos(a) * 0.42, yt + 0.34, -0.5 + Math.sin(a) * 0.42]), '#6c7276', { grain: 0.03 })); }
    for (let i = 0; i < 6; i++) P.push(paint(at(rbox(0.285, 0.035, 0.95, 0.01), [dx - 0.7125 + i * 0.285, yb + 2.42, d / 2 + 0.42], [0.3, 0, 0]), i % 2 ? CREAM : MINT, { grain: 0.02, fn: (c) => { if (i % 2 === 0) c.multiplyScalar(0.85); } }));
    P.push(paint(at(rbox(0.75, 0.5, 0.3, 0.04), [-2.2, yb + 0.5, d / 2 + 0.2]), '#dcdad2', { grain: 0.04 }));   // 실외기
    P.push(paint(at(cyl(0.2, 0.2, 0.02, 12), [-2.2, yb + 0.5, d / 2 + 0.345], [1.5708, 0, 0]), '#8f9698', { grain: 0.02 }));
  }
  const body = solid(P), glass = new THREE.Mesh(mergeGeos(G.map(ix)), glow.window), out = group(body, glass);
  out.userData = { windows: glass, w, d, h: yt, door: new V3(dx, 0, d / 2 + 0.6), variant: v }; return out;
}

// ───────── 붕어빵 수레 ─────────
export function snackCart() {
  const P = [], W = (g, c = WOOD[0], o = {}) => P.push(paint(g, c, Object.assign({ grain: 0.07, dir: 'x' }, o)));
  W(at(rbox(1.4, 0.5, 0.8, 0.04), [0, 0.75, 0]), WOOD[1], { ao: [0.5, 0.75], aoK: 0.82 }); W(at(rbox(1.52, 0.055, 0.92, 0.02), [0, 1.03, 0]), WOOD[2]);
  W(at(rbox(1.3, 0.04, 0.7, 0.015), [0, 0.42, 0]), WOOD_D); for (const sx of [-1, 1]) for (const sz of [-1, 1]) W(at(rbox(0.05, 0.14, 0.05, 0.012), [sx * 0.6, 0.47, sz * 0.3]), WOOD_D);
  P.push(paint(at(rbox(0.78, 0.05, 0.52, 0.015), [-0.25, 1.08, -0.05]), '#3a3d40', { grain: 0.03, warm: 0.02 }));                      // 불판
  for (let i = 0; i < 6; i++) { const x = -0.5 + (i % 3) * 0.25, z = -0.17 + Math.floor(i / 3) * 0.24;                                 // 붕어빵
    P.push(paint(at(ball(1, 8, 6), [x, 1.125, z], [0, 0.3, 0], [0.085, 0.03, 0.05]), '#d9a55a', { grain: 0.1, gs: 30 })); P.push(paint(at(new THREE.ConeGeometry(0.045, 0.06, 4), [x + 0.085, 1.125, z + 0.027], [0, 0.3, 1.5708], [1, 1, 0.45]), '#cf9950', { grain: 0.05 })); }
  P.push(paint(at(rbox(0.3, 0.2, 0.26, 0.03), [0.45, 1.16, 0.05]), '#e9d9b8', { grain: 0.05 }));                                        // 종이봉투 상자
  for (const sx of [-1, 1]) {                                                                                                          // 바퀴 · 받침 다리
    const wh = new THREE.TorusGeometry(0.27, 0.045, 6, 16); wh.rotateY(Math.PI / 2); P.push(paint(at(wh, [sx * 0.76, 0.315, -0.08]), '#4a4038', { grain: 0.04 }));
    P.push(paint(at(cyl(0.06, 0.06, 0.1, 8), [sx * 0.76 - 0.05, 0.315, -0.08], [0, 0, -1.5708]), WOOD_D, { grain: 0.03 }));
    for (let i = 0; i < 3; i++) { const a = i * 1.0472; P.push(paint(rod([sx * 0.76, 0.315 - Math.sin(a) * 0.25, -0.08 - Math.cos(a) * 0.25], [sx * 0.76, 0.315 + Math.sin(a) * 0.25, -0.08 + Math.cos(a) * 0.25], 0.014, 5), WOOD_D, { grain: 0.03 })); }
    W(at(rbox(0.05, 0.5, 0.05, 0.012), [sx * 0.55, 0.25, 0.32]), WOOD_D, { dir: 'y' });
    for (const sz of [-1, 1]) P.push(paint(rod([sx * 0.7, 1.05, sz * 0.4], [sx * 0.74, 2.02 - (sz > 0 ? 0.14 : 0), sz * 0.48], 0.022, 6), WOOD_D, { dir: 'y', grain: 0.06 }));   // 차양 기둥
  }
  P.push(paint(rod([0.72, 0.95, -0.3], [1.05, 1.0, -0.3], 0.02, 6), WOOD_D), paint(rod([0.72, 0.95, 0.3], [1.05, 1.0, 0.3], 0.02, 6), WOOD_D), paint(rod([1.05, 1.0, -0.34], [1.05, 1.0, 0.34], 0.024, 6), WOOD_D));   // 손잡이
  for (let i = 0; i < 10; i++) {                                                                                                       // 줄무늬 차양(앞으로 기울고 가운데가 살짝 처진다)
    const x = -0.765 + i * 0.17, g = new THREE.BoxGeometry(0.171, 0.022, 1.3, 1, 1, 5), p = g.attributes.position, mint = i % 2 === 0;
    for (let k = 0; k < p.count; k++) { const z = p.getZ(k); p.setY(k, p.getY(k) + 2.02 - (z + 0.65) * 0.11 - 0.05 * Math.sin((z + 0.65) / 1.3 * 3.1416) - 0.02 * Math.cos(x * 2)); p.setX(k, p.getX(k) + x); }
    g.computeVertexNormals(); P.push(paint(g, mint ? MINT : CREAM, { grain: 0.03, fn: (c) => { if (mint) c.multiplyScalar(0.85); } }));
    P.push(paint(at(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 8, 1, false, -1.5708, 3.1416), [x, 1.872 - 0.02 * Math.cos(x * 2), 0.652], [1.5708, 0, 0], [1, 1, 1.15]), mint ? MINT : CREAM, { grain: 0.02, fn: (c) => { if (mint) c.multiplyScalar(0.85); } }));   // 앞 자락
  }
  P.push(paint(at(rbox(0.95, 0.3, 0.035, 0.02), [0, 0.76, 0.412]), CREAM, { grain: 0.03 }));                                            // 간판 판
  const body = solid(P), sign = label('붕어빵', 0.86, 0.26, '#8a4a34'); sign.position.set(0, 0.76, 0.432);
  const bulb = new THREE.Mesh(at(ball(0.06, 8, 6), [0, 1.82, 0]), glow.lamp), out = group(body, sign, bulb);
  out.userData = { glow: bulb, lightPos: new V3(0, 1.8, 0), front: new V3(0, 0, 1.0) }; return out;
}

// ───────── 나무 푯말 ─────────
export function signpost(text = '왈왈공원') {
  const P = [];
  P.push(paint(at(rbox(0.09, 1.55, 0.09, 0.018), [0, 0.775, 0], [0, 0.2, 0.02]), WOOD_D, { dir: 'y', grain: 0.09, ao: [0, 0.3] }));
  P.push(paint(at(new THREE.ConeGeometry(0.07, 0.07, 4), [0, 1.585, 0], [0, 0.985, 0]), WOOD_D, { grain: 0.04 }));
  P.push(paint(at(rbox(0.96, 0.32, 0.05, 0.02), [0.05, 1.28, 0.06], [0, 0, -0.03]), WOOD[2], { dir: 'x', grain: 0.1 }));
  P.push(paint(at(rbox(0.9, 0.035, 0.055, 0.012), [0.05, 1.1, 0.06], [0, 0, -0.03]), MINT, { grain: 0.02, fn: (c) => c.multiplyScalar(0.8) }));
  const body = solid(P), t = label(text, 0.88, 0.25); t.position.set(0.05, 1.29, 0.088); t.rotation.z = -0.03;
  const out = group(body, t); out.userData.text = text; return out;
}

// ───────── 바위 ─────────
export function rock(seed = 1, size = 1) {
  const R = rng(seed * 7919 + 3), ox = R() * 50, oy = R() * 50, sx = 0.8 + R() * 0.5, sy = 0.55 + R() * 0.3, sz = 0.8 + R() * 0.5, g = new THREE.SphereGeometry(0.5, 14, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const l = Math.hypot(x, y, z) || 1, nx = x / l, ny = y / l, nz = z / l;
    const k = 0.5 * (0.72 + 0.5 * fbm(nx * 1.7 + ox + nz * 0.9, ny * 1.7 + oy - nz * 1.1, 3) + 0.12 * noise2(nx * 5 + ox, nz * 5 + ny * 4 + oy));
    y = ny * k * sy; p.setXYZ(i, nx * k * sx * size, (Math.max(y, -0.12 * sy) + 0.1 * sy) * size, nz * k * sz * size); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(paint(g, '#9a9d98', { grain: 0.14, gs: 4 / size, warm: 0.06, ao: [0, 0.18 * size], aoK: 0.7, fn: (c, x, y, z, ny) => { const ms = smooth(0.55, 0.9, ny) * smooth(0.42, 0.62, noise2(x * 3 / size + ox, z * 3 / size + oy)); c.lerp(_m.set('#8aa05e'), ms * 0.75); } }), MAT);
  m.castShadow = true; m.receiveShadow = true; m.userData.size = size; return m;
}
const _m = new THREE.Color();

// ───────── 개 물그릇 ─────────
export function waterBowl() {
  const bowl = paint(lathe([[0, 0], [0.13, 0], [0.152, 0.012], [0.165, 0.075], [0.155, 0.088], [0.14, 0.082], [0.128, 0.03], [0, 0.028]], 24), MINT, { grain: 0.02, fn: (c) => c.multiplyScalar(0.88) });
  const water = paint(at(cyl(0.137, 0.137, 0.004, 24), [0, 0.066, 0]), '#a9d9ee', { grain: 0, warm: 0 });
  const m = solid([bowl, water]); m.userData = { waterY: 0.07, radius: 0.165 }; return m;
}

// ───────── 개집 ─────────
export function dogHouse() {
  const P = [];
  P.push(paint(at(rbox(0.86, 0.06, 1.0, 0.02), [0, 0.03, 0]), WOOD_D, { grain: 0.06 }));
  P.push(paint(at(rbox(0.8, 0.56, 0.92, 0.03), [0, 0.34, 0]), CREAM, { grain: 0.04, ao: [0.05, 0.3], aoK: 0.85, fn: (c, x, y) => { if (Math.abs((y % 0.14) - 0.07) < 0.008) c.multiplyScalar(0.9); } }));
  const tri = new THREE.Shape(); tri.moveTo(-0.39, 0); tri.lineTo(0.39, 0); tri.lineTo(0, 0.3); tri.closePath();
  const gab = new THREE.ExtrudeGeometry(tri, { depth: 0.9, bevelEnabled: false }); gab.translate(0, 0.6, -0.45); P.push(paint(gab, CREAM, { grain: 0.04 }));
  const a = Math.atan(0.3 / 0.4);
  for (const s of [-1, 1]) P.push(paint(at(rbox(0.62, 0.05, 1.1, 0.02), [s * 0.235, 0.775, 0], [0, 0, -s * a]), TILE, { grain: 0.07, fn: (c, x, y, z) => { if (Math.floor((z + 5) / 0.16) % 2) c.multiplyScalar(0.92); } }));
  P.push(paint(rod([0, 0.94, -0.56], [0, 0.94, 0.56], 0.035, 6), '#75818d', { grain: 0.03 }));
  // 둥근 문(어두운 구멍처럼 보이게 앞에 덧댄다)
  const door = new THREE.Shape(); door.moveTo(-0.17, 0); door.lineTo(-0.17, 0.25); door.absarc(0, 0.25, 0.17, Math.PI, 0, true); door.lineTo(0.17, 0); door.closePath();
  const dg = new THREE.ShapeGeometry(door, 8); dg.translate(0, 0.07, 0.462); P.push(paint(dg, '#3b2c24', { grain: 0, warm: 0, fn: (c, x, y) => c.multiplyScalar(lerp(1.25, 0.8, smooth(0.07, 0.5, y))) }));
  P.push(paint(at(rbox(0.3, 0.09, 0.02, 0.01), [0, 0.6, 0.47]), MINT, { grain: 0.02, fn: (c) => c.multiplyScalar(0.82) }));
  const m = solid(P); m.userData.door = new V3(0, 0, 0.6); return m;
}

// ───────── 디딤돌(+Z로 이어진다) ─────────
export function steppingStones(n = 5, gap = 0.56) {
  const R = rng(n * 53 + 9), P = [], pts = [];
  for (let i = 0; i < n; i++) { const x = (R() - 0.5) * 0.24, z = i * gap + (R() - 0.5) * 0.06, r = 0.2 + R() * 0.07, g = at(ball(1, 10, 6), [x, 0.012, z], [0, R() * 6.28, 0], [r * (0.9 + R() * 0.3), 0.045, r]);
    P.push(paint(g, i % 2 ? '#a3a59e' : '#9a9d97', { grain: 0.12, gs: 9, warm: 0.05 })); pts.push(new V3(x, 0.05, z)); }
  const m = solid(P); m.castShadow = false; m.userData.points = pts; return m;
}

// ───────── 쓰레기통(나무 살) ─────────
export function trashBin() {
  const P = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; P.push(paint(at(rbox(0.105, 0.72, 0.025, 0.01), [Math.cos(a) * 0.25, 0.44, Math.sin(a) * 0.25], [0, -a + 1.5708, 0]), WOOD[i % 4], { dir: 'y', grain: 0.09, ao: [0.08, 0.3] })); }
  for (const y of [0.2, 0.7]) { const t = new THREE.TorusGeometry(0.262, 0.014, 5, 20); t.rotateX(Math.PI / 2); P.push(paint(at(t, [0, y, 0]), IRON, { grain: 0.02 })); }
  P.push(paint(at(cyl(0.235, 0.235, 0.74, 12), [0, 0.06, 0]), '#3a3d3e', { grain: 0.02, warm: 0 }));
  P.push(paint(lathe([[0.2, 0.8], [0.285, 0.8], [0.3, 0.83], [0.285, 0.86], [0.2, 0.86], [0.2, 0.8]], 14), IRON, { grain: 0.02 }));
  for (let i = 0; i < 3; i++) { const a = i * 2.094; P.push(paint(at(rbox(0.05, 0.1, 0.05, 0.012), [Math.cos(a) * 0.2, 0.05, Math.sin(a) * 0.2]), IRON, { grain: 0.02 })); }
  return solid(P);
}
