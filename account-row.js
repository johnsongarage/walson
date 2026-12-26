// 톱니 판 맨 위 로그인·로그아웃 한 줄(12/24 가르시아 "로그인 로그아웃을 하는 버튼을 만들어야하지 싶은데") — [산책] 톱니(quick-set.js) · [아지트] 톱니(azit.html).
//   예전엔 워킹패스 맨 아래 [내 기록 지키기]까지 들어가야 있었다. 로그인은 login.html(가입한 사람만), 새 가입·탈퇴·지금 저장은 그대로 profile.html.
//   로그아웃해도 이 휴대폰 기록은 그대로(account.js logout). 샘플을 보는 중·가입이 꺼져 있으면 안 보임. account.js는 늦게 읽히니 열 때마다 다시 살핌
(function () {
  'use strict';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('acrow-css')) return;
    var s = el('style'); s.id = 'acrow-css';
    s.textContent = '.acrow{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;margin:0;padding:4px 0;color:var(--ink)}.acrow[hidden]{display:none}' +
      '.acrow p{margin:0;min-width:0;font-size:16px;font-weight:700;line-height:1.4;word-break:keep-all;overflow-wrap:anywhere}.acrow small{display:block;font-size:14px;font-weight:500;color:var(--ink-soft)}' +
      '.acrow .acrow-b{flex:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border-radius:12px;font:inherit;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;background:none;color:var(--ink);border:1.5px solid var(--line,currentColor)}' +
      '.acrow .acrow-b:focus-visible{outline:2px solid var(--accent);outline-offset:2px}';
    document.head.appendChild(s);
  }
  window.WalsonAccountRow = function (btn) {   // btn = 톱니 단추(누를 때 다시 그림) → 줄을 돌려준다
    css();
    var r = el('div', 'acrow'), said = ''; r.hidden = true; r.setAttribute('role', 'group'); r.setAttribute('aria-label', '계정');
    function paint() {
      var A = window.WalsonAccount, C = window.WALSON_CONFIG || {}, S = window.WalsonStore, on = !!(A && A.signedIn());
      r.hidden = !A || !C.account || !!(S && S.sampleOn && S.sampleOn()); if (r.hidden) return;
      r.textContent = '';
      var p = el('p', '', on ? (A.state() || {}).name || '카카오 계정' : '로그인 안 했어요'); p.setAttribute('role', 'status');
      p.appendChild(el('small', '', on ? '카카오로 로그인돼 있어요' : said || (C.account === true ? '카카오로 시작하면 폰을 바꿔도 그대로예요' : '초대받아 가입했다면 기록이 이어져요'))); r.appendChild(p);
      var b = el(on ? 'button' : 'a', 'acrow-b', on ? '로그아웃' : '로그인');
      if (!on) { b.href = 'login.html?go=1'; b.style.cssText = 'background:#FEE500;color:rgba(0,0,0,.85);border-color:#FEE500'; }   // 카카오 노랑은 style로 — 블랙 변환이 손대지 않게
      else {
        b.type = 'button';
        b.addEventListener('click', function () {
          if (!confirm('로그아웃할까요?\n이 휴대폰 기록은 그대로 있어요.')) return;
          b.disabled = true;
          var end = function () { said = '로그아웃했어요. 기록은 그대로예요'; paint(); }; A.logout().then(end, end);
        });
      }
      r.appendChild(b);
    }
    if (btn) btn.addEventListener('click', paint);
    window.addEventListener('load', paint); paint();
    return r;
  };
})();
