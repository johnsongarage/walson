/* 왈왈광장 2안 「던지는 척」(2026-12-25 시안) — 모래 놀이터. 공 하나에 시선이 모두 쏠린 25마리에게 던지는 척.
   story = 세로 영상 이야기 · game = 휙 던지는 척(손을 떼면 진짜, 안 떼면 척) */
(function () {
  'use strict';
  const P = window.Plaza, A = P.act, C = P.C, T = P.text;

  // 손에 든 공(화면 앞) — 화면 좌표
  function big(g, b) {
    const im = P.img(P.P[b.n || 'tennis']); if (!im.rdy || b.r <= 1) return;
    const w = b.r * 2, h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha = 0.2 * (b.a == null ? 1 : b.a); g.fillStyle = '#30220f'; g.beginPath(); g.ellipse(b.x + b.r * 0.08, b.y + b.r * 1.06, b.r * 0.8, b.r * 0.16, 0, 0, 7); g.fill();
    g.globalAlpha = b.a == null ? 1 : b.a; g.translate(b.x, b.y); g.rotate(b.rot || 0); g.scale(1 + (b.sx || 0), 1 - (b.sx || 0)); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
  // 휙 — 지나간 자리 줄
  function streak(g, q, t) { const k = (t - q.at) / q.d; if (k < 0 || k >= 1) return; g.save(); g.globalAlpha = (1 - k) * 0.85; g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { g.lineWidth = 16 - Math.abs(i) * 6; g.beginPath(); g.moveTo(q.x0 + i * 46, q.y0 + i * 26); g.quadraticCurveTo((q.x0 + q.x1) / 2 - 90, (q.y0 + q.y1) / 2 - 130 + i * 40, q.x1 + i * 30, q.y1 + i * 30); g.stroke(); } g.restore(); }

  // ══ 영상 ══
  function story(st) {
    const D = st.dog, S = st.at, WIDE = { x: 540, y: 1075, z: 1.12 }; st.dustCol = '#fffaf0';
    const seat = st.rows([[905, 6, 150], [1010, 5, 168], [1130, 6, 160], [1270, 4, 236]]).concat([{ x: 150, y: 1430 }, { x: 310, y: 1452 }, { x: 770, y: 1452 }, { x: 930, y: 1430 }]);
    // 앞줄 가운데가 보더콜리 — 나중에 혼자 남는다
    const row = ['greyhound', 'husky', 'jindo', 'bedlington', 'sheltie', 'spitz', 'schnauzer', 'golden', 'shiba', 'beagle', 'cocker', 'maltipoo', 'frenchie', 'poodle', 'corgi', 'bichon', 'pom', 'dachs', 'minpin', 'maltese', 'shihtzu', 'chihuahua', 'yorkie', 'chihuahua_long'], BC = D('bordercollie');
    const all = row.map(D), every = all.concat(BC), b = { x: 540, y: 1590, r: 138, rot: 0, sx: 0 }; let st0 = null;
    st.over.push((g) => { if (st0) streak(g, st0, st.t); big(g, b); });

    st.camTo(WIDE); st.music(0.34);
    S(0, () => { st.caption(['강아지 *25마리*한테', '공 *던지는 척*하면'], { y: 318, px: 88, now: 1 }); st.spawn(BC, 540, 1290, { now: 1, cut: 'sit', snd: false }); });
    // 하나둘 뛰어와 앉는다
    const seats = seat.slice(); seats.splice(17, 4, { x: 200, y: 1270 }, { x: 372, y: 1282 }, { x: 710, y: 1282 }, { x: 880, y: 1270 });
    row.forEach((id, i) => {
      const q = seats[i], near = ['golden', 'cocker', 'poodle'].includes(id), order = (i * 7) % 24;
      S(near ? 0 : 0.05 + 1.35 * Math.pow(order / 23, 0.8), () => { const d = D(id), side = q.x < 540 ? -1 : 1; if (near) { st.spawn(d, q.x, q.y, { now: 1, cut: 'sit', snd: false }); return; } st.spawn(d, 540 + side * 640, q.y + 30, { now: 1, r: 0.9 + i * 0.02 }); d.run(A.go(d, q.x, q.y, { run: true, sp: 1150 + st.rnd() * 300, end: 'sit' })); });
    });
    // 공 따라 고개 — 좌 우 좌, 위
    const mv = (t, x, y, d) => S(t, () => { const x0 = b.x, y0 = b.y, r0 = b.rot; st.snd('swish', { v: 0.6, pan: (x - 540) / 800 }); st.tw(d, (k) => { b.x = P.lerp(x0, x, k); b.y = P.lerp(y0, y, k); b.rot = r0 + (x - x0) / 150 * k; }, 'io'); });
    S(2.1, () => st.look(every, b, { lag: 0.02 }));
    mv(2.2, 170, 1560, 0.28); mv(2.85, 910, 1560, 0.32); mv(3.5, 170, 1560, 0.24); mv(3.88, 910, 1560, 0.24); mv(4.26, 540, 1360, 0.24);
    S(4.45, () => { st.gaze = { x: 540, up: true }; every.forEach((d) => d.hop(300 + d.lat * 900)); st.snd('hup', { v: 0.6 }); });
    // 던질 듯 — 전원 엉덩이 씰룩
    S(5.05, () => { st.unlook(); const x0 = b.x, y0 = b.y; st.tw(0.24, (k) => { b.x = P.lerp(x0, 330, k); b.y = P.lerp(y0, 1640, k); b.r = 138 + 14 * k; }, 'out'); every.forEach((d) => { d.set('bow', 3); d.face = d.x < 540 ? 1 : -1; }); st.snd('riser', { v: 0.7, d: 0.7 }); st.camTo({ x: 540, y: 1130, z: 1.2 }, 0.6); });
    S(5.8, () => { st.snd('whoosh', { v: 1 }); st0 = { at: st.t, d: 0.34, x0: 330, y0: 1600, x1: 1010, y1: 830 }; st.tw(0.13, (k) => { b.x = P.lerp(330, 1010, k); b.y = P.lerp(1640, 860, k); b.r = 152 - 60 * k; b.rot += 0.5; }, 'lin'); st.word('휙!', { x: 760, y: 700, px: 190, rot: -0.14, d: 0.6, fill: C.yel }); });
    S(5.95, () => { st.uncap(); st.tw(0.2, (k) => { b.x = P.lerp(1010, 620, k); b.y = P.lerp(860, 2300, k); b.r = 92 + 46 * k; }, 'in'); });   // 사실 안 던졌다 — 뒤로 감춘다
    S(5.92, () => {
      st.snd('patter', { v: 1, d: 1.15 }); st.snd('bark1', { v: 0.45 }); st.snd('bark3', { v: 0.4, at: 0.25 }); st.snd('pack2', { v: 0.5 }); st.shake(10); st.camTo(WIDE, 0.5);
      all.forEach((d) => { const slow = d.id === 'dachs', w = d.id === 'greyhound' ? 0 : slow ? 0.24 : d.lat * 1.3; d.run((function* () { d.face = 1; yield* A.wait(w); yield* A.go(d, 1500, d.y - 60 * st.rnd(), { run: true, sp: d.id === 'greyhound' ? 2500 : slow ? 1170 : 1560 + st.rnd() * 500, end: null }); d.on = false; })()); });
      BC.run((function* () { yield* A.wait(0.05); BC.set('stand'); yield* A.wait(0.35); BC.set('sit'); })());
    });
    S(6.32, () => { st.tag(D('dachs'), '전력 질주 중', 0.95); st.music(0); });
    // 텅 빈 놀이터 — 보더콜리만 그대로
    S(7.3, () => { st.snd('wind', { v: 0.9 }); st.camTo({ x: 540, y: 1255, z: 2.05 }, 0.5); });
    S(7.5, () => st.tag(BC, '안 속음', 1.35));
    S(7.75, () => { b.x = 700; b.r = 118; st.tw(0.3, (k) => { b.y = P.lerp(2300, 1560, k); }, 'back'); st.snd('pop', { v: 0.5, r: 0.7 }); BC.set('poop'); BC.face = 1; });
    S(8.2, () => { BC.set('sit'); BC.sv += 2; st.snd('tick', { v: 1 }); });

    // 그 시각 나머지 24마리 — 다른 데까지 가서 찾는 중
    const T1 = 8.85, spot = [[300, 900], [520, 880], [760, 900], [930, 960], [160, 980], [400, 1000], [620, 1010], [820, 1070], [250, 1100], [500, 1130], [700, 1170], [930, 1190], [130, 1210], [370, 1230], [590, 1270], [800, 1300], [220, 1350], [450, 1390], [680, 1420], [910, 1440], [160, 1510], [370, 1560], [600, 1580], [830, 1600]];
    S(T1, () => {
      st.flash = 0.7; st.bg = 'park'; st.dustCol = '#f3ead2'; b.y = 2400; BC.on = false; st.tags = []; st.camTo({ x: 540, y: 1075, z: 1.12 }); st.snd('birds', { v: 0.8 }); st.caption(['그 시각', '나머지 *24마리*'], { y: 318, px: 88, now: 1 });
      all.forEach((d, i) => { Object.assign(d, { x: spot[i][0], y: spot[i][1], on: true, pop: 1, face: i % 2 ? 1 : -1, z: 0 }); d.set('sniff'); d.t = st.rnd() * 5; d.run(i % 5 === 2 ? A.dig(d) : A.sniff(d, spot[i][0], spot[i][1], 60)); });
    });
    all.forEach((d, i) => S(T1 + 0.15 + ((i * 5) % 24) * 0.045, () => { d.say('?', 0.75); if (i % 4 === 0) st.snd('hup', { v: 0.28, pan: st.pan(d.x) }); }));
    // 한 마리가 먼저 눈치챈다 → 전원 이쪽을 본다
    const T2 = T1 + 1.55, SB = D('shiba');
    S(T2, () => { SB.run(null).set('sit', 3).hop(240); SB.say('!', 0.9); st.snd('alert', { v: 0.5 }); st.uncap(); });
    S(T2 + 0.35, () => { st.look(all, { front: 1 }, { lag: 0.02 }); st.snd('wind', { v: 0.6 }); });
    S(T2 + 0.72, () => all.forEach((d) => { d.still = true; }));
    [[0.8, 1.2], [1.2, 1.42], [1.6, 1.7]].forEach(([t, z]) => S(T2 + t, () => { st.camTo({ x: 560, y: 1300, z }, 0.09, 'out'); st.snd('drum', { v: 0.75 }); }));
    S(T2 + 2.0, () => { st.unlook(); all.forEach((d) => { d.still = false; d.set('growl', 2); d.face = d.x < 560 ? 1 : -1; }); st.snd('growl', { v: 0.8, d: 0.7 }); });

    // 미안, 진짜로 던질게 — 공이 쏟아지고 다 같이 논다
    const T3 = T2 + 2.6, balls = ['tennis', 'yellow', 'pastel', 'melon', 'spiky', 'volley'];
    S(T3, () => {
      st.flash = 0.8; st.bg = 'ground'; st.dustCol = '#fffaf0'; st.camTo(WIDE); st.music(0.36); st.snd('tada', { v: 0.7 }); st.caption(['미안', '*진짜로* 던질게'], { y: 318, px: 92, now: 1 }); BC.on = true;
      const put = (id, x, y, gen, face) => { const d = D(id); Object.assign(d, { x, y, z: 0, face: face || 1, on: true, pop: 1 }); d.run(gen ? gen(d) : null); return d; };
      const G1 = ['bordercollie', 'golden', 'cocker', 'sheltie', 'maltipoo'], G2 = ['beagle', 'jindo', 'spitz', 'bedlington', 'schnauzer'];
      G1.concat(G2).forEach((id) => put(id, 540, 1200)); st.rally(G1.map(D), 290, 1120, 180, 105, 'volley', { here: true, T: 0.5, wait: 0.05 }); st.rally(G2.map(D), 780, 1130, 185, 108, 'tennis', { here: true, T: 0.5, wait: 0.3 });
      put('husky', 300, 1500, (d) => A.zoomies(d, 540, 1300, 430, 330, { a: 2.3, sp: 3.3 })); put('greyhound', 840, 900, (d) => A.zoomies(d, 540, 1300, 430, 330, { a: -0.9, sp: 3.3 }));
      put('pom', 420, 1360, (d) => A.zoomies(d, 520, 1360, 170, 60, { a: 3, sp: 4.6 })); put('minpin', 600, 1360, (d) => A.zoomies(d, 520, 1360, 170, 60, { a: 2.1, sp: 4.6 }));
      const chase = st.ball('yellow', { x: 600, y: 1360, w: 66, live: false }); let ca = 3.75; chase.tick = (q, dt) => { ca += 4.6 * dt / 0.95; q.x = 520 + Math.cos(ca) * 175; q.y = 1360 + Math.sin(ca) * 62; q.z = Math.abs(Math.sin(ca * 3)) * 46; q.rot += dt * 14; };
      put('shiba', 830, 1400).set('lie'); st.tag(D('shiba'), '관심 없는 척', 1.7); const own = st.ball('melon', { x: 742, y: 1412, w: 76, live: false }); own.rot = 0.4;
      put('yorkie', 250, 1580).set('belly'); const tum = st.ball('pastel', { x: 252, y: 1584, z: 120, w: 60, live: false }); let ta = 0; tum.tick = (q, dt) => { ta += dt; q.z = 118 + Math.abs(Math.sin(ta * 6)) * 130; q.rot += dt * 5; };
      put('corgi', 960, 1290); put('frenchie', 1000, 1290); st.tug(D('corgi'), D('frenchie'), 860, 1560);
      [['dachs', 110, 1330], ['chihuahua', 100, 1455], ['poodle', 500, 1590], ['bichon', 600, 880], ['shihtzu', 470, 880], ['maltese', 540, 960], ['chihuahua_long', 390, 1660]].forEach(([id, x, y], i) => put(id, x, y, (d) => A.loop(d, [['beg', 0.4, 520], ['bow', 0.35], ['beg', 0.35, 460]]), i % 2 ? 1 : -1));
      for (let i = 0; i < 16; i++) st.after(i * 0.08, () => { st.ball(balls[i % 6], { x: 120 + st.rnd() * 840, y: 860 + st.rnd() * 780, z: 1500, w: 70, vz: -700, vx: (st.rnd() - 0.5) * 260, vy: (st.rnd() - 0.5) * 120, e: 0.66, mute: i % 2, box: [60, 1020] }); });
    });
    // 끝 — 단체 사진, 한 자리 비움
    const T4 = T3 + 2.5, K = st.klass();
    S(T4, () => { st.flash = 0.8; st.cos.length = 0; st.items = []; st.uncap(); st.tags = []; st.bg = 'ground'; st.camTo({ x: 540, y: 1000, z: 1.04 }); st.sitDown(K); st.snd('thud', { v: 0.6 }); st.endCard({ x: 540, y: 1590 }); st.names(K.map((q) => q.d)); });
    S(T4 + 1.0, () => K.forEach((q, i) => st.after(i * 0.02, () => q.d.hop(300))));
  }

  // ══ 게임 — 던지는 척 ══
  // 손을 떼면 진짜, 안 떼면 척. 자꾸 속이면 안 믿고, 진짜로 던져 주면 다시 믿는다. 하룻밤 자면 다 잊는다(하루 첫 판은 모두 믿음 가득)
  const BALLS = [['tennis', '테니스공'], ['yellow', '줄무늬 공'], ['volley', '발자국 배구공'], ['melon', '수박 공'], ['spiky', '돌기 공'], ['pastel', '파스텔 공']];
  const NATURE = {   // go: 척에 뛰쳐나갈 마음(곱) · sp: 빠르기 · wait: 늦게 출발 · once: 한 번 속으면 끝 · line: 한마디
    golden: { go: 9, line: '또 믿어요' }, bordercollie: { once: 1, line: '한 번이면 알아요' }, shiba: { go: 0.5, line: '관심 없는 척해요' }, jindo: { go: 0.75, line: '의심이 많아요' }, poodle: { go: 0.7, line: '손을 보고 있어요' },
    greyhound: { sp: 1.7, line: '벌써 저기예요' }, dachs: { sp: 0.66, line: '짧지만 전력 질주예요' }, corgi: { sp: 0.85, line: '엉덩이로 달려요' }, frenchie: { wait: 0.35, line: '한발 늦게 뛰어요' }, shihtzu: { go: 0.7, wait: 0.3, line: '갈까 말까 해요' },
    husky: { go: 1.3, sp: 1.3, line: '공은 핑계예요' }, beagle: { go: 0.85, line: '냄새로 확인해요' }, cocker: { go: 1.2, line: '귀가 먼저 뛰어요' }, spitz: { go: 1.15, line: '속아도 웃어요' }, yorkie: { go: 1.15, line: '작아도 진심이에요' }
  };
  const ROLE = [[0, '연습생'], [150, '단역'], [500, '조연'], [1200, '주연'], [2500, '연기 대상']];
  const SEAT = [[905, 6, 140], [1005, 6, 150], [1115, 5, 170]];
  const LOBBY = [[540, 975], [330, 930], [745, 940], [215, 1000], [860, 1010], [440, 880], [640, 880]];

  function game(ui) {
    const st = ui.st, day = ui.today(), art = ui.myArt(), rec = () => { const v = ui.box.get(); v.ball = Object.assign({ best: 0, total: 0, day: 0, top: '' }, v.ball); return v; };
    const r0 = rec().ball, fresh = r0.day !== day, star = r0.top && r0.day < day ? r0.top : '', Bn = BALLS[(day * 5) % 6], b = { x: 540, y: 1600, r: 128, rot: 0, sx: 0, n: Bn[0] };
    let S = null, st0 = null, touch = null, hist = [];
    st.dustCol = '#fffaf0';
    st.over.push((g) => { if (st0) streak(g, st0, st.t); if (S && S.mode !== 'end') big(g, b); });

    // 자리 — 어제 제일 잘 속은 개가 맨 앞 가운데
    const spots = st.rows(SEAT).concat([[200, 1235], [372, 1250], [540, 1262], [710, 1250], [880, 1235], [170, 1375], [330, 1392], [750, 1392]].map(([x, y]) => ({ x, y })));
    let ids = P.KLASS.slice(); { const front = star || 'bordercollie'; ids = ids.filter((i) => i !== front); ids.splice(19, 0, front); }
    const dogs = ids.map((id, i) => { const d = st.dog(id); d.seat = spots[i]; d.nat = NATURE[id] || {}; return d; });

    if (!ui.again) LOBBY.forEach(([x, y], i) => { const d = dogs[(i * 4 + 2) % 25]; st.after(0.1 + i * 0.08, () => { st.spawn(d, x, y, { snd: false, face: i % 2 ? 1 : -1 }); d.run(A.npc(d, { r: 40 })); }); });
    st.camTo({ x: 540, y: 1300, z: 1.3 });
    const start = ui.sheet(`<h2>던지는 척</h2><p class="lead">스물다섯 마리가 공만 보고 있어요. 몇 번이나 속아 줄까요?</p>
      <ul class="how"><li><i>1</i>공을 잡고 흔들면 눈길이 따라와요</li><li><i>2</i>위로 휙! 손을 <b>안 떼면</b> 던지는 척</li><li><i>3</i>손을 <b>떼면</b> 진짜로 던져요. 믿음이 다시 차요</li></ul>
      <div class="box bagbox"><canvas width="150" height="150" style="width:64px;height:64px"></canvas><div><h3>오늘의 공 · ${Bn[1]}</h3><p>${fresh ? (star ? `어제 제일 잘 속은 ${ui.esc(P.breeds[star].name)}, 오늘은 맨 앞자리예요. 어제 일은 다 잊었대요.` : '하루 첫 판엔 스물다섯 마리가 다 믿어 줘요.') : '오늘은 벌써 눈치챘어요. 하룻밤 자면 다 잊어요.'}</p></div></div>
      <button type="button" class="big">시작</button>`);
    { const g = start.querySelector('canvas').getContext('2d'), im = P.img(P.P[Bn[0]]); im.ok.then(() => g.drawImage(im, 5, 5, 140, 140 * im.naturalHeight / im.naturalWidth)); }
    start.querySelector('.big').onclick = () => { PlazaSound.unlock(); start.remove(); begin(); }; if (ui.again) { start.remove(); setTimeout(begin, 0); }

    function begin() {
      st.tags = []; st.items = []; S = { left: 10, sum: 0, per: {}, mode: 'wait', sway: 0, n: 0, tip: 0 }; st.music(0.16); st.camTo({ x: 540, y: 1092, z: 1.14 }, 0.4);
      dogs.forEach((d, i) => { d.run(null); d.emo = null; d.tr = fresh ? 3 : 2; d.cnt = 0; if (!d.on) { d.x = d.seat.x < 540 ? -60 : 1140; d.y = d.seat.y; d.on = true; d.pop = 1; } d.run((function* () { yield* A.wait(i * 0.02); yield* A.go(d, d.seat.x, d.seat.y, { run: true, sp: 1500, end: 'sit' }); })()); });
      st.snd('patter', { v: 0.7, d: 0.9 }); if (art) { const me = st.mine(art); st.spawn(me, 540, 1400, {}); S.me = me; }
      st.after(1.15, () => { ready(); st.caption(['공을 잡고 흔들기'], { y: 1796, px: 58, d: 2.6 }); if (star) st.tag(st.dog(star), '어제 일 잊음', 2); });
    }
    function ready() { S.mode = 'aim'; Object.assign(b, { x: touch ? b.x : 540, y: 2300, r: 128 }); const y1 = 1600; st.tw(0.26, (k) => { if (S.mode === 'aim' && !touch) b.y = P.lerp(2300, y1, k); }, 'back'); b.y = 1600; st.look(dogs, b, { lag: 0.02, th: 120 }); }
    const trust = () => dogs.reduce((q, d) => q + d.tr, 0) / 75;

    // 손짓 — 흔들기 · 휙
    ui.drag((k, p) => {
      if (!S) return;
      if (k === 'down') { touch = { x: p.x, y: p.y, bx: b.x, by: b.y }; hist = [{ t: performance.now(), x: p.x, y: p.y }]; return; }
      if (k === 'up') { touch = null; if (S.mode === 'swing') S.up = true; else if (S.mode === 'aim') st.tw(0.2, (q) => { if (S.mode === 'aim' && !touch) { b.x = P.lerp(b.x, 540, q); b.y = P.lerp(b.y, 1600, q); } }); return; }
      if (!touch || S.mode !== 'aim') return;
      const now = performance.now(), nx = P.clamp(touch.bx + p.x - touch.x, 110, 970), ny = P.clamp(touch.by + p.y - touch.y, 1180, 1730);
      S.sway = Math.min(1600, S.sway + Math.abs(nx - b.x)); b.rot += (nx - b.x) / 130; b.x = nx; b.y = ny;
      hist.push({ t: now, x: p.x, y: p.y }); while (hist.length > 2 && now - hist[0].t > 100) hist.shift();
      const h = hist[0], dt = Math.max(0.016, (now - h.t) / 1000), vy = (p.y - h.y) / dt, vx = (p.x - h.x) / dt;
      if (vy < -1700 && h.y - p.y > 130) swing(Math.abs(vx) > 260 ? Math.sign(vx) : st.rnd() < 0.5 ? -1 : 1);
    });
    ui.key = (code) => { if (S && S.mode === 'aim' && (code === 'Space' || code === 'Enter')) { swing(st.rnd() < 0.5 ? -1 : 1); S.up = code === 'Enter'; } };
    function swing(dir) {
      S.mode = 'swing'; S.up = false; S.dir = dir; st.uncap(); const x0 = b.x, y0 = b.y; st.snd('whoosh', { v: 1 }); st0 = { at: st.t, d: 0.3, x0, y0, x1: 540 + dir * 400, y1: 900 };
      st.tw(0.13, (k) => { b.x = P.lerp(x0, 540 + dir * 330, k); b.y = P.lerp(y0, 930, k); b.r = 128 - 40 * k; }, 'lin'); st.after(0.17, () => (S.up ? real(dir) : fake(dir)));
    }

    function fake(dir) {
      S.mode = 'busy'; S.left--; st.unlook(); const x0 = b.x, sway = S.sway > 700 ? 0.14 : 0, go = []; S.sway = 0; st.tw(0.18, (k) => { b.x = P.lerp(x0, 540, k); b.y = P.lerp(930, 2350, k); b.r = 88 + 40 * k; }, 'in');
      dogs.forEach((d) => { const n = d.nat, base = [0.05, 0.36, 0.72, 0.97][d.tr]; let p = n.once && d.cnt ? 0 : base * (n.go || 1) + (d.tr ? sway : 0); if (st.rnd() < p) go.push(d); });
      go.forEach((d) => {
        d.tr = Math.max(0, d.tr - 1); d.cnt++; S.per[d.id] = (S.per[d.id] || 0) + 1;
        d.run((function* () {
          const n = d.nat; yield* A.wait((n.wait || 0) + d.lat * 0.9); yield* A.go(d, d.x + dir * (430 + st.rnd() * 260), d.y - 30 + st.rnd() * 60, { run: true, sp: 1250 * (n.sp || 1), end: 'stand' });
          d.set('sniff'); d.say('?', 0.5); yield* A.wait(0.34 + st.rnd() * 0.2); d.face = -dir; d.set('sit', 3); d.say(d.tr ? '!' : '…', 0.4); yield* A.wait(0.3); yield* A.go(d, d.seat.x, d.seat.y, { run: true, sp: 1450, end: d.tr > 1 ? 'sit' : 'growl' });
        })());
      });
      const stay = dogs.filter((d) => !go.includes(d)); stay.forEach((d) => { d.set('sit'); if (d.tr < 3 && st.rnd() < 0.3) d.tr++; });
      if (go.length) { st.snd('patter', { v: Math.min(1, 0.3 + go.length / 25), d: 0.7 }); st.shake(Math.min(9, go.length * 0.4)); st.snd('bark' + (1 + Math.floor(st.rnd() * 6)), { v: 0.4 }); }
      S.sum += go.length; const big1 = go.length >= 20;
      st.after(0.3, () => { st.word(go.length ? go.length + '마리 속음!' : '아무도 안 속음', { px: go.length ? 128 : 104, y: 470, d: 1.1, fill: go.length ? C.yel : '#fff' }); if (big1) st.snd('ding', { v: 0.6 }); const q = go.length && go.length < 25 && stay.length < 4 ? stay[0] : go.find((d) => d.nat.line && d.cnt === 1); if (q) st.tag(q, stay.includes(q) ? '안 속음' : q.nat.line, 1.3); });
      next(go.length ? 2.15 : 0.95);
    }
    function real(dir) {
      S.mode = 'busy'; S.left--; st.unlook(); const wx = (b.x - 540) / 1.14 + 540, q = st.ball(b.n, { x: wx, y: 1100, z: 260, w: 92, e: 0.55 }), tx = 540 + dir * 230, ty = 815; st.toss(q, tx, ty, 0, 0.75); b.y = 2350; S.sway = 0;
      const go = dogs.filter((d) => d.tr > 0 || st.rnd() < 0.6); let got = null;
      go.forEach((d, i) => { const n = d.nat; d.run((function* () { yield* A.wait((n.wait || 0) + d.lat); const a = i * 2.4, R = 40 + 8 * i; yield* A.go(d, tx + Math.cos(a) * R, ty + 30 + Math.sin(a) * R * 0.42, { run: true, sp: 1200 * (n.sp || 1), end: 'bow' }); if (!got) { got = d; st.drop(q); st.snd('pop', { v: 0.6 }); st.tag(d, '잡았다', 1.1); d.set('beg').hop(520); } d.say('heart', 0.8); yield* A.wait(0.45 + st.rnd() * 0.3); yield* A.go(d, d.seat.x, d.seat.y, { run: true, sp: 1350, end: 'sit' }); })()); });
      dogs.forEach((d) => { d.tr = Math.min(3, d.tr + (go.includes(d) ? 2 : 1)); }); st.snd('patter', { v: 0.8, d: 0.9 }); st.snd('tada', { v: 0.45 }); st.word('진짜!', { px: 150, y: 470, d: 0.9 }); st.after(2.2, () => st.drop(q));
      if (!S.sum && !S.tip) { S.tip = 1; st.after(1.1, () => st.caption(['손을 *안 떼면*', '던지는 척이에요'], { y: 1290, px: 60, d: 2.2 })); }
      next(2.35);
    }
    function next(s) { st.after(s, () => { if (S.left <= 0) { finish(); return; } ready(); }); }
    st.onTick = () => { if (S && S.mode !== 'end') ui.hud(`<div class="chip"><small>속은 횟수</small><b>${S.sum}</b>번</div><div class="chip meter"><small>강아지들 믿음</small><i><u style="width:${Math.round(trust() * 100)}%"></u></i></div><div class="chip" style="text-align:right"><small>남은 공</small><b>${S.left}</b>개</div>`); };

    // 마지막엔 진짜로 — 공이 쏟아진다
    function finish() {
      S.mode = 'end'; ui.hud(''); st.unlook(); st.caption(['이제 *진짜로* 던질게'], { y: 470, px: 84, d: 1.7 }); st.snd('tada', { v: 0.7 }); st.music(0.26); st.camTo({ x: 540, y: 1300, z: 1.3 }, 0.6);
      const R = P.split(25, 7), L = dogs.slice().sort((p, q) => q.size - p.size); let i = 0; R.forEach((m, r) => { for (let j = 0; j < m; j++, i++) { const d = L[i], x = 540 + (j - (m - 1) / 2) * 112, y = 950 - (R.length - 1 - r) * 74; d.run((function* () { yield* A.go(d, x, y, { run: true, sp: 1100, end: 'beg' }); d.face = 1; d.hop(420); yield* A.wait(0.4); d.say('heart', 1); d.set('sit'); })()); } });
      for (let k = 0; k < 14; k++) st.after(k * 0.07, () => { st.ball(BALLS[k % 6][0], { x: 180 + st.rnd() * 720, y: 760 + st.rnd() * 230, z: 1000, w: 74, vz: -500, vx: (st.rnd() - 0.5) * 240, e: 0.62, mute: k % 2, box: [120, 960] }); });
      st.after(1.9, result);
    }
    function result() {
      const v = rec(), q = v.ball, per = dogs.map((d) => [d.id, S.per[d.id] || 0]).sort((x, y) => y[1] - x[1]), top = per[0], low = per[24], before = q.total; q.best = Math.max(q.best, S.sum); q.total += S.sum; q.day = day; q.top = top[1] ? top[0] : ''; ui.box.set(v);
      S.top = top; S.low = low; const role = (n) => ROLE.filter((x) => n >= x[0]).pop(), now = role(q.total), nx = ROLE[ROLE.indexOf(now) + 1], up = role(before) !== now;
      const s = ui.sheet(`<div class="top"><h2>${S.sum >= 130 ? '완벽한 연기' : S.sum >= 90 ? '제법이에요' : '눈치 빠른 녀석들'}</h2><b>${S.sum}<small>번 속음</small></b></div>
        <div class="dogs"><div class="d" data-f="${top[0]}">${ui.esc(P.breeds[top[0]].name)}<span>제일 잘 속음 · ${top[1]}번</span></div><div class="d" data-f="${low[0]}">${ui.esc(P.breeds[low[0]].name)}<span>${low[1] ? '제일 덜 속음 · ' + low[1] + '번' : '한 번도 안 속음'}</span></div></div>
        <div class="box"><h3>연기 경력 · ${now[1]}${up ? ' (승급!)' : ''}</h3><i class="bar2"><u style="width:${nx ? Math.round((q.total - now[0]) / (nx[0] - now[0]) * 100) : 100}%"></u></i><p>${nx ? `${nx[0] - q.total}번만 더 속이면 ${nx[1]}이에요. ` : ''}강아지들은 하룻밤 자면 다 잊어요. <b>내일 첫 판엔 모두 다시 믿어 줘요.</b></p></div>${ui.foot()}`);
      s.querySelectorAll('[data-f]').forEach((e, i) => e.prepend(ui.face(e.dataset.f, 152, i ? 'sit' : 'bow')));
      ui.wire(s, () => ui.card(card), '왈왈광장-던지는척');
    }
    function card(g) {
      g.drawImage(P.img(P.bgSrc('ground')), 270, 400, 1080, 1206, 0, 0, 1080, 1206); { const v = g.createLinearGradient(0, 0, 0, 560); v.addColorStop(0, 'rgba(255,248,234,.6)'); v.addColorStop(1, 'rgba(255,248,234,0)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 560); }
      T(g, '공 던지는 척에', 540, 112, 80); T(g, `강아지들이 *${S.sum}번* 속았어요`, 540, 212, 80); T(g, `제일 잘 속는 개: ${P.breeds[S.top[0]].name}`, 540, 306, 46, { font: P.FT, w: 800, stroke: C.cream, fill: C.wine, lw: 12 });
      P.crowd(g, dogs.filter((d) => d.id !== S.top[0]), 860, { m: 8 });
      const d = st.dog(S.top[0]), c = d.cuts.bow, k = 1.75; g.fillStyle = 'rgba(48,34,16,.22)'; g.beginPath(); g.ellipse(430, 1160, c[2] * k * 0.42, 24, 0, 0, 7); g.fill(); g.drawImage(d.img, c[0], c[1], c[2], c[3], 430 - c[2] * k / 2, 1164 - c[3] * k, c[2] * k, c[3] * k); big(g, { x: 860, y: 1060, r: 100, rot: 0.3, n: b.n });
    }
  }

  PlazaPage({ id: 'ball', title: '던지는 척', bg: 'ground', bgs: ['ground', 'park'], props: ['tennis', 'yellow', 'pastel', 'melon', 'spiky', 'volley', 'rope'], dur: 17.7, story, game });
})();
