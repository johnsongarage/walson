// 세모 그물을 한 번 나눠 매끈하게(루프 나누기). 꼭짓점마다 값 여러 개(자리 · 뼈 무게 · 표시)를 한 줄(stride)로 받아 같은 식으로 섞는다.
// A: Float32Array(꼭짓점 수 × stride), I: 세모 꼭짓점 번호. 돌려주는 것: { A, I }
export function loopSubdivide(A, I, stride) {
  const nv = A.length / stride, nt = I.length / 3, em = new Map(), eA = [], eB = [], eC = [], eD = [], nb = Array.from({ length: nv }, () => []);
  const edge = (a, b, c) => { const k = a < b ? a * nv + b : b * nv + a; let e = em.get(k); if (e === undefined) { e = eA.length; em.set(k, e); eA.push(a); eB.push(b); eC.push(c); eD.push(-1); nb[a].push(b); nb[b].push(a); } else eD[e] = c; return e; };
  const fe = new Int32Array(nt * 3); for (let t = 0; t < nt; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; fe[t * 3] = edge(a, b, c); fe[t * 3 + 1] = edge(b, c, a); fe[t * 3 + 2] = edge(c, a, b); }
  const ne = eA.length, O = new Float32Array((nv + ne) * stride);
  for (let v = 0; v < nv; v++) { const n = nb[v].length, be = n === 3 ? 3 / 16 : 3 / (8 * n), o = v * stride, w0 = 1 - n * be; for (let s = 0; s < stride; s++) { let sum = 0; for (let j = 0; j < n; j++) sum += A[nb[v][j] * stride + s]; O[o + s] = A[o + s] * w0 + sum * be; } }
  for (let e = 0; e < ne; e++) { const a = eA[e] * stride, b = eB[e] * stride, c = eC[e] * stride, d = eD[e] * stride, o = (nv + e) * stride; if (eD[e] < 0) for (let s = 0; s < stride; s++) O[o + s] = (A[a + s] + A[b + s]) * 0.5; else for (let s = 0; s < stride; s++) O[o + s] = (A[a + s] + A[b + s]) * 0.375 + (A[c + s] + A[d + s]) * 0.125; }
  const J = new Uint32Array(nt * 12); for (let t = 0; t < nt; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2], ab = nv + fe[t * 3], bc = nv + fe[t * 3 + 1], ca = nv + fe[t * 3 + 2]; J.set([a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca], t * 12); }
  return { A: O, I: J };
}
