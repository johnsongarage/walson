// 돌봄 — 화면 오류 모으기 · 전체 공지 띠 · 문의하기 (2026-12-23 가르시아 "세 가지 만들기"). 전역 window.WalsonCare.
// <head> 맨 앞에서 불러온다(뒤에 오는 스크립트의 오류도 잡으려고). 서버: hq walson/docs/supabase-care.sql — 실행 전엔 띠도 기록도 없이 조용하다.
//
// 오류: 이 사이트 파일에서 난 오류만, 같은 오류는 휴대폰마다 하루 한 번, 하루 5개까지. 보내는 것은 화면 이름 · 오류 문구 · 파일 줄 · 휴대폰 종류뿐
//   (코드 속 이름이 아닌 따옴표 안 글자와 소수·긴 숫자는 지움 — 이름·메모·좌표가 섞이지 않게). 기기 번호는 안 보냄. '통계 보내지 않기'를 고른 사람은 이것도 안 보냄.
// 공지: 로그인과 상관없이 모두에게. 닫으면 그 공지는 다시 안 뜬다. 산책 중 화면엔 안 띄운다. 켜고 끄기는 care-admin.html.
// 문의: 카톡 채널을 열면서 문의 번호 · 휴대폰 종류 · 화면을 복사(무엇을 복사하는지 먼저 보여 줌).
(function () {
  'use strict';
  if (window.WalsonCare) return;
  var ERR = 'walson_err_sent', SEEN = 'walson_notice_seen', CACHE = 'walson_notice', DEV = 'walson_art_dev', queue = [], last = '', ready = false;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장 못 해도 진행 */ } }
  function page() { return (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function local() { return location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname); }
  function rpc(name, body) {
    var c = (window.WALSON_CONFIG || {}).cloudBackup;
    if (!c || !c.url || !window.fetch) return Promise.reject(new Error('config'));
    return fetch(c.url + '/rest/v1/rpc/' + name, { method: 'POST', keepalive: true, headers: { apikey: c.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  }
  function phone() {
    var u = navigator.userAgent, m, os = (m = /(?:iPhone|CPU) OS (\d+)[_.]?(\d*)/.exec(u)) ? '아이폰 iOS ' + m[1] + (m[2] ? '.' + m[2] : '') : (m = /Android (\d+)/.exec(u)) ? '안드로이드 ' + m[1] : /Macintosh/.test(u) ? (navigator.maxTouchPoints > 1 ? '아이패드' : '맥') : /Windows/.test(u) ? '윈도우' : '그 밖';
    var br = /KAKAOTALK/i.test(u) ? '카톡 안' : /Instagram/i.test(u) ? '인스타 안' : /NAVER/i.test(u) ? '네이버 앱' : /SamsungBrowser/i.test(u) ? '삼성 인터넷' : /CriOS|Chrome/i.test(u) ? '크롬' : /Safari/i.test(u) ? '사파리' : '그 밖';
    var app = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    return os + ' · ' + (app ? '홈 화면 앱' : br);
  }

  // ── 오류
  function clean(s) {
    return String(s || '').replace(/(["'`“‘])[^"'`”’]*(["'`”’])/g, function (q, a, b, i, all) { return /(reading|setting|property) $/.test(all.slice(0, i)) && /^.[\w$]{1,40}.$/.test(q) ? q : a + '…' + b; }).replace(/https?:\/\/\S+/g, '(주소)').replace(/\d+\.\d+/g, '#').replace(/\d{5,}/g, '#').slice(0, 160);
  }
  function where(s) {   // 이 사이트 파일이면 '파일?v=판:줄', 아니면 빈칸
    var i = String(s || '').indexOf(location.origin + '/'); if (i < 0) return '';
    var m = /^([^\s?#:)]*)(\?v=[\w.-]+)?[^\s:)]*(?::(\d+))?/.exec(String(s).slice(i + location.origin.length + 1));
    return m ? ((m[1] || 'index.html') + (m[2] || '') + (m[3] ? ':' + m[3] : '')).slice(0, 80) : '';
  }
  function off() { var c = get('walson_track_consent'); return c === 'no' || (c !== 'yes' && navigator.globalPrivacyControl === true); }
  function note(msg, src) {
    if (!src || !msg || /Script error|ResizeObserver loop|Failed to fetch|Load failed|NetworkError|AbortError|NotAllowedError|play\(\)/i.test(msg)) return;
    msg = clean(msg); last = msg + ' (' + src + ')';
    if (local() || off()) return;
    var day = new Date().toDateString(), key = msg + '|' + src, st; try { st = JSON.parse(get(ERR) || 'null'); } catch (e) { st = null; }
    if (!st || st.d !== day || !Array.isArray(st.k)) st = { d: day, k: [] };
    if (st.k.indexOf(key) >= 0 || st.k.length >= 5) return;
    st.k.push(key); set(ERR, JSON.stringify(st));
    queue.push({ p_page: page().slice(0, 40), p_msg: msg, p_src: src, p_ua: phone() }); if (ready) flush();
  }
  function flush() { queue.splice(0).forEach(function (q) { rpc('walson_care_err', q).catch(function () { /* 못 보내도 앱은 그대로 */ }); }); }
  window.addEventListener('error', function (e) { if (e.message) note(e.message, where(e.filename + ':' + e.lineno)); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; if (r && r.stack) note((r.name || 'Error') + ': ' + r.message, where(r.stack)); });

  // ── 모양(띠 · 문의 판) — 색은 고정: 첫 별 화면처럼 글씨 변수만 흰색인 화면에서 안 보이던 것
  function css() {
    if (document.getElementById('care-css')) return;
    var s = el('style'); s.id = 'care-css';
    // 공지 띠(12/23 가르시아 "가시성이 좀 떨어져" — 크림 바탕이 아지트·동네에 묻히던 것) — 왈슨 노랑으로 채우고 확성기 · '공지' 이름표
    s.textContent = '.care-band{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));z-index:2600;transform:translateX(-50%);box-sizing:border-box;width:min(calc(100vw - 16px),480px);display:flex;align-items:flex-start;gap:12px;padding:14px 4px 14px 14px;' +
      'border-radius:6px;background:#f2b52f;color:#2c2018;box-shadow:0 6px 20px rgba(0,0,0,.28);font:400 16px/1.5 Pretendard,-apple-system,"Malgun Gothic",sans-serif;word-break:keep-all;text-align:left;animation:careIn .35s ease-out}' +
      '@keyframes careIn{from{opacity:0;transform:translate(-50%,-24px)}}@media (prefers-reduced-motion:reduce){.care-band{animation:none}}' +
      '.care-ic{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#2c2018;color:#f2b52f}.care-ic svg{display:block;width:22px;height:22px}' +
      '.care-tx{flex:1;min-width:0}.care-tx b{display:block;font-size:14px;line-height:1.3;font-weight:700}.care-band p{margin:2px 0 0;font-weight:500;overflow-wrap:anywhere;white-space:pre-line}' +
      '.care-more{display:block;margin-top:4px;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:3px}a.care-tx{color:inherit;text-decoration:none}a.care-tx:focus-visible{outline:2px solid #2c2018;outline-offset:2px}.care-band button{margin-top:-8px}.care-band button,.care-x{flex:none;width:44px;height:44px;padding:0;border:0;background:none;color:#6b5a46;font-size:22px;line-height:1;cursor:pointer}.care-band button{color:#2c2018;font-size:24px}.care-band button:focus-visible{outline:2px solid #2c2018;outline-offset:-4px}' +
      '.care-bg{position:fixed;inset:0;z-index:10010;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.42)}' +
      '.care-sh{box-sizing:border-box;width:min(100%,560px);max-height:88vh;overflow:auto;padding:8px 20px calc(20px + env(safe-area-inset-bottom,0px));border-radius:6px 6px 0 0;background:#fffdf8;color:#2c2018;font:400 16px/1.55 Pretendard,-apple-system,"Malgun Gothic",sans-serif;word-break:keep-all;text-align:left}' +
      '.care-hd{display:flex;align-items:center;justify-content:space-between;margin-right:-12px}.care-hd h2{margin:0;font-size:19px;font-weight:600}.care-sh p{margin:4px 0 0}.care-sh pre{margin:14px 0 0;padding:12px 14px;border:1px solid #e7dbc3;border-radius:6px;font:inherit;font-size:14px;color:#6b5a46;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}' +
      '.care-go{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:16px;border-radius:6px;background:#FEE500;color:rgba(0,0,0,.85);font-weight:600;text-decoration:none}.care-sh .care-say{margin-top:8px;font-size:14px;color:#6b5a46}';
    document.head.appendChild(s);
  }

  // ── 공지 띠
  function seen(id, put) {   // 닫았거나 게시판에서 읽은 공지 번호들(최근 30개)
    var a = (get(SEEN) || '').split(','), i = a.indexOf(String(id)); if (put && i < 0) set(SEEN, a.concat(String(id)).filter(Boolean).slice(-30).join(',')); return i >= 0;
  }
  function band(n) {
    var old = document.querySelector('.care-band'), on = n && n.id && n.text && !seen(n.id);
    if (old && on && old.getAttribute('data-id') === String(n.id)) return;
    if (old) old.remove();   // 운영자가 껐거나 새 공지로 바꿈
    if (!on) return;
    css();
    var b = el('div', 'care-band'), x = el('button', '', '×'); b.setAttribute('role', 'status'); b.setAttribute('data-id', String(n.id)); x.type = 'button'; x.setAttribute('aria-label', '공지 닫기');
    x.addEventListener('click', function () { seen(n.id, true); b.remove(); });
    var ic = el('span', 'care-ic'), tx = el(n.more ? 'a' : 'div', 'care-tx'); ic.setAttribute('aria-hidden', 'true');
    ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L16 19V5L7.500 9.500z" fill="currentColor"/><path d="M8.500 15l1.200 5h2.300l-1-4M19 9.500a4 4 0 0 1 0 5"/></svg>';
    tx.appendChild(el('b', '', '공지')); tx.appendChild(el('p', '', n.text));
    if (n.more) { tx.appendChild(el('span', 'care-more', '자세히 보기 ›')); tx.href = 'notice.html#n' + n.id; }   // 자세한 글은 게시판에서(12/23)
    b.appendChild(ic); b.appendChild(tx); b.appendChild(x); document.body.appendChild(b);
  }
  // 묻는 때: 화면을 열 때 · 앱으로 돌아올 때 · 켜 둔 동안 1분마다(12/23 가르시아 "다시 공지를 올렸더니 안 갔어" — 3분 기억 + 새로 열 때만이라 늦었음)
  function notice() {
    if (/^(go|walk|notice|care-admin|message-admin)$/.test(page()) || document.visibilityState === 'hidden') return;
    var c = null; try { c = JSON.parse(sessionStorage.getItem(CACHE) || 'null'); } catch (e) { c = null; }
    if (c && Date.now() - c.at < 2e4) return band(c.n);   // 20초 — 탭을 빠르게 옮길 때마다 묻지 않게
    var keep = function (n) { try { sessionStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), n: n })); } catch (e) { /* 다음에 또 물음 */ } };
    rpc('walson_care_notice').then(function (n) { keep(n); band(n); }, function () { keep(c && c.n); });
  }

  // ── 문의하기
  function dev() {   // 그림 신청의 문의 번호(dog-art.js dev)와 같은 번호
    var d = get(DEV);
    if (!d || !/^[a-z0-9]{4,10}$/.test(d)) { d = Math.random().toString(36).slice(2, 9).replace(/[^a-z0-9]/g, '') || 'x'; set(DEV, d); }
    return d;
  }
  function member() { try { var u = (JSON.parse(get('walson_account') || 'null') || {}).uid || ''; u = u.replace(/-/g, '').slice(0, 8).toUpperCase(); return u.length === 8 ? u.slice(0, 4) + '-' + u.slice(4) : ''; } catch (e) { return ''; } }
  function info() {
    var t = (document.title || '').split(/ [—|·-] /)[0], m = member();
    return ['[왈슨 문의]', '문의 번호 ' + dev(), m && '회원 번호 ' + m, phone(), '화면 ' + page() + (t ? ' (' + t + ')' : ''), last && '오류 ' + last].filter(Boolean).join('\n');
  }
  function copy(text) {   // 카톡으로 넘어가면 늦게 끝나는 복사는 끊길 수 있어, 누른 자리에서 끝나는 방법 먼저
    var t = el('textarea'), ok = false; t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, 9999); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } t.remove();
    return ok ? Promise.resolve() : navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error('copy'));
  }
  function contact() {
    var ch = (window.WALSON_CONFIG || {}).kakaoChannel; if (!ch || document.querySelector('.care-bg')) return;
    css();
    var back = document.activeElement, text = info(), bg = el('div', 'care-bg'), sh = el('div', 'care-sh'), hd = el('div', 'care-hd'), x = el('button', 'care-x', '×'), a = el('a', 'care-go', '복사하고 카톡 열기'), say = el('p', 'care-say');
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', '문의하기'); x.type = 'button'; x.setAttribute('aria-label', '닫기'); say.setAttribute('role', 'status');
    a.href = ch.replace(/\/$/, '') + '/chat'; a.target = '_blank'; a.rel = 'noopener';
    hd.appendChild(el('h2', '', '문의하기')); hd.appendChild(x);
    [hd, el('p', '', '카톡 채팅에 아래 내용을 붙여 넣고, 궁금한 점을 적어 주세요.'), el('pre', '', text), a, say].forEach(function (e) { sh.appendChild(e); });
    bg.appendChild(sh); document.body.appendChild(bg); x.focus({ preventScroll: true });
    function close() { bg.remove(); document.removeEventListener('keydown', key, true); if (back && back.focus) back.focus({ preventScroll: true }); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === x ? a : x).focus(); } }
    document.addEventListener('keydown', key, true); x.addEventListener('click', close); bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    a.addEventListener('click', function () { copy(text).then(function () { say.textContent = '복사했어요. 채팅에 붙여 넣어 주세요.'; }, function () { say.textContent = '복사하지 못했어요. 위 글을 길게 눌러 복사해 주세요.'; }); });
  }
  window.WalsonCare = { contact: contact, info: info, seen: seen };
  function start() { ready = true; flush(); notice(); document.addEventListener('visibilitychange', notice); window.addEventListener('pageshow', function (e) { if (e.persisted) notice(); }); setInterval(notice, 6e4); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
