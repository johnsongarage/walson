/* 왈왈광장 1안 「부스럭」(2026-12-25 시안) — 공원. 저마다 놀던 25마리가 간식 봉지 소리에 전원 정지.
   story = 세로 영상 이야기 · game = 몰래 봉지 뜯기(꾹 누르면 뜯고, 쳐다보면 손 떼기) */
(function () {
  'use strict';
  const P = window.Plaza, A = P.act, C = P.C, T = P.text;

  // ── 간식 봉지 그림(그림 파일 없이 그린다) — x,y 가운데 · s 크기 · open 0~1 뜯긴 만큼 ──
  function bag(g, x, y, s, o) {
    o = Object.assign({ open: 0, rot: 0, c: '#f2b52f', d: '#d9962a', em: '#6e2f38', name: '간식', sq: 0 }, o);
    g.save(); g.translate(x, y); g.rotate(o.rot); g.scale(s * (1 + o.sq), s * (1 - o.sq)); g.lineJoin = 'round'; g.lineCap = 'round';
    const top = -196, bot = 200;
    g.fillStyle = 'rgba(40,26,12,.2)'; g.beginPath(); g.ellipse(8, bot + 8, 140, 22, 0, 0, 7); g.fill();
    // 뜯긴 자리에서 간식이 고개를 내민다
    if (o.open > 0.12) { const b = P.img(P.P.bone); if (b.rdy) { const u = Math.min(1, o.open) * 74; g.save(); g.translate(-34, top + 34 - u); g.rotate(-0.5); g.drawImage(b, -62, -50, 124, 101); g.restore(); g.save(); g.translate(46, top + 40 - u * 0.86); g.rotate(0.55); g.drawImage(b, -58, -47, 116, 95); g.restore(); } }
    const body = () => { g.beginPath(); g.moveTo(-128, top); const n = 10; for (let i = 1; i <= n; i++) g.lineTo(-128 + 256 * i / n, top + (i % 2 ? 13 : 0) + (o.open ? Math.sin(i / n * Math.PI) * 26 * Math.min(1, o.open) : 0)); g.bezierCurveTo(150, -70, 152, 90, 138, bot - 12); for (let i = 1; i <= n; i++) g.lineTo(138 - 276 * i / n, bot - (i % 2 ? 0 : 12)); g.bezierCurveTo(-152, 90, -150, -70, -128, top); g.closePath(); };
    body(); g.fillStyle = o.c; g.fill(); g.save(); body(); g.clip();
    g.fillStyle = o.d; g.fillRect(-170, bot - 62, 340, 80); g.fillRect(-170, top - 20, 340, 62 + 14);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(-112, -120); g.bezierCurveTo(-128, -30, -126, 60, -112, 124); g.lineTo(-86, 124); g.bezierCurveTo(-100, 50, -100, -30, -88, -120); g.fill();
    g.strokeStyle = 'rgba(58,42,28,.28)'; g.lineWidth = 4; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 25, top + 12); g.lineTo(i * 25, top + 40); g.stroke(); }
    g.restore();
    g.fillStyle = C.cream; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.ellipse(4, 14, 96, 92, 0, 0, 7); g.fill(); g.stroke();
    P.paw(g, 4, -14, 38, o.em); T(g, o.name, 4, 62, o.name.length > 3 ? 34 : 44, { stroke: null, fill: C.ink });
    body(); g.strokeStyle = C.ink; g.lineWidth = 8; g.stroke();
    g.restore();
  }

  // ══ 영상 ══
  function story(st) {
    const D = st.dog, act = {}, S = st.at;
    const WIDE = { x: 540, y: 1075, z: 1.12 };
    // 누가 어디서 무엇을(가까울수록 y가 크다)
    const rally = ['bordercollie', 'golden', 'cocker', 'sheltie', 'maltipoo'].map(D), RC = [310, 1150, 190, 112];
    rally.forEach((d, i) => { const a = -Math.PI / 2 + (i + 0.5) * Math.PI * 2 / 5; act[d.id] = [RC[0] + Math.cos(a) * RC[2], RC[1] + Math.sin(a) * RC[3], 'sit', () => null]; });
    Object.assign(act, {
      shiba: [560, 1430, 'lie', () => null],
      beagle: [560, 890, 'sniff', (d) => A.sniff(d, 560, 890, 80)],
      corgi: [690, 1100, 'growl', () => null], frenchie: [870, 1100, 'growl', () => null],
      shihtzu: [730, 915, 'lie', (d) => A.nap(d, 0.3)], bichon: [895, 902, 'lie', (d) => A.nap(d, 0.6)], maltese: [815, 962, 'lie', (d) => A.nap(d, 0.45)],
      chihuahua: [165, 890, 'growl', (d) => A.loop(d, [['growl', 0.9], ['growl', 0.25, 420]])], greyhound: [335, 880, 'stand', (d) => A.loop(d, [['stand', 1.6], ['sit', 0.8]])],
      husky: [930, 1240, 'stand', (d) => A.zoomies(d, 540, 1250, 420, 320, { a: 0.68, sp: 2.5 })],
      pom: [690, 1290, 'stand', (d) => A.zoomies(d, 790, 1290, 160, 52, { a: 3.1, sp: 4.4 })], minpin: [900, 1290, 'stand', (d) => A.zoomies(d, 790, 1290, 160, 52, { a: 2.2, sp: 4.4 })],
      dachs: [180, 1480, 'sniff', (d) => A.dig(d)], yorkie: [375, 1520, 'belly', () => null], jindo: [965, 1010, 'stand', () => null],
      poodle: [830, 1500, 'stand', (d) => (function* () { yield* A.wait(1.9); yield* A.poop(d, { hold: 5.5 }); d.set('stand'); yield* A.wait(0.3); d.set('sit'); })()],
      schnauzer: [190, 1690, 'beg', (d) => A.loop(d, [['beg', 1.1, 300], ['sit', 0.4]])], chihuahua_long: [370, 1730, 'bow', (d) => A.loop(d, [['bow', 1], ['beg', 0.6, 420]])],
      spitz: [600, 1690, 'bow', (d) => A.loop(d, [['bow', 0.8], ['stand', 0.3, 520]])], bedlington: [790, 1715, 'stand', (d) => A.loop(d, [['stand', 0.35, 480], ['bow', 0.9]])]
    });
    const order = ['shiba', 'corgi', 'pom', 'beagle', 'golden', 'chihuahua', 'dachs', 'bichon', 'bordercollie', 'frenchie', 'poodle', 'husky', 'shihtzu', 'schnauzer', 'cocker', 'greyhound', 'yorkie', 'maltese', 'spitz', 'sheltie', 'minpin', 'maltipoo', 'jindo', 'bedlington', 'chihuahua_long'];
    const L = ['bedlington', 'frenchie', 'greyhound'], R = ['spitz', 'corgi', 'chihuahua', 'schnauzer', 'jindo'];
    let ball = null, tug = null; const mat = st.prop('mat', { x: 813, y: 978, w: 545, under: 160, flat: true, a: 0 });
    st.camTo({ x: 540, y: 1290, z: 1.4 }); st.camTo(WIDE, 2.2, 'out');
    st.music(0.34); S(0, () => st.caption(['강아지 *25마리* 옆에서', '*간식 봉지*를 뜯으면'], { y: 318, px: 88, now: 1 }));
    order.forEach((id, i) => {
      const [x, y, cut, gen] = act[id];
      S(i < 3 ? 0 : 0.12 + 1.76 * Math.pow((i - 3) / 21, 0.78), () => { const d = D(id); st.spawn(d, x, y, { cut, now: i < 3, r: 0.86 + i * 0.028, face: R.includes(id) ? 1 : L.includes(id) ? -1 : i % 2 ? 1 : -1 }); d.run(gen(d)); if (id === 'shihtzu') st.tw(0.3, (k) => { mat.a = k; }); });
    });
    S(1.5, () => { tug = st.tug(D('corgi'), D('frenchie'), 780, 1105); });
    S(1.95, () => { ball = st.rally(rally, RC[0], RC[1], RC[2], RC[3], 'volley', { here: true, T: 0.62 }); });
    // 세 군데 구경 — 이름표
    const tag = (t, id, s, d) => S(t, () => st.tag(D(id), s, d || 1.05)), cut = (t, x, y, z) => S(t, () => { st.camTo({ x, y, z }, 0.3); st.snd('swish', { v: 0.5 }); });
    cut(2.2, 330, 960, 1.62); tag(2.32, 'chihuahua', '덩치 잊은 중'); tag(2.6, 'bordercollie', '헤딩 담당', 0.75);
    cut(3.25, 800, 1050, 1.66); tag(3.38, 'maltese', '낮잠 중', 0.9); tag(3.66, 'corgi', '절대 안 놓는 중', 0.72);
    cut(4.3, 420, 1500, 1.56); tag(4.42, 'dachs', '땅 파는 중', 0.85); tag(4.62, 'shiba', '안 가는 중', 0.7);
    S(2.7, () => st.snd('bark2', { v: 0.3 })); S(3.7, () => st.snd('growl', { v: 0.3, d: 0.7 })); S(1.0, () => st.snd('bark4', { v: 0.22 }));

    // 부스럭 — 오른쪽? 왼쪽? … 너?
    const all = order.map(D), rest = all.filter((d) => d.id !== 'poodle'), T0 = 5.3;
    const rustle = (t, x, y, rot, p) => S(t, () => { st.snd('rustle', { v: 0.95, d: 0.3, pan: p }); st.word('부스럭', { x, y, px: 132, rot, d: 0.72, shake: 7, fill: C.yel }); });
    S(T0 - 0.12, () => { st.uncap(); st.music(0); st.snd('scratch', { v: 0.55 }); st.camTo(WIDE, 0.14, 'out'); });
    rustle(T0, 800, 1560, -0.1, 0.7);
    S(T0 + 0.08, () => { ball.stop(); tug.stop(); st.tags = []; st.look(rest, { x: 4000 }); rest.forEach((d) => { d.hop(d.cut === 'sleep' || d.cut === 'belly' ? 420 : 260); d.say('!', 0.62); }); });
    S(T0 + 0.2, () => st.snd('alert', { v: 0.5 }));
    rustle(T0 + 0.95, 290, 1560, 0.1, -0.7);
    S(T0 + 1.03, () => { st.look(rest, { x: -3000 }); rest.forEach((d) => d.hop(210)); }); S(T0 + 1.12, () => st.snd('flop', { v: 0.32 }));
    S(T0 + 1.85, () => { st.look(rest, { front: 1 }, { lag: 0 }); st.snd('wind', { v: 0.5 }); });
    S(T0 + 2.15, () => { all.forEach((d) => { d.still = d.id !== 'poodle'; }); });
    [[2.3, 1.2], [2.72, 1.4], [3.14, 1.62]].forEach(([t, z]) => S(T0 + t, () => { st.camTo({ x: 640, y: 1340, z }, 0.09, 'out'); st.snd('drum', { v: 0.75 }); }));
    S(T0 + 2.5, () => st.tag(D('poodle'), '볼일 보는 중', 1.4));       // 꼭 한 마리는 딴짓

    // 봉지 — 좌우로 흔들면 시선도 좌우로
    const b = { x: 540, y: 2330, s: 1, rot: 0, open: 0, sh: 0 }; st.over.push((g) => { if (b.y < 2300) bag(g, b.x + Math.sin(st.t * 62) * b.sh, b.y, b.s, { rot: b.rot, open: b.open, sq: Math.sin(st.t * 40) * b.sh * 0.004 }); });
    const T1 = T0 + 3.95, mv = (t, x, d, y) => S(t, () => { const x0 = b.x, y0 = b.y; st.snd('swish', { v: 0.6, pan: (x - 540) / 800 }); st.tw(d, (k) => { b.x = P.lerp(x0, x, k); if (y) b.y = P.lerp(y0, y, k); b.rot = (x - x0) / 1700 * Math.sin(k * Math.PI); }, 'io'); });
    S(T1, () => { st.camTo(WIDE, 0.28); all.forEach((d) => { d.still = false; }); st.look(rest, b, { lag: 0.02 }); st.tw(0.36, (k) => { b.y = P.lerp(2330, 1520, k); }, 'back'); st.snd('rustle', { v: 0.7, d: 0.25 }); });
    S(T1 + 0.3, () => { D('poodle').watch = { cur: '', side: 'poop', th: 135 }; });
    mv(T1 + 0.55, 180, 0.3); mv(T1 + 1.1, 900, 0.34);
    S(T1 + 1.62, () => { mv(T1 + 1.62, 540, 0.22, 1330); });
    S(T1 + 1.88, () => { st.gaze = { x: 540, up: true }; b.sh = 9; st.snd('rustle', { v: 1, d: 0.5 }); st.tw(0.4, (k) => { b.open = k; }, 'back'); all.forEach((d) => d.hop(360 + d.lat * 900)); st.snd('pack1', { v: 0.55 }); });

    // 우르르 → 갑자기 모범생(단체 사진)
    const T2 = T1 + 2.45, K = st.klass(), row = K.map((q) => q.d.id), seat = K;
    S(T2, () => {
      st.unlook(); b.sh = 0; st.snd('patter', { v: 0.95, d: 1.0 }); st.snd('bark1', { v: 0.4 }); st.snd('bark5', { v: 0.35, at: 0.3 }); st.tw(0.3, (k) => { b.y = P.lerp(1330, 2350, k); }, 'in'); st.shake(9); st.camTo({ x: 540, y: 1000, z: 1.04 }, 0.9);
      st.items.filter((q) => q.im !== P.img(P.P.poop) && q !== mat).forEach((q) => st.drop(q)); st.tw(0.3, (k) => { mat.a = 1 - k; });
      row.forEach((id, i) => { const d = D(id), q = seat[i], len = Math.hypot(q.x - d.x, (q.y - d.y) / 0.62); d.run(A.go(d, q.x, q.y, { run: true, sp: Math.max(420, len / 0.72 / d.g), end: 'sit' })); });
    });
    const T3 = T2 + 0.98;
    S(T3, () => { st.sitDown(K); st.items.slice().forEach((q) => st.drop(q)); st.snd('thud', { v: 0.8 }); st.snd('ding', { v: 0.55, at: 0.06 }); st.caption(['갑자기', '*전원 모범생*'], { y: 330, px: 100 }); for (let i = 0; i < 16; i++) st.part('spark', { x: 120 + st.rnd() * 840, y: 800 + st.rnd() * 700, by: 0 }); });
    S(T3 + 0.25, () => st.names(row.map(D))); S(T3 + 0.55, () => st.snd('birds', { v: 0.8 }));   // 어색한 정적
    // 간식 비
    S(T3 + 1.35, () => { st.music(0.34); st.snd('tada', { v: 0.6 }); for (let i = 0; i < 25; i++) st.after(i * 0.02, () => { const q = seat[i], d = D(row[i]), k = st.ball('bone', { x: q.x + (st.rnd() - 0.5) * 60, y: q.y + 6, z: 1500 + st.rnd() * 260, w: 78, vz: -500, e: 0.3, mute: i % 4 > 0 }); k.rot = st.rnd() * 6; d.set('beg').hop(480 + st.rnd() * 160); st.after(0.42, () => { st.drop(k); d.say('heart', 0.9); if (i % 5 === 0) st.snd('crunch', { v: 0.35 }); }); }); });
    S(T3 + 2.3, () => { st.uncap(); row.forEach((id) => D(id).set('sit')); st.endCard({ x: 540, y: 1590 }); });
    S(T3 + 3.3, () => row.forEach((id, i) => st.after(i * 0.02, () => D(id).hop(300))));
  }

  // ══ 게임 — 몰래 뜯기 ══
  // 오늘의 봉지: 날마다 하나씩 바뀐다(열두 가지를 다 돌면 다시 처음부터 — 놓친 봉지도 꼭 다시 나온다)
  const BAGS = [
    ['고구마말랭이', '#ea8f45', '#cb7330', '달고 쫀득해요'], ['황태 트릿', '#ead9a0', '#cdb878', '바다 냄새가 나요'], ['오리 육포', '#a9553f', '#8a3f2d', '물 위를 둥둥 떠다녀요'],
    ['치즈 큐브', '#ffd34d', '#e3ae2c', '노랗고 네모나요'], ['우유껌', '#c3dff0', '#9cc3dc', '하얗고 오래 씹어요'], ['당근칩', '#f0843f', '#d2662a', '토끼도 탐내요'],
    ['연어 트릿', '#f3a08f', '#d98370', '강을 거슬러 올라가요'], ['단호박칩', '#86a55f', '#698847', '겉은 초록, 속은 노랑'], ['닭가슴살', '#f3c3ac', '#dba58c', '모르는 강아지가 없어요'],
    ['사과칩', '#d95a50', '#b9423a', '아침에 먹으면 좋대요'], ['소 떡심', '#b98d62', '#997046', '질겅질겅 오래가요'], ['캥거루 육포', '#c9944f', '#a87738', '폴짝폴짝 뛰어다녀요']
  ];
  const bagOf = (day) => (day * 5) % 12;                          // 이웃한 날끼리 안 비슷하게
  // 눈치 — tele: "?" 뜨고 쳐다보기까지, hold: 쳐다보는 시간(초), w: 쳐다보러 나설 확률
  const WIT = {
    beagle: ['코가 빨라요', { tele: 0.78, w: 1.8 }], shihtzu: ['웬만해선 안 깨요', { tele: 1.3, w: 0.35 }], jindo: ['한번 보면 오래 봐요', { hold: 1.6 }], bordercollie: ['보는 척도 해요', { fake: 0.5 }],
    chihuahua: ['작은 소리도 들어요', { w: 1.7, hold: 0.7 }], shiba: ['다 알면서 모르는 척해요', { w: 0.5, hold: 1.3 }], golden: ['봐도 웃어요', { hold: 0.7 }], husky: ['딴 데 정신 팔렸어요', { w: 0.6 }],
    corgi: ['먹을 거라면 일등이에요', { w: 1.5 }], dachs: ['땅 파느라 바빠요', { w: 0.6 }], maltese: ['자다가도 일어나요', {}], bichon: ['고개를 갸웃해요', { tele: 1.2 }], poodle: ['눈치가 백단이에요', { tele: 0.82, w: 1.3 }], frenchie: ['코 골다 멈춰요', { w: 0.6 }],
    yorkie: ['누워서도 봐요', {}], schnauzer: ['수염으로 느껴요', { w: 1.2 }], spitz: ['웃으면서 봐요', {}], cocker: ['귀가 커서 잘 들려요', { w: 1.4 }], minpin: ['경비가 철저해요', { w: 1.4, tele: 0.85 }], sheltie: ['돌면서 살펴요', { w: 1.2 }],
    maltipoo: ['애교로 떠봐요', {}], greyhound: ['보자마자 뛰어요', { tele: 0.85 }], chihuahua_long: ['귀 털이 쫑긋해요', { w: 1.2 }], bedlington: ['양인 척해요', { w: 0.7 }], pom: ['솜뭉치인 줄 알았죠', { w: 1.2 }]
  };
  const HOME = [[540, 1010], [270, 1170], [800, 1190], [395, 915], [680, 900], [175, 1010], [900, 1015], [350, 1320], [745, 1335], [540, 1170], [185, 1400], [890, 1410], [265, 880], [815, 885], [440, 1070], [645, 1065], [160, 1220], [915, 1230], [205, 1590], [880, 1600], [545, 890], [265, 1500], [815, 1510], [735, 1100], [330, 1050]];
  const LOBBY = [[540, 975], [330, 930], [745, 940], [215, 1000], [860, 1010], [440, 880], [640, 880]];
  const SECS = 60;

  function game(ui) {
    const st = ui.st, day = ui.today(), bi = bagOf(day), nx = bagOf(day + 1), B = BAGS[bi], art = ui.myArt();
    const rec = () => { const v = ui.box.get(); v.snack = v.snack || { best: 0, bags: {} }; return v; };
    const r0 = rec().snack, b = { x: 540, y: 1650, s: 1.06, rot: 0, open: 0, sh: 0 };
    const pack = (g, i, x, y, s, o) => bag(g, x, y, s, Object.assign({ c: BAGS[i][1], d: BAGS[i][2], name: BAGS[i][0] }, o));
    let S = null, raf = null;

    const order = P.order.slice().sort(() => st.rnd() - 0.5), first = ['shihtzu', 'golden', 'husky', 'bichon', 'dachs', 'frenchie'];
    order.sort((p, q) => (first.includes(q) ? 1 : 0) - (first.includes(p) ? 1 : 0));   // 처음엔 느긋한 아이들부터
    // 시작 전 — 몇 마리가 놀고 있다
    const lobby = (n) => { for (let i = 0; i < n; i++) { const d = st.dog(order[i]); st.after(0.1 + i * 0.08, () => { st.spawn(d, LOBBY[i][0], LOBBY[i][1], { snd: false, face: i % 2 ? 1 : -1 }); d.run(A.npc(d, { r: 40 })); }); } }; st.camTo({ x: 540, y: 1300, z: 1.3 });
    st.over.push((g) => { if (S && !S.hideBag) pack(g, bi, b.x + Math.sin(st.t * 58) * b.sh, b.y, b.s, { rot: b.rot, open: b.open, sq: Math.sin(st.t * 40) * b.sh * 0.004 }); });
    if (!ui.again) lobby(7);

    const start = ui.sheet(`<h2>몰래 뜯기</h2><p class="lead">강아지들 몰래 간식 봉지를 뜯어요. 하나 꺼낼 때마다 냄새 맡고 한 마리씩 더 와요.</p>
      <ul class="how"><li><i>1</i>화면을 꾹 누르면 봉지가 뜯겨요</li><li><i>2</i>"?"가 뜨면 곧 쳐다봐요. 손을 떼요</li><li><i>3</i>스물다섯 마리까지 안 들키면 성공이에요</li></ul>
      <div class="box bagbox"><canvas width="150" height="200" style="width:75px;height:100px"></canvas><div><h3>오늘의 봉지 · ${ui.esc(B[0])}</h3><p>봉지는 날마다 바뀌어요. 다섯 마리 넘게 모으면 봉지 수첩에 붙어요.</p></div></div>
      <button type="button" class="big">시작</button>${r0.best ? `<p class="note">지금까지 가장 많이 ${r0.best}마리</p>` : ''}`);
    pack(start.querySelector('canvas').getContext('2d'), bi, 75, 100, 0.45);
    start.querySelector('.big').onclick = () => { PlazaSound.unlock(); start.remove(); begin(); }; if (ui.again) { start.remove(); setTimeout(begin, 0); }

    function begin() {
      st.dogs.forEach((d) => { if (d.on) { d.run(null); d.on = false; d.emo = null; } }); st.tags = [];
      S = { n: 0, p: 0, left: SECS, hold: false, lookers: new Set(), next: 2.4, big: 8, over: false, said: 0, rus: 0, dogs: [] };
      st.music(0.16); st.camTo({ x: 540, y: 1092, z: 1.14 }, 0.4); b.y = 2300; st.tw(0.4, (k) => { b.y = P.lerp(2300, 1650, k); }, 'back');
      if (art) { const me = st.mine(art); st.spawn(me, 540, 1330, {}); st.tag(me, '첫 손님', 1.6); S.me = me; }
      join(); st.caption(['꾹 누르고 있기'], { y: 1290, px: 62, d: 2.6 });
    }
    function join() {
      const d = st.dog(order[S.n]), h = HOME[S.n], w = WIT[d.id] || ['', {}]; S.n++; S.dogs.push(d); d.wit = w[1];
      st.spawn(d, h[0], h[1], { r: 0.9 + S.n * 0.02, face: h[0] < 540 ? 1 : -1 }); d.run(A.npc(d)); st.tag(d, w[0], 1.7);
    }
    const lerpN = (p, q) => P.lerp(p, q, Math.min(1, S.n / 25));
    function peek(d, big) {   // "?" → 쳐다보기 → 다시 딴짓
      const w = d.wit || {}, tele = Math.max(0.45, (w.tele || 1) * lerpN(0.85, 0.52)) * (big ? 1.25 : 1), hold = (w.hold || 1) * (big ? 1.2 : lerpN(0.95, 0.85)), fake = !big && w.fake && st.rnd() < w.fake;
      d.busy = true;
      d.run((function* () {
        d.mv = 0; if (d.cut[0] === 'w' || d.cut === 'belly') d.set('stand'); d.say('?', tele, { px: 96 }); if (!big) st.snd('hup', { v: 0.3 }); yield* A.wait(tele);
        if (fake) { d.say('♪', 0.6); d.set('bow'); yield* A.wait(0.5); d.busy = false; yield* A.npc(d); return; }
        d.set('sit', 3).hop(220); d.say('!', hold + 0.1, { px: 104 }); d.lookAt = st.t; S.lookers.add(d); if (!big) st.snd('alert', { v: 0.22 });
        yield* A.wait(hold); S.lookers.delete(d); d.busy = false; yield* A.npc(d);
      })());
    }
    const press = (on) => { if (S && !S.over) { S.hold = on; b.sh = on ? 6 : 0; } };
    st.onTick = (dt) => {
      if (!S || S.over) return;
      S.left -= dt;
      if (S.hold) {
        S.p += dt / lerpN(1.0, 0.8); b.open = Math.min(1, S.p); S.rus -= dt; if (S.rus <= 0) { S.rus = 0.13; st.snd('rustle', { v: 0.3, d: 0.1 }); }
        for (const d of S.lookers) if (st.t - d.lookAt > 0.16) { caught(d); return; }
        if (S.p >= 1) {
          S.p = 0; b.open = 0; b.sq = 0; st.snd('pop', { v: 0.6, r: 1.3 }); st.word('+1', { x: 760, y: 1470, px: 130, d: 0.6, fill: C.yel });
          if (S.n >= 25) { finish('all'); return; }
          join();
        }
      }
      S.next -= dt;
      if (S.next <= 0) {
        S.next = lerpN(2.4, 0.95) * (0.7 + st.rnd() * 0.7);
        const free = S.dogs.filter((d) => !d.busy), sum = free.reduce((q, d) => q + ((d.wit && d.wit.w) || 1), 0); let r = st.rnd() * sum;
        for (const d of free) { r -= (d.wit && d.wit.w) || 1; if (r <= 0) { peek(d); break; } }
      }
      // 여덟 마리마다 한 번 — 전원이 한꺼번에 돌아본다
      if (S.n >= S.big) { S.big += 8; st.snd('riser', { v: 0.6, d: 1.0 }); S.dogs.forEach((d) => { S.lookers.delete(d); peek(d, true); }); st.after(1.0, () => { if (!S.over) st.snd('alert', { v: 0.5 }); }); S.next = 2.8; }
      if (S.left <= 0) { finish('time'); return; }
      const danger = S.lookers.size > 0;
      if (danger && !S.said && !S.hold) { S.said = 1; st.caption(['지금은 손 떼기'], { y: 1290, px: 62, d: 1.2 }); }
      ui.hud(`<div class="chip"><small>몰래 뜯는 중</small><b>${S.n}</b>마리</div><div class="chip" style="text-align:right"><small>남은 시간</small><b>${Math.ceil(S.left)}</b>초</div>`);
    };

    function caught(d) {
      S.over = true; S.by = d; b.sh = 0; st.music(0); st.snd('scratch', { v: 0.5 }); st.uncap(); st.shake(8);
      S.dogs.forEach((q) => { q.run(null); q.mv = 0; q.set('sit', 3); q.say('!', 1.0); q.hop(260); }); if (S.me) S.me.hop(260);
      st.after(0.3, () => { st.tag(d, '봤어요', 1.6); st.camTo({ x: d.x, y: d.y - 60, z: 1.5 }, 0.12, 'out'); st.snd('drum', { v: 0.7 }); });
      st.after(1.3, () => { st.word('들켰다!', { px: 190, y: 480, d: 1.0, fill: C.yel, rot: -0.05 }); rush('caught'); });
    }
    function finish(why) { S.over = true; b.sh = 0; st.uncap(); S.dogs.forEach((q) => { q.run(null); q.mv = 0; q.emo = null; q.set('sit', 2); }); st.word(why === 'all' ? '성공!' : '끝!', { px: 200, y: 480, d: 1.1, fill: C.yel }); st.snd('tada', { v: 0.6 }); st.after(0.8, () => rush(why)); }
    function rush(why) {   // 어떻게 끝나든 간식은 다 같이 나눠 먹는다
      const L = S.dogs, R = P.split(L.length, 6), seat = R.flatMap((m, r) => Array.from({ length: m }, (_, i) => ({ x: 540 + (i - (m - 1) / 2) * 126, y: 950 - (R.length - 1 - r) * 74 })));
      st.camTo({ x: 540, y: 1300, z: 1.3 }, 0.5);
      const big = L.slice().sort((p, q) => q.size - p.size); st.snd('patter', { v: 0.8, d: 0.8 }); st.tags = [];
      big.forEach((d, i) => d.run(A.go(d, seat[i].x, seat[i].y, { run: true, sp: 1100, end: 'sit' }))); if (S.me) S.me.run(A.go(S.me, 540, 1100, { front: true, end: 'sit' }));
      st.tw(0.3, (k) => { b.y = P.lerp(1650, 2300, k); }, 'in');
      st.after(1.1, () => big.forEach((d, i) => st.after(i * 0.03, () => { const q = st.ball('bone', { x: d.x, y: d.y + 6, z: 1200, w: 74, vz: -500, e: 0.3, mute: i % 4 > 0 }); d.set('beg').hop(480); st.after(0.4, () => { st.drop(q); d.say('heart', 1.2); d.set('sit'); if (i % 5 === 0) st.snd('crunch', { v: 0.35 }); }); })));
      st.after(2.1, () => { st.names(big); result(why); });
    }
    function result(why) {
      const v = rec(), s0 = v.snack, fresh = S.n >= 5 && !s0.bags[bi]; s0.best = Math.max(s0.best, S.n); if (S.n >= 5) s0.bags[bi] = Math.max(s0.bags[bi] || 0, S.n); ui.box.set(v);
      const got = Object.keys(s0.bags).length, line = why === 'caught' ? `눈치챈 건 ${S.by.name}. ${WIT[S.by.id][0]}` : why === 'all' ? '스물다섯 마리가 끝까지 몰랐어요' : '시간이 다 될 때까지 안 들켰어요';
      ui.hud('');
      const r = ui.sheet(`<div class="top"><h2>${why === 'caught' ? '들켰어요' : '안 들켰어요'}</h2><b>${S.n}<small>마리</small></b></div><p class="lead">${ui.esc(line)}</p>
        <div class="box"><h3>봉지 수첩 ${got} / 12${fresh ? ' · 오늘 봉지를 붙였어요' : ''}</h3><canvas class="album" width="640" height="200" style="width:100%"></canvas>
        <p>내일 봉지는 비밀이에요. <b>"${ui.esc(BAGS[nx][3])}"</b></p></div>
        ${ui.foot()}`);
      const g = r.querySelector('.album').getContext('2d');
      for (let i = 0; i < 12; i++) { const x = 53 + (i % 6) * 107, y = 50 + Math.floor(i / 6) * 100, on = s0.bags[i]; g.save(); if (i === bi) { g.fillStyle = 'rgba(110,47,56,.16)'; P.rr(g, x - 46, y - 48, 92, 96, 14); g.fill(); } if (on) pack(g, i, x, y, 0.195); else { g.globalAlpha = i === nx ? 0.62 : 0.26; bag(g, x, y, 0.195, { c: '#8a765e', d: '#7a664f', name: '?', em: '#8a765e' }); } g.restore(); }
      ui.wire(r, () => ui.card((g2) => card(g2, why)), '왈왈광장-몰래뜯기');
    }
    function card(g, why) {
      const bgi = P.img(P.bgSrc('park')); g.drawImage(bgi, 270, 420, 1080, 1206, 0, 0, 1080, 1206); { const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, 'rgba(255,248,234,.55)'); v.addColorStop(1, 'rgba(255,248,234,0)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 640); }
      T(g, `강아지 *${S.n}마리* 옆에서`, 540, 120, 84); T(g, why === 'caught' ? '간식 뜯다 들켰어요' : '몰래 뜯기 성공', 540, 226, 84);
      T(g, why === 'caught' ? `눈치챈 개: ${S.by.name}` : '아무도 몰랐어요', 540, 324, 46, { font: P.FT, w: 800, stroke: C.cream, fill: C.wine, lw: 12 });
      P.crowd(g, S.dogs, 1160);
      pack(g, bi, 930, 430, 0.5, { rot: 0.14, open: 1 });
    }

    // 누르기 — 화면 어디든, 키보드는 스페이스
    ui.hold(press);
  }

  PlazaPage({ id: 'snack', title: '부스럭', bg: 'park', bgs: ['park'], props: ['volley', 'rope', 'bone', 'poop', 'mat'], dur: 17.2, story, game });
})();
