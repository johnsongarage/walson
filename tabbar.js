// 하단 탭(2026-11-14, 화면 구조 C안 — 기획표 V0-04). 2026-11-16부터 [동네] [오늘] [기록] [주민증] — 첫 화면이 [동네](가르시아).
// 11/16 [카드] → [주민증](가르시아 "자라는 카드를 주민증에 합쳐" — my-card.html이 자라는 주민증). 키는 그대로 'card'.
// 11/15 [영수증] 탭을 넣었다가 11/16 [기록]에 합침(가르시아 "서비스 줄이기 4번" — 영수증철이 곧 산책 기록). receipt.html은 [기록]으로 넘겨 준다.
// 11/23 [아지트] 탭을 [기록]과 [워킹패스] 사이에 더함(가르시아 "아지트는 탭 하나 더 두던가 해야 할 거야" — 개방명록 2단계, azit.html).
//   다섯 칸: [동네] [오늘] [기록] [아지트] [워킹패스]. 앞 세 칸 자리는 그대로 두고, 도감(워킹패스 안)과 이어지는 아지트를 그 옆에.
// '산책'은 탭이 아니라 모드라서 산책 화면(walk.html)에는 이 탭을 붙이지 않는다.
// 11/30 [오늘]+[기록] 합치기(가르시아 "기록탭은 없애고 오늘탭 위에 하늘에 전체 기록 보게 … 오늘이라는 이름도 바꿔야"): 네 칸 [동네] [산책] [아지트] [워킹패스].
//   [산책] = 예전 [오늘](index.html, 키는 그대로 'today'). [기록](walk-history.html)은 탭에서 빠지고 data-tab="history"면 [산책]에 불(밤하늘 night.html은 같은 날 sky.html로 합쳐 탭 막대 없는 한 화면).
// 쓰는 법: 화면 맨 아래에 <script src="tabbar.js?v=16" data-tab="today|history|azit|card|town"></script>
// 탭 높이만큼 body 아래 여백을 넣고, 높이를 CSS 변수 --tabbar-h로 알려 준다(지도 화면이 그만큼 비켜 앉게).
// 화면 테마는 11/16부터 차분 하나뿐(뉴브루탈 모양은 지움).
// 고치면 쓰는 화면(index·walk-history·azit·my-card·town·guardians, 시안 map-sheet-proto)의 ?v= 번호를 같이 올릴 것.
// (renewal-sian.html은 이 파일을 안 부르고 아이콘만 옮겨 쓴다)
(function () {
  var current = (document.currentScript && document.currentScript.getAttribute('data-tab')) || '';
  // 열던 탭 기억(12/02 가르시아 "열던 탭 기억해서 그 탭으로 열리게") — 홈 화면 앱을 새로 열 때 index.html이 이 탭으로 보낸다
  function rememberTab() {
    try { if (/^(town|today|azit|card)$/.test(current) && location.pathname.indexOf('/sample/') < 0) localStorage.setItem('walson_last_tab', current); } catch (e) { /* 기억 못 해도 그대로 */ }
  }
  // 미리 열어 둔 화면(아래 '탭 미리 열기')은 실제로 보일 때 기억한다 — 누르다 만 탭이 '열던 탭'이 되지 않게
  if (document.prerendering) document.addEventListener('prerenderingchange', rememberTab, { once: true }); else rememberTab();
  if (current === 'history') current = 'today';   // 11/30 [기록] 탭을 뺐다 — 기록·밤하늘 화면은 [산책]에 불
  // 아이콘은 Phosphor Icons(MIT) regular SVG 경로(infra-pins.js와 같은 방식)
  // 탭 순서(12/03 가르시아 "아지트를 첫 번째 탭으로, 지도를 세 번째 탭으로"): 아지트 · 산책 · 동네(지도) · 워킹패스
  var TABS = [
    // 아지트 — Phosphor House(regular)
    { key: 'azit', label: '아지트', href: 'azit.html', icon: 'M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z' },
    // 산책(11/30 [오늘]+[기록] 합치기 — 이름 [오늘] → [산책], 그림은 예전 [기록]의 발자국)
    { key: 'today', label: '산책', href: 'index.html', icon: 'M208.06,184H152a8,8,0,0,0-8,8v12a36,36,0,0,0,72.05,0V192A8,8,0,0,0,208.06,184Zm-8,20a20,20,0,0,1-40,0v-4h40ZM104,160h-56a8,8,0,0,0-8,8v12A36,36,0,0,0,112,180V168A8,8,0,0,0,104,160Zm-8,20a20,20,0,0,1-40,0v-4H96ZM76,16C64.36,16,53.07,26.31,44.2,45c-13.93,29.38-18.56,73,.29,96a8,8,0,0,0,6.2,2.93h50.55a8,8,0,0,0,6.2-2.93c18.85-23,14.22-66.65.29-96C98.85,26.31,87.57,16,76,16ZM97.15,128H54.78c-11.4-18.1-7.21-52.7,3.89-76.11C65.14,38.22,72.17,32,76,32s10.82,6.22,17.3,19.89C104.36,75.3,108.55,109.9,97.15,128Zm57.61,40h50.55a8,8,0,0,0,6.2-2.93c18.85-23,14.22-66.65.29-96C202.93,50.31,191.64,40,180,40s-22.89,10.31-31.77,29c-13.93,29.38-18.56,73,.29,96A8.05,8.05,0,0,0,154.76,168Zm8-92.11C169.22,62.22,176.25,56,180,56s10.82,6.22,17.29,19.89c11.1,23.41,15.29,58,3.9,76.11H158.85C147.45,133.9,151.64,99.3,162.74,75.89Z' },
    { key: 'town', label: '동네', href: 'town.html', icon: 'M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z' },
    { key: 'card', label: '워킹패스', href: 'my-card.html', icon: 'M200,112a8,8,0,0,1-8,8H152a8,8,0,0,1,0-16h40A8,8,0,0,1,200,112Zm-8,24H152a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16Zm40-80V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Zm-80.26-34a8,8,0,1,1-15.5,4c-2.63-10.26-13.06-18-24.25-18s-21.61,7.74-24.25,18a8,8,0,1,1-15.5-4,39.84,39.84,0,0,1,17.19-23.34,32,32,0,1,1,45.12,0A39.76,39.76,0,0,1,135.75,166ZM96,136a16,16,0,1,0-16-16A16,16,0,0,0,96,136Z' },
  ];

  // 샘플 데이터로 보는 중이면(sample-data.js) 탭 위에 띠를 붙이고, 그만큼 --tabbar-h를 키운다
  // (지도 화면 등이 --tabbar-h만큼 비켜 앉으므로 띠를 가리지 않는다)
  var sampleOn = false;
  try { sampleOn = localStorage.getItem('petwalk_sample_mode') === '1'; } catch (e) { sampleOn = false; }
  // 산책 중 띠(12/03 가르시아 "산책 중에 뒤로 가기로 다른 탭을 볼 수 있어 — 그 와중에도 기록되고 있으니 알 수 있게"):
  // 산책 화면 밖(탭 화면)에 있는 동안 탭 위에 "● 산책 중 · N분 · 돌아가기 ›" — 누르면 그 산책 화면으로.
  // 시간 재기(go.html, petwalk_active_walk) / 길 기록(walk.html, petwalk_active_route — 3시간 넘게 멈춘 기록은 엔진처럼 끝난 것으로 봄)
  function liveWalk() {
    try {
      var t = JSON.parse(localStorage.getItem('petwalk_active_walk') || 'null');
      if (t && typeof t.startedAt === 'number') return { href: 'go.html', startedAt: t.startedAt };
      var r = JSON.parse(localStorage.getItem('petwalk_active_route') || 'null');
      if (r && typeof r.startedAt === 'number') {
        var last = r.savedAt || r.startedAt;
        if (Array.isArray(r.samples) && r.samples.length) last = Math.max(last, r.samples[r.samples.length - 1][2] || 0);
        if (Date.now() - last <= 3 * 60 * 60 * 1000) return { href: 'walk.html', startedAt: r.startedAt };
      }
    } catch (e) { /* 못 읽으면 띠 없이 */ }
    return null;
  }
  var live = liveWalk();
  var bandH = (sampleOn ? 28 : 0) + (live ? 36 : 0);

  var style = document.createElement('style');
  var common =
    ':root{--tabbar-h:calc(' + (58 + bandH) + 'px + env(safe-area-inset-bottom, 0px));}' +
    'body{padding-bottom:calc(var(--tabbar-h) + 16px) !important;}' +
    '.tabbar-wrap{position:fixed;left:0;right:0;bottom:0;z-index:1000;}';
  var softCss =
    '.sample-band{display:flex;align-items:center;justify-content:center;gap:10px;height:28px;background:var(--line,#4a3f35);color:#fff;' +
      'font:700 12px Pretendard,-apple-system,"Malgun Gothic",sans-serif;}' +
    '.sample-band a{color:var(--hl,#ffd9c9);text-decoration:underline;}' +
    '.live-band{display:flex;align-items:center;justify-content:center;gap:8px;height:36px;text-decoration:none;' +
      'background:var(--hl,#f2b52f);color:var(--hl-ink,var(--ink,#2c2018));border-top:1.5px solid var(--panel-border,#e6d6c1);' +
      'font:800 14px Pretendard,-apple-system,"Malgun Gothic",sans-serif;-webkit-tap-highlight-color:transparent;}' +
    '.live-band i{width:9px;height:9px;border-radius:50%;background:#d6453d;box-shadow:0 0 0 0 rgba(214,69,61,0.6);animation:livePulse 1.6s ease-out infinite;}' +
    '.live-band u{text-decoration:underline;text-underline-offset:3px;}' +
    '@keyframes livePulse{0%{box-shadow:0 0 0 0 rgba(214,69,61,0.6);}100%{box-shadow:0 0 0 8px rgba(214,69,61,0);}}' +
    '@media (prefers-reduced-motion: reduce){.live-band i{animation:none;}}' +
    '.tabbar-wrap{view-transition-name:walson-tabbar;}' +   /* 탭 사이 넘어갈 때 탭 막대는 제자리(12/03 A안) */
    '.tabbar{position:relative;display:flex;justify-content:center;' +
      'height:calc(58px + env(safe-area-inset-bottom, 0px));padding-bottom:env(safe-area-inset-bottom, 0px);' +
      'background:var(--panel,#fffaf3);border-top:1.5px solid var(--panel-border,#e6d6c1);}' +
    '.tabbar a{position:relative;isolation:isolate;flex:1;max-width:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;' +
      'text-decoration:none;color:var(--ink-soft,#8a7a68);font:600 13px Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
      '-webkit-tap-highlight-color:transparent;}' +
    '.tabbar a[aria-current="page"]{color:var(--hl-ink,var(--ink,#2c2018));font-weight:800;}' +
    // 지금 탭: 아이콘·글자를 함께 감싸는 모서리 둥근 네모를 버튼 색으로 채운다 — 색 테마(theme.js)를 따른다.
    // (2026-11-17 테마 ②는 아이콘 뒤 알약이었음 → 11/18 가르시아 "타원형인데 탭 전체를 모서리 둥근 사각형으로 채워 봐")
    '.tabbar a[aria-current="page"]::before{content:"";position:absolute;inset:5px 6px;border-radius:14px;background:var(--hl,#f2b52f);z-index:-1;}' +
    '.tabbar a:active{transform:scale(0.96);}';
  style.textContent = common + softCss;
  document.head.appendChild(style);

  // 산책 중 띠 — "● 산책 중 · N분 · 돌아가기 ›", 누르면 그 산책 화면으로
  function liveBand(lv) {
    var lb = document.createElement('a');
    lb.className = 'live-band';
    lb.href = lv.href;
    lb.setAttribute('role', 'status');
    var dot = document.createElement('i');
    dot.setAttribute('aria-hidden', 'true');
    var txt = document.createElement('span');
    var back = document.createElement('u');
    back.textContent = '돌아가기 ›';
    lb.appendChild(dot); lb.appendChild(txt); lb.appendChild(back);
    lb.__start = lv.startedAt;
    lb.__draw = function () {
      var m = Math.max(0, Math.floor((Date.now() - lb.__start) / 60000));
      txt.textContent = '산책 중 · ' + (m >= 60 ? Math.floor(m / 60) + '시간 ' + (m % 60) + '분' : m + '분');
    };
    lb.__draw();
    lb.__tick = setInterval(lb.__draw, 20000);
    return lb;
  }

  function build() {
    var nav = document.createElement('nav');
    nav.className = 'tabbar';
    nav.setAttribute('aria-label', '주요 화면');
    TABS.forEach(function (t) {
      var a = document.createElement('a');
      a.href = t.href;
      if (t.key === current) a.setAttribute('aria-current', 'page');
      a.innerHTML = '<svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + t.icon + '"/></svg>';
      var label = document.createElement('span');
      label.textContent = t.label;
      a.appendChild(label);
      nav.appendChild(a);
    });
    var wrap = document.createElement('div');
    wrap.className = 'tabbar-wrap';
    if (sampleOn) {
      var band = document.createElement('div');
      band.className = 'sample-band';
      band.setAttribute('role', 'status');
      band.appendChild(document.createTextNode('샘플 데이터를 보는 중'));
      var off = document.createElement('a');
      off.href = 'index.html?sample=off';
      off.textContent = '샘플 끄기';
      band.appendChild(off);
      wrap.appendChild(band);
    }
    if (live) wrap.appendChild(liveBand(live));
    // 뒤로 가기로 돌아온 화면(bfcache — 휴대폰이 떠나기 전 화면을 그대로 꺼냄)은 스크립트가 다시 돌지 않는다:
    // 산책을 시작하고 뒤로 오면 띠가 없었고(12/03 가르시아 "산책 시작 누르고 뒤로 가기 — 산책 중 안내가 안 보여"), 끝내고 오면 띠가 남았다 — 보일 때마다 다시 본다
    window.addEventListener('pageshow', function () {
      var now = liveWalk(), lb = wrap.querySelector('.live-band');
      if (now && !lb) wrap.insertBefore(liveBand(now), nav);
      else if (!now && lb) { clearInterval(lb.__tick); lb.parentNode.removeChild(lb); }
      else if (now && lb) { lb.href = now.href; lb.__start = now.startedAt; lb.__draw(); }
      document.documentElement.style.setProperty('--tabbar-h', 'calc(' + (58 + (sampleOn ? 28 : 0) + (now ? 36 : 0)) + 'px + env(safe-area-inset-bottom, 0px))');
    });
    wrap.appendChild(nav);
    document.body.appendChild(wrap);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);

  // 탭 미리 열기(12/03 가르시아 "탭 이동이 느리게 느껴져" → B안): 탭 막대에 손가락이 닿는 순간 그 탭 화면을 뒤에서 미리 열어 두고,
  // 손을 떼면 바로 보여 준다(크롬 — Speculation Rules 'conservative'. 아이폰 사파리는 이 줄을 모른 척해서 예전 그대로).
  // 미리 연 화면은 보일 때까지 통계·열던 탭을 미룬다(track.js·위 rememberTab). 샘플 주소·미리 받기 판에선 안 함
  (function () {
    if (window.__walsonWarm || location.pathname.indexOf('/sample/') >= 0) return;
    if (!(HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'))) return;
    var urls = TABS.filter(function (t) { return t.key !== current; }).map(function (t) { return t.href; });
    var sr = document.createElement('script');
    sr.type = 'speculationrules';
    sr.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: urls, eagerness: 'conservative' }] });
    document.head.appendChild(sr);
  })();

  // 빠른 탭 이동(12/02 가르시아 "탭 전환 반응이 느려") — 서비스워커(sw.js)가 번호 붙은 파일을 휴대폰에 두고 바로 쓴다.
  // 화면이 다 뜨고 조금 쉰 뒤, 이번에 한 번만 다른 탭 화면이 쓰는 파일을 미리 받아 둔다(처음 여는 탭도 빨리)
  // 아지트 미리 받기(12/03 가르시아 "로딩 화면에서 아지트가 백그라운드에서 미리 로딩되게") — 이 세션 처음 연 탭 화면이 숨은 칸으로
  // azit.html?warm=1을 열어 그림·스크립트를 받아 두고(sw.js가 휴대폰에 둠) 다 받으면 치운다. 시작 화면(splash)이 떠 있으면 그동안 바로,
  // 없으면(홈 화면 앱) 화면이 다 뜬 뒤 조금 쉬었다가. 아지트 화면·미리 받기 판 자신·샘플·데이터 절약 모드에선 안 함
  (function () {
    if (current === 'azit' || window.__walsonWarm || location.pathname.indexOf('/sample/') >= 0) return;
    if (navigator.connection && navigator.connection.saveData) return;
    try { if (sessionStorage.getItem('walson_azit_warm')) return; sessionStorage.setItem('walson_azit_warm', '1'); } catch (e) { return; }
    function go() {
      var f = document.createElement('iframe');
      f.src = 'azit.html?warm=1'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = '';
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:390px;height:844px;border:0;opacity:0;pointer-events:none';
      f.addEventListener('load', function () { setTimeout(function () { f.remove(); }, 4000); });   // 방 그림이 다 그려질 때까지 조금 더
      setTimeout(function () { if (f.parentNode) f.remove(); }, 25000);
      document.body.appendChild(f);
    }
    var splash = document.getElementById('splash');
    if (splash && !document.documentElement.classList.contains('no-splash')) { if (document.body) go(); else document.addEventListener('DOMContentLoaded', go); }
    else window.addEventListener('load', function () { setTimeout(go, 1200); });
  })();

  if ('serviceWorker' in navigator && location.pathname.indexOf('/sample/') < 0) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* 설치 지원이 안 될 뿐 화면은 그대로 */ });
    window.addEventListener('load', function () {
      setTimeout(function () {
        try { if (sessionStorage.getItem('walson_warm')) return; sessionStorage.setItem('walson_warm', '1'); } catch (e) { return; }
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg.active) reg.active.postMessage({ type: 'warm', pages: TABS.map(function (t) { return t.href; }).concat('sky.html') });
        }).catch(function () {});
      }, 2500);
    });
  }

  // 이 휴대폰 기록을 브라우저가 지우지 않게 부탁(12/04 가르시아 "한 줄 넣어 줘" — 사파리가 오래 안 연 사이트 저장소를 지우는 것 등).
  // 산책 기록이 하나라도 있을 때만 — 파이어폭스는 묻는 창을 띄우므로 처음 온 사람에겐 묻지 않는다
  try { if (navigator.storage && navigator.storage.persist && (localStorage.getItem('petwalk_walks') || '[]').length > 2) navigator.storage.persisted().then(function (y) { if (!y) navigator.storage.persist(); }).catch(function () {}); } catch (e) { /* 그대로 */ }
})();
