// 화면 색 고르는 칸(2026-11-30 가르시아 "테마 설정에서 대표 테마 색상 3가지를 넣어줄래 지금 보면 화이트 핑크 검은 글씨잖아? 이걸 묶어서
// 3가지 색정보를 보여주고 3가지 색을 고를수있게 해주는걸 넣어줘"). 전역 window.WalsonThemePick.
//   - 색 세트마다 바탕 · 포인트 · 글씨 세 칸을 한 묶음 견본으로(프로필에선 그 세 색 이름까지 — theme.js desc).
//   - [내 색] — 누르면 아래에 바탕 · 포인트 · 글씨 줄이 열려 하나씩 고른다(누르는 즉시 화면에 반영·이 휴대폰에 저장).
//     처음 누르면 지금 색 세트의 세 가지에서 시작해 화면이 튀지 않는다. 글씨 줄은 바탕이 밝으면 진한 색, 어두우면 밝은 색만 —
//     바탕을 밝은 쪽 ↔ 어두운 쪽으로 바꾸면 글씨도 그쪽 첫 색으로(어두운 바탕에 검은 글씨가 되지 않게).
// 설정 판(quick-set.js)과 프로필 "화면 색"이 같이 쓴다. 색 값·고를 수 있는 색·나머지 색 만들기는 theme.js 한 곳(palettes · choices · setCustom).
// 색은 모두 화면 색 변수라 블랙·어두운 내 색에서도 그대로 보인다.
// 쓰는 법(theme.js 다음):
//   var pk = WalsonThemePick.mount(칸, { big: true(프로필 — 칸을 크게·세 색 이름까지), onChange(prev, next) });
//   pk.paint() — 판을 다시 열 때 고른 표시 맞추기 · pk.quiet() — "바꿨어요" 줄 지우기
(function () {
  var CSS =
    '.tp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}' +
    '.tp-opt{font:inherit;min-width:0;padding:6px 5px 7px;border-radius:12px;border:2px solid var(--panel-border);background:var(--panel);color:var(--ink);cursor:pointer;text-align:center;}' +
    '.tp-opt[aria-pressed="true"]{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-tint);}' +
    // 세 칸 묶음 견본 — 왼쪽부터 바탕 · 포인트 · 글씨
    '.tp-chip{display:flex;height:26px;border-radius:8px;overflow:hidden;border:1.5px solid rgba(128,128,128,0.42);}' +
    '.tp-chip i{flex:1;min-width:0;}' +
    '.tp-chip i+i{border-left:1px solid rgba(128,128,128,0.25);}' +
    '.tp-nm{display:block;margin-top:5px;font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '.tp-desc{display:block;margin-top:3px;font-size:13px;font-weight:600;line-height:1.4;color:var(--ink-soft);word-break:keep-all;}' +
    '.tp-big .tp-grid{gap:8px;}' +
    '.tp-big .tp-opt{padding:8px 8px 9px;text-align:left;}' +
    '.tp-big .tp-chip{height:40px;border-radius:10px;}' +
    '.tp-big .tp-nm{margin-top:7px;font-size:14px;}' +
    // [내 색] — 바탕 · 포인트 · 글씨 줄
    '.tp-edit{margin-top:8px;padding:8px 8px 4px;border-radius:12px;background:var(--accent-tint);}' +
    '.tp-edit[hidden]{display:none;}' +
    '.tp-row{margin:0 0 7px;}' +
    '.tp-rl{display:block;margin:0 0 5px 2px;font-size:13px;font-weight:800;color:var(--ink);}' +
    '.tp-sws{display:flex;flex-wrap:wrap;gap:7px;}' +
    '.tp-sw{width:30px;height:30px;padding:0;border-radius:50%;border:1.5px solid rgba(128,128,128,0.5);cursor:pointer;}' +
    '.tp-sw[aria-pressed="true"]{box-shadow:0 0 0 2px var(--accent-tint),0 0 0 4px var(--accent);}' +
    '.tp-big .tp-edit{padding:10px 10px 6px;}' +
    '.tp-big .tp-rl{font-size:14px;}' +
    '.tp-big .tp-sw{width:36px;height:36px;}' +
    '.tp-done{margin:7px 2px 0;font-size:12px;font-weight:800;color:var(--accent);word-break:keep-all;}' +
    '.tp-done:empty{display:none;}' +
    '.tp-big .tp-done{font-size:14px;}' +
    // 작게(12/04 가르시아 "색깔 고르는 설정 크기 줄여줘" — 설정 판) — 견본 띠를 얇게, 칸을 촘촘하게
    '.tp-small .tp-grid{gap:5px;}' +
    '.tp-small .tp-opt{padding:4px 4px 5px;border-radius:10px;border-width:1.5px;}' +
    '.tp-small .tp-chip{height:14px;border-radius:5px;border-width:1px;}' +
    '.tp-small .tp-nm{margin-top:3px;font-size:12px;}' +
    '.tp-small .tp-edit{margin-top:6px;padding:6px 6px 2px;}' +
    '.tp-small .tp-rl{font-size:12px;margin-bottom:4px;}' +
    '.tp-small .tp-sws{gap:6px;}' +
    '.tp-small .tp-sw{width:24px;height:24px;}' +
    // 모노 포인트 색 게이지(12/09)
    '.tp-tint{display:flex;align-items:center;gap:8px;}' +
    '.tp-hue{flex:1;min-width:0;height:28px;margin:0;-webkit-appearance:none;appearance:none;border-radius:6px;border:1px solid var(--panel-border);cursor:pointer;}' +
    '.tp-hue::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:var(--panel);border:2px solid var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.25);}' +
    '.tp-hue::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:var(--panel);border:2px solid var(--ink);}' +
    '.tp-hue.off::-webkit-slider-thumb{opacity:.45;}' +
    '.tp-ink{flex:none;font:inherit;font-size:13px;padding:5px 10px;border:1px solid var(--panel-border);background:var(--panel);color:var(--ink);cursor:pointer;}' +
    '.tp-ink[aria-pressed="true"]{border:2px solid #151515;}' +
    '.tp-small .tp-hue{height:22px;}' +
    '.tp-small .tp-ink{font-size:12px;padding:3px 8px;}';
  var cssDone = false, uid = 0;
  function addCss() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style'); s.id = 'walson-theme-pick'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // 받침 있으면 '으로'(ㄹ 받침은 '로')
  function ro(word) {
    var last = word.charCodeAt(word.length - 1) - 0xAC00;
    return (last >= 0 && last < 11172 && last % 28 !== 0 && last % 28 !== 8) ? '으로' : '로';
  }
  var ROLES = [['bg', '바탕'], ['hl', '포인트'], ['ink', '글씨']];

  window.WalsonThemePick = {
    mount: function (box, opt) {
      opt = opt || {};
      var T = window.WalsonTheme;
      if (!box || !T || !T.palettes || !T.setPalette || !T.setCustom) return null;
      addCss();
      var wrap = el('div', 'tp' + (opt.big ? ' tp-big' : opt.small ? ' tp-small' : ''));
      var grid = el('div', 'tp-grid'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', '화면 색 — 바탕 · 포인트 · 글씨');
      Object.keys(T.palettes).filter(function (k) { return !T.palettes[k].custom; })
        // 12/14 가르시아 "왈슨모노 모노 내색 제외 서랍에 넣어" — 나머지 색 세트는 서랍 보기에서만(지금 쓰는 색은 보이게 둠, 저장 값은 그대로)
        .filter(function (k) { return k === 'wmono' || k === 'mono' || k === T.palette || (window.WalsonDrawer && WalsonDrawer.on()); })
        .sort(function (a, b) { var R = { wmono: 3, mono: 2, toon: 1 }; return (R[b] || 0) - (R[a] || 0); }).concat(['custom'])   /* 왈슨 모노(기본) · 모노가 맨 앞 */.forEach(function (k) {
        var b = el('button', 'tp-opt'); b.type = 'button'; b.setAttribute('data-pal', k);
        grid.appendChild(b);
      });
      var ed = el('div', 'tp-edit'); ed.hidden = true; ed.id = 'tp-edit-' + (++uid);
      var done = el('p', 'tp-done'); done.setAttribute('aria-live', 'polite');
      wrap.appendChild(grid); wrap.appendChild(ed); wrap.appendChild(done);
      box.appendChild(wrap);

      function chip(p) {
        var c = el('span', 'tp-chip'); c.setAttribute('aria-hidden', 'true');
        [p.bg, p.hl, p.ink].forEach(function (v) { var i = el('i'); i.style.background = v; c.appendChild(i); });
        return c;
      }
      function paintOpt(b) {
        var k = b.getAttribute('data-pal'), p = T.palettes[k], on = k === T.palette;
        b.innerHTML = '';
        if (k === 'mono' && T.monoTint) p = { bg: T.monoBgColor ? T.monoBgColor(T.monoBg()) : p.bg, hl: T.monoColor(T.monoTint()), ink: p.ink, label: p.label, desc: p.desc };
        b.appendChild(chip(p)); b.appendChild(el('span', 'tp-nm', p.label));
        if (opt.big) b.appendChild(el('span', 'tp-desc', p.desc));
        b.title = p.label + ' — ' + p.desc;
        b.setAttribute('aria-label', p.label + ' — 바탕 · 포인트 · 글씨: ' + p.desc);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (k === 'custom') { b.setAttribute('aria-controls', ed.id); b.setAttribute('aria-expanded', on ? 'true' : 'false'); }
      }
      // 모노 — 포인트 색 게이지 한 줄 + [먹색]
      function hueTrack(fn) {
        var st = [];
        for (var h = 0; h <= 360; h += 30) st.push(fn(h) + ' ' + (h / 3.6).toFixed(1) + '%');
        return 'linear-gradient(90deg,' + st.join(',') + ')';
      }
      // 게이지 한 줄 — [이름, 지금 값, 색 만들기, 바꾸기, 되돌리기 글자, 바꿨어요 글]
      function gauge(name, cur, fn, set, resetName, said) {
        var row = el('div', 'tp-row'), lab = el('span', 'tp-rl', name);
        lab.id = ed.id + '-' + name.replace(/\s/g, ''); row.appendChild(lab);
        var line = el('div', 'tp-tint');
        var r = el('input', 'tp-hue' + (cur == null ? ' off' : '')); r.type = 'range'; r.min = 0; r.max = 360; r.step = 1;
        r.value = cur == null ? 200 : cur; r.style.background = hueTrack(fn);
        r.setAttribute('aria-labelledby', lab.id);
        var ink = el('button', 'tp-ink', resetName); ink.type = 'button'; ink.setAttribute('aria-pressed', cur == null ? 'true' : 'false');
        r.addEventListener('input', function () { set(+r.value, false); r.classList.remove('off'); ink.setAttribute('aria-pressed', 'false'); paintChip(); });
        r.addEventListener('change', function () { set(+r.value); done.textContent = '✓ ' + said + ' 바꿨어요 · 저장됐어요'; paintChip(); });
        ink.addEventListener('click', function () { set(null); r.classList.add('off'); ink.setAttribute('aria-pressed', 'true'); done.textContent = '✓ ' + resetName + ro(resetName) + ' 돌렸어요'; paintChip(); });
        line.appendChild(r); line.appendChild(ink); row.appendChild(line); ed.appendChild(row);
      }
      function paintMono() {
        ed.innerHTML = '';
        if (T.setMonoBg) gauge('바탕색', T.monoBg(), T.monoBgColor, function (h, sv) { T.setMonoBg(h, sv); }, '회색', '바탕색을');
        gauge('포인트 색', T.monoTint(), T.monoColor, function (h, sv) { T.setMonoTint(h, sv); }, '먹색', '포인트 색을');
      }
      function paintChip() {
        var b = grid.querySelector('[data-pal="mono"]'); if (b) paintOpt(b);
      }
      function paintEdit() {
        if (T.palette === 'mono' && T.setMonoTint) { ed.hidden = false; if (!ed.querySelector('.tp-hue')) paintMono(); return; }
        var on = T.palette === 'custom';
        ed.hidden = !on;
        if (!on) return;
        var cp = T.palettes.custom, pick = cp.pick;
        ed.innerHTML = '';
        ROLES.forEach(function (r) {
          var list = r[0] === 'ink' ? (cp.dark ? T.choices.inkDark : T.choices.ink) : T.choices[r[0]];
          var row = el('div', 'tp-row'), lab = el('span', 'tp-rl', r[1]);
          lab.id = ed.id + '-' + r[0]; row.appendChild(lab);
          var sws = el('div', 'tp-sws'); sws.setAttribute('role', 'group'); sws.setAttribute('aria-labelledby', lab.id);
          list.forEach(function (x) {
            var s = el('button', 'tp-sw'); s.type = 'button'; s.style.background = x[0];
            s.setAttribute('data-k', r[0]); s.setAttribute('data-v', x[0]);
            s.setAttribute('aria-label', r[1] + ' ' + x[1]); s.title = x[1];
            s.setAttribute('aria-pressed', x[0] === pick[r[0]] ? 'true' : 'false');
            sws.appendChild(s);
          });
          row.appendChild(sws); ed.appendChild(row);
        });
      }
      function paint() { Array.prototype.forEach.call(grid.children, paintOpt); paintEdit(); }
      function told(prev) {
        var nm = T.palettes[T.palette].label;
        done.textContent = '✓ ' + nm + ro(nm) + ' 바꿨어요 · 저장됐어요';
        if (opt.onChange) { try { opt.onChange(prev, T.palette); } catch (err) { /* 지도 색 다시 칠하기가 실패해도 화면 색은 바뀜 */ } }
      }
      grid.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pal]'); if (!b) return;
        var was = T.palette, k = b.getAttribute('data-pal');
        if (k === 'custom' && !T.hasCustom()) {
          // 처음 [내 색] — 지금 색 세트의 세 가지에서 시작(누르자마자 화면이 딴 색으로 튀지 않게)
          var p = T.palettes[was] || T.palettes.jelly;
          T.setCustom({ bg: p.bg, hl: p.hl, ink: p.ink });
        } else T.setPalette(k);
        paint(); told(was);
      });
      ed.addEventListener('click', function (e) {
        var s = e.target.closest('[data-k]'); if (!s) return;
        var was = T.palette, k = s.getAttribute('data-k'), v = s.getAttribute('data-v'), cur = T.palettes.custom.pick, c = {};
        c[k] = v;
        // 바탕을 밝은 쪽 ↔ 어두운 쪽으로 바꾸면(또는 지금 글씨가 새 바탕에서 잘 안 보이면) 글씨도 그쪽 첫 색으로
        if (k === 'bg' && (T.isDark(v) !== T.isDark(cur.bg) || T.contrast(cur.ink, v) < 7)) c.ink = (T.isDark(v) ? T.choices.inkDark : T.choices.ink)[0][0];
        T.setCustom(c);
        paint(); told(was);
        // 다시 그린 뒤에도 고른 칸에 초점(화면 읽기·자판으로 고를 때 자리를 잃지 않게)
        var again = ed.querySelector('[data-k="' + k + '"][data-v="' + v + '"]');
        if (again && document.activeElement === document.body) again.focus();
      });
      paint();
      return { paint: paint, quiet: function () { done.textContent = ''; }, el: wrap };
    }
  };
})();
