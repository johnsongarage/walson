// 처음 한 번 손가락 안내(2026-11-29 가르시아 "4단계 그림으로 바꾸기 진행해" — 글자 줄이기 기획안 4단계).
// "바닥 톡 걸어가기"·"날짜를 누르면 …" 같은 조작 설명 글 대신, 누를 곳 위에서 손가락이 톡(또는 좌우로 끌기) 움직인다.
//   WalsonHand.show(target, { key, kind: 'tap'|'drag'|'pinch', at: [x비율, y비율], dx: 끌기 거리(px), delay: ms, loops: 번 })
//   - key마다 이 휴대폰에서 한 번만(localStorage walson_hand_<key>) — 화면을 한 번 만지거나 loops번 돌면 사라지고 다시 안 나온다.
//   - at은 target 안 자리(0~1, 기본 가운데). 손가락 끝이 그 자리를 가리킨다. 띄울 때 정해지는 자리면 함수로(null이면 안 띄움).
//   - 움직임 줄이기 설정이면 움직이지 않고 2.5초 보였다 사라진다.
//   - 글자는 없다 — 화면 읽기 프로그램용 설명은 target의 aria-label에 둔다.
//   - pinch(12/12 가르시아 "줌인을 했을 때 박혀 있는 사진들을 볼 수 있다고 알려주는"): 손가락 끝 두 점이 대각선으로 벌어지고 그 사이에 작은 사진 조각 셋이 겹쳐 떠오른다.
//   WalsonHand.seen(key) → 이미 보여 줬는지 · WalsonHand.hide() → 지금 손가락 치우기
(function () {
  'use strict';
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CSS = '.wh-hand{position:absolute;z-index:3000;width:34px;height:42px;pointer-events:none;opacity:0;transition:opacity .25s}' +
    '.wh-hand.on{opacity:1}' +
    '.wh-hand svg{position:absolute;left:0;top:0;width:34px;height:42px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}' +
    '.wh-ring{position:absolute;left:3px;top:-12px;width:24px;height:24px;border-radius:50%;border:2.5px solid rgba(255,255,255,.95);box-shadow:0 0 0 1.5px rgba(58,46,46,.45);opacity:0}' +
    '.wh-tap svg{animation:whPress 1.5s ease-in-out infinite}' +
    '.wh-tap .wh-ring{animation:whRing 1.5s ease-out infinite}' +
    '.wh-drag{animation:whDrag 2.4s ease-in-out infinite}' +
    '@keyframes whPress{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(3px) scale(.94)}55%{transform:translateY(0) scale(1)}}' +
    '@keyframes whRing{0%,30%{opacity:0;transform:scale(.5)}40%{opacity:1}100%{opacity:0;transform:scale(1.7)}}' +
    '@keyframes whDrag{0%,10%{transform:translateX(calc(var(--dx) * -.5))}50%,60%{transform:translateX(calc(var(--dx) * .5))}100%{transform:translateX(calc(var(--dx) * -.5))}}' +
    '.wh-pinch{width:120px;height:120px;margin:-60px 0 0 -46px}' +
    '.wh-pinch .wh-dot{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 0 0 2px rgba(58,46,46,.55),0 2px 4px rgba(0,0,0,.3);animation:whPinA 2.4s ease-in-out infinite}' +
    '.wh-pinch .wh-dot.b{animation-name:whPinB}' +
    '.wh-pinch .wh-pic{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px;border-radius:4px;background:#fffaf0;box-shadow:0 1px 3px rgba(0,0,0,.35);opacity:0;animation:whPic 2.4s ease-out infinite}' +
    '.wh-pinch .wh-pic i{position:absolute;inset:3px;border-radius:2px;background:linear-gradient(160deg,#9fc7e8 0 52%,#7fb36a 52%)}' +
    '.wh-pinch .wh-pic:nth-child(4){--r:-12deg;--x:-9px;--y:3px}.wh-pinch .wh-pic:nth-child(5){--r:10deg;--x:9px;--y:-2px}.wh-pinch .wh-pic:nth-child(6){--r:0deg;--x:0px;--y:-1px}' +
    '.wh-still *{animation:none !important}.wh-still .wh-pic{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r))}.wh-still .wh-dot{transform:translate(-30px,30px)}.wh-still .wh-dot.b{transform:translate(30px,-30px)}' +
    '@keyframes whPinA{0%,15%{transform:translate(-6px,6px)}55%,75%{transform:translate(-34px,34px)}100%{transform:translate(-6px,6px)}}' +
    '@keyframes whPinB{0%,15%{transform:translate(6px,-6px)}55%,75%{transform:translate(34px,-34px)}100%{transform:translate(6px,-6px)}}' +
    '@keyframes whPic{0%,30%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.3)}60%,80%{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}}';
  // 검지를 세운 손 — 손가락 끝이 (14, 1)
  var SVG = '<svg viewBox="0 0 34 42" aria-hidden="true"><path d="M11 5a3 3 0 0 1 6 0v14l1.2-.5a3 3 0 0 1 3.6 1.2l.6-.3a3 3 0 0 1 4 1.6l.5-.2a3 3 0 0 1 4 2.6V31c0 5.5-4.5 10-10 10h-3.6c-3.2 0-6.2-1.6-8-4.3L3.4 29a3 3 0 0 1 4.7-3.8L11 28V5z" ' +
    'fill="#fff" stroke="#3a2e2e" stroke-width="2" stroke-linejoin="round"/></svg>';
  var cur = null, timer = 0, pendTimer = 0, pendKey = '';
  function key(k) { return 'walson_hand_' + k; }
  function seen(k) { try { return localStorage.getItem(key(k)) === '1'; } catch (e) { return true; } }   // 저장 못 하면 매번 뜨지 않게 본 걸로
  function mark(k) { try { localStorage.setItem(key(k), '1'); } catch (e) { /* 그대로 */ } }
  function hide() {
    if (!cur) return;
    var el = cur; cur = null; clearTimeout(timer);
    document.removeEventListener('pointerdown', hide, true);
    el.classList.remove('on'); setTimeout(function () { el.remove(); }, 260);
  }
  function show(target, o) {
    o = o || {};
    if (!target || !o.key || seen(o.key)) return false;
    if (pendKey === o.key) return true;   // 같은 안내가 이미 기다리는 중 — 화면이 여러 번 다시 그려져도 하나만
    clearTimeout(pendTimer); pendKey = o.key;   // 다른 안내가 기다리던 중이면 새것으로 바꿈(한 번에 하나)
    if (!document.getElementById('wh-css')) { var st = document.createElement('style'); st.id = 'wh-css'; st.textContent = CSS; document.head.appendChild(st); }
    hide();
    pendTimer = setTimeout(function () {
      pendKey = '';
      if (!target.isConnected) return;
      if (window.WalsonQueue && WalsonQueue.covered && WalsonQueue.covered()) return;   // [아지트] 창이 떠 있으면 그 위로 안 띄우고 다음 기회에(12/25)
      var rc = target.getBoundingClientRect();
      if (rc.width < 4 || rc.height < 4) return;   // 안 보이는 칸이면 다음 기회에
      var at = typeof o.at === 'function' ? o.at() : o.at || [0.5, 0.5]; if (!at) return;   // 함수면 띄우는 순간의 자리(없으면 다음 기회에)
      var x = rc.left + window.scrollX + rc.width * at[0], y = rc.top + window.scrollY + rc.height * at[1];
      var el = document.createElement('div');
      el.className = 'wh-hand ' + (o.kind === 'pinch' ? 'wh-pinch' + (REDUCE ? ' wh-still' : '') : REDUCE ? '' : o.kind === 'drag' ? 'wh-drag' : 'wh-tap');
      el.style.left = (x - 14) + 'px'; el.style.top = (y - 1) + 'px';
      if (o.kind === 'drag') el.style.setProperty('--dx', (o.dx || Math.min(140, rc.width * 0.4)) + 'px');
      el.innerHTML = o.kind === 'pinch' ? '<i class="wh-dot"></i><i class="wh-dot b"></i><span></span><b class="wh-pic"><i></i></b><b class="wh-pic"><i></i></b><b class="wh-pic"><i></i></b>'
        : (o.kind === 'drag' ? '' : '<i class="wh-ring"></i>') + SVG;
      document.body.appendChild(el);
      requestAnimationFrame(function () { el.classList.add('on'); });
      cur = el; mark(o.key);
      document.addEventListener('pointerdown', hide, true);   // 화면을 만지면 바로 치움(누른 것은 그대로 전해짐)
      var life = REDUCE ? 2500 : (o.loops || 3) * (o.kind === 'tap' || !o.kind ? 1500 : 2400);
      timer = setTimeout(hide, life);
    }, o.delay == null ? 600 : o.delay);
    return true;
  }
  window.WalsonHand = { show: show, hide: hide, seen: seen };
})();
