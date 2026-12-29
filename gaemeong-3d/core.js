// 개멍 3D — 여러 파일이 같이 쓰는 것(three 한 벌 · 난수 · 잡음 · 도형 합치기 · 색). 단위는 미터, 위가 +Y, 앞이 +Z
import * as THREE from '../vendor/three/three.module.min.js';
export { THREE };

// 같은 씨앗이면 늘 같은 난수
export function rng(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// 부드럽게 따라가기(프레임 속도와 무관) — k가 클수록 빨리 붙는다
export const damp = (cur, target, k, dt) => cur + (target - cur) * (1 - Math.exp(-k * dt));

// 값 잡음(2D) · 겹친 잡음
function h2(x, y) { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
export function noise2(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v); }
export function fbm(x, y, oct = 4) { let a = 0.5, f = 1, s = 0, n = 0; for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); n += a; a *= 0.5; f *= 2.03; } return s / n; }

// 도형에 색 입히기 — 색 하나, 또는 (x, y, z, 법선y) => THREE.Color 를 주는 함수
const _c = new THREE.Color();
export function tint(geo, color) {
  const pos = geo.attributes.position, nor = geo.attributes.normal, arr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const c = typeof color === 'function' ? color(pos.getX(i), pos.getY(i), pos.getZ(i), nor ? nor.getY(i) : 0) : _c.set(color); arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3)); return geo;
}
// 도형 옮기기·돌리기·늘리기 — at(geo, [x,y,z], [rx,ry,rz], 배율 또는 [sx,sy,sz])
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function at(geo, p = [0, 0, 0], r = [0, 0, 0], s = 1) { _s.set(...(Array.isArray(s) ? s : [s, s, s])); _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s); geo.applyMatrix4(_m); return geo; }
// 도형 여러 개를 하나로(그리기 한 번) — position · normal · color 만 남긴다. 색이 없으면 흰색
export function mergeGeos(list) {
  let nv = 0, ni = 0; const gs = list.map((g) => { const n = g.index ? g : g.toNonIndexed(); if (!n.attributes.normal) n.computeVertexNormals(); return n; });
  gs.forEach((g) => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3).fill(1), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let vo = 0, io = 0;
  gs.forEach((g) => { const c = g.attributes.position.count; P.set(g.attributes.position.array.subarray(0, c * 3), vo * 3); N.set(g.attributes.normal.array.subarray(0, c * 3), vo * 3); if (g.attributes.color) C.set(g.attributes.color.array.subarray(0, c * 3), vo * 3);
    if (g.index) { for (let i = 0; i < g.index.count; i++) I[io++] = g.index.array[i] + vo; } else { for (let i = 0; i < c; i++) I[io++] = vo + i; } vo += c; });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}
// 색을 입힌 도형용 재질(빛 · 그림자 · 안개를 그대로 받는다)
export function paintMat(opts = {}) { return new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, opts)); }

// 모든 재질이 같이 보는 값(시간 · 바람 · 개 자리) — main이 매 프레임 채운다
export const U = { time: { value: 0 }, wind: { value: new THREE.Vector2(0.8, 0.6) }, windAmp: { value: 1 }, dogPos: { value: new THREE.Vector3() }, mePos: { value: new THREE.Vector3() } };
