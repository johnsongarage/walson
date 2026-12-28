/* 왈슨 꼬리콥터 — 그 개의 꼬리가 통째로 돌고 몸은 꼬리에 매달린다(12/25 가르시아 "꼬리랑 프로펠러랑 그냥 억지로 붙인 거 아니냐" → "A안이 무척 맘에 들어" → "아지트에 넣기").
 * 쓰는 곳: azit.html(방) · copter-tail-sian.html(시안) — 움직임은 여기 한 곳만 고친다.
 * 그림·숫자: icons/soft/copter/tail/(몸 6컷 + 곧게 편 꼬리 한 장 · tails.js) ← _dev/copter-tail-cut.py. 그림을 다시 자르면 V를 올린다.
 * 꼬리 그림이 있는 견종만 난다(has) — 스케치 강아지는 같은 컷을 선만 남긴 그림(_dev/starter-sketch.py), 사진 강아지·풍선처럼 한 장뿐인 개는 one()으로 만든다(12/28 멍카페 피버). 저장·전송 없음 */
window.WalsonCopterTail = (function () {
  var T = window.COPTER_TAILS || {}, DIR = 'icons/soft/copter/tail/', V = 4, IM = {}, GH = [13, 0.17];
  var CUTS = ['wag', 'crouch', 'fly1', 'fly2', 'flail', 'land'];
  Object.keys(T).forEach(function (b) { var t = T[b].tail; T['sketch_' + b] = { cuts: T[b].cuts, tail: { w: t.w, h: t.h, pad: t.pad, col: [255, 253, 247], ink: [74, 64, 58] } }; });   // 스케치 강아지 — 자리 숫자는 견종 그대로
  // ── 꼬리 ── 곧게 편 꼬리 한 장을 휜 선을 따라 휘게 놓는다
  // q: lean 꼬리 전체 기울기 · a 휘는 각 · th 도는 자리 · z 앞뒤로 도는 정도(0 좌우로만, 1 원) · lag 끝이 뒤따라오는 정도
  var N = 20;
  function spine(q, L) {
    var x = 0, y = 0, out = [[0, 0]], cl = Math.cos(q.lean), sl = Math.sin(q.lean), ds = L / N;
    for (var i = 1; i <= N; i++) {
      var s = i / N, e = Math.min(1, s / 0.6), a = q.a * (0.06 + 0.94 * e * e * (3 - 2 * e)), th = q.th - q.lag * s;
      var tx = a * Math.cos(th), tz = a * q.z * Math.sin(th), m = Math.hypot(tx, tz) || 1e-6, k = Math.sin(m) / m;
      var dx = k * tx, dy = -Math.cos(m) + k * tz * 0.3;   // 살짝 위에서 본 각도
      x += (dx * cl - dy * sl) * ds; y += (dx * sl + dy * cl) * ds; out.push([x, y]);
    }
    return out;
  }
  // 휜 선의 양옆으로 폭만큼 벌린 점들을 이어 그물로 — 조각 사이 테두리가 끊기지 않는다
  function drawTail(g, id, q, sc, soft) {
    var t = T[id].tail, im = soft ? IM[id].soft : IM[id].tail, body = t.h - t.pad, p = spine(q, body * sc), hw = t.w * sc / 2, tan = [], i, k;
    // 꼬리가 화면 쪽을 똑바로 향하면 선이 제자리에서 뒤집혀 그림이 접힌다 → 한 칸에 꺾이는 각과 줄어드는 길이에 끝을 두고 다시 잇는다(동그랗게 말려 보임)
    var ds = body * sc / N, hd = 0, r = [[0, 0]];
    for (i = 0; i <= N; i++) {
      var x = 0, y = 0;
      for (k = -2; k <= 2; k++) { var a = Math.max(0, Math.min(N - 1, i + k)), wt = 3 - Math.abs(k); x += (p[a + 1][0] - p[a][0]) * wt; y += (p[a + 1][1] - p[a][1]) * wt; }
      var m = Math.hypot(x, y) / 9 / ds, w = Math.atan2(y, x), dh = i ? Math.atan2(Math.sin(w - hd), Math.cos(w - hd)) : 0;
      var len = Math.max(0.42, Math.min(1, m)) * ds, cap = Math.min(0.24, 0.85 * len / hw);   // 넓은 꼬리는 덜 꺾는다(안쪽이 접히지 않게)
      hd = i ? hd + Math.max(-cap, Math.min(cap, dh * Math.min(1, m * 2.2))) : w;
      tan.push([Math.cos(hd), Math.sin(hd)]);
      if (i < N) { r.push([r[i][0] + tan[i][0] * len, r[i][1] + tan[i][1] * len]); }
    }
    p = r;
    var rows = [[p[0][0] - tan[0][0] * t.pad * sc, p[0][1] - tan[0][1] * t.pad * sc, tan[0], t.h]];   // 몸 뒤로 들어가는 뿌리
    for (i = 0; i <= N; i += soft ? 2 : 1) rows.push([p[i][0], p[i][1], tan[i], body * (1 - i / N)]);
    var pt = function (r, s) { return [r[0] - r[2][1] * hw * s, r[1] + r[2][0] * hw * s]; };
    for (i = 0; i < rows.length - 1; i++) {
      var A = rows[i], B = rows[i + 1], al = pt(A, -1), ar = pt(A, 1), bl = pt(B, -1), br = pt(B, 1);
      // 이음매 실금이 안 보이게 앞뒤 조각이 조금씩 겹친다
      var e = Math.min(0.8, 0.22 * Math.hypot(bl[0] + br[0] - al[0] - ar[0], bl[1] + br[1] - al[1] - ar[1]) / 2), ta = A[2], tb = B[2], al2 = [al[0] - ta[0] * e, al[1] - ta[1] * e], ar2 = [ar[0] - ta[0] * e, ar[1] - ta[1] * e], bl2 = [bl[0] + tb[0] * e, bl[1] + tb[1] * e], br2 = [br[0] + tb[0] * e, br[1] + tb[1] * e];
      // 한 조각은 한 번에 그린다(폭이 늘 같아 기울기 하나면 된다) — 세모 둘로 나누면 빗금 자리에서 둘레 선이 톱니나 실금으로 보인다
      var nx = (ar[0] - al[0] + br[0] - bl[0]) / 4, ny = (ar[1] - al[1] + br[1] - bl[1]) / 4, nm = hw / (Math.hypot(nx, ny) || 1); nx *= nm; ny *= nm;
      tri(g, im, [A[0] - nx, A[1] - ny], [A[0] + nx, A[1] + ny], [B[0] - nx, B[1] - ny], 0, A[3], t.w, A[3], 0, B[3], [al2, ar2, br2, bl2]);
    }
  }
  function tri(g, im, a, b, c, u0, v0, u1, v1, u2, v2, clip) {
    var d = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0); if (!d) return;
    var m11 = ((b[0] - a[0]) * (v2 - v0) - (c[0] - a[0]) * (v1 - v0)) / d, m12 = ((b[1] - a[1]) * (v2 - v0) - (c[1] - a[1]) * (v1 - v0)) / d;
    var m21 = ((c[0] - a[0]) * (u1 - u0) - (b[0] - a[0]) * (u2 - u0)) / d, m22 = ((c[1] - a[1]) * (u1 - u0) - (b[1] - a[1]) * (u2 - u0)) / d;
    g.save(); g.beginPath(); clip.forEach(function (q) { g.lineTo(q[0], q[1]); }); g.closePath(); g.clip();
    g.transform(m11, m12, m21, m22, a[0] - m11 * u0 - m21 * v0, a[1] - m12 * u0 - m22 * v0); g.drawImage(im, 0, 0); g.restore();
  }
  // 잔상용 꼬리 — 어두운 둘레 선을 털색으로 덮은 것(선이 겹치면 빗살처럼 보인다)
  function softTail(im, col) {
    var c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; var g = c.getContext('2d');
    g.drawImage(im, 0, 0); g.globalCompositeOperation = 'lighten'; g.fillStyle = 'rgb(' + col + ')'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return c;
  }
  // 지나간 자리 — 작은 판에 한 번 그려 옅게 얹는다(겹친 조각이 진해지지 않게)
  var gh = document.createElement('canvas'), gg = gh.getContext('2d');
  function ghosts(ctx, id, q, sc, n, step, alpha, res) {
    var R = (T[id].tail.h) * sc * 1.25, k = Math.min(res || 1, 150 / R); gh.width = gh.height = Math.ceil(R * 2 * k);
    for (var i = n; i >= 1; i--) {
      gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, gh.width, gh.height); gg.setTransform(k, 0, 0, k, R * k, R * k);
      drawTail(gg, id, { lean: q.lean, a: q.a, th: q.th - i * step, z: q.z, lag: q.lag }, sc, true);
      ctx.save(); ctx.globalAlpha = alpha * Math.pow(1 - i / (n + 1), 1.2); ctx.drawImage(gh, -R, -R, R * 2, R * 2); ctx.restore();
    }
  }

  // 하늘에서 표정(12/25 가르시아 "하늘에서 얼굴 표정 바뀌게 할 순 없어? 계속 웃고만 있어서") — [나는 동안의 몇 할까지, 컷]
  //   뜨는 순간 놀람(flail) → 어안이 벙벙한 채 조금 더 → 눈 감고 만끽(fly2) → 활짝(fly1) → 다시 만끽 → 꼬리가 느려지면 깜짝(flail)
  var FACE = [[0.07, 'flail'], [0.38, 'fly2'], [0.8, 'fly1'], [1.01, 'fly2']];
  // ── 움직임 ── 살랑 → 빨라짐 → 웅크림 → 엉덩이부터 뜸 → 매달려 돎 → 꼬리가 느려짐 → 떨어짐 → 철퍼덕
  var SEG = [['wind', 1.15], ['crouch', 0.3], ['up', 0.75], ['fly', 3.8], ['slow', 0.6], ['fall', 0.3], ['land', 1.05]];
  var HANG = 0.76;   // 하늘에서 몸이 매달린 각(뿌리에서 몸 가운데 쪽) — 컷마다 몸이 기운 각(tilt)을 빼고 돌려서 어느 표정이든 몸이 같은 자리에 온다
  function Dog(id, i, seg) { this.id = id; this.SEG = seg || SEG; this.was = null; this.sa = 0; this.sv = 0; this.seg = 'idle'; this.t = 0; this.k = 0; this.cut = 'wag'; this.q = { lean: -0.72, a: 0.5, th: i * 2, z: 0, lag: 0.7 }; this.v = 13; this.lift = 0; this.dx = 0; this.vx = 0; this.rot = 0; this.sy = 1; this.ry = null; this.dust = 9; this.clock = i; }
  Dog.prototype.start = function () { if (this.seg === 'idle') { this.seg = 'wind'; this.t = 0; this.k = 0; } };
  // 휘둘리는 비행(12/25 가르시아 "예전에 꼬리콥터는 좀 역동적이였어 좌우로 왓다갓다" → "역동 시안 만들기") — SEG.swing이 true면 이 길.
  //   꼬리가 먼저 휙 가고 몸은 꼬리 뿌리에 매달린 추처럼 늦게 끌려온다(sa = 추 각, sv = 그 빠르기). 끝에서 꺾일 때 몸이 바깥으로 쏠리며 깜짝. 그림은 뒤집지 않는다
  var SW = { loop: 2.05, ramp: 0.14, pull: 0.64, back: 30, damp: 3.5, dip: 0.16, lean: 0.42 };
  function swing(e, dur) {   // 왕복 자리·지금 당겨지는 힘 — 처음과 끝은 부드럽게 붙는다
    var n = Math.max(1, Math.round(dur / SW.loop * 2) / 2), r = SW.ramp, k = 2 * r * (1 - r), v = Math.min(1, e / r, (1 - e) / r);
    var w = e < r ? e * e / k : e > 1 - r ? 1 - (1 - e) * (1 - e) / k : (e - r / 2) / (1 - r), ph = 2 * Math.PI * n * w, om = 2 * Math.PI * n / (1 - r) / dur * Math.max(0, v);
    return { x: Math.sin(ph), way: Math.cos(ph), acc: -om * om * Math.sin(ph) };
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function to(v, w, r, dt) { return w + (v - w) * Math.exp(-r * dt); }
  Dog.prototype.step = function (dt) {
    this.clock += dt; this.t += dt; this.dust += dt;
    var i = this.SEG.map(function (s) { return s[0]; }).indexOf(this.seg);
    if (i >= 0 && this.t >= this.SEG[i][1]) {
      this.t -= this.SEG[i][1]; this.seg = i + 1 < this.SEG.length ? this.SEG[i + 1][0] : 'idle';
      if (this.seg === 'land' || this.seg === 'up') this.dust = 0;
      if (this.seg === 'land') this.sy = 0.7;
    }
    var hang = HANG, s = this.seg, t = this.t, i2 = this.SEG.map(function (x) { return x[0]; }).indexOf(s), e = i2 >= 0 ? t / this.SEG[i2][1] : 0, q = this.q;
    var sw = this.SEG.swing && (s === 'up' || s === 'fly') && swing(s === 'fly' ? e : 0, s === 'fly' ? this.SEG[i2][1] : 4);
    var g = { lean: -0.72, a: 0.5, z: 0, lag: 0.7, v: 13, rot: 0, sy: 1 }; this.cut = 'wag'; var air = s === 'up' || s === 'fly' || s === 'slow';
    if (s === 'wind') { g.a = 0.5 + 0.75 * e; g.z = ease((e - 0.25) / 0.6); g.lean = -0.72 + 0.5 * ease(e); g.v = 13 + 9 * e; g.rot = 0.02 * Math.sin(q.th) * e; }
    else if (s === 'crouch') { this.cut = 'crouch'; g.a = 1.45; g.z = 1; g.lean = -0.1; g.v = 23; g.sy = 0.86; }
    else if (s === 'up' || s === 'fly') { this.cut = s === 'up' ? 'flail' : FACE.filter(function (f) { return e < f[0]; })[0][1]; g.a = 1.62; g.z = 1; g.lean = 0; g.v = 23; g.lag = 0.95; g.rot = hang - this.vx * 0.22 + 0.01 * Math.sin(q.th - 1);
      if (sw) { g.rot = hang; g.lean = this.vx * SW.lean; if (s === 'fly' && e > 0.05) this.cut = Math.abs(sw.x) > 0.86 ? 'flail' : sw.way > 0 ? 'fly1' : 'fly2'; } }
    else if (s === 'slow') { this.cut = 'flail'; g.a = 1.62 - 0.8 * e; g.z = 1; g.lean = 0; g.v = 23 - 17 * ease(e); g.rot = hang - 0.06 + 0.015 * Math.sin(this.clock * 30); }
    else if (s === 'fall') { this.cut = 'flail'; g.a = 0.25; g.z = 0.4; g.lean = 0; g.v = 5; g.rot = hang - 0.1; }
    else if (s === 'land') { this.cut = 'land'; g.a = 0.22 + 0.22 * e; g.lean = -0.62; g.v = 9; }
    var cs = T[this.id].cuts, off = cs[this.cut].tilt || 0, was = cs[this.was] && cs[this.was].tilt || 0;
    if (this.was && off !== was) this.rot += (s === 'land' ? 0.1 - this.rot : was - off + (s === 'up' ? 0.3 : 0));   // 그림이 바뀐 만큼 되돌려 몸은 그대로
    this.was = this.cut; g.rot -= off;
    for (var n in { lean: 1, a: 1, z: 1, lag: 1 }) q[n] = to(q[n], g[n], 9, dt);
    this.v = to(this.v, g.v, 9, dt); q.th += this.v * dt;
    this.rot = to(this.rot, g.rot, s === 'land' ? 22 : 9, dt); this.sy = to(this.sy, g.sy, 11, dt);
    var px = this.dx;
    if (s === 'up') this.lift = ease(e);
    else if (s === 'fly' && !sw) { this.lift = 1 + 0.05 * Math.sin(t * 5.2) * Math.min(1, t * 2); this.dx = Math.sin(2 * Math.PI * ease(e)); }
    else if (s === 'fly') { this.dx = sw.x; this.lift = 1 - SW.dip * Math.pow(sw.x, 4); }
    else if (s === 'slow') { this.lift = to(this.lift, 0.93, 5, dt); this.dx = to(this.dx, 0, 9, dt); }
    else if (s === 'fall') { this.lift = 0.93 * (1 - e * e); this.dx = 0; }
    else { this.lift = 0; this.dx = 0; }
    var c = T[this.id].cuts[this.cut], fl = T[this.id].cuts.flail, st = air || s === 'fall' ? fl.h - fl.y : (c.h - c.y) * this.sy;   // 하늘에서는 뿌리 높이를 표정과 상관없이 하나로
    this.ry = this.ry == null ? st : to(this.ry, st, s === 'land' ? 60 : 16, dt);   // 뿌리 높이(그림 점)
    if (this.SEG.swing) {
      if (s === 'land' || s === 'idle') { this.sa = to(this.sa, 0, 24, dt); this.sv = 0; }
      else { this.sv += (SW.pull * (sw ? sw.acc : 0) - SW.back * this.sa - SW.damp * this.sv) * dt; this.sa = Math.max(-0.75, Math.min(0.6, this.sa + this.sv * dt)); }
    }
    this.vx = to(this.vx, dt > 0 ? (this.dx - px) / dt / 4 : 0, 10, dt);
  };
  // 짤·건너뛰기용 — 시작한 지 t초의 모습. 같은 t면 언제 불러도 같다(뒤로 가면 처음부터 다시 셈)
  Dog.prototype.at = function (t) {
    var n = Math.max(0, Math.floor(t * 60));
    if (this.n == null || n < this.n) { Dog.call(this, this.id, 0, this.SEG); this.n = 0; this.start(); }
    for (; this.n < n; this.n++) this.step(1 / 60);
    return this;
  };
  // o: floor 그림자·먼지도 그림 · ghosts [수, 간격] 잔상 · res 잔상 판 배율 · body(컷, 폭, 높이) 미리 줄여 둔 몸 그림
  Dog.prototype.draw = function (ctx, cx, ground, sc, lift, drift, o) {
    o = o || {}; var rot = this.rot + this.sa;
    if (T[this.id].mir && !this.mir) {   // 왼쪽을 보는 한 장 그림 — 통째로 거울에 비춰 그려서 얼굴은 원래 방향 그대로
      ctx.save(); ctx.translate(2 * cx, 0); ctx.scale(-1, 1); this.mir = true; this.draw(ctx, cx, ground, sc, lift, drift, o); this.mir = false; ctx.restore();
      this.box.x = 2 * cx - this.box.x - this.box.w; return;
    }
    var c = T[this.id].cuts[this.cut], st = T[this.id].cuts.wag, air = this.lift > 0.001;
    // 뿌리 높이를 부드럽게 이어 컷이 바뀌어도 꼬리가 튀지 않는다. 땅에서는 발이 땅에 붙게 몸을 그만큼 늘이고 줄인다
    var k = Math.min(1, this.lift), x = cx - (st.w / 2 - st.x) * sc + this.dx * drift + k * 26 * sc, y = ground - this.ry * sc - this.lift * lift;
    var shw = st.w * sc * (0.4 - 0.12 * k), sx = cx + this.dx * drift;
    if (o.floor) { ctx.fillStyle = 'rgba(92,62,34,' + (0.2 - 0.09 * k).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(sx, ground, shw, shw * 0.17, 0, 0, 7); ctx.fill();
    if (this.dust < 0.5) { var d = this.dust / 0.5; ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - d)).toFixed(3) + ')'; for (var i = 0; i < 6; i++) { var sd = i % 2 ? 1 : -1, r = (12 + i * 3) * (0.6 + d) * sc; ctx.beginPath(); ctx.arc(sx + sd * (130 + i * 14 + 70 * d) * sc, ground - (6 + i * 3 + 14 * d) * sc, r, 0, 7); ctx.fill(); } } }
    ctx.save(); ctx.translate(x, y);
    if (this.SEG.swing && Math.abs(this.vx) > 0.45 && air) {   // 지나온 쪽에 남는 짧은 바람 선
      var wy = this.vx > 0 ? -1 : 1, f = Math.min(1, (Math.abs(this.vx) - 0.45) / 0.35); ctx.strokeStyle = 'rgba(' + T[this.id].tail.ink + ',' + (0.42 * f).toFixed(2) + ')'; ctx.lineWidth = 3.4 * sc; ctx.lineCap = 'round';
      [[90, 70], [150, 110], [215, 60]].forEach(function (l) { var bx = (wy > 0 ? c.w - c.x + 46 : -c.x - 46) * sc; ctx.beginPath(); ctx.moveTo(bx, l[0] * sc); ctx.lineTo(bx + wy * l[1] * f * sc, l[0] * sc); ctx.stroke(); });
    }
    // 꼬리(몸 뒤) — 뿌리는 엉덩이 안쪽에서 나온다
    var q = this.q, fast = Math.max(0, Math.min(1, (this.v - 13) / 8)) * q.z;
    ctx.save(); ctx.translate(Math.sin(rot) * -4 * sc, 7 * sc);
    if (fast > 0.05) ghosts(ctx, this.id, q, sc, (o.ghosts || GH)[0], (o.ghosts || GH)[1], 0.3 * fast, o.res); else ghosts(ctx, this.id, q, sc, 3, 0.14, 0.28, o.res);
    drawTail(ctx, this.id, q, sc); ctx.restore();
    if (fast > 0.5) this.wind(ctx, sc, fast);
    ctx.rotate(rot); if (!air) ctx.scale(1, this.ry / (c.h - c.y));
    ctx.drawImage(o.body ? o.body(this.cut, c.w * sc, c.h * sc) : IM[this.id][this.cut], -c.x * sc, -c.y * sc, c.w * sc, c.h * sc);
    ctx.restore();
    this.head = y - c.y * sc;   // 머리 위(말풍선 자리)
    this.box = { x: x - c.x * sc, y: y - 150 * sc, w: c.w * sc, h: c.h * sc + 150 * sc };
  };
  Dog.prototype.wind = function (ctx, sc, f) {   // 꼬리 끝을 따라 도는 짧은 바람 선
    var t = T[this.id].tail, L = (t.h - t.pad) * sc, hy = -L * 0.33, R = L * 0.86;
    ctx.save(); ctx.strokeStyle = 'rgba(' + t.ink + ',' + (0.5 * f).toFixed(2) + ')'; ctx.lineWidth = 3.4 * sc; ctx.lineCap = 'round';
    for (var k = 0; k < 2; k++) { var a = this.q.th - this.q.lag - 0.7 - k * Math.PI; ctx.beginPath(); ctx.ellipse(0, hy, R * (1.06 + 0.07 * k), R * 0.34, 0, a - 0.8, a); ctx.stroke(); }
    ctx.restore();
  };

  function need(id) {   // 고른 견종 그림만 받는다
    if (IM[id]) return IM[id].ok;
    var m = IM[id] = {};
    return (m.ok = Promise.all(CUTS.concat('tail').map(function (c) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { m[c] = im; ok(); }; im.onerror = no; im.src = DIR + id + '_' + c + '.webp?v=' + V; }); })).then(function () { m.soft = softTail(m.tail, T[id].tail.col); }, function (e) { delete IM[id]; throw e; }));
  }

  // 한 장뿐인 개(사진으로 그린 우리 개·역할 옷·풍선 — 12/28 가르시아 "꼬리콥터 부활시켜줘 피버때") — 우리 개 그림은 한 점도 새로 안 그린다(눈·얼굴 그대로):
  //   그 한 장이 엉덩이를 축으로 매달리고, 꼬리만 닮은 견종 것을 그 개 털색으로 칠해 엉덩이 뒤에 붙인다(예전엔 귀에 프로펠러가 붙어 뺐음 — 꼬리 자리는 아래쪽 엉덩이에서만 찾는다)
  // o: tail 꼬리를 빌릴 견종 · face 부착 자리(dog-anchor.js, 없으면 null)
  function one(id, src, o) {
    var tb = T[o.tail] ? o.tail : 'golden', a = o.face, H = 420, sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height, W = Math.round(sw * H / sh);
    var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
    g.drawImage(src, 0, 0, W, H); var d = g.getImageData(0, 0, W, H).data, x, y, i, mir = false;
    if (a && a.dir !== 'f') mir = a.dir === 'l';
    else {   // 정면 — 얼굴 가운데에서 아래쪽 몸이 더 멀리 나간 쪽이 엉덩이
      var mid = (a ? a.fx : 0.5) * W, lo = W, hi = 0;
      for (y = Math.round(H * 0.7); y < H * 0.92; y += 3) for (x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) { if (x < lo) lo = x; if (x > hi) hi = x; }
      mir = hi - mid > (mid - lo) * 1.1;
    }
    if (mir) { g.clearRect(0, 0, W, H); g.translate(W, 0); g.scale(-1, 1); g.drawImage(src, 0, 0, W, H); d = g.getImageData(0, 0, W, H).data; }
    function edge(y0) { for (var e = 0; e < W; e++) if (d[(Math.round(y0) * W + e) * 4 + 3] > 128) return e; return W * 0.2; }
    y = H * 0.8; x = Math.min(edge(H * 0.76), edge(y), edge(H * 0.84)) + W * 0.1;
    // 털색 — 얼굴 둘레(옷 색을 피함), 밝기 35~85%
    var bx = a ? [a.fx - a.hw / 2, a.hy, a.fx + a.hw / 2, a.fy + (a.fy - a.hy) * 0.6] : [0, 0, 1, 1], px = [], col = [0, 0, 0];
    if (mir) bx = [1 - bx[2], bx[1], 1 - bx[0], bx[3]];
    for (var yy = Math.max(0, bx[1] * H | 0); yy < Math.min(H, bx[3] * H); yy += 3) for (var xx = Math.max(0, bx[0] * W | 0); xx < Math.min(W, bx[2] * W); xx += 3) { i = (yy * W + xx) * 4; if (d[i + 3] > 230) px.push([d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, d[i], d[i + 1], d[i + 2]]); }
    px.sort(function (p, q) { return p[0] - q[0]; }); px = px.slice(Math.floor(px.length * 0.35), Math.ceil(px.length * 0.85));
    if (px.length) col = [1, 2, 3].map(function (n) { return Math.round(px.reduce(function (s, p) { return s + p[n]; }, 0) / px.length); }); else col = T[tb].tail.col;
    if (0.3 * T[tb].tail.col[0] + 0.59 * T[tb].tail.col[1] + 0.11 * T[tb].tail.col[2] < 90) tb = 'golden';   // 검은 꼬리는 다른 색을 못 입힌다
    return need(tb).then(function () {
      var t = T[tb].tail, bl = 0.3 * t.col[0] + 0.59 * t.col[1] + 0.11 * t.col[2], tc = document.createElement('canvas'), im = IM[tb].tail; tc.width = im.naturalWidth; tc.height = im.naturalHeight;
      var tg = tc.getContext('2d'); tg.drawImage(im, 0, 0); var td = tg.getImageData(0, 0, tc.width, tc.height), q = td.data;
      for (var j = 0; j < q.length; j += 4) { var l = q[j] * 0.3 + q[j + 1] * 0.59 + q[j + 2] * 0.11, k = Math.max(0, Math.min(1, (l - 45) / (bl * 0.8 - 45))); for (var n = 0; n < 3; n++) q[j + n] = q[j + n] * (1 - k) + Math.min(255, col[n] * Math.max(0.75, Math.min(1.15, l / bl))) * k; }
      tg.putImageData(td, 0, 0);
      var info = { cuts: {}, tail: { w: t.w, h: t.h, pad: t.pad, col: col, ink: t.ink }, mir: mir }, m = {};
      CUTS.forEach(function (n) { info.cuts[n] = { w: W, h: H, x: x, y: y }; m[n] = c; });
      m.tail = tc; m.soft = softTail(tc, col); m.ok = Promise.resolve(); T[id] = info; IM[id] = m;
    });
  }

  return { one: one, has: function (id) { return Object.prototype.hasOwnProperty.call(T, id); }, load: need, img: function (id, cut) { return IM[id] && IM[id][cut]; }, info: T, Dog: Dog, SEG: SEG, ease: ease };
})();
