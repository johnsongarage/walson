// 이사 상자 · 집들이 할 일(2026-12-23 가르시아 "시안대로 앱에 넣어줘" — 시안 move-in-sian.html) — 첫날 산책 전에도 방 꾸미는 재미.
//   방 아래 한 줄(azit.html walkLine)에 [열기]·[보기]로만 뜨고, 누르면 아래에서 올라오는 창 하나.
//   ① 이사 상자 3개 — 창을 닫지 않고 이어서 하나씩 고르면(12/24 가르시아 "3개를 한번에 열어주는걸로 · 꾸미기를 안하고 바로 배치해서 헷갈릴수도" → "그 흐름으로 만들기")
//      한꺼번에 방에(12/25 '자리를 바꿔 볼까요?'는 뺌 — 첫날 줄이기, 옮기기는 [꾸미기]·집들이 할 일에) → 첫 소개 중이면 첫 산책 카드(boxEnd). 안 고른 둘은 산책 선물 상자에 그대로 남음. 이미 가진 소품은 처음 만들 때 다른 것으로 바꿔 둠
//   ② 할 일 다섯 — 하면 소품 하나씩. 받을 소품이 다 있는 할 일은 안 만듦(예전부터 쓰던 사람)
//   ③ 모델하우스 세 집 투어 — 걸은 날 가구(azit-room.js MILESTONES)를 하나 찜 → 방 아래 한 줄에 '찜한 ○○까지 n일'
// 저장: walson_movein(카카오 저장·기록 옮기기에도 — backup.js·cloud-backup.js), 받은 소품은 petwalk_gift_v1 got(AZ.giveItem).
(function () {
  'use strict';
  var KEY = 'walson_movein';
  var BOX = [
    { q: '어디에 앉힐까요?', o: ['cushion_blue', 'donut_cushion', 'house_bed_fluffy', 'cushion_mint', 'house_bed_flat'] },   // 앞에서 셋이 보임(12/30 노란 방석·꽃 방석 뺌)
    { q: '뭘 놓을까요?', o: ['table_small', 'shelf_cubby', 'shelf_ladder', 'basket', 'basket_wicker', 'house_robot'] },
    { q: '바닥엔 뭘 깔까요?', o: ['rug', 'cozy_rug', 'mat', 'house_blanket', 'cozy_blanket'] }
  ];
  var LAST = '산책 갔다가 여기로 오면 되지?';   // 상자를 다 놓은 뒤 — 바로 이어 첫 산책 카드가 뜬다(1/2 가르시아 "우리집이다 라기보다 좀더 뻔하지 않은 말")
  var TODO = [
    { id: 'move', t: '소품 3개 옮기기', go: '옮기기', gift: ['plant', 'hanging_plant', 'house_lavender', 'house_flowers'] },
    { id: 'wall', t: '벽 색 바꾸기', go: '고르기', gift: ['mirror_wall', 'house_clock', 'house_calendar'] },
    { id: 'dog', t: '사진으로 우리 개 그리기', go: '그리기', gift: ['photo', 'throne', 'house_vase'] },
    { id: 'visit', t: '모델하우스 구경하기', go: '구경하기', gift: ['donut_cushion', 'cozy_basket', 'house_shoes'] },
    { id: 'walk', t: '첫 산책 다녀오기', sub: '버섯 램프와 선물 상자가 와요' }
  ];
  // 방 그림 = 앱 모델하우스를 우리 개 자리만 비우고 찍은 것(icons/azit-room/tour_*.webp). at = 우리 개 발 자리(그림 %)
  var TOUR = [
    { k: 'home', n: '살림왕 집사네', p: '꾸준히 걸으면 살림이 늘어요.', at: [62, 76, 8], say: '소파다! 올라가도 돼?', it: ['house_sofa', 'house_plant', 'coffee_machine'] },
    { k: 'night', n: '밤마실 멍라운지', p: '벽 색 하나로 분위기가 확 바뀌어요.', at: [48, 78, 8], say: '여기 간식 냄새 나', it: ['garland', 'house_bench', 'house_rug'] },
    { k: 'garden', n: '마당 있는 멍하우스', p: '오래 걸으면 마당까지 생겨요.', at: [38, 72, 5.2], say: '마당이 있어!', it: ['house_table', 'house_fridge', 'park_bench'] }
  ];
  var CSS = '.mi-back{position:fixed;inset:0;z-index:4060;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,14,18,.28);animation:miIn .2s ease both}' +
    '.mi-back.see{background:rgba(20,14,18,.06)}.mi-back.dim{background:rgba(20,14,18,.55)}@keyframes miIn{from{opacity:0}}@keyframes miUp{from{transform:translateY(28px)}}' +
    '.mi{position:relative;width:min(480px,100%);max-height:92vh;max-height:92dvh;overflow-y:auto;box-sizing:border-box;background:var(--bg);color:var(--ink);border:1px solid var(--panel-border,var(--line));border-bottom:0;border-radius:16px 16px 0 0;box-shadow:0 8px 24px rgba(var(--shadow-rgb,44,32,24),.22);padding:20px 16px calc(16px + env(safe-area-inset-bottom));animation:miUp .28s cubic-bezier(.2,1.1,.4,1) both}' +
    '@media (prefers-reduced-motion:reduce){.mi,.mi-back{animation:none}}' +
    '.mi-step{margin:0 48px 4px 0;font-size:15px;font-weight:700;color:var(--ink-soft)}.mi h2{margin:0 48px 4px 0;font-size:21px;font-weight:800;line-height:1.35;word-break:keep-all}.mi h2:focus{outline:none}' +
    '.mi-p{margin:0 0 14px;font-size:16px;line-height:1.5;color:var(--ink-soft);word-break:keep-all}' +
    '.mi-x{position:absolute;right:8px;top:12px;width:44px;height:44px;border:0;background:none;color:var(--ink-soft);font:inherit;font-size:24px;line-height:1;cursor:pointer}' +
    '.mi-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mi-cards.two{grid-template-columns:repeat(2,minmax(0,1fr))}' +
    '.mi-card{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;padding:10px 6px 12px;border:1px solid var(--soft-line,rgba(90,70,50,.22));border-radius:16px;background:var(--panel);color:var(--ink);font:inherit;cursor:pointer}' +
    '.mi-card img{width:100%;height:84px;object-fit:contain}.mi-card b{font-size:15px;font-weight:700;line-height:1.3;text-align:center;word-break:keep-all}.mi-card small{font-size:14px;color:var(--ink-soft)}' +
    '.mi-card[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--ink);background:var(--accent-tint)}.mi-card:disabled{opacity:.6;cursor:default}.mi-card:active{transform:scale(.97)}' +
    '.mi-btn{display:block;width:100%;min-height:52px;margin-top:14px;border:0;border-radius:16px;background:var(--hl);color:var(--hl-ink);font:inherit;font-size:17px;font-weight:800;cursor:pointer}' +
    '.mi-off{display:block;margin:10px auto 0;min-height:44px;padding:0 14px;border:0;background:none;color:var(--ink-soft);font:inherit;font-size:15px;cursor:pointer}' +
    '.mi ul{list-style:none;margin:8px 0 0;padding:0}.mi li{display:flex;align-items:center;gap:12px;min-height:64px;border-top:1px solid var(--soft-line,rgba(90,70,50,.16))}.mi li:first-child{border-top:0}' +
    '.mi li img{flex:none;width:44px;height:44px;object-fit:contain}.mi li span{flex:1;min-width:0;font-size:16px;font-weight:700;line-height:1.35;word-break:keep-all}.mi li small{display:block;font-size:14px;font-weight:500;color:var(--ink-soft)}.mi li.got{opacity:.55}' +
    '.mi li button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:14px;background:var(--accent-tint);color:var(--ink);font:inherit;font-size:15px;font-weight:700;cursor:pointer}.mi li button.get{background:var(--hl);color:var(--hl-ink)}' +
    '.mi-room{position:relative;margin:-20px -16px 16px;aspect-ratio:429/322;background:#d3c4ae;border-radius:15px 15px 0 0;overflow:hidden}.mi-room>img.bg{width:100%;height:100%;object-fit:contain;display:block}' +
    '.mi-room .dog{position:absolute;transform:translate(-50%,-100%)}.mi-room .dog img{display:block;width:100%}' +
    '.mi-room .say{position:absolute;transform:translate(-50%,-100%);padding:6px 11px;border:1.5px solid #2a2026;border-radius:12px;background:#fff;color:#2a2026;font-size:15px;font-weight:700;white-space:nowrap}' +
    '.mi-room+.mi-step{margin-right:0}.mi-room~.mi-x{right:8px;top:8px;border-radius:50%;background:rgba(255,255,255,.85);color:#2a2026}';

  function josa(w, a, b) { var c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }

  // H — azit.html이 주는 것: AZ · prog() · on() · sig()(지금 벽 색) · hasDog() · add([id…], 다 놓은 뒤) · say(글) · undo(글, 되돌리는 일) · goMove() · goWall() · goDog() · goWalk() · dog()(우리 개 그림) · redraw() · calm()(창을 띄워도 되는 때) · boxEnd()(상자를 다 놓은 뒤)
  window.WalsonMovein = function (H) {
    var AZ = H.AZ, nextT = 0, pickT = 0, onClose = null, st = null, back = null, lastFocus = null, styled = false;
    try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { st = null; }
    if (!st || !Array.isArray(st.box) || !Array.isArray(st.todo)) st = null;
    function it(id) { return AZ.byId(AZ.ITEMS, id); }
    function own(id) { var i = it(id); return !!i && AZ.hasItem(i, H.prog()); }
    function free(id) { var i = it(id); return !!i && !i.gone && !own(id); }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 이 화면에서만 */ } }
    function track(s, how) { try { if (window.WalsonTrack) WalsonTrack.send('azit_movein', { s: s, how: how || '' }); } catch (e) { /* 통계 실패는 무시 */ } }
    if (!st) {
      if (!AZ.giftMode() || (AZ.adminOn && AZ.adminOn())) return null;   // 샘플·편집·관리자 모드에선 만들지 않음(다 가진 것으로 보여서)
      var held = {};
      st = { v: 1, box: BOX.map(function (b, k) { return { k: k, o: b.o.filter(free).slice(0, 3), p: '' }; }).filter(function (b) { return b.o.length > 1; }), todo: [], mv: [], done: {}, got: {}, sig: H.sig(), wish: '', end: 0 };
      TODO.forEach(function (t) {
        if (t.id === 'walk') { if (!(H.prog().days > 0)) st.todo.push({ id: 'walk', g: '' }); return; }
        var g = t.gift.filter(function (id) { return free(id) && !held[id]; })[0]; if (!g) return;
        held[g] = 1; st.todo.push({ id: t.id, g: g });
      });
      save();
    }
    st.box.forEach(function (b) { if (b.k === 0 && !b.p && b.o.indexOf('cushion_yellow') >= 0) { var o = BOX[0].o.filter(free).slice(0, 3); if (o.length > 1) { b.o = o; save(); } } });   // 12/30 아직 안 연 상자는 새 방석으로
    function def(id) { return TODO.filter(function (t) { return t.id === id; })[0]; }
    function boxes() { return st.end ? [] : st.box.filter(function (b) { return !b.p; }); }
    function check() {   // 한 것 표시 — 새로 끝난 게 있으면 true
      if (st.end) return false;
      var n = 0;
      function dn(id, ok) { if (ok && !st.done[id]) { st.done[id] = 1; n++; track('todo', id); } }
      dn('move', st.mv.length >= 3); dn('wall', H.sig() !== st.sig); dn('dog', H.hasDog()); dn('walk', H.prog().days > 0);
      if (n) save();
      return !!n;
    }
    function openTodo() { return st.end ? [] : st.todo.filter(function (t) { return t.id === 'walk' ? !st.done.walk : !st.got[t.id]; }); }
    function ready() { return openTodo().filter(function (t) { return t.id !== 'walk' && st.done[t.id]; }); }
    function toDo() { return openTodo().filter(function (t) { return t.id !== 'walk'; }); }   // 산책만 남으면 창을 접고 원래 줄(다음 산책에 선물 상자)로

    // 방 아래 한 줄 — { t, s, b, hot } 또는 null(원래 줄). gifts = 안 연 산책 선물 수
    function line(gifts) {
      check(); if (st.end) return null;
      var b = boxes().length;
      if (b) return { t: '<b>이사 상자 ' + b + '개</b>가 와 있어요', s: '하나씩 골라 방에 놓아 봐요', b: '열기', hot: true };
      if (gifts) return null;
      if (!(H.prog().days > 0)) return null;   // 12/26 할 일은 첫 산책 뒤에 — 첫날은 '산책 가자' 하나만(그 전에 한 것은 세어 두었다가 그때 받음)
      var r = ready();
      if (r.length) return { t: '<b>' + def(r[0].id).t + '</b> 다 했어요', s: josa(it(r[0].g).name, '을', '를') + ' 받아요', b: '받기', hot: true };
// 12/26 할 일 목록은 권하지 않음 — 스스로 한 것이 채워지면 위 [받기]만
      return null;
    }
    function wish() {   // 찜한 가구 — 아직 안 왔으면 '찜한 ○○까지 n일'
      var w = st.wish && it(st.wish); if (!w || !w.mile || own(w.id)) return '';
      var left = w.mile.d - (H.prog().days || 0); return left > 0 ? '찜한 ' + w.name + '까지 ' + left + '일' : '';
    }

    var wb = null;   // 휴대폰 뒤로 가기는 이 창만(12/29, WalsonBack = quick-set.js)
    function close() { if (!back) return; if (wb) { wb.done(); wb = null; } clearTimeout(pickT); back.remove(); back = null; document.removeEventListener('keydown', key); if (lastFocus && lastFocus.isConnected) try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ }
      var f = onClose; onClose = null; if (f) f(); homeFocus();
    }
    function key(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab' || !back) return;   // 뒤에 있는 아지트로 넘어가지 않게(12/29)
      var f = Array.prototype.filter.call(back.querySelectorAll('button,a[href]'), function (b) { return !b.disabled && b.offsetParent; }), a = document.activeElement; if (!f.length) return;
      if (e.shiftKey ? a === f[0] || f.indexOf(a) < 0 : a === f[f.length - 1] || !back.contains(a)) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    }
    function homeFocus() { setTimeout(function () {   // 연 단추가 사라졌으면 방 아래 줄·꾸미기로
      var a = document.activeElement; if (back || (a && a !== document.body && a.offsetParent)) return;
      ['wl-open', 'wl-house', 'addbtn'].some(function (id) { var b = document.getElementById(id); if (!b || !b.offsetParent) return false; b.focus({ preventScroll: true }); return true; });
    }, 80); }
    function sheet(title, dim) {
      if (!styled) { var c = el('style'); c.textContent = CSS; document.head.appendChild(c); styled = true; }
      if (!back) { lastFocus = document.activeElement; document.addEventListener('keydown', key); back = el('div', 'mi-back'); back.addEventListener('click', function (e) { if (e.target === back) close(); }); document.body.appendChild(back); if (window.WalsonBack) wb = window.WalsonBack(function () { wb = null; close(); }); }
      back.classList.toggle('dim', !!dim); back.classList.remove('see'); back.innerHTML = '';
      var m = el('div', 'mi'), h = el('h2', '', title), x = el('button', 'mi-x', '×');
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title); h.tabIndex = -1;
      x.setAttribute('aria-label', '닫기'); x.addEventListener('click', close);
      m.appendChild(h); m.appendChild(x); back.appendChild(m); try { h.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ }
      return { m: m, h: h };
    }
    function pic(id) { var im = el('img'); im.src = AZ.artSrc(it(id).spr) || ''; im.alt = ''; return im; }
    function give(id, say) { AZ.giveItem(id); H.add([id]); H.redraw(); setTimeout(function () { H.say(say); }, 350); }

    function whenCalm(ms, f) {   // 꾸미기·집 구경 중이면 내 방으로 돌아온 뒤에
      clearTimeout(nextT);
      nextT = setTimeout(function look() { if (back || !H.calm()) { nextT = setTimeout(look, 700); return; } f(); }, ms);
    }
    function turn(id, ms, f) { asking = false; WalsonQueue.once(id, f, ms); }   // 저절로 뜨는 창은 차례대로(notice-queue.js)
    var asking = false;   // 상자를 다 놓고 '자리를 바꿔 볼까요?'를 물어 줄을 설 때까지 — 소품이 놓이는 동안엔 방이 다른 카드를 안 띄움(12/25)
    function place() {   // 고른 것들을 한꺼번에 방에(중간에 닫았으면 고른 만큼만)
      var ids = st.pk || [], all = !boxes().length; if (!ids.length) return;
      ids.forEach(function (id) { AZ.giveItem(id); st.box.forEach(function (b) { if (b.p === id) track('box' + (b.k + 1), id); }); });   // 여기서 받음 — 그전엔 다시 고를 수 있음(12/26)
      st.pk = []; save(); if (all) asking = true;
      H.redraw();
      H.add(ids, function () { H.say(all ? LAST : '우리 집에 어울려!'); if (all) turn('end', 2600, function () { H.boxEnd(); H.redraw(); }); });
    }
    // 방 안에 쌓인 상자(1/2 가르시아 "상자도 방에 앱에 넣기", 시안 first-room-sian.html) — 하나 고를 때마다 바로 놓고 우리 개가 써 본 뒤 다음 상자가 이어 열림. 방 쪽 일은 azit.html MB
    function tryOut(b, id) {
      var last = !boxes().length;
      AZ.giveItem(id); if (last) asking = true;
      H.redraw();
      H.add([id], function () {
        H.room.use(id, function () {   // 다시 고르기 — 방금 놓은 것을 도로 넣고 같은 상자를
          H.take(id); b.p = ''; asking = false; save(); H.redraw(); openBox(id);
        }, function () {
          track('box' + (b.k + 1), id);
          if (!last) return H.room.open(openBox);
          H.room.end(); H.say(LAST, 3.2); turn('end', 3000, function () { H.boxEnd(); H.redraw(); });
        });
      });
    }
    function repick() {   // 바로 앞에 고른 것 하나 무르기 — 잘못 눌러도 되돌릴 수 있게(12/26 비평)
      clearTimeout(pickT);
      var id = (st.pk || []).pop(); if (!id) return;
      st.box.forEach(function (b) { if (b.p === id) b.p = ''; }); save(); openBox(id);
    }
    function openBox(was) {
      var room = H.room.on();
      clearTimeout(nextT); clearTimeout(pickT);
      var l = boxes(), b = l[0]; if (!b) return openList();
      var o = b.o.filter(free); if (!o.length) { b.p = '-'; save(); H.redraw(); return boxes().length ? openBox() : close(); }   // 그새 다 가지게 된 상자
      var B = BOX[b.k], s = sheet(B.q); s.m.insertBefore(el('p', 'mi-step', '이사 상자 ' + (st.box.length - l.length + 1) + ' / ' + st.box.length), s.h);
      s.m.appendChild(el('p', 'mi-p', o.length > 1 ? '하나만 골라요. 나머지는 산책하면 또 만날 수 있어요.' : '이걸 방에 놓아 봐요.'));
      onClose = room ? H.room.close : place;   // 방에서 고르는 중 ×·바깥 누르기 — 남은 상자는 방에 그대로
      if (room) back.classList.add('see');
      var t0 = Date.now(), c = el('div', 'mi-cards' + (o.length === 2 ? ' two' : ''));
      o.forEach(function (id) {
        var k = el('button', 'mi-card'); k.appendChild(pic(id)); k.appendChild(el('b', '', it(id).name)); if (id === was) k.setAttribute('aria-pressed', 'true');
        k.addEventListener('click', function () {
          if (b.p || Date.now() - t0 < 300) return;   // 앞 상자를 두 번 누른 손가락이 다음 상자를 고르지 않게
          b.p = id;
          if (room) { save(); k.setAttribute('aria-pressed', 'true'); pickT = setTimeout(function () { if (!back) return; onClose = null; close(); tryOut(b, id); }, 260); return; }
          (st.pk = st.pk || []).push(id); save();   // pk = 골랐지만 아직 방에 안 놓은 것(그새 앱을 닫아도 다음에 놓음)
          Array.prototype.forEach.call(c.children, function (x) { x.setAttribute('aria-pressed', String(x === k)); });
          var more = boxes().length; if (!more) { re.textContent = '다시 고르기'; re.style.visibility = ''; }   // 마지막 상자는 조금 머물러 무를 틈을 줌
          pickT = setTimeout(function () { if (!back) return; if (more) openBox(); else close(); }, more ? 320 : 1600);
        });
        c.appendChild(k);
      });
      s.m.appendChild(c);
      var pk = (st.pk || []).length, re = el('button', 'mi-off', '앞 상자 다시 고르기');
      if (!room && (pk || l.length === 1)) { if (!pk) re.style.visibility = 'hidden'; re.addEventListener('click', repick); s.m.appendChild(re); }
    }
    function openList() {
      check();
      var s = sheet('집들이 할 일'), ul = el('ul'); s.m.appendChild(el('p', 'mi-p', '하나 할 때마다 소품이 하나씩 와요.'));
      var rd = ready().length;   // 첫 산책을 맨 위, 혼자 진한 노랑으로(12/26) — 받을 것이 있으면 [받기]가 먼저
      st.todo.slice().sort(function (a, b) { return (b.id === 'walk') - (a.id === 'walk'); }).forEach(function (t) {
        var d = def(t.id), li = el('li'), walk = t.id === 'walk', got = walk ? !!st.done.walk : !!st.got[t.id], dn = !!st.done[t.id], tx = el('span', '', d.t);
        li.appendChild(pic(walk ? 'hotel_lamp' : t.g)); li.appendChild(tx);
        tx.appendChild(el('small', '', got ? '받았어요' : walk ? d.sub : dn ? it(t.g).name + ' 도착' : t.id === 'move' && st.mv.length ? st.mv.length + ' / 3개 옮겼어요' : t.id === 'move' ? '눌러서 고른 뒤 끌어요' : it(t.g).name));
        if (got) li.className = 'got';
        else {
          var b = el('button', dn || walk && !rd ? 'get' : '', dn ? '받기' : walk ? '산책 가기' : d.go);
          b.addEventListener('click', function () {
            if (dn) return claim(t);
            if (t.id === 'visit') return openTour(0);
            close(); (t.id === 'move' ? H.goMove : t.id === 'wall' ? H.goWall : t.id === 'dog' ? H.goDog : H.goWalk)();
          });
          li.appendChild(b);
        }
        ul.appendChild(li);
      });
      s.m.appendChild(ul);
      if (!ready().length) { var off = el('button', 'mi-off', '할 일 그만 보기'); off.addEventListener('click', function () { st.end = 1; save(); track('off'); close(); H.redraw(); H.undo('집들이 할 일을 접었어요', function () { st.end = 0; save(); H.redraw(); }); }); s.m.appendChild(off); }
    }
    function claim(t) {
      if (st.got[t.id]) return;
      var g = free(t.g) ? t.g : def(t.id).gift.filter(free)[0]; st.got[t.id] = 1; save(); track('get', t.id); close();
      if (g) give(g, toDo().length ? '우리 집에 어울려!' : '우리 집 완성!'); else H.redraw();   // 그새 다른 길로 다 받았으면 표시만
    }
    function openTour(k) {
      var h = TOUR[k], last = k === TOUR.length - 1, s = sheet(h.n, true), rm = el('div', 'mi-room'), bg = el('img', 'bg'), dg = el('div', 'dog'), di = el('img'), sy = el('div', 'say', h.say);
      bg.src = 'icons/azit-room/tour_' + h.k + '.webp'; bg.alt = h.n; di.src = H.dog(); di.alt = '';
      dg.style.cssText = 'left:' + h.at[0] + '%;top:' + h.at[1] + '%;width:' + h.at[2] + '%'; dg.appendChild(di);
      sy.style.cssText = 'left:' + Math.max(26, Math.min(74, h.at[0])) + '%;top:' + (h.at[1] - (h.at[2] > 6 ? 13 : 9)) + '%';
      rm.appendChild(bg); rm.appendChild(dg); rm.appendChild(sy); s.m.insertBefore(rm, s.h);
      s.m.insertBefore(el('p', 'mi-step', '모델하우스 ' + (k + 1) + ' / ' + TOUR.length), s.h);
      s.m.appendChild(el('p', 'mi-p', h.p + ' 갖고 싶은 가구를 하나 찜해 봐요.'));
      var c = el('div', 'mi-cards');
      h.it.forEach(function (id) {
        var i = it(id), k2 = el('button', 'mi-card'), sm = el('small'); k2.appendChild(pic(id)); k2.appendChild(el('b', '', i.name)); k2.appendChild(sm);
        k2.dataset.id = id; if (own(id)) { k2.disabled = true; } else k2.addEventListener('click', function () { st.wish = st.wish === id ? '' : id; save(); mark(); });
        c.appendChild(k2);
      });
      function mark() { Array.prototype.forEach.call(c.children, function (b) { var id = b.dataset.id, on = st.wish === id; b.setAttribute('aria-pressed', String(on)); b.lastChild.textContent = own(id) ? '있어요' : on ? '찜했어요' : it(id).mile.d + '일 걸으면'; }); }
      mark(); s.m.appendChild(c);
      var b = el('button', 'mi-btn', last ? '내 방으로' : '다음 집');
      b.addEventListener('click', function () {
        if (!last) return openTour(k + 1);
        st.done.visit = 1; save(); track('tour', st.wish); close(); H.redraw(); H.say(st.wish ? it(st.wish).name + ', 우리도 놓자!' : '우리 집도 꾸미자!');
      });
      s.m.appendChild(b);
    }
    if (st.pk && st.pk.length) whenCalm(1500, place);
    return {
      line: line, has: function () { check(); return H.prog().days > 0 && !!ready().length; }, wish: wish, asking: function () { return asking; }, boxes: function () { return boxes().length; }, state: function () { return st; },
      setWish: function (id) { st.wish = id && it(id) && it(id).mile && !own(id) ? id : ''; save(); H.redraw(); },   // 집 구경 카드에서 찜(12/26 azit-rooms.js)
      open: function () { if (boxes().length) return H.room.on() ? H.room.open(openBox) : openBox(); var r = ready(); if (r.length) return claim(r[0]); },
      moved: function (id) { if (st.end || st.done.move || st.mv.indexOf(id) >= 0) return; st.mv.push(id); save(); H.redraw(); },
      changed: function () { if (check()) H.redraw(); }
    };
  };
})();
