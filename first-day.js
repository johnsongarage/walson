// 첫 화면 낮 산책길(12/23 가르시아 "첫 화면 시안 만들기" → "일단 낮산책으로할게") — first-star.html 기본. 예전 밤하늘은 ?night=1.
// 캄캄한 밤하늘에 별이 내려오며 이름을 묻는 장면이 추모처럼 읽혀서, 밝은 산책길이 숑숑 만들어지고 그 길 위에서 이름·견종을 묻는다(별은 첫 산책 끝에서 처음 뜸).
// 길 그림·숑숑 차례는 first-flow-sian.html(12/15)과 같은 층(icons/walk-scene/v1). 밤에 열어도 늘 낮.
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('night')) return;   // ?night=1 — 예전 밤하늘(비교용)
  var css = [
    'html, body { background: #cfeaf6; }',
    '.stage.day { --ink: #2c2018; --soft: #55473a; --birth: #8a4f06; --glow: transparent; background: linear-gradient(#c9e7f5, #e9f5f6 45%, #fbf1dd); }',
    '.stage.day #c2d, .stage.day #c3d, .stage.day .veil { display: none; }',
    '.dst { position: absolute; inset: 0; overflow: hidden; pointer-events: none; transition: opacity 1.4s ease .7s; }',
    '.stage.azit .dst { opacity: 0; }', '.stage.homeb .dst { transition: opacity 1.7s ease-in-out .2s; }',   // homeb = 집이 둘레에 생기기(시안 ?home=b)
    '.dst .lay { position: absolute; transform-origin: 56.9% 64.5%; }',
    '.dst img { position: absolute; display: block; max-width: none; }',
    '.dst .lp { left: 0; top: 0; width: 100%; height: 100%; }',
    '.dst .p { position: absolute; overflow: hidden; } .dst .p > i { position: absolute; inset: 0; display: block; transform-origin: 50% 100%; }',
    '.dst.pre .lay { transform: scale(1.07); } .dst.pre .lp { opacity: 0; }',
    '.dst.pre .st > i { transform: translateY(var(--h)); } .dst.pre .cr > i { transform: scale(.15); opacity: 0; } .dst.pre .bd > i { transform: scaleY(.12) scaleX(.7); opacity: 0; }',
    '.dst.rise .lay { transition: transform 2.6s cubic-bezier(.2,.7,.2,1); } .dst.rise .lp { transition: opacity .55s ease-out; }',
    '.dst.rise .st > i { transition: transform var(--d,.55s) cubic-bezier(.3,1.45,.55,1) var(--t,0s); }',
    '.dst.rise .cr > i, .dst.rise .bd > i { transition: transform .52s cubic-bezier(.3,1.65,.5,1) var(--t,0s), opacity .2s linear var(--t,0s); }',
    // 글 — 하늘 자리(위). 자판이 올라와도 안 가리고, 아래 길은 강아지 자리
    '.stage.day .words { z-index: 3; }',
    '.stage.day .say, .stage.day .az-wrap { text-shadow: none; }',
    '.stage.day .say.a { top: calc(60px + env(safe-area-inset-top)); transform: none; }',
    '.stage.day .say .kick { margin-bottom: 8px; font-weight: 900; letter-spacing: .22em; text-indent: .22em; color: var(--ink); opacity: .75; }',
    '.stage.day .say .main { font-size: 28px; font-weight: 900; line-height: 1.28; letter-spacing: -.02em; }',
    '.stage.day .say .tail { margin-top: 10px; font-size: 15px; font-weight: 500; }',
    '.stage.day .say .nm { text-shadow: none; font-weight: 900; }',
    '.stage.day .say .form { margin-top: 18px; }',
    '.stage.day .name-in { font-weight: 700; background: linear-gradient(#2c2018, #2c2018) no-repeat 0 100% / 100% 2px; }',
    '.stage.day .name-in::placeholder { color: rgba(44,32,24,.5); }',
    '.stage.day .name-in:focus { background-image: linear-gradient(#b0680c, #b0680c); }',
    '.stage.day .form > .go, .stage.day .breeds .own .go, .stage.day .breeds .mix .go2 { min-height: 46px; margin-top: 14px; padding: 10px 26px; border-radius: 999px; background: #ffd66e; color: #2c2018; font-size: 16px; font-weight: 800; text-shadow: none; }',
    '.stage.day .breeds > button, .stage.day .breeds .row button:not(.fur) { background: rgba(255,252,245,.92); border-color: rgba(44,32,24,.22); font-weight: 600; }',
    '.stage.day .breeds button[aria-pressed="true"]:not(.fur) { background: #ffd66e; border-color: #2c2018; color: #2c2018; box-shadow: none; }',
    '.stage.day .breeds button.more { color: #55473a; }',
    '.stage.day .breeds button.dim { color: rgba(44,32,24,.55); border-color: rgba(44,32,24,.12); }',
    '.stage.day .breeds .mix .fur { border-color: rgba(44,32,24,.3); } .stage.day .breeds .mix .fur[aria-pressed="true"] { border-color: #2c2018; box-shadow: 0 0 0 3px #ffd66e; }',
    '.stage.day .bdog { top: auto !important; bottom: 9%; height: min(24%, 200px) !important; transform-origin: 50% 100%; filter: none; }',
    '.stage.day .bdog.lift { height: min(17%, 200px) !important; bottom: 5%; }',   // 믹스 칸이 길게 열리면 비켜 앉음
    '@media (max-height: 700px) { .stage.day .say.a { top: calc(46px + env(safe-area-inset-top)); } .stage.day .say .main { font-size: 23px; } .stage.day .breeds { gap: 6px !important; } .stage.day .breeds > button { padding: 7px 11px; font-size: 14px; } .stage.day .breeds .mix .fur { width: 34px; height: 34px; min-height: 34px; } .stage.day .breeds .mix .go2 { margin-top: 4px; } }',
    '.stage.day .bdog::after { content: ""; position: absolute; z-index: -1; left: 12%; right: 12%; bottom: -3%; height: 9%; border-radius: 50%; background: rgba(70,35,20,.2); }',
    '.stage.day .bpop { color: #b0680c; text-shadow: 0 0 4px #fff, 0 0 4px #fff; }',
    '.stage.day .skip { color: #3d3027; opacity: .85; }',
    '.stage.day .hint { color: #3d3027; font-weight: 600; }'
  ].join('\n');
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  var tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = '#cfeaf6';
  var stage = document.getElementById('stage'); stage.classList.add('day');

  var box = document.createElement('div'); box.className = 'dst pre'; box.setAttribute('aria-hidden', 'true');
  stage.insertBefore(box, stage.firstChild);
  var D = null, back, front;
  function src(k) { return 'icons/walk-scene/v1/' + k + '_day.webp?v=1'; }
  function put(el, b, r) {   // b 네모를 r 네모 안 퍼센트로
    var w = r[2] - r[0], h = r[3] - r[1];
    el.style.left = (b[0] - r[0]) / w * 100 + '%'; el.style.top = (b[1] - r[1]) / h * 100 + '%';
    el.style.width = (b[2] - b[0]) / w * 100 + '%'; el.style.height = (b[3] - b[1]) / h * 100 + '%';
  }
  function piece(cls, b, key, t) {
    var el = document.createElement('div'), mv = document.createElement('i'), im = new Image();
    el.className = 'p ' + cls; put(el, b, [0, 0, D.W, D.H]);
    im.alt = ''; im.src = src(key); put(im, D[key], b);
    mv.style.setProperty('--t', t.toFixed(2) + 's'); mv.appendChild(im); el.appendChild(mv); front.appendChild(el);
    return mv;
  }
  function fit() {
    if (!D) return;
    var w = stage.clientWidth, h = stage.clientHeight, k = Math.max(w / D.W, h / D.H);
    [back, front].forEach(function (el) { el.style.width = D.W * k + 'px'; el.style.height = D.H * k + 'px'; el.style.left = (w - D.W * k) / 2 + 'px'; el.style.top = h - D.H * k + 'px'; });
  }
  function build() {
    back = document.createElement('div'); back.className = 'lay'; front = document.createElement('div'); front.className = 'lay';
    var lp = new Image(); lp.className = 'lp'; lp.alt = ''; lp.src = src('sky'); back.appendChild(lp);
    box.appendChild(back); box.appendChild(front);
    var c = D.W / 2, G = D.ground, end = [];
    function off(x) { return Math.abs((x[0] + x[1]) / 2 - c); }
    D.strips.map(function (x, i) { return i; }).sort(function (a, b) { return off(D.strips[a]) - off(D.strips[b]); }).forEach(function (i, r) {   // 길 끝 먼 건물부터
      var x = D.strips[i], t = 0.18 + r * 0.085, d = 0.42 + Math.min(1, off(x) / c) * 0.26, mv = piece('st', [x[0], 0, x[1], G], 'bld', t);
      end[i] = t + d * 0.8;
      mv.style.setProperty('--h', ((G - x[2] + 10) / G * 100).toFixed(1) + '%'); mv.style.setProperty('--d', d.toFixed(2) + 's');
    });
    D.crowns.forEach(function (b) {
      var t = 0; D.strips.forEach(function (x, i) { if (x[1] > b[0] && x[0] < b[2]) t = Math.max(t, end[i]); });
      piece('cr', b, 'tree', t + 0.05);
    });
    D.beds.slice().sort(function (a, b) { return a[3] - b[3]; }).forEach(function (b, j) { piece('bd', b, 'fg', 1.2 + j * 0.13); });
    fit();
    return Promise.all(['sky', 'bld', 'tree', 'fg'].map(function (k) { var im = new Image(); im.src = src(k); return im.decode ? im.decode().catch(function () {}) : null; }));
  }
  window.addEventListener('resize', fit);
  window.FirstDay = {
    ready: fetch('icons/walk-scene/v1/lay.json?v=1').then(function (r) { return r.json(); }).then(function (d) { D = d; return build(); }).catch(function () { /* 그림을 못 받으면 하늘색 바탕 그대로 */ }),
    play: function () { requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('rise'); box.classList.remove('pre'); }); }); }
  };
})();
