// 산책 선물(2026-11-29 가르시아 "둘 다 진행해서 배포" — 시안 walk-gift-sian.html → 앱에). 잰 산책 한 번마다 상자 하나 — 열면 오늘 산책이 고른 소품 하나(12/19 카드 고르기 뺌)
// 산책 횟수 소품을 받는다(규칙은 reward-rules.js WALK_REWARDS.gift · 셈은 azit-room.js giftPending·giftDeal·giftPick).
// WalsonGift.mount(칸) — 안 연 선물이 있으면 그 칸에 [선물 열기] 한 줄. WalsonGift.open() — 상자 여는 창.
// azit-room.js(window.WalsonAzit)를 먼저 불러야 한다. 진짜 산책 기록은 바꾸지 않고, 받은 것만 petwalk_gift_v1에.
(function () {
  var AZ = window.WalsonAzit;
  if (!AZ || !AZ.giftPending) return;
  var PAW = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="wg-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e1a6"/><stop offset=".55" stop-color="#d6a94a"/><stop offset="1" stop-color="#9c7424"/></linearGradient></defs><ellipse cx="32" cy="42" rx="15" ry="12"/><ellipse cx="14" cy="26" rx="6.5" ry="8"/><ellipse cx="26" cy="16" rx="6.5" ry="8.5"/><ellipse cx="38" cy="16" rx="6.5" ry="8.5"/><ellipse cx="50" cy="26" rx="6.5" ry="8"/></svg>';
  // 도트 발바닥(12/02 가르시아 "카드는 도트 감성으로") — 점 11×8, 위 밝은 점·아래 그늘 점
  var PIXPAW = '<svg class="px" viewBox="0 0 11 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#d9ad4f" d="M4 0h1v1h-1zM7 0h1v1h-1zM3 1h1v1h-1zM6 1h1v1h-1zM1 2h1v1h-1zM9 2h1v1h-1zM10 2h1v1h-1zM0 3h1v1h-1zM1 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM9 3h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM8 5h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1z"/><path fill="#f7e3a3" d="M3 0h1v1h-1zM6 0h1v1h-1zM0 2h1v1h-1zM4 3h1v1h-1zM3 4h1v1h-1zM2 5h1v1h-1z"/><path fill="#9c7424" d="M4 1h1v1h-1zM7 1h1v1h-1zM10 3h1v1h-1zM8 6h1v1h-1zM3 7h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1z"/></svg>';
  var css = document.createElement('style');
  css.textContent =
    '.wg-row{display:flex;align-items:center;gap:10px;width:100%;font:inherit;font-size:16px;font-weight:800;text-align:left;cursor:pointer;margin:0 0 12px;padding:12px 14px;' +
    'border:2px solid var(--accent);border-radius:16px;background:var(--panel);color:var(--ink);box-shadow:3px 3px 0 var(--accent)}' +
    '.wg-row .wg-ic{flex:none;width:34px;height:34px;border-radius:9px;background:var(--accent);color:var(--hl-ink,#fff);display:flex;align-items:center;justify-content:center}' +
    '.wg-row .wg-ic svg{width:20px;fill:currentColor}.wg-row small{display:block;font-size:14px;font-weight:600;color:var(--ink-soft)}.wg-row .wg-go{margin-left:auto;font-size:20px}' +
    '.wg-back{position:fixed;inset:0;z-index:4100;background:rgba(20,14,18,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.wg-box{width:min(460px,100%);background:var(--bg);color:var(--ink);border:1px solid var(--panel-border,var(--line));border-radius:16px;box-shadow:0 8px 24px rgba(var(--shadow-rgb,44,32,24),.22);padding:16px 14px 14px;max-height:100%;overflow:hidden}@media (max-height:560px){.wg-box{overflow-y:auto}}' +   // 12/18 가르시아 '카드 열 때 가로·세로 스크롤 생김' — 고른 카드 뒤 빛살·반짝이가 판 밖으로 번져 스크롤이 생겼음: 판 끝에서 자름(아주 낮은 화면만 세로로 굴림)
    '.wg-box h2{margin:0 0 4px;text-align:center;font-size:22px;font-weight:900}.wg-sub{text-align:center;font-size:16px;color:var(--ink-soft);margin:0 0 14px;min-height:20px}' +
    // 12/19 상자 하나(카드 셋 대신) — 닫힘 · 테이프 · 활짝 세 장을 겹쳐 두고 바꿔 끼움, 기다리는 동안 들썩, 열리면 안에서 빛
    '.wg-gbox{position:relative;display:block;width:min(62%,230px);aspect-ratio:666/560;margin:6px auto 40px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +   // 12/19 좌우로 까딱이지 않게(가만히)
    '.wg-gbox img.st{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;pointer-events:none;-webkit-user-drag:none}.wg-gbox img.st.on{opacity:1}' +
    '.wg-gbox .wg-tap{position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);white-space:nowrap;font-size:15px;font-weight:800;color:var(--ink-soft);animation:wgfade .4s .8s ease both}' +
    '.wg-gbox.opening .wg-tap{opacity:0;transition:opacity .2s}' +   // 12/19 열 때 좌우로 흔들지 않음 — 테이프 → 활짝 그림만 바뀜
    '.wg-gbox .wg-glow{position:absolute;left:50%;top:38%;width:130%;aspect-ratio:1;transform:translate(-50%,-50%) scale(.3);border-radius:50%;opacity:0;pointer-events:none;background:radial-gradient(circle,rgba(255,240,190,.95) 0,rgba(255,214,120,.55) 30%,rgba(255,214,120,0) 68%)}' +
    '.wg-gbox.open .wg-glow{animation:wgglow .9s ease-out forwards}@keyframes wgglow{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}35%{opacity:1}100%{opacity:.8;transform:translate(-50%,-60%) scale(1.15)}}' +
    '@media (prefers-reduced-motion:reduce){.wg-gbox.open .wg-glow{animation:none!important}}' +
    '.wg-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;padding:6px 8px;perspective:900px;align-items:start}' +   // 12/18 가르시아 카드 열 때 가로 스크롤 — 고른 카드가 커질 자리(양옆 8px), 칸은 글자 길이로 안 넓어지게
    '.wg-card{position:relative;aspect-ratio:3/4.2;cursor:pointer;border:0;padding:0;background:none;font:inherit;color:inherit;transform-style:preserve-3d;transition:transform 1.15s cubic-bezier(.25,.85,.3,1.12)}' +
    // 12/04 가르시아 "너무 급하게 나와 — 선물 창 뜨고 카드가 한 장씩 들어오게 · 뒤집기 너무 짧아 · 뒤집었을 때 연출 더" —
    // 창은 천천히 떠오르고(wgin) 카드는 위에서 한 장씩 날아와 앉음(wgdeal) → 고르면 들썩(wglift) → 1.15초 뒤집기 → 빛줄기·반짝이·소품 톡(wgrays·wgspark·wgpopimg)
    '.wg-back{animation:wgfade .35s ease both}.wg-box{animation:wgin .5s cubic-bezier(.2,1.25,.4,1) both}' +
    '@keyframes wgfade{from{opacity:0}}@keyframes wgin{from{opacity:0;transform:translateY(24px) scale(.92)}}' +
    '.wg-card.deal{animation:wgdeal .7s cubic-bezier(.2,1.2,.4,1) both;pointer-events:none}' +
    '@keyframes wgdeal{0%{opacity:0;transform:translate(var(--dx,0),-150px) rotate(var(--rot,0deg)) scale(.55)}55%{opacity:1}100%{opacity:1;transform:none}}' +
    '.wg-card.lift{animation:wglift .55s ease-in-out forwards;z-index:2}' +
    '@keyframes wglift{0%{transform:none}35%{transform:translateY(-14px) scale(1.1) rotate(-4deg)}60%{transform:translateY(-14px) scale(1.1) rotate(4deg)}80%{transform:translateY(-14px) scale(1.1) rotate(-2deg)}100%{transform:translateY(-14px) scale(1.1)}}' +
    '.wg-card.flip.wg-pick{z-index:2}' +
    '.wg-rays{position:absolute;left:50%;top:50%;width:260%;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;z-index:-1;opacity:0;border-radius:50%;' +
    'background:repeating-conic-gradient(rgba(255,214,120,.55) 0 8deg,transparent 8deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%)}' +
    '.wg-rays.on{animation:wgrays 2.6s ease-out forwards}@keyframes wgrays{0%{opacity:0;transform:translate(-50%,-50%) rotate(0) scale(.4)}20%{opacity:1}100%{opacity:.45;transform:translate(-50%,-50%) rotate(70deg) scale(1)}}' +
    '.wg-spark{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;pointer-events:none;z-index:3;background:#ffd76e;' +
    'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:wgspark 1.1s cubic-bezier(.15,.8,.3,1) forwards}' +
    '@keyframes wgspark{0%{opacity:1;transform:translate(0,0) scale(.4) rotate(0)}70%{opacity:1}100%{opacity:0;transform:translate(var(--sx),var(--sy)) scale(1.2) rotate(160deg)}}' +
    '.wg-card.shine .wg-front img{animation:wgpopimg .75s cubic-bezier(.2,1.6,.4,1) both}@keyframes wgpopimg{0%{transform:scale(.3);opacity:0}100%{transform:none;opacity:1}}' +
    '.wg-card.shine .wg-front::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,240,190,.95),rgba(255,240,190,0) 70%);animation:wgflash .7s ease-out forwards;pointer-events:none}' +
    '@keyframes wgflash{0%{opacity:1}100%{opacity:0}}' +
    '.wg-card.shine .nm{animation:wgnm .5s .35s ease both}@keyframes wgnm{from{opacity:0;transform:translateY(6px)}}' +
    '.wg-btns:not([hidden]){animation:wgfade .4s ease both}' +
    '.wg-card.idle{animation:wgbob 2.4s ease-in-out infinite}.wg-card.idle:nth-child(2){animation-delay:.3s}.wg-card.idle:nth-child(3){animation-delay:.6s}' +
    '@keyframes wgbob{50%{transform:translateY(-5px)}}.wg-card.flip{transform:rotateY(180deg);animation:none}.wg-card.flip.wg-pick{transform:rotateY(180deg) scale(1.06)}.wg-card.flip.other .wg-f{opacity:.55}' +
    '.wg-f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid var(--line,var(--ink));box-shadow:3px 3px 0 var(--line,var(--ink));display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}' +
    '.wg-back-f{background:var(--accent);color:var(--hl-ink,#fff);background-image:radial-gradient(rgba(255,255,255,.22) 2px,transparent 2.5px);background-size:16px 16px}.wg-back-f svg{width:46%;fill:currentColor}.wg-back-f b{font-size:12px;letter-spacing:.12em;margin-top:8px}' +
    '.wg-front{background:var(--panel);transform:rotateY(180deg);padding:8px 5px}.wg-front img{width:86%;height:58%;object-fit:contain}.wg-front .nm{font-size:14px;font-weight:800;text-align:center;line-height:1.3;margin-top:4px;word-break:keep-all}' +
    '.wg-front .tg{font-size:13px;color:var(--ink-soft);margin-top:2px}.wg-card.wg-pick .wg-front{border-color:var(--accent);box-shadow:3px 3px 0 var(--accent)}.wg-card.wg-pick .tg{color:var(--accent);font-weight:800}' +
    '.wg-bar{margin:16px 0 4px}.wg-bar .t{display:flex;justify-content:space-between;font-size:14px;font-weight:800;margin-bottom:5px}.wg-bar .t span{color:var(--ink-soft)}' +
    '.wg-track{height:8px;border-radius:4px;overflow:hidden;background:color-mix(in srgb,var(--ink) 12%,transparent)}.wg-fill{height:100%;border-radius:4px;background:var(--hl,var(--accent));transition:width .8s}' +
    '.wg-btns{display:flex;flex-direction:column;gap:8px;margin-top:14px}.wg-btns[hidden]{display:none}.wg-btn{font:inherit;font-weight:900;font-size:17px;padding:13px;border:0;border-radius:12px;background:var(--accent);color:var(--hl-ink,#fff);cursor:pointer;text-align:center;text-decoration:none}' +
    '.wg-front img.wg-bimg{width:82%;height:62%;object-fit:contain}' +
    '.wg-svg{width:78%;height:58%;display:flex;align-items:center;justify-content:center}.wg-svg svg{width:100%;height:100%}' +
    '.wg-card.rare2 .wg-back-f{box-shadow:0 0 14px rgba(255,214,120,.85),inset 0 0 0 3px rgba(255,214,120,.5)}' +
    '.wg-many{margin-bottom:14px}.wg-btn.wg-allb{background:#f2b52f!important;color:#2c2018!important}.wg-one{font:inherit;font-size:15px;font-weight:700;color:inherit;opacity:.8;background:none!important;border:0!important;box-shadow:none!important;padding:10px;min-height:44px;text-decoration:underline;text-underline-offset:4px;cursor:pointer}' +
    '.wg-btn.soft{border:1px solid var(--panel-border,var(--line));background:var(--panel);color:var(--ink);font-size:16px}' +
    // 밤 톤(12/02 가르시아 "산책 기록 화면 위에 선물 고르는 화면도 — 같은 톤") — 하늘 화면 기록 판(walk-edit.js)과 같은 남색 투명. WalsonGift.tone = 'night'
    '.wg-back.night{background:rgba(4,5,22,.35)}' +
    '.night .wg-box{background:rgba(12,14,40,.62);-webkit-backdrop-filter:blur(16px) saturate(1.2);backdrop-filter:blur(16px) saturate(1.2);color:#f1eeff;border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 40px rgba(0,0,0,.35);border-radius:22px;padding:18px 14px 14px;font-family:WalsonSans,system-ui,sans-serif}' +
    '.night .wg-box h2{font-family:Hahmlet,WalsonSans,serif;font-weight:800;color:#fff3dc}.night .wg-sub,.night .wg-bar .t span{color:rgba(230,224,255,.75)}' +
    // 카드 뒷면은 진한 검정 메탈 + 빛 한 줄이 지나감, 발바닥·글씨는 금색(12/02 가르시아 "검정 톤 그라데이션에 골드로" → "진한 검정 메탈 빛나게, 발바닥과 글씨는 골드로")
    '.night .wg-f{border:1px solid rgba(214,178,94,.75);box-shadow:inset 0 0 0 3px rgba(214,178,94,.16),inset 0 1px 0 rgba(255,255,255,.12);border-radius:14px}' +
    '.night .wg-back-f{background:url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2722%27 height=%2722%27 viewBox=%270 0 64 64%27%3E%3Cg fill=%27%23d6a94a%27 fill-opacity=%27.13%27%3E%3Cellipse cx=%2732%27 cy=%2742%27 rx=%2715%27 ry=%2712%27/%3E%3Cellipse cx=%2714%27 cy=%2726%27 rx=%276.5%27 ry=%278%27/%3E%3Cellipse cx=%2726%27 cy=%2716%27 rx=%276.5%27 ry=%278.5%27/%3E%3Cellipse cx=%2738%27 cy=%2716%27 rx=%276.5%27 ry=%278.5%27/%3E%3Cellipse cx=%2750%27 cy=%2726%27 rx=%276.5%27 ry=%278%27/%3E%3C/g%3E%3C/svg%3E\") 0 0/24px 24px,url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2722%27 height=%2722%27 viewBox=%270 0 64 64%27%3E%3Cg fill=%27%23d6a94a%27 fill-opacity=%27.13%27%3E%3Cellipse cx=%2732%27 cy=%2742%27 rx=%2715%27 ry=%2712%27/%3E%3Cellipse cx=%2714%27 cy=%2726%27 rx=%276.5%27 ry=%278%27/%3E%3Cellipse cx=%2726%27 cy=%2716%27 rx=%276.5%27 ry=%278.5%27/%3E%3Cellipse cx=%2738%27 cy=%2716%27 rx=%276.5%27 ry=%278.5%27/%3E%3Cellipse cx=%2750%27 cy=%2726%27 rx=%276.5%27 ry=%278%27/%3E%3C/g%3E%3C/svg%3E\") 12px 12px/24px 24px,linear-gradient(135deg,#2b2b2f 0%,#0b0b0d 28%,#1d1d21 46%,#050506 62%,#18181b 80%,#020203 100%)}' +   // 작은 금빛 발바닥 무늬(엇갈려 두 겹)
    '.night .wg-back-f::before{content:"";position:absolute;inset:0;background:radial-gradient(120% 60% at 30% 0%,rgba(255,255,255,.16),transparent 60%);pointer-events:none}' +
    '.night .wg-back-f::after{content:"";position:absolute;top:-20%;bottom:-20%;left:-60%;width:45%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.05) 35%,rgba(255,246,220,.28) 50%,rgba(255,255,255,.05) 65%,transparent);transform:skewX(-18deg);animation:wgsheen 3.2s ease-in-out infinite;pointer-events:none}' +
    '.wg-card:nth-child(2) .wg-back-f::after{animation-delay:.4s}.wg-card:nth-child(3) .wg-back-f::after{animation-delay:.8s}' +
    '@keyframes wgsheen{0%{left:-60%}55%,100%{left:130%}}' +
    '.night .wg-back-f svg{position:relative;fill:url(#wg-gold);filter:drop-shadow(0 1px 2px rgba(0,0,0,.6)) drop-shadow(0 0 6px rgba(227,194,122,.35))}' +
    '.night .wg-back-f b{position:relative;letter-spacing:.16em;background:linear-gradient(180deg,#f6e1a6,#d6a94a 55%,#9c7424);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '@media (prefers-reduced-motion:reduce){.night .wg-back-f::after{animation:none;display:none}}' +
    // 도트 판(WalsonGift.dot) — 검정 메탈 위 계단 금테·도트 발바닥·갈무리 글씨·작은 도트 발바닥 무늬, 빛은 계단식으로 지나감
    '@font-face{font-family:Galmuri11;font-weight:700;src:url(vendor/galmuri/Galmuri11-Bold.woff2) format("woff2");font-display:swap}' +
    '.night.dot .wg-f{border:4px solid transparent;border-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 12 12%27 shape-rendering=%27crispEdges%27%3E%3Cpath fill=%27%23d6a94a%27 d=%27M2 0h8v1H2zM2 11h8v1H2zM0 2h1v8H0zM11 2h1v8h-1zM1 1h1v1H1zM10 1h1v1h-1zM1 10h1v1H1zM10 10h1v1h-1z%27/%3E%3Cpath fill=%27%23f7e3a3%27 d=%27M2 1h8v1H2zM1 2h1v8H1z%27/%3E%3Cpath fill=%27%235a4214%27 d=%27M2 10h8v1H2zM10 2h1v8h-1z%27/%3E%3C/svg%3E") 4 / 4px stretch;border-radius:0;box-shadow:none;image-rendering:pixelated}' +
    '.night.dot .wg-back-f{background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2724%27 height=%2724%27 viewBox=%270 0 12 12%27 shape-rendering=%27crispEdges%27%3E%3Cpath fill=%27%23d6a94a%27 fill-opacity=%27.16%27 d=%27M1 0h1v1h-1zM3 0h1v1h-1zM0 1h1v1h-1zM4 1h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1z%27/%3E%3Cpath fill=%27%23d6a94a%27 fill-opacity=%27.16%27 transform=%27translate(6 6)%27 d=%27M1 0h1v1h-1zM3 0h1v1h-1zM0 1h1v1h-1zM4 1h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1z%27/%3E%3C/svg%3E") 0 0/24px 24px,linear-gradient(135deg,#2b2b2f 0%,#0b0b0d 28%,#1d1d21 46%,#050506 62%,#18181b 80%,#020203 100%)}' +
    '.night.dot .wg-back-f::before{display:none}' +
    '.night.dot .wg-back-f::after{width:30%;background:repeating-linear-gradient(90deg,rgba(255,246,220,.22) 0 4px,transparent 4px 8px);transform:skewX(-18deg);animation-timing-function:steps(10)}' +
    '.night.dot .wg-back-f svg.px{width:56%;filter:drop-shadow(2px 2px 0 rgba(0,0,0,.7))}' +
    '.night.dot .wg-back-f b{font-family:Galmuri11,monospace;font-weight:700;font-size:12px;letter-spacing:.08em;background:none;color:#e9c56f;text-shadow:1px 1px 0 #000;-webkit-text-fill-color:#e9c56f}' +
    '.night.dot .wg-front{border-radius:0}' +
    '.night .wg-front{background:#fbf5e8;color:#2b2140}.night .wg-front .tg{color:#6b5f7a}' +
    '.night .wg-card.wg-pick .wg-front{border-color:#ffd38a;box-shadow:0 0 18px rgba(255,211,138,.55)}.night .wg-card.wg-pick .tg{color:#9a6a12}' +
    '.night .wg-track{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:6px;overflow:hidden}.night .wg-fill{background:#ffd38a}' +
    '.night .wg-btn{background:#ffe7a8;color:#2b2140;border:0;box-shadow:none;border-radius:14px}.night .wg-btn.soft{background:rgba(255,255,255,.06);color:#f1eeff;border:1px solid rgba(255,255,255,.16)}' +
    '@media (prefers-reduced-motion:reduce){.wg-card{transition:none}.wg-card.idle,.wg-card.deal,.wg-card.lift,.wg-box,.wg-back,.wg-rays.on,.wg-spark{animation:none!important}.wg-card.deal{opacity:1}.wg-spark{display:none}}';
  document.head.appendChild(css);
  // 덤 카드 그림(12/15 — 그림 파일 없이 SVG): 육포·군고구마·멍푸치노·꽃잎·비눗방울
  var BONUS_SVG = {
    jerky: '<svg viewBox="0 0 64 64"><path d="M14 40c-4-6 2-14 10-18l18-9c7-3 13 3 9 10L41 39c-5 8-14 12-20 8z" fill="#a0522d" stroke="#5a2d14" stroke-width="3"/><path d="M24 30l14-7M22 37l14-7" stroke="#d98b5a" stroke-width="3" stroke-linecap="round"/></svg>',
    sweetpotato: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="22" ry="13" transform="rotate(-18 32 34)" fill="#8e4a7a" stroke="#4f2242" stroke-width="3"/><path d="M14 42c6-3 10-1 14-6" stroke="#f2c05c" stroke-width="5" stroke-linecap="round"/><path d="M50 18c2-4 6-5 8-3" stroke="#5d8a3a" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
    mungpuccino: '<svg viewBox="0 0 64 64"><path d="M16 26h32l-4 26H20z" fill="#fff8ec" stroke="#5a3a24" stroke-width="3"/><ellipse cx="32" cy="26" rx="16" ry="5" fill="#d9b48a" stroke="#5a3a24" stroke-width="3"/><circle cx="29" cy="25" r="2" fill="#8a5a36"/><circle cx="35" cy="25" r="2" fill="#8a5a36"/><path d="M48 32c6 0 6 10 0 10" stroke="#5a3a24" stroke-width="3" fill="none"/></svg>',
    petals: '<svg viewBox="0 0 64 64"><g fill="#f6b6c8" stroke="#c46a88" stroke-width="2"><path d="M20 18c6-6 14 0 10 8-6 2-12-2-10-8z"/><path d="M40 30c8-2 12 8 4 12-6-1-8-8-4-12z"/><path d="M16 42c6-2 10 6 4 10-5 0-7-6-4-10z"/></g></svg>',
    bubbles: '<svg viewBox="0 0 64 64"><g fill="rgba(170,215,255,.35)" stroke="#6aa6d8" stroke-width="2.5"><circle cx="24" cy="36" r="13"/><circle cx="44" cy="22" r="9"/><circle cx="46" cy="46" r="6"/></g><path d="M17 31a8 8 0 0 1 6-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
  };
  var RANK = ['', '', ''];   // 12/16 가르시아 "가구 용품에 등급이 있는 건 아니잖아" — 화면엔 등급을 안 보임(뽑는 확률 odds·천장은 그대로)
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function josa(w, a, b) { var c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); }
  function pending() { try { return AZ.giftPending(); } catch (e) { return []; } }
  // 휴대폰 뒤로 가기는 맨 위 창만(12/29 아지트 비평) — WalsonBack(quick-set.js)이 있는 화면에서만. 창이 겹치면 맨 위 것의 닫기를 부르고, 아직 열려 있으면 다시 받음
  var holds = [], wb = null;
  function arm() { if (!wb && holds.length && window.WalsonBack) wb = window.WalsonBack(function () { wb = null; holds[holds.length - 1](); arm(); }); }
  function hold(f) { holds.push(f); arm(); }
  function drop(f) { holds = holds.filter(function (x) { return x !== f; }); if (!holds.length) { if (wb) { wb.done(); wb = null; } homeFocus(); } }
  // 자판·화면 읽어 주기(12/29) — 창이 뜨면 초점을 창으로, Tab은 창 안에서만, 다 닫히면 연 단추(사라졌으면 방 아래 줄)로
  var fromEl = null;
  function trap(o) {
    var a = document.activeElement; if (a && a !== document.body && !(a.closest && a.closest('.wg-back,.wg-rv'))) fromEl = a;
    o.setAttribute('aria-modal', 'true'); o.tabIndex = -1; o.style.outline = 'none'; try { o.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ }
    o.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(o.querySelectorAll('button'), function (b) { return !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== 'hidden'; }), n = document.activeElement;
      if (!f.length) { e.preventDefault(); return; }
      if (e.shiftKey ? n === f[0] || n === o : n === f[f.length - 1]) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    });
  }
  function homeFocus() { setTimeout(function () {
    var a = document.activeElement; if (holds.length || (a && a !== document.body && a.offsetParent)) return;
    [fromEl].concat(['wl-open', 'wl-house', 'addbtn'].map(function (id) { return document.getElementById(id); })).some(function (b) { if (!b || !b.isConnected || !b.offsetParent) return false; b.focus({ preventScroll: true }); return true; }); fromEl = null;
  }, 80); }
  // 상자가 온 날(열쇠 가운데 칸) — 지난 상자에 '오늘 산책'이라 하지 않게
  function dayOf(key) {
    var d = String(key).split('|')[1] || '', m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); if (!m) return '산책이';
    var n = new Date(), k = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(+m[1], m[2] - 1, +m[3])) / 864e5);
    return (k <= 0 ? '오늘' : k === 1 ? '어제' : +m[2] + '월 ' + +m[3] + '일') + ' 산책이';
  }
  var slots = [];
  function paintSlots() {
    var n = pending().length;
    slots.forEach(function (box) {
      box.innerHTML = ''; box.hidden = !n; if (!n) return;
      var b = el('button', 'wg-row'); b.type = 'button';
      b.innerHTML = '<span class="wg-ic">' + PAW + '</span>';
      var t = el('span', '', '선물 도착' + (n > 1 ? ' · ' + n + '개' : ''));   // 12/02 가르시아 "산책 끝나고 글씨가 너무 많아" — 한 줄만(설명 줄 뺌)
      b.appendChild(t); b.appendChild(el('span', 'wg-go', '›'));
      b.addEventListener('click', function () { open(); });
      box.appendChild(b);
    });
  }
  var WHY = { night: '밤 산책 선물', rain: '비 온 날 선물', park: '공원 산책 선물', long: '오래 걸은 날 선물' };
  function srcOf(it, bn) { return bn ? 'icons/ui/' + bn.id + '.webp?v=1' : ((AZ.artSrc && AZ.artSrc(it.spr)) || 'icons/azit-hd/' + it.spr + '.webp?v=1'); }
  function boxPics(tap) { return '<span class="wg-glow"></span>' + [0, 1, 2].map(function (n) { return '<img class="st' + (n ? '' : ' on') + '" draggable="false" alt="" src="icons/mungmaeul/box_' + n + '.webp">'; }).join('') + '<span class="wg-tap">' + tap + '</span>'; }
  function calm() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  // 12/24 가르시아 "10개 이상 열어야 하는 상황 — 한 번에 여러 개 아이템 다 볼 수 있게" → "모두 열기 만들기":
  // 안 연 상자가 둘 이상이면 상자를 한 번만 열고 소품을 한 화면에(revealAll). 뽑는 셈은 하나씩 열 때와 같은 차례·같은 확률(giftDraw → giftPick을 상자마다)
  function open() { var n = pending().length; if (n > 1) openAll(n); else openOne(); }
  function drawAll(keys) {
    var out = [];
    keys.forEach(function (key) {
      if (pending().indexOf(key) < 0) return;   // 앞 상자에서 소품이 다 떨어졌으면 끝
      var d = null; try { d = AZ.giftDraw(key); } catch (e) { d = null; }
      if (!d || !d.id) return;
      var bn = d.id.indexOf('bonus:') === 0 ? AZ.giftBonus(d.id.slice(6)) : null, it = bn || AZ.byId(AZ.ITEMS, d.id);
      if (!it) return;
      AZ.giftPick(key, d.id);
      out.push({ src: srcOf(it, bn), spr: bn ? '' : it.spr, name: it.name, why: WHY[d.why] || '' });
    });
    return out;
  }
  function openAll(n) {
    var night = window.WalsonGift.tone === 'night', RMO = calm(), busy = false, closed = false;
    var back = el('div', 'wg-back' + (night ? ' night' : '')), box = el('div', 'wg-box'); back.appendChild(box);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '산책 선물');
    box.appendChild(el('h2', '', '산책 선물 ' + n + '개'));
    box.appendChild(el('p', 'wg-sub', '그동안 모인 상자예요'));
    var gb = el('button', 'wg-gbox wg-many'); gb.type = 'button'; gb.setAttribute('aria-label', '모두 열기'); gb.innerHTML = boxPics(''); box.appendChild(gb);
    var btns = el('div', 'wg-btns'), all = el('button', 'wg-btn wg-allb', '모두 열기'), one = el('button', 'wg-one', '하나씩 열기'); all.type = one.type = 'button';
    btns.appendChild(all); btns.appendChild(one); box.appendChild(btns);
    function stage(k) { Array.prototype.forEach.call(gb.querySelectorAll('img.st'), function (im, q) { im.classList.toggle('on', q === k); }); }
    function gone() { if (closed) return false; closed = true; back.remove(); document.removeEventListener('keydown', esc); drop(cancel); return true; }
    function cancel() { if (!busy && gone() && !window.WalsonGift.toRoom && window.WalsonGift.onClose) window.WalsonGift.onClose(); }   // 안 열고 닫음 — 산책 끝 화면은 다음(하늘)으로 이어지게
    function esc(e) { if (e.key === 'Escape' && !busy) cancel(); }
    function done(edit) { if (!gone()) return; paintSlots(); if (window.WalsonGift.onClose) window.WalsonGift.onClose(!!edit); if (edit && window.WalsonGift.goEdit) window.WalsonGift.goEdit(); }
    function go() {
      if (busy) return; busy = true;
      gb.disabled = all.disabled = one.disabled = true; btns.style.visibility = 'hidden';
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) { /* 무시 */ }
      var list = drawAll(pending()); paintSlots();   // 여는 순간 다 받아 둠 — 도중에 닫혀도 안 잃음
      if (!list.length) { done(); return; }
      var pics = list.map(function (g) { var im = new Image(); im.src = g.src; return im.decode ? im.decode().catch(function () {}) : null; });
      var wait = Promise.race([Promise.all(pics), new Promise(function (ok) { setTimeout(ok, 1600); })]);
      setTimeout(function () { stage(1); }, RMO ? 0 : 260);
      setTimeout(function () {
        wait.then(function () {
          stage(2); try { if (navigator.vibrate) navigator.vibrate([20, 60, 30]); } catch (e) { /* 무시 */ }
          back.style.transition = 'opacity .25s'; back.style.opacity = '0';
          revealAll(list, done);
        });
      }, RMO ? 0 : 620);
      if (window.WalsonTrack && WalsonTrack.send) try { WalsonTrack.send('walk_gift', { why: 'all', bonus: 0 }); } catch (e) { /* 무시 */ }
    }
    gb.addEventListener('click', go); all.addEventListener('click', go);
    one.addEventListener('click', function () { if (!busy && gone()) openOne({ k: 1, n: n }); });   // 12/29 끝까지 이어서
    document.addEventListener('keydown', esc);
    back.addEventListener('click', function (e) { if (e.target === back && !busy) cancel(); });   // 아직 안 열었으니 닫아도 상자는 그대로
    document.body.appendChild(back); hold(cancel); trap(box);
  }
  // 받은 소품을 한 화면에 — 하나씩 톡(작게 → 1.1 → 1, 하나 열 때와 같은 움직임), 누르면 남은 것도 바로, 다 나오면 [꾸미러 가기](아지트에서만) · [닫기]
  function revealAll(list, done) {
    var RMO = calm(), step = Math.min(150, 1800 / list.length), ov = el('div', 'wg-rv wg-all');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '받은 소품 ' + list.length + '개');
    ov.appendChild(el('div', 'wg-atop', '소품 ' + list.length + '개를 받았어요!'));
    var grid = el('div', 'wg-agrid' + (list.length === 2 || list.length === 4 ? ' two' : '')); ov.appendChild(grid);
    list.forEach(function (g, k) {
      var c = el('div', 'wg-acell'), p = el('div', 'wg-apic'), im = el('img'); im.alt = ''; im.onerror = function () { im.remove(); };
      if (g.spr && window.WalsonGift.artOf) window.WalsonGift.artOf(g.spr, g.src, function (u) { im.src = u; }); else im.src = g.src;
      c.style.animationDelay = Math.round(250 + k * step) + 'ms';
      p.appendChild(im); c.appendChild(p); c.appendChild(el('b', '', g.name)); if (g.why) c.appendChild(el('small', '', g.why)); grid.appendChild(c);
    });
    var foot = el('div', 'wg-afoot'), edit = window.WalsonGift.goEdit ? el('button', 'wg-ago', '꾸미러 가기') : null, x = el('button', 'wg-ax' + (edit ? '' : ' solo'), '닫기'); x.type = 'button';
    if (edit) { edit.type = 'button'; foot.appendChild(edit); } foot.appendChild(x); ov.appendChild(foot);
    var over = false, ended = false;
    function finish() { if (over) return; over = true; ov.classList.add('over'); }
    function end(go) { if (ended) return; ended = true; document.removeEventListener('keydown', key); drop(bk); ov.style.transition = 'opacity .25s'; ov.style.opacity = '0'; setTimeout(function () { ov.remove(); done(go); }, 250); }
    function bk() { if (over) end(); else finish(); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); if (over) end(); else finish(); } }
    ov.addEventListener('click', function (e) { e.stopPropagation(); finish(); });
    x.addEventListener('click', function () { if (over) end(); }); if (edit) edit.addEventListener('click', function () { if (over) end(true); });
    document.addEventListener('keydown', key);
    if (RMO) finish(); else setTimeout(finish, 250 + list.length * step + 500);
    function more() { grid.classList.toggle('wg-more', grid.scrollHeight - grid.clientHeight - grid.scrollTop > 8); }
    grid.addEventListener('scroll', more, { passive: true });
    rvStyle(); document.body.appendChild(ov); more(); hold(bk); trap(ov);
  }
  // ser = [하나씩 열기]로 이어 여는 중 { k: 몇째, n: 모두 } — 받으면 다음 상자가 바로 옴(12/29 — 예전엔 하나마다 닫혀 [열기]부터 다시)
  function openOne(ser) {
    var keys = pending(); if (!keys.length) return false;
    var key = keys[0], hand = AZ.giftDeal(key), bonusBox = AZ.giftBox && AZ.giftBox(key) === 'bonus';
    if (!hand.length) return false;
    var night = window.WalsonGift.tone === 'night', dot = night && window.WalsonGift.dot !== false;
    var back = el('div', 'wg-back' + (night ? ' night' : '') + (dot ? ' dot' : '')), box = el('div', 'wg-box'); back.appendChild(box);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '산책 선물');
    // 12/19 가르시아 "카드 없애고 상자를 열었을 때 어차피 도파민이 있는 거니까 고르는 거에 의미를 두지 말자":
    // 카드 세 장 고르기 → 상자 하나를 톡 = 오늘 산책이 고른 소품 하나(AZ.giftDraw). 상자 그림은 선물 도착 시안과 같은 셋(닫힘 · 테이프 · 활짝)
    var draw = null; try { draw = AZ.giftDraw ? AZ.giftDraw(key) : null; } catch (e) { draw = null; }
    if (!draw || !draw.id) draw = { id: hand[0], why: '' };   // giftDraw 없는·실패한 흉내 판(motion-gift.html 등)은 첫 장
    var id = draw.id, bn = id.indexOf('bonus:') === 0 ? AZ.giftBonus(id.slice(6)) : null;
    var it = bn ? { name: bn.name, pool: { r: 0 } } : AZ.byId(AZ.ITEMS, id);
    if (!it) return false;
    box.appendChild(el('h2', '', (bonusBox ? '덤 선물' : '산책 선물') + (ser ? ' ' + ser.k + ' / ' + ser.n : '')));
    var sub = el('p', 'wg-sub', bonusBox ? '둘째 상자예요' : (WHY[draw.why] ? WHY[draw.why] + '이 왔어요' : dayOf(key) + ' 보낸 상자예요')); box.appendChild(sub);
    var gb = el('button', 'wg-gbox'); gb.type = 'button'; gb.setAttribute('aria-label', '상자 열기');
    gb.innerHTML = boxPics('눌러서 열기');
    box.appendChild(gb);
    var total = AZ.ITEMS.filter(AZ.isGiftItem).length;
    var bar = el('div', 'wg-bar'), bt = el('div', 't', '모은 선물'), cnt = el('span'), tr = el('div', 'wg-track'), fill = el('div', 'wg-fill');
    bt.appendChild(cnt); tr.appendChild(fill); bar.appendChild(bt); bar.appendChild(tr); box.appendChild(bar);
    function paintBar() { var have = total - AZ.giftLeft().length; cnt.textContent = have + ' / ' + total; fill.style.width = Math.round(have / total * 100) + '%'; }
    paintBar(); if (bonusBox) bar.hidden = true;
    if (ser) { var stop = el('button', 'wg-one', '그만 열기'); stop.type = 'button'; stop.style.cssText = 'display:block;margin:6px auto 0;min-height:44px'; stop.addEventListener('click', function () { if (!picked) close(); }); box.appendChild(stop); }
    var picked = null, RMO = false;
    try { RMO = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { RMO = false; }
    var src = srcOf(it, bn);
    var pre = new Image(); pre.src = src;   // 여는 동안 미리 받아 둠
    var preOk = null;   // 12/20 렉 — 큰 소품 그림을 연출 시작 순간에 풀면 툭 끊겨서, 상자를 누를 때 미리 풀어 둠
    function stage(n) { Array.prototype.forEach.call(gb.querySelectorAll('img.st'), function (im, k) { im.classList.toggle('on', k === n); }); }
    gb.addEventListener('click', function () {
      if (picked) return;
      picked = id; AZ.giftPick(key, id);
      gb.disabled = true; gb.classList.add('opening');
      try { preOk = pre.decode ? pre.decode().catch(function () {}) : null; } catch (e) { preOk = null; }
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) { /* 무시 */ }
      var T = RMO ? 0 : 1;
      setTimeout(function () { stage(1); }, 260 * T);   // 테이프가 들림
      // 12/19 가르시아 "박스 열면 박스는 사라져 · 이리저리 튀지 않게 · 열었을 때도 움직임 없애줘" — 테이프 → 활짝 그림만 바뀌고, 활짝 되는 순간 선물 창(상자)은 사라지고 소품이 그 자리에서 가운데로
      var bsub = bn ? (bn.kind === 'treat' ? josa(bn.name, '을', '를') + ' 받았어요 · 내 방에서 먹어요' : '오늘 하루 방에 ' + bn.name.replace(' 날리기', '') + (bn.id === 'petals' ? '이 날려요' : '이 떠올라요')) : '';
      paintBar(); paintSlots();
      var t0 = Date.now();
      setTimeout(function go() {
        if (preOk && Date.now() - t0 < 1000) { var p = preOk; preOk = null; p.then(go, go); return; }   // 그림이 다 풀릴 때까지(늦어도 1초)
        stage(2); var fr = gb.getBoundingClientRect(); fr = { left: fr.left + fr.width * .2, top: fr.top + fr.height * .1, width: fr.width * .6, height: fr.height * .6 };
        try { if (navigator.vibrate) navigator.vibrate([20, 60, 30]); } catch (e) { /* 무시 */ }
        back.style.transition = 'opacity .25s'; back.style.opacity = '0';
        // 화면 가득 획득 연출 — 닫으면 선물 창도 같이 닫힘(받은 소품은 이미 아지트 꾸미기에 들어가 있다)
        reveal([{ src: src, spr: bn ? '' : it.spr, name: it.name, rank: 0, sub: bn ? bsub : window.WalsonGift.toRoom ? '우리 방에 놓을게요' : '아지트 꾸미기에 넣어 뒀어요', isNew: !bn }],
          { title: bn ? '덤 선물!' : (WHY[draw.why] ? WHY[draw.why] + '!' : '산책 선물!'), done: next, from: fr, last: ser && pending().length ? '눌러서 다음 상자' : '' });
      }, 620 * T);
      if (window.WalsonTrack && WalsonTrack.send) try { WalsonTrack.send('walk_gift', { why: draw.why || 'none', bonus: bn ? 1 : 0 }); } catch (e) { /* 무시 */ }
    });
    var closed = false;
    function shut() { if (closed) return false; closed = true; back.remove(); document.removeEventListener('keydown', esc); drop(bk); paintSlots(); return true; }
    function close() { if (shut() && window.WalsonGift.onClose) window.WalsonGift.onClose(false, !!ser); }   // 둘째 칸 = 하나씩 이어 받음(아지트가 모두 방에 놓음)
    function next() { if (!ser || !pending().length) { close(); return; } if (shut() && !openOne({ k: ser.k + 1, n: ser.n }) && window.WalsonGift.onClose) window.WalsonGift.onClose(false, true); }
    function bk() { if (!picked) close(); }   // 여는 중엔 획득 연출이 받음
    function esc(e) { if (e.key === 'Escape') bk(); }
    document.addEventListener('keydown', esc);
    back.addEventListener('click', function (e) { if (e.target === back && picked) close(); });   // 고르기 전엔 바깥을 눌러도 닫히지 않게(실수로 놓치지 않게)
    document.body.appendChild(back); hold(bk); trap(box);
    return true;
  }

  // ── 획득 연출(12/16 가르시아 "아이템을 획득하는데 이펙트가 너무 없어") — 화면 가득 소품이 튀어나옴.
  // WalsonGift.reveal([{ src, name, sub }], { title, done }) — 모든 소품 같은 금빛 연출(12/16 가르시아 "귀함은 과장 — 가구 용품에 등급이 있는 건 아니잖아": 등급 색·표는 뺌).
  // 누르면 다음 소품, 다 보면 done. 동작 줄이기면 움직임 없이 한 장씩.
  var RV_C = [['#fff3c4', '#ffd27a', 'rgba(255,226,150,'], ['#d9e4ff', '#9db4ff', 'rgba(170,190,255,'], ['#fff0a8', '#f5b62a', 'rgba(255,205,80,']];
  var rvCss = false;
  function rvStyle() {
    if (!rvCss) {
      rvCss = true; var st = document.createElement('style');
      st.textContent =
        '.wg-rv{position:fixed;inset:0;z-index:4300;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(38,30,58,.93),rgba(8,6,16,.97));color:#fff;font-family:inherit;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:wgfade .3s ease both}' +
        '.wg-rv canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}' +
        '.wg-rv .rv-ray{position:absolute;left:50%;top:44%;width:170vmax;height:170vmax;transform:translate(-50%,-50%);pointer-events:none;opacity:.0;animation:rvspin 14s linear infinite,rvin .6s .15s ease forwards}' +
        '@keyframes rvspin{to{transform:translate(-50%,-50%) rotate(360deg)}}@keyframes rvin{to{opacity:1}}' +
        '.wg-rv .rv-glow{position:absolute;left:50%;top:44%;width:70vmin;height:70vmin;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;animation:wgfade .5s ease both}' +
        '' +
        '.wg-rv .rv-top{position:relative;font-size:15px;font-weight:800;letter-spacing:.06em;opacity:0;animation:rvup .5s .2s ease forwards;text-shadow:0 2px 8px rgba(0,0,0,.5)}' +
        '.wg-rv .rv-item{position:relative;width:min(56vw,250px);height:min(56vw,250px);margin:14px 0 6px;display:flex;align-items:center;justify-content:center;will-change:transform,opacity;animation:rvgrow .9s both}.wg-rv .rv-item.come{animation:rvcome .95s both}' +   // 12/20 가르시아 "갑자기 툭 튀어나오고 있어 — 조금씩 커지다가 줄어드는 게 맞는 것 같아": 작게 → 천천히 1.1배까지 → 1로(한 줄 움직임, 이어 붙인 두 번째 움직임 없음)
        '@keyframes rvgrow{0%{transform:scale(.45);opacity:0;animation-timing-function:cubic-bezier(.3,.6,.4,1)}15%{opacity:1}70%{transform:scale(1.1);animation-timing-function:ease-in-out}100%{transform:scale(1);opacity:1}}' +
        '@keyframes rvcome{0%{transform:translate(var(--fx),var(--fy)) scale(var(--fs));opacity:0;animation-timing-function:cubic-bezier(.3,.6,.4,1)}15%{opacity:1}70%{transform:translate(0,0) scale(1.1);animation-timing-function:ease-in-out}100%{transform:translate(0,0) scale(1);opacity:1}}' +   // 12/19 가르시아 "부르르 떠는 연출 없애라 · 좌우로 요동 칠 것도 없어 · 10퍼센트 확대되었다가 다시 줄어들게만" — 회전·튕김·둥실·좌우 흔들기 뺌
        '.wg-rv .rv-item img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))}' +
        '.wg-rv .rv-new{position:absolute;top:-4px;right:-10px;background:#ff5a6e;color:#fff;font-size:14px;font-weight:900;padding:4px 10px;border-radius:999px;border:2px solid #fff;transform:rotate(12deg);animation:rvstamp .3s 1.05s ease both;box-shadow:0 3px 8px rgba(0,0,0,.35)}' +
        '@keyframes rvstamp{from{opacity:0}to{opacity:1}}' +
        '.wg-rv .rv-rank{position:relative;font-size:14px;font-weight:900;padding:4px 12px;border-radius:999px;margin-bottom:6px;opacity:0;animation:rvup .45s .6s ease forwards}' +
        '.wg-rv .rv-name{position:relative;font-size:24px;font-weight:900;text-align:center;padding:0 24px;word-break:keep-all;opacity:0;animation:rvup .5s .5s ease forwards;text-shadow:0 2px 10px rgba(0,0,0,.6)}' +
        '.wg-rv .rv-sub{position:relative;font-size:15px;margin-top:8px;opacity:0;animation:rvup .5s .75s ease forwards;color:rgba(255,255,255,.85);text-align:center;padding:0 24px}' +
        '.wg-rv .rv-tap{position:absolute;bottom:calc(28px + env(safe-area-inset-bottom));font-size:14px;color:rgba(255,255,255,.65);opacity:0;animation:rvup .5s 1.4s ease forwards}' +
        '.wg-rv .rv-dots{position:absolute;top:calc(22px + env(safe-area-inset-top));display:flex;gap:6px}.wg-rv .rv-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3)}.wg-rv .rv-dots i.on{background:#fff}' +
        '@keyframes rvup{from{opacity:0}to{opacity:1}}' +
        '.wg-rv .rv-flash{position:absolute;inset:0;background:#fff;pointer-events:none;animation:rvflash .7s ease-out forwards}@keyframes rvflash{from{opacity:.95}to{opacity:0}}' +
        // 12/24 모두 열기 — 세 칸씩(둘·넷은 두 칸), 많으면 가운데 칸만 굴림(아래가 흐려져 더 있음을 보임) · 단추는 늘 아래
        '.wg-all{justify-content:flex-start;cursor:default;padding:calc(26px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box}' +
        '.wg-atop{flex:none;font-size:22px;font-weight:900;margin-bottom:12px;text-align:center}' +
        '.wg-agrid{flex:0 1 auto;min-height:0;margin:auto 0;width:min(440px,100%);overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 8px;padding:10px 2px}.wg-agrid.wg-more{-webkit-mask:linear-gradient(#000 calc(100% - 64px),transparent);mask:linear-gradient(#000 calc(100% - 64px),transparent)}.wg-agrid.two{grid-template-columns:repeat(2,minmax(0,1fr))}' +
        '.wg-acell{display:flex;flex-direction:column;align-items:center;text-align:center;animation:rvgrow .5s both}.wg-all.over .wg-acell{animation:none}' +
        '.wg-apic{width:100%;height:min(26vw,112px);display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(255,226,150,.34),rgba(255,226,150,0) 68%)}.two .wg-apic{height:min(38vw,170px)}' +
        '.wg-acell b{color:#fff}.wg-apic img{max-width:78%;max-height:92%;object-fit:contain}.wg-acell b{font-size:15px;font-weight:800;line-height:1.3;margin-top:6px;word-break:keep-all}.wg-acell small{font-size:13px;color:#ffe0a0;margin-top:2px;word-break:keep-all}' +
        '.wg-afoot{flex:none;display:flex;gap:10px;width:min(440px,100%);margin-top:14px;visibility:hidden}.wg-all.over .wg-afoot{visibility:visible;animation:rvup .3s ease both}' +
        '.wg-afoot button{flex:1;font:inherit;font-size:17px;font-weight:800;min-height:52px;border-radius:12px!important;cursor:pointer;box-shadow:none!important}' +
        '.wg-afoot .wg-ago,.wg-afoot .solo{background:#f2b52f!important;color:#2c2018!important;border:0!important}.wg-afoot .wg-ax:not(.solo){background:rgba(255,255,255,.1)!important;color:#fff!important;border:1px solid rgba(255,255,255,.35)!important}' +
        '@media (prefers-reduced-motion:reduce){.wg-rv *{animation:none!important;opacity:1!important}}';
      document.head.appendChild(st);
    }
  }
  function reveal(list, opt) {
    opt = opt || {}; list = (list || []).filter(Boolean); if (!list.length) { if (opt.done) opt.done(); return; }
    rvStyle();
    var RMO = false; try { RMO = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { RMO = false; }
    var ov = el('div', 'wg-rv'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-live', 'polite');
    var cv = null, ctx = null, parts = [], raf = 0, i = 0, busy = 0, dead = false;   // 12/20 렉 — 꽃가루(burst)를 12/19에 뺀 뒤로 화면 크기 그림판은 안 만듦
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    function burst(rk) {
      if (RMO) return;
      var c = RV_C[rk], n = 120, cx = innerWidth / 2, cy = innerHeight * 0.44;
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 10;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: 3 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
          col: [c[0], c[1], '#ffffff', rk ? c[1] : '#ffb3c1', '#ffe9a8'][k % 5], shape: k % 3, life: 1, dec: .006 + Math.random() * .008 });
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function tick() {
      raf = 0; if (dead) return;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(function (p) { return p.life > 0; });
      parts.forEach(function (p) {
        p.vx *= .985; p.vy = p.vy * .985 + .18; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.dec;
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col;
        if (p.shape === 0) ctx.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9);
        else if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.r * .6, 0, 7); ctx.fill(); }
        else { ctx.beginPath(); for (var q = 0; q < 8; q++) { var rr = q % 2 ? p.r * .4 : p.r * 1.1, aa = q * Math.PI / 4; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.fill(); }
        ctx.restore();
      });
      if (parts.length) raf = requestAnimationFrame(tick);
    }
    function show() {
      var it = list[i], rk = 2, c = RV_C[rk];   // 한 가지 금빛으로
      Array.prototype.slice.call(ov.children).forEach(function (x) { if (x !== cv) x.remove(); });
      ov.className = 'wg-rv';
      var glow = el('div', 'rv-glow'); glow.style.background = 'radial-gradient(circle,' + c[2] + '.75),' + c[2] + '0) 65%)';
      ov.appendChild(glow);   // 12/19 — 도는 빛줄기(rv-ray)·사방 꽃가루(burst) 뺌, 둘레 빛만
      if (list.length > 1) { var dots = el('div', 'rv-dots'); list.forEach(function (_, k) { var d = el('i'); if (k === i) d.className = 'on'; dots.appendChild(d); }); ov.appendChild(dots); }
      ov.appendChild(el('div', 'rv-top', opt.title || '새 소품 획득!'));
      var box = el('div', 'rv-item'), img = el('img'); img.alt = '';
      if (it.spr && window.WalsonGift.artOf) window.WalsonGift.artOf(it.spr, it.src, function (u) { img.src = u; }); else img.src = it.src;   // 12/22 글씨 판은 빈 그림이라 [아지트]가 글씨를 얹어 줌
      img.onerror = function () { img.remove(); };
      box.appendChild(img); if (it.isNew !== false) box.appendChild(el('span', 'rv-new', 'NEW'));
      ov.appendChild(box);
      if (opt.from && !RMO && i === 0) {   // 12/19 가르시아 "얌전히 가운데로 와서 10퍼센트 커졌다 작아지게" — 상자 자리에서 가운데로 미끄러져 온 뒤 한 번 톡
        var fr = opt.from, to = box.getBoundingClientRect();
        box.style.setProperty('--fx', Math.round(fr.left + fr.width / 2 - (to.left + to.width / 2)) + 'px'); box.style.setProperty('--fy', Math.round(fr.top + fr.height / 2 - (to.top + to.height / 2)) + 'px');
        box.style.setProperty('--fs', Math.max(.2, Math.min(.5, fr.width / to.width * .6)).toFixed(2)); box.className = 'rv-item come';
      }
      ov.setAttribute('aria-label', (opt.title || '새 소품') + ' ' + it.name); ov.appendChild(el('div', 'rv-name', it.name));
      if (it.sub) ov.appendChild(el('div', 'rv-sub', it.sub));
      ov.appendChild(el('div', 'rv-tap', i < list.length - 1 ? '눌러서 다음' : (opt.more ? '외 ' + opt.more + '개도 생겼어요 · ' : '') + (opt.last || '눌러서 닫기')));
      busy = Date.now() + (RMO ? 200 : 950);
      try { if (navigator.vibrate) navigator.vibrate([25, 50, 40]); } catch (e) { /* 무시 */ }
    }
    function next() {
      if (Date.now() < busy) return;
      i++; if (i < list.length) { show(); return; }
      dead = true; ov.style.transition = 'opacity .25s'; ov.style.opacity = '0';
      document.removeEventListener('keydown', key); drop(next);
      setTimeout(function () { ov.remove(); if (opt.done) opt.done(); }, 250);
    }
    function key(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } }
    ov.addEventListener('click', function (e) { e.stopPropagation(); next(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(ov); show(); hold(next); ov.setAttribute('role', 'dialog'); trap(ov);
  }
  window.WalsonGift = {
    mount: function (box) { if (box && slots.indexOf(box) < 0) slots.push(box); paintSlots(); },
    open: open, reveal: reveal, pending: function () { return pending().length; }, refresh: paintSlots, onClose: null, goEdit: null, tone: '', beforeGo: null
  };
})();
