// 개멍 3D — 지도: 땅 높이 · 산책길(한 바퀴 도는 길) · 연못과 개울 · 땅/물 재질. 그림 파일 없이 전부 여기서 계산한다
import { THREE, rng, clamp, lerp, smooth, fbm, noise2, U } from './core.js?v=10';

export const SIZE = 260, GRID = 512, WATER = -0.3, PATH_W = 1.3;
const CELL = SIZE / GRID, HALF = SIZE / 2;

// ── 산책길: 연못을 돌고, 개울을 다리로 건너고, 동네 가장자리를 지나 정자 언덕에 올랐다 벚나무 숲으로 내려오는 한 바퀴
const CTRL = [[10, -60], [38, -58], [66, -38], [75, -6], [70, 26], [57, 50], [39, 62], [14, 58], [-12, 46], [-36, 44], [-60, 28], [-66, 2], [-56, -22], [-40, -38], [-20, -42], [-5, -52]];
const POND = { x: -38, z: 6, r: 15 }, POND2 = { x: -2, z: -92, r: 8 }, CREEK = [[-30, -6], [-24, -24], [-19, -42], [-16, -58], [-8, -74], [-3, -86]], HILL = { x: 40, z: 70 };
export const PLACES = { pond: POND, pond2: POND2, hill: HILL, creek: CREEK };
export const VILLAGE = { x: 90, z0: -50, z1: 38 };

const curve = new THREE.CatmullRomCurve3(CTRL.map((p) => new THREE.Vector3(p[0], 0, p[1])), true, 'centripetal');
const LEN0 = curve.getLength(), PN = Math.round(LEN0 / 0.25), pts = curve.getSpacedPoints(PN);
const PX = new Float32Array(PN), PZ = new Float32Array(PN), PH = new Float32Array(PN);
for (let i = 0; i < PN; i++) { PX[i] = pts[i].x; PZ[i] = pts[i].z; }
export const PATH_LEN = LEN0;
// 어떤 자리에서 가장 가까운 길 위의 거리 s
export function sNear(x, z) { let bi = 0, bd = 1e9; for (let i = 0; i < PN; i += 2) { const d = (PX[i] - x) ** 2 + (PZ[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } return bi * PSTEP; }
const PSTEP = LEN0 / PN;
// 길 위의 한 점(s = 길 따라 잰 거리 m, 한 바퀴 돌면 처음으로) → 자리와 가는 방향
export function pathAt(s, out = {}) {
  const f = ((s / PSTEP) % PN + PN) % PN, i = Math.floor(f), j = (i + 1) % PN, t = f - i, k = (i + 2) % PN, h = (i - 1 + PN) % PN;
  out.x = lerp(PX[i], PX[j], t); out.z = lerp(PZ[i], PZ[j], t);
  let tx = lerp(PX[j] - PX[h], PX[k] - PX[i], t), tz = lerp(PZ[j] - PZ[h], PZ[k] - PZ[i], t); const l = Math.hypot(tx, tz) || 1; out.tx = tx / l; out.tz = tz / l; return out;
}

// ── 땅 높이
function segDist(x, z, a, b) { const vx = b[0] - a[0], vz = b[1] - a[1], t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); }
function creekDist(x, z) { let d = 1e9; for (let i = 0; i < CREEK.length - 1; i++) d = Math.min(d, segDist(x, z, CREEK[i], CREEK[i + 1])); return d; }
function pondEdge(p, x, z) { const dx = x - p.x, dz = z - p.z, a = Math.atan2(dz, dx); return Math.hypot(dx, dz) - p.r * (0.82 + 0.36 * noise2(Math.cos(a) * 1.3 + p.x, Math.sin(a) * 1.3 + p.z)); }
// 물가까지의 거리(물 안쪽은 음수)
export function waterDist(x, z) { return Math.min(pondEdge(POND, x, z), pondEdge(POND2, x, z), creekDist(x, z) - 1.7 - 0.5 * noise2(x * 0.2, z * 0.2)); }
function baseH(x, z) {
  let h = 1.3 + (fbm(x * 0.011 + 7.3, z * 0.011 + 2.1, 4) - 0.5) * 5.4;
  h += 6.5 * Math.exp(-((x - HILL.x) ** 2 + (z - HILL.z) ** 2) / (2 * 27 * 27));
  h += Math.pow(smooth(90, 128, Math.hypot(x, z)), 1.4) * 10 * (0.7 + 0.6 * noise2(x * 0.03, z * 0.03));
  h = lerp(h, 1.7, smooth(78, 86, x) * smooth(108, 100, x) * smooth(-64, -54, z) * smooth(52, 42, z));   // 동네 집터는 평평하게
  return h;
}
function carved(x, z) {   // 물가는 낮고 평평하게, 물속은 오목하게
  let h = baseH(x, z); const wd = waterDist(x, z);
  h = lerp(h, 0.22 + 0.25 * noise2(x * 0.15, z * 0.15), smooth(9, 1.2, wd));
  return lerp(h, WATER - 1.25, smooth(0.7, -2.6, wd));
}

const H = new Float32Array(GRID * GRID), PD = new Float32Array(GRID * GRID).fill(99), VAR = new Float32Array(GRID * GRID), MASK = new Float32Array(GRID * GRID).fill(1);
const gx = (i) => (i + 0.5) * CELL - HALF;   // 격자 칸 가운데의 자리
export let BRIDGE = null;
(function bake() {
  const NI = new Int32Array(GRID * GRID).fill(-1);
  // 길 높이 — 길 따라 고르게 다듬는다(옆으로 기울지 않게 땅도 여기에 맞춘다)
  const raw = new Float32Array(PN); for (let i = 0; i < PN; i++) raw[i] = Math.max(carved(PX[i], PZ[i]), 0.3);
  const WIN = 28; for (let i = 0; i < PN; i++) { let s = 0; for (let k = -WIN; k <= WIN; k++) s += raw[(i + k + PN) % PN]; PH[i] = s / (WIN * 2 + 1); }
  // 다리 — 길이 개울과 만나는 곳
  let bi = 0, bd = 1e9; for (let i = 0; i < PN; i++) { const d = creekDist(PX[i], PZ[i]); if (d < bd) { bd = d; bi = i; } }
  const bp = pathAt(bi * PSTEP), BL = 8.5; BRIDGE = { x: bp.x, z: bp.z, tx: bp.tx, tz: bp.tz, len: BL, w: 2.5, s: bi * PSTEP, y: (PH[(bi - 17 + PN) % PN] + PH[(bi + 17) % PN]) / 2 + 0.12, arch: 0.5 };
  for (let k = -24; k <= 24; k++) { const i = (bi + k + PN) % PN, u = Math.abs(k) / 24; PH[i] = lerp(BRIDGE.y, PH[i], smooth(0.7, 1, u)); }
  // 길까지의 거리(가까운 칸에만 찍는다) + 가장 가까운 길 점
  const R = Math.ceil(7 / CELL);
  for (let k = 0; k < PN; k++) { const ci = Math.floor((PX[k] + HALF) / CELL), cj = Math.floor((PZ[k] + HALF) / CELL);
    for (let j = Math.max(0, cj - R); j <= Math.min(GRID - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(GRID - 1, ci + R); i++) { const d = Math.hypot(gx(i) - PX[k], gx(j) - PZ[k]), q = i + j * GRID; if (d < PD[q]) { PD[q] = d; NI[q] = k; } } }
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const q = i + j * GRID, x = gx(i), z = gx(j), wd = waterDist(x, z); let h = carved(x, z);
    if (NI[q] >= 0) h = lerp(h, PH[NI[q]] - 0.03, smooth(5.2, 1.7, PD[q]) * smooth(-0.6, 1.6, wd));
    H[q] = h; VAR[q] = fbm(x * 0.045 + 31, z * 0.045 + 17, 3);
  }
})();
function bil(A, x, z) { const fx = clamp((x + HALF) / CELL - 0.5, 0, GRID - 1.001), fz = clamp((z + HALF) / CELL - 0.5, 0, GRID - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, q = i + j * GRID; return lerp(lerp(A[q], A[q + 1], u), lerp(A[q + GRID], A[q + GRID + 1], u), v); }
export const terrainAt = (x, z) => bil(H, x, z);
export const pathDistAt = (x, z) => bil(PD, x, z);
export const varAt = (x, z) => bil(VAR, x, z);
// 다리 위 높이(다리 밖이면 null)
export function bridgeY(x, z) { const b = BRIDGE, dx = x - b.x, dz = z - b.z, u = dx * b.tx + dz * b.tz, v = -dx * b.tz + dz * b.tx; if (Math.abs(u) > b.len / 2 || Math.abs(v) > b.w / 2) return null; const t = u / (b.len / 2); return b.y + b.arch * (1 - t * t); }
// 발 딛는 높이 — 땅, 다리 위에선 다리 바닥
export function groundAt(x, z) { const by = bridgeY(x, z), h = bil(H, x, z); return by != null && by > h ? by : h; }
// 풀이 안 나는 자리 찍기(소품·나무 밑동)
export function clearGrass(x, z, r) { const R = Math.ceil(r / CELL) + 1, ci = Math.floor((x + HALF) / CELL), cj = Math.floor((z + HALF) / CELL); for (let j = Math.max(0, cj - R); j <= Math.min(GRID - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(GRID - 1, ci + R); i++) { const q = i + j * GRID, d = Math.hypot(gx(i) - x, gx(j) - z); MASK[q] = Math.min(MASK[q], smooth(r * 0.6, r * 1.15, d)); } }

// 높이 · 길까지 거리 · 얼룩 · 풀 자리를 한 장의 표로(풀과 물이 꼭짓점에서 읽는다)
export const mapTex = new THREE.DataTexture(new Uint16Array(GRID * GRID * 4), GRID, GRID, THREE.RGBAFormat, THREE.HalfFloatType);
mapTex.magFilter = mapTex.minFilter = THREE.LinearFilter; mapTex.wrapS = mapTex.wrapT = THREE.ClampToEdgeWrapping;
export function refreshMap() { const d = mapTex.image.data, f = THREE.DataUtils.toHalfFloat; for (let q = 0; q < GRID * GRID; q++) { d[q * 4] = f(H[q]); d[q * 4 + 1] = f(Math.min(PD[q], 60)); d[q * 4 + 2] = f(VAR[q]); d[q * 4 + 3] = f(MASK[q]); } mapTex.needsUpdate = true; }
refreshMap();

// 땅·풀이 같이 쓰는 셰이더 조각
export const MAP_GLSL = `
uniform sampler2D uMap;
vec4 mapAt(vec2 xz) { return texture2D(uMap, xz / ${SIZE.toFixed(1)} + 0.5); }
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y); }
uniform vec3 uG1, uG2, uG3;
// 구름 그늘이 들판 위를 천천히 지나간다
uniform float uCloudT, uCloudK;
float cloudShade(vec2 p) { float n = vnoise(p * 0.013 + vec2(uCloudT, uCloudT * 0.6)) * 0.62 + vnoise(p * 0.034 - vec2(uCloudT * 0.7, 0.2)) * 0.38; return mix(1.0, mix(0.74, 1.07, smoothstep(0.36, 0.62, n)), uCloudK); }
vec3 grassCol(vec2 xz, float var) { vec3 g = mix(uG1, uG2, smoothstep(0.3, 0.7, var)); g = mix(g, uG3, smoothstep(0.5, 0.85, vnoise(xz * 0.05 + 11.0)) * 0.55); return g * (0.9 + 0.2 * vnoise(xz * 0.4)); }
`;
export const GU = { uCloudT: { value: 0 }, uCloudK: { value: 1 }, uMap: { value: mapTex }, uG1: { value: new THREE.Color('#4d8438') }, uG2: { value: new THREE.Color('#6fa040') }, uG3: { value: new THREE.Color('#a3b955') } };

// ── 땅
export function makeTerrain() {
  const N = 256, geo = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * (N + 1) * 3), Nn = new Float32Array((N + 1) * (N + 1) * 3), I = new Uint32Array(N * N * 6), st = SIZE / N, e = CELL;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const q = (i + j * (N + 1)) * 3, x = i * st - HALF, z = j * st - HALF; P[q] = x; P[q + 1] = terrainAt(x, z); P[q + 2] = z; const nx = terrainAt(x - e, z) - terrainAt(x + e, z), nz = terrainAt(x, z - e) - terrainAt(x, z + e), l = Math.hypot(nx, 2 * e, nz); Nn[q] = nx / l; Nn[q + 1] = 2 * e / l; Nn[q + 2] = nz / l; }
  let k = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i + j * (N + 1), b = a + 1, c = a + N + 1, d = c + 1; I[k++] = a; I[k++] = c; I[k++] = b; I[k++] = b; I[k++] = c; I[k++] = d; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); geo.setIndex(new THREE.BufferAttribute(I, 1));
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GU, { uSand: { value: new THREE.Color('#e3c896') }, uSand2: { value: new THREE.Color('#cfae7c') }, uMud: { value: new THREE.Color('#8f7a58') }, uRock: { value: new THREE.Color('#8d8a78') } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + MAP_GLSL + 'uniform vec3 uSand, uSand2, uMud, uRock;')
      .replace('#include <map_fragment>', `
        vec4 mp = mapAt(vWP.xz); float n1 = vnoise(vWP.xz * 1.6), n2 = vnoise(vWP.xz * 7.0), n3 = vnoise(vWP.xz * 23.0);
        vec3 col = grassCol(vWP.xz, mp.b) * (0.9 + 0.1 * n2);                                   // 풀 밑 흙빛을 조금 어둡게(풀잎이 위를 덮는다)
        col = mix(col, uG1 * 0.55, (1.0 - mp.a) * 0.6);
        col = mix(col, uMud * 1.05, smoothstep(${(PATH_W + 1.5).toFixed(2)}, ${(PATH_W + 0.2).toFixed(2)}, mp.g + (n1 - 0.5) * 0.9) * 0.55);       // 길가는 풀이 성기고 흙이 비친다                                           // 나무·소품 밑은 그늘진 흙
        float pe = smoothstep(${(PATH_W + 0.3).toFixed(2)}, ${(PATH_W - 0.25).toFixed(2)}, mp.g + (n1 - 0.5) * 0.7);   // 길(가장자리는 울퉁불퉁)
        vec3 sand = mix(uSand2, uSand, smoothstep(0.25, 0.8, n1 * 0.6 + n2 * 0.4)); sand *= 0.93 + 0.14 * n3; sand = mix(sand, uSand2 * 0.82, smoothstep(0.55, 1.0, mp.g / ${PATH_W.toFixed(2)}) * 0.45);
        sand *= 1.0 - 0.16 * smoothstep(0.74, 0.9, vnoise(vWP.xz * 11.0));                           // 자잘한 돌
        col = mix(col, sand, pe);
        float shore = smoothstep(${(WATER + 0.55).toFixed(2)}, ${(WATER + 0.08).toFixed(2)}, vWP.y + (n1 - 0.5) * 0.18); col = mix(col, mix(uSand2, uMud, smoothstep(${(WATER + 0.25).toFixed(2)}, ${(WATER - 0.1).toFixed(2)}, vWP.y)), shore);
        col = mix(col, uMud * vec3(0.55, 0.7, 0.75), smoothstep(${(WATER - 0.05).toFixed(2)}, ${(WATER - 0.9).toFixed(2)}, vWP.y));     // 물속
        diffuseColor.rgb = col * cloudShade(vWP.xz);`);
  };
  const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.name = 'terrain'; return mesh;
}

// ── 물(연못 · 개울) — 깊이에 따라 맑고 짙어지고, 물가엔 거품 띠, 잔물결과 햇빛 반짝임
export function makeWater(sky) {
  const geo = new THREE.PlaneGeometry(150, 170, 1, 1).rotateX(-Math.PI / 2); geo.translate(-28, WATER, -30);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), { uMap: GU.uMap, uTime: U.time, uSun: sky.uSunDir, uSunCol: sky.uSunCol, uSkyTop: sky.uTop, uSkyHor: sky.uHor, uShallow: { value: new THREE.Color('#7fd6c8') }, uDeep: { value: new THREE.Color('#1f6f86') } }),
    vertexShader: `varying vec3 vWP;
#include <fog_pars_vertex>
      void main() { vWP = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vWP; uniform float uTime; uniform vec3 uSun, uSunCol, uSkyTop, uSkyHor, uShallow, uDeep;
#include <common>
#include <fog_pars_fragment>
      ${MAP_GLSL}
      float wav(vec2 p) { return vnoise(p + uTime * vec2(0.21, 0.13)) + 0.6 * vnoise(p * 2.3 - uTime * vec2(0.17, 0.26)) + 0.3 * vnoise(p * 5.1 + uTime * 0.4); }
      void main() {
        float depth = ${WATER.toFixed(2)} - mapAt(vWP.xz).r; if (depth < -0.02) discard;
        vec2 p = vWP.xz * 0.9; float e = 0.12, h0 = wav(p); vec3 n = normalize(vec3((h0 - wav(p + vec2(e, 0.0))) * 0.5, 1.0, (h0 - wav(p + vec2(0.0, e))) * 0.5));
        vec3 v = normalize(cameraPosition - vWP); float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        vec3 r = reflect(-v, n); vec3 skyc = mix(uSkyHor, uSkyTop, pow(max(r.y, 0.0), 0.5));
        vec3 body = mix(uShallow, uDeep, smoothstep(0.0, 1.1, depth));
        vec3 col = mix(body, skyc, 0.25 + 0.6 * fr);
        col += uSunCol * pow(max(dot(r, uSun), 0.0), 220.0) * 2.5 + uSunCol * step(0.985, vnoise(vWP.xz * 9.0 + n.xz * 6.0 + uTime * 0.6)) * smoothstep(0.2, 0.0, abs(r.y - uSun.y)) * 0.5;   // 햇빛 반짝임
        float foam = smoothstep(0.16, 0.0, depth - 0.07 * sin(uTime * 1.3 + vWP.x * 0.8 + vWP.z * 0.6) - 0.1 * vnoise(vWP.xz * 2.2 + uTime * 0.2));   // 물가 거품 띠(천천히 드나든다)
        col = mix(col, vec3(1.0), foam * 0.85);
        float a = mix(0.55, 0.93, smoothstep(0.0, 0.7, depth)) + fr * 0.3 + foam;
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
#include <fog_fragment>
      }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 2; mesh.name = 'water'; return mesh;
}

// ── 먼 산(겹겹이 옅어지는 능선)
export function makeMountains(sky) {
  const g = new THREE.Group(), rnd = rng(77);
  [[340, 78, '#7fa27a', 0.38], [520, 140, '#86a6b4', 0.62], [800, 250, '#a3bdd0', 0.8]].forEach(([R, hgt, color, haze], li) => {
    const seg = 160, P = [], I = [], off = rnd() * 100;
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = fbm(c * 2.2 + off, s * 2.2 + off, 4), n2 = fbm(c * 7 + off, s * 7, 3); const h = hgt * (0.35 + 1.1 * n + 0.25 * n2); P.push(c * R, -20, s * R, c * R, h, s * R); }
    for (let i = 0; i < seg; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I);
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { uCol: { value: new THREE.Color(color) }, uHor: sky.uHor, uSunCol: sky.uSunCol, uHaze: { value: haze }, uLight: sky.uAmb },
      vertexShader: 'varying float vY; void main() { vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uCol, uHor, uSunCol; uniform float uHaze, uLight; varying float vY; void main() { vec3 c = uCol * uLight; c = mix(c, uHor, uHaze); c = mix(uHor, c, smoothstep(-20.0, ${(hgt * 0.5).toFixed(1)}, vY) * 0.85 + 0.15); gl_FragColor = vec4(c, 1.0); }` });
    const m = new THREE.Mesh(geo, mat); m.renderOrder = -5 + li; m.frustumCulled = false; g.add(m);
  });
  return g;
}

// ── 나무·꽃 자리 뽑기(길·물을 피해서)
export function scatter(seed, count, test) {
  const rnd = rng(seed), out = []; let guard = 0;
  while (out.length < count && guard++ < count * 60) { const x = (rnd() - 0.5) * SIZE * 0.98, z = (rnd() - 0.5) * SIZE * 0.98, r = test(x, z, rnd); if (r) out.push({ x, z, y: terrainAt(x, z), s: typeof r === 'number' ? r : 1, a: rnd() * 6.283, r: rnd() }); }
  return out;
}
