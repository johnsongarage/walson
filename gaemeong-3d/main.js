// 개멍 3D — 본체: 장면을 짓고, 개가 가자는 대로 끌려 걷는다(목줄 · 카메라 · 개 행동 · 다른 견주 흉내 · 소리)
import { THREE, rng, clamp, lerp, damp, smooth, noise2, U } from './core.js?v=10';
import * as W from './world.js?v=10';
import { createSky, TODS } from './sky.js?v=10';
import { createPost } from './post.js?v=10';
import { makeGrass, makeFlowers, makeTrees, leafFade } from './flora.js?v=10';

const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const fail = (e) => { const el = $('err'); el.style.display = 'block'; el.textContent = '그리다 멈췄습니다: ' + (e && (e.stack || e.message) || e); console.error(e); };
addEventListener('error', (e) => fail(e.error || e.message)); addEventListener('unhandledrejection', (e) => fail(e.reason));

const [DOGM, HUMM, PROPM] = await Promise.all(['./dog.js?v=10', './human.js?v=10', './props.js?v=10'].map((p) => import(p).catch((e) => { console.warn('[3d] 못 불러옴', p, e.message); return null; })));

// ── 화질: 기기에 맞춰 고르고, 느리면 스스로 낮춘다
const coarse = matchMedia('(pointer: coarse)').matches, tierName = Q.get('q') || (coarse ? 'mid' : 'high');
const TIER = { low: { pr: 1, grass: 0.3, shadow: 1024, samples: 0, flowers: 0.4 }, mid: { pr: Math.min(devicePixelRatio || 1, 1.75), grass: 0.55, shadow: 2048, samples: 0, flowers: 0.7 }, high: { pr: Math.min(devicePixelRatio || 1, 2), grass: 1, shadow: 2048, samples: 4, flowers: 1 } }[tierName] || {};
let pixelRatio = TIER.pr;

const canvas = $('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.12, 1400), post = createPost(renderer, { samples: TIER.samples });
const sky = createSky(scene, { shadowSize: TIER.shadow, shadowRange: 34 });
if (TODS.includes(Q.get('tod'))) sky.setTod(Q.get('tod'), true);

// ── 지도
const rnd = rng(2026);
const water = W.makeWater(sky), waterCol = [water.material.uniforms.uShallow.value.clone(), water.material.uniforms.uDeep.value.clone()];
scene.add(W.makeTerrain(), water, W.makeMountains(sky));
const R = (x, z) => Math.hypot(x, z), trees = [];
const push = (kind, list, smin = 1, smax = 1.3) => list.forEach((t) => { t.kind = kind; t.s = lerp(smin, smax, t.r) * (typeof t.s === 'number' ? t.s : 1); trees.push(t); });
const inVillage = (x, z) => x > 78 && x < 110 && z > -62 && z < 50;
const free = (x, z, pd = 3.4, wd = 2.6) => W.pathDistAt(x, z) > pd && W.waterDist(x, z) > wd && !inVillage(x, z);
push('pineFar', W.scatter(1, 170, (x, z, r) => R(x, z) > 97 && R(x, z) < 128 && r() < 0.8), 1.3, 2.3);
push('roundFar', W.scatter(2, 150, (x, z) => R(x, z) > 95 && R(x, z) < 128), 1.25, 2.0);
push('round', W.scatter(3, 64, (x, z) => R(x, z) < 94 && free(x, z, 4.5) && W.pathDistAt(x, z) < 34 && Math.hypot(x + 12, z - 50) > 30), 0.95, 1.45);
push('cherry', W.scatter(4, 34, (x, z) => Math.hypot(x + 14, z - 50) < 27 && free(x, z, 3.0)), 0.95, 1.4);
push('ginkgo', W.scatter(5, 22, (x, z) => x > 50 && x < 80 && z > -52 && z < 40 && free(x, z, 3.2) && W.pathDistAt(x, z) < 9), 0.95, 1.35);
push('bush', W.scatter(6, 150, (x, z) => R(x, z) < 100 && free(x, z, 2.5, 1.2) && W.pathDistAt(x, z) < 16), 0.45, 0.9);
push('bush', W.scatter(7, 60, (x, z) => W.waterDist(x, z) > 0.8 && W.waterDist(x, z) < 4 && W.pathDistAt(x, z) > 2.4), 0.4, 0.75);
[[-19, 27, 1.25], [47, 76, 1.05], [22, -44, 1.0]].forEach(([x, z, s]) => trees.push({ kind: 'zelkova', x, z, y: W.terrainAt(x, z), s, a: rnd() * 6, r: 0.5 }));
trees.forEach((t) => { if (t.kind !== 'bush') W.clearGrass(t.x, t.z, t.kind === 'zelkova' ? 2.4 : 0.9 * t.s); });
scene.add(makeTrees(trees));

// ── 소품(길 따라 가로등 · 벤치, 동네 집과 전봇대, 언덕 위 정자, 개울 다리)
const lamps = [], windows = [], posts = [], benches = [], tmpP = {};
const put = (obj, x, z, yaw = 0, clear = 0, y = null) => { obj.position.set(x, y == null ? W.terrainAt(x, z) : y, z); obj.rotation.y = yaw; scene.add(obj); if (clear) W.clearGrass(x, z, clear); return obj; };
const side = (s, lat) => { const p = W.pathAt(s, tmpP); return { x: p.x - p.tz * lat, z: p.z + p.tx * lat, yaw: Math.atan2(p.tx, p.tz) }; };
if (PROPM) try {
  const P = PROPM, b = W.BRIDGE;
  for (let s = 12, i = 0; s < W.PATH_LEN; s += 27, i++) { if (Math.abs(s - b.s) < 12) continue; const q = side(s, i % 2 ? 2.1 : -2.1), o = put(P.lampPost(), q.x, q.z, q.yaw + (i % 2 ? Math.PI / 2 : -Math.PI / 2), 0.5); lamps.push(o); posts.push({ s, lat: i % 2 ? 1.75 : -1.75, kind: 'lamp' }); }
  [38, 118, 196, 268, 338].forEach((s, i) => { const q = side(s, i % 2 ? -2.5 : 2.5), o = put(P.bench(), q.x, q.z, q.yaw + (i % 2 ? Math.PI / 2 : -Math.PI / 2), 1.1); benches.push({ s, o, lat: i % 2 ? -2.5 : 2.5 }); });
  put(P.bridge(b.len, b.w), b.x, b.z, Math.atan2(b.tx, b.tz), 0, b.y);
  put(P.pavilion(), W.PLACES.hill.x + 1, W.PLACES.hill.z + 4, Math.PI, 4.2);
  const V = W.VILLAGE; let prev = null;
  for (let z = V.z0, i = 0; z <= V.z1; z += 14.5, i++) { const h = put(P.house(i % 3), V.x + (i % 2) * 3, z, -Math.PI / 2, 6); (h.userData.windows ? [].concat(h.userData.windows) : []).forEach((w) => windows.push(w)); }
  for (let z = V.z0 - 6, i = 0; z <= V.z1 + 8; z += 15.5, i++) { const x = V.x - 9.5, pole = put(P.utilityPole(), x, z, 0, 0.5), an = (pole.userData.wireAnchors || []).map((a) => pole.localToWorld(a.clone())); pole.updateMatrixWorld(); const wa = (pole.userData.wireAnchors || []).map((a) => pole.localToWorld(a.clone())); if (prev && P.wire) wa.forEach((a, k) => { if (prev[k]) scene.add(P.wire(prev[k], a, 0.7)); }); prev = wa; }
  for (let z = V.z0 - 4; z < V.z1 + 4; z += 2) put(P.fence(2), V.x - 6.5, z, Math.PI / 2);
  const c = side(W.sNear(40, -58), -3.6); put(P.snackCart(), c.x, c.z, c.yaw + Math.PI / 2, 1.6);
  const sg = side(6, 2.3); put(P.signpost('왈슨 공원'), sg.x, sg.z, sg.yaw - Math.PI / 2 - 0.3, 0.3);
  const rr2 = rng(8); for (let i = 0, n = 0; i < 900 && n < 34; i++) { const x = (rr2() - 0.5) * 150 - 20, z = (rr2() - 0.5) * 190 - 30, wd = W.waterDist(x, z); if (wd > -0.4 && wd < 1.6 && W.pathDistAt(x, z) > 2.2) { put(P.rock(i, 0.5 + rr2() * 1.1), x, z, rr2() * 6, 0.8, W.terrainAt(x, z) - 0.08); n++; } }
  if (benches[0] && P.waterBowl) { const q = side(benches[0].s + 1.3, benches[0].lat * 0.8); put(P.waterBowl(), q.x, q.z); }
} catch (e) { console.warn('[3d] 소품 놓다 멈춤', e); }
W.refreshMap();
const grass = makeGrass(TIER.grass), flowers = makeFlowers(TIER.flowers); scene.add(grass, flowers);

// ── 개와 사람
const dogKit = DOGM && DOGM.createDogKit(), humKit = HUMM && HUMM.createHumanKit();
function stubDog() { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.35, 6, 12).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#c8813a' })); m.position.y = 0.33; m.castShadow = true; const col = new THREE.Object3D(); col.position.set(0, 0.42, 0.15); g.add(m, col); return { group: g, collar: col, set() {}, update() {}, trigger() {}, busy: false }; }
const spawnDog = (breed) => { try { return dogKit ? dogKit.spawn(breed) : stubDog(); } catch (e) { console.warn('[3d] 개', breed, e.message); return dogKit ? dogKit.spawn('beagle') : stubDog(); } };
const BREEDS = [['beagle', '비글'], ['corgi', '코기'], ['shiba', '시바'], ['maltese', '말티즈']]; let breedI = Math.max(0, BREEDS.findIndex((b) => b[0] === Q.get('dog')));
let dog = spawnDog(BREEDS[breedI][0]); scene.add(dog.group);
const meBody = humKit ? humKit.spawn(7, { coat: '#f3e9d6', hair: 'short', hairColor: '#6f4c30', accent: '#4ec9b0' }) : null; if (meBody) scene.add(meBody.group);

// 목줄 — 마디를 이은 끈(양 끝은 손과 목걸이). 느슨하면 처지고 당기면 펴진다
class Rope {
  constructor(len, n = 22, color = '#4ec9b0', r = 0.0085) { this.n = n; this.len = len; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.init = false; const RAD = 5; this.rad = RAD;
    const g = new THREE.BufferGeometry(), I = []; this.pos = new Float32Array(n * RAD * 3); this.nor = new Float32Array(n * RAD * 3); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD; I.push(a, a + RAD, b, b, a + RAD, b + RAD); } g.setIndex(I);
    this.r = r; this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color })); this.mesh.frustumCulled = false; this.mesh.castShadow = true; }
  update(dt, a, b) { const n = this.n, p = this.p, o = this.o;
    if (!this.init) { for (let i = 0; i < n; i++) { const t = i / (n - 1); p[i * 3] = o[i * 3] = lerp(a.x, b.x, t); p[i * 3 + 1] = o[i * 3 + 1] = lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 0.3; p[i * 3 + 2] = o[i * 3 + 2] = lerp(a.z, b.z, t); } this.init = true; for (let k = 0; k < 90; k++) this.sim(1 / 60, a, b); }
    this.sim(dt, a, b); this.tube(); }
  sim(dt, a, b) { const n = this.n, p = this.p, o = this.o, seg = Math.min(this.len, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * 1.1 + 0.12) / (n - 1);
    const g = -9.8 * dt * dt; for (let i = 1; i < n - 1; i++) for (let k = 0; k < 3; k++) { const q = i * 3 + k, v = (p[q] - o[q]) * 0.97; o[q] = p[q]; p[q] += v + (k === 1 ? g : 0); }
    for (let it = 0; it < 10; it++) { p[0] = a.x; p[1] = a.y; p[2] = a.z; const e = (n - 1) * 3; p[e] = b.x; p[e + 1] = b.y; p[e + 2] = b.z;
      for (let i = 0; i < n - 1; i++) { const q = i * 3, dx = p[q + 3] - p[q], dy = p[q + 4] - p[q + 1], dz = p[q + 5] - p[q + 2], d = Math.hypot(dx, dy, dz) || 1e-6, f = (d - seg) / d * 0.5, w0 = i === 0 ? 0 : 1, w1 = i === n - 2 ? 0 : 1, ws = w0 + w1 || 1;
        p[q] += dx * f * w0 * 2 / ws; p[q + 1] += dy * f * w0 * 2 / ws; p[q + 2] += dz * f * w0 * 2 / ws; p[q + 3] -= dx * f * w1 * 2 / ws; p[q + 4] -= dy * f * w1 * 2 / ws; p[q + 5] -= dz * f * w1 * 2 / ws; } }
    for (let i = 1; i < n - 1; i++) { const gy = W.groundAt(p[i * 3], p[i * 3 + 2]) + 0.02; if (p[i * 3 + 1] < gy) { p[i * 3 + 1] = gy; o[i * 3] = lerp(o[i * 3], p[i * 3], 0.5); o[i * 3 + 2] = lerp(o[i * 3 + 2], p[i * 3 + 2], 0.5); } }
  }
  tube() { const n = this.n, p = this.p, RAD = this.rad, P = this.pos, Nn = this.nor; let tx, ty, tz, ux, uy, uz, vx, vy, vz;
    for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - 1) * 3, i1 = Math.min(n - 1, i + 1) * 3; tx = p[i1] - p[i0]; ty = p[i1 + 1] - p[i0 + 1]; tz = p[i1 + 2] - p[i0 + 2]; let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      ux = -tz; uy = 0; uz = tx; l = Math.hypot(ux, uz); if (l < 1e-3) { ux = 1; uz = 0; l = 1; } ux /= l; uz /= l; vx = ty * uz - tz * uy; vy = tz * ux - tx * uz; vz = tx * uy - ty * ux;
      for (let j = 0; j < RAD; j++) { const an = j / RAD * 6.2832, c = Math.cos(an), s = Math.sin(an), q = (i * RAD + j) * 3, nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s; P[q] = p[i * 3] + nx * this.r; P[q + 1] = p[i * 3 + 1] + ny * this.r; P[q + 2] = p[i * 3 + 2] + nz * this.r; Nn[q] = nx; Nn[q + 1] = ny; Nn[q + 2] = nz; } }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.normal.needsUpdate = true; }
}
const LEASH = 2.7, leash = new Rope(LEASH); scene.add(leash.mesh);

// ── 다른 견주들(흉내 — 서버 없이 이 화면 안에서만 걷는다)
const NAMES = [['보리', 'corgi'], ['두부', 'maltese'], ['콩이', 'shiba'], ['초코', 'beagle'], ['라떼', 'corgi'], ['감자', 'maltese']], npcs = [];
function tagSprite(text) { const c = document.createElement('canvas'); c.width = 320; c.height = 80; const g = c.getContext('2d'); g.font = '600 34px Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'; const w = Math.min(300, g.measureText(text).width + 44);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect((320 - w) / 2, 12, w, 56, 28); g.fill(); g.fillStyle = '#20302c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 160, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); sp.scale.set(1.5, 0.375, 1); sp.renderOrder = 5; return sp; }
if (humKit && Q.get('npc') !== '0') NAMES.forEach(([name, breed], i) => {
  const n = { name, s: (i + 0.6) * W.PATH_LEN / NAMES.length + rnd() * 20, dir: -1, v: 0.78 + rnd() * 0.3, lat: 0.8 + (i % 2) * 0.25,   // 모두 마주 오는 쪽 — 한쪽으로 비켜 지나간다(뒤에서 나를 뚫고 지나가지 않게)
    human: humKit.spawn(20 + i * 7), dog: spawnDog(breed), rope: new Rope(2.2, 10, ['#f2a65a', '#e58fb4', '#7aa7e0', '#f4c93e', '#9bd17a', '#c9a0e8'][i]), greet: 0, cool: 0, ds: 0, yaw: 0, dyaw: 0, mins: 3 + Math.floor(rnd() * 40) };
  n.tag = tagSprite(name + ' · ' + n.mins + '분째'); n.human.group.add(n.tag); n.tag.position.set(0, 1.95 / (n.human.group.scale.y || 1), 0); scene.add(n.human.group, n.dog.group, n.rope.mesh); npcs.push(n);
});

// ── 나비 · 반딧불
const flies = (() => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.09, 0.02, 0.07, 0.09, 0.02, -0.06, 0, 0, 0, -0.09, 0.02, -0.06, -0.09, 0.02, 0.07], 3)); geo.computeVertexNormals();
  const list = [], cols = ['#ffffff', '#ffe27a', '#bfe3ff', '#ffc1dc']; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cols[i % 4], side: THREE.DoubleSide })); m.userData = { ph: rnd() * 9, cx: 0, cz: 0, r: 1 + rnd() * 2.5, sp: 0.5 + rnd() * 0.6, h: 0.5 + rnd() * 0.9, home: false }; scene.add(m); list.push(m); } return list; })();
const fire = (() => { const N = 140, P = new Float32Array(N * 3), S = new Float32Array(N); for (let i = 0; i < N; i++) { P[i * 3] = rnd() * 40; P[i * 3 + 1] = 0.3 + rnd() * 2.2; P[i * 3 + 2] = rnd() * 40; S[i] = rnd(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.time, uCam: { value: new THREE.Vector3() }, uOn: { value: 0 }, uMap: W.GU.uMap, uPx: { value: 1 } },
    vertexShader: `attribute float aS; uniform float uTime, uOn, uPx; uniform vec3 uCam; uniform sampler2D uMap; varying float vA; void main() { vec2 xz = floor((uCam.xz - position.xz) / 40.0 + 0.5) * 40.0 + position.xz; xz += vec2(sin(uTime * 0.4 + aS * 40.0), cos(uTime * 0.33 + aS * 55.0)) * 1.2; float gy = texture2D(uMap, xz / ${W.SIZE.toFixed(1)} + 0.5).r; vec3 p = vec3(xz.x, max(gy, ${W.WATER.toFixed(2)}) + position.y + sin(uTime * 0.7 + aS * 30.0) * 0.3, xz.y); vec4 mv = modelViewMatrix * vec4(p, 1.0); vA = uOn * (0.35 + 0.65 * pow(max(sin(uTime * (1.0 + aS) + aS * 90.0), 0.0), 3.0)) * (1.0 - smoothstep(14.0, 20.0, distance(xz, uCam.xz))); gl_PointSize = uPx * 46.0 / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.85, 1.0, 0.45) * 3.0, smoothstep(0.5, 0.0, d) * vA); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); return m; })();

const birds = (() => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.25, 0.9, 0, -0.2, 0.1, 0, -0.05, 0, 0, 0.25, -0.1, 0, -0.05, -0.9, 0, -0.2], 3));
  const list = [], mat = new THREE.MeshBasicMaterial({ color: '#3a4452', side: THREE.DoubleSide, fog: false }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(geo, mat); m.userData = { i, ph: rnd() * 6 }; m.frustumCulled = false; scene.add(m); list.push(m); } return list; })();
// ── 걷기: 길 위의 거리 s 와 옆으로 벗어난 거리 lat 로 자리를 잡는다
const tp = {}, v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), v3c = new THREE.Vector3();
const place = (s, lat, out) => { const p = W.pathAt(s, tp); out.x = p.x - p.tz * lat; out.z = p.z + p.tx * lat; out.y = W.groundAt(out.x, out.z); out.tx = p.tx; out.tz = p.tz; return out; };
const angDamp = (a, b, k, dt) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * (1 - Math.exp(-k * dt)); };
function pose(obj, pos, yaw, dt, tilt = true) { obj.position.set(pos.x, pos.y, pos.z); obj.rotation.order = 'YXZ'; obj.rotation.y = yaw; if (tilt) { const c = Math.sin(yaw), d = Math.cos(yaw), e = 0.3, pitch = -Math.atan2(W.groundAt(pos.x + c * e, pos.z + d * e) - W.groundAt(pos.x - c * e, pos.z - d * e), e * 2); obj.rotation.x = damp(obj.rotation.x, pitch, 8, dt); } }
const S0 = +(Q.get('s') || 2);
const D = { s: S0 + 2.2, lat: 0, latT: 0, v: 0, vT: 0, yaw: 0, pos: { x: 0, y: 0, z: 0 }, act: 'stand', look: null, wag: 0.3, pant: 0, nose: 0, mood: 'happy', tug: 0, stop: 0 };
const M = { s: S0 - 0.3, lat: 0, v: 0, yaw: 0, pos: { x: 0, y: 0, z: 0 }, pull: 0 };
let started = Q.get('auto') === '1', T = 0, waitT = 0, goT = 0, lastAct = ''; const LOG = [];

// ── 비둘기(길에서 쪼다가 개가 달려들면 날아오른다) · 연못의 오리
const pigeons = (() => {
  const mb = new THREE.MeshLambertMaterial({ color: '#a3abb9' }), mh = new THREE.MeshLambertMaterial({ color: '#56627a' }), mw = new THREE.MeshLambertMaterial({ color: '#c3c9d4', side: THREE.DoubleSide });
  const gb = new THREE.SphereGeometry(1, 10, 8).scale(0.07, 0.065, 0.12), gh = new THREE.SphereGeometry(0.042, 8, 6), gw = new THREE.BufferGeometry(); gw.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.07, 0.26, 0, -0.01, 0, 0, -0.1], 3)); gw.computeVertexNormals();
  const make = (b = mb, h = mh) => { const g = new THREE.Group(), body = new THREE.Mesh(gb, b), head = new THREE.Mesh(gh, h), wl = new THREE.Mesh(gw, mw), wr = new THREE.Mesh(gw, mw); body.position.y = 0.085; body.castShadow = true; head.position.set(0, 0.16, 0.09); wl.position.set(0.04, 0.12, 0); wr.position.set(-0.04, 0.12, 0); wr.scale.x = -1; g.add(body, head, wl, wr); g.userData = { wl, wr, st: 0, t: 0, ph: rnd() * 6, vx: 0, vy: 0, vz: 0 }; g.visible = false; scene.add(g); return g; };
  const list = [0, 1, 2, 3, 4, 5, 6].map(() => { const g = make(); g.scale.setScalar(1.4); return g; }), o = {}, api = { list, s: 0, lat: 0, on: false,
    place(s, lat) { api.s = s; api.lat = lat; api.on = true; list.forEach((g, i) => { const u = g.userData; place(s + (rnd() - 0.5) * 1.6, lat + (rnd() - 0.5) * 1.5, o); g.position.set(o.x, o.y, o.z); g.rotation.set(0, rnd() * 6.28, 0); u.st = 1; u.t = 0; g.visible = true; u.wl.visible = u.wr.visible = false; }); },
    scare(x, z) { if (!api.on) return; api.on = false; list.forEach((g) => { const u = g.userData; let dx = g.position.x - x, dz = g.position.z - z; const l = Math.hypot(dx, dz) || 1; dx = dx / l + (rnd() - 0.5) * 0.9; dz = dz / l + (rnd() - 0.5) * 0.9; u.vx = dx * 3.2; u.vz = dz * 3.2; u.vy = 2.6 + rnd() * 1.6; u.st = 2; u.t = -rnd() * 0.25; u.wl.visible = u.wr.visible = true; g.rotation.set(0, Math.atan2(dx, dz), 0); }); },
    update(dt) { for (const g of list) { const u = g.userData; if (u.st === 1) g.rotation.x = Math.max(0, Math.sin(T * 3.2 + u.ph)) * 0.55;
      else if (u.st === 2) { u.t += dt; if (u.t < 0) continue; g.rotation.x = -0.25; g.position.x += u.vx * dt; g.position.y += u.vy * dt; g.position.z += u.vz * dt; u.vx *= 1 + dt * 0.25; u.vz *= 1 + dt * 0.25; const f = Math.sin(u.t * 26 + u.ph) * 1.0; u.wl.rotation.z = f; u.wr.rotation.z = -f; if (u.t > 7) { u.st = 0; g.visible = false; } } }
      if (api.on && Math.hypot(D.pos.x - list[0].position.x, D.pos.z - list[0].position.z) < 2.0) api.scare(D.pos.x, D.pos.z); } };
  // 오리 넷은 연못을 돈다
  const white = new THREE.MeshLambertMaterial({ color: '#f6f3ea' }), green = new THREE.MeshLambertMaterial({ color: '#2f6b4a' }); api.ducks = [0, 1, 2, 3].map((i) => { const d = make(white, i % 2 ? green : white); d.scale.setScalar(2.3); d.visible = true; d.userData.wl.visible = d.userData.wr.visible = false; d.children[0].position.y = 0.03; d.children[1].position.y = 0.12; return d; });
  api.swim = () => api.ducks.forEach((d, i) => { const a = T * 0.07 * (i % 2 ? 1 : -0.8) + i * 1.7, r = 5 + i * 1.3 + Math.sin(T * 0.2 + i) * 0.8, P = W.PLACES.pond; d.position.set(P.x + Math.cos(a) * r, W.WATER + 0.02 + Math.sin(T * 1.6 + i) * 0.012, P.z + Math.sin(a) * r * 0.8); d.rotation.y = Math.atan2(-Math.sin(a) * (i % 2 ? 1 : -1), Math.cos(a) * 0.8 * (i % 2 ? 1 : -1)); });
  return api; })();
// ── 응가(치우는 건 나) · 자전거(지나가면 개가 으르렁) · 붕어빵 수레(그 앞에서 버틴다)
const poop = (() => { const m = new THREE.MeshLambertMaterial({ color: '#6b4a2b' }), g = new THREE.Group(); [[0.036, 0.02], [0.027, 0.05], [0.017, 0.074]].forEach(([r, y]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m); s.position.y = y; s.scale.y = 0.75; g.add(s); }); g.visible = false; scene.add(g); return g; })();
const bike = (() => { const g = new THREE.Group(), dark = new THREE.MeshLambertMaterial({ color: '#2b3038' }), frame = new THREE.MeshLambertMaterial({ color: '#e8643c' }), Y = new THREE.Vector3(0, 1, 0);
  const wheel = (z) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.028, 6, 22), dark); w.rotation.y = Math.PI / 2; w.position.set(0, 0.36, z); w.castShadow = true; g.add(w); };
  const tube = (a, b, r = 0.022, mat = frame) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6), mat); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(Y, B.clone().sub(A).normalize()); m.castShadow = true; g.add(m); };
  wheel(0.52); wheel(-0.52); tube([0, 0.36, -0.52], [0, 0.82, -0.18]); tube([0, 0.82, -0.18], [0, 0.36, 0.05]); tube([0, 0.36, 0.05], [0, 0.36, -0.52]); tube([0, 0.82, -0.18], [0, 0.86, 0.36]); tube([0, 0.36, 0.05], [0, 0.86, 0.36]); tube([0, 0.36, 0.52], [0, 1.02, 0.34]); tube([-0.24, 1.02, 0.34], [0.24, 1.02, 0.34], 0.018, dark);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.26), dark); seat.position.set(0, 0.9, -0.22); g.add(seat);
  const rider = humKit ? humKit.spawn(77, { hair: 'beanie' }) : null; if (rider) { rider.group.position.set(0, 0.46, -0.2); g.add(rider.group); }
  g.visible = false; scene.add(g); return { g, rider, on: false, s: 0, pos: { x: 0, y: 0, z: 0 } }; })();
const cartS = W.sNear(40, -58), dAhead = (s) => (((s - D.s) % W.PATH_LEN) + W.PATH_LEN) % W.PATH_LEN, lapNow = () => Math.floor(D.s / W.PATH_LEN); let cartLap = -1;
// 한 바퀴 돌면 조용히 한 줄(2D 시안의 마무리 한 줄 그대로) — 기다린 시간만 적는다
let waitAll = 0, lapFrom = S0 + 2.2, ended = false; const LAP = +(Q.get('lap') || 0) || W.PATH_LEN, lapDue = () => D.s - lapFrom >= LAP;
function endLine() { const w = Math.round(waitAll), t = (w >= 60 ? Math.floor(w / 60) + '분 ' : '') + (w % 60 || w < 60 ? w % 60 + '초' : ''); return '오늘 나는 개를 ' + t.trim() + ' 기다렸습니다'; }
function* ending() { D.vT = 0; D.act = 'stand'; yield* wait(0.6, false); D.act = 'sit'; D.look = [Math.PI * 0.85, -0.25]; D.wag = 0.9; ended = true; $('endline').textContent = endLine(); $('end').classList.remove('off'); while (ended) { D.tug = 0; yield; } D.act = 'stand'; D.look = null; lapFrom = D.s; waitAll = 0; order = []; }
const placeDue = () => !!PROPM && cartLap !== lapNow() && dAhead(cartS) < 7 && dAhead(cartS) > 1.5;
// 시작하자마자 한 쌍을 만난다(가르시아 "시작하자마자 10초 내에 주민과 마주치게 해줘") — 첫 견주를 바로 앞에 세워 둔다
function meetSoon() { greetCool = 0; const n = npcs[0]; if (n) { n.s = D.s + 15; n.cool = 0; n.greet = 0; } }
// 개가 하는 일들 — 하나씩 차례로(제너레이터). yield 하면 한 프레임 쉰다
const wr = rng(+Q.get('seed') || ((Math.random() * 1e9) | 0) + 1);   // 산책마다 다른 씨앗(공원은 그대로) — ?seed= 로 고정
const rr = (a, b) => a + wr() * (b - a), tugged = () => D.tug > 0;
function* wait(sec, cut = true) { let t = 0; while (t < sec) { if (cut && tugged()) return true; t += DT; yield; } return false; }
function* stroll(dist) { const s0 = D.s; D.act = 'stand'; D.mood = 'happy'; D.vT = rr(0.95, 1.25); D.nose = 0; D.look = null; D.wag = 0.35; while (D.s - s0 < dist) { D.latT = (noise2(D.s * 0.06, 3.3) - 0.5) * 1.7; if (greetNear() || placeDue() || lapDue()) return; if (tugged()) { D.look = [Math.PI * 0.85, -0.2]; D.vT = 0.5; yield* wait(1.1, false); D.look = null; D.vT = rr(0.95, 1.25); D.tug = 0; } yield; } }
const ACT = {
  *sniff() { const sd = rnd() < 0.5 ? -1 : 1; D.latT = sd * rr(1.5, 3.1); D.vT = 0.55; D.act = 'sniff'; D.wag = 0.5; while (Math.abs(D.lat - D.latT) > 0.25) { if (tugged()) return; yield; } D.vT = 0; snd('sniff' + (1 + Math.floor(rnd() * 2)), 0.5); if (yield* wait(rr(5, 9))) return; if (rnd() < 0.5) { D.vT = 0.3; snd('sniff1', 0.4); if (yield* wait(rr(2, 4))) return; } },
  *post() { const nx = posts.find((p) => { const d = ((p.s - D.s) % W.PATH_LEN + W.PATH_LEN) % W.PATH_LEN; return d > 2 && d < 30; }); if (!nx) return; D.vT = 1.3; D.wag = 0.7;
    while ((((nx.s - 0.35) - D.s) % W.PATH_LEN + W.PATH_LEN) % W.PATH_LEN < 34 && (((nx.s - 0.35) - D.s) % W.PATH_LEN + W.PATH_LEN) % W.PATH_LEN > 0.15) { D.latT = nx.lat * 0.92; if (tugged()) return; yield; }
    D.vT = 0; D.act = 'sniff'; snd('sniff2', 0.5); if (yield* wait(rr(7, 12))) { D.tug = 0; D.look = [Math.PI * 0.8, -0.2]; yield* wait(1.0, false); D.look = null; snd('sniff1', 0.5); if (yield* wait(rr(4, 6))) { D.act = 'stand'; return; } } D.act = 'pee'; yield* wait(2.6, false); D.act = 'stand'; yield* wait(0.5, false); },
  *sit() { D.vT = 0; yield* wait(0.4, false); D.act = 'sit'; D.look = [Math.PI * 0.82, -0.25]; D.pant = 0.8; D.wag = 0.6; hold('pant', 0.3); const cut = yield* wait(rr(6, 11)); hold('pant', 0); D.pant = 0; D.look = null; D.act = 'stand'; if (!cut) yield* wait(0.5, false); },
  *shake() { D.vT = 0; yield* wait(0.5, false); dog.trigger('shake'); snd('shake', 0.6); yield* wait(1.9, false); },
  *zoom() { D.vT = 3.3; D.wag = 1; D.act = 'stand'; D.mood = 'excited'; let t = 0; while (t < 4.5) { t += DT; D.latT = Math.sin(t * 1.6) * 1.2; yield; } D.vT = 0; D.mood = 'happy'; D.pant = 1; hold('pant', 0.4); D.look = [Math.PI * 0.8, -0.2]; yield* wait(rr(3, 5)); hold('pant', 0); D.pant = 0; D.look = null; },
  *look() { D.vT = 0; D.act = 'stand'; D.mood = 'alert'; D.look = [rr(-1.2, 1.2), -0.15]; if (yield* wait(rr(2.5, 4.5))) { D.mood = 'happy'; D.look = null; return; } D.mood = 'curious'; D.look = [Math.PI * 0.85, -0.2]; yield* wait(2.2); D.look = null; D.mood = 'happy'; },
  *pigeon() { const s = D.s + 15, lat = rr(-0.7, 0.7); pigeons.place(s, lat); D.vT = 1.1; D.act = 'stand';
    while (s - D.s > 6.5) { D.latT = lat * 0.6; if (tugged()) { D.tug = 0; } yield; }
    D.vT = 0; D.mood = 'alert'; D.look = [0, 0.1]; D.wag = 0; if (yield* wait(1.5)) { D.mood = 'happy'; D.look = null; D.wag = 0.4; D.tug = 0; return; }
    D.mood = 'excited'; D.look = null; D.vT = 3.6; D.wag = 1; D.latT = lat; snd(rnd() < 0.5 ? 'yap1' : 'yap2', 0.45); while (pigeons.on && s - D.s > 0.5) yield;
    pigeons.scare(D.pos.x, D.pos.z); D.vT = 0; D.mood = 'happy'; D.look = [rr(-0.5, 0.5), -0.7]; D.pant = 0.9; hold('pant', 0.3); yield* wait(rr(3, 4.5)); hold('pant', 0); D.pant = 0; D.look = null; },
  *poop() { D.vT = 0.35; D.act = 'sniff'; D.latT = D.lat + (D.lat > 0 ? -0.5 : 0.5); yield* wait(2.2, false); D.vT = 0; D.act = 'poop'; D.look = [Math.PI * 0.75, -0.2]; D.mood = 'beg'; D.wag = 0; yield* wait(5.5, false); D.tug = 0; D.mood = 'happy';
    const c = Math.sin(D.yaw), d = Math.cos(D.yaw), sP = D.s - 0.3; poop.position.set(D.pos.x - c * 0.3, W.groundAt(D.pos.x - c * 0.3, D.pos.z - d * 0.3), D.pos.z - d * 0.3); poop.visible = true;
    D.act = 'stand'; D.look = null; D.wag = 0.8; D.vT = 0.9; D.latT = D.lat; while (D.s < sP + 2.5) yield; D.vT = 0; D.look = [Math.PI * 0.85, -0.2];
    let t = 0; while (M.s < sP - 0.25 && t < 4) { t += DT; yield; }   // 내가 다가가 쭈그려 치운다
    M.crouch = 1; yield* wait(1.5, false); poop.visible = false; yield* wait(0.9, false); M.crouch = 0; D.look = null; D.tug = 0; yield* wait(0.5, false); },
  *bike() { if (bike.on) return; bike.s = D.s + 46; bike.on = true; bike.g.visible = true; D.vT = 1.0; D.act = 'stand';
    while (bike.on && bike.s - D.s > 15) { D.latT = 0.5; yield; }
    D.vT = 0; D.mood = 'alert'; D.wag = 0; snd('growl1', 0.55); let near = false;
    while (bike.on && bike.s - D.s > -9) { const a = Math.atan2(bike.pos.x - D.pos.x, bike.pos.z - D.pos.z) - D.yaw; D.look = [Math.atan2(Math.sin(a), Math.cos(a)), -0.05]; if (!near && bike.s - D.s < 2.5) { near = true; snd('growl2', 0.6); } D.tug = 0; yield; }
    D.mood = 'happy'; D.look = null; D.wag = 0.4; dog.trigger('shake'); snd('shake', 0.5); yield* wait(1.6, false); },
  *cart() { cartLap = lapNow(); D.wag = 1; D.vT = 1.5; D.act = 'stand';
    while (dAhead(cartS) > 1.3 && dAhead(cartS) < 20) { D.latT = -0.9; D.tug = 0; yield; }
    D.vT = 0.3; D.latT = -2.4; let t = 0; while (Math.abs(D.lat + 2.4) > 0.25 && t < 5) { t += DT; yield; }
    D.vT = 0; D.act = 'sit'; D.mood = 'beg'; D.look = [0, -0.45]; snd('whine1', 0.5); D.tug = 0;
    if (yield* wait(rr(14, 20))) { D.tug = 0; D.look = [Math.PI * 0.8, -0.2]; snd('whine2', 0.5); yield* wait(1.4, false); D.look = [0, -0.45]; yield* wait(rr(9, 13)); }   // 한 번 당기면 돌아보고 버틴다 · 두 번째에 일어난다
    D.tug = 0; D.act = 'stand'; D.look = [Math.PI * 0.7, -0.1]; D.wag = 0.2; D.mood = 'tired'; D.vT = 0.7; D.latT = 0; yield* wait(2.4, false); D.look = null; D.mood = 'happy'; },
  *greet(n) { D.vT = 0; n.greet = 1; D.act = 'stand'; D.wag = 1; D.mood = 'excited'; D.look = null; snd(rnd() < 0.5 ? 'yap1' : 'yap2', 0.5); n.human.trigger && n.human.trigger('wave'); if (yield* wait(1.2)) { D.mood = 'happy'; n.greet = 0; n.cool = 40; greetCool = 50; return; }
    D.act = 'bow'; if (!(yield* wait(1.6))) { D.act = 'sniff'; snd('sniff1', 0.5); yield* wait(rr(3.5, 6)); } D.act = 'stand'; D.mood = 'happy'; n.greet = 0; n.cool = 60; greetCool = rr(80, 130); },
};
let greetCool = 0;
function greetNear() { if (greetCool > 0) return null; for (const n of npcs) { if (n.cool > 0 || n.greet) continue; const d = Math.hypot(n.dog.group.position.x - D.pos.x, n.dog.group.position.z - D.pos.z), ahead = (((n.s - 1.5 - D.s) % W.PATH_LEN) + W.PATH_LEN) % W.PATH_LEN; if (d < 2.8 && ahead > 0.6 && ahead < 4) return n; } return null; }   // 앞에서 마주 올 때만(이미 지나친 개는 보내 준다)
// 산책마다 순서를 섞는다(가르시아 "산책마다 순서 섞어줘") — 한 주머니(16가지)를 섞어 다 쓰면 다시 섞고, 같은 일이 연달아·한 칸 건너 나오지 않게 한다
const BAG = ['sniff', 'sniff', 'sniff', 'post', 'post', 'post', 'bike', 'bike', 'sit', 'sit', 'pigeon', 'pigeon', 'poop', 'look', 'shake', 'zoom'], DID = []; let order = [], prevDo = '';
function nextDo() { if (!order.length) for (let t = 0; t < 300; t++) { order = BAG.slice(); for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(wr() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } if (order[order.length - 1] !== prevDo && order.every((a, k) => (!k || a !== order[k - 1]) && (k < 2 || a !== order[k - 2]))) break; } prevDo = order.pop(); DID.push(prevDo); return prevDo; }
function* director() { if (Q.get('act') && ACT[Q.get('act')]) { yield* stroll(3); yield* ACT[Q.get('act')](npcs[0]); }
  for (;;) { yield* stroll(rr(14, 30)); if (lapDue()) { yield* ending(); continue; } const n = greetNear(); if (n) yield* ACT.greet(n); else if (placeDue()) yield* ACT.cart(); else yield* ACT[nextDo()]();
    if (D.tug > 0) { D.look = [Math.PI * 0.85, -0.2]; D.vT = 0; D.act = 'stand'; yield* wait(0.7, false); D.look = null; D.tug = 0; } } }
const run = director(); let DT = 1 / 60;
const hearts = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ff7d9c'; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 34, 8, 10, 24, 10); g.bezierCurveTo(30, 10, 32, 16, 32, 18); g.bezierCurveTo(32, 16, 34, 10, 40, 10); g.bezierCurveTo(56, 10, 60, 34, 32, 54); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false, opacity: 0 })); s.scale.setScalar(0.16); s.userData.t = 9; s.renderOrder = 6; scene.add(s); return s; }); })();
function pet() { if (!started) return; D.pet = 2.2; hearts.forEach((h, i) => { h.userData.t = -i * 0.28; h.userData.x = (rnd() - 0.5) * 0.3; }); }
function tug() { if (!started) return; D.tug = 1; M.pull = 1; }

// ── 소리(전에 구해 주신 진짜 개 소리를 그대로 쓴다)
const DS = window.DogSound; let heard = false, birdT = 3;
const snd = (n, v = 0.6, o = {}) => { if (heard && DS && DS.has && DS.has(n)) DS.play(n, Object.assign({ v }, o)); }, hold = (n, v) => { if (heard && DS && DS.hold) DS.hold(n, v); };

// ── 한 프레임
function update(dt) {
  DT = dt; T += dt; U.time.value = T;
  if (started) run.next();
  // 개
  D.v = damp(D.v, D.vT, D.vT > D.v ? 2.2 : 4.5, dt); D.lat = damp(D.lat, D.latT, 0.9 + D.v * 0.5, dt);
  const px = D.pos.x, pz = D.pos.z; D.s += D.v * dt; place(D.s, D.lat, D.pos);
  const mvx = D.pos.x - px, mvz = D.pos.z - pz, sp = Math.hypot(mvx, mvz) / Math.max(dt, 1e-4), yawPrev = D.yaw; if (sp > 0.08 && T > 0.1) D.yaw = angDamp(D.yaw, Math.atan2(mvx, mvz), 7, dt); else if (T <= 0.1) D.yaw = Math.atan2(D.pos.tx, D.pos.tz);
  pose(dog.group, D.pos, D.yaw, dt); D.pet = Math.max(0, (D.pet || 0) - dt);
  dog.set({ speed: Math.min(sp, 4), turn: (D.yaw - yawPrev) / Math.max(dt, 1e-4), act: D.act, look: D.pet > 0 ? [Math.PI * 0.85, -0.3] : D.look, wag: D.pet > 0 ? 1 : D.wag, pant: D.pet > 0 ? Math.max(D.pant, 0.6) : D.pant, mood: D.pet > 0 ? 'excited' : D.mood }); dog.update(dt);
  // 나 — 개 뒤를 따라간다. 줄이 팽팽해지면 끌려간다
  const gap = D.s - M.s, want = clamp((gap - 2.35) * 1.8, 0, 3.6); M.v = damp(M.v, want, 3, dt); M.s += M.v * dt; M.lat = damp(M.lat, D.lat * 0.45, 1.1, dt); place(M.s, M.lat, M.pos);
  M.yaw = angDamp(M.yaw, Math.atan2(D.pos.x - M.pos.x, D.pos.z - M.pos.z), 4, dt); M.pull = damp(M.pull, 0, 3, dt);
  if (meBody) { pose(meBody.group, M.pos, M.yaw, dt, false); v3.set(D.pos.x - M.pos.x, -0.9, D.pos.z - M.pos.z); const dl = Math.hypot(v3.x, v3.z) || 1, c = Math.cos(-M.yaw), s = Math.sin(-M.yaw), lx = (v3.x * c + v3.z * s) / dl, lz = (-v3.x * s + v3.z * c) / dl, ten = clamp((dl - 1.6) / 1.2, 0.15, 1);
    meBody.set({ speed: M.v, leash: [lx * ten, -0.45 * ten, lz * ten], act: M.crouch ? 'crouch' : 'stand' }); meBody.update(dt); }
  U.dogPos.value.set(D.pos.x, D.pos.y, D.pos.z); U.mePos.value.set(M.pos.x, M.pos.y, M.pos.z);
  // 다른 견주들
  greetCool -= dt;
  for (const n of npcs) {
    n.cool = Math.max(0, n.cool - dt); const going = n.greet || (!started && n === npcs[0]) ? 0 : 1, hp = v3b; n.s += n.dir * n.v * going * dt; const hpos = place(n.s, n.lat, n._h || (n._h = {}));
    const hy = Math.atan2(hpos.tx, hpos.tz) + (n.dir < 0 ? Math.PI : 0); n.yaw = angDamp(n.yaw, n.greet ? Math.atan2(D.pos.x - hpos.x, D.pos.z - hpos.z) : hy, 5, dt); pose(n.human.group, hpos, n.yaw, dt, false);
    const dl = n.lat + Math.sin(n.s * 0.21 + n.mins) * 0.5, dpos = place(n.s + n.dir * (1.5 + 0.25 * Math.sin(n.s * 0.13)), dl, n._d || (n._d = {}));
    n.dyaw = angDamp(n.dyaw, n.greet ? Math.atan2(D.pos.x - dpos.x, D.pos.z - dpos.z) : hy + Math.cos(n.s * 0.21 + n.mins) * 0.2, 6, dt); pose(n.dog.group, dpos, n.dyaw, dt);
    if (!n.vis && n.vis !== undefined) continue;
    n.dog.set({ speed: n.v * going, act: n.greet ? (D.act === 'bow' ? 'bow' : 'stand') : 'stand', wag: n.greet ? 1 : 0.35, pant: 0, look: null }); n.dog.update(dt);
    n.human.set({ speed: n.v * going, leash: [0.15, -0.45, 0.6], act: 'stand' }); n.human.update(dt);
    n.human.hand.getWorldPosition(v3b); n.dog.collar.getWorldPosition(v3c); n.rope.update(Math.min(dt, 1 / 30), v3b, v3c);
    const cdx = hpos.x - camera.position.x, cdz = hpos.z - camera.position.z, cd = Math.hypot(cdx, cdz), vis = cd < 95 && (cd < 8 || (cdx * fwd.x + cdz * fwd.z) / cd > -0.25); n.tag.material.opacity = 1 - smooth(22, 34, cd);
    if (n.vis !== vis) { n.vis = vis; n.human.group.visible = n.dog.group.visible = n.rope.mesh.visible = vis; }
  }
  // 나비
  for (const f of flies) { const u = f.userData; if (!u.home || Math.hypot(u.cx - D.pos.x, u.cz - D.pos.z) > 26) { const a = rnd() * 6.283, r = 4 + rnd() * 14; u.cx = D.pos.x + Math.sin(a) * r; u.cz = D.pos.z + Math.cos(a) * r; u.home = true; }
    const t = T * u.sp + u.ph, x = u.cx + Math.sin(t) * u.r + Math.sin(t * 2.3) * 0.4, z = u.cz + Math.cos(t * 0.8) * u.r; f.position.set(x, W.groundAt(x, z) + u.h + Math.sin(t * 3.1) * 0.25, z); f.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * 0.8) * 0.8); f.scale.x = 0.25 + 0.75 * Math.abs(Math.sin(T * 17 + u.ph)); f.visible = sky.cur.night < 0.5; }
  if (D.act !== lastAct) { lastAct = D.act; if (LOG.length < 400) LOG.push(Math.round(T) + ':' + D.act); }
  for (const b of birds) { const u = b.userData, t = T * 0.11 + 1.3, k = u.i % 3 - 1, row = Math.floor(u.i / 3), cx = Math.sin(t) * 70, cz = Math.cos(t * 0.8) * 80, hx = Math.cos(t) * 70, hz = -Math.sin(t * 0.8) * 64, hl = Math.hypot(hx, hz) || 1;
    b.position.set(cx - hx / hl * (row * 2.4 + Math.abs(k) * 1.3) + hz / hl * k * 2.2, 38 + Math.sin(t * 2 + u.i) * 1.5, cz - hz / hl * (row * 2.4 + Math.abs(k) * 1.3) - hx / hl * k * 2.2); b.rotation.y = Math.atan2(hx, hz); const fl = Math.sin(T * 5 + u.ph); b.scale.set(1.2, 1, 1.2); b.geometry === birds[0].geometry && (b.rotation.z = 0); b.position.y += fl * 0.12; b.visible = sky.cur.night < 0.6; }
  for (const h of hearts) { const u = h.userData; u.t += dt; const k = clamp(u.t / 1.3, 0, 1); h.material.opacity = u.t < 0 || k >= 1 ? 0 : Math.sin(k * Math.PI); dog.collar.getWorldPosition(h.position); h.position.y += 0.18 + k * 0.5; h.position.x += u.x || 0; h.scale.setScalar(0.1 + k * 0.08); }
  pigeons.update(dt); pigeons.swim(); M.cr = damp(M.cr || 0, M.crouch ? 1 : 0, 5, dt);
  if (bike.on) { bike.s -= 4.6 * dt; const bp = place(bike.s, -1.15, bike.pos); pose(bike.g, bp, Math.atan2(bp.tx, bp.tz) + Math.PI, dt, false); if (bike.rider) { bike.rider.set({ speed: 0, act: 'sit', leash: null }); bike.rider.update(dt); } if (bike.s < D.s - 60) { bike.on = false; bike.g.visible = false; } }
  // 기다리는 시계
  const idle = started && !ended && D.v < 0.08; if (idle) { waitT += dt; waitAll += dt; goT = 0; } else { goT += dt; if (goT > 0.8) waitT = 0; }
  const txt = waitT >= 3 ? '기다리는 중 ' + Math.floor(waitT / 60) + ':' + ('0' + Math.floor(waitT % 60)).slice(-2) : ''; if (txt !== waitShown) { waitShown = txt; if (txt) $('waitc').textContent = txt; $('waitc').classList.toggle('on', !!txt); }
  // 소리
  if (heard) { hold('walk', Math.round(clamp(D.v * 0.35, 0, 0.5) * 10) / 10); birdT -= dt; if (birdT < 0 && sky.cur.night < 0.5) { birdT = rr(3.5, 9); snd('bird' + (1 + Math.floor(rnd() * 6)), rr(0.12, 0.3), { pan: rr(-0.8, 0.8), r: rr(0.94, 1.06) }); } }
}
let waitShown = '';

// ── 카메라: 목줄을 쥔 내 눈(끌면 둘러본다) · 드론(둘레를 돈다)
const CAM = { mode: Q.get('cam') || 'pov', blend: Q.get('cam') === 'drone' || !started ? 1 : 0, yawU: 0, pitchU: 0, lastDrag: -9, orbit: +(Q.get('az') || 0.6), dist: +(Q.get('dist') || 6.5), elev: +(Q.get('el') || 0.36), look: new THREE.Vector3(), eye: new THREE.Vector3(), init: false };
const hand = new THREE.Vector3(), collar = new THREE.Vector3();
function updateCamera(dt) {
  const wantDrone = CAM.mode === 'drone' || !started || ended; CAM.blend = damp(CAM.blend, wantDrone ? 1 : 0, 2.2, dt); if (!CAM.init) { CAM.blend = wantDrone ? 1 : 0; }
  const portrait = camera.aspect < 0.8; camera.fov = lerp(portrait ? 70 : 54, portrait ? 58 : 44, CAM.blend);
  // 눈높이 시점
  const bob = Math.sin(T * 6.2) * 0.012 * clamp(M.v, 0, 1.5), ey = M.pos.y + 1.52 - 0.5 * (M.cr || 0) + bob, ahead = place(D.s + 9, D.lat * 0.4, tp);
  const near = clamp((Math.hypot(D.pos.x - M.pos.x, D.pos.z - M.pos.z) - 1.6) / 1.4, 0.05, 0.6) * (D.v < 0.3 ? (Math.abs(D.lat) > 1.4 ? 0.1 : 0.45) : 1) * (portrait ? 1 : 0.55);
  v3.set(lerp(D.pos.x, ahead.x, near), lerp(D.pos.y + 0.35, ahead.y + 1.25, near), lerp(D.pos.z, ahead.z, near));
  if (M.cr > 0.02) v3.lerp(poop.position, M.cr * 0.45);
  if (T - CAM.lastDrag > 2.5) { CAM.yawU = damp(CAM.yawU, 0, 1.6, dt); CAM.pitchU = damp(CAM.pitchU, 0, 1.6, dt); }
  const dx = v3.x - M.pos.x, dz = v3.z - M.pos.z, yaw = Math.atan2(dx, dz) + CAM.yawU, pitch = Math.atan2(v3.y - ey, Math.hypot(dx, dz)) + CAM.pitchU, cp = Math.cos(pitch);
  const e1 = v3b.set(M.pos.x, ey, M.pos.z), l1 = v3c.set(M.pos.x + Math.sin(yaw) * cp * 4, ey + Math.sin(pitch) * 4, M.pos.z + Math.cos(yaw) * cp * 4);
  // 드론 시점
  if (wantDrone && T - CAM.lastDrag > 1.5) CAM.orbit += dt * 0.09;
  const mx = (D.pos.x + M.pos.x) / 2, mz = (D.pos.z + M.pos.z) / 2, my = (D.pos.y + M.pos.y) / 2 + 0.7, ce = Math.cos(CAM.elev);
  const ex = mx + Math.sin(CAM.orbit) * ce * CAM.dist, ez = mz + Math.cos(CAM.orbit) * ce * CAM.dist, eyy = Math.max(my + Math.sin(CAM.elev) * CAM.dist, W.groundAt(ex, ez) + 0.5);
  leafFade.value.set(lerp(0.9, 4.5, CAM.blend), lerp(1.4, 7, CAM.blend));
  const b = smooth(0, 1, CAM.blend), tx = lerp(e1.x, ex, b), ty = lerp(e1.y, eyy, b), tz = lerp(e1.z, ez, b), lx = lerp(l1.x, mx, b), ly = lerp(l1.y, my, b), lz = lerp(l1.z, mz, b), k = CAM.init ? 6 : 1e3;
  CAM.eye.set(damp(CAM.eye.x, tx, k * 2, dt), damp(CAM.eye.y, ty, k * 2, dt), damp(CAM.eye.z, tz, k * 2, dt)); CAM.look.set(damp(CAM.look.x, lx, k, dt), damp(CAM.look.y, ly, k, dt), damp(CAM.look.z, lz, k, dt)); CAM.init = true;
  camera.position.copy(CAM.eye); camera.lookAt(CAM.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // 내 몸은 눈높이 시점에선 그림자만(눈앞을 가리지 않게)
  if (meBody) { const show = CAM.blend > 0.35; if (meBody.group.userData.show !== show) { meBody.group.userData.show = show; meBody.group.traverse((o) => { if (o.material) { o.material.colorWrite = show; o.material.depthWrite = show; } }); } }
  // 목줄: 눈높이에선 화면 오른쪽 아래의 (안 보이는) 손에서, 드론에선 내 손에서
  if (meBody && CAM.blend > 0.35) meBody.hand.getWorldPosition(hand); else { const c = Math.cos(M.yaw), s = Math.sin(M.yaw); hand.set(M.pos.x + s * 0.62 - c * 0.3, M.pos.y + 0.82 - M.pull * 0.1 - 0.45 * (M.cr || 0), M.pos.z + c * 0.62 + s * 0.3); }
  dog.collar.getWorldPosition(collar); leash.update(Math.min(dt, 1 / 30), hand, collar);
}

const lampL = [0, 1].map(() => { const l = new THREE.PointLight('#ffc98a', 0, 13, 1.6); scene.add(l); return l; }), lv = new THREE.Vector3();
function nightLamps(night) { if (night < 0.02 || !lamps.length) { lampL[0].intensity = lampL[1].intensity = 0; return; }
  const near = lamps.map((l) => [(l.position.x - D.pos.x) ** 2 + (l.position.z - D.pos.z) ** 2, l]).sort((a, b) => a[0] - b[0]);
  lampL.forEach((L, i) => { const l = near[i] && near[i][1]; if (!l) { L.intensity = 0; return; } lv.copy(l.userData.lightPos || lv.set(0, 2.8, 0)); l.localToWorld(lv); L.position.copy(lv); L.position.y -= 0.35; L.intensity = night * 26; }); }
// ── 그리기
let W0 = 0, H0 = 0;
function resize() { const w = innerWidth, h = innerHeight; if (w === W0 && h === H0) return; W0 = w; H0 = h; renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false); camera.aspect = w / h; const s = new THREE.Vector2(); renderer.getDrawingBufferSize(s); post.resize(s.x, s.y); fire.uniforms.uPx.value = s.y / 800; }
addEventListener('resize', resize);
const focus = new THREE.Vector3(), fwd = new THREE.Vector3();
let last = performance.now(), acc = 0, frames = 0, slow = 0, fps = 60, thin = false; const still = Q.get('still') === '1';
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, 0.05); last = now; resize();
  if (!still) update(dt); updateCamera(still ? 1 / 60 : dt);
  camera.getWorldDirection(fwd); focus.set(camera.position.x + fwd.x * 7, 0, camera.position.z + fwd.z * 7); grass.userData.update(focus); flowers.userData.update(focus); fire.uniforms.uCam.value.copy(camera.position);
  v3.set(lerp(camera.position.x, D.pos.x, 0.6) + fwd.x * 8, D.pos.y, lerp(camera.position.z, D.pos.z, 0.6) + fwd.z * 8); sky.update(still ? 0 : dt, v3);
  const night = sky.cur.night; fire.uniforms.uOn.value = smooth(0.4, 0.9, night); W.GU.uCloudT.value = T * 0.012; W.GU.uCloudK.value = 1 - night * 0.7;
  nightLamps(night); water.material.uniforms.uShallow.value.copy(waterCol[0]).multiplyScalar(1 - night * 0.72); water.material.uniforms.uDeep.value.copy(waterCol[1]).multiplyScalar(1 - night * 0.6);
  lamps.forEach((l) => { const g = l.userData.glow; if (g && g.material) { g.material.emissiveIntensity = 0.05 + night * 3.2; } }); windows.forEach((w) => { if (w.material) w.material.emissiveIntensity = night * 2.2; });
  post.uniforms.expo.value = sky.cur.expo; post.uniforms.rays.value = sky.cur.rays; post.uniforms.rayCol.value.copy(sky.cur.sun); post.uniforms.bloom.value = 0.5 + night * 0.5;
  renderer.info.reset(); post.render(scene, camera, sky.uSunDir.value, T);
  // 느리면 화질을 한 칸 낮춘다(진짜 기기에서만 — 2초 평균)
  acc += dt; frames++; if (acc > 2) { fps = frames / acc; if (fps < 27 && !Q.get('q')) { if (++slow >= 2) { slow = 0; if (pixelRatio > 0.8) { pixelRatio = Math.max(0.75, pixelRatio - 0.25); W0 = 0; } else if (!thin) { thin = true; grass.userData.thin(0.5); } } } else slow = 0; acc = 0; frames = 0; }
}

// ── 손: 끌면 둘러보고, 빠르게 아래로 쓸면 줄을 당긴다
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; CAM.lastDrag = T;
  if (CAM.mode === 'drone' || !started || ended) { CAM.orbit -= dx * 0.006; CAM.elev = clamp(CAM.elev + dy * 0.004, 0.08, 1.2); } else { CAM.yawU = clamp(CAM.yawU - dx * 0.005, -2.6, 2.6); CAM.pitchU = clamp(CAM.pitchU - dy * 0.004, -0.5, 0.75); } });
const up = (e) => { if (!drag) return; const dy = e.clientY - drag.y0, dx = e.clientX - drag.x0, ms = performance.now() - drag.t; if (CAM.mode === 'pov' && dy > 70 && Math.abs(dx) < 80 && ms < 450) { tug(); CAM.pitchU = 0; }
  else if (Math.hypot(dx, dy) < 10 && ms < 400) { v3.set(D.pos.x, D.pos.y + 0.3, D.pos.z).project(camera); const sx = (v3.x * 0.5 + 0.5) * innerWidth, sy = (-v3.y * 0.5 + 0.5) * innerHeight, r = clamp(900 / Math.max(1, camera.position.distanceTo(dog.group.position)) / 4, 44, 150); if (v3.z < 1 && Math.hypot(e.clientX - sx, e.clientY - sy) < r) pet(); }
  drag = null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', (e) => { CAM.dist = clamp(CAM.dist * (1 + e.deltaY * 0.001), 2.5, 40); e.preventDefault(); }, { passive: false });
addEventListener('keydown', (e) => { if (e.code === 'Space') tug(); });
// 내 개 고르기 — 몸은 이미 빚어 둔 것을 쓴다
$('breed').textContent = BREEDS[breedI][1]; $('breed').onclick = () => { breedI = (breedI + 1) % BREEDS.length; const old = dog, nd = spawnDog(BREEDS[breedI][0]); nd.group.position.copy(old.group.position); nd.group.rotation.copy(old.group.rotation); scene.remove(old.group); scene.add(nd.group); dog = nd; leash.init = false; $('breed').textContent = BREEDS[breedI][1]; };
const TODN = { day: '낮', dusk: '노을', night: '밤' };
$('tod').textContent = TODN[sky.tod]; $('tod').onclick = () => { const n = TODS[(TODS.indexOf(sky.tod) + 1) % TODS.length]; sky.setTod(n); $('tod').textContent = TODN[n]; };
const camLabel = () => { $('cam').textContent = CAM.mode === 'pov' ? '목줄' : '드론'; }; camLabel(); $('cam').onclick = () => { CAM.mode = CAM.mode === 'pov' ? 'drone' : 'pov'; camLabel(); };
const sndLabel = () => { $('snd').textContent = DS && DS.mute && DS.mute() ? '소리 끔' : '소리 켬'; }; sndLabel(); $('snd').onclick = () => { if (DS && DS.mute) { DS.mute(!DS.mute()); sndLabel(); } };
function begin() { if (started && heard) return; if (!started) meetSoon(); started = true; $('start').classList.add('off'); $('hint').classList.add('on'); setTimeout(() => $('hint').classList.remove('on'), 7000);
  if (DS && DS.unlock) { DS.unlock(); heard = true; setTimeout(() => hold('wind', 0.2), 600); } }
$('begin').onclick = begin; $('again').onclick = () => { ended = false; $('end').classList.add('off'); }; if (started) $('start').classList.add('off');

// 미리 돌리기(시험용) · 첫 그림
place(D.s, 0, D.pos); place(M.s, 0, M.pos); meetSoon(); D.yaw = M.yaw = Math.atan2(D.pos.tx, D.pos.tz);
for (let i = 0, n = Math.round(+(Q.get('t') || 0) * 30); i < n; i++) update(1 / 30);
resize(); update(1 / 60); updateCamera(1 / 60); requestAnimationFrame(frame);
$('load').classList.add('off');
window.__g3 = { tug, pet, begin, sky, step(dt) { update(dt); updateCamera(dt); }, CAM, D, M, npcs, LOG, DID, state: () => ({ t: +T.toFixed(1), s: +D.s.toFixed(1), act: D.act, v: +D.v.toFixed(2), fps: Math.round(fps), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, pr: pixelRatio, wait: waitShown, mods: [!!DOGM, !!HUMM, !!PROPM] }) };
console.log('[3d] 준비', Math.round(performance.now()) + 'ms', JSON.stringify(window.__g3.state()));
