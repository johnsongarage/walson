// 산책 선물(2026-11-29 가르시아 "둘 다 진행해서 배포" — 시안 walk-gift-sian.html → 앱에). 잰 산책 한 번마다 카드 세 장 중 하나를 골라
// 산책 횟수 소품을 받는다(규칙은 reward-rules.js WALK_REWARDS.gift · 셈은 azit-room.js giftPending·giftDeal·giftPick).
// WalsonGift.mount(칸) — 안 연 선물이 있으면 그 칸에 [선물 열기] 한 줄. WalsonGift.open() — 카드 고르기 창.
// azit-room.js(window.WalsonAzit)를 먼저 불러야 한다. 진짜 산책 기록은 바꾸지 않고, 받은 것만 petwalk_gift_v1에.
(function () {
  var AZ = window.WalsonAzit;
  if (!AZ || !AZ.giftPending) return;
  var PAW = '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="42" rx="15" ry="12"/><ellipse cx="14" cy="26" rx="6.5" ry="8"/><ellipse cx="26" cy="16" rx="6.5" ry="8.5"/><ellipse cx="38" cy="16" rx="6.5" ry="8.5"/><ellipse cx="50" cy="26" rx="6.5" ry="8"/></svg>';
  var css = document.createElement('style');
  css.textContent =
    '.wg-row{display:flex;align-items:center;gap:10px;width:100%;font:inherit;font-size:16px;font-weight:800;text-align:left;cursor:pointer;margin:0 0 12px;padding:12px 14px;' +
    'border:2px solid var(--accent);border-radius:16px;background:var(--panel);color:var(--ink);box-shadow:3px 3px 0 var(--accent)}' +
    '.wg-row .wg-ic{flex:none;width:34px;height:34px;border-radius:9px;background:var(--accent);color:var(--hl-ink,#fff);display:flex;align-items:center;justify-content:center}' +
    '.wg-row .wg-ic svg{width:20px;fill:currentColor}.wg-row small{display:block;font-size:14px;font-weight:600;color:var(--ink-soft)}.wg-row .wg-go{margin-left:auto;font-size:20px}' +
    '.wg-back{position:fixed;inset:0;z-index:4100;background:rgba(20,14,18,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.wg-box{width:min(460px,100%);background:var(--bg);color:var(--ink);border:3px solid var(--line,var(--ink));box-shadow:5px 5px 0 var(--line,var(--ink));padding:16px 14px 14px;max-height:100%;overflow:auto}' +
    '.wg-box h2{margin:0 0 4px;text-align:center;font-size:22px;font-weight:900}.wg-sub{text-align:center;font-size:16px;color:var(--ink-soft);margin:0 0 14px;min-height:20px}' +
    '.wg-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;perspective:900px}' +
    '.wg-card{position:relative;aspect-ratio:3/4.2;cursor:pointer;border:0;padding:0;background:none;font:inherit;color:inherit;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,1.4,.5,1)}' +
    '.wg-card.idle{animation:wgbob 2.4s ease-in-out infinite}.wg-card.idle:nth-child(2){animation-delay:.3s}.wg-card.idle:nth-child(3){animation-delay:.6s}' +
    '@keyframes wgbob{50%{transform:translateY(-5px)}}.wg-card.flip{transform:rotateY(180deg);animation:none}.wg-card.flip.pick{transform:rotateY(180deg) scale(1.06)}.wg-card.flip.other .wg-f{opacity:.55}' +
    '.wg-f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid var(--line,var(--ink));box-shadow:3px 3px 0 var(--line,var(--ink));display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}' +
    '.wg-back-f{background:var(--accent);color:var(--hl-ink,#fff);background-image:radial-gradient(rgba(255,255,255,.22) 2px,transparent 2.5px);background-size:16px 16px}.wg-back-f svg{width:46%;fill:currentColor}.wg-back-f b{font-size:12px;letter-spacing:.12em;margin-top:8px}' +
    '.wg-front{background:var(--panel);transform:rotateY(180deg);padding:8px 5px}.wg-front img{width:86%;height:58%;object-fit:contain}.wg-front .nm{font-size:14px;font-weight:800;text-align:center;line-height:1.3;margin-top:4px;word-break:keep-all}' +
    '.wg-front .tg{font-size:13px;color:var(--ink-soft);margin-top:2px}.wg-card.pick .wg-front{border-color:var(--accent);box-shadow:3px 3px 0 var(--accent)}.wg-card.pick .tg{color:var(--accent);font-weight:800}' +
    '.wg-bar{margin:16px 0 4px}.wg-bar .t{display:flex;justify-content:space-between;font-size:14px;font-weight:800;margin-bottom:5px}.wg-bar .t span{color:var(--ink-soft)}' +
    '.wg-track{height:12px;background:var(--panel);border:2px solid var(--line,var(--ink))}.wg-fill{height:100%;background:var(--accent);transition:width .8s}' +
    '.wg-btns{display:flex;flex-direction:column;gap:8px;margin-top:14px}.wg-btns[hidden]{display:none}.wg-btn{font:inherit;font-weight:900;font-size:17px;padding:13px;border:2px solid var(--line,var(--ink));box-shadow:3px 3px 0 var(--line,var(--ink));background:var(--accent);color:var(--hl-ink,#fff);cursor:pointer;text-align:center;text-decoration:none}' +
    '.wg-btn.soft{background:var(--panel);color:var(--ink);font-size:16px}' +
    // 밤 톤(12/02 가르시아 "산책 기록 화면 위에 선물 고르는 화면도 — 같은 톤") — 하늘 화면 기록 판(walk-edit.js)과 같은 남색 투명. WalsonGift.tone = 'night'
    '.wg-back.night{background:rgba(4,5,22,.35)}' +
    '.night .wg-box{background:rgba(12,14,40,.62);-webkit-backdrop-filter:blur(16px) saturate(1.2);backdrop-filter:blur(16px) saturate(1.2);color:#f1eeff;border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 40px rgba(0,0,0,.35);border-radius:22px;padding:18px 14px 14px;font-family:Pretendard,system-ui,sans-serif}' +
    '.night .wg-box h2{font-family:Hahmlet,Pretendard,serif;font-weight:800;color:#fff3dc}.night .wg-sub,.night .wg-bar .t span{color:rgba(230,224,255,.75)}' +
    '.night .wg-f{border:1px solid rgba(255,211,138,.45);box-shadow:none;border-radius:14px}' +
    '.night .wg-back-f{background:linear-gradient(160deg,#2c2f72,#15173f);color:#ffd38a;background-image:radial-gradient(rgba(255,211,138,.16) 1.5px,transparent 2px),linear-gradient(160deg,#2c2f72,#15173f);background-size:14px 14px,auto}' +
    '.night .wg-front{background:#fbf5e8;color:#2b2140}.night .wg-front .tg{color:#6b5f7a}' +
    '.night .wg-card.pick .wg-front{border-color:#ffd38a;box-shadow:0 0 18px rgba(255,211,138,.55)}.night .wg-card.pick .tg{color:#9a6a12}' +
    '.night .wg-track{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:6px;overflow:hidden}.night .wg-fill{background:#ffd38a}' +
    '.night .wg-btn{background:#ffe7a8;color:#2b2140;border:0;box-shadow:none;border-radius:14px}.night .wg-btn.soft{background:rgba(255,255,255,.06);color:#f1eeff;border:1px solid rgba(255,255,255,.16)}' +
    '@media (prefers-reduced-motion:reduce){.wg-card{transition:none}.wg-card.idle{animation:none}}';
  document.head.appendChild(css);
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function josa(w, a, b) { var c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); }
  function pending() { try { return AZ.giftPending(); } catch (e) { return []; } }
  var slots = [];
  function paintSlots() {
    var n = pending().length;
    slots.forEach(function (box) {
      box.innerHTML = ''; box.hidden = !n; if (!n) return;
      var b = el('button', 'wg-row'); b.type = 'button';
      b.innerHTML = '<span class="wg-ic">' + PAW + '</span>';
      var t = el('span', '', '선물 도착' + (n > 1 ? ' · ' + n + '개' : ''));   // 12/02 가르시아 "산책 끝나고 글씨가 너무 많아" — 한 줄만(설명 줄 뺌)
      b.appendChild(t); b.appendChild(el('span', 'wg-go', '›'));
      b.addEventListener('click', open);
      box.appendChild(b);
    });
  }
  function open() {
    var keys = pending(); if (!keys.length) return;
    var key = keys[0], hand = AZ.giftDeal(key);
    if (!hand.length) return;
    var back = el('div', 'wg-back' + (window.WalsonGift.tone === 'night' ? ' night' : '')), box = el('div', 'wg-box'); back.appendChild(box);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '산책 선물');
    box.appendChild(el('h2', '', '산책 선물'));
    var sub = el('p', 'wg-sub', '한 장 골라요'); box.appendChild(sub);
    var cards = el('div', 'wg-cards'); box.appendChild(cards);
    var total = AZ.ITEMS.filter(AZ.isGiftItem).length;
    var bar = el('div', 'wg-bar'), bt = el('div', 't', '모은 선물'), cnt = el('span'), tr = el('div', 'wg-track'), fill = el('div', 'wg-fill');
    bt.appendChild(cnt); tr.appendChild(fill); bar.appendChild(bt); bar.appendChild(tr); box.appendChild(bar);
    function paintBar() { var have = total - AZ.giftLeft().length; cnt.textContent = have + ' / ' + total; fill.style.width = Math.round(have / total * 100) + '%'; }
    paintBar();
    var btns = el('div', 'wg-btns'); btns.hidden = true; box.appendChild(btns);
    var picked = null;
    hand.forEach(function (id, k) {
      var it = AZ.byId(AZ.ITEMS, id), c = el('button', 'wg-card idle'); c.type = 'button';
      c.setAttribute('aria-label', (k + 1) + '번째 카드');
      c.innerHTML = '<div class="wg-f wg-back-f">' + PAW + '<b>WALSON</b></div><div class="wg-f wg-front"><img alt=""><div class="nm"></div><div class="tg"></div></div>';
      var img = c.querySelector('img'); img.src = 'icons/azit-hd/' + it.spr + '.webp?v=1';
      img.onerror = function () { img.onerror = null; img.src = 'icons/azit-room/' + it.spr + '.png'; img.style.imageRendering = 'pixelated'; };
      c.querySelector('.nm').textContent = it.name;
      c.addEventListener('click', function () {
        if (picked) return;
        picked = id; AZ.giftPick(key, id);
        try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) { /* 무시 */ }
        Array.prototype.forEach.call(cards.children, function (x) { x.classList.remove('idle'); x.disabled = true; });
        c.classList.add('flip', 'pick'); c.querySelector('.tg').textContent = '받았어요';
        setTimeout(function () {
          Array.prototype.forEach.call(cards.children, function (x) { if (x !== c) { x.classList.add('flip', 'other'); x.querySelector('.tg').textContent = '다음에 또'; x.setAttribute('aria-label', x.querySelector('.nm').textContent); } });
        }, 600);
        sub.textContent = josa(it.name, '을', '를') + ' 받았어요';
        paintBar(); paintSlots();
        btns.innerHTML = '';
        var go = el('a', 'wg-btn', '아지트에 놓기'); go.href = 'azit.html?place=' + encodeURIComponent(id);
        go.addEventListener('click', function (e) { var bg = window.WalsonGift.beforeGo; if (bg && bg() === false) e.preventDefault(); });   // 하늘 기록 판 — 적던 답을 먼저 저장
        btns.appendChild(go);
        if (pending().length) { var more = el('button', 'wg-btn soft', '선물 하나 더 열기'); more.type = 'button'; more.addEventListener('click', function () { close(); open(); }); btns.appendChild(more); }
        var cl = el('button', 'wg-btn soft', '닫기'); cl.type = 'button'; cl.addEventListener('click', close); btns.appendChild(cl);
        btns.hidden = false;
        if (window.WalsonTrack && WalsonTrack.send) try { WalsonTrack.send('walk_gift'); } catch (e) { /* 무시 */ }
      });
      cards.appendChild(c);
    });
    function close() { back.remove(); document.removeEventListener('keydown', esc); paintSlots(); if (window.WalsonGift.onClose) window.WalsonGift.onClose(); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    back.addEventListener('click', function (e) { if (e.target === back && picked) close(); });   // 고르기 전엔 바깥을 눌러도 닫히지 않게(실수로 놓치지 않게)
    document.body.appendChild(back);
  }
  window.WalsonGift = {
    mount: function (box) { if (box && slots.indexOf(box) < 0) slots.push(box); paintSlots(); },
    open: open, pending: function () { return pending().length; }, refresh: paintSlots, onClose: null, tone: '', beforeGo: null
  };
})();
