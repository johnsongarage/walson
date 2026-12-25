/* 왈왈광장 3안 「산…책!」(2026-12-25 시안) — 왈왈유치원 낮잠 시간. "산…" 한마디에 25마리가 동시에 고개를 든다.
   story = 세로 영상 이야기 · game = "산책"일 때만 누르기(반응 속도 → 견종 등급) */
(function () {
  'use strict';
  const P = window.Plaza, A = P.act, C = P.C, T = P.text;

  // 낮잠 자리 — [견종, x, y, 방석]
  const BEDS = [
    ['greyhound', 185, 868], ['schnauzer', 365, 858, 'beige'], ['jindo', 548, 862], ['spitz', 725, 858, 'mint'], ['bedlington', 900, 868],
    ['bordercollie', 150, 985], ['pom', 345, 990, 'donut'], ['husky', 545, 985], ['maltese', 742, 992, 'stripe'], ['sheltie', 935, 985],
    ['beagle', 170, 1115], ['corgi', 365, 1122], ['golden', 560, 1126, 'fluffy'], ['cocker', 760, 1122], ['shiba', 950, 1112],
    ['frenchie', 130, 1262, 'mint'], ['poodle', 338, 1270], ['shihtzu', 548, 1286, 'donut'], ['maltipoo', 752, 1270], ['minpin', 945, 1262, 'beige'],
    ['dachs', 190, 1430], ['chihuahua', 392, 1452, 'stripe'], ['yorkie', 590, 1572], ['bichon', 785, 1446], ['chihuahua_long', 960, 1424]
  ];
  const PAD = { beige: 235, mint: 235, donut: 250, stripe: 235, fluffy: 320 };
  function pads(st) { BEDS.forEach(([, x, y, c]) => { if (c) st.prop(c, { x, y: y + 34 * P.gy(y), w: PAD[c], under: 46 * P.gy(y) }); }); }

  // 다 같이 — 고개 들기 · 풀썩 · 벌떡
  const up = (st, list, cut) => { st.parts = st.parts.filter((q) => q.n !== 'z'); list.forEach((d) => { d.run((function* () { yield* A.wait(d.lat * 0.9); d.set(cut || 'lie', 3).hop(cut === 'sit' ? 230 : 150); })()); }); st.snd('hup', { v: 0.6 }); };
  const flop = (st, list) => { list.forEach((d) => { d.emo = null; d.still = false; d.run((function* () { yield* A.wait(d.lat * 1.2); d.set('sleep', -4); d.zz = 0.6 + d.lat * 6; })()); }); st.snd('flop', { v: 0.9 }); };
  const jump = (st, list) => { list.forEach((d) => { d.still = false; d.run((function* () { yield* A.wait(d.lat * 0.5); d.say('!', 0.7); for (;;) { d.set('beg', 3).hop(560 + st.rnd() * 220); yield* A.wait(0.46 + st.rnd() * 0.12); if (st.rnd() < 0.4) { d.set('bow', 2); d.face *= -1; yield* A.wait(0.24); } } })()); }); };

  // 목줄 — 화면 위에서 내려와 짤랑짤랑 흔들린다(화면 좌표). k = 내려온 정도, t = 내려온 뒤 지난 시간
  function leash(g, x, k, t) {
    if (k <= 0) return;
    const sw = Math.sin(t * 8) * 0.085 * Math.exp(-t * 0.8), red = '#d9503f', hi = '#f08d78', metal = '#cfc8bd';
    const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
    const strap = (len) => { [[C.ink, 46], [red, 32]].forEach(([c, w]) => line(c, w, () => { g.moveTo(0, -80); g.lineTo(0, len); })); line(hi, 7, () => { g.moveTo(-8, -80); g.lineTo(-8, len - 8); }); };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    [[-34, 0, 430], [34, 1, 500]].forEach(([dx, hook, len]) => {
      g.save(); g.translate(x + dx, -30 - (1 - k) * 900); g.rotate(sw * (hook ? 1.15 : 0.9) + (hook ? -0.02 : 0.02)); strap(len);
      if (hook) {   // 쇠고리
        const ring = () => { g.moveTo(17, len + 34); g.arc(0, len + 34, 17, 0, 7); }, body = () => { g.moveTo(0, len + 62); g.lineTo(0, len + 96); }, claw = () => { g.moveTo(0, len + 96); g.bezierCurveTo(-40, len + 118, -34, len + 186, 6, len + 182); g.bezierCurveTo(34, len + 178, 32, len + 146, 22, len + 128); };
        [ring, body, claw].forEach((f, i) => { line(C.ink, i === 1 ? 44 : 30, f); }); [ring, body, claw].forEach((f, i) => { line(metal, i === 1 ? 28 : 15, f); }); line('#fff', 5, () => { g.moveTo(-6, len + 64); g.lineTo(-6, len + 90); });
      } else {      // 손잡이 고리
        const loop = () => { g.moveTo(0, len - 6); g.bezierCurveTo(-70, len + 60, -62, len + 196, 0, len + 196); g.bezierCurveTo(62, len + 196, 70, len + 60, 0, len - 6); };
        line(C.ink, 46, loop); line(red, 32, loop); [[C.ink, 58], ['#8c2f2a', 44]].forEach(([c, w]) => line(c, w, () => { g.moveTo(0, len - 40); g.lineTo(0, len - 12); }));
      }
      g.restore();
    });
    g.restore();
  }

  // 화면 위 큰 글자 — '산'은 제자리에 있고 뒤 글자가 붙는다. rest = 아랫줄 작은 글자
  function sayer(st) {
    const PX = 176, Y = 352;
    return (word, rest, o) => {
      const g = st.canvas.getContext('2d'); g.save(); g.font = '400 ' + PX + 'px ' + P.FD; const x = 540 - g.measureText('산책').width / 2; g.restore();
      st.caps = []; st.caption([word], Object.assign({ x, align: 'left', y: Y, px: PX, now: 1 }, o)); if (rest) st.caption([rest], { y: Y + 146, px: 74, keep: 1, now: 1 });
    };
  }

  // ══ 영상 ══
  function story(st) {
    const D = st.dog, S = st.at, WIDE = { x: 540, y: 1045, z: 1.1 }, all = BEDS.map((q) => D(q[0])), SZ = D('shihtzu'), rest = all.filter((d) => d !== SZ); st.dustCol = '#fff4dc'; st.shade = 0.8;
    const lead = { k: 0, t0: 0 }; st.over.push((g) => leash(g, 944, lead.k, st.t - lead.t0)); pads(st); st.camTo(WIDE); st.music(0.32);
    const say = sayer(st), type = (t, a) => a.forEach((w, i) => S(t + i * 0.075, () => { say(w[0], w[1]); st.snd('type', { v: 0.8 }); }));
    S(0, () => st.caption(['강아지 앞에서 절대', '*말하면 안 되는* 단어'], { y: 318, px: 88, now: 1 }));
    // 하나둘 생겨서 저마다 논다
    const order = BEDS.map((q, i) => i).sort((a, b) => ((a * 11 + 12) % 25) - ((b * 11 + 12) % 25)), habit = { husky: (d) => A.zoomies(d, 540, 1180, 330, 210, { a: -1.6, sp: 3.4 }), corgi: (d) => A.loop(d, [['bow', 0.5], ['beg', 0.4, 520]]), chihuahua: (d) => A.loop(d, [['growl', 0.7], ['growl', 0.2, 420]]), golden: (d) => { d.set('belly'); return null; }, yorkie: (d) => { d.set('belly'); return null; }, beagle: (d) => A.sniff(d, 190, 1110, 60), dachs: (d) => A.loop(d, [['bow', 0.6], ['stand', 0.3, 420]]), schnauzer: (d) => A.loop(d, [['beg', 0.6, 420], ['sit', 0.4]]), shiba: (d) => { d.set('lie'); return null; }, poodle: (d) => A.loop(d, [['beg', 0.5, 500], ['bow', 0.4]]), spitz: (d) => A.loop(d, [['bow', 0.6], ['stand', 0.3, 520]]), pom: (d) => A.loop(d, [['stand', 0.25, 460], ['bow', 0.5]]) };
    order.forEach((q, i) => { const [id, x, y] = BEDS[q]; S(i < 3 ? 0 : 0.08 + 1.5 * Math.pow((i - 3) / 21, 0.8), () => { const d = D(id); st.spawn(d, x, y, { now: i < 3, r: 0.88 + i * 0.026, cut: 'sit', face: x < 540 ? 1 : -1 }); d.run(habit[id] ? habit[id](d) : A.loop(d, [['sit', 0.8], ['stand', 0.5, 300], ['bow', 0.6]])); }); });
    S(0.9, () => st.snd('bark2', { v: 0.28 })); S(1.5, () => st.snd('bark4', { v: 0.24 }));
    // 딸깍 — 전원 낮잠
    S(2.5, () => { st.snd('tick', { v: 1 }); st.music(0); st.tw(0.14, (k) => { st.dim = 0.36 * k; }); });
    S(2.62, () => { all.forEach((d, i) => { const q = BEDS[i]; if (Math.hypot(d.x - q[1], d.y - q[2]) > 70) { d.run((function* () { yield* A.go(d, q[1], q[2], { run: true, sp: 1500, end: 'sleep' }); })()); } }); flop(st, all.filter((d, i) => Math.hypot(d.x - BEDS[i][1], d.y - BEDS[i][2]) <= 70)); });
    S(3.0, () => st.snd('snore', { v: 0.8 })); S(3.1, () => st.camTo({ x: 540, y: 1110, z: 1.2 }, 1.2)); S(3.55, () => st.tag(D('golden'), '딥슬립', 0.8));
    // 산…더미 · 산…수 · 산…책
    //   마지막 "산..."에서 화면을 당겼을 때 앞줄에 안 가리고 화면 안에 다 들어오는 이름표만. 25마리 이름은 끝 단체 사진에서 다 나온다
    const CLEAR = ['schnauzer', 'spitz', 'golden', 'poodle', 'maltipoo', 'chihuahua', 'bichon', 'yorkie'];
    const dots = (t) => ['산', '산.', '산..', '산...'].forEach((w, i) => S(t + [0, 0.24, 0.38, 0.52][i], () => { say(w); st.snd('type', { v: i ? 0.6 : 1 }); }));
    dots(4.35); S(4.5, () => { up(st, all); st.snd('alert', { v: 0.35, at: 0.1 }); });
    type(5.45, [['산더'], ['산더미'], ['산더미', '같은 빨래'], ['산더미', '같은 빨래 언제 개지']]); S(5.76, () => flop(st, all)); S(6.0, () => st.snd('snore', { v: 0.6 }));
    dots(6.75); S(6.88, () => up(st, all));
    type(7.55, [['산수'], ['산수', '숙제는'], ['산수', '숙제는 다 했니']]); S(7.82, () => flop(st, all)); S(8.05, () => st.snd('snore', { v: 0.6 }));
    dots(8.75); S(8.88, () => { up(st, rest, 'sit'); st.snd('riser', { v: 0.8, d: 1.85 }); }); S(9.25, () => { rest.forEach((d) => { d.still = true; }); st.names(CLEAR.map(D)); });
    [[9.45, 1.3, 1140], [10.0, 1.44, 1118]].forEach(([t, z, y]) => S(t, () => { st.camTo({ x: 540, y, z }, 0.09, 'out'); st.snd('drum', { v: 0.8 }); }));
    const T1 = 10.75;
    S(T1, () => { st.caps = []; st.caption(['산*책* 갈까?'], { x: 480, y: 372, px: 168, now: 1 }); st.names(null, false); st.flash = 1; st.dim = 0; st.camTo(WIDE, 0.16, 'out'); st.shake(16); st.music(0.4); st.snd('pack1', { v: 0.9 }); st.snd('jingle', { v: 1, at: 0.05 }); st.snd('jingle', { v: 0.8, at: 0.55 }); lead.t0 = st.t; st.tw(0.3, (k) => { lead.k = k; }, 'back'); st.snd('tada', { v: 0.6 }); [1, 3, 5].forEach((n, i) => st.snd('bark' + n, { v: 0.5, at: 0.1 + i * 0.16 })); jump(st, rest); });
    S(T1 + 0.45, () => { st.camTo({ x: 545, y: 1105, z: 1.4 }, 0.4); st.tag(SZ, '못 들음', 1.05); });       // 꼭 한 마리는 딴짓
    // 발맞춰 산책 — 우리 개 자리도 같이
    const T2 = T1 + 1.5, lane = [[905, 5], [1040, 5], [1195, 6], [1370, 5], [1565, 4]], walk = []; let me = null;
    S(T2, () => {
      lead.k = 0; st.flash = 0.7; st.bg = 'path'; st.items = []; st.tags = []; st.shade = 1; st.camTo({ x: 540, y: 1075, z: 1.12 }); st.caps = []; st.caption(['*산책*은', '못 참지'], { y: 330, px: 104, now: 1 }); me = D('sketch'); Object.assign(me, { on: true, pop: 1 });
      const L = rest.slice(); L.splice(23, 0, me); let i = 0; lane.forEach(([y, n], r) => { const gap = 1250 / n; for (let j = 0; j < n; j++, i++) { const d = L[i]; if (!d) return; d.run(null); d.emo = null; d.still = false; Object.assign(d, { x: -190 + j * gap + (r % 2) * gap * 0.45, y, face: 1, z: 0, rot: 0 }); walk.push(d); } });
      SZ.run(null); SZ.on = false; st.tag(me, '자리', 2.0);
    });
    st.onTick = (dt) => { if (!walk.length) return; const beat = 0.4441, ph = (st.t - T2) / beat; st.bgx = Math.min(250, (st.t - T2) * 120); walk.forEach((d) => { d.x += 165 * dt * (0.7 + 0.4 * d.g); d.cut = 'w' + (Math.floor(ph * 6) % 6); d.mv = 2; d.ph = ph % 1; }); };
    for (let i = 0; i < 9; i++) S(T2 + i * 0.222, () => st.snd('patter', { v: 0.22, d: 0.16 }));
    S(T2 + 0.95, () => { SZ.on = true; Object.assign(SZ, { x: -120, y: 1690, face: 1 }); SZ.run(A.go(SZ, 1250, 1690, { run: true, sp: 760, end: null })); st.tag(SZ, '방금 일어남', 1.2); });
    // 끝 — 단체 사진, 한 자리 비움
    const T3 = T2 + 2.1;
    S(T3, () => { walk.length = 0; st.bgx = 0; st.flash = 0.8; st.uncap(); st.tags = []; st.camTo({ x: 540, y: 1000, z: 1.04 }); const K = st.klass(); st.sitDown(K); st.snd('thud', { v: 0.6 }); st.endCard({ x: 540, y: 1590 }); st.names(K.map((q) => q.d)); });
    S(T3 + 1.0, () => st.klass().forEach((q, i) => st.after(i * 0.02, () => q.d.hop(300))));
  }

  // ══ 게임 — "산책"일 때만 ══
  // 견종마다 "산책"에 일어나는 시간(초) — 재미로 정한 순서(실제 견종 능력이 아니다). 사람 반응이 가운데쯤 오게 벌려 두었다
  const EAR = {
    bordercollie: [0.27, '“산”에서 벌써 현관 앞이에요'], greyhound: [0.29, '말이 끝나기 전에 문 앞이에요'], corgi: [0.31, '엉덩이가 먼저 대답해요'], sheltie: [0.33, '귀가 안테나예요'], minpin: [0.35, '발소리만 듣고도 알아요'],
    poodle: [0.37, '문장을 통째로 알아들어요'], beagle: [0.385, '간식인 줄 알고 더 빨랐어요'], cocker: [0.4, '귀가 펄럭여서 조금 늦었어요'], schnauzer: [0.415, '수염부터 깨요'], spitz: [0.43, '웃으면서 일어나요'],
    jindo: [0.445, '듣고 나서 한 번 더 확인해요'], maltipoo: [0.46, '꼬리가 먼저 일어나요'], pom: [0.475, '털 정리하고 출발해요'], golden: [0.49, '“산더미”에도 행복했어요'], yorkie: [0.505, '이불 속에서 다 듣고 있었어요'],
    husky: [0.52, '대답부터 하고 일어나요'], chihuahua: [0.54, '떨면서도 제일 신나요'], chihuahua_long: [0.56, '머리 넘기고 출발해요'], bedlington: [0.58, '우아하게 기지개부터 켜요'], bichon: [0.605, '솜사탕은 천천히 부풀어요'],
    dachs: [0.635, '앞발은 출발, 뒷발은 아직이에요'], maltese: [0.67, '안아 주면 간대요'], frenchie: [0.72, '코 고는 소리에 못 들을 뻔했어요'], shiba: [0.8, '들었는데 못 들은 척해요'], shihtzu: [0.98, '아직 자고 있어요']
  };
  const GO = ['갈까?', '가자!', '나갈 사람?', '나가자'], NO = [['산더미', '같은 빨래'], ['산수', '숙제 했어?'], ['산타', '언제 와?'], ['산낙지', '먹을래?'], ['산토끼', '토끼야'], ['산딸기', '따 왔어'], ['산나물', '무쳤어'], ['산들바람', '부네'], ['산꼭대기', '보여?'], ['산호초', '예쁘다'], ['산만하게', '굴지 마'], ['산채비빔밥', '먹자'], ['산채나물', '남았어?'], ['산적', '부쳤어']];
  const FOUL = 0.05, LATE = 1.5;
  // 그날의 낱말 아홉 개 — 날짜가 씨앗이라 모두 같은 낱말·같은 박자. 첫 낱말과 마지막은 산책
  function words(seed) {
    const r = P.rng(seed), mix = (L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
    const g = mix(GO), tricky = mix(NO.filter((x) => x[0][1] === '채')).slice(0, 1), no = mix(tricky.concat(mix(NO.filter((x) => x[0][1] !== '채')).slice(0, 3)));
    let mid; do { mid = mix([1, 1, 1, 0, 0, 0, 0]); } while (/000|111/.test(mid.join('')));
    let gi = 0, ni = 0; return [1].concat(mid, 1).map((k, i) => ({ go: !!k, w: k ? '산책' : no[ni][0], rest: k ? (i === 8 ? '진짜 가자!' : g[gi++ % g.length]) : no[ni++][1], wait: 0.75 + r() * 1.85, lull: 0.5 + r() * 0.5 }));
  }

  function game(ui) {
    const st = ui.st, day = ui.today(), art = ui.myArt(), rec = () => { const v = ui.box.get(); v.walk = Object.assign({ log: {}, best: 0 }, v.walk); return v; };
    const r0 = rec().walk, done = r0.log[day], ID = Object.keys(EAR), say = sayer(st), rest = BEDS.map((q) => st.dog(q[0])), me = art ? st.mine(art) : st.dog('sketch'), tier = (t) => ID.slice().sort((a, b) => Math.abs(EAR[a][0] - t) - Math.abs(EAR[b][0] - t))[0], rank = (t) => 1 + ID.filter((i) => EAR[i][0] < t).length;
    let S = null; st.dustCol = '#fff4dc'; st.shade = 0.85; st.dim = 0.3; pads(st); st.prop('beige', { x: 540, y: 1742, w: 250, under: 60 }); me.name = art ? '우리 개' : '나';
    const every = rest.concat(me), nap = (d, x, y) => { Object.assign(d, { x, y, on: true, pop: 1, face: x < 540 ? 1 : -1 }); d.set('sleep'); d.t = st.rnd() * 6; };
    BEDS.forEach(([id, x, y]) => nap(st.dog(id), x, y)); nap(me, 540, 1706); me.face = 1; st.camTo({ x: 540, y: 1300, z: 1.3 });
    // 시작판 뒤 — 자다가 한 마리씩 귀 쫑긋
    st.co((function* () { while (!S) { yield* A.wait(0.9 + st.rnd()); if (S) return; const d = rest[Math.floor(st.rnd() * 13)]; d.set('lie', 2); yield* A.wait(0.8); if (!S) d.set('sleep', -3); } })());

    const start = ui.sheet(`<h2>산…책!</h2><p class="lead">낮잠 시간이에요. 산책이라는 말이 들릴 때만 벌떡 일어나요.</p>
      <ul class="how"><li><i>1</i>“산…” 하면 모두 고개를 들어요</li><li><i>2</i><span><b>산책</b>이면 바로 화면을 눌러요</span></li><li><i>3</i><span><b>산더미</b>, <b>산수</b>에는 가만히 있어요</span></li></ul>
      <div class="box"><h3>오늘의 낱말 · ${ui.dateText(day)}</h3><p>${done ? `오늘 기록은 ${done[0].toFixed(2)}초, ${ui.esc(P.nick(done[1]))}급이에요. 연습은 마음껏 해도 돼요. 내일은 새 낱말이 와요.` : '모두가 같은 낱말을 같은 박자로 들어요. 기록은 하루에 한 번, 첫 판으로 남아요.'}</p></div>
      <button type="button" class="big">${done ? '연습하기' : '시작'}</button>`);
    start.querySelector('.big').onclick = () => { PlazaSound.unlock(); start.remove(); begin(); }; if (ui.again) { start.remove(); setTimeout(begin, 0); }

    function begin() {
      S = { off: !done, list: words(done ? Math.floor(Math.random() * 1e9) : day * 977 + 31), i: 0, rt: [], foul: 0, mode: 'nap', tok: 0, t0: 0 };
      st.camTo({ x: 540, y: 1092, z: 1.14 }, 0.45); flop(st, every); st.tag(me, '', 1.6); st.snd('tick', { v: 1 }); st.tw(0.2, (k) => { st.dim = 0.3 + 0.06 * k; }); st.after(0.9, round);
    }
    // 낱말이 실제로 화면에 그려진 때를 잰다
    const lead = { k: 0, t0: 0 }; st.over.push((g) => { if (S && S.mode === 'go' && !S.t0) S.t0 = performance.now(); leash(g, 944, lead.k, st.t - lead.t0); });
    function round() {
      const q = S.list[S.i], tok = ++S.tok; S.mode = 'nap'; st.caps = []; st.unlook();
      st.after(q.lull, () => {
        if (S.tok !== tok) return; S.mode = 'wait'; say('산'); st.snd('type', { v: 1 }); up(st, every, S.i === 8 ? 'sit' : 'lie'); st.snd('alert', { v: 0.25, at: 0.08 });
        ['산.', '산..', '산...'].forEach((w, i) => st.after(0.24 + i * 0.14, () => { if (S.tok === tok && S.mode === 'wait') { say(w); st.snd('type', { v: 0.5 }); } }));
        if (q.wait > 1.5) { st.after(1.0, () => { if (S.tok === tok) st.snd('riser', { v: 0.5, d: q.wait - 1 }); }); st.camTo({ x: 540, y: 1130, z: 1.22 }, q.wait, 'lin'); }
        st.after(q.wait, () => { if (S.tok === tok && S.mode === 'wait') reveal(q, tok); });
      });
    }
    function reveal(q, tok) {
      S.mode = q.go ? 'go' : 'no'; S.t0 = 0; S.mine = 0; st.camTo({ x: 540, y: 1092, z: 1.14 }, 0.15, 'out'); st.snd('type', { v: 1 });
      const typed = Array.from(q.w); let shown = 2; say(typed.slice(0, 2).join(''));
      for (let i = 3; i <= typed.length; i++) st.after((i - 2) * 0.09, () => { if (S.tok === tok) say(typed.slice(0, (shown = i)).join('')); });
      st.after(Math.max(0.12, (typed.length - 1) * 0.09), () => { if (S.tok === tok) say(typed.slice(0, shown = typed.length).join(''), q.rest); });
      if (q.go) {
        // 견종마다 제 시간에 벌떡
        S.others = rest.map((d) => { const t = EAR[d.id][0] * (0.9 + st.rnd() * 0.2); st.after(t, () => { if (S.tok !== tok) return; d.say('!', 0.6); d.run(A.loop(d, [['beg', 0.4, 560], ['beg', 0.34, 480], ['bow', 0.3]])); if (d.lat < 0.03) st.snd('bark' + (1 + Math.floor(st.rnd() * 6)), { v: 0.3, pan: st.pan(d.x) }); }); return t; });
        st.after(0.2, () => { st.dim = 0; st.flash = 0.5; st.snd('jingle', { v: 0.8 }); lead.t0 = st.t; st.tw(0.26, (k) => { lead.k = k; }, 'back'); });
        st.after(LATE, () => { if (S.tok === tok && S.mode === 'go') hit(LATE, true); });
      } else st.after(0.5, () => { if (S.tok === tok && S.mode === 'no') { S.mode = 'nap'; flop(st, every); st.tag(me, '안 속음', 0.9); st.after(1.0, next); } });
    }
    function tap() {
      if (!S) return; const now = performance.now();
      if (S.mode === 'go' && S.t0) hit((now - S.t0) / 1000); else if (S.mode === 'wait' || S.mode === 'no') bark(S.mode === 'wait');
    }
    ui.hold((on) => { if (on) tap(); }); ui.key = (c) => { if (c === 'Enter') tap(); };
    function hit(t, late) {
      const tok = S.tok, n = 1 + S.others.filter((x) => x < t).length; S.mode = 'hit'; S.rt.push(t); me.say(late ? '…' : '!', 0.7); st.snd(late ? 'whine1' : 'bark3', { v: 0.6 });
      if (late) { me.set('sleep'); st.tag(me, '꿀잠 중', 1.1); } else { me.run(A.loop(me, [['beg', 0.4, 640], ['beg', 0.34, 520]])); say('산*책*'); st.caption([`*${t.toFixed(2)}초* · ${n}등`], { y: 512, px: 90, keep: 1 }); if (n <= 3) { st.snd('ding', { v: 0.7 }); for (let i = 0; i < 14; i++) st.part('spark', { x: me.x, y: me.y - me.h * 0.6 }); } }
      if (S.i === 8) { st.after(1.2, finish); return; }
      st.after(1.25, () => { if (S.tok !== tok) return; st.caps = []; st.caption(['조금 이따가!'], { y: 372, px: 128, now: 1 }); st.snd('down', { v: 0.6 }); st.tw(0.2, (k) => { st.dim = 0.36 * k; lead.k = 1 - k; }); flop(st, every); st.after(0.95, next); });
    }
    // 헛짖음 — 25마리가 전부 이쪽을 쳐다본다
    function bark(early) {
      const tok = ++S.tok; S.mode = 'nap'; S.foul++; me.run(null).set('stand', 3).hop(420); me.say('!', 0.5); st.snd('bark2', { v: 0.7 }); st.after(0.22, () => { st.look(rest, { x: 540 }, { lag: 0.01, th: 110 }); st.snd('down', { v: 0.7, at: 0.25 }); }); st.tag(me, '헛짖음', 1.3);
      if (early) say('산...', '아직 *산*이에요');
      st.after(0.75, () => { me.set('lie', -3); }); st.after(1.4, () => { if (S.tok !== tok) return; st.unlook(); flop(st, every); if (early) st.after(0.4, round); else next(); });
    }
    function next() { S.i++; round(); }
    const avg = () => (S.rt.length ? S.rt.reduce((a, b) => a + b, 0) / S.rt.length + S.foul * FOUL : 0);
    const walkers = []; st.onTick = (dt) => {
      if (S && S.mode !== 'end') ui.hud(`<div class="chip"><small>평균</small><b>${S.rt.length ? avg().toFixed(2) : '–'}</b>초</div><div class="chip"><small>낱말</small><b>${Math.min(9, S.i + 1)}</b>/9</div><div class="chip" style="text-align:right"><small>헛짖음</small><b>${S.foul}</b>번</div>`);
      if (walkers.length) { const ph = (st.t - S.w0) / 0.42; st.bgx = Math.min(250, (st.t - S.w0) * 110); walkers.forEach((d) => { d.x += 420 * dt * (0.7 + 0.4 * d.g); d.cut = 'w' + (Math.floor(ph * 6) % 6); d.mv = 2; d.ph = ph % 1; }); }
    };

    // 마지막은 진짜 산책 — 일어난 순서대로 줄지어 나간다
    function finish() {
      const T = avg(), id = tier(T), n = rank(T), v = rec(), w = v.walk; S.mode = 'end'; S.res = [T, id, n]; ui.hud(''); w.best = w.best ? Math.min(w.best, T) : T; if (S.off) w.log[day] = S.res; Object.keys(w.log).forEach((k) => { if (+k < day - 40) delete w.log[k]; }); ui.box.set(v);
      const L = ID.map((i) => [EAR[i][0], st.dog(i)]).concat([[T, me]]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      lead.k = 0; st.flash = 0.8; st.dim = 0; st.bg = 'path'; st.items = []; st.tags = []; st.caps = []; st.shade = 1; st.caption(['산책 출발!'], { y: 420, px: 124, now: 1, d: 2 }); st.camTo({ x: 540, y: 1092, z: 1.14 }); st.music(0.3); st.snd('tada', { v: 0.6 }); st.snd('pack1', { v: 0.6 }); S.w0 = st.t;
      const at = (i) => 930 - Math.floor(i / 4) * 235 - (i % 4) * 46, dx = 170 - at(L.indexOf(me));   // 몇 등이든 내가 화면을 가로지르게
      L.forEach((d, i) => { d.run(null); d.emo = null; const lane = i % 4; Object.assign(d, { x: at(i) + dx, y: 985 + lane * 165, face: 1, z: 0, rot: 0 }); walkers.push(d); }); st.tag(me, n + '등', 2.2);
      st.after(2.3, () => {
        walkers.length = 0; st.bgx = 0; st.flash = 0.5; st.tags = []; st.camTo({ x: 540, y: 1300, z: 1.3 }); const R = P.split(26, 7), Q = rest.slice().sort((a, b) => b.size - a.size); Q.splice(22, 0, me); let i = 0;
        R.forEach((m, r) => { for (let j = 0; j < m; j++, i++) { const d = Q[i]; d.run(null); Object.assign(d, { x: 540 + (j - (m - 1) / 2) * 112, y: 938 - (R.length - 1 - r) * 72, face: 1, z: 0, rot: 0 }); d.set('sit', -3); } }); st.snd('thud', { v: 0.5 }); st.tag(me, n + '등', 60); st.after(0.5, () => every.forEach((d) => d.hop(300))); result();
      });
    }
    function result() {
      const [T, id, n] = S.res, w = rec().walk, mon = day - (day + 3) % 7, y = w.log[day - 1], L = ID.concat('me').sort((a, b) => (a === 'me' ? T : EAR[a][0]) - (b === 'me' ? T : EAR[b][0])), at = L.indexOf('me'), a0 = Math.max(0, Math.min(23, at - 1)), near = L.slice(a0, a0 + 3);
      const s = ui.sheet(`<div class="top"><h2>${ui.esc(P.nick(id))}급 <span class="nb">산책 귀</span></h2><b>${T.toFixed(2)}<small>초</small></b></div><p class="lead">26마리 중 ${n}등. ${EAR[id][1]}.${S.foul ? ` 헛짖음 ${S.foul}번(+${(S.foul * FOUL).toFixed(2)}초).` : ''}</p>
        <div class="dogs slim">${near.map((i) => `<div class="d${i === 'me' ? ' me' : ''}" data-f="${i}">${i === 'me' ? '나' : ui.esc(P.nick(i))}<span>${L.indexOf(i) + 1}등 · ${(i === 'me' ? T : EAR[i][0]).toFixed(2)}초</span></div>`).join('')}</div>
        <div class="box"><h3>${S.off ? '이번 주 산책 귀' : '연습 판 · 오늘 기록은 ' + done[0].toFixed(2) + '초'}</h3><div class="week">${['월', '화', '수', '목', '금', '토', '일'].map((t, i) => `<div data-d="${mon + i}"${mon + i === day ? ' class="on"' : ''}>${t}</div>`).join('')}</div><p>${S.off && y ? `어제는 ${y[0].toFixed(2)}초, ${ui.esc(P.nick(y[1]))}급이었어요. ` : ''}<b>내일은 새 낱말이 와요.</b></p></div>${ui.foot(S.off ? '연습하기' : '한 번 더')}`);
      s.querySelectorAll('[data-f]').forEach((e) => { const i = e.dataset.f; if (i === 'me' && art) { const im = new Image(); im.src = art; im.alt = ''; e.prepend(im); } else e.prepend(ui.face(i === 'me' ? 'sketch' : i, 152, 'beg')); });
      s.querySelectorAll('[data-d]').forEach((e) => { const q = w.log[e.dataset.d]; e.append(q ? ui.face(q[1], 80) : ui.el('<i></i>')); });
      ui.wire(s, () => ui.card(card), '왈왈광장-산책귀');
    }
    // 결과 카드 — 다들 자는데 나만(내 등급 견종이) 벌떡
    function card(g) {
      const [t, id, n] = S.res; g.drawImage(P.img(P.bgSrc('room')), 270, 430, 1080, 1206, 0, 0, 1080, 1206); { const v = g.createLinearGradient(0, 0, 0, 520); v.addColorStop(0, 'rgba(255,248,234,.72)'); v.addColorStop(1, 'rgba(255,248,234,0)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 520); }
      T(g, '“산책” 소리에', 540, 108, 76); T(g, `*${t.toFixed(2)}초* 만에 일어났어요`, 540, 206, 84); T(g, `${P.nick(id)}급 산책 귀 · 26마리 중 ${n}등`, 540, 300, 46, { font: P.FT, w: 800, stroke: C.cream, fill: C.wine, lw: 12 });
      const L = rest.filter((d) => d.id !== id).sort((p, q) => q.size - p.size); L.forEach((d, i) => { const r = Math.floor(i / 6), c = d.cuts.sleep, k = (0.72 + r * 0.06) * d.size, x = 540 + (i % 6 - 2.5) * (158 + r * 7) + (r % 2 ? 14 : -14), y = 470 + r * 118; g.fillStyle = 'rgba(48,34,16,.18)'; g.beginPath(); g.ellipse(x, y - 3, c[2] * k * 0.46, 13, 0, 0, 7); g.fill(); g.drawImage(d.img, c[0], c[1], c[2], c[3], x - c[2] * k / 2, y - c[3] * k, c[2] * k, c[3] * k); });
      [[250, 400], [610, 512], [905, 402], [140, 625], [830, 745]].forEach(([x, y], i) => T(g, 'Z', x, y, 34 + (i % 3) * 9, { rot: 0.14 }));
      const d = st.dog(id), c = d.cuts.beg, k = 1.62; g.fillStyle = 'rgba(48,34,16,.24)'; g.beginPath(); g.ellipse(540, 1166, c[2] * k * 0.42, 24, 0, 0, 7); g.fill(); g.drawImage(d.img, c[0], c[1], c[2], c[3], 540 - c[2] * k / 2, 1168 - c[3] * k, c[2] * k, c[3] * k); T(g, '!', 540 + c[2] * k * 0.5 + 34, 900, 150, { fill: '#ff5a3c', stroke: '#fff', rot: 0.12 });
      T(g, '왈왈광장 산…책! ' + ui.dateText(day), 1034, 1160, 30, { align: 'right', font: P.FT, w: 700, stroke: C.cream, fill: C.ink, lw: 8 });
    }
  }

  PlazaPage({ id: 'walk', title: '산…책!', bg: 'room', bgs: ['room', 'path'], props: ['beige', 'mint', 'donut', 'stripe', 'fluffy'], dur: 16.55, story, game });
})();
