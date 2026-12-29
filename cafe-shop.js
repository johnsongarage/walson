/* 멍카페 가게 모드 — azit.html에서 떼어 낸 것(12/13 가르시아 "azit에 있다면 다른 쪽으로 꺼내서 쓸 수 있게 하고 아지트완 독립").
 * 방 그리기·강아지·꼬리콥터 같은 방 엔진은 azit.html에 그대로 있고, 이 파일은 그 위에서 도는 가게 규칙·손님·화면이다.
 * azit.html이 ?shop=cafe(가게)·?house=edit&shop=cafe(가게 꾸미기)일 때만 이 파일을 받고, WalsonCafeShop(E)를 불러 끼운다.
 * E = 방 엔진 값 창구(azit.html이 만듦 — 읽기·쓰기 모두 지금 값). 엔진 값은 E.이름으로만 읽는다.
 * 쓰는 엔진 값: $ AZ CP_SHOP_LIFT CP_SOFT_FLY CX DOG_VIS HE JOB_CUTS K KIT OUTFIT_ID OX OY P PHOTO_ID REDUCE RL RM RW SHOP SH_SCALE SL SOFT SOFT_ONE SOFT_PH SR VH VW W Z anchorOf at canvas copter copterOk copterPlan copterSheet copterStart ctx cur dogSrc dogsReady ease el fit goTo heads hideReact host jobSet kick loadImg moving myDogId myName nowSec photoReady pic pick picsReady prog putItem reactDog refreshModel rot save sayFor sizeK softBaseSrc staticDirty stopAct tipFor toast unP unseat wallH workCuts zc zoom zoomSync
 */
(function () {
'use strict';
// 가게 방 배치는 방 엔진 없이도 읽게 밖에 둔다 — 가게 꾸미기(azit.html houseEdit)가 엔진보다 먼저 부른다(WalsonCafeShop.roomEditable)
  // 가게 방 소품 배치 — 기본은 아래, shop-data.js room(관리자 가게 꾸미기 ?house=edit&shop=cafe)이 있으면 그것(12/08)
  function shRoomDef() {
    var r = { id: 'shop_cafe', shop: true, name: '멍카페', owner: '', dog: '', theme: 'jelly', acc: '', level: 0, line: '',
    dogs: { host: [33, 22], guest: [60, 30] }, pose: { seat: '', flip: false }, turn: {},
    pos: { kitchen_chef: { i: 40, j: 12 }, hood_chef: { wall: 'R', u: 41, h: 57 },
      table_small: { i: 90, j: 16 }, treat_jar: { shelf: 40 }, cafe_cup: { shelf: 41 }, coffee_cup: { shelf: 42 },
      sign_snack: { i: 4, j: 40 }, plant: { i: 95, j: 4 },
      neon_chihuahua: { wall: 'L', u: 12, h: 98 }, hanging_plant: { wall: 'L', u: 40, h: 120 }, garland: { corner: 1 } } };
    r.items = Object.keys(r.pos); return r;
  }
  function shRoomIn(r, d) {   // 저장 값(room) → 방
    if (!r || !d || !d.pos || typeof d.pos !== 'object') return;
    r.pos = JSON.parse(JSON.stringify(d.pos)); delete r.pos.coffee_machine;   // 커피 머신은 카운터 위(SH_TOP coffee)로 — 바닥에 두었던 저장 값은 빼서 둘이 되지 않게(12/08)
    if (d.theme) r.theme = d.theme; if (d.turn) r.turn = JSON.parse(JSON.stringify(d.turn));
    r.floor = d.floor && d.floor.m ? JSON.parse(JSON.stringify(d.floor)) : null; if (d.kit) r.kit = JSON.parse(JSON.stringify(d.kit));
    r.items = window.WalsonAzit.ITEMS.filter(function (it) { return r.pos[it.id] && !it.gone; }).map(function (it) { return it.id; });
  }
  function shRoomEditable() {   // 가게 꾸미기가 불러올 방 — shop-data.js 위에 관리자 초안
    var r = shRoomDef(); shRoomIn(r, window.WALSON_SHOP && WALSON_SHOP.room);
    try { var dr = JSON.parse(localStorage.getItem('walson_shop_draft') || 'null'); if (dr) shRoomIn(r, dr.room); } catch (e) { /* 초안 없음 */ }
    return r;
  }
window.WalsonCafeShop = function (E) {
  // ── 멍카페 가게 모드(12/08 가르시아 "리셋된 아지트에 손님들이 찾아오고 … 주문이 폭주하는 인트로 … 거기서 저 게임이 시작 · 손님 강아지들이 계속
  //    걸어 밀려들어오고 나가는 와중에 머리에 계속 주문 아이콘 · 우리 강아지가 실제로 바리스타가 돼서 피크타임을 소화" → "2번으로 만들어봐") ──
  // azit.html?shop=cafe — 내 방은 그대로 두고 가게 방(SH_ROOM, 누구나 같은 배치)을 모델하우스 맨 뒤에 붙여 그 방으로 간다.
  // 사장(바리스타) = 우리 개(meModel과 같은 그림·머리 장식) · 손님 = 견종 도트가 문으로 들어와 줄 서고 → 카운터 앞 세 자리에서 머리 위 주문 →
  // 받으면 💛 · 지치면 💢 하고 문으로 나간다. 들어오면 [영업 시작] → 인트로(처음 한 번은 4.6초 '주문 폭주!'·'피크타임!', 그 뒤로는 1.6초, 누르면 건너뜀) → 30초.
  // 규칙(단계·목표·피버·단골·단체·점수·칭호)과 저장 칸(walson_cafe_rush)은 cafe-rush.html과 같다(intro = 긴 인트로를 봤는지만 더함).
  // 산책과 묶지 않음(판 수 제한·입장료·보상 없음). 다음: 카툰 가게 에셋(카운터·메뉴판·진열장·벽·바닥·바리스타 옷) → 요리사·배달 러시도 같은 틀로.
  // 주문 그림(12/08 가르시아 — 받은 카툰 그림 icons/soft/shop, _dev/shop-art-cut.py; 못 읽으면 이모지) · 아이스 아메리카노('아아')는 4단계부터(SH_MENU_LV4)
  var SH_MENU = [{ e: '🥧', n: '개파이', img: 'pie' }, { e: '☕', n: '멍푸치노', img: 'puccino' }, { e: '🍠', n: '고구마 라떼', img: 'latte' }, { e: '🥤', n: '아이스 아메리카노', s: '아아', img: 'americano' }];
  var SH_MENU_LV4 = 4, SH_PIC = {};
  var SH_SWITCH_GRACE = 900;   // 변덕 손님이 주문을 바꾼 뒤 예전 메뉴를 봐주는 시간(ms)
  // 12/29 가르시아 "정답을 골라도 오답 처리되는 게 아직도 남은 것 같으니" — 화면을 보고 손가락이 닿기까지 0.4~0.8초 사이에 바뀐 것은 틀림으로 세지 않는다:
  //   걸어오는 손님(말풍선은 이미 보임)도 바로 받음 · 막대가 다 닳고도 SH_LATE만큼 더 기다림 · 방금 나간 손님·같이 받아 간 솜뭉치·피버가 낸 메뉴는 SH_RECENT 동안, 두 번 눌린 것은 SH_TWICE 동안 한 번씩만 넘어감(마구 누르면 그대로 틀림) · 단추가 섞인 직후 SH_SHUF_GRACE는 누른 자리의 예전 메뉴로
  var SH_LATE = 300, SH_RECENT = 800, SH_TWICE = 350, SH_SHUF_GRACE = 700;
  function shRecent(g, m, why) {   // why: left 나감 · with 내가 안 눌렀는데 나간 것(솜뭉치·피버) · twice 내가 방금 낸 것
    var R = g.recent = g.recent || {}, q = R[m]; if (q && q.n && q.why !== 'twice' && g.t - q.t <= SH_RECENT) { if (why !== 'twice') { q.n++; q.t = g.t; } return; }
    R[m] = { t: g.t, why: why, n: 1 };
  }
  function shForgive(g, m) {   // 방금 있었던 주문이면 틀림 대신 까닭만 — true면 넘어감(하나에 한 번)
    var q = g.recent && g.recent[m]; if (!q || !q.n || g.t - q.t > (q.why === 'twice' ? SH_TWICE : SH_RECENT)) return false;
    q.n--; shPop(E.host, q.why === 'left' ? '방금 나갔어요' : '방금 냈어요', '#8a7f72'); return true;
  }
  function shShufFix(g, m, ok) {   // 단추 자리가 막 바뀌었으면 — 누른 메뉴가 안 맞고 그 자리의 예전 메뉴가 맞을 때 그걸로
    if (!g.shufOld || g.t - g.shufT > SH_SHUF_GRACE || ok(m)) return m;
    var o = g.shufOld[m]; return o != null && ok(o) ? o : m;
  }
  function shMenuN(lv) { return lv >= SH_MENU_LV4 ? 4 : 3; }
  if (E.SHOP || (E.HE && E.HE.shop)) ['pie', 'puccino', 'latte', 'americano', 'laptop', 'bell', 'menu', 'counter', 'rope', 'beans', 'callbell', 'beret', 'pos'].forEach(function (n) { var im = new Image(); im.onload = function () { SH_PIC[n] = im; E.kick(); }; im.src = 'icons/soft/shop/' + n + '.webp'; });
  function shIcon(c, n, x, y, sz) {   // 그림 하나를 (x, y) 가운데·sz 칸 안에 — 없으면 false
    var im = SH_PIC[n]; if (!im) return false;
    var k = sz / Math.max(im.width, im.height), w = im.width * k, h = im.height * k;
    var sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im, x - w / 2, y - h / 2, w, h); c.imageSmoothingEnabled = sm; return true;
  }
  function shSvg(c, n, x, y, sz) { var I = window.WalsonCafeIcons; return !!I && I.draw(c, n, x, y, sz); }   // 멍카페 SVG 아이콘(cafe-icons.js — 12/09 가르시아 "이모지 말고 svg로, 카페 톤")
  function shSvgH(n, px) { var I = window.WalsonCafeIcons; return I ? I.html(n, px) : ''; }
  function shBtnsLv(lv) { var b = E.$('sh-btns'); if (b && b.children[3]) b.children[3].hidden = shMenus(lv) < 4; }
  var SH_FEVER_MAX = 2, SH_LEN = 30000, SH_FEVER_AT = 10, SH_FEVER_MS = 5000, SH_LOST_OK = 3, SH_MAX = 10, SH_KEY = 'walson_cafe_rush', SH_LINE = 6, SH_IN = 6, SH_BAN_Y = 0.1;   // SH_BAN_Y: 띠 가운데 높이(보이는 방 높이 비율)
  var SH_BREEDS = ['poodle', 'maltese', 'pom', 'shiba', 'corgi', 'beagle', 'bichon', 'schnauzer', 'golden', 'jindo', 'chihuahua', 'yorkie', 'shihtzu', 'frenchie', 'cocker', 'sheltie', 'spitz', 'maltipoo', 'minpin', 'chihuahua_long', 'dachs', 'husky', 'bordercollie', 'greyhound', 'bedlington'];   // 12/11 카툰 견종 25종 모두(움직임 판 — 걷기 6컷·몸 자세·꼬리콥터)
  var SH_SIZE = { s: 0.86, sm: 0.93, m: 1, ml: 1.08, l: 1.15 };
  // 손님만 쓰는 미용·특이 견종(12/09 가르시아 "견종 골고루 — 말티즈 기본이 너무 많아 · 특이한 견종 · 미용한 견종도 기본적으로") — 도감용 한 장(icons/soft/dex), 고르는 칸엔 없음
  var SH_EXTRA = { bichon_cube: 'sm', poodle_pompom: 'sm', maltese_long: 's', maltese_pinkear: 's', bulldog: 'm', cattledog: 'ml', vizsla: 'l', dachs_hiphop: 'm' };   // 12/14 힙합개(가르시아가 준 그림 — 선글라스·금목걸이·트랙 재킷 닥스훈트)
  // 12/13 가르시아 "손님 견종 그림도 필요할 때만" — 예전엔 가게를 열자마자 견종 그림 32장(2.1MB)을 다 받았다.
  //   이제 처음엔 몇 마리만(shopInit 뒤 SH_WARM0), 판을 시작하면 그 판 특별 손님·단골, 손님이 하나 올 때마다 아직 안 받은 견종 둘(shBreed) — 주머니는 받은 견종에서만 꺼냄
  var SH_WARM0 = 6, shWantP = {};
  function shWant(b) {
    if (!b || E.dogSrc[b]) return Promise.resolve();
    if (shWantP[b]) return shWantP[b];
    if (!SH_EXTRA[b]) return (shWantP[b] = E.softDog(b));
    return (shWantP[b] = E.loadImg(E.softBaseSrc(b)).then(function (im) { if (im && im.naturalWidth) { E.dogSrc[b] = { im: im, px: false }; E.heads[b] = E.anchorOf(b + '/dex', im, 'f'); } }));
  }
  function shWarm(n) {   // 아직 안 받은 손님 견종 n마리를 아무거나
    var q = shPool().filter(function (b) { return !E.dogSrc[b] && !shWantP[b]; });
    for (var k = 0; k < n && q.length; k++) shWant(q.splice(Math.floor(Math.random() * q.length), 1)[0]);
  }
  var SH_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  // 자리(방 그림 점) — 사장 · 카운터 앞 세 자리 · 줄 머리(카운터 쪽)·꼬리(문 쪽) · 문
  // 12/08 카운터를 놓으며 사장·손님 세 자리는 바닥 칸(i, j)으로 — 사장은 카운터 뒤, 손님은 카운터 앞 한 줄(SH_IJ), 나머지는 예전 화면 점
  var SH_AT = { head: [128, 264], tail: [72, 238], door: [60, 232] };
  var SH_IJ = { bar: [33, 20], slot: [[44, 63], [62, 63], [80, 63]] };
  // 가게 가구(12/08 가르시아 "다 배치해줘" — 받은 카툰 그림, _dev/shop-art-cut.py). 그림의 앞 아래 모서리(ax, ay)를 바닥 칸 (i, j)에, 가로 w 방 점.
  //   tr = [c, d]: 받은 그림 기울기(2:1)를 이 방 기울기(SR·SL)로 — 세로 y' = c·x + d·y. 카운터 위 소품(top)은 카운터 윗면 높이(TOPH)에.
  //   카운터는 사장(뒤)과 손님(앞) 사이 순서(z)로 그린다.
  var SH_FURN = [
    { n: 'counter', i: 20, j: 44, ax: 14, ay: 163, w: 151, tr: [-0.017, 0.83], z: 'mid' },   // 12/08 가르시아 "주문 바 테이블 각도가 안 맞아" — 받은 그림은 정확히 2:1이라 긴 변 SR·짧은 변 SL에 맞춤(c ± 0.5d)
    { n: 'rope', i: 3, j: 71, ax: 25, ay: 128, w: 60, tr: [-0.06, 1] },
    { n: 'beans', i: 92, j: 42, ax: 90, ay: 180, w: 26, tr: [0, 1] }
  ];
  // 조각 방(소프트 — 2:1, SR = SL = 0.5)은 받은 2:1 그림 그대로(12/08 가르시아 "바 테이블 위치 다시 점검" — 예전 방 기울기 값이 조각 방에도 걸려 카운터가 틀어져 보였다)
  if (E.KIT) SH_FURN.forEach(function (f) { f.tr = [(E.SR - E.SL) / 2, E.SR + E.SL]; });
  // 커피 머신(12/08 가르시아 "바 테이블 위에 커피 머신을 올릴 수 있게") — 아지트 소품 그림(item)을 카운터 윗면에, [배치]에서 옮기고 크기
  var SH_TOP = [{ n: 'coffee', item: 'coffee_machine', i: 34, j: 40, w: 24 }, { n: 'pos', i: 45, j: 39, w: 28 }, { n: 'callbell', i: 52, j: 42, w: 9 },
    { n: 'p1', prod: 'pie', i: 38, j: 40.5, w: 12 }, { n: 'p2', prod: 'latte', i: 21, j: 40, w: 10 }], SH_TOPH = 18;
  // 12/16 가르시아 "카페 선반도 계산대 올리고 뭔가 더 올릴 수 있게 — 제조된 제품들": 카운터 위 진열 제품(prod = 메뉴 그림 이름, 개수·자리는 [배치]·가게 꾸미기에서 넣고 빼고 옮김 — 저장은 shop-data.js prods + top)
  var SH_PRODS = [['pie', '개파이'], ['puccino', '멍푸치노'], ['latte', '고구마 라떼'], ['americano', '아이스 아메리카노']];
  function shProdName(p) { var a = SH_PRODS.filter(function (x) { return x[0] === p; })[0]; return a ? a[1] : p; }
  function shEdName(k) { if (SH_NAMES[k]) return SH_NAMES[k]; var o = k && k.indexOf('t:') === 0 && SH_TOP.filter(function (x) { return 't:' + x.n === k; })[0]; return o && o.prod ? '진열 — ' + shProdName(o.prod) : (k || ''); }
  function shTopKeys() { var a = SH_TOP.filter(function (o) { return o.prod; }).map(function (o) { return 't:' + o.n; }); return a.reverse().concat(['t:callbell', 't:pos', 't:coffee']); }   // 누르기 차례 — 작은 진열 제품 먼저
  function shProdAdd(prod) {   // 카운터 위 빈 쪽에 하나 더
    var k = 1; while (SH_TOP.some(function (o) { return o.n === 'p' + k; })) k++;
    var n = SH_TOP.filter(function (o) { return o.prod; }).length, spot = [[38, 40.5], [21, 40], [32, 41], [49.5, 41], [27, 41.5], [42, 41.5]][n % 6], o = { n: 'p' + k, prod: prod, i: spot[0], j: spot[1], w: prod === 'pie' ? 12 : 10 };
    SH_TOP.push(o); return 't:' + o.n;
  }
  function shProdDel(k) { var i = SH_TOP.findIndex(function (o) { return 't:' + o.n === k && o.prod; }); if (i >= 0) SH_TOP.splice(i, 1); }   // 12/16 받은 포스기(화면이 사장 쪽 — _dev/shop-pos-cut.py)   // 계산대는 뺌(12/08 가르시아 "돈 나오는 쪽을 손님이 보고 있어 — 빼자", 반대 방향 그림을 받으면 되살림)
  function shRoomOut() {   // 방 → 저장 값(가게 꾸미기 중이면 꾸미는 방)
    var r = E.HE && E.HE.shop ? (E.HE.sync(), E.HE.rooms[0]) : SH_ROOM;
    return { scale: JSON.parse(JSON.stringify(E.SH_SCALE || {})), pos: JSON.parse(JSON.stringify(r.pos)), theme: r.theme, turn: JSON.parse(JSON.stringify(r.turn || {})), floor: r.floor || null, kit: E.KIT ? JSON.parse(JSON.stringify(E.KIT.slot)) : r.kit || null };
  }
  var SH_ROOM = shRoomDef();
  var SH_SAVE = E.SHOP ? (function () {
    var o = {}; try { o = JSON.parse(localStorage.getItem(SH_KEY) || '{}') || {}; } catch (e) { o = {}; }
    o.lv = Math.min(SH_MAX, Math.max(1, o.lv | 0)); o.pick = Math.min(o.lv, Math.max(1, o.pick | 0 || o.lv)); o.best = o.best || {}; return o;
  })() : null;
  function shStore() { try { localStorage.setItem(SH_KEY, JSON.stringify(SH_SAVE)); } catch (e) { /* 이번 판만 */ } }
  // 게임 모드 둘(12/09 가르시아 "멍카페 게임 모드를 두 가지로 만들어서 선택하게") — 러시(rush) · 단골(reg, 표·셈은 cafe-regular.js). 고른 모드는 SH_SAVE.mode
  var RG = window.WalsonCafeRegular || null, RGS = E.SHOP && RG ? RG.load() : null;   // 단골 모드 저장(walson_cafe_regular)
  function shMode() { return RG && SH_SAVE && SH_SAVE.mode === 'reg' ? 'reg' : 'rush'; }
  function shMenus(lv) { return shMode() === 'reg' ? RG.stage(lv, 0).menu : shMenuN(lv); }   // 그 단계 메뉴 수(고른 모드)
  function shSpeed(lv) {   // 1단계는 시안보다 30% 느리게, 단계마다 7%씩 · 7단계부터 고수 구간은 12%씩(12/11) · 10단계는 그 위로 20% 더(12/11)
    if (lv <= 1) return 0.7 * SH_LV1_SLOW;
    if (lv >= SH_TOP_LV) return 0.7 * 1.63 * 1.2;
    return 0.7 * (lv < SH_PRO_LV ? 1 + 0.07 * (lv - 1) : 1.35 + 0.12 * (lv - 6));
  }
  var SH_PRO_LV = 7;   // 12/11 가르시아 "7단계부터 어렵게" — 고수 구간: 빨라지는 폭 12% · 놓친 손님 2마리 · 단계 단추 표시 · 처음 열면 띠
  // 10단계 = 끝판(12/11 가르시아 "10단계는 깨기 어렵게 · 보상도 배치 소품으로") — 20% 더 빠르게 · 놓친 손님 1마리까지 · 져도 느긋함은 한 칸까지만 · 깨면 아지트 소품 '멍카페 바 카운터'(azit-room.js cafe10)
  var SH_TOP_LV = 10;
  function shLostOk(lv) { return lv >= SH_TOP_LV ? 1 : lv >= SH_PRO_LV ? 2 : SH_LOST_OK; }
  // 판 길이(12/18 가르시아 "첫 단계부터는 호흡을 천천히 — 한 판 15초에서 뒤로 갈수록 1~2초씩"): 앞쪽은 2초씩, 고수 구간(7단계~)은 1초씩 — 끝판은 예전과 같은 30초.
  //   목표 잔 수는 예전 30초 기준을 시간 비율대로 줄임 · 1단계는 손님 간격·기다림도 10% 느리게(SH_LV1_SLOW) · 1단계 셋째 별 콤보도 시간에 맞춰(shComboStar).
  var SH_LENS = [15, 17, 19, 21, 23, 25, 26, 27, 28, 30], SH_LV1_SLOW = 0.9;
  function shLen(lv) { return (SH_LENS[Math.max(1, Math.min(SH_LENS.length, lv | 0)) - 1] || 30) * 1000; }
  // 피버 두 번(같은 날 가르시아 "피버를 두 번 돌리게 하는 건 어디서부터 가능하게 할지 정해서"): 피버 한 번이 꼬리콥터 감상까지 7초쯤이라
  //   21초 판(4단계)까지는 한 번, 23초 판(5단계)부터 두 번 — 판의 3분의 1 넘게 감상 시간이 되지 않게.
  var SH_FEVER2_LV = 5;
  function shFeverMax(lv) { return lv >= SH_FEVER2_LV ? SH_FEVER_MAX : 1; }
  function shComboStar(lv) { return Math.max(6, Math.round(10 * shLen(lv) / 30000)); }
  function shGoal(lv) { return Math.round((14 + 2 * (lv - 1)) * shLen(lv) / 30000); }
  // 난이도 맞추기(12/09 가르시아 "처음 도파민 터지는 난이도로 · 어려우면 난이도를 낮추게") — cafe-rush.html diffOf와 같은 규칙.
  //   느긋함 ease −1~3 — 한 칸에 12% 느리게·목표 −2잔·피버 콤보 −1(5까지). 처음 온 사람은 −1에서 시작(12/09 가르시아 "첫판을 조금 어렵게 하라는 의미" —
  //   1단계 14% 빠르게·16잔·콤보 7에 피버), 깨면 한 칸 내리고(−1까지) 못 깨면 한 칸 올림. 피버 콤보 기본은 1단계 6 · 2단계 8 · 그 위 10. 판 중에도 손님을 놓칠 때마다 7%씩 느려짐(처음 속도의 75%까지).
  // 12/10 가르시아 "카페게임 너무 어렵다곤 했어 · 첫판이 적응하기 쉽게" — 처음 온 사람은 느긋함 2(12/09 '첫판 −1'을 번복): 1단계 23% 느리게 · 10잔 · 콤보 5에 피버.
  //   깨면 1 → 0 → −1로 한 칸씩 빡빡해져 처음 두세 판 안에 원래 맛으로.
  var SH_EASE0 = 2;
  function shDiff(lv) {
    var e = SH_SAVE.ease == null ? SH_EASE0 : Math.max(-1, Math.min(3, SH_SAVE.ease | 0));   // 처음 온 사람은 느긋하게(12/10) — 깰 때마다 한 칸씩 빡빡하게, 못 깨면 다시 느긋하게
    if (lv >= SH_TOP_LV) e = Math.min(e, 1);   // 끝판은 져도 느긋함 한 칸(12%)까지만
    return { sp: shSpeed(lv) * Math.pow(0.88, e), goal: Math.max(4, Math.round((shGoal(lv) - 2 * e * shLen(lv) / 30000))),
      feverAt: Math.max(5, (lv <= 1 ? 6 : lv === 2 ? 8 : 8 + lv) - e) };   // 위 단계일수록 게이지가 늦게 참(12/09 가르시아 "한 판에 피버 한두 번 · 고난이도는 늦게") — 3단계 11 · 5단계 13 · 10단계 18, 한 판 두 번까지
  }
  function shBuzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 진동 없는 기기 */ } }
  function shName() { return E.myName ? E.myName + '네 멍카페' : '멍카페'; }
  function shRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ── 손님 ── st: q 줄(또는 줄로 가는 중) · go 자리로 가는 중 · slot 자리에서 주문 · out 나가는 중
  function shPool() {   // 손님 견종 — 카툰 그림이 있는 견종만(12/09 가르시아 "강아지들에 소프트 카툰 적용", 도트 견종은 안 옴)
    // 12/28 가르시아 "그림체 견종들은 안 나오게, 내 강아지 제외하고" — SOFT_PH를 통째로 넣던 것을 뺌: 거기엔 처음 강아지용 스케치 25종·풍선도 있어 손님으로 섞여 왔다. 사장(우리 개)은 그대로
    if (!E.SOFT) return SH_BREEDS;
    var all = SH_BREEDS.concat(E.SOFT_ONE, Object.keys(SH_EXTRA)), seen = {};
    var ok = all.filter(function (b) { if (seen[b]) return false; seen[b] = 1; return !!(E.SOFT_PH[b] || E.SOFT_ONE.indexOf(b) >= 0 || SH_EXTRA[b]); });
    return ok.length ? ok : SH_BREEDS;
  }
  function shBreed() {
    // 골고루(12/09) — 견종을 한 바퀴 섞은 주머니에서 하나씩 꺼냄: 모든 견종이 한 번씩 나오기 전엔 같은 견종이 다시 안 옴(방금 온 견종은 다음 바퀴 첫머리에도 안 옴)
    var P0 = shPool(), ok = P0.filter(function (b) { return E.dogSrc[b] && b !== (E.cur && E.cur.dog); });
    if (!ok.length) ok = P0.filter(function (b) { return E.dogSrc[b]; });
    if (!ok.length) return 'poodle';
    var bag = E.SHOP.bag = (E.SHOP.bag || []).filter(function (b) { return ok.indexOf(b) >= 0; });
    if (!bag.length) {
      bag = E.SHOP.bag = ok.slice();
      for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
      if (bag.length > 1 && bag[bag.length - 1] === E.SHOP.lastB) { t = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = t; }
    }
    shWarm(2);
    return (E.SHOP.lastB = bag.pop());
  }
  // 특별 손님(12/09 가르시아 "2·3·4단계 손님이랑 별 3개") — 그 단계부터 한 판에 한 번(위 단계에선 모두). 표시는 앱이 그림(이름표) — 새 그림 없음
  //   fluff 솜뭉치 단체(비숑 셋 · 같은 주문 하나 — 한 번 누르면 셋 다) · fickle 변덕쟁이(허스키 · 기다리다 주문을 한 번 바꿈) · picky 까칠이(치와와 · 잘 안 기다리고 틀리게 누르면 바로 💢)
  var SH_SP = {
    fluff: { lv: 2, b: 'bichon', n: 3, at: 9000, tag: '솜뭉치', col: '#8a6fb0', name: '솜뭉치 단체', line: '셋이 같은 걸 시켜요 — 한 번 누르면 셋 다 받아요' },
    fickle: { lv: 3, b: 'husky', n: 1, at: 11500, tag: '변덕', col: '#2f6f9a', name: '변덕쟁이 허스키', line: '기다리다 주문을 바꿔요 — 말풍선을 다시 봐요' },
    picky: { lv: 4, b: 'chihuahua', n: 1, at: 19000, tag: '까칠', col: '#b0453b', name: '까칠이 치와와', line: '오래 안 기다리고, 한 번만 틀려도 화내고 가요' }
  };
  // 친구 개 손님(12/16 가르시아 "시작 끝에 넣어" · "너네 개 대신 강아지로"): 멍카페 짤·초대를 받은 링크(s/cafe/?vsd=견종&vsn=이름&vsl=단계&vss=점수)로 오면
  //   그 강아지가 판 시작에 첫 특별 손님으로(이름표 = 친구 이름) — 끝 창에 그 손님이 어떻게 갔는지 + [답장]. 러시만, 이 탭 세션 동안(walson_cafe_vs). 판 중엔 따로 안 띄움
  var SH_VS = (function () {
    var v = null;
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('vsd')) { v = { b: q.get('vsd'), n: q.get('vsn') || '', l: +q.get('vsl') || 0, s: +q.get('vss') || 0 }; sessionStorage.setItem('walson_cafe_vs', JSON.stringify(v)); }
      else v = JSON.parse(sessionStorage.getItem('walson_cafe_vs') || 'null');
    } catch (e) { v = null; }
    if (!v || SH_BREEDS.indexOf(v.b) < 0) return null;
    v.n = String(v.n || '').replace(/[<>&"]/g, '').trim().slice(0, 8) || '친구';
    v.l = Math.max(0, Math.min(10, Math.round(v.l))); v.s = Math.max(0, Math.min(99999, Math.round(v.s)));
    return v;
  })();
  if (SH_VS && SH_SAVE && SH_VS.l >= 1 && SH_VS.l <= SH_SAVE.lv) SH_SAVE.pick = SH_VS.l;   // 친구가 한 단계로(열린 단계일 때만, 저장 안 함)
  if (SH_VS) SH_SP.friend = { lv: 99, b: SH_VS.b, n: 1, at: 1600, tag: SH_VS.n, col: '#c8742a', name: SH_VS.n + '네 사장님', line: '여기 커피 맛집이라던데요?' };
  function shSpOf(lv) { return Object.keys(SH_SP).filter(function (k) { return lv >= SH_SP[k].lv; }); }
  function shNewGuest(lv) { var k = Object.keys(SH_SP).filter(function (q) { return SH_SP[q].lv === lv; })[0]; return k && !(SH_SAVE.met && SH_SAVE.met[k]) ? k : null; }
  function shSpecial(k) {   // 줄 맨 앞으로
    var g = E.SHOP.g, d = SH_SP[k], arr = [];
    E.SHOP.fw = Math.floor(Math.random() * shMenuN(g.lv));
    for (var n = 0; n < d.n; n++) arr.push(shNew(k));
    if (k !== 'friend') g.spTotal += arr.length;
    E.SHOP.line = arr.concat(E.SHOP.line); shLine();
    for (var q = 0; q < 3; q++) if (!E.SHOP.slot[q]) g.nextSpawn[q] = Math.min(g.nextSpawn[q], g.t + q * 120);
    shBanner(d.name + ' 왔어요!', true); shBuzz(25);
  }
  function shNew(kind, bOver) {   // kind: '' 보통 · reg 단골 닥스(리필 셋, 안 지침) · group 단체(같은 견종, 두 개씩) · SH_SP 특별 손님 · bOver: 견종을 정해서(단골 모드)
    var g = E.SHOP.g, spd = SH_SP[kind], b = bOver || (kind === 'reg' ? 'dachs' : spd ? (kind === 'friend' || E.dogSrc[spd.b] ? spd.b : shBreed()) : kind === 'group' && E.SHOP.gb ? E.SHOP.gb : shBreed());
    var n = kind === 'reg' ? 3 : kind === 'group' ? 2 : spd ? 1 : (g && g.on && g.lv >= 3 && g.t > 20000 && Math.random() < 0.3 ? 2 : 1), w = [];
    for (var k = 0; k < n; k++) w.push(kind === 'reg' ? 1 : kind === 'fluff' ? E.SHOP.fw : Math.floor(Math.random() * shMenuN(g ? g.lv : SH_SAVE.pick)));
    shWant(b);   // 아직 안 받은 견종(단골·닮은꼴 등)이면 지금 — 받는 동안은 문 앞에서 안 보임
    var dz = E.AZ.byId(E.AZ.DOGS, b), d0 = E.SHOP.pt.door;
    E.SHOP.ring = E.nowSec();   // 문 위 종이 딸랑
    var c = { i: d0.i, j: d0.j, ti: d0.i, tj: d0.j, flip: false, frame: 0, phase: Math.random() * 6, rest: 1e9, cust: 1, b: b, sk: SH_SIZE[dz ? dz.sizes : SH_EXTRA[b]] || 1,
      want: w, reg: kind === 'reg', group: kind === 'group', sp: spd ? kind : '', st: 'q', s: -1, al: 0, ent: false, born: -1, pat: 1e9, max: 1e9,
      oi: Math.random() * 2 - 1, oj: Math.random() * 2 - 1, pop: 0, happy: null, outT: 0, gone: false };
    E.SHOP.dogs.push(c);
    return c;
  }
  function shLine() {   // 줄 — 머리(카운터 쪽)에서 꼬리(문 쪽)로 고르게
    var L = E.SHOP.line, H = E.SHOP.pt.head, T = E.SHOP.pt.tail, den = Math.max(2, Math.min(SH_LINE, L.length) - 1);
    L.forEach(function (c, k) {
      var f = Math.min(1, k / den);
      c.ti = H.i + (T.i - H.i) * f + c.oi * 0.5; c.tj = H.j + (T.j - H.j) * f + c.oj * 0.5;
      c.ent = true; if (!c.vmax) c.vmax = 24;
    });
  }
  function shDispatch(c, s) {   // 줄 머리(또는 문)에서 빈자리로
    var k = E.SHOP.line.indexOf(c); if (k >= 0) E.SHOP.line.splice(k, 1);
    c.ent = true; c.st = 'go'; c.s = s; E.SHOP.slot[s] = c;
    var p = E.SHOP.pt.slot[s]; c.ti = p.i + c.oi * 0.6; c.tj = p.j + c.oj * 0.6; c.vmax = 46; c.fast = true;
    if (k >= 0) shLine();
  }
  function shPatience(t) { return (5000 - 1500 * Math.min(1, t / (E.SHOP.g.len || SH_LEN))) / E.SHOP.g.sp; }
  function shActivate(c) {   // 자리에 와서 게임이 돌고 있으면 — 기다림 시작
    var g = E.SHOP.g; c.born = g.t;
    if (c.rgk) { rgActivate(c); return; }   // 단골 모드 손님
    c.pat = c.max = c.reg ? 1e9 : (shPatience(g.t) + (c.want.length - 1) * 1600 / g.sp) * (c.sp === 'picky' ? 0.6 : c.sp === 'friend' ? 1.6 : 1);
    shSnd('order');   // 주문이 뜨면 왕!(몰리면 다같이 — cafe-sound.js)
  }
  function shArrive(c) {
    c.st = 'slot'; c.fast = false; c.pop = E.nowSec();
    c.flip = E.SHOP.barX < E.P(c.i, c.j).x - 4;   // 사장 쪽을 본다
    if (E.SHOP.g && E.SHOP.g.on) shActivate(c);
  }
  function shLeave(c, happy) {   // happy — true 💛 · false 💢 · null(영업 끝) 그냥
    if (c.s >= 0 && E.SHOP.slot[c.s] === c) E.SHOP.slot[c.s] = null;
    var k = E.SHOP.line.indexOf(c); if (k >= 0) { E.SHOP.line.splice(k, 1); shLine(); }
    if (c.sp === 'friend' && E.SHOP.g && E.SHOP.g.on && happy != null) E.SHOP.g.fr = happy ? 'ok' : 'lost';   // 친구 손님이 어떻게 갔는지 — 끝 창에
    else if (happy && c.sp && E.SHOP.g && E.SHOP.g.on) E.SHOP.g.spServed++;
    if (happy && E.SHOP.g && E.SHOP.g.on && c.ate != null && !c.lap) (E.SHOP.g.fans = E.SHOP.g.fans || []).push({ b: c.b, m: c.ate, sp: c.sp, rg: c.rg && c.rg.id, nm: c.rg && c.rg.nm, fast: !!c.qk });   // 미식 평 후보(12/11 — cafe-review.js)
    c.st = 'out'; c.s = -1; c.happy = happy; c.outT = E.nowSec();
    var d0 = E.SHOP.pt.door; c.ti = d0.i; c.tj = d0.j; c.vmax = happy === false ? 34 : 28; c.fast = happy === false;
    if (!c.ent || c.al <= 0) { c.gone = true; return; }
    // 12/14 지쳐서 나가는 손님은 그 자리에서 0.8초 으르렁(으르렁 컷 — azit.html jobCut growlT) 뒤 문으로. 피버(조용히)엔 안 함
    if (happy === false && !shQuiet()) { c.ti = c.i; c.tj = c.j; c.growlT = E.nowSec() + 0.8; c.flip = E.SHOP.barX < E.P(c.i, c.j).x - 4; }
  }
  function shCustTick(dt) {
    var d0 = E.SHOP.pt.door;
    E.SHOP.dogs = E.SHOP.dogs.filter(function (c) {
      if (c.gone) return false;
      if (c.st === 'out') {   // 문 앞 다섯 칸부터 흐려지며 나감
        if (c.growlT) { if (E.nowSec() < c.growlT) return true; c.growlT = 0; c.ti = d0.i; c.tj = d0.j; }   // 으르렁 다 하고 나감
        var di = c.i - d0.i, dj = c.j - d0.j, ds = Math.sqrt(di * di + dj * dj);
        if (ds < 5) c.al = Math.min(c.al, ds / 5);
        if (ds < 0.6 || c.al <= 0.03) { if (E.reactDog === c) E.hideReact(); return false; }
        return true;
      }
      if (c.ent && c.al < 1) c.al = Math.min(1, c.al + dt / 0.3);   // 문에서 나타남
      if (c.st === 'go' && !E.moving(c)) shArrive(c);
      return true;
    });
  }
  // ── 가게 배치 편집(12/08 가르시아 "관리자 모드인 내가 에셋 위치 변경하고 저장할 수 있게") ──
  // 아지트 관리자 모드(AZ.adminOn)일 때만 가게 위 [배치] 단추 → 영업 전 화면에서 가구·벽 그림·사장/손님 자리를 끌어 옮기고 − +로 크기.
  // 값은 shop-data.js(window.WALSON_SHOP — 모두에게) 위에 이 기기 초안(walson_shop_draft). [저장] = GitHub 토큰(petwalk_admin_token)이 있으면 main 커밋, 없으면 내용 복사.
  var SH_DRAFT_KEY = 'walson_shop_draft';
  var SH_NAMES = { 'f:counter': '바 카운터', 'f:rope': '줄 서기 줄', 'f:beans': '원두 자루', 't:callbell': '호출 벨', 't:coffee': '커피 머신', 't:pos': '포스기', board: '메뉴판', bell: '문 위 종', bar: '사장 자리', s0: '손님 자리 1', s1: '손님 자리 2', s2: '손님 자리 3', 'q:head': '줄 맨 앞', 'q:tail': '줄 맨 끝', 'q:door': '손님 들고 나는 곳(문)' };
  function shData() {   // 지금 배치 → 저장 값
    var d = { furn: {}, top: {}, board: { u: SH_BOARD.u, h: SH_BOARD.h, w: SH_BOARD.w }, bell: { u: SH_BELL.u, h: SH_BELL.h, sz: SH_BELL.sz }, bar: SH_IJ.bar.slice(), slot: SH_IJ.slot.map(function (a) { return a.slice(); }),
      at: { head: SH_AT.head.slice(), tail: SH_AT.tail.slice(), door: SH_AT.door.slice() }, room: shRoomOut() };
    SH_FURN.forEach(function (f) { d.furn[f.n] = { i: f.i, j: f.j, w: f.w }; });
    SH_TOP.forEach(function (o) { d.top[o.n] = { i: o.i, j: o.j, w: o.w }; });
    d.prods = SH_TOP.filter(function (o) { return o.prod; }).map(function (o) { return { n: o.n, prod: o.prod }; });   // 진열 제품 목록(12/16)
    return d;
  }
  function shUse(d) {   // 저장 값 → 배치(없는 칸은 그대로)
    if (!d || typeof d !== 'object') return;
    function num(v) { return typeof v === 'number' && isFinite(v); }
    function put(o, v, keys) { if (v) keys.forEach(function (k) { if (num(v[k])) o[k] = v[k]; }); }
    SH_FURN.forEach(function (f) { put(f, d.furn && d.furn[f.n], ['i', 'j', 'w']); });
    if (Array.isArray(d.prods)) {   // 진열 제품 — 저장된 목록으로 바꿔 끼움(없던 이름은 버림)
      for (var pi = SH_TOP.length - 1; pi >= 0; pi--) if (SH_TOP[pi].prod) SH_TOP.splice(pi, 1);
      d.prods.forEach(function (x) { if (x && /^p\d+$/.test(x.n) && SH_PRODS.some(function (a) { return a[0] === x.prod; }) && !SH_TOP.some(function (o) { return o.n === x.n; })) SH_TOP.push({ n: x.n, prod: x.prod, i: 60, j: 41, w: 10 }); });
    }
    SH_TOP.forEach(function (o) { put(o, d.top && d.top[o.n], ['i', 'j', 'w']); });
    put(SH_BOARD, d.board, ['u', 'h', 'w']); put(SH_BELL, d.bell, ['u', 'h', 'sz']);
    if (d.bar && num(d.bar[0]) && num(d.bar[1])) SH_IJ.bar = [d.bar[0], d.bar[1]];
    if (Array.isArray(d.slot) && d.slot.length === 3 && d.slot.every(function (a) { return a && num(a[0]) && num(a[1]); })) SH_IJ.slot = d.slot.map(function (a) { return [a[0], a[1]]; });
    if (d.at) ['head', 'tail', 'door'].forEach(function (k) { var a = d.at[k]; if (a && num(a[0]) && num(a[1])) SH_AT[k] = [a[0], a[1]]; });   // 줄·문(12/08 "고객이 서는 위치도")
    shRoomIn(SH_ROOM, d.room);
  }
  var SH_BASE = null;   // 코드 기본값([기본값])
  function shLoadData() {
    SH_BASE = shData();
    shUse(window.WALSON_SHOP);
    if (shAdmin()) { try { shUse(JSON.parse(localStorage.getItem(SH_DRAFT_KEY) || 'null')); } catch (e) { /* 초안 없음 */ } }
  }
  function shAdmin() { return !!(E.AZ.adminOn && E.AZ.adminOn()); }
  // 가게 꾸미기(HE.shop)에서도 카운터 위 커피 머신·호출 벨을 눌러 끌고 크기(12/09 가르시아 "바 위에 올려준 커피 머신도 수정할 수 있게") — 가게 화면 [배치]와 같은 값(SH_TOP)
  var SH_HE = E.HE && E.HE.shop ? { hits: {}, sel: null, drag: null } : null;
  function shHit(k, pts) {
    var o = E.SHOP || SH_HE; if (!o) return;
    if (!o.hits) o.hits = {};
    var xs = pts.map(function (c) { return c[0]; }), ys = pts.map(function (c) { return c[1]; });
    o.hits[k] = { x0: Math.min.apply(null, xs), y0: Math.min.apply(null, ys), x1: Math.max.apply(null, xs), y1: Math.max.apply(null, ys) };
  }
  function shSpots() {   // 사장·손님 자리 표시(편집 중만) — 동그라미 + 이름
    var a = [['bar', SH_IJ.bar, '사장']].concat(SH_IJ.slot.map(function (q, k) { return ['s' + k, q, String(k + 1)]; }))
      .concat([['q:head', SH_AT.head, '줄앞', 1], ['q:tail', SH_AT.tail, '줄끝', 1], ['q:door', SH_AT.door, '문', 1]]);
    E.ctx.save(); E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle'; E.ctx.font = '900 7px WalsonSans, sans-serif';
    a.forEach(function (m) {
      var p = m[3] ? { x: m[1][0], y: m[1][1] } : E.P(m[1][0], m[1][1]), on = E.SHOP.ed && E.SHOP.ed.sel === m[0];   // m[3] = 화면 점(줄·문)
      E.ctx.fillStyle = on ? 'rgba(219,141,165,.9)' : m[3] ? 'rgba(200,230,255,.9)' : 'rgba(255,255,255,.85)'; E.ctx.strokeStyle = '#2d2620'; E.ctx.lineWidth = 1;
      E.ctx.beginPath(); E.ctx.ellipse(p.x, p.y, 9, 4.5, 0, 0, Math.PI * 2); E.ctx.fill(); E.ctx.stroke();
      E.ctx.fillStyle = '#2d2620'; E.ctx.fillText(m[2], p.x, p.y + 0.5);
      shHit(m[0], [[p.x - 10, p.y - 6], [p.x + 10, p.y + 6]]);
    });
    var hb = E.SHOP.ed && E.SHOP.ed.sel && E.SHOP.hits && E.SHOP.hits[E.SHOP.ed.sel];
    if (hb) { E.ctx.setLineDash([3, 2]); E.ctx.strokeStyle = '#db8da5'; E.ctx.lineWidth = 1.5; E.ctx.strokeRect(hb.x0 - 1, hb.y0 - 1, hb.x1 - hb.x0 + 2, hb.y1 - hb.y0 + 2); }
    E.ctx.restore();
  }
  function shEdAt(q) {   // 누른 곳의 편집 대상 — 자리 표시 → 작은 것 → 큰 것 차례
    var H = E.SHOP.hits || {}, order = ['bar', 's0', 's1', 's2', 'q:head', 'q:tail', 'q:door'].concat(shTopKeys(), ['bell', 'board', 'f:beans', 'f:rope', 'f:counter']);
    for (var k = 0; k < order.length; k++) { var b = H[order[k]]; if (b && q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1) return order[k]; }
    return null;
  }
  function shEdAnchor(k) {   // 대상의 기준점(화면 점)
    if (k === 'board') return E.W('R', SH_BOARD.u, SH_BOARD.h);
    if (k === 'bell') return E.W('L', SH_BELL.u, SH_BELL.h);
    if (k.indexOf('q:') === 0) { var qa = SH_AT[k.slice(2)]; return { x: qa[0], y: qa[1] }; }
    var o = shEdObj(k); return E.P(o.i, o.j);
  }
  function shEdObj(k) {   // 대상의 값 칸({i, j}처럼 읽고 쓰는 것)
    if (k.indexOf('f:') === 0) return SH_FURN.filter(function (f) { return 'f:' + f.n === k; })[0];
    if (k.indexOf('t:') === 0) return SH_TOP.filter(function (o) { return 't:' + o.n === k; })[0];
    var a = k === 'bar' ? SH_IJ.bar : SH_IJ.slot[+k.slice(1)];
    return { get i() { return a[0]; }, set i(v) { a[0] = v; }, get j() { return a[1]; }, set j(v) { a[1] = v; } };
  }
  function shEdMove(k, x, y) {
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    if (k === 'board') { var u = Math.max(2, Math.min(95, (x - E.CX) / 2)); SH_BOARD.u = r1(u); SH_BOARD.h = r1(Math.max(40, Math.min(150, E.wallH('R', u, y)))); }
    else if (k.indexOf('q:') === 0) { var qq = E.unP(x, y); if (qq.i < -2 || qq.i > 103 || qq.j < -2 || qq.j > 97) return; SH_AT[k.slice(2)] = [r1(x), r1(y)]; }
    else if (k === 'bell') { var u2 = Math.max(2, Math.min(95, (E.CX - x) / 2)); SH_BELL.u = r1(u2); SH_BELL.h = r1(Math.max(30, Math.min(150, E.wallH('L', u2, y)))); }
    else { var q = E.unP(x, y), o = shEdObj(k); o.i = r1(Math.max(0, Math.min(101, q.i))); o.j = r1(Math.max(0, Math.min(95, q.j))); }
    shEdSync();
  }
  function shEdSize(k, f) {
    if (k.indexOf('q:') === 0) return;
    var o = k === 'board' ? SH_BOARD : k === 'bell' ? SH_BELL : shEdObj(k), key = k === 'bell' ? 'sz' : 'w';
    if (!o || !(key in o)) return;
    o[key] = Math.round(Math.max(4, Math.min(400, o[key] * f)) * 10) / 10; shEdSync();
  }
  function shEdSync() {   // 사장 자리·순서 다시 + 초안 저장
    SH_ROOM.dogs.host = SH_IJ.bar.slice(); E.host.i = E.host.ti = SH_IJ.bar[0]; E.host.j = E.host.tj = SH_IJ.bar[1];
    E.SHOP.pt.slot = SH_IJ.slot.map(function (a) { return { i: a[0], j: a[1] }; });
    ['head', 'tail', 'door'].forEach(function (q) { E.SHOP.pt[q] = E.unP(SH_AT[q][0], SH_AT[q][1]); });
    E.SHOP.barX = E.P(SH_IJ.bar[0], SH_IJ.bar[1]).x;
    E.SHOP.zMid = (E.P(SH_IJ.bar[0], SH_IJ.bar[1]).y + Math.min.apply(null, SH_IJ.slot.map(function (a) { return E.P(a[0], a[1]).y; }))) / 2;
    try { localStorage.setItem(SH_DRAFT_KEY, JSON.stringify(shData())); } catch (e) { /* 이번만 */ }
    shEdLabel(); E.kick();
  }
  function shEdLabel() {
    var n = E.$('she-n'); if (!n) return;
    var k = E.SHOP.ed && E.SHOP.ed.sel; n.textContent = k ? shEdName(k) : '옮길 것을 누르세요';
    var sz = !!(k && !/^(bar|s\d|q:)/.test(k)); E.$('she-m').disabled = E.$('she-p').disabled = !sz;
    var dl = E.$('she-del'); if (dl) dl.disabled = !(k && shEdObj(k) && shEdObj(k).prod);
  }
  function shFileText() {
    return '// 왈슨 멍카페 가게 배치 — 관리자 모드 [배치]에서 옮기고 [저장]하면 이 파일이 바뀐다(main 커밋), azit.html?shop=cafe가 읽는다.\n' +
      '// 2026-12-08 가르시아 "관리자 모드인 내가 에셋 위치 변경하고 저장할 수 있게". furn·top: 바닥 칸 i·j + 가로 w(방 점) · board·bell: 벽 u·h + 크기 · bar·slot: 사장·손님 자리 칸.\n' +
      'window.WALSON_SHOP = ' + JSON.stringify(shData(), null, 2) + ';\n';
  }
  function shEdSave(btn) {
    var tok = ''; try { tok = localStorage.getItem('petwalk_admin_token') || ''; } catch (e) { tok = ''; }
    var text = shFileText();
    if (!tok) {
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { E.toast('배치 값을 복사했어요(shop-data.js)'); },
        function () { prompt('복사해 두세요(shop-data.js 내용)', text); });
      return;
    }
    var go = function () {
      btn.disabled = true; E.toast('저장소에 올리는 중…');
      SpotGitHub.putFile('shop-data.js', text, '[멍카페] 가게 배치 고침(관리자 모드)').then(function () {
        window.WALSON_SHOP = shData(); try { localStorage.removeItem(SH_DRAFT_KEY); } catch (e) { /* 무시 */ }
        E.toast('저장했어요. 몇 분 뒤 모두에게 보여요');
      }, function (e) { E.toast('저장하지 못했어요: ' + (e && e.message ? e.message : e)); }).then(function () { btn.disabled = false; });
    };
    if (window.SpotGitHub && SpotGitHub.putFile) { go(); return; }
    var sc = document.createElement('script'); sc.src = 'spot-github.js?v=6'; sc.onload = go; sc.onerror = function () { E.toast('저장 도구를 못 불러왔어요'); }; document.head.appendChild(sc);
  }
  function shProdRow(onAdd, onDel, delId) {   // 진열 제품 올리기·빼기 한 줄(12/16) — [배치]·가게 꾸미기 판 둘 다
    var r = E.el('div', 'she-prod'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center';
    var t = E.el('small', '', '카운터에 올리기'); t.style.cssText = 'width:100%;font-weight:800;color:var(--ink-soft)'; r.appendChild(t);
    SH_PRODS.forEach(function (a) {
      var b = E.el('button', '', ''); b.type = 'button'; b.title = b.ariaLabel = a[1] + ' 올리기';
      b.style.cssText = 'width:48px;height:44px;padding:4px;border-radius:10px;border:2px solid var(--line);background:var(--bg);display:flex;align-items:center;justify-content:center';
      var im = new Image(); im.src = 'icons/soft/shop/' + a[0] + '.webp'; im.alt = ''; im.style.cssText = 'max-width:100%;max-height:100%'; b.appendChild(im);
      b.addEventListener('click', function (e) { e.stopPropagation(); onAdd(shProdAdd(a[0])); });
      r.appendChild(b);
    });
    var d = E.el('button', '', '빼기'); d.type = 'button'; if (delId) d.id = delId; d.disabled = true;
    d.style.cssText = 'height:44px;padding:0 12px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:800 15px WalsonSans,sans-serif';
    d.addEventListener('click', function (e) { e.stopPropagation(); onDel(); });
    r.appendChild(d);
    return r;
  }
  function shEdOpen(on) {
    if (on && (E.SHOP.intro || (E.SHOP.g && E.SHOP.g.on))) return;   // 영업 중엔 못 엶
    E.SHOP.ed = on ? { sel: null, drag: null } : null;
    document.body.classList.toggle('shop-ed', !!on);
    E.$('shopx').hidden = on; E.$('she').hidden = !on; E.$('sh-btns').hidden = on; E.$('sh-edit').textContent = on ? '다 했어요' : '배치';
    if (on) { E.$('shopres').hidden = true; shEdLabel(); } else shCover(null);
    E.kick();
  }
  function shEdUI(shell, bar) {
    if (!shAdmin()) return;
    var eb = E.el('button', 'shop-edit', '배치'); eb.type = 'button'; eb.id = 'sh-edit'; bar.appendChild(eb);
    eb.addEventListener('click', function () { shEdOpen(!E.SHOP.ed); });
    var db = E.el('a', 'shop-edit', '꾸미기'); db.id = 'sh-deco'; db.href = 'azit.html?house=edit&shop=cafe'; bar.appendChild(db);   // 소품·벽지 — 아지트 꾸미기와 같은 판(12/08)
    var pn = E.el('div', 'she'); pn.id = 'she'; pn.hidden = true;
    var nm = E.el('b', 'she-n', ''); nm.id = 'she-n'; pn.appendChild(nm);
    var row = E.el('div', 'she-row');
    [['she-m', '−', function () { shEdSize(E.SHOP.ed.sel, 1 / 1.05); }], ['she-p', '+', function () { shEdSize(E.SHOP.ed.sel, 1.05); }],
      ['she-r', '기본값', function () { if (confirm('가게 배치를 코드 기본값으로 되돌릴까요? (저장 전까지는 이 기기에만)')) { shUse(SH_BASE); shEdSync(); E.refreshModel(); } }],
      ['she-s', '저장', function () { shEdSave(this); }]].forEach(function (a) {
      var b = E.el('button', '', a[1]); b.type = 'button'; b.id = a[0]; b.addEventListener('click', a[2]); row.appendChild(b);
    });
    pn.appendChild(row);
    pn.appendChild(shProdRow(function (k) { E.SHOP.ed.sel = k; shEdSync(); }, function () { var k = E.SHOP.ed.sel; shProdDel(k); E.SHOP.ed.sel = null; shEdSync(); }, 'she-del'));
    shell.insertBefore(pn, E.$('sh-btns'));
    E.canvas.addEventListener('pointerdown', function (e) {
      if (!E.SHOP.ed) return;
      e.stopImmediatePropagation(); e.preventDefault();
      var q = E.at(e), k = shEdAt(q);
      E.SHOP.ed.sel = k; shEdLabel();
      if (k) { var a = shEdAnchor(k); E.SHOP.ed.drag = { id: e.pointerId, dx: a.x - q.x, dy: a.y - q.y }; try { E.canvas.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } }
      E.kick();
    }, true);
    E.canvas.addEventListener('pointermove', function (e) {
      var d = E.SHOP.ed && E.SHOP.ed.drag; if (!d || d.id !== e.pointerId) return;
      e.stopImmediatePropagation(); var q = E.at(e); shEdMove(E.SHOP.ed.sel, q.x + d.dx, q.y + d.dy);
    }, true);
    function up(e) { if (E.SHOP.ed && E.SHOP.ed.drag) { e.stopImmediatePropagation(); E.SHOP.ed.drag = null; } }
    E.canvas.addEventListener('pointerup', up, true); E.canvas.addEventListener('pointercancel', up, true);
  }
  function shFurnDraw(f) {
    var im = SH_PIC[f.n]; if (!im) return;
    var p = E.P(f.i, f.j), s = f.w / im.width;
    E.ctx.save(); E.ctx.imageSmoothingEnabled = true; E.ctx.imageSmoothingQuality = 'high';
    E.ctx.translate(p.x, p.y); E.ctx.transform(s, s * f.tr[0], 0, s * f.tr[1], 0, 0); E.ctx.drawImage(im, -f.ax, -f.ay); E.ctx.restore();
    shHit('f:' + f.n, [[-f.ax, -f.ay], [im.width - f.ax, -f.ay], [-f.ax, im.height - f.ay], [im.width - f.ax, im.height - f.ay]].map(function (c) { return [p.x + s * c[0], p.y + s * (f.tr[0] * c[0] + f.tr[1] * c[1])]; }));
    if (f.n === 'counter') SH_TOP.forEach(function (o) {   // 카운터 위 — 호출 벨·커피 머신(발 = 그림 아래 가운데)
      if (o.item) {   // 아지트 소품 그림(점 그림 + 원본)
        var sp = E.pic(o.item); if (!sp) return;
        var q0 = E.P(o.i, o.j), hh = o.w * sp.height / sp.width;
        E.putItem(E.ctx, sp, q0.x - o.w / 2, q0.y - SH_TOPH - hh + 1, o.item, false, o.w, hh);
        shHit('t:' + o.n, [[q0.x - o.w / 2, q0.y - SH_TOPH - hh + 1], [q0.x + o.w / 2, q0.y - SH_TOPH + 1]]);
        return;
      }
      var m = SH_PIC[o.prod || o.n]; if (!m) return;
      var q = E.P(o.i, o.j), h = o.w * m.height / m.width;
      E.ctx.save(); E.ctx.imageSmoothingEnabled = true; E.ctx.imageSmoothingQuality = 'high';
      E.ctx.drawImage(m, q.x - o.w / 2, q.y - SH_TOPH - h + 1, o.w, h); E.ctx.restore();
      shHit('t:' + o.n, [[q.x - o.w / 2, q.y - SH_TOPH - h + 1], [q.x + o.w / 2, q.y - SH_TOPH + 1]]);
    });
  }
  // 카운터 뒤 가장자리(12/16 가르시아 "멍카페에서 주방기기가 강아지를 덮는 문제 없애줘"): 카운터 위 커피 머신·포스기·벨은 카운터와 같이 그려 사장보다 앞이라
  // 머리·몸을 덮었다 → 화면 x에서 카운터 그림의 맨 위 불투명 점(= 뒤 가장자리)의 화면 y를 돌려주면 render가 사장을 그 선 위만 한 번 더 그린다.
  // 다리는 그대로 카운터에 가려짐. 카운터 그림이 없거나 그 세로줄에 카운터가 없으면 null.
  var SH_EDGE = null;
  function shEdge(x) {
    var f = SH_FURN.filter(function (o) { return o.n === 'counter'; })[0], im = f && SH_PIC.counter; if (!im) return null;
    if (!SH_EDGE || SH_EDGE.im !== im) {
      try {
        var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var cx = c.getContext('2d'); cx.drawImage(im, 0, 0);
        var d = cx.getImageData(0, 0, im.width, im.height).data, top = new Int32Array(im.width).fill(-1);
        for (var X = 0; X < im.width; X++) for (var Y = 0; Y < im.height; Y++) if (d[(Y * im.width + X) * 4 + 3] > 40) { top[X] = Y; break; }
        SH_EDGE = { im: im, top: top };
      } catch (e) { SH_EDGE = { im: im, top: null }; }
    }
    if (!SH_EDGE.top) return null;
    var p = E.P(f.i, f.j), s = f.w / im.width, X0 = Math.round((x - p.x) / s + f.ax);
    if (X0 < 0 || X0 >= im.width || SH_EDGE.top[X0] < 0) return null;
    return p.y + s * (f.tr[0] * (X0 - f.ax) + f.tr[1] * (SH_EDGE.top[X0] - f.ay));
  }
  function shHeSel() {
    var b = SH_HE && SH_HE.sel && SH_HE.hits[SH_HE.sel]; if (!b) return;
    E.ctx.save(); E.ctx.setLineDash([3, 2]); E.ctx.strokeStyle = '#db8da5'; E.ctx.lineWidth = 1.5; E.ctx.strokeRect(b.x0 - 1, b.y0 - 1, b.x1 - b.x0 + 2, b.y1 - b.y0 + 2); E.ctx.restore();
  }
  function shHePick(k) {   // 고르기(k 없으면 풀기) — 방 위 작은 판: 이름 · − + · 다 했어요
    SH_HE.sel = k; var pn = E.$('she2');
    if (!pn) {
      pn = E.el('div', 'she she2'); pn.id = 'she2';   // 가게 화면 CSS가 없는 꾸미기 화면이라 모양을 여기서
      pn.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1400;width:min(340px,92vw);display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:3px solid var(--line);border-radius:16px;background:var(--panel);color:var(--ink);box-shadow:0 6px 18px rgba(0,0,0,.2)';
      pn.appendChild(E.el('b', 'she-n', '')); var row = E.el('div', 'she-row');
      row.style.cssText = 'display:flex;gap:6px';
      var bcss = 'flex:1;height:44px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:800 16px WalsonSans,sans-serif';
      [['−', 1 / 1.05], ['+', 1.05]].forEach(function (a) {
        var b = E.el('button', '', a[0]); b.type = 'button'; b.style.cssText = bcss;
        b.addEventListener('click', function (e) { e.stopPropagation(); var o = shEdObj(SH_HE.sel); if (!o) return; o.w = Math.round(Math.max(4, Math.min(120, o.w * a[1])) * 10) / 10; E.save(); E.kick(); });
        row.appendChild(b);
      });
      var dn = E.el('button', '', '다 했어요'); dn.type = 'button'; dn.style.cssText = bcss; dn.addEventListener('click', function (e) { e.stopPropagation(); shHePick(null); }); row.appendChild(dn);
      pn.appendChild(row);
      pn.appendChild(shProdRow(function (k2) { E.save(); shHePick(k2); }, function () { shProdDel(SH_HE.sel); E.save(); shHePick(null); }, 'she2-del')); (E.canvas.parentNode || document.body).appendChild(pn);
    }
    pn.style.display = k ? 'flex' : 'none'; if (k) pn.querySelector('b').textContent = shEdName(k) + ' — 끌어서 옮기기';
    var dl = E.$('she2-del'); if (dl) dl.disabled = !(k && shEdObj(k) && shEdObj(k).prod);
    pn.querySelectorAll('.she-row button').forEach(function (b, ix) { if (ix < 2) b.disabled = !k; });
    E.kick();
  }
  function shHeInit() {
    if (!SH_HE) return;
    window.__shHe = function (k) {   // 시험용 — 고른 것·카운터 위 소품 화면 자리(가운데)
      var b = SH_HE.hits[k], r = E.canvas.getBoundingClientRect();
      return { sel: SH_HE.sel, top: JSON.parse(JSON.stringify(SH_TOP)), scale: E.SH_SCALE, pt: b && !E.rot ? { x: r.left + ((b.x0 + b.x1) / 2 - E.OX) * r.width / E.VW, y: r.top + ((b.y0 + b.y1) / 2 - E.OY) * r.height / E.VH } : null };
    };
    E.canvas.addEventListener('pointerdown', function (e) {
      var q = E.at(e), H = SH_HE.hits, k = null;
      shTopKeys().forEach(function (n) { var b = H[n]; if (!k && b && q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1) k = n; });
      if (!k) { if (SH_HE.sel) shHePick(null); return; }   // 다른 곳 — 평소 꾸미기 그대로
      e.stopImmediatePropagation(); e.preventDefault();
      if (SH_HE.sel !== k) shHePick(k);
      var o = shEdObj(k), a = E.P(o.i, o.j); SH_HE.drag = { id: e.pointerId, dx: a.x - q.x, dy: a.y - q.y, moved: false };
      try { E.canvas.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
    }, true);
    window.addEventListener('pointermove', function (e) {   // 창에서 먼저 받음(캔버스의 다른 끌기 처리보다 앞서)
      var d = SH_HE.drag; if (!d || d.id !== e.pointerId) return;
      e.stopImmediatePropagation(); e.preventDefault();
      var q = E.at(e), u = E.unP(q.x + d.dx, q.y + d.dy), o = shEdObj(SH_HE.sel), r1 = function (v) { return Math.round(v * 10) / 10; };
      o.i = r1(Math.max(0, Math.min(101, u.i))); o.j = r1(Math.max(0, Math.min(95, u.j))); d.moved = true; E.kick();
    }, true);
    function up(e) { var d = SH_HE.drag; if (!d || d.id !== e.pointerId) return; e.stopImmediatePropagation(); SH_HE.drag = null; if (d.moved) E.save(); }
    window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  }
  function shZMid() { return (E.P(SH_IJ.bar[0], SH_IJ.bar[1]).y + Math.min.apply(null, SH_IJ.slot.map(function (a) { return E.P(a[0], a[1]).y; }))) / 2; }
  function shFurnThings(things) {   // 가게 꾸미기(HE.shop) — 가구만, 순서는 가게와 같게
    var zm = shZMid();
    SH_FURN.forEach(function (f) { var p = E.P(f.i, f.j); things.push({ draw: function () { shFurnDraw(f); }, z: f.z === 'mid' ? zm : p.y, x: p.x }); });
    things.push({ draw: shBoard, z: -1e9, x: 0 });   // 메뉴판은 벽 그림 — 강아지·가구보다 뒤
  }
  function shopThings(things) {   // render — 손님도 앞뒤 순서대로 · 가게 가구(12/08)
    if (!E.SHOP.pt) return;
    things.push({ draw: shBoard, z: -1e9, x: 0 });   // 메뉴판은 벽 그림 — 늘 손님·사장보다 뒤(12/09 가르시아 "피버타임때 주인공강아지가 칠판에 가려지는거" — 예전엔 방 위 그림 shopTop에서 그려 날아오른 우리 개를 덮었음)
    SH_FURN.forEach(function (f) { var p = E.P(f.i, f.j); things.push({ draw: function () { shFurnDraw(f); }, bid: 'sf:' + f.n, z: f.z === 'mid' ? E.SHOP.zMid : p.y, x: p.x, y: p.y, w: f.w }); });   // bid — 피어나기(12/13)
    E.SHOP.dogs.forEach(function (c) {
      if (c.al <= 0) return;
      var p = E.P(c.i, c.j);
      things.push({ dog: c, z: p.y + 0.5, x: p.x, y: p.y, dogId: c.b, acc: '', alpha: c.al });
    });
  }

  // ── 시계(step에서) ──
  function shopTick(dt) {
    if (!E.SHOP.pt || E.SHOP.paused) return;   // 일시정지 동안 시계·손님 그대로
    if (E.SHOP.intro) shIntroTick(dt);
    else if (E.SHOP.g && E.SHOP.g.on) shGameTick(dt);
    shCustTick(dt);
    var hp = E.SHOP.hop;   // 사장 폴짝(손놀림·피버 대신·영업 끝)
    if (hp) {
      var a = E.nowSec() - hp.t0;
      if (a >= hp.sec || E.copter) { E.SHOP.hop = null; E.host.hop = null; }
      else E.host.hop = Math.round(Math.abs(Math.sin(Math.PI * a / (hp.per || hp.sec))) * hp.h);
    }
    if (E.copter && E.copter.how === 'shop' && E.SHOP.cpSkip) { E.SHOP.cpSkip = false; E.copter.t0 = E.nowSec() - E.copter.P.M.crouch.t0; }   // 피버 — 바로 웅크렸다 날기
    if (E.SHOP.banQ.length && (!E.SHOP.ban || E.nowSec() - E.SHOP.ban.t >= 1.3)) { var nb = E.SHOP.banQ.shift(); E.SHOP.ban = { txt: nb.txt, gold: nb.gold, t: E.nowSec() }; }   // 밀린 띠
    var g = E.SHOP.g;
    E.SHOP.live = !!(E.SHOP.intro || (g && g.on) || E.SHOP.dogs.length || E.SHOP.pops.length || E.SHOP.flies.length || E.SHOP.hop || E.SHOP.banQ.length || (E.SHOP.ban && E.nowSec() - E.SHOP.ban.t < 1.5));
    shHud();
  }
  // 띠는 하나씩(12/08 — 단골 띠가 피버 띠를 덮었다): 앞 띠를 아직 읽는 중이면 끝난 뒤에. 금색(피크타임·피버)은 바로 — 막 뜬 띠는 그 뒤로 미룸. now = 건너뛰기처럼 곧바로
  // 메뉴 자리 섞기(12/11 가르시아 "10단계 이상부터는 눌러야 할 메뉴의 위치가 바뀌는 거야"): 러시·단골 둘 다, 시작 5초 뒤부터 7초마다 단추 자리를 바꿈(피버 동안은 쉼).
  // 단추는 그대로 두고 CSS order만 바꿈 — 단추 번호(children[메뉴])로 찾는 곳이 그대로 맞게. 처음 섞일 때만 띠, 그 뒤는 단추가 흔들리며 바뀜.
  var SH_SHUF_LV = 10, SH_SHUF_FIRST = 5000, SH_SHUF_MS = 7000;
  function shShufTick(g) {
    if (!g.shufAt) g.shufAt = SH_SHUF_FIRST;
    if (g.t < g.shufAt) return;
    g.shufAt = g.t + SH_SHUF_MS;
    var bb = E.$('sh-btns'); if (!bb) return;
    var vis = [].filter.call(bb.children, function (b) { return !b.hidden; }); if (vis.length < 2) return;
    var cur = vis.map(function (b, k) { return b.style.order === '' ? k : +b.style.order; }), nx;
    do { nx = cur.slice(); for (var i = nx.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = nx[i]; nx[i] = nx[j]; nx[j] = t; } } while (nx.join() === cur.join());
    var all = [].slice.call(bb.children), at = {}; vis.forEach(function (b, k) { at[cur[k]] = all.indexOf(b); });
    g.shufT = g.t; g.shufOld = {}; vis.forEach(function (b, k) { g.shufOld[all.indexOf(b)] = at[nx[k]]; });   // 새 자리에 있던 예전 메뉴
    vis.forEach(function (b, k) { b.style.order = nx[k]; b.classList.remove('shuf'); void b.offsetWidth; b.classList.add('shuf'); });
    if (!g.shufN) { shBanner('메뉴 자리가 바뀌어요!', true); E.sayFor(E.host, '어? 단추가 움직였어!', 1.4); }
    g.shufN = (g.shufN | 0) + 1; shBuzz(15);
  }
  function shShufReset() { var bb = E.$('sh-btns'); if (bb) [].forEach.call(bb.children, function (b) { b.style.order = ''; b.classList.remove('shuf'); }); }
  function shBanner(txt, gold, now) {
    if (shQuiet() && !/^피버/.test(txt)) return;
    var cur = E.SHOP.ban, age = cur ? E.nowSec() - cur.t : 9, b = { txt: txt, gold: !!gold, t: E.nowSec() };
    if (now || age >= 0.9) { E.SHOP.ban = b; return; }
    if (b.gold && !cur.gold) { E.SHOP.ban = b; if (age < 0.6) E.SHOP.banQ.unshift({ txt: cur.txt, gold: cur.gold }); return; }
    E.SHOP.banQ.push({ txt: txt, gold: !!gold });
  }
  function shShake() { var w = E.$('roomwrap'); w.classList.remove('shk'); void w.offsetWidth; w.classList.add('shk'); setTimeout(function () { w.classList.remove('shk'); }, 320); }
  function shHeadOf(d) { var b = d.box; return b ? { x: b.x + b.w / 2, y: b.y } : (function () { var p = E.P(d.i, d.j); return { x: p.x, y: p.y - E.DOG_VIS * (d.sk || 1) }; })(); }
  // 피버(러시 꼬리콥터) 동안은 말·점수 글씨·다른 띠를 숨김(12/11 가르시아 "피버타임에 멘트들은 가려주자 겹치고있어") — 감상 시간이라 꼬리콥터만 보이게
  function shQuiet() { var g = E.SHOP && E.SHOP.g; return !!(g && g.on && g.mode !== 'reg' && g.t < g.feverEnd); }
  function shPop(d, txt, col, big, dy) { if (shQuiet()) return; var h = shHeadOf(d); E.SHOP.pops.push({ x: h.x, y: h.y - 6 - (dy || 0), txt: txt, col: col, big: !!big, t: E.nowSec() }); }

  // ── 인트로 — 손님이 몰려들고 '주문 폭주!' → '피크타임!' → 시작 ──
  function shIntroGuest(k, long) {
    var c = shNew('');
    if (k < 3) shDispatch(c, k); else { E.SHOP.line.push(c); shLine(); }
    if (!long) c.vmax *= 1.4;
  }
  function shIntroTick(dt) {
    var it = E.SHOP.intro, L = it.long; it.t += dt;
    var t = it.t, first = L ? 0.35 : 0.05, every = L ? 0.3 : 0.11;
    if (!it.s0) { it.s0 = 1; if (L) shBanner('딸랑~ 오픈!'); E.sayFor(E.host, L ? '오늘도 영업 시작!' : '피크타임 온다!', L ? 1.8 : 1.2); }
    while (it.n < SH_IN && t >= first + it.n * every) shIntroGuest(it.n++, L);
    if (L && !it.s1 && t >= 2.2) {   // 주문 폭주 — 말풍선이 한꺼번에 톡
      it.s1 = 1; shBanner('주문 폭주!'); shShake(); shBuzz([30, 40, 30]);
      var nw = E.nowSec(); E.SHOP.dogs.forEach(function (c) { c.pop = nw; });
    }
    if (!it.s2 && t >= (L ? 3.4 : 0.45)) { it.s2 = 1; shBanner('피크타임!', true); shSnd('peak'); }
    if (t >= (L ? 4.6 : 1.6)) shBegin();
  }
  function shSkip() {   // 인트로 건너뛰기 — 남은 손님을 다 들이고 제자리로
    var it = E.SHOP.intro; if (!it) return; shSnd('peak');
    while (it.n < SH_IN) shIntroGuest(it.n++, it.long);
    E.SHOP.dogs.forEach(function (c) {
      if (c.st === 'out') return;
      c.i = c.ti; c.j = c.tj; c.ent = true; c.al = 1; c.v = 0; c.amp = 0;
      if (c.st === 'go') shArrive(c);
    });
    if (!it.s2) { E.SHOP.banQ = []; shBanner('피크타임!', true, true); }
    shBegin();
  }
  function shBegin() {
    var g = E.SHOP.g; E.SHOP.intro = null; g.on = true; E.host.quiet = 0;
    E.SHOP.slot.forEach(function (c) { if (c && c.st === 'slot') shActivate(c); });
    for (var s = 0; s < 3; s++) if (!E.SHOP.slot[s]) g.nextSpawn[s] = g.t + (300 + 400 * s) / g.sp;
    if (!SH_SAVE.intro) { SH_SAVE.intro = 1; shStore(); }
    if (g.mode !== 'reg' && g.lv >= SH_PRO_LV && !SH_SAVE.pro) { SH_SAVE.pro = 1; shStore(); shBanner('여기부터 고수 구간!', true); E.sayFor(E.host, '손님이 확 빨라진대!', 1.6); }   // 12/11 고수 구간 처음 한 번
  }

  // ── 한 판(cafe-rush.html과 같은 셈 — 손님이 걸어오는 시간만큼 미리 보냄) ──
  function shGameTick(dt) {
    var g = E.SHOP.g; g.t += dt * 1000;
    var fever = g.t < g.feverEnd;
    if (!fever && g.feverEnd && !g.feverOff) { g.feverOff = true; shFeverUI(false); }
    if (fever && g.t >= g.autoAt) { g.autoAt = g.t + 280 + Math.random() * 420; shopServe(-1, null, true); }   // 피버 — 주문이 저절로(우리 개가 꼬리로)
    if (g.lv >= SH_SHUF_LV && !fever) shShufTick(g);
    if (g.mode === 'reg') { rgTick(); return; }   // 단골 모드 — 손님 차례·끝은 따로
    if (!g.regDone && g.t > 6000) {   // 단골 닥스 — 노트북 들고 리필만
      var e = E.SHOP.slot.indexOf(null);
      if (e >= 0) { g.regDone = true; shDispatch(shNew('reg'), e); shBanner('단골 닥스 왔어요'); }
    }
    if (!g.groupDone && g.lv >= 2 && g.t > 15000) {   // 단체 — 같은 견종 셋이 줄 맨 앞으로
      g.groupDone = true; g.groupUntil = g.t + 5000; E.SHOP.gb = shBreed(); shBanner('단체 손님 우르르!'); shBuzz(30);
      for (var q = 0; q < 3; q++) if (!E.SHOP.slot[q]) g.nextSpawn[q] = g.t + q * 120;
      E.SHOP.line = [shNew('group'), shNew('group'), shNew('group')].concat(E.SHOP.line); shLine();
      E.sayFor(E.host, '단체 손님이다!', 1.4);
    }
    for (var i = 0; i < 3; i++) {
      var c = E.SHOP.slot[i];
      if (!c || c.st !== 'slot' || c.born < 0) continue;
      if (fever) c.born = Math.max(c.born, g.t - c.pat * 0.5);   // 피버 동안은 안 지침
      else if (!c.reg && g.t - c.born > c.pat + SH_LATE) shLose(c, i);   // 지쳐서 나감
      else if (c.sp === 'fickle' && !c.switched && g.t - c.born > c.pat * 0.45 && shMenuN(g.lv) > 1) {   // 변덕 — 한 번 주문을 바꿈
        var nw = (c.want[0] + 1 + Math.floor(Math.random() * (shMenuN(g.lv) - 1))) % shMenuN(g.lv);
        c.switched = true; c.prevWant = c.want[0]; c.swT = g.t; c.want[0] = nw; c.pop = E.nowSec(); c.pat += 1200 / g.sp; shPop(c, '역시 이거!', SH_SP.fickle.col, true, 14); shSnd('order');
      }
    }
    g.sps.forEach(function (k) { if (!g.spDone[k] && g.t > SH_SP[k].at) { g.spDone[k] = true; shSpecial(k); } });
    if (g.t < g.len - 2000 && E.SHOP.line.length < 3 && g.t >= g.nextLine) {   // 문으로 계속 들어와 줄을 선다
      g.nextLine = g.t + 380 / g.sp; E.SHOP.line.push(shNew(g.t < g.groupUntil ? 'group' : '')); shLine();
    }
    if (g.t < g.len - 600) for (var s = 0; s < 3; s++) {
      if (E.SHOP.slot[s] || !E.SHOP.line.length) continue;
      var nx = E.SHOP.line[0], sp = E.SHOP.pt.slot[s], dd = Math.sqrt(Math.pow(nx.i - sp.i, 2) + Math.pow(nx.j - sp.j, 2));
      if (g.t + dd / 46 * 1000 + 150 + (nx.al < 1 ? 400 : 0) >= g.nextSpawn[s]) shDispatch(nx, s);
    }
    if (g.t >= g.len) shFinish();
  }
  function shLose(c, i) {   // 손님을 놓침 — 지쳐서 · 까칠이 화남
    var g = E.SHOP.g;
    if (c.want.length) shRecent(g, c.want[0], 'left');
    g.lost++; (g.lostDogs = g.lostDogs || []).push({ b: c.b, want: c.want.slice() }); g.combo = 0; if (!g.ready) g.charge = 0; g.sp = Math.max(g.sp0 * 0.75, g.sp * 0.93); g.nextSpawn[i] = g.t + (500 + Math.random() * 400) / g.sp;
    shLeave(c, false); shSnd('fail');
  }
  function shopServe(m, btn, auto) {
    if (!E.SHOP || !E.SHOP.g) return;
    if (E.SHOP.intro) { shSkip(); return; }
    var g = E.SHOP.g; if (!g.on) return;
    if (g.mode === 'reg') return rgServe(m, btn, auto);   // 단골 모드 — 차례 손님에게
    var fever = g.t < g.feverEnd, pk = -1, best = 1e12;
    if (fever && !auto) return;   // 피버는 꼬리콥터 구경 시간 — 단추는 쉬고 주문은 저절로(shGameTick, 12/08 가르시아 "피버타임에는 랜덤으로 주문 클리어")
    if (!auto) m = shShufFix(g, m, function (x) { return E.SHOP.slot.some(function (q) { return q && q.st === 'slot' && q.born >= 0 && q.want[0] === x; }); });
    var ok = [];
    for (var i = 0; i < 3; i++) {
      var c0 = E.SHOP.slot[i]; if (!c0 || c0.st !== 'slot' || c0.born < 0 || !c0.want.length) continue;
      if (!fever && c0.want[0] !== m && !(c0.prevWant === m && g.t - c0.swT < SH_SWITCH_GRACE)) continue;   // 변덕 손님 — 바뀐 직후 0.6초는 예전 메뉴도 봐줌(12/13 가르시아)
      ok.push(i);
      var rest = c0.pat - (g.t - c0.born);
      if (rest < best) { best = rest; pk = i; }
    }
    if (auto) { if (!ok.length) return; pk = ok[Math.floor(Math.random() * ok.length)]; }   // 저절로 — 아무 손님이나
    else shSnd('pop');   // 내가 누름 — 팝(팝 방식일 때만)
    if (pk < 0 && !auto) {   // 자리로 걸어오는 손님 — 말풍선이 보이면 온 것으로 치고 받음
      for (var gi = 0; gi < 3; gi++) { var gc = E.SHOP.slot[gi]; if (gc && gc.st === 'go' && gc.al >= 0.5 && gc.want[0] === m) { pk = gi; gc.born = g.t; gc.pat = gc.max = gc.reg ? 1e9 : shPatience(g.t); break; } }
      if (pk < 0 && shForgive(g, m)) return;
      if (pk < 0 && !E.SHOP.slot.some(function (q) { return q && q.want.length && (q.st === 'slot' || (q.st === 'go' && q.al >= 0.5)); })) { shPop(E.host, '앗! 주문이 없어요', '#8a7f72'); return; }   // 보이는 주문이 하나도 없을 때 — 틀림 아님
    }
    if (pk < 0) {   // 틀림
      var wantW = -1, wantR = 1e12;   // 틀린 이유 — 가장 급한 손님이 기다리던 메뉴(12/13 가르시아 "틀린 이유 보여주기")
      for (var wi = 0; wi < 3; wi++) { var wc = E.SHOP.slot[wi]; if (!wc || wc.st !== 'slot' || wc.born < 0 || !wc.want.length) continue; var wr = wc.pat - (g.t - wc.born); if (wr < wantR) { wantR = wr; wantW = wc.want[0]; } }
      if (wantW < 0) E.SHOP.slot.forEach(function (q) { if (wantW < 0 && q && q.st === 'go' && q.want.length) wantW = q.want[0]; });   // 걸어오는 손님만 있을 때
      g.combo = 0; if (!g.ready) g.charge = 0; g.miss++; shBuzz(40); shSnd('fail'); shShake(); shPop(E.host, wantW >= 0 ? (SH_MENU[wantW].s || SH_MENU[wantW].n) + ' 먼저!' : '앗! 주문이 없어요', '#b0453b', wantW >= 0);
      if (btn) { btn.classList.add('bad'); setTimeout(function () { btn.classList.remove('bad'); }, 180); }
      if (E.JOB_CUTS[E.host.gid]) E.jobSet(E.host, 'r_oops', 0.45); else E.host.wag = { t0: E.nowSec(), sec: 0.45 };
      for (var pi = 0; pi < 3; pi++) { var pc = E.SHOP.slot[pi]; if (pc && pc.sp === 'picky' && pc.st === 'slot' && pc.born >= 0) { shPop(pc, '흥!', SH_SP.picky.col, true, 14); shLose(pc, pi); } }   // 까칠이 — 틀리면 바로 나감
      return;
    }
    var c = E.SHOP.slot[pk], item = c.want[0], quick = g.t - c.born < 900;
    shRecent(g, item, auto ? 'with' : 'twice');
    c.ate = c.want.shift(); c.qk = c.qk || quick; g.served++; if (!auto) { g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo); }   // 저절로 낸 잔은 콤보에 안 셈(피버가 끝나면 다음 피버까지 다시 열 잔)
    var pts = (10 + Math.max(0, Math.round((c.pat - (g.t - c.born)) / 400))) * (fever ? 2 : 1);
    if (c.reg) { pts = 5; g.refill++; }
    g.score += pts;
    var hh = shHeadOf(E.host);
    E.SHOP.flies.push({ e: SH_MENU[item].e, img: SH_MENU[item].img, x0: hh.x, y0: hh.y + 10, c: c, t: E.nowSec() });   // 사장 손에서 손님 머리로 톡
    if (item === 0 && (quick || fever) && Math.random() < 0.22) { g.hair++; shPop(c, '털 발견!', '#7a4b2c', true, 12); }
    shPop(c, '+' + pts, fever ? '#c99a2e' : '#2f7d55');
    if (!E.copter) {   // 손놀림 — 손님 쪽을 보고 일 컷(옷 입은 견종) 또는 폴짝
      E.host.flip = E.P(c.i, c.j).x < E.P(E.host.i, E.host.j).x - 4;
      if (E.JOB_CUTS[E.host.gid]) { E.jobSet(E.host, fever ? 'o_happy' : (function (wk) { return wk[g.served % wk.length]; })(E.workCuts(E.host.gid)), 0.26); E.SHOP.hop = { t0: E.nowSec(), sec: 0.2, h: 2 }; }
      else E.SHOP.hop = { t0: E.nowSec(), sec: 0.28, h: 6 };
    }
    // 맞게 낼 때 진동은 뺌(12/11 가르시아 "터치하면 진동 — 너무 잦아") — 틀림·피버·주문 폭주 같은 큰일만
    if (btn) { btn.classList.add('hit'); setTimeout(function () { btn.classList.remove('hit'); }, 90); }
    if (auto) { var bb = E.$('sh-btns'), bk = bb && bb.children[item]; if (bk) { bk.classList.add('hit'); setTimeout(function () { bk.classList.remove('hit'); }, 90); } }   // 저절로 누르는 단추도 톡
    if (c.reg) { c.pat = 1e9; c.born = g.t; if (!c.want.length) shPop(c, '…리필 감사', '#6e6054', false, 16); }
    if (!c.want.length) { g.nextSpawn[pk] = g.t + ((fever ? 160 : 350 + Math.random() * 500) + (g.t < g.groupUntil ? -200 : 0)) / g.sp; shLeave(c, true); }
    else { c.born = g.t; c.pat = c.reg ? 1e9 : Math.max(c.max - 800 / g.sp, 2600 / g.sp); c.pop = E.nowSec(); }
    if (!fever && !auto && !g.ready && g.fevers < shFeverMax(g.lv) && ++g.charge >= g.feverAt) shFeverReady();
    if (c.sp === 'fluff') for (var fi = 0; fi < 3; fi++) {   // 솜뭉치 — 같은 주문인 자리의 솜뭉치도 같이 받음(점수는 반)
      var fc = E.SHOP.slot[fi]; if (!fc || fc === c || fc.sp !== 'fluff' || fc.st !== 'slot' || fc.born < 0 || fc.want[0] !== item) continue;
      shRecent(g, item, 'with');
      fc.want.shift(); g.served++; g.score += Math.round(pts / 2);
      E.SHOP.flies.push({ e: SH_MENU[item].e, img: SH_MENU[item].img, x0: hh.x, y0: hh.y + 10, c: fc, t: E.nowSec() });
      shPop(fc, '+' + Math.round(pts / 2), '#2f7d55');
      if (!fc.want.length) { g.nextSpawn[fi] = g.t + 350 / g.sp; shLeave(fc, true); }
    }
  }
  // 피버는 모아 두었다가 내가 누를 때(12/09 가르시아 "피버를 누르면 쉬게 — 강제로 피버가 들어가니까 너무 루즈해") — 콤보가 차면 [피버] 단추가 뜨고, 누르는 순간 꼬리콥터·저절로 내기.
  //   틀리거나 놓치면 모으던 것만 처음부터(뜬 단추는 그대로), 판이 끝나면 안 쓴 피버는 사라짐
  function shFeverReady() {
    var g = E.SHOP.g; g.ready = true; g.charge = 0; shBuzz([15, 30, 15]); shBanner(g.mode === 'reg' ? '파티 준비!' : '피버 준비!', true);
    var b = E.$('sh-fv'); if (b) b.hidden = false;
  }
  function shFeverGo() {
    var g = E.SHOP.g; if (!g || !g.on || !g.ready || g.t < g.feverEnd) return;
    g.ready = false; E.$('sh-fv').hidden = true; shFever();
  }
  // 피버 줌(12/11 가르시아 "주문하러 온 강아지들 줌도 한 번 · 피버하는 강아지 줌도 한 번"): 피버 동안은 단추를 안 누르니 장면 줌을 씀(평소 가게는 안 당김)
  // 러시 = 카운터 손님 쪽 1.55배(1초 — 휴대폰은 정수 배율로 그려 1.4면 1.33배로 약했음) → 날아오를 사장 자리 1.6배(따라가지 않고 고정) → 내려앉기 0.9초 전 원래대로 · 단골 파티 = 손님 쪽만, 끝나기 1초 전 원래대로. 동작 줄이기엔 안 함
  // 12/11 둘째 가르시아 "너무 빨리 줌인 · 강도 낮춰 — 주문 넣는 강아지들이 웅성대는 게 보여야 · 화면 흐려지는 거 빼": 배율을 낮추고, 0.45초 CSS 확대(그동안 캔버스를 늘려 보여 흐려지고 빈 칸이 비침) 대신
  // 장면마다 그 배율로 다시 그리며 천천히(shCamTo — 늘 또렷, 짤에도 그대로 담김)
  var SH_CAM = { cust: 1.3, host: 1.38, custMs: 2200, outEarly: 1300, inMs: 1300, moveMs: 1200, outMs: 1000 };
  // 피버 줌(12/11 가르시아 "피버타임에 렉"): 예전엔 줌이 움직이는 동안·멈춘 자리에서 새 배율로 다시 그려서 배율이 바뀔 때마다
  // 강아지 그림(톤 맞추기 포함)·소품·방 바탕을 모두 새로 만들었다(휴대폰 흉내에서 한 번에 1~2초 멈춤). 이제 피버 줌 동안은 처음 넓은 보기 그대로 그리고
  // 캔버스를 CSS로 키우고 옮겨 보이기만 함(SHOP.camHold — 당긴 채 머무는 동안도) · 짤 장면은 보이는 범위만 잘라 담음(shCapture)
  function shView() { return { x: E.OX + E.VW / 2, y: E.OY + E.VH / 2, w: E.VW }; }
  function shCamClear() { E.SHOP.cam = null; E.SHOP.camHold = null; E.SHOP.camV = null; E.canvas.style.transform = ''; }
  function shCamTo(zm, c, ms) {   // 끝 배율 zm·가운데 c(null = 처음 자리)로 ms 동안
    E.$('tools').hidden = true; E.tipFor = null;
    if (E.SHOP.cam) shCamStep(true);   // 하던 줌은 끝 자리로
    var H = E.SHOP.camHold;
    if (!H && zm < E.zoom - 1e-3) { E.zoom = zm; E.zc = c ? { x: c.x, y: c.y } : null; E.fit(); E.staticDirty = true; E.zoomSync(); E.kick(); return; }   // 지금보다 넓게 — 피버엔 없음
    var R = H ? H.R : { OX: E.OX, OY: E.OY, VW: E.VW, VH: E.VH, z: E.zoom };
    var A = H ? H.V : shView(), w = Math.min(R.VW, R.VW * R.z / zm), h = w * R.VH / R.VW, t = c || { x: R.OX + R.VW / 2, y: R.OY + R.VH / 2 };
    var B = { x: Math.max(R.OX + w / 2, Math.min(R.OX + R.VW - w / 2, t.x)), y: Math.max(R.OY + h / 2, Math.min(R.OY + R.VH - h / 2, t.y)), w: w };
    E.SHOP.cam = { A: A, B: B, R: R, back: w >= R.VW - 0.01, t0: performance.now(), ms: ms };
    shCamStep(); E.kick();
  }
  function shCamCss(R, v) {
    var h = v.w * R.VH / R.VW, s = R.VW / v.w, u = (parseFloat(E.canvas.style.width) || E.canvas.clientWidth) / R.VW * s;
    E.canvas.style.transformOrigin = '0 0';
    E.canvas.style.transform = 'translate(' + (-(v.x - v.w / 2 - R.OX) * u).toFixed(2) + 'px,' + (-(v.y - h / 2 - R.OY) * u).toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
    E.SHOP.camV = { R: R, v: v };
  }
  function shCamStep(fin) {
    var m = E.SHOP.cam; if (!m) return;
    var k = fin ? 1 : Math.min(1, (performance.now() - m.t0) / m.ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    if (k >= 1) {
      E.SHOP.cam = null;
      if (m.back) shCamClear(); else { E.SHOP.camHold = { R: m.R, V: m.B }; shCamCss(m.R, m.B); }
      E.kick(); return;
    }
    shCamCss(m.R, { x: m.A.x + (m.B.x - m.A.x) * e, y: m.A.y + (m.B.y - m.A.y) * e, w: m.A.w + (m.B.w - m.A.w) * e });
    E.kick();
  }
  function shCamCust() {
    var ps = E.SHOP.pt.slot.map(function (a) { return E.P(a.i, a.j); }), x = 0, y = 0;
    ps.forEach(function (p) { x += p.x; y += p.y; });
    return { x: x / ps.length, y: y / ps.length - 26 };
  }
  // 12/11 셋째 가르시아 "처음 1초는 피버 발동을 알리게 전체 · 1초는 주문 개 줌인 · 1초는 나는 개 줌인 후 아웃 · 그만큼 피버 시간을 늘려 · 연출 끄기 단추":
  //   러시 = 0~1초 전체(띠·저절로 내기 시작) → 1~2초 카운터 손님 쪽 → 2초에 꼬리콥터가 뜨며 사장 쪽 → 3초부터 원래대로 · 단골 파티 = 1초 전체 뒤 손님 쪽, 끝나기 전 원래대로
  // 12/11 넷째 가르시아 "피버타임 끝나고 줌아웃되면 2초 뒤에는 터치 가능하게 · 후반 피버 타임 줄어든 만큼 강아지들 줌인 시간을 조금 더 길게":
  //   손님 쪽 1.6초 · 나는 우리 개 1.8초로 늘리고, 원래대로 돌아온(outMs) 뒤 after(2초)면 피버 끝 — 단추가 다시 먹음(꼬리콥터는 그대로 날다 내려앉음). 연출 끔이면 예전처럼 내려앉을 때까지
  var SH_FX = { wide: 1000, cust: 1600, host: 1800, inMs: 600, outMs: 800, after: 2000 }, SH_FX_KEY = 'walson_cafe_fvfx';
  function shFxOn() { try { return localStorage.getItem(SH_FX_KEY) !== '0'; } catch (e) { return true; } }
  function shFxBtn() {   // 피버 연출 켬·끔 — 소리 단추 옆, 이 휴대폰에 기억
    var b = document.createElement('button'), I = window.WalsonCafeIcons; b.type = 'button'; b.className = 'shop-snd';
    function show() { var on = shFxOn(); b.innerHTML = (I ? I.html('copter', 18) : '') + '<span>연출 ' + (on ? '켬' : '끔') + '</span>'; b.setAttribute('aria-label', on ? '피버 연출 켜짐 — 누르면 끄기' : '피버 연출 꺼짐 — 누르면 켜기'); b.setAttribute('aria-pressed', on ? 'false' : 'true'); b.style.opacity = on ? '' : '.6'; }
    b.addEventListener('click', function () { try { localStorage.setItem(SH_FX_KEY, shFxOn() ? '0' : '1'); } catch (e) {} show(); });
    show(); return b;
  }
  function shFeverCam(g, len, party) {
    if (E.RM || !E.SHOP.pt || g.cam) return;
    g.cam = { z0: E.zoom, c0: E.zc ? { x: E.zc.x, y: E.zc.y } : null };
    var live = function () { return E.SHOP.g === g && g.on && g.cam; };
    setTimeout(function () { if (live()) shCamTo(g.cam.z0 * SH_CAM.cust, shCamCust(), SH_FX.inMs); }, SH_FX.wide);
    if (!party) {
      setTimeout(function () {
        if (!live()) return;
        var p = E.P(E.host.i, E.host.j), V = E.DOG_VIS * E.sizeK(E.host), sh = E.copter && E.copter.sh;
        var ap = E.copter ? E.copter.P.alt * (V / 92) * (sh && sh.soft ? E.CP_SOFT_FLY[0] : 1) * E.CP_SHOP_LIFT : 0;   // 날아오를 높이의 가운데를 보게
        shCamTo(g.cam.z0 * SH_CAM.host, { x: p.x, y: p.y - V * 0.5 - ap * 0.4 }, SH_FX.inMs);
      }, SH_FX.wide + SH_FX.cust + 60);
      setTimeout(function () { if (live()) { var c = g.cam; g.cam = null; shCamTo(c.z0, c.c0, SH_FX.outMs); } }, SH_FX.wide + SH_FX.cust + SH_FX.host);
    } else setTimeout(function () { if (E.SHOP.g === g) shFeverCamOut(g); }, Math.max(SH_FX.wide + 1500, len - (SH_CAM.outMs + 300)));
  }
  function shFeverCamOut(g, now) { if (!g || !g.cam) return; var c = g.cam; g.cam = null; if (now) { shCamClear(); E.zoom = c.z0; E.zc = c.c0; E.fit(); E.staticDirty = true; E.zoomSync(); E.kick(); } else shCamTo(c.z0, c.c0, SH_CAM.outMs); }
  function shFever() {   // 열 콤보 — 5초 동안 아무 단추나 맞음·점수 두 배 · 우리 개는 꼬리콥터(그림이 없으면 신나서 폴짝)
    var g = E.SHOP.g;
    var fx = false;   // 12/14 가르시아 "피버 타임에 화면이 뿌예지는 거 없애 줘" — 줌은 캔버스를 CSS로 키워 흐려 보였다: 줌 연출을 끄고 예전처럼 꼬리콥터가 내려앉을 때까지(shFeverCam·shFxBtn은 남겨 둠)
    if (g.mode === 'reg') { rgParty(g); if (g.party && fx) shFeverCam(g, RG_PARTY_MS, true); return; }   // 단골 모드는 꼬리콥터 대신 '다 기억해요' 파티(12/11)
    var pre = fx ? SH_FX.wide + SH_FX.cust : 0;   // 연출이면 꼬리콥터는 2초 뒤에 뜨고 그만큼 피버가 길어짐
    var tail = pre ? SH_FX.host + SH_FX.outMs + SH_FX.after : SH_FEVER_MS;   // 연출이면 꼬리콥터가 뜬 뒤 줌 → 줌아웃 → 2초
    g.feverEnd = g.t + pre + tail; g.feverLen = pre + tail; g.autoAt = g.t + 500; g.fevers++; g.feverOff = false; shBuzz([20, 40, 20]);
    E.SHOP.banQ = []; shBanner('피버! 꼬리콥터!', true); shFeverUI(true);
    if (!g.best || g.bestKind !== 'fever') { g.best = g.ring.slice(-6); g.bestKind = 'fever'; g.bestLeft = 110 + pre / 80; g.bestT0 = g.t; g.cpSeen = false; }   // 짤은 꼬리콥터가 내려앉을 때까지(12/08 가르시아 "짤 길이가 꼬리콥터 끝나고 내려오면 끝나게") — 길어도 11초(연출이면 +2초)
    E.SHOP.hop = null; E.host.hop = null;
    function hopInstead() { E.SHOP.hop = { t0: E.nowSec(), sec: Math.max(0.5, (g.feverEnd - g.t) / 1000), h: 7, per: 0.36 }; E.jobSet(E.host, 'o_happy', E.SHOP.hop.sec); }
    function lift() {
      if (E.SHOP.g !== g || !g.on) return;
      E.SHOP.hop = null;
      if (E.copterStart('shop')) { var cpP = E.copterPlan(E.cur.dog); if (!pre) { g.feverLen = Math.max(SH_FEVER_MS, (cpP.T - cpP.M.crouch.t0) * 1000 - 200); g.feverEnd = g.t + g.feverLen; } E.SHOP.cpSkip = true;   // 피버는 꼬리콥터가 내려앉을 때까지(감상 시간)
        setTimeout(function () { if (!E.copter && E.SHOP.g === g && g.on && g.t < g.feverEnd && !E.SHOP.hop) hopInstead(); }, 400); }   // 그림을 못 받으면
      else hopInstead();
    }
    if (pre) { E.SHOP.hop = { t0: E.nowSec(), sec: pre / 1000, h: 3, per: 0.4 }; E.jobSet(E.host, 'o_happy', pre / 1000); setTimeout(lift, pre); shFeverCam(g, g.feverLen, false); }   // 뜨기 전 2초는 신나서 콩콩
    else lift();
    if (E.reactDog) E.hideReact();   // 피버 동안은 말풍선·"잠깐 쉬어" 말 없이(12/11 가르시아 "겹치고 있어" — 예전 g.feverSay는 안 띄움)   // 우리 개가 나에게(캔버스에 그려 짤에도 — 12/08 가르시아 "주인공 개가 나도 잠깐 쉬라고 하는 말풍선")
    if (!g.shotLock) g.shotAt = g.t + 700 + pre;   // 결과 카드 사진 — 날아오르는 순간
  }
  function shFeverUI(on) { var q = E.$('sh-quit'); if (q) q.disabled = !!on; var b = E.$('sh-btns'), ga = E.$('sh-gauge'), fv = E.$('sh-fv'); if (b) { b.classList.toggle('fever', on); var rs = !!on && !(E.SHOP.g && E.SHOP.g.mode === 'reg'); b.classList.toggle('rest', rs); [].forEach.call(b.querySelectorAll('button'), function (x) { x.disabled = rs; }); } if (ga) ga.classList.toggle('fever', on); if (fv && !(E.SHOP.g && E.SHOP.g.on && E.SHOP.g.ready)) fv.hidden = true; }   // 러시 피버 — 단추 위에 '안 눌러도 돼요'(12/18 가르시아 "피버일 때는 버튼을 안 눌러도 된다는 걸 · 버튼 위에 표시로", 단골 파티는 눌러야 해서 없음) if (ga) ga.classList.toggle('fever', on); if (fv && !(E.SHOP.g && E.SHOP.g.on && E.SHOP.g.ready)) fv.hidden = true; }
  function shTitle(g) {
    if (g.hair >= 3) return ['털 반 파이 반', '셰프의 털이 듬뿍 — 손님은 몰랐다'];
    if (g.fevers >= 2) return ['꼬리콥터 바리스타', '꼬리로 커피를 내렸다'];
    if (g.maxCombo >= 20) return ['손이 안 보이는 사장', g.maxCombo + '연속 실수 없음'];
    if (g.lost >= 6) return ['손님 다 놓친 사장', g.lost + '마리가 그냥 갔다'];
    if (g.refill >= 3) return ['단골 전문 카페', '닥스는 오늘도 노트북만'];
    if (g.score >= 400) return ['점심 러시 장인', '오늘 매출 최고'];
    return ['신입 사장', '내일은 더 빨라질 거야'];
  }
  function shFinish() {
    var g = E.SHOP.g; g.on = false; g.over = true; shFeverUI(false); shShufReset(); shFeverCamOut(g, true); E.$('sh-quit').hidden = true; shSnd('end');
    var blk = E.$('sh-block'); blk.hidden = false; setTimeout(function () { blk.hidden = true; }, 2000);   // 12/08 가르시아 "시간이 오버되면 터치 2초 막아줘" — 누르던 손가락이 결과 화면을 건드리지 않게
    E.SHOP.line.slice().forEach(function (c) { shLeave(c, null); });
    E.SHOP.slot.forEach(function (c) { if (c) shLeave(c, null); });
    E.SHOP.line = [];
    if (!g.best || g.best.length < 12) { g.best = g.ring.slice(); g.bestKind = 'combo'; }
    var reg = g.mode === 'reg';
    var mood = reg ? (g.lost >= 3 || g.wrong >= 4 ? 'r_oops' : g.happy >= g.goal ? 'r_proud' : 'r_tired') : g.lost >= 6 || g.miss >= 8 ? 'r_oops' : g.score >= 300 || g.fevers ? 'r_proud' : 'r_tired';
    if (E.JOB_CUTS[E.host.gid]) E.jobSet(E.host, mood, 3);
    else if (mood === 'r_proud') E.SHOP.hop = { t0: E.nowSec(), sec: 1.2, h: 6, per: 0.3 };
    else E.host.wag = { t0: E.nowSec(), sec: 0.8 };
    E.sayFor(E.host, mood === 'r_proud' ? E.pick(reg ? ['단골들 다 만족!', '늘 먹던 걸로, 완벽!'] : ['오늘 장사 대박!', '완판이다!']) : mood === 'r_oops' ? (reg ? '단골들이 삐졌어…' : '손님들이 화났어…') : '휴… 영업 종료!', 2.4);
    var top0 = g.lv >= SH_TOP_LV ? E.AZ.progress().cafe10 : 1;   // 12/11 끝판 보상 — 이 판 전에 10단계를 깬 적이 없으면, 깨는 순간 바 카운터 소품
    if (reg) { rgFinishSave(g); rgBk(); }   // 단골 모드 — 별·단계·친해짐은 따로 저장
    else {
      // 다음 단계는 그 단계 별 셋을 다 모아야 열림(12/11 가르시아 "3스타 못받으면 다음단계로 못가게") — 판을 나눠 모은 별도 셈, 통과는 별 하나·느긋함 셈 그대로
      var clear = g.served >= g.goal && g.lost <= shLostOk(g.lv);
      if (!SH_SAVE.best[g.lv] || g.score > SH_SAVE.best[g.lv]) SH_SAVE.best[g.lv] = g.score;
      g.stars = clear ? [true, g.lost === 0, g.spTotal ? g.spServed >= g.spTotal : g.maxCombo >= shComboStar(g.lv)] : [false, false, false];
      var sm = g.stars.reduce(function (a, v, k) { return a | (v ? 1 << k : 0); }, 0); SH_SAVE.stars = SH_SAVE.stars || {}; SH_SAVE.stars[g.lv] = (SH_SAVE.stars[g.lv] | 0) | sm;
      var all3 = SH_SAVE.stars[g.lv] === 7, up = clear && all3 && g.lv === SH_SAVE.lv && SH_SAVE.lv < SH_MAX;
      g.need3 = clear && !all3 && g.lv === SH_SAVE.lv && SH_SAVE.lv < SH_MAX;
      if (up) { SH_SAVE.lv++; SH_SAVE.pick = SH_SAVE.lv; } else if (clear && all3 && g.lv < SH_SAVE.lv) SH_SAVE.pick = g.lv + 1;
      var e0 = SH_SAVE.ease == null ? SH_EASE0 : SH_SAVE.ease | 0; SH_SAVE.plays = (SH_SAVE.plays | 0) + 1; SH_SAVE.ease = clear ? Math.max(-1, e0 - 1) : Math.min(3, e0 + 1);   // 못 깨면 다음 판은 느긋하게
      shStore();
      g.clear = clear; g.up = up;
    }
    g.prize = !top0 && E.AZ.progress().cafe10 ? '아지트 소품 「멍카페 바 카운터」를 받았어요' : '';
    if (g.prize) E.prog = E.AZ.progress();
    shTrack('end', g);
    // 깼으면 영업 종료 창 앞에 통과 축하 한 장(12/10 가르시아 "깼을 때 바로 성취감 느껴지는 화면" — cafe-clear.js)
    setTimeout(function () {
      if (E.SHOP.g !== g) return;
      var C = window.WalsonCafeClear;
      if (!g.clear || !C) { shCover(g); return; }
      C.play({ lv: g.lv, stars: g.stars, rules: reg ? RG.starRules(g.lv) : shStarRule(g.lv), up: g.up ? (reg ? RGS.lv : SH_SAVE.lv) : 0,
        need: g.need3 ? g.lv + 1 : 0, prize: g.prize, first: (reg ? RGS.plays : SH_SAVE.plays) === 1, onDone: function () { if (E.SHOP.g === g) shReview(g, function () { if (E.SHOP.g === g) shCover(g); }); } });
    }, 1300);
    setTimeout(function () { if (E.SHOP.g === g) shResult(g); }, 1500);
  }
  // 미식 평 컷인(12/11 가르시아 "클리어 시에 가끔 방문하는 강아지들이 이 집 음식 맛에 대한 평가를 — 컷인으로" — cafe-review.js):
  // 통과한 판만 · 처음 통과·별 셋은 꼭, 그 밖엔 세 판에 한 번쯤 · 그 판에 음식을 받아 간 손님 하나(특별 손님·단골이 먼저)
  function shReview(g, next) {
    var R = window.WalsonCafeReview, F = (g.fans || []).filter(function (f) { return f.b && E.dogSrc[f.b]; });
    if (!R || !F.length) return next();
    var d = R.due({ stars: g.stars, lv: g.lv, mode: g.mode }); if (!d) return next();
    var pri = F.filter(function (f) { return f.sp; }); if (!pri.length) pri = F.filter(function (f) { return f.rg; }); if (!pri.length) pri = F;
    var f = pri[Math.floor(Math.random() * pri.length)], reg = g.mode === 'reg', mi;
    // 견종 대사를 더 자주·골고루(12/11 가르시아 "스테이지마다 골고루") — 둘에 하나는 견종 대사가 있는 손님의 안 본 줄, 다 본 줄만 남았으면 반만
    var bp = R.bagPick && Math.random() < 0.5 ? R.bagPick(F) : null;   // 견종 대사는 둘에 하나(12/11)
    if (bp && bp.rep && Math.random() < 0.5) bp = null;
    if (bp) f = F[bp.i];
    mi = SH_MENU[f.m] || SH_MENU[0];
    var hearts = f.rg && RGS.book && RGS.book[f.rg] ? RGS.book[f.rg].h | 0 : 0;
    var ctx = { b: f.b, bj: bp ? bp.j : null, m: f.m, menu: mi.n, boss: E.myName || '우리', nm: f.nm, sp: f.sp, hearts: hearts, quick: f.fast, combo: g.maxCombo >= 10, clean: g.lost === 0, all: d.all, first: d.first, party: !!(g.party && g.party.ok) };
    var who = f.sp ? SH_SP[f.sp].name : f.nm ? '단골 ' + f.nm + (hearts ? ' ' + '♥'.repeat(Math.min(5, hearts)) : '') : g.lv + '단계 손님';
    var pk = R.pick(ctx);
    R.play({ src: E.dogSrc[f.b].im.src, px: !!E.dogSrc[f.b].px, who: pk.who || who, tag: pk.tag, tone: pk.tone, dish: 'icons/soft/shop/' + mi.img + '.webp', line: pk.line, score: R.scoreOf(ctx), onDone: next });
  }
  // 일시정지(12/11 가르시아 "게임을 중단하는 기능도" → 일시정지): 위 막대 [멈춤] → 시계·손님 기다림이 멈추고 창 [계속하기]·[그만두기] · 다른 앱으로 가면 저절로 멈춤
  //   피버(꼬리콥터 감상) 동안은 멈춤 단추가 쉼 — 꼬리콥터·줌은 실제 시각으로 돌아서
  function shPause() {
    var g = E.SHOP.g; if (E.SHOP.paused || !g || !g.on || g.t < g.feverEnd) return;
    E.SHOP.paused = true; shSnd('pause');
    var pv = E.$('sh-pause'); if (pv) pv.hidden = false;
  }
  function shResume() {
    if (!E.SHOP.paused) return;
    E.SHOP.paused = false; var pv = E.$('sh-pause'); if (pv) pv.hidden = true;
    shSnd('resume'); E.kick();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && E.SHOP && E.SHOP.g && E.SHOP.g.on) shPause(); });
  function shQuit() {   // 그만두기 — 점수·단계는 남기지 않고 처음 카드로
    var g = E.SHOP.g; if (!E.SHOP.intro && !(g && g.on)) return;
    if (E.SHOP.paused) { E.SHOP.paused = false; var pv = E.$('sh-pause'); if (pv) pv.hidden = true; shSnd('resume'); }
    if (g) { g.on = false; g.quit = true; }
    E.SHOP.intro = null; shFeverUI(false); E.$('sh-quit').hidden = true; shSnd('stop');
    E.SHOP.dogs.slice().forEach(function (c) { if (c.st !== 'out') shLeave(c, null); });
    if (g) shTrack('quit', g);
    shShufReset(); shFeverCamOut(g, true);
    E.SHOP.line = []; E.SHOP.slot = [null, null, null]; E.SHOP.ban = null; E.SHOP.banQ = []; E.SHOP.g = null; E.SHOP.photo = false; rgBk();
    E.sayFor(E.host, '오늘은 여기까지!', 1.6);
    shCover(null); shHud(); E.kick();
  }
  // 멍카페 통계(12/10 가르시아 "통계 지표부터 넣고 배포해" — 게임을 한 기기가 7일 안에 산책을 하는지 보려고): 판 시작·끝·그만두기 · 모드·단계·통과만
  function shTrack(act, g) { try { if (window.WalsonTrack && g) WalsonTrack.send('game', { act: act, mode: g.mode === 'reg' ? 'reg' : 'rush', lv: g.lv, ok: act === 'end' ? (g.mode === 'reg' ? (g.happy >= g.goal && g.lost <= g.st.lostOk) : g.clear) ? 1 : 0 : null }); } catch (e) { /* 통계 실패는 그냥 */ } }
  function shSnd(k) { var S = window.WalsonCafeSound; if (S) try { S[k](); } catch (e) {} }   // 멍카페 소리 — cafe-sound.js(12/08 가르시아 "잔잔한 음악 → 피크타임 웅성웅성 · 끝·카운트 효과")
  function shStart() {
    if (E.SHOP.intro || (E.SHOP.g && E.SHOP.g.on)) return;
    shSnd('start');
    E.refreshModel();   // 그사이 받은 옷·사진 그림이 있으면
    E.SHOP.dogs = []; E.SHOP.line = []; E.SHOP.slot = [null, null, null]; E.SHOP.pops = []; E.SHOP.flies = []; E.SHOP.ban = null; E.SHOP.banQ = []; E.SHOP.hop = null; E.SHOP.cpSkip = false; E.SHOP.photo = false; E.SHOP.flash = 0;
    E.hideReact();
    var reg = shMode() === 'reg', lv = reg ? RGS.pick : SH_SAVE.pick, df = reg ? { sp: 1, goal: 0, feverAt: 0 } : shDiff(lv), sp = df.sp;
    E.SHOP.g = { lv: lv, len: reg ? SH_LEN : shLen(lv), sp: sp, sp0: sp, goal: df.goal, feverAt: df.feverAt, t: 0, on: false, over: false, score: 0, combo: 0, maxCombo: 0, served: 0, lost: 0, miss: 0, hair: 0, refill: 0,
      feverEnd: 0, fevers: 0, feverOff: true, charge: 0, ready: false, nextSpawn: [0, 0, 0], nextLine: 0, regDone: false, groupDone: false, groupUntil: 0, sps: shSpOf(lv).concat(SH_VS && !reg ? ['friend'] : []), spDone: {}, spTotal: 0, spServed: 0,
      ring: [], best: null, bestKind: '', bestLeft: 0, lastCap: -1e9, shot: null, shotAt: 0, shotLock: false, shotT: -1e9 };
    var hb = SH_ROOM.dogs.host;
    E.unseat(E.host); E.stopAct(E.host); E.host.i = E.host.ti = hb[0]; E.host.j = E.host.tj = hb[1]; E.host.flip = false; E.host.hop = null; E.host.wag = null; E.host.cut = null; E.host.idle = null; E.host.quiet = 0;
    E.$('sh-fv').textContent = reg ? '단골 파티 열기!' : '피버! 눌러서 쉬기';
    if (reg) { RG.regs(lv).concat([RG.LAP]).forEach(function (r) { shWant(r.b); }); shWarm(3); }
    else { E.SHOP.g.sps.forEach(function (k) { shWant(SH_SP[k].b); }); shWarm(4); }
    if (reg) rgStart(E.SHOP.g);   // 단골 모드 — 방 인트로('주문 폭주') 없이 바로 문을 엶
    else {
      E.SHOP.intro = { t: 0, n: 0, long: !SH_SAVE.intro };
      var ng = shNewGuest(lv); if (ng) { SH_SAVE.met = SH_SAVE.met || {}; SH_SAVE.met[ng] = 1; shStore(); }
    }
    E.$('shopx').hidden = true; E.$('shopres').hidden = true; E.$('sh-lv').textContent = lv + '단계'; shBtnsLv(lv); E.$('sh-quit').hidden = false;
    shFeverUI(false); rgBk();
    E.SHOP.live = true; E.kick(); shTrack('start', E.SHOP.g);
  }

  // ── 단골 모드(12/09 가르시아 "멍카페 게임 모드를 두 가지로 · 단골 모드를 좀 더 고도화 · 러시 모드를 참고해서 디자인과 UI를 비슷하게 · 난이도 구성도 새로 · 재미 요소를 단계별로") ──
  //   표·셈은 cafe-regular.js(RG). 30초 시계 대신 그날 손님 차례(plan)대로 문 → 줄 → 자리. 처음 온 날은 그림으로 주문, 다시 오면 "늘 먹던 걸로!"(글자) —
  //   기다리면 힌트("거품 폭신한 거…") · [수첩](한 판 몇 번 — 지금 자리 손님 그림이 2.6초). 단추는 '차례'(자리에서 먼저 기다린 손님)에게(초록 테 + 차례).
  //   틀리면 삐져서 그림을 보여 주고 조금 더 기다림(그 손님은 만족 안 함). 점수 — 기억 20+ · 처음·바꿈 10+ · 힌트·수첩 8 · 삐진 뒤 3 · 단골 파티(기억 콤보 → '다 기억해요' 타임, 아래 rgParty) 기억 ×3.
  //   통과 = 만족한 손님 ≥ 목표 · 놓친 손님 ≤ 2. 판 끝에 그날 두 번 넘게 맞히고 안 틀린 단골과 ♥ 하나(단골 수첩, 다섯이면 찐단골)
  function rgStart(g) {
    var st = RG.stage(g.lv, RGS.ease), regs = RG.regs(g.lv), ids = regs.map(function (r) { return r.id; });
    g.mode = 'reg'; g.st = st; g.goal = st.goal; g.feverAt = st.fever; g.plan = RG.plan(st); g.pi = 0; g.day = {};
    g.slots = st.conc >= 3 ? [0, 1, 2] : st.conc === 2 ? [0, 2] : [1];   // 한 마리씩이면 가운데, 둘이면 양 끝(가운데는 8단계 노트북 닥스 자리)
    g.happy = 0; g.wrong = 0; g.memOk = 0; g.hintOk = 0; g.toldOk = 0; g.peeks = 0; g.peekLeft = st.peek; g.peekUntil = -1; g.mcombo = 0; g.maxMem = 0;
    g.chgN = 0; g.chgOk = 0; g.frN = 0; g.frOk = 0; g.grpN = 0; g.grpOk = 0; g.twinN = 0; g.twinBad = 0; g.lapN = 0; g.lapMem = 0; g.gained = []; g.endAt = 0;
    g.twins = {};   // 닮은꼴(미용한 쌍둥이)이 같이 오는 날 — 둘 다
    regs.forEach(function (r) { if (r.twin && ids.indexOf(r.twin) >= 0) { g.twins[r.id] = 1; g.twins[r.twin] = 1; } });
    g.nextLine = 0; g.nextSpawn = [0, 0, 0];
    RGS.seen[g.lv] = 1; RG.store(RGS);
    E.SHOP.intro = null; g.on = true; E.host.quiet = 0;
    shBanner(g.lv === 1 ? '단골 영업 시작!' : st.news.t + '!', true);
    if (g.lv >= SH_PRO_LV && !RGS.pro) { RGS.pro = 1; RG.store(RGS); shBanner('여기부터 고수 구간!', true); }   // 12/11 단골 고수 구간 처음 한 번
    E.sayFor(E.host, '어서 오세요~', 1.6);
  }
  function rgPresent(id) { return E.SHOP.dogs.some(function (c) { return c.rg && c.rg.id === id && c.st !== 'out'; }); }
  function rgTurn() {   // 단추를 누르면 받을 손님 — 자리에서 먼저 기다린 손님
    var g = E.SHOP.g, best = null; if (!g || !g.on) return null;
    E.SHOP.slot.forEach(function (c) { if (c && c.st === 'slot' && c.born >= 0 && c.want.length && (!best || c.born < best.born)) best = c; });
    return best;
  }
  function rgLeft(g) {   // 남은 손님 — 아직 안 온 차례(친구 포함) + 가게 안(노트북 닥스 빼고)
    var n = 0;
    for (var k = g.pi; k < g.plan.length; k++) n += g.plan[k].fr ? 2 : 1;
    E.SHOP.dogs.forEach(function (c) { if (c.rgk && !c.lap && !c.party && c.st !== 'out') n++; });
    return n;
  }
  function rgNew(r, k, m) {   // 단골 한 마리(이름표) — 그림이 없으면 같은 견종 기본 그림, 그것도 없으면 아무 손님 그림(이름표로 알아봄)
    var b0 = r.b.split('_')[0], c = shNew('', E.dogSrc[r.b] ? r.b : E.dogSrc[b0] ? b0 : null);
    c.want = [m]; c.m = m; c.rgk = k; c.rg = r; c.nm = r.nm; c.col = r.col; c.show = k === 'first' || k === 'change';
    return c;
  }
  function rgVisit(v) {   // 차례 하나 → 손님(그날 기록 g.day — 메뉴 m · 온 횟수 n · 맞힘 ok · 틀림 bad · 놓침 lost · 기억 mem)
    var g = E.SHOP.g, r = RG.byId(v.id), d = g.day[r.id], k = v.k;
    if (!d) d = g.day[r.id] = { m: r.m, n: 0, ok: 0, bad: 0, lost: 0, mem: 0 };
    if (!d.n) k = 'first'; else if (k === 'first') k = 'back';
    if (k === 'change') { var M = g.st.menu; d.m = (d.m + 1 + Math.floor(Math.random() * (M - 1))) % M; d.chg = 1; }   // 입맛 변덕 — 오늘은 다른 메뉴(다음 방문이 시험)
    d.n++;
    var c = rgNew(r, k, d.m);
    if (k === 'back') {
      c.tst = true;   // 기억 시험
      if (d.chg === 1) { d.chg = 2; c.test = true; }
      if (g.twins[r.id]) c.twin = true;
      if (v.grp) c.grp = true;
    }
    return c;
  }
  function rgFriend(c) {   // 친구 데려오기 — 단골 아닌 견종, 주문은 그 단골과 같은 걸로
    var used = {}; RG.faces(E.SHOP.g.lv).forEach(function (r) { used[r.b] = 1; });
    var pool = ['golden', 'bichon', 'schnauzer', 'husky', 'spitz', 'chihuahua', 'bedlington', 'cocker', 'vizsla', 'cattledog', 'bulldog'].filter(function (b) { return E.dogSrc[b] && !used[b]; });
    var f = shNew('', pool.length ? E.pick(pool) : null);
    f.want = [c.m]; f.m = c.m; f.rgk = 'friend'; f.rg = null; f.nm = c.nm + ' 친구'; f.col = '#8a7f72'; f.refNm = c.nm; f.fr = true; f.tst = true;
    return f;
  }
  function rgSpawn() {   // 다음 차례 손님이 문으로 들어와 줄을 섬
    var g = E.SHOP.g, v = g.plan[g.pi]; if (!v) return;
    if (v.grp) { rgGroup(); return; }
    if (rgPresent(v.id)) {   // 그 단골이 아직 가게에 있으면 — 가까운 뒤 차례와 바꿈(인사 안 한 단골의 '다시 오기'는 못 당김)
      for (var q = g.pi + 1; q < Math.min(g.plan.length, g.pi + 7); q++) {
        var w = g.plan[q]; if (w.grp || rgPresent(w.id) || (w.k !== 'first' && !g.day[w.id])) continue;
        g.plan[q] = v; g.plan[g.pi] = w; v = w; break;
      }
      if (rgPresent(v.id)) { g.nextLine = g.t + 400; return; }   // 바꿀 차례가 없으면 그 단골이 나갈 때까지
    }
    g.pi++;
    var c = rgVisit(v); E.SHOP.line.push(c);
    if (v.fr) E.SHOP.line.push(rgFriend(c));
    shLine();
    g.nextLine = g.t + 600 + Math.random() * 500;
  }
  function rgGroup() {   // 산책 모임 — 단골 셋이 한꺼번에 줄 맨 앞으로(가게에 있는 단골이면 다른 아는 단골로)
    var g = E.SHOP.g, arr = [], used = {};
    while (g.pi < g.plan.length && g.plan[g.pi].grp) {
      var v = g.plan[g.pi++], id = v.id;
      if (rgPresent(id) || used[id]) {
        var alt = RG.regs(g.lv).filter(function (r) { return g.day[r.id] && !rgPresent(r.id) && !used[r.id]; });
        if (!alt.length) continue;
        id = E.pick(alt).id;
      }
      used[id] = 1; arr.push(rgVisit({ id: id, k: 'back', grp: 1 }));
    }
    if (!arr.length) return;
    E.SHOP.line = arr.concat(E.SHOP.line); shLine();
    shBanner('산책 모임 왔어요!', true); shBuzz(30); E.sayFor(E.host, '단골 셋이 한꺼번에!', 1.4);
    g.slots.forEach(function (s) { if (!E.SHOP.slot[s]) g.nextSpawn[s] = Math.min(g.nextSpawn[s], g.t + s * 120); });
    g.nextLine = g.t + 2200;
  }
  function rgLapCome() {   // 노트북 닥스(8단계) — 가운데 자리에서 리필만 세 번, 안 지침(차례는 지킴)
    var g = E.SHOP.g, r = RG.LAP, d = g.day[r.id] = g.day[r.id] || { m: r.m, n: 0, ok: 0, bad: 0, lost: 0, mem: 0 };
    d.n++;
    var c = rgNew(r, 'first', r.m); c.lap = true; c.refill = r.lap;
    shDispatch(c, 1); shBanner('노트북 단골 닥스 왔어요');
  }
  function rgActivate(c) {   // 자리에 와서 주문 — 기다림 시작
    var g = E.SHOP.g, st = g.st;
    c.pat = c.max = c.lap ? 1e9 : st.pat * (c.show ? 0.9 : 1);
    c.hintAt = c.lap ? 3500 : c.party ? 1e9 : st.pat * st.hint; c.hinted = false;
    if (c.rgk === 'first' && c.rg) shPop(c, c.rg.hi, c.col, true, 14);
    else if (c.rgk === 'change') shPop(c, '오늘은 이거로!', '#a3466a', true, 14);
    shSnd('order');
  }
  function rgTick() {
    var g = E.SHOP.g, st = g.st, fever = g.t < g.feverEnd;
    if (st.lap && !g.lapDone && g.t > 5000 && !E.SHOP.slot[1]) { g.lapDone = true; rgLapCome(); }
    for (var i = 0; i < 3; i++) {
      var c = E.SHOP.slot[i];
      if (!c || c.st !== 'slot' || c.born < 0) continue;
      if (c.lap && !c.want.length) {   // 리필 — 잠깐 노트북 하다 또
        if (c.nextAt && g.t >= c.nextAt) {
          c.nextAt = 0; c.want = [c.m]; c.born = g.t; c.show = false; c.sulk = false; c.peeked = false; c.cnt = false; c.tst = true; c.hinted = false; c.pop = E.nowSec();
          shPop(c, '리필이요~', c.col, true, 14); shSnd('order');
        }
        continue;
      }
      if (!c.want.length) continue;
      if (fever) c.pat = Math.max(c.pat, g.t - c.born + c.max * 0.5);   // 단골 파티 동안은 안 지침(먼저 온 차례는 그대로)
      else if (!c.lap && g.t - c.born > c.pat + SH_LATE) { rgLose(c, i); continue; }
      if (!c.hinted && !c.show && g.t - c.born >= c.hintAt) { c.hinted = true; c.pop = E.nowSec(); }   // 힌트가 뜸 — 말풍선이 톡
    }
    if (g.peekUntil >= 0 && g.t >= g.peekUntil) { g.peekUntil = -1; rgBk(); }
    var party = fever && g.party && !g.party.done;
    if (party) rgPartyFill();
    else if (g.party && !g.party.done) rgPartyEnd(g);
    if (!party && !(g.party && g.party.photoAt) && g.pi < g.plan.length && E.SHOP.line.length < 2 && g.t >= g.nextLine) rgSpawn();
    (party ? [0, 1, 2] : g.slots).forEach(function (s) { if (!E.SHOP.slot[s] && E.SHOP.line.length && g.t >= g.nextSpawn[s]) shDispatch(E.SHOP.line[0], s); });
    if (g.pi >= g.plan.length && !E.SHOP.dogs.some(function (c0) { return c0.rgk && !c0.lap && c0.st !== 'out'; })) {   // 오늘 손님 끝 — 마지막 하트가 보이게 잠깐 뒤
      if (!g.endAt) g.endAt = g.t + 700;
      else if (g.t >= g.endAt) {
        E.SHOP.dogs.forEach(function (c0) { if (c0.lap && c0.st !== 'out') shPop(c0, '잘 쉬다 가요~', c0.col, true, 14); });
        shFinish();
      }
    }
    else if (g.t > 240000) shFinish();   // 혹시 멈추면
  }
  function rgServe(m, btn, auto) {
    var g = E.SHOP.g, fever = g.t < g.feverEnd, c;
    if (fever && !auto && !g.party) return;
    if (auto) {
      var ws = E.SHOP.slot.filter(function (c0) { return c0 && c0.st === 'slot' && c0.born >= 0 && c0.want.length; });
      if (!ws.length) return;
      c = E.pick(ws); m = c.want[0];
    } else {
      m = shShufFix(g, m, function (x) { var q = rgTurn(); return !!q && q.want[0] === x; });
      c = rgTurn(); shSnd('pop');
      // 차례 손님 메뉴가 아니어도 자리에서 주문 그림이 보이는 손님 것이면 그 손님에게(12/29) — '늘 먹던 걸로'는 그대로 차례대로
      if (c && !c.party && c.want[0] !== m) {
        var see = E.SHOP.slot.filter(function (q) { return q && q !== c && q.st === 'slot' && q.born >= 0 && q.want[0] === m && !q.party && (q.show || q.sulk || (q.peeked && g.t < g.peekUntil)); })[0];
        if (see) c = see;
        else if (shForgive(g, m)) return;
      }
    }
    if (!c) return;
    if (c.party) { rgPartyServe(c, m, btn); return; }
    var pk = c.s, d = c.rg && g.day[c.rg.id];
    if (!auto && c.want[0] !== m) {   // 틀림 — 삐져서 주문을 보여 주고 조금 더 기다림
      g.wrong++; g.combo = 0; g.mcombo = 0; if (!g.ready) g.charge = 0;
      if (d) d.bad++;
      if (c.twin) g.twinBad++;
      rgCount(c, 'bad');
      if (!c.sulk) { c.sulk = true; c.pat += 3200; }
      c.pop = E.nowSec();
      shPop(c, c.fr ? '이거 아닌데…' : c.lap ? '그거 말고요…' : c.show ? '이거 시켰는데!' : '흥! 저는 늘 이거!', '#b0453b', true, 14);
      shBuzz(40); shSnd('fail'); shShake();
      if (btn) { btn.classList.add('bad'); setTimeout(function () { btn.classList.remove('bad'); }, 180); }
      if (E.JOB_CUTS[E.host.gid]) E.jobSet(E.host, 'r_oops', 0.45); else E.host.wag = { t0: E.nowSec(), sec: 0.45 };
      return;
    }
    var el0 = g.t - c.born, rest = (c.lap ? g.st.pat : c.pat) - el0;   // 노트북 닥스는 지치지 않으니(1e9) 점수는 보통 기다림으로
    var kind = auto ? 'auto' : c.sulk ? 'sulk' : c.show ? 'told' : c.peeked ? 'peek' : el0 >= c.hintAt ? 'hint' : 'mem';
    var pts = kind === 'auto' ? 20 : kind === 'sulk' ? 3 : kind === 'told' ? 10 + Math.max(0, Math.round(rest / 1000)) : kind === 'mem' ? 20 + Math.max(0, Math.round(rest / 500)) : 8;
    shRecent(g, m, auto ? 'with' : 'twice');
    c.ate = c.want.shift(); c.qk = c.qk || kind === 'mem'; g.served++; g.score += pts;
    if (!auto) { g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo); }
    if (kind === 'mem') { g.memOk++; g.mcombo++; g.maxMem = Math.max(g.maxMem, g.mcombo); }
    else if (kind === 'hint' || kind === 'peek') { g.hintOk++; g.mcombo = 0; if (!g.ready) g.charge = 0; }   // 기억 콤보는 끊김(처음·바꿈 주문은 그대로)
    else if (kind === 'told') g.toldOk++;
    if (d && kind !== 'sulk') { d.ok++; if (kind === 'mem') d.mem++; }
    if (kind !== 'auto') rgCount(c, kind);
    var hh = shHeadOf(E.host);
    E.SHOP.flies.push({ e: SH_MENU[m].e, img: SH_MENU[m].img, x0: hh.x, y0: hh.y + 10, c: c, t: E.nowSec() });   // 사장 손에서 손님 머리로 톡
    if (kind === 'mem') shPop(c, '기억! +' + pts, '#c99a2e', true);
    else shPop(c, '+' + pts, kind === 'auto' ? '#c99a2e' : kind === 'sulk' ? '#8a7f72' : '#2f7d55');
    if (!E.copter) {   // 손놀림 — 러시와 같게
      E.host.flip = E.P(c.i, c.j).x < E.P(E.host.i, E.host.j).x - 4;
      if (E.JOB_CUTS[E.host.gid]) { E.jobSet(E.host, fever ? 'o_happy' : (function (wk) { return wk[g.served % wk.length]; })(E.workCuts(E.host.gid)), 0.26); E.SHOP.hop = { t0: E.nowSec(), sec: 0.2, h: 2 }; }
      else E.SHOP.hop = { t0: E.nowSec(), sec: 0.28, h: 6 };
    }
    // 맞게 낼 때 진동은 뺌(12/11 가르시아 "터치하면 진동 — 너무 잦아") — 틀림·피버·주문 폭주 같은 큰일만
    if (btn) { btn.classList.add('hit'); setTimeout(function () { btn.classList.remove('hit'); }, 90); }
    if (auto) { var bb = E.$('sh-btns'), bk = bb && bb.children[m]; if (bk) { bk.classList.add('hit'); setTimeout(function () { bk.classList.remove('hit'); }, 90); } }
    if (c.lap) {   // 노트북 닥스 — 리필 세 번이면 감
      if (--c.refill > 0) { c.nextAt = g.t + 2600 + Math.random() * 1600; c.pat = 1e9; c.sulk = false; shPop(c, '…고마워요', c.col, false, 26); }
      else if (kind === 'sulk') shLeave(c, null);
      else { g.happy++; shPop(c, '잘 쉬다 가요~', c.col, true, 26); shLeave(c, true); }
    } else {
      g.nextSpawn[pk] = g.t + (fever ? 160 : 500 + Math.random() * 400);
      if (kind === 'sulk') { shPop(c, '받긴 받을게…', '#8a7f72', false, 26); shLeave(c, null); }
      else { g.happy++; shLeave(c, true); }
    }
    if (kind === 'mem' && !fever && !g.ready && g.feverAt && g.fevers < 1 && ++g.charge >= g.feverAt) shFeverReady();   // 기억으로 내리 맞히면 단골 파티(한 판 한 번)
  }
  // 단골 파티(12/11 가르시아 "단골 모드는 피버 때 뭘 해 줘야 할까? 꼬리콥터는 노잼" → "그렇게 하고") — 꼬리콥터 구경 대신 '다 기억해요' 타임:
  //   오늘 온 단골들이 우르르 줄 맨 앞으로(자리 셋 다 열림) · 말풍선은 "늘 먹던 걸로!"만(힌트 없음) · 맞히면 기억 ×3, 내리 맞히면 더 빨리 옴 ·
  //   틀려도 삐지지 않고 웃으며 주문을 보여 줌(틀림·하트엔 안 셈) · 맞힌 건 그 단골 친해짐(d.ok)에 셈 · 끝나면 우리 개와 단골들 단체 사진 찰칵 →
  //   결과 카드 사진 + 단골 수첩 '단체 사진'(이 휴대폰 walson_cafe_party 최근 넷, 서버 백업엔 안 실음)
  var RG_PARTY_MS = 9000, RG_PHOTO_KEY = 'walson_cafe_party';
  function rgParty(g) {
    var ids = Object.keys(g.day).filter(function (id) { var r = RG.byId(id); return r && !r.lap && g.day[id].n; });
    if (!ids.length) { g.ready = false; return; }
    g.party = { ids: ids.sort(function () { return Math.random() - 0.5; }), k: 0, streak: 0, ok: 0, bad: 0, faces: {}, done: false };
    g.feverEnd = g.t + RG_PARTY_MS; g.feverLen = RG_PARTY_MS; g.autoAt = 1e15; g.fevers++; g.feverOff = false; shBuzz([20, 40, 20]);
    shBanner('단골 파티! 다 기억해요?', true); shFeverUI(true);
    if (!g.best || g.bestKind !== 'fever') { g.best = g.ring.slice(-6); g.bestKind = 'fever'; g.bestLeft = 110; g.bestT0 = g.t; g.cpSeen = false; }
    E.SHOP.hop = { t0: E.nowSec(), sec: 0.9, h: 7, per: 0.3 }; if (E.JOB_CUTS[E.host.gid]) E.jobSet(E.host, 'o_happy', 0.9);
    E.sayFor(E.host, E.pick(['다들 와 줬구나!', '오늘은 다 기억하는 날!', '단골 총출동이다!']), 1.6);
    E.SHOP.dogs.forEach(function (c) { if (c.rg && !c.rg.lap && !c.grp && c.st !== 'out' && !c.gone && g.day[c.rg.id]) { c.party = true; c.tst = false; } });   // 이미 와 있던 단골도 파티 손님으로
    [0, 1, 2].forEach(function (s) { g.nextSpawn[s] = Math.min(g.nextSpawn[s], g.t + s * 140); });
    rgPartyFill();
  }
  function rgPartyFill() {   // 줄 맨 앞에 파티 손님 셋까지(가게에 이미 있는 단골은 건너뜀)
    var g = E.SHOP.g, P0 = g.party, pre = E.SHOP.line.filter(function (c) { return c.party; }), add = [], tries = 0;
    while (pre.length + add.length < 3 && tries++ < P0.ids.length) {
      var id = P0.ids[P0.k++ % P0.ids.length], r = RG.byId(id), d = g.day[id];
      if (!r || !d || rgPresent(id)) continue;
      var c = rgNew(r, 'back', d.m); c.party = true; c.tst = false; add.push(c);
    }
    if (!add.length) return;
    E.SHOP.line = pre.concat(add, E.SHOP.line.filter(function (c) { return !c.party; })); shLine();
  }
  function rgPartyServe(c, m, btn) {
    var g = E.SHOP.g, P0 = g.party, d = c.rg && g.day[c.rg.id];
    if (c.want[0] !== m) {   // 틀려도 축제 — 웃으며 주문을 보여 줌
      P0.bad++; P0.streak = 0; c.show = true; c.pop = E.nowSec();
      shPop(c, E.pick(['헤헤, 이거야~', '아깝다! 이거!', '오늘은 봐줄게~']), '#c99a2e', true, 14); shBuzz(20);
      if (btn) { btn.classList.add('bad'); setTimeout(function () { btn.classList.remove('bad'); }, 180); }
      return;
    }
    var mem = !c.show, pts = mem ? 60 + 10 * Math.min(5, P0.streak) : 10;
    c.ate = c.want.shift(); g.served++; g.score += pts; P0.streak = mem ? P0.streak + 1 : 0;
    if (mem) { P0.ok++; P0.faces[c.rg.id] = 1; if (d) { d.ok++; d.mem++; } }
    var hh = shHeadOf(E.host);
    E.SHOP.flies.push({ e: SH_MENU[m].e, img: SH_MENU[m].img, x0: hh.x, y0: hh.y + 10, c: c, t: E.nowSec() });
    shPop(c, mem ? '기억 ×3! +' + pts : '+' + pts, mem ? '#c99a2e' : '#8a7f72', mem);
    if (mem && P0.streak >= 3 && P0.streak % 3 === 0) shBanner(P0.streak + '연속! 다 기억하네!', true);
    E.host.flip = E.P(c.i, c.j).x < E.P(E.host.i, E.host.j).x - 4;
    if (E.JOB_CUTS[E.host.gid]) { E.jobSet(E.host, 'o_happy', 0.26); E.SHOP.hop = { t0: E.nowSec(), sec: 0.2, h: 3 }; } else E.SHOP.hop = { t0: E.nowSec(), sec: 0.28, h: 7 };
    // 맞게 낼 때 진동은 뺌(12/11 가르시아 "터치하면 진동 — 너무 잦아") — 틀림·피버·주문 폭주 같은 큰일만
    if (btn) { btn.classList.add('hit'); setTimeout(function () { btn.classList.remove('hit'); }, 90); }
    g.nextSpawn[c.s] = g.t + Math.max(60, 220 - P0.streak * 30);   // 내리 맞힐수록 더 빨리
    shLeave(c, true);
  }
  function rgPartyEnd(g) {   // 파티 끝 — 단체 사진 찰칵 → 파티 손님은 하트 날리며 나감
    var P0 = g.party; P0.done = true;
    var here = E.SHOP.dogs.filter(function (c) { return c.party && c.st !== 'out'; });
    here.forEach(function (c) { if (c.s >= 0 && E.SHOP.slot[c.s] === c) c.want = []; });
    E.host.flip = false; if (E.JOB_CUTS[E.host.gid]) E.jobSet(E.host, 'o_happy', 1.6);
    E.sayFor(E.host, '다 같이 찰칵!', 1.2);
    E.SHOP.photo = true; P0.photoAt = g.t + 650;
  }
  function rgPartyPhoto(g) {   // 말풍선 없는 장면 한 장 — 결과 카드 사진 + 단골 수첩
    var P0 = g.party; P0.photoAt = 0;
    shSnap(g); g.shotLock = true; E.SHOP.flash = E.nowSec(); E.SHOP.photo = false;
    shBanner('찰칵! 단체 사진', true); shBuzz(25); shSnd('pop');
    try {
      var w = 320, sc = w / g.shot.width, c = document.createElement('canvas'); c.width = w; c.height = Math.round(g.shot.height * sc);
      var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g.shot, 0, 0, c.width, c.height);
      var L = []; try { L = JSON.parse(localStorage.getItem(RG_PHOTO_KEY) || '[]') || []; } catch (e) { L = []; }
      var dt = new Date(); L.unshift({ d: (dt.getMonth() + 1) + '/' + dt.getDate(), lv: g.lv, n: Object.keys(P0.faces).length, img: c.toDataURL('image/jpeg', 0.72) });
      localStorage.setItem(RG_PHOTO_KEY, JSON.stringify(L.slice(0, 4)));
    } catch (e) { /* 저장 못 해도 결과 카드엔 있음 */ }
    setTimeout(function () {
      if (E.SHOP.g !== g) return;
      E.SHOP.dogs.forEach(function (c) { if (c.party && c.st !== 'out') shLeave(c, true); });
      g.slots.forEach(function (s) { g.nextSpawn[s] = Math.min(g.nextSpawn[s], g.t + 700); });
    }, 700);
  }
  function rgCount(c, kind) {   // 별 조건 셈 — 기억 시험(다시 온 단골·친구·리필) 한 번에 한 번, 기억으로 맞혔을 때만 '맞힘'
    if (c.cnt || !c.tst) return; c.cnt = true;
    var g = E.SHOP.g, ok = kind === 'mem';
    if (c.test) { g.chgN++; if (ok) g.chgOk++; }
    if (c.fr) { g.frN++; if (ok) g.frOk++; }
    if (c.grp) { g.grpN++; if (ok) g.grpOk++; }
    if (c.twin) g.twinN++;
    if (c.lap) { g.lapN++; if (ok) g.lapMem++; }
  }
  function rgLose(c, i) {   // 지쳐서 감
    var g = E.SHOP.g, d = c.rg && g.day[c.rg.id];
    if (d) d.lost++;
    rgCount(c, 'lost'); g.mcombo = 0;
    shLose(c, i);
    var L = g.lostDogs; if (L && L.length) L[L.length - 1].nm = c.nm;
  }
  function rgPeek() {   // 수첩 — 지금 자리 손님 주문이 2.6초 보임(한 판 몇 번, 그 손님은 힌트로 낸 셈)
    var g = E.SHOP.g; if (!g || g.mode !== 'reg' || !g.on || g.peekLeft <= 0 || g.t < g.peekUntil || g.t < g.feverEnd) return;
    var any = false;
    E.SHOP.slot.forEach(function (c) { if (c && c.st === 'slot' && c.born >= 0 && c.want.length && !c.show && !c.sulk) { c.peeked = true; c.pop = E.nowSec(); any = true; } });
    if (!any) { shPop(E.host, '지금은 다 보여요', '#8a7f72'); return; }
    g.peekLeft--; g.peeks++; g.peekUntil = g.t + 2600; shSnd('tick'); rgBk();
  }
  function rgBk() {   // 위 [수첩 n] 단추 — 단골 판 중에만
    var b = E.$('sh-bk'); if (!b) return;
    var g = E.SHOP.g, on = !!(g && g.mode === 'reg' && g.on);
    b.hidden = !on; if (!on) return;
    b.innerHTML = shSvgH('book', 16) + ' 수첩 ' + g.peekLeft;
    b.disabled = g.peekLeft <= 0 && g.t >= g.peekUntil;
    b.classList.toggle('on', g.t < g.peekUntil);
    b.setAttribute('aria-label', '수첩 보기 — ' + g.peekLeft + '번 남음');
  }
  function rgFinishSave(g) {   // 판 끝 — 통과·별·단계·느긋함·단골 ♥(이 휴대폰 walson_cafe_regular)
    var st = g.st, clear = g.happy >= g.goal && g.lost <= st.lostOk;
    if (!RGS.best[g.lv] || g.score > RGS.best[g.lv]) RGS.best[g.lv] = g.score;
    g.stars = clear ? [true, g.wrong === 0 && g.lost === 0, RG.star3(g.lv, g)] : [false, false, false];
    var sm = g.stars.reduce(function (a, v, k) { return a | (v ? 1 << k : 0); }, 0); RGS.stars[g.lv] = (RGS.stars[g.lv] | 0) | sm;
    var all3 = RGS.stars[g.lv] === 7, up = clear && all3 && g.lv === RGS.lv && RGS.lv < RG.MAX;   // 별 셋이어야 다음 단계(12/11, 러시와 같게)
    g.need3 = clear && !all3 && g.lv === RGS.lv && RGS.lv < RG.MAX;
    if (up) { RGS.lv++; RGS.pick = RGS.lv; } else if (clear && all3 && g.lv < RGS.lv) RGS.pick = g.lv + 1;
    RGS.plays = (RGS.plays | 0) + 1; RGS.ease = clear ? Math.max(-1, (RGS.ease | 0) - 1) : Math.min(3, (RGS.ease | 0) + 1);   // 못 깨면 다음 판은 느긋하게
    g.gained = [];
    Object.keys(g.day).forEach(function (id) {
      var d = g.day[id], b = RGS.book[id] = RGS.book[id] || { met: 0, ok: 0, h: 0 };
      b.met = 1; b.ok = (b.ok | 0) + d.ok;
      if (d.ok >= 2 && !d.bad && !d.lost && (b.h | 0) < 5) { b.h = (b.h | 0) + 1; g.gained.push(id); }
    });
    RG.store(RGS);
    g.clear = clear; g.up = up;
  }
  // 단골 말풍선 — 자리 손님은 러시와 같은 넓은 칸(보이는 방을 셋으로). 그림(처음·바꿈·삐짐·수첩·단골 파티) 또는 글자("늘 먹던 걸로!" → 힌트)
  var RG_LB = { first: ['처음', '#c99a2e'], change: ['바꿈', '#a3466a'], sulk: ['흥!', '#b0453b'], peek: ['수첩', '#2f6f9a'], hint: ['힌트', '#8a7f72'] };
  function rgPill(x, y, txt, col, right) {   // 말풍선 모서리 꼬리표(왼쪽 위 · right면 오른쪽 위에서 안쪽으로)
    E.ctx.font = '900 9px WalsonSans, sans-serif'; E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
    var w = E.ctx.measureText(txt).width + 8, x0 = right ? x - w : x;
    E.ctx.fillStyle = col; shRR(E.ctx, x0, y, w, 12, 6); E.ctx.fill();
    E.ctx.fillStyle = '#fff'; E.ctx.fillText(txt, x0 + w / 2, y + 6.3);
  }
  function rgWrap(txt, maxW) {   // 두 줄까지 — 띄어쓰기에서 두 줄 길이가 비슷하게
    if (E.ctx.measureText(txt).width <= maxW) return [txt];
    var ws = txt.split(' '), best = null; if (ws.length < 2) return [txt];
    for (var k = 1; k < ws.length; k++) {
      var a = ws.slice(0, k).join(' '), b = ws.slice(k).join(' '), w = Math.max(E.ctx.measureText(a).width, E.ctx.measureText(b).width);
      if (!best || w < best.w) best = { l: [a, b], w: w };
    }
    return best.l;
  }
  function rgBubble(c, B) {
    var g = E.SHOP.g, t = B.t, hx = c.box.x + c.box.w / 2, hy = c.box.y;
    E.ctx.save(); E.ctx.globalAlpha = c.al;   // 이름표 — 발밑(줄에서도). 닮은꼴은 이름이 열쇠
    E.ctx.font = '900 9.5px WalsonSans, sans-serif'; E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
    var tw2 = E.ctx.measureText(c.nm).width + 9, ty2 = c.box.y + c.box.h + 6;
    E.ctx.fillStyle = c.col; shRR(E.ctx, hx - tw2 / 2, ty2 - 6.5, tw2, 13, 6.5); E.ctx.fill(); E.ctx.fillStyle = '#fff'; E.ctx.fillText(c.nm, hx, ty2 + 0.4);
    if (c.lap && !shIcon(E.ctx, 'laptop', c.box.x + c.box.w + 3, c.box.y + c.box.h * 0.62, 13)) shSvg(E.ctx, 'laptop', c.box.x + c.box.w + 3, c.box.y + c.box.h * 0.62, 13);
    E.ctx.restore();
    if (!(c.st === 'slot' && c.s >= 0 && c.want.length) || E.SHOP.photo) return;
    var on = c.born >= 0 && g && g.on, el0 = on ? g.t - c.born : 0;
    var peek = on && c.peeked && g.t < g.peekUntil, hint = on && !c.show && el0 >= c.hintAt;
    var icon = !on || c.show || c.sulk || peek || B.fever;
    var lb = c.sulk ? 'sulk' : peek ? 'peek' : c.show ? (c.rgk === 'change' ? 'change' : 'first') : hint && !icon ? 'hint' : '';
    var colW = B.colW, pad = Math.max(4, colW * 0.06), es = Math.min(colW * 0.5, 46), fs = 0, lines = null, lw = 0;
    if (!icon) {
      var txt = hint ? RG.HINT[c.want[0]] : c.lap ? '리필이요~' : c.fr ? RG.josa(c.refNm, '이랑', '랑') + ' 같은 걸로!' : '늘 먹던 걸로!';
      fs = Math.max(12, Math.min(16, colW * 0.14)); E.ctx.font = '900 ' + fs.toFixed(1) + 'px WalsonSans, sans-serif';
      lines = rgWrap(txt, colW - 2 * pad);
      lw = Math.max.apply(null, lines.map(function (s) { return E.ctx.measureText(s).width; }));
      if (lw > colW - 2 * pad) { fs *= (colW - 2 * pad) / lw; lw = colW - 2 * pad; }
    }
    var barH = on && !c.lap ? Math.max(3.5, colW * 0.045) : 0, sp = icon ? Math.max(4, es * 0.16) : pad;
    var cw = icon ? es : lw, ch = icon ? es : lines.length * fs * 1.2;
    var bw = Math.min(colW, sp * 2 + cw), bh = ch + pad * 2 + barH, pk = t - c.pop, sc = pk < 0.16 ? 0.6 + 0.4 * E.ease(pk / 0.16) : 1;
    var urgent = on && !c.lap && !B.fever && c.pat - el0 < 1500, turn = B.nAct > 1 && B.turn === c && !B.fever;
    var mx = B.colX + B.colM + c.s * (colW + B.colG) + colW / 2 + (urgent ? Math.sin(t * 40) * 0.9 : 0), my = Math.max(B.rowB, E.OY + 6 + bh) + Math.sin(t * 3 + c.phase) * 0.6;
    my = Math.min(my, hy - 4);
    E.ctx.save(); E.ctx.globalAlpha = c.al * B.bFa * B.bkS; E.ctx.translate(mx, my); E.ctx.scale(sc, sc);
    var x0 = -bw / 2, y0 = -bh, tx = (hx - mx) / sc, ty = (hy - 2 - my) / sc;
    E.ctx.fillStyle = hint && !icon ? '#fbf3e1' : '#fffdf8'; E.ctx.strokeStyle = turn ? '#2f7d55' : urgent ? '#b0453b' : '#2d2620'; E.ctx.lineWidth = turn ? 3 : 1.4;
    var bx = Math.max(x0 + 8, Math.min(x0 + bw - 8, tx * 0.5)), tw = Math.min(7, bw / 6);   // 꼬리(테두리 먼저 — 말풍선 몸이 그 위를 덮음)
    E.ctx.beginPath(); E.ctx.moveTo(bx - tw, y0 + bh - 1); E.ctx.lineTo(tx, Math.max(ty, y0 + bh + 3)); E.ctx.lineTo(bx + tw, y0 + bh - 1); E.ctx.closePath(); E.ctx.fill(); E.ctx.stroke();
    shRR(E.ctx, x0, y0, bw, bh, 8); E.ctx.fill(); E.ctx.stroke();
    E.ctx.beginPath(); E.ctx.moveTo(bx - tw + 1.2, y0 + bh - 1); E.ctx.lineTo(bx + tw - 1.2, y0 + bh - 1); E.ctx.lineTo(bx, y0 + bh + 2); E.ctx.closePath(); E.ctx.fill();
    E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
    if (icon) { var w0 = c.want[0]; if (!shIcon(E.ctx, SH_MENU[w0].img, 0, y0 + pad + es / 2, es + 2)) { E.ctx.font = es + 'px ' + SH_EMOJI; E.ctx.fillText(SH_MENU[w0].e, 0, y0 + pad + es / 2 + 0.5); } }
    else {
      E.ctx.fillStyle = hint ? '#7a5a2c' : '#2d2620'; E.ctx.font = '900 ' + fs.toFixed(1) + 'px WalsonSans, sans-serif';
      lines.forEach(function (s, k) { E.ctx.fillText(s, 0, y0 + pad + fs * 1.2 * (k + 0.5) + 0.5); });
    }
    if (barH) {   // 남은 기다림
      var ratio = Math.max(0, Math.min(1, (c.pat - el0) / c.max)), bry = y0 + pad + ch + 1.2, bH = barH - 1.5;
      E.ctx.fillStyle = '#eadfce'; E.ctx.fillRect(x0 + sp, bry, bw - 2 * sp, bH);
      E.ctx.fillStyle = ratio > 0.6 ? '#2f7d55' : ratio > 0.3 ? '#c99a2e' : '#b0453b'; E.ctx.fillRect(x0 + sp, bry, (bw - 2 * sp) * ratio, bH);
    }
    E.ctx.globalAlpha = c.al * B.bFa;
    if (lb) rgPill(x0 - 2, y0 - 7, RG_LB[lb][0], RG_LB[lb][1]);
    if (turn) rgPill(x0 + bw + 2, y0 - 7, '차례', '#2f7d55', true);
    E.ctx.restore();
  }
  function rgFaceEl(r, sz, h) {   // 단골 얼굴 + 이름(색 띠) + ♥
    var f = E.el('span', 'rg-f'); f.appendChild(shFace(r.b, sz));
    var nm = E.el('small', null, r.nm); nm.style.background = r.col; f.appendChild(nm);
    if (h) f.appendChild(E.el('i', 'rg-h', '♥' + (h > 1 ? h : '')));
    f.title = r.nm + ' · ' + r.bn; return f;
  }
  function rgCoverBody() {   // 처음 카드 — 그 단계 단골 얼굴 · 한 줄 · 새로 생긴 일(처음 한 번) · [단골 수첩]
    var sp = E.$('sx-p'), lv = RGS.pick, st = RG.STAGES[lv - 1]; sp.textContent = '';
    var fr = E.el('span', 'rg-faces'), F = RG.faces(lv);
    F.forEach(function (r) { var bk = RGS.book[r.id]; fr.appendChild(rgFaceEl(r, F.length > 6 ? 28 : 32, bk && bk.h | 0)); });
    var bkb = E.el('button', 'rg-bk'); bkb.type = 'button'; bkb.innerHTML = shSvgH('book', 18) + '<small>수첩</small>'; bkb.setAttribute('aria-label', '단골 수첩 보기'); bkb.addEventListener('click', rgBook); fr.appendChild(bkb);
    sp.appendChild(fr);
    var nw0 = !RGS.seen[lv] && st.news;
    if (!nw0) sp.appendChild(document.createTextNode('처음엔 메뉴를 그림으로 말해 줘요 — 다시 오면 "늘 먹던 걸로!"'));
    if (nw0) {
      var nw = st.news, nb = E.el('div', 'sx-new'), nf = E.el('span', 'sx-nf');
      if (nw.b) nf.appendChild(shFace(nw.b, 48)); else nf.innerHTML = shSvgH(nw.ic || 'party', 44);
      var nt = E.el('span', 'sx-nt'); nt.appendChild(E.el('small', null, lv === 1 ? '단골 모드' : '새로 생긴 일!')); nt.appendChild(E.el('b', null, nw.t)); nt.appendChild(E.el('span', null, nw.d));
      nb.style.borderColor = '#c99a2e'; nb.appendChild(nf); nb.appendChild(nt); sp.appendChild(nb);
    }
  }
  function rgGoalText() {   // [더보기] 속 — 그 단계 목표·별 조건
    var lv = RGS.pick, st = RG.stage(lv, RGS.ease);
    return [(E.SHOP.g && E.SHOP.g.over ? '다음 판 · ' : '') + lv + '단계' + (lv >= SH_PRO_LV ? ' 고수' : '') + ' · 손님 ' + st.visits + '마리 · 만족 ' + st.goal + '마리 이상 · 놓친 손님 ' + st.lostOk + '마리까지' + (RGS.best[lv] ? ' · 최고 ' + RGS.best[lv] + '점' : ''),
      '단골 ' + st.n + '마리 · 메뉴 ' + st.menu + '개 · 수첩 ' + st.peek + '번' + (st.fever ? ' · 기억 ' + st.fever + '연속이면 단골 파티' : ''),
      RG.starRules(lv).map(function (r, k) { return '★'.repeat(k + 1) + ' ' + r; }).join(' · ')].join('\n');
  }
  function rgEndBody(g) {   // 영업 종료 판 — 러시와 같은 모양(통과 · 별 · 목표 두 줄) + 오늘 온 단골 얼굴(♥ 얻음 금색 · 틀림·놓침 빨강)
    var box = E.el('div', 'sx-end'), st = g.st;
    var vd = E.el('div', 'sx-vd ' + (g.clear ? 'ok' : 'no')); vd.innerHTML = g.clear ? '통과! ' + shSvgH('party', 20) : '아쉬워요! 다음 판은 조금 느긋하게 할게요'; box.appendChild(vd);
    var sb = E.el('div', 'sx-stars'), rl = RG.starRules(g.lv);
    (g.stars || []).forEach(function (on, k) { var it = E.el('span', on ? 'on' : ''); it.appendChild(E.el('b', null, '★')); it.appendChild(E.el('small', null, rl[k])); sb.appendChild(it); });
    sb.setAttribute('aria-label', '별 ' + (g.stars || []).filter(Boolean).length + '개'); box.appendChild(sb);
    if (g.clear) box.appendChild(E.el('div', 'sx-sum', '만족한 손님 ' + g.happy + '마리 · 놓친 손님 ' + g.lost + '마리'));   // 통과면 한 줄(12/18)
    else {
      box.appendChild(E.el('div', 'sx-gh', '단골 ' + g.lv + '단계 목표'));
      shEndRow(box, g.happy >= g.goal, 'heart', '만족한 손님', g.happy, g.goal, '마리 이상', g.happy / g.goal);
      shEndRow(box, g.lost <= st.lostOk, 'angry', '놓친 손님', g.lost, st.lostOk, '마리까지', g.lost / Math.max(1, st.lostOk + 1));
    }
    var fs = E.el('div', 'sx-faces rg-day');
    Object.keys(g.day).forEach(function (id) {
      var r = RG.byId(id), d = g.day[id], bk = RGS.book[id]; if (!r) return;
      var f = rgFaceEl(r, 36, bk && bk.h | 0), got = (g.gained || []).indexOf(id) >= 0;
      if (got) f.classList.add('got'); else if (d.bad || d.lost) f.classList.add('bad');
      f.title = r.nm + (got ? ' — 더 친해졌어요 ♥' : d.bad || d.lost ? ' — 오늘은 삐졌어요' : '');
      fs.appendChild(f);
    });
    box.appendChild(fs);
    box.appendChild(E.el('div', 'sx-sm', '기억 ' + g.memOk + ' · 힌트 ' + g.hintOk + ' · 수첩 ' + g.peeks + ' · ' + g.score + '점'));
    return box;
  }
  function rgBook() {   // 단골 수첩 — 만난 단골의 메뉴·♥(다섯이면 찐단골), 못 만난 단골은 ??? · 처음 오는 단계
    var old = E.$('shbook'); if (old) old.remove();
    var ov = E.el('div', 'rgbook'); ov.id = 'shbook'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '단골 수첩');
    var pn = E.el('div', 'rgb-p'), x = E.el('button', 'sx-x rgb-x'); x.type = 'button'; x.setAttribute('aria-label', '닫기');
    x.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    pn.appendChild(x); pn.appendChild(E.el('b', 'rgb-t', '단골 수첩'));
    pn.appendChild(E.el('p', 'rgb-s', '그날 두 번 넘게 맞히고 안 틀리면 ♥ 하나 — 다섯이면 찐단골'));
    var ls = E.el('div', 'rgb-l');
    RG.ROSTER.concat([RG.LAP]).forEach(function (r) {
      var bk = RGS.book[r.id], met = !!(bk && bk.met), h = met ? bk.h | 0 : 0, row = E.el('div', 'rgb-r' + (met ? '' : ' no'));
      row.appendChild(shFace(r.b, 40));
      var nm = E.el('span', 'rgb-n'), nb = E.el('b', null, met ? r.nm : '???');
      if (h >= 5) nb.appendChild(E.el('i', 'rgb-best', '찐단골'));
      nm.appendChild(nb);
      var first = 1; for (var k = 0; k < RG.STAGES.length; k++) { if (r.lap ? RG.STAGES[k].lap : RG.STAGES[k].n > RG.ROSTER.indexOf(r)) { first = k + 1; break; } }
      nm.appendChild(E.el('small', null, met ? r.bn : first + '단계에서 만나요'));
      if (met) nm.appendChild(E.el('span', 'rgb-h', '♥♥♥♥♥'.slice(0, h) + '♡♡♡♡♡'.slice(h)));
      row.appendChild(nm);
      var mm = E.el('span', 'rgb-m');
      if (met) { var im = new Image(); im.alt = ''; im.src = 'icons/soft/shop/' + SH_MENU[r.m].img + '.webp'; mm.appendChild(im); mm.appendChild(E.el('small', null, SH_MENU[r.m].s || SH_MENU[r.m].n)); }
      else mm.appendChild(E.el('span', 'rgb-q', '?'));
      row.appendChild(mm); ls.appendChild(row);
    });
    pn.appendChild(ls);
    var PH = []; try { PH = JSON.parse(localStorage.getItem(RG_PHOTO_KEY) || '[]') || []; } catch (e) { PH = []; }   // 단골 파티 단체 사진(12/11)
    if (PH.length) {
      pn.appendChild(E.el('b', 'rgb-t rgb-pt', '단체 사진'));
      var ph = E.el('div', 'rgb-ph');
      PH.forEach(function (o) { var f = E.el('figure'), im = new Image(); im.alt = o.lv + '단계 단골 파티 단체 사진'; im.src = o.img; f.appendChild(im); f.appendChild(E.el('figcaption', null, o.d + ' · ' + o.lv + '단계')); ph.appendChild(f); });
      pn.appendChild(ph);
    }
    ov.appendChild(pn); document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    x.addEventListener('click', close); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', esc); x.focus();
  }

  // 문 위 종(12/08 가르시아 "벨은 활용을 해줘") — 왼쪽 벽 문틀 위(SH_BELL), 손님이 문으로 들어올 때마다 아래쪽이 흔들림(위 막대는 그대로 — 세로로 기울이기)
  var SH_BELL = { u: 68, h: 90, sz: 24 };
  function shBell(t) {
    var im = SH_PIC.bell; if (!im) return;
    var p = E.W('L', SH_BELL.u, SH_BELL.h), k = SH_BELL.sz / im.height, w = im.width * k, h = SH_BELL.sz;
    var a = E.SHOP && E.SHOP.ring != null && !E.REDUCE ? t - E.SHOP.ring : 9, sw = a < 1.6 ? 0.22 * Math.exp(-a * 2.4) * Math.sin(a * 16) : 0;
    E.ctx.save(); E.ctx.translate(p.x, p.y - h / 2); E.ctx.transform(1, 0, sw, 1, 0, 0);
    E.ctx.imageSmoothingEnabled = true; E.ctx.imageSmoothingQuality = 'high';
    E.ctx.drawImage(im, -w / 2, 0, w, h); E.ctx.restore();
    shHit('bell', [[p.x - w / 2, p.y - h / 2], [p.x + w / 2, p.y + h / 2]]);
  }
  // 메뉴판(12/08 가르시아 "줄 지우고 뒤집어서 써") — 받은 칠판의 가짜 글씨를 지우고 뒤집은 그림(_dev/shop-art-cut.py)을 오른쪽 벽에.
  //   그림 기울기(art)를 벽 기울기 SR로 세로로 밀어 걸고, 글씨는 앱이 칠판 안(in — 그림 점 왼위·오른위·오른아래·왼아래)에 칠판 기울기대로 — 아아는 4단계부터
  var SH_BOARD = { u: 7, h: 136, w: 62, art: 55 / 121, in: [[17, 21], [138, 76], [138, 172], [17, 116]] };
  function shBoard() {
    var im = SH_PIC.menu; if (!im) return;
    var B = SH_BOARD, s = B.w / im.width, p = E.W('R', B.u, B.h), g = E.SHOP && E.SHOP.g, n = g && g.mode === 'reg' ? g.st.menu : g ? shMenuN(g.lv) : SH_SAVE ? shMenus(shMode() === 'reg' ? RGS.pick : SH_SAVE.pick) : SH_MENU_LV4;   // 단골 모드는 그 단계 메뉴 수
    E.ctx.save(); E.ctx.translate(p.x, p.y); E.ctx.transform(1, E.SR - B.art, 0, 1, 0, 0); E.ctx.scale(s, s);
    E.ctx.imageSmoothingEnabled = true; E.ctx.imageSmoothingQuality = 'high'; E.ctx.drawImage(im, 0, 0);
    var kb = E.SR - B.art; shHit('board', [[p.x, p.y], [p.x + B.w, p.y + kb * B.w], [p.x, p.y + s * im.height], [p.x + B.w, p.y + kb * B.w + s * im.height]]);
    var iw = B.in[1][0] - B.in[0][0], ih = B.in[3][1] - B.in[0][1], rh = ih / (n + 1.2), fs = rh * 0.6;
    E.ctx.translate(B.in[0][0], B.in[0][1]); E.ctx.transform(1, B.art, 0, 1, 0, 0);
    E.ctx.fillStyle = '#f3efe2'; E.ctx.textBaseline = 'middle';
    E.ctx.textAlign = 'center'; E.ctx.font = '900 ' + (fs * 1.05).toFixed(1) + 'px WalsonSans, sans-serif'; E.ctx.fillText('MENU', iw / 2, rh * 0.75);
    E.ctx.textAlign = 'left'; E.ctx.font = '800 ' + fs.toFixed(1) + 'px WalsonSans, sans-serif';
    for (var k = 0; k < n; k++) {
      var y = rh * (1.6 + k), m = SH_MENU[k];
      shIcon(E.ctx, m.img, 8 + rh * 0.45, y, rh * 0.9);
      var room = iw - 14 - rh, tw = E.ctx.measureText(m.n).width;   // 긴 이름은 칠판 안에 들어가게 줄임
      if (tw > room) { E.ctx.save(); E.ctx.translate(10 + rh, y); E.ctx.scale(room / tw, room / tw); E.ctx.fillText(m.n, 0, 0); E.ctx.restore(); } else E.ctx.fillText(m.n, 10 + rh, y);
    }
    E.ctx.restore();
  }
  // ── 방 위 그림(render 끝 — 손님 말풍선·나르는 음료·점수·띠 글자) ──
  function shopTop() {
    if (!E.SHOP.pt) return;
    var g = E.SHOP.g, t = E.nowSec(), fever = !!(g && g.on && g.t < g.feverEnd);
    E.ctx.save();
    E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
    if (fever) {   // 피버 — 방에 노란빛 + 반짝이
      E.ctx.fillStyle = 'rgba(255,214,90,.14)'; E.ctx.fillRect(E.OX, E.OY, E.VW, E.VH);
      var tk = Math.floor(t * 4);
      E.ctx.fillStyle = '#e2b13c'; E.ctx.font = '700 8px WalsonSans, sans-serif';
      for (var k = 0; k < 8; k++) {
        E.ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 5 + k));
        E.ctx.fillText('✦', E.OX + ((k * 97 + tk * 53) % Math.max(1, Math.round(E.VW))), E.OY + 12 + ((k * 61 + tk * 29) % Math.max(1, Math.round(E.VH * 0.6))));
      }
      E.ctx.globalAlpha = 1;
    }
    shBell(t);
    if (E.SHOP.ed) shSpots();
    // 자리 손님 주문 말풍선은 보이는 방 너비를 셋으로 나눠 넓게(12/08 가르시아 "이모티콘 더 크게 · 말풍선이 가로로 거의 꽉 차게 ·
    //   손님이 오른쪽에 몰려 있어도 말풍선을 넓게 펴서") — 자리 차례(왼쪽 → 오른쪽)대로 한 칸씩, 꼬리는 그 손님 머리로. 줄 선 손님은 예전처럼 작게
    var colX = Math.max(E.OX, 0), colM = 4, colG = 4, colW = (Math.min(E.OX + E.VW, E.RW) - colX - 2 * colM - 2 * colG) / 3, rowB = 1e9;   // 칸이 방보다 넓으면(가로 화면 12/09) 방 폭 안에서만 셋으로
    E.SHOP.pt.slot.forEach(function (sp, k) { var oc = E.SHOP.slot[k], hy0 = oc && oc.box ? oc.box.y : E.P(sp.i, sp.j).y - E.DOG_VIS; rowB = Math.min(rowB, hy0 - 7); });
    if (E.host && E.host.box) rowB = Math.min(rowB, E.host.box.y - 3);   // 사장(우리 개)이 가려지지 않게 그 머리 위로
    var cpE = E.copter ? E.nowSec() - E.copter.t0 : -1, bFa = E.copter && cpE >= E.copter.P.M.jump.t0 && cpE < E.copter.P.M.land.t0 ? 1 : 1;   // 12/16 가르시아 "말풍선 옅어지는 것도 빼줘" — 옅게 하지 않음(예전 0.55)   // 꼬리콥터로 떠 있는 동안은 말풍선을 조금 옅게 — 나는 우리 개가 보이게
    var party = fever && g && g.party && !g.party.done, bkT = 1,   /* 12/16 가르시아 "말풍선 옅어지는 것도 빼줘" — 피버에도 또렷하게(예전 0.07) */ bkDt = E.SHOP.bkAt ? Math.min(0.1, t - E.SHOP.bkAt) : 0; E.SHOP.bkAt = t;   // 피버엔 말풍선을 확 옅게(감상 시간), 끝나면 다시 또렷하게 — 스르륵(12/09 가르시아 "줄이지 말고 투명도를 확 내려 — 감상 타임", 12/08엔 작게 했음)
    if (E.SHOP.bk == null) E.SHOP.bk = 1;
    E.SHOP.bk += (bkT - E.SHOP.bk) * Math.min(1, bkDt * 5); if (Math.abs(bkT - E.SHOP.bk) < 0.004) E.SHOP.bk = bkT;
    var bkS = E.SHOP.bk;
    var B = g && g.mode === 'reg' ? { t: t, fever: fever && !party, colX: colX, colM: colM, colG: colG, colW: colW, rowB: rowB, bFa: bFa, bkS: bkS, turn: rgTurn(), nAct: E.SHOP.slot.filter(function (c0) { return c0 && c0.st === 'slot' && c0.born >= 0 && c0.want.length; }).length } : null;   // 단골 모드 말풍선(rgBubble)
    // 누르면 받을 손님(12/09 가르시아 "3번으로") — 같은 메뉴를 기다리는 자리 손님이 둘 이상이면, 그 메뉴를 누를 때 받을 손님(가장 급한 손님 — shopServe와 같은 셈) 말풍선에 초록 굵은 테 + '먼저'
    var nextOf = {}, cntOf = {};
    if (g && g.on && !fever && !B) E.SHOP.slot.forEach(function (c0) {
      if (!c0 || c0.st !== 'slot' || c0.born < 0 || !c0.want.length) return;
      var w0 = c0.want[0], r0 = c0.pat - (g.t - c0.born); cntOf[w0] = (cntOf[w0] || 0) + 1;
      if (!nextOf[w0] || r0 < nextOf[w0].r) nextOf[w0] = { c: c0, r: r0 };
    });
    E.SHOP.dogs.slice().sort(function (a, b) { return E.P(a.i, a.j).y - E.P(b.i, b.j).y; }).forEach(function (c) {
      if (c.al <= 0 || !c.box) return;
      var hx = c.box.x + c.box.w / 2, hy = c.box.y;
      if (c.st === 'out') {   // 💛 받고 나감 · 💢 지쳐서 나감
        var a = t - c.outT; if (c.happy == null || a > 1.2) return;
        E.ctx.globalAlpha = c.al * (a < 0.9 ? 1 : (1.2 - a) / 0.3);
        if (!shSvg(E.ctx, c.happy ? 'heart' : 'angry', hx, hy - 10 - a * 6, 14)) { E.ctx.font = '12px ' + SH_EMOJI; E.ctx.fillText(c.happy ? '💛' : '💢', hx, hy - 6 - a * 6); }
        E.ctx.globalAlpha = 1; return;
      }
      if (c.rgk) { if (B) rgBubble(c, B); return; }   // 단골 모드 손님 — 이름표·글자 말풍선
      if (!c.want.length) return;
      var act = c.st === 'slot' && c.s >= 0, big = act, bf = E.K < 1.7 ? 1.3 : 1, es = 10 * bf, es2 = 8 * bf, pad = 2.5 * bf, gap = 1.5;   // 줄 선 손님 — 작게
      if (act) { pad = Math.max(4, colW * 0.06); gap = colW * 0.03; es = c.want.length > 1 ? (colW - 2 * pad - (c.want.length - 1) * gap) / (1 + 0.62 * (c.want.length - 1)) : Math.min(colW * 0.5, 46); es2 = c.want.length > 1 ? es * 0.62 : es; }
      var on = act && c.born >= 0 && g && g.on, ratio = on ? Math.max(0, Math.min(1, (c.pat - (g.t - c.born)) / c.max)) : 1, barH = on && !c.reg ? 3.5 : 0;
      if (act) barH = on && !c.reg ? Math.max(3.5, colW * 0.045) : 0;
      var sp = act ? Math.max(4, es * 0.16) : pad;   // 좌우 여백 — 그림 크기는 그대로, 말풍선만 그림에 맞게 좁게(12/09 가르시아 "아이콘 크기 좋은데 말풍선에 좌우 여백이 많아")
      var bw = act ? Math.min(colW, sp * 2 + es + (c.want.length - 1) * (es2 + gap)) : pad * 2 + es + (c.want.length - 1) * (es2 + gap), bh = es + pad * 2 + barH, pk = t - c.pop, sc = pk < 0.16 ? 0.6 + 0.4 * E.ease(pk / 0.16) : 1;
      var urgent = on && !c.reg && !fever && c.pat - (g.t - c.born) < 1500;
      var cx = hx + (urgent ? Math.sin(t * 40) * 0.7 : 0), by = hy - 3 + Math.sin(t * 3 + c.phase) * 0.8;   // by = 꼬리 끝
      E.ctx.save();
      E.ctx.globalAlpha = c.al * (act ? 1 : 0.62) * bFa * bkS;
      var x0, y0, tx = 0, ty = 0;
      if (act) {   // 넓은 칸 — 칸 가운데를 기준으로 커지고, 꼬리는 손님 머리(tx, ty)로
        var mx = colX + colM + c.s * (colW + colG) + colW / 2 + (urgent ? Math.sin(t * 40) * 0.9 : 0), my = Math.max(rowB, E.OY + 6 + bh) + Math.sin(t * 3 + c.phase) * 0.6;
        my = Math.min(my, hy - 4); E.ctx.translate(mx, my); E.ctx.scale(sc, sc); x0 = -bw / 2; y0 = -bh; tx = (hx - mx) / sc; ty = (hy - 2 - my) / sc;
      } else { E.ctx.translate(cx, by); E.ctx.scale(sc, sc); x0 = -bw / 2; y0 = -5 - bh; }
      var first = act && cntOf[c.want[0]] > 1 && nextOf[c.want[0]].c === c;
      E.ctx.fillStyle = '#fffdf8'; E.ctx.strokeStyle = first ? '#2f7d55' : urgent ? '#b0453b' : '#2d2620'; E.ctx.lineWidth = first ? 3 : act ? 1.4 : 0.8;
      if (act) {   // 꼬리(테두리 먼저 — 말풍선 몸이 그 위를 덮음)
        var bx = Math.max(x0 + 8, Math.min(x0 + bw - 8, tx * 0.5)), tw = Math.min(7, bw / 6);
        E.ctx.beginPath(); E.ctx.moveTo(bx - tw, y0 + bh - 1); E.ctx.lineTo(tx, Math.max(ty, y0 + bh + 3)); E.ctx.lineTo(bx + tw, y0 + bh - 1); E.ctx.closePath(); E.ctx.fill(); E.ctx.stroke();
        shRR(E.ctx, x0, y0, bw, bh, 8); E.ctx.fill(); E.ctx.stroke();
        E.ctx.beginPath(); E.ctx.moveTo(bx - tw + 1.2, y0 + bh - 1); E.ctx.lineTo(bx + tw - 1.2, y0 + bh - 1); E.ctx.lineTo(bx, y0 + bh + 2); E.ctx.closePath(); E.ctx.fill();   // 이음매 가리기
      } else {
        shRR(E.ctx, x0, y0, bw, bh, 4); E.ctx.fill();
        E.ctx.beginPath(); E.ctx.moveTo(-3, y0 + bh - 0.5); E.ctx.lineTo(0, 0); E.ctx.lineTo(3, y0 + bh - 0.5); E.ctx.closePath(); E.ctx.fill();
      }
      var ex = act ? -((es + (c.want.length - 1) * (es2 + gap)) / 2) + es / 2 : x0 + pad + es / 2;
      c.want.forEach(function (w, n) {
        var sz = n ? es2 : es;
        if (n) ex += (n === 1 ? es / 2 : es2 / 2) + gap + es2 / 2;
        E.ctx.globalAlpha = c.al * (act ? 1 : 0.62) * (n ? 0.5 : 1) * bFa * bkS;
        if (!shIcon(E.ctx, SH_MENU[w].img, ex, y0 + pad + es / 2, sz + 2)) { E.ctx.font = sz + 'px ' + SH_EMOJI; E.ctx.fillText(SH_MENU[w].e, ex, y0 + pad + es / 2 + 0.5); }
        if (n === 1 && act) {   // '다음' 꼬리표 — 두 번째 메뉴 위(12/13 가르시아 "두 번째 메뉴에 다음 표시")
          E.ctx.save(); E.ctx.globalAlpha = c.al * bFa * bkS;
          var nf = Math.max(9, Math.round(es2 * 0.34)); E.ctx.font = '900 ' + nf + 'px WalsonSans, sans-serif'; E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
          var nw2 = E.ctx.measureText('다음').width + 8, nh = nf + 4, ny = y0 + pad + es / 2 - es2 / 2 - 1;
          E.ctx.fillStyle = '#8a7a6a'; shRR(E.ctx, ex - nw2 / 2, ny - nh / 2, nw2, nh, nh / 2); E.ctx.fill();
          E.ctx.fillStyle = '#fff'; E.ctx.fillText('다음', ex, ny + 0.5); E.ctx.restore();
        }
      });
      if (first) {   // '먼저' 꼬리표 — 말풍선 왼쪽 위
        E.ctx.globalAlpha = c.al * bFa; E.ctx.font = '900 9px WalsonSans, sans-serif'; E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
        var fw2 = E.ctx.measureText('먼저').width + 8; E.ctx.fillStyle = '#2f7d55'; shRR(E.ctx, x0 - 2, y0 - 7, fw2, 12, 6); E.ctx.fill();
        E.ctx.fillStyle = '#fff'; E.ctx.fillText('먼저', x0 - 2 + fw2 / 2, y0 - 0.7);
      }
      if (barH) {   // 남은 기다림 — 말풍선 안 아래 줄
        E.ctx.globalAlpha = bFa * bkS;
        var bry = y0 + pad + es + 1.2, bH = act ? barH - 1.5 : 2, bI = act ? sp : 3;
        E.ctx.fillStyle = '#eadfce'; E.ctx.fillRect(x0 + bI, bry, bw - 2 * bI, bH);
        E.ctx.fillStyle = ratio > 0.6 ? '#2f7d55' : ratio > 0.3 ? '#c99a2e' : '#b0453b'; E.ctx.fillRect(x0 + bI, bry, (bw - 2 * bI) * ratio, bH);
      }
      E.ctx.restore();
      if (c.sp) {   // 특별 손님 이름표(줄에서도)
        var sd = SH_SP[c.sp]; E.ctx.save(); E.ctx.globalAlpha = c.al; E.ctx.font = '900 8px WalsonSans, sans-serif'; E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
        var tw2 = E.ctx.measureText(sd.tag).width + 8, ty2 = c.box.y + c.box.h + 5;
        E.ctx.fillStyle = sd.col; shRR(E.ctx, hx - tw2 / 2, ty2 - 5.5, tw2, 11, 5.5); E.ctx.fill(); E.ctx.fillStyle = '#fff'; E.ctx.fillText(sd.tag, hx, ty2 + 0.3); E.ctx.restore();
      }
      if (c.reg) {   // 단골 — 노트북
        E.ctx.globalAlpha = c.al;
        if (!shIcon(E.ctx, 'laptop', c.box.x + c.box.w + 3, c.box.y + c.box.h * 0.62, 13) && !shSvg(E.ctx, 'laptop', c.box.x + c.box.w + 3, c.box.y + c.box.h * 0.62, 13)) { E.ctx.font = '10px ' + SH_EMOJI; E.ctx.fillText('💻', c.box.x + c.box.w + 2, c.box.y + c.box.h * 0.62); }
        E.ctx.fillStyle = '#6e6054'; E.ctx.font = '800 8px WalsonSans, sans-serif'; E.ctx.fillText('리필', hx, by + 6);
        E.ctx.globalAlpha = 1;
      }
    });
    var fs = g && g.feverSay;   // 피버 — 우리 개가 나에게 "잠깐 쉬어"(나는 우리 개를 따라감, 피버 끝나면 사라짐)
    if (fs && fever && E.host && E.host.box) {
      var fa = Math.min(1, (t - fs.t0) / 0.18);
      E.ctx.save(); E.ctx.font = '900 11px WalsonSans, sans-serif'; E.ctx.textAlign = 'center'; E.ctx.textBaseline = 'middle';
      var ftw = E.ctx.measureText(fs.txt).width + 16, fh = 20, fx = Math.max(E.OX + ftw / 2 + 3, Math.min(E.OX + E.VW - ftw / 2 - 3, E.host.box.x + E.host.box.w / 2)), fy = Math.max(E.OY + fh + 4, E.host.box.y - 6);
      var fsc = (fa < 1 ? 0.6 + 0.4 * E.ease(fa) : 1) * (1 + Math.sin(t * 5) * 0.02);
      E.ctx.translate(fx, fy); E.ctx.scale(fsc, fsc); E.ctx.globalAlpha = fa;
      var hxl = Math.max(-ftw / 2 + 8, Math.min(ftw / 2 - 8, E.host.box.x + E.host.box.w / 2 - fx));
      E.ctx.fillStyle = '#fff6d6'; E.ctx.strokeStyle = '#c99a2e'; E.ctx.lineWidth = 1.4;
      E.ctx.beginPath(); E.ctx.moveTo(hxl - 4, -1); E.ctx.lineTo(hxl, 5); E.ctx.lineTo(hxl + 4, -1); E.ctx.closePath(); E.ctx.fill(); E.ctx.stroke();
      shRR(E.ctx, -ftw / 2, -fh, ftw, fh, 10); E.ctx.fill(); E.ctx.stroke();
      E.ctx.beginPath(); E.ctx.moveTo(hxl - 3, -1.5); E.ctx.lineTo(hxl + 3, -1.5); E.ctx.lineTo(hxl, 2); E.ctx.closePath(); E.ctx.fill();
      E.ctx.fillStyle = '#5a3d12'; E.ctx.fillText(fs.txt, 0, -fh / 2 + 0.5);
      E.ctx.restore();
    }
    E.SHOP.flies = E.SHOP.flies.filter(function (f) {   // 나르는 음료
      var k = (t - f.t) / 0.28; if (k >= 1) return false;
      var hc = shHeadOf(f.c), x = f.x0 + (hc.x - f.x0) * k, y = f.y0 + (hc.y - 8 - f.y0) * k - Math.sin(Math.PI * k) * 18;
      if (!shIcon(E.ctx, f.img, x, y, 14)) { E.ctx.font = '12px ' + SH_EMOJI; E.ctx.fillText(f.e, x, y); }
      return true;
    });
    E.SHOP.pops = E.SHOP.pops.filter(function (p) {   // 떠오르는 글자
      var k = (t - p.t) / 0.9; if (k >= 1) return false;
      E.ctx.globalAlpha = 1 - k; E.ctx.font = '900 ' + (p.big ? 12 : 11) + 'px WalsonSans, sans-serif';
      E.ctx.lineWidth = 2.5; E.ctx.strokeStyle = '#ffffff'; E.ctx.lineJoin = 'round'; E.ctx.strokeText(p.txt, p.x, p.y - k * 14);
      E.ctx.fillStyle = p.col; E.ctx.fillText(p.txt, p.x, p.y - k * 14);
      return true;
    });
    E.ctx.globalAlpha = 1;
    var bn = E.SHOP.ban;
    if (bn && t - bn.t < 1.3) {   // 띠 글자 — 화면 위쪽(12/08 가르시아 "띠 위로 옮기고": 가운데쯤이면 피버 때 날아오르는 우리 개를 가렸다)
      var bk = (t - bn.t) / 1.3, bs = bk < 0.12 ? 0.6 + 0.4 * (bk / 0.12) : 1;
      E.ctx.save(); E.ctx.translate(E.OX + E.VW / 2, E.OY + E.VH * SH_BAN_Y); E.ctx.scale(bs, bs); E.ctx.globalAlpha = bk > 0.8 ? (1 - bk) / 0.2 : 1;
      E.ctx.font = '900 16px WalsonSans, sans-serif';
      var tw = E.ctx.measureText(bn.txt).width + 28;
      E.ctx.fillStyle = bn.gold ? '#c99a2e' : '#a3466a'; shRR(E.ctx, -tw / 2, -14, tw, 28, 14); E.ctx.fill();
      E.ctx.fillStyle = '#ffffff'; E.ctx.fillText(bn.txt, 0, 1);
      E.ctx.restore();
    }
    E.ctx.restore();
    if (E.SHOP.flash && t - E.SHOP.flash < 0.45) { E.ctx.save(); E.ctx.globalAlpha = 0.85 * (1 - (t - E.SHOP.flash) / 0.45); E.ctx.fillStyle = '#fff'; E.ctx.fillRect(E.OX, E.OY, E.VW, E.VH); E.ctx.restore(); }   // 단체 사진 번쩍
    if (g && g.on && E.canvas === E.SHOP.cv) {   // 결과 카드 한 장 · 짤 장면
      if (g.party && g.party.photoAt && g.t >= g.party.photoAt) rgPartyPhoto(g);
      else if (g.shotAt && g.t >= g.shotAt) { g.shotAt = 0; g.shotLock = true; shSnap(g); }
      else if (!g.shotLock && ((g.combo >= 3 && g.t - g.shotT > 3000) || (!g.shot && g.t > 10000))) { g.shotT = g.t; shSnap(g); }
    }
  }
  function shSnap(g) { var c = document.createElement('canvas'); c.width = E.canvas.width; c.height = E.canvas.height; c.getContext('2d').drawImage(E.canvas, 0, 0); g.shot = c; }
  // ── 화면(위 시계·점수 · 덮개 · 단추 셋 · 결과) ──
  var shHudLast = '';
  function shHud() {
    var g = E.SHOP.g, tEl = E.$('sh-time'); if (!tEl) return;
    var reg = g ? g.mode === 'reg' : shMode() === 'reg', rst = reg && !g ? RG.stage(RGS.pick, RGS.ease) : null;   // 단골 모드 — 시계 대신 남은 손님, 콤보 대신 기억 연속
    var fever = !!(g && g.on && g.t < g.feverEnd), left = reg ? (g ? rgLeft(g) : rst.visits) : g ? Math.max(0, g.len - g.t) : shLen(SH_SAVE.pick);
    var fA = g ? g.feverAt : reg ? rst.fever : 1, fg = !g ? 0 : fever ? (g.feverEnd - g.t) / (g.feverLen || SH_FEVER_MS) : g.ready ? 1 : fA ? (g.charge || 0) / fA : 0;
    var key = (reg ? 'r' + left + '|' + fA : Math.ceil(left / 1000)) + '|' + (g ? g.score + '|' + (reg ? g.mcombo : g.combo) : '') + '|' + Math.round(fg * 50) + '|' + fever;
    if (key === shHudLast) return; shHudLast = key;
    if (reg) { tEl.innerHTML = shSvgH('paw', 16) + ' ' + left; tEl.classList.remove('low'); tEl.setAttribute('aria-label', '남은 손님 ' + left + '마리'); }
    else { tEl.innerHTML = shSvgH('timer', 16) + ' ' + Math.ceil(left / 1000); tEl.classList.toggle('low', !!g && g.on && left < 5000); tEl.removeAttribute('aria-label'); }
    var ga = E.$('sh-gauge'); if (ga) ga.style.visibility = reg && !fA ? 'hidden' : '';   // 단골 파티가 없는 단계는 게이지를 숨김
    E.$('sh-combo').textContent = reg ? (g && g.mcombo >= 2 ? '기억 ' + g.mcombo + '연속' : '') : g && g.combo >= 2 ? g.combo + ' 콤보' : '';
    E.$('sh-score').textContent = (g ? g.score : 0) + '점';
    E.$('sh-fill').style.width = Math.round(fg * 100) + '%';
  }
  function shStarN(lv) { var S = shMode() === 'reg' ? RGS : SH_SAVE, m = S.stars && S.stars[lv] | 0; return (m & 1) + (m >> 1 & 1) + (m >> 2 & 1); }
  function shStarRule(lv) { return shMode() === 'reg' ? RG.starRules(lv) : ['통과', '놓친 손님 0', shSpOf(lv).length ? '특별 손님 다 받기' : '콤보 ' + shComboStar(lv)]; }
  // 시작 단추 글씨는 고른 단계대로 'N단계 시작'(12/11 가르시아 "스테이지를 고를 때 몇 단계 시작 글씨 버튼도 바뀌게") — 못 깬 판에서 같은 단계면 '한 판 더'
  function shGoLabel() {
    var go = E.$('sx-go'); if (!go || go.disabled) return;
    var g = E.SHOP.coverG || null, reg = g ? g.mode === 'reg' : shMode() === 'reg', S = reg ? RGS : SH_SAVE;
    go.textContent = g && !g.clear && S.pick === g.lv ? '한 판 더' : S.pick + '단계 시작';
  }
  function shLvRow() {
    shGoLabel();
    var row = E.$('sx-lv'), reg = shMode() === 'reg', S = reg ? RGS : SH_SAVE; row.innerHTML = '';   // 단골 모드는 단계·별을 따로(RGS)
    if (S.lv > 1) for (var i = 1; i <= S.lv; i++) (function (n) {
      var pro = n >= SH_PRO_LV, b = E.el('button', (n === S.pick ? 'on' : '') + (pro ? ' pro' : ''), String(n)), sn = shStarN(n); b.type = 'button'; b.setAttribute('aria-label', n + '단계' + (pro ? ' · 고수' : '') + (sn ? ' · 별 ' + sn + '개' : ''));
      var ss = E.el('small', null, '★★★'.slice(0, sn) + '☆☆☆'.slice(sn)); if (!sn) ss.classList.add('no'); b.appendChild(ss);
      b.addEventListener('click', function () { S.pick = n; if (reg) RG.store(RGS); else shStore(); shLvRow(); shHud(); });
      row.appendChild(b);
    })(i);
    if (reg) E.$('sx-goal').textContent = rgGoalText();
    else {
      var df = shDiff(SH_SAVE.pick);
      // 12/09 둘째 가르시아 "옆으로 넘기는 건 단계 버튼 얘기였어 — 별은 돌려주고, 단계 설명 글씨는 줄여 · 폰에서 잘림": 단계 버튼은 한 줄 가로 스크롤, 별 조건은 다시 한 줄 글로
      var gl = [(E.SHOP.g && E.SHOP.g.over ? '다음 판 · ' : '') + SH_SAVE.pick + '단계' + (SH_SAVE.pick >= SH_PRO_LV ? ' 고수' : '') + ' · ' + df.goal + '잔 · 놓친 손님 ' + shLostOk(SH_SAVE.pick) + '마리까지' + (SH_SAVE.best[SH_SAVE.pick] ? ' · 최고 ' + SH_SAVE.best[SH_SAVE.pick] + '점' : '')];
      if (SH_SAVE.pick === SH_MENU_LV4) gl.push('아이스 아메리카노 추가');
      if (SH_SAVE.pick >= SH_SHUF_LV) gl.push('메뉴 단추 자리가 가끔 바뀌어요');   // 12/08 가르시아 "새 메뉴라고 하지 말고 줄바꿈"
      gl.push(shStarRule(SH_SAVE.pick).map(function (r, k) { return '★'.repeat(k + 1) + ' ' + r; }).join(' · '));
      E.$('sx-goal').textContent = gl.join('\n');
    }
    var onB = row.querySelector('button.on'); requestAnimationFrame(function () { if (onB) { if (E.SHOP.lvShow) E.SHOP.lvShow([].indexOf.call(row.children, onB)); else row.scrollLeft = Math.max(0, onB.offsetLeft - row.offsetLeft - (row.clientWidth - onB.offsetWidth) / 2); } if (E.SHOP.lvArrows) E.SHOP.lvArrows(); });
    E.$('sh-lv').textContent = (reg ? '단골 ' : '') + S.pick + '단계';
    shBtnsLv(S.pick);
    if (E.$('sx-p').dataset.ic) { if (reg) rgCoverBody(); else shCoverIcons(); }
  }
  function shCoverIcons() {   // 처음 카드 — 고른 단계의 메뉴 그림 + 한 줄(12/08 가르시아 "그림으로 바꿔줘")
    var sp = E.$('sx-p'), row = E.el('span', 'sx-ic'); sp.textContent = '';
    for (var k = 0; k < shMenuN(SH_SAVE.pick); k++) { var im = new Image(); im.alt = ''; im.src = 'icons/soft/shop/' + SH_MENU[k].img + '.webp'; row.appendChild(im); }
    sp.appendChild(row); sp.appendChild(document.createTextNode('손님 머리 위 주문과 같은 단추를 누르세요'));
    if (SH_VS) {   // 친구 개 손님 예고(12/16)
      var fb = E.el('div', 'sx-new sx-fr'), ff = E.el('span', 'sx-nf'); ff.appendChild(shFace(SH_VS.b, 52));
      var ft = E.el('span', 'sx-nt'); ft.appendChild(E.el('small', null, '오늘의 특별 손님')); ft.appendChild(E.el('b', null, SH_VS.n + '네 사장님')); ft.appendChild(E.el('span', null, '"여기 커피 맛집이라던데요?"'));
      if (SH_VS.l && SH_VS.s) ft.appendChild(E.el('span', 'sx-frs', SH_VS.n + '네는 ' + SH_VS.l + '단계 ' + SH_VS.s + '점'));
      fb.style.borderColor = SH_SP.friend.col; fb.appendChild(ff); fb.appendChild(ft); sp.appendChild(fb);
    }
    var ng = shNewGuest(SH_SAVE.pick);
    if (ng) {   // 그 단계에 처음 오는 손님 — 영업 시작 전 소개(한 번)
      var d = SH_SP[ng], nb = E.el('div', 'sx-new'), nf = E.el('span', 'sx-nf'); nf.appendChild(shFace(d.b, 52));
      var nt = E.el('span', 'sx-nt'); nt.appendChild(E.el('small', null, '오늘 처음 오는 손님!')); nt.appendChild(E.el('b', null, d.name)); nt.appendChild(E.el('span', null, d.line));
      nb.style.borderColor = d.col; nb.appendChild(nf); nb.appendChild(nt); sp.appendChild(nb);
    }
  }
  function shGrowlFace(b, sz) {   // 12/14 놓친 손님 얼굴은 으르렁 얼굴 — 몸 자세 판 으르렁 컷 머리(부착 자리 표 dog-anchor-data.js '견종/growl'), 없으면 앉은 그림 얼굴
    var A = window.WALSON_ANCHORS && window.WALSON_ANCHORS[b + '/growl'];
    if (!A) return shFace(b, sz);
    var c = shFace(b, sz), im = new Image();
    im.onload = function () {
      var w0 = im.naturalWidth, h0 = im.naturalHeight, x = c.getContext('2d');
      var side = Math.min(w0, h0, A.hw * w0 * 1.15), cx = (A.fx != null ? A.fx : A.hx) * w0, cy = A.hy * h0 + side * 0.46;
      x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = true;
      x.drawImage(im, Math.max(0, Math.min(w0 - side, cx - side / 2)), Math.max(0, Math.min(h0 - side, cy - side / 2)), side, side, 0, 0, c.width, c.height);
    };
    im.src = 'icons/soft/' + b + '/pose9/growl.webp?v=' + ((E.AZ && E.AZ.DEX_V) || 1);
    return c;
  }
  function shFace(b, sz) {   // 손님 얼굴 동그라미(견종 그림 머리 쪽을 잘라) — 놓친 손님(12/09)
    var c = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = Math.round(sz * k); c.style.width = c.style.height = sz + 'px';
    var src = E.dogSrc[b] && E.dogSrc[b].im, hd = E.heads[b];
    if (!src) { shWant(b); var tries = 0, iv = setInterval(function () { if (++tries > 40 || !c.isConnected && tries > 2) { clearInterval(iv); return; } if (E.dogSrc[b]) { clearInterval(iv); var c2 = shFace(b, sz); c.getContext('2d').drawImage(c2, 0, 0); } }, 250); return c; }   // 그림을 아직 읽는 중이면 다 읽은 뒤 그림
    var w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, x = c.getContext('2d');
    var side = Math.min(w0, h0, (hd ? hd.hw : 0.7) * w0 * 1.15), cx = (hd ? hd.hx : 0.5) * w0, cy = (hd ? hd.hy : 0.05) * h0 + side * 0.46;
    x.imageSmoothingEnabled = !E.dogSrc[b].px;
    x.drawImage(src, Math.max(0, Math.min(w0 - side, cx - side / 2)), Math.max(0, Math.min(h0 - side, cy - side / 2)), side, side, 0, 0, c.width, c.height);
    return c;
  }
  function shEndRow(box, ok, ic, lb, n, of, unit, frac) {   // 영업 종료 판 목표 한 줄(✓·✗ + 막대) — 러시·단골이 같이 씀
    var r = E.el('div', 'sx-row ' + (ok ? 'ok' : 'no'));
    var ck = E.el('span', 'sx-ck'); ck.innerHTML = ok ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>';
    ck.setAttribute('aria-label', ok ? '달성' : '못 함'); r.appendChild(ck);
    var lbe = E.el('span', 'sx-lb'); lbe.innerHTML = shSvgH(ic, 17) + ' ' + lb; r.appendChild(lbe);
    var v = E.el('span', 'sx-v'); v.appendChild(E.el('b', null, String(n))); v.appendChild(E.el('small', null, ' / ' + of + unit)); r.appendChild(v);
    var br = E.el('i', 'sx-bar'), f = E.el('i', null); f.style.width = Math.max(0, Math.min(1, frac)) * 100 + '%'; br.appendChild(f); r.appendChild(br);
    box.appendChild(r);
  }
  function shEndBody(g) {   // 영업 종료 판 — 단계 목표 두 줄(✓·✗ + 막대) · 놓친 손님 얼굴(12/09 가르시아 "지표를 문장으로만 알려 주니 모르겠어")
    var box = E.el('div', 'sx-end');
    var vd = E.el('div', 'sx-vd ' + (g.clear ? 'ok' : 'no')); vd.innerHTML = g.clear ? '통과! ' + shSvgH('party', 20) : '아쉬워요! 다음 판은 조금 느긋하게 할게요'; box.appendChild(vd);
    var st = E.el('div', 'sx-stars'), rl = shStarRule(g.lv);
    (g.stars || []).forEach(function (on, k) { var it = E.el('span', on ? 'on' : ''); it.appendChild(E.el('b', null, '★')); it.appendChild(E.el('small', null, rl[k])); st.appendChild(it); });
    st.setAttribute('aria-label', '별 ' + (g.stars || []).filter(Boolean).length + '개'); box.appendChild(st);
    // 통과하면 목표 막대·제목 없이 한 줄(12/18 가르시아 "이거 정리가 필요해 보여 너무 많아") — 못 깼을 때만 무엇이 모자랐는지 막대로
    if (g.clear) box.appendChild(E.el('div', 'sx-sum', g.served + '잔 · 놓친 손님 ' + g.lost + '마리'));
    else {
      box.appendChild(E.el('div', 'sx-gh', g.lv + '단계 목표'));
      shEndRow(box, g.served >= g.goal, 'cup', '내린 잔', g.served, g.goal, '잔 이상', g.served / g.goal);
      shEndRow(box, g.lost <= shLostOk(g.lv), 'angry', '놓친 손님', g.lost, shLostOk(g.lv), '마리까지', g.lost / Math.max(1, shLostOk(g.lv) + 1));
    }
    var L = g.lostDogs || [], fs = E.el('div', 'sx-faces');
    if (!L.length && !g.clear) { var nn = E.el('span', 'sx-none'); nn.innerHTML = '놓친 손님 없음 ' + shSvgH('paw', 18); fs.appendChild(nn); }
    L.slice(0, 8).forEach(function (d) {
      var it = E.el('span', 'sx-face'), dz = E.AZ.byId(E.AZ.DOGS, d.b);
      it.title = (dz ? dz.breed : '손님') + ' — 기다리다 갔어요'; it.setAttribute('aria-label', it.title);
      it.appendChild(shGrowlFace(d.b, 40));   // 12/14 으르렁 얼굴
      var m = SH_MENU[d.want[0]]; if (m) { var im = new Image(); im.alt = ''; im.className = 'sx-want'; im.src = 'icons/soft/shop/' + m.img + '.webp'; it.appendChild(im); }
      fs.appendChild(it);
    });
    if (L.length > 8) fs.appendChild(E.el('span', 'sx-more', '+' + (L.length - 8)));
    if (fs.firstChild) box.appendChild(fs);
    box.appendChild(E.el('div', 'sx-sm', g.score + '점 · 최고 콤보 ' + (g.maxCombo || 0)));
    if (SH_VS && g.fr) box.appendChild(shFriendEnd(g));
    return box;
  }
  // 처음 온 사람(12/13 가르시아 "첫 판 간소화") — 한 판도 끝낸 적이 없으면 처음 카드에 모드 탭·단계 줄·더보기를 숨기고 [1단계 시작]만.
  //   한 판을 마치면(러시·단골 어느 쪽이든) 다음부터 다 보임. ?mode=reg로 단골을 골라 온 사람은 처음부터 다 보임.
  function shFirst() { return !(SH_SAVE && SH_SAVE.plays > 0) && !(RGS && RGS.plays > 0) && !/[?&]mode=reg\b/.test(location.search); }
  // 짤 앞으로(12/13 가르시아 "짤 앞으로") — 영업 종료 창 통과·별 바로 아래에 짤 미리보기 + [짤 보내기](휴대폰은 공유 창, PC는 저장).
  //   짤은 끝나고 1.5초 뒤 만들어지니, 창이 먼저 뜨면 '만드는 중'으로 두었다가 다 되면 채운다(shGif → shShareFill)
  // 나가는 곳(12/13 "아지트완 독립") — 왈슨 안 다른 화면에서 왔으면 그 화면으로, 아니면 아지트로
  var SH_BACK = (function () {
    var r = document.referrer || '';
    try { if (/\/cafe\/(index\.html)?(\?|#|$)/.test(new URL(r).pathname + '?')) r = sessionStorage.getItem('walson_cafe_back') || ''; } catch (e) { /* 그대로 */ }   // walson/cafe 주소로 왔으면 그 앞 화면
    try { var u = new URL(r); if (u.origin === location.origin && !/[?&]shop=cafe\b/.test(u.search) && !/(^|\/)(azit\.html|cafe\.html|cafe\/(index\.html)?)$/.test(u.pathname)) return u.pathname + u.search + u.hash; } catch (e) { /* 바로 연 주소 */ }
    return '';
  })();
  function shFriendEnd(g) {   // 친구 개 손님 결과 — 받았으면 [우리 개 답장 보내기] · 놓쳤으면 [다시 초대하기]
    var ok = g.fr === 'ok', fb = E.el('div', 'sx-new sx-fr ' + (ok ? 'ok' : 'no')), ff = E.el('span', 'sx-nf');
    ff.appendChild(ok ? shFace(SH_VS.b, 48) : shGrowlFace(SH_VS.b, 48));
    var ft = E.el('span', 'sx-nt');
    ft.appendChild(E.el('span', null, ok ? shGa(SH_VS.n) + ' "역시 소문대로네" 하고 꼬리 치며 갔어요.' : shGa(SH_VS.n) + ' 기다리다 그냥 갔어요. 다음엔 꼭 받아 줘요.'));
    if (SH_VS.l === g.lv && SH_VS.s) ft.appendChild(E.el('span', 'sx-frs', SH_VS.n + '네 ' + SH_VS.s + '점 · 우리 ' + g.score + '점' + (g.score > SH_VS.s ? ' — 이겼어요!' : g.score === SH_VS.s ? ' — 비겼어요' : '')));
    var bt = E.el('button', 'sx-frbtn', ok ? '우리 개 답장 보내기' : '다시 초대하기'); bt.type = 'button';
    bt.addEventListener('click', function () { shInvite(g); });
    ft.appendChild(bt); fb.style.borderColor = SH_SP.friend.col; fb.appendChild(ff); fb.appendChild(ft);
    return fb;
  }
  function shMyBreed() {   // 링크에 실을 우리 견종 — 카툰 견종이 아니면(사진 캐릭터 등) 프로필 견종, 없으면 치와와
    var id = E.myDogId(); if (SH_BREEDS.indexOf(id) >= 0) return id;
    try { var st = E.AZ.loadState(), d = st && E.AZ.liveDog ? E.AZ.liveDog(st.dog) : null; if (SH_BREEDS.indexOf(d) >= 0) return d; } catch (e) { /* 아래로 */ }
    try { var p = window.WalsonStore && WalsonStore.profile(), b = p && p.breed && E.AZ.dogFromBreed(p.breed); if (SH_BREEDS.indexOf(b) >= 0) return b; } catch (e) { /* 아래로 */ }
    return 'chihuahua';
  }
  function shLink(g) {   // 받은 사람 카톡엔 멍카페 미리보기(s/cafe) → 열면 우리 개가 그 사람 가게 손님으로
    var C = window.WALSON_CONFIG || {}; if (!C.appUrl) return '';
    var q = 'vsd=' + shMyBreed() + '&vsn=' + encodeURIComponent((E.myName || '').slice(0, 8));
    if (g && g.mode !== 'reg') q += '&vsl=' + g.lv + '&vss=' + g.score;
    return C.appUrl + '/s/cafe/?' + q;
  }
  function shGa(n) { var c = n.charCodeAt(n.length - 1); return n + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이가' : '가'); }   // 받침 있는 이름은 ○○이가
  function shBoss() { return E.myName || '우리'; }   // 이름 없으면 '우리 멍카페'·'우리 사장님'
  function shInvite(g) {   // 글만 보내기(짤 없이) — 휴대폰은 공유 창, PC는 복사
    var txt = (E.myName ? E.myName + '네' : '우리') + ' 멍카페 ' + g.lv + '단계 ' + g.score + '점.\n너네 강아지 손님으로 와 줄래? 이름표 달아 둘게.\n' + shLink(g);
    var D = window.WalsonDevice;
    if (window.WalsonSave && WalsonSave.isMobile() && D && D.canShare && D.canShare()) D.share({ text: txt }).catch(function () {});
    else (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { E.toast('초대 글을 복사했어요 — 카톡에 붙여 넣어요'); }, function () { prompt('이 글을 복사해 보내요', txt); });
    try { if (window.WalsonTrack) WalsonTrack.send('share', { what: 'cafe_invite', how: WalsonSave.isMobile() ? 'share' : 'copy' }); } catch (e) { /* 통계 실패는 그냥 */ }
  }
  // 12/22 가르시아 "멍카페에서 지워야 할 기능이 짤 생성 — 너무 렉이 심해": 판이 끝난 직후 가게 장면을 720×900으로 수십 장 다시 그려 GIF로 묶느라
  //   영업 종료 창·미식 평이 뜨는 동안 휴대폰이 버벅였다 → 짤은 만들지 않고 그 자리에 결과 카드(이미 만드는 한 장)를 보여 주고 보냄. 되살리려면 true(shGif 코드는 그대로)
  var SH_GIF = false;
  function shShareLabel() { var m = window.WalsonSave && WalsonSave.isMobile() && !(WalsonSave.inApp && WalsonSave.inApp()); return SH_GIF ? (m ? '짤 보내기' : '짤 저장') : (m ? '카드 보내기' : '카드 저장'); }
  function shShareSend(g, what) {
    var b = what === 'card' ? null : g && g.gifBlob; if (what === 'card' ? !(g && g.card) : !b) return;
    var txt = shBoss() + ' 사장님 오늘 커피 ' + (g ? g.served : 0) + '잔 뽑았어요. 나는 산책 줄만 잡았어요.\n너네 강아지도 손님으로 와 줄래?\n' + shLink(g);   // 12/16 밈 문구 + 도전 링크(받은 사람 가게에 우리 개가 손님으로)
    if (what === 'card') WalsonSave.canvas(g.card, 'walson-cafe.png', txt); else WalsonSave.blob(b, 'walson-cafe.gif', txt);
    try { if (window.WalsonTrack) WalsonTrack.send('share', { what: what === 'card' ? 'cafe_card' : 'cafe_gif', how: WalsonSave.isMobile() ? 'share' : 'save' }); } catch (e) { /* 통계 실패는 그냥 */ }
  }
  function shShareBox(g) {
    var box = E.el('div', 'sx-share'); box.id = 'sx-share';
    var pic = E.el('div', 'sx-sh-pic'); box.appendChild(pic);
    var bt = E.el('button', 'sx-sh-go'); bt.type = 'button'; bt.id = 'sx-sh-go'; bt.textContent = shShareLabel(); box.appendChild(bt);
    bt.addEventListener('click', function () { shShareSend(E.SHOP.g, SH_GIF ? 'gif' : 'card'); });
    shShareFill(g, box); return box;
  }
  // 처음 온 사람 → 왈슨 소개(12/18 가르시아 "멍카페 한 판 하고 왈슨으로 들어오는 경로 · 산책 소개 후 별 만드는 루트로"):
  //   우리 개 이름이 아직 없는 휴대폰만 영업 종료 창 짤 아래 한 줄 → welcome.html(산책 소개 세 장 → 첫 별 화면). 유입 코드는 그대로 넘김
  function shJoin() {
    try { var p = window.WalsonStore && WalsonStore.profile(); if (p && p.name) return null; } catch (e) { return null; }
    var m = location.search.match(/[?&](?:from|utm_source)=([\w-]+)/), a = E.el('a', 'sx-join');
    a.href = 'welcome.html?from=' + (m ? m[1] : 'cafe'); a.innerHTML = '<span>우리 강아지로 왈슨 시작하기</span><b>›</b>';
    a.addEventListener('click', function () { try { if (window.WalsonTrack) WalsonTrack.send('game', { act: 'join', mode: (E.SHOP.g && E.SHOP.g.mode) || 'rush' }); } catch (e) { /* 그대로 */ } });
    return a;
  }
  function shShareFill(g, box) {
    box = box || E.$('sx-share'); if (!box || !g) return;
    var pic = box.querySelector('.sx-sh-pic'), bt = box.querySelector('.sx-sh-go');
    if (!SH_GIF) {   // 결과 카드 한 장
      if (g.card) { if (!pic.firstChild || pic.firstChild.tagName !== 'IMG') { pic.textContent = ''; var ci = new Image(); ci.alt = '멍카페 결과 카드'; ci.src = g.cardUrl || (g.cardUrl = g.card.toDataURL('image/jpeg', 0.85)); pic.appendChild(ci); } bt.disabled = false; box.classList.remove('wait', 'fail'); }
      else { pic.textContent = '카드 만드는 중…'; bt.disabled = true; box.classList.add('wait'); }
      return;
    }
    if (g.gifBlob) { if (!pic.firstChild || pic.firstChild.tagName !== 'IMG') { pic.textContent = ''; var im = new Image(); im.alt = '멍카페 짤'; im.src = g.gifUrl || (g.gifUrl = URL.createObjectURL(g.gifBlob)); pic.appendChild(im); } bt.disabled = false; box.classList.remove('wait', 'fail'); }
    else if (g.gifFail) { pic.textContent = '짤을 만들지 못했어요'; bt.disabled = true; box.classList.add('fail'); }
    else { pic.textContent = '짤 만드는 중…'; bt.disabled = true; box.classList.add('wait'); }
  }
  function shBossCan() {
    try {
      var st = E.AZ.loadState(); if (st && st.dogPhoto && st.photoDog) return false;
      if (E.AZ.starter && E.AZ.starter()) return false;   // 12/23 풍선으로 시작한 사람은 완성된 견종을 고르지 않음
      var p = window.WalsonStore && WalsonStore.profile(); if (p && p.breed && E.AZ.dogFromBreed(p.breed)) return false;
      return true;
    } catch (e) { return false; }
  }
  function shBreedName(id) { var d = (E.AZ.DOGS || []).filter(function (x) { return x.id === id; })[0]; return (d && d.breed) || id; }
  function shBossPaint(on) {
    var bs = E.$('sx-boss'); if (!bs) return;
    if (!on || !shBossCan()) { bs.hidden = true; return; }
    var id = E.myDogId(); bs.hidden = false; bs.innerHTML = '';
    var im = E.el('img'); im.src = E.AZ.dogSrc(id); im.alt = ''; bs.appendChild(im);
    var t = E.el('span'); t.innerHTML = '오늘의 바리스타 <b></b>'; t.querySelector('b').textContent = shBreedName(id); bs.appendChild(t);
    var b = E.el('button', 'sx-bossbtn', '바꾸기'); b.type = 'button'; b.addEventListener('click', shBossPick); bs.appendChild(b);
  }
  function shBossPick() {
    if (E.$('sx-bp')) return;
    var ov = E.el('div', 'sx-bp'); ov.id = 'sx-bp'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '바리스타 고르기');
    var box = E.el('div', 'sx-bpbox'), hd = E.el('div', 'sx-bphd'); hd.innerHTML = '<b>우리 개랑 닮은 바리스타</b>';
    var x = E.el('button', 'sx-bpx'); x.type = 'button'; x.setAttribute('aria-label', '닫기'); x.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    x.addEventListener('click', function () { ov.remove(); }); hd.appendChild(x); box.appendChild(hd);
    var gr = E.el('div', 'sx-bpg'), cur = E.myDogId();
    SH_BREEDS.forEach(function (id) {
      var b = E.el('button'); b.type = 'button'; if (id === cur) b.className = 'on';
      var im = E.el('img'); im.src = E.AZ.dogSrc(id); im.alt = ''; im.loading = 'lazy'; b.appendChild(im);
      var n = E.el('span'); n.textContent = shBreedName(id); b.appendChild(n);
      b.addEventListener('click', function () {
        try { var st = E.AZ.loadState() || {}; st.dog = id; st.dogAuto = false; st.dogPhoto = false; E.AZ.saveState(st); } catch (e) { /* 저장 못 하면 그대로 */ }
        location.reload();
      });
      gr.appendChild(b);
    });
    box.appendChild(gr); ov.appendChild(box);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
  }

  // 영업 종료 판을 왼쪽(통과·별·짤) / 오른쪽(나머지) 둘로 묶음 — 세로 화면은 묶음 없이 한 줄로(display: contents), 가로 화면만 두 칸(12/18 — 짤 칸이 별과 겹쳤음)
  function shEndSplit(eb) {
    var el = E.el('div', 'sx-el'), er = E.el('div', 'sx-er');
    [].slice.call(eb.children).forEach(function (n) { (/\bsx-(vd|stars|share)\b/.test(n.className) ? el : er).appendChild(n); });
    eb.appendChild(el); eb.appendChild(er);
  }
  function shCover(g) {   // g 없음 = 처음 · 있음 = 영업 끝
    var reg = g ? g.mode === 'reg' : shMode() === 'reg', S = reg ? RGS : SH_SAVE;   // 단골 모드(12/09)
    E.$('sx-t').textContent = g ? '영업 종료' : reg ? '단골들이 올 시간이에요!' : '피크타임이 다가와요!';
    var sp = E.$('sx-p'); sp.dataset.ic = g ? '' : '1';
    if (g) { sp.textContent = ''; var eb = reg ? rgEndBody(g) : shEndBody(g); var shb = shShareBox(g); eb.insertBefore(shb, eb.querySelector('.sx-stars') ? eb.querySelector('.sx-stars').nextSibling : eb.children[1] || null); var jn = shJoin(); if (jn) eb.insertBefore(jn, shb.nextSibling); shEndSplit(eb); sp.appendChild(eb); } else if (reg) rgCoverBody(); else shCoverIcons();
    var up = E.$('sx-up'); up.hidden = !(g && (g.up || g.need3)); up.innerHTML = g && g.up ? shSvgH('party', 18) + ' ' + (reg ? '단골 ' : '') + S.lv + '단계가 열렸어요' : g && g.need3 ? '별 셋을 모으면 ' + (g.lv + 1) + '단계가 열려요' : '';
    E.$('sx-card').classList.toggle('end', !!g); E.$('sx-card').classList.remove('lvopen'); E.$('sx-card').classList.toggle('first', !g && shFirst()); E.$('shopx').classList.add('pop');   // 처음 카드·끝 판 모두 화면 가운데 창 — 방 칸 안에선 좁아 넘겨 봐야 했음(12/11 가르시아 "초반 안내문도 이렇게 길게")
    var md = E.$('sx-mode'); if (md) [].forEach.call(md.children, function (b) { var on = b.dataset.m === (reg ? 'reg' : 'rush'); b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    E.SHOP.coverG = g || null; shLvRow(); shBossPaint(!g);
    E.$('sx-x').hidden = false; E.$('sx-x').setAttribute('aria-label', g ? '닫기' : '아지트로 돌아가기');
    E.$('sx-res').hidden = !g;   // 결과 카드·짤은 내가 누를 때 내려가 봄(12/09 가르시아 "끝나면 팝업으로 알려 주면 돼 — 강제로 아래로 스크롤하는 게 별로")
    E.$('shopx').hidden = false;
  }
  function shCard(g) {   // 결과 카드 1080×1350 — cafe-rush.html과 같은 판(그림은 피버·콤보 순간의 가게)
    var W2 = 1080, H2 = 1350, c = document.createElement('canvas'); c.width = W2; c.height = H2;
    var reg = g.mode === 'reg', x = c.getContext('2d'), tt = reg ? RG.title(g) : shTitle(g), BR = (window.WALSON_CONFIG && WALSON_CONFIG.brand) || { name: 'WALSON', tagline: '당신과 강아지의 유의미한 산책' };
    x.fillStyle = '#f4ede4'; x.fillRect(0, 0, W2, H2);
    x.fillStyle = '#7a4b2c'; x.fillRect(0, 0, W2, 120);
    x.fillStyle = '#fff'; x.font = '900 52px WalsonSans, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(shName() + ' · ' + (reg ? '단골 ' : '') + g.lv + '단계', W2 / 2, 62);
    // 사진 칸(12/18 가르시아 "이렇게 잘려서 나와 — 피버 때 짤 대책"): 예전엔 900×558 가로 띠를 화면 높이 66% 둘레에서 잘라
    //   주문 말풍선·날아오른 우리 개(위쪽)가 잘렸다 — 이제 칸을 960×735까지 키워 가게 화면을 거의 통째로, 넘치는 건 아래 빈 바닥 쪽을 더 자름
    var src = g.shot || E.canvas, sw = src.width, shH = src.height, BX = 60, BY = 150, BW = 960, BH = 735;
    var ar = BW / BH, cw = sw, ch = cw / ar; if (ch > shH) { ch = shH; cw = ch * ar; }
    var sx = (sw - cw) / 2, sy = Math.round((shH - ch) * 0.3);
    x.save(); shRR(x, BX, BY, BW, BH, 40); x.clip(); x.fillStyle = '#efe4d4'; x.fillRect(BX, BY, BW, BH);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, sx, sy, cw, ch, BX, BY, BW, BH); x.restore();
    x.strokeStyle = '#e4d6c4'; x.lineWidth = 4; shRR(x, BX, BY, BW, BH, 40); x.stroke();
    var Y = BY + BH;
    x.fillStyle = '#a3466a'; x.font = '900 72px WalsonSans, sans-serif'; x.fillText(tt[0], W2 / 2, Y + 72);
    x.fillStyle = '#6e6054'; x.font = '700 36px WalsonSans, sans-serif'; x.fillText(tt[1], W2 / 2, Y + 134);
    (reg ? [[g.score, '점'], [g.memOk, '기억'], [g.happy, '만족'], [(g.gained || []).length, '친해짐']] : [[g.score, '점'], [g.served, '잔'], [g.maxCombo, '최고 콤보'], [g.hair, '털 파이']]).forEach(function (s, i) {
      var cx = 180 + i * 240;
      x.fillStyle = '#fffaf3'; shRR(x, cx - 105, Y + 172, 210, 140, 28); x.fill();
      x.fillStyle = '#2d2620'; x.font = '900 60px WalsonSans, sans-serif'; x.fillText(s[0], cx, Y + 226);
      x.fillStyle = '#6e6054'; x.font = '700 30px WalsonSans, sans-serif'; x.fillText(s[1], cx, Y + 280);
    });
    x.fillStyle = '#2d2620'; x.font = '900 42px WalsonSans, sans-serif'; x.fillText(BR.name, W2 / 2, Y + 372);
    x.fillStyle = '#6e6054'; x.font = '700 30px WalsonSans, sans-serif'; x.fillText(BR.tagline, W2 / 2, Y + 418);
    return c;
  }
  // 짤(12/14 가르시아 "피버 짤이 끊겨 — 평범한 상황을 고화질 전체샷으로"): 판 중 화면을 담지 않고, 끝난 뒤 돌아가는 가게 장면(cafe-loop.js)을
  //   720×900으로 다시 그림 — 이 판에 온 손님 견종 다섯 · 사장은 우리 개(카툰 견종이면 몸 자세 컷, 사진 캐릭터·역할 옷은 큰 그림 한 장)
  function shLoopHost() {
    var id = E.myDogId(), CL = window.WalsonCafeLoop, ds = E.dogSrc[id];
    if (CL.BREEDS.indexOf(id) >= 0) return Promise.resolve({ host: id });
    var src = null;
    if (id === E.PHOTO_ID) { var a = window.WalsonDogArt && WalsonDogArt.load(); src = a && a.png; }
    else if (id === E.OUTFIT_ID) { var o = window.WalsonDogArt && E.RL && WalsonDogArt.outfits()[E.RL.kind()]; src = o && o.hi; }
    var low = { hostImg: ds && ds.im, hostK: 1 };
    return src ? E.loadImg(src).then(function (im) { return im && im.naturalWidth ? { hostImg: im, hostK: 1 } : low; }, function () { return low; }) : Promise.resolve(low);
  }
  function shGif(g) {
    var box = E.$('sr-gif'), CL = window.WalsonCafeLoop;
    function fail() { box.textContent = '짤을 만들지 못했어요'; g.gifFail = true; if (E.SHOP.coverG === g) shShareFill(g); }
    if (!CL || !window.WalsonGif || !WalsonGif.stream) return fail();
    var reg = g.mode === 'reg', seen = {}, guests = [];
    (g.fans || []).forEach(function (f) { if (f.b && !seen[f.b] && (CL.GUESTS || CL.BREEDS).indexOf(f.b) >= 0) { seen[f.b] = 1; guests.push(f.b); } });
    shLoopHost().then(function (h) {
      if (!h.host && !h.hostImg) h.host = 'poodle';
      var L = CL.create({ host: h.host, hostImg: h.hostImg, hostK: h.hostK, title: shName(), sub: (reg ? '단골 ' : '') + g.lv + '단계 · ' + (reg ? '단골들이 오는 중' : '주문 밀려드는 중'), guests: guests.slice(0, 9), size: 'feed',
        lv: g.lv, lost: (g.lostDogs || []).map(function (d) { return d.b; }), specials: reg ? [] : Object.keys(g.spDone || {}) });   // 12/14 — 그 판의 단계·놓친 손님·특별 손님이 짤에
      return L.prepare().then(function (ok) {
        if (!ok) throw new Error('bg');
        return L.gif({ width: 720, budget: 20, step: function (i, n) { if (!g.gifBlob) box.textContent = '짤 만드는 중… ' + Math.round(i * 100 / n) + '%'; } });
      });
    }).then(function (blob) {
      g.gifBlob = blob;
      var img = new Image(); img.alt = '멍카페 짤'; img.src = g.gifUrl = URL.createObjectURL(blob);
      box.textContent = ''; box.className = 'sr-gif'; box.appendChild(img); E.$('sr-gifsave').disabled = false;
      if (E.SHOP.coverG === g) shShareFill(g);
    }, fail);
  }
  function shResult(g) {
    var card = shCard(g); g.card = card;
    var v = E.$('sr-card'); v.getContext('2d').drawImage(card, 0, 0, v.width, v.height);
    var box = E.$('sr-gif'); E.$('shopres').hidden = false;
    if (!SH_GIF) { box.hidden = true; E.$('sr-gifsave').hidden = true; if (E.SHOP.coverG === g) shShareFill(g); return; }
    box.hidden = false; E.$('sr-gifsave').hidden = false; box.className = 'sr-gif wait'; box.textContent = '움직이는 짤 만드는 중…'; E.$('sr-gifsave').disabled = true;
    setTimeout(function () { shGif(g); }, 60);
  }
  function shopInit() {
    document.body.classList.add('shop');
    document.title = '멍카페 — 왈슨';
    var st = document.createElement('style');
    st.textContent = [
      'body.shop .head, body.shop #friends, body.shop #sheet, body.shop .fullback, body.shop .tabbar-wrap, body.shop .tabbar, body.shop .live-band, body.shop .sample-band { display: none !important; }',
      'body.shop .shell { height: auto !important; overflow: visible !important; gap: 8px; }',
      'body.shop .stage > :not(.roomwrap):not(.shopx):not(.sh-fv) { display: none !important; }',
      'body.shop .roomwrap > :not(#room):not(#react) { display: none !important; }',
      'body.shop .roomwrap { overflow: hidden; }',   // 피버 줌 사이 장면은 캔버스를 CSS로 키움 — 칸 밖은 잘라 냄(12/11)
      'body.shop #room { pointer-events: none; cursor: default; }',
      'body.shop.shop-ed #room { pointer-events: auto; touch-action: none; cursor: move; }',   // 배치 편집(관리자) 중만 방을 누름
      '@keyframes shk { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }',
      'body.shop .roomwrap.shk { animation: shk .3s linear; }',
      '.shopbar { display: flex; align-items: center; gap: 6px; }',
      'a.shop-edit { display: inline-flex; align-items: center; text-decoration: none; }',
      '.shop-quit { flex: none; margin-left: auto; height: 32px; padding: 0 10px; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); color: var(--ink); font: 800 14px WalsonSans, sans-serif; }',
      '.shop-quit[hidden] { display: none; }', '.shop-quit:disabled { opacity: .4; }',
      '.shpause { position: fixed; inset: 0; z-index: 1350; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(var(--shadow-rgb), .55); }', '.shpause[hidden] { display: none; }',
      '.shpause-c { width: min(300px, 100%); display: flex; flex-direction: column; gap: 10px; padding: 20px 18px 16px; border: 2px solid var(--line); border-radius: 16px; background: var(--panel); color: var(--ink); text-align: center; }',
      '.shpause-t { font: 900 20px WalsonSans, sans-serif; }', '.shpause-p { margin: 0 0 4px; font-size: 14px; color: var(--ink-soft); }',
      '.shpause-q { height: 44px; border: 0; background: none; color: var(--ink-soft); font: 700 16px WalsonSans, sans-serif; text-decoration: underline; }',
      '.shop-snd { flex: none; margin-left: 6px; height: 32px; padding: 0 8px 0 6px; display: inline-flex; align-items: center; gap: 3px; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); color: var(--ink); font: 800 13px WalsonSans, sans-serif; line-height: 1; white-space: nowrap; }',
      '.shop-snd[aria-pressed="true"] { color: var(--ink-soft); background: var(--bg); }',   // 소리 끔 — 흐리게(12/09 가르시아 "사운드 on/off")
      '.shop-quit[hidden] + .shop-snd { margin-left: auto; }',
      '.shop-quit.sure { background: #f6d9d4; color: #2d2620; }',
      '.shblock { position: fixed; inset: 0; z-index: 2000; background: transparent; touch-action: none; }',
      '.shblock[hidden] { display: none; }',
      '@media (max-width: 600px) { .shopbtns button { height: 92px; } .shopbtns .e { height: 52px; } .shopbtns .e img { height: 52px; width: 58px; } }',   // 12/08 가르시아 "핸드폰에서는 아이콘 조금 더 키워줘"
      '.shop-edit { flex: none; height: 32px; padding: 0 10px; border-radius: 10px; border: 2px solid var(--line); background: var(--hl); color: var(--hl-ink); font: 800 14px WalsonSans, sans-serif; }',
      '.she { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border: 3px solid var(--line); border-radius: 16px; background: var(--panel); color: var(--ink); }',
      '.she[hidden] { display: none; }',
      '.she-n { font-size: 16px; }',
      '.she-row { display: flex; gap: 6px; }',
      '.she-row button { flex: 1; height: 44px; border-radius: 12px; border: 2px solid var(--line); background: var(--bg); color: var(--ink); font: 800 16px WalsonSans, sans-serif; }',
      '.she-row button:disabled { opacity: .4; }',
      '#she-s { background: var(--hl); color: var(--hl-ink); }',
      '.shopbtns[hidden] { display: none; }',
      '.shop-back { font-size: 14px; font-weight: 800; color: var(--ink-soft); text-decoration: none; padding: 6px 2px; min-width: 60px; }',
      '.shop-t { flex: 1; text-align: center; font-size: clamp(16px, 4.8vw, 20px); font-weight: 900; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.shop-lv { min-width: 0; text-align: right; font-size: 14px; font-weight: 800; color: var(--ink-soft); }',
      '.shophud { display: flex; justify-content: space-between; align-items: center; padding: 0 4px; font-size: 18px; font-weight: 900; color: var(--ink); font-variant-numeric: tabular-nums; }',
      '.shophud .low { color: var(--hl); }',
      '.sh-combo { color: var(--hl); }',
      '.shopgauge { height: 6px; border-radius: 3px; background: rgba(var(--shadow-rgb), .12); overflow: hidden; }',
      '.shopgauge i { display: block; height: 100%; width: 0; border-radius: 3px; background: var(--hl); transition: width .12s linear; }',
      '.shopgauge.fever i { background: #c99a2e; }',
      '.sh-fv { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); z-index: 4; height: 54px; padding: 0 22px; border-radius: 27px; border: 3px solid #c99a2e; background: #fff1c4; color: #2d2620; font: 900 18px WalsonSans, sans-serif; white-space: nowrap; box-shadow: 0 4px 0 #c99a2e; touch-action: manipulation; animation: shfv .7s ease-in-out infinite alternate; }',
      '.sh-fv[hidden] { display: none; }',
      '.sx-res { align-self: center; margin-top: 2px; padding: 6px 10px; border: 0; background: none; color: var(--ink-soft); font: 800 15px WalsonSans, sans-serif; text-decoration: underline; text-underline-offset: 3px; }',
      '.sx-res[hidden] { display: none; }',
      '.sx-join { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 10px 0 2px; padding: 13px 16px; border-radius: 14px; background: #2c2018; color: #fff6e2; font: 800 15px WalsonSans, sans-serif; text-decoration: none; }',
      '.sx-join b { font-size: 20px; line-height: 1; color: #f6c34a; }',
      '.sx-card { position: relative; }',
      '.sx-x { position: absolute; top: 6px; right: 6px; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 10px; background: none; color: var(--ink-soft); }',
      '.sx-x[hidden] { display: none; }',
      '.sx-x svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; }',
      '@keyframes shfv { from { transform: translateX(-50%) scale(1); } to { transform: translateX(-50%) scale(1.07); } }',
      '@media (prefers-reduced-motion: reduce) { .sh-fv { animation: none; } }',
      '.shopx { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(var(--shadow-rgb), .32); }',
      '.shopx[hidden] { display: none; }',
      '.sx-card { max-width: 320px; width: 100%; min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: 16px 18px; text-align: center; background: var(--panel); color: var(--ink); border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); border-radius: 16px; line-height: 1.45; }',
      '.sx-t { font-size: 22px; font-weight: 900; }',
      '.sx-p, .sx-goal { margin: 0; font-size: 16px; word-break: keep-all; }',
      '.sx-goal { font-size: 12px; color: var(--ink-soft); white-space: pre-line; line-height: 1.5; }',
      '.sx-goal[hidden] { display: none; }',
      '.sx-card.first #sx-mode, .sx-card.first #sx-lvw, .sx-card.first #sx-gm, .sx-card.first .sx-goal { display: none !important; }',
      '.sx-share { display: flex; align-items: center; gap: 10px; margin: 8px 0 4px; padding: 8px; border-radius: 12px; background: var(--bg); border: 1.5px solid var(--line); }',
      '.sx-sh-pic { flex: none; width: 84px; height: 84px; border-radius: 8px; overflow: hidden; display: grid; place-items: center; background: #2d2620; color: #f4ede4; font-size: 12px; text-align: center; line-height: 1.3; padding: 2px; }',
      '.sx-sh-pic img { width: 100%; height: 100%; object-fit: cover; display: block; }',
      '.sx-sh-go { flex: 1; min-height: 46px; border-radius: 12px; border: 2px solid var(--line); background: var(--hl); color: var(--hl-ink, var(--ink)); font: 800 16px WalsonSans, sans-serif; display: inline-flex; align-items: center; justify-content: center; gap: 4px; }',
      '.sx-sh-go:disabled { opacity: .45; }', '.sx-sh-go svg { flex: none; }',
      'body.shop.land .sx-end > .sx-stars { grid-row: 3 / span 2; }', 'body.shop.land .sx-end > .sx-share { grid-column: 1; grid-row: 5 / span 3; align-self: start; margin: 2px 0 0; padding: 6px; }',
      'body.shop.land .sx-sh-pic { width: 52px; height: 52px; }', 'body.shop.land .sx-sh-go { min-height: 40px; font-size: 15px; }',
      '.sx-lvt { display: none; }',
      '.sx-card.end:not(.lvopen) > .sx-lvt { display: block; align-self: center; margin: 0; padding: 4px 10px; border: 0; background: none; color: var(--ink-soft); font: 700 14px WalsonSans, sans-serif; text-decoration: underline; text-underline-offset: 3px; }',
      '.sx-card.end:not(.lvopen) > .sx-lvw, .sx-card.end:not(.lvopen) > .sx-gm, .sx-card.end:not(.lvopen) > .sx-goal { display: none !important; }',
      '.sx-sum { text-align: center; font: 800 17px WalsonSans, sans-serif; color: var(--ink); }',
      '.sx-gm { align-self: center; margin: -2px 0 0; padding: 4px 10px; border: 0; background: none; color: var(--ink-soft); font: 700 14px WalsonSans, sans-serif; text-decoration: underline; text-underline-offset: 3px; }',
      '.sx-up { margin: 0; font-size: 16px; font-weight: 900; color: var(--hl); }',
      '.sx-boss { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14px; }', '.sx-boss[hidden] { display: none; }',
      '.sx-boss img { width: 34px; height: 34px; object-fit: contain; }', '.sx-boss b { font-weight: 900; }',
      '.sx-bossbtn { height: 30px; padding: 0 12px; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); color: var(--ink); font: 800 13px WalsonSans, sans-serif; }',
      '.sx-card.end .sx-boss { display: none; }',
      '.sx-bp { position: fixed; inset: 0; z-index: 3000; background: rgba(20,16,12,.45); display: flex; align-items: center; justify-content: center; padding: 16px; }',
      '.sx-bpbox { width: min(420px, 100%); max-height: 86vh; display: flex; flex-direction: column; background: var(--panel); color: var(--ink); border: 3px solid var(--line); border-radius: 16px; box-shadow: 4px 4px 0 var(--line); overflow: hidden; }',
      '.sx-bphd { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; font-size: 16px; }',
      '.sx-bpx { width: 34px; height: 34px; border: 0; background: none; color: var(--ink); }', '.sx-bpx svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }',
      '.sx-bpg { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 6px; padding: 0 12px 14px; overflow-y: auto; }',
      '.sx-bpg button { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 2px; border: 2px solid transparent; border-radius: 12px; background: none; color: var(--ink); font: 700 13px WalsonSans, sans-serif; }',
      '.sx-bpg button.on { border-color: var(--hl); }', '.sx-bpg img { width: 60px; height: 60px; object-fit: contain; }',
      '.sx-lv { display: flex; flex-wrap: nowrap; gap: 6px; width: 100%; min-width: 0; max-width: 100%; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; padding: 2px 2px 4px; scroll-snap-type: x mandatory; scroll-padding: 0 2px; }', '.sx-lv::-webkit-scrollbar { display: none; }', '.sx-lv button { flex: 0 0 auto; scroll-snap-align: start; }', '.sx-lv button:first-child { margin-left: auto; }', '.sx-lv button:last-child { margin-right: auto; }',
      '.sx-lv:empty { display: none; }',
      '.sx-lvw { display: flex; align-items: center; justify-content: center; gap: 2px; width: 100%; min-width: 0; }', '.sx-lvw .sx-lv { flex: 1 1 auto; }',
      '.sx-ar { display: none; flex: 0 0 26px; width: 26px; height: 36px; padding: 0; border: 0; background: none; color: var(--ink); cursor: pointer; }',
      '.sx-lvw.over .sx-ar { display: block; }', '.sx-ar:disabled { opacity: .2; cursor: default; }',
      '.sx-ar svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }',
      '.sx-lv button { min-width: 36px; height: 36px; border-radius: 10px; border: 2px solid var(--line); background: var(--bg); color: var(--ink); font: 800 15px WalsonSans, sans-serif; }',
      '.sx-lv button.on { background: var(--hl); color: var(--hl-ink); }',
      '.sx-lv button.pro { border-color: #2c2018; box-shadow: inset 0 -4px 0 #2c2018; }',   // 12/11 고수 구간(7단계~) — 아래 굵은 띠
      '.sx-go { height: 50px; border-radius: 14px; border: 2px solid var(--line); background: var(--hl); color: var(--hl-ink); box-shadow: 0 3px 0 var(--line); font: 900 18px WalsonSans, sans-serif; }',
      '.sx-go:disabled { opacity: .6; }',
      '.shopbtns { display: flex; gap: 8px; position: relative; }',
      '.shopbtns.rest::before { content: "피버 중엔 안 눌러도 돼요 · 우리 개가 내려요"; position: absolute; left: 50%; bottom: calc(100% + 8px); transform: translateX(-50%); z-index: 2; white-space: nowrap; padding: 6px 14px; border-radius: 999px; background: #2d2620; color: #ffe7a0; font: 800 14px WalsonSans, sans-serif; box-shadow: 0 2px 8px rgba(0,0,0,.25); pointer-events: none; animation: sh-rest 1.2s ease-in-out infinite alternate; }',
      '@keyframes sh-rest { from { transform: translateX(-50%) translateY(0); } to { transform: translateX(-50%) translateY(-3px); } }',
      '.shopbtns.rest button { opacity: .4; pointer-events: none; filter: saturate(.4); transition: opacity .25s; }',   // 피버 중엔 단추를 반투명·못 누르게(12/18 가르시아)
      '@media (prefers-reduced-motion: reduce) { .shopbtns.rest::before { animation: none; } }',
      'body.shop.land .shopbtns.rest::before { content: "피버 중엔 안 눌러도 돼요"; bottom: auto; top: 50%; transform: translate(-50%, -50%); animation: none; }',
      '.shopbtns button { flex: 1; min-width: 0; height: 84px; padding: 0 2px; white-space: nowrap; word-break: keep-all; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border-radius: 16px; border: 3px solid var(--line); background: var(--panel); color: var(--ink); box-shadow: 0 4px 0 var(--line); font: 800 14px WalsonSans, sans-serif; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }',
      '.shopbtns button.shuf { animation: sh-shuf .42s ease-out; }',
      '@keyframes sh-shuf { 0% { transform: scale(.82) rotate(-6deg); } 55% { transform: scale(1.08) rotate(3deg); } 100% { transform: none; } }',
      '@media (prefers-reduced-motion: reduce) { .shopbtns button.shuf { animation: none; } }',
      '.shopbtns .e { font-size: 38px; line-height: 1; height: 44px; display: flex; align-items: center; }',
      '.shopx.pop { position: fixed; z-index: 1300; overflow-y: auto; background: rgba(var(--shadow-rgb), .45); }',
      '.sx-ck svg { width: 15px; height: 15px; fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }',
      '.shopx:not(.pop) { overflow-y: auto; align-items: safe center; }',   // 12/09 작은 휴대폰 — 카드가 방 칸보다 길면 잘리지 않고 스크롤
      '.sx-card:not(.end) { gap: 6px; padding: 12px 14px; }', '.sx-card:not(.end) .sx-p { font-size: 14px; }', '.sx-card:not(.end) .sx-go { height: 44px; flex: 0 0 auto; }',
      '@media (max-width: 380px) { .shopx:not(.pop) .sx-card:not(.end) .sx-t { display: none; } .shopx:not(.pop) .sx-card:not(.end) .sx-ic img { width: 28px; height: 28px; } .shopx:not(.pop) .sx-card:not(.end) .sx-p { font-size: 13px; } .shopx:not(.pop) .sx-card:not(.end) .sx-lv button { height: 38px; } }',
      '.sx-card.end { width: min(330px, 100%); gap: 6px; padding: 12px 14px; margin: auto 0; }',
      '.sx-end { display: flex; flex-direction: column; gap: 6px; text-align: left; }',
      '.sx-el, .sx-er { display: contents; }',
      'body.shop.land .sx-end { display: flex !important; flex-direction: row; gap: 14px; align-items: flex-start; }',
      'body.shop.land .sx-el, body.shop.land .sx-er { display: flex; flex-direction: column; gap: 6px; min-width: 0; }',
      'body.shop.land .sx-el { flex: 0.85 1 0; } body.shop.land .sx-er { flex: 1.15 1 0; }',
      'body.shop.land .sx-el > .sx-share { margin: 2px 0 0; padding: 6px; }',
      '.sx-vd { text-align: center; font-size: 17px; font-weight: 900; padding: 6px 8px; border-radius: 10px; }',
      '.sx-vd.ok { background: #e3f3e1; color: #24632e; }',
      '.sx-vd.no { background: #f7e4e4; color: #8a2f2f; font-size: 15px; }',
      '.sx-gh { font-size: 14px; font-weight: 900; color: var(--ink-soft); margin-top: 2px; }',
      '.sx-row { display: grid; grid-template-columns: 26px 1fr auto; align-items: center; column-gap: 8px; row-gap: 3px; }',
      '.sx-ck { grid-row: span 2; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; }',
      '.sx-row.ok .sx-ck { background: #3c9a4a; } .sx-row.no .sx-ck { background: #c94a4a; }',
      '.sx-lb { font-size: 15px; font-weight: 800; }',
      '.sx-v b { font-size: 20px; font-weight: 900; } .sx-v small { font-size: 14px; color: var(--ink-soft); font-weight: 700; }',
      '.sx-bar { grid-column: 2 / 4; height: 6px; border-radius: 3px; background: rgba(var(--shadow-rgb), .15); overflow: hidden; display: block; }',
      '.sx-bar i { display: block; height: 100%; border-radius: 3px; }',
      '.sx-row.ok .sx-bar i { background: #3c9a4a; } .sx-row.no .sx-bar i { background: #c94a4a; }',
      '.sx-faces { display: flex; flex-wrap: wrap; gap: 6px; padding-left: 34px; min-height: 20px; align-items: center; }',
      '.sx-face { position: relative; width: 40px; height: 40px; border-radius: 50%; overflow: visible; }',
      '.sx-face canvas { display: block; border-radius: 50%; border: 2px solid #c94a4a; background: #fff6ee; box-sizing: border-box; }',
      '.sx-want { position: absolute; right: -5px; bottom: -4px; width: 20px; height: 20px; object-fit: contain; filter: drop-shadow(0 1px 0 #fff); }',
      '.sx-none, .sx-more { font-size: 14px; font-weight: 800; color: var(--ink-soft); }',
      '.sx-sm { text-align: center; font-size: 14px; color: var(--ink-soft); font-weight: 700; }',
      '.sx-ic { display: flex; justify-content: center; gap: 6px; margin-bottom: 4px; }',
      '.sx-lv button { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; height: 44px; line-height: 1.05; }',
      '.sx-lv button small { font-size: 10px; color: #c99a2e; letter-spacing: -1px; }',
      '.sx-lv button small.no { opacity: .45; }',
      '.sx-new { display: flex; align-items: center; gap: 10px; margin-top: 8px; padding: 8px 10px; border: 2px solid; border-radius: 12px; background: var(--bg); text-align: left; }',
      '.sx-nf canvas { display: block; border-radius: 50%; background: #efe4d4; }',
      '.sx-nt { display: flex; flex-direction: column; gap: 1px; font-size: 14px; }',
      '.sx-nt small { font-size: 12px; font-weight: 900; color: #c99a2e; }',
      '.sx-nt b { font-size: 16px; }',
      '.sx-fr .sx-frs { font-size: 13px; color: #6e6054; font-weight: 800; }',
      '.sx-frbtn { margin-top: 6px; align-self: flex-start; padding: 7px 12px; border-radius: 10px; border: 2px solid #c8742a; background: #c8742a; color: #fff; font: 900 14px WalsonSans, sans-serif; cursor: pointer; }',
      '.sx-fr.no .sx-frbtn { background: transparent; color: #a35a1c; }',
      '.sx-stars { display: flex; justify-content: center; gap: 10px; }',
      '.sx-stars span { display: flex; flex-direction: column; align-items: center; min-width: 64px; color: var(--ink-soft); opacity: .45; }',
      '.sx-stars span.on { opacity: 1; color: var(--ink); }',
      '.sx-stars b { font-size: 26px; line-height: 1.1; color: #c8bfb3; }',
      '.sx-stars span.on b { color: #e2b13c; }',
      '.sx-stars small { font-size: 12px; font-weight: 800; }',
      '.sx-ic img { width: 36px; height: 36px; object-fit: contain; }',
      '.shopbtns .e img { height: 44px; width: 48px; object-fit: contain; pointer-events: none; -webkit-user-drag: none; }',
      '.shopbtns button[hidden] { display: none; }',
      '.shopbtns .n.long { font-size: min(13px, 3.4vw); letter-spacing: -0.4px; }',   // 고구마 라떼 — 메뉴 넷일 때도 한 줄(12/08 가르시아 "글씨체 줄여서 한줄로")
      '.shopbtns button.hit { transform: translateY(3px); box-shadow: 0 1px 0 var(--line); }',
      '.shopbtns button.bad { background: #f6d9d4; color: #2d2620; }',
      '.shopbtns.fever button { background: #fff1c4; color: #2d2620; border-color: #e2c25c; box-shadow: 0 4px 0 #e2c25c; }',
      '.shopres { display: flex; flex-direction: column; align-items: center; gap: 10px; padding-top: 4px; }',
      // 가로 화면(12/09 가르시아 "멍카페를 가로 버전으로" → "1번 2번부터") — 휴대폰을 눕히면 body.land: 왼쪽 방(화면 높이에 맞춤 — fit), 오른쪽 막대·시간·메뉴 단추 세로
      'body.shop.land { padding: calc(4px + env(safe-area-inset-top, 0px)) max(6px, env(safe-area-inset-right, 0px)) 0 max(6px, env(safe-area-inset-left, 0px)); }',
      'body.shop.land .wrap { max-width: none; }', 'html body.shop.land { padding-bottom: 0 !important; }',
      'body.shop.land .shell { display: grid; grid-template-columns: minmax(0, 1fr) clamp(220px, 30vw, 300px); grid-template-rows: auto auto auto 1fr; column-gap: 10px; row-gap: 6px; padding: 6px 8px; box-shadow: none; align-items: start; }',
      'body.shop.land .shell > * { grid-column: 2; min-width: 0; }',
      'body.shop.land .stage { grid-column: 1; grid-row: 1 / span 4; margin: 0; border: 3px solid var(--line); align-self: center; }',
      'body.shop.land .shopres, body.shop.land .she { grid-column: 1 / -1; }',
      'body.shop.land .shopbar { flex-wrap: wrap; row-gap: 4px; }',
      'body.shop.land .shop-t { display: none; }',
      'body.shop.land .shop-back { min-width: 0; }',
      'body.shop.land .shop-lv { flex: 0 0 auto; margin-right: auto; white-space: nowrap; }',
      'body.shop.land .shopbar { gap: 4px; } body.shop.land .shop-quit { padding: 0 8px; font-size: 13px; } body.shop.land .shop-snd { margin-left: 4px; }',
      'body.shop.land .shophud { font-size: 16px; }',
      'body.shop.land .shopbtns { flex-direction: column; align-self: stretch; }',
      'body.shop.land .shopbtns button { flex: 1 1 0; height: auto; min-height: 44px; max-height: 84px; flex-direction: row; gap: 8px; justify-content: flex-start; padding: 0 10px; font-size: 16px; }',
      'body.shop.land .shopbtns .e, body.shop.land .shopbtns .e img { height: 40px; width: 46px; }',
      'body.shop.land .shopbtns .n.long { font-size: 15px; }',
      // 가로 화면 3번(12/09) — 영업 전 카드는 두 칸(왼쪽 제목·메뉴·처음 오는 손님 / 오른쪽 단계·더보기·영업 시작), 영업 종료 창도 두 칸(왼쪽 통과·별 / 오른쪽 목표·놓친 손님)
      'body.shop.land .sx-card:not(.end) { max-width: 600px; display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); column-gap: 14px; row-gap: 6px; align-items: center; }',
      'body.shop.land .sx-card:not(.end) > * { grid-column: 2; }',
      'body.shop.land .sx-card:not(.end) > .sx-t { grid-column: 1; grid-row: 1; }',
      'body.shop.land .sx-card:not(.end) > .sx-p { grid-column: 1; grid-row: 2 / span 5; align-self: start; }',
      'body.shop.land .sx-card:not(.end) > .sx-up { grid-row: 1; }',
      'body.shop.land .sx-card:not(.end) .sx-t { display: block; font-size: 19px; }',
      'body.shop.land .shopx:not(.pop) { padding: 8px; }', 'body.shop.land .sx-card:not(.end) > .sx-mode { margin-right: 34px; }',   // 처음 카드 × 자리(12/11)
      'body.shop.land .sx-card.end { width: min(640px, 100%); max-width: none; }',
      'body.shop.land .sx-card.end { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-auto-flow: row dense; column-gap: 14px; align-items: center; }',
      'body.shop.land .sx-card.end > * { grid-column: 1 / -1; }',
      'body.shop.land .sx-card.end > .sx-lvw, body.shop.land .sx-card.end > .sx-gm, body.shop.land .sx-card.end > .sx-lvt { grid-column: 1; }',
      'body.shop.land .sx-card.end > .sx-go, body.shop.land .sx-card.end > .sx-res { grid-column: 2; }', 'body.shop.land .sx-card.end > .sx-res { margin-top: 0; padding: 2px 10px; }',
      'body.shop.land .sx-end { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); column-gap: 14px; row-gap: 6px; align-items: start; }',
      'body.shop.land .sx-end > * { grid-column: 2; }',
      'body.shop.land .sx-end > .sx-vd { grid-column: 1; grid-row: 1 / span 2; }',
      'body.shop.land .sx-end > .sx-stars { grid-column: 1; grid-row: 3 / span 4; }',
      // 단골 모드(12/09) — 모드 탭 · 단골 얼굴 · [수첩] 단추 · 단골 수첩 창(러시와 같은 카드·색)
      '.sx-mode { display: flex; align-self: center; gap: 2px; padding: 3px; border: 2px solid var(--line); border-radius: 12px; background: var(--bg); }',
      '.sx-mode button { flex: 1 1 0; min-width: 88px; height: 30px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; padding: 0 12px; border: 0; border-radius: 9px; background: none; color: var(--ink-soft); font: 800 15px WalsonSans, sans-serif; }',
      '.sx-mode button.on { background: var(--hl); color: var(--hl-ink); box-shadow: 0 2px 0 var(--line); }',
      '.sx-card.end .sx-mode { display: none; }',
      '.shopx:not(.pop) .sx-card:not(.end) { max-height: 100%; overflow-y: auto; padding-bottom: 0; }',   // 카드가 스스로 넘김 — 바깥 칸이 넘기면 [영업 시작] 아래 여백 12px로 뒤 줄이 비쳤음(12/11 가르시아 "이렇게 깨지는 것")
      '.shopx:not(.pop) .sx-card:not(.end) > .sx-go { position: sticky; bottom: 3px; margin-bottom: 12px; z-index: 2; box-shadow: 0 3px 0 var(--line), 0 -12px 14px -4px var(--panel); }',   // 카드가 방 칸보다 길어도 [영업 시작]은 늘 보이게(아래에 붙음)
      '.rg-faces { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 4px; margin-bottom: 4px; }',
      '.rg-f { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: 2px; min-width: 38px; }',
      '.rg-f canvas { display: block; border-radius: 50%; background: #efe4d4; box-sizing: border-box; }',
      '.rg-f small { max-width: 56px; padding: 0 5px; border-radius: 7px; color: #fff; font-size: 11px; font-weight: 900; line-height: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.rg-h { position: absolute; top: -4px; right: -4px; min-width: 15px; height: 15px; padding: 0 3px; box-sizing: border-box; border-radius: 8px; background: #fff; color: #d0584a; font: 900 10px/15px WalsonSans, sans-serif; font-style: normal; text-align: center; box-shadow: 0 0 0 1.5px #d0584a; }',
      '.rg-day { padding-left: 0; justify-content: center; gap: 8px 6px; }',
      '.rg-day .rg-f canvas { border: 2px solid var(--line); }', '.rg-day .rg-f.got canvas { border-color: #e2b13c; box-shadow: 0 0 0 2px #fff1c4; }', '.rg-day .rg-f.bad canvas { border-color: #c94a4a; }',
      '.rg-bk { align-self: flex-start; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; width: 44px; height: 46px; padding: 0; border: 2px solid var(--line); border-radius: 12px; background: var(--bg); color: var(--ink); font: 800 11px WalsonSans, sans-serif; }',
      '.rg-bk small { font-size: 11px; font-weight: 900; line-height: 1; }',
      '.shophud { gap: 6px; }',
      '.sh-bk { flex: none; height: 30px; margin-right: auto; padding: 0 10px 0 7px; display: inline-flex; align-items: center; gap: 3px; border-radius: 10px; border: 2px solid var(--line); background: var(--panel); color: var(--ink); font: 800 14px WalsonSans, sans-serif; touch-action: manipulation; }',
      '.sh-bk[hidden] { display: none; }', '.sh-bk:disabled { opacity: .45; }', '.sh-bk.on { background: #dcebf5; border-color: #2f6f9a; color: #1d4a68; }',
      '.rgbook { position: fixed; inset: 0; z-index: 1400; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(var(--shadow-rgb), .45); }',
      '.rgb-p { position: relative; width: min(360px, 100%); max-height: calc(100dvh - 32px); overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding: 14px 14px 16px; background: var(--panel); color: var(--ink); border: 3px solid var(--line); border-radius: 16px; box-shadow: 4px 4px 0 var(--line); }',
      '.rgb-t { font-size: 20px; font-weight: 900; text-align: center; }',
      '.rgb-s { margin: 0 28px; font-size: 13px; color: var(--ink-soft); text-align: center; word-break: keep-all; }',
      '.rgb-l { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }',
      '.rgb-pt { margin-top: 6px; font-size: 16px; }', '.rgb-ph { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }', '.rgb-ph figure { margin: 0; }', '.rgb-ph img { display: block; width: 100%; border: 2px solid var(--line); border-radius: 10px; }', '.rgb-ph figcaption { font-size: 14px; color: var(--ink-soft); text-align: center; }',
      '.rgb-r { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; column-gap: 10px; padding: 6px 10px; border: 2px solid var(--line); border-radius: 12px; background: var(--bg); }',
      '.rgb-r canvas { display: block; border-radius: 50%; background: #efe4d4; }',
      '.rgb-r.no canvas { filter: grayscale(1); opacity: .45; }',
      '.rgb-n { display: flex; flex-direction: column; gap: 1px; min-width: 0; text-align: left; }',
      '.rgb-n b { font-size: 16px; } .rgb-n small { font-size: 12px; color: var(--ink-soft); font-weight: 700; }',
      '.rgb-h { font-size: 13px; color: #d0584a; letter-spacing: 1px; }',
      '.rgb-best { display: inline-block; margin-left: 5px; padding: 0 6px; border-radius: 7px; background: #c99a2e; color: #fff; font-size: 11px; font-style: normal; font-weight: 900; line-height: 16px; vertical-align: 2px; }',
      '.rgb-m { display: flex; flex-direction: column; align-items: center; gap: 1px; font-size: 11px; font-weight: 800; color: var(--ink-soft); }',
      '.rgb-m img { width: 34px; height: 34px; object-fit: contain; }',
      '.rgb-q { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: rgba(var(--shadow-rgb), .08); color: var(--ink-soft); font: 900 18px WalsonSans, sans-serif; }',
      '.rgb-x { top: 8px; right: 8px; }',
      'body.shop.land .sx-card:not(.end) > .sx-mode { grid-column: 2; grid-row: 1; align-self: stretch; } body.shop.land .sx-mode button { min-width: 0; padding: 0 4px; gap: 3px; white-space: nowrap; font-size: 14px; }',
      '.sx-t { word-break: keep-all; }',
      'body.shop.land .rgb-p { width: min(660px, 100%); }', 'body.shop.land .rgb-l { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '.shopres[hidden] { display: none; }',
      '.shopres canvas { width: 100%; max-width: 360px; height: auto; border-radius: 12px; border: 2px solid var(--line); }',
      '.sr-gif { width: 100%; max-width: 360px; min-height: 60px; display: flex; align-items: center; justify-content: center; font-size: 14px; color: var(--ink-soft); }',
      '.sr-gif img { width: 100%; border-radius: 12px; border: 2px solid var(--line); }',
      '.sr-row { display: flex; gap: 8px; width: 100%; max-width: 360px; }',
      '.sr-row button, .sr-again { flex: 1; height: 46px; border-radius: 12px; border: 2px solid var(--line); background: var(--panel); color: var(--ink); box-shadow: 0 3px 0 var(--line); font: 800 16px WalsonSans, sans-serif; }',
      '.sr-row button:disabled { opacity: .55; }',
      '.sr-again { flex: none; width: 100%; max-width: 360px; background: var(--hl); color: var(--hl-ink); }',
      '.sr-back { height: 40px; padding: 0 12px; border: 0; background: none; color: var(--ink-soft); font: 800 15px WalsonSans, sans-serif; text-decoration: underline; text-underline-offset: 3px; }'
    ].join('\n');
    document.head.appendChild(st);
    // 12/11 가르시아 "아지트 처음 오면 멍카페는 피크타임(러시)이 기본" — 멍카페에 들어올 때마다 러시로 시작(지난번 단골을 골랐어도). 한 번 들어온 뒤 탭으로 고른 건 그 판 동안 그대로
    var mq = /[?&]mode=(reg|rush)\b/.exec(location.search); SH_SAVE.mode = mq && RG ? mq[1] : 'rush'; shStore();   // ?mode=reg — 단골 모드로 열기
    // 자리 — 방 그림 점 → 바닥 칸
    shLoadData();   // shop-data.js + 관리자 초안
    function pt(a) { return E.unP(a[0], a[1]); }
    function ij(a) { return { i: a[0], j: a[1] }; }
    E.SHOP.pt = { door: pt(SH_AT.door), head: pt(SH_AT.head), tail: pt(SH_AT.tail), slot: SH_IJ.slot.map(ij) };
    SH_ROOM.dogs.host = SH_IJ.bar.slice(); E.SHOP.barX = E.P(SH_IJ.bar[0], SH_IJ.bar[1]).x;
    E.SHOP.zMid = (E.P(SH_IJ.bar[0], SH_IJ.bar[1]).y + Math.min.apply(null, SH_IJ.slot.map(function (a) { return E.P(a[0], a[1]).y; }))) / 2;
    E.SHOP.pops = []; E.SHOP.flies = []; E.SHOP.g = null; E.SHOP.intro = null;
    // 화면
    var stage = E.$('stage'), shell = stage.parentNode;
    var bar = E.el('div', 'shopbar'), back = E.el('a', 'shop-back', SH_BACK ? '‹ 뒤로' : '‹ 아지트'); back.href = SH_BACK || 'azit.html';
    bar.appendChild(back); bar.appendChild(E.el('b', 'shop-t', shName())); var lvb = E.el('span', 'shop-lv', ''); lvb.id = 'sh-lv'; bar.appendChild(lvb);
    var qb = E.el('button', 'shop-quit', '멈춤'); qb.type = 'button'; qb.id = 'sh-quit'; qb.hidden = true; qb.setAttribute('aria-label', '잠깐 멈춤'); bar.appendChild(qb);   // 12/08 그만두기 → 12/11 일시정지(그만두기는 멈춤 창 안에)
    // 피버 연출 켬·끔 단추는 12/14 줌을 끄며 뺌(shFxBtn)
    if (window.WalsonCafeSound) bar.appendChild(WalsonCafeSound.button());   // 소리 끄기 — 이 휴대폰에 기억
    qb.addEventListener('click', shPause);
    var pz = E.el('div', 'shpause'); pz.id = 'sh-pause'; pz.hidden = true; pz.setAttribute('role', 'dialog'); pz.setAttribute('aria-modal', 'true');
    var pc = E.el('div', 'shpause-c'); pc.appendChild(E.el('b', 'shpause-t', '잠깐 멈췄어요')); pc.appendChild(E.el('p', 'shpause-p', '시계도 손님도 기다려요'));
    var pgo = E.el('button', 'sx-go', '계속하기'); pgo.type = 'button'; pgo.addEventListener('click', shResume); pc.appendChild(pgo);
    var pq = E.el('button', 'shpause-q', '그만두기'); pq.type = 'button'; pq.addEventListener('click', shQuit); pc.appendChild(pq);
    pz.appendChild(pc); document.body.appendChild(pz);
    ['pointerdown', 'touchstart'].forEach(function (ev) { pz.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    var blk = E.el('div', 'shblock'); blk.id = 'sh-block'; blk.hidden = true; document.body.appendChild(blk);
    ['pointerdown', 'touchstart', 'click'].forEach(function (ev) { blk.addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false }); });
    var hud = E.el('div', 'shophud');
    [['sh-time', '30'], ['sh-combo', ''], ['sh-score', '0점']].forEach(function (a) { var s = E.el('span', a[0], a[1]); s.id = a[0]; hud.appendChild(s); });
    var bkb = E.el('button', 'sh-bk'); bkb.type = 'button'; bkb.id = 'sh-bk'; bkb.hidden = true; hud.insertBefore(bkb, hud.children[1]);   // 단골 모드 [수첩 n] — 지금 자리 손님 주문을 잠깐
    bkb.addEventListener('pointerdown', function (e) { e.preventDefault(); rgPeek(); });
    bkb.addEventListener('click', function (e) { if (e.detail === 0) rgPeek(); });
    var gauge = E.el('div', 'shopgauge'); gauge.id = 'sh-gauge'; var fill = E.el('i'); fill.id = 'sh-fill'; gauge.appendChild(fill);
    shell.insertBefore(bar, stage); shell.insertBefore(hud, stage); shell.insertBefore(gauge, stage);
    E.SHOP.edUI = function () { shEdUI(shell, bar); };
    var cov = E.el('div', 'shopx'); cov.id = 'shopx';
    var card = E.el('div', 'sx-card'); card.id = 'sx-card';
    [['b', 'sx-t'], ['p', 'sx-p'], ['p', 'sx-up'], ['div', 'sx-lv'], ['p', 'sx-goal']].forEach(function (a) { var n = E.el(a[0], a[1]); n.id = a[1]; card.appendChild(n); });
    if (RG) (function () {   // 게임 모드 탭 — [러시] [단골](12/09 가르시아 "게임 모드를 두 가지로 만들어서 선택하게"), 고른 것은 이 휴대폰에 기억(SH_SAVE.mode)
      var md = E.el('div', 'sx-mode'); md.id = 'sx-mode'; md.setAttribute('role', 'tablist'); md.setAttribute('aria-label', '게임 모드');
      [['rush', 'timer', '러시'], ['reg', 'book', '단골']].forEach(function (a) {
        var b = E.el('button'); b.type = 'button'; b.dataset.m = a[0]; b.setAttribute('role', 'tab'); b.innerHTML = shSvgH(a[1], 18) + '<span>' + a[2] + '</span>';
        b.addEventListener('click', function () {
          if (E.SHOP.busy || E.SHOP.intro || (E.SHOP.g && E.SHOP.g.on) || shMode() === a[0]) return;
          SH_SAVE.mode = a[0]; shStore();
          E.SHOP.g = null; E.$('shopres').hidden = true; shHudLast = '';   // 지난 판 결과는 접음
          shCover(null); shHud(); E.kick();
        });
        md.appendChild(b);
      });
      card.insertBefore(md, card.querySelector('#sx-t'));
    })();
    (function () {   // 단계 버튼 줄 양옆 ‹ › — 가려진 단계로 밀어 줌(12/09 가르시아 "스크롤할 때 버튼 달아줘 가려진 거 좌우로 이동")
      var lv = card.querySelector('#sx-lv'), wr = E.el('div', 'sx-lvw'); wr.id = 'sx-lvw'; card.insertBefore(wr, lv);
      var pv = E.el('button', 'sx-ar'), nx = E.el('button', 'sx-ar');
      [[pv, -1, 'M10 3L5 8l5 5', '이전 단계'], [nx, 1, 'M6 3l5 5-5 5', '다음 단계']].forEach(function (a) {
        a[0].type = 'button'; a[0].setAttribute('aria-label', a[3]); a[0].innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + a[2] + '"/></svg>';
        a[0].addEventListener('click', function () { var st = lvStep(); lv.scrollBy({ left: a[1] * (st.n ? st.n * st.w : Math.max(60, lv.clientWidth * 0.7)), behavior: 'smooth' }); });
      });
      wr.appendChild(pv); wr.appendChild(lv); wr.appendChild(nx);
      // 넘칠 땐 줄 너비를 버튼 n개에 딱 맞춰 화살표 옆에서 버튼이 잘리지 않게(12/09 가르시아 "화살표 버튼 옆에 버튼이 짤리지 않게 딱 잘라줘") — 넘길 때도 n개씩, 버튼 칸에 붙음
      function lvStep() {
        var b0 = lv.children[0]; if (!b0) return { n: 0, w: 0 };
        var w = b0.offsetWidth + 6, avail = wr.clientWidth - 2 * 26 - 4 - 4;   // 화살표 둘·틈·줄 안쪽 여백
        return { n: Math.max(1, Math.floor((avail + 6) / w)), w: w };
      }
      function lvFit() {
        lv.style.width = ''; lv.style.flex = '';
        var st = lvStep(), N = lv.children.length;
        if (!st.n || N * st.w - 6 + 4 <= wr.clientWidth) return st;   // 다 들어가면 그대로
        lv.style.flex = '0 0 auto'; lv.style.width = (st.n * st.w - 6 + 4) + 'px';
        return st;
      }
      E.SHOP.lvShow = function (k) {   // k번째(0부터) 단추가 보이게 — 버튼 칸에 맞춰
        var st = lvFit(), N = lv.children.length; if (!st.n || N <= st.n) { lv.scrollLeft = 0; return; }
        lv.scrollLeft = Math.max(0, Math.min(N - st.n, k - Math.floor(st.n / 2))) * st.w;
      };
      E.SHOP.lvArrows = function () {
        var max = lv.scrollWidth - lv.clientWidth, over = max > 2 && lv.children.length > 0;
        wr.classList.toggle('over', over);
        pv.disabled = !over || lv.scrollLeft <= 2; nx.disabled = !over || lv.scrollLeft >= max - 2;
      };
      lv.addEventListener('scroll', E.SHOP.lvArrows, { passive: true });
      addEventListener('resize', function () { var on = lv.querySelector('button.on'); E.SHOP.lvShow(on ? [].indexOf.call(lv.children, on) : 0); E.SHOP.lvArrows(); });
    })();
    // 목표·별 조건 줄은 [더보기] 뒤에 접어 둠(12/09 가르시아 "더보기를 만들고 저걸 가려줘") — 이 화면에서 펼치면 그 판 동안 펼친 채
    var gm = E.el('button', 'sx-gm', '더보기'); gm.type = 'button'; gm.id = 'sx-gm'; gm.setAttribute('aria-expanded', 'false'); gm.setAttribute('aria-controls', 'sx-goal');
    var gl = card.querySelector('.sx-goal'); gl.hidden = true; card.insertBefore(gm, gl);
    // 영업 종료 창에선 단계 줄·더보기를 접어 두고 [다른 단계 고르기] 한 줄(12/18 "너무 많아") — 누르면 펼침
    var lt = E.el('button', 'sx-lvt', '다른 단계 고르기'); lt.type = 'button'; lt.id = 'sx-lvt'; card.insertBefore(lt, card.querySelector('#sx-lvw'));
    lt.addEventListener('click', function () { card.classList.add('lvopen'); var on = card.querySelector('#sx-lv button.on'); if (E.SHOP.lvShow) E.SHOP.lvShow(on ? [].indexOf.call(on.parentNode.children, on) : 0); if (E.SHOP.lvArrows) E.SHOP.lvArrows(); });
    gm.addEventListener('click', function () { var o = gl.hidden; gl.hidden = !o; gm.setAttribute('aria-expanded', String(o)); gm.textContent = o ? '접기' : '더보기'; });
    // 오늘의 바리스타 고르기(12/15 가르시아 "멍카페 링크로만 오면 무조건 포메라니안이 사장 — 견종 바꿀 수 있게"):
    //   우리 개를 아직 안 정한 휴대폰(사진으로 그린 캐릭터 없음 · 프로필 견종 없음)만 처음 카드에 한 줄 — 고르면 아지트 강아지(state.dog)로 저장하고 다시 엶
    var bs = E.el('div', 'sx-boss'); bs.id = 'sx-boss'; bs.hidden = true; card.appendChild(bs);
    var go = E.el('button', 'sx-go', '준비 중…'); go.type = 'button'; go.id = 'sx-go'; go.disabled = true; card.appendChild(go);
    var rs = E.el('button', 'sx-res', '결과 카드 보기 ↓'); rs.type = 'button'; rs.id = 'sx-res'; rs.hidden = true; card.appendChild(rs);
    rs.addEventListener('click', function () { E.$('shopx').hidden = true; E.$('shopres').scrollIntoView({ behavior: 'smooth', block: 'start' }); });   // 창만 닫고 아래 결과로 — 예전엔 처음 판(영업 시작)으로 바꿔 가운데 띄워서 판이 끝나 버린 것처럼 보였음(12/11 가르시아 "짤 구경하려는데 게임 종료가 되버리네")
    var cx = E.el('button', 'sx-x'); cx.type = 'button'; cx.id = 'sx-x'; cx.hidden = true; cx.setAttribute('aria-label', '닫기');   // 영업 종료 창 닫기(12/09 가르시아 "종료하면 화면닫기 버튼도") — 처음 판(영업 시작)으로
    cx.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>'; card.insertBefore(cx, card.firstChild);
    cx.addEventListener('click', function () { if (E.$('sx-card').classList.contains('end')) shCover(null); else location.href = SH_BACK || 'azit.html'; });   // 처음 카드도 가운데 창이라 × = 아지트로(12/11)
    cov.appendChild(card); stage.appendChild(cov);
    var fv = E.el('button', 'sh-fv', '피버! 눌러서 쉬기'); fv.type = 'button'; fv.id = 'sh-fv'; fv.hidden = true; stage.appendChild(fv);
    fv.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); shFeverGo(); });
    fv.addEventListener('click', function (e) { if (e.detail === 0) shFeverGo(); });
    var btns = E.el('div', 'shopbtns'); btns.id = 'sh-btns'; btns.setAttribute('role', 'group'); btns.setAttribute('aria-label', '주문 단추');
    SH_MENU.forEach(function (m, k) {
      var b = E.el('button'); b.type = 'button'; b.setAttribute('aria-label', m.n);
      var e = E.el('span', 'e'), im = new Image(); im.alt = ''; im.src = 'icons/soft/shop/' + m.img + '.webp'; im.onerror = function () { e.textContent = m.e; }; e.appendChild(im);
      b.appendChild(e); b.appendChild(E.el('span', (m.s || m.n).length > 4 ? 'n long' : 'n', m.s || m.n));
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); shopServe(k, b); });
      b.addEventListener('click', function (e) { if (e.detail === 0) shopServe(k, b); });   // 키보드(Enter·Space)로 누른 것만 — 손가락은 pointerdown이 이미 받음
      btns.appendChild(b);
    });
    var res = E.el('section', 'shopres'); res.id = 'shopres'; res.hidden = true;
    var cv = E.el('canvas'); cv.id = 'sr-card'; cv.width = 540; cv.height = 675; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '오늘 영업 결과 카드'); res.appendChild(cv);
    var gb = E.el('div', 'sr-gif'); gb.id = 'sr-gif'; res.appendChild(gb);
    var row = E.el('div', 'sr-row'), sg = E.el('button', '', '짤 저장'), sp = E.el('button', '', '카드 저장');
    sg.type = sp.type = 'button'; sg.id = 'sr-gifsave'; sp.id = 'sr-png'; row.appendChild(sg); row.appendChild(sp); res.appendChild(row);
    var again = E.el('button', 'sr-again', '한 판 더'); again.type = 'button'; again.id = 'sr-again'; res.appendChild(again);
    var back = E.el('button', 'sr-back', '단계 고르기'); back.type = 'button'; back.id = 'sr-back'; res.appendChild(back);   // 결과를 다 보고 처음 판으로(12/11)
    var after = E.$('sheet'); shell.insertBefore(btns, after); shell.insertBefore(res, after);
    E.SHOP.edUI();
    sg.addEventListener('click', function () { shShareSend(E.SHOP.g, 'gif'); });
    sp.addEventListener('click', function () { var g = E.SHOP.g; if (g && g.card) { WalsonSave.save(g.card, 'walson-cafe.png'); try { if (window.WalsonTrack) WalsonTrack.send('share', { what: 'cafe_card', how: 'save' }); } catch (e) { /* 통계 실패는 그냥 */ } } });
    again.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); shStart(); });
    back.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); shCover(null); });
    go.addEventListener('click', shGo);
    // 인트로용 큰 그림 — 방 그림(견종 도트 60~120점·사진 캐릭터 88점)은 당기면 깨져서 원본을 미리 받아 둠(12/08 가르시아 "줌잉하니까 화질 깨짐")
    var hiPic = {};
    function shHiSrc(id) {
      var ds = E.dogSrc[id];
      if (ds && !ds.px) return null;   // 카툰 견종 — 이미 큰 그림
      if (id === E.PHOTO_ID) { var a = window.WalsonDogArt && WalsonDogArt.load(); return a && a.png; }
      if (id === E.OUTFIT_ID) { var o = window.WalsonDogArt && E.RL && WalsonDogArt.outfits()[E.RL.kind()]; return o && o.hi; }
      return E.AZ.DOGS.some(function (d) { return d.id === id; }) ? E.AZ.dogSrc(id) : null;
    }
    function shHiLoad() {
      var id = E.myDogId(), src = shHiSrc(id);
      if (!src || (hiPic[id] && hiPic[id].src === src)) return;
      var k = { src: src, im: null }; hiPic[id] = k;
      E.loadImg(src).then(function (im) { if (im && im.naturalWidth) k.im = im; });
    }
    Promise.all([E.dogsReady, E.photoReady]).then(function () { setTimeout(shHiLoad, 300); });
    // 영업 시작 — 작은 창에서 바리스타 우리 개 인트로 → 3·2·1 → 바로 게임(cafe-intro.js, 12/08 가르시아)
    function shGo() {
      if (E.SHOP.busy || E.SHOP.intro || (E.SHOP.g && E.SHOP.g.on)) return;
      var CI = window.WalsonCafeIntro, id = E.myDogId(), ds = E.dogSrc[id], hp = hiPic[id], hi = hp && hp.src === shHiSrc(id) && hp.im;
      if (!CI) return shStart();
      E.SHOP.busy = true; E.$('shopx').hidden = true; shSnd('start');   // 누른 순간에 소리를 엶(아이폰)
      // 3·2·1이 끝나면 손님이 문으로 우르르 들어옴(12/08 가르시아 "321 끝나면 손님이 들어오는 걸로") — 짧은 방 인트로(긴 '딸랑~ 오픈'은 우리 개 창이 대신)
      function open() { E.SHOP.busy = false; SH_SAVE.intro = 1; shStart(); }
      CI.play({ img: hi || (ds && ds.im), px: hi ? false : ds && ds.px, head: E.heads[id], name: E.myName, lines: shMode() === 'reg' ? RG.talk() : null, onCount: function (ms) { if (E.blReplay) E.blReplay(ms * 0.6); } }).then(open, open);   // 3·2·1 동안 가게 소품이 피어남(12/13)
    }
    stage.addEventListener('pointerdown', function () { if (E.SHOP.intro) shSkip(); });   // 인트로 — 방을 누르면 건너뜀
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'b' || e.key === 'B') && E.SHOP.g && E.SHOP.g.mode === 'reg') { e.preventDefault(); rgPeek(); return; }   // 단골 모드 수첩
      var k = { '1': 0, '2': 1, '3': 2, '4': 3, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2, ArrowUp: 3 }[e.key];
      if (k != null && !btns.children[k].hidden) { e.preventDefault(); shopServe(k, btns.children[k]); }
    });
    // 가게 방으로
    E.AZ.SHOWROOMS.push(SH_ROOM);
    E.SHOP.v = -1 - E.AZ.SHOWROOMS.length;
    E.goTo(E.SHOP.v);
    E.SHOP.cv = E.canvas;
    shCover(null); shHud();
    var ready = Promise.all([E.picsReady, E.dogsReady, E.photoReady]);
    ready.then(function () {
      go.disabled = false; shGoLabel();
      var me = E.myDogId(); if (E.copterOk(me)) E.copterSheet(me).catch(function () { /* 그림 없으면 피버 때 폴짝 */ });
      shWarm(SH_WARM0);
    });
    // 시험: ?auto=간격ms — 저절로 한 판(가끔 틀림)
    var am = /[?&]auto=(\d+)/.exec(location.search);
    if (am) ready.then(function () {
      setTimeout(shStart, 200);
      var iv = setInterval(function () {
        var g = E.SHOP.g; if (!g) return;
        if (g.over) { clearInterval(iv); return; }
        if (!g.on) return;
        if (g.mode === 'reg') { var tc = rgTurn(); if (!tc) return; var mr = Math.random() < 0.08 ? Math.floor(Math.random() * g.st.menu) : tc.want[0]; shopServe(mr, btns.children[mr]); return; }
        var ws = E.SHOP.slot.filter(function (c) { return c && c.st === 'slot' && c.born >= 0 && c.want.length; });
        if (!ws.length) return;
        var m = Math.random() < 0.08 ? Math.floor(Math.random() * shMenuN(g.lv)) : ws[0].want[0];
        shopServe(m, btns.children[m]);
      }, +am[1]);
    });
    window.__shop = function () { return E.SHOP; };
    window.__shopView = function () { return { OX: E.OX, OY: E.OY, VW: E.VW, VH: E.VH }; };   // 시험용 — 방 점 ↔ 화면
  }
  return { shBell, shCamStep, shData, shEdge, shFileText, shFurnThings, shHeInit, shHeSel, shLoadData, shQuiet, shRoomEditable, shopInit, shopThings, shopTick, shopTop };
};
window.WalsonCafeShop.roomEditable = shRoomEditable;
})();
