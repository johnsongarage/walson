// 산책 중에 앱을 오래 닫았다 다시 열었을 때 묻는 판(12/08 가르시아 "산책 하기 누르고 앱 끄고 나가서 1시간 뒤에 돌아오면 기록이 안 된다" → "그렇게 고치고 배포해").
// 웹앱은 닫혀 있는 동안 아무것도 모른다 — 앱을 끄고 걸은 사람과 끝내기를 깜빡하고 앉아 있던 사람을 가를 수 없으니 정하지 않고 묻는다.
// 길 기록(walk.html · walk-engine.js)과 시간만 재기(go.html)가 같이 쓴다. 전역 window.WalsonWalkReturn.
//   WalsonWalkReturn.AWAY_MS                     → 이만큼 넘게 닫혀 있었으면 묻는다(1시간)
//   WalsonWalkReturn.ask({ startedAt, awayAt, onKeep, onEnd(분), onDrop, total, title, canKeep })
//     total: 걸은 분(멈춘 시간 뺀 것, 없으면 지난 시간) · title: 제목 · canKeep: 3시간이 넘어도 '계속 걸을래요'(끝내기를 직접 누른 때 — 12/28)
//     startedAt: 출발 시각 · awayAt: 앱이 마지막으로 살아 있던 시각(닫히거나 숨겨진 때)
//     onKeep: 계속 걸어요 · onEnd(분): 그 분만큼 걸은 걸로 끝냄 · onDrop: 기록 안 함
// 3시간(LONG_MS)이 넘었으면 '계속 걸어요'·'지금 끝낼게요' 없이 걸은 시간만 고르게 한다(시간만 재기 끝내기의 3시간 기준과 같게).
(function () {
  'use strict';
  var AWAY_MS = 60 * 60 * 1000, LONG_MS = 3 * 60 * 60 * 1000;
  var AWAY_SHOW = 5;   // 이보다 짧으면(켜자마자 닫음) 닫은 때를 앞세우지 않음 — 앱을 끄고 걸은 사람
  var CHOICES = [10, 20, 30, 45, 60, 90, 120], LONG_CHOICES = [10, 20, 30, 45, 60];
  var CSS = '.wr-back{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px}' +
    '.wr-card{width:100%;max-width:420px;background:var(--panel,#fff);color:var(--ink,#222);border-radius:20px;padding:22px 20px 18px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-family:WalsonSans,system-ui,sans-serif;margin-bottom:env(safe-area-inset-bottom);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;overflow-y:auto}' +
    '.wr-card h2{margin:0 0 6px;font-size:20px;font-weight:900}' +
    '.wr-card .wr-lead{margin:0 0 16px;font-size:16px;color:var(--ink-soft,#555);line-height:1.5}' +
    '.wr-card .wr-btn{display:block;width:100%;margin:0 0 8px;padding:14px;border-radius:14px;font:800 16px WalsonSans,system-ui,sans-serif;cursor:pointer;border:1.5px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit}' +
    '.wr-card .wr-main{border:0;background:var(--accent,#3a2a1c);color:#fff}' +
    '.wr-card .wr-chips{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 12px}' +
    '.wr-card .wr-chips button{flex:1 0 28%;padding:12px 4px;border-radius:12px;border:1.5px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit;font:800 16px WalsonSans,system-ui,sans-serif;cursor:pointer}' +
    '.wr-foot{display:flex;justify-content:center;gap:12px}.wr-card .wr-foot .wr-drop{margin:0}' +
    '.wr-say{flex-basis:100%;margin:0;font-size:14px;color:#a5341f}.wr-say:empty{display:none}.wr-card .wr-own{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;font-size:16px}.wr-card .wr-own input{flex:1;min-width:0;height:48px;box-sizing:border-box;padding:0 12px;border-radius:12px;text-align:center;border:1.5px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit;font:700 16px WalsonSans,system-ui,sans-serif}.wr-card .wr-own button{height:48px;padding:0 14px;border-radius:12px;border:1.5px solid var(--line,rgba(0,0,0,.15));background:transparent;color:inherit;font:800 15px WalsonSans,system-ui,sans-serif;cursor:pointer}' +
    '.wr-card .wr-drop{display:block;margin:8px auto 0;border:0;background:none;color:var(--ink-soft,#666);font:600 14px WalsonSans,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:6px 12px;min-height:44px}';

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
    var total = Math.max(1, Math.round(o.total || (now - start) / 60000));
    var awayMin = Math.round((Math.min(now, Number(o.awayAt) || start) - start) / 60000);
    var long = now - start > LONG_MS;
    var back = el('div', 'wr-back'), card = el('div', 'wr-card');
    back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', o.title || (long ? '얼마나 걸었어요?' : '산책 중이었나요?'));
    var d = new Date(start);
    card.appendChild(el('h2', null, o.title || (long ? '얼마나 걸었어요?' : '산책 중이었나요?')));
    card.appendChild(el('p', 'wr-lead', d.getHours() + '시 ' + pad2(d.getMinutes()) + '분 출발 · ' + hm(total) + ' 지났어요'));
    function done(fn, arg) { close(); if (fn) fn(arg); }
    var chips = el('div', 'wr-chips');
    var byAway = long && awayMin >= AWAY_SHOW && awayMin < total;
    function fillChips() {
      chips.innerHTML = '';
      var list = (long ? LONG_CHOICES : CHOICES).filter(function (c) { return c < total; });
      // 앱을 닫은 때까지(그 뒤로 정말 안 걸었으면) — 5분은 넘을 때만, 고르는 칸과 겹치지 않으면
      if (!byAway && awayMin >= AWAY_SHOW && awayMin < total && list.indexOf(awayMin) < 0) list.push(awayMin);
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
      // 12/22 가르시아 "그렇다고 답했어 — 이 흐름이 맞나": 앱을 닫은 때까지를 맨 위 큰 단추로, '정말 ○시간'은 작은 글씨로(무심코 누르지 않게)
      if (byAway) {
        var shut = el('button', 'wr-btn wr-main', '앱을 닫은 때까지 · ' + hm(awayMin)); shut.type = 'button';
        shut.addEventListener('click', function () { done(o.onEnd, awayMin); });
        card.appendChild(shut);
      }
      // 12/28 가르시아 "이거 좀 더 줄여볼 수 있어?" — 고르는 칸 여섯(마지막은 직접 적기: 누르면 그 자리에 적는 칸)과 맨 아래 한 줄만.
      //   안내 글과 '정말 ○시간 걸었어요'는 뺌(직접 적기에 지난 시간까지 적을 수 있음)
      fillChips(); card.appendChild(chips);
      var ownBtn = el('button', null, '직접 적기'); ownBtn.type = 'button'; chips.appendChild(ownBtn);
      ownBtn.addEventListener('click', function () {
        // 12/28 가르시아 "시간 분 따로 적게 할까?" — 90분을 셈하지 않게 두 칸으로
        var form = el('form', 'wr-own'), hh = box('시간'), mm = box('분'), ok = el('button', null, '끝내기'), say = el('p', 'wr-say');
        function box(unit) {
          var i = el('input'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = unit === '분' ? 3 : 2; i.placeholder = '0'; i.setAttribute('aria-label', '걸은 시간 — ' + unit);
          i.addEventListener('input', function () { i.value = i.value.replace(/\D/g, ''); say.textContent = ''; });
          form.appendChild(i); form.appendChild(el('span', null, unit)); return i;
        }
        say.setAttribute('role', 'status'); form.appendChild(ok); form.appendChild(say);
        form.addEventListener('submit', function (e) {
          e.preventDefault(); var v = (Number(hh.value) || 0) * 60 + (Number(mm.value) || 0);
          if (v >= 1 && v <= total) { done(o.onEnd, v); return; }
          say.textContent = v ? hm(total) + '까지 적을 수 있어요' : '걸은 시간을 적어 주세요';
        });
        chips.replaceWith(form); hh.focus();
      });
    }
    var drop = el('button', 'wr-drop', '기록 안 할래요'); drop.type = 'button';
    drop.addEventListener('click', function () { WalkScreen.ask({ title: '이 산책을 기록하지 않을까요?', body: '걸은 시간과 별이 남지 않아요.', no: '다시 고르기', yes: '기록하지 않기', onYes: function () { done(o.onDrop); } }); });
    var foot = el('div', 'wr-foot');
    if (long && o.canKeep) {
      var more = el('button', 'wr-drop', '아직 걷는 중이에요'); more.type = 'button';
      more.addEventListener('click', function () { done(o.onKeep); });
      foot.appendChild(more);
    }
    foot.appendChild(drop); card.appendChild(foot);
    back.appendChild(card);
    document.body.appendChild(back);
    open = back; card.tabIndex = -1; card.style.outline = 'none'; card.focus({ preventScroll: true });
  }
  function close() { if (open) { open.remove(); open = null; } }
  function isOpen() { return !!open; }

  window.WalsonWalkReturn = { AWAY_MS: AWAY_MS, LONG_MS: LONG_MS, ask: ask, close: close, isOpen: isOpen };
})();
