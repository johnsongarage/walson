// 멍카페 통과 축하(12/10 가르시아 "카페게임 너무 어렵다고 · 첫판은 적응하기 쉽게 · 깼을 때 바로 성취감 느껴지는 화면") — 전역 window.WalsonCafeClear.
//   판을 깨면 영업 종료 창보다 먼저 화면 가득: 어두운 막 → 가운데 카드 톡 → "N단계 통과!" → 별 셋이 하나씩 쿵(딴 별은 금색, 못 딴 별은 빈 별 + 조건 글)
//   → 꽃가루 · "N+1단계가 열렸어요" → 누르거나 3.4초면 닫히고 onDone(영업 종료 창).  소리는 cafe-sound.js win·star, 진동 짧게.
//   play({ lv, stars: [bool×3], rules: [글×3], up: 다음 단계 번호 또는 0, first: 첫 통과, onDone })
(function () {
  var CSS = '' +
    '.cc-bg{position:fixed;inset:0;z-index:1400;background:rgba(30,22,16,.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}' +
    '.cc-bg.on{opacity:1}' +
    '.cc-fx{position:absolute;inset:0;pointer-events:none}' +
    '.cc-card{position:relative;width:min(84vw,340px);background:#fffaf0;border:3px solid #2c2018;border-radius:18px;padding:22px 16px 18px;text-align:center;color:#2c2018;' +
      'transform:scale(.6);opacity:0;transition:transform .38s cubic-bezier(.2,1.6,.4,1),opacity .2s;font-family:Pretendard,-apple-system,sans-serif}' +
    '.cc-bg.on .cc-card{transform:scale(1);opacity:1}' +
    '.cc-k{font-size:15px;font-weight:800;color:#8a6a3c;letter-spacing:1px}' +
    '.cc-t{font-size:34px;font-weight:900;margin:4px 0 14px;line-height:1.15}' +
    '.cc-st{display:flex;justify-content:center;gap:10px;margin-bottom:12px}' +
    '.cc-s{width:84px;display:flex;flex-direction:column;align-items:center;gap:4px}' +
    '.cc-s b{font-size:52px;line-height:1;color:#e2d6c2;transform:scale(0);transition:transform .32s cubic-bezier(.2,1.8,.4,1)}' +
    '.cc-s.in b{transform:scale(1)}.cc-s.on b{color:#f2b52f;text-shadow:0 2px 0 #b9821a}' +
    '.cc-s small{font-size:13px;font-weight:700;color:#8a7f72;line-height:1.25;opacity:0;transition:opacity .3s}.cc-s.in small{opacity:1}.cc-s.on small{color:#5a4632}' +
    '.cc-up{display:inline-block;background:#f2b52f;color:#2c2018;font-weight:900;font-size:17px;border-radius:999px;padding:8px 16px;opacity:0;transform:translateY(8px);transition:all .3s}' +
    '.cc-up.in{opacity:1;transform:none}' +
    '.cc-up.prize{background:#2c2018;color:#ffe08a;font-size:16px;line-height:1.35;border-radius:16px;max-width:280px}' +
    '.cc-tap{margin-top:12px;font-size:14px;color:#8a7f72;opacity:0;transition:opacity .4s}.cc-tap.in{opacity:1}' +
    '@media (max-height:520px){.cc-card{padding:12px 14px}.cc-t{font-size:28px;margin-bottom:8px}.cc-s b{font-size:40px}}';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function snd(k, a) { var S = window.WalsonCafeSound; if (S && S[k]) try { S[k](a); } catch (e) { /* 소리 없음 */ } }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 진동 없는 기기 */ } }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 꽃가루 — 카드 둘레에서 위로 터졌다 떨어짐
  function confetti(cv, cx, cy) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var c = cv.getContext('2d'), P = [], COL = ['#f2b52f', '#e07a5f', '#81b29a', '#33427a', '#f4a6c0', '#fffaf0'];
    for (var i = 0; i < (calm ? 0 : 90); i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 6 + Math.random() * 9;
      P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, w: 5 + Math.random() * 6, h: 3 + Math.random() * 4, col: COL[i % COL.length], s: (Math.random() - 0.5) * 0.4 });
    }
    var t0 = performance.now();
    (function f(now) {
      var t = (now - t0) / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.s;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.max(0, 1 - t / 2.6); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
      });
      if (t < 2.6 && cv.isConnected) requestAnimationFrame(f);
    })(t0);
  }

  function play(o) {
    o = o || {};
    if (!document.getElementById('cc-css')) { var s = el('style'); s.id = 'cc-css'; s.textContent = CSS; document.head.appendChild(s); }
    var bg = el('div', 'cc-bg'), fx = el('canvas', 'cc-fx'), card = el('div', 'cc-card');
    bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-label', o.lv + '단계 통과');
    card.appendChild(el('div', 'cc-k', o.first ? '첫 영업 성공!' : '영업 성공'));
    card.appendChild(el('div', 'cc-t', o.lv + '단계 통과!'));
    var row = el('div', 'cc-st'), ss = [];
    (o.stars || [true, false, false]).forEach(function (on, k) {
      var it = el('div', 'cc-s' + (on ? ' on' : '')); it.appendChild(el('b', null, '★')); it.appendChild(el('small', null, (o.rules || [])[k] || ''));
      row.appendChild(it); ss.push([it, on]);
    });
    card.appendChild(row);
    var up = el('div', 'cc-up' + (o.prize ? ' prize' : ''), o.prize ? o.prize : o.up ? o.up + '단계가 열렸어요' : o.need ? '별 셋을 모으면 ' + o.need + '단계가 열려요' : '별을 더 모아 봐요');   // prize — 12/11 끝판(10단계) 처음 깼을 때 아지트 소품
    card.appendChild(up);
    var tap = el('div', 'cc-tap', '누르면 결과 보기'); card.appendChild(tap);
    bg.appendChild(fx); bg.appendChild(card); document.body.appendChild(bg);
    var done = false, timers = [];
    function close() {
      if (done) return; done = true; timers.forEach(clearTimeout);
      bg.classList.remove('on'); setTimeout(function () { bg.remove(); }, 260);
      if (o.onDone) o.onDone();
    }
    function at(ms, f) { timers.push(setTimeout(f, calm ? Math.min(ms, 200) : ms)); }
    requestAnimationFrame(function () { bg.classList.add('on'); });
    snd('win'); buzz([30, 40, 30]);
    at(380, function () { var r = card.getBoundingClientRect(); confetti(fx, r.left + r.width / 2, r.top + r.height * 0.3); });
    ss.forEach(function (p, k) {
      at(650 + k * 380, function () { p[0].classList.add('in'); if (p[1]) { snd('star', k); buzz(18); } });
    });
    at(650 + ss.length * 380 + 150, function () { up.classList.add('in'); });
    at(2100, function () { tap.classList.add('in'); });
    // 첫 300ms는 누르던 손가락이 닫지 않게
    at(450, function () { bg.addEventListener('click', close); });
    at(o.hold || 4200, close);
  }
  window.WalsonCafeClear = { play: play };
})();
