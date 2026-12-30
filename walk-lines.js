// 산책 중 선 그림 세계(12/19 가르시아 "일단 이 연출을 메인에 적용해 볼 거야 — 핀 박는 건 그대로, 색상만 맞춰 줘") — 전역 window.WalsonWalkLines.
// 시안 mungmaeul3-sian.html의 LW(선 세계)에서 산책 중 부분을 그대로 옮김: 오트밀 바탕 위 가운데로 걸어 올라가는 발자국 줄(가끔 킁킁 옆얼굴) ·
//   뒷길을 지나가는 이웃(견주 + 견종 걷기 선 · 개모차 · 멈춰 킁킁/으르렁/응가 — 목줄로 당겨 올리는 그림 없음) · [끝내기] 처음 누르면 드러눕는 강아지.
// 그림만 그린다 — 위치·기록은 읽지도 보내지도 않는다. 시안 쪽을 고치면 여기도(전봇대·돌아옴 같은 시안 전용 장면은 안 씀).
// 쓰는 법: WalsonWalkLines.mount(화면 칸, { bounds: function (W, H) { return { top, bot }; }, elapsed: function () { return 산책 ms; } }) → .start() · .stop() · .flop(true|false) · .pole('pass'|'mark')
//   elapsed를 주면 전봇대가 정해진 때 저절로(A), .pole('mark')는 소변 핀 반응(C).
(function () {
  var ELAPSED = null, walkEl = null, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, DASH = false, BOUNDS = null, dogImg = null, OPT = {};   // OPT — 시안만 쓰는 옵션(ramp·passAt·poleAt·hush), 비면 예전 그대로
  function srcOf(id) { return (window.WalsonAzit && WalsonAzit.dogSrc) ? WalsonAzit.dogSrc(id) : 'icons/soft/dex/' + id + '.webp'; }
  function build() {
  var LW = (function () {
    var cv = document.getElementById('lwc'), cx = cv.getContext('2d'), W = 0, H = 0, mode = '', t0 = 0, opt = {}, raf = 0;
    var INK = '#3a2a1c', SOFT = 'rgba(58,42,28,';
    var DPR = 1;
    function size() { var r = cv.getBoundingClientRect(), d = DPR = mode === 'walk' ? 1.5 : Math.min(2, Math.max(1.5, devicePixelRatio || 1)); /* 12/20 렉 — 산책 중 화면 가득 캔버스는 1.5배로(2배면 칠할 점이 1.8배) */ /* 축소해 볼 때(배율 1 아래)도 캔버스는 1.5배 이상 — 선이 얇아져 끊기지 않게 */ W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
    // 12/22 가르시아 "소변을 전봇대에 누고서 그림이 멈춰있는 버그" — 아이폰 iOS 15 이하엔 roundRect가 없어 말풍선에서 오류가 나며 그리기가 통째로 멈췄음 → 직접 그림
    function rrect(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
    function paw(x, y, a, k, al, fill) {   // 발자국 하나(선) — 받은 그림이 있으면 그 그림
      if (typeof trailPic === 'function' && trailPic('paw', x, y, a, 24 * k, Math.min(1, al * 1.25))) return;
      cx.save(); cx.translate(x, y); cx.rotate(a); cx.scale(k, k); cx.globalAlpha = al;
      cx.strokeStyle = INK; cx.fillStyle = SOFT + '.12)'; cx.lineWidth = 1.8 / k; cx.lineJoin = 'round';
      cx.beginPath(); cx.moveTo(-8, 4); cx.bezierCurveTo(-9, -4, 9, -4, 8, 4); cx.bezierCurveTo(7, 9, -7, 9, -8, 4); cx.closePath(); if (fill) cx.fill(); cx.stroke();
      [[-9, -7, 2.6], [-3.4, -12, 2.8], [3.4, -12, 2.8], [9, -7, 2.6]].forEach(function (o) { cx.beginPath(); cx.ellipse(o[0], o[1], o[2], o[2] * 1.25, 0, 0, 7); if (fill) cx.fill(); cx.stroke(); });
      cx.restore();
    }
    var STEP = 46, LANE = 15;
    // 받은 그림(있으면 선 그림 대신) — icons/walk-trail/nose.webp·paw.webp, 없으면 아래 선 그림
    var TRAIL = {}; ['nose', 'paw', 'flop'].forEach(function (n) { var im = new Image(); im.onload = function () { TRAIL[n] = im; }; im.src = 'icons/walk-trail/' + n + '.webp'; });
    function trailPic(n, x, y, a, h, al) { var im = TRAIL[n]; if (!im) return false; var w = h * im.width / im.height; cx.save(); cx.translate(x, y); cx.rotate(a); cx.globalAlpha = al; cx.drawImage(im, -w / 2, -h / 2, w, h); cx.restore(); return true; }
    function sniffMark(x, y, left, al, el) {   // 선으로 그린 코(콧구멍 둘) + 위로 오르는 냄새 물결 둘 — 이모지 대신 발자국과 같은 선
      var s2 = left ? -1 : 1;
      if (TRAIL.nose) {   // 12/19 둘째 판 — 옆얼굴로 킁킁(냄새 표시 선은 그림에 있음), 발자국 줄 쪽을 봄 · 코를 살짝 까딱
        var im = TRAIL.nose, hh = 34, ww2 = hh * im.width / im.height, nod = Math.sin(el / 140) > .3 ? .08 : 0;
        cx.save(); cx.translate(x, y); if (!left) cx.scale(-1, 1); cx.rotate(nod); cx.globalAlpha = Math.min(1, al * 1.2);
        cx.drawImage(im, -ww2 / 2, -hh / 2, ww2, hh); cx.restore();
        return;
      }
      cx.save(); cx.translate(x, y); cx.globalAlpha = al; cx.strokeStyle = INK; cx.fillStyle = SOFT + '.12)'; cx.lineWidth = 1.6; cx.lineJoin = 'round'; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(-9, -3); cx.bezierCurveTo(-9, -9, 9, -9, 9, -3); cx.bezierCurveTo(9, 3, 3, 6, 0, 6); cx.bezierCurveTo(-3, 6, -9, 3, -9, -3); cx.closePath(); cx.fill(); cx.stroke();   // 코
      cx.fillStyle = INK; [-1, 1].forEach(function (q) { cx.beginPath(); cx.ellipse(q * 3.6, -1.5, 1.7, 2.3, q * .5, 0, 7); cx.fill(); });   // 콧구멍
      waves(s2, al, el);
      cx.restore();
    }
    function waves(s2, al, el) {   // 코 바깥쪽 위로 오르는 냄새 물결 둘
      var w = Math.sin(el / 260) * 1.2;   // 물결이 살랑
      [0, 1].forEach(function (i) {
        cx.globalAlpha = al * (.75 - i * .25); var bx = s2 * (13 + i * 7), by = -6 - i * 3;
        cx.beginPath(); cx.moveTo(bx, by); cx.quadraticCurveTo(bx + s2 * 4 + w, by - 5, bx, by - 10); cx.quadraticCurveTo(bx - s2 * 4 + w, by - 15, bx, by - 20); cx.stroke();
      });
    }
    // ── 지나가는 이웃(12/19 가르시아 "강아지랑 산책 중인 다른 사람들을 산책 모드에 — 선으로" → "나만 산책 중인 게 아니라는 느낌") ──
    // 개 눈높이 — 사람은 무릎 아래 다리·리드줄만, 개는 온몸. 아주 가끔·한 팀씩·옅게, 글자·숫자 없음(지금 걷는 진짜 사람인 척 안 함 — 분위기 연출)
    // 12/19 가르시아 "모션이 멀쩡한 강아지로 · 시바는 빼줘 · 짧은 다리 강아지들 위주로 · 다양한 견종(가만히 서 있을 땐 특히)" — 걷기 6컷이 고른 짧은 다리 견종
    // 12/19 같은 날 "크기를 줄였으니 각종 견종들 다 나와도 될 것 같다" — 걷기 6컷 있는 견종 모두(미용 푸들·시바는 그대로 뺌), 키는 크기대로
    var PASS_DOGS = [['chihuahua', 44], ['chihuahua_long', 46], ['yorkie', 44], ['minpin', 46], ['maltese', 48], ['pom', 48], ['shihtzu', 48], ['bichon', 50], ['maltipoo', 50],
      ['dachs', 52], ['corgi', 54], ['frenchie', 54], ['schnauzer', 54], ['spitz', 56], ['beagle', 58], ['cocker', 58], ['sheltie', 62], ['bedlington', 62], ['jindo', 66], ['bordercollie', 66],
      ['golden', 72], ['husky', 72], ['greyhound', 74]], PD = {};   // 견종 · 화면 키
    // 정면(서 있는 상대)·개모차 얼굴은 그림이 많은 쪽이 좋아 더 넓게 — 걷기 그림 없는 견종도
    var FRONT_DOGS = PASS_DOGS.filter(function (d) { return d[1] <= 54; }).map(function (d) { return d[0]; }).concat(['beagle', 'cocker', 'minpin', 'spitz', 'bulldog', 'maltese_pinkear', 'chihuahua_long']);   // 미용한 푸들(poodle·poodle_pompom)은 뺌 — 12/19 가르시아 "선으로 그리면 형상이 너무 일그러지네"
    function lineOf(src, h, cb) { var im = new Image(); im.onload = function () { cb(lineDog({ width: h * im.naturalWidth / im.naturalHeight, height: h }, im, false)); }; im.src = src; }
    // 12/20 렉 — 선 그림은 미리 구워 둔 것(icons/line/dog — _dev/walk-lines-bake.js)을 받기만, 없으면 예전처럼 휴대폰에서 만듦
    var LINE_V = 1;
    function bakedOf(b, name, h, src, cb) { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { lineOf(src, h, cb); }; im.src = 'icons/line/dog/' + b + '/' + name + '.webp?v=' + LINE_V; }
    // 12/28 산책 비평 12번 — 들어서자마자 그림 170여 장을 한꺼번에 받던 것을 나눠 받음: 처음엔 첫 이웃에 쓸 것만, 나머지는 이웃이 한 팀 지나갈 때마다 조금씩
    function warmFront(b) { PD[b] = PD[b] || { h: 52, f: [] }; if (PD[b].fw) return; PD[b].fw = 1; bakedOf(b, 'front', 52 * 1.25, srcOf(b), function (c) { PD[b].front = c; }); }   // 정면(앉은 그림)
    var FORCE_FRONT = /[?&]pass=(front|stay)/.test(location.search);
    function warmDog(d) {   // 견종 그림은 필요할 때 받음(23종 × 10장을 처음에 다 받지 않게)
      if (PD[d[0]] && PD[d[0]].warm) return; PD[d[0]] = PD[d[0]] || { h: 52, f: [] }; PD[d[0]].warm = 1;
      PD[d[0]].h = d[1];
      bakedOf(d[0], 'growl', d[1], 'icons/soft/' + d[0] + '/pose9/growl.webp', function (c) { PD[d[0]].growl = c; });   // 으르렁
      bakedOf(d[0], 'poop', d[1], 'icons/soft/' + d[0] + '/pose9/poop.webp', function (c) { PD[d[0]].poop = c; });     // 응가 자세
      bakedOf(d[0], 'sniff', d[1], 'icons/soft/' + d[0] + '/pose9/sniff.webp', function (c) { PD[d[0]].sniff = c; });   // 멈춰 킁킁 — 몸 자세 판 킁킁 컷
      bakedOf(d[0], 'stand', d[1], 'icons/soft/' + d[0] + '/pose9/stand.webp', function (c) { PD[d[0]].stand = c; });   // 멈춰 선 컷
      for (var j = 0; j < 6; j++) (function (j) { bakedOf(d[0], 'w' + j, d[1], 'icons/soft/' + d[0] + '/walk6/' + j + '.webp', function (c) { PD[d[0]].f[j] = c; }); })(j);
    }
    function dogReady(b) { var d = PD[b]; return d && d.f.filter(Boolean).length === 6 && d.stand && d.sniff && d.growl && d.poop; }
    PASS_DOGS.slice().sort(function () { return Math.random() - .5; }).slice(0, 2).forEach(warmDog);   // 처음엔 두 종만(12/28, 예전 여섯) — pickDogs가 둘씩 더 받음
    var passers = [], passNext = 0, PASS = [
      { k: 1, long: 1.5, tall: .8, ear: 'drop', tail: 'up', pants: 1 },     // 닥스 같은 긴 개
      { k: 1.2, long: 1, tall: 1, ear: 'prick', tail: 'curl', pants: 0 },   // 보통 개
      { k: 1.5, long: 1.15, tall: 1.15, ear: 'drop', tail: 'down', pants: 1 } // 큰 개
    ];
    // 12/19 가르시아가 준 청바지 걷기 영상 → 선 다리 25컷(_dev/owner-legs-cut.py) — 걸은 거리로 컷을 골라 디딘 발이 미끄러지지 않음 · 못 받으면 아래 코드 다리
    var OWNS = {}, OWN_NAMES = ['jeans', 'skirt'];   // 차림 — 청바지(12/19 첫 영상) · 치마(같은 날 둘째 영상), 팀마다 하나
    function warmOwn(n) {
      if (OWNS[n]) return;
      var O = OWNS[n] = { f: [], m: null, k: 0 };
      fetch('icons/line/owner/' + n + '/meta.json').then(function (r) { return r.json(); }).then(function (m) {
        O.m = m; for (var j = 0; j < m.n; j++) (function (j) { var im = new Image(); im.onload = function () { O.f[j] = im; O.k++; }; im.src = 'icons/line/owner/' + n + '/' + j + '.webp'; })(j);
      }).catch(function () {});
    }
    function ownReady(n) { var O = OWNS[n]; return !!(O && O.m && O.k >= O.m.n); }
    warmOwn('jeans');
    var OWN_H = 172;   // 땅에서 그림 위 끝까지(허벅지 중간쯤 — 위는 옅어짐)
    function legs(x, gy, ph, al, dist, stand, ow) {
      var OWN = ownReady(ow) ? OWNS[ow] : OWNS.jeans, m = OWN.m;
      if (m && dist != null) {
        var k = OWN_H * (m.hk || 1) / m.ground, im = OWN.f[stand ? m.stand || 0 : Math.floor(dist / (m.step * k)) % m.n];   // 멈추면 두 발 모은 컷
        if (im) { cx.save(); cx.globalAlpha = Math.min(1, al / .55 * .95); cx.drawImage(im, x - m.hip * k, gy - m.ground * k, m.w * k, m.h * k); cx.restore(); return; }
      }   // 무릎 아래 사람 다리(바지 윤곽 + 신발) — 디딘 발은 땅에 머물고 든 발은 무릎을 굽혀 앞으로(왼쪽을 보고 걸음) · 위는 바탕색으로 옅어짐
      var HIP = 132, A = 70, B = 64, S = 22, bob = Math.abs(Math.cos(ph)) * 3;
      cx.save(); cx.globalAlpha = al / .55 * .85; cx.lineCap = 'butt'; cx.lineJoin = 'round';
      [Math.PI, 0].forEach(function (o) {   // 뒷다리 먼저
        var f = ((ph + o) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), fx, fy, tilt = 0;
        if (f < Math.PI) { var u = f / Math.PI; fx = -S + 2 * S * u; fy = 0; }   // 디딤 — 발이 땅에서 뒤로
        else { var v = (f - Math.PI) / Math.PI, e = v * v * (3 - 2 * v); fx = S - 2 * S * e; fy = -Math.sin(v * Math.PI) * 14; tilt = -Math.sin(v * Math.PI) * .35; }   // 듦 — 무릎 굽혀 앞으로
        var hx = x, hy = gy - HIP + bob, ax = x + fx, ay = gy - 9 + fy;
        var dx = ax - hx, dy = ay - hy, d = Math.min(A + B - 1, Math.hypot(dx, dy)), th = Math.atan2(dy, dx), al2 = Math.acos((A * A + d * d - B * B) / (2 * A * d));
        var k1 = [hx + A * Math.cos(th + al2), hy + A * Math.sin(th + al2)], k2 = [hx + A * Math.cos(th - al2), hy + A * Math.sin(th - al2)], kn = k1[0] < k2[0] ? k1 : k2;   // 무릎은 앞(왼쪽)으로
        cx.strokeStyle = fadeG(INKRGB, gy); cx.lineWidth = 22; cx.beginPath(); cx.moveTo(hx, hy - 30); cx.lineTo(hx, hy); cx.lineTo(kn[0], kn[1]); cx.lineTo(ax, ay); cx.stroke();
        cx.strokeStyle = fadeG('239,230,212', gy); cx.lineWidth = 18.6; cx.stroke();
        cx.save(); cx.translate(ax, ay + 1); cx.rotate(tilt); cx.fillStyle = INK;   // 신발 — 앞코가 왼쪽
        cx.beginPath(); cx.moveTo(12, -6); cx.lineTo(-14, -6); cx.quadraticCurveTo(-27, -4, -27, 4); cx.quadraticCurveTo(-27, 8, -20, 8); cx.lineTo(12, 8); cx.closePath(); cx.fill();
        cx.restore();
      });
      cx.restore();
    }
    var INKRGB = '58,42,28';
    function fadeG(rgb, gy) {   // 위로 갈수록 투명해지는 선 — 뒤 길 사람·개모차를 바탕색으로 지우지 않게(12/19 여러 팀)
      var g = cx.createLinearGradient(0, gy - 150, 0, gy - 92); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',1)'); return g;
    }
    // 12/19 가르시아 "유모차 손으로 잡아야 할 것 같아 · 목줄도 손으로" — 위(견주 쪽)에서 내려오는 소매 + 쥔 손, 줄·손잡이는 그 손에서
    function hand(hx, hy, al, ax, ay) {   // (hx, hy) = 쥔 주먹 가운데 · (ax, ay) = 팔이 올라가는 쪽(소매 위 끝, 옅어짐)
      ax = ax == null ? 26 : ax; ay = ay == null ? -78 : ay;
      cx.save(); cx.lineCap = 'round';
      var g1 = cx.createLinearGradient(hx + ax, hy + ay, hx, hy), g2 = cx.createLinearGradient(hx + ax, hy + ay, hx, hy);
      g1.addColorStop(0, SOFT + '0)'); g1.addColorStop(.45, SOFT + Math.min(1, al * 1.6) + ')'); g2.addColorStop(0, 'rgba(239,230,212,0)'); g2.addColorStop(.45, 'rgba(239,230,212,1)');
      cx.beginPath(); cx.moveTo(hx + ax, hy + ay); cx.lineTo(hx + ax * .12, hy + ay * .12);
      cx.strokeStyle = g1; cx.lineWidth = 19; cx.stroke(); cx.strokeStyle = g2; cx.lineWidth = 15.6; cx.stroke();   // 소매(윤곽 튜브)
      var L = Math.hypot(ax, ay), ux = ax / L, uy = ay / L, kx = hx + ux * 14, ky = hy + uy * 14;   // 소맷부리 줄
      cx.strokeStyle = SOFT + Math.min(1, al * 1.6) + ')'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(kx - uy * 9.5, ky + ux * 9.5); cx.lineTo(kx + uy * 9.5, ky - ux * 9.5); cx.stroke();
      cx.globalAlpha = Math.min(1, al * 1.8); cx.fillStyle = '#efe6d4'; cx.strokeStyle = INK; cx.lineWidth = 1.6;
      // 주먹(옆에서 본 쥔 손) — 손등 둥근 덩어리 + 앞쪽(왼쪽)에 말아 쥔 손가락 셋 + 위에 엄지
      cx.beginPath(); cx.moveTo(hx + 7, hy - 9); cx.quadraticCurveTo(hx + 12, hy, hx + 7, hy + 10); cx.lineTo(hx - 5, hy + 10);
      cx.quadraticCurveTo(hx - 11, hy + 9, hx - 11, hy + 3); cx.lineTo(hx - 11, hy - 4); cx.quadraticCurveTo(hx - 10, hy - 10, hx - 3, hy - 10); cx.closePath(); cx.fill(); cx.stroke();
      [-4.5, 0, 4.5].forEach(function (d) { cx.beginPath(); cx.arc(hx - 9, hy + d + 1.5, 2.6, Math.PI * .5, Math.PI * 1.5); cx.stroke(); });   // 손가락 마디
      cx.beginPath(); cx.moveTo(hx - 2, hy - 10); cx.quadraticCurveTo(hx - 10, hy - 9, hx - 9, hy - 3); cx.stroke();   // 엄지
      cx.restore();
    }
    // 12/19 가르시아가 준 손 그림(_dev/hands-cut.py) — 옆에 내린 손·앞으로 흔든 손·정면 손·개모차 손잡이 쥔 손 · 못 받으면 위 코드 손
    var HANDS = { m: null, im: {} }, HAND_K = .15;
    fetch('icons/line/hand/hands.json').then(function (r) { return r.json(); }).then(function (m) { HANDS.m = m; Object.keys(m).forEach(function (n) { var im = new Image(); im.onload = function () { HANDS.im[n] = im; }; im.src = 'icons/line/hand/' + n + '.png'; }); }).catch(function () {});
    function handArt(n, x, y, al, k) {   // (x, y) = 그림의 쥔 자리(줄이 나오는 끝 · 손잡이 쥔 가운데)
      var m = HANDS.m && HANDS.m[n], im = HANDS.im[n]; if (!m || !im) return false;
      k = HAND_K * (k || 1); cx.save(); cx.globalAlpha = Math.min(1, al * 1.1); cx.drawImage(im, x - m.ax * k, y - m.ay * k, m.w * k, m.h * k); cx.restore(); return true;
    }
    // 12/20 가르시아 "등장인물들 손은 넣어 줘 · 손 크기 줄이고 줄하고 연결" — 손 그림의 줄 끝(ax, ay)을 (gx, gy)에 두고 그 끝에서 개 목까지 줄
    var HAND_S = .085;
    // 12/20 "손의 위치와 각도 다시" — 주먹은 허벅지 가운데(다리 그림 위 끝) 높이, 손잡이 끝이 개 쪽(왼쪽)으로 기울게 줄 끝을 축으로 돌림 = 개가 당겨 팔이 앞으로 나간 모양
    function handLeash(pose, gx, gy, tx, ty, al, lw, rot) {
      leashLine(gx, gy, tx, ty, al, lw);
      var m = HANDS.m && HANDS.m[pose], im = HANDS.im[pose]; if (!m || !im) return;
      cx.save(); cx.globalAlpha = Math.min(1, al / .55 * .95); cx.translate(gx, gy); cx.rotate(rot || 0); cx.drawImage(im, -m.ax * HAND_S, -m.ay * HAND_S, m.w * HAND_S, m.h * HAND_S); cx.restore();
    }
    function leashLine(hx, hy, tx, ty, al, lw) {   // 줄만(손 없음) — 손 자리에서 늘어져 개 목으로
      cx.save(); cx.strokeStyle = SOFT + Math.min(1, al * 1.4) + ')'; cx.lineWidth = lw; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(hx, hy); cx.quadraticCurveTo((hx + tx) / 2, Math.max(hy, ty) + 30, tx, ty); cx.stroke(); cx.restore();
    }
    // 작게 그릴 때 깨짐 막기(12/19 "작게 나오게 했더니 컴퓨터에서 살짝 깨지는 것처럼") — 그림을 화면 크기의 두 배 안쪽까지 반씩 줄여 둔 판으로 그림(한 번에 많이 줄이면 선이 끊김)
    var SMALL = typeof WeakMap === 'function' ? new WeakMap() : null;
    function smallOf(img, tw) {
      var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height; if (!SMALL || !sw || tw <= 0 || sw < tw * 1.8) return img;
      var key = Math.max(4, Math.round(tw / 4) * 4), m = SMALL.get(img); if (!m) { m = {}; SMALL.set(img, m); }
      if (m[key]) return m[key];
      var cur = img, w = sw, h = sh;
      while (w > key * 2) { var nw = Math.max(key * 2, Math.round(w / 2)), nh = Math.round(h * nw / w), c = document.createElement('canvas'); c.width = nw; c.height = nh; var z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(cur, 0, 0, nw, nh); cur = c; w = nw; h = nh; }
      return (m[key] = cur);
    }
    function smoothDraw(fn) {   // fn 안의 cx.drawImage(그림, x, y, w, h)를 줄인 판으로
      var orig = cx.drawImage;
      cx.drawImage = function (img, x, y, w, h) {
        if (arguments.length === 5 && img) { var t = cx.getTransform(), k = Math.hypot(t.a, t.b) / Math.min(2, devicePixelRatio || 1); img = smallOf(img, Math.abs(w * k) * Math.min(2, devicePixelRatio || 1)); }
        return orig.apply(cx, arguments.length === 5 ? [img, x, y, w, h] : arguments);
      };
      try { fn(); } finally { cx.drawImage = orig; }
    }
    function leash(hx, hy, tx, ty, al, lw, ax, ay, hs, pose) {   // 쥔 손 → 늘어진 줄 → 개 목 자리(목 고리는 뺌 — 12/19 "목을 감는 부분만 빼고")
      cx.save(); cx.strokeStyle = SOFT + Math.min(1, al * 1.4) + ')'; cx.lineWidth = lw; cx.lineCap = 'round';
      if (pose && HANDS.m && HANDS.im[pose]) {   // 그림 손 — 줄은 그림 속 줄 끝에서 이어짐
        var ex = hx - 4 * (hs || 1), ey = hy + 22 * (hs || 1);
        cx.beginPath(); cx.moveTo(ex, ey); cx.quadraticCurveTo((ex + tx) / 2, Math.max(ey, ty) + 26, tx, ty); cx.stroke(); cx.restore();
        handArt(pose, ex, ey, al, hs); return;
      }
      cx.beginPath(); cx.moveTo(hx - 1, hy + 6); cx.quadraticCurveTo((hx + tx) / 2, Math.max(hy, ty) + 30, tx, ty); cx.stroke();
      cx.restore();
      if (hs) { cx.save(); cx.translate(hx, hy); cx.scale(hs, hs); cx.translate(-hx, -hy); hand(hx, hy, al, ax, ay); cx.restore(); }   // 정면 컷은 가까이 커지니 손은 작게
      else hand(hx, hy, al, ax, ay);
    }
    function lineDog2(x, gy, ph, v, al) {   // 왼쪽을 보고 걷는 개(선)
      var k = v.k, L = 26 * v.long * k, T = 22 * v.tall * k, by = gy - T - 4 * k;
      cx.save(); cx.strokeStyle = SOFT + al + ')'; cx.fillStyle = SOFT + al + ')'; cx.lineWidth = 1.8; cx.lineCap = 'round'; cx.lineJoin = 'round';
      // 다리 넷(종종걸음)
      [[-L * .8, 0], [-L * .55, Math.PI], [L * .55, Math.PI], [L * .8, 0]].forEach(function (lg) { var s2 = Math.sin(ph * 1.6 + lg[1]) * 6 * k; cx.beginPath(); cx.moveTo(x + lg[0], by + 6 * k); cx.lineTo(x + lg[0] + s2, gy); cx.stroke(); });
      // 몸
      cx.beginPath(); cx.moveTo(x - L, by - 2 * k); cx.quadraticCurveTo(x, by - 9 * k, x + L, by - 3 * k); cx.quadraticCurveTo(x + L + 6 * k, by + 5 * k, x + L - 2 * k, by + 8 * k); cx.lineTo(x - L + 2 * k, by + 8 * k); cx.quadraticCurveTo(x - L - 6 * k, by + 4 * k, x - L, by - 2 * k); cx.stroke();
      // 머리·주둥이·코
      var hx = x - L - 6 * k, hy = by - 12 * k;
      cx.beginPath(); cx.arc(hx, hy, 8 * k, Math.PI * .25, Math.PI * 1.9); cx.stroke();
      cx.beginPath(); cx.moveTo(hx - 6 * k, hy - 2 * k); cx.lineTo(hx - 15 * k, hy + 1 * k); cx.lineTo(hx - 13 * k, hy + 5 * k); cx.lineTo(hx - 4 * k, hy + 6 * k); cx.stroke();
      cx.beginPath(); cx.arc(hx - 15 * k, hy + 1.5 * k, 2 * k, 0, 7); cx.fill();
      cx.beginPath(); cx.arc(hx - 3 * k, hy - 3 * k, 1.2 * k, 0, 7); cx.fill();   // 눈
      if (v.ear === 'drop') { cx.beginPath(); cx.moveTo(hx + 1 * k, hy - 7 * k); cx.quadraticCurveTo(hx + 9 * k, hy - 2 * k, hx + 5 * k, hy + 9 * k); cx.stroke(); }
      else { cx.beginPath(); cx.moveTo(hx - 1 * k, hy - 7 * k); cx.lineTo(hx + 3 * k, hy - 16 * k); cx.lineTo(hx + 6 * k, hy - 6 * k); cx.stroke(); }
      // 꼬리(살랑)
      var tw = Math.sin(ph * 2) * 4 * k; cx.beginPath(); cx.moveTo(x + L, by - 2 * k);
      if (v.tail === 'curl') cx.quadraticCurveTo(x + L + 12 * k, by - 16 * k + tw, x + L + 2 * k, by - 14 * k);
      else if (v.tail === 'up') cx.quadraticCurveTo(x + L + 10 * k, by - 10 * k, x + L + 14 * k + tw, by - 18 * k);
      else cx.quadraticCurveTo(x + L + 12 * k, by + 2 * k, x + L + 14 * k + tw, by + 10 * k);
      cx.stroke();
      cx.restore();
      return { cx: hx + 6 * k, cy: hy + 6 * k };   // 목줄 자리
    }
    // 12/19 가르시아가 준 앞모습 다리 그림(_dev/owner-front-cut.py) — 정면 컷 견주 · 못 받으면 아래 코드 다리
    var FRONT = { im: {}, m: null };   // 차림 셋 — 청바지·패딩·치마(팀마다 하나)
    function warmFrontLegs() { if (FRONT.w) return; FRONT.w = 1; fetch('icons/line/owner/front.json').then(function (r) { return r.json(); }).then(function (m) { FRONT.m = m; Object.keys(m).forEach(function (n) { var im = new Image(); im.onload = function () { FRONT.im[n] = im; }; im.src = 'icons/line/owner/front_' + n + '.png'; }); }).catch(function () {}); }
    if (FORCE_FRONT) { warmFrontLegs(); FRONT_DOGS.forEach(warmFront); }
    function frontLegs(al, fo) {   // 정면 다리 두 개(바지 윤곽) + 신발 앞코 — 땅(0) 기준
      var fk = FRONT.m && (FRONT.im[fo] ? fo : Object.keys(FRONT.im)[0]);
      if (fk) { var m = FRONT.m[fk], k = 176 / m.ground; cx.save(); cx.globalAlpha = Math.min(1, al); cx.drawImage(FRONT.im[fk], -m.cx * k, -m.ground * k, m.w * k, m.h * k); cx.restore(); return; }
      cx.save(); cx.globalAlpha = al; cx.lineCap = 'butt';
      [-15, 15].forEach(function (d) {
        cx.strokeStyle = fadeG(INKRGB, 0); cx.lineWidth = 24; cx.beginPath(); cx.moveTo(d * .8, -160); cx.lineTo(d, -14); cx.stroke();
        cx.strokeStyle = fadeG('239,230,212', 0); cx.lineWidth = 20.6; cx.stroke();
        cx.fillStyle = INK; cx.beginPath(); cx.ellipse(d, -6, 15, 8, 0, 0, 7); cx.fill();
      });
      cx.restore();
    }
    function actFx(act, el, px, ph, rear, al) {   // 으르렁 지그재그 · 응가 모자이크 — 서 있는 이웃·걷다 멈춘 이웃이 같이 씀
      if (act === 'growl' && el > 1.4 && Math.sin(el * 6) > -.3) {   // 입가에 지그재그 셋(글자 없음)
        var mx = px - 4, my = -ph * .5;   // 12/20 가르시아 "입에서 퍼지는 물결 방향 점검" — 예전엔 위 줄이 아래로·아래 줄이 위로 기울어 서로 모였음 → 입에서 부채꼴로 벌어지게
        [-1, 0, 1].forEach(function (q) { var a2 = -q * .42, yy = my + q * 5; cx.save(); cx.translate(mx, yy); cx.rotate(a2); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-7, -4); cx.lineTo(-14, 2); cx.lineTo(-21, -4); cx.stroke(); cx.restore(); });   // 입에서 퍼지는 지그재그 셋
      }
      if (act === 'poop' && el > 2.6) {   // 12/19 가르시아 "똥은 모자이크로" — 엉덩이 뒤를 작은 모자이크 네모(4×3칸)로 가림, 똥은 안 그림
        var k2 = Math.min(1, (el - 2.6) / .5), bx = rear - 4, by = -2, cs = 6, MZ = [.55, .3, .45, .7, .35, .6, .25, .5, .65, .4, .55, .3];
        for (var mi = 0; mi < 12; mi++) { cx.globalAlpha = Math.min(1, al * 1.6) * k2 * (.45 + MZ[(mi + Math.floor(el * 3)) % 12]); cx.fillRect(bx + (mi % 4) * cs, by - (Math.floor(mi / 4) + 1) * cs, cs - .6, cs - .6); }
      }
    }
    function stayGroup(o, x, gy, sc, el, al) {   // 정면에 선 견주(앞모습 다리) + 옆을 보는 개 — 킁킁 · 으르렁 · 응가, 줄은 견주 손 자리에서
      var d = PD[o.b]; if (!d) return;
      var pic = o.act === 'growl' ? d.growl : o.act === 'poop' ? d.poop : d.sniff; if (!pic) pic = d.stand; if (!pic) return;
      cx.save(); cx.translate(x, gy); cx.scale(o.fl ? -sc : sc, sc);
      cx.save(); cx.translate(46, -2); cx.scale(.86, .86); frontLegs(al / .55 * .95, o.fo); cx.restore();   // 견주 — 개 옆 조금 뒤
      var ph = d.h * (o.act === 'sniff' ? .9 : 1), pw = ph * pic.width / pic.height, rear = -6, px = rear - pw, jit = 0, bob = 0;
      if (o.act === 'growl' && el > 1.4) jit = Math.sin(el * 40) * (Math.sin(el * 3) > 0 ? .9 : .2);   // 으르렁 — 몸이 부르르
      if (o.act === 'sniff') bob = Math.sin(el * 15) > 0 ? 1.2 : 0;
      cx.save(); cx.globalAlpha = Math.min(1, al / .55 * .9); cx.translate(rear + jit, -ph + 2 + bob); cx.scale(-1, 1); cx.drawImage(pic, 0, 0, pw, ph); cx.restore();
      var nk = o.act === 'poop' ? { x: px + pw * .34, y: -ph * .66 } : o.act === 'sniff' ? { x: px + pw * .42, y: -ph * .62 } : { x: px + pw * .5, y: -ph * .7 };   // 목 — 머리 뒤 위쪽(줄이 얼굴을 가로지르지 않게)
      handLeash('front', 6, -112, nk.x, nk.y, al, 1 / sc, .18);   // 견주 정면 손(다리 옆) → 줄 → 개 목
      cx.save(); cx.strokeStyle = SOFT + Math.min(1, al * 1.4) + ')'; cx.fillStyle = SOFT + Math.min(1, al * 1.4) + ')'; cx.lineWidth = 1.1 / sc; cx.lineCap = 'round'; cx.lineJoin = 'round';
      if (o.act === 'sniff') { grass(px + pw * .04, 0, 5, 12, o.b.length, 1); if (bob) [-1, 1].forEach(function (q) { cx.beginPath(); cx.moveTo(px - 3, -ph * .22 + q * 3); cx.lineTo(px - 10, -ph * .22 + q * 6); cx.stroke(); }); }
      actFx(o.act, el, px, ph, rear, al);
      cx.restore(); cx.restore();
    }
    function sideGroup(x, gy, el, sc, flip, al, b, v, dist, sn, ow, act, ael) {   // 견주 다리 + 리드줄 + 견종 걷기 선 — 왼쪽으로 걷는 그림을 기준으로 · sn = 멈춰 킁킁(0~1)
      if (dist == null) dist = el * (v || 58); sn = sn || 0;
      cx.save(); cx.translate(x, gy); cx.scale(flip ? -sc : sc, sc);
      var d = PD[b], fr = d && d.f[sn > 0 ? 1 : Math.floor(dist / 6.4) % 6], c;   // 개 걸음도 걸은 거리로(발이 안 미끄러짐)
      if (fr) {
        var dw = fr.width / 2, dh = fr.height / 2, dx = -40 - dw, rear = dx + dw;   // 엉덩이(뒤 끝)를 같은 자리에 두고 그림만 바꿈
        // 12/19 "억지로 숙이니까 더 이상해 — 킁킁 모션으로": 멈추면 선 컷 → 몸 자세 판 킁킁 컷(코를 콩콩) → 다시 선 컷 → 걸음
        var doing = act === 'poop' || act === 'growl' ? d[act] : null, pic = sn >= 1 && (doing || d.sniff) ? doing || d.sniff : sn > 0 && d.stand ? d.stand : fr, pw, ph;
        if (pic === d.sniff) { pw = dw * 1.08; ph = pw * pic.height / pic.width; }
        else if (pic === d.stand || pic === doing) { ph = dh; pw = ph * pic.width / pic.height; }
        else { pw = dw; ph = dh; }
        var bob = pic === d.sniff && Math.sin(el * 15) > 0 ? 1.2 : 0, px = rear - pw, jit = pic === doing && act === 'growl' ? Math.sin(el * 40) * (Math.sin(el * 3) > 0 ? .9 : .2) : 0;
        cx.save(); cx.globalAlpha = al / .55 * .9; cx.translate(rear + jit, -ph + 2 + bob); cx.scale(-1, 1); cx.drawImage(pic, 0, 0, pw, ph); cx.restore();
        c = pic === doing ? { cx: px + pw * (act === 'poop' ? .34 : .5), cy: -ph * .68 } : pic === d.sniff ? { cx: px + pw * .4, cy: -ph * .5 } : pic === d.stand ? { cx: px + pw * .45, cy: -ph * .48 } : { cx: dx + dw * .42, cy: -dh * .48 };   // 목 — 머리 뒤 아래(12/19 "줄이 눈에 가 있는 것 빼자")
        if (pic === doing) {
          cx.save(); cx.strokeStyle = cx.fillStyle = SOFT + Math.min(1, al * 1.4) + ')'; cx.lineWidth = 1.1 / sc; cx.lineCap = 'round'; cx.lineJoin = 'round';
          actFx(act, act === 'growl' ? ael + 1.4 : ael + 1.6, px, ph, rear, al); cx.restore();
        }
        if (pic === d.sniff) {   // 코끝 — 풀 한 포기 · 콧김 선
          var nx = px + pw * .05, ny = -ph * .2;
          cx.save(); cx.strokeStyle = SOFT + Math.min(1, al * 1.5) + ')'; cx.lineWidth = 1.6 / sc; cx.lineCap = 'round';
          grass(nx - 3, 0, 5, 12, b.length, 1);
          if (bob) [[-1], [1]].forEach(function (q) { cx.beginPath(); cx.moveTo(nx - 5, ny + q[0] * 3); cx.lineTo(nx - 11, ny + q[0] * 6); cx.stroke(); });
          cx.restore();
        }
      } else c = { cx: -60, cy: -30 };
      legs(34, 0, el * 2 * Math.PI / 1.15, al, dist, sn > 0, ow);
      var sw = 0;   // 손은 가만히(12/19 "움직이지 않게")
      handLeash('side', 20, -142, c.cx, c.cy, al, 1 / sc, .32);   // 다리 옆에 내린 손 → 줄 → 개 목(12/20 손 다시 넣음, 작게) — 다리 옆 손 자리에서 개 목으로(12/19 "주인손 어색" → 같은 날 "줄은 연결해야겠다")
      cx.restore();
    }
    // 12/19 가르시아가 준 개모차 선 그림(_dev/pram-cut.py) — 몸통 · 바구니 앞벽(강아지 몸을 가림) · 바퀴 둘(굴림) · 못 받으면 아래 코드 개모차
    var PR = { m: null, im: {} };
    function warmPram() { if (PR.w) return; PR.w = 1; fetch('icons/line/pram/meta.json').then(function (r) { return r.json(); }).then(function (m) {
      PR.m = m; ['body', 'front', 'wheel_s', 'wheel_b'].forEach(function (n) { var im = new Image(); im.onload = function () { PR.im[n] = im; }; im.src = 'icons/line/pram/' + n + '.png'; });
    }).catch(function () {}); }
    if (/[?&]pass=/.test(location.search)) warmPram();
    var PRAM_H = 200;   // 땅에서 손잡이 끝까지
    function pramArt(el, al, o) {
      var m = PR.m, I = PR.im; if (!m || !I.body || !I.front || !I.wheel_s || !I.wheel_b) return false;
      var k = PRAM_H / (m.ground - m.grip[1]), dist = el * (o.v || 50), bob = Math.sin(dist / 9) * .8;
      function X(ox) { return (ox - m.grip[0]) * k + 12; } function Y(oy) { return (oy - m.ground) * k; }
      var A2 = Math.min(1, al / .55 * .95), bx = m.box;
      cx.save(); cx.globalAlpha = A2;
      cx.save(); cx.translate(0, bob);
      cx.drawImage(I.body, X(bx[0]), Y(bx[1]), (bx[2] - bx[0]) * k, (bx[3] - bx[1]) * k);
      var rimY = Y(m.rim);
      cx.save(); cx.beginPath(); cx.rect(X(bx[0] + 28), rimY - 200, X(880) - X(bx[0] + 28), 260); cx.clip();   // 바구니 폭 밖(꼬리 등)은 안 보이게
      (o.pd || []).forEach(function (b, j) {   // 강아지 얼굴 — 바구니 안에서 빼꼼, 고개를 조금씩
        var fr = PD[b] && PD[b].front; if (!fr) return;
        var fw = fr.width / 2 * 1.1, fh = fr.height / 2 * 1.1, dx = X(m.dogs[j] || m.dogs[0]) + Math.sin(el * 1.3 + j * 2) * 1.5;
        cx.drawImage(fr, dx - fw / 2, rimY + fh * .5 + Math.sin(el * 2.2 + j) * 1.2 - fh, fw, fh);
      });
      cx.restore();
      cx.drawImage(I.front, X(bx[0]), Y(bx[1]), (bx[2] - bx[0]) * k, (bx[3] - bx[1]) * k);
      var pm = HANDS.m && HANDS.m.push, pi = HANDS.im.push;   // 손잡이를 쥔 손(12/20 다시 넣음, 작게)
      if (pm && pi) { var hk = HAND_S * 1.1; cx.drawImage(pi, X(m.grip[0]) - pm.ax * hk, Y(m.grip[1]) - pm.ay * hk, pm.w * hk, pm.h * hk); }
      if (o.pd && o.pd.length) { cx.fillStyle = INK; var px = X(m.dogs[0]); [-5, 5].forEach(function (d) { cx.beginPath(); cx.ellipse(px + d, rimY + 3, 4.5, 3, 0, Math.PI, 0); cx.fill(); }); }   // 앞발 둘이 테에 걸침
      cx.restore();
      [['wheel_s', m.axle_f, m.wr_f], ['wheel_b', m.axle_b, m.wr_b]].forEach(function (w) {   // 바퀴 — 걸은 거리만큼 굴러감(왼쪽으로 가니 반시계)
        var r = w[2] * k; cx.save(); cx.translate(X(w[1][0]), -r); cx.rotate(-dist / r); cx.drawImage(I[w[0]], -r, -r, r * 2, r * 2); cx.restore();
      });
      cx.restore();
      return true;
    }
    function pram(x, gy, el, sc, flip, al, o) {   // 개모차 — 견주가 밀고 감, 바구니 위로 강아지 얼굴이 빼꼼(1~2마리), 바퀴가 굴러감
      cx.save(); cx.translate(x, gy); cx.scale(flip ? -sc : sc, sc);
      if (pramArt(el, al, o)) { legs(78, 0, 0, al, el * (o.v || 50), false, o.ow); cx.restore(); return; }
      var A2 = Math.min(1, al / .55 * .9), dist = el * (o.v || 50);
      cx.strokeStyle = 'rgba(58,42,28,' + A2 + ')'; cx.fillStyle = 'rgba(58,42,28,' + A2 + ')'; cx.lineWidth = 2 / sc; cx.lineCap = 'round'; cx.lineJoin = 'round';
      var bob = Math.sin(dist / 9) * 1.2, rimY = -104 + bob, L = -168, R = -58;
      // 손잡이(견주 손 → 바구니 뒤)
      cx.lineWidth = 3 / sc; cx.beginPath(); cx.moveTo(14, -126); cx.lineTo(R + 4, rimY + 10); cx.stroke();
      cx.lineWidth = 7 / sc; cx.beginPath(); cx.moveTo(8, -130); cx.lineTo(20, -122); cx.stroke();   // 손잡이 고무
      cx.lineWidth = 2 / sc;
      // 차양(뒤쪽 절반, 망사 + 살)
      cx.beginPath(); cx.moveTo(R, rimY); cx.quadraticCurveTo(R - 2, rimY - 58, (L + R) / 2 - 6, rimY - 50); cx.stroke();
      cx.save(); cx.globalAlpha = .45; for (var i = 1; i < 4; i++) { var t = i / 4; cx.beginPath(); cx.moveTo(R - t * 2, rimY - t * 40); cx.quadraticCurveTo(R - 20 - t * 10, rimY - 30 - t * 20, (L + R) / 2 - 6 + 8 * (1 - t), rimY - 50 + t * 4); cx.stroke(); } cx.restore();
      cx.beginPath(); cx.moveTo((L + R) / 2 - 6, rimY - 50); cx.quadraticCurveTo((L + R) / 2 + 4, rimY - 22, (L + R) / 2 + 10, rimY); cx.stroke();   // 차양 앞 살
      // 강아지 얼굴(바구니 안에서 빼꼼 — 몸은 바구니가 가림)
      (o.pd || []).forEach(function (b, k) {
        var fr = PD[b] && PD[b].front; if (!fr) return;
        var fw = fr.width / 2 * .78, fh = fr.height / 2 * .78, cxk = L + 30 + k * 44, look = Math.sin(el * 1.3 + k * 2) * 2;
        cx.save(); cx.globalAlpha = A2; cx.translate(cxk + look, rimY + fh * .55 + Math.sin(el * 2.2 + k) * 1.5); cx.drawImage(fr, -fw / 2, -fh, fw, fh); cx.restore();
      });
      // 바구니(바탕색으로 채워 몸을 가림) · 테두리 · 앞발 걸친 자리
      cx.beginPath(); cx.moveTo(L - 4, rimY); cx.lineTo(R + 2, rimY); cx.quadraticCurveTo(R + 4, rimY + 44, R - 14, rimY + 46); cx.lineTo(L + 14, rimY + 46); cx.quadraticCurveTo(L - 8, rimY + 40, L - 4, rimY); cx.closePath();
      cx.save(); cx.fillStyle = '#efe6d4'; cx.fill(); cx.restore(); cx.stroke();
      cx.lineWidth = 3.4 / sc; cx.beginPath(); cx.moveTo(L - 6, rimY); cx.lineTo(R + 4, rimY); cx.stroke(); cx.lineWidth = 2 / sc;   // 테 두껍게
      cx.save(); cx.globalAlpha = .4; cx.beginPath(); cx.moveTo(L + 6, rimY + 18); cx.lineTo(R - 6, rimY + 18); cx.stroke(); cx.restore();   // 바구니 이음선
      if (o.pd && o.pd.length) { var px = L + 30 + Math.sin(el * 1.3) * 2; [-6, 6].forEach(function (d) { cx.beginPath(); cx.ellipse(px + d, rimY - 1, 5, 3.2, 0, Math.PI, 0); cx.fill(); }); }   // 앞발 둘이 테에 걸침
      // 틀 · 바퀴(살이 굴러감)
      var wf = [L + 16, -16, 14], wb = [R - 12, -18, 17], ang = -dist / 15;
      cx.beginPath(); cx.moveTo(L + 20, rimY + 46); cx.lineTo(wf[0], wf[1]); cx.moveTo(R - 18, rimY + 46); cx.lineTo(wb[0], wb[1]); cx.moveTo(wf[0], wf[1]); cx.lineTo(wb[0], wb[1]); cx.stroke();
      [wf, wb].forEach(function (w) {
        cx.lineWidth = 3 / sc; cx.beginPath(); cx.arc(w[0], w[1] + 2, w[2], 0, 7); cx.stroke(); cx.lineWidth = 1.4 / sc;
        for (var j = 0; j < 3; j++) { var a = ang * 17 / w[2] + j * Math.PI / 3; cx.beginPath(); cx.moveTo(w[0] + Math.cos(a) * w[2], w[1] + 2 + Math.sin(a) * w[2]); cx.lineTo(w[0] - Math.cos(a) * w[2], w[1] + 2 - Math.sin(a) * w[2]); cx.stroke(); }
        cx.beginPath(); cx.arc(w[0], w[1] + 2, 2.4, 0, 7); cx.fill(); cx.lineWidth = 2 / sc;
      });
      legs(34, 0, el * 2 * Math.PI / 1.15, al, dist, false, o.ow);
      cx.restore();
    }
    // 12/19 "한 팀만 오는 게 아니라 여러 팀도 · 개모차 위에 강아지들" — 줄(앞·뒤 길)마다 크기·높이가 다르고, 여러 팀이 겹쳐 지나감
    var PASS_KINDS = ['do', 'rl', 'group', 'do', 'pram', 'lr', 'do', 'cross']   /* 12/23 가르시아 "끝까지 걷게 해 확실하게 · 크기도 조금 더 키워서" — 제자리에서 나타났다 사라지는 'stay'는 뺌(주소 ?pass=stay로만). 'do' = 걸어 들어와 멈춰 킁킁·응가·으르렁 한 번 하고 다시 걸어 나감(같은 날 "제자리 똥싸고 킁킁대는 애들도 있어야") */   /* 12/19 가르시아 "화면 앞으로 다가와서 줌되니까 어색 · 뒷배경에서 작게" — 정면(front)·다가옴(down) 뺌, 주소 ?pass=로만 */, passForce = (location.search.match(/[?&]pass=(rl|lr|down|front|pram|group|cross|stay|do)/) || [])[1], passI = 0;
    var LANES = [{ dy: 0, sc: .76, al: .48 }, { dy: -50, sc: .56, al: .35 }], PASS_L = 180, PASS_R = 100;   // 12/23 조금 더 크게(.6·.44에서) · PASS_L/R = 한 팀이 앞(개·개모차)·뒤(견주)로 차지하는 폭
    //   // 0 앞 길 · 1 뒤 길 — 뒷배경(12/19 "뒷배경에서 작게" → 같은 날 "너무 뒤로 배치한 감" — 조금 앞·크게)
    function pickFront() {   // 받은 얼굴에서 고르고, 안 받은 얼굴 둘을 미리 받아 둠
      var ok = FRONT_DOGS.filter(function (b) { return PD[b] && PD[b].front; }), l = ok.length ? ok : FRONT_DOGS;
      moreFront(2); return l[Math.floor(Math.random() * l.length)];
    }
    function moreFront(n) { FRONT_DOGS.filter(function (b) { return !(PD[b] && PD[b].fw); }).sort(function () { return Math.random() - .5; }).slice(0, n).forEach(warmFront); }
    function pickDogs(n) {   // 다 받은 견종에서 고르고, 안 받은 견종 둘을 미리 받아 둠
      var all = PASS_DOGS.map(function (d) { return d[0]; }), ok = all.filter(dogReady).sort(function () { return Math.random() - .5; });
      PASS_DOGS.filter(function (d) { return !(PD[d[0]] && PD[d[0]].warm); }).sort(function () { return Math.random() - .5; }).slice(0, 2).forEach(warmDog);
      while (ok.length < n) ok.push(ok[0] || all[0]);
      return ok.slice(0, n);
    }
    function spawn(kind, now) {
      if (!spawn.n) { spawn.n = 1; warmPram(); moreFront(3); } else warmOwn('skirt');   // 첫 팀이 지나갈 때 개모차, 둘째 팀 때 치마 차림
      var ds = pickDogs(4), r = Math.random, n0 = passers.length;
      if (kind === 'group') {   // 같은 쪽으로 두세 팀이 차례로 — 가끔 개모차가 섞임, 앞·뒤 길 섞임
        var dir = r() < .5 ? 'rl' : 'lr', n = 2 + (r() < .5 ? 1 : 0);
        for (var i = 0; i < n; i++) passers.push({ t: now + i * (1600 + r() * 1400), kind: i === 1 && r() < .5 ? 'pram' : dir, flip: dir === 'lr', lane: i % 2 ? 1 : 0, v: 82 + r() * 22, b: ds[i], pd: [pickFront()] });
      } else if (kind === 'cross') {   // 앞 길은 이쪽으로, 뒤 길은 저쪽으로 — 엇갈림
        passers.push({ t: now, kind: 'rl', lane: 0, v: 92, b: ds[0] });
        passers.push({ t: now + 900, kind: 'lr', flip: true, lane: 1, v: 84, b: ds[1] });
        passers.push({ t: now + 5200, kind: 'pram', flip: true, lane: 1, v: 74, pd: [pickFront()] });
      } else if (kind === 'pram') {   // 개모차 — 두 마리 탄 날도
        var two = r() < .6, f1 = pickFront(), f2 = pickFront(); passers.push({ t: now, kind: 'pram', flip: r() < .5, lane: 0, v: 76, pd: two && f2 !== f1 ? [f1, f2] : [f1] });
      } else if (kind === 'do') {
        passers.push({ t: now, kind: r() < .5 ? 'rl' : 'lr', lane: r() < .7 ? 0 : 1, v: 92, b: ds[0], far: r() < .5, act: (location.search.match(/[?&]act=(sniff|poop|growl)/) || [])[1] || (r() < .5 ? 'sniff' : r() < .6 ? 'poop' : 'growl') });
      } else if (kind === 'stay') {   // 12/19 "주인은 정면에 서 있고 개는 킁킁 · 가끔 으르렁 · 똥 누는 자세" — 제자리에서 나타났다 사라짐
        var act = (location.search.match(/[?&]act=(sniff|poop|growl)/) || [])[1] || (r() < .5 ? 'sniff' : r() < .5 ? 'poop' : 'growl'), ln = r() < .6 ? 0 : 1;
        passers.push({ t: now, kind: 'stay', act: act, lane: ln, b: ds[0], fl: r() < .5, x0: r() < .5 ? W * (.12 + r() * .16) : W * (.72 + r() * .16), dur: act === 'poop' ? 7 : 6, fo: ['jeans', 'padding', 'skirt'][Math.floor(r() * 3)] });
      } else passers.push({ t: now, kind: kind, lane: 0, v: 92, b: kind === 'front' ? FRONT_DOGS[Math.floor(r() * FRONT_DOGS.length)] : ds[0], fo: ['jeans', 'padding', 'skirt'][Math.floor(r() * 3)] });
      var sk = r() < .5;   // 차림 — 번갈아 섞이게
      passers.slice(n0).forEach(function (o) { o.ow = (sk = !sk) ? 'skirt' : 'jeans'; });
    }
    function passBy(now) {
      if (reduce) return;
      if (!passNext) passNext = now + (passForce ? 1500 : OPT.passAt || 2500);
      var HK = hushT ? Math.max(0, 1 - (now - hushT) / 350) : 1;   // 응가·소변 핀 — 이웃이 바로 스르륵 사라짐
      if (hushT && HK <= 0) { passers = []; return; }
      if (passers.length) passNext = Math.max(passNext, now + 4000);   // 다 나간 뒤 숨 돌릴 틈
      if (now > passNext && !spawn.n && now - t0 < 12000 && !(ownReady('jeans') && PASS_DOGS.some(function (d) { return dogReady(d[0]); }))) passNext = now + 500;   // 느린 인터넷 — 첫 팀은 그림이 다 온 뒤에
      if (now > passNext && !passers.length && !PE && !hushT && !poleWait && !(flopT && now - flopT > 4000)) {   // 전봇대가 있는 동안엔 새 이웃 안 옴
        spawn(passForce || PASS_KINDS[passI++ % PASS_KINDS.length], now);   // 시안은 차례대로 — 다 보게
        passNext = now + (passForce ? 9000 : OPT.only ? 10000 + Math.random() * 4000 : 15000 + Math.random() * 6000);   // 15~21초(12/19 가르시아 "조금 더 자주" — 예전 26~34초)
      }
      var gy = H * .64, fit = 1; if (BOUNDS) { var b0 = bbC || BOUNDS(W, H); gy = b0.top + (b0.bot - b0.top) * .7; fit = Math.max(.5, Math.min(1, (gy - b0.top) / 170)); }   // fit — 작은 폰은 이웃이 시계 글자에 안 닿게 자리만큼 작게(12/23)
      var LN = LANES.map(function (l) { return { dy: l.dy * fit, sc: l.sc * fit, al: l.al }; });   // 뒷배경 땅(발자국 줄 뒤) — 12/19 "너무 뒤로"로 .56에서 앞으로, 예전 H - 172(화면 앞)
      passers.sort(function (a, b) { return (b.lane || 0) - (a.lane || 0); });   // 뒤 길 먼저
      passers = passers.filter(function (o) {
        var el = (now - o.t) / 1000, k = o.kind, p, al;
        if (el < 0) return true;
        if (k === 'rl' || k === 'lr' || k === 'pram') {   // 옆으로 지나감
          var ln = LN[o.lane || 0], fl = k === 'pram' ? !!o.flip : k === 'lr';
          var ds = el * o.v, sn = 0, ael = 0;
          if (o.act) {   // 발자국 줄(가운데)을 비켜 들어온 쪽이나 나가는 쪽에 멈춤 — 선 컷 .4초 → 동작 → 선 컷 .4초 → 다시 걸음
            var D0 = o.far ? W / ln.sc + PASS_L - 158 : PASS_L + 84, ts = D0 / o.v, P = o.act === 'poop' ? 4.6 : 3.8, e3 = el - ts;
            if (e3 > 0) { ds = D0 + o.v * Math.max(0, e3 - P); if (e3 < P) { sn = Math.min(1, e3 / .4, (P - e3) / .4); ael = Math.max(0, e3 - .4); } }
          }
          // 12/23 가르시아 "끝까지 걷게 해 확실하게 표현하자" — 화면 밖 한쪽 끝에서 걸어 들어와 반대쪽 끝 밖으로 나감(12/19 한 자리에서 스르륵 나타났다 사라지던 것을 바꿈)
          var tr = ds * ln.sc, aL = PASS_L * ln.sc, aR = PASS_R * ln.sc; if (tr > W + aL + aR) return false;
          var x = !fl ? W + aL - tr : -aL + tr;
          al = ln.al * HK;
          smoothDraw(function () { if (k === 'pram') pram(x, gy + ln.dy, el, ln.sc, fl, al, o); else sideGroup(x, gy + ln.dy, el, ln.sc, fl, al, o.b, o.v, ds, sn, o.ow, o.act, ael); });
        } else if (k === 'stay') {
          if (el > o.dur) return false;
          var L2 = LN[o.lane || 0]; al = L2.al * Math.min(1, el / 1.2, (o.dur - el) / 1.2) * HK;
          smoothDraw(function () { stayGroup(o, o.x0, gy + L2.dy, L2.sc, el, al); });
        } else if (k === 'down') {   // 멀리서(화면 안쪽) 다가와 옆으로 빠짐 — 점점 커짐
          p = el / 10; if (p > 1) return false;
          var e = p * p * (3 - 2 * p), sx = W * .78 + (W * .12 - W * .78) * e, sy = H * .44 + (gy - H * .44) * e, sc = .4 + .75 * e;
          al = Math.min(.55, el * .35) * (p > .85 ? (1 - p) / .15 : 1) * HK;
          sideGroup(sx, sy, el, sc, false, al, o.b, null, null, 0, o.ow);
        } else {   // 정면 — 다가와 우리 개 눈높이에서 마주 봄(킁) → 옆으로 비켜 감
          var dd = PD[o.b], fr2 = dd && dd.front; if (!fr2) return el < 1;
          var T = 7; if (el > T) return false;   // 12/19 "상대편은 가만히 있는데 내가 가는 설정" — 그쪽은 서 있고 내가 다가가서 커짐 → 내가 옆을 지나쳐서 옆으로 빠짐
          var ap = Math.min(1, el / 3), e2 = ap * (2 - ap), lv = Math.max(0, (el - 4.6) / 2.4);
          var fsc = .5 + 1.35 * e2 + lv * .2, fx = W / 2 + 10 + lv * lv * W * .6, fy = H * .48 + (gy + 24 - H * .48) * e2;
          al = Math.min(.6, el * .35) * (1 - lv) * HK; cx.save(); cx.fillStyle = 'rgba(239,230,212,' + (.85 * Math.min(1, el * .5) * (1 - lv)) + ')'; cx.beginPath(); cx.ellipse(W / 2 + 10, gy - 40, W * .42, 120, 0, 0, 7); cx.fill(); cx.restore();   // 정면 컷 — 뒤 발자국을 살짝 가림
          cx.save(); cx.translate(fx, fy); cx.scale(fsc, fsc);
          cx.save(); cx.translate(52, -8); cx.scale(.85, .85); frontLegs(al * 1.4, o.fo); cx.restore();   // 견주는 개 뒤 조금 옆
          var fw = fr2.width / 2, fh = fr2.height / 2; cx.globalAlpha = Math.min(1, al / .6); cx.drawImage(fr2, -fw / 2, -fh, fw, fh);
          leash(22, -112, 2, -fh * .36, al, 1.4 / fsc, -2, -90, .7, 'front');   // 견주 오른손 = 화면 왼쪽(개 쪽)   // 견주 오른손(다리 옆)
          if (el > 2.6 && el < 4.6) {   // 마주 봄 — 콧김 두 줄이 깜빡(글자 없음)
            cx.globalAlpha = Math.min(1, (el - 2.6) * 3) * (el > 4.2 ? (4.6 - el) / .4 : 1) * (Math.sin((el - 2.6) * 10) > 0 ? 1 : .25);
            cx.strokeStyle = INK; cx.lineWidth = 1.6 / fsc; cx.lineCap = 'round';
            [[-1, 1], [1, 1]].forEach(function (q) { var nx2 = q[0] * fw * .1, ny2 = -fh * .42; cx.beginPath(); cx.moveTo(nx2 + q[0] * 6, ny2 + 4); cx.lineTo(nx2 + q[0] * 14, ny2 + 10); cx.stroke(); });
          }
          cx.restore();
        }
        return true;
      });
    }
    // 휙 — 우리 개 윤곽선이 꾹 웅크렸다 위로 쭉 늘어나며 튀어 나감 · 돌아올 땐 위에서 떨어져 납작 착지 → 통. 카메라는 가만히(12/19)
    function dogSquash(sx, sy, dy, al, col) {   // 발(아래 가운데) 축으로 늘리고 줄임 · dy = 위로 옮긴 만큼 · col = 색 그림으로
      var g = api.dog; if (!g || !g.c || al <= 0) return;
      var w = g.r.width * sx, h = g.r.height * sy, x = g.r.left + (g.r.width - w) / 2, y = g.r.bottom - h - dy;
      cx.save(); cx.globalAlpha = Math.min(1, al); cx.drawImage(col && g.col ? g.col : g.c, x, y, w, h); cx.restore();
    }
    function puffs(t, big) {   // 발밑 먼지 뭉게 — t 0~1
      var g = api.dog; if (!g || t <= 0 || t >= 1) return;
      var fx = g.r.left + g.r.width / 2, fy = g.r.bottom - 4, e = 1 - Math.pow(1 - t, 2);
      cx.save(); cx.globalAlpha = .55 * (1 - t); cx.fillStyle = '#d9c9aa';
      [-1, 1].forEach(function (sd) {   // 양옆으로 뭉게 — 원 셋을 겹쳐 한 덩어리
        var bx = fx + sd * (g.r.width * .3 + e * 40), by = fy - 8 - e * 10, r = (big ? 15 : 11) * (.6 + e * .7);
        [[0, 0, 1], [sd * r * .8, r * .2, .75], [-sd * r * .6, r * .3, .7]].forEach(function (c) { cx.beginPath(); cx.arc(bx + c[0], by + c[1], r * c[2], 0, 7); cx.fill(); });
      });
      cx.restore();
    }
    function dustBurst(t) {   // 튀어 나간 자리 — 웅크릴 때 발밑이 들썩 → 휙과 함께 먼지 구름이 둥글게 크게 피어 위로 번지며 옅어짐 + 흙 알갱이 튐
      var g = api.dog; if (!g || t <= 0 || t >= 1) return;
      var fx = g.r.left + g.r.width / 2, fy = g.r.bottom - 6, bw = g.r.width, e = 1 - Math.pow(1 - t, 2.2), fade = t < .55 ? 1 : 1 - (t - .55) / .45;
      cx.save();
      var P = [[-1, 0, 1], [1, 0, 1], [-.62, -.35, .9], [.6, -.38, .9], [-.25, -.62, .8], [.22, -.7, .75], [0, -.2, 1.1], [-.9, -.5, .7], [.88, -.55, .7]];   // 덩어리 자리(가로·위·크기)
      P.forEach(function (q, i) {
        var r = bw * .16 * q[2] * (.45 + e * 1.15), px = fx + q[0] * (bw * .18 + e * bw * .55), py = fy - 6 + q[1] * (8 + e * bw * .5) - e * 10;
        cx.globalAlpha = .5 * fade * (i === 6 ? .8 : 1); cx.fillStyle = '#d6c4a2'; cx.beginPath(); cx.arc(px, py, r, 0, 7); cx.fill();
        cx.globalAlpha = .35 * fade; cx.fillStyle = '#e8dcc4'; cx.beginPath(); cx.arc(px - r * .25, py - r * .3, r * .55, 0, 7); cx.fill();   // 밝은 쪽
      });
      cx.globalAlpha = .55 * fade; cx.strokeStyle = SOFT + '.6)'; cx.lineWidth = 1.6; cx.lineCap = 'round';   // 땅을 스치는 바람 선
      [-1, 1].forEach(function (sd) { cx.beginPath(); cx.moveTo(fx + sd * bw * (.3 + e * .25), fy + 2); cx.quadraticCurveTo(fx + sd * bw * (.5 + e * .35), fy - 2, fx + sd * bw * (.62 + e * .5), fy - 10 - e * 8); cx.stroke(); });
      cx.fillStyle = INK;   // 흙 알갱이 — 포물선으로 튐
      for (var k = 0; k < 9; k++) { var a = -Math.PI * (.12 + .76 * (k / 8)), v = bw * (.5 + (k % 3) * .18), tt = Math.min(1, t * 1.6);
        var sx = fx + Math.cos(a) * v * tt, sy = fy - 4 + Math.sin(a) * v * .55 * tt + 120 * tt * tt * .6; cx.globalAlpha = .55 * Math.max(0, 1 - t * 1.4); cx.beginPath(); cx.arc(sx, sy, 1.6 + (k % 2), 0, 7); cx.fill(); }
      cx.restore();
    }
    function zipLines(t) {   // 튀어 나간 자리 위로 속도선 + '휙!'
      var g = api.dog; if (!g || t <= 0 || t >= 1) return;
      var cxx = g.r.left + g.r.width / 2, top = g.r.top, a = t < .2 ? t / .2 : 1 - (t - .2) / .8;
      cx.save(); cx.strokeStyle = SOFT + (.8 * a) + ')'; cx.lineWidth = 2; cx.lineCap = 'round';
      [-.3, -.1, .12, .3].forEach(function (d, i) { var lx = cxx + d * g.r.width, y0 = g.r.bottom - 20 - (i % 2) * 14, l = g.r.height * (.55 + (i % 2) * .2) * (1 - t * .5); cx.beginPath(); cx.moveTo(lx, y0); cx.lineTo(lx, y0 - l); cx.stroke(); });
      cx.restore();
    }
    // 왈슨 말투(12/19 가르시아 "왈슨만의 정신세계") — '휙!' 대신 우리 개가 코로 먼저 알아챈 한마디 · 산책 한 번 같은 말
    var DASH_SAY = ['킁! 저쪽에 새 소식 왔다', '잠깐, 모모 냄새?!', '코가 먼저 출발했어', '오늘 전봇대 내가 1등!', '냄새 식기 전에 가야 돼'];
    var BACK_SAY = ['다녀왔어. 코가 아직 바빠', '소식 잔뜩 묻혀 왔어', '전봇대에 내 이름 남겼어'];
    var dashPick = Math.floor(Math.random() * 99);
    function dogSay(txt, t, k) {   // 우리 개 자리 위 말풍선 — 앱 말풍선 모양(크림·진갈색 테), k = 떠 있는 정도 0~1
      var g = api.dog; if (!g || k <= 0) return;
      cx.save(); cx.globalAlpha = k; cx.font = '800 17px WalsonSans, sans-serif';
      var tw = cx.measureText(txt).width, bw = tw + 28, bh = 38, bx = Math.max(10, Math.min(W - bw - 10, g.r.left + g.r.width / 2 - bw / 2)), by = g.r.top - bh - 18 - (1 - k) * 8;
      cx.fillStyle = '#fffaf0'; cx.strokeStyle = INK; cx.lineWidth = 2;
      rrect(bx, by, bw, bh, 18); cx.fill(); cx.stroke();
      var tx = Math.max(bx + 20, Math.min(bx + bw - 20, g.r.left + g.r.width / 2));
      cx.beginPath(); cx.moveTo(tx - 7, by + bh - 1); cx.lineTo(tx, by + bh + 10); cx.lineTo(tx + 7, by + bh - 1); cx.fill();
      cx.beginPath(); cx.moveTo(tx - 7, by + bh); cx.lineTo(tx, by + bh + 10); cx.lineTo(tx + 7, by + bh); cx.stroke();
      cx.fillStyle = INK; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(txt, bx + bw / 2, by + bh / 2 + 1);
      cx.restore();
    }
    function furTuft(t) {   // 흔적 — 튀어 나간 자리에 털 한 뭉치가 팔랑팔랑 내려앉음(신나서 털까지 빠짐)
      var g = api.dog; if (!g || t <= 0) return;
      var u = Math.min(1, t), x0 = g.r.left + g.r.width * .5, y0 = g.r.top + g.r.height * .35, y1 = g.r.bottom - 6;
      var x = x0 + Math.sin(u * 9) * 18 * (1 - u * .5), y = y0 + (y1 - y0) * (1 - Math.pow(1 - u, 1.6)), a = t > 2.2 ? Math.max(0, 1 - (t - 2.2) / .6) : 1;
      cx.save(); cx.globalAlpha = a * .85; cx.translate(x, y); cx.rotate(Math.sin(u * 7) * .5); cx.strokeStyle = SOFT + '.9)'; cx.lineWidth = 1.5; cx.lineCap = 'round';
      cx.lineWidth = 1.8; [-1, -.66, -.33, 0, .33, .66, 1].forEach(function (d, i) { var L = 15 + (i % 2) * 5; cx.beginPath(); cx.moveTo(0, 2); cx.quadraticCurveTo(d * 8, -L * .5, d * 14 + Math.sin(i) * 2, -L + Math.abs(d) * 5); cx.stroke(); });
      cx.restore();
    }
    function dashOut(el) {   // 나갈 때 — 0~.5초 나타남 · 한마디 · .7~.9 웅크림 · .9~1.1 쭉 늘어나며 위로 휙 · 남은 자리에 털 한 뭉치
      var a = Math.min(1, el / 500);
      var say = DASH_SAY[dashPick % DASH_SAY.length], sk = el < 250 ? 0 : el < 400 ? (el - 250) / 150 : el < 1500 ? 1 : Math.max(0, 1 - (el - 1500) / 150);
      dogSay(say, el, sk); furTuft((el - 1550) / 1100);
      var C = !!(api.dog && api.dog.col); if (C) a = 1;   // 색 그림이면 처음부터 그대로(풍경 속 우리 개 자리에서 바로)
      if (el < 1300) { dogSquash(1, 1, 0, a, C); return; }
      if (el < 1500) { var k = (el - 1300) / 200, e = Math.sin(k * Math.PI / 2); dogSquash(1 + .14 * e, 1 - .2 * e, 0, 1, C); return; }
      var t = (el - 1500) / 220;
      if (t < 1) { var e2 = t * t; dogSquash(1.14 - .44 * Math.min(1, t * 2), .8 + 1 * Math.min(1, t * 2.5), e2 * (H + 200), 1 - t * .3, C); }
      dustBurst((el - 1450) / 1500); zipLines((el - 1500) / 650);   // 12/19 "있던 자리에서 먼지가 좀 더 일어나게"
    }
    function dashIn(el) {   // 돌아올 때 — .7~.95초 위에서 떨어짐(늘어난 채) · 납작 착지 · 통 · 제자리
      if (el < 700) return;
      var t = (el - 700) / 250;
      var C = !!(api.dog && api.dog.col);   // 12/19 가르시아 "배경은 변하게 하고 강아지는 색 안 변하게" — 돌아올 때도 색 있는 우리 개가 오트밀 위로 떨어짐
      if (t < 1) { dogSquash(.82, 1.35, (1 - t * t) * (H + 200), 1, C); return; }
      var k = (el - 950) / 380;
      if (k < 1) { var sy = k < .35 ? 1 - .24 * Math.sin(k / .35 * Math.PI / 2) : .76 + .24 * (1 + Math.sin((k - .35) / .65 * Math.PI * 1.5) * .35 * (1 - k)); dogSquash(2 - sy, sy, 0, 1, C); }
      else dogSquash(1, 1, 0, 1, C);
      puffs((el - 950) / 650, false);
      if (el > 1050) dogSay(BACK_SAY[dashPick % BACK_SAY.length], el, Math.min(1, (el - 1050) / 150));
    }
    function dogLine(al) { var g = api.dog; if (!g || !g.c) return; cx.save(); cx.globalAlpha = al; cx.drawImage(g.c, g.r.left, g.r.top, g.r.width, g.r.height); cx.restore(); }
    function dogZip(z, al) {   // 우리 개 윤곽선 — z 0 = 제자리 · 1 = 화면 위로 휙(작아지며, 빠를 땐 속도선) · 목줄 걸 자리(목) 돌려줌
      var g = api.dog; if (!g || !g.c) return { x: W / 2, y: H * .5 };
      var e = z * z, sc = 1 - .45 * e, w = g.r.width * sc, h = g.r.height * sc;
      var x = g.r.left + (g.r.width - w) / 2 + (W / 2 - (g.r.left + g.r.width / 2)) * e, y = g.r.top + (-h - 30 - g.r.top) * e;
      if (z < 1) {
        cx.save(); cx.globalAlpha = al * (1 - e * .3); cx.drawImage(g.c, x, y, w, h);
        if (z > .05 && z < .95) { cx.strokeStyle = SOFT + '.5)'; cx.lineWidth = 1.6; cx.lineCap = 'round'; [-.25, 0, .25].forEach(function (d) { var lx = x + w / 2 + d * w; cx.beginPath(); cx.moveTo(lx, y + h + 8); cx.lineTo(lx, y + h + 8 + 50 * (1 - Math.abs(z - .5) * 2)); cx.stroke(); }); }
        cx.restore();
      }
      return { x: x + w * .5, y: y + h * .58 };
    }
    function myLeash(now, k, col) {   // 화면 아래 내 손(줄을 쥔 손 — 팔은 아래 판 뒤로) + 줄 — col 없으면 줄은 화면 위로(앞서 간 우리 개)
      if (k <= 0) return;
      var wb = walkEl.querySelector('.wbot'), base = H - 170;
      if (walkEl.classList.contains('ready') && wb) { var r = wb.getBoundingClientRect(), r0 = walkEl.getBoundingClientRect(); base = Math.min(base, r.top - r0.top); }
      var e = 1 - Math.pow(1 - k, 3), sw = 0;   // 12/19 "손은 좀 더 위로 · 연하게 · 움직이지 않게"
      var ex = Math.min(W - 40, W / 2 + 100) + sw, ey = base - 110 + (1 - e) * 260;   // 우리 개 오른쪽 아래 — 개를 가리지 않게
      var tx = col ? col.x : W / 2 + 6, ty = col ? col.y : -20;
      cx.save(); cx.strokeStyle = SOFT + '.55)'; cx.lineWidth = 1.6; cx.lineCap = 'round';
      if (!col) { var g2 = cx.createLinearGradient(0, ey, 0, 0); g2.addColorStop(0, SOFT + '.9)'); g2.addColorStop(.8, SOFT + '.75)'); g2.addColorStop(1, SOFT + '0)'); cx.strokeStyle = g2; }
      cx.beginPath(); cx.moveTo(ex, ey); cx.bezierCurveTo(ex - 4, ey - (ey - ty) * .35, tx + 24, ty + (ey - ty) * .45, tx, ty); cx.stroke(); cx.restore();
      var m = HANDS.m && HANDS.m.front, im = HANDS.im.front;
      if (m && im) {   // 정면 손 그림을 거꾸로 — 팔이 아래(나)에서 올라오고 줄이 위로
        var hk = HAND_K * 1.7; cx.save(); cx.globalAlpha = .5 * e; cx.translate(ex, ey); cx.rotate(Math.PI); cx.drawImage(im, -m.ax * hk, -m.ay * hk, m.w * hk, m.h * hk); cx.restore();
      }
    }
    var bbC = null, bbT = 0, bbW = 0, bbH = 0, lastDraw = 0;
    function trail(now, intro) {   // 화면 가운데를 위로 걸어가는 발자국 줄
      var top = H * .36, bot = H - 190, el = now - t0;
      if (BOUNDS) { if (!bbC || now - bbT > 500 || bbW !== W || bbH !== H) { bbC = BOUNDS(W, H); bbT = now; bbW = W; bbH = H; } var bb = bbC; top = bb.top; bot = bb.bot; }   // 메인 산책 화면 — 자리는 0.5초마다만 잼(12/20 렉) — 시간 아래 ~ 핀 줄 위
      if (intro) {   // 12/19 "내 손이 쥔 목줄로 이어 두기" — 색이 빠지며 우리 개 윤곽선 → 아래에서 내 손이 들어와 줄을 잡음 → 우리 개가 앞장서 휙 → 그 발치부터 발자국, 줄은 화면 위로 이어짐
        var g = api.dog, fx = g ? g.r.left + g.r.width * .92 : W / 2, fy = g ? g.r.bottom - g.r.height * .05 : bot, D = DASH ? 1750 : 1250;   // 발자국은 우리 개 옆 발치에서
        var hin = Math.min(1, Math.max(0, (el - 350) / 550)) * (el > 2200 ? Math.max(0, 1 - (el - 2200) / 600) : 1), zip = Math.min(1, Math.max(0, (el - 1150) / 420));
        // 12/19 가르시아 "처음에 강아지가 위로 올라가는 연출은 빼자 · 주인손과 목줄도 어색해" — 우리 개 윤곽선은 제자리에서 옅어지기만, 손·줄 없음
        if (DASH) dashOut(el); else dogLine(Math.min(1, el / 500) * (1 - zip));
        if (el < D) return;
        var PS = (2950 - D) / 9, n = Math.floor((el - D) / PS), i;   // 산책 화면으로 넘어가기(3초) 전에 줄이 다 찍히게 — 넘어갈 때 한꺼번에 생기지 않음
        for (i = 0; i <= Math.min(n, 9); i++) {   // 12/19 가르시아 "발자국이 옆으로 살짝 다시 옮겨가 — 처음부터 일관된 위치에서": 산책 중 발자국 줄과 같은 자리·같은 옅기로 찍힘(넘어갈 때 안 움직임)
          var y = bot - i * STEP, lf = i % 2 === 0, x = W / 2 + (lf ? -LANE : LANE), p = Math.min(1, (el - D - i * PS) / 160);
          if (y < top) break;
          var fd = Math.max(0, Math.min(1, (y - top) / (bot - top))) * .85 + .1;
          paw(x, y, lf ? -.12 : .12, .9 * (1.35 - .35 * p), p * fd, true);
        }
        return;
      }
      passBy(now);   // 지나가는 이웃은 뒷배경 — 발자국 아래에 먼저 그림
      // 12/19 가르시아 "드러눕게 해" — [끝내기] 처음 누르면 강아지가 발자국 줄에 철퍼덕(그동안 발자국 멈춤)
      var fl2 = flopT && TRAIL.flop;
      if (!OPT.only) poleDue(el, fl2);   // 12/30 only — 지나가는 이웃만(발자국·코·저절로 오는 전봇대 없음). 핀 [소변]과 [끝내기]에 답하는 그림은 그대로
      var ramping = OPT.ramp && (el - (OPT.rampAt || 0)) / OPT.ramp < Math.floor((bot - top) / STEP) + 1;   // 시안 — 발자국이 다 찍힐 때까지 줄은 제자리
      var hold = ramping || fl2 || (PE && (PE.ph === 'hold' || (OPT.hush && PE.ph === 'pop')));   // 드러눕기·전봇대 킁킁 동안 발자국 멈춤
      if (hold && !flopEl) flopEl = el; if (!hold && flopEl) { flopShift += el - flopEl; flopEl = 0; }
      var wel = (flopEl || el) - flopShift;
      var pb = poleStep(el, wel, top, bot);   // 전봇대 밑동 자리(없으면 null)
      var off = reduce ? 0 : (wel / 1100) % 2 * STEP;   // 한 걸음 1.1초 — 천천히 뚜벅뚜벅
      var ph = Math.floor((reduce ? 0 : wel / 1100) / 2);
      if (!OPT.only) for (var j = -1; j < 9; j++) {
        var yy = bot - j * STEP + off; if (yy > bot + 10 || yy < top) continue;
        if (fl2 && yy > bot - 80) continue;   // 드러누운 자리는 비움
        if (pb && pb.hold && Math.abs(yy - pb.y) < 34) continue;   // 킁킁하는 코 자리는 비움
        var left = ((j + 2 * ph) % 2 + 2) % 2 === 0;
        var fade = Math.max(0, Math.min(1, (yy - top) / (bot - top))) * .85 + .1;
        var sid = j + 2 * ph;   // 이 발자국 차례 번호(흘러가도 그대로)
        if (OPT.ramp) { var rn = (el - (OPT.rampAt || 0)) / OPT.ramp + 1; if (sid > rn) continue; var rp = Math.min(1, rn - sid); if (rp < 1) { paw(W / 2 + (left ? -LANE : LANE), yy, left ? -.12 : .12, .9 * (1.35 - .35 * rp), fade * rp, true); continue; } }   // 시안 — 처음엔 빈 줄, 발자국이 하나씩 찍힘
        // 12/19 가르시아 "발바닥만 말고 코 킁킁도" → "코 들어가면 발바닥 없애" — 가끔 그 발자국 자리에 발자국 대신 코 + 냄새 물결
        if (!pb && ((sid * 7919) % 11 + 11) % 11 === 3) sniffMark(W / 2 + (left ? -LANE : LANE), yy, left, fade, el);
        else paw(W / 2 + (left ? -LANE : LANE), yy, left ? -.12 : .12, .9, fade, true);
      }
      // 산책 중엔 내 손·줄을 그리지 않음(12/19 가르시아 "이 부분은 빼자")
      if (pb) poleDraw(pb, el, top, bot);
      if (fl2) flopDraw(now - flopT, bot);
    }
    // ── 산책 중 전봇대(12/20 가르시아 "산책 중 모션에 전봇대 — 끝나고 넣을 필요 없으니 중간에" → A와 C 섞어서) ──
    // A 지나감: 발자국 줄 오른쪽 위에서 전봇대 밑동이 발자국과 같은 빠르기로 내려옴 → 가운데쯤 오면 발자국이 멈추고 코가 밑동에 킁킁 → 다시 걸으며 아래로 지나감. 글자 없음.
    // C 남김(소변 핀): 바로 그 자리에 전봇대가 솟고 킁킁 → 밑동에 자국 → "내 이름 남겼어". 이름(남의 개)은 쓰지 않음 — 지어낸 이웃을 진짜처럼 보이지 않게.
    // 그림만 — 위치·기록은 안 읽음. 저절로 나오는 때는 mount 옵션 elapsed(산책 시간 ms)로: POLE_AT 처음 · 그 뒤 POLE_EVERY마다 · POLE_MAX번까지, 밀린 건 몰아서 안 보여 줌.
    var poleWait = 0, hushT = 0, POLE_AT = 240000, POLE_EVERY = 420000, POLE_MAX = 3, POLE_LATE = 20000, PE = null, poleN = 0, poleSeen = 0, PDX = 58, PW = 22, PH = 120;
    var PHOLD = { pass: 3200, mark: 4200, poop: 4200 };   // 12/20 가르시아 "킁킁 하고 바로 말풍선?" — 지나감은 쪽지가 다 붙고 읽을 틈까지 0.5초 늘림
    function poleStart(kind) {
      var pin = kind === 'mark' || kind === 'poop';
      if (pin && OPT.hush && !hushT) hushT = performance.now();   // 시안 — 응가·소변이면 이웃이 바로 사라짐
      if (PE && pin && (PE.ph === 'out' || PE.ph === 'in')) PE = null;   // 12/21 — 위에서 내려오던 중(시계 바로 아래)에 소변 핀이면 그 자리에서 멈춰 시계 글자와 겹쳤음 → 핀 자리에 새로 솟음   // 지나가며 내려가던 전봇대는 버리고 새로 솟음(예전엔 화면 아래로 빠지던 자리에서 흐리게 다시 시작했음)
      if (PE) { if (pin && PE.kind !== kind) { PE.kind = kind; PE.faces = []; if (PE.ph === 'hold') PE.h0 = 0; } return false; }   // 멈춰 킁킁하던 전봇대면 처음부터
      PE = { faces: kind === 'pass' ? poleFaces(3) : [],   // 12/20 가르시아 "오줌 눌 때 사진 보여주지 마 — 얼굴에 오줌 누는 연출 같아" — 다녀간 개 쪽지는 킁킁(지나감)만
         kind: kind, ph: pin ? 'pop' : 'in', t0: 0, w0: 0, h0: 0, y: 0 }; return true;
    }
    // 12/20 가르시아 "전봇대를 강아지들의 방명록 게시판으로 — 강아지들도 SNS 하러 데리고 나가야지" — 킁킁하는 동안 전봇대에 다녀간 개 얼굴 말풍선이 하나씩 붙음
    // 지금은 상징(견종 그림 · 이름 없음 — 지어낸 이웃을 진짜처럼 보이지 않게). 서버에 오늘 걸은 개가 생기면 그 개들 얼굴로 바꿈
    // 12/20 가르시아 "좌우로 나오는 게 맞을까" → 허공 말풍선 대신 기둥에 붙은 쪽지(게시판으로 읽히게) — 왼쪽은 우리 개 코·내 말풍선 자리라 쪽지는 기둥 위·조금 오른쪽으로 쌓임
    var FACE = {}, FACE_AT = [[9, -112, -.09], [15, -84, .07], [8, -57, -.05], [15, -30, .08]], FACE_T0 = 1000;   // [x, y, 기울기] · 킁킁 1초 뒤부터 붙음
    // 12/20 가르시아 "전봇대 쪽지 얼굴을 주민들로 맞춰줘" — 왈왈마을 주민 열 마리(방명록 시안 VILLAGE와 같은 견종, walk-end-3.js FACES도)
    var VILLAGE = ['golden', 'shiba', 'chihuahua', 'bichon_cube', 'maltese_pinkear', 'poodle_pompom', 'beagle', 'jindo', 'corgi', 'frenchie'];
    function poleFaces(n) {
      var all = VILLAGE.slice().sort(function () { return Math.random() - .5; }).slice(0, n);
      all.forEach(function (b) { if (!FACE[b]) { var im = new Image(); im.onload = function () { FACE[b] = im; }; im.src = 'icons/soft/dex/' + b + '.webp'; FACE[b] = 0; } });
      return all;
    }
    function faceNote(b, x, y, rot, k, al) {   // 기둥에 붙은 쪽지(테이프 한 줄) + 견종 얼굴 — 살짝 크게 붙었다 자리 잡음
      var im = FACE[b], s = 15; if (!im || k <= 0) return;
      var sk = k < .6 ? .7 + k / .6 * .42 : 1.12 - (k - .6) / .4 * .12;
      cx.save(); cx.globalAlpha = al * Math.min(1, k * 2); cx.translate(x, y); cx.rotate(rot); cx.scale(sk, sk);
      cx.fillStyle = '#fffaf0'; cx.strokeStyle = INK; cx.lineWidth = 1.5;
      cx.beginPath(); cx.rect(-s, -s, s * 2, s * 2); cx.fill(); cx.stroke();
      cx.save(); cx.beginPath(); cx.rect(-s + 2.5, -s + 2.5, s * 2 - 5, s * 2 - 5); cx.clip();
      var w = s * 2.9, h = w * im.height / im.width; cx.drawImage(im, -w / 2, -s * 1.05, w, h); cx.restore();   // 머리(그림 위쪽)만 보이게
      cx.globalAlpha *= .55; cx.fillStyle = '#e7cf8a'; cx.fillRect(-7, -s - 3, 14, 6);   // 테이프
      cx.restore();
    }
    function poleDue(el, flop) {   // 정해진 때가 되면 A 한 번(드러눕는 중엔 미룸)
      if (!ELAPSED || reduce) return;
      var PA = OPT.poleAt || POLE_AT, ms = ELAPSED(); if (!(ms >= PA)) return;
      var due = Math.min(POLE_MAX, Math.floor((ms - PA) / POLE_EVERY) + 1);
      if (due <= poleSeen) return;
      var late = ms - (PA + (due - 1) * POLE_EVERY);
      if (late <= POLE_LATE && passers.length) { poleWait = due; return; }   // 12/23 이웃이 끝까지 걸어 나간 뒤에 전봇대가 옴
      if (late > POLE_LATE && poleWait !== due) { poleSeen = due; poleWait = 0; return; }   // 화면이 꺼져 있던 사이 지난 차례는 건너뜀
      if (flop || PE || passers.length) return;
      poleSeen = due; poleWait = 0; poleStart('pass');
    }
    function poleStep(el, wel, top, bot) {   // 차례 넘기기 · 밑동 y 돌려줌
      if (!PE) return null;
      var v = STEP / 1100, mid = top + (bot - top) * .5;
      if (!PE.t0) { PE.t0 = el; PE.w0 = wel; PE.y = PE.ph === 'pop' ? top + (bot - top) * .64 : top - 6; PE.yS = PE.y; }   // 핀 전봇대는 조금 아래 — 위 알림과 말풍선이 안 겹치게
      if (PE.ph === 'in') { PE.y = PE.yS + (wel - PE.w0) * v; if (PE.y >= mid) { PE.y = mid; PE.ph = 'hold'; PE.h0 = el; } }
      else if (PE.ph === 'pop') { if (el - PE.t0 > 650) { PE.ph = 'hold'; PE.h0 = el; } }
      else if (PE.ph === 'hold') { if (!PE.h0) PE.h0 = el; if (el - PE.h0 > PHOLD[PE.kind]) { PE.ph = 'out'; PE.w1 = wel; PE.y1 = PE.y; } }
      else if (PE.ph === 'out') { PE.y = PE.y1 + (wel - PE.w1) * v; if (PE.y > bot + 60) { PE = null; poleN++; if (hushT) { hushT = 0; passNext = performance.now() + 2500; } return null; } }
      return { y: PE.y, hold: PE.ph === 'hold', ph: PE.ph, kind: PE.kind, h: PE.ph === 'hold' ? el - PE.h0 : 0, p: PE.ph === 'pop' ? Math.min(1, (el - PE.t0) / 650) : 1 };
    }
    function poleDraw(pb, el, top, bot) {
      var x = W / 2 + PDX, y = pb.y,
        ph0 = Math.max(70, Math.min(PH, (bot - top) * (pb.kind === 'pass' ? .5 : .64) + 26)),   // 12/22 작은 폰 — 기둥이 시계 칸에 잘리지 않게 자리만큼만 높게
        h = ph0 * (pb.ph === 'pop' ? 1 - Math.pow(1 - pb.p, 3) : 1);
      var al = pb.ph === 'pop' ? Math.min(1, pb.p * 1.6) : Math.max(0, Math.min(1, (y - top + 20) / 70)) * (y > bot ? Math.max(0, 1 - (y - bot) / 60) : 1);
      if (al <= 0) return;
      cx.save(); cx.beginPath(); cx.rect(0, top - 34, W, bot - top + 110); cx.clip();   // 시간 칸·핀 줄로 넘치지 않게
      var g = cx.createLinearGradient(0, y - h, 0, y - h + 50); g.addColorStop(0, SOFT + '0)'); g.addColorStop(1, SOFT + '1)');   // 위는 스르르(기둥은 위로 이어짐)
      cx.globalAlpha = al; cx.strokeStyle = g; cx.lineWidth = 2; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(x - PW / 2, y); cx.lineTo(x - PW / 2 + 2, y - h); cx.moveTo(x + PW / 2, y); cx.lineTo(x + PW / 2 - 2, y - h); cx.stroke();
      cx.strokeStyle = INK; cx.lineWidth = 1.5;
      cx.save(); cx.translate(x - 15, y - h * .55); cx.rotate(-.07); cx.fillStyle = '#efe6d4'; cx.fillRect(0, 0, 26, 22); cx.strokeRect(0, 0, 26, 22);   // 붙은 메모 하나
      cx.beginPath(); cx.moveTo(8, -3); cx.lineTo(17, -3); cx.lineTo(17, 3); cx.lineTo(8, 3); cx.closePath(); cx.stroke();
      cx.beginPath(); cx.moveTo(5, 10); cx.lineTo(20, 10); cx.moveTo(5, 15); cx.lineTo(16, 15); cx.stroke(); cx.restore();
      cx.lineWidth = 1.6; grass(x - PW / 2 - 3, y, 5, 16, 1, 1); grass(x + PW / 2 + 5, y, 6, 20, 2, 1); grass(x + PW / 2 + 26, y, 4, 12, 3, 1);
      cx.beginPath(); cx.moveTo(x - PW / 2 - 18, y); cx.lineTo(x + PW / 2 + 40, y); cx.stroke();   // 땅 한 줄
      if (pb.hold) {
        var t = pb.h, inK = Math.min(1, t / 300), outK = t > PHOLD[pb.kind] - 300 ? Math.max(0, (PHOLD[pb.kind] - t) / 300) : 1;
        var sn = pb.kind !== 'pass' ? Math.min(t, 1700) : t, bump = sn > 300 && sn < 2300 ? Math.max(0, Math.sin((sn - 300) / 85)) * 4 : 0;
        if (TRAIL.nose) {   // 코끝(그림 오른쪽)이 밑동 왼쪽에
          var im = TRAIL.nose, hh = 46, ww = hh * im.width / im.height;
          var bk = pb.kind === 'mark' ? Math.min(1, Math.max(0, (t - 1150) / 250), Math.max(0, (3050 - t) / 300)) : 0;   // 소변 — 얼굴은 잠깐 비키고(입에서 나오는 것처럼 안 보이게) 끝나면 돌아옴
          cx.save(); cx.globalAlpha = al * inK * outK * (1 - bk); cx.translate(x - PW / 2 - 1 - (1 - inK) * 30 + bump * .6 - bk * 10, y - 15); cx.rotate(bump > 2 ? .06 : 0); cx.drawImage(im, -ww, -hh / 2, ww, hh); cx.restore();
        }
        if (pb.kind === 'mark' && t > 1450 && t < 2700) {   // 소변 줄기 — 선 세 가닥이 밑동으로(다리 드는 자세는 안 그림 — 암컷은 안 들어서, 12/20 가르시아 "줄기만")
          var sk = Math.min(1, (t - 1450) / 220) * Math.min(1, (2700 - t) / 260), ox0 = x - PW / 2 - 42, oy0 = y - 18, hx = x - PW / 2 + 1, hy = y - 9;
          cx.save(); cx.globalAlpha = al * outK * sk; cx.strokeStyle = '#c99a2e'; cx.lineCap = 'round';
          [[0, 0, 1.8], [-3, 3, 1.2], [3, -2, 1.1]].forEach(function (q, i) {
            cx.lineWidth = q[2]; cx.setLineDash([5, 4]); cx.lineDashOffset = -(t / 18) - i * 3;
            cx.beginPath(); cx.moveTo(ox0 + q[0], oy0 + q[1]); cx.quadraticCurveTo(ox0 + 20 + q[0], oy0 - 10 + q[1], hx, hy + q[1] * .6); cx.stroke();
          });
          cx.setLineDash([]); cx.lineWidth = 1.2;   // 밑동에 튀는 물방울
          for (var j = 0; j < 3; j++) { var a = -2.4 + j * .5 + Math.sin(t / 90 + j) * .15, d = 5 + ((t / 40 + j * 7) % 6); cx.beginPath(); cx.moveTo(hx - 1 + Math.cos(a) * 3, hy + Math.sin(a) * 3); cx.lineTo(hx - 1 + Math.cos(a) * d, hy + Math.sin(a) * d); cx.stroke(); }
          cx.restore();
        }
        (PE && PE.faces || []).forEach(function (b, i) {   // 다녀간 개 쪽지 — 킁킁 1초 맡은 뒤 0.38초마다 하나씩 붙음
          var at = FACE_AT[i % FACE_AT.length], k3 = Math.min(1, Math.max(0, (t - FACE_T0 - i * 380) / 260));
          faceNote(b, x + at[0], y + at[1] * (h / PH), at[2], k3, al * outK);
        });
        if (pb.kind !== 'pass' && t > 1700) {   // 밑동에 자국(응가는 모자이크 — 12/19 "똥은 모자이크로") + 한마디
          var k = Math.min(1, (t - 1700) / 500);
          if (pb.kind === 'poop') {
            cx.globalAlpha = al * outK * k * .7; cx.fillStyle = INK;
            [[0, 0], [7, 0], [14, 0], [3.5, -7], [10.5, -7], [7, -14]].forEach(function (q, i) { if (i < 1 + k * 5) cx.fillRect(x + 12 + q[0], y - 6 + q[1], 6, 6); });
          } else {
            cx.globalAlpha = al * outK * k * .8; cx.strokeStyle = INK; cx.lineWidth = 1.4;
            cx.beginPath(); cx.ellipse(x + 4, y + 5, 10 + 12 * k, 4 + 2 * k, 0, 0, 7); cx.stroke();
            cx.globalAlpha = al * outK * k * .5; cx.beginPath(); cx.ellipse(x + 8, y + 5, 4 + 5 * k, 1.6 + k, 0, 0, 7); cx.stroke();
          }
          if (t > 2100) {
            var k2 = Math.min(1, (t - 2100) / 300), txt = pb.kind === 'poop' ? '끄응… 시원하다' : '내 이름 남겼어';
            cx.globalAlpha = al * outK * k2; cx.font = '800 16px WalsonSans, sans-serif'; cx.textBaseline = 'middle';
            var tw = cx.measureText(txt).width, bw = tw + 24, bh = 32, bx = Math.max(8, Math.min(W - bw - 8, x - PW / 2 - bw - 6)), by = y - 15 - 23 - bh - 10 - (1 - k2) * 6;   // 우리 개 머리 바로 위(높이 올리면 위 알림과 겹침)
            cx.fillStyle = '#fffaf0'; cx.strokeStyle = INK; cx.lineWidth = 1.8; rrect(bx, by, bw, bh, 16); cx.fill(); cx.stroke();
            cx.fillStyle = INK; cx.textAlign = 'center'; cx.fillText(txt, bx + bw / 2, by + bh / 2 + 1);
          }
        }
      }
      cx.restore();
    }
    // 드러눕기 — 우리 개 말고 공통 강아지 한 장(icons/walk-trail/flop.webp), 줄·사람 없음(12/19 "목 매단 것 같다" — 목줄로 당기는 그림 금지)
    var flopT = 0, flopEl = 0, flopShift = 0;
    function flopDraw(t, bot) {
      var im = TRAIL.flop, h = 46, w = h * im.width / im.height, bx = W / 2, by = bot - 8;
      var k = Math.min(1, t / 380), e = 1 - Math.pow(1 - k, 3);   // 위에서 철퍼덕 내려앉음
      var sq = t < 380 ? 1 : t < 560 ? 1 - .14 * Math.sin((t - 380) / 180 * Math.PI) : 1;   // 닿을 때 납작
      var wig = t > 700 && t < 6000 ? Math.sin(t / 160) * .025 : 0;   // 엉덩이 들썩(안 간다)
      cx.save(); cx.globalAlpha = Math.min(1, t / 200); cx.translate(bx, by - (1 - e) * 40); cx.rotate(wig); cx.scale(1 + (1 - sq) * .6, sq);
      cx.drawImage(im, -w / 2, -h, w, h); cx.restore();
      if (t > 380 && t < 900) { var d = (t - 380) / 520; cx.save(); cx.strokeStyle = INK; cx.lineWidth = 1.5; cx.globalAlpha = (1 - d) * .6; [-1, 1].forEach(function (q) { cx.beginPath(); cx.arc(bx + q * (w * .45 + d * 14), by - 4 - d * 6, 3 + d * 3, 0, 7); cx.stroke(); }); cx.restore(); }   // 양옆 먼지
    }
    // 12/19 "전봇대를 좀 더 확대해서 주둥이로 킁킁 대는 걸 잘 묘사 · 전봇대 주변이 풀이 있는 그림" — 밑동 가까이(위는 화면 밖), 둘레 풀
    var POLE = { x: .56, w: 46, base: .78 };
    function blade(x, y, h, lean, sw) { cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + lean * .3, y - h * .6, x + lean, y - h); cx.stroke(); }
    function grass(x, y, n, h, seed, p) {   // 풀 한 포기 — 잎이 자라남
      for (var i = 0; i < n; i++) { var r = Math.sin(seed * 9.1 + i * 3.7), lean = (i - n / 2) * 4 + r * 4, hh = h * (.6 + .4 * Math.abs(Math.sin(seed + i * 1.9))) * p; blade(x + (i - n / 2) * 3, y, hh, lean); }
    }
    function pole(p) {   // 선으로 그린 전봇대 밑동 — p = 그려지는 정도(0~1)
      var x = W * POLE.x, w = POLE.w, y1 = H * POLE.base, y0 = -20, len = y1 - y0;
      cx.save(); cx.strokeStyle = INK; cx.lineWidth = 2.2; cx.lineCap = 'round'; cx.lineJoin = 'round';
      var py = y1 - len * Math.min(1, p * 1.5);
      cx.beginPath(); cx.moveTo(x - w / 2, y1); cx.lineTo(x - w / 2 + 3, py); cx.moveTo(x + w / 2, y1); cx.lineTo(x + w / 2 - 3, py); cx.stroke();   // 기둥(위로 갈수록 살짝 가늘게)
      if (p > .45) {
        var q = Math.min(1, (p - .45) / .3); cx.globalAlpha = q; cx.lineWidth = 1.6;
        [.18, .21].forEach(function (k) { var yy = y0 + len * k; cx.beginPath(); cx.moveTo(x - w / 2 + 2, yy); cx.lineTo(x + w / 2 - 2, yy); cx.stroke(); });   // 쇠띠
        cx.beginPath(); cx.arc(x + 9, y0 + len * .195, 2.2, 0, 7); cx.stroke();
        cx.globalAlpha = q * .35; cx.beginPath(); cx.moveTo(x - 8, y0 + len * .3); cx.lineTo(x - 7, y0 + len * .62); cx.moveTo(x + 12, y1 - 40); cx.lineTo(x + 13, y1 - 120); cx.stroke();   // 결
        cx.globalAlpha = q; cx.lineWidth = 1.8;
        [[x - 20, y0 + len * .3, -.08, 46, 38], [x - 2, y0 + len * .46, .09, 40, 34], [x - 24, y0 + len * .6, -.05, 36, 30]].forEach(function (m) {   // 붙은 메모 셋(테이프)
          cx.save(); cx.translate(m[0], m[1]); cx.rotate(m[2]); cx.fillStyle = '#efe6d4'; cx.fillRect(0, 0, m[3], m[4]); cx.strokeRect(0, 0, m[3], m[4]);
          cx.beginPath(); cx.moveTo(m[3] * .3, -4); cx.lineTo(m[3] * .7, -4); cx.lineTo(m[3] * .7, 5); cx.lineTo(m[3] * .3, 5); cx.closePath(); cx.stroke();
          cx.beginPath(); cx.moveTo(7, 14); cx.lineTo(m[3] - 8, 14); cx.moveTo(7, 21); cx.lineTo(m[3] - 14, 21); cx.moveTo(7, 28); cx.lineTo(m[3] - 20, 28); cx.stroke(); cx.restore();
        });
      }
      if (p > .7) {   // 땅 · 풀 · 작은 돌
        var g = Math.min(1, (p - .7) / .3); cx.globalAlpha = 1; cx.lineWidth = 2;
        cx.beginPath(); cx.moveTo(0, y1); cx.lineTo(W, y1); cx.stroke();
        cx.lineWidth = 1.7;
        [[-w / 2 - 6, 7, 34, 1], [w / 2 + 4, 8, 40, 2], [-w / 2 - 60, 6, 26, 3], [w / 2 + 64, 7, 30, 4], [-w / 2 - 120, 5, 22, 5], [w / 2 + 120, 6, 24, 6], [-w / 2 + 6, 4, 18, 7]].forEach(function (c) { grass(x + c[0], y1, c[1], c[2], c[3], g); });
        cx.globalAlpha = g; [[-80, 6], [90, 5], [-150, 4]].forEach(function (st) { cx.beginPath(); cx.ellipse(x + st[0], y1 - 3, st[1], st[1] * .6, 0, Math.PI, 0); cx.stroke(); });
        // 작은 꽃 하나
        cx.beginPath(); cx.moveTo(x + w / 2 + 40, y1); cx.quadraticCurveTo(x + w / 2 + 44, y1 - 20, x + w / 2 + 40, y1 - 34 * g); cx.stroke();
        if (g > .8) for (var pi = 0; pi < 5; pi++) { var a = pi / 5 * Math.PI * 2; cx.beginPath(); cx.ellipse(x + w / 2 + 40 + Math.cos(a) * 5, y1 - 38 + Math.sin(a) * 5, 3, 2, a, 0, 7); cx.stroke(); }
      }
      cx.restore();
    }
    function snout(x, y, dir, bump, al, t) {   // 우리 개 주둥이(옆모습 선) — 코끝(x, y)이 전봇대 쪽, dir 1 = 오른쪽을 봄
      cx.save(); cx.translate(x - dir * (6 - bump), y); cx.scale(dir * 1.5, 1.5); cx.globalAlpha = al;
      cx.strokeStyle = INK; cx.fillStyle = INK; cx.lineWidth = 1.7; cx.lineCap = 'round'; cx.lineJoin = 'round';
      cx.beginPath(); cx.moveTo(-2, -7); cx.quadraticCurveTo(-30, -12, -62, -15); cx.quadraticCurveTo(-84, -18, -98, -40); cx.stroke();   // 콧등 → 이마
      cx.beginPath(); cx.moveTo(-3, 7); cx.quadraticCurveTo(-14, 11, -30, 12); cx.quadraticCurveTo(-58, 16, -78, 30); cx.stroke();          // 아래턱
      cx.beginPath(); cx.moveTo(-6, 7); cx.quadraticCurveTo(-16, 14, -28, 10); cx.stroke();                                                 // 입
      cx.beginPath(); cx.ellipse(-2, 0, 8, 6.5, -.15, 0, 7); cx.fill();                                                                     // 코
      cx.fillStyle = '#efe6d4'; cx.beginPath(); cx.ellipse(1, -1, 1.6, 2.2, .3, 0, 7); cx.fill(); cx.fillStyle = INK;                    // 콧구멍
      [[-24, -3], [-30, 1], [-36, -4]].forEach(function (d) { cx.beginPath(); cx.arc(d[0], d[1], 1.1, 0, 7); cx.fill(); });               // 수염 점
      cx.beginPath(); cx.arc(-72, -24, 5, Math.PI * .15, Math.PI * .85); cx.stroke();                                                       // 감은 눈(냄새에 집중)
      cx.beginPath(); cx.moveTo(-92, -34); cx.quadraticCurveTo(-112, -20, -108, 6); cx.stroke();                                           // 귀 끝
      // 콧김 · 냄새 알갱이가 코로
      cx.globalAlpha = al * (bump > 2 ? 1 : .35);
      [[-6, -1], [0, 0], [6, -1]].forEach(function (h) { cx.beginPath(); cx.moveTo(10, h[0] * 1.4); cx.lineTo(19, h[0] * 2.2 - 2); cx.stroke(); });
      cx.globalAlpha = al;
      for (var i = 0; i < 4; i++) { var u = ((t / 700) + i / 4) % 1; cx.beginPath(); cx.arc(30 - u * 26, Math.sin(i * 2 + u * 6) * 5, 1.4 * (1 - u * .5), 0, 7); cx.fill(); }
      cx.restore();
    }
    var SPOTS = [[-1, 46], [1, 62], [-1, 78], [1, 50]], SN = 1250;   // [쪽, 땅에서 높이] · 12/19 머리만 허공에 뜨지 않게 모두 밑동 가까이(예전 150·250)
    function sniff(now) {
      var el = now - t0, P = 1100, names = opt.names || [], i, k;
      pole(Math.min(1, el / P));
      if (el < P) return;
      var e2 = el - P, cur = Math.floor(e2 / SN), x = W * POLE.x, y1 = H * POLE.base, w = POLE.w;
      cx.save(); cx.textBaseline = 'middle';
      for (i = 0; i < names.length && i <= cur; i++) {
        var sp = SPOTS[i % SPOTS.length], sy = y1 - sp[1], local = e2 - i * SN, dir = -sp[0];
        var nx = x + sp[0] * (w / 2 + 4);
        if (i === cur) {   // 지금 킁킁하는 자리 — 주둥이가 옆에서 들어와 전봇대에 대고 킁킁
          var inK = Math.min(1, local / 260), al = inK * (local > SN - 200 ? Math.max(0, (SN - local) / 200) : 1);
          var bump = local > 260 ? Math.max(0, Math.sin((local - 260) / 85)) * 5 : 0;
          // 12/19 가르시아 "강아지 킁킁하는 거 너무 어색해" — 선으로 그린 긴 주둥이 대신 발자국 줄의 킁킁 옆얼굴 그림(킁킁 표시는 그림에)
          if (TRAIL.nose) {
            var im = TRAIL.nose, hh = 92, ww = hh * im.width / im.height;
            cx.save(); cx.globalAlpha = al; cx.translate(nx + sp[0] * ((1 - inK) * 50 - bump * .6), sy); if (dir < 0) cx.scale(-1, 1); cx.rotate(bump > 2 ? .06 : 0);
            cx.drawImage(im, -ww * .97, -hh * .5, ww, hh); cx.restore();   // 코끝(그림 오른쪽 끝)이 전봇대에 닿게
          } else {
            snout(nx + sp[0] * (1 - inK) * 60, sy, dir, bump, al, local);
            cx.globalAlpha = al; cx.fillStyle = INK; cx.textAlign = sp[0] < 0 ? 'right' : 'left';
            cx.font = '700 15px WalsonSans, sans-serif'; cx.fillText('킁킁', nx + sp[0] * 40, sy - 48);
          }
        }
        if (local > 600) {   // 다른 쪽에 '○○ 왔다 갔네'
          k = Math.min(1, (local - 600) / 260); cx.globalAlpha = k; cx.fillStyle = INK; cx.font = '800 17px WalsonSans, sans-serif';
          var lx = x - sp[0] * (w / 2 + 12), ly = y1 - 150 - i * 38 - (1 - k) * 8;   // 킁킁 자리가 모두 밑동이라 이름은 위로 한 줄씩 쌓음(머리·풀과 안 겹치게) cx.textAlign = sp[0] < 0 ? 'left' : 'right';
          cx.fillText(names[i] + ' 왔다 갔네', lx, ly);
        }
      }
      cx.restore();
      if (cur >= names.length + .5 && !opt.fired) { opt.fired = 1; var d = opt.done; setTimeout(function () { d && d(); }, 600); }
    }
    function home(now) {   // 돌아옴 — 발자국이 위에서 우리 개 자리로 내려오고 → 윤곽선이 나타남 → (색은 덮개가 걷히며 돌아옴)
      var el = now - t0, g = api.dog, fx = g ? g.r.left + g.r.width * .92 : W / 2, fy = g ? g.r.bottom - g.r.height * .05 : H - 190, i, N = 5;
      for (i = 0; i < N; i++) {
        var at = i * 200; if (el < at) break;
        var k = i / (N - 1), y = H * .34 + (fy - 18 - H * .34) * k, x = W / 2 + (fx - W / 2) * k + (i % 2 ? LANE : -LANE);
        var p = Math.min(1, (el - at) / 160), fade = el > 1500 ? Math.max(0, 1 - (el - 1500) / 500) : 1;
        paw(x, y, Math.PI + (i % 2 ? -.12 : .12), .9 * (1.35 - .35 * p), p * fade * .9, true);
      }
      // 줄을 따라 우리 개가 위에서 휙 돌아와 제자리에 → 내 손은 아래로 빠짐
      var back = Math.min(1, Math.max(0, (el - 700) / 450)), hout = el > 1400 ? Math.max(0, 1 - (el - 1400) / 450) : Math.min(1, el / 300);
      if (DASH) dashIn(el); else if (back > 0) dogLine(back);   // 제자리에서 윤곽선이 다시 나타남(위에서 휙 내려오지 않음 · 손·줄 없음 — 12/19)
      if (el > (DASH ? 2700 : 1950) && !opt.fired) { opt.fired = 1; opt.done && opt.done(); }   // 휙이면 돌아온 한마디를 읽을 만큼 더
    }
    function loop(now) {
      raf = 0; if (!mode) return;
      if (mode === 'walk' && !restMs(now) && now - lastDraw < 30) { raf = requestAnimationFrame(loop); return; }   // 12/20 렉 — 산책 중 선 세계는 초당 30번만 그림
      lastDraw = now;
      // 12/21 가르시아 "다른 거 하다 오면 발바닥이 가운데 아니라 왼쪽으로 밀려나 있어" — 휴대폰이 숨은 화면의 그림판을 비웠다 되살리면(contextlost/restored)
      // 배율(setTransform)이 1로 풀려 그림이 1/1.5 크기로 왼쪽 위에 몰렸음 → 매 틀 배율을 다시 걸고, 크기가 바뀌었으면 다시 잼
      var rr = cv.getBoundingClientRect();
      if (Math.abs(rr.width - W) > 1 || Math.abs(rr.height - H) > 1 || cv.width !== Math.round(W * DPR) && cv.width !== Math.floor(W * DPR)) size();
      cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      cx.clearRect(0, 0, W, H);
      try {
        if (mode === 'intro') trail(now, true); else if (mode === 'walk') trail(now, false); else if (mode === 'sniff') sniff(now); else if (mode === 'home') home(now);
      } catch (e) {   // 12/22 — 한 장면이 어느 폰에서 오류가 나도 산책 그림은 계속: 그 장면만 버리고 그림판을 새로(남은 save·clip까지 비움)
        if (window.console) console.error(e);
        PE = null; hushT = 0; poleWait = 0; passers = []; size();
      }
      var ms = restMs(now);
      if (ms) { raf = 1; restT = setTimeout(function () { restT = 0; raf = requestAnimationFrame(loop); }, ms); } else raf = requestAnimationFrame(loop);
    }
    // 12/28 산책 비평 10번 — 움직일 게 없을 땐 그리기도 쉼(배터리): 일시정지로 드러누운 지 6초 뒤(이웃·전봇대가 없을 때)와 동작 줄이기에선 1초에 한 번만
    var restT = 0;
    function restMs(now) { return mode === 'walk' && !PE && !passers.length && (reduce || (flopT && now - flopT > 6200) || (OPT.only && !flopT)) ? 1000 : 0; }
    function wake() { if (!restT) return; clearTimeout(restT); restT = 0; raf = requestAnimationFrame(loop); }
    walkEl.addEventListener('click', function () { if (mode === 'sniff' && !opt.fired) { opt.fired = 1; opt.done && opt.done(); } });   // 누르면 건너뜀
    addEventListener('resize', function () { if (mode) { size(); wake(); } });
    cv.addEventListener('contextrestored', function () { if (mode) { size(); wake(); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && mode) { size(); wake(); } });
    var api = { go: function (m, o) { mode = m; opt = o || {}; t0 = performance.now(); size(); wake(); if (!raf) raf = requestAnimationFrame(loop); if (m === 'sniff' && reduce) { opt.fired = 1; setTimeout(opt.done, 300); } },
      stop: function () { mode = ''; }, flop: function (on) { flopT = on ? performance.now() - (reduce ? 1000 : 0) : 0; wake(); }, pole: function (k) { if (mode !== 'walk' || reduce) return false; wake(); return poleStart(k || 'pass'); } };
    return api;
  })();
  function lineDog(r, src, fadeBottom) {   // 우리 개 그림 → 그 그림의 테두리·진한 선만 갈색으로(선 세계의 우리 개)
    var w = Math.round(r.width * 2), h = Math.round(r.height * 2), c = document.createElement('canvas'), z = c.getContext('2d');
    c.width = w; c.height = h; src = src || dogImg; if (fadeBottom == null) fadeBottom = true;
    try {
      z.drawImage(src, 0, 0, w, h);
      var d = z.getImageData(0, 0, w, h), a = d.data, o = z.createImageData(w, h), b = o.data, x, y, i;
      function A(xx, yy) { return xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : a[(yy * w + xx) * 4 + 3]; }
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        i = (y * w + x) * 4; if (a[i + 3] < 120) continue;
        var lum = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, edge = A(x - 2, y) < 120 || A(x + 2, y) < 120 || A(x, y - 2) < 120 || A(x, y + 2) < 120;
        var mask = fadeBottom ? Math.min(1, Math.max(0, (h * .97 - y) / (h * .25))) : 1;   // 그림 아래(잘린 곳)는 흐리게
        if (edge || lum < 92) { b[i] = 58; b[i + 1] = 42; b[i + 2] = 28; b[i + 3] = 255 * mask * (edge ? 1 : Math.min(1, (92 - lum) / 40 + .35)); }
      }
      // 12/19 가르시아 "화면을 축소해서 보니 선이 깨져 보여 — 뭉개서 자연스럽게 · 강아지가 특히": 딱 끊긴 가장자리를 3×3 평균으로 한 번 번지게 + 살짝 굵게(작게 줄여도 점점이 갈라지지 않음)
      var AL = new Float32Array(w * h); for (i = 0; i < w * h; i++) AL[i] = b[i * 4 + 3];
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        var sum = 0, n = 0;
        for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < w && yy < h) { sum += AL[yy * w + xx]; n++; }
        var av = sum / n, aa = Math.min(255, Math.max(AL[y * w + x] * .7, av * 1.35));
        i = (y * w + x) * 4; if (aa > 0) { b[i] = 58; b[i + 1] = 42; b[i + 2] = 28; } b[i + 3] = aa;
      }
      z.putImageData(o, 0, 0);
    } catch (e) { /* 못 그리면 빈 그림 */ }
    return c;
  }
  return LW;
  }
  window.WalsonWalkLines = {
    mount: function (el, o) {
      walkEl = el; BOUNDS = o && o.bounds; ELAPSED = o && o.elapsed || null; OPT = (o && o.opt) || {};
      var cv = document.createElement('canvas'); cv.id = 'lwc'; cv.setAttribute('aria-hidden', 'true'); el.insertBefore(cv, el.firstChild);
      var LW = build();
      return { start: function () { LW.go('walk'); }, stop: function () { LW.stop(); }, flop: function (on) { LW.flop(on); }, pole: function (k) { return LW.pole(k); } };
    }
  };
})();
