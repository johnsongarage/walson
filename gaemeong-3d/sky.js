// 개멍 3D — 하늘 · 해와 달 · 구름 · 빛 · 안개. 낮 → 노을 → 밤을 부드럽게 넘긴다(시안은 늘 밝은 낮으로 연다)
import { THREE, lerp, damp, U } from './core.js?v=10';

const C = (h) => new THREE.Color(h);
// 시각마다의 빛 — elev/az 는 해(밤엔 달)의 높이·방위(도)
const TOD = {
  day:   { elev: 31, az: 125, sun: C('#ffe8c2'), sunI: 3.0, skyL: C('#cfe6ff'), gndL: C('#9db86a'), hemiI: 1.55, top: C('#2f86d8'), hor: C('#cfe9f4'), fog: C('#d6e8ec'), fogN: 28, fogF: 340, cloud: C('#ffffff'), shade: C('#a9bfd8'), cover: 0.50, night: 0, amb: 1.0, expo: 1.0, glow: 0.6, rays: 0.42 },
  dusk:  { elev: 9,  az: 262, sun: C('#ffb884'), sunI: 2.5, skyL: C('#d6bbe6'), gndL: C('#a08a70'), hemiI: 1.4, top: C('#3d5cae'), hor: C('#ffc898'), fog: C('#f1c2a8'), fogN: 45, fogF: 380, cloud: C('#ffd6b4'), shade: C('#8a7cb0'), cover: 0.46, night: 0, amb: 0.85, expo: 1.05, glow: 1.6, rays: 0.75 },
  night: { elev: 48, az: 140, sun: C('#b4ccff'), sunI: 1.5, skyL: C('#6f8fe0'), gndL: C('#36466a'), hemiI: 1.15, top: C('#0c1a48'), hor: C('#3a5a9c'), fog: C('#2e4a82'), fogN: 40, fogF: 340, cloud: C('#7f96cc'), shade: C('#2a3a70'), cover: 0.56, night: 1, amb: 0.45, expo: 1.2, glow: 0.35, rays: 0.12 },
};
export const TODS = ['day', 'dusk', 'night'];

export function createSky(scene, opts = {}) {
  const cur = {}, K = Object.keys(TOD.day);
  K.forEach((k) => { cur[k] = TOD.day[k] instanceof THREE.Color ? TOD.day[k].clone() : TOD.day[k]; });
  const sky = { tod: 'day', cur, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uAmb: { value: 1 }, uNight: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: sky.uSunDir, uSunCol: sky.uSunCol, uTop: sky.uTop, uHor: sky.uHor, uNight: sky.uNight, uTime: U.time, uCloud: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uCover: { value: 0.5 }, uGlow: { value: 0.5 } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vDir; uniform vec3 uSun, uSunCol, uTop, uHor, uCloud, uShade; uniform float uNight, uTime, uCover, uGlow;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
      void main() {
        vec3 d = normalize(vDir); float h = max(d.y, 0.0), sd = max(dot(d, uSun), 0.0);
        vec3 col = mix(uHor, uTop, pow(h, 0.5)); col = mix(col, uHor * 0.9, smoothstep(0.0, -0.25, d.y));
        col += uSunCol * (pow(sd, 8.0) * 0.10 + pow(sd, 2.5) * 0.06) * uGlow * (1.0 - h * 0.6);          // 해 쪽 하늘이 달아오른다
        col += uSunCol * (smoothstep(0.9994, 0.99975, sd) * 5.0 + pow(sd, 350.0) * 0.9);                   // 해(달) 원반 + 무리
        if (uNight > 0.01) { vec2 g = d.xz / (abs(d.y) + 0.35) * 90.0; vec2 id = floor(g); float st = h21(id); vec2 o = fract(g) - 0.5 - (vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5) * 0.7;
          col += uNight * smoothstep(0.985, 1.0, st) * smoothstep(0.09, 0.0, length(o)) * (0.6 + 0.4 * sin(uTime * 2.0 + st * 60.0)) * smoothstep(0.02, 0.25, d.y) * vec3(0.9, 0.95, 1.0) * 1.6; }
        // 뭉게구름 — 평면에 편 잡음, 해 쪽 가장자리가 밝다
        if (d.y > 0.015) { vec2 p = d.xz / (d.y + 0.16) * 1.15 + uTime * vec2(0.006, 0.003);
          float c = fbm(p), dens = smoothstep(uCover, uCover + 0.17, c), c2 = fbm(p + normalize(uSun.xz + 1e-4) * 0.16), lit = clamp(0.55 + (c - c2) * 3.6 + (1.0 - dens) * 0.3, 0.0, 1.0);
          vec3 cc = mix(uShade, uCloud, lit) + uSunCol * pow(sd, 5.0) * 0.18 * uGlow;
          col = mix(col, cc, dens * smoothstep(0.015, 0.16, d.y) * 0.95); }
        gl_FragColor = vec4(col, 1.0);
      }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), mat); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  const sun = new THREE.DirectionalLight('#ffffff', 3), hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1);
  const SH = opts.shadowSize || 2048, R = opts.shadowRange || 30;
  sun.castShadow = true; sun.shadow.mapSize.set(SH, SH); Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 160 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun, sun.target, hemi); scene.fog = new THREE.Fog('#ffffff', 60, 400);
  Object.assign(sky, { dome, sun, hemi, mat });
  const dir = new THREE.Vector3(), tdir = new THREE.Vector3(), tmp = new THREE.Vector3();
  const toDir = (elev, az, out) => { const e = elev * Math.PI / 180, a = az * Math.PI / 180; return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
  toDir(cur.elev, cur.az, dir);
  sky.setTod = (name, instant) => { if (!TOD[name]) return; sky.tod = name; if (instant) { K.forEach((k) => { if (cur[k] instanceof THREE.Color) cur[k].copy(TOD[name][k]); else cur[k] = TOD[name][k]; }); toDir(cur.elev, cur.az, dir); } };
  sky.update = (dt, focus) => {
    const T = TOD[sky.tod], k = 1.1;
    K.forEach((key) => { if (cur[key] instanceof THREE.Color) cur[key].lerp(T[key], 1 - Math.exp(-k * dt)); else if (key !== 'elev' && key !== 'az') cur[key] = damp(cur[key], T[key], k, dt); });
    toDir(T.elev, T.az, tdir); const ang = dir.angleTo(tdir); if (ang > 1e-4) { dir.lerp(tdir, 1 - Math.exp(-k * dt)).normalize(); }
    const dim = 1 - 0.75 * Math.min(1, ang * 1.4);                    // 해가 지고 달이 뜨는 사이엔 빛을 잠깐 줄인다
    sky.uSunDir.value.copy(dir); sky.uSunCol.value.copy(cur.sun).multiplyScalar(dim); sky.uTop.value.copy(cur.top); sky.uHor.value.copy(cur.hor); sky.uAmb.value = cur.amb; sky.uNight.value = cur.night;
    mat.uniforms.uCloud.value.copy(cur.cloud); mat.uniforms.uShade.value.copy(cur.shade); mat.uniforms.uCover.value = cur.cover; mat.uniforms.uGlow.value = cur.glow;
    sun.color.copy(cur.sun); sun.intensity = cur.sunI * dim; hemi.color.copy(cur.skyL); hemi.groundColor.copy(cur.gndL); hemi.intensity = cur.hemiI;
    scene.fog.color.copy(cur.fog); scene.fog.near = cur.fogN; scene.fog.far = cur.fogF;
    // 그림자 상자는 보는 곳을 따라다닌다(칸에 맞춰 떨림 없이)
    const tex = (R * 2) / SH; tmp.copy(focus); tmp.x = Math.round(tmp.x / tex) * tex; tmp.z = Math.round(tmp.z / tex) * tex;
    sun.target.position.copy(tmp); sun.position.copy(tmp).addScaledVector(dir, 80); sun.target.updateMatrixWorld();
  };
  return sky;
}
