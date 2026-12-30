// 개멍 3D — 사람(다른 견주 · 드론 시점의 나). 그림 파일 없이 거리장으로 빚은 3~4등신 — 큰 둥근 머리 · 벙어리장갑 손 · 둥근 신발.
// 몸 도형은 한 벌만 굽고 부위(살 · 겉옷 · 바지 · 신발)를 꼭짓점 색으로 표시해 두었다가 재질 uniform 색으로 칠한다 — 여러 명이 도형을 같이 쓴다.
// 쉬는 자세는 팔을 벌린 A자(팔과 몸통이 녹아 붙지 않게). 앞은 +Z, 오른쪽은 -X, 발바닥 y=0.
import { THREE, clamp, lerp, damp, smooth, rng } from './core.js?v=10';
import { buildCreature } from './creature.js?v=10';

const SKIN = '#ff0000', COAT = '#00ff00', PANTS = '#0000ff', SHOE = '#000000';   // 부위 표시(색이 아니라 구분값)
const BASE_H = 1.415, HIP_Y = 0.49, HIP_X = 0.087, ANK = 0.07, L1 = 0.2, L2 = 0.2, UP = 0.03, HS = 1.175, TAU = Math.PI * 2;   // HS = 머리 배율(머리 모양 · 눈은 반지름 0.2짜리 머리에 맞춰 적고 이만큼 키운다)
const A1 = [0.09, -0.15, 0], A2 = [0.082, -0.14, 0];   // 팔 두 마디(쉬는 자세에서 어깨→팔꿈치, 팔꿈치→손목)

function bodySpec() {
  const bones = [{ name: 'hips', pos: [0, HIP_Y, 0] }, { name: 'spine', parent: 'hips', pos: [0, 0.58 + UP, 0] }, { name: 'chest', parent: 'spine', pos: [0, 0.7 + UP, 0] }, { name: 'head', parent: 'chest', pos: [0, 0.885 + UP, 0] }];
  const prims = [
    { bone: 'hips', a: [0, 0.5 + UP, 0], s: [0.186, 0.125, 0.158], color: COAT, k: 0.09 },
    { bone: 'spine', a: [0, 0.62 + UP, 0], s: [0.168, 0.135, 0.146], color: COAT, k: 0.09 },
    { bone: 'chest', a: [0, 0.74 + UP, 0], s: [0.156, 0.11, 0.13], color: COAT, k: 0.09 },
    { bone: 'chest', a: [-0.085, 0.812 + UP, 0], b: [0.085, 0.812 + UP, 0], r: 0.064, color: COAT, k: 0.05 },
    { bone: 'chest', a: [0, 0.835 + UP, 0], b: [0, 0.92 + UP, 0], r: 0.056, color: SKIN, k: 0.02, w: 0.6 },
    { bone: 'head', a: [0, 0.885 + UP + 0.2 * HS, 0.005 * HS], s: [0.2 * HS, 0.19 * HS, 0.19 * HS], color: SKIN, k: 0.015 },
  ];
  [1, -1].forEach((sd) => {
    const n = sd > 0 ? 'L' : 'R', sh = [sd * 0.15, 0.815 + UP, 0], el = [sh[0] + sd * A1[0], sh[1] + A1[1], 0], wr = [el[0] + sd * A2[0], el[1] + A2[1], 0];
    bones.push({ name: 'arm' + n + '1', parent: 'chest', pos: sh }, { name: 'arm' + n + '2', parent: 'arm' + n + '1', pos: el }, { name: 'hand' + n, parent: 'arm' + n + '2', pos: wr });
    bones.push({ name: 'leg' + n + '1', parent: 'hips', pos: [sd * HIP_X, 0.47, 0] }, { name: 'leg' + n + '2', parent: 'leg' + n + '1', pos: [sd * HIP_X, 0.47 - L1, 0] }, { name: 'foot' + n, parent: 'leg' + n + '2', pos: [sd * HIP_X, ANK, 0] });
    prims.push({ bone: 'head', a: [sd * 0.196 * HS, 0.885 + UP + 0.165 * HS, 0], r: 0.034, color: SKIN, k: 0.012 });   // 귀
    prims.push({ bone: 'arm' + n + '1', a: sh, b: el, r: [0.062, 0.056], color: COAT, k: 0.03 }, { bone: 'arm' + n + '2', a: el, b: [wr[0] - sd * 0.012, wr[1] + 0.02, 0], r: [0.056, 0.054], color: COAT, k: 0.02 });
    prims.push({ bone: 'hand' + n, a: [wr[0] + sd * 0.016, wr[1] - 0.028, 0.004], s: [0.05, 0.058, 0.054], rot: [0, 0, sd * 0.52], color: SKIN, k: 0.01, hard: true }, { bone: 'hand' + n, a: [wr[0] + sd * 0.002, wr[1] - 0.02, 0.05], r: 0.022, color: SKIN, k: 0.02 });
    prims.push({ bone: 'leg' + n + '1', a: [sd * HIP_X, 0.47, 0], b: [sd * HIP_X, 0.47 - L1, 0], r: [0.076, 0.068], color: PANTS, k: 0.012, hard: true }, { bone: 'leg' + n + '2', a: [sd * HIP_X, 0.47 - L1, 0], b: [sd * HIP_X, ANK + 0.025, 0], r: [0.068, 0.062], color: PANTS, k: 0.012 });
    prims.push({ bone: 'foot' + n, a: [sd * HIP_X, 0.052, 0.034], s: [0.074, 0.055, 0.122], color: SHOE, k: 0.012, hard: true });
  });
  return { bones, prims, voxel: 0.0125, k: 0.04, skinSoft: 0.016, colorSoft: 0.006 };
}
// 머리 모양 — 머리뼈 기준 좌표(머리 가운데는 (0, 0.2, 0.005)). 껍질을 뒤로 조금 물려 얼굴만 나오게 한다
const HAIR = {
  bob: [{ a: [0, 0.215, -0.03], s: [0.216, 0.205, 0.2] }, { a: [0, 0.338, 0.112], s: [0.168, 0.07, 0.088] }, { a: [0.186, 0.2, 0.03], b: [0.182, 0.075, 0.02], r: 0.042 }, { a: [-0.186, 0.2, 0.03], b: [-0.182, 0.075, 0.02], r: 0.042 }, { a: [0, 0.1, -0.08], s: [0.2, 0.09, 0.14] }],
  tail: [{ a: [0, 0.235, -0.035], s: [0.211, 0.19, 0.196] }, { a: [0, 0.342, 0.108], s: [0.16, 0.06, 0.082] }, { a: [0, 0.34, -0.215], r: 0.068 }, { a: [0, 0.31, -0.245], b: [0, 0.11, -0.275], r: [0.056, 0.03] }],
  short: [{ a: [0, 0.25, -0.03], s: [0.209, 0.18, 0.194] }, { a: [0.03, 0.368, 0.098], s: [0.13, 0.056, 0.082] }],
  beanieHair: [{ a: [0, 0.165, -0.04], s: [0.204, 0.11, 0.158] }],
  beanie: [{ a: [0, 0.32, -0.005], s: [0.215, 0.16, 0.208] }, { a: [0, 0.278, -0.005], s: [0.226, 0.046, 0.219], k: 0.012 }, { a: [0, 0.492, -0.02], r: 0.055, k: 0.012 }],
};
const STYLES = ['bob', 'tail', 'short', 'beanie'];
// 부드러운 색들(원색 조합은 피한다)
const PAL = {
  skin: ['#f7d6bd', '#ecbf9c', '#cf9770'],
  hair: ['#2c231e', '#4b3527', '#6f4c30', '#b68a57', '#8d9198'],
  coat: ['#f2e6cf', '#a9dcc9', '#f2a56f', '#b9d8ee', '#a8a67a', '#46557a', '#cdbfe6', '#e3bb62'],
  pants: ['#6b7280', '#3f4a66', '#8a7257', '#e9e2d3', '#55606e'],
  shoe: ['#fbfaf6', '#5b4636', '#2f3440', '#e8b54a'],
  accent: ['#e9937a', '#62c7b0', '#f0c75e', '#7d9bd1', '#fbfaf6'],
};

function bodyMaterial(c) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const u = m.userData.u = { uSkin: { value: new THREE.Color(c.skin) }, uCoat: { value: new THREE.Color(c.coat) }, uPants: { value: new THREE.Color(c.pants) }, uShoe: { value: new THREE.Color(c.shoe) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', 'uniform vec3 uSkin, uCoat, uPants, uShoe;\n#include <common>')
      .replace('#include <color_fragment>', '#ifdef USE_COLOR\n  diffuseColor.rgb *= uSkin * vColor.r + uCoat * vColor.g + uPants * vColor.b + uShoe * clamp(1.0 - vColor.r - vColor.g - vColor.b, 0.0, 1.0);\n#endif');
  };
  m.customProgramCacheKey = () => 'gm3d-human-body';
  return m;
}

// 계산용 임시 값(프레임마다 새로 만들지 않는다)
const DOWN = new THREE.Vector3(0, -1, 0), FWD = new THREE.Vector3(0, 0, 1);
const _e = new THREE.Euler(), _hq = new THREE.Quaternion(), _sq = new THREE.Quaternion(), _cq = new THREE.Quaternion(), _l = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const _hj = new THREE.Vector3(), _f = new THREE.Vector3(), _d = new THREE.Vector3(), _pp = new THREE.Vector3(), _k = new THREE.Vector3(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _ld = new THREE.Vector3();
const REST_A1 = [new THREE.Vector3(A1[0], A1[1], 0).normalize(), new THREE.Vector3(-A1[0], A1[1], 0).normalize()], REST_A2 = [new THREE.Vector3(A2[0], A2[1], 0).normalize(), new THREE.Vector3(-A2[0], A2[1], 0).normalize()];
// 뼈가 dir(무리 기준)을 향하게 — 부모의 회전을 빼서 제 회전으로 넣는다. out에는 이 뼈의 회전(무리 기준)이 남는다
function aim(bone, rest, dir, parentQ, out) { out.setFromUnitVectors(rest, dir); bone.quaternion.copy(_qi.copy(parentQ).invert()).multiply(out); }
function armDir(out, sd, th, al) { const ca = Math.cos(al); return out.set(sd * Math.sin(al), -Math.cos(th) * ca, Math.sin(th) * ca); }

export function createHumanKit() {
  const t0 = performance.now(), body = buildCreature(bodySpec()), hairGeo = {};
  const one = [{ name: 'h', pos: [0, 0, 0] }];
  Object.keys(HAIR).forEach((k) => { hairGeo[k] = buildCreature({ bones: one, prims: HAIR[k].map((p) => Object.assign({ bone: 'h', color: '#ffffff' }, p)), voxel: 0.016, k: 0.03 }).geometry; });
  const eyeGeo = new THREE.SphereGeometry(1, 12, 10), blushGeo = new THREE.CircleGeometry(0.03, 16), scarfGeo = new THREE.TorusGeometry(0.086, 0.037, 8, 22).rotateX(Math.PI / 2);
  const eyeMat = new THREE.MeshLambertMaterial({ color: '#2a211d' }), blushMat = new THREE.MeshLambertMaterial({ color: '#f29a8e', transparent: true, opacity: 0.6, depthWrite: false });
  const matCache = {}; const flat = (hex) => matCache[hex] || (matCache[hex] = new THREE.MeshLambertMaterial({ color: hex }));
  const kit = { buildMs: 0, verts: body.verts, tris: body.tris, styles: STYLES, palette: PAL, spawn };
  kit.buildMs = Math.round(performance.now() - t0);

  function spawn(seed = 1, opts = {}) {
    const R = rng(seed * 7919 + 13), pick = (a) => a[Math.floor(R() * a.length)];
    const look = { skin: pick(PAL.skin), hair: pick(PAL.hair), coat: pick(PAL.coat), pants: pick(PAL.pants), shoe: pick(PAL.shoe), accent: pick(PAL.accent), style: pick(STYLES), scarf: R() < 0.5, height: 1.45 + R() * 0.25 };
    if (opts.hair && HAIR[opts.hair]) look.style = opts.hair; if (opts.hairColor) look.hair = opts.hairColor;
    ['skin', 'coat', 'pants', 'shoe', 'accent', 'scarf', 'height'].forEach((k) => { if (opts[k] != null) look[k] = opts[k]; });
    if (look.accent.toLowerCase() === look.coat.toLowerCase()) look.accent = PAL.accent[(PAL.accent.indexOf(look.accent) + 1) % PAL.accent.length];
    const c = body.spawn(bodyMaterial(look)), B = c.bones, group = new THREE.Group(), sc = look.height / BASE_H;
    group.add(c.mesh); group.scale.setScalar(sc);
    // 머리에 붙는 것 — 머리카락(모자) · 눈 · 볼 터치
    const face = new THREE.Group(); face.scale.setScalar(HS); B.head.add(face);
    const addHair = (k, hex) => { const m = new THREE.Mesh(hairGeo[k], flat(hex)); m.castShadow = true; face.add(m); };
    if (look.style === 'beanie') { addHair('beanieHair', look.hair); addHair('beanie', look.accent); } else addHair(look.style, look.hair);
    const eyes = [1, -1].map((sd) => { const m = new THREE.Mesh(eyeGeo, eyeMat); m.position.set(sd * 0.072, 0.166, 0.178); m.scale.set(0.021, 0.028, 0.012); m.rotation.y = sd * 0.36; face.add(m); return m; });
    [1, -1].forEach((sd) => { const m = new THREE.Mesh(blushGeo, blushMat), x = sd * 0.118, y = 0.118, z = 0.005 + 0.19 * Math.sqrt(Math.max(0, 1 - (x / 0.2) ** 2 - ((y - 0.2) / 0.19) ** 2)); _v1.set(x / 0.04, (y - 0.2) / 0.0361, (z - 0.005) / 0.0361).normalize(); m.position.set(x, y, z).addScaledVector(_v1, 0.002); m.quaternion.setFromUnitVectors(FWD, _v1); m.scale.set(1.15, 0.8, 1); face.add(m); });
    if (look.scarf) { const m = new THREE.Mesh(scarfGeo, flat(look.accent)); m.position.set(0, 0.158, 0.004); m.scale.set(1, 1.0, 0.92); m.castShadow = true; B.chest.add(m); }
    const hand = new THREE.Object3D(); hand.position.set(-0.016, -0.03, 0.012); B.handR.add(hand);
    const head = new THREE.Object3D(); head.position.set(0, 0.2 * HS, 0); B.head.add(head);

    const input = { speed: 0, turn: 0, leash: null, act: 'stand', look: null };
    const st = { t: R() * 10, phase: R(), speed: 0, turn: 0, sit: 0, cr: 0, lw: 0, ls: 0, ld: new THREE.Vector3(0, -0.3, 1).normalize(), ly: 0, lp: 0, idleYaw: 0, idleTo: 0, idleT: 1 + R() * 3, wave: 0, waveW: 0, nod: 0, blink: 2 + R() * 3, ph: R() * 6 };
    const legs = [{ sd: 1, b1: B.legL1, b2: B.legL2, f: B.footL }, { sd: -1, b1: B.legR1, b2: B.legR2, f: B.footR }], arms = [{ sd: 1, b1: B.armL1, b2: B.armL2, h: B.handL }, { sd: -1, b1: B.armR1, b2: B.armR2, h: B.handR }];

    function update(dt) {
      dt = Math.min(dt, 0.05); st.t += dt; const t = st.t, I = input;
      const sp = st.speed = damp(st.speed, I.speed || 0, 7, dt); st.turn = damp(st.turn, I.turn || 0, 6, dt);
      const sit = st.sit = damp(st.sit, I.act === 'sit' ? 1 : 0, 6, dt), cr = st.cr = damp(st.cr, I.act === 'crouch' ? 1 : 0, 6, dt), up = 1 - Math.max(sit, cr);
      const v = sp / sc, run = smooth(1.5, 2.4, sp), stance = lerp(0.6, 0.38, run), f = Math.max(0.9 + 0.6 * v, v * stance / lerp(0.33, 0.44, run)), S = v * stance / f; if (sp > 0.03) st.phase = (st.phase + f * dt) % 1;   // 다리가 닿는 만큼만 딛고, 모자라면 걸음을 잦게(발이 미끄러지지 않는다)
      const gw = smooth(0.05, 0.5, sp) * up,  still = (1 - gw) * up;
      // 목줄 — 당겨지는 쪽과 세기를 부드럽게 따라간다
      st.lw = damp(st.lw, I.leash ? 1 : 0, 8, dt);
      if (I.leash) { const len = Math.hypot(I.leash[0], I.leash[1], I.leash[2]); st.ls = damp(st.ls, clamp(len, 0, 1), 8, dt); if (len > 1e-4) { _ld.set(I.leash[0] / len, I.leash[1] / len, I.leash[2] / len); st.ld.lerp(_ld, 1 - Math.exp(-10 * dt)).normalize(); } } else st.ls = damp(st.ls, 0, 8, dt);
      const ls = st.ls * st.lw, ld = st.ld;
      // 가만히 있을 때 — 숨 · 무게 옮기기 · 가끔 두리번
      const br = Math.sin(t * 1.7 + st.ph), shift = Math.sin(t * 0.45 + st.ph);
      st.idleT -= dt; if (st.idleT < 0) { st.idleT = 2.5 + R() * 4.5; st.idleTo = sp < 0.1 && R() < 0.7 ? (R() - 0.5) * 1.1 : 0; }
      st.idleYaw = damp(st.idleYaw, sp < 0.1 ? st.idleTo : 0, 3, dt);
      st.ly = damp(st.ly, I.look ? clamp(I.look[0], -1.3, 1.3) : 0, 6, dt); st.lp = damp(st.lp, I.look ? clamp(I.look[1], -0.7, 0.7) : 0, 6, dt);
      if (st.wave > 0) st.wave -= dt; st.waveW = damp(st.waveW, st.wave > 0.25 ? 1 : 0, 9, dt); if (st.nod > 0) st.nod -= dt;
      st.blink -= dt; if (st.blink < -0.12) st.blink = 2 + R() * 4; const ey = st.blink < 0 ? 0.004 : 0.028; eyes[0].scale.y = eyes[1].scale.y = ey;

      // 골반 · 몸통
      const p2 = (st.phase - stance * 0.5) * TAU, cph = Math.cos(st.phase * TAU), lyaw = clamp(Math.atan2(ld.x, Math.max(ld.z, 0.2)), -0.8, 0.8) * ls;
      const LL = L1 + L2, dsDrop = LL - Math.sqrt(Math.max(LL * LL - S * S * 0.25, 0.01)) + 0.004, base = lerp((dsDrop + 0.006) * 0.5, 0.045, run), amp = lerp((dsDrop - 0.006) * 0.5, 0.03, run);   // 두 발이 다 닿을 때 가장 낮고 한 발로 설 때 가장 높다(다리가 거의 펴진다)
      let hy = HIP_Y - base * gw + Math.cos(2 * p2) * amp * gw + br * 0.003 * still; hy = lerp(hy, 0.45 / sc + 0.075, sit); hy = lerp(hy, 0.27, cr);
      const hx = Math.cos(p2) * 0.012 * gw + shift * 0.012 * still, hz = -0.02 * sit - 0.075 * cr + 0.03 * ls * ld.z * up;
      const pitch = (0.05 + 0.14 * run) * gw + 0.1 * ls * ld.z * up - 0.1 * sit + 0.5 * cr, yawP = -cph * 0.1 * gw, roll = -st.turn * 0.05 * gw - Math.cos(p2) * 0.03 * gw + shift * 0.02 * still;
      B.hips.position.set(hx, hy, hz); B.hips.quaternion.copy(_hq.setFromEuler(_e.set(pitch * 0.5, yawP, roll, 'YXZ')));
      B.spine.quaternion.setFromEuler(_e.set(pitch * 0.3 + br * 0.008 * still, -yawP * 0.8 + lyaw * 0.35, -roll * 0.5, 'YXZ')); _sq.copy(_hq).multiply(B.spine.quaternion);
      B.chest.quaternion.setFromEuler(_e.set(pitch * 0.2, -yawP * 0.9 + lyaw * 0.45 + (st.ly + st.idleYaw) * 0.2, -roll * 0.4, 'YXZ')); _cq.copy(_sq).multiply(B.chest.quaternion);
      const nod = st.nod > 0 ? Math.sin((0.9 - st.nod) * 14) * 0.22 * smooth(0, 0.3, st.nod) : 0;
      B.head.quaternion.setFromEuler(_e.set(st.lp + nod - pitch * 0.55 + Math.cos(2 * p2 + 0.6) * 0.02 * gw + 0.12 * cr, (st.ly + st.idleYaw) * 0.8 - lyaw * 0.5 + yawP * 0.3, shift * 0.03 * still + st.waveW * 0.08, 'YXZ'));

      // 다리 — 발 자리를 정하고 두 마디를 풀어 맞춘다(무릎은 앞으로)
      for (let i = 0; i < 2; i++) {
        const L = legs[i], sd = L.sd, p = (st.phase + i * 0.5) % 1; let fz, fy, fp;
        if (p < stance) { const u = p / stance; fz = S * (0.5 - u); fp = u < 0.15 ? -0.3 * (1 - u / 0.15) : u > 0.7 ? 0.6 * (u - 0.7) / 0.3 : 0; fy = Math.max(0, Math.sin(fp)) * 0.09; }
        else { const u = (p - stance) / (1 - stance), eu = u * u * (3 - 2 * u); fz = S * (eu - 0.5); fy = Math.sin(Math.PI * u) * lerp(0.07, 0.17, run) + 0.05 * (1 - u); fp = lerp(0.6, -0.3, eu); }
        _hj.set(sd * HIP_X, 0.47 - HIP_Y, 0).applyQuaternion(_hq).add(B.hips.position);
        _f.set(sd * HIP_X * (1 - 0.15 * gw) + hx * 0.3, ANK + fy * gw, fz * gw); let pf = fp * gw;
        if (sit > 0.001) { _v1.set(_hj.x + sd * 0.01, _hj.y - L2 * 0.97, _hj.z + L1 * 0.98 + Math.sin(t * 1.3 + i * Math.PI + st.ph) * 0.03); _f.lerp(_v1, sit); pf = lerp(pf, 0.25, sit); }
        if (cr > 0.001) { _v1.set(sd * 0.105, ANK + 0.03, 0.03); _f.lerp(_v1, cr); pf = lerp(pf, 0.35, cr); }
        _d.subVectors(_f, _hj); const dist = _d.length() || 1e-6, dd = clamp(dist, 0.08, L1 + L2 - 0.003); _d.multiplyScalar(1 / dist);
        const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
        _pp.copy(FWD).addScaledVector(_d, -_d.z); if (_pp.lengthSq() < 1e-6) _pp.set(0, 1, 0); _pp.normalize();
        _k.copy(_hj).addScaledVector(_d, a).addScaledVector(_pp, h);
        _v1.subVectors(_k, _hj).normalize(); aim(L.b1, DOWN, _v1, _hq, _qa);
        _v2.copy(_hj).addScaledVector(_d, dd).sub(_k).normalize(); aim(L.b2, DOWN, _v2, _qa, _qb);
        L.f.quaternion.copy(_qi.copy(_qb).invert()).multiply(_l.setFromEuler(_e.set(pf, 0, 0, 'YXZ')));
      }
      // 팔 — 다리와 엇갈려 흔든다. 오른팔은 목줄 쪽으로, 왼팔은 인사 · 쓰다듬기
      const A = lerp(0.45, 0.95, run) * gw;
      for (let i = 0; i < 2; i++) {
        const M = arms[i], sd = M.sd, th = (i ? 1 : -1) * cph * A + 0.4 * sit + 0.55 * cr, bend = 0.2 + lerp(0.2, 1.3, run) * gw + Math.max(0, th) * 0.4 + 0.8 * sit + 0.3 * cr, al = 0.13 + 0.06 * run + 0.05 * sit;
        armDir(_v1, sd, th, al).applyQuaternion(_cq); armDir(_v2, sd, th + bend, al * 0.6).applyQuaternion(_cq);
        if (i === 1 && st.lw > 0.001) {
          armDir(_v3, sd, 0.3, 0.1).applyQuaternion(_cq).lerp(ld, 0.25 + 0.75 * st.ls).normalize(); _v1.lerp(_v3, st.lw).normalize();
          armDir(_v3, sd, 1.25, 0.02).applyQuaternion(_cq).lerp(ld, 0.4 + 0.6 * st.ls).normalize(); _v2.lerp(_v3, st.lw).normalize();
        } else if (i === 0) {
          if (cr > 0.001 && st.waveW < 0.5) { armDir(_v3, sd, 0.5, 0.05).applyQuaternion(_cq); _v1.lerp(_v3, cr).normalize(); armDir(_v3, sd, 0.75 + Math.sin(t * 7) * 0.14, -0.25).applyQuaternion(_cq); _v2.lerp(_v3, cr).normalize(); }
          if (st.waveW > 0.001) { _v3.set(0.62, 0.5, 0.25).normalize().applyQuaternion(_cq); _v1.lerp(_v3, st.waveW).normalize(); _v3.set(0.2 + Math.sin(t * 11) * 0.5, 1, 0.2).normalize().applyQuaternion(_cq); _v2.lerp(_v3, st.waveW).normalize(); }
        }
        aim(M.b1, REST_A1[i], _v1, _cq, _qa); aim(M.b2, REST_A2[i], _v2, _qa, _qb);
      }
    }
    const human = { group, hand, head, look, input, bones: B, set(v) { Object.assign(input, v); return human; }, update, trigger(name) { if (name === 'wave') st.wave = 1.9; else if (name === 'nod') st.nod = 0.9; } };
    update(0.001);
    return human;
  }
  return kit;
}
