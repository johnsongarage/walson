// 멍카페 돌아가는 가게 짤(12/14 가르시아 "고화질 짤 · 날지 않아도 · 다양한 강아지들이 쫄래쫄래 와서 자기 메뉴를 챙겨 가는 가게" →
//   "피버 짤이 끊겨 — 평범한 상황을 고화질 전체샷으로"): 게임 화면을 녹화하지 않고 시각 t마다 장면을 처음부터 다시 그린다.
//   손님 다섯이 문 → 카운터 주문 → 잔을 물고 문으로, 사장(우리 개)은 카운터 뒤 커피 머신 ↔ 손님 앞 — 8초 이음매 없이 돎.
//   쓰는 곳: cafe-loop-sian.html(시안) · cafe-shop.js 영업 끝 짤. 밖으로 보내는 것 없음.
//   var L = WalsonCafeLoop.create({ host: 견종 | hostImg: 그림, title, sub, guests: [견종×5], size: 'feed'|'story' })
//   L.prepare() → Promise · L.frame(ctx, t, 너비) · L.gif({ width, step }) → Promise<Blob> · L.video({ step }) → Promise<{ blob, ext }>
(function () {
  'use strict';
  var BR = (window.WALSON_CONFIG && WALSON_CONFIG.brand) || { name: 'WALSON', tagline: '당신과 강아지의 유의미한 산책' };
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var IM = {}, MOUTH = {}, MOUTHB = {};
  // 잔 무는 입 자리 — 걷기 첫 컷(오른쪽 보기) 그림 안 비율, 눈으로 정함(12/18 가르시아 "허스키가 음료 물고 나갈 때 입 위치": 재서 잡으면 허스키는 턱 아래·미니핀은 귀·포메는 뺨 등으로 빗나갔음).
  //   표에 없는 견종만 예전처럼 잼. 걷기 판을 다시 받으면 이 줄도 고친다
  var MOUTH_W6 = { beagle: [0.88, 0.34], bedlington: [0.9, 0.37], bichon: [0.72, 0.49], bordercollie: [0.9, 0.36], chihuahua: [0.9, 0.43], chihuahua_long: [0.92, 0.4], cocker: [0.86, 0.35], corgi: [0.85, 0.45], dachs: [0.9, 0.33], frenchie: [0.91, 0.43], golden: [0.86, 0.34], greyhound: [0.88, 0.35], husky: [0.9, 0.45], jindo: [0.91, 0.35], maltese: [0.84, 0.4], maltipoo: [0.81, 0.42], minpin: [0.9, 0.47], pom: [0.85, 0.37], poodle: [0.77, 0.44], schnauzer: [0.92, 0.4], sheltie: [0.9, 0.34], shiba: [0.93, 0.27], shihtzu: [0.83, 0.35], spitz: [0.92, 0.36], yorkie: [0.89, 0.42] };   // MOUTHB — 두 발 든 컷(앞 보기)의 입 자리
  function load(src) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  function need(key, src) { return IM[key] ? Promise.resolve(IM[key]) : load(BASE + src).then(function (i) { IM[key] = i; return i; }); }
  var NAMES = { poodle: '푸들', maltese: '말티즈', pom: '포메', shiba: '시바', corgi: '코기', beagle: '비글', bichon: '비숑', schnauzer: '슈나우저', golden: '골든',
    jindo: '진돗개', chihuahua: '치와와', yorkie: '요크셔', shihtzu: '시츄', frenchie: '프렌치불독', cocker: '코카', sheltie: '셸티', spitz: '스피츠', maltipoo: '말티푸',
    minpin: '미니핀', chihuahua_long: '장모 치와와', dachs: '닥스훈트', husky: '허스키', bordercollie: '보더콜리', greyhound: '그레이하운드', bedlington: '베들링턴' };
  var BREEDS = Object.keys(NAMES);   // 멍카페 손님 견종 표 SH_BREEDS와 같은 25종(걷기 6컷 있음)
  // 몸 크기(방에서 그리는 키 — azit.html SIZE_K 소형 0.8 · 중형 1 · 대형 1.35를 조금 좁혀서)
  var BIG = { golden: 1, husky: 1, greyhound: 1, bordercollie: 1, jindo: 1, sheltie: 1 };
  var SMALL = { chihuahua: 1, chihuahua_long: 1, maltese: 1, pom: 1, yorkie: 1, minpin: 1, shihtzu: 1, maltipoo: 1, poodle: 1, bichon: 1 };
  // 힙합개(dachs_hiphop — 12/14 가르시아가 준 그림)는 짤마다 꼭 한 번(shuffle·fill)
  // 특이한 견종(12/14 가르시아 "특이한 견종들도 넣어줘") — 멍카페 SH_EXTRA와 같은 일곱: 걷기 컷 없이 도감 그림 한 장(icons/soft/dex)을 통통 튀며 걸림
  var EXTRA = { bichon_cube: 's', poodle_pompom: 's', maltese_long: 's', maltese_pinkear: 's', bulldog: 'm', cattledog: 'ml', vizsla: 'l', dachs_hiphop: 'm' };
  var EXTRA_N = { bichon_cube: '곰돌이컷 비숑', poodle_pompom: '폼폼 푸들', maltese_long: '장모 말티즈', maltese_pinkear: '분홍 귀 말티즈', bulldog: '불독', cattledog: '캐틀독', vizsla: '비즐라', dachs_hiphop: '힙합개' };
  var GUESTS = Object.keys(NAMES).concat(Object.keys(EXTRA));
  function sizeK(b) { var e = EXTRA[b]; if (e) return e === 's' ? 0.86 : e === 'ml' ? 1.1 : e === 'l' ? 1.22 : 1; return BIG[b] ? 1.22 : SMALL[b] ? 0.86 : 1; }
  var MENU = ['latte', 'pie', 'puccino', 'americano'];
  // 몸 자세 컷 높이(azit.html SOFT_PH와 같은 값 — [서기, 조르기, 놀자, 배, 킁킁, 으르렁, 잠, 엎드림, 응가]) — 컷마다 그릴 키를 서기에 맞춰 비율로
  var PH = { beagle: [415,437,415,393,365,388,238,391,400], bedlington: [439,436,407,351,319,366,249,388,410], bichon: [422,475,370,430,351,385,251,397,401], chihuahua: [494,506,399,471,370,450,308,452,480], corgi: [503,566,472,498,315,475,291,486,472], dachs: [433,547,438,448,301,411,245,418,409], frenchie: [566,620,459,555,365,556,364,514,555], golden: [498,528,478,483,452,456,297,440,496], husky: [538,565,474,490,348,478,319,466,492], jindo: [552,576,487,490,496,476,301,489,510], maltese: [560,599,530,388,512,532,365,503,545], pom: [531,545,487,514,488,478,347,462,507], poodle: [260,285,232,237,221,228,150,230,245], schnauzer: [538,569,462,474,456,478,314,484,505], shiba: [551,572,469,480,486,486,288,475,523], spitz: [534,555,480,529,475,484,310,465,494], sheltie: [548,582,540,484,397,469,304,447,496], greyhound: [566,558,531,443,407,499,280,474,519], shihtzu: [411,435,393,361,377,380,247,387,388], minpin: [631,625,480,477,393,609,405,529,594], yorkie: [538,565,451,513,420,445,342,446,516], cocker: [504,552,469,380,424,454,303,465,488], bordercollie: [532,550,500,481,333,476,331,469,510], chihuahua_long: [474,518,410,524,389,443,311,418,470], maltipoo: [544,566,466,519,449,502,332,476,530] };
  // 잠 컷은 견종마다 머리 방향이 다름 — 머리가 왼쪽인 견종(나머지는 오른쪽 = 카운터 쪽)
  var SLEEP_L = { chihuahua: 1, chihuahua_long: 1, maltipoo: 1, spitz: 1 };
  var PN = { stand: 0, beg: 1, bow: 2, sniff: 4, growl: 5, sleep: 6 };
  function cutK(b, cut) { var r = PH[b], i = PN[cut]; return r && i != null ? r[i] / r[0] : ({ beg: 1.1, bow: 0.9, sniff: 0.8, growl: 0.95, sleep: 0.6 })[cut] || 1; }

  function create(opt) {
    opt = opt || {}; opt.size = opt.size || 'feed';
    // ── 가게 바탕 안의 자리(바탕 그림 icons/soft/shop/loop-bg.webp 1250×1190 점 — 빈 가게를 azit.html ?shop=cafe에서 찍은 것) ──
    var BG_W = 1250, BG_H = 1190;
    var DOOR = [118, 628], LANE_IN = [235, 742], LANE_OUT = [330, 820];
    var SEATS = [[622, 712], [740, 768], [852, 826]];           // 카운터 앞 손님 자리(발)
    var HOSTX = [745, 785, 815], MACHINE_X = 712;               // 사장이 서는 곳(카운터 뒤) · 커피 머신 앞
    function backEdge(x) { return 500 + (x - 680) * 0.46; }     // 카운터 윗면 뒤 가장자리 — 사장은 이 선 위만 보임
    var STEAM = [610, 352];
    var DOG_H = 150;   // 중형 손님 키(점)

    // ── 시간표: 8초가 한 바퀴, 손님 다섯이 1.6초 간격 ──
    var T = 8, FPS = 10, N = 5, GAP = T / N;
    var TL = { fadeIn: 0.35, toSeat: 1.7, order: 1.85, serve: 3.3, fly: 0.45, leave: 4.1, end: 7.2 };
    // 우르르 단체 손님(12/14 가르시아 "강아지 우루루 몰리는 상황 추가"): 한 바퀴에 한 번 넷이 한꺼번에 뛰어 들어와 카운터 앞에 몰려 주문 →
    //   사장이 폭풍 서빙(잔 넷이 연달아 날아감) → 같이 우르르 나감. opt.crowd === false면 없음.
    // 단계별 붐빔(12/14 가르시아 "단계별 붐빔"): 그 판 단계(opt.lv)가 높을수록 단체 손님이 많고, 4단계부터 줄 서서 기다리는 손님(Q)이 생김.
    //   단계를 모르면(시안) 예전처럼 단체 넷.
    var LV = opt.lv | 0;
    var C = opt.crowd === false ? 0 : !LV ? 4 : LV <= 1 ? 2 : LV <= 3 ? 3 : LV <= 6 ? 4 : 5;
    var Q = !LV ? 0 : LV <= 3 ? 0 : LV <= 6 ? 1 : LV <= 8 ? 2 : 3;
    var NG = N + C + Q, CS = 0.2;
    var QSPOT = [[318, 668], [452, 712], [246, 650]];   // 줄 서기 줄 앞(문 옆 기둥 사이) — 오른쪽 보고 기다림
    // 특별 손님(멍카페 SH_SP와 같은 셋 — 그 판에 왔으면 짤에도) · 이름표 색은 SH_SP col
    var SP = { fluff: { b: 'bichon', tag: '솜뭉치', col: '#8a6fb0' }, fickle: { b: 'husky', tag: '변덕', col: '#2f6f9a' }, picky: { b: 'chihuahua', tag: '까칠', col: '#b0453b' } };
    var TAG = [], FIX = [];   // 손님 자리마다 이름표(SP 열쇠) · 정해 둔 기분(angry 놓친 손님 · fickle 주문 바꿈)
    // 손님 기분(12/14 가르시아 "기다리다가 쿨쿨 조는 개 · 받아서 신나서 두 발 드는 개 — 랜덤으로"): '' 보통 · doze 기다리다 졸고 잔이 오면 화들짝 ·
    //   cheer 받으면 두 발 들고 폴짝(조금 더 머묾). 짤 만들 때마다 새로 뽑고, 둘 다 한 마리 넘게는 꼭.
    var MOOD = [], CHEER_EX = 0.6, CROWD_EX = 0.5, CPOSE = [];
    function pickMoods() {
      var cp = ['sniff', 'bow', 'dex', 'sniff', 'bow', 'dex'].sort(function () { return Math.random() - 0.5; }); CPOSE = cp.slice(0, C);   // 단체 손님 자세 — 다 다르게
      if (opt.moods) { MOOD = opt.moods.slice(); return; }   // 시험용(시안 ?moods=)
      MOOD = []; for (var i = 0; i < NG; i++) { var r = Math.random(); MOOD.push(FIX[i] || (TAG[i] === 'picky' ? '' : r < 0.28 ? 'doze' : r < 0.62 ? 'cheer' : '')); }
      function any(from, to, not) { var c = []; for (var i = from; i < to; i++) if (MOOD[i] !== not && !FIX[i] && TAG[i] !== 'picky') c.push(i); return c.length ? c[Math.floor(Math.random() * c.length)] : -1; }
      var NC = N + C, a;
      if (MOOD.indexOf('doze') < 0 && (a = C ? any(N, NC, 'cheer') : any(0, N, 'cheer')) >= 0) MOOD[a] = 'doze';   // 오래 기다리는 단체 손님이 조는 게 잘 보임
      if (MOOD.indexOf('cheer') < 0 && (a = any(0, NC, 'doze')) >= 0) MOOD[a] = 'cheer';
    }
    var CSPOT = [[540, 852], [660, 892], [780, 930], [480, 945], [612, 985]];
    var CT = { run: 1.25, stag: 0.13, order: 1.45, serve: 4.15, sgap: 0.24, fly: 0.4, leave: 5.6, out: 1.35 };

    function loadBreed(b) {
      if (EXTRA[b]) return need(b + '/one', 'icons/soft/dex/' + b + '.webp').then(function (im) {
        if (!MOUTH[b] && im) { var a = window.WalsonAnchor && WalsonAnchor.measure(im, 'f'), m = a && WalsonAnchor.mouth(a); MOUTH[b] = m || { x: 0.62, y: 0.5 }; }
      });
      var ps = ['stand', 'sniff', 'bow', 'growl'].map(function (c) { return need(b + '/' + c, 'icons/soft/' + b + '/pose9/' + c + '.webp'); }).concat([need(b + '/dex', 'icons/soft/dex/' + b + '.webp'), need(b + '/sleep', 'icons/soft/' + b + '/pose9/sleep.webp'), need(b + '/beg', 'icons/soft/' + b + '/pose9/beg.webp').then(function (im) {
        if (!MOUTHB[b] && im) { var a = window.WalsonAnchor && WalsonAnchor.measure(im, 'f'), m = a && WalsonAnchor.mouth(a); MOUTHB[b] = m || { x: 0.5, y: 0.36 }; }
      })]);
      for (var j = 0; j < 6; j++) ps.push(need(b + '/w' + j, 'icons/soft/' + b + '/walk6/' + j + '.webp'));
      return Promise.all(ps).then(function (r) {
        if (!MOUTH[b] && MOUTH_W6[b]) MOUTH[b] = { x: MOUTH_W6[b][0], y: MOUTH_W6[b][1] };
        if (!MOUTH[b] && r[0]) {   // 입 자리 — 걷기 첫 컷에서 한 번 잼(오른쪽 보기)
          var a = window.WalsonAnchor && WalsonAnchor.measure(r[0], 'r'), m = a && WalsonAnchor.mouth(a);
          MOUTH[b] = m && m.x > 0.5 ? m : { x: 0.86, y: 0.42 };
        }
      });
    }
    function loadHost(b) {
      return Promise.all([need(b + '/dex', 'icons/soft/dex/' + b + '.webp'), need(b + '/beg', 'icons/soft/' + b + '/pose9/beg.webp'),
        need(b + '/stand', 'icons/soft/' + b + '/pose9/stand.webp')]);
    }
    // ── 그리기 도구 ──
    function lerp(a, b, k) { return a + (b - a) * k; }
    function ease(k) { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
    function path(pts, k) {   // 꺾은 길 위 k(0~1) 자리 — 길이 비례
      var L = [], tot = 0, i;
      for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
      var s = Math.max(0, Math.min(1, k)) * tot;
      for (i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { var q = L[i] ? s / L[i] : 0; return { x: lerp(pts[i][0], pts[i + 1][0], q), y: lerp(pts[i][1], pts[i + 1][1], q), dx: pts[i + 1][0] - pts[i][0] }; } s -= L[i]; }
    }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function heart(g, x, y, s) {
      g.beginPath(); g.moveTo(x, y + s * 0.35);
      g.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45);
      g.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); g.closePath();
    }

    // 손님 하나의 상태(u = 그 손님이 문에 나타난 뒤 지난 초)
    function guestAt(k, u) {
      var md = MOOD[k] || '', ex = md === 'cheer' ? CHEER_EX : 0, lvT = TL.leave + ex, endT = TL.end + ex, got = TL.serve + TL.fly;
      if (md === 'angry') return angryAt(k, u);
      if (u >= endT) return null;
      var seat = SEATS[k % 3], b = opt.guests[k], st = { b: b, k: k, alpha: 1, flip: false, moving: true, cup: false, bubble: 0, wait: 0, heart: 0 };
      if (u < TL.toSeat) {
        var p = path([DOOR, LANE_IN, seat], ease(u / TL.toSeat) * 0.15 + (u / TL.toSeat) * 0.85);
        st.x = p.x; st.y = p.y; st.alpha = Math.min(1, u / TL.fadeIn);
      } else if (u < lvT) {
        st.x = seat[0]; st.y = seat[1]; st.moving = false; st.pose = 'stand';   // 멈춘 걷기 컷 대신 서 있는 자세(12/14 가르시아)
        if (u >= TL.order) st.bubble = Math.min(1, (u - TL.order) / 0.25);
        st.wait = Math.min(1, (u - TL.order) / (TL.serve - TL.order));
        if (u >= got) { st.cup = true; st.heart = Math.min(1, (u - got) / 0.25); st.bubble = 0; }
        moodAt(st, md, u, TL.order + 0.35, got, lvT);
        if (md === 'fickle') {   // 변덕 — 기다리다 주문을 한 번 바꿈 "역시 이거!"
          var swT = TL.order + 0.6;
          if (u < swT) st.menu = MENU[(k + 2) % MENU.length]; else if (u < swT + 0.8) st.say = { t: '역시 이거!', k: (u - swT) / 0.8, col: SP.fickle.col };
        }
        if (TAG[k] === 'picky' && u < got) { st.shake = Math.max(0, st.wait - 0.35); if (st.wait > 0.45) st.pose = 'growl'; }   // 까칠 — 금세 들썩·으르렁
      } else {
        var q = (u - lvT) / (TL.end - TL.leave), p2 = path([seat, LANE_OUT, DOOR], q);
        st.x = p2.x; st.y = p2.y; st.flip = true; st.cup = true; st.alpha = Math.min(1, (endT - u) / 0.4);
        st.heart = u - lvT < 0.6 ? 1 - (u - lvT) / 0.6 : 0;
      }
      st.walkT = u;
      return st;
    }
    // 놓친 손님(12/14) — 주문하고 기다리다 막대가 빨개지면 💢, 잔이 나오기 전에 빈손으로 쿵쿵 나감
    var AG = { mad: TL.serve - 0.35, out: TL.serve + 0.15 };
    function angryAt(k, u) {
      var seat = SEATS[k % 3], b = opt.guests[k], endT = AG.out + (TL.end - TL.leave) * 0.8;
      if (u >= endT) return null;
      var st = { b: b, k: k, alpha: 1, flip: false, moving: true, cup: false, bubble: 0, wait: 0, heart: 0, angry: true };
      if (u < TL.toSeat) {
        var p = path([DOOR, LANE_IN, seat], ease(u / TL.toSeat) * 0.15 + (u / TL.toSeat) * 0.85);
        st.x = p.x; st.y = p.y; st.alpha = Math.min(1, u / TL.fadeIn);
      } else if (u < AG.out) {
        st.x = seat[0]; st.y = seat[1]; st.moving = false;
        if (u >= TL.order) st.bubble = Math.min(1, (u - TL.order) / 0.25) * (u > AG.mad ? Math.max(0, 1 - (u - AG.mad) / 0.2) : 1);
        st.wait = Math.min(1, (u - TL.order) / (AG.mad - TL.order));
        st.pose = u > AG.mad - 0.55 ? 'growl' : 'stand';
        if (u >= AG.mad) { st.mad = u - AG.mad; st.shake = 1; }
      } else {
        var q = (u - AG.out) / (endT - AG.out), p2 = path([seat, LANE_OUT, DOOR], q);
        st.x = p2.x; st.y = p2.y; st.flip = true; st.alpha = Math.min(1, (endT - u) / 0.4); st.mad = u - AG.mad; st.stomp = 1;
      }
      st.walkT = u * (st.stomp ? 1.5 : 1);
      return st;
    }
    // 줄 서서 기다리는 손님(4단계부터) — 자리에서 들썩이며 기다림(가끔 졸기)
    // 줄 서는 손님(12/14 가르시아 "계속 서 있으면 으르렁 · 주문 나오면 다시 웃고 나가게"): 한 바퀴(8초)에 한 마리씩 — 문에서 들어와 줄에 서서 기다림 →
    //   오래 걸리면 으르렁 → 잔이 날아오면 두 발 들고 웃음 → 잔 물고 문으로. 자리마다 시작을 엇갈림.
    var QT = { inE: 1.2, growl: 4.2, cup: 5.4, fly: 0.45, out: 6.6, end: 7.7 };
    function queuePhase(q, t) { return ((t - 0.9 - q * (T / Math.max(Q, 1))) % T + T) % T; }
    function queueAt(q, t) {
      var sp = QSPOT[q], k = N + C + q, u = queuePhase(q, t), st = { b: opt.guests[k], k: k, alpha: 1, flip: false, moving: false, cup: false, bubble: 0, wait: 0, heart: 0, queue: true };
      if (u >= QT.end) return null;
      if (u < QT.inE) { var p = path([DOOR, sp], ease(u / QT.inE) * 0.3 + (u / QT.inE) * 0.7); st.x = p.x; st.y = p.y; st.moving = true; st.alpha = Math.min(1, u / 0.35); }
      else if (u < QT.out) {
        st.x = sp[0]; st.y = sp[1]; st.pose = u < QT.growl ? 'stand' : 'growl';
        if (MOOD[k] === 'doze' && u > QT.inE + 0.5 && u < QT.growl) st.sleep = Math.min(1, (u - QT.inE - 0.5) / 0.3);
        if (u >= QT.growl && u < QT.cup) st.shake = 0.6;
        if (u >= QT.cup + QT.fly) { st.cup = true; st.cheer = u - QT.cup - QT.fly; st.heart = Math.min(1, st.cheer / 0.25); st.pose = ''; }
      } else {
        var q2 = (u - QT.out) / (QT.end - QT.out), p2 = path([sp, DOOR], q2);
        st.x = p2.x; st.y = p2.y; st.moving = true; st.flip = true; st.cup = true; st.alpha = Math.min(1, (QT.end - u) / 0.35);
        st.heart = u - QT.out < 0.5 ? 1 - (u - QT.out) / 0.5 : 0;
      }
      st.walkT = u;
      return st;
    }
    function moodAt(st, md, u, dozeFrom, got, lvT) {   // 자리에서 기다리는 동안의 기분
      if (md === 'doze') {
        if (u >= dozeFrom && u < got - 0.05) st.sleep = Math.min(1, (u - dozeFrom) / 0.3);
        else if (u >= got - 0.05 && u < got + 0.4) st.wake = (u - got + 0.05) / 0.45;   // 화들짝 '!'
      } else if (md === 'cheer' && u >= got + 0.05 && u < lvT - 0.05) st.cheer = u - got - 0.05;
    }
    function angerMark(g, x, y, r) {   // 💢 — 빨간 네 갈래 꺾쇠(이모지 글꼴 없이)
      g.save(); g.translate(x, y); g.strokeStyle = '#d9423a'; g.lineWidth = r * 0.28; g.lineCap = 'round'; g.lineJoin = 'round';
      for (var i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(r * 0.25, r * 0.95); g.quadraticCurveTo(r * 0.32, r * 0.32, r * 0.95, r * 0.25); g.stroke(); g.restore(); }
      g.restore();
    }
    function menuOf(k) { if (TAG[k] === 'fluff') k = N; return MENU[k % MENU.length]; }
    function crowdAt(j, u) {   // 단체 손님 j(0~3), u = 단체가 들어오기 시작한 뒤 지난 초
      var sp = CSPOT[j], a = u - j * CT.stag, b = opt.guests[N + j], st = { b: b, k: N + j, alpha: 1, flip: false, moving: true, run: true, cup: false, bubble: 0, wait: 0, heart: 0, crowd: true };
      var md = MOOD[N + j] || '', sv = CT.serve + j * CT.sgap, lv = CT.leave + j * 0.08 + (md === 'cheer' ? CROWD_EX : 0);
      if (a < 0) return null;
      if (a < CT.run) {
        var p = path([DOOR, [LANE_IN[0] + 40, LANE_IN[1] + 40], sp], ease(a / CT.run) * 0.3 + (a / CT.run) * 0.7);
        st.x = p.x; st.y = p.y; st.alpha = Math.min(1, a / 0.2); st.dust = 1;
      } else if (u < lv) {
        st.x = sp[0]; st.y = sp[1]; st.moving = false;
        st.pose = st.cup || u < CT.run + j * CT.stag + 0.35 ? 'stand' : CPOSE[j] || 'stand';   // 킁킁·엉덩이 번쩍·앉아서 웃기…(12/14 가르시아) st.bubble = Math.min(1, (u - CT.order - j * 0.1) / 0.2);
        st.wait = Math.min(1, (u - CT.order) / (sv - CT.order));
        if (u >= sv + CT.fly) { st.cup = true; st.heart = Math.min(1, (u - sv - CT.fly) / 0.2); st.bubble = 0; }
        if (st.cup) st.pose = 'stand';
        moodAt(st, md, u, CT.order + 0.45 + j * 0.1, sv + CT.fly, lv);
      } else {
        var q = (u - lv) / CT.out; if (q > 1) return null;
        var p2 = path([sp, [LANE_OUT[0] + 30, LANE_OUT[1] + 40], DOOR], q);
        st.x = p2.x; st.y = p2.y; st.flip = true; st.cup = true; st.alpha = Math.min(1, (1 - q) / 0.25); st.dust = 1;
        st.heart = u - lv < 0.5 ? 1 - (u - lv) / 0.5 : 0;
      }
      st.walkT = u;
      return st;
    }

    // 사장 상태 — 앞 손님에게 낸 뒤 → 커피 머신 → 다음 손님 앞
    function hostAt(t) {
      var ev = [];
      for (var k = 0; k < N; k++) ev.push({ t: ((k * GAP + TL.serve) % T + T) % T, k: k });
      ev.sort(function (a, b) { return a.t - b.t; });
      var prev = ev[ev.length - 1], next = ev[0];
      for (var i = 0; i < ev.length; i++) { if (ev[i].t > t) { next = ev[i]; prev = ev[(i - 1 + ev.length) % ev.length]; break; } if (i === ev.length - 1) { prev = ev[i]; next = ev[0]; } }
      var since = ((t - prev.t) % T + T) % T, gap = ((next.t - prev.t) % T + T) % T || T;
      var x0 = HOSTX[prev.k % 3], x1 = HOSTX[next.k % 3], s = { pose: 'dex', flip: false, brew: false };
      if (since < 0.4) { s.x = x0; s.pose = MOOD[prev.k] === 'angry' ? 'dex' : 'beg'; }                                                   // 방금 냄 — 두 손 번쩍
      else if (since < 0.75) { s.x = lerp(x0, MACHINE_X, ease((since - 0.4) / 0.35)); s.pose = 'stand'; s.flip = true; }
      else if (since < gap - 0.55) { s.x = MACHINE_X; s.pose = 'stand'; s.flip = true; s.brew = true; s.brewT = since - 0.75; }
      else { s.x = lerp(MACHINE_X, x1, ease((since - (gap - 0.55)) / 0.4)); s.pose = 'stand'; if (since > gap - 0.15) s.pose = 'dex'; }
      s.hop = s.pose === 'stand' ? Math.abs(Math.sin(t * 14)) * 6 : 0;
      var cu = C ? ((t - CS) % T + T) % T : -1;
      if (cu >= CT.serve - 0.35 && cu < CT.serve + C * CT.sgap + 0.25) {   // 폭풍 서빙 — 카운터를 훑으며 잔을 연달아
        var fq = (cu - CT.serve + 0.35) / (C * CT.sgap + 0.6);
        s.x = lerp(HOSTX[0], HOSTX[2], fq); s.pose = 'beg'; s.flip = false; s.brew = false; s.hop = Math.abs(Math.sin(t * 22)) * 9;
      }
      return s;
    }

    function drawDogImg(g, im, x, y, h, flip, sq) {   // 발 가운데가 (x, y) · sq = 세로 눌림(1 = 그대로, 내려앉을 때 납작)
      if (!im) return null;
      var w = h * (im.naturalWidth || im.width) / (im.naturalHeight || im.height);
      sq = sq || 1;
      g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * (2 - sq), sq);
      g.drawImage(im, -w / 2, -h, w, h); g.restore();
      return { w: w, h: h };
    }
    function drawMenu(g, name, cx, cy, s) {
      var im = IM['m/' + name]; if (!im) return;
      var w = s, h = s * im.naturalHeight / im.naturalWidth; g.drawImage(im, cx - w / 2, cy - h / 2, w, h);
    }

    // ── 장면 한 장(바탕 그림 좌표) ──
    function scene(g, t) {
      g.drawImage(IM.bg, 0, 0);
      // 사장 — 카운터 뒤(윗면 뒤 가장자리 위만 보이게 잘라 그림)
      var hs = hostAt(t), hb = opt.host, him = opt.hostImg || IM[hb + '/' + hs.pose] || IM[hb + '/dex'];
      var hh = DOG_H * 1.35 * (opt.hostK || sizeK(hb)) * (hs.pose === 'dex' || opt.hostImg ? 1 : 0.95);
      var hy = backEdge(hs.x) + hh * 0.42 - hs.hop;
      g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(BG_W, 0); g.lineTo(BG_W, backEdge(BG_W) + 2); g.lineTo(0, backEdge(0) + 2); g.closePath(); g.clip();
      drawDogImg(g, him, hs.x, hy, hh, hs.flip);
      g.restore();
      // 커피 머신 김 — 내리는 동안
      if (hs.brew) {
        for (var i = 0; i < 3; i++) {
          var q = ((hs.brewT * 1.6 + i / 3) % 1), sx = STEAM[0] + Math.sin(q * 6 + i) * 8, sy = STEAM[1] - q * 70;
          g.globalAlpha = 0.75 * (1 - q); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx, sy, 9 + q * 14, 0, Math.PI * 2); g.fill();
        }
        g.globalAlpha = 1;
      }
      drawNap(g, t);
      // 손님 — 발이 위인 것부터(뒤 → 앞)
      var gs = [];
      for (var k = 0; k < N; k++) {
        var u = ((t - k * GAP) % T + T) % T;
        var gq = guestAt(k, u); if (gq) gs.push(gq);
      }
      var cu = C ? ((t - CS) % T + T) % T : -1;
      for (var j = 0; j < C; j++) { var cs = crowdAt(j, cu); if (cs) gs.push(cs); }
      for (var qi = 0; qi < Q; qi++) { var qs2 = queueAt(qi, t); if (qs2) gs.push(qs2); }
      gs.sort(function (a, b) { return a.y - b.y; });
      var tops = [];
      gs.forEach(function (s) {
        var h = DOG_H * sizeK(s.b), fr = s.moving ? Math.floor(s.walkT * FPS * (s.run ? 1.8 : 1)) % 6 : 0, im = IM[s.b + '/w' + fr] || IM[s.b + '/one'], one = !IM[s.b + '/w' + fr];
        var bob = s.moving ? 0 : Math.max(0, Math.sin(s.walkT * 7)) * (s.heart ? 5 : 1.5), sq = 1, dh = h, flip = s.flip, pose = '';
        if (s.sleep && IM[s.b + '/sleep']) { im = IM[s.b + '/sleep']; dh = h * cutK(s.b, 'sleep'); flip = !!SLEEP_L[s.b]; pose = 'sleep'; }   // 쿨쿨 — 엎드려 웅크린 컷
        else if (s.cheer != null && IM[s.b + '/beg']) { im = IM[s.b + '/beg']; dh = h * cutK(s.b, 'beg'); flip = false; pose = 'beg'; }   // 신나서 두 발
        else if (s.pose && !s.moving && IM[s.b + '/' + s.pose]) { im = IM[s.b + '/' + s.pose]; dh = s.pose === 'dex' ? h * 1.02 : h * cutK(s.b, s.pose); flip = false; pose = s.pose; }   // 서기·킁킁·놀자·으르렁·앉아 웃기
        if (s.sleep) { bob = 0; sq = 1 + Math.sin(s.walkT * 3.2) * 0.035; }   // 숨 쉬듯
        if (s.cheer != null) { var cp = (s.cheer * 2.4) % 1; bob = Math.sin(cp * Math.PI) * 22; if (cp > 0.9 || cp < 0.05) sq = 0.9; }   // 폴짝폴짝
        if (s.wake) bob = Math.sin(Math.min(1, s.wake * 1.6) * Math.PI) * 14;   // 화들짝
        if (s.mad != null && !s.moving && s.mad < 0.5) { bob = Math.abs(Math.sin(s.mad * 30)) * 8; sq = 0.94; }   // 💢 — 발 동동
        if (s.look) bob = Math.abs(Math.sin(s.walkT * 9)) * 5;
        g.globalAlpha = s.alpha;
        // 그림자
        if (s.dust) for (var dq = 0; dq < 3; dq++) {   // 뛰는 먼지
          var dp = ((s.walkT * 3 + dq / 3) % 1), dx = s.x + (s.flip ? 1 : -1) * (h * 0.35 + dp * 40);
          g.fillStyle = 'rgba(255, 250, 240,' + (0.55 * (1 - dp) * s.alpha) + ')'; g.beginPath(); g.arc(dx, s.y - 6 - dp * 14, 7 + dp * 10, 0, Math.PI * 2); g.fill();
        }
        if (s.run && s.moving) bob = Math.abs(Math.sin(s.walkT * 16)) * 7;
        if (one && s.moving) {   // 걷기 컷이 없는 한 장 그림은 콩콩 뛰어 옴(12/14 가르시아) — 높이 튀고 내려앉을 때 납작
          var hp = (s.walkT * (s.run ? 3.4 : 2.7)) % 1; bob = Math.sin(hp * Math.PI) * (s.run ? 22 : 18);
          if (hp > 0.9 || hp < 0.06) sq = 0.86;
        }
        if (s.stomp && !one) { bob = Math.abs(Math.sin(s.walkT * 14)) * 7; }   // 쿵쿵 나감
        var shx = s.shake ? Math.sin(s.walkT * 40) * 2.5 * Math.min(1, s.shake * 2) : 0;
        if (shx) { s.x += shx; }
        var shK = Math.max(0.55, 1 - bob / 50);
        g.fillStyle = 'rgba(40, 60, 30, .18)'; g.beginPath(); g.ellipse(s.x, s.y - 2, h * 0.42 * shK, h * 0.09 * shK, 0, 0, Math.PI * 2); g.fill();
        var d = drawDogImg(g, im, s.x, s.y - bob, dh, flip, sq);
        if (d && s.cup && pose === 'beg') {   // 두 발 든 채 — 잔은 입 아래 앞발 사이
          var mb = MOUTHB[s.b] || { x: 0.5, y: 0.36 };
          drawMenu(g, menuOf(s.k), s.x + (mb.x - 0.5) * d.w, s.y - bob - d.h + mb.y * d.h + h * 0.16, h * 0.34);
        } else if (d && s.cup) {   // 문 잔 — 입 자리에
          var m = MOUTH[s.b] || { x: 0.86, y: 0.42 }, mx = s.x + (m.x - 0.5) * d.w * (s.flip ? -1 : 1), my = s.y - bob - d.h + m.y * d.h;
          drawMenu(g, menuOf(s.k), mx + (s.flip ? -10 : 10), my + 6, h * 0.34);
        }
        if (d && TAG[s.k] && SP[TAG[s.k]]) {   // 특별 손님 이름표 — 발밑, 그 강아지 층에(앞 강아지가 가리게)
          var tg = SP[TAG[s.k]];
          g.font = '800 17px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          var tw3 = g.measureText(tg.tag).width + 14; g.fillStyle = tg.col; g.strokeStyle = '#fffaf2'; g.lineWidth = 2.5;
          rr(g, s.x - tw3 / 2, s.y - 4, tw3, 23, 11.5); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillText(tg.tag, s.x, s.y + 8);
        }
        g.globalAlpha = 1;
        if (d) tops.push({ s: s, x: s.x, y: s.y - d.h * sq - bob, h: h, w: d.w, pose: pose });
      });
      // 날아가는 잔 — 사장 → 손님
      for (k = 0; k < N; k++) {
        var u2 = ((t - k * GAP) % T + T) % T, f = (u2 - TL.serve) / TL.fly;
        if (f < 0 || f > 1 || MOOD[k] === 'angry') continue;
        var seat = SEATS[k % 3], x0 = HOSTX[k % 3], y0 = backEdge(x0) - 70, x1 = seat[0] + 40, y1 = seat[1] - DOG_H * sizeK(opt.guests[k]) * 0.6;
        var e = ease(f), fx = lerp(x0, x1, e), fy = lerp(y0, y1, e) - Math.sin(f * Math.PI) * 70;
        g.save(); g.translate(fx, fy); g.rotate(Math.sin(f * Math.PI) * 0.5); drawMenu(g, menuOf(k), 0, 0, 52); g.restore();
      }
      for (j = 0; j < C; j++) {
        var fc = (cu - CT.serve - j * CT.sgap) / CT.fly;
        if (fc < 0 || fc > 1) continue;
        var sp = CSPOT[j], cx0 = lerp(HOSTX[0], HOSTX[2], j / (C - 1)), cy0 = backEdge(cx0) - 70, cx1 = sp[0] + 30, cy1 = sp[1] - DOG_H * sizeK(opt.guests[N + j]) * 0.6;
        var ec = ease(fc);
        g.save(); g.translate(lerp(cx0, cx1, ec), lerp(cy0, cy1, ec) - Math.sin(fc * Math.PI) * 90); g.rotate(Math.sin(fc * Math.PI) * 0.7); drawMenu(g, menuOf(N + j), 0, 0, 52); g.restore();
      }
      for (qi = 0; qi < Q; qi++) {
        var fq2 = (queuePhase(qi, t) - QT.cup) / QT.fly;
        if (fq2 < 0 || fq2 > 1) continue;
        var qsp = QSPOT[qi], qx0 = HOSTX[0] - 40, qy0 = backEdge(qx0) - 70, qx1 = qsp[0] + 20, qy1 = qsp[1] - DOG_H * sizeK(opt.guests[N + C + qi]) * 0.6, eq = ease(fq2);
        g.save(); g.translate(lerp(qx0, qx1, eq), lerp(qy0, qy1, eq) - Math.sin(fq2 * Math.PI) * 110); g.rotate(-Math.sin(fq2 * Math.PI) * 0.8); drawMenu(g, menuOf(N + C + qi), 0, 0, 52); g.restore();
      }
      if (C && cu < 1.6) {   // 단체 손님 알림 — 문 위에 잠깐
        var ba = Math.min(1, cu / 0.15) * Math.min(1, (1.6 - cu) / 0.3), bsc = cu < 0.25 ? 0.7 + 0.3 * ease(cu / 0.25) + Math.sin(cu / 0.25 * Math.PI) * 0.12 : 1;
        g.save(); g.globalAlpha = ba; g.translate(DOOR[0] + 120, DOOR[1] - 270); g.scale(bsc, bsc); g.rotate(-0.06);
        g.font = '900 34px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        var tw2 = g.measureText('단체 손님 우르르!').width + 44;
        g.fillStyle = '#f6c34a'; g.strokeStyle = '#2c2018'; g.lineWidth = 4; rr(g, -tw2 / 2, -30, tw2, 60, 30); g.fill(); g.stroke();
        g.fillStyle = '#2c2018'; g.fillText('단체 손님 우르르!', 0, 2); g.restore();
      }
      // 주문 말풍선 · 하트(맨 위)
      tops.forEach(function (o) {
        var s = o.s;
        if (s.bubble > 0) {
          var sc = s.bubble < 1 ? 0.6 + 0.4 * ease(s.bubble) + Math.sin(s.bubble * Math.PI) * 0.15 : 1, bw = 96, bh = 104, bx = o.x, by = o.y - 26;
          if (s.crowd) sc *= 0.82;
          g.save(); g.translate(bx, by); g.scale(sc, sc);
          g.fillStyle = '#fffaf2'; g.strokeStyle = '#2c2018'; g.lineWidth = 4; rr(g, -bw / 2, -bh, bw, bh - 14, 18); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(-10, -15); g.lineTo(0, 2); g.lineTo(10, -15); g.closePath(); g.fill(); g.stroke();
          g.fillRect(-9, -20, 18, 7);
          drawMenu(g, s.menu || menuOf(s.k), 0, -bh / 2 - 12, 62);
          // 기다림 막대(급하면 빨개짐)
          g.fillStyle = '#e8dcc8'; rr(g, -bw / 2 + 12, -30, bw - 24, 8, 4); g.fill();
          g.fillStyle = s.wait > (s.angry ? 0.55 : 0.75) ? '#c9573f' : '#7fae5a'; rr(g, -bw / 2 + 12, -30, (bw - 24) * (1 - s.wait * 0.85), 8, 4); g.fill();
          g.restore();
        }
        if (s.mad != null) {   // 💢 — 놓친 손님 머리 위(나갈 때도)
          var ma = Math.min(1, s.mad / 0.12), ms = s.mad < 0.3 ? 0.6 + 0.6 * ease(s.mad / 0.3) : 1 + Math.sin(s.mad * 14) * 0.08;
          g.save(); g.globalAlpha = ma * s.alpha; g.translate(o.x + (s.flip ? -1 : 1) * o.w * 0.18, o.y - 14); g.scale(ms, ms); angerMark(g, 0, 0, 27); g.restore();
          if (s.mad < 0.9 && !s.moving) {   // 흥!
            g.save(); g.globalAlpha = Math.min(1, s.mad * 6) * Math.min(1, (0.9 - s.mad) * 5); g.font = '900 30px Pretendard, -apple-system, sans-serif';
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#2c2018';
            g.strokeText('흥!', o.x - o.w * 0.35, o.y - 26 - s.mad * 20); g.fillStyle = '#fffaf2'; g.fillText('흥!', o.x - o.w * 0.35, o.y - 26 - s.mad * 20); g.restore();
          }
        }
        if (s.say) {   // 변덕 — "역시 이거!"
          var sk = s.say.k, sa2 = Math.min(1, sk * 6) * Math.min(1, (1 - sk) * 5);
          g.save(); g.globalAlpha = sa2; g.font = '900 24px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          var tw = g.measureText(s.say.t).width + 22, sy2 = o.y - 150;
          g.fillStyle = s.say.col; g.strokeStyle = '#2c2018'; g.lineWidth = 3; rr(g, o.x - tw / 2, sy2 - 18, tw, 36, 18); g.fill(); g.stroke();
          g.fillStyle = '#ffffff'; g.fillText(s.say.t, o.x, sy2 + 1); g.restore();
        }
        if (s.sleep) {   // Zzz — 머리(오른쪽) 위로 떠오름
          g.save(); g.font = '900 26px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
          var zx = o.x + (o.pose === 'sleep' ? o.w * 0.28 : o.w * 0.2), zy = o.y + (o.pose === 'sleep' ? 8 : 20);
          if (s.bubble > 0) { zx = o.x + o.w * 0.5 + 10; zy = o.y + 30; }   // 주문 말풍선은 피해서
          for (var zi = 0; zi < 3; zi++) {
            var zq = (s.walkT * 0.55 + zi / 3) % 1, zs = 0.7 + zq * 0.7;
            g.globalAlpha = s.sleep * Math.min(1, zq * 4) * (1 - zq) * s.alpha;
            g.save(); g.translate(zx + zq * 26 + Math.sin(zq * 6 + zi) * 5, zy - zq * 62); g.scale(zs, zs);
            g.lineWidth = 6; g.strokeStyle = '#2c2018'; g.strokeText('z', 0, 0); g.fillStyle = '#fffaf2'; g.fillText('z', 0, 0); g.restore();
          }
          g.restore();
        }
        if (s.wake) {   // 화들짝 — 잔이 오면 깸
          var wa = Math.min(1, s.wake * 4) * Math.min(1, (1 - s.wake) * 4);
          g.save(); g.globalAlpha = wa * s.alpha; g.translate(o.x + 8, o.y - 18); g.scale(0.8 + wa * 0.3, 0.8 + wa * 0.3);
          g.font = '900 40px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
          g.lineWidth = 8; g.strokeStyle = '#2c2018'; g.strokeText('!', 0, 0); g.fillStyle = '#f6c34a'; g.fillText('!', 0, 0); g.restore();
        }
        if (s.cheer != null) {   // 신나서 — 머리 둘레 반짝이
          g.save(); g.globalAlpha = Math.min(1, s.cheer * 5) * s.alpha;
          for (var si = 0; si < 4; si++) {
            var sa = si * Math.PI / 2 + 0.4 + s.cheer * 2.2, sr = o.w * 0.48 + Math.sin(s.cheer * 9 + si) * 6;
            var spx = o.x + Math.cos(sa) * sr, spy = o.y + o.h * 0.25 + Math.sin(sa) * sr * 0.55, ss = 7 + Math.abs(Math.sin(s.cheer * 8 + si * 1.7)) * 6;
            g.fillStyle = si % 2 ? '#ffe58a' : '#f6c34a'; g.strokeStyle = '#2c2018'; g.lineWidth = 2;
            g.beginPath(); g.moveTo(spx, spy - ss); g.quadraticCurveTo(spx, spy, spx + ss, spy); g.quadraticCurveTo(spx, spy, spx, spy + ss);
            g.quadraticCurveTo(spx, spy, spx - ss, spy); g.quadraticCurveTo(spx, spy, spx, spy - ss); g.closePath(); g.fill(); g.stroke();
          }
          g.restore();
        }
        if (s.b === 'dachs_hiphop' && s.bubble <= 0) {   // 힙합개 YO!(12/14 가르시아 "힙합개 짤에서 YO 나오게") — 주문 말풍선이 없는 동안 머리 옆에서 통통
          var yp = (s.walkT * 1.6) % 1, ysc = 0.85 + 0.25 * Math.abs(Math.sin(yp * Math.PI)), ya = s.alpha * (s.moving ? 1 : 0.95);
          var yx = o.x + (s.flip ? -1 : 1) * o.h * 0.42, yy = o.y + 4 - Math.abs(Math.sin(s.walkT * 5)) * 6;
          g.save(); g.globalAlpha = ya; g.translate(yx, yy); g.rotate((s.flip ? 0.16 : -0.16) + Math.sin(s.walkT * 6) * 0.06); g.scale(ysc, ysc);
          g.font = '900 40px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#2c2018'; g.strokeText('YO!', 0, 0);
          g.fillStyle = '#f6c34a'; g.fillText('YO!', 0, 0);
          g.restore();
        }
        if (s.heart > 0) {
          g.save(); g.globalAlpha = Math.min(1, s.heart * 1.5) * s.alpha; var hy2 = o.y - 18 - (s.moving ? (1 - s.heart) * 40 : s.heart * 14);
          g.fillStyle = '#e8708f'; g.strokeStyle = '#2c2018'; g.lineWidth = 3; heart(g, o.x, hy2, 22 + s.heart * 4); g.fill(); g.stroke(); g.restore();
        }
      });
    }

    // ── 한 장(피드 4:5 · 스토리 9:16) — 위 띠 · 가게 · 아래 WALSON 두 줄 ──
    var LAYOUT = {
      feed: { w: 1080, h: 1350, top: 150, bot: 140, x0: 50, x1: 980, y0: 140, zin: { x0: 100, y0: 175, w: 840 } },   // 바탕에서 보일 범위(왼쪽·오른쪽 끝 · 위) · zin = 당긴 보기
      story: { w: 1080, h: 1920, top: 250, bot: 230, x0: 70, x1: 920, y0: 70, zin: { x0: 95, y0: 90, w: 800 } }
    };
    // 카메라(12/14 가르시아 "주문 받는 모습 끝부분에 줌아웃해서 카페 전체 한 번 → 다시 줌인"): 평소엔 카운터 쪽으로 당겨 두고,
    //   단체 손님 서빙이 끝날 즈음(5.5초) 가게 전체로 물러났다가 8초째 원래 자리로 — 한 바퀴 길이는 그대로 8초. opt.zoom === false면 늘 전체 대신 예전 보기.
    var CAM = { out0: 5.5, out1: 6.3, in0: 7.2 };
    function camAt(L, sh, t) {
      var A = { x0: L.x0, y0: L.y0, w: L.x1 - L.x0 };
      if (opt.zoom === false) return A;
      var I = L.zin, wFit = BG_H * L.w / sh, ow = Math.max(Math.min(BG_W, wFit), BG_W * 0.95), oh = ow * sh / L.w;
      var O = { x0: (BG_W - ow) / 2, y0: (BG_H - oh) / 2, w: ow };
      var k = t < CAM.out0 ? 0 : t < CAM.out1 ? ease((t - CAM.out0) / (CAM.out1 - CAM.out0)) : t < CAM.in0 ? 1 : 1 - ease((t - CAM.in0) / (T - CAM.in0));
      return { x0: lerp(I.x0, O.x0, k), y0: lerp(I.y0, O.y0, k), w: lerp(I.w, O.w, k) };
    }
    function frame(g, t, W) {
      var L = LAYOUT[opt.size], k = W / L.w, H = Math.round(L.h * k);
      g.save(); g.scale(k, k);
      g.fillStyle = '#2d2620'; g.fillRect(0, 0, L.w, L.h);
      var sh = L.h - L.top - L.bot, v = camAt(L, sh, t), sc = L.w / v.w;
      g.save(); g.beginPath(); g.rect(0, L.top, L.w, sh); g.clip();
      g.translate(-v.x0 * sc, L.top - v.y0 * sc); g.scale(sc, sc); scene(g, t); g.restore();
      // 위 띠
      var nm = opt.title || '멍카페';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffe58a'; g.font = '900 ' + (opt.size === 'story' ? 64 : 56) + 'px Pretendard, -apple-system, sans-serif';
      g.fillText(nm, L.w / 2, L.top * 0.42);
      g.fillStyle = '#ffffff'; g.font = '700 ' + (opt.size === 'story' ? 36 : 32) + 'px Pretendard, -apple-system, sans-serif';
      g.fillText(opt.sub || '피크타임 · 주문 밀려드는 중', L.w / 2, L.top * 0.42 + (opt.size === 'story' ? 66 : 54));
      // 아래 WALSON 두 줄
      var by = L.h - L.bot / 2;
      g.fillStyle = '#ffffff'; g.font = '900 46px Pretendard, -apple-system, sans-serif'; g.fillText(BR.name, L.w / 2, by - 22);
      g.fillStyle = 'rgba(255,255,255,.78)'; g.font = '700 28px Pretendard, -apple-system, sans-serif'; g.fillText(BR.tagline, L.w / 2, by + 24);
      g.restore();
      return H;
    }


    function shuffle(not) {   // 걷기 견종에서 아무거나
      not = not || [];
      var pool = Object.keys(NAMES).filter(function (b) { return b !== opt.host && not.indexOf(b) < 0; }), out = [];
      while (out.length < NG && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      return out;
    }
    function fill() {   // 들어온 손님(판에 온 견종) 먼저 · 모자라면 아무거나 — 힙합개는 꼭, 다른 특이 견종도 하나는 꼭(단체 손님 안에)
      // ① 정해 둔 자리(12/14 가르시아 "놓친 손님 💢 · 특별 손님"): 솜뭉치 = 단체 셋이 비숑 · 변덕 허스키·까칠 치와와 = 보통 손님 자리 ·
      //    놓친 손님(opt.lost — 그 판에 💢로 나간 견종, 둘까지) = 보통 손님 자리에서 기다리다 화내고 빈손으로 나감
      var res = [], sp = opt.specials || [], lost = (opt.lost || []).filter(function (b) { return GUESTS.indexOf(b) >= 0 && b !== opt.host; });
      TAG = []; FIX = [];
      function rs(from, to) { var c = []; for (var i = from; i < to; i++) if (!res[i]) c.push(i); return c.length ? c[Math.floor(Math.random() * c.length)] : -1; }
      function takeLost(b) { var li = lost.indexOf(b); if (li >= 0) { lost.splice(li, 1); return true; } return false; }
      if (sp.indexOf('fluff') >= 0 && C >= 3) for (var fi = 0; fi < 3; fi++) { res[N + fi] = SP.fluff.b; TAG[N + fi] = 'fluff'; }
      ['picky', 'fickle'].forEach(function (k) {
        if (sp.indexOf(k) < 0) return; var at = rs(0, N); if (at < 0) return;
        res[at] = SP[k].b; TAG[at] = k; FIX[at] = takeLost(SP[k].b) ? 'angry' : k === 'fickle' ? 'fickle' : '';
      });
      var mad = FIX.filter(function (m) { return m === 'angry'; }).length;
      lost.forEach(function (b) { if (mad >= 2) return; var at = rs(0, N); if (at < 0) return; res[at] = b; FIX[at] = 'angry'; mad++; });
      // ② 나머지 자리 — 들어온 손님(판에 온 견종) 먼저, 모자라면 아무거나
      var want = (opt.guests || []).filter(function (b, i, A) { return GUESTS.indexOf(b) >= 0 && b !== opt.host && A.indexOf(b) === i && res.indexOf(b) < 0; });
      var fans = {}; want.forEach(function (b) { fans[b] = 1; });
      var used = res.filter(Boolean), pool = want.concat(shuffle(used.concat(want)).filter(function (b) { return want.indexOf(b) < 0; }));
      var gs = [];
      for (var gi = 0; gi < NG; gi++) gs.push(res[gi] || pool.shift() || shuffle()[0]);
      function free(from, to) {   // 힙합개·특이 견종을 넣을 자리 — 정해 둔 자리·판에 온 견종·특이 견종이 아닌 곳 먼저
        var c = [], c2 = [], i;
        for (i = from; i < to; i++) if (!res[i] && !EXTRA[gs[i]]) (fans[gs[i]] ? c2 : c).push(i);
        c = c.length ? c : c2; return c.length ? c[Math.floor(Math.random() * c.length)] : -1;
      }
      if (gs.indexOf('dachs_hiphop') < 0 && opt.host !== 'dachs_hiphop') { var at = free(0, N); if (at < 0) at = free(0, NG); gs[at < 0 ? 1 : at] = 'dachs_hiphop'; }
      if (!gs.some(function (b) { return EXTRA[b] && b !== 'dachs_hiphop'; })) {
        var ex = Object.keys(EXTRA).filter(function (b) { return b !== 'dachs_hiphop'; }), at2 = free(N, N + C); if (at2 < 0) at2 = free(0, NG);
        if (at2 >= 0) gs[at2] = ex[Math.floor(Math.random() * ex.length)];
      }
      opt.guests = gs;
      pickMoods();
    }
    // 구석 테이블에서 조는 손님(12/14 가르시아 "가끔이야"): 짤 열에 넷쯤만(opt.nap true/false로 정할 수 있음) — 문 아래 왼쪽 앞,
    //   테이블 옆 의자 방석 위에 몸 자세 판 잠 컷(눈 감고 웅크림)으로 새근새근 + Zzz, 가끔 '!' 하고 움찔했다 다시 잠. 테이블·의자는 모델하우스 소품 그림.
    var NAP = { tx: 268, ty: 884, cx: 182, cy: 948, cw: 92 }, napB = '';
    function pickNap() {
      var on = opt.nap != null ? !!opt.nap : Math.random() < 0.4;
      if (!on) { napB = ''; return; }
      var pool = BREEDS.filter(function (b) { return b !== opt.host && opt.guests.indexOf(b) < 0; });
      napB = opt.napB || pool[Math.floor(Math.random() * pool.length)] || 'maltese';
    }
    function drawNap(g, t) {
      if (!napB) return;
      var tb = IM['f/table'], ch = IM['f/chair'], dg = IM[napB + '/sleep'];
      if (tb) {   // 테이블은 의자 뒤 — 위에 식은 라떼
        var tw = 112, th = tw * tb.naturalHeight / tb.naturalWidth; g.drawImage(tb, NAP.tx - tw / 2, NAP.ty - th, tw, th);
        drawMenu(g, 'latte', NAP.tx - tw * 0.08, NAP.ty - th * 0.9, 32);
      }
      if (!ch) return;
      var cw = NAP.cw, chh = cw * ch.naturalHeight / ch.naturalWidth, x0 = NAP.cx - cw / 2, y0 = NAP.cy - chh;
      g.drawImage(ch, x0, y0, cw, chh);
      if (!dg) return;
      // 방석 가운데(그림 0.57, 0.6)에 웅크려 — 숨 쉬듯 부풀고, 6.5초에 한 번 움찔(살짝 들썩 + !)
      var sx = x0 + cw * 0.56, sy = y0 + chh * 0.6, c = (t % 6.5) / 6.5, jerk = c > 0.7 && c < 0.8 ? Math.sin((c - 0.7) / 0.1 * Math.PI) : 0;
      var dw = cw * 1.32 * Math.min(1.15, sizeK(napB)), dh = dw * dg.naturalHeight / dg.naturalWidth, br = Math.sin(t * Math.PI * 2 / 1.6);
      g.save(); g.translate(sx, sy - jerk * 10); g.scale(SLEEP_L[napB] ? -1 : 1, 1 + br * 0.025 + jerk * 0.05); g.drawImage(dg, -dw / 2, -dh, dw, dh); g.restore();   // 머리가 카페(오른쪽) 쪽으로
      g.save(); g.font = '900 24px Pretendard, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (c < 0.66) for (var zi = 0; zi < 2; zi++) {
        var zq = ((t % 2.2) / 2.2 + zi / 2) % 1; g.globalAlpha = Math.min(1, zq * 4) * (1 - zq) * Math.min(1, (0.66 - c) * 20);
        g.save(); g.translate(sx + dw * 0.3 + zq * 20, sy - dh - 6 - zq * 38); g.scale(0.7 + zq * 0.6, 0.7 + zq * 0.6);
        g.lineWidth = 6; g.strokeStyle = '#2c2018'; g.strokeText('z', 0, 0); g.fillStyle = '#fffaf2'; g.fillText('z', 0, 0); g.restore();
      } else if (c > 0.7 && c < 0.9) {
        g.globalAlpha = Math.min(1, (c - 0.7) * 25) * Math.min(1, (0.9 - c) * 15); g.lineWidth = 7; g.strokeStyle = '#2c2018';
        g.strokeText('!', sx + dw * 0.32, sy - dh - 14); g.fillStyle = '#f6c34a'; g.fillText('!', sx + dw * 0.32, sy - dh - 14);
      }
      g.restore();
    }
    var ok = false;
    function prepare() {
      fill(); pickNap(); ok = false;
      var ps = [need('bg', 'icons/soft/shop/loop-bg.webp')];
      if (!opt.hostImg && opt.host) ps.push(loadHost(opt.host));
      MENU.forEach(function (m) { ps.push(need('m/' + m, 'icons/soft/shop/' + m + '.webp')); });
      if (napB) ps.push(need('f/table', 'icons/soft/fix/table_small.webp'), need('f/chair', 'icons/soft/new/house_chair2.webp'), need(napB + '/sleep', 'icons/soft/' + napB + '/pose9/sleep.webp'));
      opt.guests.forEach(function (b) { ps.push(loadBreed(b)); });
      return Promise.all(ps).then(function () { ok = !!IM.bg; return ok; });
    }
    function height(W) { var L = LAYOUT[opt.size || 'feed']; return Math.round(L.h * W / L.w); }
    function gif(o) {   // 한 장씩 그려 바로 묶음(다 들고 있지 않게) — 틀마다 조금씩, 화면이 멈춰 보이지 않게
      o = o || {};
      var W = o.width || 720, H = height(W), c = document.createElement('canvas'); c.width = W; c.height = H;
      var g = c.getContext('2d', { willReadFrequently: true }), n = T * FPS;
      function shot(i) { g.clearRect(0, 0, W, H); frame(g, i / FPS, W); return g.getImageData(0, 0, W, H); }
      // 일꾼(Web Worker)이 되면 화면 쪽은 장면 그리기만 — 한 틀에 한 장, 사이사이 쉬며(12/15 끝난 뒤 버벅임)
      if (window.WalsonGif.async && typeof Worker === 'function') return gifAsync().catch(function () { return gifMain(); });
      return gifMain();
      function rest(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
      function gifAsync() {
        var sample = [], i = 0, k = 0, picks = [];
        for (var j = 0; j < n; j += Math.ceil(n / 8)) picks.push(j);
        function takeSample() { if (k >= picks.length) return Promise.resolve(); sample.push(shot(picks[k++])); return rest(30).then(takeSample); }
        return takeSample().then(function () {
          var enc = window.WalsonGif.async(W, H, sample); sample = null;
          if (!enc) throw new Error('no worker');
          var last = enc.ready;
          function next() {
            if (i >= n) return last.then(function () { return enc.end(); }).then(function (a) { return window.WalsonGif.blob(a); });
            return rest(o.gap || 34).then(function () {
              var f = shot(i); i++;
              var p = last.then(function () { return enc.add(f, Math.round(100 / FPS)); });   // 일꾼이 앞 장을 받은 뒤 넘김 — 점 판이 쌓이지 않게
              last = p; if (o.step) o.step(i, n);
              return (i % 2 ? Promise.resolve() : p).then(next);   // 많아야 두 장만 기다리는 중
            });
          }
          return next().catch(function (e) { enc.stop(); throw e; });
        });
      }
      function gifMain() { return new Promise(function (done, fail) {
        var sample = [], i;
        for (i = 0; i < n; i += Math.ceil(n / 8)) sample.push(shot(i));   // 색 고르기용 몇 장
        var enc = window.WalsonGif.stream(W, H, sample); sample = null; i = 0;
        (function step() {
          try {
            var lim = performance.now() + (o.budget || 24);
            while (i < n && performance.now() < lim) { enc.add(shot(i), Math.round(100 / FPS)); i++; }
            if (o.step) o.step(i, n);
            if (i < n) return setTimeout(step, 0);
            done(window.WalsonGif.blob(enc.end()));
          } catch (e) { fail(e); }
        })();
      }); }
    }
    function video(o) {   // 두 바퀴(16초)를 실제 시간으로 녹화 — mp4가 되면 mp4, 아니면 webm
      o = o || {};
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return Promise.reject(new Error('이 브라우저는 동영상 만들기를 못 해요'));
      var types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], type = '';
      for (var j = 0; j < types.length; j++) if (MediaRecorder.isTypeSupported(types[j])) { type = types[j]; break; }
      var L = LAYOUT[opt.size || 'feed'], c = document.createElement('canvas'); c.width = L.w; c.height = L.h; var g = c.getContext('2d');
      frame(g, 0, L.w);
      return new Promise(function (done, fail) {
        var rec, chunks = [];
        try { rec = new MediaRecorder(c.captureStream(FPS), type ? { mimeType: type, videoBitsPerSecond: 8000000 } : { videoBitsPerSecond: 8000000 }); }
        catch (e) { return fail(e); }
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () { var mt = rec.mimeType || type || 'video/webm'; done({ blob: new Blob(chunks, { type: mt }), ext: /mp4/.test(mt) ? 'mp4' : 'webm' }); };
        rec.start();
        var s0 = performance.now(), dur = 2 * T * 1000;
        (function rf() {
          var el = performance.now() - s0;
          if (el >= dur) { rec.stop(); return; }
          frame(g, (el / 1000) % T, L.w); if (o.step) o.step(el, dur);
          requestAnimationFrame(rf);
        })();
      });
    }
    return { opt: opt, prepare: prepare, ready: function () { return ok; }, frame: frame, height: height, gif: gif, video: video, shuffle: function () { opt.guests = shuffle(); }, T: T, FPS: FPS, N: NG };
  }
  window.WalsonCafeLoop = { create: create, BREEDS: BREEDS, NAMES: NAMES, GUESTS: GUESTS, EXTRA_N: EXTRA_N };
})();
