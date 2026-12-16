// 꾸준함 도장 그리기(2026-11-15) — [오늘](index.html)·산책 끝(walk-end.html)·[카드](my-card.html)가 같이 쓴다.
// 전역 window.SteadyStamp. 계산은 reward-rules.js의 RewardRules.steady(walks)가 하고, 여기서는 모양만 만든다.
// 화면마다 CSS를 복사하지 않으려고 처음 한 번 <style>을 넣는다(tabbar.js와 같은 방식). 화면 테마는 차분 하나뿐(11/16).
// 기록은 이 휴대폰의 산책 기록만 쓰고 어디로도 보내지 않는다.
(function () {
  var LEVEL_NAME = ['', '3일', '5일', '7일'];
  var LEVEL_COLOR = ['', '#4f7d4a', '#3b7dc4', '#c99a3a'];
  var DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];
  // Phosphor Icons(MIT) PawPrint fill — town.html의 발도장과 같은 모양
  var PAW = '<svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M212,80a28,28,0,1,0,28,28A28,28,0,0,0,212,80ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm72,0a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm23.12,60.86a35.3,35.3,0,0,1-16.87-21.14,44,44,0,0,0-84.5,0A35.25,35.25,0,0,1,69,148.82,40,40,0,0,0,88,224a39.48,39.48,0,0,0,15.52-3.13,64.09,64.09,0,0,1,48.87,0,40,40,0,0,0,34.73-72Z"/></svg>';

  var styled = false;
  function style() {
    if (styled) return;
    styled = true;
    var css =
      '.ss-row{display:flex;align-items:center;gap:12px;}' +
      '.ss-days{flex:1;display:flex;justify-content:space-between;gap:4px;}' +
      '.ss-day{display:flex;flex-direction:column;align-items:center;gap:4px;font:700 12px Pretendard,-apple-system,sans-serif;color:var(--ink-soft,#6b5d4e);}' +
      '.ss-dot{width:28px;height:28px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;' +
        'border-radius:50%;border:2px dashed var(--panel-border,#e0cfb9);' + '}' +
      '.ss-day.is-walked .ss-dot{' + 'border:none;background:var(--accent,#b8563a);color:#fff;' + '}' +   // 색은 화면 테마(theme.js)
      '.ss-day.is-today .ss-lbl{color:var(--accent,#b8563a);}' +
      '.ss-stamp{flex-shrink:0;width:58px;height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;transform:rotate(-8deg);' +
        'font:900 15px/1 Pretendard,-apple-system,sans-serif;' + 'border-radius:50%;border:3px dashed var(--panel-border,#d8cbb8);color:rgba(var(--shadow-rgb,74,63,53),0.72);' + '}' +   // 2026-11-23 밤 출시 점검: 0.45는 대비 3:1이라 진하게
      '.ss-stamp small{display:block;font-size:12px;font-weight:800;margin-top:3px;}' +
      '.ss-sum{word-break:keep-all;font:15px/1.5 Pretendard,-apple-system,sans-serif;color:var(--ink-soft,#6b5d4e);margin:10px 0 0;}' +
      '.ss-sum b{color:var(--ink,#4a3f35);}' +
      '.ss-note{word-break:keep-all;font:13px/1.5 Pretendard,-apple-system,sans-serif;color:var(--ink-soft,#8a7a68);margin:2px 0 0;}' +
      '.ss-board{display:flex;justify-content:space-between;gap:4px;}' +
      '.ss-week{display:flex;flex-direction:column;align-items:center;gap:4px;font:700 11px Pretendard,-apple-system,sans-serif;color:var(--ink-soft,#8a7a68);}' +
      '.ss-week .ss-stamp{width:34px;height:34px;font-size:13px;border-width:2px;transform:rotate(-6deg);}';
    var el = document.createElement('style');
    el.textContent = css;
    document.head.appendChild(el);
  }
  function stampEl(level, size) {
    var s = document.createElement('div');
    s.className = 'ss-stamp';
    if (level) {
      var c = LEVEL_COLOR[level];
      s.style.borderStyle = 'solid';
      s.style.color = c;
      s.style.borderColor = c;
    }
    s.innerHTML = (level ? LEVEL_NAME[level] : '3일') + (size === 'big' ? '<small>' + (level ? '꾸준함' : '아직') + '</small>' : '');
    return s;
  }

  // 지금 도장판(걸은 날 7칸) + 그 판 도장 + 한 줄 설명. info = RewardRules.steady(walks)
  // 12/16 가르시아 "안 하면 잃는 구조는 막는다": 주마다 새로 시작하던 판 → 걸은 날이 쌓이는 판(주가 바뀌어도 그대로). "○일 더 걸으면" 같은 재촉 문구는 뺌
  // opts.justGot: 방금 이 산책으로 도장을 받았으면 true(끝 화면)
  function week(info, opts) {
    style();
    opts = opts || {};
    var t = info.card;
    var box = document.createElement('div');
    var row = document.createElement('div');
    row.className = 'ss-row';
    var days = document.createElement('div');
    days.className = 'ss-days';
    t.walked.forEach(function (w, i) {
      var d = document.createElement('div');
      d.className = 'ss-day' + (w ? ' is-walked' : '') + (i === t.days - 1 ? ' is-today' : '');
      var dot = document.createElement('div');
      dot.className = 'ss-dot';
      if (w) dot.innerHTML = PAW;
      var lbl = document.createElement('div');
      lbl.className = 'ss-lbl';
      lbl.textContent = String(i + 1);
      d.appendChild(dot);
      d.appendChild(lbl);
      days.appendChild(d);
    });
    row.appendChild(days);
    row.appendChild(stampEl(t.level, 'big'));
    box.appendChild(row);
    var sum = document.createElement('p');
    sum.className = 'ss-sum';
    var head = t.n > 1 ? t.n + '번째 도장판' : '도장판';
    if (opts.justGot && t.level) sum.innerHTML = '방금 <b>' + LEVEL_NAME[t.level] + ' 도장</b>을 받았어요!' + (t.level === 3 ? ' 판을 다 채웠어요.' : '');
    else if (opts.justGot && !t.days) sum.innerHTML = '방금 판을 다 채웠어요! 다음 걸음부터 새 판이에요.';
    else if (t.level === 3) sum.innerHTML = head + ' <b>7칸</b>을 다 채웠어요.';
    else sum.innerHTML = head + ' <b>' + t.days + '칸</b>' + (t.level ? ' · ' + LEVEL_NAME[t.level] + ' 도장' : '') + (info.total ? ' · 모은 도장 ' + info.total + '개' : '');
    box.appendChild(sum);
    if (!opts.compact) {   // 산책 끝 화면은 글을 줄인다(2026-11-18 "텍스트가 너무 많아") — 안내는 [오늘]·주민증에서
      var note = document.createElement('p');
      note.className = 'ss-note';
      note.innerHTML = '<a href="rewards.html#steady" style="color:inherit">보상 받는 법 ›</a>';   // 11/29 규칙은 보상 받는 법 한 곳
      box.appendChild(note);
    }
    return box;
  }

  // 최근 n판 도장(오래된 판 → 지금 판). 12/16부터 주가 아니라 판(걸은 날 7칸)마다 — 빈 칸은 앞에 채워 n칸
  function board(info, n) {
    style();
    n = n || 8;
    var list = (info.cards || info.weeks || []).slice(-n);
    var wrap = document.createElement('div');
    wrap.className = 'ss-board';
    for (var i = 0; i < n; i++) {
      var w = list[i - (n - list.length)] || null, last = w && w === list[list.length - 1];
      var col = document.createElement('div');
      col.className = 'ss-week';
      var md = w && w.start ? (+w.start.slice(5, 7)) + '/' + (+w.start.slice(8, 10)) : '';
      col.title = w ? (md ? md + '부터 · ' : '') + w.days + '칸' : '';
      col.appendChild(stampEl(w ? w.level : 0, 'small'));
      var lbl = document.createElement('div');
      lbl.textContent = last ? '지금 판' : md;
      col.appendChild(lbl);
      if (!(w && w.level)) col.firstChild.textContent = '';
      wrap.appendChild(col);
    }
    return wrap;
  }

  window.SteadyStamp = { week: week, board: board, LEVEL_NAME: LEVEL_NAME };
})();
