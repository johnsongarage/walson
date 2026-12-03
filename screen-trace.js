// 화면 바뀜 기록기(2026-12-03 가르시아 "함수 실행 시간 말고 화면 전환 명령이 언제 실행되는지 추적 —
// display:none·visibility·classList·innerHTML 등 실제 화면 표시를 바꾸는 지점의 실행 시점").
//
// 켜기: 주소 끝에 ?trace=1 (이 탭 세션 동안 켜짐 — 다른 탭으로 옮겨도 계속), 끄기: ?trace=0 또는 판의 [끄기].
// 꺼져 있으면 이 파일은 받지도 않는다 — 각 화면 <head> 첫 줄의 한 줄 로더가 켜져 있을 때만 부른다.
//
// 기록하는 것(누가 = 그 명령을 부른 코드의 함수·파일:줄):
//   표시   style.display·visibility·opacity(·setProperty·cssText), hidden, classList add/remove/toggle/replace, className, setAttribute(class·style·hidden)
//   내용   innerHTML·outerHTML·insertAdjacentHTML·textContent
//   넣기   appendChild·insertBefore·append·prepend·removeChild·remove·replaceWith·replaceChildren·before·after (화면에 붙은 것만)
//   캔버스 화면에 붙은 캔버스에 그리기(drawImage·fillRect·putImageData) — 한 장면에 한 줄로 묶어 몇 번 그렸는지
//   이동   탭·링크를 누른 때(손가락 닿음·뗌), 떠남, 새 화면의 서버 응답·글 읽기 끝(DOMContentLoaded)·첫 그림(FCP)·다 읽음(load), 화면이 멈춘 구간(긴 작업 50ms+)
// 시각: 앞 화면에서 탭·링크를 누른 순간을 0으로(없으면 이 화면을 열기 시작한 때가 0). '반영' = 그 명령 뒤 처음 그려진 장면까지 걸린 ms
// (명령은 일찍 실행됐는데 반영이 늦으면 그 사이 다른 일이 화면을 붙잡고 있었다는 뜻).
// 기록기 자체도 일을 하니(명령마다 호출 위치를 읽음) 시각은 실제보다 조금 늘어난다 — 순서·간격을 보는 데 쓴다.
(function () {
  if (window.WalsonTrace) return;
  var origin = performance.timeOrigin || (Date.now() - performance.now());
  var tap = null;
  try { tap = JSON.parse(sessionStorage.getItem('walson_trace_tap') || 'null'); sessionStorage.removeItem('walson_trace_tap'); } catch (e) {}
  if (tap && (Date.now() - tap.at > 20000)) tap = null;   // 오래된 누름은 이 화면과 상관없음
  var zero = tap ? tap.at - origin : 0;   // 이 화면 시계(performance.now) 기준 0점 — 앞 화면에서 누른 때면 음수
  var log = [], pend = [], MAX = 4000, busy = 0, frameAsked = false, canvasRow = new Map();
  var owner = new WeakMap();   // style 선언·classList → 그 요소
  var page = location.pathname.split('/').pop() || 'index.html';

  function now() { return performance.now(); }
  function where() {
    var s = (new Error().stack || '').split('\n');
    for (var i = 1; i < s.length; i++) {
      var l = s[i];
      if (!/\bat\b|@/.test(l) || /screen-trace\.js/.test(l)) continue;
      var m = l.match(/at (?:async )?(.*?) \((.*)\)$/) || l.match(/at (.*)$/);
      var fn = m && m[2] ? m[1] : '', loc = m ? (m[2] || m[1]) : l;
      loc = loc.replace(/^.*\//, '').replace(/\?[^:]*/, '');
      return (fn && fn !== '<anonymous>' ? fn.replace(/^HTML\w*Element\.|^Object\./, '') + ' ' : '') + loc.replace(/:\d+$/, '');
    }
    return '';
  }
  function desc(el) {
    if (!el) return '?';
    if (el.nodeType === 3) return '"' + String(el.nodeValue).trim().slice(0, 16) + '"';
    if (!el.tagName) return el.nodeName || '?';
    var s = el.tagName.toLowerCase();
    if (el.id) return s + '#' + el.id;
    var c = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return c ? s + '.' + c : s;
  }
  function mine(el) { return el && el.closest && el.closest('#wtr-root'); }
  function askFrame() {
    if (frameAsked) return; frameAsked = true;
    requestAnimationFrame(function (ts) {
      frameAsked = false;
      var t = ts || now();
      pend.forEach(function (r) { r.f = Math.max(0, Math.round(t - r.t)); }); pend = [];
      canvasRow.clear();
      if (panelOpen) draw();
    });
  }
  function push(r) {
    var last = log[log.length - 1];
    // 같은 장면 안에서 같은 곳이 같은 요소에 같은 일을 되풀이하면 한 줄로(xN)
    if (last && !last.m && !r.m && last.f == null && last.k === r.k && last.el === r.el && last.at === r.at) { last.n = (last.n || 1) + 1; last.v = r.v; return last; }
    if (log.length >= MAX) log.shift();
    log.push(r); if (!r.m) { pend.push(r); askFrame(); } badge();
    return r;
  }
  function rec(kind, el, val) {
    if (busy || (el && mine(el))) return;
    busy++;
    try { push({ t: now(), k: kind, el: desc(el), v: String(val == null ? '' : val).replace(/\s+/g, ' ').slice(0, 70), at: where() }); }
    catch (e) {} finally { busy--; }
  }
  function mark(kind, t, v) { push({ t: t, k: kind, el: '', v: v || '', at: '', m: 1 }); }   // 이동 표시는 '반영' 없음

  // ── 바꾸는 명령 걸기 ──
  function wrapSet(proto, prop, kind, fmt) {
    var d = proto && Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.set) return;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) {
      var el = fmt === 'style' ? owner.get(this) : this;
      if (el && (el.isConnected || fmt === 'style')) rec(kind, el, fmt === 'html' ? '(' + String(v).length + '자) ' + String(v).replace(/<[^>]*>/g, ' ') : (fmt === 'style' ? prop + ': ' + v : v));
      return d.set.call(this, v);
    } });
  }
  function wrapFn(proto, name, fn) { var o = proto && proto[name]; if (typeof o !== 'function') return; proto[name] = function () { try { fn.call(this, arguments); } catch (e) {} return o.apply(this, arguments); }; }
  function keepOwner(proto, prop) {
    var d = proto && Object.getOwnPropertyDescriptor(proto, prop); if (!d || !d.get) return;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, set: d.set, get: function () { var v = d.get.call(this); if (v && typeof v === 'object') owner.set(v, this); return v; } });
  }
  keepOwner(HTMLElement.prototype, 'style'); if (window.SVGElement) keepOwner(SVGElement.prototype, 'style');
  keepOwner(Element.prototype, 'classList');
  ['display', 'visibility', 'opacity'].forEach(function (p) { wrapSet(CSSStyleDeclaration.prototype, p, p === 'display' ? 'display' : p === 'visibility' ? 'visibility' : 'opacity', 'style'); });
  wrapSet(CSSStyleDeclaration.prototype, 'cssText', 'style', 'style');
  wrapFn(CSSStyleDeclaration.prototype, 'setProperty', function (a) { if (/^(display|visibility|opacity)$/.test(a[0])) { var el = owner.get(this); if (el) rec(a[0], el, a[0] + ': ' + a[1]); } });
  wrapSet(HTMLElement.prototype, 'hidden', 'hidden');
  wrapSet(Element.prototype, 'className', 'class');
  ['add', 'remove', 'toggle', 'replace'].forEach(function (m) {
    wrapFn(DOMTokenList.prototype, m, function (a) { var el = owner.get(this); if (el && el.isConnected) rec('class', el, m + ' ' + [].slice.call(a).filter(function (x) { return typeof x === 'string'; }).join(' ')); });
  });
  wrapFn(Element.prototype, 'setAttribute', function (a) { if (/^(class|style|hidden)$/.test(a[0]) && this.isConnected) rec(a[0] === 'hidden' ? 'hidden' : a[0] === 'class' ? 'class' : 'style', this, a[0] + '=' + a[1]); });
  wrapFn(Element.prototype, 'removeAttribute', function (a) { if (/^(class|style|hidden)$/.test(a[0]) && this.isConnected) rec(a[0] === 'hidden' ? 'hidden' : a[0] === 'class' ? 'class' : 'style', this, '빼기 ' + a[0]); });
  wrapFn(Element.prototype, 'toggleAttribute', function (a) { if (a[0] === 'hidden' && this.isConnected) rec('hidden', this, 'toggle'); });
  wrapSet(Element.prototype, 'innerHTML', 'html', 'html');
  wrapSet(Element.prototype, 'outerHTML', 'html', 'html');
  wrapFn(Element.prototype, 'insertAdjacentHTML', function (a) { if (this.isConnected) rec('html', this, a[0] + ' (' + String(a[1]).length + '자)'); });
  wrapSet(Node.prototype, 'textContent', 'text');
  // 넣기·빼기(화면에 붙은 곳에서만)
  function nodeArgs(a) { return [].slice.call(a).filter(function (x) { return x && typeof x === 'object'; }).map(desc).join(', '); }
  wrapFn(Node.prototype, 'appendChild', function (a) { if (this.isConnected) rec('넣기', this, '+ ' + desc(a[0])); });
  wrapFn(Node.prototype, 'insertBefore', function (a) { if (this.isConnected) rec('넣기', this, '+ ' + desc(a[0])); });
  wrapFn(Node.prototype, 'replaceChild', function (a) { if (this.isConnected) rec('넣기', this, desc(a[1]) + ' → ' + desc(a[0])); });
  wrapFn(Node.prototype, 'removeChild', function (a) { if (this.isConnected) rec('빼기', this, '- ' + desc(a[0])); });
  ['append', 'prepend', 'replaceChildren', 'before', 'after', 'replaceWith'].forEach(function (m) {
    wrapFn(Element.prototype, m, function (a) { if (this.isConnected) rec('넣기', this, m + ' ' + nodeArgs(a)); });
  });
  wrapFn(Element.prototype, 'remove', function () { if (this.isConnected) rec('빼기', this, 'remove'); });
  // 캔버스 — 화면에 붙은 캔버스만, 한 장면에 한 줄(몇 번 그렸는지)
  ['drawImage', 'fillRect', 'putImageData'].forEach(function (m) {
    wrapFn(CanvasRenderingContext2D.prototype, m, function () {
      var cv = this.canvas; if (!cv || !cv.isConnected || busy || mine(cv)) return;
      var r = canvasRow.get(cv);
      if (r) { r.n = (r.n || 1) + 1; return; }
      busy++; try { r = push({ t: now(), k: '캔버스', el: desc(cv), v: '그리기 ' + m, at: where() }); canvasRow.set(cv, r); } finally { busy--; }
    });
  });

  // ── 이동: 누름·떠남·새 화면 단계 ──
  function linkOf(e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); return a && !mine(a) ? a : null; }
  document.addEventListener('pointerdown', function (e) { var a = linkOf(e); if (a) mark('누름', now(), '손가락 닿음 → ' + a.getAttribute('href')); }, true);
  document.addEventListener('click', function (e) {
    var a = linkOf(e); if (!a) return;
    mark('누름', now(), '뗌(이동 시작) → ' + a.getAttribute('href'));
    try { sessionStorage.setItem('walson_trace_tap', JSON.stringify({ at: origin + now(), href: a.getAttribute('href'), from: page })); } catch (x) {}
  }, true);
  window.addEventListener('pagehide', function () { mark('이동', now(), '이 화면 떠남'); save(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) mark('이동', now(), '뒤로 가기로 다시 보임(저장해 둔 화면)'); });
  if (tap) mark('이동', zero, '앞 화면(' + tap.from + ')에서 누름 → ' + tap.href);
  function navMarks() {
    var n = performance.getEntriesByType('navigation')[0]; if (!n) return;
    if (n.activationStart) mark('이동', n.activationStart, '미리 열어 둔 화면이 보이기 시작(탭 미리 열기)');
    mark('이동', n.requestStart || n.fetchStart, '화면 파일 요청' + (n.deliveryType ? ' (' + n.deliveryType + ')' : ''));
    mark('이동', n.responseEnd, '화면 파일 다 받음' + (n.transferSize === 0 ? ' — 휴대폰에 둔 것' : ' ' + Math.round(n.transferSize / 1024) + 'KB'));
    if (n.domContentLoadedEventEnd) mark('이동', n.domContentLoadedEventEnd, '글 읽기 끝(DOMContentLoaded)');
  }
  try {
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { mark('이동', e.startTime, e.name === 'first-contentful-paint' ? '첫 그림(FCP)' : '첫 칠(FP)'); }); }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { mark('멈춤', e.startTime, Math.round(e.duration) + 'ms 동안 화면이 멈춤(긴 작업)'); }); }).observe({ type: 'longtask', buffered: true });
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () { setTimeout(navMarks, 0); });
  window.addEventListener('load', function () { mark('이동', now(), '다 읽음(load)'); });

  // ── 보는 판 ──
  var root, list, btn, panelOpen = false, filter = 'all';
  var KINDS = { all: null, 표시: /^(display|visibility|opacity|hidden|class|style)$/, 내용: /^(html|text)$/, 넣기: /^(넣기|빼기)$/, 캔버스: /^캔버스$/, 이동: /^(이동|누름|멈춤)$/ };
  function rel(t) { return Math.round(t - zero); }
  function sorted() { return log.slice().sort(function (a, b) { return a.t - b.t; }); }
  function rows() { var re = KINDS[filter]; return sorted().filter(function (r) { return !re || re.test(r.k); }); }
  function badge() { if (btn) btn.textContent = '⏱ ' + log.length; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function draw() {
    if (!list) return;
    busy++;
    try {
      var rs = rows();
      list.innerHTML = rs.length ? rs.map(function (r) {
        var slow = r.f != null && r.f > 100;
        return '<tr class="k-' + esc(r.k) + '"><td>' + rel(r.t) + '</td><td' + (slow ? ' class="slow"' : '') + '>' + (r.f == null ? '' : '+' + r.f) + '</td><td>' + esc(r.k) + (r.n > 1 ? ' ×' + r.n : '') +
          '</td><td>' + esc(r.el) + '</td><td>' + esc(r.v) + '</td><td>' + esc(r.at) + '</td></tr>';
      }).join('') : '<tr><td colspan="6">아직 기록이 없어요</td></tr>';
    } finally { busy--; }
  }
  function tsv() { return ['ms\t반영\t종류\t대상\t값\t누가'].concat(rows().map(function (r) { return [rel(r.t), r.f == null ? '' : r.f, r.k + (r.n > 1 ? ' x' + r.n : ''), r.el, r.v, r.at].join('\t'); })).join('\n'); }
  function save() { try { sessionStorage.setItem('walson_trace_last', JSON.stringify({ page: page, rows: sorted().slice(-1500).map(function (r) { return [rel(r.t), r.f, r.k, r.el, r.v, r.at, r.n || 1]; }) })); } catch (e) {} }
  function build() {
    busy++;
    try {
      root = document.createElement('div'); root.id = 'wtr-root';
      root.innerHTML = '<style>#wtr-root{all:initial}#wtr-btn{position:fixed;left:8px;bottom:calc(var(--tabbar-h,0px) + 8px);z-index:2147483646;padding:6px 10px;border-radius:999px;border:0;background:#1b1b1f;color:#ffd75e;font:700 13px/1 ui-monospace,Menlo,monospace;box-shadow:0 2px 8px rgba(0,0,0,.35)}' +
        '#wtr-panel{position:fixed;left:0;right:0;bottom:0;height:62vh;z-index:2147483647;background:#111113;color:#cfcfd4;font:12px/1.35 ui-monospace,Menlo,monospace;display:flex;flex-direction:column;border-top:2px solid #ffd75e}#wtr-panel[hidden]{display:none}' +
        '#wtr-bar{display:flex;flex-wrap:wrap;gap:6px;padding:8px;border-bottom:1px solid #3a3a40}#wtr-bar button{font:700 13px ui-monospace,Menlo,monospace;padding:6px 9px;border-radius:8px;border:1px solid #3a3a40;background:#1b1b1f;color:#cfcfd4}#wtr-bar button.on{background:#ffd75e;color:#111;border-color:#ffd75e}' +
        '#wtr-scroll{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}#wtr-panel table{border-collapse:collapse;width:max-content;min-width:100%}#wtr-panel th,#wtr-panel td{padding:3px 6px;border-bottom:1px solid #222228;text-align:left;white-space:nowrap;vertical-align:top}#wtr-panel th{position:sticky;top:0;background:#1b1b1f;color:#ffd75e}' +
        '#wtr-panel td:nth-child(1),#wtr-panel td:nth-child(2){text-align:right}#wtr-panel td.slow{color:#ff8a7a;font-weight:700}#wtr-panel tr.k-이동 td,#wtr-panel tr.k-누름 td{color:#9cc3e6}#wtr-panel tr.k-멈춤 td{color:#ff8a7a}#wtr-panel tr.k-캔버스 td{color:#b9e3a8}' +
        '#wtr-help{padding:4px 8px;color:#8a8a92}</style>' +
        '<button id="wtr-btn" type="button" aria-label="화면 바뀜 기록 보기">⏱ 0</button>' +
        '<div id="wtr-panel" hidden><div id="wtr-bar"></div><div id="wtr-help">ms = 앞 화면에서 누른 때부터(없으면 이 화면을 열기 시작한 때부터) · 반영 = 명령 뒤 화면에 그려지기까지(빨강 = 100ms 넘게 붙잡힘) · 누가 = 함수 파일:줄</div>' +
        '<div id="wtr-scroll"><table><thead><tr><th>ms</th><th>반영</th><th>종류</th><th>대상</th><th>값</th><th>누가</th></tr></thead><tbody></tbody></table></div></div>';
      (document.body || document.documentElement).appendChild(root);
      btn = root.querySelector('#wtr-btn'); list = root.querySelector('tbody');
      var panel = root.querySelector('#wtr-panel'), bar = root.querySelector('#wtr-bar');
      Object.keys(KINDS).forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = k === 'all' ? '전부' : k; if (k === filter) b.className = 'on';
        b.onclick = function () { filter = k; [].forEach.call(bar.querySelectorAll('[data-f]'), function (x) { x.className = x === b ? 'on' : ''; }); draw(); };
        b.setAttribute('data-f', k); bar.appendChild(b);
      });
      [['복사', function () { var t = tsv(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { alert('복사했어요 — 메모나 카톡에 붙여 넣어 보내 주세요'); }, function () { prompt('아래 글을 길게 눌러 복사하세요', t); }); }],
       ['앞 화면', function () { try { var o = JSON.parse(sessionStorage.getItem('walson_trace_prev') || 'null'); if (!o) return alert('앞 화면 기록이 없어요'); prompt(o.page + ' 기록(복사해서 보내기)', ['ms\t반영\t종류\t대상\t값\t누가'].concat(o.rows.map(function (r) { return [r[0], r[1] == null ? '' : r[1], r[2] + (r[6] > 1 ? ' x' + r[6] : ''), r[3], r[4], r[5]].join('\t'); })).join('\n')); } catch (e) {} }],
       ['지우기', function () { log.length = 0; pend.length = 0; badge(); draw(); }],
       ['끄기', function () { try { sessionStorage.removeItem('walson_trace'); } catch (e) {} location.replace(location.href.replace(/([?&])trace=1&?/, '$1').replace(/[?&]$/, '')); }],
       ['닫기', function () { panel.hidden = true; panelOpen = false; }]].forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.onclick = x[1]; bar.appendChild(b);
      });
      btn.onclick = function () { panel.hidden = false; panelOpen = true; draw(); };
      badge();
    } finally { busy--; }
  }
  // 앞 화면 기록을 한 칸 밀어 두기(이 화면이 뜨면 앞 화면 기록은 '앞 화면' 단추로)
  try { var last = sessionStorage.getItem('walson_trace_last'); if (last) sessionStorage.setItem('walson_trace_prev', last); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();

  window.WalsonTrace = { log: log, rows: function () { return rows().map(function (r) { return { ms: rel(r.t), 반영: r.f, 종류: r.k, n: r.n || 1, 대상: r.el, 값: r.v, 누가: r.at }; }); }, tsv: tsv,
    table: function () { console.table(this.rows()); } };
})();
