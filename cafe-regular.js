/* 멍카페 단골 모드(12/09 가르시아 "멍카페 게임 모드를 두 가지로 만들어서 선택하게 · 단골 모드를 좀 더 고도화 · 러시 모드를 참고해서 디자인과 UI를 비슷하게 ·
   난이도 구성도 새로 · 재미 요소를 단계별로 · 가로 모드도") — 표와 셈만 이 파일 한 곳. 손님 걷기·말풍선·단추·피버·끝 창은 azit.html 가게 모드(?shop=cafe)가 러시와 같은 길로.
   러시(30초 · 머리 위 주문 그림을 보고 빨리)와 달리: 이름표 단 단골이 들어와 처음 온 날은 메뉴를 그림으로 말해 주고, 그날 다시 오면 "늘 먹던 걸로!"만 — 기억해서 내준다.
   외우기만 하면 어려워서(12/09 가르시아 "무조건 암기하려니까 너무 어려운 건 사실") 기다리다 보면 힌트("거품 폭신한 거…") · [수첩](한 판 몇 번 — 지금 자리 손님 메뉴가 잠깐 보임).
   힌트·수첩으로 낸 잔은 점수가 덜하고 '기억' 콤보(→ 단골 파티)에 안 셈. 틀리면 삐져서 메뉴를 보여 주고 조금 더 기다림(그 손님은 만족 안 함).
   단추는 '차례'(자리에서 먼저 기다린 손님)에게 나간다 — 그림이 안 보이는 주문이라 단추로 손님을 고를 수 없어서.
   단계마다 새 재미 하나(STAGES news): 첫 영업 → 단골 파티(꼬리콥터) → 두 마리씩(차례) → 입맛 변덕 → 새 메뉴 아아 → 친구 데려오기 → 닮은꼴(미용한 쌍둥이) → 노트북 단골 닥스 → 산책 모임 → 총출동.
   느긋함 ease(−1~3, 처음 2 — 12/10 첫판 쉽게): 못 깨면 한 칸 올림 — 기다림 12%↑ · 힌트 일찍 · 목표 −1 · 2부터 수첩 +1, 깨면 한 칸 내림.
   단골과 친해짐(♥ 다섯까지): 그날 두 번 넘게 맞히고 틀리거나 놓친 적이 없으면 하나 — 단골 수첩에 쌓임. 산책·보상과 묶지 않는다(러시와 같음).
   저장 walson_cafe_regular { lv, pick, best, stars, ease, plays, book: { id: { met, ok, h } }, seen } — 이 휴대폰만. */
(function () {
  var KEY = 'walson_cafe_regular', MAX = 10;
  // 메뉴 번호는 azit.html SH_MENU와 같음 — 0 개파이 · 1 멍푸치노 · 2 고구마 라떼 · 3 아이스 아메리카노
  var HINT = ['바삭바삭한 거…', '거품 폭신한 거…', '달달 따끈한 거…', '얼음 동동 시원한 거…'];
  // 단골 — 명단 차례가 처음 오는 단계 차례(STAGES n). 같은 메뉴가 둘씩 있는 건 일부러(견종 말고 이름·얼굴로 기억하게) · twin = 닮은꼴(미용한 쌍둥이)
  var ROSTER = [
    { id: 'choco', nm: '초코', b: 'poodle', bn: '푸들', m: 1, col: '#7a4b2c', hi: '초코예요!' },
    { id: 'bori', nm: '보리', b: 'shiba', bn: '시바', m: 2, col: '#c2662d', hi: '보리 왔어!' },
    { id: 'hodu', nm: '호두', b: 'corgi', bn: '코기', m: 0, col: '#b8901f', hi: '호두다멍!' },
    { id: 'kong', nm: '콩이', b: 'maltese', bn: '말티즈', m: 1, col: '#a3466a', hi: '콩이예요~' },
    { id: 'gamja', nm: '감자', b: 'beagle', bn: '비글', m: 2, col: '#2f7d55', hi: '감자 등장!' },
    { id: 'tori', nm: '토리', b: 'pom', bn: '포메', m: 3, col: '#2f6f9a', hi: '토리예요!' },
    { id: 'somi', nm: '솜이', b: 'maltese_long', bn: '장모 말티즈', m: 0, col: '#8a6fb0', hi: '솜이예요~', twin: 'kong' },
    { id: 'mong', nm: '몽실', b: 'poodle_pompom', bn: '폼폼 푸들', m: 2, col: '#b0453b', hi: '몽실이 왔어요!', twin: 'choco' },
    { id: 'nuri', nm: '누리', b: 'jindo', bn: '진돗개', m: 3, col: '#3f7a78', hi: '누리다!' },
    { id: 'mango', nm: '망고', b: 'frenchie', bn: '프렌치불독', m: 0, col: '#d17a22', hi: '망고 왔다멍!' }
  ];
  // 노트북 단골(8단계 — 12/07 가르시아 카페 타이쿤 "단골이 자주 와서 컴퓨터만 하다 가는 개") — 가운데 자리를 차지하고 리필만 세 번, 안 지침
  var LAP = { id: 'lap', nm: '닥스', b: 'dachs', bn: '닥스훈트', m: 1, col: '#6e6054', hi: '노트북 닥스예요', lap: 3 };
  // 단계 — n 단골 수 · menu 메뉴 수 · conc 한 번에 자리에 오는 수 · visits 손님 수 · pat 기다림(ms) · hint 힌트가 뜨는 때(기다림 비율) · peek 수첩 횟수 ·
  //   fever 단골 파티까지 '기억' 콤보(0 = 없음) · change 입맛 변덕 · friend 친구 · group 산책 모임 · lap 노트북 닥스 · goal 만족 손님 · lostOk 놓친 손님 한도
  //   news = 그 단계에 새로 생긴 일(처음 카드 소개 · b 얼굴 견종 또는 ic 아이콘) · s3 = 별 셋 조건 [이름, 셈]
  var STAGES = [
    { n: 3, menu: 3, conc: 1, visits: 8, pat: 9500, hint: 0.42, peek: 3, fever: 0, goal: 6, lostOk: 2,
      news: { t: '첫 영업', d: '다시 오면 "늘 먹던 걸로!" — 이름표 보고 기억해서 내줘요. 깜빡하면 힌트·수첩', b: 'poodle' },
      s3: ['수첩 안 보기', function (g) { return g.peeks === 0; }] },
    { n: 4, menu: 3, conc: 1, visits: 10, pat: 9000, hint: 0.44, peek: 3, fever: 4, goal: 7, lostOk: 2,
      news: { t: '단골 파티', d: '기억으로 네 번 내리 맞히면 [단골 파티] — 꼬리콥터가 대신 내줘요', ic: 'copter' },
      s3: ['단골 파티 열기', function (g) { return g.fevers > 0; }] },
    { n: 5, menu: 3, conc: 2, visits: 11, pat: 9000, hint: 0.46, peek: 2, fever: 5, goal: 8, lostOk: 2,
      news: { t: '두 마리씩', d: '먼저 온 손님부터 — 초록 테 [차례] 손님에게 나가요', b: 'beagle' },
      s3: ['기억 콤보 5', function (g) { return g.maxMem >= 5; }] },
    { n: 5, menu: 3, conc: 2, visits: 12, pat: 8600, hint: 0.48, peek: 2, fever: 5, change: 1, goal: 9, lostOk: 2,
      news: { t: '입맛 변덕', d: '"오늘은 이거로!" 메뉴를 바꾸는 단골이 있어요 — 바뀐 메뉴를 기억해요', b: 'corgi' },
      s3: ['바뀐 주문 맞히기', function (g) { return g.chgN > 0 && g.chgOk >= g.chgN; }] },
    { n: 6, menu: 4, conc: 2, visits: 12, pat: 8600, hint: 0.5, peek: 2, fever: 5, change: 1, goal: 9, lostOk: 2,
      news: { t: '새 메뉴 아아', d: '아이스 아메리카노 단골 토리가 와요 — 메뉴가 넷', b: 'pom' },
      s3: ['기억으로 5잔', function (g) { return g.memOk >= 5; }] },   // 다시 오는 방문이 다섯(6 단골 · 12명 · 변덕 하나) — 다 기억으로
    { n: 6, menu: 4, conc: 2, visits: 13, pat: 8200, hint: 0.52, peek: 2, fever: 6, change: 1, friend: 2, goal: 10, lostOk: 2,
      news: { t: '친구 데려오기', d: '"초코랑 같은 걸로!" — 친구가 따라온 단골의 메뉴를 떠올려요', b: 'golden' },
      s3: ['친구 주문 다 맞히기', function (g) { return g.frN > 0 && g.frOk >= g.frN; }] },
    { n: 7, menu: 4, conc: 2, visits: 15, pat: 7600, hint: 0.6, peek: 2, fever: 6, change: 2, friend: 1, goal: 11, lostOk: 2, pro: 1,   // 12/11 가르시아 "단골 모드도 7단계부터 어렵게" — 고수 구간: 손님 더 · 기다림 짧게 · 힌트 늦게 · 입맛 변덕 둘
      news: { t: '닮은꼴 손님', d: '콩이와 꼭 닮은 솜이가 와요 — 얼굴보다 이름표를 봐요', b: 'maltese_long' },
      s3: ['닮은꼴 안 헷갈리기', function (g) { return g.twinN > 0 && g.twinBad === 0; }] },
    { n: 7, menu: 4, conc: 2, visits: 16, pat: 7300, hint: 0.64, peek: 2, fever: 6, change: 2, friend: 1, lap: 1, goal: 12, lostOk: 2, pro: 1,
      news: { t: '노트북 단골', d: '닥스가 가운데 자리에서 리필만 시켜요 — 안 지쳐도 차례는 지켜요', b: 'dachs' },
      s3: ['닥스 리필 다 기억', function (g) { return g.lapN > 0 && g.lapMem >= g.lapN; }] },
    { n: 8, menu: 4, conc: 3, visits: 17, pat: 7000, hint: 0.68, peek: 1, fever: 7, change: 2, friend: 1, group: 1, goal: 13, lostOk: 2, pro: 1,
      news: { t: '산책 모임', d: '단골 셋이 한꺼번에 와요 — 세 자리가 꽉 차요', b: 'poodle_pompom' },
      s3: ['모임 손님 다 맞히기', function (g) { return g.grpN > 0 && g.grpOk >= g.grpN; }] },
    { n: 10, menu: 4, conc: 3, visits: 18, pat: 6800, hint: 0.72, peek: 1, fever: 7, change: 2, friend: 1, group: 1, goal: 14, lostOk: 1, top: 1, pro: 1,   // 12/11 끝판(가르시아 "10단계는 깨기 어렵게 · 보상도 배치 소품으로") — 기다림 짧게 · 힌트 더 늦게 · 놓친 손님 1마리까지 · 져도 느긋함 한 칸까지만
      news: { t: '단골 총출동', d: '단골 열 마리가 다 와요 · 힌트는 늦게 · 수첩은 한 번 · 메뉴 단추 자리가 가끔 바뀌어요', b: 'frenchie' },
      s3: ['수첩·힌트 없이 통과', function (g) { return g.peeks === 0 && g.hintOk === 0; }] }
  ];
  // 영업 시작 창(cafe-intro.js)의 혼잣말 두 마디 — 단골 모드용
  var TALKS = [
    ['오늘은 단골들이 오는 날! 다들 뭐 먹더라…?', '초코는 멍푸치노… 보리는… 어, 수첩 어디 뒀지?'],
    ['"늘 먹던 걸로~" 하면 척척 내줘야 진짜 사장이지!', '근데 다들 얼굴이 비슷비슷한데… 이름표 꼭 봐야겠다!'],
    ['단골 얼굴은 다 외웠어. 아마도…', '틀리면 삐진다던데… 꼬리가 벌써 떨려!']
  ];

  function byId(id) { if (id === LAP.id) return LAP; for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].id === id) return ROSTER[i]; return null; }
  function clampLv(lv) { return Math.max(1, Math.min(MAX, lv | 0 || 1)); }
  function regs(lv) { return ROSTER.slice(0, STAGES[clampLv(lv) - 1].n); }
  function faces(lv) { var r = regs(lv).slice(); if (STAGES[clampLv(lv) - 1].lap) r.push(LAP); return r; }
  // 받침이 있으면 a(이랑·이는), 없으면 b(랑·는)
  function josa(w, a, b) { w = String(w || ''); var c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); }
  function stage(lv, e) {   // 느긋함(ease) 반영한 한 단계
    lv = clampLv(lv); var s = STAGES[lv - 1], o = {};
    for (var k in s) o[k] = s[k];
    e = Math.max(-1, Math.min(s.top ? 1 : 3, e | 0));
    o.lv = lv; o.ease = e;
    o.pat = Math.round(s.pat * Math.pow(1.12, e));
    o.hint = Math.max(0.25, s.hint - 0.04 * e);
    o.peek = s.peek + (e >= 2 ? 1 : 0);
    o.goal = Math.max(Math.ceil(s.visits * 0.5), s.goal - e);
    return o;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // 하루 손님 차례 — [{ id, k: first|back|change, fr: 친구 따라옴, grp: 산책 모임 }]
  //   처음 둘은 바로 인사, 나머지 단골은 앞 70%에 고르게 흩어 인사 → 그 사이사이 다시 오는 단골(적게 온 단골부터, 방금 온 단골은 피해서)
  function plan(st) {
    var R = ROSTER.slice(0, st.n), V = st.visits, n = R.length, seq = new Array(V), intro = {}, cnt = {};
    var span = Math.max(n, Math.round(V * 0.7));
    R.forEach(function (r, k) {
      var p = k < 2 ? k : 2 + Math.floor((k - 1) * (span - 2) / Math.max(1, n - 1));
      p = Math.min(V - 1, p); while (seq[p] && p < V - 1) p++;
      seq[p] = { id: r.id, k: 'first' }; intro[r.id] = p; cnt[r.id] = 1;
    });
    var win = st.conc + 1;
    for (var p = 0; p < V; p++) {
      if (seq[p]) continue;
      var near = [];
      for (var q = Math.max(0, p - win); q < p; q++) if (seq[q]) near.push(seq[q].id);
      var can = shuffle(R.filter(function (r) { return intro[r.id] < p; }));
      var c1 = can.filter(function (r) { return near.indexOf(r.id) < 0; });
      if (!c1.length) c1 = can.filter(function (r) { return !seq[p - 1] || seq[p - 1].id !== r.id; });
      if (!c1.length) c1 = can;
      c1.sort(function (a, b) { return cnt[a.id] - cnt[b.id]; });
      seq[p] = { id: c1[0].id, k: 'back' }; cnt[c1[0].id]++;
    }
    function later(p) { for (var q = p + 1; q < V; q++) if (seq[q].id === seq[p].id) return true; return false; }
    function some(arr, k) { return shuffle(arr.slice()).slice(0, k || 0); }
    // 산책 모임 — 반쯤 지나 돌아온 방문 셋을 서로 다른 아는 단골로 묶음
    if (st.group) for (var g0 = Math.round(V * 0.5); g0 <= V - 3; g0++) {
      if (seq[g0].k === 'first' || seq[g0 + 1].k === 'first' || seq[g0 + 2].k === 'first') continue;
      var just = seq.slice(Math.max(0, g0 - win), g0).map(function (v) { return v.id; });   // 방금 온 단골은 빼고(아직 가게에 있을 수 있어서)
      var pool = R.filter(function (r) { return intro[r.id] < g0; }).sort(function (a, b) { return (just.indexOf(a.id) >= 0) - (just.indexOf(b.id) >= 0) || cnt[a.id] - cnt[b.id]; });
      if (pool.length < 3) continue;
      for (var m = 0; m < 3; m++) { cnt[seq[g0 + m].id]--; seq[g0 + m] = { id: pool[m].id, k: 'back', grp: 1 }; cnt[pool[m].id]++; }
      break;
    }
    var backs = [];
    seq.forEach(function (v, p) { if (v.k === 'back' && !v.grp) backs.push(p); });
    // 입맛 변덕 — 그 단골이 그날 또 오는 방문만(바뀐 메뉴를 다음 방문에서 기억), 앞 4분의 1은 빼고.
    //   그런 방문이 모자라면 뒤쪽 돌아온 방문 하나를 같은 단골로 바꿔 '다음 방문'을 만든다(바로 붙지 않게)
    var chg = some(backs.filter(function (p) { return later(p) && p >= V * 0.25; }), st.change);
    for (var cp = Math.ceil(V * 0.25); chg.length < (st.change || 0) && cp < V - 2; cp++) {
      if (backs.indexOf(cp) < 0 || chg.indexOf(cp) >= 0) continue;
      var id0 = seq[cp].id;
      for (var cq = cp + 2; cq < V; cq++) {
        var w = seq[cq];
        if (w.k !== 'back' || w.grp || (seq[cq - 1] && seq[cq - 1].id === id0) || (seq[cq + 1] && seq[cq + 1].id === id0)) continue;
        cnt[w.id]--; seq[cq] = { id: id0, k: 'back' }; cnt[id0]++; chg.push(cp); break;
      }
    }
    chg.forEach(function (p) { seq[p].k = 'change'; });
    // 친구 데려오기 — 돌아온 방문에 친구가 따라옴(친구는 그 단골과 같은 걸로)
    some(backs.filter(function (p) { return seq[p].k === 'back'; }), st.friend).forEach(function (p) { seq[p].fr = 1; });
    return seq;
  }
  function starRules(lv) { return ['통과', '실수 없이', STAGES[clampLv(lv) - 1].s3[0]]; }
  function star3(lv, g) { try { return !!STAGES[clampLv(lv) - 1].s3[1](g); } catch (e) { return false; } }
  function title(g) {   // 결과 카드 칭호
    var gn = (g.gained || []).length;
    if (g.fevers) return ['파티 호스트 사장', g.party && g.party.ok ? '파티에서 ' + g.party.ok + '잔을 기억으로 냈다' : '단골들과 단체 사진을 찍었다'];
    if (g.memOk >= 8 && !g.wrong) return ['기억력 천재 사장', '기억으로 ' + g.memOk + '잔, 하나도 안 틀렸다'];
    if (gn >= 3) return ['단골 부자 사장', '오늘 단골 ' + gn + '마리와 친해졌다'];   // 12/11 가르시아 "사랑방 사장은 진부해"
    if (g.peeks >= 3) return ['수첩 들고 일하는 사장', '적는 게 기억하는 거야'];
    if (g.wrong >= 4) return ['헷갈리는 사장', '초코가 뭐 먹더라…?'];
    if (g.lost >= 3) return ['손님 기다리게 한 사장', g.lost + '마리가 그냥 갔다'];
    return ['단골 챙기는 사장', '내일도 늘 먹던 걸로'];
  }
  function load() {
    var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { o = {}; }
    o.lv = clampLv(o.lv); o.pick = Math.min(o.lv, clampLv(o.pick || o.lv)); o.best = o.best || {}; o.stars = o.stars || {}; o.book = o.book || {}; o.seen = o.seen || {};
    if (o.ease == null) o.ease = 2;   // 처음은 느긋하게(12/10 가르시아 "첫판이 적응하기 쉽게")
    return o;
  }
  function store(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 이번 판만 */ } }

  window.WalsonCafeRegular = {
    MAX: MAX, HINT: HINT, ROSTER: ROSTER, LAP: LAP, STAGES: STAGES,
    byId: byId, regs: regs, faces: faces, stage: stage, plan: plan, josa: josa,
    starRules: starRules, star3: star3, title: title, load: load, store: store,
    talk: function () {   // 12/12 — cafe-talk.js reg 줄에서(없거나 깨지면 위 TALKS)
      var T = window.WALSON_CAFE_TALK, a = [];
      if (T && T.reg && T.reg.length) T.reg.forEach(function (r) { if (r && r.a && r.b) a.push([String(r.a), String(r.b)]); });
      if (!a.length) a = TALKS;
      return a[Math.floor(Math.random() * a.length)].slice();
    }
  };
})();
