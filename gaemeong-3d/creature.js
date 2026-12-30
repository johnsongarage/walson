// 뼈대와 둥근 덩어리(캡슐 · 타원체)를 적어 주면 매끈한 한 덩어리 몸을 만들고, 뼈를 따라 움직이게 묶는다.
// 덩어리들을 거리장으로 부드럽게 이어 붙인 뒤(마칭 큐브) 꼭짓점마다 가까운 덩어리의 뼈에 무게를 준다 — 그림 파일 없이 코드만으로 개·사람을 만든다.
import { THREE } from './core.js?v=10';
import { edgeTable, triTable } from './mc-tables.js?v=10';

// spec = {
//   bones: [{ name, parent, pos: [x,y,z] }]   — 쉬는 자세에서의 자리(몸 기준 절대 좌표). 부모가 먼저 나와야 한다
//   prims: [{ bone, a: [x,y,z], b: [x,y,z], r: 반지름 또는 [ra, rb], color, k, w }]            — 캡슐(끝마다 굵기가 다를 수 있다)
//          [{ bone, a: [x,y,z], s: [rx,ry,rz], rot: [ex,ey,ez], color, k, w }]                  — 타원체(돌릴 수 있다)
//          k = 이웃과 녹아 붙는 폭(m), w = 뼈 무게 배율, hard: true 면 색 경계를 또렷하게
//   voxel: 격자 한 칸(m, 작을수록 곱다) · k: 기본 녹는 폭 · skinSoft: 뼈 무게가 번지는 폭 · colorSoft: 색이 번지는 폭
//   paint(p, color, normal): 꼭짓점 색을 마지막에 고칠 수 있다(무늬)
// }
// 돌려주는 것: { geometry, spawn(material) → { mesh, bones: {이름: Bone}, root } , sdf(x,y,z) }
export function buildCreature(spec) {
  const voxel = spec.voxel || 0.01, K = spec.k == null ? 0.03 : spec.k, skinSoft = spec.skinSoft || 0.02, colorSoft = spec.colorSoft || 0.008;
  const boneIdx = {}; spec.bones.forEach((b, i) => { boneIdx[b.name] = i; });
  const P = spec.prims.map((p) => {
    const o = { bi: boneIdx[p.bone], k: p.k == null ? K : p.k, w: p.w == null ? 1 : p.w, col: new THREE.Color(p.color || '#ffffff'), cs: p.hard ? colorSoft * 0.35 : colorSoft };
    if (o.bi == null) throw new Error('뼈 없음: ' + p.bone);
    if (p.s) { o.el = true; o.a = p.a; o.s = p.s; o.ms = Math.min(p.s[0], p.s[1], p.s[2]); o.m = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(p.rot || [0, 0, 0])))).transpose().elements; const R = Math.max(p.s[0], p.s[1], p.s[2]); o.lo = p.a.map((v) => v - R); o.hi = p.a.map((v) => v + R); }
    else { const ra = Array.isArray(p.r) ? p.r[0] : p.r, rb = Array.isArray(p.r) ? p.r[1] : p.r, b = p.b || p.a; o.a = p.a; o.ba = [b[0] - p.a[0], b[1] - p.a[1], b[2] - p.a[2]]; o.bb = o.ba[0] * o.ba[0] + o.ba[1] * o.ba[1] + o.ba[2] * o.ba[2] || 1e-9; o.ra = ra; o.rb = rb; const R = Math.max(ra, rb); o.lo = [0, 1, 2].map((i) => Math.min(p.a[i], b[i]) - R); o.hi = [0, 1, 2].map((i) => Math.max(p.a[i], b[i]) + R); }
    return o;
  });
  function dist(o, x, y, z) {
    const px = x - o.a[0], py = y - o.a[1], pz = z - o.a[2];
    if (o.el) { const m = o.m, qx = (m[0] * px + m[3] * py + m[6] * pz) / o.s[0], qy = (m[1] * px + m[4] * py + m[7] * pz) / o.s[1], qz = (m[2] * px + m[5] * py + m[8] * pz) / o.s[2]; return (Math.sqrt(qx * qx + qy * qy + qz * qz) - 1) * o.ms; }
    let t = (px * o.ba[0] + py * o.ba[1] + pz * o.ba[2]) / o.bb; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - o.ba[0] * t, dy = py - o.ba[1] * t, dz = pz - o.ba[2] * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (o.ra + (o.rb - o.ra) * t);
  }
  const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = Math.max(k - Math.abs(a - b), 0) / k; return (a < b ? a : b) - h * h * k * 0.25; };
  function sdf(x, y, z) { let d = 1e9; for (let i = 0; i < P.length; i++) d = smin(d, dist(P[i], x, y, z), P[i].k); return d; }

  // 격자에 거리 값을 채운다(덩어리마다 제 둘레만)
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; P.forEach((o) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], o.lo[i]); hi[i] = Math.max(hi[i], o.hi[i]); } });
  const pad = voxel * 3; for (let i = 0; i < 3; i++) { lo[i] -= pad; hi[i] += pad; }
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / voxel) + 1), nx = n[0], ny = n[1], nz = n[2], F = new Float32Array(nx * ny * nz).fill(1e9);
  P.forEach((o) => {
    const m = o.k + voxel * 2, i0 = [0, 1, 2].map((i) => Math.max(0, Math.floor((o.lo[i] - m - lo[i]) / voxel))), i1 = [0, 1, 2].map((i) => Math.min(n[i] - 1, Math.ceil((o.hi[i] + m - lo[i]) / voxel)));
    for (let z = i0[2]; z <= i1[2]; z++) for (let y = i0[1]; y <= i1[1]; y++) for (let x = i0[0]; x <= i1[0]; x++) { const q = x + nx * (y + ny * z); F[q] = smin(F[q], dist(o, lo[0] + x * voxel, lo[1] + y * voxel, lo[2] + z * voxel), o.k); }
  });

  // 마칭 큐브 — 모서리마다 꼭짓점 하나(이웃 칸과 같이 쓴다)
  const pos = [], idx = [], edgeMap = new Map();
  const CO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], EV = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const val = new Float32Array(8), ev = new Int32Array(12);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let ci = 0; for (let c = 0; c < 8; c++) { val[c] = F[(x + CO[c][0]) + nx * ((y + CO[c][1]) + ny * (z + CO[c][2]))]; if (val[c] < 0) ci |= 1 << c; }
    const bits = edgeTable[ci]; if (!bits) continue;
    for (let e = 0; e < 12; e++) if (bits & (1 << e)) {
      const c0 = CO[EV[e][0]], c1 = CO[EV[e][1]], ax = c0[0] !== c1[0] ? 0 : c0[1] !== c1[1] ? 1 : 2, bx = x + Math.min(c0[0], c1[0]), by = y + Math.min(c0[1], c1[1]), bz = z + Math.min(c0[2], c1[2]), key = (bx + nx * (by + ny * bz)) * 3 + ax;
      let vi = edgeMap.get(key);
      if (vi === undefined) { const v0 = val[EV[e][0]], v1 = val[EV[e][1]], t = v0 / (v0 - v1); vi = pos.length / 3; pos.push(lo[0] + (x + c0[0] + (c1[0] - c0[0]) * t) * voxel, lo[1] + (y + c0[1] + (c1[1] - c0[1]) * t) * voxel, lo[2] + (z + c0[2] + (c1[2] - c0[2]) * t) * voxel); edgeMap.set(key, vi); }
      ev[e] = vi;
    }
    for (let t = ci << 4; triTable[t] !== -1; t += 3) idx.push(ev[triTable[t]], ev[triTable[t + 2]], ev[triTable[t + 1]]);
  }

  // 꼭짓점 다듬기 — 진짜 곡면 위로 한 번 당기고, 법선은 거리장 기울기로(면이 각지지 않는다). 뼈 무게와 색도 여기서
  const nv = pos.length / 3, PA = new Float32Array(pos), NA = new Float32Array(nv * 3), CA = new Float32Array(nv * 3), SI = new Uint16Array(nv * 4), SW = new Float32Array(nv * 4);
  const e = voxel * 0.5, bw = new Float32Array(spec.bones.length), col = new THREE.Color(), nrm = new THREE.Vector3(), pv = new THREE.Vector3();
  for (let i = 0; i < nv; i++) {
    let x = PA[i * 3], y = PA[i * 3 + 1], z = PA[i * 3 + 2];
    for (let it = 0; it < 2; it++) {
      const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1; nrm.set(gx / gl, gy / gl, gz / gl);
      if (it === 0) { const d = sdf(x, y, z); x -= nrm.x * d; y -= nrm.y * d; z -= nrm.z * d; }
    }
    PA[i * 3] = x; PA[i * 3 + 1] = y; PA[i * 3 + 2] = z; NA[i * 3] = nrm.x; NA[i * 3 + 1] = nrm.y; NA[i * 3 + 2] = nrm.z;
    bw.fill(0); let cr = 0, cg = 0, cb = 0, cw = 0;
    for (let j = 0; j < P.length; j++) { const o = P[j], d = Math.max(dist(o, x, y, z), 0); bw[o.bi] += Math.exp(-d / skinSoft) * o.w; const c = Math.exp(-d / o.cs); cr += o.col.r * c; cg += o.col.g * c; cb += o.col.b * c; cw += c; }
    let tot = 0; for (let s = 0; s < 4; s++) { let bi = 0, bv = -1; for (let j = 0; j < bw.length; j++) if (bw[j] > bv) { bv = bw[j]; bi = j; } if (bv < 0) bv = 0; SI[i * 4 + s] = bi; SW[i * 4 + s] = bv; tot += bv; bw[bi] = -2; }
    for (let s = 0; s < 4; s++) SW[i * 4 + s] /= tot;
    col.setRGB(cr / cw, cg / cw, cb / cw); if (spec.paint) spec.paint(pv.set(x, y, z), col, nrm);
    CA[i * 3] = col.r; CA[i * 3 + 1] = col.g; CA[i * 3 + 2] = col.b;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(PA, 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(NA, 3)); geometry.setAttribute('color', new THREE.BufferAttribute(CA, 3));
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); geometry.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); geometry.setIndex(nv > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1));
  geometry.computeBoundingSphere(); geometry.boundingSphere.radius *= 1.6;
  // 면이 뒤집혔는지 한 번 본다(첫 세모의 방향 ↔ 법선)
  if (idx.length) { const a = idx[0] * 3, b = idx[1] * 3, c = idx[2] * 3, ux = PA[b] - PA[a], uy = PA[b + 1] - PA[a + 1], uz = PA[b + 2] - PA[a + 2], vx = PA[c] - PA[a], vy = PA[c + 1] - PA[a + 1], vz = PA[c + 2] - PA[a + 2];
    if ((uy * vz - uz * vy) * NA[a] + (uz * vx - ux * vz) * NA[a + 1] + (ux * vy - uy * vx) * NA[a + 2] < 0) { const I = geometry.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } }

  // 밖에서 만든 그물(spec.merge: { pos, nor, col, si, sw, idx })을 같은 뼈대의 한 몸으로 붙인다
  let tv = nv, tt = idx.length / 3;
  if (spec.merge) { const m = spec.merge, cat = (x, y, T) => { const o = new T(x.length + y.length); o.set(x); o.set(y, x.length); return o; }, I0 = geometry.index.array, I1 = new Uint32Array(I0.length + m.idx.length); I1.set(I0); for (let i = 0; i < m.idx.length; i++) I1[I0.length + i] = m.idx[i] + nv;
    geometry.setAttribute('position', new THREE.BufferAttribute(cat(PA, m.pos, Float32Array), 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(cat(NA, m.nor, Float32Array), 3)); geometry.setAttribute('color', new THREE.BufferAttribute(cat(CA, m.col, Float32Array), 3));
    geometry.setAttribute('skinIndex', new THREE.BufferAttribute(cat(SI, m.si, Uint16Array), 4)); geometry.setAttribute('skinWeight', new THREE.BufferAttribute(cat(SW, m.sw, Float32Array), 4)); geometry.setIndex(new THREE.BufferAttribute(I1, 1));
    tv = nv + m.pos.length / 3; tt = I1.length / 3; geometry.computeBoundingSphere(); geometry.boundingSphere.radius *= 1.6; }

  // 같은 몸을 여러 마리로 — 도형은 같이 쓰고 뼈대만 새로 만든다
  function spawn(material) {
    const list = spec.bones.map((b) => { const bn = new THREE.Bone(); bn.name = b.name; return bn; }), bones = {};
    spec.bones.forEach((b, i) => { const bn = list[i]; bones[b.name] = bn; if (b.parent != null) { const pi = boneIdx[b.parent], pp = spec.bones[pi].pos; list[pi].add(bn); bn.position.set(b.pos[0] - pp[0], b.pos[1] - pp[1], b.pos[2] - pp[2]); } else bn.position.set(b.pos[0], b.pos[1], b.pos[2]); bn.userData.rest = bn.position.clone(); });
    const mesh = new THREE.SkinnedMesh(geometry, material || new THREE.MeshLambertMaterial({ vertexColors: true })), roots = list.filter((b, i) => spec.bones[i].parent == null);
    roots.forEach((r) => mesh.add(r)); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    return { mesh, bones, root: roots[0] };
  }
  return { geometry, spawn, sdf, verts: tv, tris: tt };
}
