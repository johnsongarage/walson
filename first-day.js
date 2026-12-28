// 첫 화면 낮 산책길(12/23 가르시아 "첫 화면 시안 만들기" → "일단 낮산책으로할게") — first-star.html 기본. 예전 밤하늘은 ?night=1.
// 캄캄한 밤하늘에 별이 내려오며 이름을 묻는 장면이 추모처럼 읽혀서, 밝은 산책길이 숑숑 만들어지고 그 길 위에서 이름·견종을 묻는다(별은 첫 산책 끝에서 처음 뜸).
// 길 그림·숑숑 차례는 first-flow-sian.html(12/15)과 같은 층(icons/walk-scene/v1). 12/24부터 여는 시각에 맞는 하늘(맑은 낮·노을·밤)에서 산책로로 내려온다.
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('night')) return;   // ?night=1 — 예전 밤하늘(비교용)
  // ── 하늘에서 산책로로(12/24 가르시아 "밤하늘·노을진 하늘·맑은 하늘 넣고 2초 후 산책로로 내려오게") — 같은 날 "시각 맞춤 하늘로 앱에 넣기": 기본 auto ──
  // 기본(auto) 여는 시각에 맞는 하늘(day·dusk·night로 고정해 볼 수도) · sky=flow 노을 → 밤 → 맑은 하늘이 흐른 뒤 낮 산책로(시안) · sky=0 예전 낮 산책로(숑숑). 별이 떨어지는 장면은 없음(추모처럼 읽히던 것)
  var SKY = new URLSearchParams(location.search).get('sky') || 'auto', REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function todNow() {   // 해 뜨고 지는 시각(달마다 어림, 분) 앞뒤로 노을
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), k = d.getMonth();
    var up = [465, 440, 400, 355, 325, 310, 325, 350, 375, 400, 430, 460][k], dn = [1055, 1085, 1115, 1140, 1165, 1190, 1190, 1160, 1120, 1075, 1040, 1035][k];
    return m > up + 30 && m < dn - 50 ? 'day' : (m >= up - 40 && m <= up + 30) || (m >= dn - 50 && m <= dn + 40) ? 'dusk' : 'night';
  }
  if (!/^(auto|flow|day|dusk|night)$/.test(SKY)) SKY = '';
  var TOD = SKY === 'auto' ? todNow() : /^(dusk|night)$/.test(SKY) ? SKY : 'day', FLOW = SKY === 'flow' && !REDUCE, SKIES = FLOW ? ['dusk', 'night', 'day'] : [TOD];
  var HOLD = REDUCE ? 0 : FLOW ? 4100 : 1000, DROP = 2800;   // 하늘에 머무는 시간 · 내려오는 시간(ms)
  var css = [
    'html, body { background: #cfeaf6; }',
    '.stage.day { --ink: #2c2018; --soft: #55473a; --birth: #8a4f06; --glow: transparent; background: linear-gradient(#c9e7f5, #e9f5f6 45%, #ffe9b3); }',
    '.stage.day #c2d, .stage.day #c3d, .stage.day .veil { display: none; }',
    '.dst { position: absolute; inset: 0; overflow: hidden; pointer-events: none; transition: opacity 1.4s ease .7s; }',
    '.stage.azit .dst { opacity: 0; }', '.stage.homeb .dst { transition: opacity 1.7s ease-in-out .2s; }',   // homeb = 집이 둘레에 생기기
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
    '.stage.day .say .tail { text-wrap: balance; margin-top: 10px; font-size: 15px; font-weight: 500; }',
    '.stage.day .say .nm { text-shadow: none; font-weight: 900; } .stage.day .say .tail .nm { color: inherit; }',   // 12/28 비평 — 노을에서 작은 글씨 이름이 묻힘
    '.stage.day .say .form { margin-top: 18px; }',
    '.stage.day .name-in { box-sizing: border-box; min-height: 54px; padding: 8px 14px; font-weight: 700; color: #2c2018; text-shadow: none; background: #fffcf5; border: 2px solid #6b5847; border-radius: 14px; }',   // 12/28 비평 — 밑줄만 있어 어디를 누를지 몰랐다: 눈에 보이는 칸으로
    '.stage.day .name-in::placeholder { color: #7a6a5a; font-weight: 500; }',
    '.stage.day .name-in:focus { border-color: #b0680c; } .stage.day .name-in[aria-invalid] { border-color: #b3261e; } .stage.day .form .name-err { margin: 10px 0 0; color: #a01f18; text-shadow: none; } .stage.day.dark .az-later { margin-top: 2px; border-radius: 999px; background: rgba(255,252,245,.88); color: #3d3027; text-shadow: none; } .stage.day.dark .form .name-err { color: #ffd9d4; }',
    '.stage.day .form > .go:not(.on) { opacity: 1; filter: none; pointer-events: auto; background: rgba(255,252,245,.8); color: #5b4a3a; }',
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
  ].concat(SKY ? [
    '.dst .cam { position: absolute; inset: 0; } .dst .cam.up { transform: translate3d(0, var(--up), 0); } .dst .cam.mv { transition: transform ' + DROP / 1000 + 's cubic-bezier(.5,0,.16,1); will-change: transform; }',
    '.dst.pre .lay { transform: none; } .dst.pre .lp { opacity: 1; }',
    '.sk { position: absolute; inset: 0; } .sk + .sk { opacity: 0; } .sk.fade { opacity: 1; transition: opacity 1.25s ease-in-out; }',
    '.dst.flow .sk.dusk { transform: translateY(-17%); }',   // 차례로 흐를 때 노을은 주황빛이 보이게 조금 올려 둠
    '.sk .ext { position: absolute; left: 0; right: 0; bottom: calc(100% - 1px); height: 90%; }',
    '.sk.day .ext { background: linear-gradient(#6fb4e6, #a3d3f1 45%, #cfebf8); } .sk.dusk .ext { background: linear-gradient(#3d4680, #4f5990 45%, #636c9b); } .sk.night .ext { background: linear-gradient(#0a0e28, #0e1330 45%, #121733); }',
    '.sk .cl { position: absolute; height: auto; animation: skDrift 14s linear infinite alternate; } .sk.dusk .cl { opacity: .95; } .sk.night .cl { opacity: .1; }',
    '@keyframes skDrift { from { transform: translateX(-2.5%); } to { transform: translateX(5%); } }',
    '.sk canvas { position: absolute; left: 0; width: 100%; top: -75%; height: 105%; } .dst.wide .sk canvas { top: -90%; height: 120%; } .sk canvas.tw { animation: skTw 2.6s ease-in-out infinite alternate; } @keyframes skTw { from { opacity: .25; } to { opacity: 1; } }',
    '.stage.day .say, .stage.day .skip { transition: color .9s ease; }',
    // 어두운 하늘 — 글자만 밝게(크림 칸 안 글자는 그대로 짙게)
    '.stage.day.dark { --ink: #fff; --soft: #f1ebe2; --birth: #ffdf8a; } .stage.day.dark .say { text-shadow: 0 1px 8px rgba(20,16,44,.45); } .stage.day.dark .skip { color: #fff; text-shadow: 0 1px 6px rgba(20,16,44,.6); } .stage.day.dark .skip { opacity: .92; }',
    '.stage.day.dark.t-dusk .say .tail { color: #fff; text-shadow: 0 0 3px rgba(74,32,40,.75), 0 1px 8px rgba(74,32,40,.75), 0 0 18px rgba(74,32,40,.55); } .stage.day.dark.t-dusk .say .main { text-shadow: 0 1px 4px rgba(74,32,40,.4), 0 2px 14px rgba(74,32,40,.5); }',   // 노을 해 언저리(노란 하늘)에서 흰 글자가 묻히지 않게
    '.stage.day.dark .name-in:focus { border-color: #ffdf8a; }',
    '.stage.day.dark .breeds > button, .stage.day.dark .breeds .row button:not(.fur) { color: #2c2018; text-shadow: none; } .stage.day.dark .breeds > button.more { color: #55473a; }',
    '.stage.day.dark .breeds .mix .fur[aria-pressed="true"] { border-color: #fff; }',
    '.stage.day.t-dusk { background: linear-gradient(#5b6598, #b98a93 52%, #f8cf80); } .stage.day.t-night { background: linear-gradient(#10152f, #1f2550 48%, #55507c 72%, #e8b768); }',
    // PC·가로 화면(12/24 가르시아 "피씨에서 이렇게 뜨는데 너무 별로다" — 세로 그림을 폭에 맞춰 키워 바닥만 보였음): 가르시아가 준 가로 산책길 석 장(icons/first-star/wide_*.webp 2000×1125).
    //   back = 그 그림 네모(fit), 위로는 하늘을 이어 붙이고 그림 윗부분은 서서히 섞음. 그림 아래 11%는 화면 밖
    '.sk .wd { display: none; } .dst.wide .sk .wd { display: block; position: absolute; inset: 0; z-index: 1; -webkit-mask-image: linear-gradient(transparent, #000 12%); mask-image: linear-gradient(transparent, #000 12%); } .sk .wd img { width: 100%; height: 100%; }',
    '.dst.wide .sk .lp, .dst.wide .lay.fr { display: none; } .dst.wide .sk .ext { left: var(--wx); right: auto; width: var(--ww); bottom: 87%; height: var(--eh); } .dst.wide .sk .cl { max-width: min(34%, 560px); }',
    '.dst.wide .sk canvas { left: var(--wx); width: var(--ww); top: auto; bottom: 86%; height: var(--sh); z-index: 2; }',
    '.dst.wide .sk.day .ext { background: linear-gradient(#6fb4e6, #a3d3f1 50%, #ceeaf5); } .dst.wide .sk.dusk .ext { background: linear-gradient(#3d4680, #525c95 50%, #79779d); } .dst.wide .sk.night .ext { background: linear-gradient(#0a0e28, #11153a 50%, #1d2248); }',
    // 하늘에 WALSON 크게 → 내려오면 하늘과 함께 위로 지나가고 문구가 크게(12/24 가르시아 "왈슨을 제일 크게 키울까? 문구들이 임팩트가 약한데")
    '.dst .wm { position: absolute; z-index: 5; left: 0; right: 0; top: calc(var(--vh) * .4 - var(--up)); transform: translateY(-50%); text-align: center; font-weight: 900; font-size: clamp(60px, 18.5vw, 190px); line-height: 1; letter-spacing: -.02em; color: #2c2018; } .stage.dark .dst .wm { color: #fff; text-shadow: 0 4px 30px rgba(20,16,44,.35); }',
    '.dst .wm span { display: inline-block; opacity: 0; animation: wmIn .45s cubic-bezier(.2,.8,.2,1) var(--d) forwards; } @keyframes wmIn { from { opacity: 0; transform: translateY(.28em); } to { opacity: 1; transform: none; } }',
    '.stage.day .say.hero { max-width: 900px; left: 16px; right: 16px; top: calc(56px + env(safe-area-inset-top)); } .stage.day .say.hero .main { font-size: clamp(38px, min(11.6vw, 9.6vh), 82px); line-height: 1.16; letter-spacing: -.035em; } .stage.day .say.hero .tail { margin-top: 14px; font-size: clamp(16px, min(4.5vw, 2.9vh), 24px); font-weight: 600; } .stage.day .say.hero .kick { position: absolute; left: 0; right: 0; top: -37px; margin: 0; font-size: 16px; line-height: 22px; letter-spacing: .16em; text-indent: .16em; opacity: 0; }',
    // 12/28 검토 의견 — 첫 화면 캡처에도 이름이 남게 작은 WALSON(위 kick) · 집이 나오면 거리를 한 톤 누름 · 안내는 알약(어디를 눌러도 넘어가는 건 그대로)
    '.dst { isolation: isolate; } .dst::after { content: ""; position: absolute; inset: 0; z-index: 4; opacity: 0; transition: opacity .8s ease; background: linear-gradient(rgba(255,250,240,0) 24%, rgba(255,250,240,.42) 52%); } .stage.t-dusk .dst::after { background: linear-gradient(rgba(52,30,50,0) 24%, rgba(52,30,50,.32) 52%); } .stage.t-night .dst::after { background: linear-gradient(rgba(14,14,40,0) 24%, rgba(14,14,40,.36) 52%); } .stage.exon .dst::after { opacity: 1; } .stage.exon .dst .lay, .stage.exon .dst.wide .wd img { filter: blur(1.6px); scale: 1.012; }',   // 살짝 키움 — 흐린 가장자리가 화면 끝에 띠로 비치지 않게
      // 흐림은 멈춘 그림에만(구름은 움직여서 매번 다시 그리게 됨)
    '.stage.day .hint { left: 50%; right: auto; bottom: calc(22px + env(safe-area-inset-bottom)); transform: translateX(-50%); width: max-content; padding: 9px 18px; border-radius: 999px; background: #ffd66e; color: #2c2018; font-weight: 700; text-shadow: none; box-shadow: 0 3px 10px rgba(40,22,10,.28); }',
    // 가로로 넓은 화면은 제목을 한 줄로 — 세 줄이면 아래 '강아지 산책 앱이에요'가 나무·건물 그림 위로 내려와 묻혔음(12/28 가르시아가 보낸 화면)
    '@media (min-aspect-ratio: 5/4) { .stage.day .say.hero { max-width: none; } .stage.day .say.hero .main { font-size: clamp(34px, min(6.2vw, 9.6vh), 82px); } .stage.day .say.hero .ln { display: inline-block; margin: 0 .13em; } } @media (min-aspect-ratio: 11/5) { .stage.day .say.hero .main { font-size: clamp(28px, 7vh, 82px); } } @media (min-aspect-ratio: 5/4) and (max-height: 460px) { .stage.day .say.hero { top: calc(44px + env(safe-area-inset-top)); } .stage.day .say.hero .kick { top: -27px; } .stage.day .say.hero .main { font-size: 26px; } .stage.day .say.hero .tail { margin-top: 6px; } }',
    '@media (min-aspect-ratio: 9/10) and (min-height: 600px) { .stage.day .say:not(.hero) .main { font-size: 38px; } .stage.day .say:not(.hero) .tail { font-size: 18px; } }',
    '@media (min-aspect-ratio: 9/10) { .stage.day .skip:not(.x) { margin: 8px; padding: 10px 14px; border-radius: 999px; background: rgba(255,252,245,.86); color: #3d3027; opacity: 1; text-shadow: none; } } @media (max-height: 460px) { .stage.day .hint { display: none; } }',
    '@media (prefers-reduced-motion: reduce) { .sk .cl, .sk canvas.tw { animation: none; } }'
  ] : []).join('\n');
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  var tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = SKY ? { day: '#7fbdea', dusk: '#454e86', night: '#0c102b' }[SKIES[0]] : '#cfeaf6';
  var stage = document.getElementById('stage'); stage.classList.add('day');
  if (SKY) { stage.classList.add('t-' + TOD); stage.classList.toggle('dark', SKIES[0] !== 'day'); document.documentElement.style.background = document.body.style.background = { day: '#6fb4e6', dusk: '#3d4680', night: '#0a0e28' }[SKIES[0]]; }

  var box = document.createElement('div'); box.className = 'dst pre'; box.setAttribute('aria-hidden', 'true');
  stage.insertBefore(box, stage.firstChild);
  var D = null, back, front, cam = null, wm = null, sks = [], tm = [], dropped = false;
  function src(k) { return 'icons/walk-scene/v1/' + k + '_' + TOD + '.webp?v=1'; }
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
    var w = stage.clientWidth, h = stage.clientHeight, k = Math.max(w / D.W, h / D.H), wide = !!cam && w / h > 0.9;
    box.classList.toggle('wide', wide);
    var gw = D.W * k, gh = D.H * k, gx = (w - gw) / 2, gy = h - gh, up = gh * (FLOW ? 0.57 : { day: 0.6, dusk: 0.46, night: 0.6 }[TOD]);
    if (wide) {
      var m = Math.max(w / 2000, h * 0.88 / 1001); gw = 2000 * m; gh = 1125 * m; gy = h - gh * 0.89;
      gx = Math.min(0, Math.max(w - gw, w / 2 - gw * 0.48)); up = gh * (TOD === 'dusk' ? 0.52 : 0.68);
      box.style.setProperty('--ww', w + 'px'); box.style.setProperty('--wx', -gx + 'px'); box.style.setProperty('--eh', h * 1.2 + 'px'); box.style.setProperty('--sh', h * 1.463 + 'px');
    }
    if (cam) { cam.style.setProperty('--up', Math.round(up) + 'px'); cam.style.setProperty('--vh', h + 'px'); }
    [back, front].forEach(function (el) { el.style.width = gw + 'px'; el.style.height = gh + 'px'; el.style.left = gx + 'px'; el.style.top = gy + 'px'; });
  }
  // 하늘 한 장 = 산책로 하늘 그림(아래) + 그 위로 이어 그린 하늘(구름 — icons/first-star/cloud1~3, 노을 그림에서 떼어 냄 · 밤은 별과 달)
  function skyLayer(tod) {
    var el = document.createElement('div'), ext = document.createElement('div'), lp = new Image(), wd = document.createElement('div'), wi = new Image(); el.className = 'sk ' + tod; ext.className = 'ext';
    wd.className = 'wd'; wi.alt = ''; if (stage.clientWidth / stage.clientHeight > 0.9) wi.src = 'icons/first-star/wide_' + tod + '.webp?v=2'; wd.appendChild(wi);
    [[1, 44, 14, 62], [2, tod === 'dusk' ? -24 : -8, tod === 'dusk' ? 46 : 36, 66], [3, 50, 62, 54], [1, -14, 74, 40]].forEach(function (c, i) {
      var im = new Image(); im.className = 'cl'; im.alt = ''; im.src = 'icons/first-star/cloud' + c[0] + (tod === 'dusk' ? 'd' : '') + '.webp?v=1';
      im.style.cssText = 'left:' + c[1] + '%;top:' + c[2] + '%;width:' + c[3] + '%;animation-duration:' + (26 + i * 7) + 's'; ext.appendChild(im);
    });
    lp.className = 'lp'; lp.alt = ''; lp.src = 'icons/walk-scene/v1/sky_' + tod + '.webp?v=1';
    el.appendChild(wd); el.appendChild(lp); el.appendChild(ext);
    if (tod === 'night') { el.appendChild(stars(0)); el.appendChild(stars(1)); }
    return el;
  }
  function stars(tw) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), H = c.height = 1680, wideS = stage.clientWidth / stage.clientHeight, W = c.width = Math.round(wideS > 0.9 ? wideS * 1148 : 900), n = Math.round((tw ? 34 : 130) * W / 900), sd = tw ? 77 : 5;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    c.className = tw ? 'tw' : ''; rnd(); rnd();
    for (var i = 0; i < n; i++) {
      var x = rnd() * W, y = rnd() * H, a = Math.min(1, (H - y) / (H * 0.45)) * (tw ? 1 : 0.35 + rnd() * 0.5), z = tw ? 2.4 + rnd() * 1.8 : 1 + rnd() * 1.5;
      g.globalAlpha = a; g.fillStyle = rnd() < 0.3 ? '#ffe9b8' : '#fff';
      if (tw) { var h = g.createRadialGradient(x, y, 0, x, y, z * 4); h.addColorStop(0, 'rgba(255,240,205,.55)'); h.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, z * 4, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; }
      g.beginPath(); g.arc(x, y, z, 0, 7); g.fill();
    }
    if (!tw) {   // 따뜻한 초승달
      var mx = W / 2 + 190 * (W > 900 ? 1.5 : 1), my = FLOW ? 700 : W > 900 ? 760 : 610, R = 44, h2 = g.createRadialGradient(mx, my, 10, mx, my, 190); g.globalAlpha = 1;
      h2.addColorStop(0, 'rgba(255,232,170,.34)'); h2.addColorStop(1, 'rgba(255,232,170,0)'); g.fillStyle = h2; g.fillRect(mx - 200, my - 200, 400, 400);
      g.fillStyle = '#ffeeb8'; g.beginPath(); g.arc(mx, my, R, Math.PI * 0.62, Math.PI * 1.62, true); g.arc(mx - 17, my - 11, R * 0.86, Math.PI * 1.55, Math.PI * 0.69, false); g.closePath(); g.fill();
    }
    return c;
  }
  function look(tod) { stage.classList.toggle('dark', tod !== 'day'); if (tc) tc.content = { day: '#a3d3f1', dusk: '#4f5990', night: '#0e1330' }[tod]; }
  // 휴대폰 아래 띠(12/24 가르시아 "갤럭시에서 버튼 아래가 파란 색인데 노랑으로 보이게") — 갤럭시는 홈·뒤로 버튼 자리에 맨 뒤 바탕(html·body) 색이 비친다.
  //   하늘을 보는 동안은 하늘색, 길에 닿으면 길 색, 아지트 장면이면 그 화면 맨 아래 노랑(.stage.day 바탕 끝 색과 같게)
  var inRoom = false, landed = !SKY;
  function ground(room) {
    if (room != null) inRoom = room;
    var c = inRoom ? { day: '#ffe9b3', dusk: '#f8cf80', night: '#e8b768' }[TOD] : landed ? { day: '#e8bba0', dusk: '#95604e', night: '#644c4f' }[TOD] : '';
    if (c) document.documentElement.style.background = document.body.style.background = c;
  }
  function drop() {   // 산책로로 내려오기(길은 다 만들어진 채 — 움직임은 카메라 하나만). 하늘이 흐르는 중에 넘기면 바로 맑은 하늘로
    if (dropped || !cam) return; dropped = true; tm.forEach(clearTimeout);
    if (FLOW) { sks[sks.length - 1].classList.add('fade'); look(TOD); }
    cam.classList.add('mv'); cam.classList.remove('up');
    setTimeout(function () { landed = true; ground(); }, REDUCE ? 0 : DROP / 2);
      }
  function build() {
    back = document.createElement('div'); back.className = 'lay'; front = document.createElement('div'); front.className = 'lay fr';
    if (SKY) {
      box.className = 'dst' + (FLOW ? ' flow' : '');
      cam = document.createElement('div'); cam.className = 'cam' + (REDUCE ? '' : ' up'); cam.appendChild(back); cam.appendChild(front); box.appendChild(cam);
      if (!REDUCE) { wm = document.createElement('div'); wm.className = 'wm'; }
      sks = SKIES.map(function (t) { var e = skyLayer(t); back.appendChild(e); return e; });
    } else {
      var lp = new Image(); lp.className = 'lp'; lp.alt = ''; lp.src = src('sky'); back.appendChild(lp);
      box.appendChild(back); box.appendChild(front);
    }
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
    var more = SKY ? SKIES.map(function (t) { return 'icons/walk-scene/v1/sky_' + t + '.webp?v=1'; }).concat((SKIES[0] === 'dusk' ? ['1d', '2d', '3d'] : [1, 2, 3]).map(function (n) { return 'icons/first-star/cloud' + n + '.webp?v=1'; })) : [];
    if (SKY && stage.clientWidth / stage.clientHeight > 0.9) more = more.concat(SKIES.map(function (t) { return 'icons/first-star/wide_' + t + '.webp?v=2'; }));
    return Promise.all(['sky', 'bld', 'tree', 'fg'].map(src).concat(more).map(function (u) { var im = new Image(); im.src = u; return im.decode ? im.decode().catch(function () {}) : null; }));
  }
  window.addEventListener('resize', fit);
  window.FirstDay = {
    sky: SKY, tod: TOD, drop: drop, ground: ground, heroAt: SKY && !REDUCE ? HOLD + 650 : 250, landAt: SKY ? HOLD + (REDUCE ? 0 : DROP) : 0,   // 길에 닿는 때(play부터 ms)
    ready: fetch('icons/walk-scene/v1/lay.json?v=1').then(function (r) { return r.json(); }).then(function (d) { D = d; return build(); }).catch(function () { /* 그림을 못 받으면 하늘색 바탕 그대로 */ }),
    play: function () {
      if (SKY) {
        if (dropped) return;
        if (wm && !/[?&]scene=/.test(location.search)) { 'WALSON'.split('').forEach(function (c, i) { var e = document.createElement('span'); e.textContent = c; e.style.setProperty('--d', (0.02 + i * 0.03).toFixed(2) + 's'); wm.appendChild(e); }); cam.appendChild(wm); }
        if (FLOW) [1, 2].forEach(function (i) { tm.push(setTimeout(function () { sks[i].classList.add('fade'); look(SKIES[i]); }, [0, 900, 2350][i])); });
        tm.push(setTimeout(drop, HOLD)); return;
      }
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('rise'); box.classList.remove('pre'); }); });
    }
  };
})();
