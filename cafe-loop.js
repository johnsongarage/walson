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
  var IM = {}, MOUTH = {};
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
  // 특이한 견종(12/14 가르시아 "특이한 견종들도 넣어줘") — 멍카페 SH_EXTRA와 같은 일곱: 걷기 컷 없이 도감 그림 한 장(icons/soft/dex)을 통통 튀며 걸림
  var EXTRA = { bichon_cube: 's', poodle_pompom: 's', maltese_long: 's', maltese_pinkear: 's', bulldog: 'm', cattledog: 'ml', vizsla: 'l' };
  var EXTRA_N = { bichon_cube: '곰돌이컷 비숑', poodle_pompom: '폼폼 푸들', maltese_long: '장모 말티즈', maltese_pinkear: '분홍 귀 말티즈', bulldog: '불독', cattledog: '캐틀독', vizsla: '비즐라' };
  var GUESTS = Object.keys(NAMES).concat(Object.keys(EXTRA));
  function sizeK(b) { var e = EXTRA[b]; if (e) return e === 's' ? 0.86 : e === 'ml' ? 1.1 : e === 'l' ? 1.22 : 1; return BIG[b] ? 1.22 : SMALL[b] ? 0.86 : 1; }
  var MENU = ['latte', 'pie', 'puccino', 'americano'];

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
    var C = opt.crowd === false ? 0 : 4, NG = N + C, CS = 0.2;
    var CSPOT = [[540, 852], [660, 892], [780, 930], [480, 945]];
    // 힙합개(12/14 가르시아 "힙합개도 넣어 주지"): 손님 하나(HIP번, 프렌치불독 — 사장이 프렌치면 시바)가 검은 스냅백·선글라스·금목걸이 — 그림 없이 앱이 부착 자리(dog-anchor.js)에 그림,
    //   걸음은 리듬 타듯 까딱, 들어올 때 'YO!' · 주위에 음표. opt.hip === false면 없음.
    var HIP = opt.hip === false ? -1 : 2;
    // 걷기 첫 컷(오른쪽 보기)에서 손으로 잰 자리 — 정수리 hx·hy · 머리 너비 hw · 눈 · 목(자동으로 재면 큰 귀·몸을 머리로 잡아 어긋남)
    var HIPA = { frenchie: { hx: 0.81, hy: 0.2, hw: 0.27, eyes: [[0.805, 0.325], [0.955, 0.3]], nx: 0.8, ny: 0.53, a: 0.05 },
      shiba: { hx: 0.84, hy: 0.13, hw: 0.2, eyes: [[0.868, 0.2]], nx: 0.78, ny: 0.4, a: 0.1, side: 1 } };
    var CT = { run: 1.25, stag: 0.13, order: 1.45, serve: 4.15, sgap: 0.24, fly: 0.4, leave: 5.6, out: 1.35 };

    function loadBreed(b) {
      if (EXTRA[b]) return need(b + '/one', 'icons/soft/dex/' + b + '.webp').then(function (im) {
        if (!MOUTH[b] && im) { var a = window.WalsonAnchor && WalsonAnchor.measure(im, 'f'), m = a && WalsonAnchor.mouth(a); MOUTH[b] = m || { x: 0.62, y: 0.5 }; }
      });
      var ps = [];
      for (var j = 0; j < 6; j++) ps.push(need(b + '/w' + j, 'icons/soft/' + b + '/walk6/' + j + '.webp'));
      return Promise.all(ps).then(function (r) {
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
      var seat = SEATS[k % 3], b = opt.guests[k], st = { hip: k === HIP, b: b, k: k, alpha: 1, flip: false, moving: true, cup: false, bubble: 0, wait: 0, heart: 0 };
      if (u < TL.toSeat) {
        var p = path([DOOR, LANE_IN, seat], ease(u / TL.toSeat) * 0.15 + (u / TL.toSeat) * 0.85);
        st.x = p.x; st.y = p.y; st.alpha = Math.min(1, u / TL.fadeIn);
      } else if (u < TL.leave) {
        st.x = seat[0]; st.y = seat[1]; st.moving = false;
        if (u >= TL.order) st.bubble = Math.min(1, (u - TL.order) / 0.25);
        st.wait = Math.min(1, (u - TL.order) / (TL.serve - TL.order));
        if (u >= TL.serve + TL.fly) { st.cup = true; st.heart = Math.min(1, (u - TL.serve - TL.fly) / 0.25); st.bubble = 0; }
      } else {
        var q = (u - TL.leave) / (TL.end - TL.leave), p2 = path([seat, LANE_OUT, DOOR], q);
        st.x = p2.x; st.y = p2.y; st.flip = true; st.cup = true; st.alpha = Math.min(1, (TL.end - u) / 0.4);
        st.heart = u - TL.leave < 0.6 ? 1 - (u - TL.leave) / 0.6 : 0;
      }
      st.walkT = u;
      return st;
    }
    function menuOf(k) { return MENU[k % MENU.length]; }
    var capInk = null;
    function capCanvas() {   // 산책 모자 그림을 검은 스냅백으로(무늬·주름은 남김)
      if (capInk || !IM.cap) return capInk;
      var im = IM.cap, c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext('2d');
      x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#2e2b33'; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#e0b43a'; x.fillRect(0, c.height * 0.66, c.width, c.height * 0.05);   // 챙 위 금줄
      return (capInk = c);
    }
    function drawHip(g, s, d, top) {   // d = 그린 크기, top = 그림 윗변 y
      var a = HIPA[s.b]; if (!a) return;
      var fl = s.flip ? -1 : 1, left = s.x - d.w / 2;
      function X(nx) { return s.x + (nx - 0.5) * d.w * fl; }
      function Y(ny) { return top + ny * d.h; }
      // 금목걸이 — 목 둘레 반달 + 메달
      var cx = X(a.nx), cy = Y(a.ny), cw = a.hw * d.w * 0.55;
      g.save(); g.strokeStyle = '#e0b43a'; g.lineWidth = Math.max(3, d.h * 0.028); g.lineCap = 'round';
      g.beginPath(); g.ellipse(cx, cy, cw, cw * 0.42, 0, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
      g.strokeStyle = '#9a7320'; g.lineWidth = 1.5; g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#f2c94c'; g.strokeStyle = '#7a5a14'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy + cw * 0.42, d.h * 0.045, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#7a5a14'; g.font = '900 ' + Math.round(d.h * 0.055) + 'px Pretendard, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', cx, cy + cw * 0.42 + 1);
      g.restore();
      // 선글라스 — 눈 자리마다 검은 알 + 테
      var eyes = a.eyes, lr = Math.max(5, a.hw * d.w * (a.side ? 0.2 : 0.17));
      g.save(); g.fillStyle = '#16141a'; g.strokeStyle = '#16141a'; g.lineWidth = Math.max(2, lr * 0.28);
      var pts = eyes.map(function (e) { return [X(e[0]), Y(e[1])]; });
      if (pts.length > 1) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.stroke(); }
      else { g.beginPath(); g.moveTo(pts[0][0], pts[0][1] - lr * 0.2); g.lineTo(X(a.hx - a.hw * 0.45), Y(a.hy + 0.05)); g.stroke(); }   // 옆모습 — 다리가 귀 쪽으로
      pts.forEach(function (q) {
        g.beginPath(); g.ellipse(q[0], q[1], lr * 1.15, lr * 0.85, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(q[0] - lr * 0.4 * fl, q[1] - lr * 0.3, lr * 0.32, lr * 0.18, -0.5 * fl, 0, Math.PI * 2); g.fill(); g.fillStyle = '#16141a';
      });
      g.restore();
      // 스냅백 — 정수리에 비스듬히
      var cap = capCanvas(); if (cap) {
        var w = a.hw * d.w * 1.05, h = w * cap.height / cap.width;
        g.save(); g.translate(X(a.hx), Y(a.hy) + h * 0.22); g.rotate((a.a || 0) * fl - 0.22 * fl); g.scale(fl, 1);
        g.drawImage(cap, -w / 2, -h, w, h); g.restore();
      }
    }
    function crowdAt(j, u) {   // 단체 손님 j(0~3), u = 단체가 들어오기 시작한 뒤 지난 초
      var sp = CSPOT[j], a = u - j * CT.stag, b = opt.guests[N + j], st = { b: b, k: N + j, alpha: 1, flip: false, moving: true, run: true, cup: false, bubble: 0, wait: 0, heart: 0, crowd: true };
      var sv = CT.serve + j * CT.sgap, lv = CT.leave + j * 0.08;
      if (a < 0) return null;
      if (a < CT.run) {
        var p = path([DOOR, [LANE_IN[0] + 40, LANE_IN[1] + 40], sp], ease(a / CT.run) * 0.3 + (a / CT.run) * 0.7);
        st.x = p.x; st.y = p.y; st.alpha = Math.min(1, a / 0.2); st.dust = 1;
      } else if (u < lv) {
        st.x = sp[0]; st.y = sp[1]; st.moving = false;
        if (u >= CT.order + j * 0.1) st.bubble = Math.min(1, (u - CT.order - j * 0.1) / 0.2);
        st.wait = Math.min(1, (u - CT.order) / (sv - CT.order));
        if (u >= sv + CT.fly) { st.cup = true; st.heart = Math.min(1, (u - sv - CT.fly) / 0.2); st.bubble = 0; }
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
      if (since < 0.4) { s.x = x0; s.pose = 'beg'; }                                                   // 방금 냄 — 두 손 번쩍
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

    function drawDogImg(g, im, x, y, h, flip) {   // 발 가운데가 (x, y)
      if (!im) return null;
      var w = h * (im.naturalWidth || im.width) / (im.naturalHeight || im.height);
      g.save(); g.translate(x, y); if (flip) g.scale(-1, 1);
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
      // 손님 — 발이 위인 것부터(뒤 → 앞)
      var gs = [];
      for (var k = 0; k < N; k++) {
        var u = ((t - k * GAP) % T + T) % T;
        if (u < TL.end) gs.push(guestAt(k, u));
      }
      var cu = C ? ((t - CS) % T + T) % T : -1;
      for (var j = 0; j < C; j++) { var cs = crowdAt(j, cu); if (cs) gs.push(cs); }
      gs.sort(function (a, b) { return a.y - b.y; });
      var tops = [];
      gs.forEach(function (s) {
        var h = DOG_H * sizeK(s.b), fr = s.moving ? Math.floor(s.walkT * FPS * (s.run ? 1.8 : 1)) % 6 : 0, im = IM[s.b + '/w' + fr] || IM[s.b + '/one'], one = !IM[s.b + '/w' + fr];
        var bob = s.moving ? 0 : Math.max(0, Math.sin(s.walkT * 7)) * (s.heart ? 5 : 1.5);
        g.globalAlpha = s.alpha;
        // 그림자
        if (s.dust) for (var dq = 0; dq < 3; dq++) {   // 뛰는 먼지
          var dp = ((s.walkT * 3 + dq / 3) % 1), dx = s.x + (s.flip ? 1 : -1) * (h * 0.35 + dp * 40);
          g.fillStyle = 'rgba(255, 250, 240,' + (0.55 * (1 - dp) * s.alpha) + ')'; g.beginPath(); g.arc(dx, s.y - 6 - dp * 14, 7 + dp * 10, 0, Math.PI * 2); g.fill();
        }
        if (s.run && s.moving) bob = Math.abs(Math.sin(s.walkT * 16)) * 7;
        if (s.hip) bob = (s.moving ? Math.abs(Math.sin(s.walkT * 9)) * 10 : Math.abs(Math.sin(s.walkT * 9)) * 6);   // 리듬 타듯 까딱
        if (one && s.moving) bob = Math.abs(Math.sin(s.walkT * (s.run ? 18 : 11))) * (s.run ? 12 : 9);   // 한 장 그림은 통통 튀어 걸음
        g.fillStyle = 'rgba(40, 60, 30, .18)'; g.beginPath(); g.ellipse(s.x, s.y - 2, h * 0.42, h * 0.09, 0, 0, Math.PI * 2); g.fill();
        var d = drawDogImg(g, im, s.x, s.y - bob, h, s.flip);
        if (d && s.hip) drawHip(g, s, d, s.y - bob - d.h);
        if (d && s.cup) {   // 문 잔 — 입 자리에
          var m = MOUTH[s.b] || { x: 0.86, y: 0.42 }, mx = s.x + (m.x - 0.5) * d.w * (s.flip ? -1 : 1), my = s.y - bob - d.h + m.y * d.h;
          drawMenu(g, menuOf(s.k), mx + (s.flip ? -10 : 10), my + 6, h * 0.34);
        }
        g.globalAlpha = 1;
        if (d) tops.push({ s: s, x: s.x, y: s.y - d.h - bob, h: h });
      });
      // 날아가는 잔 — 사장 → 손님
      for (k = 0; k < N; k++) {
        var u2 = ((t - k * GAP) % T + T) % T, f = (u2 - TL.serve) / TL.fly;
        if (f < 0 || f > 1) continue;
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
        if (s.hip) {   // 음표 · 들어올 때 YO!
          g.save(); g.fillStyle = '#2c2018'; g.textAlign = 'center'; g.textBaseline = 'middle';
          for (var nq = 0; nq < 2; nq++) {
            var np = (s.walkT * 0.9 + nq * 0.5) % 1;
            g.globalAlpha = s.alpha * Math.sin(np * Math.PI); g.font = '900 ' + (26 + nq * 6) + 'px sans-serif';
            g.fillText(nq ? '\u266B' : '\u266A', o.x + (nq ? -1 : 1) * (o.h * 0.42 + np * 14), o.y + o.h * 0.15 - np * 60);
          }
          if (s.walkT < TL.toSeat + 0.3) {
            var ya = Math.min(1, s.walkT / 0.2) * Math.min(1, (TL.toSeat + 0.3 - s.walkT) / 0.3);
            g.globalAlpha = ya * s.alpha; g.translate(o.x, o.y - 30); g.rotate(-0.12); g.font = '900 40px Pretendard, sans-serif';
            g.lineWidth = 7; g.strokeStyle = '#2c2018'; g.strokeText('YO!', 0, 0); g.fillStyle = '#f2c94c'; g.fillText('YO!', 0, 0);
          }
          g.restore();
        }
        if (s.bubble > 0) {
          var sc = s.bubble < 1 ? 0.6 + 0.4 * ease(s.bubble) + Math.sin(s.bubble * Math.PI) * 0.15 : 1, bw = 96, bh = 104, bx = o.x, by = o.y - 26;
          if (s.crowd) sc *= 0.82;
          g.save(); g.translate(bx, by); g.scale(sc, sc);
          g.fillStyle = '#fffaf2'; g.strokeStyle = '#2c2018'; g.lineWidth = 4; rr(g, -bw / 2, -bh, bw, bh - 14, 18); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(-10, -15); g.lineTo(0, 2); g.lineTo(10, -15); g.closePath(); g.fill(); g.stroke();
          g.fillRect(-9, -20, 18, 7);
          drawMenu(g, menuOf(s.k), 0, -bh / 2 - 12, 62);
          // 기다림 막대(급하면 빨개짐)
          g.fillStyle = '#e8dcc8'; rr(g, -bw / 2 + 12, -30, bw - 24, 8, 4); g.fill();
          g.fillStyle = s.wait > 0.75 ? '#c9573f' : '#7fae5a'; rr(g, -bw / 2 + 12, -30, (bw - 24) * (1 - s.wait * 0.85), 8, 4); g.fill();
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
      feed: { w: 1080, h: 1350, top: 150, bot: 140, x0: 50, x1: 980, y0: 140 },   // 바탕에서 보일 범위(왼쪽·오른쪽 끝 · 위)
      story: { w: 1080, h: 1920, top: 250, bot: 230, x0: 70, x1: 920, y0: 70 }
    };
    function frame(g, t, W) {
      var L = LAYOUT[opt.size], k = W / L.w, H = Math.round(L.h * k);
      g.save(); g.scale(k, k);
      g.fillStyle = '#2d2620'; g.fillRect(0, 0, L.w, L.h);
      var sh = L.h - L.top - L.bot, sc = L.w / (L.x1 - L.x0);
      g.save(); g.beginPath(); g.rect(0, L.top, L.w, sh); g.clip();
      g.translate(-L.x0 * sc, L.top - L.y0 * sc); g.scale(sc, sc); scene(g, t); g.restore();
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


    function shuffle(not) {   // 걷기 견종에서 뽑되 특이한 견종 둘은 꼭(하나는 단체 손님 안에)
      not = not || [];
      var pool = Object.keys(NAMES).filter(function (b) { return b !== opt.host && not.indexOf(b) < 0; }), ex = Object.keys(EXTRA).filter(function (b) { return not.indexOf(b) < 0; }), out = [];
      function pick(a) { return a.splice(Math.floor(Math.random() * a.length), 1)[0]; }
      while (out.length < NG && pool.length) out.push(pick(pool));
      var have = not.filter(function (b) { return EXTRA[b]; }).length, slots = [Math.floor(Math.random() * N), N + Math.floor(Math.random() * C)];
      for (var i = have; i < 2 && ex.length; i++) { var at = slots[i] != null && slots[i] < out.length ? slots[i] : Math.floor(Math.random() * out.length); out[at] = pick(ex); }
      return out;
    }
    function fill() {
      var hb2 = HIP >= 0 ? (opt.host === 'frenchie' ? 'shiba' : 'frenchie') : null;   // 힙합개 — 걷기 그림 있는 프렌치불독(사장이 프렌치면 시바)
      var gs = (opt.guests || []).filter(function (b, i, A) { return GUESTS.indexOf(b) >= 0 && b !== opt.host && b !== hb2 && A.indexOf(b) === i; });
      if (gs.length < NG) gs = gs.concat(shuffle(gs.concat(hb2 ? [hb2] : [])).filter(function (b) { return gs.indexOf(b) < 0 && b !== hb2; }));
      gs = gs.slice(0, NG);
      if (hb2) { gs.splice(HIP, 0, hb2); gs = gs.slice(0, NG); }
      opt.guests = gs;
    }
    var ok = false;
    function prepare() {
      fill(); ok = false;
      var ps = [need('bg', 'icons/soft/shop/loop-bg.webp'), need('cap', 'icons/soft/2f/acc_cap.webp')];
      if (!opt.hostImg && opt.host) ps.push(loadHost(opt.host));
      MENU.forEach(function (m) { ps.push(need('m/' + m, 'icons/soft/shop/' + m + '.webp')); });
      opt.guests.forEach(function (b) { ps.push(loadBreed(b)); });
      return Promise.all(ps).then(function () { ok = !!IM.bg; return ok; });
    }
    function height(W) { var L = LAYOUT[opt.size || 'feed']; return Math.round(L.h * W / L.w); }
    function gif(o) {   // 한 장씩 그려 바로 묶음(다 들고 있지 않게) — 틀마다 조금씩, 화면이 멈춰 보이지 않게
      o = o || {};
      var W = o.width || 720, H = height(W), c = document.createElement('canvas'); c.width = W; c.height = H;
      var g = c.getContext('2d', { willReadFrequently: true }), n = T * FPS;
      function shot(i) { g.clearRect(0, 0, W, H); frame(g, i / FPS, W); return g.getImageData(0, 0, W, H); }
      return new Promise(function (done, fail) {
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
      });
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
