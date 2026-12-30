// 개멍 3D — 풀 · 꽃 · 나무. 풀은 카메라를 따라다니는 잎 수만 장(바람에 눕고, 개가 지나가면 헤쳐진다), 나무는 솜사탕 같은 잎 뭉치
import { THREE, rng, clamp, lerp, tint, at, mergeGeos, paintMat, U } from './core.js?v=10';
import { MAP_GLSL, GU, WATER, PATH_W } from './world.js?v=10';

// 재질이 두 면을 다 그려도 법선을 뒤집지 않게(풀잎 · 나뭇잎은 앞뒤가 같은 빛을 받는다)
const NOFLIP = 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;';

// ── 풀: 한 장짜리 잎을 수만 번 — 자리는 카메라 둘레를 맴돌며 되쓴다(끝없는 풀밭)
function grassLayer({ count, S, w, h, near0, near1, seed }) {
  const blade = [], idx = [], SEG = 3; for (let i = 0; i <= SEG; i++) { const t = i / SEG, hw = 0.5 * (1 - Math.pow(t, 1.6) * 0.92); if (i < SEG) blade.push(-hw, t, 0, hw, t, 0); else blade.push(0, 1, 0); }
  for (let i = 0; i < SEG - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } idx.push((SEG - 1) * 2, (SEG - 1) * 2 + 1, SEG * 2);
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(blade, 3)); geo.setIndex(idx);
  const rnd = rng(seed), off = new Float32Array(count * 4), n = Math.ceil(Math.sqrt(count)), cs = S / n;
  for (let i = 0; i < count; i++) { off[i * 4] = ((i % n) + rnd()) * cs; off[i * 4 + 1] = (Math.floor(i / n) + rnd()) * cs; off[i * 4 + 2] = rnd(); off[i * 4 + 3] = rnd(); }
  geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); geo.instanceCount = count;
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), uni = { uCam: { value: new THREE.Vector3() } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GU, uni, { uTime: U.time, uWind: U.wind, uWindAmp: U.windAmp, uDog: U.dogPos, uMe: U.mePos });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aOff; uniform vec3 uCam, uDog, uMe; uniform float uTime, uWindAmp; uniform vec2 uWind; varying float vT; varying float vR; varying vec3 vG; ${MAP_GLSL}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `
        vec2 wxz = floor((uCam.xz - aOff.xy) / ${S.toFixed(1)} + 0.5) * ${S.toFixed(1)} + aOff.xy; vec4 mp = mapAt(wxz); float dist = distance(wxz, uCam.xz);
        float dens = smoothstep(${(PATH_W + 0.0).toFixed(2)}, ${(PATH_W + 0.8).toFixed(2)}, mp.g + (aOff.z - 0.5) * 0.6) * smoothstep(${(WATER + 0.12).toFixed(2)}, ${(WATER + 0.5).toFixed(2)}, mp.r) * mp.a;
        float fade = (1.0 - smoothstep(${(S * 0.36).toFixed(1)}, ${(S * 0.5).toFixed(1)}, dist)) * smoothstep(${near0.toFixed(1)}, ${near1.toFixed(1)}, dist + 0.001);
        float hgt = ${h.toFixed(3)} * (0.5 + 0.95 * aOff.w) * (0.65 + 0.7 * mp.b) * step(aOff.z * 0.6, dens) * dens * fade;
        float ang = aOff.z * 6.2832; vec2 dir = vec2(cos(ang), sin(ang));
        float wv = vnoise(wxz * 0.11 - uTime * uWind * 0.55), gust = sin(uTime * 1.9 + wxz.x * 0.5 + wxz.y * 0.4 + aOff.w * 6.0);
        vec2 bend = uWind * (0.12 + 0.62 * wv * wv) * uWindAmp + dir.yx * vec2(1.0, -1.0) * 0.05 * gust + (dir - 0.5) * 0.12;
        vec2 dd = wxz - uDog.xz; float push = smoothstep(0.6, 0.05, length(dd)); bend += normalize(dd + 1e-4) * push * 1.1; hgt *= 1.0 - 0.4 * push;        // 개가 헤치고 간다
        dd = wxz - uMe.xz; push = smoothstep(0.5, 0.05, length(dd)); bend += normalize(dd + 1e-4) * push * 0.9; hgt *= 1.0 - 0.35 * push;
        float t = position.y, cv = t * t;
        vec3 transformed = vec3(wxz.x, mp.r, wxz.y); transformed.xz += dir * position.x * ${w.toFixed(3)} * (0.7 + 0.6 * aOff.w) * step(0.001, hgt) + bend * cv * hgt;
        transformed.y += t * hgt * (1.0 - 0.22 * min(dot(bend, bend), 1.5) * cv);
        vT = t; vR = aOff.w; vG = grassCol(wxz, mp.b) * (1.0 + 0.5 * wv * t * uWindAmp) * cloudShade(wxz);`);                                                                  // 바람결 따라 풀빛이 일렁인다
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; varying float vR; varying vec3 vG;')
      .replace('#include <normal_fragment_begin>', NOFLIP)
      .replace('#include <map_fragment>', 'diffuseColor.rgb = mix(vG * 0.58, vG * 1.28 + vec3(0.05, 0.06, 0.0), vT * vT * 0.4 + vT * 0.6) * (0.9 + 0.2 * vR);');
  };
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData.uCam = uni.uCam; return mesh;
}
export function makeGrass(q = 1) {
  const g = new THREE.Group(), near = grassLayer({ count: Math.round(70000 * q), S: 24, w: 0.05, h: 0.3, near0: -1, near1: 0, seed: 11 }), far = grassLayer({ count: Math.round(60000 * q), S: 84, w: 0.2, h: 0.4, near0: 6.5, near1: 11, seed: 12 });
  g.add(near, far); g.userData.update = (focus) => { near.userData.uCam.value.copy(focus); far.userData.uCam.value.copy(focus); }; g.userData.thin = (f) => { near.geometry.instanceCount = Math.floor(near.geometry.instanceCount * f); far.geometry.instanceCount = Math.floor(far.geometry.instanceCount * f); }; return g;
}

// ── 꽃: 풀밭 여기저기 무리 지어(코스모스 · 데이지 · 민들레)
export function makeFlowers(q = 1) {
  const S = 46, count = Math.round(9000 * q), P = [], C = [], I = [], col = new THREE.Color();
  // 줄기(가는 세모) + 꽃송이(꽃잎 6장 부채)
  P.push(-0.012, 0, 0, 0.012, 0, 0, 0, 1, 0); C.push(0.25, 0.5, 0.2, 0.25, 0.5, 0.2, 0.35, 0.6, 0.25); I.push(0, 1, 2);
  const N = 6; for (let i = 0; i < N; i++) { const a0 = i / N * 6.283, a1 = (i + 0.5) / N * 6.283, a2 = (i + 1) / N * 6.283, b = P.length / 3; P.push(0, 1.0, 0, Math.cos(a0) * 0.35, 1.02, Math.sin(a0) * 0.35, Math.cos(a1) * 1.0, 1.06, Math.sin(a1) * 1.0, Math.cos(a2) * 0.35, 1.02, Math.sin(a2) * 0.35); C.push(1, 0.85, 0.2, 2, 2, 2, 2, 2, 2, 2, 2, 2); I.push(b, b + 2, b + 1, b, b + 3, b + 2); }
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
  const rnd = rng(31), off = new Float32Array(count * 4); for (let i = 0; i < count; i++) { off[i * 4] = rnd() * S; off[i * 4 + 1] = rnd() * S; off[i * 4 + 2] = rnd(); off[i * 4 + 3] = rnd(); }
  geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); geo.instanceCount = count;
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true }), uCam = { value: new THREE.Vector3() };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GU, { uCam, uTime: U.time, uWind: U.wind, uDog: U.dogPos });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aOff; uniform vec3 uCam, uDog; uniform float uTime; uniform vec2 uWind; varying vec3 vPet; ${MAP_GLSL}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `
        vec2 wxz = floor((uCam.xz - aOff.xy) / ${S.toFixed(1)} + 0.5) * ${S.toFixed(1)} + aOff.xy; vec4 mp = mapAt(wxz); float dist = distance(wxz, uCam.xz);
        float pat = smoothstep(0.56, 0.7, vnoise(wxz * 0.09 + 40.0)) + smoothstep(0.75, 0.9, vnoise(wxz * 0.3 + 7.0)) * 0.5;                                    // 무리 지어 핀다
        float ok = step(aOff.z, pat) * smoothstep(${(PATH_W + 0.3).toFixed(2)}, ${(PATH_W + 1.0).toFixed(2)}, mp.g) * smoothstep(${(WATER + 0.2).toFixed(2)}, ${(WATER + 0.6).toFixed(2)}, mp.r) * mp.a * (1.0 - smoothstep(${(S * 0.36).toFixed(1)}, ${(S * 0.5).toFixed(1)}, dist));
        float kind = floor(vnoise(wxz * 0.045 + 90.0) * 3.99 + aOff.w * 0.8), hgt = (kind < 1.5 ? 0.42 : 0.2) * (0.7 + 0.6 * aOff.w) * ok, sz = (kind < 1.5 ? 0.1 : 0.065) * (0.8 + 0.5 * aOff.z) * step(0.01, ok);
        vPet = kind < 0.5 ? vec3(0.98, 0.52, 0.72) : kind < 1.5 ? vec3(1.0, 0.86, 0.92) : kind < 2.5 ? vec3(1.0, 0.97, 0.9) : vec3(1.0, 0.82, 0.2);
        float sway = sin(uTime * 1.6 + wxz.x * 0.6 + wxz.y * 0.5) * 0.05 + 0.08 * vnoise(wxz * 0.11 - uTime * uWind * 0.55); vec2 dd = wxz - uDog.xz; float push = smoothstep(0.5, 0.05, length(dd));
        float ang = aOff.w * 6.2832, ca = cos(ang), sa = sin(ang); vec3 lp = position; float head = step(0.99, lp.y); lp.y = min(lp.y, 1.0) + (position.y - 1.0) * 0.0;
        vec2 hx = vec2(ca * position.x - sa * position.z, sa * position.x + ca * position.z);
        vec3 transformed = vec3(wxz.x, mp.r, wxz.y); transformed.xz += hx * mix(1.0, sz, head) + (uWind * sway + normalize(dd + 1e-4) * push * 0.5) * lp.y * hgt * 2.0; transformed.y += lp.y * hgt * (1.0 - 0.5 * push) + (position.y - 1.0) * sz * head + hx.x * 0.35 * sz * head;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPet;').replace('#include <normal_fragment_begin>', NOFLIP)
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.r > 1.5 ? vPet : vColor;');
  };
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData.update = (focus) => uCam.value.copy(focus); return mesh;
}

// ── 나무
let leafTex = null;
function leafTexture() {   // 잎 뭉치 한 장(흰색 — 색은 재질이 곱한다)
  if (leafTex) return leafTex; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), rnd = rng(5); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 84, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = 24 + rnd() * 20, v = 200 + Math.floor(rnd() * 55); g.save(); g.translate(x, y); g.rotate(rnd() * 6.283); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, s, s * 0.58, 0, 0, 6.283); g.fill(); g.restore(); }
  leafTex = new THREE.CanvasTexture(c); leafTex.anisotropy = 4; return leafTex;
}
// 휜 가지 하나(굵기가 줄어드는 관)
function limb(p0, p1, r0, r1, bend = [0, 0, 0], seg = 5, rad = 7) {
  const P = [], I = [], a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1), m = a.clone().lerp(b, 0.5).add(new THREE.Vector3(...bend)), cv = new THREE.QuadraticBezierCurve3(a, m, b), up = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const s = i / seg; cv.getPoint(s, p); cv.getTangent(s, t); u.crossVectors(t, Math.abs(t.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : up).normalize(); v.crossVectors(t, u); const r = lerp(r0, r1, s) * (i === 0 ? 1.35 : 1); for (let j = 0; j < rad; j++) { const an = j / rad * 6.283; P.push(p.x + (u.x * Math.cos(an) + v.x * Math.sin(an)) * r, p.y + (u.y * Math.cos(an) + v.y * Math.sin(an)) * r, p.z + (u.z * Math.cos(an) + v.z * Math.sin(an)) * r); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a0 = i * rad + j, a1 = i * rad + (j + 1) % rad, b0 = a0 + rad, b1 = a1 + rad; I.push(a0, b0, a1, a1, b0, b1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// 잎 뭉치들 — 뭉치마다 겉면에 네모 잎판을 흩뿌린다(네모는 늘 카메라를 본다, 법선은 뭉치 바깥쪽이라 둥글게 빛을 받는다)
function foliage(blobs, per, seed, center, leafSize = 0.62) {
  const rnd = rng(seed), P = [], N = [], Cn = [], UV = [], Col = [], I = [], c = new THREE.Vector3(...center), p = new THREE.Vector3(), n = new THREE.Vector3(); let lo = 1e9, hi = -1e9; blobs.forEach((b) => { lo = Math.min(lo, b[1] - b[3]); hi = Math.max(hi, b[1] + b[3]); });
  blobs.forEach((b) => { for (let k = 0; k < per; k++) {
    const y = 1 - rnd() * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = rnd() * 6.283; n.set(Math.cos(a) * r, y, Math.sin(a) * r); p.set(b[0], b[1], b[2]).addScaledVector(n, b[3] * (0.82 + rnd() * 0.25));
    const nn = p.clone().sub(c).normalize().lerp(n, 0.45).normalize(), sz = b[3] * leafSize * (0.8 + rnd() * 0.5), rot = rnd() * 6.283, ca = Math.cos(rot), sa = Math.sin(rot), hgt = clamp((p.y - lo) / (hi - lo), 0, 1), sh = (0.62 + 0.5 * hgt) * (0.88 + rnd() * 0.24) * (0.8 + 0.2 * Math.min(1, p.distanceTo(c) / (b[3] * 1.2))), base = P.length / 3;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, yy]) => { P.push(p.x, p.y, p.z); N.push(nn.x, nn.y, nn.z); Cn.push((x * ca - yy * sa) * sz, (x * sa + yy * ca) * sz); UV.push(x * 0.5 + 0.5, yy * 0.5 + 0.5); Col.push(sh, sh, sh); });
    I.push(base, base + 1, base + 2, base, base + 2, base + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCorner', new THREE.Float32BufferAttribute(Cn, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(Col, 3)); g.setIndex(I); return g;
}
const BILLBOARD = `
  vec4 mvPosition = vec4(transformed, 1.0); float isc = 1.0;
  #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition; isc = length(instanceMatrix[0].xyz);
  #endif
  float ph = mvPosition.x * 0.31 + mvPosition.z * 0.27, sw = sin(uTime * 1.25 + ph) * 0.6 + sin(uTime * 2.3 + ph * 2.1) * 0.4;
  mvPosition.xz += uWind * sw * 0.07 * isc * clamp(transformed.y * 0.25, 0.0, 1.5);                 // 우듬지가 바람에 천천히 흔들린다
  mvPosition = modelViewMatrix * mvPosition;
  float fl = sin(uTime * 3.1 + ph * 5.0 + aCorner.x * 9.0) * 0.07; mat2 rm = mat2(cos(fl), -sin(fl), sin(fl), cos(fl));   // 잎판이 살랑거린다
  mvPosition.xy += rm * aCorner * isc;
  gl_Position = projectionMatrix * mvPosition;`;
// 카메라 코앞의 잎과 줄기는 점점이 비워 시야를 가리지 않는다(x: 완전히 비는 거리, y: 흐려지는 폭)
export const leafFade = { value: new THREE.Vector2(3, 4) };
function foliageMat(color, tex) {
  const mat = new THREE.MeshLambertMaterial({ color, alphaMap: tex, alphaTest: 0.42, vertexColors: true, side: THREE.DoubleSide });
  const patch = (sh) => { sh.uniforms.uTime = U.time; sh.uniforms.uWind = U.wind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCorner; uniform float uTime; uniform vec2 uWind;').replace('#include <project_vertex>', BILLBOARD); };
  mat.onBeforeCompile = (sh) => { patch(sh); sh.uniforms.uLeafFade = leafFade; sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', NOFLIP).replace('void main() {', 'uniform vec2 uLeafFade;\nvoid main() {\n  { float cd = length(vViewPosition), dh = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); if (cd < uLeafFade.x * 1.0 + uLeafFade.y * 1.0 * dh) discard; }'); };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: tex, alphaTest: 0.42 }); depth.onBeforeCompile = patch;
  return { mat, depth };
}
const BARK = (dark, light) => (x, y, z, ny) => new THREE.Color(dark).lerp(new THREE.Color(light), clamp(0.25 + ny * 0.5 + y * 0.08, 0, 1));
// 나무 종류 — 줄기(가지) 도형과 잎 뭉치 [x, y, z, 반지름]
function treeKinds() {
  const rnd = rng(99), ring = (n, y, r, br, jit = 0.25) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + rnd(); return [Math.cos(a) * r * (1 + (rnd() - 0.5) * jit), y + (rnd() - 0.5) * br * 0.6, Math.sin(a) * r * (1 + (rnd() - 0.5) * jit), br * (0.85 + rnd() * 0.3)]; });
  const K = {};
  K.round = { trunk: [limb([0, 0, 0], [0.1, 2.6, 0], 0.26, 0.15, [0.12, 0, 0.05]), limb([0.1, 2.4, 0], [0.9, 3.7, 0.2], 0.13, 0.05), limb([0.08, 2.3, 0], [-0.8, 3.6, -0.3], 0.13, 0.05), limb([0.1, 2.5, 0], [0.1, 3.9, 0.7], 0.12, 0.05)], bark: ['#5b4330', '#9a7650'],
    blobs: [...ring(6, 3.9, 1.45, 1.25), ...ring(4, 4.9, 0.8, 1.2), [0, 5.5, 0, 1.15]], per: 30, colors: ['#5fa83a', '#7dbb3e', '#4c9440'], center: [0, 4.2, 0] };
  K.zelkova = { trunk: [limb([0, 0, 0], [0, 2.3, 0], 0.62, 0.42, [0.1, 0, 0]), limb([0, 2.0, 0], [2.6, 5.0, 0.6], 0.3, 0.1, [0.2, 0.5, 0]), limb([0, 2.0, 0], [-2.4, 5.2, -0.8], 0.3, 0.1, [-0.2, 0.5, 0]), limb([0, 2.1, 0], [0.5, 5.6, 2.4], 0.28, 0.1, [0, 0.5, 0.2]), limb([0, 2.1, 0], [-0.6, 5.8, -2.3], 0.28, 0.1, [0, 0.5, -0.2]), limb([0, 2.2, 0], [0.2, 6.6, 0], 0.26, 0.09)], bark: ['#4e3d2f', '#8c7257'],
    blobs: [...ring(9, 5.6, 4.0, 2.0), ...ring(7, 7.0, 2.5, 2.0), ...ring(3, 8.2, 1.0, 1.8), [0, 8.9, 0, 1.7]], per: 34, colors: ['#4f9a3c'], center: [0, 6.4, 0], leaf: 0.5 };
  K.cherry = { trunk: [limb([0, 0, 0], [0.2, 1.9, 0], 0.22, 0.15, [0.15, 0, 0]), limb([0.2, 1.7, 0], [1.4, 3.1, 0.3], 0.12, 0.04, [0, 0.2, 0]), limb([0.2, 1.7, 0], [-1.2, 3.2, -0.4], 0.12, 0.04, [0, 0.2, 0]), limb([0.2, 1.8, 0], [0.3, 3.3, 1.1], 0.11, 0.04), limb([0.2, 1.8, 0], [0, 3.4, -1.1], 0.11, 0.04)], bark: ['#3c2a26', '#6e4f45'],
    blobs: [...ring(7, 3.3, 1.75, 1.15), ...ring(4, 4.1, 0.9, 1.1), [0, 4.6, 0, 1.0]], per: 30, colors: ['#ffc4dc', '#ffdbe9', '#f7a9c9'], center: [0, 3.5, 0] };
  K.ginkgo = { trunk: [limb([0, 0, 0], [0, 3.4, 0], 0.22, 0.1), limb([0, 2.4, 0], [0.7, 4.0, 0.1], 0.09, 0.03), limb([0, 2.6, 0], [-0.6, 4.3, -0.2], 0.09, 0.03)], bark: ['#57483a', '#94806a'],
    blobs: [...ring(5, 3.4, 0.95, 1.0), ...ring(4, 4.6, 0.75, 0.95), ...ring(3, 5.7, 0.45, 0.85), [0, 6.6, 0, 0.7]], per: 28, colors: ['#f4c93e', '#f7d75a', '#e9b730'], center: [0, 4.6, 0] };
  K.pine = { trunk: [limb([0, 0, 0], [0, 4.6, 0], 0.24, 0.06)], bark: ['#4a3628', '#7a5c44'],
    blobs: [...ring(6, 1.9, 1.25, 0.85, 0.1), ...ring(5, 3.0, 0.95, 0.8, 0.1), ...ring(4, 4.0, 0.62, 0.7, 0.1), ...ring(3, 4.9, 0.32, 0.55, 0.1), [0, 5.7, 0, 0.45]], per: 22, colors: ['#2f7148', '#3c8050'], center: [0, 2.6, 0] };
  K.bush = { trunk: [], bark: ['#000', '#000'], blobs: [[0, 0.45, 0, 0.6], [0.5, 0.38, 0.2, 0.48], [-0.45, 0.4, -0.1, 0.5], [0.05, 0.42, -0.5, 0.46], [0.1, 0.75, 0.05, 0.45]], per: 26, colors: ['#4f9b3f', '#67ad3d', '#5aa23c', '#e58fb4', '#58a244'], center: [0, 0.1, 0], leaf: 0.7 };
  K.roundFar = Object.assign({}, K.round, { per: 12, leaf: 0.95, far: true }); K.pineFar = Object.assign({}, K.pine, { per: 9, leaf: 0.95, far: true });   // 먼 숲은 성기게, 그림자 없이
  return K;
}
// 나무를 종류별로 한 번에 그린다 — list: [{ kind, x, y, z, s(크기), a(돌림), r(0..1 색 고르기) }]
export function makeTrees(list) {
  const K = treeKinds(), tex = leafTexture(), group = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), barkMat = paintMat(); barkMat.onBeforeCompile = (sh) => { sh.uniforms.uLeafFade = leafFade; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec2 uLeafFade;\nvoid main() {\n  { float cd = length(vViewPosition), dh = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); if (cd < uLeafFade.x * 0.7 + uLeafFade.y * 0.7 * dh) discard; }'); };
  Object.keys(K).forEach((kind) => {
    const def = K[kind], all = list.filter((t) => t.kind === kind); if (!all.length) return;
    const fol = foliage(def.blobs, def.per, 7 + kind.length, def.center, def.leaf || 0.62), trunk = def.trunk.length ? tint(mergeGeos(def.trunk), BARK(def.bark[0], def.bark[1])) : null;
    def.colors.forEach((color, ci) => {
      const items = all.filter((t) => Math.min(def.colors.length - 1, Math.floor(t.r * def.colors.length)) === ci); if (!items.length) return;
      const fm = foliageMat(color, tex), im = new THREE.InstancedMesh(fol, fm.mat, items.length); im.customDepthMaterial = fm.depth; im.castShadow = !def.far; im.receiveShadow = false; im.frustumCulled = false;
      const tm = trunk ? new THREE.InstancedMesh(trunk, barkMat, items.length) : null; if (tm) { tm.castShadow = !def.far; tm.receiveShadow = true; tm.frustumCulled = false; }
      items.forEach((t, i) => { m4.compose(p.set(t.x, t.y - 0.05, t.z), q.setFromEuler(e.set((t.r - 0.5) * 0.08, t.a, (t.r - 0.5) * 0.06)), s.set(t.s, t.s * (0.92 + t.r * 0.18), t.s)); im.setMatrixAt(i, m4); if (tm) tm.setMatrixAt(i, m4); });
      group.add(im); if (tm) group.add(tm);
    });
  });
  return group;
}
