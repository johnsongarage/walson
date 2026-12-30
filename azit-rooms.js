// 집 구경 = 객실 카드(12/26 가르시아 "1단계 시작하기" — 시안 room-card-sian.html). 왈슨이 꾸민 집(showrooms-data.js)만 — 다른 사람 집인 척하지 않음, 서버 없음.
//   목록(카드) → 방 상세(사진 셋 · 이 방에 있는 것 · 찜) → [놀러 가기] = 원래 모델하우스 화면(azit.html goTo). 찜은 이사 상자 투어와 같은 곳(azit-movein.js wish — 방 아래 한 줄 '찜한 ○○까지 n일').
//   사진 = icons/room-card/<방 id>_list·_room.webp — 배치를 바꾸면 _dev/room-cards.js로 다시 찍고 PIC을 올린다. 사진이 없는 방(VIEW에 없는 id)은 카드가 안 뜨고 방 아래 칸에만.
(function () {
  'use strict';
  var PIC = 4, RATIO = 383;
  // a = 카드 자리, b = 가까이 — [왼쪽, 위, 너비](그림 너비 500 기준, 3:4 세로). 순서 = 카드 순서
  // 크리스마스 맞이방 첫째 · 마당 있는 멍하우스 둘째(12/21 가르시아 집 구경 순서)
  var VIEW = {
    roomaf39g: { a: [70, 110, 182], b: [100, 130, 122], bg: '#6a4f41' }, garden: { a: [150, 60, 178], b: [344, 116, 122] },
    hotel1: { a: [112, 44, 172], b: [160, 118, 122] }, pinkliving: { a: [246, 46, 164], b: [262, 120, 122] },
    hotel2: { a: [104, 42, 178], b: [92, 60, 122] },
    camp: { a: [160, 82, 182], b: [130, 82, 122] }, hotel4: { a: [104, 42, 178], b: [92, 80, 122], bg: '#492e26' },
    home: { a: [190, 70, 182], b: [212, 100, 122] }, seaside: { a: [200, 92, 164], b: [212, 150, 122] },
    hotel3: { a: [104, 42, 178], b: [160, 118, 122] }, mintkitchen: { a: [100, 70, 182], b: [130, 150, 122] },
    night: { a: [140, 70, 182], b: [190, 100, 122] }, full: { a: [150, 60, 182], b: [200, 170, 122] }
  };
  var CSS = '.ro{position:fixed;inset:0;z-index:4050;overflow-y:auto;overscroll-behavior:contain;background:var(--bg);color:var(--ink);word-break:keep-all;font-size:16px;line-height:1.5}' +
    '.ro *{box-sizing:border-box}.ro [hidden]{display:none!important}.ro-in{max-width:560px;margin:0 auto;padding:0 16px calc(32px + env(safe-area-inset-bottom))}' +
    '.ro h1,.ro h2,.ro p,.ro ul{margin:0;padding:0}.ro ul{list-style:none}.ro h1:focus{outline:none}.ro button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.ro button:focus-visible,.ro-shots:focus-visible{outline:3px solid var(--ink);outline-offset:2px}' +
    '.ro-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;margin:0 -16px;padding:calc(6px + env(safe-area-inset-top)) 8px 6px 16px;background:var(--bg)}.ro-top h1{flex:1;font-size:24px;font-weight:800;line-height:1.3}' +
    '.ro-ic{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none}.ro-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.ro-ph{position:relative;overflow:hidden;background:#efe9de}.ro-ph img{position:absolute;max-width:none;height:auto;display:block;-webkit-user-drag:none;user-select:none}' +
    '.ro-off{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content;max-width:calc(100% - 32px);padding:8px 14px;border-radius:12px;background:rgba(44,32,24,.72);text-align:center;color:#fff;font-weight:600}' +
    '.ro-homes{display:grid;grid-template-columns:1fr 1fr;gap:26px 12px;padding-top:12px!important}@media(min-width:900px){.ro-list .ro-in{max-width:860px}.ro-homes{grid-template-columns:repeat(3,1fr)}}' +
    '.ro-homes button{display:block;width:100%;padding:0;border:0;background:none;text-align:left;border-radius:6px}.ro-homes .ro-ph{aspect-ratio:3/4;border-radius:6px}' +
    '.ro-homes b{display:block;margin-top:10px;font-size:18px;font-weight:700;line-height:1.3}' +
    '.ro-hero{position:relative;margin:0 -16px}.ro-shots{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.ro-shots::-webkit-scrollbar{display:none}' +
    '.ro-shots .ro-ph{flex:0 0 100%;aspect-ratio:4/5;max-height:62vh;max-height:62dvh;scroll-snap-align:center}' +
    '.ro-hero .ro-ic{position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;background:rgba(255,255,255,.92);color:#2a2026}' +
    '.ro-cnt{position:absolute;right:14px;bottom:14px;padding:2px 10px;border-radius:12px;background:rgba(44,32,24,.72);color:#fff;font-size:14px}' +
    '.ro-info{padding:18px 0 84px}.ro-info h1{font-size:28px;font-weight:800;line-height:1.3}.ro-info>p{color:var(--ink-soft)}.ro-info h2{margin:24px 0 4px;font-size:17px;font-weight:700}' +
    '.ro-has li{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:12px;align-items:center;min-height:70px;border-bottom:1px solid var(--soft-line,rgba(90,70,50,.18))}' +
    '.ro-has img{width:52px;height:52px;object-fit:contain}.ro-has b{display:block;font-weight:700;line-height:1.35}.ro-has small{display:block;font-size:14px;line-height:1.4;color:var(--ink-soft)}' +
    '.ro-wish{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:1px solid var(--soft-line,rgba(90,70,50,.3));border-radius:12px;background:none;font-size:15px!important;font-weight:700}.ro-wish svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}' +
    '.ro-wish[aria-pressed=true]{border-color:var(--ink)}.ro-wish[aria-pressed=true] svg{fill:#d5525c;stroke:#d5525c}' +
    '.ro-more{width:100%;min-height:48px;border:0;background:none;font-weight:700}' +
    '.ro-foot{position:fixed;left:0;right:0;bottom:0;padding:10px 16px calc(12px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--soft-line,rgba(90,70,50,.18))}' +
    '.ro-go{display:block;width:100%;max-width:528px;min-height:52px;margin:0 auto;border:0;border-radius:16px;background:var(--hl);color:var(--hl-ink)!important;font-size:17px!important;font-weight:800!important}' +
    '.ro p.ro-say{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100% - 32px);padding:12px 16px;border-radius:12px;background:#2c2018;color:#fff;font-weight:600}';
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/></svg>';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }

  // H — azit.html이 주는 것: AZ · prog() · mi()(이사 상자, 없으면 null) · go(방 차례) — 그 집으로
  window.WalsonRooms = function (H) {
    var AZ = H.AZ, box = null, cur = null, at = 0, from = null, depth = 0, after = null, seen = {}, sent = {}, styled = false, sayT = 0;
    // 통계(12/26) — 이 화면을 여는 동안 일마다 한 번: open 열어 봄 · room3 방 셋을 봄 · wish 찜 · visit 놀러 감. 방 이름·소품 이름은 안 보냄
    function track(act) { if (sent[act]) return; sent[act] = 1; try { if (window.WalsonTrack) WalsonTrack.send('rooms', { act: act }); } catch (e) { /* 통계 실패는 무시 */ } }
    function homes() { return Object.keys(VIEW).map(function (id) { return AZ.SHOWROOMS.filter(function (r) { return r.id === id && !r.link; })[0]; }).filter(Boolean); }
    function own(it) { return AZ.hasItem(it, H.prog()); }
    function wished() { var m = H.mi(), s = m && m.state(); return s ? s.wish : ''; }

    // 12/29 비평 — 인터넷이 끊겨 사진을 못 받으면 빈 칸·깨진 그림 대신 한 줄(목록은 맨 위 한 번, 방은 사진 자리), 이어지면 다시 받음
    var OFF = '사진은 인터넷이 연결되면 보여요';
    function lost(im, spot) {
      im.addEventListener('error', function () {
        im.style.visibility = 'hidden'; im.dataset.lost = '1';
        if (spot) { if (!spot.querySelector('.ro-off')) spot.appendChild(el('span', 'ro-off', OFF)); }
        else { var t = box && box.querySelector('.ro-lead'); if (t) t.textContent = OFF; }
      });
      im.addEventListener('load', function () { im.style.visibility = ''; delete im.dataset.lost; var o = spot && spot.querySelector('.ro-off'); if (o) o.remove(); var t = box && box.querySelector('.ro-lead'); if (t && !box.querySelector('img[data-lost]')) t.textContent = LEAD; });
    }
    window.addEventListener('online', function () { if (box) Array.prototype.forEach.call(box.querySelectorAll('img[data-lost]'), function (im) { im.src = im.src; }); });
    var LEAD = '왈슨이 꾸민 집이에요. 놀러 가 보세요.';
    function put(im, v, hw) { im.style.width = 50000 / v[2] + '%'; im.style.left = -v[0] / v[2] * 100 + '%'; im.style.top = -v[1] / (v[2] * hw) * 100 + '%'; }
    function photo(id, v, hw, alt, kind) {
      var d = el('div', 'ro-ph'), im = el('img'); if (VIEW[id].bg) d.style.background = VIEW[id].bg;
      lost(im, kind === 'list' ? null : d); im.decoding = 'async'; if (kind === 'list') im.loading = 'lazy'; im.src = 'icons/room-card/' + id + '_' + kind + '.webp?v=' + PIC; im.alt = alt; im.draggable = false; put(im, v, hw); d.appendChild(im); return d;
    }

    function shell(cls, label) {
      if (!styled) { var c = el('style'); c.textContent = CSS; document.head.appendChild(c); styled = true; }
      if (!box) { from = document.activeElement; box = el('div'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); document.documentElement.style.overflow = 'hidden'; document.addEventListener('keydown', key); }
      box.className = 'ro ' + cls; box.setAttribute('aria-label', label); box.textContent = '';
      var n = el('div', 'ro-in'); box.appendChild(n); return n;
    }
    function focus(h) { h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ } }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); back(); return; }
      if (e.key !== 'Tab') return;   // 뒤에 있는 아지트로 넘어가지 않게
      var f = Array.prototype.filter.call(box.querySelectorAll('button,[tabindex="0"]'), function (b) { return !b.disabled && b.offsetParent; }), a = document.activeElement;
      if (!f.length) return;
      if (e.shiftKey && (a === f[0] || !box.contains(a) || a.tabIndex < 0)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (a === f[f.length - 1] || !box.contains(a))) { e.preventDefault(); f[0].focus(); }
    }

    // 뒤로 가기 — 목록·상세마다 한 칸씩 쌓고, 화면의 닫기·뒤로도 같은 길로(depth = 쌓은 칸)
    function push() { try { history.pushState({ azRooms: depth + 1 }, ''); depth++; } catch (e) { /* 뒤로 가기 없이 */ } }
    function back() { if (depth) history.back(); else step(); }
    function leave(f) { after = f || null; if (depth) history.go(-depth); else shut(); }
    function step() { if (cur) list(); else shut(); }
    window.addEventListener('popstate', function () {
      if (!box) return;
      var d = history.state && history.state.azRooms || 0;
      if (d > depth) return; depth = d;   // 앞으로 가기는 그대로
      if (after || !d) shut(); else step();
    });
    function shut() {
      if (!box) return;
      box.remove(); box = null; cur = null; depth = 0; document.documentElement.style.overflow = ''; document.removeEventListener('keydown', key);
      if (from && from.isConnected) try { from.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ }
      var f = after; after = null; if (f) f();
    }

    function list() {
      cur = null;
      var n = shell('ro-list', '집 구경'), top = el('div', 'ro-top'), h = el('h1', '', '집 구경'), x = el('button', 'ro-ic'), u = el('ul', 'ro-homes'), p = H.prog();
      x.innerHTML = X; x.setAttribute('aria-label', '닫기'); x.addEventListener('click', function () { leave(); });
      top.appendChild(h); top.appendChild(x); n.appendChild(top); n.appendChild(el('p', 'ro-lead', LEAD)).style.color = 'var(--ink-soft)';
      homes().forEach(function (r) {
        var li = el('li'), b = el('button');   // 소품 개수·보유 수는 적지 않음(12/26 가르시아 "별로")
        b.appendChild(photo(r.id, VIEW[r.id].a, 4 / 3, '', 'list')); b.appendChild(el('b', '', r.name));
        b.addEventListener('click', function () { at = box.scrollTop; push(); room(r); });
        li.appendChild(b); u.appendChild(li);
      });
      n.appendChild(u); box.scrollTop = at; focus(h);
    }

    function items(r) { return r.items.map(function (id) { return AZ.byId(AZ.ITEMS, id); }).filter(function (i) { return i && !i.gone && AZ.artSrc(i.spr); }); }
    function room(r) {
      cur = r; seen[r.id] = 1; if (Object.keys(seen).length >= 3) track('room3');
      var n = shell('ro-room', r.name), hero = el('div', 'ro-hero'), s = el('div', 'ro-shots'), cnt = el('span', 'ro-cnt'), b = el('button', 'ro-ic'), v = VIEW[r.id];
      s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', '방 사진 셋');
      b.innerHTML = BACK; b.setAttribute('aria-label', '목록으로'); b.addEventListener('click', back);
      [v.a, v.b, null].forEach(function (q, i) { var d = photo(r.id, [0, 0, 500], 1.25, r.name + ' 사진 ' + (i + 1), 'room'); d.view = q; s.appendChild(d); });
      hero.appendChild(s); hero.appendChild(b); hero.appendChild(cnt); n.appendChild(hero);
      function count() { cnt.textContent = (Math.round(s.scrollLeft / (s.clientWidth || 1)) + 1) + ' / 3'; }
      s.addEventListener('scroll', count, { passive: true });
      var f = el('div', 'ro-info'), h = el('h1', '', r.name); f.appendChild(h);
      if (r.line && r.line !== r.name) f.appendChild(el('p', '', r.line));
      f.appendChild(el('h2', '', '이 방에 있는 것'));
      var u = el('ul', 'ro-has'), p = H.prog(), rank = function (i) { return i.mile && !own(i) ? i.mile.d - (p.days || 0) : own(i) ? 900 : 500; };   // 곧 받을 것부터, 가진 것은 끝에
      var its = items(r).map(function (i, k) { return [rank(i), k, i]; }).sort(function (a, c) { return a[0] - c[0] || a[1] - c[1]; }).map(function (q) { return q[2]; }), more = null;
      its.forEach(function (i, k) { var li = row(i); if (its.length > 7 && k >= 6) li.hidden = true; u.appendChild(li); });
      f.appendChild(u);
      if (its.length > 7) { more = el('button', 'ro-more', (its.length - 6) + '개 더 보기'); more.addEventListener('click', function () { Array.prototype.forEach.call(u.children, function (l) { l.hidden = false; }); more.remove(); }); f.appendChild(more); }
      n.appendChild(f);
      var ft = el('div', 'ro-foot'), go = el('button', 'ro-go', '놀러 가기'); ft.appendChild(go); n.appendChild(ft);
      go.addEventListener('click', function () { track('visit'); at = 0; leave(function () { H.go(AZ.SHOWROOMS.indexOf(r)); }); });
      box.scrollTop = 0; fit(); count(); focus(h);
    }
    // 칸 모양이 화면마다 달라서 보는 자리 가운데를 맞춤. 셋째는 방 전체
    function fit() {
      if (!box) return;
      Array.prototype.forEach.call(box.querySelectorAll('.ro-shots .ro-ph'), function (d) {
        var hw = d.clientHeight / d.clientWidth || 1.25, v = d.view, q, w, h0;
        if (!v) { w = Math.max(500, RATIO / hw); q = [250 - w / 2, RATIO / 2 - w * hw / 2, w]; }
        else { h0 = v[2] * 4 / 3; w = Math.min(v[2] * 1.08, h0 / hw); q = [v[0] + v[2] / 2 - w / 2, v[1] + h0 / 2 - w * hw / 2, w]; }
        put(d.firstChild, q, hw);
      });
    }
    window.addEventListener('resize', fit);

    function row(i) {
      var li = el('li'), im = el('img'), t = el('div'), mine = own(i), left = i.mile ? i.mile.d - (H.prog().days || 0) : 0, days = !mine && left > 0;
      im.addEventListener('error', function () { im.style.visibility = 'hidden'; im.dataset.lost = '1'; }); im.addEventListener('load', function () { im.style.visibility = ''; delete im.dataset.lost; });
      im.src = AZ.artSrc(i.spr); im.alt = ''; im.loading = 'lazy';
      t.appendChild(el('b', '', i.name)); t.appendChild(el('small', '', mine ? '나도 있어요' : days ? left + '일 더 걸으면 받아요' : AZ.wantText(i.need, H.prog())));
      li.appendChild(im); li.appendChild(t);
      if (days && H.mi()) {
        var w = el('button', 'ro-wish'); w.innerHTML = HEART + '<span>찜</span>'; w.setAttribute('aria-label', i.name + ' 찜'); w.dataset.id = i.id; w.setAttribute('aria-pressed', String(wished() === i.id));
        w.addEventListener('click', function () {   // 찜은 하나 — 다른 것을 찜하면 바뀜
          var on = wished() !== i.id; H.mi().setWish(on ? i.id : ''); if (on) track('wish');
          Array.prototype.forEach.call(box.querySelectorAll('.ro-wish'), function (q) { q.setAttribute('aria-pressed', String(wished() === q.dataset.id)); });
          say(on ? '찜한 ' + i.name + '까지 ' + left + '일' : '찜을 뺐어요');
        });
        li.appendChild(w);
      }
      return li;
    }
    function say(t) { var o = box.querySelector('.ro-say'); if (!o) { o = el('p', 'ro-say'); o.setAttribute('role', 'status'); box.appendChild(o); } o.textContent = t; clearTimeout(sayT); sayT = setTimeout(function () { o.remove(); }, 2200); }

    return { open: function () { if (box || !homes().length) return false; at = 0; track('open'); push(); list(); return true; }, on: function () { return !!box; } };
  };
})();
