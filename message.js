// 가입한 사람에게 온 소식 — 전역 window.WalsonMsg. (2026-12-23 가르시아 "앱에 넣기" — 시안 message-sian.html)
// [산책]: 머리에 편지 단추(편지 · 달력 · 톱니 — "위쪽에 나란히") + 안 읽은 수, '꼭 알림'은 읽을 때까지 띠. 누르면 알림 화면 message.html.
// 카카오로 로그인한 휴대폰에서만(account.js) — 서버 함수(hq walson/docs/supabase-message.sql)가 없거나 닿지 못하면 아무것도 안 보인다.
// 서버에 가는 것: 내가 읽은 소식 번호와 이벤트 소식 동의뿐. 이 휴대폰엔 저장하지 않는다(앱을 켠 동안만 sessionStorage에 마지막 목록).
(function () {
  var KEY = 'walson_msg';
  var A = window.WalsonAccount;
  function ready() { return !!(A && A.rpc && A.signedIn()); }
  function uid() { return ((A.state() || {}).uid) || ''; }
  function keep(r) { try { sessionStorage.setItem(KEY, JSON.stringify({ uid: uid(), r: r })); } catch (e) { /* 이번만 */ } return r; }
  function last() { try { var c = JSON.parse(sessionStorage.getItem(KEY)); return c && c.uid === uid() ? c.r : null; } catch (e) { return null; } }
  function list() { return A.rpc('walson_msg_list').then(function (r) { if (!r || !Array.isArray(r.items)) throw new Error('알림을 불러오지 못했어요.'); return keep(r); }); }
  function read(id) {
    var c = last(); if (c) { c.items.forEach(function (m) { if (m.id === id) m.read = true; }); keep(c); }
    return A.rpc('walson_msg_read', { p_id: id });
  }
  function ad(on) { return A.rpc('walson_msg_ad', { p_on: on }); }
  // 내 회원 번호(계정 고유값 앞 8자) — 닉네임이 겹쳐도 운영자가 사람을 가리게(12/23). 서버 walson_msg_code와 같은 모양
  function code() { var u = uid().replace(/-/g, '').slice(0, 8).toUpperCase(); return u.length === 8 ? u.slice(0, 4) + '-' + u.slice(4) : ''; }
  function title(m) { return (m.kind === 'ad' ? '(광고) ' : '') + m.title; }
  window.WalsonMsg = { ready: ready, list: list, last: last, read: read, ad: ad, title: title, code: code,
    label: { must: '꼭 알림', news: '새 소식', ad: '이벤트', me: '나에게 온 소식' } };

  // ── [산책] 편지 단추와 띠 ──
  var gear = document.getElementById('set-btn');
  if (!gear || !/(^|\/)(index(\.html)?)?$/.test(location.pathname) || !ready()) return;
  var CSS =
    '.msg-btn{position:relative;text-decoration:none;}' +
    '.msg-btn .msg-n{position:absolute;right:1px;top:1px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#f2b52f;color:#2c2018;font:700 12px/18px Pretendard,-apple-system,sans-serif;text-align:center;}' +
    '.msg-btn .msg-n[hidden]{display:none;}' +
    '.msg-band{position:fixed;z-index:41;left:14px;right:14px;top:calc(142px + env(safe-area-inset-top, 0px));max-width:520px;margin:0 auto;display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 14px;border:1px solid #f2b52f;border-radius:6px;' +
      'background:var(--panel,#fffdf8);color:var(--ink,#2c2018);text-decoration:none;font-size:15px;font-weight:600;}' +
    '.msg-band small{flex:none;padding:2px 7px;border-radius:4px;background:#f2b52f;color:#2c2018;font-size:12px;}' +
    '.msg-band span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
    'body.msg-must .filmrel{top:calc(200px + env(safe-area-inset-top, 0px));}';
  var btn = null, band = null;
  function draw(r) {
    var fresh = r.items.filter(function (m) { return !m.read; }), must = fresh.filter(function (m) { return m.kind === 'must'; })[0];
    if (!btn) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      btn = document.createElement('a'); btn.className = 'gear msg-btn'; btn.href = 'message.html';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/></svg><span class="msg-n" hidden></span>';
      var tools = gear.parentNode, cal = tools.querySelector('.wsh-cal');   // walk-sky-home.js가 만든 [달력 · 톱니] 칸, 없으면 톱니 앞
      tools.insertBefore(btn, cal || gear);
    }
    var n = btn.querySelector('.msg-n'); n.hidden = !fresh.length; n.textContent = fresh.length > 9 ? '9+' : fresh.length;
    btn.setAttribute('aria-label', '알림' + (fresh.length ? ' — 안 읽은 것 ' + fresh.length + '개' : ''));
    if (band) { band.remove(); band = null; }
    document.body.classList.toggle('msg-must', !!must);
    if (must) {
      band = document.createElement('a'); band.className = 'msg-band'; band.href = 'message.html#m' + must.id;
      band.innerHTML = '<small>꼭</small><span></span><i aria-hidden="true" style="font-style:normal">›</i>'; band.querySelector('span').textContent = must.title;
      document.body.appendChild(band);
    }
  }
  function refresh() { var c = last(); if (c) draw(c); list().then(draw, function () { /* 서버에 닿지 못하면 그대로 */ }); }
  refresh();
  window.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
})();
