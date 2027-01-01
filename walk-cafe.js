// 산책 끝 멍카페(시험) — 1/1 가르시아 "산책 끝 카페 만들기". 산책 한 번에 멍푸치노 한 잔.
// 켜 둔 휴대폰(walk-cafe-sian.html)에서만 산책 끝 화면에 [한 잔 하고 갈까?]가 나온다 — 안 켠 사람에겐 아무것도 안 바뀐다.
// 산책 기록은 읽기만 하고, 이 휴대폰 한 칸(walson_cafe_try {on, dog, cups: [{id, day}]})에만 적는다. 보내는 것 없음.
(function () {
  'use strict';
  var KEY = 'walson_cafe_try', MIN = 5;   // 별과 같은 5분(Claude 안)
  function read() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; } o = o && typeof o === 'object' ? o : {}; if (!Array.isArray(o.cups)) o.cups = []; return o; }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function walks() { var S = window.WalsonStore; return S ? (S.walksSeen ? S.walksSeen() : S.walks()) : []; }
  function idOf(w) { return WalsonStore.walkId(w); }
  function dayOf(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function good(w) { return !!w && w.logged !== 'after' && (Number(w.durationMin) || 0) >= MIN; }   // 잰 산책만
  // 아직 안 마신 산책이면 {id, min}, 아니면 null
  function cup(id) {
    var w = walks().filter(function (x) { return x && idOf(x) === String(id); })[0];
    return good(w) && !read().cups.some(function (c) { return c.id === String(id); }) ? { id: String(id), min: Math.round(w.durationMin) } : null;
  }
  window.WalsonCafe = {
    on: function () { return read().on === 1; },
    turn: function (on) { var o = read(); o.on = on ? 1 : 0; return write(o); },
    dog: function (k) { var o = read(); if (k) { o.dog = k; write(o); } return o.dog || ''; },
    cup: cup,
    take: function (id) { if (!cup(id)) return; var o = read(); o.cups.push({ id: String(id), day: dayOf(Date.now()) }); o.cups = o.cups.slice(-60); write(o); },
    // 지난 일곱 날 — [{day, walk, cup}] (오늘이 마지막)
    week: function () {
      var cups = read().cups, out = [], ws = walks().filter(good);
      for (var i = 6; i >= 0; i--) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); var k = dayOf(d); out.push({ day: k, walk: ws.some(function (w) { return w.endedAt ? dayOf(w.endedAt) === k : w.date === k; }), cup: cups.some(function (c) { return c.day === k; }) }); }
      return out;
    },
    // 산책 끝 화면(walk-end-3.js)의 단추 줄에 한 칸
    mount: function (row, w, leave) {
      if (!row || !this.on() || !w || !cup(idOf(w))) return;
      var b = document.createElement('button'), x = row.querySelector('.e3-close'); b.type = 'button'; b.className = 'main e3-cafe'; b.textContent = '한 잔 하고 갈까?'; b.style.flexGrow = 1.8;
      if (x) { x.classList.remove('main'); x.classList.add('sub'); }
      b.addEventListener('click', function () { leave('bulmeong-sian.html?cafe=1&walk=' + encodeURIComponent(idOf(w))); }); row.appendChild(b);
    }
  };
})();
