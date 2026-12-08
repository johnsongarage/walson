// 산책 중에 앱을 오래 닫았다 다시 열었을 때 묻는 판(12/08 가르시아 "산책 하기 누르고 앱 끄고 나가서 1시간 뒤에 돌아오면 기록이 안 된다" → "그렇게 고치고 배포해").
// 웹앱은 닫혀 있는 동안 아무것도 모른다 — 앱을 끄고 걸은 사람과 끝내기를 깜빡하고 앉아 있던 사람을 가를 수 없으니 정하지 않고 묻는다.
// 길 기록(walk.html · walk-engine.js)과 시간만 재기(go.html)가 같이 쓴다. 전역 window.WalsonWalkReturn.
//   WalsonWalkReturn.AWAY_MS                     → 이만큼 넘게 닫혀 있었으면 묻는다(1시간)
//   WalsonWalkReturn.ask({ startedAt, awayAt, onKeep, onEnd(분), onDrop })
//     startedAt: 출발 시각 · awayAt: 앱이 마지막으로 살아 있던 시각(닫히거나 숨겨진 때)
//     onKeep: 계속 걸어요 · onEnd(분): 그 분만큼 걸은 걸로 끝냄 · onDrop: 기록 안 함
// 3시간(LONG_MS)이 넘었으면 '계속 걸어요'·'지금 끝낼게요' 없이 걸은 시간만 고르게 한다(시간만 재기 끝내기의 3시간 기준과 같게).
(function () {
  'use strict';
  var AWAY_MS = 60 * 60 * 1000, LONG_MS = 3 * 60 * 60 * 1000;
  var CHOICES = [10, 20, 30, 45, 60, 90, 120];
  var CSS = '.wr-back{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px}' +
    '.wr-card{width:100%;max-width:420px;background:var(--panel,#fff);color:var(--ink,#222);border-radius:20px;padding:22px 20px 18px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-family:Pretendard,system-ui,sans-serif;margin-bottom:env(safe-area-inset-bottom)}' +
    '.wr-card h2{margin:0 0 6px;font-size:20px;font-weight:900}' +
    '.wr-card .wr-lead{margin:0 0 16px;font-size:16px;color:var(--ink-soft,#555);line-height:1.5}' +
    '.wr-card .wr-btn{display:block;width:100%;margin:0 0 8px;padding:14px;border-radius:14px;font:800 16px Pretendard,system-ui,sans-serif;cursor:pointer;border:1.5px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit}' +
    '.wr-card .wr-main{border:0;background:var(--accent,#f2b431);color:var(--accent-ink,#2a2116)}' +
    '.wr-card .wr-chips{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 12px}' +
    '.wr-card .wr-chips button{flex:1 0 28%;padding:12px 4px;border-radius:12px;border:1.5px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit;font:800 16px Pretendard,system-ui,sans-serif;cursor:pointer}' +
    '.wr-card .wr-drop{display:block;margin:8px auto 0;border:0;background:none;color:var(--ink-soft,#666);font:600 14px Pretendard,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:6px}';

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function hm(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h ? h + '시간' + (m ? ' ' + m + '분' : '') : m + '분';
  }
  function style() {
    if (document.getElementById('wr-css')) return;
    var s = document.createElement('style'); s.id = 'wr-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var open = null;
  function ask(o) {
    if (open) return;
    style();
    var now = Date.now(), start = Number(o.startedAt) || now;
    var total = Math.max(1, Math.round((now - start) / 60000));
    var awayMin = Math.round((Math.min(now, Number(o.awayAt) || start) - start) / 60000);
    var long = now - start > LONG_MS;
    var back = el('div', 'wr-back'), card = el('div', 'wr-card');
    back.setAttribute('role', 'dialog'); back.setAttribute('aria-label', '산책 중이었나요?');
    var d = new Date(start);
    card.appendChild(el('h2', null, long ? '얼마나 걸었어요?' : '산책 중이었나요?'));
    card.appendChild(el('p', 'wr-lead', d.getHours() + '시 ' + pad2(d.getMinutes()) + '분 출발 · ' + hm(total) + ' 지났어요'));
    function done(fn, arg) { close(); if (fn) fn(arg); }
    var chips = el('div', 'wr-chips');
    function fillChips() {
      chips.innerHTML = '';
      var list = CHOICES.filter(function (c) { return c < total; });
      // 앱을 닫은 때까지(그 뒤로 정말 안 걸었으면) — 1분 넘을 때만, 고르는 칸과 겹치지 않으면
      if (awayMin >= 1 && awayMin < total && list.indexOf(awayMin) < 0) list.push(awayMin);
      list.sort(function (a, b) { return a - b; }).forEach(function (c) {
        var b = el('button', null, hm(c)); b.type = 'button';
        if (c === awayMin) b.title = '앱을 닫은 때까지';
        b.addEventListener('click', function () { done(o.onEnd, c); });
        chips.appendChild(b);
      });
    }
    if (!long) {
      var keep = el('button', 'wr-btn wr-main', '계속 걸어요'); keep.type = 'button';
      keep.addEventListener('click', function () { done(o.onKeep); });
      var end = el('button', 'wr-btn', '지금 끝낼게요 · ' + hm(total)); end.type = 'button';
      end.addEventListener('click', function () { done(o.onEnd, total); });
      var earlier = el('button', 'wr-btn', '더 일찍 끝났어요'); earlier.type = 'button';
      earlier.addEventListener('click', function () { earlier.replaceWith(chips); fillChips(); });
      card.appendChild(keep); card.appendChild(end); card.appendChild(earlier);
    } else {
      fillChips(); card.appendChild(chips);
      var all = el('button', 'wr-btn', '정말 ' + hm(total) + ' 걸었어요'); all.type = 'button';
      all.addEventListener('click', function () { done(o.onEnd, total); });
      card.appendChild(all);
    }
    var drop = el('button', 'wr-drop', '기록 안 할래요'); drop.type = 'button';
    drop.addEventListener('click', function () { if (confirm('이 산책을 기록하지 않고 지울까요?')) done(o.onDrop); });
    card.appendChild(drop);
    back.appendChild(card);
    document.body.appendChild(back);
    open = back;
  }
  function close() { if (open) { open.remove(); open = null; } }
  function isOpen() { return !!open; }

  window.WalsonWalkReturn = { AWAY_MS: AWAY_MS, LONG_MS: LONG_MS, ask: ask, close: close, isOpen: isOpen };
})();
