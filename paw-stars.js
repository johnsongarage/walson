/* 발바닥 별(12/13 가르시아 "따로 가고" → "하늘 + [산책] 한 줄" · "발바닥 별" → "동의합니다" — hq DECISIONS 12/13)
   매달 별자리와 따로, 달이 바뀌어도 이어서 채우는 발바닥 모양 별 그물.
   - 세기: [산책 시작]으로 잰 5분 넘는 산책 한 번에 별 PER(4)개. 12/14부터 다녀와서 적은 산책도 별이 뜬 것은 셈(walk-stars.js isStar).
   - 언제부터: START(앱에 넣은 날)부터 — 그 전 산책은 안 셈.
   - 다 차면(TOTAL개): 그 발바닥은 밝게 남고 옆에 흐린 발바닥 하나가 새로 생겨 이어서 채움.
   - 하늘: 3D 하늘(sky.html)에서 이번 달 별자리 위쪽 높이(EL°).
   도안은 paw-constellation-data.js(window.WALSON_PAW), 켜는 차례는 시안 paw-constellation-3d-sian.html '모양 먼저'와 같음. */
(function () {
  var START = '2026-12-13', PER = 4, MIN = 5, EL = 45, SEEN_KEY = 'walson_paw_seen';
  var ORDER = ['main', 'toeL', 'toeIL', 'toeIR', 'toeR'];
  function data() { return window.WALSON_PAW && window.WALSON_PAW.pads; }
  function total() { var P = data(); if (!P) return 95; var n = 0; P.forEach(function (p) { n += p.outline.length + p.inner.length; }); return n; }
  function counts(w) {
    if (!w || typeof w.date !== 'string' || w.date < START) return false;
    if ((Number(w.durationMin) || 0) < MIN) return false;
    if (w.rescued || w.logged !== 'after') return true;
    return !!(window.WalsonStars && WalsonStars.isStar && WalsonStars.isStar(w));   // 12/14 — 적은 산책도 별이면(하루 몇 개까지는 walk-stars.js)
  }
  function walks() { try { return ((window.WalsonStore && WalsonStore.walks()) || []).filter(counts); } catch (e) { return []; } }
  // 지금 상태 — n: 지금까지 켠 별, round: 다 채운 발바닥 수, cur: 지금 채우는 발바닥의 별
  function state() {
    var T = total(), n = walks().length * PER;
    return { n: n, total: T, per: PER, round: Math.floor(n / T), cur: n % T, walksLeft: Math.ceil((T - n % T) / PER) };
  }
  function seen() { try { var v = +localStorage.getItem(SEEN_KEY); return isFinite(v) ? v : null; } catch (e) { return null; } }
  function setSeen(n) { try { localStorage.setItem(SEEN_KEY, String(n)); } catch (e) { /* 다음에 또 반짝일 뿐 */ } }

  // ── 3D(three.js를 받아서) ──
  function loop(O, per) {
    var n = O.length, out = [];
    for (var i = 0; i < n; i++) {
      var p0 = O[(i - 1 + n) % n], p1 = O[i], p2 = O[(i + 1) % n], p3 = O[(i + 2) % n];
      for (var j = 0; j < per; j++) {
        var t = j / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (k) { return 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3); }));
      }
    }
    return out;
  }
  function edgeDist(curve, x, y) { var m = 9; curve.forEach(function (p) { m = Math.min(m, Math.hypot(p[0] - x, p[1] - y)); }); return m; }
  function jit(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
  var TEX = null;
  function textures(THREE) {
    if (TEX) return TEX;
    function starTex(rgb) {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(' + rgb + ',.45)'); gr.addColorStop(0.2, 'rgba(' + rgb + ',.14)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgb(' + rgb + ')'; g.beginPath(); var r = 24, k = 7;
      g.moveTo(64, 64 - r); g.quadraticCurveTo(64 + k, 64 - k, 64 + r, 64); g.quadraticCurveTo(64 + k, 64 + k, 64, 64 + r);
      g.quadraticCurveTo(64 - k, 64 + k, 64 - r, 64); g.quadraticCurveTo(64 - k, 64 - k, 64, 64 - r); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 5, 0, 7); g.fill();
      return new THREE.CanvasTexture(c);
    }
    TEX = { out: starTex('255,238,175'), inn: starTex('215,228,255'), ghost: starTex('140,155,200') };
    return TEX;
  }
  // 발바닥 하나(Group) — n: 켤 별 수, opt.sc: 도안 -1~1 → ±sc, opt.k: 별 크기 배율
  function paw(THREE, n, opt) {
    var PADS = data(); if (!PADS) return null;
    opt = opt || {};
    var SC = opt.sc || 13, CY = 0.06, KS = (opt.k || 1) * SC / 24, dome = 0.55, T = textures(THREE);
    var W = function (x, y, z) { return new THREE.Vector3(x * SC, (y - CY) * SC, z * SC); };
    var P = PADS.map(function (pad) {
      var curve = loop(pad.outline, 16), dIn = pad.inner.map(function (p) { return edgeDist(curve, p[0], p[1]); });
      var R = Math.max.apply(null, dIn.concat([0.05])), xs = curve.map(function (p) { return p[0]; });
      return { pad: pad, curve: curve, hIn: dIn.map(function (d) { return Math.sqrt(Math.min(1, d / R)); }), R: R, H: (Math.max.apply(null, xs) - Math.min.apply(null, xs)) * 0.32 };
    });
    var PADI = {}; P.forEach(function (q, pi) { PADI[q.pad.id] = pi; });
    var STARS = [], byPad = P.map(function () { return {}; });
    ORDER.forEach(function (id) {
      var pi = PADI[id]; if (pi == null) return;
      var q = P[pi], O = q.pad.outline, nO = O.length;
      O.forEach(function (p, i) { var j = jit(pi * 40 + i, 2), big = i % Math.round(nO / 4) === 0;
        STARS.push({ pi: pi, i: i, kind: 'out', xy: p, pos: W(p[0], p[1], 0), base: (big ? 2.9 : 2.0) + j * 0.5, op: 0.8 + j * 0.14, tw: j }); });
      q.pad.inner.forEach(function (p, k) { var j = jit(pi * 40 + k, 1), h = q.hIn[k];
        STARS.push({ pi: pi, i: nO + k, kind: 'in', xy: p, pos: W(p[0], p[1], h * q.H * dome), base: 1.4 + j * 0.5 + h * 0.3, op: 0.4 + h * 0.2 + j * 0.12, tw: j }); });
    });
    STARS.forEach(function (st) { byPad[st.pi][st.i] = st; });
    // 크기: 노란 별 60% · 속 별 70% · 젤리마다 맨 위 별은 덜 줄임(시안에서 박은 값)
    P.forEach(function (q, pi) { var outs = STARS.filter(function (st) { return st.pi === pi && st.kind === 'out'; }); outs.reduce(function (a, st) { return st.xy[1] > a.xy[1] ? st : a; }).top = true; });
    STARS.forEach(function (st) { st.size = st.base * (st.kind === 'in' ? 0.7 : st.top ? 0.702 : 0.6) * KS; });
    // 차례 — 모양 먼저: 젤리마다 맨 위 별(5) → 그 양옆(15) → 젤리 하나씩 아래부터
    var seq = [], yUp = function (u, v) { return (u.xy[1] - v.xy[1]) || (u.xy[0] - v.xy[0]); };
    var per = ORDER.map(function (id) { return STARS.filter(function (st) { return st.pi === PADI[id]; }); });
    var top = function (L) { return L.filter(function (st) { return st.kind === 'out'; }).reduce(function (a, st) { return st.xy[1] > a.xy[1] ? st : a; }); };
    per.forEach(function (L) { seq.push(top(L)); });
    per.forEach(function (L) { var t = top(L), nO = P[t.pi].pad.outline.length;
      [-1, 1].forEach(function (d) { var nb = byPad[t.pi][(t.i + d + nO) % nO]; if (seq.indexOf(nb) < 0) seq.push(nb); }); });
    per.forEach(function (L) { L.filter(function (st) { return seq.indexOf(st) < 0; }).sort(yUp).forEach(function (st) { seq.push(st); }); });
    seq.forEach(function (st, r) { st.rank = r; });
    var g = new THREE.Group();
    STARS.forEach(function (st) {
      var on = st.rank < n;
      st.spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: on ? (st.kind === 'out' ? T.out : T.inn) : T.ghost, transparent: true, depthWrite: false,
        blending: on ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: on ? st.op : 0.3 * (opt.ghost == null ? 1 : opt.ghost) }));
      st.spr.position.copy(st.pos); st.spr.scale.setScalar(on ? st.size : st.size * 0.8); st.on = on; g.add(st.spr);
    });
    // 선: 윤곽은 곡선 조각, 속 선은 쿠션 면을 따라 휜 조각 — 켜진 것·안 켜진 것 두 묶음씩
    var segs = { outOn: [], inOn: [], outOff: [], inOff: [] };
    var push = function (key, pts) { for (var k = 0; k < pts.length - 1; k++) segs[key].push(pts[k], pts[k + 1]); };
    P.forEach(function (q, pi) {
      var O = q.pad.outline, nO = O.length, all = O.concat(q.pad.inner), pc = q.curve.length / nO;
      for (var i = 0; i < nO; i++) {
        var pts = []; for (var k = 0; k <= pc; k++) { var c = q.curve[(i * pc + k) % q.curve.length]; pts.push(W(c[0], c[1], 0)); }
        push(byPad[pi][i].rank < n && byPad[pi][(i + 1) % nO].rank < n ? 'outOn' : 'outOff', pts);
      }
      var Z = function (i) { return i < nO ? 0 : q.hIn[i - nO] * q.H * dome; };
      q.pad.edges.forEach(function (e) {
        var A = all[e[0]], B = all[e[1]], za = Z(e[0]), zb = Z(e[1]), pts = [];
        for (var k = 0; k <= 4; k++) { var t = k / 4, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t;
          pts.push(W(x, y, Math.max(za + (zb - za) * t, Math.sqrt(Math.min(1, edgeDist(q.curve, x, y) / q.R)) * q.H * dome))); }
        push(byPad[pi][e[0]].rank < n && byPad[pi][e[1]].rank < n ? 'inOn' : 'inOff', pts);
      });
    });
    var gk = opt.ghost == null ? 1 : opt.ghost;
    var MAT = {
      outOn: new THREE.LineBasicMaterial({ color: 0xfaeec4, transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending }),
      inOn: new THREE.LineBasicMaterial({ color: 0x7aa2e8, transparent: true, opacity: 0.176, depthWrite: false, blending: THREE.AdditiveBlending }),
      outOff: new THREE.LineBasicMaterial({ color: 0x6a7aa8, transparent: true, opacity: 0.26 * gk, depthWrite: false }),
      inOff: new THREE.LineBasicMaterial({ color: 0x4a5a8c, transparent: true, opacity: 0.13 * gk, depthWrite: false })
    };
    Object.keys(segs).forEach(function (key) { if (segs[key].length) g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segs[key]), MAT[key])); });
    g.userData.stars = STARS; g.userData.n = n;
    // 새로 켜진 별 반짝(from부터 n 전까지, 차례대로 140ms씩) — tick(t)를 매 장면 부름
    g.userData.flashFrom = function (from, t0) { STARS.forEach(function (st) { if (st.on && st.rank >= from) st.fresh = t0 + (st.rank - from) * 140; }); };
    g.userData.tick = function (t) {
      STARS.forEach(function (st) {
        if (!st.on) return; var m = st.spr.material;
        if (st.fresh != null) {
          var k = (t - st.fresh) / 1100;
          if (k < 0) { m.opacity = 0; return; }
          if (k >= 1) { st.fresh = null; st.spr.scale.setScalar(st.size); }
          else { var e = Math.sin(k * Math.PI); st.spr.scale.setScalar(st.size * (1 + 1.6 * e)); m.opacity = Math.min(1, st.op + 0.5 * e); return; }
        }
        if (st.kind === 'out') m.opacity = st.op * (0.88 + 0.12 * Math.sin(t / 900 + st.tw * 6.28));
      });
    };
    return g;
  }
  window.WalsonPaw = { START: START, PER: PER, EL: EL, counts: counts, state: state, total: total, seen: seen, setSeen: setSeen, paw: paw };
})();
