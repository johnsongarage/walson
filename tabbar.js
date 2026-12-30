// 하단 탭(2026-11-14, 화면 구조 C안 — 기획표 V0-04). 2026-11-16부터 [동네] [오늘] [기록] [주민증] — 첫 화면이 [동네](가르시아).
// 11/16 [카드] → [주민증](가르시아 "자라는 카드를 주민증에 합쳐" — my-card.html이 자라는 주민증). 키는 그대로 'card'.
// 11/15 [영수증] 탭을 넣었다가 11/16 [기록]에 합침(가르시아 "서비스 줄이기 4번" — 영수증철이 곧 산책 기록). receipt.html은 [기록]으로 넘겨 준다.
// 11/23 [아지트] 탭을 [기록]과 [워킹패스] 사이에 더함(가르시아 "아지트는 탭 하나 더 두던가 해야 할 거야" — 개방명록 2단계, azit.html).
//   다섯 칸: [동네] [오늘] [기록] [아지트] [워킹패스]. 앞 세 칸 자리는 그대로 두고, 도감(워킹패스 안)과 이어지는 아지트를 그 옆에.
// '산책'은 탭이 아니라 모드라서 산책 화면(walk.html)에는 이 탭을 붙이지 않는다.
// 11/30 [오늘]+[기록] 합치기(가르시아 "기록탭은 없애고 오늘탭 위에 하늘에 전체 기록 보게 … 오늘이라는 이름도 바꿔야"): 네 칸 [동네] [산책] [아지트] [워킹패스].
//   [산책] = 예전 [오늘](index.html, 키는 그대로 'today'). [기록](walk-history.html)은 탭에서 빠지고 data-tab="history"면 [산책]에 불(밤하늘 night.html은 같은 날 sky.html로 합쳐 탭 막대 없는 한 화면).
// 쓰는 법: 화면 맨 아래에 <script src="tabbar.js?v=35" data-tab="today|history|azit|card|town"></script>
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
  // 탭 순서 — 지금은 산책 · 동네 · 아지트 · 워킹패스(12/14, 아래 TABS 순서). 처음은 (12/03 가르시아 "아지트를 첫 번째 탭으로, 지도를 세 번째 탭으로"): 아지트 · 산책 · 동네(지도) · 워킹패스
  var TABS = [
    // 12/09 가르시아 "탭은 산책 맨 앞" — 산책 · 아지트 · 동네 · 워킹패스 (12/03 '아지트 첫 번째' 번복) → 12/12 가르시아 "응": 산책 · 아지트 · 워킹패스 · 동네 — 워킹패스는 밖에서 급히 꺼내는 화면이라 가운데로, 동네(남긴 자리 기록)는 끝
    // 12/14 가르시아 "탭 위치를 산책, 동네, 아지트, 워킹패스로 바꾸자" — 산책 · 동네 · 아지트 · 워킹패스 (12/12 순서 번복, 동네를 산책 옆 둘째로)
    // 산책(11/30 [오늘]+[기록] 합치기 — 이름 [오늘] → [산책], 그림은 예전 [기록]의 발자국)
    { key: 'today', label: '산책', href: 'index.html', icon: 'M208.06,184H152a8,8,0,0,0-8,8v12a36,36,0,0,0,72.05,0V192A8,8,0,0,0,208.06,184Zm-8,20a20,20,0,0,1-40,0v-4h40ZM104,160h-56a8,8,0,0,0-8,8v12A36,36,0,0,0,112,180V168A8,8,0,0,0,104,160Zm-8,20a20,20,0,0,1-40,0v-4H96ZM76,16C64.36,16,53.07,26.31,44.2,45c-13.93,29.38-18.56,73,.29,96a8,8,0,0,0,6.2,2.93h50.55a8,8,0,0,0,6.2-2.93c18.85-23,14.22-66.65.29-96C98.85,26.31,87.57,16,76,16ZM97.15,128H54.78c-11.4-18.1-7.21-52.7,3.89-76.11C65.14,38.22,72.17,32,76,32s10.82,6.22,17.3,19.89C104.36,75.3,108.55,109.9,97.15,128Zm57.61,40h50.55a8,8,0,0,0,6.2-2.93c18.85-23,14.22-66.65.29-96C202.93,50.31,191.64,40,180,40s-22.89,10.31-31.77,29c-13.93,29.38-18.56,73,.29,96A8.05,8.05,0,0,0,154.76,168Zm8-92.11C169.22,62.22,176.25,56,180,56s10.82,6.22,17.29,19.89c11.1,23.41,15.29,58,3.9,76.11H158.85C147.45,133.9,151.64,99.3,162.74,75.89Z', fill: 'M200.06,204a20,20,0,0,1-40,0v-4h40ZM96,180a20,20,0,0,1-40,0v-4H96ZM97.15,128H54.78c-11.4-18.1-7.21-52.7,3.89-76.11C65.14,38.22,72.17,32,76,32s10.82,6.22,17.3,19.89C104.36,75.3,108.55,109.9,97.15,128ZM162.76,75.89C169.22,62.22,176.25,56,180,56s10.82,6.22,17.29,19.89c11.1,23.41,15.29,58,3.9,76.11H158.85C147.45,133.9,151.64,99.3,162.74,75.89Z' },
    { key: 'town', label: '동네', href: 'town.html', icon: 'M128,16a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z', line: 'M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Z', fill: 'M128,222c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z' },
    // 아지트 — Phosphor House(regular)
    { key: 'azit', label: '아지트', href: 'azit.html', icon: 'M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z', line: 'M96,152H160V208H144V160H112V208H96Z', fill: 'M208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z' },
    { key: 'card', label: '워킹패스', href: 'my-card.html', icon: 'M232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Z', line: 'M200,112a8,8,0,0,1-8,8H152a8,8,0,0,1,0-16h40A8,8,0,0,1,200,112Zm-8,24H152a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16ZM135.74,166a8,8,0,1,1-15.5,4c-2.63-10.26-13.06-18-24.25-18s-21.61,7.74-24.25,18a8,8,0,1,1-15.5-4,39.84,39.84,0,0,1,17.19-23.34,32,32,0,1,1,45.12,0A39.76,39.76,0,0,1,135.75,166ZM96,136a16,16,0,1,0-16-16A16,16,0,0,0,96,136Z', fill: 'M216,200V56H40V200H216Z' },
  ];
  // 12/30 가르시아 "산책의 아이콘이 신발인데 강아지의 발바닥이 맞지 싶어" — 사람 신발 자국 대신 강아지 발바닥(Phosphor PawPrint, MIT).
  //   아직 시안(refine-sian.html '다듬음') 안에서만 — 앱에 넣을 땐 TRY 조건을 빼고 위 TABS의 icon·fill을 이걸로
  var TRY = false; try { TRY = !!(window.frameElement && window.frameElement.getAttribute('data-try') === 'refine'); } catch (e) { TRY = false; }
  if (TRY) { TABS[0].icon = 'M212,80a28,28,0,1,0,28,28A28,28,0,0,0,212,80Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,212,120ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM44,120a12,12,0,1,1,12-12A12,12,0,0,1,44,120ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm0-40A12,12,0,1,1,80,60,12,12,0,0,1,92,48Zm72,40a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,48Zm23.12,100.86a35.3,35.3,0,0,1-16.87-21.14,44,44,0,0,0-84.5,0A35.25,35.25,0,0,1,69,148.82,40,40,0,0,0,88,224a39.48,39.48,0,0,0,15.52-3.13,64.09,64.09,0,0,1,48.87,0,40,40,0,0,0,34.73-72ZM168,208a24,24,0,0,1-9.45-1.93,80.14,80.14,0,0,0-61.19,0,24,24,0,0,1-20.71-43.26,51.22,51.22,0,0,0,24.46-30.67,28,28,0,0,1,53.78,0,51.27,51.27,0,0,0,24.53,30.71A24,24,0,0,1,168,208Z'; TABS[0].fill = 'M240,108a28,28,0,1,1-28-28A28,28,0,0,1,240,108ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm72,0a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm23.12,60.86a35.3,35.3,0,0,1-16.87-21.14,44,44,0,0,0-84.5,0A35.25,35.25,0,0,1,69,148.82,40,40,0,0,0,88,224a39.48,39.48,0,0,0,15.52-3.13,64.09,64.09,0,0,1,48.87,0,40,40,0,0,0,34.73-72Z'; TABS[0].line = ''; }
  // 12/21 가르시아 "산책 별 그날, 아지트만 남기고 날리는 거야" → "워킹패스 날리기": 탭은 [산책] · [아지트] 둘.
  // [동네]·[워킹패스]는 서랍(site-config.js WalsonDrawer, drawer.html)으로 — 서랍 보기(?drawer=1) 중엔 네 칸 그대로.
  // 우리 개 정보 고치기는 my-card.html이 서랍 밖에선 '우리 개 정보' 한 칸만 보여 주는 화면이 됨(톱니 판 [우리 개 정보]).
  var drawerOn = false;
  try { drawerOn = window.WalsonDrawer ? WalsonDrawer.on() : sessionStorage.getItem('walson_drawer') === '1'; } catch (e) { drawerOn = false; }
  // 12/21 같은 날 가르시아 "동네 탭은 살려야" → "늘 세 칸으로": [산책] · [동네] · [아지트] — [워킹패스]만 서랍
  // 12/29 가르시아 "지금은 산책하고 아지트만 남기는게 맞지 … 진짜 앱으로 냈을 때 동네를" → "동네 서랍 작업 시작": 탭은 다시 둘 [산책] · [아지트].
  //   [동네]는 서랍 보기에서만(town.html은 서랍 밖에서 열면 [산책]으로 넘김) — 12/21 '늘 세 칸' 번복
  if (!drawerOn) TABS = TABS.filter(function (t) { return t.key !== 'card' && t.key !== 'town'; });
  // 심플 비교판(12/14, site-config.js WalsonSimple): 탭 셋 — [동네]를 막대에서 뺌(화면은 그대로, [산책] 기록 서랍의 한 줄로 들어감)
  try { if ((window.WalsonSimple && WalsonSimple.on()) || sessionStorage.getItem('walson_simple') === '1') TABS = TABS.filter(function (t) { return t.key !== 'town'; }); } catch (e) { /* 넷 그대로 */ }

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
    '.tabbar-wrap{position:fixed;left:0;right:0;bottom:0;z-index:1002;}';
  var softCss =
    '.sample-band{display:flex;align-items:center;justify-content:center;gap:10px;height:28px;background:var(--line,#4a3f35);color:#fff;' +
      'font:700 12px WalsonSans,-apple-system,"Malgun Gothic",sans-serif;}' +
    '.sample-band a{color:var(--hl,#ffd9c9);text-decoration:underline;}' +
    '.live-band{display:flex;align-items:center;justify-content:center;gap:8px;height:36px;text-decoration:none;' +
      'background:var(--hl,#f2b52f);color:var(--hl-ink,var(--ink,#2c2018));border-top:1.5px solid var(--panel-border,#e6d6c1);' +
      'font:800 14px WalsonSans,-apple-system,"Malgun Gothic",sans-serif;-webkit-tap-highlight-color:transparent;}' +
    '.live-band i{width:9px;height:9px;border-radius:50%;background:#d6453d;box-shadow:0 0 0 0 rgba(214,69,61,0.6);animation:livePulse 1.6s ease-out infinite;}' +
    '.live-band{position:relative;}.live-band::before{content:"";position:absolute;inset:-5px 0;}' +   // 12/28 첫 만남 비평 12번 — 보이는 크기는 그대로, 눌리는 칸만 44 넘게
    '.live-band u{text-decoration:underline;text-underline-offset:3px;}' +
    '@keyframes livePulse{0%{box-shadow:0 0 0 0 rgba(214,69,61,0.6);}100%{box-shadow:0 0 0 8px rgba(214,69,61,0);}}' +
    '@media (prefers-reduced-motion: reduce){.live-band i{animation:none;}}' +
    '.tabbar{position:relative;display:flex;justify-content:center;' +
      'height:calc(58px + env(safe-area-inset-bottom, 0px));padding-bottom:env(safe-area-inset-bottom, 0px);' +
      'background:var(--panel,#fffaf3);border-top:1.5px solid var(--panel-border,#e6d6c1);}' +
    '.tabbar a{position:relative;isolation:isolate;flex:1;max-width:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;' +
      'text-decoration:none;color:var(--ink-soft,#8a7a68);font:600 13px WalsonSans,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
      '-webkit-tap-highlight-color:transparent;}' +
    '.tabbar a[aria-current="page"]{color:var(--hl-ink,var(--ink,#2c2018));font-weight:800;}' +
    // 지금 탭: 아이콘·글자를 함께 감싸는 모서리 둥근 네모를 버튼 색으로 채운다 — 색 테마(theme.js)를 따른다.
    // (2026-11-17 테마 ②는 아이콘 뒤 알약이었음 → 11/18 가르시아 "타원형인데 탭 전체를 모서리 둥근 사각형으로 채워 봐")
    '.tabbar a[aria-current="page"]::before{content:"";position:absolute;inset:5px 6px;border-radius:14px;background:var(--hl,#f2b52f);z-index:-1;}' +
    '.tabbar a:active{transform:scale(0.96);}' +
    // 12/09 가르시아 "아이콘이 위랑 붙어 있어 — 아이콘이랑 글씨를 붙여" — 글씨 줄 높이를 글자 크기로(위아래 빈 줄이 칸을 밀어 올렸음), 아이콘과 2px
    '.tabbar a{gap:2px;}.tabbar a svg{display:block;flex:none;}.tabbar a span{display:block;font-size:12px;line-height:1.15;}' +
    // 아이콘(12/09 가르시아 "선택한 것만 꽉 채우기"): 안 고른 탭은 선만, 고른 탭은 안쪽까지 한 색으로 꽉 채우고
    // 문·핀 동그라미·카드 속 사람만 칸 바탕색으로 뚫음 — 색 둘. 그림 색은 글자 색(지금 탭 칸이 포인트 색이면 진한 글씨색)
    '.tabbar .tb-fill{display:none;}' +
    '.tabbar a[aria-current="page"] .tb-fill{display:inline;fill:currentColor;}' +
    '.tabbar a[aria-current="page"] .tb-line{fill:var(--hl,#f2b52f);}' +
    // 베타 표시(12/06 가르시아 "베타버전인걸 표시해주고") — 탭 막대 왼쪽 위 작은 알약, 누르기는 통과
    '.tabbar-beta{position:absolute;top:-10px;left:10px;padding:1px 7px;border-radius:999px;pointer-events:none;' +
      'background:var(--hl,#f2b52f);color:var(--hl-ink,var(--ink,#2c2018));border:1.5px solid var(--panel-border,#e6d6c1);' +
      'font:800 10px/1.4 WalsonSans,-apple-system,"Malgun Gothic",sans-serif;letter-spacing:.06em;}';
  // 유리 알약(12/12 가르시아 명상 앱 그림 "탭 구분을 반영하면" → "네 탭 다 해 보자"): 화면 끝에서 띄운 둥근 유리 막대 —
  // 뒤 화면이 막대 아래까지 이어지고, 지금 탭은 포인트 색 면 대신 조금 더 밝은 알약이 살짝 올라옴. 글자 크기는 그대로(50대 기준).
  // 테마가 지금 탭을 칠하는 규칙(theme.js)보다 앞서도록 #wtb로 씀. 모노 모양(작은 모서리)은 모서리만 작게.
  // 어두운 바탕(블랙 테마·[산책] 밤하늘 — html.tb-night)은 남색 유리, [산책] 낮 하늘(html.tb-sky)은 흰 유리.
  var glassCss =
    ':root{--tabbar-h:calc(' + (72 + bandH) + 'px + env(safe-area-inset-bottom, 0px));}' +
    '.tabbar-wrap{left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom, 0px));display:flex;flex-direction:column;gap:6px;pointer-events:none;}' +
    '.tabbar-wrap > *{pointer-events:auto;}' +
    '.sample-band,.live-band{border-radius:999px;border:0;box-shadow:0 4px 14px rgba(0,0,0,.14);}' +
    '#wtb{--tb-glass:color-mix(in srgb, var(--panel,#fffaf3) 72%, transparent);--tb-edge:color-mix(in srgb, var(--ink,#2c2018) 12%, transparent);' +
      '--tb-pill:color-mix(in srgb, var(--panel,#fffaf3) 55%, #fff);--tb-ink:var(--ink,#2c2018);--tb-soft:var(--ink-soft,#6b5d4e);' +
      'height:62px !important;padding:5px !important;border:1px solid var(--tb-edge) !important;border-radius:31px !important;' +
      'background:var(--tb-glass) !important;-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);' +
      'box-shadow:0 8px 24px rgba(0,0,0,.16);}' +
    '@supports not (background: color-mix(in srgb, red 50%, blue)){#wtb{--tb-glass:rgba(255,250,243,.82);--tb-pill:#fff;--tb-edge:rgba(0,0,0,.1);}}' +
    'html.tb-sky #wtb{--tb-glass:rgba(255,255,255,.5);--tb-pill:rgba(255,255,255,.82);--tb-edge:rgba(255,255,255,.7);--tb-ink:#1d2440;--tb-soft:#3b4466;}' +
    'html.tb-night #wtb,html[data-palette="black"] #wtb{--tb-glass:rgba(20,24,60,.5);--tb-pill:rgba(255,255,255,.16);--tb-edge:rgba(255,255,255,.14);--tb-ink:#f3ecd9;--tb-soft:rgba(243,236,217,.72);}' +
    '#wtb a{max-width:none;border-radius:26px;color:var(--tb-soft) !important;font-weight:600 !important;}' +
    '#wtb a[aria-current="page"]{color:var(--tb-ink) !important;font-weight:800 !important;}' +
    '#wtb a[aria-current="page"]::before{inset:0 !important;border-radius:26px !important;border:0 !important;background:var(--tb-pill) !important;' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 2px 8px rgba(0,0,0,.12) !important;}' +
    '#wtb a[aria-current="page"] svg{color:var(--tb-ink) !important;}' +
    '#wtb a[aria-current="page"] .tb-line{fill:var(--tb-pill) !important;}' +
    '#wtb a:not([aria-current="page"]) .tb-fill{display:none !important;}' +
    'html[data-palette="mono"] #wtb{border-radius:14px !important;}html[data-palette="mono"] #wtb a,html[data-palette="mono"] #wtb a[aria-current="page"]::before{border-radius:10px !important;}' +
    '#wtb .tabbar-beta{top:-9px;left:16px;}';
  style.textContent = common + softCss + glassCss;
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
      txt.textContent = '산책 중' + (!m ? '' : ' · ') + (!m ? '' : m >= 60 ? Math.floor(m / 60) + '시간 ' + (m % 60) + '분' : m + '분');
    };
    lb.__draw();
    lb.__tick = setInterval(lb.__draw, 20000);
    return lb;
  }

  function build() {
    var nav = document.createElement('nav');
    nav.className = 'tabbar';
    nav.id = 'wtb';
    nav.setAttribute('aria-label', '주요 화면');
    var beta = document.createElement('span');
    beta.className = 'tabbar-beta';
    beta.textContent = 'BETA';
    nav.appendChild(beta);
    TABS.forEach(function (t) {
      var a = document.createElement('a');
      a.href = t.href;
      if (t.key === current) a.setAttribute('aria-current', 'page');
      // 12/09 가르시아 "밑에 아이콘도 테마 색이 아이콘의 안쪽색을 채우는걸로" — 테두리 안쪽(fill)을 포인트 색으로 먼저 깔고 선을 위에
      a.innerHTML = '<svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">' +
        (t.fill ? '<path class="tb-fill" d="' + t.fill + '"/>' : '') + '<path d="' + t.icon + '"/>' +
        // 12/09 "아이콘 안쪽에 구분선은 바깥 배경색이랑 같게" — 문·핀 동그라미·카드 속 사람과 줄은 탭 바탕색으로
        (t.line ? '<path class="tb-line" d="' + t.line + '"/>' : '') + '</svg>';
      var label = document.createElement('span');
      label.textContent = t.label;
      a.appendChild(label);
      // 12/11 가르시아 "눌렀는지 아닌지 알 길이 없다" — 누르는 순간 그 탭을 '지금 탭'으로 칠하고 위에 진행 막대(theme.js WalsonBusy).
      // 다음 화면이 뜨기까지 몇 초 걸려도 눌린 게 보이게. 뒤로 가기로 돌아오면(아래 pageshow) 원래대로
      a.addEventListener('click', function (e) {
        if (e.defaultPrevented || t.key === current || e.metaKey || e.ctrlKey) return;
        Array.prototype.forEach.call(nav.querySelectorAll('a[aria-current]'), function (x) { x.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'page');
      });
      nav.appendChild(a);
    });
    window.addEventListener('pageshow', function () {
      Array.prototype.forEach.call(nav.querySelectorAll('a'), function (x, i) { if (TABS[i] && TABS[i].key === current) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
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
      document.documentElement.style.setProperty('--tabbar-h', 'calc(' + (72 + (sampleOn ? 28 : 0) + (now ? 36 : 0)) + 'px + env(safe-area-inset-bottom, 0px))');
    });
    wrap.appendChild(nav);
    document.body.appendChild(wrap);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);

  // 새 기능 알림 띠(12/08 — whatsnew.js, 위에 5초 · 누르면 news.html)
  var wn = document.createElement('script');
  wn.src = 'whatsnew.js?v=9';
  document.head.appendChild(wn);

  // 탭 속도 개선(12/02 파일 미리 받기 · 12/03 손가락 닿으면 미리 열기·화면 전환)은 12/06 가르시아 "마저 롤백"으로 모두 뺐다 —
  // 아이폰에서 빈 흰 화면·터치 안 먹힘이 이어져서. 다시 넣을 땐 git 기록(f375c38·bdddf90)에서 하나씩.
  if ('serviceWorker' in navigator && location.pathname.indexOf('/sample/') < 0) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* 설치 지원이 안 될 뿐 화면은 그대로 */ });
  }

  // 이 휴대폰 기록을 브라우저가 지우지 않게 부탁(12/04 가르시아 "한 줄 넣어 줘" — 사파리가 오래 안 연 사이트 저장소를 지우는 것 등).
  // 산책 기록이 하나라도 있을 때만 — 파이어폭스는 묻는 창을 띄우므로 처음 온 사람에겐 묻지 않는다
  try { if (navigator.storage && navigator.storage.persist && (localStorage.getItem('petwalk_walks') || '[]').length > 2) navigator.storage.persisted().then(function (y) { if (!y) navigator.storage.persist(); }).catch(function () {}); } catch (e) { /* 그대로 */ }
})();
