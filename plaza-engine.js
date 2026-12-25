/* 왈왈광장 엔진(2026-12-25 시안) — 견종 25마리를 한 공간에 풀어놓고 NPC처럼 움직이게 하는 무대. 전역 window.Plaza.
   세 시안이 같이 쓴다: plaza-snack-sian.html(부스럭) · plaza-ball-sian.html(던지는 척) · plaza-walk-sian.html(산…책!)
   · 무대는 세로 영상과 같은 1080×1920점. 화면 크기에 맞춰 줄여 그린다. 바닥 y가 클수록(가까울수록) 크게.
   · 강아지 행동은 제너레이터(function*) — yield가 지난 시간(초)을 돌려준다. d.run(act.zoomies(d))처럼 갈아 끼운다.
   · 시간·난수를 무대가 쥐고 있어(1/60초씩, 씨앗 난수) 같은 이야기는 언제 틀어도 같은 그림 — 영상은 한 장씩 뽑는다(_dev/plaza-video.mjs).
   먼저 부를 것: plaza-data.js · plaza-sound.js */
(function () {
  'use strict';
  const D = window.PLAZA_DATA, W = 1080, H = 1920, U = 250, DT = 1 / 60;
  const C = { ink: '#3a2a1c', cream: '#fff8ea', yel: '#ffd34d', wine: '#6e2f38', gold: '#f2b52f' };
  const FD = '"Black Han Sans", Pretendard, sans-serif', FT = 'Pretendard, "Apple SD Gothic Neo", sans-serif';
  const gy = (y) => (y + 200) / 1900;   // 바닥 y → 크기(y 1700에서 1)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const E = {
    lin: (t) => t, out: (t) => 1 - Math.pow(1 - t, 3), in: (t) => t * t * t,
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
  };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const imgs = {};
  function img(src) {
    if (!imgs[src]) { const i = new Image(); i.src = src; imgs[src] = i; i.ok = (i.decode ? i.decode() : new Promise((r) => { i.onload = r; })).then(() => { i.rdy = true; }, () => new Promise((r) => { if (i.complete && i.naturalWidth) { i.rdy = true; r(); } else { i.onload = () => { i.rdy = true; r(); }; i.onerror = r; } })); }
    return imgs[src];
  }
  // 그림이 놓인 곳(앱에 이미 있는 소품 그림을 그대로 쓴다)
  const P = {
    tennis: 'icons/soft/2b/ball_tennis.webp', yellow: 'icons/soft/1a/ball_yellow.webp', pastel: 'icons/soft/2b/ball_pastel.webp', melon: 'icons/soft/2b/ball_watermelon.webp',
    spiky: 'icons/soft/2b/ball_spiky_pink_1.webp', volley: 'icons/soft/new/volleyball.webp', bone: 'icons/soft/1a/toy_bone.webp', rope: 'icons/soft/1a/toy_rope_blue.webp',
    chicken: 'icons/soft/1a/toy_chicken.webp', poop: 'icons/ui/poop.webp', donut: 'icons/soft/2a/donut_cushion.webp', beige: 'icons/soft/2a/cushion_cafe_beige.webp',
    mint: 'icons/soft/2a/cushion_cafe_mint.webp', stripe: 'icons/soft/2a/cushion_pink.webp', fluffy: 'icons/soft/new/house_bed_fluffy.webp', round: 'icons/soft/new/house_bed_round.webp', mat: 'icons/soft/2a/picnic_mat.webp'
  };
  // 웹 글꼴은 글자 묶음별로 따로 받는다 — 쓸 글자를 미리 불러 두지 않으면 처음 몇 장이 얇은 기본 글꼴로 나온다
  function fonts(s) { const t = Array.from(new Set(String(s).replace(/[^가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9.,!?…%·]/g, ''))).join('') + '0123456789'; return Promise.all(['400 80px "Black Han Sans"', '600 40px Pretendard', '700 40px Pretendard', '800 40px Pretendard', '900 40px Pretendard'].map((f) => document.fonts.load(f, t).catch(() => null))); }
  // 이름표에 쓰는 짧은 이름(보통 부르는 대로)
  const SHORT = { golden: '골든', corgi: '코기', yorkie: '요크셔', cocker: '코카', sheltie: '셸티', frenchie: '프렌치', greyhound: '그레이하운드', chihuahua_long: '장모치와와' };
  const nick = (id) => SHORT[id] || D.breeds[id].name;
  const breedSrc = (id) => 'icons/plaza/' + id + '.webp?v=1', bgSrc = (n) => 'icons/plaza/bg-' + n + '.webp?v=1';
  // 컷마다: 그림자 너비 비율 · 머리 자리(가운데에서 앞쪽으로, 컷 너비 비율) · 정면인지
  const CUT = {
    sit: [0.62, 0, 1], beg: [0.6, 0, 1], lie: [0.86, -0.1, 1], stand: [0.74, 0.26], sniff: [0.8, 0.32], bow: [0.84, 0.26], growl: [0.76, 0.28], poop: [0.6, 0.18],
    sleep: [0.9, 0.24], belly: [0.76, 0.24], w0: [0.76, 0.28], w1: [0.76, 0.28], w2: [0.76, 0.28], w3: [0.76, 0.28], w4: [0.76, 0.28], w5: [0.76, 0.28]
  };

  // ── 글자 ──
  function text(g, s, x, y, px, o) {
    o = o || {};
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sc && o.sc !== 1) g.scale(o.sc, o.sc); if (o.a != null) g.globalAlpha *= clamp(o.a, 0, 1);
    g.font = (o.w || 400) + ' ' + px + 'px ' + (o.font || FD); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
    // *별표* 안은 강조색
    const seg = String(s).split('*').map((t, i) => [t, i % 2]).filter((p) => p[0]), ws = seg.map((p) => g.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0);
    let cx = o.align === 'left' ? 0 : o.align === 'right' ? -tot : -tot / 2;
    const st = o.stroke === undefined ? C.ink : o.stroke, x0 = cx;
    if (st) { g.strokeStyle = st; g.lineWidth = o.lw || px * 0.2; seg.forEach((p, i) => { g.strokeText(p[0], cx, 0); cx += ws[i]; }); cx = x0; }
    seg.forEach((p, i) => { g.fillStyle = p[1] ? (o.em || C.yel) : (o.fill || '#fff'); g.fillText(p[0], cx, 0); cx += ws[i]; });
    g.restore();
    return tot;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); g.closePath(); }
  function paw(g, x, y, s, col) { g.fillStyle = col; [[-0.62, -0.32, 0.25], [-0.22, -0.68, 0.27], [0.22, -0.68, 0.27], [0.62, -0.32, 0.25]].forEach((p) => { g.beginPath(); g.ellipse(x + p[0] * s, y + p[1] * s, p[2] * s, p[2] * s * 1.25, p[0] * 0.5, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(x, y + 0.26 * s, 0.56 * s, 0.46 * s, 0, 0, 7); g.fill(); }

  // n마리를 한 줄에 m마리까지 고르게 나눈다 → 줄마다 마리 수(뒷줄부터, 앞줄이 많거나 같게)
  const split = (n, m) => { const r = Math.ceil(n / m), q = Math.floor(n / r), x = n % r; return Array.from({ length: r }, (_, i) => q + (i >= r - x ? 1 : 0)); };
  // 결과 카드 아래쪽 단체 사진 — 큰 개가 뒷줄. y0 = 맨 앞줄 발 자리
  function crowd(g, dogs, y0, o) {
    o = o || {}; const L = dogs.slice().sort((a, b) => b.size - a.size), R = split(L.length, o.m || 7), k0 = R.length > 3 ? 0.84 : R.length > 2 ? 0.96 : R.length > 1 ? 1.1 : 1.3, gap = 1.62 * 100 * k0; let i = 0;
    R.forEach((m, r) => { const y = y0 - (R.length - 1 - r) * gap, dx = Math.min(148 * k0 * 1.15, 940 / m); for (let j = 0; j < m; j++, i++) { const d = L[i], c = d.cuts[o.cut || 'sit'], k = k0 * d.size * U / D.unit * 0.8, x = 540 + (j - (m - 1) / 2) * dx; g.save(); g.fillStyle = 'rgba(48,34,16,.2)'; g.beginPath(); g.ellipse(x, y - 2, c[2] * k * 0.38, 11 * k0, 0, 0, 7); g.fill(); g.drawImage(d.img, c[0], c[1], c[2], c[3], x - c[2] * k / 2, y - c[3] * k, c[2] * k, c[3] * k); g.restore(); } });
  }

  // ── 강아지 한 마리 ──
  class Dog {
    constructor(st, id) {
      const b = D.breeds[id];
      this.st = st; this.id = id; this.name = b.name; this.size = b.size; this.cuts = b.cuts; this.img = img(breedSrc(id));
      this.x = 540; this.y = 1200; this.face = 1; this.cut = 'sit'; this.t = st.rnd() * 9; this.z = 0; this.vz = 0; this.sq = 0; this.sv = 0; this.rot = 0; this.tilt = 0; this.pop = 0; this.on = false; this.a = 1;
      this.mv = 0; this.ph = st.rnd(); this.gen = null; this.emo = null; this.watch = null; this.lat = st.rnd() * 0.13; this.still = false; this.zz = st.rnd() * 1.6;
    }
    get g() { return gy(this.y); }
    get k() { return this.g * this.size * U / D.unit; }      // 컷 점 → 무대 점
    get w() { return this.cuts[this.cut][2] * this.k; }
    get h() { return this.cuts[this.cut][3] * this.k; }
    head() { return { x: this.x + CUT[this.cut][1] * this.w * this.face, y: this.y - this.h - this.z * this.g }; }
    set(cut, kick) { if (cut !== this.cut) { this.cut = cut; this.t = 0; this.sv += kick == null ? 2.2 : kick; } if (cut[0] !== 'w' || cut.length > 2) this.mv = 0; return this; }
    run(gen) { this.gen = gen || null; this.watch = null; this.mv = 0; this.tilt = 0; return this; }
    hop(v) { if (this.z <= 0.01) { this.vz = v || 620; this.sv += 1.6; } return this; }
    say(e, dur, o) { this.emo = Object.assign({ e, t: 0, d: dur || 1 }, o); return this; }
    faceTo(x) { if (Math.abs(x - this.x) > 4) this.face = x > this.x ? 1 : -1; return this; }
    tick(dt) {
      this.t += dt;
      this.sv += (-this.sq * 430 - this.sv * 20) * dt; this.sq = clamp(this.sq + this.sv * dt, -0.3, 0.3);
      if (this.z > 0 || this.vz > 0) {
        this.vz -= 2700 * dt; this.z += this.vz * dt;
        if (this.z <= 0) { this.z = 0; if (this.vz < -260) this.sv -= clamp(-this.vz / 210, 1.4, 4.2); this.vz = 0; }
      }
      if (this.gen) { const cur = this.gen; if (cur.next(dt).done && this.gen === cur) this.gen = null; }
      if (this.watch) this.follow(dt);
      if (this.emo) { this.emo.t += dt; if (this.emo.t > this.emo.d) this.emo = null; }
      if (this.cut === 'sleep' && this.on && !this.still) { this.zz -= dt; if (this.zz < 0) { this.zz = 1.5 + this.st.rnd() * 0.9; const h = this.head(); this.st.part('z', { x: h.x, y: h.y + this.h * 0.2, by: this.y, s: this.g }); } }
    }
    // 눈으로 따라가기 — 목표가 옆이면 옆모습, 앞이면 정면, 위면 일어서서
    follow(dt) {
      const w = this.watch, p = this.st.gaze; if (!p) return;
      const dx = p.x - this.x, th = (w.th || 120) * this.g, want = p.up ? 'beg' : p.front || Math.abs(dx) < th ? (w.front || 'sit') : dx > 0 ? 'R' : 'L';
      if (want === w.cur) { w.w = 0; return; }
      w.w = (w.w || 0) + dt; if (w.w < this.lat + (w.lag || 0)) return;
      w.cur = want; w.w = 0;
      if (want === 'R' || want === 'L') { this.face = want === 'R' ? 1 : -1; this.set(w.side || 'poop', 1.5); if (this.cut === (w.side || 'poop')) this.sv += 0.7; } else this.set(want, 1.6);
    }
    draw(g) {
      if (!this.on || !this.img.rdy) return;
      const c = this.cuts[this.cut], k = this.k, w = c[2] * k, h = c[3] * k, t = this.t, G = this.g;
      let sx = 1, sy = 1, ox = 0, oz = this.z, rot = this.rot + this.tilt * (CUT[this.cut][2] ? 1 : this.face);
      if (!this.still) switch (this.cut) {
        case 'sit': case 'stand': case 'lie': sy = 1 + Math.sin(t * 3.4 + this.ph * 6) * 0.011; break;
        case 'sniff': ox = Math.sin(t * 9) * 3; sy = 1 + Math.sin(t * 18) * 0.012; break;
        case 'bow': rot += Math.sin(t * 15) * 0.026 * (Math.sin(t * 2.6 + this.ph * 5) > -0.3 ? 1 : 0); break;
        case 'beg': oz += Math.abs(Math.sin(t * 7)) * 7; rot += Math.sin(t * 7) * 0.022; break;
        case 'sleep': sy = 1 + Math.sin(t * 2.1) * 0.03; sx = 1 - Math.sin(t * 2.1) * 0.012; break;
        case 'belly': rot += Math.sin(t * 9) * 0.075; ox = Math.sin(t * 9) * 4; break;
        case 'growl': ox = Math.sin(t * 74) * 1.7; break;
        case 'poop': if (this.push) { ox = Math.sin(t * 62) * 1.8; sy = 1 - Math.abs(Math.sin(t * 5)) * 0.03; } break;
      }
      if (this.mv) {   // 걷기 1 · 뛰기 2 · 정면으로 폴짝폴짝 3
        const s = Math.sin(this.ph * Math.PI * 2), a = Math.abs(Math.sin(this.ph * Math.PI));
        if (this.mv === 1) { oz += Math.abs(s) * 5; rot += s * 0.012; } else if (this.mv === 2) { oz += a * 30; rot += -0.07 * this.face + s * 0.05; sy = 1 - (1 - a) * 0.06; sx = 1 + (1 - a) * 0.05; } else { oz += a * 58; rot += s * 0.09; sy = 0.92 + a * 0.12; sx = 1.05 - a * 0.07; }
      }
      sy *= 1 + this.sq; sx *= 1 - this.sq * 0.62;
      const p = this.pop;
      // 그림자 — 뜰수록 작고 옅게
      const sh = clamp(1 - oz / 420, 0.35, 1), sw = w * CUT[this.cut][0] * 1.16 * p * sh;
      g.globalAlpha = this.a * this.st.shade * sh; g.drawImage(this.st.blob, this.x - sw / 2 + ox * G, this.y - sw * 0.15, sw, sw * 0.26);
      g.globalAlpha = this.a;
      g.save(); g.translate(this.x + ox * G, this.y - oz * G); if (rot) g.rotate(rot); g.scale(this.face * sx * p, sy * p);
      g.drawImage(this.img, c[0], c[1], c[2], c[3], -w / 2, -h, w, h); g.restore(); g.globalAlpha = 1;
    }
  }

  // 우리 개 — 사진으로 그린 그림 한 장(동작 컷이 없어 같은 그림으로 폴짝·갸웃만 한다)
  class MyDog extends Dog {
    constructor(st, src) { super(st, 'sketch'); this.id = 'me'; this.name = '우리 개'; this.img = img(src); }
    get cuts() { const i = this.img; return new Proxy({}, { get: () => [0, 0, i.naturalWidth || 1, i.naturalHeight || 1] }); }
    set cuts(v) { /* 그림 한 장이라 컷 표를 안 쓴다 */ }
    get k() { return this.g * U * 0.98 / (this.img.naturalHeight || 1); }
  }

  // ── 행동(제너레이터) ──
  const act = {
    *wait(s) { let t = 0; while (t < s) t += yield; },
    // 걷기·뛰기 — o.run 뛰기 · o.front 정면으로 폴짝 · o.end 도착 컷(null이면 그대로)
    *go(d, x, y, o) {
      o = o || {}; d.mv = o.front ? 3 : o.run ? 2 : 1; d.t = 0;
      const sp = o.sp || (o.front ? 620 : o.run ? 800 : 230), fr = o.run ? 0.062 : 0.11; let dust = 0;
      if (o.front) d.cut = 'sit';
      for (;;) {
        const dt = yield, G = d.g, dx = x - d.x, dy = y - d.y, L = Math.hypot(dx, dy / 0.62), s = sp * G * dt;
        const ph = d.ph; d.ph = (d.ph + dt / (fr * 3)) % 1000;
        if (!o.front) { if (Math.abs(dx) > 10) d.face = dx > 0 ? 1 : -1; d.cut = 'w' + (Math.floor(d.ph * 3) % 6); }
        if (d.mv >= 2 && Math.floor(d.ph) !== Math.floor(ph) && (dust = (dust + 1) % 2)) d.st.part('dust', { x: d.x - d.face * d.w * 0.3 * (o.front ? 0 : 1), y: d.y, s: G * 0.8 });
        if (L <= s) { d.x = x; d.y = y; break; }
        d.x += dx / L * s; d.y += dy / L * s;
      }
      d.mv = 0; if (o.end !== null) { d.set(o.end || 'stand'); if (o.run) d.sv -= 2.6; }
    },
    *sniff(d, cx, cy, r) {   // 냄새 맡으며 어슬렁
      for (;;) {
        const x = cx + (d.st.rnd() * 2 - 1) * r, y = cy + (d.st.rnd() * 2 - 1) * r * 0.45;
        yield* act.go(d, x, y, { end: 'sniff' }); yield* act.wait(0.8 + d.st.rnd() * 0.9);
      }
    },
    *dig(d) { d.set('sniff'); for (;;) { d.sv -= 0.9; for (let i = 0; i < 3; i++) d.st.part('dirt', { x: d.x + d.face * d.w * 0.18, y: d.y, s: d.g, dir: -d.face }); if (d.st.rnd() < 0.5) d.st.snd('dig', { v: 0.16 }); yield* act.wait(0.17); } },
    *zoomies(d, cx, cy, rx, ry, o) {   // 우다다 — 타원을 미친 듯이 돈다
      o = o || {}; let a = o.a == null ? Math.atan2((d.y - cy) / ry, (d.x - cx) / rx) : o.a; d.mv = 2; const dir = o.dir || 1, sp = o.sp || 3.1; let t = 0;
      while (!o.dur || t < o.dur) {
        const dt = yield, ph = d.ph; t += dt; a += dir * sp * dt / (0.75 + 0.25 * d.g); d.ph += dt / 0.186;
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; if (Math.abs(x - d.x) > 0.6) d.face = x > d.x ? 1 : -1;
        d.x = x; d.y = y; d.cut = 'w' + (Math.floor(d.ph * 3) % 6); d.mv = 2;
        if (Math.floor(d.ph) !== Math.floor(ph)) d.st.part('dust', { x: d.x - d.face * d.w * 0.34, y: d.y, s: d.g });
      }
      d.mv = 0; d.set(o.end || 'bow');
    },
    *nap(d, w) { d.set('lie'); yield* act.wait(w == null ? 0.5 + d.st.rnd() : w); d.set('sleep', -3); },
    *poop(d, o) {   // 빙글 → 자세 → 끙 → 뽕
      o = o || {}; d.set('stand'); for (let i = 0; i < 4; i++) { d.face *= -1; d.sv += 1; yield* act.wait(0.16); }
      d.set('poop'); d.push = true; yield* act.wait(o.hold || 1.6); d.push = false; d.sv += 3;
      d.st.prop('poop', { x: d.x - d.face * d.w * 0.34, y: d.y + 4, w: 62, pop: 1 }); d.st.snd('pop', { v: 0.5, r: 0.6 });
      yield* act.wait(0.3); if (o.zoom) yield* o.zoom();
    },
    // 놀이터 주민처럼 — 자리 근처에서 저마다 하던 일을 한다(견종마다 자주 하는 일이 다르다)
    *npc(d, o) {
      o = o || {}; const X = d.x, Y = d.y, R = () => d.st.rnd(), my = HABIT[d.id] || 'sniff', any = ['sniff', 'sniff', 'sit', 'lie', 'bow', 'stand'];
      for (;;) {
        const w = R() < 0.55 ? my : any[Math.floor(R() * any.length)];
        if (w === 'nap') { d.set('lie'); yield* act.wait(0.5); d.set('sleep', -3); yield* act.wait(3 + R() * 4); d.set('lie'); yield* act.wait(0.6); }
        else if (w === 'dig') { d.set('sniff'); for (let i = 0; i < 9; i++) { d.sv -= 0.9; for (let j = 0; j < 2; j++) d.st.part('dirt', { x: d.x + d.face * d.w * 0.18, y: d.y, s: d.g, dir: -d.face }); yield* act.wait(0.17); } d.set('stand'); yield* act.wait(0.5); }
        else if (w === 'sniff') { yield* act.go(d, X + (R() * 2 - 1) * (o.r || 60), Y + (R() * 2 - 1) * (o.r || 60) * 0.3, { end: 'sniff' }); yield* act.wait(0.9 + R()); }
        else if (w === 'zoom') { const s = R() < 0.5 ? -1 : 1; yield* act.go(d, X + s * (o.r || 60) * 1.6, Y, { run: true, end: null }); yield* act.go(d, X - s * (o.r || 60) * 1.6, Y, { run: true, end: null }); yield* act.go(d, X, Y, { run: true, end: 'bow' }); yield* act.wait(0.9); }
        else if (w === 'turn') { d.set('stand'); d.face *= -1; d.sv += 1; yield* act.wait(0.9 + R()); }
        else if (w === 'yap') { d.set('growl'); yield* act.wait(0.5); d.hop(300); yield* act.wait(0.6); d.set('sit'); yield* act.wait(0.7); }
        else { d.set(w); if (w === 'bow' || w === 'beg') d.hop(260); yield* act.wait(1.1 + R() * 1.5); }
      }
    },
    *loop(d, list) { for (;;) for (const [c, s, h] of list) { d.set(c); if (h) d.hop(h); yield* act.wait(s * (0.85 + d.st.rnd() * 0.3)); } }
  };

  const KLASS = ['greyhound', 'husky', 'golden', 'jindo', 'bordercollie', 'bedlington', 'sheltie', 'shiba', 'cocker', 'beagle', 'spitz', 'schnauzer', 'frenchie', 'corgi', 'poodle', 'bichon', 'maltipoo', 'pom', 'shihtzu', 'dachs', 'maltese', 'minpin', 'yorkie', 'chihuahua', 'chihuahua_long'];
  // 견종마다 자주 하는 일
  const HABIT = { beagle: 'sniff', dachs: 'dig', shihtzu: 'nap', maltese: 'nap', bichon: 'sit', husky: 'zoom', jindo: 'turn', yorkie: 'belly', spitz: 'bow', chihuahua: 'yap', schnauzer: 'beg', shiba: 'lie', bordercollie: 'bow', corgi: 'zoom', frenchie: 'nap', greyhound: 'zoom', golden: 'belly', poodle: 'beg', pom: 'yap', minpin: 'turn', cocker: 'sniff', sheltie: 'turn', maltipoo: 'beg', chihuahua_long: 'yap', bedlington: 'sit' };

  // ── 무대 ──
  function create(canvas, o) {
    o = o || {};
    const g = canvas.getContext('2d', { alpha: false }), st = {
      W, H, C, canvas, t: 0, rnd: rng(o.seed || 7), dogs: [], map: {}, items: [], parts: [], tags: [], caps: [], words: [], tws: [], evs: [], cos: [], over: [], log: [], shade: 1,
      gaze: null, bg: o.bg || 'park', dim: 0, flash: 0, speed: 1, shoot: !!o.shoot, cam: { x: 540, y: 960, z: 1, sh: 0 }, view: { s: 1, ox: 0, oy: 0, vw: W, vh: H }, blob: null, hush: false
    };
    // 그림자 한 장
    { const b = document.createElement('canvas'); b.width = 128; b.height = 40; const q = b.getContext('2d'), gr = q.createRadialGradient(64, 64, 6, 64, 64, 62); q.setTransform(1, 0, 0, 40 / 128, 0, 0); gr.addColorStop(0, 'rgba(48,34,16,.42)'); gr.addColorStop(0.6, 'rgba(48,34,16,.26)'); gr.addColorStop(1, 'rgba(48,34,16,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); st.blob = b; }

    // 배경부터 받고(빈 화면이 짧게) 강아지·소품
    st.load = (ids, bgs, props) => Promise.all((bgs || [st.bg]).map((b) => img(bgSrc(b)).ok)).then(() => Promise.all((ids || []).map((i) => img(breedSrc(i)).ok).concat((props || []).map((p) => img(P[p] || p).ok))));
    st.dog = (id) => { if (!st.map[id]) { st.map[id] = new Dog(st, id); st.dogs.push(st.map[id]); } return st.map[id]; };
    st.mine = (src) => { if (!st.map.me) { st.map.me = new MyDog(st, src); st.dogs.push(st.map.me); } return st.map.me; };
    st.pick = (...ids) => ids.map(st.dog);
    st.at = (t, fn) => { st.evs.push({ t, fn }); st.evs.sort((a, b) => a.t - b.t); };
    st.after = (s, fn) => st.at(st.t + s, fn);
    st.tw = (d, fn, e, wait) => { const w = { t: -(wait || 0), d, fn, e: E[e] || E.out }; st.tws.push(w); return w; };
    st.co = (gen) => { st.cos.push(gen); return gen; };
    st.snd = (n, p) => { if (st.hush) return; if (st.shoot) st.log.push({ t: st.t, n, p: p || {} }); else window.PlazaSound && PlazaSound.play(n, p); };
    st.music = (v) => { if (st.shoot) st.log.push({ t: st.t, n: 'bgm', p: { v: v || 0 } }); else window.PlazaSound && PlazaSound.music(v); };
    st.pan = (x) => clamp((x - 540) / 700, -0.7, 0.7);

    // 카메라 — 배경 밖이 안 보이게 묶는다
    st.camTo = (p, d, e) => { const c = st.cam, a = { x: c.x, y: c.y, z: c.z }; st.camTw && (st.camTw.dead = true); if (!d) { Object.assign(c, p); return; } st.camTw = st.tw(d, (k) => { for (const q of ['x', 'y', 'z']) if (p[q] != null) c[q] = lerp(a[q], p[q], k); }, e || 'io'); };
    st.shake = (v) => { st.cam.sh = Math.max(st.cam.sh, v); };
    st.toScr = (x, y) => { const c = camNow(); return { x: (x - c.x) * c.z + 540, y: (y - c.y) * c.z + 960 }; };
    function camNow() { const c = st.cam, hw = st.view.vw / c.z / 2, hh = st.view.vh / c.z / 2, fit = (v, lo, hi, mid) => (lo > hi ? mid : clamp(v, lo, hi)); return { z: c.z, x: fit(c.x, -270 + hw, 1350 - hw, 540), y: fit(c.y, hh, H - hh, 960) }; }

    // 강아지 나타나기
    st.spawn = (d, x, y, p) => {
      p = p || {}; d.x = x; d.y = y; d.on = true; d.pop = p.now ? 1 : 0.01; if (p.cut) { d.cut = p.cut; d.t = 0; } if (p.face) d.face = p.face;
      if (!p.now) st.tw(0.34, (k) => { d.pop = k; }, 'back'); d.sv = 5; for (let i = 0; i < 5; i++) st.part('dust', { x: x + (i - 2) * 26 * d.g, y, s: d.g * 0.9 });
      if (p.gen) d.run(p.gen);
      if (p.snd !== false) st.snd('pop', { v: 0.42, r: p.r || 1, pan: st.pan(x) });
      return d;
    };
    st.tag = (d, s, dur) => { st.tags = st.tags.filter((q) => q.d !== d); st.tags.push({ d, s, t: 0, dur: dur || 1.4 }); };

    // 소품·공
    st.prop = (n, p) => { const im = img(P[n] || n), q = Object.assign({ im, x: 540, y: 1200, w: 100, z: 0, rot: 0, a: 1, sk: 0, pp: p.pop ? 0.01 : 1, under: 0 }, p); if (p.pop) st.tw(0.3, (k) => { q.pp = k; }, 'back'); st.items.push(q); return q; };
    st.ball = (n, p) => { const b = st.prop(n, Object.assign({ w: 74, ball: true, vx: 0, vy: 0, vz: 0, live: true }, p)); return b; };
    st.drop = (q) => { st.items = st.items.filter((i) => i !== q); };
    function ballTick(b, dt) {
      if (!b.live) return;
      const G = gy(b.y); b.vz -= 2300 * dt; b.z += b.vz * dt; b.x += b.vx * G * dt; b.y += b.vy * G * 0.62 * dt; b.rot += b.vx * dt / (b.w * 0.55);
      if (b.z <= 0) { b.z = 0; if (b.vz < -170) { if (!b.mute) st.snd('bounce', { v: clamp(-b.vz / 2600, 0.06, 0.4), pan: st.pan(b.x) }); b.vz = -b.vz * (b.e || 0.62); b.vx *= 0.86; b.vy *= 0.86; } else { b.vz = 0; const f = Math.exp(-(b.f || 1.3) * dt); b.vx *= f; b.vy *= f; } }
      if (b.box) { if (b.x < b.box[0]) { b.x = b.box[0]; b.vx = Math.abs(b.vx) * 0.7; } if (b.x > b.box[1]) { b.x = b.box[1]; b.vx = -Math.abs(b.vx) * 0.7; } }
    }
    // from에서 to까지 T초에 떨어지게 던진다
    st.toss = (b, x, y, z, T) => { b.live = true; const G = gy((b.y + y) / 2); b.vx = (x - b.x) / T / G; b.vy = (y - b.y) / T / G / 0.62; b.vz = ((z || 0) - b.z) / T + 1150 * T; };

    // 헤딩 랠리 — 둥글게 모여 공을 머리로 주고받는다
    st.rally = (dogs, cx, cy, rx, ry, n, p) => {
      p = p || {}; const m = { on: true, ball: null }, N = dogs.length;
      dogs.forEach((d, i) => { const a = -Math.PI / 2 + (i + 0.5) * Math.PI * 2 / N; d.home = { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }; d.busy = 0; if (p.here) { d.x = d.home.x; d.y = d.home.y; } });
      const top = (d) => d.cuts.beg[3] * d.g * d.size * U / D.unit / d.g + 60;
      m.ball = st.ball(n || 'volley', { x: dogs[0].home.x, y: dogs[0].home.y + 2, z: top(dogs[0]), w: p.w || 70, live: false });
      m.stop = () => { m.on = false; };
      st.co((function* () {
        let cur = 0; yield* act.wait(p.wait || 0.1);
        while (m.on) {
          let nx = Math.floor(st.rnd() * (N - 1)); if (nx >= cur) nx++;
          const a = dogs[cur], b = dogs[nx], T = (p.T || 0.72) * (0.92 + st.rnd() * 0.2);
          a.set('beg').hop(520); st.snd('bounce', { v: 0.3, pan: st.pan(a.x) }); st.toss(m.ball, b.home.x, b.home.y + 2, top(b) + 40, T); if (st.rnd() < 0.3) st.snd('bark' + (1 + Math.floor(st.rnd() * 6)), { v: 0.16, pan: st.pan(a.x) });
          let t = 0; const ta = 0.28;
          while (t < T && m.on) { const dt = yield; t += dt; if (t > ta && a.cut === 'beg' && a.z <= 0) a.set('sit'); dogs.forEach((d) => { if (d === a && t < ta) return; const dx = m.ball.x - d.x; if (Math.abs(dx) < 46) { if (d.cut !== 'beg') d.set('sit', 1); } else { d.faceTo(m.ball.x); if (d.cut !== 'stand') d.set('stand', 1); } }); if (t > T - 0.2 && b.z <= 0 && b.vz <= 0) b.set('beg').hop(430); }
          if (!m.on) return;
          m.ball.z = top(b); cur = nx;
        }
      })());
      return m;
    };
    // 줄다리기 — 밧줄을 물고 서로 으르렁
    st.tug = (a, b, cx, y) => {
      const m = { on: true }, r = st.prop('rope', { x: cx, y: y + 3, w: 158, z: 92 }); a.y = b.y = y; a.face = 1; b.face = -1; a.set('growl'); b.set('growl');
      m.stop = () => { m.on = false; r.live = false; st.tw(0.2, (k) => { r.z = 92 * (1 - k); }, 'in'); };
      st.co((function* () { let t = 0; while (m.on) { t += yield; const s = Math.sin(t * 2.3) * 26 + Math.sin(t * 7.1) * 7, G = a.g; a.x = cx + s - (a.w * 0.5 + 30 * G); b.x = cx + s + (b.w * 0.5 + 30 * G); a.rot = -0.05 + Math.sin(t * 9) * 0.02; b.rot = 0.05 + Math.sin(t * 9 + 1) * 0.02; r.x = cx + s; r.rot = Math.sin(t * 7.1) * 0.05; if (st.rnd() < 0.05) st.part('dust', { x: (s > 0 ? a : b).x, y, s: G }); } a.rot = b.rot = 0; })());
      return m;
    };
    // 모두 한곳 보기 — 뒤쪽 강아지일수록 조금 늦게(파도처럼). p = { x } 옆 · { front:1 } 앞 · { up:1 } 위
    st.look = (dogs, p, o) => { st.gaze = p; dogs.forEach((d) => { if (d.gen) d.run(null); d.mv = 0; d.watch = Object.assign({ cur: d.watch ? d.watch.cur : '', side: 'poop', th: 135, lag: (1750 - d.y) / 7000 }, o); }); };
    st.unlook = () => { st.gaze = null; st.dogs.forEach((d) => { d.watch = null; }); };
    // 유치원 이름표(단체 사진) — 앞줄 얼굴을 가리지 않게 가슴께에. 차례로 톡톡 붙는다
    st.names = (dogs, on) => { st.plates = on === false ? null : { t: st.t, dogs }; };
    // 자리표 — [[y, 마리 수, 간격, 밀기]…] → 위치 목록(먼 줄부터)
    st.rows = (spec) => spec.flatMap(([y, n, gap, off]) => Array.from({ length: n }, (_, i) => ({ x: 540 + (off || 0) + (i - (n - 1) / 2) * gap, y, i, n })));

    // 입자
    st.part = (n, p) => { if (st.parts.length > 260) return; const r = st.rnd, q = Object.assign({ n, t: 0, vx: 0, vy: 0, g: 0, d: 0.6, s: 1, rot: 0, by: p.y }, p); if (n === 'dust') { q.vx = (r() - 0.5) * 110 * q.s; q.vy = -(14 + r() * 34) * q.s; q.d = 0.24 + r() * 0.2; q.r = (9 + r() * 11) * q.s; } else if (n === 'dirt') { q.vx = q.dir * (90 + r() * 190) * q.s; q.vy = -(240 + r() * 240) * q.s; q.g = 1200 * q.s; q.d = 0.5; q.r = (4 + r() * 7) * q.s; } else if (n === 'z') { q.vx = 16; q.vy = -58 * q.s; q.d = 1.7; q.px = (34 + r() * 14) * q.s; } else if (n === 'heart') { q.vx = (r() - 0.5) * 90; q.vy = -(110 + r() * 100) * q.s; q.d = 0.9 + r() * 0.4; q.r = (13 + r() * 9) * q.s; } else if (n === 'spark') { const a = r() * 6.3, v = 120 + r() * 260; q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v; q.d = 0.5 + r() * 0.3; q.r = 7 + r() * 9; } st.parts.push(q); };
    function partDraw(q) {
      const k = q.t / q.d, a = 1 - k;
      if (q.n === 'dust') { g.globalAlpha = a * a * 0.8; g.fillStyle = q.col || st.dustCol || '#f3ead2'; g.beginPath(); g.arc(q.x, q.y, q.r * (0.7 + k * 0.7), 0, 7); g.fill(); }
      else if (q.n === 'dirt') { g.globalAlpha = Math.min(1, a * 2); g.fillStyle = q.col || '#8d6b43'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
      else if (q.n === 'z') { g.globalAlpha = 1; stamp('Z', q.x + Math.sin(q.t * 4) * 9, q.y, q.px * (0.6 + k * 0.7), { base: 48, a: Math.min(1, k * 6) * Math.min(1, a * 2.4), rot: 0.14 }); }
      else if (q.n === 'heart') { g.globalAlpha = Math.min(1, a * 2.2); heart(g, q.x + Math.sin(q.t * 6) * 7, q.y, q.r * E.back(Math.min(1, q.t * 5))); g.fillStyle = '#f0728a'; g.strokeStyle = '#fff'; g.lineWidth = q.r * 0.34; g.stroke(); g.fill(); }
      else if (q.n === 'spark') { g.globalAlpha = Math.min(1, a * 2); g.fillStyle = q.col || C.yel; const r = q.r * (1 - k * 0.5); g.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4 + q.t * 3, R = i % 2 ? r * 0.36 : r; g.lineTo(q.x + Math.cos(w) * R, q.y + Math.sin(w) * R); } g.fill(); }
      g.globalAlpha = 1;
    }

    // 자막·큰 글자 — 화면 좌표(1080×1920)
    st.caption = (lines, p) => { const c = Object.assign({ lines: [].concat(lines), y: 300, px: 84, gap: 1.2, t: p && p.now ? 1 : 0, d: 0, out: 0 }, p); if (!p || !p.keep) st.caps.forEach((q) => { if (!q.out) q.out = q.t; }); st.caps.push(c); return c; };
    st.uncap = () => { st.caps.forEach((q) => { if (!q.out) q.out = q.t || 0.001; }); };
    st.word = (s, p) => { const w = Object.assign({ s, x: 540, y: 960, px: 150, rot: 0, t: 0, d: 0.8, shake: 0 }, p); st.words.push(w); return w; };

    // ── 한 걸음 ──
    function tick(dt) {
      st.t += dt;
      while (st.evs.length && st.evs[0].t <= st.t + 1e-6) st.evs.shift().fn(st);
      for (const w of st.tws.slice()) { if (w.dead) continue; w.t += dt; if (w.t < 0) continue; const k = clamp(w.t / w.d, 0, 1); w.fn(w.e(k), k); if (k >= 1) w.dead = true; }
      st.tws = st.tws.filter((w) => !w.dead);
      st.cos = st.cos.filter((c) => !c.next(dt).done);
      st.dogs.forEach((d) => { if (d.on) d.tick(dt); });
      st.items.forEach((q) => { if (q.ball) ballTick(q, dt); if (q.tick) q.tick(q, dt); });
      st.parts.forEach((q) => { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.n === 'dirt' && q.vy > 0 && q.y > q.by) { q.vx = q.vy = q.g = 0; q.y = q.by; } });
      st.parts = st.parts.filter((q) => q.t < q.d);
      st.tags.forEach((q) => { q.t += dt; }); st.tags = st.tags.filter((q) => q.t < q.dur);
      st.caps.forEach((q) => { q.t += dt; if (q.d && q.t > q.d && !q.out) q.out = q.t; }); st.caps = st.caps.filter((q) => !q.out || q.t - q.out < 0.16);
      st.words.forEach((q) => { q.t += dt; }); st.words = st.words.filter((q) => q.t < q.d);
      st.cam.sh *= Math.exp(-7 * dt); st.flash = Math.max(0, st.flash - dt * 3.2);
      if (st.onTick) st.onTick(dt);
    }
    let acc = 0;
    st.step = (dt) => { acc += Math.min(dt, 0.1) * st.speed; let n = 0; while (acc >= DT - 1e-9 && n++ < 8) { tick(DT); acc -= DT; } };

    // ── 가볍게 그리기(화면에서 볼 때만 — 영상 굽기는 매번 새로 그린다) ──
    // 외곽선 글자·이름표는 한 번 그려 두고 도장처럼 찍고, 카메라가 멈춰 있으면 배경도 한 장으로 둔다. 휴대폰에서 이 둘이 제일 무겁다
    const live = !st.shoot, ink = new Map(); let bgc = null, bgKey = '', bgPrev = '';
    if (live && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => ink.clear());   // 글꼴이 늦게 오면 다시 그린다
    function bmp(key, w, h, fn) { let c = ink.get(key); if (!c) { if (ink.size > 180) ink.clear(); c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); fn(c.getContext('2d'), c); ink.set(key, c); } return c; }
    const F = (o, px) => (o.w || 400) + ' ' + px + 'px ' + (o.font || FD);
    // text()와 같은 글자를 같은 자리에. o.base = 도장을 만들 크기(크기가 계속 바뀌는 글자용)
    function stamp(s, x, y, px, o) {
      if (!live) { text(g, s, x, y, px, o); return; }
      if (o.a != null && o.a <= 0) return;
      const base = o.base || px, q = Math.max(8, Math.round(base * st.view.s * (o.base ? 1.15 : 1))), lw = (o.lw || base * 0.2) * q / base, key = [s, q, o.w, o.font, o.fill, o.em, o.stroke, o.lw].join('|'); let c = ink.get(key);
      if (!c) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = F(o, q); const w = g.measureText(String(s).replace(/\*/g, '')).width + lw + 8; g.restore(); c = bmp(key, w, q * 1.5 + lw, (b, cv) => text(b, s, cv.width / 2, cv.height / 2, q, Object.assign({}, o, { a: 1, rot: 0, sc: 1, align: '', lw }))); }
      const k = px / q, w = c.width * k, h = c.height * k, pad = (lw + 8) / 2 * k; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sc && o.sc !== 1) g.scale(o.sc, o.sc); if (o.a != null) g.globalAlpha *= clamp(o.a, 0, 1);
      g.drawImage(c, o.align === 'left' ? -pad : o.align === 'right' ? pad - w : -w / 2, -h / 2, w, h); g.restore();
    }
    function bgDraw(b, s, wx, wy) {
      const bx = -270 - (st.bgx || 0), key = [st.bg, s, wx, wy, bx, canvas.width, canvas.height].join('|');
      if (live && key === bgPrev) {
        if (key !== bgKey) { bgc = bgc || document.createElement('canvas'); if (bgc.width !== canvas.width || bgc.height !== canvas.height) { bgc.width = canvas.width; bgc.height = canvas.height; } const q = bgc.getContext('2d', { alpha: false }); q.setTransform(s, 0, 0, s, wx, wy); q.imageSmoothingQuality = 'high'; q.drawImage(b, bx, 0, 1620, 1920); bgKey = key; }
        g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bgc, 0, 0); g.setTransform(s, 0, 0, s, wx, wy); return;
      }
      bgPrev = key; if (live) g.imageSmoothingQuality = 'low'; g.drawImage(b, bx, 0, 1620, 1920); if (live) g.imageSmoothingQuality = 'medium';
    }

    // ── 그리기 ──
    function emoDraw(d) {
      const e = d.emo, h = d.head(), G = d.g, k = E.back(Math.min(1, e.t * 7)), a = Math.min(1, (e.d - e.t) * 7), px = (e.px || 78) * G, y = h.y - px * 0.62 - Math.sin(Math.min(1, e.t * 5) * Math.PI) * 10;
      if (e.e === 'heart') { g.globalAlpha = a; heart(g, h.x, y, px * 0.34 * k); g.fillStyle = '#f0728a'; g.strokeStyle = '#fff'; g.lineWidth = px * 0.13; g.stroke(); g.fill(); g.globalAlpha = 1; return; }
      stamp(e.e, h.x, y, px, { base: e.px || 78, fill: e.e === '!' ? '#ff5a3c' : e.fill || '#fff', stroke: e.e === '!' ? '#fff' : C.ink, sc: k, a, rot: e.e === '?' ? Math.sin(e.t * 9) * 0.12 : 0 });
    }
    function plateDraw(d) {
      const i = st.plates.dogs.indexOf(d), e = i < 0 ? 0 : clamp((st.t - st.plates.t - i * 0.02) * 8, 0, 1); if (e <= 0 || !d.on) return;
      const n = nick(d.id), px = 21 + 8 * d.g, h = px * 1.5, y = d.y - d.z * d.g - d.h * 0.2; g.font = '800 ' + px + 'px ' + FT; const w = g.measureText(n).width + px * 0.9;
      const pl = (q) => { q.fillStyle = C.cream; q.strokeStyle = C.ink; q.lineWidth = 3.4; rr(q, -w / 2, -h / 2, w, h, h * 0.3); q.fill(); q.stroke(); q.font = '800 ' + px + 'px ' + FT; q.fillStyle = C.ink; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, 0, px * 0.05); };
      g.save(); g.translate(d.x, y); g.scale(E.back(e), E.back(e));
      if (live) { const m = st.view.s * 1.15, pw = w + 8, ph = h + 8, c = bmp('이름표|' + n + '|' + Math.round(px) + '|' + m, pw * m, ph * m, (q, cv) => { q.setTransform(m, 0, 0, m, cv.width / 2, cv.height / 2); pl(q); }); g.drawImage(c, -c.width / m / 2, -c.height / m / 2, c.width / m, c.height / m); } else pl(g);
      g.restore();
    }
    function tagDraw(q) {
      const h = q.d.head(), p = st.toScr(h.x, h.y), k = E.back(Math.min(1, q.t * 6)), a = Math.min(1, (q.dur - q.t) * 8), n = q.d.name, F1 = '800 34px ' + FT, F2 = '600 34px ' + FT;
      g.save(); g.globalAlpha = a; g.font = F1; const w1 = g.measureText(n).width; g.font = F2; const w2 = q.s ? g.measureText(q.s).width : 0, w = w1 + (q.s ? w2 + 16 : 0) + 48, x = clamp(p.x, w / 2 + 20 + (W - st.view.vw) / 2, W - w / 2 - 20 - (W - st.view.vw) / 2);
      g.translate(x, p.y - 26); g.scale(k, k);
      g.fillStyle = 'rgba(40,26,12,.22)'; rr(g, -w / 2, -60, w, 62, 31); g.fill();
      g.fillStyle = C.cream; g.strokeStyle = C.ink; g.lineWidth = 4; rr(g, -w / 2, -66, w, 62, 31); g.fill(); g.stroke();
      const nx = clamp(p.x - x, -w / 2 + 34, w / 2 - 34); g.beginPath(); g.moveTo(nx - 13, -5); g.lineTo(nx, 12); g.lineTo(nx + 13, -5); g.fillStyle = C.cream; g.fill(); g.stroke(); g.fillRect(nx - 11, -9, 22, 6);
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = F1; g.fillStyle = C.wine; g.fillText(n, -w / 2 + 24, -34); if (q.s) { g.font = F2; g.fillStyle = C.ink; g.fillText(q.s, -w / 2 + 24 + w1 + 16, -34); }
      g.restore();
    }
    st.draw = () => {
      const v = st.view, c = camNow(), s = v.s * c.z, jx = st.cam.sh ? Math.sin(st.t * 71) * st.cam.sh : 0, jy = st.cam.sh ? Math.cos(st.t * 57) * st.cam.sh : 0;
      const wx = v.ox + v.s * (540 + jx) - c.x * s, wy = v.oy + v.s * (960 + jy) - c.y * s;
      g.setTransform(s, 0, 0, s, wx, wy); g.imageSmoothingQuality = live ? 'medium' : 'high';
      const b = img(bgSrc(st.bg)); if (b.rdy) bgDraw(b, s, wx, wy); else { g.fillStyle = '#cfe3b0'; g.fillRect(-270, 0, 1620, 1920); }
      if (st.back) st.back(g);
      // 가까운 것이 앞 — 깔개·쿠션은 같은 자리 강아지보다 뒤
      const L = st.items.concat(st.dogs); L.forEach((q) => { q._o = q.y - (q.under || 0) + (q.over || 0); }); L.sort((p, q) => p._o - q._o);
      for (const q of L) {
        if (q instanceof Dog) { q.draw(g); if (st.plates) plateDraw(q); continue; }
        if (!q.im.rdy || q.hide) continue;
        const G = gy(q.y), w = q.w * G * q.pp, h = w * q.im.naturalHeight / q.im.naturalWidth, r = q.ball ? h / 2 : 0;
        if (!q.flat) { const sh = clamp(1 - q.z / 700, 0.3, 1), sw = w * (q.ball ? 0.9 : 0.86) * sh; g.globalAlpha = q.a * st.shade * sh; g.drawImage(st.blob, q.x - sw / 2, q.y - sw * 0.14, sw, sw * 0.28); }
        g.globalAlpha = q.a; g.save(); g.translate(q.x, q.y - q.z * G - r); g.rotate(q.rot); g.drawImage(q.im, -w / 2, r ? -h / 2 : -h, w, h); g.restore(); g.globalAlpha = 1;
      }
      if (st.dim) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(38,30,74,' + st.dim + ')'; g.fillRect(0, 0, canvas.width, canvas.height); g.setTransform(s, 0, 0, s, wx, wy); }
      st.parts.forEach(partDraw);
      st.dogs.forEach((d) => { if (d.on && d.emo) emoDraw(d); });
      if (st.front) st.front(g);
      g.setTransform(v.s, 0, 0, v.s, v.ox, v.oy);
      st.tags.forEach(tagDraw);
      st.over.forEach((f) => f(g, st));
      st.words.forEach((q) => { const k = E.back(Math.min(1, q.t * 8)), j = q.shake ? Math.sin(q.t * 60) * q.shake : 0; stamp(q.s, q.x + j, q.y, q.px, { rot: q.rot + (q.shake ? Math.sin(q.t * 47) * 0.02 : 0), sc: k * (q.grow ? 1 + q.t * q.grow : 1), a: Math.min(1, (q.d - q.t) * 9), fill: q.fill, em: q.em, stroke: q.stroke }); });
      st.caps.forEach((q) => { const a = q.out ? 1 - (q.t - q.out) / 0.16 : 1; q.lines.forEach((l, i) => { const k = clamp((q.t - i * 0.07) * 7, 0, 1); if (k > 0) stamp(l, q.x || 540, q.y + i * q.px * q.gap, q.px, { sc: 0.82 + 0.18 * E.back(k), a: a * Math.min(1, k * 2), fill: q.fill, em: q.em, stroke: q.stroke, font: q.font, w: q.w, lw: q.lw, align: q.align }); }); });
      if (st.flash) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(255,252,240,' + Math.min(1, st.flash) + ')'; g.fillRect(0, 0, canvas.width, canvas.height); }
    };

    // 화면에 맞추기 — 'frame'이면 9:16 그대로, 'fill'이면 화면을 채우고 양옆을 자른다
    st.fit = (cw, ch, dpr) => { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); ink.clear(); bgKey = bgPrev = ''; const s = Math.max(cw / 1620, ch / H) * dpr; st.view = { s, ox: (canvas.width - W * s) / 2, oy: canvas.height - H * s, vw: canvas.width / s, vh: canvas.height / s }; };

    // 단체 사진 자리 — 큰 개가 뒷줄, 맨 앞 가운데 한 자리(540,1590)가 빈다. 세 편의 끝 장면이 같다
    //   빈자리 바로 뒤도 비운다: 거기 앉은 개의 이름표를 빈자리 강아지 머리가 가린다
    st.klass = () => { const s = st.rows([[930, 6, 168], [1070, 5, 184], [1226, 6, 172]]).concat([128, 330, 750, 952].map((x) => ({ x, y: 1400 })), [164, 352, 728, 916].map((x) => ({ x, y: 1590 }))); return KLASS.map((id, i) => ({ d: st.dog(id), x: s[i].x, y: s[i].y })); };
    st.sitDown = (list) => list.forEach((q) => { const d = q.d; d.run(null); Object.assign(d, { x: q.x, y: q.y, z: 0, vz: 0, rot: 0, face: 1, on: true, pop: 1, still: false, emo: null, a: 1 }); d.set('sit'); d.sv = -3.6; });

    // ── 끝 카드 — "한 자리 비워 뒀어요" ──
    st.endCard = (slot, p) => {
      p = p || {}; const B = (window.WALSON_CONFIG && WALSON_CONFIG.brand) || {}, t0 = st.t, me = p.me || st.dog('sketch');
      if (slot) { st.spawn(me, slot.x, slot.y, { cut: p.cut || 'sit', snd: false }); }
      st.snd('ding', { v: 0.7 });
      if (slot) st.back = (q) => { const t = st.t - t0, w = Math.min(230, me.cuts.sit[2] * me.k); q.save(); q.globalAlpha = clamp((t - 0.1) * 4, 0, 1); q.fillStyle = 'rgba(255,248,234,.5)'; q.strokeStyle = C.wine; q.lineWidth = 7; q.setLineDash([22, 17]); q.lineDashOffset = -t * 46; q.beginPath(); q.ellipse(me.x, me.y - 14 * me.g, w * 0.76, w * 0.24, 0, 0, 7); q.fill(); q.stroke(); q.restore(); };
      st.over.push((q) => {
        const t = st.t - t0, k = E.out(clamp(t / 0.45, 0, 1));
        const gr = q.createLinearGradient(0, 0, 0, 1010); gr.addColorStop(0, 'rgba(255,248,234,' + 0.97 * k + ')'); gr.addColorStop(0.7, 'rgba(255,248,234,' + 0.93 * k + ')'); gr.addColorStop(1, 'rgba(255,248,234,0)');
        q.fillStyle = gr; q.fillRect(-400, 0, 1880, 1010);
        const L = (s, y, px, d, o) => { const e = clamp((t - d) * 4, 0, 1); if (e > 0) stamp(s, 540, y + (1 - E.out(e)) * 26, px, Object.assign({ a: e, stroke: null, fill: C.ink, font: FT, w: 800 }, o)); };
        L('한 자리 비워 뒀어요', 350, 92, 0.05, { font: FD, w: 400 });
        L('우리 개 사진 한 장이면 돼요', 446, 50, 0.22, { w: 700 });
        L((B.name || 'WALSON'), 584, 84, 0.42, { w: 900, fill: C.wine });
        L(B.tagline || '당신과 강아지의 유의미한 산책', 664, 44, 0.5, { w: 700 });
        // 자리 표시 — 점선 동그라미와 이름표
        if (slot) { const c = st.toScr(me.x, me.y), G = me.g * st.cam.z, a = clamp((t - 0.2) * 4, 0, 1); const lw = 236, ly = c.y + 44 * G + 36, j = Math.sin(t * 5) * 4; q.save(); q.globalAlpha = a; q.fillStyle = C.wine; rr(q, c.x - lw / 2, ly - 34 + j, lw, 66, 33); q.fill(); text(q, p.me ? '우리 개' : '우리 개 자리', c.x, ly + j, 38, { font: FT, w: 800, stroke: null }); q.restore(); }
      });
    };
    return st;
  }

  window.Plaza = { create, act, E, C, FD, FT, P, img, text, fonts, nick, rr, heart, paw, gy, clamp, lerp, rng, HABIT, KLASS, split, crowd, breedSrc, bgSrc, order: D.order, breeds: D.breeds, W, H };
})();
