// [산책] 탭 하늘(12/12 가르시아 "시안 수정되면 산책 탭에 배포" — 시안 walk-home-sian.html을 들임).
// 탭 화면 전체가 지금 시각 하늘 + 이 달 별자리, 우리 개는 옆모습 그림자(앉아 있다 일어나 고개 들어 아우), 반투명 판에 이번 주 요일 + [산책 나가기]·[다녀왔어요],
// 나머지(이 달 달력·한 달 카드·알림·접는 칸)는 아래 서랍 "O월 기록". 숫자·버튼·이번 주는 index.html이 그린 것을 그대로 읽어 씀(규칙은 거기 한 곳).
// 별자리 완성 숫자는 앱 규칙대로 걸은 날(walk-stars.js DAYS 8일 — 12/12 가르시아 "앱 규칙 반영해"). 날씨 칸은 자료 출처를 정할 때까지 넣지 않음.
// 위치는 읽지도 보내지도 않음(이 휴대폰 산책 기록만).
(function run() {
  var S = window.WalsonStars, wrap = document.querySelector('.wrap'), who = document.querySelector('.who');
  function unwait() { document.documentElement.classList.remove('wsh-wait'); }   // 12/21 예전 화면 가림막 걷기(index.html 머리)
  if (!S || !wrap || !who || /[?&]wsh=0\b/.test(location.search)) { unwait(); return; }
  // 12/20 가르시아 "모양 버그도 고쳐줘": 이 달 별자리 모양을 아직 안 쟀으면(그 달 처음 연 때) 재고 나서 그림 — 늦어도 1.5초면 그냥 그림
  if (!run.waited && S.shapeFin && S.shapeReady && !S.shapeFin(S.dogId(), null)) {
    run.waited = 1; var go = function () { if (go.d) return; go.d = 1; run(); };
    S.shapeReady(S.dogId(), null).then(go, go); setTimeout(go, 1500); return;
  }
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var now = new Date(), mo = now.getMonth();
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  var today = now.getFullYear() + '-' + pad2(mo + 1) + '-' + pad2(now.getDate());

  // ── 시간대 하늘(day-sky.js SKY·BRIGHT와 같은 값) — 해 뜨고 지는 시각은 달마다 어림(서울) ──
  var SKY = {
    dawn: { top: [143, 166, 214], bot: [243, 195, 164], dark: false, hill: ['#8fa98a', '#6f8d72'], star: .55 },
    day: { top: [95, 155, 224], bot: [207, 228, 247], dark: false, hill: ['#9cc485', '#78a868'], star: .45 },
    golden: { top: [127, 143, 208], bot: [245, 194, 126], dark: false, hill: ['#a4ad74', '#7f925f'], star: .55 },
    sunset: { top: [91, 79, 160], bot: [240, 134, 106], dark: false, hill: ['#7d6f80', '#5b5468'], star: .7 },
    dusk: { top: [16, 18, 54], bot: [80, 58, 118], dark: true, hill: ['#2f3456', '#22263f'], star: .9 },
    night: { top: [6, 8, 26], bot: [24, 28, 66], dark: true, hill: ['#1d2442', '#141a32'], star: 1 }
  };
  var RISE = [465, 440, 405, 365, 330, 310, 320, 345, 370, 395, 425, 450], SET = [1050, 1085, 1110, 1135, 1160, 1185, 1185, 1160, 1115, 1070, 1035, 1035];
  function phaseNow() {
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), rise = RISE[d.getMonth()], set = SET[d.getMonth()];
    if (m < rise - 40 || m > set + 70) return 'night';
    if (m < rise + 50) return 'dawn';
    if (m > set + 15) return 'dusk';
    if (m > set - 30) return 'sunset';
    if (m > set - 100) return 'golden';
    return 'day';
  }
  var ph = (location.search.match(/[?&]sky=(dawn|day|golden|sunset|dusk|night)\b/) || [])[1] || phaseNow();
  // 12/14 가르시아 "산책탭으로 해줘"(시안 walk-scene-sian.html) — 야외 풍경: 도심 인도 그림(낮·흐림·해 질 녘·밤) + 뒤에서 본 우리 개 선 그림이 길 쪽으로 킁킁.
  //   별자리는 그림 위쪽 하늘에 작게. 그림 네 장뿐이라 시간대는 셋으로 모음(해 뜰 무렵·낮·노을 전 = 낮, 해 질 녘·어스름 = 해 질 녘, 밤), 흐림·비·눈은 받아 둔 날씨로 낮에만.
  //   ?scene=0이면 12/12 하늘 화면 그대로.
  var SCENE = !/[?&]scene=0\b/.test(location.search);
  var SCENE_LIFT = 1.15;   // 12/15 세로 휴대폰 풍경 그림을 아래 기준으로 이만큼 키움(길·건물이 위로, 하늘은 좁아짐)
  var CLOUD = (function () { try { var q = location.search.match(/[?&]cloud=([01])\b/); if (q) sessionStorage.setItem('walson_scene_cloud', q[1]); return SCENE && sessionStorage.getItem('walson_scene_cloud') !== '0'; } catch (e) { return false; } })();
  // 12/14 가르시아 "별자리 온오프로 하고 하늘에 지금의 1/3 크기로" — 풍경 하늘에 작은 별자리, 오른쪽 위 [별자리] 단추로 켜고 끔(이 휴대폰 walson_scene_con, 처음은 켬)
  var CON_ON = true; try { CON_ON = localStorage.getItem('walson_scene_con') !== '0'; } catch (e) { /* 켬 */ }
  var CALM = SCENE;   // 12/14 가르시아 "별자리는 희미하게 · 너무 반짝거리는 거 별로" — 풍경에선 별자리를 옅게, 반짝임·빛살·흐르는 빛·숨쉬기·별무리 없이 가만히
  // 12/16 가르시아 "시간대와 날씨는 구분 — 밤낮·새벽·맑음 · 비·눈도 표현 · 밤비는 다를 수 있어": 시간대 넷(새벽·낮·저녁·밤) × 날씨 넷(맑음·흐림·비·눈) — 아래 sceneLook
  if (SCENE) ph = ph === 'night' ? 'night' : ph === 'dawn' ? 'dawn' : (ph === 'sunset' || ph === 'dusk') ? 'dusk' : 'day';
  var sk = SKY[ph];

  // ── 이 달 별 ──
  var m = S.month(null), dog = S.dogId(), P = S.shapePoints(dog, m.ym), EDGES = S.shapeEdges(dog, m.ym), PATHS = S.shapePaths ? S.shapePaths(dog, m.ym) : null, st = m.stars.length, days = m.days;
  var walkedToday = (window.WalsonStore ? WalsonStore.walks() : []).some(function (w) { return w && w.date === today; });
  var DEPTH = [0, 2, 4, 9, 9, 3, 3, 9, 9, 4, 2, 0, -8, -5, -5];
  var bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  P.forEach(function (p) { bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); by0 = Math.min(by0, p.y); by1 = Math.max(by1, p.y); });
  // 12/12 가르시아 별자리 다듬기("7까지 해줘") —
  //   ① 채울 자리는 늘 보임(빈 고리·점선·흐린 그림) ② 걸은 날 하나 = 큰 별 하나(하루 두 점 중 둘째는 작은 이음 별) — 위 숫자와 보이는 큰 별 수가 같게
  //   ③ 별자리 그림(icons/walk-home/fig — 견종 도트 머리에서 뽑은 선 그림, _dev/constellation-figure.py)을 흐리게 깔아 개로 읽히게
  //   ④ 8일 완성 = 그림이 밝아지고 이름표, 그 뒤 더 걸은 날도 별 하나씩(별자리 둘레) · 15일 금빛 · 25일 은하수
  //   ⑤ 별 크기 = 걸은 분, 색 = 시간대(walk-stars.js todOf), 가장 최근 별은 숨 쉬듯 ⑥ 지난달 별자리 줄 ⑦ 완성되면 우리 개가 별자리를 보고 아우 → 별자리가 답함
  var DAYS = S.DAYS || 8, GOAL = m.goal || S.GOAL || 15, full = !!m.full, borum = !!m.borum, galaxy = !!m.milky;
  function dayOfJ(j) { return Math.floor(j * DAYS / GOAL); }
  var MAJOR = P.map(function (p, j) { return j === 0 || dayOfJ(j) !== dayOfJ(j - 1); });
  var EXTRA = [], NEAR = [], seenD = {};
  m.over.forEach(function (o) {
    if (o.near != null) { NEAR.push(o); return; }
    if (seenD[o.date]) return; seenD[o.date] = 1; EXTRA.push(o);   // 9일째부터 걸은 날 — 날마다 별 하나
  });
  var cxP = (bx0 + bx1) / 2, cyP = (by0 + by1) / 2, ex0 = bx0, ex1 = bx1, ey0 = by0, ey1 = by1;
  var ITEMS = [];
  m.stars.forEach(function (s0, j) { if (j < GOAL) ITEMS.push({ j: j, s: s0, kind: MAJOR[j] ? 'major' : 'minor' }); });
  EXTRA.forEach(function (o, k) {   // 별자리 둘레 — 황금각으로 흩어 겹치지 않게
    var an = -Math.PI * .5 + k * 2.39996 + .7, rr = 1.12 + .2 * ((k * 7) % 5) / 4;
    var it = { s: o, kind: 'extra', x: cxP + Math.cos(an) * (bx1 - bx0) * .5 * rr, y: cyP + Math.sin(an) * (by1 - by0) * .5 * rr, z: ((k * 3) % 5 - 2) * 4 };
    ITEMS.push(it); ex0 = Math.min(ex0, it.x); ex1 = Math.max(ex1, it.x); ey0 = Math.min(ey0, it.y); ey1 = Math.max(ey1, it.y);
  });
  var LATEST = -1, latestD = '';
  ITEMS.forEach(function (it, k) { if (it.kind !== 'minor' && it.s && it.s.date > latestD) { latestD = it.s.date; LATEST = k; } });
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }   // 저장된 글을 화면 코드에 넣을 때(12/23 보안 점검)
  var NAME = (S.dogName && S.dogName()) || '', STAR_NAME = NAME ? NAME + '자리' : '우리 개 별자리';
  // 12/16 가르시아 "배경 그림은 좀 더 연하게": 별자리 뒤 그림을 FIG_DIM만큼 옅게(열두 달 그림자는 같은 날 "산책탭이 아니라 별자리 탭에" — sky.html로)
  var FIG_DIM = .5;
  // 12/30 시안(refine-sian.html '다듬음') 안에서만 — 밝은 하늘 별자리를 성글게. 가르시아 "낮에는 하늘에 이렇게만 표시하자(우리 개 얼굴 옅은 선) 별 무리가 박히니까 징그러워보여" ·
  //   "아예 빼기보다 별들이 징그럽게 박혀있는 느낌이 안들게". 12/30 앱에 넣음
  var SPARSE = SCENE;
  function star4(g, x, y, r, col) {   // 빛무리 없는 작은 네 갈래 별
    g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill();
  }
  // 옅은 선(완성한 달은 우리 개 그림, 그 전엔 켜진 별을 이은 줄) + 서로 멀찍이 떨어진 별 몇 개만. 빈 고리·이음 점·같은 날 둘째 별·둘레 별은 안 그림
  function sparseSky(g, Q, QL, lit) {
    if (!full) { g.save(); g.strokeStyle = 'rgba(28,46,106,.55)'; g.lineWidth = 1.1; g.lineCap = g.lineJoin = 'round';
      EDGES.forEach(function (e, i) { if (!(lit[e[0]] && lit[e[1]])) return; if (S.strokePoly) S.strokePoly(g, QL[i], 1); else { g.beginPath(); QL[i].forEach(function (q, k) { k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.stroke(); } }); g.restore(); }
    var X = Q.map(function (q) { return q.x; }), Y = Q.map(function (q) { return q.y; }), x0 = Math.min.apply(0, X), x1 = Math.max.apply(0, X), y0 = Math.min.apply(0, Y), y1 = Math.max.apply(0, Y);
    var gold = function (a) { return 'rgba(214,150,24,' + a + ')'; };
    if (full) {   // 완성한 달 — 얼굴은 비워 두고 둘레에 셋만, 멀찍이
      var hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      [[1.55, -.75, 5.5, 1], [-1.75, -.2, 4, .8], [1.8, .7, 3.4, .7]].forEach(function (o) { star4(g, mx + hw * o[0], my + hh * o[1], o[2], gold(o[3])); });
      return;
    }
    // 채우는 중 — 켜진 큰 별 가운데 가장 최근 것부터, 서로 22픽셀 넘게 떨어진 것 넷까지. 하나도 없으면 첫 자리에 작은 별 하나만 옅게
    var put = [], list = ITEMS.filter(function (it) { return it.kind === 'major' && lit[it.j]; }).sort(function (p, q) { var c = (p.s || {}).date || '', d = (q.s || {}).date || ''; return c < d ? 1 : c > d ? -1 : 0; });
    list.forEach(function (it) { if (put.length < 4 && put.every(function (o) { return Math.hypot(o.x - it.q.x, o.y - it.q.y) >= 22; })) put.push(it.q); });
    put.forEach(function (q, i) { star4(g, q.x, q.y, i ? 4 : 5.5, gold(i ? .8 : 1)); });
    if (!put.length && Q[0]) star4(g, Q[0].x, Q[0].y, 4.5, 'rgba(28,46,106,.4)');
  }
  var FIG = new Image(), FIG_S = 6; FIG.onload = function () { FIG_INK = null; kick(); };
  // 12/25 렉 — 그림은 완성한 달에만 보이니(12/23) 완성 전엔 만들지 않음: 열 때마다 별자리 모양을 다시 재느라 느린 폰이 1초쯤 멈췄음
  //   완성한 달은 한 번 만든 그림을 이 탭 세션 동안 다시 씀(그림·달이 바뀌면 새로)
  if (full && S.figUrl) (function () {
    var art = ''; try { art = (JSON.parse(localStorage.getItem('walson_dog_art') || 'null') || {}).at || ''; } catch (e) {}
    var k = [dog, m.ym, art].join('|'), old = null; try { old = JSON.parse(sessionStorage.getItem('walson_wsh_fig') || 'null'); } catch (e) {}
    if (old && old.k === k && old.u) { FIG.src = old.u; return; }
    S.figUrl(dog, m.ym).then(function (u) { if (!u) return; FIG.src = u; try { sessionStorage.setItem('walson_wsh_fig', JSON.stringify({ k: k, u: u })); } catch (e) { /* 다음에 다시 만듦 */ } });
  })(); else if (full) FIG.src = 'icons/walk-home/fig/' + dog + '.png?v=1';
  // 12/13 온몸 옆모습 별자리(dog-constellation.js): 빛 번짐까지 구운 윤곽 — 별이 켜질수록 밝아지고 완성하면 환하게(시안 dog-constellation-sian.html)
  var NEWFIG = !!(S.shapeNew && S.shapeNew(dog, m.ym));
  var REVEAL = false;   // 별자리를 처음 완성한 걸 보는 순간 — 그 달 한 번
  if (full) try { REVEAL = localStorage.getItem('walson_wsh_full') !== m.ym; localStorage.setItem('walson_wsh_full', m.ym); } catch (e) { REVEAL = false; }
  var LINE_N = P.filter(function (p) { return p.outline; }).length;

  // ── 모양 ──
  var ink = sk.dark ? '#f3ecd9' : '#1d2440', glass = sk.dark ? 'rgba(20,24,60,.42)' : 'rgba(255,255,255,.55)', glassB = sk.dark ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.7)';
  var css = document.createElement('style');
  css.textContent =
    // 12/13 가르시아 "12월 기록 글씨가 위로 밀려 위아래로 조금 스크롤" — body 위 여백(18px)만큼 하늘이 내려가 아래 '12월 기록'이 버튼 판에 붙고 화면이 넘쳤다: 위 여백 0, 탭 화면은 스크롤 없이(서랍은 제 안에서 스크롤)
    'body.wsh-on{padding-top:0 !important;padding-bottom:0 !important;background:rgb(' + sk.bot + ');}' +
    'html.wsh-lock,html.wsh-lock body{overflow:hidden;overscroll-behavior:none;}' +
    'body.wsh-on #today,body.wsh-on #summary .skyhome{display:none !important;}' +
    '.wsh{position:relative;height:100vh;height:100dvh;min-height:480px;overflow:hidden;color:' + ink + ';--glass:' + glass + ';--glassB:' + glassB + ';-webkit-tap-highlight-color:transparent;}' +
    '.wsh > canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;}' +
    '.wsh .who{position:absolute;left:0;right:0;top:0;margin:0 !important;padding:calc(18px + env(safe-area-inset-top, 0px)) 18px 0 !important;background:none !important;border:0 !important;box-shadow:none !important;display:flex;align-items:center;justify-content:space-between;z-index:2;}' +
    '.wsh .who .who-h{color:' + ink + ' !important;margin:0;}' +
    '.wsh .who .gear{color:' + ink + ' !important;background:none !important;border:0 !important;box-shadow:none !important;}' +
    '.wsh-bal{position:absolute;left:12px;top:calc(60px + env(safe-area-inset-top, 0px));z-index:2;padding:6px;border:0;background:none;font:inherit;cursor:pointer;color:inherit;display:flex;align-items:baseline;gap:6px;font-variant-numeric:tabular-nums;}' +
    '.wsh-bal i{font-style:normal;font-size:18px;color:#ffd66e;text-shadow:0 0 8px rgba(255,214,110,.8);}' +
    '.wsh-bal b{font-size:30px;font-weight:800;line-height:1;letter-spacing:-.02em;}' +
    '.wsh-bal span{font-size:16px;font-weight:600;opacity:.7;}' +
    // 12/28 산책 화면 비평 4번 — 노을·새벽 하늘에서 머리 글씨가 묻히던 것: 노을은 위쪽 하늘과 유리 판을 조금 어둡게, 새벽은 조금 밝게
    (ph === 'dusk' ? '.wsh .who::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(300px + env(safe-area-inset-top, 0px));z-index:-1;pointer-events:none;background:linear-gradient(rgba(52,30,82,.68),rgba(52,30,82,.62) 26%,rgba(52,30,82,.42) 48%,rgba(52,30,82,.16) 74%,rgba(52,30,82,0));}.wsh-bal span{opacity:1;}.wsh{--glass:rgba(44,24,50,.68) !important;}html.tb-night.wsh-lock #wtb{--tb-glass:rgba(44,24,50,.68);--tb-soft:rgba(243,236,217,.92);}'
      : ph === 'dawn' ? '.wsh .who::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(260px + env(safe-area-inset-top, 0px));z-index:-1;pointer-events:none;background:linear-gradient(rgba(255,250,244,.42),rgba(255,250,244,.36) 32%,rgba(255,250,244,.2) 58%,rgba(255,250,244,.06) 82%,rgba(255,250,244,0));}.wsh-bal span{opacity:1;}' : '') +
    '.wsh-paw{position:absolute;left:12px;top:calc(102px + env(safe-area-inset-top, 0px));z-index:2;padding:4px 6px;display:flex;align-items:center;gap:5px;color:inherit;text-decoration:none;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;}' +
    '.wsh-paw svg{width:16px;height:16px;fill:#ffd66e;filter:drop-shadow(0 0 4px rgba(255,214,110,.7));}.wsh-paw span{opacity:.75;}.wsh-paw b{font-size:15px;font-weight:800;}' +
    '.wsh-tip{position:absolute;left:16px;top:calc(108px + env(safe-area-inset-top, 0px));z-index:3;max-width:260px;padding:9px 13px;border-radius:14px;background:var(--glass);border:1px solid var(--glassB);' +
      '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-size:14px;font-weight:700;line-height:1.4;word-break:keep-all;opacity:0;transform:translateY(-4px);transition:opacity .2s,transform .2s;pointer-events:none;}' +
    '.wsh-tip small{display:block;margin-top:2px;font-size:12px;font-weight:500;opacity:.8;}.wsh-tip.on{opacity:1;transform:none;}' +
    '.wsh-wx{position:absolute;right:12px;top:calc(62px + env(safe-area-inset-top, 0px));z-index:2;padding:6px;border:0;background:none;font:inherit;cursor:pointer;color:inherit;display:flex;align-items:center;gap:4px;font-variant-numeric:tabular-nums;}' +
    '.wsh-wx svg{width:15px;height:15px;overflow:visible;}.wsh-wxi{width:26px;height:26px;object-fit:contain;margin:-5px 0;}.wsh-wx b{font-size:15px;font-weight:800;line-height:1;}.wsh-wx span{font-size:11px;font-weight:600;opacity:.7;}' +
    '.wsh-wx[hidden]{display:none;}.wsh-bal::before,.wsh-wx::before{content:"";position:absolute;inset:-4px;}.wsh-reg::before{content:"";position:absolute;inset:-6px;}' +   // 12/28 첫 만남 비평 12번 — 보이는 크기는 그대로, 눌리는 칸만 44 넘게 · 날씨가 없을 땐 빈 단추가 남지 않게
    '.wsh-wx.add{font-size:12px;font-weight:700;opacity:.75;padding:6px 8px;border:1px solid var(--glassB);border-radius:999px;}' +
    '.wsh-wxtip{left:auto;right:14px;top:calc(98px + env(safe-area-inset-top, 0px));max-width:240px;}.wsh-wxtip.on{pointer-events:auto;}.wsh-wxtip button{margin-top:6px;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:12px;font-weight:700;text-decoration:underline;cursor:pointer;}' +
    '.wsh-ask{left:auto;right:14px;top:calc(98px + env(safe-area-inset-top, 0px));max-width:none;}.wsh-ask.on{pointer-events:auto;}' +
    '.wsh-ask div{display:flex;gap:8px;margin-top:8px;}.wsh-ask button{flex:1;padding:7px 12px;white-space:nowrap;border-radius:999px;border:1px solid var(--glassB);background:none;color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer;}.wsh-ask button.go{background:#ffd66e;border-color:#ffd66e;color:#2c2018;}' +
    '.wsh-past{position:absolute;left:12px;z-index:2;display:flex;gap:6px;}' +
    '.wsh-pm{display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 5px 3px;border-radius:12px;background:var(--glass);border:1px solid var(--glassB);color:inherit;font:inherit;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}' +
    '.wsh-pm canvas{width:40px;height:34px;display:block;}.wsh-pm span{font-size:11px;font-weight:700;opacity:.8;line-height:1.1;}' +
    '.wsh-pm.full{border-color:rgba(255,214,120,.55);}.wsh-pm.full span::after{content:" ✦";color:#ffd66e;}' +
    '.wsh-reg{position:absolute;left:50%;top:46%;transform:translateX(-50%);z-index:2;padding:8px 14px;border-radius:999px;background:var(--glass);border:1px solid var(--glassB);color:inherit;font-size:15px;font-weight:700;text-decoration:none;white-space:nowrap;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}' +
    // 12/13 가르시아 폰 화면 "점검해" — 아래 '12월 기록'이 [한 번 더 나가기]에 겹침: 버튼 판만 하늘 판(100dvh) 안에 있어 하늘이 밀리면 같이 밀렸다 — 서랍·탭 막대처럼 화면 아래에 붙임
    '.wsh-q{position:fixed;left:14px;right:14px;bottom:calc(var(--tabbar-h, 72px) + 62px);z-index:2;display:grid;grid-template-columns:1fr 1fr;border-radius:20px;background:var(--glass);border:1px solid var(--glassB);' +
      '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);overflow:hidden;}' +
    '.wsh-wk{grid-column:1/-1;display:grid;grid-template-columns:repeat(7,1fr);padding:12px 8px 8px;border-bottom:1px solid var(--glassB);}' +
    '.wsh-wk div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;font-weight:600;opacity:.85;}' +
    '.wsh-wk div.t{opacity:1;font-weight:800;}' +
    '.wsh-wk svg{width:20px;height:20px;}.wsh-wk .off{width:6px;height:6px;margin:7px;border-radius:50%;background:currentColor;opacity:.35;}' +
    '.wsh-wk .wait{width:16px;height:16px;margin:2px;border-radius:50%;border:1.5px dashed currentColor;opacity:.7;}' +
    '.wsh-q a,.wsh-q button{display:flex;align-items:center;justify-content:center;min-height:62px;padding:0 10px;border:0;background:none;color:inherit;font:inherit;font-size:18px;font-weight:800;text-decoration:none;cursor:pointer;}' +
    '.wsh-q button{font-size:16px;font-weight:700;border-left:1px solid var(--glassB);}' +
    '.wsh-q.solo{grid-template-columns:1fr;}.wsh-q.solo button{display:none;}' +
    // 서랍 — 이 달 달력·한 달 카드·알림·접는 칸(index.html .wrap을 그대로 아래에서 올라오는 판으로)
    'body.wsh-on .wrap.wsh-dr{position:fixed;left:0;right:0;bottom:0;z-index:1000;max-width:none !important;margin:0 !important;max-height:84dvh;overflow-y:auto;overscroll-behavior:contain;' +
      'padding:0 max(14px, calc((100vw - 560px) / 2)) calc(var(--tabbar-h, 72px) + 16px) !important;border-radius:22px 22px 0 0;background:var(--bg);box-shadow:0 -6px 18px rgba(0,0,0,.14);' +
      'transform:translateY(calc(100% - var(--tabbar-h, 72px) - 56px));transition:transform .32s cubic-bezier(.2,.8,.2,1);}' +
    'body.wsh-on .wrap.wsh-dr.open{transform:none;}' +
    'body.wsh-on .wrap.wsh-dr:not(.open){background:none;box-shadow:none;overflow:hidden;}' +
    'body.wsh-on .wrap.wsh-dr:not(.open) > :not(.wsh-grip){visibility:hidden;}' +
    '.wsh-grip{display:flex;align-items:center;justify-content:center;gap:6px;height:46px;width:100%;border:0;background:none;font:inherit;font-size:15px;font-weight:700;color:var(--ink-soft);cursor:pointer;}' +
    'body.wsh-on .wrap.wsh-dr:not(.open) .wsh-grip{color:' + ink + ';opacity:.85;}' +
    '.wsh-grip i{font-style:normal;transition:transform .3s;}.wsh-dr.open .wsh-grip i{transform:rotate(180deg);}' +
    // 접힌 동안은 판째 화면 밖(달력 아이콘으로 엶 — 12/14)
    'body.wsh-on .wrap.wsh-dr:not(.open),body.wsh-on.wsh-scene .wrap.wsh-dr:not(.open){transform:translateY(100%) !important;visibility:hidden;pointer-events:none !important;}' +
    'body.wsh-on .wrap.wsh-dr:not(.open) .wsh-grip{visibility:hidden !important;}' +
    '.wsh .who .wsh-tools{display:flex;align-items:center;gap:4px;}' +
    'body.wsh-on .wn-band{top:calc(64px + env(safe-area-inset-top, 0px));}' +   // 12/14 가르시아 "띠가 아이콘 안 가리게 아래로" — 머리(탭 이름·달력·톱니) 아래로
    // 야외 풍경 — 넓은 화면은 그림을 높이에 맞추고 양옆은 같은 그림을 흐리게(그대로 덮으면 가로에 맞춰 키워 보도블록만 보임)
    '.wsh-bg,.wsh-bgb{position:absolute;inset:0;background-repeat:no-repeat;background-position:center bottom;background-size:cover;pointer-events:none;}' +
    '.wsh-cl{position:absolute;inset:0;overflow:hidden;pointer-events:none;}.wsh-cl canvas{position:absolute;left:0;opacity:.78;animation:wshCl linear infinite;transform:translateY(-50%);}' +
    '@keyframes wshCl{from{transform:translate(-110%,-50%)}to{transform:translate(100vw,-50%)}}' +
    '.wsh.scene:not(.day) .wsh-cl{display:none;}@media (prefers-reduced-motion:reduce){.wsh-cl canvas{animation:none;left:12%;}.wsh-cl canvas.wsh-cl1{left:58%;}}' +
    '.wsh-bgb{display:none;filter:blur(18px) brightness(.9);transform:scale(1.08);}' +
    '@media (min-aspect-ratio:3/5){.wsh-bgb{display:block;}.wsh-bg{background-size:auto 100%;}}' +
    '@media (max-aspect-ratio:9/16){.wsh-bg{background-size:auto ' + (SCENE_LIFT * 100) + '%;}}' +   // 12/15 가르시아 "산책 화면 이미지를 좀 더 위로 — 하늘이 좁아지더라도": 세로 휴대폰은 아래 기준으로 크게(길이 버튼 판 위로)
    '.wsh-dog{position:absolute;left:7vw;z-index:1;width:min(32vw,136px);bottom:calc(var(--tabbar-h, 72px) + 62px + 14px);pointer-events:none;}' +   // 12/14 가르시아 "강아지를 약간 오른쪽으로 · 요일 빼고 그 높이에 다시" — 버튼 판 위로 귀·머리만
    '@media (min-aspect-ratio:3/5){.wsh-dog{left:calc(50% - 30dvh + 4dvh);}}' +
    // 12/14 가르시아 "PC에서 산책탭은 … 위 내용은 모바일처럼 세로 그림 안으로 좁히고 아래 탭만 늘려" — 넓은 화면은 하늘·숫자·별자리·강아지·버튼을
    //   가운데 세로 그림 칸(9:16 — 풍경 그림 1125×2000)에 모으고, 양옆은 흐린 그림이 화면 끝까지. 탭 막대·기록 판은 그대로 넓게
    '@media (min-aspect-ratio:3/5){.wsh{width:56.25vh;width:56.25dvh;margin:0 auto;}.wsh-bgb{position:fixed;}.wsh-dog{left:7%;}' +
      '.wsh-q{left:calc(50% - 28.125dvh + 14px);right:calc(50% - 28.125dvh + 14px);}body.wsh-on .wn-band{width:min(calc(56.25dvh - 24px),460px);}}' +   // 새로 생긴 것 띠도 칸 폭(12/14)
    '.wsh.scene .wsh-wk{display:none;}' +
    // 12/15 오늘 한 줄(충분해요 ✓) — 버튼 판 맨 위. 판이 한 줄만큼 높아지니 그림자 강아지도 같이 올림
    '.wsh-td{grid-column:1/-1;padding:9px 12px;border-bottom:1px solid var(--glassB);text-align:center;font-size:14px;font-weight:700;line-height:1.3;}' +
    '.wsh-td b{font-weight:800;}' +
    // 12/22 목표 고르기 — 줄을 누르면 고르는 창(index.html)
    'body .wsh-q button.wsh-td{display:block;width:100%;min-height:0;margin:0;padding:9px 12px;background:none;border:0;border-bottom:1px solid var(--glassB);border-radius:0 !important;color:inherit;font-family:inherit;font-size:14px;font-weight:700;line-height:1.3;cursor:pointer;}' +
    'body.wsh-scene .wsh-q button.wsh-td{min-height:0;}' +
    '.wsh-td i{font-style:normal;opacity:.7;margin-left:4px;}' +
    'body.wsh-scene.wsh-has-td .wsh-dog{bottom:calc(var(--tabbar-h, 72px) + 10px + 14px + 36px);}' +
    '.wsh-td small{display:block;margin-top:2px;font-size:12px;font-weight:600;opacity:.8;}' +
    'body.wsh-scene.wsh-has-td2 .wsh-dog{bottom:calc(var(--tabbar-h, 72px) + 10px + 14px + 54px);}' +
    // 12/14 가르시아 "12월 기록 … 위로 올려 · 나가기 버튼 위에 달아놔" — 풍경에선 버튼 판을 탭 막대 바로 위로 내리고, 접힌 '12월 기록'은 그 위에
    'body.wsh-scene .wsh-q{bottom:calc(var(--tabbar-h, 72px) + 10px);}' +
    // 12/15 가르시아 "산책 탭 강아지가 버튼에 가려 안 보여 — 위치 올려 줘, 아니면 버튼 높이를 조금 낮춰": 풍경에선 버튼 판을 62 → 52px로 낮추고 강아지는 가슴까지 보이게(faceLift)
    'body.wsh-scene .wsh-q a,body.wsh-scene .wsh-q button{min-height:52px;}' +
    'body.wsh-scene .wsh-dog{bottom:calc(var(--tabbar-h, 72px) + 10px + 14px);}' +
    'body.wsh-on.wsh-scene .wrap.wsh-dr{transform:translateY(calc(100% - var(--tabbar-h, 72px) - 10px - 52px - 40px));}' +
    'body.wsh-on.wsh-scene .wrap.wsh-dr.open{transform:none;}' +
    'body.wsh-on.wsh-scene .wrap.wsh-dr:not(.open){pointer-events:none;}body.wsh-on.wsh-scene .wrap.wsh-dr:not(.open) .wsh-grip{pointer-events:auto;height:40px;text-shadow:0 1px 3px rgba(255,255,255,.6);}' +
    // 들어올 때 버튼 판 뒤에서 스르륵 올라옴(12/14 가르시아 "강아지가 스르륵 올라오는 연출도") — 아래 끝(판 안)에서 잘려 나오고, 다 올라온 뒤 킁킁
    '.wsh-rise{clip-path:inset(-140% -80% 0 -80%);}.wsh-rise > div{transform:translateY(100%);transition:transform 1.1s cubic-bezier(.22,.9,.25,1);}.wsh-dog.up .wsh-rise > div{transform:none;}' +
    '.wsh-dog .wsh-coax{position:absolute;left:62%;bottom:calc(100% - 4px);white-space:nowrap;padding:7px 12px;border-radius:16px 16px 16px 4px;background:var(--glass);border:1px solid var(--glassB);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-size:14px;font-weight:800;color:inherit;opacity:0;transform:translateY(6px) scale(.9);transform-origin:0 100%;transition:opacity .2s,transform .25s cubic-bezier(.3,1.6,.5,1);pointer-events:none;z-index:2;}' +
    '.wsh-dog .wsh-coax.on{opacity:1;transform:none;}' +
    '.wsh-dog.ear .wsh-rise > div{transition:transform .5s cubic-bezier(.3,1.45,.5,1);}' +   // 귀 쫑긋 — 쓱 올라오지 않고 튀어 오름
    '.wsh-dog .wsh-excl{position:absolute;left:58%;top:-8%;font:900 30px/1 WalsonSans,system-ui,sans-serif;color:#a3466a;text-shadow:0 0 6px var(--glass),0 0 2px #fff;animation:wshExcl .9s ease-out both;pointer-events:none;z-index:2;}@keyframes wshExcl{0%{opacity:0;transform:scale(.4)}25%{opacity:1;transform:scale(1.2)}40%{transform:none}80%{opacity:1}100%{opacity:0}}' +
    '.wsh-rise > div{position:relative;}.wsh-dog .wsh-umb{position:absolute;display:none;width:150%;max-width:none;left:-30%;bottom:40%;transform:rotate(-17deg);transform-origin:50% 60%;pointer-events:none;}.wsh.wx-rain .wsh-dog .wsh-umb{display:block;}.wsh.night .wsh-dog .wsh-umb{filter:brightness(.72) saturate(.85);}' +
    '.wsh-dog.duck .wsh-rise > div{transform:translateY(100%);transition-duration:.5s;}' +
    '.wsh-dog.bye .wsh-rise > div{transform:translateY(104%)!important;transition:transform .42s cubic-bezier(.5,-.25,.75,.6)!important;}.wsh-dog.bye .wsh-coax,.wsh-dog.bye .zz,.wsh-dog.bye .huff,.wsh-dog.bye .kk{opacity:0!important;transition:opacity .12s!important;}' +   // 12/30 [나가기] — 우리 개가 버튼 뒤로 쏙
    // 12/14 가르시아 "킁킁거릴 때 코가 짤리는 문제" — 올라오는 연출은 아래 끝만 자르면 됨(overflow:hidden은 기울인 코 끝까지 잘랐다)
    '@media (prefers-reduced-motion:reduce){.wsh-rise > div{transition:none;transform:none;}}' +   // 풍경엔 이번 주 요일 줄 없음(서랍 '12월 기록'엔 그대로)
    '.wsh-dog .wd{display:block;width:100%;height:auto;transform-origin:15% 100%;animation:wshSniff 5s ease-in-out infinite;}' +
    '.wsh-dog .huff{position:absolute;width:30px;height:30px;opacity:0;animation:wshHuff 5s ease-out infinite;}.wsh-dog .huff.h2{animation-delay:.3s;}.wsh-dog .huff.h3{animation-delay:.6s;}' +
    '.wsh-dog .huff path{fill:none;stroke:' + ink + ';stroke-width:2.4;stroke-linecap:round;}' +
    '.wsh-dog .kk{position:absolute;white-space:nowrap;font-size:14px;font-weight:800;color:' + ink + ';letter-spacing:.02em;text-shadow:0 0 6px var(--glass),0 0 2px var(--glass);}' +
    '.wsh-dog .kk span{display:inline-block;opacity:0;animation:wshKk 5s ease-out infinite;}.wsh-dog .once,.wsh-dog .once span{animation-iteration-count:1 !important;}.wsh-dog .kk span:nth-child(2){animation-delay:.3s;}.wsh-dog .kk span:nth-child(3){animation-delay:.6s;}' +
    '.wsh-dog.sil .wd{filter:none !important;}' +
    '.wsh-dog.front:not(.side):not(.lying) .wd{-webkit-mask-image:linear-gradient(#000 70%,transparent 96%);mask-image:linear-gradient(#000 70%,transparent 96%);}' +   // 12/17 반신상 — 자른 아래 끝을 흐리게
    '.wsh-dog.front{width:min(38vw,160px);pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;}.wsh-dog.front .wd{transform-origin:50% 100%;animation:wshPeek 6s ease-in-out infinite;}' +
    '.wsh-dog.front[data-st=wait] .wd{animation:wshTilt 7s ease-in-out infinite;}.wsh-dog.front[data-st=rest] .wd{animation:wshBreath 4.2s ease-in-out infinite;}.wsh-dog.front[data-st=sleep] .wd{animation:wshBreath 5.5s ease-in-out infinite;}' +
    '@keyframes wshTilt{0%,30%,100%{transform:none}40%,62%{transform:rotate(-7deg)}72%{transform:none}}' +
    '@keyframes wshBreath{0%,100%{transform:none}50%{transform:scale(1.025,.985)}}' +
    '.wsh-dog.front.hop .wsh-rise{animation:wshHop .42s ease-out;}.wsh-dog.front.walk .wsh-rise{animation:wshStep .35s ease-in-out 4;}@keyframes wshStep{0%,100%{transform:none}50%{transform:translateY(-5%)}}' +   // 12/14 가르시아 "옆으로 갈 때 조금 더 천천히 걷게" — 1.4초 동안 통통 걸음
    '@keyframes wshHop{0%,100%{transform:none}40%{transform:translateY(-14%)}}' +
    '.wsh-dog.front{left:50%;translate:-50% 0;transition:left 1.4s ease-in-out,translate 1.4s ease-in-out;}.wsh-dog.front.side{left:7vw;translate:0 0;}' +
    '@media (min-aspect-ratio:3/5){.wsh-dog.front.side{left:7%;}}' +
    '.wsh-dog.front.side.r{left:calc(100% - 7vw);translate:-100% 0;}@media (min-aspect-ratio:3/5){.wsh-dog.front.side.r{left:93%;}}' +   // 12/14 가르시아 "한 번 더 누르면 오른쪽으로 가서 반대편을 보고 돌아서게" — 오른쪽 길가에서 뒤집어 왼쪽을 봄
    '.wsh-dog.up.front.side .wsh-rise > div{transform-origin:0 100%;transform:var(--wsh-diag);transition:transform .5s ease;}' +   // 12/14 가르시아 "수평으로 서 있지 말고 사선으로 — 길을 따라서 킁킁" — 머리 쪽이 길 안쪽(먼 쪽)으로 들어가게 비스듬히
    '.wsh-dog.up.front.side.r .wsh-rise > div{transform:translateX(100%) scaleX(-1) var(--wsh-diag);}' +
    '.wsh-dog{--wsh-diag:perspective(520px) rotateY(34deg) rotate(-6deg);}' +   // 12/14 가르시아: 가운데 → "강아지가 덮으면 의미가 없어" → "버튼 중앙으로 · 높이만 조절했으면 됐어" — 가운데에 작게(크기 상한은 frontDraw)
    '.wsh-dog.front.lying,.wsh-dog.front.side{transform:translateY(-38px);transition:transform .3s,left 1.4s ease-in-out,translate 1.4s ease-in-out;}' +
    '.wsh-dog .zz{position:absolute;left:48%;top:-14%;font:800 16px/1 WalsonSans,system-ui,sans-serif;color:#e8ecff;text-shadow:0 0 6px rgba(20,24,60,.6);}' +
    '.wsh-dog .zz span{display:inline-block;opacity:0;animation:wshZz 3.6s ease-out infinite;}.wsh-dog .zz span:nth-child(2){animation-delay:.6s;font-size:19px;}.wsh-dog .zz span:nth-child(3){animation-delay:1.2s;font-size:23px;}' +
    '@keyframes wshZz{0%{opacity:0;transform:translateY(6px)}25%{opacity:.9}80%{opacity:0;transform:translateY(-16px)}100%{opacity:0}}' +
    '@keyframes wshPeek{0%,100%{transform:none}12%{transform:translateY(-4%)}20%{transform:none}46%{transform:rotate(-6deg)}62%{transform:rotate(-6deg)}72%{transform:none}84%{transform:translateY(-3%) rotate(2deg)}90%{transform:none}}' +
    '.wsh.night .wsh-dog .wd{filter:brightness(.74) saturate(.9);}.wsh.dusk .wsh-dog .wd{filter:brightness(.95) sepia(.18);}.wsh.cloudy .wsh-dog .wd{filter:brightness(.95) saturate(.85);}' +
    '@keyframes wshSniff{0%,18%,100%{transform:rotate(0) translateY(0);}3%,9%,15%{transform:rotate(1.8deg) translateY(2px);}6%,12%{transform:rotate(0);}}' +
    '@keyframes wshHuff{0%{opacity:0;transform:translate(0,0);}2%{opacity:.9;}8%{opacity:0;transform:translate(6px,-3px);}100%{opacity:0;}}' +
    '@keyframes wshKk{0%{opacity:0;transform:translateY(4px) scale(.7);}3%{opacity:1;transform:translateY(0) scale(1.1);}5%{transform:scale(1);}26%{opacity:1;}32%,100%{opacity:0;transform:translateY(-4px);}}' +
    '@media (prefers-reduced-motion:reduce){.wsh-dog .wd,.wsh-dog.front .wd,.wsh-dog.front[data-st] .wd,.wsh-dog.front.hop .wsh-rise,.wsh-dog.front.walk .wsh-rise,.wsh-dog .zz span,.wsh-dog .huff,.wsh-dog .kk span{animation:none;}.wsh-dog .huff.h1,.wsh-dog .kk span,.wsh-dog .zz span{opacity:.8;}}' +
    '.wsh.scene .wsh-past{display:none !important;}' +
    '.wsh-con{position:absolute;right:12px;top:calc(102px + env(safe-area-inset-top, 0px));z-index:2;display:flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1px solid var(--glassB);background:var(--glass);color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}' +
    '.wsh-con i{font-style:normal;color:#ffd66e;text-shadow:0 0 6px rgba(255,214,110,.7);}.wsh-con.off{opacity:.7;}.wsh-con.off i{color:inherit;text-shadow:none;opacity:.5;}' +
    'body.wsh-on.wsh-scene{padding-left:0 !important;padding-right:0 !important;}html.wsh-lock:has(body.wsh-scene){scrollbar-gutter:auto !important;}';
  document.head.appendChild(css);
  document.documentElement.classList.add(sk.dark ? 'tb-night' : 'tb-sky', 'wsh-lock');

  // ── 판 짓기 ──
  var hero = document.createElement('section');
  hero.className = 'wsh';
  hero.setAttribute('aria-label', (mo + 1) + '월 별자리');
  var cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  var sceneBg = null, sceneBgb = null, sceneDog = null;
  if (SCENE) {
    hero.classList.add('scene', ph);
    sceneBgb = document.createElement('div'); sceneBgb.className = 'wsh-bgb'; hero.appendChild(sceneBgb);
    sceneBg = document.createElement('div'); sceneBg.className = 'wsh-bg'; hero.appendChild(sceneBg);
    if (CLOUD) hero.appendChild(sceneClouds());
  }
  if (CALM) cv.style.opacity = '.5';   // 풍경 위 별자리는 희미하게
  hero.appendChild(cv);
  // ── 풍경 층(12/15 가르시아 "첫인상 고도화 — 배경이 먼 것부터 숑숑숑 만들어지고 살아 있게") ──
  //   층별로 받은 그림을 _dev/walk-scene-layers2.py가 정리(icons/walk-scene/lay — 하늘·구름·먼 도시·길·건물·덤불·나무·화단, 자리는 lay.json — 아래 layBuild).
  //   다 서 있으면 원래 그림과 같은 모양. 처음 연 휴대폰은 하늘 → 먼 건물부터 송송 → 나무 톡 → 화단 → 가로등·길 끝 빛 → 버튼 한 번 반짝 → 우리 개(약 2.6초),
  //   이 세션 처음 열 때는 짧게(약 1초), 탭을 오갈 땐 그대로. 그 뒤엔 나무·화단이 바람에 살랑, 가로등·길 끝 빛이 은은하게.
  //   움직임은 transform·opacity만, 누르기를 막지 않음(층은 pointer-events 없음). 동작 줄이기면 연출·흔들림 없이 서 있는 그림만.
  //   기본으로 켜짐(?lay=0 끔), ?intro=1 이면 늘 처음처럼, ?intro=0 이면 연출 없이.
  var LAY_V = 7, LAY = null, layBack = null, layFront = null, layName = '', layState = 'off', sceneKind = null;
  // 12/15 가르시아 "숑숑 기본으로 켜고 배포해줘" — 모두에게 켬. ?lay=0이면 이 탭 세션 동안 예전 한 장 그림(?lay=1 다시 켬)
  var LAY_ON = SCENE && (function () { try { var q = location.search.match(/[?&]lay=([01])\b/); if (q) sessionStorage.setItem('walson_lay', q[1]); return sessionStorage.getItem('walson_lay') !== '0'; } catch (e) { return true; } })();
  var introWait = [];   // 연출이 끝나면 부를 것(우리 개 올라오기)
  // 12/23 가르시아 "빼꼼 나오려다 다시 들어갔다가 안내문이 보여 — 나오기 전에 안내문이 보였다가 강아지가 나와야": 새로 생긴 동네 소품이 있으면
  //   안내(townPop)가 끝날 때까지 우리 개를 처음부터 내보내지 않음(townHold). 동네 그림을 못 받아도 9초면 나옴
  var townHold = false;
  function introGate(fn) { if (townHold || layState === 'intro' || layState === 'wait') introWait.push(fn); else fn(); }
  function townFree() { if (!townHold) return; townHold = false; if (layState !== 'intro' && layState !== 'wait') introOpen(); }
  function introOpen() { if (townHold) return; var a = introWait; introWait = []; a.forEach(function (f) { f(); }); }
  var introMode = (function () {
    if (!LAY_ON || REDUCE) return 'none';
    var q = (location.search.match(/[?&]intro=([01])\b/) || [])[1];
    if (q === '1') return 'full'; if (q === '0') return 'none';
    try {
      if (!localStorage.getItem('walson_scene_intro')) return 'full';
      if (!sessionStorage.getItem('walson_scene_seen')) return 'short';
    } catch (e) { return 'none'; }
    return 'none';
  })();
  if (LAY_ON) {
    css.appendChild(document.createTextNode(
      '.wsh-lay{position:absolute;pointer-events:none;transform-origin:56.9% 64.5%;}' +   // 길 끝(소실점) 쪽으로 당겼다 놓음
      '.wsh-lay img{position:absolute;display:block;max-width:none;user-select:none;-webkit-user-drag:none;}' +
      '.wsh-lay .lp{position:absolute;inset:0;width:100%;height:100%;}' +
      '.wsh-lay .st{position:absolute;top:0;overflow:hidden;}' +
      '.wsh-lay .st > i,.wsh-lay .cr > i,.wsh-lay .bd > i{position:absolute;inset:0;display:block;}' +
      '.wsh-lay .trees{position:absolute;inset:0;transform-origin:50% 65%;}' +
      '.wsh-lay .cr,.wsh-lay .bd{position:absolute;}.wsh-lay .cr > i,.wsh-lay .bd > i{overflow:hidden;clip-path:inset(0 0 0 0);}' +   // 12/15 가르시아 "튀어오를 때 위가 잘려" — 자르기는 움직이는 칸 안에서(커져도 같이 커짐)
      '.wsh-lay .gd,.wsh-lay .cl{position:absolute;}.wsh-lay .gd > i,.wsh-lay .cl > i{position:absolute;inset:0;display:block;}.wsh-lay .gd > i{clip-path:inset(0 0 0 0);}' +
      '.wsh-lay .cr > i{transform-origin:50% 100%;}.wsh-lay .bd > i{transform-origin:50% 100%;}' +
      // 빛 — 가로등(해 질 녘·밤), 길 끝
      '.wsh-lay .gl{position:absolute;border-radius:50%;mix-blend-mode:screen;opacity:0;}' +
      '.wsh-lay .gl.lamp{background:radial-gradient(closest-side,rgba(255,226,150,.95),rgba(255,200,110,.45) 40%,rgba(255,190,90,0));}' +
      '.wsh-lay .gl.road{background:radial-gradient(closest-side,rgba(255,236,190,.75),rgba(255,220,160,.25) 45%,rgba(255,220,160,0));}' +
      '.wsh.night .wsh-lay .gl.road{background:radial-gradient(closest-side,rgba(200,210,255,.45),rgba(160,170,240,.15) 45%,rgba(160,170,240,0));}' +
      // 서 있을 때(연출 뒤) — 바람·빛
      '.wsh.lay-idle .wsh-lay .trees{animation:wshWind 5.2s ease-in-out infinite alternate;}' +
      '.wsh.lay-idle .wsh-lay .bd.sw > i{animation:wshBush 4.1s ease-in-out infinite alternate;}' +
      '.wsh.lay-idle .wsh-lay .bd.sw:nth-child(2n) > i{animation-duration:4.9s;animation-delay:-1.7s;}' +
      '.wsh.lay-idle.dusk .wsh-lay .gl.lamp,.wsh.lay-idle.night .wsh-lay .gl.lamp{opacity:.85;animation:wshLamp 3.8s ease-in-out infinite alternate;}' +
      '.wsh.lay-idle .wsh-lay .gl.road{opacity:.7;animation:wshRoad 6s ease-in-out infinite alternate;}' +
      '.wsh.lay-idle.night .wsh-lay .gl.road{opacity:.5;}' +
      '@keyframes wshWind{0%{transform:skewX(-.5deg)}55%{transform:skewX(.9deg)}100%{transform:skewX(.2deg)}}' +
      '@keyframes wshBush{0%{transform:skewX(-.6deg) scaleY(1)}100%{transform:skewX(.8deg) scaleY(1.012)}}' +
      '@keyframes wshLamp{0%{opacity:.72}100%{opacity:.95}}' +
      '@keyframes wshRoad{0%{opacity:.45;transform:scale(.94)}100%{opacity:.8;transform:scale(1.05)}}' +
      '.wsh.lay-pause .wsh-lay *{animation-play-state:paused !important;}' +
      // 연출 — 처음 서 있지 않은 모습(.lay-pre) → 차례로(.lay-go, 지연은 요소마다 style)
      '.wsh.lay-on .wsh-bg,.wsh.lay-pre .wsh-bg{visibility:hidden;}' +
      '.wsh.scene.lay-pre.day{background:linear-gradient(#cfe6f4,#eef0ea 70%,#e9d7c4);}.wsh.scene.lay-pre.cloudy{background:linear-gradient(#cdd3db,#e7e6e3 70%,#d9cfc6);}' +
      '.wsh.scene.lay-pre.dusk{background:linear-gradient(#6d6aa6,#f0b07a 62%,#d8a17e);}.wsh.scene.lay-pre.night{background:linear-gradient(#1b1f40,#3b3762 66%,#4a3f55);}' +
      '.wsh.lay-pre .wsh-lay{transform:scale(1.07);}' +
      '.wsh.lay-pre .wsh-lay.back .lp{opacity:.0;}' +
      '.wsh.lay-pre .st > i{transform:translateY(101%);}' +
      '.wsh.lay-pre .cr > i{transform:scale(.15);opacity:0;}' +
      '.wsh.lay-pre .bd > i{transform:scaleY(.12) scaleX(.7);opacity:0;}' +
      '.wsh.lay-pre .gd > i{clip-path:inset(0 0 100% 0);}' +
      '.wsh.lay-pre .cl > i{transform:translateX(-6%);opacity:0;}' +
      '.wsh.lay-go .gd > i{transition:clip-path .75s cubic-bezier(.3,.6,.3,1) var(--t,0s);}' +
      '.wsh.lay-go .cl > i{transition:transform 1.4s cubic-bezier(.2,.7,.2,1) var(--t,0s),opacity .8s ease var(--t,0s);}' +
      '.wsh.lay-idle .wsh-lay .cl{animation:wshDrift var(--cd,24s) ease-in-out infinite alternate;}' +
      '@keyframes wshDrift{0%{transform:translateX(-1.5%)}100%{transform:translateX(2.5%)}}' +
      '.wsh.lay-go .wsh-lay{transition:transform var(--zd,2.4s) cubic-bezier(.2,.7,.2,1);}' +
      '.wsh.lay-go .wsh-lay.back .lp{transition:opacity .55s ease-out;}' +
      '.wsh.lay-go .st > i{transition:transform var(--d,.55s) cubic-bezier(.3,1.45,.55,1) var(--t,0s);}' +
      '.wsh.lay-go .cr > i{transition:transform .95s cubic-bezier(.25,1.5,.45,1) var(--t,0s),opacity .3s linear var(--t,0s);}' +   // 12/15 "톡 나올 때 너무 빨라"
      '.wsh.lay-go .bd > i{transition:transform .75s cubic-bezier(.25,1.45,.45,1) var(--t,0s),opacity .25s linear var(--t,0s);}' +
      '.wsh.lay-go .gl{transition:opacity .9s ease var(--t,0s);}' +
      '.wsh.lay-go.dusk .gl.lamp,.wsh.lay-go.night .gl.lamp{opacity:.9;}.wsh.lay-go .gl.road{opacity:.7;}.wsh.lay-go.night .gl.road{opacity:.5;}' +
      '.wsh.lay-go.dusk .gl.lamp,.wsh.lay-go.night .gl.lamp{animation:wshLampOn .9s steps(1,end) var(--t,0s) 1;}' +
      '@keyframes wshLampOn{0%{opacity:0}18%{opacity:.8}30%{opacity:.15}48%{opacity:.9}62%{opacity:.4}78%{opacity:.95}}' +
      // 버튼 — 다 서면 한 번 반짝, 그 뒤엔 아주 약하게 밝아졌다 어두워짐 · 누르면 바로 눌림 · 나갈 땐 길 안쪽으로 들어가듯
      '.wsh-q a.wsh-go{position:relative;transition:transform .08s ease,filter .08s ease;}' +
      '.wsh-q a.wsh-go::after{content:"";position:absolute;inset:6px;border-radius:14px;pointer-events:none;background:radial-gradient(closest-side,rgba(255,226,140,.38),rgba(255,226,140,0));opacity:0;}' +
      '.wsh.lay-idle .wsh-q a.wsh-go::after,body.wsh-scene .wsh-q a.wsh-go.idle::after{animation:wshBtn 3.4s ease-in-out infinite alternate;}' +
      '.wsh-q a.wsh-go.ping::after{animation:wshPing .9s ease-out 1 !important;}' +
      '@keyframes wshBtn{0%{opacity:0}100%{opacity:.55}}' +
      '@keyframes wshPing{0%{opacity:0;transform:scale(.7)}35%{opacity:1;transform:scale(1.04)}100%{opacity:0;transform:scale(1.12)}}' +
      '.wsh-q a.wsh-go:active,.wsh-q a.wsh-go.down{transform:scale(.965);filter:brightness(1.08);}' +
      '.wsh-q button:active{transform:scale(.965);}.wsh-q button{transition:transform .08s ease;}' +
      '.wsh.leaving .wsh-lay,.wsh.leaving .wsh-bg{transition:transform .32s cubic-bezier(.5,0,.8,.4),filter .32s ease;transform:scale(1.16);filter:brightness(1.12);}' +
      '.wsh.leaving .wsh-dog,.wsh.leaving canvas,.wsh.leaving .who,.wsh.leaving .wsh-bal,.wsh.leaving .wsh-wx{transition:opacity .25s ease;opacity:0;}' +
      '.wsh .wsh-bg{transform-origin:56.9% 64.5%;}' +
      // 12/16 숑숑 1단(가르시아 "1단 시작해줘") — 로고는 걷히며 하늘로 떠오르고, 비·눈은 동네가 다 선 뒤에 내림, 처음 한 번 '○○네 동네가 생겼어요'
      '#splash.is-leaving .splash-main{transform:translateY(-9vh) scale(.88);transition:transform .5s cubic-bezier(.4,0,.2,1);}' +
      '.wsh-fx{transition:opacity 1.4s ease;}.wsh.lay-pre .wsh-fx,.wsh.lay-go .wsh-fx{opacity:0;}' +
      '.wsh-born{position:absolute;left:50%;top:36%;z-index:3;transform:translate(-50%,8px);padding:9px 18px;border-radius:999px;white-space:nowrap;pointer-events:none;' +
        'background:rgba(255,253,248,.84);color:#3d3650;font:800 15px/1.2 WalsonSans,-apple-system,system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 6px 20px rgba(40,36,80,.16);opacity:0;transition:opacity .6s ease,transform .6s ease;}' +
      '.wsh.night .wsh-born,.wsh.dusk .wsh-born{background:rgba(30,32,64,.78);color:#f4f1ff;}' +
      // 새로 생긴 소품이 여럿이면 화면 밖으로 잘리던 것(12/23 가르시아 "줄바꿈 처리해줘") — 제목 한 줄 + 이름은 아래 줄에서 이름 단위로 꺾임
      '.wsh-born.many{box-sizing:border-box;width:max-content;max-width:calc(100% - 40px);white-space:normal;text-align:center;line-height:1.5;border-radius:20px;text-wrap:balance;}' +
      '.wsh-born.many b{display:block;font-weight:inherit;}.wsh-born.many span{display:inline-block;}' +
      '.wsh-born.on{opacity:1;transform:translate(-50%,0);}' +
      // 12/16 숑숑 2단 — 걸은 날마다 늘어나는 동네 소품(낮 그림 한 장 — 시간대 색은 filter로), 새로 생긴 것은 다 선 뒤에 톡 + 반짝
      '.wsh-lay .pp{position:absolute;}.wsh-lay .pp > i{position:absolute;inset:0;display:block;transform-origin:50% 100%;}.wsh-lay .pp img{position:absolute;left:0;top:0;width:100%;height:100%;}' +
      '.wsh.cloudy .wsh-lay .pp img{filter:brightness(.92) saturate(.8);}.wsh.dawn .wsh-lay .pp img{filter:brightness(.92) saturate(.85);}' +
      '.wsh.dusk .wsh-lay .pp img{filter:brightness(.84) sepia(.18);}.wsh.night .wsh-lay .pp img{filter:brightness(.56) saturate(.75);}' +
      '.wsh.lay-pre .pp > i{transform:scale(.2);opacity:0;}' +
      '.wsh.lay-go .pp > i{transition:transform .8s cubic-bezier(.25,1.5,.45,1) var(--t,0s),opacity .25s linear var(--t,0s);}' +
      '.wsh-lay .pp.new > i{transform:scale(.2);opacity:0;}' +
      '.wsh-lay .pp.new.on > i{transform:none;opacity:1;transition:transform .85s cubic-bezier(.25,1.6,.45,1),opacity .25s linear;}' +
      '.wsh-lay .pp .tw{position:absolute;left:50%;top:45%;width:150%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;pointer-events:none;opacity:0;mix-blend-mode:screen;' +
        'background:radial-gradient(closest-side,rgba(255,246,206,.95),rgba(255,230,150,.4) 45%,rgba(255,230,150,0));}' +
      '.wsh-lay .lts{position:absolute;inset:0;pointer-events:none;transition:opacity 1.2s linear var(--t,0s);}' +
      '.wsh-lay .lts > i{position:absolute;border-radius:50%;background:radial-gradient(circle,#fff6d8 0 22%,rgba(255,200,110,.85) 34%,rgba(255,170,70,.28) 58%,rgba(255,160,60,0) 72%);' +
      'animation:wshBulb var(--bd,2s) ease-in-out var(--bo,0s) infinite alternate;}' +
      '.wsh-lay .lts > i.w{background:radial-gradient(circle,#fff 0 22%,rgba(255,236,190,.85) 34%,rgba(255,226,170,.25) 58%,rgba(255,220,160,0) 72%);}' +
      '@keyframes wshBulb{0%{opacity:.35;transform:scale(.7);}60%{opacity:1;transform:scale(1);}100%{opacity:.9;transform:scale(1.08);}}' +
      '.wsh.lay-pre .lts,.wsh-lay .lts.new{opacity:0;}.wsh-lay .lts.new.on{opacity:1;transition:opacity 1.6s linear;}' +
      '.wsh:not(.dusk):not(.night):not(.g-dim) .wsh-lay .lts,.wsh.g-dimdawn .wsh-lay .lts{display:none;}' +   // 저녁(흐린 저녁 g-dim 포함)·밤만
      '@media (prefers-reduced-motion:reduce){.wsh-lay .lts > i{animation:none;}}' +
      '.wsh-lay .pp.new.on .tw{animation:wshTw 1.3s ease-out .2s 1;}' +
      '@keyframes wshTw{0%{opacity:0;transform:scale(.4)}30%{opacity:1}100%{opacity:0;transform:scale(1.35)}}' +
      '@media (prefers-reduced-motion:reduce){.wsh-lay *,.wsh-lay{animation:none !important;transition:none !important;}.wsh-q a.wsh-go::after{animation:none !important;}.wsh.leaving .wsh-lay,.wsh.leaving .wsh-bg{transition:none;transform:none;}}'
    ));
  }
  function layImg(src, box, ref) {   // 그림 하나를 ref 상자(그림 점) 안 %로
    var im = new Image(); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.src = src;
    var rw = ref[2] - ref[0], rh = ref[3] - ref[1];
    im.style.left = ((box[0] - ref[0]) / rw * 100) + '%'; im.style.top = ((box[1] - ref[1]) / rh * 100) + '%';
    im.style.width = ((box[2] - box[0]) / rw * 100) + '%'; im.style.height = ((box[3] - box[1]) / rh * 100) + '%';
    return im;
  }
  function pct(el, b, W, H) { el.style.left = (b[0] / W * 100) + '%'; el.style.top = (b[1] / H * 100) + '%'; el.style.width = ((b[2] - b[0]) / W * 100) + '%'; el.style.height = ((b[3] - b[1]) / H * 100) + '%'; }
  function laySrc(k, n) { return 'icons/walk-scene/lay/' + k + '_' + n + '.webp?v=' + LAY_V; }
  // 화면 칸 안 그림 자리(.wsh-bg와 같은 셈 — 세로 화면은 cover, 넓은 화면은 높이에 맞춤, 아래 가운데)
  function layFit() {
    if (!LAY || !layBack) return;
    var w = hero.clientWidth, h = hero.clientHeight, s = matchMedia('(min-aspect-ratio:3/5)').matches ? h / LAY.H : Math.max(w / LAY.W, h / LAY.H);
    if (matchMedia('(max-aspect-ratio:9/16)').matches) s = Math.max(w / LAY.W, h * SCENE_LIFT / LAY.H);   // 12/15 .wsh-bg와 같게 — 아래 기준으로 키움
    var dw = LAY.W * s, dh = LAY.H * s, l = (w - dw) / 2, t = h - dh;
    [layBack, layFront].forEach(function (el) { el.style.left = l + 'px'; el.style.top = t + 'px'; el.style.width = dw + 'px'; el.style.height = dh + 'px'; });
  }
  // 층 2판(12/15 — 층별로 받은 그림, _dev/walk-scene-layers2.py): 하늘 → 구름 → 길(소실점에서 앞으로 펼쳐짐) → 먼 도시 세로 조각 → 양옆 건물 조각(가운데부터)
  //   → 먼 공원 나무·길가 덤불(mid) → 나무·전봇대·벤치 톡 → 앞 화단 → 가로등·길 끝 빛. 시간대마다 같은 자리, 그림만(구름 층은 낮만 — 다른 시간은 하늘에 그대로).
  function layEl(cls, box, k, src) {   // 상자 안에 그 층 그림을 같은 자리로
    var el = document.createElement('div'), mv = document.createElement('i'), im = layImg(src, LAY.box[k], box);
    el.className = cls; pct(el, box, LAY.W, LAY.H); im.setAttribute('data-k', k);
    mv.appendChild(im); el.appendChild(mv); return { el: el, mv: mv };
  }
  function layBuild(D, PR) {
    var n = layName; LAY = D;
    var W = D.W, c = W / 2;
    var full = introMode === 'full', k = full ? 1 : .38, T = function (s) { return (s * k).toFixed(2) + 's'; };
    var mid = function (b) { return 1 - Math.min(1, Math.abs((b[0] + b[2]) / 2 - c) / c); };   // 1 = 가운데(먼 것)
    layBack = document.createElement('div'); layBack.className = 'wsh-lay back'; layBack.setAttribute('aria-hidden', 'true');
    var lp = document.createElement('img'); lp.className = 'lp'; lp.alt = ''; lp.decoding = 'async'; lp.src = laySrc('sky', n); lp.setAttribute('data-k', 'sky'); layBack.appendChild(lp);
    D.clouds.forEach(function (b, j) {
      var o = layEl('cl', b, 'cloud', laySrc('cloud', D.cloudT.indexOf(n) >= 0 ? n : D.cloudT[0]));
      o.mv.style.setProperty('--t', T(.05 + j * .12)); o.el.style.setProperty('--cd', (22 + j * 7) + 's');
      if (D.cloudT.indexOf(n) < 0) o.el.hidden = true;
      layBack.appendChild(o.el);
    });
    layFront = document.createElement('div'); layFront.className = 'wsh-lay front'; layFront.setAttribute('aria-hidden', 'true');
    // 먼 도시 — 가운데부터 빠르게
    D.far.map(function (s) { return [s[0], s[2], s[1], s[3]]; }).sort(function (a, b) { return mid(b) - mid(a); }).forEach(function (b, r) {
      var o = layEl('st', b, 'far', laySrc('far', n));
      o.mv.style.setProperty('--t', T(.3 + r * .04)); o.mv.style.setProperty('--d', (.42 * (full ? 1 : .8)).toFixed(2) + 's');
      layFront.appendChild(o.el);
    });
    // 길 — 소실점(위)에서 앞으로 펼쳐짐
    var gd = layEl('gd', D.box.ground, 'ground', laySrc('ground', n)); gd.mv.style.setProperty('--t', T(.1)); layFront.appendChild(gd.el);
    // 양옆 건물 — 덩어리째(왼쪽·오른쪽 — 12/15 가르시아 "건물이 쪼개져서 올라와"), 가운데에 가까운 쪽부터
    var stripT = [];
    var bs = D.strips.map(function (s) { return [s[0], s[2], s[1], s[3]]; });
    bs.map(function (b, i) { return i; }).sort(function (a, b) { return mid(bs[b]) - mid(bs[a]); }).forEach(function (i, r) {
      var b = bs[i], o = layEl('st', b, 'bld', laySrc('bld', n)), tt = .45 + r * .2, dd = (.55 + (1 - mid(b)) * .15) * (full ? 1 : .8);
      stripT[i] = tt * k + dd * .8;
      o.mv.style.setProperty('--t', T(tt)); o.mv.style.setProperty('--d', dd.toFixed(2) + 's');
      layFront.appendChild(o.el);
    });
    var lastT = 0, sway = document.createElement('div'); sway.className = 'trees';
    // 먼 공원 나무·길가 덤불 — 가운데(먼 것)부터 톡
    D.mids.slice().sort(function (a, b) { return mid(b) - mid(a); }).forEach(function (b, j) {
      var o = layEl('bd' + (b[2] - b[0] > 60 ? ' sw' : ''), b, 'mid', laySrc('mid', n)), tt = (1.05 + j * .035) * k;
      o.mv.style.setProperty('--t', tt.toFixed(2) + 's'); lastT = Math.max(lastT, tt + .4); layFront.appendChild(o.el);
    });
    // 나무·가로등·벤치 — 그 자리 건물이 다 선 뒤 톡
    D.crowns.slice().sort(function (a, b) { return mid(b) - mid(a); }).forEach(function (b, j) {   // 가운데(먼 것)부터 하나씩
      var o = layEl('cr', b, 'tree', laySrc('tree', n)), tt = (1.25 + j * .16) * k;
      bs.forEach(function (s, i) { if (s[2] > b[0] && s[0] < b[2]) tt = Math.max(tt, stripT[i] + j * .08); });
      tt += full ? .05 : 0; lastT = Math.max(lastT, tt + .9);
      o.mv.style.setProperty('--t', tt.toFixed(2) + 's'); sway.appendChild(o.el);
    });
    layFront.appendChild(sway);
    // 전봇대(12/21 가르시아 "산책 탭 가로등도 전봇대로" — _dev/walk-scene-pole-lay.py) — 나무 앞, 흔들리지 않게 나무 칸 밖에. 그 자리 건물이 선 뒤 나무와 같이 톡
    if (D.pole) {
      var po = layEl('cr', D.pole, 'pole', laySrc('pole', n)), pt = (1.25 + D.crowns.length * .16) * k;
      bs.forEach(function (s, i) { if (s[2] > D.pole[0] && s[0] < D.pole[2]) pt = Math.max(pt, stripT[i] + .1); });
      lastT = Math.max(lastT, pt + .9); po.mv.style.setProperty('--t', pt.toFixed(2) + 's'); layFront.appendChild(po.el);
    }
    var lastTree = lastT;
    // 앞 화단 — 땅에서 쑥
    D.beds.slice().sort(function (a, b) { return a[3] - b[3]; }).forEach(function (b, j) {
      var o = layEl('bd sw', b, 'fg', laySrc('fg', n)), tt = (1.8 + j * .13) * k;
      o.mv.style.setProperty('--t', tt.toFixed(2) + 's'); lastT = Math.max(lastT, tt + .7); layFront.appendChild(o.el);
    });
    // 동네 소품(12/16 숑숑 2단 — 걸은 날마다 하나씩, reward-rules.js town). 앞(아래)에 있는 것일수록 나중에 그림.
    //   이 휴대폰이 처음 보는 소품(walson_town_seen에 없는 것)은 숑숑에서 빼 두었다가 다 선 뒤에 톡 + 반짝(townPop). 처음 연 휴대폰은 다 숑숑 안에서
    layProps = [];
    if (PR && PR.props && window.RewardRules && RewardRules.town) {
      var tw = RewardRules.town(TOWN_TRY ? townTryWalks(TOWN_TRY) : window.WalsonStore ? WalsonStore.walks() : []), seen = townSeen();
      if (TOWN_TRY) { seen = tw.props.filter(function (id) { return id !== 'lights'; }); seen.pop(); }   // 미리보기: 마지막 소품과 전구는 늘 '새로 생김'으로 톡
      layTown = tw;
      tw.props.filter(function (id) { return PR.props[id]; }).sort(function (a, b) { return PR.props[a][3] - PR.props[b][3]; }).forEach(function (id, j) {
        var el = document.createElement('div'), mv = document.createElement('i'), im = new Image(), fresh = !!seen && seen.indexOf(id) < 0;
        el.className = 'pp'; pct(el, PR.props[id], PR.W || W, PR.H || D.H);
        im.alt = ''; im.decoding = 'async'; im.draggable = false; im.src = 'icons/walk-scene/prop/' + id + '.webp?v=' + PROP_V;
        mv.appendChild(im); el.appendChild(mv);
        if (fresh) { el.classList.add('new'); var sp = document.createElement('span'); sp.className = 'tw'; el.appendChild(sp); }
        else { var tt = (1.95 + j * .1) * k; mv.style.setProperty('--t', tt.toFixed(2) + 's'); lastT = Math.max(lastT, tt + .6); }
        layFront.appendChild(el); layProps.push({ id: id, el: el, fresh: fresh });
      });
      // 나무 전구(12월 계절 — 12/16 가르시아 "거리 나무에 불빛 전구 · 빤짝거리게 저녁과 밤에"). 나무와 같이 흔들리게 나무 칸 안에.
      //   저녁·밤이 아니면 안 보이니, 낮에 연 날은 '새로 생겼어요'도 미뤄 둠(봤음에 안 넣음)
      if (tw.props.indexOf('lights') >= 0 && PR.lights && PR.lights.length && /\b(dusk|night|g-dim)\b/.test(hero.className) && !/\bg-dimdawn\b/.test(hero.className)) {
        var lt = document.createElement('div'), fr = !!seen && seen.indexOf('lights') < 0;
        lt.className = 'lts' + (fr ? ' new' : '');
        lt.style.setProperty('--t', (lastTree + .1).toFixed(2) + 's');
        PR.lights.forEach(function (q, j) {
          var b = document.createElement('i'), r = 7;
          pct(b, [q[0] - r, q[1] - r, q[0] + r, q[1] + r], PR.W || W, PR.H || D.H);
          b.style.setProperty('--bd', (1.6 + (j * 37 % 17) / 10).toFixed(1) + 's');
          b.style.setProperty('--bo', (-(j * 53 % 29) / 10).toFixed(1) + 's');
          if (j % 4 === 1) b.className = 'w';
          lt.appendChild(b);
        });
        sway.appendChild(lt); layProps.push({ id: 'lights', el: lt, fresh: fr });
      }
    }
    // 빛 — 전봇대 작은 가로등 머리, 길 끝
    [['lamp', D.lamp[0], D.lamp[1], 150], ['road', D.road[0], D.road[1], 520]].forEach(function (g) {
      var el = document.createElement('div'); el.className = 'gl ' + g[0];
      pct(el, [g[1] - g[3] / 2, g[2] - g[3] / 2, g[1] + g[3] / 2, g[2] + g[3] / 2], W, D.H);
      el.style.setProperty('--t', T(2.1 + (g[0] === 'road' ? .25 : 0))); layFront.appendChild(el);
    });
    if (!layProps.some(function (p) { return p.fresh; })) townFree();   // 새 소품이 없으면(낮이라 전구를 미룬 날 등) 기다리지 않음
    LAY.end = Math.max(lastT, full ? 2.5 : .85);
    hero.insertBefore(layBack, sceneBg.nextSibling);
    hero.insertBefore(layFront, cv);
    fxPlace();
    layFit();
  }
  function layApply(n) {   // 날씨가 바뀌어 그림이 바뀔 때 — 자리는 그대로, 그림만
    if (n === layName) return;
    layName = n; if (!layBack) return;
    var hasCl = LAY.cloudT.indexOf(n) >= 0;
    [layBack, layFront].forEach(function (box) { [].forEach.call(box.querySelectorAll('img[data-k]'), function (im) {
      var k = im.getAttribute('data-k');
      if (k === 'cloud') { im.parentNode.parentNode.hidden = !hasCl; if (hasCl) im.src = laySrc(k, n); return; }
      im.src = laySrc(k, n);
    }); });
    sceneBgb.style.backgroundImage = 'url(' + laySrc('sky', n) + ')';
  }
  var PROP_V = 6, layProps = [], layTown = null;
  function townSeen() { try { var v = localStorage.getItem('walson_town_seen'); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  // 미리보기(12/16 가르시아 "확인해볼 수 있게") — ?town=N 이면 걸은 날 N일인 척(기록·'봤음'은 그대로 둠)
  var TOWN_TRY = +((location.search.match(/[?&]town=(\d{1,3})\b/) || [])[1] || 0);
  function townTryWalks(n) { var a = [], d = new Date(); for (var i = 0; i < n; i++) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); a.push({ date: x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2), durationMin: 60 }); } return a; }
  function townPop() {   // 새로 생긴 소품 — 하나씩 톡 + 반짝, 한 줄 알림. 다 보면 이 휴대폰에 '봤음'
    var fresh = layProps.filter(function (p) { return p.fresh; });
    if (!TOWN_TRY) try { localStorage.setItem('walson_town_seen', JSON.stringify(layProps.map(function (p) { return p.id; }))); } catch (e) { /* 다음에 또 톡 */ }
    if (!fresh.length) { townFree(); return; }
    if (REDUCE) { fresh.forEach(function (p) { p.el.classList.add('on'); p.fresh = false; }); return; }
    // 12/16 가르시아 "거리에 에셋이 추가됐음을 알릴 때 강아지 잠깐 숨겨 줘 — 가려서 안 보여": 우리 개가 버튼 아래로 쏙 들어간 뒤 톡, 알림이 끝나면 다시 빼꼼
    var D0 = sceneDog && sceneDog.classList.contains('up') ? 550 : 0;
    if (sceneDog) sceneDog.classList.add('duck');
    fresh.forEach(function (p, i) { setTimeout(function () { p.el.classList.add('on'); p.fresh = false; }, D0 + i * 420); });
    if (townHold) { setTimeout(function () { sceneDog.classList.remove('duck'); townFree(); }, (fresh.length - 1) * 420 + 3300); }   // 안내가 걷힐 즈음 처음으로 빼꼼
    else if (sceneDog) setTimeout(function () { sceneDog.classList.remove('duck'); }, D0 + (fresh.length - 1) * 420 + 3300);
    var nm = layTown && layTown.names || {}, b = document.createElement('div'); b.className = 'wsh-born'; b.setAttribute('role', 'status');
    var ns = fresh.map(function (p) { return nm[p.id] || ''; }).filter(Boolean);
    if (ns.length > 1) {
      b.classList.add('many');
      var bt = document.createElement('b'); bt.textContent = '동네에 새로 생겼어요'; b.appendChild(bt);
      ns.forEach(function (t, i) { var s = document.createElement('span'); s.textContent = t + (i < ns.length - 1 ? ',' : ''); if (i) b.appendChild(document.createTextNode(' ')); b.appendChild(s); });
    } else b.textContent = '동네에 새로 생겼어요' + (ns.length ? ' · ' + ns[0] : '');
    setTimeout(function () {
      hero.appendChild(b); requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('on'); }); });
      setTimeout(function () { b.classList.remove('on'); setTimeout(function () { b.remove(); }, 700); }, 3000);
    }, D0 + 500);
  }
  var pinged = false;
  function btnPing() { if (pinged) return; pinged = true; go.classList.add('ping'); setTimeout(function () { go.classList.remove('ping'); }, 950); }
  // 우리 개는 늘 버튼 아래에서 빼꼼(.up — 12/16 가르시아 "버튼 밑에서 빼꼼이 맞아 · 멀리서 오면 어색해, 걷는 건 배제" — 같은 날 넣은 '길 끝에서 걸어 들어오기'를 뺌).
  //   처음 한 번(full)은 빼꼼 올라온 뒤에 버튼 반짝 + '○○네 동네가 생겼어요'
  function dogUp(after) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      sceneDog.classList.add('up');
      if (introMode === 'full' && !REDUCE) setTimeout(function () { btnPing(); born(); }, 1000);
      if (after) after();
    }); });
  }
  function born() {   // 이 휴대폰에서 처음 숑숑을 본 날 한 번
    var n = 0; try { n = +(localStorage.getItem('walson_scene_intro') || 0); } catch (e) { n = 0; }
    if (n > 1 && !/[?&]intro=1\b/.test(location.search)) return;
    var b = document.createElement('div'); b.className = 'wsh-born'; b.setAttribute('role', 'status');
    b.textContent = (NAME ? NAME + '네' : '우리') + ' 동네가 생겼어요';
    hero.appendChild(b);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('on'); }); });
    setTimeout(function () { b.classList.remove('on'); setTimeout(function () { b.remove(); }, 700); }, 2800);
  }
  function layDone() {
    hero.classList.remove('lay-pre', 'lay-go'); hero.classList.add('lay-idle');
    layState = 'idle';
    if (introMode === 'full' && SCENE && !REDUCE) setTimeout(btnPing, 2600); else btnPing();   // 처음 한 번은 우리 개가 걸어 들어와 앉은 뒤에(dogUp)
    setTimeout(townPop, introMode === 'full' && !REDUCE && !townHold ? 2200 : 250);   // 새로 생긴 동네 소품은 그다음
    introOpen();
  }
  function layStart(n) {
    if (!LAY_ON) return;
    layName = n;
    layState = introMode === 'none' ? 'load' : 'wait';
    if (!REDUCE && window.RewardRules && RewardRules.town) try {
      var sn0 = townSeen(), tw0 = RewardRules.town(window.WalsonStore ? WalsonStore.walks() : []).props;
      townHold = !!TOWN_TRY || !!sn0 && tw0.some(function (id) { return sn0.indexOf(id) < 0; });
      if (townHold) setTimeout(townFree, 9000);
    } catch (e) { townHold = false; }
    if (introMode !== 'none') hero.classList.add('lay-pre');
    var fail = function () {   // 층을 못 받으면 예전 한 장 그림
      if (layState === 'idle') return;
      LAY_ON = false; hero.classList.remove('lay-on', 'lay-pre', 'lay-go');
      if (layBack) { layBack.remove(); layFront.remove(); layBack = null; }
      layState = 'off'; townHold = false; sceneSet(sceneKind); introOpen();
    };
    var guard = setTimeout(fail, 3500);
    var propsJ = fetch('icons/walk-scene/prop/props.json?v=' + PROP_V).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });   // 소품을 못 받아도 풍경은 그대로
    Promise.all([fetch('icons/walk-scene/lay/lay.json?v=' + LAY_V).then(function (r) { if (!r.ok) throw 0; return r.json(); }), propsJ]).then(function (got) {
      var D = got[0];
      layBuild(D, got[1]);
      var imgs = [].slice.call(layBack.querySelectorAll('img')).concat([].slice.call(layFront.querySelectorAll('img:not(.pp img)')));   // 소품 그림은 안 기다림(못 받아도 풍경은 그대로)
      // 같은 주소는 한 번만 기다림
      var seen = {}, wait = imgs.filter(function (im) { if (seen[im.src]) return false; seen[im.src] = 1; return true; }).map(function (im) {
        return (im.decode ? im.decode() : new Promise(function (r, j) { im.onload = r; im.onerror = j; }));
      });
      return Promise.all(wait);
    }).then(function () {
      clearTimeout(guard);
      if (!LAY_ON) return;
      hero.classList.add('lay-on');
      sceneBgb.style.backgroundImage = 'url(' + laySrc('sky', layName) + ')';
      if (introMode === 'none') { layState = 'idle'; hero.classList.add('lay-idle'); setTimeout(townPop, REDUCE ? 0 : 700); return; }
      try { localStorage.setItem('walson_scene_intro', String(+(localStorage.getItem('walson_scene_intro') || 0) + 1)); sessionStorage.setItem('walson_scene_seen', '1'); } catch (e) { /* 다음에도 */ }
      (function go() {   // 시작 화면(로고)이 걷히기 시작할 때까지
        var sp = document.getElementById('splash');
        if (sp && !sp.classList.contains('is-leaving') && getComputedStyle(sp).display !== 'none') { setTimeout(go, 100); return; }
        if (sp && !go.late) { go.late = 1; setTimeout(go, 260); return; }   // 12/16 로고가 반쯤 걷힌 뒤 — 길이 펼쳐지는 걸 로고에 가리지 않게
        layState = 'intro';
        layFront.style.setProperty('--zd', (LAY.end + .3).toFixed(2) + 's'); layBack.style.setProperty('--zd', (LAY.end + .3).toFixed(2) + 's');
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          hero.classList.add('lay-go'); hero.classList.remove('lay-pre');
          setTimeout(layDone, (LAY.end + .35) * 1000);
          if (introMode === 'full') setTimeout(introOpen, Math.max(0, LAY.end - .7) * 1000);   // 12/16 처음 한 번 — 마지막 빛이 켜질 즈음 우리 개가 걸어 들어오기 시작(빈 틈 없이)
        }); });
      })();
    }).catch(function () { clearTimeout(guard); fail(); });
  }
  // 서랍이 열렸거나 화면이 숨었으면 바람·빛을 멈춤
  function layPause() { if (layBack) hero.classList.toggle('lay-pause', document.hidden || wrap.classList.contains('open')); }
  document.addEventListener('visibilitychange', layPause);
  new MutationObserver(layPause).observe(wrap, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', layFit);
  if (SCENE) {
    var conBtn = document.createElement('button'); conBtn.type = 'button'; conBtn.className = 'wsh-con';
    var conPaint = function () { conBtn.classList.toggle('off', !CON_ON); conBtn.setAttribute('aria-pressed', String(CON_ON)); conBtn.innerHTML = '<i aria-hidden="true">✦</i>별자리 ' + (CON_ON ? '켬' : '끔'); };
    conBtn.addEventListener('click', function (e) { e.stopPropagation(); CON_ON = !CON_ON; try { localStorage.setItem('walson_scene_con', CON_ON ? '1' : '0'); } catch (e2) { /* 이번만 */ } conPaint(); kick(); });
    conPaint();   // 12/14 가르시아 "별자리 켬은 설정에 숨겨줘" — 버튼은 화면에 안 붙이고 톱니 판(index.html toggles)이 WalsonSceneCon으로 켜고 끔
    window.WalsonSceneCon = { get: function () { return CON_ON; }, set: function (on) { CON_ON = !!on; try { localStorage.setItem('walson_scene_con', CON_ON ? '1' : '0'); } catch (e2) { /* 이번만 */ } conPaint(); kick(); } };
  }
  if (SCENE) { sceneDog = document.createElement('div'); sceneDog.className = 'wsh-dog'; sceneDog.setAttribute('aria-hidden', 'true'); hero.appendChild(sceneDog); }
  hero.appendChild(who);
  // 다음 목표 — 8일 완성 → 15일 금빛 → 25일 은하수(walk-stars.js DAYS·BORUM·MILKY)
  var goal = !full ? DAYS : !borum ? (S.BORUM || 15) : !galaxy ? (S.MILKY || 25) : 0, left = goal ? goal - days : 0;
  var bal = document.createElement('button'); bal.type = 'button'; bal.className = 'wsh-bal';
  bal.setAttribute('aria-label', '이 달 걸은 날 ' + days + '일' + (goal ? ', 다음 목표 ' + goal + '일' : ''));
  bal.innerHTML = '<i aria-hidden="true">✦</i><b>' + days + '</b>' + (goal ? '<span> / ' + goal + '</span>' : '');
  var tip = document.createElement('div'); tip.className = 'wsh-tip';
  tip.innerHTML = (!full ? '걸은 날 ' + DAYS + '일이면 ' + esc(STAR_NAME) + '가 완성돼요' + (days ? '<br>' + left + '일 남았어요' : '')
      : !borum ? esc(STAR_NAME) + ' 완성 ✦<br>' + goal + '일이면 별자리가 금빛으로 빛나요 · ' + left + '일 남았어요'
      : !galaxy ? '금빛 별자리 ✦<br>' + goal + '일이면 은하수가 흘러요 · ' + left + '일 남았어요'
      : '은하수까지 흘렀어요 ✦') +
    '<small>산책한 날마다 별이 하나씩 켜져요</small>';
  hero.appendChild(bal); hero.appendChild(tip);
  // 발바닥 별 한 줄(12/13 가르시아 "하늘 + [산책] 한 줄" — paw-stars.js): 달이 바뀌어도 이어서 채우는 발바닥, 누르면 하늘에서 그쪽을 올려다봄
  if (window.WalsonPaw && !SCENE) {   // 풍경에선 발바닥 별 줄을 뺌(12/14 가르시아 "발바닥별 텍스트는 제거")
    var pst = WalsonPaw.state(), pawA = document.createElement('a');
    pawA.className = 'wsh-paw'; pawA.href = 'sky.html?paw=1';
    pawA.setAttribute('aria-label', '발바닥 별 ' + pst.cur + ' / ' + pst.total + (pst.round ? ', ' + pst.round + '개 완성' : '') + ' — 하늘에서 보기');
    pawA.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16.2" rx="5.2" ry="4.3"/><ellipse cx="5.6" cy="10.6" rx="2.1" ry="2.6"/><ellipse cx="9.5" cy="6.6" rx="2.1" ry="2.7"/><ellipse cx="14.5" cy="6.6" rx="2.1" ry="2.7"/><ellipse cx="18.4" cy="10.6" rx="2.1" ry="2.6"/></svg>' +
      '<span>발바닥 별</span><b>' + pst.cur + '</b><span>/ ' + pst.total + (pst.round ? ' · ' + pst.round + '개 완성' : '') + '</span>';
    hero.appendChild(pawA);
  }
  bal.addEventListener('click', function (e) { e.stopPropagation(); tip.classList.toggle('on'); clearTimeout(tip._t); tip._t = setTimeout(function () { tip.classList.remove('on'); }, 3200); });
  // 날씨 칸(12/12 가르시아 "넣어" — walk-weather.js, 시·군·구 대표 좌표만 기상청·에어코리아로). 동네가 없으면 작은 [+ 날씨] — 누르면 위치로 찾기(12/14)
  var wxEl = document.createElement('button'); wxEl.type = 'button'; wxEl.className = 'wsh-wx'; wxEl.hidden = true;
  var wxTip = document.createElement('div'); wxTip.className = 'wsh-tip wsh-wxtip';
  hero.appendChild(wxEl); hero.appendChild(wxTip);
  var SUN = '<circle cx="12" cy="12" r="4.6" fill="#ffd66e" stroke="#c98a12" stroke-width=".8"/><g stroke="#ffd66e" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5"/></g>';
  var MOON = '<path d="M15.5 3.6a8.6 8.6 0 1 0 5 13.6A7 7 0 0 1 15.5 3.6z" fill="#ffe7a3" stroke="#c98a12" stroke-width=".8"/>';
  function cloud(x, y, k) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M6.5 18h11a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.6A3.3 3.3 0 0 0 6.5 18z" fill="' + (sk.dark ? 'rgba(243,236,217,.22)' : 'rgba(255,255,255,.85)') + '" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>'; }
  function wxIcon(o) {
    var sun = sk.dark ? MOON : SUN;
    return o.kind === 'clear' ? sun : o.kind === 'partly' ? '<g transform="translate(-3 -4) scale(.85)">' + sun + '</g>' + cloud(4, 4, .8) : o.kind === 'cloudy' ? cloud(0, -1, 1)
      : o.kind === 'rain' ? cloud(0, -4, 1) + '<g stroke="#7fb2ff" stroke-width="1.6" stroke-linecap="round"><path d="M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3"/></g>'
      : cloud(0, -4, 1) + '<g fill="currentColor"><circle cx="8.5" cy="19.5" r="1.1"/><circle cx="12.5" cy="21" r="1.1"/><circle cx="16.5" cy="19.5" r="1.1"/></g>';
  }
  function wxPaint(o) {
    var W = window.WalsonWeather; if (!W) return;
    var p = W.place();
    wxTip.classList.remove('on');
    if (!p) { W.ready(function (ok) { if (!ok || W.place()) return; wxEl.className = 'wsh-wx add'; wxEl.textContent = '+ 날씨'; wxEl.setAttribute('aria-label', '날씨 볼 동네 고르기'); wxEl.hidden = false; }); return; }
    if (!o) { wxEl.hidden = true; return; }
    wxEl.className = 'wsh-wx'; wxEl.hidden = false;
    if (sceneReady) sceneSet(o.kind);   // 12/16 가르시아 화면 오류 — 날씨를 기억해 둔 휴대폰은 여기가 풍경 준비(아래 SCENE_IMGS 등)보다 먼저 불려 비 오는 날 멈췄음. 처음 한 번은 아래 sceneReady 자리에서
    wxEl.setAttribute('aria-label', p.n + ' 날씨 ' + o.label + ' ' + o.t + '도');
    // 12/16 받은 카툰 날씨 아이콘(icons/ui) — 밤 맑음·구름 조금은 달
    var wi = { clear: 'sun', partly: 'suncloud', cloudy: 'cloudy', rain: 'rain', snow: 'snow' }[o.kind];
    if (sk.dark && (o.kind === 'clear' || o.kind === 'partly')) wi = 'moon';
    wxEl.innerHTML = (wi ? '<img class="wsh-wxi" src="icons/ui/' + wi + '.webp?v=1" alt="" aria-hidden="true">' : '<svg viewBox="0 0 24 24" aria-hidden="true">' + wxIcon(o) + '</svg>') + '<b>' + esc(o.t) + '°</b><span>' + esc(o.label) + '</span>';
    wxTip.innerHTML = esc(p.n) + ' · 체감 ' + esc(o.feel) + '°' + (o.pm ? '<br>미세먼지 ' + esc(o.pm) : '') + '<small>산책 끝 기록 판 \'하늘\'이 미리 골라져요<br>자료: 기상청·에어코리아</small><button type="button">동네 바꾸기</button>';
    wxTip.querySelector('button').onclick = function (e) { e.stopPropagation(); W.pick(wxRefresh); };
  }
  var sceneReady = false;
  // 비 오는 날 우리 개 우산(12/16 가르시아 "비가 오는데 강아지가 앞에서 비 맞고 있는 것도 그렇네" — 투명 비닐 우산, _dev/walk-umbrella.py).
  //   개 그림 뒤에(손잡이·대는 개 몸에 가려짐) 같이 빼꼼 올라오고, 비(비 오는 밤 포함)일 때만 보임 — hero .wx-rain
  function umbAdd(ri) { var u = new Image(); u.className = 'wsh-umb'; u.alt = ''; u.decoding = 'async'; u.src = 'icons/walk-scene/umbrella.webp?v=1'; ri.appendChild(u); }
  function wxRefresh() { var W = window.WalsonWeather; if (!W) return; wxPaint(W.cached()); W.get(wxPaint); }
  wxEl.addEventListener('click', function (e) {
    e.stopPropagation(); var W = window.WalsonWeather; if (!W) return;
    if (!W.place()) {   // 12/14 — 누르면 바로 위치로 가장 가까운 시·군·구(거절·실패면 목록)
      wxEl.disabled = true; wxEl.textContent = '찾는 중…';
      W.locate(function (p) { wxEl.disabled = false; if (p) wxRefresh(); else { wxEl.textContent = '+ 날씨'; W.pick(wxRefresh); } });
      return;
    }
    tip.classList.remove('on'); wxTip.classList.toggle('on'); clearTimeout(wxTip._t); wxTip._t = setTimeout(function () { wxTip.classList.remove('on'); }, 5000);
  });
  wxTip.addEventListener('click', function (e) { e.stopPropagation(); });
  wxRefresh();
  if (window.WalsonWeather && WalsonWeather.autoLocate) WalsonWeather.autoLocate(function () { wxRefresh(); });   // 위치를 이미 허락한 휴대폰 — 묻지 않고 가장 가까운 동네로
  // ⑥ 지난달 별자리 — 걸은 달만, 최근 넷까지(누르면 3D 하늘 그 달로)
  var past = document.createElement('div'); past.className = 'wsh-past'; past.hidden = true; past.setAttribute('aria-label', '지난 별자리');
  (function () {
    var list = [];
    for (var b = 1; b <= 12 && list.length < 4; b++) {
      var d0 = new Date(now.getFullYear(), mo - b, 1), ym = d0.getFullYear() + '-' + pad2(d0.getMonth() + 1), mm = S.month(null, ym);
      if (mm.days) list.push({ ym: ym, m: mm, mo: d0.getMonth() + 1 });
    }
    if (!list.length) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    list.forEach(function (it) {
      var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'wsh-pm' + (it.m.full ? ' full' : '');
      b2.setAttribute('aria-label', it.mo + '월 별자리 — 걸은 날 ' + it.m.days + '일' + (it.m.full ? ', 완성' : ''));
      var c2 = document.createElement('canvas'); c2.width = 40 * dpr; c2.height = 34 * dpr; c2.setAttribute('aria-hidden', 'true');
      var x = c2.getContext('2d'); x.scale(dpr, dpr);
      // 그 달 모양(달마다 바뀌는 별자리 — 12/14)
      var P = S.shapePoints(dog, it.ym), EDGES = S.shapeEdges(dog, it.ym), PATHS = S.shapePaths ? S.shapePaths(dog, it.ym) : null, bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
      P.forEach(function (p) { bx0 = Math.min(bx0, p.x); by0 = Math.min(by0, p.y); bx1 = Math.max(bx1, p.x); by1 = Math.max(by1, p.y); });
      var k2 = Math.min(32 / (bx1 - bx0), 26 / (by1 - by0)), ox = 20 - (bx0 + bx1) / 2 * k2, oy = 17 - (by0 + by1) / 2 * k2, n = Math.min(it.m.stars.length, P.length);
      var col = it.m.full ? (it.m.borum ? '255,214,120' : '255,232,170') : (sk.dark ? '236,232,214' : '255,255,255');
      EDGES.forEach(function (e) {
        var on = e[0] < n && e[1] < n; x.strokeStyle = 'rgba(' + col + ',' + (on ? .6 : .16) + ')'; x.lineWidth = on ? .8 : .6;
        var raw = PATHS && PATHS[EDGES.indexOf(e)];
        if (raw) { x.beginPath(); raw.forEach(function (q, qi) { x[qi ? 'lineTo' : 'moveTo'](ox + q[0] * k2, oy + q[1] * k2); }); x.stroke(); return; }
        x.beginPath(); x.moveTo(ox + P[e[0]].x * k2, oy + P[e[0]].y * k2); x.lineTo(ox + P[e[1]].x * k2, oy + P[e[1]].y * k2); x.stroke();
      });
      P.forEach(function (p, j) { var on = j < n; x.fillStyle = 'rgba(' + col + ',' + (on ? .95 : .25) + ')'; x.beginPath(); x.arc(ox + p.x * k2, oy + p.y * k2, on && MAJOR[j] ? 1.4 : .8, 0, 7); x.fill(); });
      b2.appendChild(c2);
      var sp2 = document.createElement('span'); sp2.textContent = it.mo + '월'; b2.appendChild(sp2);
      b2.addEventListener('click', function (e) { e.stopPropagation(); location.href = 'sky.html?ym=' + it.ym; });
      past.appendChild(b2);
    });
    past.hidden = false;
  })();
  hero.appendChild(past);
  var reg = document.getElementById('td-reg');
  if (reg && !reg.hidden) { var r2 = document.createElement('a'); r2.className = 'wsh-reg'; r2.href = reg.getAttribute('href') || 'start.html'; r2.textContent = '우리 강아지 등록하기 ›'; hero.appendChild(r2); }
  // 이번 주 + 버튼 — index.html이 그린 #wk·#go-btn·#after-btn을 읽음
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 4.6 2.2 6.6 7.5 9.5-5.3 2.9-6.9 4.9-7.5 9.5-.6-4.6-2.2-6.6-7.5-9.5 5.3-2.9 6.9-4.9 7.5-9.5z" fill="#ffd66e" stroke="' + (sk.dark ? '#c98a12' : '#9a6206') + '" stroke-width="' + (sk.dark ? '.8' : '1.7') + '"/></svg>';   // 12/12 밝은 하늘 유리 판 위에선 옅은 별이 묻혀 테를 진하게
  var DN = ['월', '화', '수', '목', '금', '토', '일'];
  var q = document.createElement('div'); q.className = 'wsh-q';
  var wkEl = document.createElement('div'); wkEl.className = 'wsh-wk'; wkEl.setAttribute('aria-label', '이번 주');
  var spans = document.querySelectorAll('#wk > span');
  wkEl.innerHTML = DN.map(function (d, i) {
    var sp = spans[i], on = sp && sp.classList.contains('on'), t = sp && sp.classList.contains('today');
    return '<div class="' + (t ? 't' : '') + '" aria-label="' + d + (on ? ' 걸음' : '') + '">' + (on ? STAR : t ? '<span class="wait"></span>' : '<span class="off"></span>') + d + '</div>';
  }).join('');
  q.appendChild(wkEl);
  // 오늘 한 줄(12/15 가르시아 "충분해요 ✓ 조건: 너 의견대로" — 정보만, 앱이 판단하지 않음): index.html이 셈한 window.__walsonToday를 읽음.
  //   ✓는 견주가 정한 목표 시간을 채웠거나 끝 화면에서 '충분했어요'를 고른 날만. 오늘 산책이 없거나 산책 중이면 안 보임
  var TD = window.__walsonToday;
  if (TD && TD.n && !TD.live) {
    // 12/22 가르시아 "목표 고르기 만들기" — 누르면 목표를 고른다. '목표 없이'면 나간 것만으로 ✓
    var pickGoal = window.WalsonGoal, td = document.createElement(pickGoal ? 'button' : 'div'); td.className = 'wsh-td';
    if (pickGoal) { td.type = 'button'; td.addEventListener('click', function () { WalsonGoal.open(td); }); window.addEventListener('walson-goal', paintTd); }
    paintTd();
  }
  function paintTd() {
    TD = window.__walsonToday;
    td.innerHTML = '오늘 ' + TD.min + '분 · ' + (TD.reached ? '<b>목표 ' + TD.target + '분 채웠어요 ✓</b>'
      : TD.feel === 'enough' ? '<b>충분했다고 느꼈어요 ✓</b>' : !TD.target ? '<b>다녀왔어요 ✓</b>' : '목표 ' + TD.target + '분') + (pickGoal ? '<i aria-hidden="true">›</i>' : '');
    if (pickGoal) td.setAttribute('aria-label', td.textContent.replace('›', '') + ' — 누르면 하루 목표를 골라요');
    // 크기별 비교(hq DECISIONS 12/15): site-config.js sizeNorm에 그 크기 숫자가 있고 오늘 그보다 더 걸은 날만 한 줄 더 — 덜 걸은 날엔 숫자도 안 보임
    var NORM = ((window.WALSON_CONFIG || {}).sizeNorm || {})[TD.size] || 0, SZN = { small: '소형견', medium: '중형견', large: '대형견' };
    if (NORM > 0 && TD.min > NORM) {
      td.innerHTML += '<small>' + SZN[TD.size] + ' 견주들 보통 ' + NORM + '분 · 오늘 ' + (TD.min - NORM) + '분 더 걸었어요</small>';
      document.body.classList.add('wsh-has-td2');
    }
  }
  if (td) {
    q.appendChild(td); document.body.classList.add('wsh-has-td');
  }
  var go0 = document.getElementById('go-btn'), af0 = document.getElementById('after-btn');
  var go = document.createElement('a'); go.href = go0 ? go0.getAttribute('href') : 'go.html'; go.textContent = go0 ? go0.textContent : '나가기';
  var af = document.createElement('button'); af.type = 'button'; af.textContent = '다녀왔어요';   // 12/15 가르시아 '이미 다녀왔어요로 해서 좌우 반반'
  // 12/23 이름은 '이미 다녀왔어요'에서 '다녀온 산책 적기'로 — 버튼 밑 설명 한 줄은 넣었다가 뺌(가르시아 "텍스트가 너무 많아보인다. 설명빼줘")
  // 12/30 가르시아 "너무 길어" → "나가기 · 다녀왔어요로 시안에 넣어줘" — 산책 전이든 뒤든 늘 같은 말(산책 중 [산책 화면으로 돌아가기]는 그대로).
  af.addEventListener('click', function () { if (af0) af0.click(); });
  // 12/15 첫인상 — 누르는 순간 눌림(아이폰은 touchstart가 있어야 :active), 나갈 땐 풍경이 길 안쪽으로 다가가듯 0.2초 뒤 넘어감
  go.className = 'wsh-go';
  go.addEventListener('touchstart', function () {}, { passive: true });
  go.addEventListener('click', function (e) {
    // 12/20 가르시아 "산책 시작 연출 앱에 넣고 배포해줘"(시안 walk-start-sian.html) — 지금 풍경·우리 개를 산책 화면(go.html)에 넘겨 거기서 풍경이 옅어지며 선 세계
    // 12/30 가르시아 "점프하는 거 그냥 없애자" → "강아지가 밑으로 사라지고 화면이 전환되게" — 우리 개가 버튼 뒤로 쏙 내려간 뒤 넘어감
    var intro = false;
    try { if (SCENE && sceneName) { sessionStorage.setItem('walson_go_intro', JSON.stringify({ bg: sceneName, v: SV, dog: window.__wshDog || '', rain: hero.classList.contains('wx-rain') ? 1 : 0, at: Date.now() })); intro = true; } } catch (x) { /* 연출 없이 */ }
    // 12/20 가르시아 "시안대로 — 중간에 창 전환 효과가 끼어 어색" — 시작 연출로 이어질 땐 풍경이 다가가는 나가기 효과 없이 바로 넘어감(같은 풍경에서 연출이 시작)
    if (intro) {
      var sd = hero.querySelector('.wsh-dog.up'), to = go.getAttribute('href');
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || REDUCE || !sd || !to) return;
      e.preventDefault();
      if (sd.classList.contains('bye')) return;   // 두 번 눌러도 한 번만
      sd.classList.add('bye');
      setTimeout(function () { location.href = to; }, 440);
      return;
    }
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || !LAY_ON || REDUCE) return;
    var href = go.getAttribute('href'); if (!href) return;
    e.preventDefault(); hero.classList.add('leaving');
    setTimeout(function () { location.href = href; }, 200);
  });
  window.addEventListener('pageshow', function () { hero.classList.remove('leaving'); var sd = hero.querySelector('.wsh-dog.bye'); if (sd) sd.classList.remove('bye'); });
  q.appendChild(go); q.appendChild(af);
  if (!af0 || af0.hidden || getComputedStyle(af0).display === 'none') q.classList.add('solo');
  hero.appendChild(q);
  wrap.parentNode.insertBefore(hero, wrap);
  // 서랍
  wrap.classList.add('wsh-dr');
  var grip = document.createElement('button'); grip.type = 'button'; grip.className = 'wsh-grip';
  grip.innerHTML = (mo + 1) + '월 기록 <i aria-hidden="true">˄</i>';
  grip.setAttribute('aria-expanded', 'false');
  wrap.insertBefore(grip, wrap.firstChild);
  // 12/14 가르시아 "월별 기록 보기를 … 톱니 옆 달력 아이콘으로" — 접힌 'O월 기록'은 버튼 판 위에 두지 않고(버튼 높이가 바뀌면 겹쳤다)
  //   머리 톱니 왼쪽 달력 아이콘으로 연다. 판이 열리면 맨 위 'O월 기록 ˅'가 닫기
  var cal = document.createElement('button'); cal.type = 'button'; cal.className = 'gear wsh-cal';
  cal.setAttribute('aria-label', (mo + 1) + '월 기록 — 달력·한 달 카드'); cal.setAttribute('aria-expanded', 'false');
  cal.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="14.5" r=".9" fill="currentColor" stroke="none"/></svg>';
  var gearB = who && who.querySelector('.gear');
  if (gearB) { var tools = document.createElement('div'); tools.className = 'wsh-tools'; gearB.parentNode.insertBefore(tools, gearB); tools.appendChild(cal); tools.appendChild(gearB);
    var rfD = document.createElement('span'), rfN = new Date(); rfD.className = 'rf-date'; rfD.textContent = (rfN.getMonth() + 1) + '월 ' + rfN.getDate() + '일 ' + '일월화수목금토'.charAt(rfN.getDay()) + '요일'; tools.insertBefore(rfD, tools.firstChild); }   // 12/30 다듬은 머리 — 날짜
  function drawer(open) { wrap.classList.toggle('open', open); grip.setAttribute('aria-expanded', String(open)); cal.setAttribute('aria-expanded', String(open)); if (!open) wrap.scrollTop = 0; }
  grip.addEventListener('click', function () { drawer(!wrap.classList.contains('open')); });
  cal.addEventListener('click', function () { drawer(!wrap.classList.contains('open')); });
  var inapp = document.getElementById('inapp-note');
  if (inapp && !inapp.hidden) drawer(true);   // 카톡 안 브라우저 안내는 바로 보이게
  document.body.classList.add('wsh-on'); unwait(); if (SCENE) document.body.classList.add('wsh-scene');   // 풍경은 화면 끝까지(body 좌우 여백 없이)
  // 잠그기 전에 내려가 있던 화면은 맨 위로(하늘 판이 위로 밀려 보이지 않게)
  function toTop() { if (window.scrollY || document.documentElement.scrollTop) window.scrollTo(0, 0); }
  toTop(); addEventListener('resize', toTop); addEventListener('pageshow', toTop);

  // ── 그리기 ──
  var BG = [], seed = 4242;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (var i = 0; i < 140; i++) BG.push({ x: rnd(), y: rnd() * .72, b: .25 + rnd() * .7, s: rnd() < .12 ? 1.6 : 1, tw: rnd() * 6, d: .15 + rnd() * .85 });
  var DOT_OFF = null, DRAG = { yaw: 0 }, TAP = { k: -1, t: 0 }, LAST = null, STEP = 230;
  var played = false; try { played = sessionStorage.getItem('walson_wsh_lit') === String(ITEMS.length); sessionStorage.setItem('walson_wsh_lit', String(ITEMS.length)); } catch (e) { /* 매번 */ }
  var T0 = performance.now() + 400, FILL0 = played && !REVEAL ? T0 - 1e6 : T0, FILL_END = FILL0 + ITEMS.length * STEP;
  var HOWL0 = REVEAL ? FILL_END + 1300 - 3000 : T0;   // ⑦ 처음 완성을 보는 날은 별이 다 켜지고 곧 아우   // 켜지는 차례는 이 세션 처음 볼 때(또는 별이 늘었을 때)만

  // 그림자 강아지 — 공용 옆모습 그림자(임시: 비글 카툰 옆모습을 그림자로 — 받은 그림이 오면 바꿔 끼움)
  // 12/12 가르시아 "산책 아우 강아지 일단 내려줘" — 그림자 강아지·아우·혼잣말·별자리가 답하는 빛은 서랍 보기에서만(코드는 그대로)
  var HOWL_ON = !!(window.WalsonDrawer && WalsonDrawer.on());
  var SIT = new Image(), STAND = new Image(), SHADOW = {};
  if (HOWL_ON) { SIT.src = 'icons/walk-home/howl_sit.png'; STAND.src = 'icons/walk-home/howl_stand.png'; }
  var HEAD = { box: [0, 0, .5, .44], neck: [.36, .38], mouth: [.03, .33], up: .85 }, HOWL_MS = 24000;
  var QUIP = ['오늘도 산책 데리고 나갈 우리 주인 최고', '신발 소리 나면 바로 문 앞이야', '목줄… 어디 뒀더라', '어제 그 전봇대, 아직 내 냄새 있을까',
    '간식 주머니 챙기는 거 다 봤어', '주인 손은 언제나 따뜻해', '비 와도 난 괜찮은데', '오늘은 공원 쪽으로 가 볼까', '킁킁은 천천히 해야 제맛이지', '나 오늘 꼬리 컨디션 좋아'];
  var QUIP_DONE = ['아까 산책 최고였어', '발바닥이 아직 따끈해', '오늘 냄새 다 외워 뒀어', '우리 주인 오늘도 최고', '한 번 더 가도 난 좋아', '산책 다녀오면 낮잠이 꿀이야'];
  function shadowOf(img, col) {
    var k = img.src + col; if (SHADOW[k]) return SHADOW[k];
    var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    var x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return (SHADOW[k] = c);
  }
  function sm(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  var howlOc = document.createElement('canvas');
  function howl(g, t, W, H, Q, target, qTop) {
    if (!HOWL_ON || !SIT.naturalWidth || !STAND.naturalWidth) return;
    var he = t - HOWL0 - 3000, n = REDUCE ? 0 : Math.floor(he / HOWL_MS), ht = REDUCE || he < 0 ? 9e9 : (he % HOWL_MS + HOWL_MS) % HOWL_MS;
    var up = ht < 450 ? sm(ht / 450) : ht < 4300 ? 1 : ht < 4750 ? 1 - sm((ht - 4300) / 450) : 0;
    var hd = ht < 650 ? 0 : ht < 950 ? sm((ht - 650) / 300) : ht < 3000 ? 1 : ht < 3350 ? 1 - sm((ht - 3000) / 350) : 0;
    var col = sk.dark ? 'rgb(6,8,22)' : 'rgb(32,40,70)', alpha = sk.dark ? .96 : .85, bx = W * .74, by = qTop - 2;
    var sh0 = shadowOf(SIT, col), h0 = 34, w0 = h0 * SIT.naturalWidth / SIT.naturalHeight;
    if (up < 1) { g.save(); g.globalAlpha = alpha * (1 - up); g.drawImage(sh0, bx - w0 / 2, by - h0 + up * 2, w0, h0); g.restore(); }
    var sh = shadowOf(STAND, col), dh = 38, dw = dh * STAND.naturalWidth / STAND.naturalHeight, x0 = bx - dw / 2, y0 = by - dh - (1 - up) * 3;
    var rot = HEAD.up * hd, px = x0 + HEAD.neck[0] * dw, py = y0 + HEAD.neck[1] * dh;
    var mdx = (HEAD.mouth[0] - HEAD.neck[0]) * dw, mdy = (HEAD.mouth[1] - HEAD.neck[1]) * dh;
    var mx = px + mdx * Math.cos(rot) - mdy * Math.sin(rot), my = py + mdx * Math.sin(rot) + mdy * Math.cos(rot);
    if (up > 0) {
      var ow = Math.ceil(dw + 80), oh = Math.ceil(dh + 60), od = Math.min(2, devicePixelRatio || 1);
      howlOc.width = ow * od; howlOc.height = oh * od; var o = howlOc.getContext('2d'); o.setTransform(od, 0, 0, od, 0, 0); o.translate(40 - x0, 50 - y0);
      var hx0 = x0 + HEAD.box[0] * dw - 30, hy0 = y0 + HEAD.box[1] * dh - 30, hx1 = x0 + HEAD.box[2] * dw, hy1 = y0 + HEAD.box[3] * dh;
      o.save(); o.beginPath(); o.rect(x0 - 40, y0 - 50, dw + 80, dh + 60); o.rect(hx0, hy0, hx1 - hx0, hy1 - hy0); o.clip('evenodd'); o.drawImage(sh, x0, y0, dw, dh); o.restore();
      o.fillStyle = col; o.beginPath(); o.ellipse(px - .1 * dw, py + .05 * dh, .17 * dw, .11 * dh * (.4 + .6 * hd), 0, 0, 7); o.fill();
      o.save(); o.translate(px, py); o.rotate(rot); o.translate(-px, -py);
      o.beginPath(); o.rect(hx0, hy0, hx1 - hx0 + 2, hy1 - hy0 + 2); o.clip(); o.drawImage(sh, x0, y0, dw, dh); o.restore();
      g.save(); g.globalAlpha = alpha * up; g.drawImage(howlOc, x0 - 40, y0 - 50, ow, oh); g.restore();
    }
    if (ht > 2300 && ht < 3100 && Q[target]) {
      var tq = Q[target], f = Math.max(0, 1 - Math.abs(ht - 2700) / 400), rr = 26 * f + 1, gl = g.createRadialGradient(tq.x, tq.y, 0, tq.x, tq.y, rr);
      gl.addColorStop(0, 'rgba(255,246,214,' + (.8 * f).toFixed(2) + ')'); gl.addColorStop(1, 'rgba(255,246,214,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(tq.x, tq.y, rr, 0, 7); g.fill();
    }
    if ((ht > 1100 && ht < 1580) || (ht > 1850 && ht < 2330)) {   // 입 위 짧은 직선 셋, 두 번 깜빡
      var bt = ht < 1580 ? ht - 1100 : ht - 1850, ba = Math.min(1, bt / 80) * Math.min(1, (480 - bt) / 80);
      g.save(); g.translate(mx, my - 2); g.strokeStyle = 'rgba(' + (sk.dark ? '240,242,255,' : '255,255,255,') + (.9 * ba).toFixed(2) + ')'; g.lineWidth = 2.2; g.lineCap = 'round';
      [-Math.PI / 2 - .95, -Math.PI / 2 - .35, -Math.PI / 2 + .25].forEach(function (aa) { g.beginPath(); g.moveTo(Math.cos(aa) * 5, Math.sin(aa) * 5); g.lineTo(Math.cos(aa) * 12, Math.sin(aa) * 12); g.stroke(); });
      g.restore();
    }
    var qt = ht - 12000;   // 깨알 혼잣말 — 아우 사이 한 번
    if (qt >= 0 && qt < 4200) {
      var list = walkedToday ? QUIP_DONE : QUIP, line = list[((n % list.length) + list.length) % list.length], k3 = qt / 4200, qa = Math.min(1, k3 / .1) * Math.min(1, (1 - k3) / .2);
      g.save(); g.font = '12px WalsonSans, sans-serif'; g.textAlign = 'right';
      g.fillStyle = (sk.dark ? 'rgba(232,228,214,' : 'rgba(29,36,64,') + (qa * .72).toFixed(2) + ')';
      g.fillText(line, Math.min(W - 14, bx + w0 * .45), by - h0 - 16 - k3 * 18); g.restore();
    }
  }

  // 별이 하나도 없을 때 — 별무리가 바깥 테두리를 동그랗게 말며 그린 뒤 얼굴 점을 콕콕(완성될 모양을 미리)
  var MW_MS = 8500, MW_SEG = 280, MW_HOP = 160, MW_GAP = 420, SWARM = [], swLast = 0;
  var MW_LINE = [], MW_TAP = [];
  P.forEach(function (p, j) { (p.outline ? MW_LINE : MW_TAP).push(j); });
  var mwTapT = MW_LINE.length * MW_SEG + 250;
  function swarmAt(x, y, n, spread, burst) {
    for (var i = 0; i < n; i++) {
      var an = Math.random() * 7, sp = burst ? .04 + Math.random() * .06 : 0;
      SWARM.push({ x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * spread, vx: burst ? Math.cos(an) * sp : (Math.random() - .5) * .03, vy: burst ? Math.sin(an) * sp : (Math.random() - .5) * .03 + .01,
        life: 0, max: 900 + Math.random() * 900, s: Math.random() < .18 ? 2.6 : 1 + Math.random(), ph: Math.random() * 6 });
    }
  }
  function glowAt(g, x, y, r, a) {
    var hg = g.createRadialGradient(x, y, 0, x, y, r);
    hg.addColorStop(0, 'rgba(255,248,220,' + a.toFixed(2) + ')'); hg.addColorStop(1, 'rgba(255,248,220,0)'); g.fillStyle = hg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  function milky(g, t, Q) {
    var el = REDUCE ? 1e9 : ((t - T0) % MW_MS + MW_MS) % MW_MS, gon = MW_SEG * (MW_LINE.length - 1), dt = Math.min(50, t - swLast || 16), pel = el - dt; swLast = t;
    var out = Q.map(function () { return 0; });
    MW_LINE.forEach(function (j, k) { var tp = el - k * MW_SEG; out[j] = REDUCE ? .55 : tp >= 0 ? Math.max(0, 1 - tp / 2600) * .85 : 0; });
    MW_TAP.forEach(function (j, i) { var tp = el - (mwTapT + i * MW_GAP); out[j] = REDUCE ? .55 : tp >= 0 ? Math.max(0, 1 - tp / 2400) : 0; });
    if (REDUCE) return out;
    if (el < gon + 120 && MW_LINE.length > 1) {
      var e = Math.min(gon - .01, el), k = Math.floor(e / MW_SEG), f = (e - k * MW_SEG) / MW_SEG;
      var A = Q[MW_LINE[k]], B = Q[MW_LINE[k + 1]], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L;
      var nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }
      var R = Math.max(7, Math.min(16, L / (2 * Math.PI) * 1.7)), w = f * 2 * Math.PI, al = f * L - R * Math.sin(w), pe = R * (1 - Math.cos(w));
      var hx = A.x + ux * al + nx * pe, hy = A.y + uy * al + ny * pe;
      swarmAt(hx, hy, 7, 5); glowAt(g, hx, hy, 18, .85);
    }
    MW_TAP.forEach(function (j, i) {
      var tHit = mwTapT + i * MW_GAP, from = Q[i ? MW_TAP[i - 1] : MW_LINE[MW_LINE.length - 1]], to = Q[j];
      var u = (el - (tHit - MW_HOP)) / MW_HOP;
      if (u >= 0 && u < 1) { var hx2 = from.x + (to.x - from.x) * u, hy2 = from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * 26; swarmAt(hx2, hy2, 3, 6); glowAt(g, hx2, hy2, 12, .7); }
      if (pel < tHit && el >= tHit) swarmAt(to.x, to.y, 26, 4, true);
      var v = (el - tHit) / 650;
      if (v >= 0 && v < 1) {
        glowAt(g, to.x, to.y, 16 + 14 * (1 - v), .95 * (1 - v));
        g.strokeStyle = 'rgba(255,246,214,' + (.7 * (1 - v)).toFixed(2) + ')'; g.lineWidth = 1.2; g.beginPath(); g.arc(to.x, to.y, 6 + v * 20, 0, 7); g.stroke();
      }
    });
    g.save(); if (sk.dark) g.globalCompositeOperation = 'lighter';
    for (var n = SWARM.length - 1; n >= 0; n--) {
      var d = SWARM[n]; d.life += dt; if (d.life > d.max) { SWARM.splice(n, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt;
      var a = (1 - d.life / d.max) * (.55 + .45 * Math.sin(d.life / 55 + d.ph));
      g.fillStyle = 'rgba(' + (sk.dark ? '255,240,200,' : '255,255,255,') + a.toFixed(2) + ')';
      if (d.s > 2.5) { g.strokeStyle = g.fillStyle; g.lineWidth = .9; var Ls = 4 + 3 * a; g.beginPath(); g.moveTo(d.x - Ls, d.y); g.lineTo(d.x + Ls, d.y); g.moveTo(d.x, d.y - Ls); g.lineTo(d.x, d.y + Ls); g.stroke(); }
      g.beginPath(); g.arc(d.x, d.y, d.s * .7, 0, 7); g.fill();
    }
    g.restore();
    if (SWARM.length > 900) SWARM.splice(0, SWARM.length - 900);
    return out;
  }

  // ── 별 그리기(12/12 가르시아 "동그란 흰 점으로 느껴지지 않게, 그렇다고 특정 문양도 아니게") ──
  //   작고 단단한 핵 + 지수처럼 옅어지는 빛무리(테 없음, 축이 천천히 도는 살짝 비대칭) + 고르지 않은 반짝임,
  //   큰 별엔 각도·길이가 별마다 다른 빛결 셋이 하나씩 나타났다 사라짐 — 늘 같은 십자·별 모양이 되지 않게
  var SPR = {}, FIG_INK = null, FIG_OFF = null;
  function figInk() {   // 밝은 하늘 — 흰 별자리 그림을 남색으로(흰 선은 파란 하늘에 묻힘)
    if (FIG_INK) return FIG_INK;
    var c = document.createElement('canvas'); c.width = FIG.naturalWidth; c.height = FIG.naturalHeight;
    var x = c.getContext('2d'); x.drawImage(FIG, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1c2e6a'; x.fillRect(0, 0, c.width, c.height);
    return (FIG_INK = c);
  }
  function sprite(c, warm) {
    var key = c.join(','), id = key + (warm ? 'w' : ''); if (SPR[id]) return SPR[id];
    var N = 96, cv2 = document.createElement('canvas'); cv2.width = cv2.height = N; var x = cv2.getContext('2d'), h = N / 2;
    var gr = x.createRadialGradient(h, h, 0, h, h, h);
    if (warm) {   // 밝은 하늘 — 흰 핵은 하늘에 묻혀서 핵부터 금빛, 둘레를 조금 더 진하게
      gr.addColorStop(0, 'rgba(255,252,236,1)'); gr.addColorStop(.05, 'rgba(255,226,120,1)'); gr.addColorStop(.11, 'rgba(' + key + ',.85)');
      gr.addColorStop(.2, 'rgba(' + key + ',.38)'); gr.addColorStop(.36, 'rgba(' + key + ',.12)'); gr.addColorStop(1, 'rgba(' + key + ',0)');
      x.fillStyle = gr; x.fillRect(0, 0, N, N); return (SPR[id] = cv2);
    }
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.06, 'rgba(255,255,255,.93)');
    gr.addColorStop(.12, 'rgba(' + key + ',.6)'); gr.addColorStop(.21, 'rgba(' + key + ',.25)'); gr.addColorStop(.35, 'rgba(' + key + ',.085)');
    gr.addColorStop(.6, 'rgba(' + key + ',.022)'); gr.addColorStop(1, 'rgba(' + key + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, N, N); return (SPR[id] = cv2);
  }
  function frac(v) { return v - Math.floor(v); }
  function colOf(h) {
    var c = S.todOf && h != null && isFinite(h) ? S.todOf(h).c : [255, 236, 200];
    return sk.dark ? c : [255, Math.round(178 + c[1] * .12), Math.round(40 + c[2] * .15)];   // 12/13 가르시아 "산책 탭 기본별 퀄리티" — 밝은 하늘에선 흰빛 대신 금빛(파란 하늘에 묻히지 않게)
  }
  function drawStar(g, x, y, r, c, a, k, t) {
    var sd = k < 0 ? frac(x * .0137 + y * .0091) * 50 : k * 7.31 + 3.7, night = !!sk.dark;
    var sc = REDUCE || CALM ? 1 : .8 + .2 * Math.sin(t / (210 + frac(sd) * 180) + sd) * Math.sin(t / (530 + frac(sd * 3) * 300) + sd * 2);
    if (!night) r *= 1.2;
    var D = r * (CALM ? 8 : 14), el = REDUCE || CALM ? 1 : 1 + .1 * Math.sin(t / 1700 + sd);   // 풍경은 빛무리를 좁게(12/14 "너무 밝게 빛나서 뭉개져 보여")
    if (!night && r >= 1) {   // 밝은 하늘 — 별 밑 옅은 남색 그늘로 또렷하게
      var sh = g.createRadialGradient(x, y, 0, x, y, r * 2.6);
      sh.addColorStop(0, 'rgba(24,44,104,' + (.3 * a).toFixed(3) + ')'); sh.addColorStop(1, 'rgba(24,44,104,0)');
      g.fillStyle = sh; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
    }
    g.save(); if (night) g.globalCompositeOperation = 'lighter';
    g.translate(x, y); g.rotate(sd + (CALM ? 0 : t / 9000)); g.scale(el, 1 / el);
    g.globalAlpha = Math.min(1, a * sc * (CALM ? .75 : 1)); g.drawImage(sprite(c, !night), -D / 2, -D / 2, D, D);
    g.restore();
    if (k < 0 || r < 1.6 || CALM) return;
    g.save(); if (night) g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    var col = 'rgba(' + c.join(',') + ',';
    for (var i = 0; i < 3; i++) {
      var u = frac(sd * (i + 1) * .618), tw = REDUCE ? .3 : Math.max(0, Math.sin(t / (700 + u * 1100) + sd * (i + 2)));
      tw = tw * tw; if (tw < .05) continue;
      var an = sd * 1.3 + i * (1.9 + u) + t / (24000 + u * 9000) * (i % 2 ? 1 : -1), ca = Math.cos(an), sa = Math.sin(an);
      var L1 = r * (2.6 + u * 3.6) * (.4 + .6 * tw), L2 = L1 * (.35 + frac(u * 7) * .45);
      var gr = g.createLinearGradient(x - ca * L2, y - sa * L2, x + ca * L1, y + sa * L1);
      gr.addColorStop(0, col + '0)'); gr.addColorStop(L2 / (L1 + L2), col + (.6 * tw * a).toFixed(3) + ')'); gr.addColorStop(1, col + '0)');
      g.strokeStyle = gr; g.lineWidth = .7; g.beginPath(); g.moveTo(x - ca * L2, y - sa * L2); g.lineTo(x + ca * L1, y + sa * L1); g.stroke();
    }
    g.restore();
  }
  function howlAt(t) { if (!HOWL_ON) return 9e9; var he = t - HOWL0 - 3000; return REDUCE || he < 0 ? 9e9 : (he % HOWL_MS + HOWL_MS) % HOWL_MS; }
  // 은하수(25일) — 한 번 그려 두고 다시 씀
  var GAL = null;
  function galaxyCv(W, H, cx, cy) {
    var key = W + 'x' + H + 'x' + Math.round(cy); if (GAL && GAL.key === key) return GAL.c;
    var dpr = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
    var x = c.getContext('2d'), L = Math.hypot(W, H), sd = 77;
    function r2() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    x.scale(dpr, dpr); x.translate(cx, cy); x.rotate(-.5);
    var gr = x.createLinearGradient(0, -95, 0, 95); gr.addColorStop(0, 'rgba(190,200,255,0)'); gr.addColorStop(.5, 'rgba(214,216,255,.17)'); gr.addColorStop(1, 'rgba(190,200,255,0)');
    x.fillStyle = gr; x.fillRect(-L, -95, 2 * L, 190);
    for (var i = 0; i < 1100; i++) {
      var u = (r2() + r2() + r2() - 1.5) / 1.5, px = (r2() - .5) * 1.2 * L, py = u * 85, z = r2() < .1 ? 1.4 : .8;
      x.fillStyle = 'rgba(236,238,255,' + ((.12 + r2() * .5) * (1 - Math.abs(u))).toFixed(3) + ')'; x.fillRect(px, py, z, z);
    }
    GAL = { key: key, c: c }; return c;
  }

  function sky(t) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (SCENE) { g.clearRect(0, 0, W, H); if (!CON_ON) { LAST = { shown: 0 }; return; } }   // 별자리를 끄면 풍경만(숫자 ✦는 그대로, 하늘을 누르면 3D 하늘)
    if (!SCENE)
    {
    var gr = g.createLinearGradient(0, 0, 0, H * .85); gr.addColorStop(0, 'rgb(' + sk.top + ')'); gr.addColorStop(1, 'rgb(' + sk.bot + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (SCENE) {} else if (ph === 'day') { var sg = g.createRadialGradient(W * .82, H * .1, 0, W * .82, H * .1, 120); sg.addColorStop(0, 'rgba(255,250,226,.85)'); sg.addColorStop(1, 'rgba(255,250,226,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); }
    if (ph === 'golden' || ph === 'sunset' || ph === 'dawn') { var gl = g.createRadialGradient(W * .3, H * .78, 0, W * .3, H * .78, 260); gl.addColorStop(0, ph === 'dawn' ? 'rgba(255,192,146,.55)' : 'rgba(255,170,100,.55)'); gl.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
    // 풍경 별자리 한 바퀴(12/14 가르시아 "형상 한 번 → 내 별을 점으로 → 선으로 이어졌다 → 반복 · 가만히 두면 좌우로 · 느리게" → 같은 날 "그림과 별이 겹쳐서 같이 바뀌는 방식")
    // 0~5초 그림 · 5~8초 그림 위로 별이 하나둘 떠오르며 그림이 옅어짐 · 8~13초 선이 차례로 이어짐 · 15~19초 선이 거꾸로 걷힘 · 19~23초 별이 옅어지며 그림이 다시 · ~26초 그림
    var CYC = CALM && !REDUCE, cs = CYC ? (t % 26000) / 1000 : 0, FIG_LOW = .15;
    var cFig = !CYC ? 1 : cs < 5 ? 1 : cs < 8 ? 1 - (1 - FIG_LOW) * sm((cs - 5) / 3) : cs < 19 ? FIG_LOW : cs < 23 ? FIG_LOW + (1 - FIG_LOW) * sm((cs - 19) / 4) : 1;
    // 12/23 가르시아 "형상 선을 미리 그려두지 말자" — 완성 전엔 그림 없이 별과 빈 고리가 늘 떠 있고, 켜진 별 사이 선만 이어졌다 걷힘
    var cDot = !CYC || !full ? 1 : cs < 5 ? 0 : cs < 19 ? 1 : cs < 23 ? 1 - sm((cs - 19) / 4) : 0;
    // 선은 켜진 별(내가 걸은 데)까지만 차례로 이어지고, 잠깐 머문 뒤 끝에서부터 거꾸로 한 번 걷힘(12/14 가르시아 "내가 그린 지점까지만 오고 역주행 한번")
    var cLine = !CYC ? 1 : cs < 8 ? 0 : cs < 13 ? sm((cs - 8) / 5) : cs < 15 ? 1 : cs < 19 ? 1 - sm((cs - 15) / 4) : 0;
    var cStar = function (k, n) { return !CYC || !full || cs >= 19 ? 1 : sm((cs - 5 - 2.2 * k / Math.max(1, n)) / .8); };   // 별 하나씩 떠오름
    var yaw = (REDUCE ? .2 : CALM ? Math.sin(t / 15000) * .25 : Math.sin(t / 6500) * .45) + DRAG.yaw;
    if (sk.star > .6 && !SCENE) BG.forEach(function (b) {
      var a = b.b * (sk.star - .5) * 2 * (.75 + .25 * Math.sin(t / 900 + b.tw)), x = ((b.x * W - yaw * 70 * b.d) % W + W) % W;
      g.fillStyle = 'rgba(230,234,255,' + a.toFixed(2) + ')'; g.fillRect(x, b.y * H, b.s, b.s);
    });
    if (!sk.dark && !SCENE) {
      g.fillStyle = 'rgba(255,255,255,' + (ph === 'day' ? .7 : .35) + ')';
      [[.12, .16, 1], [.62, .3, .8], [.86, .52, .6]].forEach(function (c, j) {
        var x = ((c[0] * W + t * .006 * (j + 1)) % (W + 120)) - 60, y = c[1] * H, s = 26 * c[2];
        g.beginPath(); g.ellipse(x, y, s * 1.6, s * .55, 0, 0, 7); g.ellipse(x - s * .7, y + 4, s, s * .45, 0, 0, 7); g.ellipse(x + s * .5, y - 6, s * .9, s * .55, 0, 0, 7); g.fill();
      });
    }
    // 별자리 — 위 숫자 줄과 아래 판 사이 가운데, 천천히 좌우로
    var hr = hero.getBoundingClientRect(), qTop = q.getBoundingClientRect().top - hr.top, top = 128, bot = qTop - (past.hidden ? 70 : 96);
    if (SCENE) bot = Math.min(bot, Math.max(top + 90, H * .33));   // 풍경 — 별자리는 그림 위쪽 하늘에만(길 끝·우리 개를 가리지 않게)
    var pTop = Math.round(qTop - 62) + 'px'; if (past.style.top !== pTop) past.style.top = pTop;
    var tilt = -.25, cx = W * .5, cy = (top + bot) / 2 - (full ? 8 : 0), scl = Math.min(W * .76 / (ex1 - ex0), Math.max(80, bot - top - (full ? 26 : 0)) / (ey1 - ey0));
    if (SCENE) { scl /= 3; cx = W * .5; cy = top + (bot - top) * .22; }   // 12/19 "조금만 더 위쪽" .42→.22   // 12/19 가르시아 "애매하게 하지 말고 하늘 정중앙" — 가운데, 숫자 줄 아래 하늘 한가운데(예전 오른쪽 W×.73·숫자 줄 높이)   // 12/14 "위로 더 올려" — 숫자 줄 높이까지   // 풍경 — 하늘에 작게(12/14 첫 판의 1/3), 위 숫자를 비켜 조금 오른쪽 · 같은 날 '하늘 가운데 크게'를 해 봤다가 가르시아 "별은 작게 보이고 별자리는 하늘 화면에서 크게 보니 부담"으로 되돌림
    var mx0 = (ex0 + ex1) / 2, my0 = (ey0 + ey1) / 2;
    function pj(x0, y0, z0) {
      var x = (x0 - mx0) * scl, y = (y0 - my0) * scl, z = (z0 || 0) * scl;
      var X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw);
      var Y = y * Math.cos(tilt) - Z * Math.sin(tilt); Z = y * Math.sin(tilt) + Z * Math.cos(tilt);
      var f = 300 / (Z + 300); return { x: cx + X * f, y: cy + Y * f, f: f };
    }
    var Q = P.map(function (p, j) { return pj(p.x, p.y, NEWFIG ? 0 : DEPTH[j]); });   // 새 온몸 별자리는 그림과 한 판(깊이 없음) — 끌면 같이 돎
    ITEMS.forEach(function (it) { it.q = it.j != null ? Q[it.j] : pj(it.x, it.y, NEWFIG ? 0 : it.z); });
    // 선마다 화면 점 — 윤곽 따라가는 선(새 별자리)이면 윤곽 점, 아니면 두 별(e[0] → e[1] 차례)
    var QL = EDGES.map(function (e, i) { var raw = PATHS && PATHS[i]; return raw ? raw.map(function (q) { return pj(q[0], q[1], 0); }) : [Q[e[0]], Q[e[1]]]; });
    var line = function (i, pr) { S.strokePoly ? S.strokePoly(g, QL[i], pr == null ? 1 : pr) : (g.beginPath(), g.moveTo(QL[i][0].x, QL[i][0].y), g.lineTo(QL[i][1].x, QL[i][1].y), g.stroke()); };
    var shown = REDUCE || CALM ? ITEMS.length : Math.max(0, Math.min(ITEMS.length, Math.floor((t - FILL0) / STEP))), lit = {};
    for (var j0 = 0; j0 < Math.min(shown, st); j0++) lit[j0] = 1;
    var done = shown >= ITEMS.length, bright = !sk.dark;
    LAST = { shown: shown };
    // ④ 은하수(25일) — 별자리 뒤로 비스듬한 띠
    if (galaxy) { var gcv = galaxyCv(W, H, cx, cy); g.save(); g.globalAlpha = bright ? .35 : .85; g.drawImage(gcv, 0, 0, W, H); g.restore(); }
    // ③ 별자리 그림 — 완성 전엔 아주 흐리게(무엇이 완성되는지), 완성하면 밝게
    var hp = howlAt(t), F0 = NEWFIG ? .14 + .36 * Math.min(st, GOAL) / GOAL : .07, F1 = NEWFIG ? .62 : .21, figA = full ? F1 : F0;
    if (REVEAL && !REDUCE) { var rv = t - FILL_END; figA = rv < 0 ? F0 : rv < 1600 ? F0 + (NEWFIG ? .95 - F0 : .5) * sm(rv / 1600) : rv < 4400 ? (NEWFIG ? .95 : .57) - (NEWFIG ? .33 : .36) * sm((rv - 1600) / 2800) : F1; }
    if (borum && !CALM) figA += .05 + .04 * Math.sin(t / 1800);
    if (full && hp > 2300 && hp < 3500) figA += .22 * Math.max(0, 1 - Math.abs(hp - 2800) / 700);   // ⑦ 아우에 별자리가 답함
    if (CYC) figA = .6 * cFig;
    var thin = SPARSE && bright; if (thin) figA = .75;   // 낮엔 그림이 옅어졌다 별로 바뀌지 않고 선 그대로
    if (!full) figA = 0;   // 12/23 가르시아 "형상 선을 미리 그려두지 말자" — 그림은 완성한 달에만
    figA *= FIG_DIM;   // 12/16 가르시아 "배경 그림은 좀 더 연하게"
    if (FIG.naturalWidth && figA > .01) {
      // 그림을 칸으로 나눠 칸마다 원근대로(한 장을 비스듬히 펴면 돌릴수록 별에서 어긋남 — 12/13 가르시아 "드래그하면 그림하고 별자리하고 반대로")
      var dpr2 = Math.min(2, window.devicePixelRatio || 1), src = bright ? figInk() : FIG, iw = FIG.naturalWidth, ih = FIG.naturalHeight;
      var NX = 10, NY = 6, cw = iw / NX, ch = ih / NY, M = 1;
      // 칸끼리 1점씩 겹쳐 따로 판에 '밝은 쪽'으로 모은 뒤 한 번에(겹친 곳이 두 번 밝아지거나 틈이 보이지 않게)
      var cvv = g.canvas; if (!FIG_OFF || FIG_OFF.width !== cvv.width || FIG_OFF.height !== cvv.height) { FIG_OFF = document.createElement('canvas'); FIG_OFF.width = cvv.width; FIG_OFF.height = cvv.height; }
      var fo = FIG_OFF.getContext('2d'); fo.setTransform(1, 0, 0, 1, 0, 0); fo.clearRect(0, 0, FIG_OFF.width, FIG_OFF.height); fo.globalCompositeOperation = 'lighten';
      for (var gy = 0; gy < NY; gy++) for (var gx = 0; gx < NX; gx++) {
        var u0 = gx * cw / FIG_S, v0 = gy * ch / FIG_S, du = cw / FIG_S, dv = ch / FIG_S;
        var c0 = pj(u0, v0, 0), c1 = pj(u0 + du, v0, 0), c2 = pj(u0, v0 + dv, 0);
        var ax = (c1.x - c0.x) / du, ay = (c1.y - c0.y) / du, bx = (c2.x - c0.x) / dv, by = (c2.y - c0.y) / dv;
        var sx0 = Math.max(0, gx * cw - M), sy0 = Math.max(0, gy * ch - M), sx1 = Math.min(iw, (gx + 1) * cw + M), sy1 = Math.min(ih, (gy + 1) * ch + M);
        fo.setTransform(dpr2 * ax, dpr2 * ay, dpr2 * bx, dpr2 * by, dpr2 * c0.x, dpr2 * c0.y);
        fo.drawImage(src, sx0, sy0, sx1 - sx0, sy1 - sy0, (sx0 - gx * cw) / FIG_S, (sy0 - gy * ch) / FIG_S, (sx1 - sx0) / FIG_S, (sy1 - sy0) / FIG_S);
      }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, figA * (bright ? (figA > .15 ? .95 : 1.6) : 1)); if (!bright) g.globalCompositeOperation = 'lighter';   // 밝은 하늘 남색 그림 — 완성 뒤엔 진해지지 않게
      g.drawImage(FIG_OFF, 0, 0);
      g.restore();
    }
    var mw = st === 0 && !CALM ? milky(g, t, Q) : null;
    if (mw) {
      EDGES.forEach(function (e) {
        var a2 = Math.min(mw[e[0]], mw[e[1]]); if (a2 < .02) return;
        var pl = QL[EDGES.indexOf(e)], di = 0;
        for (var pk = 1; pk < pl.length; pk++) {
          var A = pl[pk - 1], B = pl[pk], len = Math.hypot(B.x - A.x, B.y - A.y), nd = Math.max(1, Math.floor(len / 6));
          for (var dj = pl.length > 2 ? 0 : 1; dj < nd; dj++, di++) {
            var fr = dj / nd, sd = (e[0] * 31 + e[1] * 17 + di * 7) % 13, jx = ((sd % 5) - 2) * .7, jy = ((sd % 3) - 1) * .7, tw = .35 + .65 * Math.max(0, Math.sin(t / 140 + sd * 1.7 + di));
            g.fillStyle = (bright ? 'rgba(255,255,255,' : 'rgba(255,236,190,') + (a2 * tw).toFixed(2) + ')';
            g.beginPath(); g.arc(A.x + (B.x - A.x) * fr + jx, A.y + (B.y - A.y) * fr + jy, sd % 4 === 0 ? 1.3 : .8, 0, 7); g.fill();
          }
        }
      });
    }
    // 별·선은 따로 판에 그려 한꺼번에 옅게(그림과 겹쳐 바뀌게 — 별 그리기가 투명도를 직접 정해서)
    if (thin) sparseSky(g, Q, QL, lit);
    var gMain = g;
    if (CYC && !thin) {
      if (cDot <= .005) g = null;
      else { if (!DOT_OFF || DOT_OFF.width !== cv.width || DOT_OFF.height !== cv.height) { DOT_OFF = document.createElement('canvas'); DOT_OFF.width = cv.width; DOT_OFF.height = cv.height; }
        g = DOT_OFF.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, DOT_OFF.width, DOT_OFF.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    }
    if (g && !thin) {
    // ① 아직 안 이어진 줄 — 점선으로 늘 보이게(풍경에선 안 그림 — 선은 차례로 이어지는 것만)
    g.lineCap = 'round';
    g.strokeStyle = bright ? 'rgba(28,46,106,.3)' : 'rgba(205,212,255,.2)'; g.lineWidth = .9; g.setLineDash([1.5, 5]);
    g.lineJoin = 'round';
    if (!CALM) EDGES.forEach(function (e, i) { if (lit[e[0]] && lit[e[1]]) return; line(i); });
    g.setLineDash([]);
    // 이어진 줄 — 15일부터 금빛
    var c0 = borum ? '255,214,120,' : bright ? '255,250,232,' : '255,226,160,';
    var litN = 0, litK = 0; EDGES.forEach(function (e) { if (lit[e[0]] && lit[e[1]]) litN++; });
    EDGES.forEach(function (e, i) {
      if (!(lit[e[0]] && lit[e[1]])) return;
      var pr = CYC ? Math.max(0, Math.min(1, cLine * litN - litK)) : 1; litK++;
      if (pr <= 0) return;
      var line0 = line; line = function (k) { line0(k, pr); };
      if (bright) { g.strokeStyle = 'rgba(24,44,104,.2)'; g.lineWidth = 2.6; line(i); }   // 밝은 하늘 — 남색 밑줄
      g.strokeStyle = 'rgba(' + c0 + (borum ? .16 : bright ? .1 : .1) + ')'; g.lineWidth = borum ? 5.5 : 4.5; line(i);
      g.strokeStyle = 'rgba(' + c0 + (borum ? .55 : bright ? .9 : PATHS ? .5 : .34) + ')'; g.lineWidth = borum ? 1.3 : bright ? 1.1 : PATHS ? 1.1 : 1; line(i);   // 12/14 곡선은 은은하게(.8·1.4에서 낮춤)
      line = line0;
    });
    // 흐르는 빛 — 켜진 줄이 이어진 묶음 하나를 따라, 21초마다
    var runs = [], cur = null;
    EDGES.forEach(function (e, i) { if (lit[e[0]] && lit[e[1]]) { if (!cur || EDGES[cur[cur.length - 1]][1] !== e[0]) runs.push(cur = []); cur.push(i); } else cur = null; });
    if (runs.length && !REDUCE && !CALM) {
      var PM = 21000, base = t - FILL_END, cyc = Math.floor(base / PM), pt = (base % PM + PM) % PM;
      var run = runs[((cyc % runs.length) + runs.length) % runs.length], dur = (500 + run.length * 330) / 1.5 * (PATHS ? 1.6 : 1);
      if (cyc >= 0 && pt < dur + 500) {
        var pts = [QL[run[0]][0]]; run.forEach(function (i) { pts = pts.concat(QL[i].slice(1)); });
        if (cyc % 2) pts.reverse();
        var lens = [], tot = 0;
        for (var pi = 1; pi < pts.length; pi++) { var L2 = Math.hypot(pts[pi].x - pts[pi - 1].x, pts[pi].y - pts[pi - 1].y); lens.push(L2); tot += L2; }
        var head = Math.min(1, pt / dur) * tot, tail = Math.max(0, head - 90), fade = pt > dur ? 1 - (pt - dur) / 500 : 1;
        var at = function (d) { for (var k = 0; k < lens.length; k++) { if (d <= lens[k] || k === lens.length - 1) { var f = Math.min(1, d / (lens[k] || 1)); return { x: pts[k].x + (pts[k + 1].x - pts[k].x) * f, y: pts[k].y + (pts[k + 1].y - pts[k].y) * f }; } d -= lens[k]; } };
        for (var si = 0; si < 18; si++) {
          var p0 = at(tail + (head - tail) * si / 18), p1 = at(tail + (head - tail) * (si + 1) / 18), w = (si + 1) / 18;
          g.strokeStyle = 'rgba(' + (bright ? '255,255,255,' : '255,240,200,') + (w * .9 * fade).toFixed(2) + ')'; g.lineWidth = .8 + w * 1.6;
          g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
        }
        var hpt = at(head); glowAt(g, hpt.x, hpt.y, 9, .85 * fade);
      }
    }
    g.lineCap = 'butt';
    // ① 아직 안 켜진 자리 — 큰 별 자리는 빈 고리(목표 8개), 이음 자리는 작은 점
    Q.forEach(function (q2, j) {
      if (lit[j]) return;
      g.fillStyle = bright ? 'rgba(28,46,106,.4)' : 'rgba(205,212,255,.32)'; g.beginPath(); g.arc(q2.x, q2.y, .9, 0, 7); g.fill();
      if (!MAJOR[j]) return;
      g.strokeStyle = bright ? 'rgba(28,46,106,.42)' : 'rgba(205,212,255,.3)'; g.lineWidth = .9;
      g.beginPath(); g.arc(q2.x, q2.y, 3.6 * q2.f, 0, 7); g.stroke();
    });
    // 같은 날 두 번째 산책 — 그날 별 옆 아주 작은 별(기록)
    var nk = {};
    NEAR.forEach(function (o) {
      if (!lit[o.near]) return; var k = nk[o.near] = (nk[o.near] || 0) + 1, c = Q[o.near], an = k * 2.4 + o.near * .9;
      drawStar(g, c.x + Math.cos(an) * (10 + 3 * k) * c.f, c.y + Math.sin(an) * (10 + 3 * k) * c.f, 1.1 * c.f, colOf(o.h), .7, -1, t);
    });
    // ⑤ 별 — 크기 = 걸은 분, 색 = 시간대, 가장 최근 별은 숨 쉬듯
    var labY = -1;
    ITEMS.forEach(function (it, k) {
      if (k >= shown) return;
      var cst = cStar(k, ITEMS.length); if (cst <= .01) return;
      var q2 = it.q, s2 = it.s || {}, c = colOf(s2.h), age = t - (FILL0 + (k + 1) * STEP);
      var lv = !S.liveStar || S.liveStar(s2);   // 12/14 켜고 걸은 별만 빛살 — 적은 별은 은은한 점
      if (it.kind === 'minor') { drawStar(g, q2.x, q2.y, 1.25 * q2.f * cst, c, lv ? .75 : .55, -1, t); return; }
      var rr = (1.9 + 2.3 * S.starSize(s2.min || 0)) * q2.f * (it.kind === 'extra' ? .92 : 1);
      var pop = !REDUCE && !CALM && age >= 0 && age < 520 ? 1 + .9 * (1 - age / 520) : 1;
      if (k === LATEST && done && !CALM) {   // 숨 쉬는 둘레
        var br = .5 + .5 * Math.sin(t / 950);
        g.save(); if (!bright) g.globalCompositeOperation = 'lighter'; g.globalAlpha = .18 + .22 * br; g.drawImage(sprite(c), q2.x - rr * 9, q2.y - rr * 9, rr * 18, rr * 18); g.restore();
      }
      if (lv) {   // 켜고 걸은 별 — 늘 옅은 빛무리 한 겹 더(빛살은 깜빡여서 그것만으론 안 보일 때가 있음)
        g.save(); if (!bright) g.globalCompositeOperation = 'lighter'; g.globalAlpha = .28; g.drawImage(sprite(c), q2.x - rr * cst * 6, q2.y - rr * cst * 6, rr * cst * 12, rr * cst * 12); g.restore();
        drawStar(g, q2.x, q2.y, rr * pop * cst, c, 1, k, t);
      }
      else drawStar(g, q2.x, q2.y, rr * pop * cst * .9, c, .7, -1, t);
    });
    // 날짜 이름표는 뺌(12/14 가르시아 "일자별 표시 빼줘") — 별을 누르면 별자리 보러 갈지 물음
    // 완성하면 눈이 반짝 + 이름표
    if (full && done) {
      P.map(function (p, j) { return p.eye ? j : -1; }).filter(function (j) { return j >= 0; }).forEach(function (j, i) { if (!Q[j]) return; var e1 = CALM ? .5 : .5 + .5 * Math.sin(t / 1300 + i * 1.7); drawStar(g, Q[j].x, Q[j].y, (1.4 + .5 * e1) * Q[j].f, [235, 242, 255], .55 + .4 * e1, 90 + i, t); });
      var ly = -1; Q.forEach(function (q2) { ly = Math.max(ly, q2.y); });
      var la = REVEAL && !REDUCE ? sm((t - FILL_END - 900) / 900) : 1;
      if (la > 0 && !SCENE) {   // 12/19 가르시아 "별자리에 글씨는 빼줘" — 풍경엔 'OO자리 · O월' 이름표 없음
        g.font = '700 14px WalsonSans, sans-serif'; g.textAlign = 'center';
        g.fillStyle = (borum ? 'rgba(255,214,120,' : bright ? 'rgba(29,36,64,' : 'rgba(243,236,217,') + (.85 * la).toFixed(2) + ')';
        g.fillText(STAR_NAME + ' · ' + (mo + 1) + '월', cx, SCENE ? ly + 24 : Math.min(bot + 18, ly + 30));   // 풍경은 가장 아래 별 밑(12/14 — 예전엔 별에 겹칠 때가 있었음)
      }
    }
    }
    if (CYC && g && !thin) { gMain.save(); gMain.setTransform(1, 0, 0, 1, 0, 0); gMain.globalAlpha = cDot; gMain.drawImage(DOT_OFF, 0, 0); gMain.restore(); }
    g = gMain;
    var tp = full ? Q[12] : LATEST >= 0 && ITEMS[LATEST].q ? ITEMS[LATEST].q : Q[0];
    if (SCENE) return;
    g.fillStyle = sk.hill[0];
    g.beginPath(); g.moveTo(0, H * .86); g.bezierCurveTo(W * .3, H * .79, W * .55, H * .82, W, H * .76); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    howl(g, t, W, H, [tp], st || full ? 0 : -1, qTop);
    g.fillStyle = sk.hill[1];
    g.beginPath(); g.moveTo(0, H * .91); g.bezierCurveTo(W * .35, H * .87, W * .7, H * .94, W, H * .89); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  }

  // ── 야외 풍경 그림·우리 개 ──
  var SV = 3;
  // 맑은 낮 하늘 구름(12/14 가르시아 "낮 하늘에 구름 시험으로" → "모두에게 켜줘" — ?cloud=0이면 이 탭 세션 동안 끔)
  // 그림 없이 앱이 그린 옅은 뭉게구름 둘, 건물 위 하늘 아래쪽을 1~2분에 한 번 천천히 지나감 — 맑은 낮(.day)에만
  function sceneClouds() {
    var box = document.createElement('div'); box.className = 'wsh-cl'; box.setAttribute('aria-hidden', 'true');
    [[0, 200, 30, 150, -40], [1, 140, 36, 210, -150]].forEach(function (c) {
      var W2 = c[1], H2 = Math.round(W2 * .42), k = 2, cv2 = document.createElement('canvas'); cv2.width = W2 * k; cv2.height = H2 * k;
      var x = cv2.getContext('2d'); x.scale(k, k);
      var seed = c[0] * 7 + 3, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      var base = H2 * .86, puffs = [[.2, .21], [.36, .33], [.55, .29], [.72, .22], [.86, .15]].map(function (p) { return [p[0] * W2 + (rnd() - .5) * 8, base - p[1] * H2 * (0.9 + rnd() * .2), p[1] * H2 * (1 + rnd() * .15)]; });   // 맨 위 뭉치도 판 안에(잘리지 않게)
      x.filter = 'blur(1.2px)'; x.fillStyle = '#ffffff';
      puffs.forEach(function (p) { x.beginPath(); x.arc(p[0], p[1] + p[2] * .25, p[2], 0, 7); x.fill(); });
      x.beginPath(); x.ellipse(W2 * .52, base - 4, W2 * .42, H2 * .16, 0, 0, 7); x.fill();
      x.globalCompositeOperation = 'destination-in';   // 밑은 평평하되 끝은 부드럽게 옅어짐
      var fm = x.createLinearGradient(0, base - 10, 0, base + 3); fm.addColorStop(0, '#000'); fm.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = fm; x.fillRect(0, 0, W2, H2); x.globalCompositeOperation = 'source-over';
      x.filter = 'none'; x.globalCompositeOperation = 'source-atop';
      var gr = x.createLinearGradient(0, base - H2 * .5, 0, base); gr.addColorStop(0, 'rgba(206,224,240,0)'); gr.addColorStop(1, 'rgba(178,202,226,.6)');
      x.fillStyle = gr; x.fillRect(0, 0, W2, H2);
      cv2.className = 'wsh-cl' + c[0]; cv2.style.cssText = 'width:' + W2 + 'px;height:' + H2 + 'px;top:' + c[2] + '%;animation-duration:' + c[3] + 's;animation-delay:' + c[4] + 's;';
      box.appendChild(cv2);
    });
    return box;
  }
  // ── 시간대 × 날씨(12/16) ──
  //   그림(층)은 받은 것만 SCENE_IMGS에 — 새벽(dawn)·비 오는 밤(night_rain)·눈 낮(snow)·눈 밤(night_snow) 그림을 받으면 _dev/walk-scene-layers2.py TIMES에 더하고 여기 1로.
  //   받기 전엔 있는 그림에 색을 입혀 대신(g-dawn 새벽빛 · g-dim 흐린 새벽·저녁 · g-nwet 흐린·비·눈 밤 — 달·별 가림), 비·눈은 내리는 것(wsh-fx 캔버스)을 늘 앱이 그림.
  //   시험: ?sky=dawn|day|dusk|night · ?wx=clear|cloudy|rain|snow
  var SCENE_IMGS = { day: 1, cloudy: 1, dusk: 1, night: 1, dawn: 1, night_rain: 1, snow: 1, night_snow: 1 };   // 12/16 넷 받음
  var WX_FORCE = (location.search.match(/[?&]wx=(clear|partly|cloudy|rain|snow)\b/) || [])[1] || null;
  function sceneLook(kind) {
    var w = kind === 'rain' ? 'rain' : kind === 'snow' ? 'snow' : kind === 'cloudy' ? 'cloudy' : 'clear', img, g = '';
    if (ph === 'night') {
      img = w === 'rain' && SCENE_IMGS.night_rain ? 'night_rain' : w === 'snow' && SCENE_IMGS.night_snow ? 'night_snow' : 'night';
      if (w !== 'clear' && img === 'night') g = 'g-nwet';
    } else if (w === 'clear') {
      img = ph === 'dawn' ? (SCENE_IMGS.dawn ? 'dawn' : 'day') : ph;
      if (ph === 'dawn' && img === 'day') g = 'g-dawn';
    } else {
      img = w === 'snow' && SCENE_IMGS.snow ? 'snow' : 'cloudy';
      if (ph === 'dawn') g = 'g-dim g-dimdawn'; else if (ph === 'dusk') g = 'g-dim';
    }
    // 다른 곳(우리 개 빛·실루엣 색)이 읽는 바탕 이름은 넷 중 하나
    var base = /^night/.test(img) ? 'night' : img === 'snow' ? 'cloudy' : img === 'dawn' ? 'day' : img;
    return { img: img, g: g, w: w, base: base };
  }
  // 12/20 산책 시작 연출 렉 — 산책 화면이 이어 그릴 한 장 풍경(층으로 그릴 땐 이 화면이 안 받음)을 쉴 때 미리 받아 둠(같은 주소라 넘어가면 캐시에서 바로)
  var introWarmed = '';
  function introWarm(name) {
    if (introWarmed === name) return; introWarmed = name;
    var f = function () { var im = new Image(); im.src = 'icons/walk-scene/bg_' + name + '.webp?v=' + SV; };
    setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 1500 }); else f(); }, 2500);
  }
  var sceneName = '';   // 12/20 산책 시작 연출 — 지금 보이는 풍경 그림 이름(go.html이 이어 받음)
  function sceneSet(kind) {
    if (!SCENE) return;
    if (WX_FORCE) kind = WX_FORCE;
    var L = sceneLook(kind);
    hero.classList.remove('day', 'cloudy', 'dusk', 'night', 'dawn', 'g-dawn', 'g-dim', 'g-dimdawn', 'g-nwet');
    hero.classList.add(L.base); if (L.g) L.g.split(' ').forEach(function (c) { hero.classList.add(c); });
    sceneKind = kind; sceneName = L.img;
    fxSet(L.w); hero.classList.toggle('wx-rain', L.w === 'rain');
    var name = L.img;
    if (LAY_ON) { introWarm(name); if (layState === 'off') layStart(name); else layApply(name); return; }   // 풍경 층(위 '풍경 층') — 한 장 그림은 층을 못 받았을 때만
    var u = 'url(icons/walk-scene/bg_' + name + '.webp?v=' + SV + ')';
    if (sceneBg.style.backgroundImage !== u) { sceneBg.style.backgroundImage = u; sceneBgb.style.backgroundImage = u; }
  }
  // 색 덧칠 막 + 비·눈 캔버스 — 풍경 층 위, 별자리 캔버스 아래
  var fxTint = null, fxCv = null, fxW = '', fxDrops = [], fxRaf = 0, fxLast = 0, fxDpr = 1, fxSz = [0, 0];
  if (SCENE) {
    css.appendChild(document.createTextNode(
      '.wsh-tint,.wsh-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}' +
      '.wsh-tint{display:none;}' +
      '.wsh.g-dawn .wsh-bg,.wsh.g-dawn .wsh-lay{filter:brightness(.88) saturate(.78);}' +
      '.wsh.g-dawn .wsh-tint{display:block;mix-blend-mode:multiply;background:linear-gradient(180deg,rgba(150,160,225,.85) 0%,rgba(236,196,206,.9) 38%,rgba(250,214,196,.85) 52%,rgba(178,184,222,.7) 75%,rgba(170,176,214,.7) 100%);}' +
      '.wsh.g-dim .wsh-bg,.wsh.g-dim .wsh-lay{filter:brightness(.72) saturate(.82);}' +
      '.wsh.g-dimdawn .wsh-tint{display:block;mix-blend-mode:multiply;background:linear-gradient(180deg,rgba(176,184,222,.9),rgba(214,210,226,.7) 55%,rgba(200,204,222,.6));}' +
      '.wsh.g-nwet .wsh-bg,.wsh.g-nwet .wsh-lay{filter:brightness(.82) saturate(.75);}' +
      '.wsh.g-nwet .wsh-tint{display:block;background:linear-gradient(180deg,rgba(34,38,54,.92) 0%,rgba(40,44,60,.78) 26%,rgba(44,48,64,.35) 44%,rgba(40,44,60,0) 58%);}'));
  }
  function fxPlace() {
    if (!SCENE) return;
    if (!fxTint) { fxTint = document.createElement('div'); fxTint.className = 'wsh-tint'; fxCv = document.createElement('canvas'); fxCv.className = 'wsh-fx'; fxCv.setAttribute('aria-hidden', 'true'); }
    hero.insertBefore(fxTint, cv); hero.insertBefore(fxCv, cv);
  }
  function fxSize() {
    var r = hero.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    fxDpr = Math.min(2, window.devicePixelRatio || 1);
    if (w === fxSz[0] && h === fxSz[1]) return false;
    fxSz = [w, h]; fxCv.width = Math.round(w * fxDpr); fxCv.height = Math.round(h * fxDpr); return true;
  }
  function fxSeed() {
    var w = fxSz[0], h = fxSz[1], night = ph === 'night', n;
    fxDrops = [];
    if (fxW === 'rain') {
      n = Math.round(w * h / (night ? 2600 : 2200));
      for (var i = 0; i < n; i++) fxDrops.push({ x: Math.random() * w * 1.2 - w * .1, y: Math.random() * h, l: 12 + Math.random() * 16, v: 700 + Math.random() * 450, a: .25 + Math.random() * .35 });
    } else if (fxW === 'snow') {
      n = Math.round(w * h / 3400);
      for (var j = 0; j < n; j++) { var r = .8 + Math.random() * 2.4; fxDrops.push({ x: Math.random() * w, y: Math.random() * h, r: r, v: 16 + r * 14 + Math.random() * 14, p: Math.random() * 7, s: .6 + Math.random() * .9, a: .55 + Math.random() * .4 }); }
    }
    fxRip = [];
  }
  var fxRip = [];
  function fxDraw(dt) {
    var g = fxCv.getContext('2d'), w = fxSz[0], h = fxSz[1], night = ph === 'night';
    g.setTransform(fxDpr, 0, 0, fxDpr, 0, 0); g.clearRect(0, 0, w, h);
    if (fxW === 'rain') {
      var slant = .16, col = night ? '205,214,240' : '236,242,250';
      g.lineCap = 'round'; g.lineWidth = night ? 1 : 1.2;
      fxDrops.forEach(function (d) {
        d.y += d.v * dt; d.x += d.v * dt * slant;
        if (d.y - d.l > h) {
          if (Math.random() < .35 && fxRip.length < 26) { var gy = h * (.66 + Math.random() * .26); fxRip.push({ x: Math.random() * w, y: gy, t: 0 }); }
          d.y = -Math.random() * 40; d.x = Math.random() * w * 1.2 - w * .1;
        }
        g.strokeStyle = 'rgba(' + col + ',' + (d.a * (night ? .75 : .9)) + ')';
        g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * slant, d.y - d.l); g.stroke();
      });
      // 길 위 빗방울 동그라미(가로로 납작) — 밤엔 가로등 빛처럼 조금 밝게
      g.lineWidth = 1;
      fxRip = fxRip.filter(function (r) {
        r.t += dt; var k = r.t / .55; if (k >= 1) return false;
        var rad = 2 + k * 11 * (r.y / h);
        g.strokeStyle = 'rgba(' + col + ',' + ((1 - k) * (night ? .5 : .45)) + ')';
        g.beginPath(); g.ellipse(r.x, r.y, rad, rad * .32, 0, 0, 7); g.stroke(); return true;
      });
    } else if (fxW === 'snow') {
      var t = performance.now() / 1000;
      fxDrops.forEach(function (d) {
        d.y += d.v * dt; d.x += Math.sin(t * d.s + d.p) * 14 * dt;
        if (d.y - d.r > h) { d.y = -d.r - Math.random() * 30; d.x = Math.random() * w; }
        g.fillStyle = night ? 'rgba(226,232,252,' + d.a * .85 + ')' : 'rgba(255,255,255,' + d.a + ')';
        g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
      });
    }
  }
  function fxLoop(now) {
    fxRaf = 0;
    if (!fxW || document.hidden) return;
    var dt = fxLast ? Math.min(.05, (now - fxLast) / 1000) : 0; fxLast = now;
    if (fxSize()) fxSeed();
    fxDraw(dt);
    if (!REDUCE) fxRaf = requestAnimationFrame(fxLoop);
  }
  function fxKick() { if (fxW && !fxRaf && !document.hidden) { fxLast = 0; fxRaf = requestAnimationFrame(fxLoop); } }
  function fxSet(w) {
    if (!SCENE) return;
    fxPlace();
    var nw = w === 'rain' || w === 'snow' ? w : '';
    if (nw === fxW) return;
    fxW = nw;
    if (!fxW) { if (fxRaf) cancelAnimationFrame(fxRaf); fxRaf = 0; var g0 = fxCv.getContext('2d'); g0.setTransform(1, 0, 0, 1, 0, 0); g0.clearRect(0, 0, fxCv.width, fxCv.height); return; }
    fxSz = [0, 0];   // 새로 뿌림
    if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = 0; }
    requestAnimationFrame(function () { fxSize(); fxSeed(); if (REDUCE) fxDraw(0); else fxKick(); });
  }
  if (SCENE) { document.addEventListener('visibilitychange', fxKick); window.addEventListener('resize', fxKick); }
  // 견종 → 뒤에서 본 그림: 받은 견종(dogs.json)은 그 그림, 아니면 귀 모양 셋(늘어진 귀 drop · 복슬 fluff · 선 귀 prick)
  var EAR = { jindo: 'prick', shiba: 'prick', maltese: 'drop', poodle: 'fluff', pom: 'prick', bichon: 'fluff', maltipoo: 'fluff', chihuahua: 'prick', chihuahua_long: 'prick', shihtzu: 'drop',
    yorkie: 'prick', golden: 'drop', beagle: 'drop', corgi: 'prick', dachs: 'drop', frenchie: 'prick', husky: 'prick', schnauzer: 'drop', cocker: 'drop', bordercollie: 'drop',
    spitz: 'prick', sheltie: 'drop', greyhound: 'drop', minpin: 'prick', bedlington: 'fluff' };
  var LINE_NOSE = { drop: [.996, .197], fluff: [.996, .236], prick: [.997, .256] };
  // 역광 실루엣 비교판(12/14 가르시아 "얼룩을 못 그려서 우리 개 같지 않을까 봐 실루엣으로 · 그렇다고 투명할 순 없잖아" → "역광 실루엣 비교판 만들어서 올려줘"):
  //   강아지가 빛이 있는 산책로 쪽을 보고 서 있어서 몸은 그늘진 한 덩어리, 빛을 받는 윗가장자리만 얇게 빛남 — 무늬·털 색이 안 보이는 게 자연스럽게.
  //   ?dogsil=1이면 이 탭 세션 동안 켜짐(?dogsil=0 끔). 빛 색은 시간대(낮 햇빛 · 흐림 · 노을 · 밤 가로등)
  //   12/14 가르시아 "검게 나와서 좀 그래 · 투명도 어색하지?" → "장면 색 실루엣 비교판": ?dogsil=2 — 검정 대신 그 시간대 풍경의 중간 톤으로 칠한 실루엣(그림책 종이 오리기), 털결은 조금 더
  //   12/15 가르시아 "dogsil=3 기본으로 적용해줘": 앞모습(정면 가운데 · 누르면 왼쪽 길가 옆모습)이 기본 — ?dogsil=0이면 이 탭 세션만 예전 그림
  var SIL_MODE = (function () { try { var q = location.search.match(/[?&]dogsil=([0123])\b/); if (q) sessionStorage.setItem('walson_dogsil', q[1]); return sessionStorage.getItem('walson_dogsil') || '3'; } catch (e) { return '3'; } })();
  var SIL = SIL_MODE === '1' || SIL_MODE === '2';
  // 앞모습 비교판(12/14 가르시아 "얼룩진 강아지는 뒷모습으론 안 되겠다 · 강아지를 빼면 배경화면이 되겠지?" → "앞모습 비교판"): ?dogsil=3 —
  //   이미 있는 우리 개 그림(사진으로 그린 캐릭터, 없으면 견종 카툰)이 버튼 판 위로 고개를 쏙 내밀고 나를 봄. 새 그림·서버 없음
  var FRONT = SIL_MODE === '3';
  var SIL_C2 = { day: [[140, 116, 98], [255, 246, 222]], cloudy: [[122, 120, 132], [242, 243, 250]], dusk: [[94, 60, 56], [255, 204, 140]], night: [[30, 36, 68], [214, 216, 240]] };
  var SIL_C = { day: [[86, 80, 92], [255, 247, 224]], cloudy: [[84, 84, 94], [238, 240, 248]], dusk: [[62, 42, 52], [255, 196, 124]], night: [[28, 30, 50], [255, 216, 146]] };
  function silhouette(im, W, H) {
    var k = hero.classList.contains('night') ? 'night' : hero.classList.contains('dusk') ? 'dusk' : hero.classList.contains('cloudy') ? 'cloudy' : 'day', col = (SIL_MODE === '2' ? SIL_C2 : SIL_C)[k];
    var rgba = function (a, al) { return 'rgba(' + a.join(',') + ',' + (al == null ? 1 : al) + ')'; }, r = Math.max(3, Math.round(W * .02));
    function cut(dx, dy) {   // 민 몸 ∩ 원래 몸
      var cv = document.createElement('canvas'), z = cv.getContext('2d'); cv.width = W; cv.height = H;
      z.drawImage(im, dx, dy); z.globalCompositeOperation = 'destination-in'; z.drawImage(im, 0, 0); return cv;
    }
    function fill(cv, style) { var z = cv.getContext('2d'); z.globalCompositeOperation = 'source-in'; z.fillStyle = style; z.fillRect(0, 0, W, H); z.globalCompositeOperation = 'source-over'; return cv; }
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    // ① 빛 번짐 — 몸 둘레(위쪽이 더)로 빛 색이 은은하게
    var body = fill(cut(0, 0), rgba(col[1]));
    x.save(); x.shadowColor = rgba(col[1], k === 'day' || k === 'cloudy' ? .55 : .8); x.shadowBlur = r * 3; x.shadowOffsetY = -r * .6; x.drawImage(body, 0, 0); x.restore();
    x.drawImage(body, 0, 0);   // ② 빛 테두리 바탕(몸 전체를 빛 색으로)
    // ③ 그늘진 몸 — 아래·조금 왼쪽으로 민 몸 ∩ 원래 몸(빛 받는 위·오른쪽 가장자리만 남김), 위가 조금 밝게
    var g2 = x.createLinearGradient(0, 0, 0, H), lift = col[0].map(function (v, i) { return Math.round(v + (col[1][i] - v) * .16); });
    g2.addColorStop(0, rgba(lift)); g2.addColorStop(.55, rgba(col[0])); g2.addColorStop(1, rgba(col[0].map(function (v) { return Math.round(v * .82); })));
    x.drawImage(fill(cut(-r * .35, r), g2), 0, 0);
    x.globalAlpha = .5; x.drawImage(fill(cut(-r * .15, r * .45), g2), 0, 0); x.globalAlpha = 1;
    // ④ 털 결 — 원래 그림의 선을 아주 옅게(오려 낸 종이처럼 보이지 않게)
    var lc = document.createElement('canvas'), z = lc.getContext('2d'); lc.width = W; lc.height = H; z.drawImage(im, 0, 0);
    try {
      var dd = z.getImageData(0, 0, W, H), a = dd.data;
      for (var i = 0; i < a.length; i += 4) { var dk = 255 - (a[i] + a[i + 1] + a[i + 2]) / 3; a[i + 3] = a[i + 3] * Math.min(1, Math.max(0, (dk - 90) / 110)) * (SIL_MODE === '2' ? .32 : .22); a[i] = col[1][0]; a[i + 1] = col[1][1]; a[i + 2] = col[1][2]; }
      z.putImageData(dd, 0, 0); x.drawImage(lc, 0, 0);
    } catch (e) { /* 선 없이 */ }
    return c;
  }
  // 상황별 자세(12/14 가르시아 "계속 저 포즈로 나 꼬시는 것 같은데" → "상황별 자세 넣어서"):
  //   산책 전 낮 = 조르기·놀자 · 산책 전 저녁·밤 = 앉아 갸웃 · 다녀온 뒤 = 엎드려 쉼. 시무룩·탓하는 자세는 없음.
  //   잠은 뺌(같은 날 가르시아 "밤에 거리를 보여 주는데 자고 있는 게 안 맞아" — 밤 산책 가는 사람도 있음)
  //   견종 카툰은 자세 그림(icons/soft/<견종>/pose9), 사진으로 그린 우리 개는 한 장 그대로 움직임만 상황마다. 톡 = 폴짝 + 같은 상황의 다른 자세.
  //   시험 ?dogstate=beg|wait|rest
  //   12/14 가르시아 "정면은 가운데 · 한 번 누르면 나오는 자세는 왼쪽 길가에서 길 끝을 바라보게": 정면 자세(FPOSE)는 가운데,
  //   톡하면 옆 자세(FSIDE — 오른쪽 길을 보는 그림)로 왼쪽 길가에, 다시 톡하면 오른쪽 길가로 가서 뒤집어 왼쪽을 봄, 한 번 더 톡하면 정면으로
  var FPOSE = { beg: ['beg', 'dex'], wait: ['dex'], rest: ['lie', 'dex'] };
  var FSIDE = { beg: ['stand', 'bow'], wait: ['stand'], rest: ['stand'] };
  var FCROP = { dex: .84, beg: .86, stand: .86, bow: .9, sniff: 1, lie: 1, sleep: 1 };   // 위에서 이만큼만 — 나머지는 버튼 판 뒤
  function frontState() {
    var q = location.search.match(/[?&]dogstate=(beg|wait|rest)\b/); if (q) return q[1];
    var h = now.getHours();
    if (walkedToday) return 'rest';
    return h >= 17 || h < 5 ? 'wait' : 'beg';
  }
  function frontDraw(id) {
    var state = frontState(), one = null;
    try {
      var st = window.WalsonAzit && WalsonAzit.loadState();
      if (st && st.dogPhoto && st.photoDog) { var art = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); one = (art && art.png) || st.photoDog.png; }
    } catch (e) { one = null; }
    var dex = (window.WalsonAzit && WalsonAzit.dogSrc) ? WalsonAzit.dogSrc(id) : 'icons/soft/dex/' + id + '.webp';
    window.__wshDog = one || dex;   // 12/20 산책 시작 연출 — 폴짝 뛸 우리 개 그림(go.html이 이어 받음)
    var list = one ? ['one'] : FPOSE[state].slice(), side = one ? [] : FSIDE[state].slice(), at = Math.floor(Math.random() * list.length), sat = -1, pos = 0, cache = {};   // pos 0 가운데(정면) · 1 왼쪽 길가(오른쪽을 봄) · 2 오른쪽 길가(왼쪽을 봄)
    function srcOf(k) { return k === 'one' ? one : k === 'dex' ? dex : 'icons/soft/' + id + '/pose9/' + k + '.webp'; }
    function build(k, im) {   // 둘레 빈 칸을 잘라 내고 위쪽만
      var W = im.naturalWidth, H = im.naturalHeight, t = document.createElement('canvas'), z = t.getContext('2d'), bx = [W, H, 0, 0];
      t.width = W; t.height = H; z.drawImage(im, 0, 0);
      try {
        var d = z.getImageData(0, 0, W, H).data;
        for (var y = 0; y < H; y += 2) for (var x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 40) { if (x < bx[0]) bx[0] = x; if (y < bx[1]) bx[1] = y; if (x > bx[2]) bx[2] = x; if (y > bx[3]) bx[3] = y; }
      } catch (e) { bx = [0, 0, W, H]; }
      if (bx[2] <= bx[0]) bx = [0, 0, W, H];
      var cw = bx[2] - bx[0] + 1, ch = Math.round((bx[3] - bx[1] + 1) * (FCROP[k] || .66)), c = document.createElement('canvas');
      c.width = cw; c.height = ch; c.getContext('2d').drawImage(t, bx[0], bx[1], cw, ch, 0, 0, cw, ch);
      // 12/14 가르시아 "처음에 강아지가 정중앙에" — 그림 상자 가운데가 아니라 머리(위 40%) 가운데를 화면 한가운데에
      var hx = .5;
      try {
        var hd = c.getContext('2d').getImageData(0, 0, cw, Math.max(1, Math.round(ch * .4))).data, sx = 0, sn = 0;
        for (var q = 0; q < hd.length; q += 8) if (hd[q + 3] > 40) { sx += (q / 4) % cw; sn++; }
        if (sn) hx = Math.min(.75, Math.max(.25, sx / sn / cw));
      } catch (e) { hx = .5; }
      // 12/15 가르시아 "산책탭 이렇게 나와" — 털이 풍성한 개(사진 캐릭터)는 얼굴이 아래쪽이라 입까지 버튼 판 뒤로 숨었음: 입 자리(잘린 그림 기준)를 재 둠
      var my = null;
      try { var an = window.WalsonAnchor && WalsonAnchor.measure(c, 'f'); if (an) my = Math.max(an.my || 0, an.ny || 0); } catch (e) { my = null; }
      var pic = c; try { pic = new Image(); pic.src = c.toDataURL('image/png'); } catch (e) { pic = c; }
      pic.className = 'wd'; pic.alt = '';
      return { pic: pic, wide: cw / ch, hx: hx, my: my };
    }
    function load(k, cb) {
      if (cache[k]) return cb(cache[k]);
      var im = new Image();
      im.onload = function () { cb(cache[k] = build(k, im)); };
      im.onerror = function () { if (k !== 'dex' && k !== 'one') { list = list.filter(function (x) { return x !== k; }); if (list.indexOf('dex') < 0) list.push('dex'); load('dex', cb); } };
      im.src = srcOf(k);
    }
    // 서 있는 정면 그림: 입 아래 조금까지는 버튼 판 위로 보이게 — 모자라면 그만큼만 올림(가슴은 판 뒤 그대로)
    var lifted = null;
    function faceLift(o, skip) {
      lifted = skip ? null : o;
      sceneDog.style.transform = '';
      if (skip) return;
      var q = document.querySelector('.wsh-q'); if (!q) return;
      var r = sceneDog.getBoundingClientRect(), w = r.width, h = w / o.wide, pt = q.getBoundingClientRect().top;
      if (!w || !pt) return;
      var lift = Math.min(150, Math.max(-80, r.bottom - h * .2 - pt));   // 12/17 가르시아 "반신상 — 몸통이 다 보이면 뒤에 길이 안 보여": 잘린 끝을 판 뒤로 20% 깊이 넣고 아래를 흐리게(.wsh-bust) — 유리 판 너머로 자른 선이 비치지 않게   // 잘린 그림 아래 끝(가슴)만 판 뒤로 — 얼굴·가슴은 판 위로(12/15 "버튼에 가려 안 보여")
      if (Math.abs(lift) > 1) sceneDog.style.transform = 'translateY(' + (-Math.round(lift)) + 'px)';
    }
    window.addEventListener('resize', function () { if (lifted) faceLift(lifted, false); });
    function show(k, first) {
      load(k, function (o) {
        // 12/21 가르시아 "강아지가 옆으로 비비면서 등장 — 밑에서 위로 빼꼼이 맞아": 처음엔 자리·크기를 옮기는 움직임(left·translate·width·transform 1.4초)을 끄고 바로 제자리에 둔 뒤 빼꼼만
        if (first) sceneDog.style.transition = 'none';
        sceneDog.classList.remove('sil'); sceneDog.classList.add('front');
        var isSide = side.indexOf(k) >= 0 || k === 'sniff';
        sceneDog.setAttribute('data-st', state); sceneDog.classList.toggle('lying', k === 'lie' || k === 'sleep'); sceneDog.classList.toggle('side', isSide); sceneDog.classList.toggle('r', isSide && pos === 2); sceneDog.style.translate = isSide ? '' : '-' + (o.hx * 100).toFixed(1) + '% 0';
        var lk = (k === 'lie' || k === 'sleep') ? .78 : isSide ? .8 : 1;   // 12/14 가르시아 "엎드림 자세 조금 더 줄여줘"
        sceneDog.style.width = 'min(' + (lk * Math.min(46, 36 * Math.max(1, o.wide / .95))).toFixed(1) + 'vw,' + Math.round(lk * Math.min(190, 150 * Math.max(1, o.wide / .95))) + 'px)';   // 산책로를 가리지 않게 작게
        faceLift(o, k === 'lie' || k === 'sleep' || isSide);
        if (first) {
          void sceneDog.offsetWidth; sceneDog.style.transition = '';
          sceneDog.innerHTML = ''; sceneDog.classList.remove('up');
          var rs = document.createElement('div'); rs.className = 'wsh-rise'; var ri = document.createElement('div');
          umbAdd(ri); ri.appendChild(o.pic); rs.appendChild(ri); sceneDog.appendChild(rs);
          if (state === 'sleep') { var zz = document.createElement('div'); zz.className = 'zz'; zz.innerHTML = '<span>z</span><span>z</span><span>Z</span>'; sceneDog.appendChild(zz); }
          introGate(function goUp() {
            var sp = document.getElementById('splash');
            if (sp && !sp.classList.contains('is-leaving')) { setTimeout(goUp, 120); return; }
            if (earDue('load')) earRun(false); else dogUp();
          });
        } else {
          var ri2 = sceneDog.querySelector('.wsh-rise > div'); if (ri2) { ri2.innerHTML = ''; ri2.appendChild(o.pic); }
        }
      });
    }
    // 12/14 가르시아 "킁킁 넣을까?" → "둘 다" — 길가에 걸어가 멈추면 1초 뒤 킁킁 자세(pose9/sniff)로 바꾸고 코끝에 '킁킁킁'·숨 선을 한 번
    var sniffT = 0;
    function sniffOff() { clearTimeout(sniffT); Array.prototype.forEach.call(sceneDog.querySelectorAll('.huff,.kk'), function (n) { n.remove(); }); }
    function sniffAt() {
      var im = new Image(), p0 = pos;
      function mark() {
        if (pos !== p0) return;
        var flip = pos === 2, nx = flip ? .2 : .8, ny = .52;   // 킁킁 컷 코끝(오른쪽 아래 — 오른쪽 길가는 뒤집혀 왼쪽)
        ['h1', 'h2', 'h3'].forEach(function (k2) {
          var h = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); h.setAttribute('class', 'huff once ' + k2); h.setAttribute('viewBox', '0 0 30 30');
          h.style.left = 'calc(' + (nx * 100) + '% ' + (flip ? '- 34px' : '+ 4px') + ')'; h.style.top = 'calc(' + (ny * 100) + '% - 18px)';
          h.innerHTML = '<path d="' + (flip ? 'M26,8 l-9,-5 M24,16 l-11,-1 M26,24 l-9,4' : 'M4,8 l9,-5 M6,16 l11,-1 M4,24 l9,4') + '"/>'; sceneDog.appendChild(h);
        });
        var t = document.createElement('div'); t.className = 'kk once';
        if (flip) t.style.right = 'calc(' + ((1 - nx) * 100) + '% - 24px)'; else t.style.left = 'calc(' + (nx * 100) + '% - 24px)';
        t.style.top = 'calc(' + (ny * 100) + '% - 52px)';
        t.innerHTML = '<span>킁</span><span>킁</span><span>킁</span>'; sceneDog.appendChild(t);
        sniffT = setTimeout(sniffOff, 4200);
      }
      im.onload = function () { if (pos !== p0) return; show('sniff'); setTimeout(mark, 120); };
      im.onerror = mark;   // 킁킁 컷이 없는 견종은 서 있는 채로 글씨만
      im.src = srcOf('sniff');
    }
    // 톡 — 12/16 가르시아 "누르면 좌우로 움직이는데 막아야 하나 · 어차피 (버튼에) 접혀서 · 킁킁보다 눈 마주치면서 나가자고 꼬시는 게 · 비 올 때 비 맞고 있는 게 개연성 없어":
    //   길가로 걸어가 킁킁(12/14~15)은 뺌 — 그 자리(우산 밑)에서 폴짝 + 나를 보며 '나가자' 말풍선 + [산책 나가기] 반짝
    var coaxT = 0;
    sceneDog.onclick = function () {
      sniffOff();
      sceneDog.classList.remove('hop', 'walk'); void sceneDog.offsetWidth; sceneDog.classList.add('hop');
      if (pos) { pos = 0; show(list[at]); }
      var t = window.WalsonEar ? WalsonEar.coax({ rain: hero.classList.contains('wx-rain'), snow: hero.classList.contains('wx-snow'), night: ph === 'night', walked: !!(window.__walsonToday && window.__walsonToday.n) }) : '산책 가자!';   // 조르는 말은 ear-greet.js 한 곳(12/30)
      var old = sceneDog.querySelector('.wsh-coax'); if (old) old.remove();
      var bb = document.createElement('div'); bb.className = 'wsh-coax'; bb.textContent = t; sceneDog.appendChild(bb);
      requestAnimationFrame(function () { requestAnimationFrame(function () { bb.classList.add('on'); }); });
      clearTimeout(coaxT); coaxT = setTimeout(function () { bb.classList.remove('on'); setTimeout(function () { bb.remove(); }, 400); }, 2200);
      go.classList.remove('ping'); void go.offsetWidth; go.classList.add('ping'); setTimeout(function () { go.classList.remove('ping'); }, 950);
    };
    // 세 순간 ① "네 발소리를 들었어"(12/21 가르시아 "B안으로 가자, 첫 순간부터 만들어줘" — ear-greet.js): 앱을 열면
    //   우리 개가 튀어 올라와 폴짝 + "왔어?"(12/23 소리 물결·느낌표 뺌). 앱 안 탭 이동엔 없음, 다른 앱에 3분 넘게 갔다 오면 버튼 아래로 쏙 들어갔다 다시
    function earDue(why, gone) {
      if (!window.WalsonEar || REDUCE || introMode === 'full') return false;
      return WalsonEar.due(why, gone);
    }
    function earRun(back) {
      WalsonEar.take();
      sniffOff();
      var old = sceneDog.querySelectorAll('.wsh-excl,.wsh-coax'); Array.prototype.forEach.call(old, function (n) { n.remove(); });
      function rise() {
        sceneDog.classList.add('ear');
        sceneDog.classList.remove('duck');
        if (back) sceneDog.classList.add('up'); else dogUp();
        setTimeout(function () {
          sceneDog.classList.remove('hop'); void sceneDog.offsetWidth; sceneDog.classList.add('hop');
          var bb = document.createElement('div'); bb.className = 'wsh-coax'; bb.textContent = WalsonEar.line(); sceneDog.appendChild(bb);
          setTimeout(function () { bb.classList.add('on'); }, 260);
          clearTimeout(coaxT); coaxT = setTimeout(function () { bb.classList.remove('on'); setTimeout(function () { bb.remove(); }, 400); sceneDog.classList.remove('ear'); }, 3000);
        }, 520);
      }
      setTimeout(rise, 150);
    }
    var hidAt = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hidAt = Date.now(); return; }
      var gone = hidAt ? Date.now() - hidAt : 0; hidAt = 0;
      if (!sceneDog.classList.contains('up') || !earDue('back', gone)) return;
      sceneDog.classList.add('duck');
      setTimeout(function () { earRun(true); }, 700);
    });
    show(list[at], true);
  }
  function sceneDogDraw() {
    if (!SCENE) return;
    var id = 'pom';
    try { if (window.WalsonAzit) id = WalsonAzit.myDog(WalsonAzit.loadState()) || 'pom'; } catch (e) { id = 'pom'; }
    id = String(id).replace(/_(boss|chef|house|rider|knit)\b.*$/, '');
    if (!EAR[id]) id = (window.WalsonAzit && WalsonAzit.liveDog && WalsonAzit.liveDog(id)) || id;
    if (!EAR[id] && !(window.WalsonAzit && WalsonAzit.starter && WalsonAzit.starter())) { try { var pb = window.WalsonStore && WalsonStore.profile(); var gd = pb && pb.breed && WalsonAzit.dogFromBreed(pb.breed); if (gd && EAR[gd]) id = gd; } catch (e) { /* 견종 모름 */ } }   // 사진으로 그린 우리 개 — 프로필 견종으로
    var kind = EAR[id] || 'prick';
    if (FRONT) { frontDraw(id); return; }
    function img(src, cb, fail) { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = fail || function () {}; im.src = src; }
    function fur(cb) {   // 털 색 — 견종 킁킁 컷(없으면 도감 그림)에서 가장 넓은 색 묶음의 평균
      function go(im) {
        var c = document.createElement('canvas'), x = c.getContext('2d'), d, i, bk = {}, best = null;
        c.width = 64; c.height = Math.max(1, Math.round(64 * im.naturalHeight / im.naturalWidth)); x.drawImage(im, 0, 0, c.width, c.height);
        try { d = x.getImageData(0, 0, c.width, c.height).data; } catch (e) { return cb([255, 255, 255]); }
        for (i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200 || (d[i] + d[i + 1] + d[i + 2]) / 765 < .28) continue;
          var k = (d[i] >> 5) + ',' + (d[i + 1] >> 5) + ',' + (d[i + 2] >> 5), o = bk[k] || (bk[k] = [0, 0, 0, 0]);
          o[0] += d[i]; o[1] += d[i + 1]; o[2] += d[i + 2]; o[3]++; if (!best || o[3] > best[3]) best = o;
        }
        cb(best ? [best[0] / best[3], best[1] / best[3], best[2] / best[3]] : [255, 255, 255]);
      }
      img('icons/soft/' + id + '/pose9/sniff.webp', go, function () { img('icons/soft/dex/' + id + '.webp', go, function () { cb([255, 255, 255]); }); });
    }
    fetch('icons/walk-scene/dogs.json?v=' + SV).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (D) {
      D = D || {}; var own = D[id], file = own ? id : kind, nose = own ? own.nose : LINE_NOSE[kind];
      img('icons/walk-scene/dog_' + file + '.webp?v=' + SV, function (im) {
        fur(function (f) {
          var W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'), x = c.getContext('2d');
          c.width = W; c.height = H; x.drawImage(im, 0, 0);
          x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + f.map(Math.round).join(',') + ')'; x.fillRect(0, 0, W, H);
          x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
          if (f[0] * .3 + f[1] * .59 + f[2] * .11 < 110) {   // 어두운 털이면 선만 밝게
            var lc = document.createElement('canvas'), z = lc.getContext('2d'); lc.width = W; lc.height = H; z.drawImage(im, 0, 0);
            var dd = z.getImageData(0, 0, W, H), a = dd.data;
            for (var i = 0; i < a.length; i += 4) { var dk = 255 - (a[i] + a[i + 1] + a[i + 2]) / 3; a[i + 3] = a[i + 3] * Math.min(1, Math.max(0, (dk - 60) / 120)); a[i] = 214; a[i + 1] = 205; a[i + 2] = 192; }
            z.putImageData(dd, 0, 0); x.globalCompositeOperation = 'source-over'; x.drawImage(lc, 0, 0);
          }
          if (SIL) c = silhouette(im, W, H);
          sceneDog.classList.toggle('sil', SIL);
          sceneDog.innerHTML = ''; sceneDog.classList.remove('up');
          var rs = document.createElement('div'); rs.className = 'wsh-rise'; var ri = document.createElement('div');
          // 12/14 가르시아 "강아지가 다른 화면 보고 오면 산책 탭에서 사라져 있어" — 숨은 화면의 캔버스는 휴대폰이 비워 버려서(뒤로 가기로 꺼낸 화면) 그림(img)으로 바꿔 붙임
          var pic = c; try { pic = new Image(); pic.src = c.toDataURL('image/png'); } catch (e) { pic = c; }
          pic.className = 'wd'; pic.alt = ''; c.className = 'wd';
          umbAdd(ri); ri.appendChild(pic); rs.appendChild(ri); sceneDog.appendChild(rs);
          var huff = function () {
          ['h1', 'h2', 'h3'].forEach(function (k) {
            var h = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); h.setAttribute('class', 'huff ' + k); h.setAttribute('viewBox', '0 0 30 30');
            h.style.left = 'calc(' + (nose[0] * 100) + '% + 4px)'; h.style.top = 'calc(' + (nose[1] * 100) + '% - 18px)';
            h.innerHTML = '<path d="M4,8 l9,-5 M6,16 l11,-1 M4,24 l9,4"/>'; sceneDog.appendChild(h);
          });
          var t = document.createElement('div'); t.className = 'kk';
          t.style.left = 'calc(' + (nose[0] * 100) + '% + 6px)'; t.style.top = 'calc(' + (nose[1] * 100) + '% - 44px)';
          t.innerHTML = '<span>킁</span><span>킁</span><span>킁</span>'; sceneDog.appendChild(t);
          };
          // 시작 화면(로고)이 떠 있으면 걷히기 시작할 때까지 기다렸다가 올라옴
          introGate(function goUp() {
            var sp = document.getElementById('splash');
            if (sp && !sp.classList.contains('is-leaving')) { setTimeout(goUp, 120); return; }
            dogUp(function () { setTimeout(huff, REDUCE ? 0 : 1300); });
          });
        });
      });
    });
  }
  sceneReady = true;
  if (SCENE) { var wc = window.WalsonWeather && WalsonWeather.cached(); sceneSet(wc && wc.kind); sceneDogDraw(); }
  // 돌아왔을 때 강아지가 비었으면(그림이 없거나 못 읽힘) 다시 그림 — 뒤로 가기로 꺼낸 화면·오래 숨었다 보일 때
  function sceneDogCheck() {
    if (!SCENE || !sceneDog) return;
    var w = sceneDog.querySelector('.wd');
    if (!w || (w.tagName === 'IMG' && w.complete && !w.naturalWidth) || (w.tagName === 'CANVAS' && !w.width)) sceneDogDraw();
    else sceneDog.classList.add('up');
  }
  var hidAt = 0;
  window.addEventListener('pageshow', function (e) { if (e.persisted) sceneDogCheck(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) hidAt = Date.now(); else if (hidAt && Date.now() - hidAt > 3000) sceneDogCheck(); });

  // ── 움직임: 화면에 보이고 서랍이 닫혀 있을 때만 ──
  var raf = 0;
  // 12/25 렉 — 풍경 별자리는 천천히만 움직여서 초당 15번이면 충분(예전엔 화면 가득한 판을 초당 60번 다시 그림). 손으로 끄는 동안만 60번
  var skyAt = 0, x0 = null;
  function loop(t) { raf = 0; if (document.hidden) return; if (!CALM || x0 != null || t - skyAt >= 62) { skyAt = t; sky(t); } if (!REDUCE && !wrap.classList.contains('open')) raf = requestAnimationFrame(loop); }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('resize', kick);
  grip.addEventListener('click', function () { setTimeout(kick, 340); });
  kick();

  // 별을 누르면 — 별자리 보러 갈지 묻는 작은 판(12/14 가르시아 "별은 누르면 별자리 보러 갈지 물어봐줘")
  var ask = document.createElement('div'); ask.className = 'wsh-tip wsh-ask';
  ask.innerHTML = '별자리 보러 갈까요?<div><button type="button" class="no">아니요</button><button type="button" class="go">보러 가기</button></div>';
  hero.appendChild(ask);
  ask.addEventListener('click', function (e) { e.stopPropagation(); });
  ask.querySelector('.go').onclick = function () { location.href = 'sky.html'; };
  ask.querySelector('.no').onclick = function () { ask.classList.remove('on'); clearTimeout(ask._t); };
  function askSky() { tip.classList.remove('on'); wxTip.classList.remove('on'); ask.classList.add('on'); clearTimeout(ask._t); ask._t = setTimeout(function () { ask.classList.remove('on'); }, 6000); }

  // 누르기 — 별·빈 하늘 모두 별자리 보러 갈지 물음, 빈 하늘 = 3D 하늘(sky.html), 옆으로 끌면 별자리를 돌려 봄
  var base = 0, moved = false;
  cv.addEventListener('pointerdown', function (e) { x0 = e.clientX; base = DRAG.yaw; moved = false; });
  cv.addEventListener('pointermove', function (e) { if (x0 == null) return; var dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; if (moved) { DRAG.yaw = Math.max(-1.1, Math.min(1.1, base - dx / 160)); kick(); } });   // 12/13 가르시아 "드래그할 때 방향이 반대" — 손가락 쪽으로 잡아 돌리듯(오른쪽으로 끌면 왼쪽 끝이 앞으로 · 바탕 별도 손가락 쪽으로, 3D 하늘과 같게)
  cv.addEventListener('pointerup', function (e) {
    if (x0 != null && !moved) {
      var r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, hit = -1, best = 26;
      if (LAST) ITEMS.forEach(function (it, k) { if (k >= LAST.shown || !it.q) return; var d = Math.hypot(it.q.x - px, it.q.y - py) + (it.kind === 'minor' ? 6 : 0); if (d < best) { best = d; hit = k; } });
      if (hit >= 0) { TAP.k = hit; TAP.t = performance.now(); askSky(); kick(); }
      else if (ask.classList.contains('on')) ask.classList.remove('on');
      else if (wrap.classList.contains('open')) drawer(false);
      else askSky();   // 12/14 가르시아 "빈 하늘 눌러도 물어보게"
    }
    x0 = null;
  });
  cv.addEventListener('pointercancel', function () { x0 = null; });
})();
