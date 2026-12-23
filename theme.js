// 화면 테마(2026-11-15 처음 → 11/16 차분 하나로 줄임 → 11/17 가르시아 "P1 치와와랑 ② 테마로 진행, 색 테마는 고를 수 있게 3가지").
// ② "노랑·갈색·종이": 카드는 종이처럼(흐린 그림자 대신 얇은 선), 주 버튼은 로고처럼(채움 + 진한 테두리 + 아래 그림자),
// 제목·큰 숫자는 Black Han Sans(영수증 제목·도장 글꼴), 바탕에 치와와 무늬(가르시아가 준 그림을 선화로 딴 것 — icons/dog-pattern-*.svg).
// 색만 세 가지에서 고른다(프로필 "화면 색", 이 기기에만 walson_palette). 모양은 하나라 11/16에 없앤 "새 기능마다 두 벌씩 그리기"는
// 다시 생기지 않는다 — 색은 CSS 변수만 바뀐다. 각 화면이 <head>에서 페이지 스타일 뒤에 동기로 불러 덮어쓴다(html[data-palette]로 더 세게).
// 지도 화면·산책 중 화면·인쇄물·운영자 도구에는 무늬를 깔지 않는다. 주민증·영수증처럼 그려서 저장하는 그림은 여기서 안 바뀐다.
// 다른 화면이 쓰던 window.WalsonTheme(name·isBrutal)은 그대로 둔다(name은 늘 'soft', isBrutal은 늘 false).
// 2026-11-19 가르시아(2030 여성 견주 타깃, "크림 화이트 + 젤리핑크 + 소프트 라일락 포인트"): 젤리 핑크를 새 기본 색으로.
// 라일락은 바탕 치와와 무늬에만(icons/dog-pattern-jelly.svg) — 리뉴얼 기획에서 라일락은 '선발대·제보' 표시 몫이라 버튼·글씨엔 안 쓴다.
// 젤리 핑크는 크림 화이트 위에서 2.9:1이라 글씨로 쓰지 않는다 — 면(버튼·고른 것)으로만, 그 위 글씨는 딥 차콜(6.5:1), 핑크 글씨는 진한 핑크(5.8:1).
// 같은 날 가르시아 "블랙과 핑크도 테마로 추가해주고 기존 테마는 고를 수 있게 살려놔": 블랙 핑크(딥 차콜 #121215 + 네온 핑크 #ff4d94 + 핑크 글로우)를
// 더하고, 아침에 젤리 핑크로 바꿨던 딸기우유를 다시 고를 수 있게 살렸다. 블랙은 어두운 색이라 화면마다 박힌 밝은 색(#fff 등)을 theme-black.css가
// 블랙일 때만 덮어쓴다(_dev/theme-black.py로 다시 만듦) — 화면 <style>에 색을 새로 박으면 그 스크립트를 다시 돌리고 블랙으로 확인한다.
// 2026-11-30 가르시아 "핑크색은 너무 쨍하니까 지금 톤다운된 안정된걸로 가자": 분홍을 톤다운(채도를 낮춘 장밋빛) — 젤리 면 #ff5c9d → #db8da5(위 글씨 딥 차콜 7.4:1),
// 진한 핑크 글씨 #c2185b → #a3466a(5.7:1), 블랙 네온 #ff4d94 → #d07a96(위 글씨 6.2:1, 글로우도 흐리게), 블랙 바탕 무늬도 같은 색.
// 어두운 화면(하늘 등)에서 흰 글씨를 얹는 버튼은 #b4567a(4.6:1). 딸기우유(고른 사람만)는 그대로. 저장·인쇄 그림(카드·키링)의 분홍은 따로.
// 같은 날 가르시아 "테마 설정에서 대표 테마 색상 3가지 … 화이트 핑크 검은 글씨 … 묶어서 3가지 색 정보를 보여 주고 3가지 색을 고를 수 있게":
// 색 세트마다 바탕 · 포인트 · 글씨 세 가지(desc도 그 순서), 그리고 [내 색] — 세 가지를 고르면 나머지(카드·테두리·흐린 글씨·포인트 글씨·옅은 칸·선)는
// derive()가 만든다. 고를 수 있는 색은 CHOICES 한 곳, 고르는 칸은 theme-pick.js(설정 판·프로필이 같이 씀).
// 2026-12-09 가르시아 "앱 전체를 모노 톤으로 — 테마로 하나 추가 · 미니멀리즘 · 버튼 r값 줄이고 · 두꺼운 글꼴 말고 · 모든 페이지 싹다": 모노(mono) —
// 흰 바탕 · 먹색 버튼 · 먹색 글씨, 치와와 무늬 없음, 모서리 4~6px, 떨어진 그림자 없음, 글꼴 IBM Plex Sans KR(얇은 굵기만 — 본문 400 · 제목 600까지).
// 화면마다 박힌 색·모서리·굵기는 theme-mono.css(_dev/theme-mono.py로 만듦 — 크니까 모노일 때만 받음), 모든 화면 공통은 아래 M 블록.
// 지도 그림은 회색으로, 사진·캔버스에 그리는 그림(카드·별·방)은 그대로.
(function () {
  var KEY = 'walson_palette';
  try { localStorage.removeItem('walson_theme'); } catch (e) { /* 예전 테마 값(11/15) — 저장소를 못 써도 상관없음 */ }

  // 색 다섯 가지 — 글씨는 바탕·카드 위에서 대비 4.5:1 이상, 버튼 글씨(hlInk)는 버튼 색(hl) 위에서 6:1 이상.
  // desc = 바탕 · 포인트 · 글씨(고르는 칸의 세 칸 견본과 같은 순서 — bg · hl · ink)
  var PALETTES = {
    jelly: { label: '젤리 화이트', desc: '크림 화이트 · 차분한 분홍 · 딥 차콜',
      bg: '#fffdfd', panel: '#ffffff', panelBorder: '#ecd9e0', ink: '#121215', inkSoft: '#6b6b70',
      accent: '#a3466a', accentTint: '#f7e6ec', hl: '#db8da5', hlInk: '#121215', line: '#121215', shadowRgb: '18, 18, 21' },
    // 블랙 — line은 진한 테두리 대신 거의 안 보이는 선(버튼은 테두리·그림자 대신 분홍 글로우, 아래 BLACK 규칙)
    black: { label: '젤리 블랙', desc: '딥 차콜 · 차분한 분홍 · 흰 글씨', dark: true,
      bg: '#121215', panel: '#1e1e24', panelBorder: '#2e2e38', ink: '#fffdfd', inkSoft: '#a3a3ad',
      accent: '#d07a96', accentTint: '#33252b', hl: '#d07a96', hlInk: '#121215', line: '#3a3a46', shadowRgb: '0, 0, 0' },
    yellow: { label: '왈슨 노랑', desc: '종이 · 노랑 · 진갈색',
      bg: '#f4ead3', panel: '#fffdf7', panelBorder: '#e3d3b4', ink: '#2c2018', inkSoft: '#6b5a46',
      accent: '#8a4a1c', accentTint: '#fbe3a4', hl: '#f2b52f', hlInk: '#2c2018', line: '#2c2018', shadowRgb: '60, 40, 20' },
    sea: { label: '바다', desc: '연하늘 · 하늘색 · 남색',
      bg: '#e8eef3', panel: '#fcfdfe', panelBorder: '#cad8e3', ink: '#13233a', inkSoft: '#52657a',
      accent: '#1d5fb5', accentTint: '#d3e5fa', hl: '#6db3f8', hlInk: '#0d1f36', line: '#13233a', shadowRgb: '19, 35, 58' },
    pink: { label: '딸기우유', desc: '연분홍 · 딸기 분홍 · 자두색',
      bg: '#f8e9ec', panel: '#fffbfc', panelBorder: '#ecd2d8', ink: '#2e1c22', inkSoft: '#75585f',
      accent: '#b02f5b', accentTint: '#fcd7e2', hl: '#ff9ab8', hlInk: '#2e1c22', line: '#2e1c22', shadowRgb: '46, 28, 34' },
    // 모노(12/09) — 흐린 글씨 #666은 흰 카드 위 5.7:1, 바탕 위 5.3:1 · 버튼 글씨 흰색은 먹색 위 18:1
    mono: { label: '모노', desc: '연회색 · 먹색 · 먹색', flat: true,
      bg: '#f5f5f4', panel: '#ffffff', panelBorder: '#e3e3e1', ink: '#151515', inkSoft: '#666666',
      accent: '#151515', accentTint: '#ececeb', hl: '#151515', hlInk: '#ffffff', line: '#151515', shadowRgb: '0, 0, 0' },
    // 왈슨 모노(12/09 가르시아 "모노 모양에 왈슨 색" → 12/10 기본 테마) — 모노 모양(가는 선·작은 모서리·그림자 없음) + 크림 바탕 · 노랑 면 · 진갈색 글씨.
    // 화면엔 data-palette="mono" + data-wm(모노 규칙·theme-mono.css를 그대로 받고, 색만 아래 W 블록·theme-wmono.css가 덮음)
    wmono: { label: '왈슨 모노', desc: '크림 · 노랑 · 진갈색', flat: true, mono: true,
      bg: '#f6eedb', panel: '#fffdf8', panelBorder: '#e7dbc3', ink: '#2c2018', inkSoft: '#6b5a46',
      // 포인트(--accent)는 밤하늘 남색(12/10 가르시아 "남아 있는 갈색도 바꿔줘 — 어울리는 톤 추천": 예전 녹슨 갈색 #8a4a1c는 글씨 진갈색과 겹쳐 묻힘 →
      // 별·하늘 화면의 남색 계열로 — 크림 위 8.6:1, 흰 글씨 9:1, 노랑 면과 보색이라 또렷)
      accent: '#33427a', accentTint: '#fbe7b0', hl: '#f2b52f', hlInk: '#2c2018', line: '#2c2018', shadowRgb: '60, 40, 20' },
    // 왈슨 카툰(12/12 가르시아 "지금은 너무 단순 모던 — 아기자기함이 드러나게" → 시안 ui-cartoon-sian.html → "다른 테마로 올려놔봐"):
    // 방 그림체(소프트 카툰)에 맞춘 틀 — 진갈색 2px 테 · 둥근 모서리 · 눌리는 버튼(아래 그림자) · 종이 결 바탕 · 제목은 주아(Jua, OFL) · 탭 아이콘 꽉 채움.
    // 색은 왈슨 모노와 같은 계열(크림 · 노랑 · 진갈색). 모양 규칙은 아래 T 블록
    toon: { label: '왈슨 카툰', desc: '크림 · 노랑 · 진갈색 테', flat: true,
      bg: '#f6eedb', panel: '#fffaf0', panelBorder: '#e2cfae', ink: '#3b2a1e', inkSoft: '#6e5945',
      accent: '#33427a', accentTint: '#fdeec2', hl: '#f6c34a', hlInk: '#3b2a1e', line: '#4a3426', shadowRgb: '74, 52, 38' }
  };

  // ── 내 색 — 바탕 · 포인트 · 글씨 셋만 고른다(11/30). 고를 수 있는 색(이름은 고르는 칸의 읽어 주기·설명 글).
  // 글씨는 바탕이 밝으면 진한 것, 어두우면 밝은 것만 보인다(inkDark) — 바탕을 밝은 쪽 ↔ 어두운 쪽으로 바꾸면 글씨도 그쪽 첫 색으로(theme-pick.js)
  var CKEY = 'walson_palette_custom';
  var CHOICES = {
    bg: [['#fffdfd', '크림 화이트'], ['#f4ead3', '종이'], ['#f8e9ec', '연분홍'], ['#e8eef3', '연하늘'], ['#e7f2ec', '연민트'], ['#efebf7', '연보라'],
      ['#121215', '딥 차콜'], ['#141b31', '밤 남색']],
    hl: [['#db8da5', '차분한 분홍'], ['#b4567a', '장밋빛'], ['#f2b52f', '왈슨 노랑'], ['#f0a07f', '살구'], ['#a6b87c', '쑥'], ['#7cc7aa', '민트'],
      ['#6db3f8', '하늘'], ['#b3a1e6', '라일락']],
    ink: [['#121215', '딥 차콜'], ['#2c2018', '진갈색'], ['#13233a', '남색'], ['#2e1c22', '자두색'], ['#1f2d26', '짙은 초록']],
    inkDark: [['#fffdfd', '흰 글씨'], ['#f4ead3', '크림'], ['#e8eef3', '연하늘'], ['#f8e9ec', '연분홍'], ['#e7f2ec', '연민트']]
  };
  function rgbOf(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hexOf(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, t) { var x = rgbOf(a), y = rgbOf(b); return hexOf([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; })); }
  function lum(h) {
    var c = rgbOf(h).map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function isDark(h) { return lum(h) < 0.18; }
  function isHex(v) { return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v); }
  function hslOf(h) {
    var c = rgbOf(h).map(function (v) { return v / 255; }), mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]), l = (mx + mn) / 2, d = mx - mn, s = 0, hh = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      hh = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
      hh *= 60; if (hh < 0) hh += 360;
    }
    return [hh, s, l];
  }
  function fromHsl(hh, s, l) {
    var C = (1 - Math.abs(2 * l - 1)) * s, X = C * (1 - Math.abs((hh / 60) % 2 - 1)), m = l - C / 2, r = 0, g = 0, b = 0;
    if (hh < 60) { r = C; g = X; } else if (hh < 120) { r = X; g = C; } else if (hh < 180) { g = C; b = X; }
    else if (hh < 240) { g = X; b = C; } else if (hh < 300) { r = X; b = C; } else { r = C; b = X; }
    return hexOf([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
  }
  // on 위에서 대비 min이 될 때까지 밝기만 옮긴다(색상·채도는 그대로) — 밝은 바탕이면 진하게, 어두운 바탕이면 밝게
  function readable(c, on, min) {
    if (contrast(c, on) >= min) return c;
    var x = hslOf(c), down = !isDark(on);
    for (var l = x[2]; down ? l >= 0 : l <= 1; l += down ? -0.02 : 0.02) {
      var y = fromHsl(x[0], x[1], Math.max(0, Math.min(1, l)));
      if (contrast(y, on) >= min) return y;
    }
    return down ? '#000000' : '#ffffff';
  }
  function nameOf(list, h) { for (var i = 0; i < list.length; i++) if (list[i][0] === h.toLowerCase()) return list[i][1]; return ''; }
  // 세 가지 → 화면 색 한 벌. 글씨는 바탕 위 7:1, 흐린 글씨·포인트 글씨는 카드 위 4.5:1 이상, 버튼 글씨는 포인트 위에서 4.5:1이 안 되면
  // 바탕·딥 차콜·흰색 중 더 잘 보이는 쪽. 어두운 바탕이면 블랙처럼 그린다(apply — theme-black.css가 화면마다 박힌 밝은 색을 덮음)
  function derive(c) {
    var bg = c.bg.toLowerCase(), hl = c.hl.toLowerCase(), dark = isDark(bg);
    var ink = readable(c.ink.toLowerCase(), bg, 7);
    var panel = dark ? mix(bg, '#ffffff', 0.07) : mix(bg, '#ffffff', 0.7);
    var hlInk = ink;
    if (contrast(ink, hl) < 4.5) [bg, '#121215', '#ffffff'].forEach(function (x) { if (contrast(x, hl) > contrast(hlInk, hl)) hlInk = x; });
    var desc = [nameOf(CHOICES.bg, bg), nameOf(CHOICES.hl, hl), nameOf(CHOICES.ink.concat(CHOICES.inkDark), c.ink)].filter(Boolean).join(' · ');
    return { label: '내 색', desc: desc || '바탕 · 포인트 · 글씨', custom: true, dark: dark, pick: { bg: bg, hl: hl, ink: c.ink.toLowerCase() },
      bg: bg, panel: panel, panelBorder: dark ? mix(panel, ink, 0.14) : mix(bg, hl, 0.32), ink: ink, inkSoft: readable(mix(ink, bg, 0.38), panel, 4.5),
      accent: readable(hl, panel, 4.5), accentTint: mix(bg, hl, dark ? 0.22 : 0.18), hl: hl, hlInk: hlInk,
      line: dark ? mix(bg, '#ffffff', 0.2) : ink, shadowRgb: dark ? '0, 0, 0' : rgbOf(ink).join(', ') };
  }
  function loadCustom() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(CKEY) || 'null'); } catch (e) { c = null; }
    return c && isHex(c.bg) && isHex(c.hl) && isHex(c.ink) ? c : null;
  }
  PALETTES.custom = derive(loadCustom() || { bg: '#fffdfd', hl: '#db8da5', ink: '#121215' });

  var DEFAULT = 'wmono';   // 12/10 가르시아 "아지트 개편 반영됐어 이제 진행해"(12/09 정함): 고른 적 없는 사람은 왈슨 모노 — 왈슨 노랑·모노는 고르는 칸에 그대로. 예전 12/01 가르시아 "이 색상을 기본 테마로 — 핑크는 놔두고": 처음 온 사람·고른 적 없는 사람은 왈슨 노랑(젤리 화이트·딸기우유는 고르는 칸에 그대로)
  var key = DEFAULT;
  try { var saved = localStorage.getItem(KEY); if (PALETTES[saved]) key = saved; } catch (e) { /* 기본 색 */ }
  // 시안 비교(12/09 가르시아 "모노 모양에 왈슨 색을 입혀 기본으로 — 시안으로 비교해줘"): 주소 ?pal=이름이면 이 창(틀)만 그 색 — 저장하지 않음.
  // 틀 안에서 다른 화면으로 넘어가도 이어지게 window.name에 적음. 'wmono' = 왈슨 모노 안(모노 모양 + 크림 바탕 · 노랑 면 · 진갈색 글씨 · 굵기 600)
  var TRY = null;
  try {
    var tq = /[?&]pal=([a-z]+)/.exec(location.search) || /^walson-pal:([a-z]+)$/.exec(window.name || '');
    if (tq && PALETTES[tq[1]] && !PALETTES[tq[1]].custom) { TRY = tq[1]; window.name = 'walson-pal:' + TRY; key = TRY; }
  } catch (e) { /* 그냥 고른 색 */ }
  // 심플 비교판(12/14, site-config.js WalsonSimple): 이 탭 세션 동안 왈슨 모노 하나로 — 고른 색은 저장된 채 그대로(끄면 돌아옴).
  // theme.js가 site-config.js보다 먼저 읽히는 화면이 있어 주소도 여기서 같이 읽는다.
  try {
    if (/[?&]simple=1\b/.test(location.search)) sessionStorage.setItem('walson_simple', '1');
    if (/[?&]simple=0\b/.test(location.search)) sessionStorage.removeItem('walson_simple');
    if (!TRY && sessionStorage.getItem('walson_simple') === '1') key = 'wmono';
  } catch (e) { /* 고른 색 그대로 */ }

  var root = document.documentElement;
  root.setAttribute('data-theme', 'soft');      // 예전 표시(다른 코드가 읽음)
  // 고른 색을 화면에 — 내 색은 data-custom 위에 변수(아래 customCss), 어두운 바탕이면 data-palette="black"이라 블랙 덮어쓰기·밤 지도도 그대로 따라온다
  function apply(k) {
    var p = PALETTES[k];
    root.setAttribute('data-palette', p.custom ? (p.dark ? 'black' : 'custom') : p.mono ? 'mono' : k);
    if (p.mono) root.setAttribute('data-wm', '1'); else root.removeAttribute('data-wm');
    if (p.custom) root.setAttribute('data-custom', '1'); else root.removeAttribute('data-custom');
    // 어두운 색이면 브라우저 기본 부품(고르기 칸·스크롤바·날짜 칸)도 어둡게
    root.style.colorScheme = p.dark ? 'dark' : 'light';
  }
  apply(key);
  // 스크롤바 자리를 늘 비워 둔다 — 내용이 길어져 스크롤바가 생겨도 가운데 정렬·하단 탭이 옆으로 밀리지 않게(2026-11-15)
  root.style.scrollbarGutter = 'stable';

  // 무늬를 깔지 않는 화면 — 지도가 바탕인 화면, 산책 중 큰 시계 화면, 인쇄물, 운영자 도구, 응가 캐릭터(제 그림이 바탕)
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var NO_PATTERN = { 'town.html': 1, 'walk.html': 1, 'poster.html': 1, 'poop-toon.html': 1, 'spot-editor.html': 1,
    'checkin-qr.html': 1, 'visit-kit.html': 1, 'partner-proposal.html': 1, 'simulate.html': 1, 'edit-proto.html': 1,
    'map-sheet-proto.html': 1 };
  if (!NO_PATTERN[page]) root.classList.add('has-pattern');
  // 화면 이름 — theme-black.css가 화면마다 덮어쓸 때 다른 화면의 같은 이름 칸을 건드리지 않게
  root.setAttribute('data-page', page.replace(/\.html$/, ''));

  function vars(p) {
    return '--bg:' + p.bg + ';--panel:' + p.panel + ';--panel-border:' + p.panelBorder + ';--ink:' + p.ink + ';--ink-soft:' + p.inkSoft +
      ';--accent:' + p.accent + ';--accent-ink:' + p.accent + ';--accent-tint:' + p.accentTint + ';--hl:' + p.hl + ';--hl-ink:' + p.hlInk + ';--line:' + p.line +
      ';--shadow-rgb:' + p.shadowRgb + ';--hl-rgb:' + rgbOf(p.hl).join(', ') + ';';   // --hl-rgb: 블랙 글로우(포인트 색으로 빛남)
  }
  // 내 색 — data-custom이 붙은 화면에서 어느 색 세트보다 앞서게(특이도 html[data-palette][data-custom] > html[data-palette="black"]).
  // 바탕 무늬는 밝은 바탕엔 옅은 검정, 어두운 바탕엔 옅은 흰색 치와와(icons/dog-pattern-mine*.svg)
  function customCss() {
    var p = PALETTES.custom, C = 'html[data-palette][data-custom]';
    return C + '{' + vars(p) + '}' + C + '.has-pattern body{background-image:url("icons/dog-pattern-mine' + (p.dark ? '-dark' : '') + '.svg?v=1");}';
  }
  // 모노 포인트 색(12/09 가르시아 "모노톤 디자인에서 색상만 골라서 — 색상 게이지"): 바탕·글씨는 모노 그대로, 포인트(버튼 테·지금 탭·막대·링크)만 고른 색.
  // 값은 색상 각도 0~360(이 휴대폰 walson_mono_tint, 없으면 먹색). 색은 흰 카드 위 4.5:1이 되게 밝기만 낮춘 것(노랑은 올리브빛으로)
  var TKEY = 'walson_mono_tint', BKEY = 'walson_mono_bg';
  function monoColor(h) { return readable(fromHsl(((h % 360) + 360) % 360, 0.62, 0.46), '#ffffff', 4.5); }
  // 바탕색(12/09 가르시아 "바탕색도 게이지로") — 옅은 파스텔만(글씨·흐린 글씨가 그대로 읽히게), 카드는 그보다 더 흰 쪽
  function monoBgColor(h) { return fromHsl(((h % 360) + 360) % 360, 0.42, 0.93); }
  function loadHue(k) {
    var v = null; try { v = localStorage.getItem(k); } catch (e) { v = null; }
    v = v == null || v === '' ? null : Number(v);
    return v != null && isFinite(v) && v >= 0 && v <= 360 ? v : null;
  }
  var tint = loadHue(TKEY), bgTint = loadHue(BKEY);
  if (TRY) tint = bgTint = null;   // 시안 비교 틀은 이 휴대폰 게이지 값과 상관없이
  function monoBg() { return bgTint == null ? PALETTES.mono.bg : monoBgColor(bgTint); }
  function tintCss() {
    if (tint == null && bgTint == null) return '';
    var m = PALETTES.mono, c = tint == null ? m.hl : monoColor(tint), bg = monoBg(), v = '';
    if (bgTint != null) v += '--bg:' + bg + ';--panel:' + mix(bg, '#ffffff', 0.65) + ';--panel-border:' + mix(bg, '#151515', 0.1) +
      ';--accent-tint:' + mix(bg, c, tint == null ? 0.06 : 0.13) + ';';
    if (tint != null) v += '--accent:' + c + ';--accent-ink:' + c + ';--hl:' + c + ';--line:' + c +
      (bgTint == null ? ';--accent-tint:' + mix(bg, c, 0.13) + ';--panel-border:' + mix(m.panelBorder, c, 0.16) : '') + ';--hl-ink:#ffffff;--hl-rgb:' + rgbOf(c).join(', ') + ';';
    return 'html[data-palette="mono"][data-mono-tint]{' + v + '}';
  }
  function applyTint() { if ((tint == null && bgTint == null) || key !== 'mono') root.removeAttribute('data-mono-tint'); else root.setAttribute('data-mono-tint', '1'); }
  applyTint();
  var H = 'html[data-palette]';
  var MONO_FONT = "'IBM Plex Sans KR', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  var MONO_FONT_URL = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@300;400;500;600&display=swap';
  var BIG = "'Black Han Sans', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  var css = '';
  Object.keys(PALETTES).forEach(function (k) {
    if (PALETTES[k].custom || PALETTES[k].mono) return;   // 내 색은 따로(customCss — 고를 때마다 다시 씀), 왈슨 모노는 아래 W 블록
    css += 'html[data-palette="' + k + '"]{' + vars(PALETTES[k]) + '}';
    if (!PALETTES[k].flat) css += 'html[data-palette="' + k + '"].has-pattern body{background-image:url("icons/dog-pattern-' + k + '.svg?v=2");}';
  });
  css +=
    H + ' body{background-color:var(--bg);}' +
    H + '.has-pattern body{background-size:320px 320px;background-repeat:repeat;}' +
    // 카드 — 종이처럼: 흐린 그림자 대신 얇은 선, 덜 둥근 모서리
    H + ' .panel,' + H + ' .card,' + H + ' .q,' + H + ' .got,' + H + ' .poop-cal,' + H + ' .mode{box-shadow:none !important;border:1.5px solid var(--panel-border) !important;border-radius:12px !important;}' +
    // 주 버튼 — 로고처럼: 채움 + 진한 테두리 + 아래로 떨어진 그림자(누르면 내려앉음)
    H + ' .btn-main,' + H + ' .btn-primary,' + H + ' .btn-save,' + H + ' .report-btn{background:var(--hl) !important;color:var(--hl-ink) !important;border:2px solid var(--line) !important;box-shadow:0 3px 0 var(--line) !important;}' +
    H + ' .btn-main:active,' + H + ' .btn-primary:active,' + H + ' .btn-save:active,' + H + ' .report-btn:active{transform:translateY(2px) !important;box-shadow:0 1px 0 var(--line) !important;}' +
    // 산책 중 화면(walk-screen.css) — 끝내기도 주 버튼 모양, 한 번 누르면(두 번 눌러 끝내기) 진한 색으로
    H + ' .ws-end{background:var(--hl) !important;color:var(--hl-ink) !important;border:2px solid var(--line) !important;box-shadow:0 3px 0 var(--line) !important;}' +
    H + ' .ws-end.is-armed{background:var(--line) !important;color:var(--hl) !important;}' +
    H + ' .ws-tip{background:rgba(var(--shadow-rgb),0.07) !important;}' +
    H + ' .ws-map-btn{border-color:var(--panel-border) !important;}' +
    // 큰 제목·큰 숫자만 Black Han Sans — 굵기가 하나뿐인 두꺼운 글꼴이라 20px 안팎 작은 글씨(이름 줄·카드 제목 h2)는 획이 뭉치고
    // PC 모니터에선 계단처럼 깨져 보여서(2026-11-18 가르시아 캡처 "폰트 깨지는데 맞냐" → "그래라") 그런 것은 본문 글꼴(Pretendard 굵게) 그대로
    // 같은 날 이어서("얘도 이래, 이런 폰트들 다 변경해봐"): 화면 제목(h1, 18~24px)·통계 숫자·끝 화면 요약 줄도 본문 글꼴로 — 이제 [오늘] 큰 숫자(52px)와 산책 중 시계(84~104px)만
    H + ' .today-num,' + H + ' .ws-clock span' +
      '{font-family:' + BIG + ' !important;font-weight:400 !important;letter-spacing:0 !important;}' +
    H + ' .panel>h2,' + H + ' .card>h2{color:var(--ink) !important;}' +
    H + ' .panel>h2,' + H + ' .q>h2,' + H + ' .card>h2,' + H + ' .who-name{font-weight:800 !important;letter-spacing:-0.01em !important;}' +
    // 제목 안의 작은 설명 글씨는 본문 글꼴로 — Black Han Sans는 굵기가 하나뿐이라 굵게 하면 뭉개진다("34분"의 "분"은 같은 글꼴 보통 굵기로)
    H + ' .panel>h2 small,' + H + ' .panel>h2 span,' + H + ' .q>h2 small,' + H + ' .q>h2 span,' + H + ' .card>h2 small,' + H + ' .card>h2 span' +
      '{font-family:Pretendard, -apple-system, \'Apple SD Gothic Neo\', \'Malgun Gothic\', sans-serif;}' +
    H + ' .today-num small,' + H + ' .ws-clock small{font-family:Pretendard, -apple-system, \'Apple SD Gothic Neo\', \'Malgun Gothic\', sans-serif !important;font-weight:700 !important;}' +
    H + ' h1{font-weight:800 !important;letter-spacing:-0.01em !important;}' +
    // 입력칸 글씨 16px 이상(2026-11-23 밤 출시 점검) — 아이폰 사파리는 16px보다 작은 입력칸을 누르면 화면을 키우고 그대로 둔다.
    // 손가락으로 쓰는 기기(pointer: coarse)에서만. 프로필 입력·[아지트] 오늘 기분 등 15px 이하 칸이 걸렸다
    '@media (pointer:coarse){' + H + ' input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=file]),' + H + ' select,' + H + ' textarea'
      + '{font-size:max(16px,1em) !important;}}' +
    // 고른 것 — 버튼 색으로
    H + ' .opts button[aria-pressed="true"],' + H + ' .format button[aria-pressed="true"],' + H + ' .theme-opt[aria-pressed="true"]' +
      '{background:var(--hl) !important;color:var(--hl-ink) !important;border-color:var(--line) !important;}' +
    H + ' .theme-opt[aria-pressed="true"] .desc{color:var(--hl-ink) !important;opacity:0.8;}' +
    H + ' .side-toggle button.active{background:var(--line) !important;color:var(--hl) !important;}' +
    // [오늘] 최근 7일 막대·오늘 목표 딱지
    H + ' .week .bar{background:var(--accent-tint) !important;}' +
    H + ' .week .day.is-today .bar{background:var(--hl) !important;box-shadow:inset 0 0 0 1.5px var(--line);}' +
    H + ' .week .day.is-today .lbl{color:var(--ink) !important;}' +
    H + ' .week .day.is-empty .bar{background:var(--panel-border) !important;}' +
    H + ' .today-goal{background:var(--accent-tint) !important;color:var(--ink) !important;}' +
    H + ' .today-goal.is-done{background:var(--line) !important;color:var(--hl) !important;}' +
    // [주민증] 승급 막대·발도장 칩
    H + ' .bar>i{background:var(--hl) !important;box-shadow:inset 0 0 0 1.5px var(--line);}' +
    H + ' .places span.got{border-color:var(--line) !important;background:var(--accent-tint) !important;color:var(--ink) !important;}';

  // 블랙 핑크 — 주 버튼은 진한 테두리·떨어진 그림자 대신 핑크 글로우(한 화면에 주 버튼과 지금 탭 정도만 빛나게).
  // 진한 칸 위 핑크 글씨였던 것(오늘 목표 달성·끝내기 대기·고른 탭)은 블랙에선 핑크 칸 위 검은 글씨로 뒤집는다(대비 6:1).
  // 글로우는 포인트 색(--hl-rgb)으로 — 어두운 내 색도 블랙 규칙을 같이 쓰니 포인트가 노랑이면 노랑 빛
  var B = 'html[data-palette="black"]', GLOW = '0 0 16px rgba(var(--hl-rgb), 0.4)';
  css +=
    B + ' .btn-main,' + B + ' .btn-primary,' + B + ' .btn-save,' + B + ' .report-btn,' + B + ' .ws-end' +
      '{border-color:var(--hl) !important;box-shadow:' + GLOW + ' !important;}' +
    B + ' .btn-main:active,' + B + ' .btn-primary:active,' + B + ' .btn-save:active,' + B + ' .report-btn:active' +
      '{box-shadow:0 0 8px rgba(var(--hl-rgb), 0.35) !important;}' +
    B + ' .ws-end.is-armed{background:var(--ink) !important;color:var(--bg) !important;border-color:var(--ink) !important;box-shadow:none !important;}' +
    B + ' .ws-tip{background:rgba(255, 255, 255, 0.06) !important;}' +
    B + ' .today-goal.is-done,' + B + ' .side-toggle button.active{background:var(--hl) !important;color:var(--hl-ink) !important;}' +
    B + ' .opts button[aria-pressed="true"],' + B + ' .format button[aria-pressed="true"],' + B + ' .theme-opt[aria-pressed="true"]' +
      '{border-color:var(--hl) !important;box-shadow:0 0 12px rgba(var(--hl-rgb), 0.3) !important;}' +
    B + ' .tabbar a[aria-current="page"]::before{box-shadow:0 0 14px rgba(var(--hl-rgb), 0.4);}';

  // 모노 — 미니멀(12/09). 화면마다 박힌 것은 theme-mono.css, 모든 화면 공통은 여기(theme.js 규칙 뒤라 같은 세기면 이쪽이 이김).
  // 글꼴은 화면마다 정한 것(도트·Black Han Sans·하늘 함렛 …)까지 한꺼번에 — 캔버스에 그리는 글씨는 CSS가 아니라 그대로.
  // MM — theme-mono.css의 화면별 규칙([data-page])보다 세게(주 버튼은 화면마다 박힌 그라데이션·그림자를 꼭 이겨야 해서)
  var MBTN = ['.btn-main', '.btn-primary', '.btn-save', '#dog-info .btn-save', '.report-btn', '.ws-end',
    '.opts button[aria-pressed="true"]', '.format button[aria-pressed="true"]', '.theme-opt[aria-pressed="true"]',
    '.side-toggle button.active', '.qs-seg button[aria-pressed="true"]', '.tabbar a[aria-current="page"]::before',
    '.chips button[aria-pressed="true"]', '.big', '.row button.go', '.pmode button[aria-pressed="true"]', '.fl button[aria-pressed="true"]',
    '.chip[aria-pressed="true"]', '.btn.main', '.acts button[aria-pressed="true"]', '.to button[aria-pressed="true"]',
    '.dk-btn', '.kre-done', '.item a.go', '.wf-fab', '.wf-choice.is-main', '.wf-opts button[aria-pressed="true"]', '.wf-save',
    '.dk-two .dk-save', '.dk-nav button.go', '.pbtn.main', '.playchip.shot', '.editpanel .ep-main button[aria-selected="true"]',
    '.tools button.main', '.itemcard .ic-turn .pbtn[aria-pressed="true"]', '.wm-pats button[aria-pressed="true"]',
    '.fc-breeds button[aria-pressed="true"]', '.shop-edit', '#she-s', '.sx-lv button.on', '.sx-go', '.sr-again'];
  var M = 'html[data-palette="mono"]', MM = 'html[data-palette="mono"][data-palette][data-page]', MF = MONO_FONT + ' !important';
  var CTL = 'button,' + M + ' [role="button"],' + M + ' .btn,' + M + ' [class*="btn"],' + M + ' summary,' + M + ' select,' + M + ' textarea,' +
    M + ' input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color])';
  css +=
    M + ',' + M + ' body,' + M + ' body *:not(svg):not(svg *){font-family:' + MF + ';}' +
    M + ' body{-webkit-font-smoothing:antialiased;letter-spacing:-0.005em;}' +
    M + ' h1,' + M + ' h2,' + M + ' h3,' + M + ' h4,' + M + ' .panel>h2,' + M + ' .q>h2,' + M + ' .card>h2,' + M + ' .who-name{font-weight:500 !important;letter-spacing:-0.01em !important;}' +
    M + ' b,' + M + ' strong,' + M + ' th,' + M + ' dt{font-weight:500 !important;}' +
    M + ' ' + CTL + '{border-radius:6px !important;}' +
    M + ' button,' + M + ' [role="button"],' + M + ' .btn,' + M + ' [class*="btn"]{font-weight:500 !important;}' +
    // 주 버튼·고른 버튼 — 먹색 면 대신 바탕색 면 · 먹색 글씨 · 조금 굵은 먹색 테(12/09 가르시아 "검은바탕에 흰글씨인데 반대로 하고 테두리만 살짝 굵게").
    // 막대·점·게이지 같은 표시는 그대로 먹색(--hl). 새로 var(--hl)로 채운 버튼을 만들면 MBTN에 한 줄
    MM + ' ' + MBTN.join(',' + MM + ' ') +
      '{background:var(--panel) !important;background-image:none !important;color:var(--ink) !important;border:2px solid var(--line) !important;box-shadow:none !important;' +
      'border-radius:6px !important;font-weight:500 !important;text-shadow:none !important;}' +
    MM + ' .theme-opt[aria-pressed="true"] .desc{color:var(--ink-soft) !important;opacity:1;}' +
    // 켜기·끄기 묶음(설정 판 낮처럼/밤하늘에, 카드 앞면/뒷면 …) — 바깥 칸도 버튼과 같은 6px
    MM + ' .qs-seg,' + MM + ' .side-toggle{border-radius:6px !important;}' +
    MM + ' .qs-seg button,' + MM + ' .side-toggle button{border-radius:4px !important;}' +
    MM + ' .wst-empty{background:var(--accent-tint) !important;}' +
    M + ' .btn-main:active,' + M + ' .btn-primary:active,' + M + ' .btn-save:active,' + M + ' .report-btn:active' +
      '{transform:none !important;box-shadow:none !important;opacity:.82;}' +
    // 카드 — 1px 선 · 모서리 6px
    M + ' .panel,' + M + ' .card,' + M + ' .q,' + M + ' .got,' + M + ' .poop-cal,' + M + ' .mode{border-width:1px !important;border-radius:6px !important;}' +
    // 큰 숫자·시계 — 두꺼운 Black Han Sans 대신 얇은 굵기
    M + ' .today-num,' + M + ' .ws-clock span,' + M + ' .today-num small,' + M + ' .ws-clock small{font-family:' + MF + ';font-weight:300 !important;letter-spacing:-0.02em !important;}' +
    M + ' h1{font-weight:500 !important;}' +
    // 탭 막대(tabbar.js가 넣는 스타일) — 지금 탭 칸도 각지게, 글씨는 Medium까지
    M + ' .tabbar a{font-weight:400 !important;}' + M + ' .tabbar a[aria-current="page"]{font-weight:500 !important;}' +
    M + ' .tabbar a[aria-current="page"]::before{border-radius:6px !important;}' +
    M + ' .tabbar a[aria-current="page"]{color:var(--ink) !important;}' +
    M + ' .tabbar a[aria-current="page"] svg{color:var(--hl) !important;}' + M + ' .tabbar a[aria-current="page"] .tb-line{fill:var(--panel) !important;}' +   // 12/09 고른 탭 그림은 포인트 색으로 꽉(모노는 칸 바탕이 판 색), 뚫는 곳은 판 색
    // 진한 칸 위 포인트 색 글씨(다른 색 세트용 짝) — 모노는 포인트 = 선 = 먹색이라 안 보여서 먹색 칸 위 흰 글씨로
    MM + ' .today-goal.is-done,' +
      M + '[data-page="hyodo"] .no{background:var(--line) !important;color:var(--hl-ink) !important;}' +
    M + ' .sample-band a{color:#fff !important;}' +   // 12/23 왈슨 모노에선 글씨색이 띠와 같아 [샘플 끄기]가 안 보였음
    // 끝내기 한 번 누름(두 번 눌러 끝내기) — 흰 버튼이 먹색 칸으로 뒤집힘
    MM + ' .ws-end.is-armed{background:var(--line) !important;color:var(--hl-ink) !important;}' +
    // 고른 것·지금 탭 — 먹색 면에 흰 글씨
    M + ' .opts button[aria-pressed="true"],' + M + ' .format button[aria-pressed="true"],' + M + ' .theme-opt[aria-pressed="true"]{border-color:var(--line) !important;box-shadow:none !important;}' +
    M + ' .week .day.is-today .bar,' + M + ' .bar>i{box-shadow:none !important;}' +
    // 지도 그림(타일·벡터)은 회색으로 — 핀·내 위치 점은 그대로 보이게 바탕 판만
    M + ' .leaflet-tile-pane,' + M + ' .maplibregl-canvas,' + M + ' .leaflet-layer canvas{filter:grayscale(1) contrast(1.02);}';

  // 왈슨 모노(12/10 기본) — 모노 모양 그대로, 색은 왈슨 노랑 세트: 크림 바탕 · 노랑은 면(주 버튼·고른 것·지금 탭) · 글씨·테는 진갈색 · 제목·버튼 굵기 600
  {
    var W = 'html[data-palette="mono"][data-wm]', WW = 'html[data-palette="mono"][data-palette][data-page][data-wm]';
    css +=
      W + '{' + vars(PALETTES.wmono) + '}' +
      WW + ' ' + MBTN.join(',' + WW + ' ') + '{background:var(--hl) !important;color:var(--hl-ink) !important;border:1.5px solid var(--line) !important;font-weight:600 !important;}' +
      WW + ' .tabbar a[aria-current="page"]::before{background:var(--hl) !important;border:1.5px solid var(--line) !important;}' +
      W + ' .tabbar a[aria-current="page"] svg{color:var(--ink) !important;}' + W + ' .tabbar a[aria-current="page"] .tb-line{fill:var(--hl) !important;}' +
      W + ' .tabbar a[aria-current="page"]{font-weight:600 !important;}' +
      W + ' h1,' + W + ' h2,' + W + ' h3,' + W + ' h4,' + W + ' .panel>h2,' + W + ' .q>h2,' + W + ' .card>h2,' + W + ' .who-name,' + W + ' b,' + W + ' strong,' + W + ' th,' + W + ' dt{font-weight:600 !important;}' +
      W + ' button,' + W + ' [role="button"],' + W + ' .btn,' + W + ' [class*="btn"]{font-weight:600 !important;}' +
      WW + ' #rooms .room-chip[aria-pressed="true"]{background:var(--hl) !important;box-shadow:inset 0 0 0 1.5px var(--line), 0 1px 1px rgba(60, 40, 20, .18) !important;}' +
      W + ' .bar>i,' + W + ' .week .day.is-today .bar{background:var(--hl) !important;}' +
      // 지도 그림 — 모노의 회색 위에 크림빛을 살짝(핀·내 위치 점은 그대로)
      W + ' .leaflet-tile-pane{filter:grayscale(1) sepia(.35) contrast(1.02);}' +
      // 벡터 지도는 색을 map-vector.js COLORS가 정함(12/21 오트밀 산책 — 공원 초록·물 청록) — 회색으로 덮으면 온통 베이지로 보였음(12/23 가르시아 "지도가 오트밀만 보이는데")
      //   같은 날 "오트밀일때 지도의 구성도 내색 기본으로" — 벡터·도트 지도 모두 [내 색]일 때와 같은 색. 그림 지도(타일)만 크림빛 그대로
      W + ' .maplibregl-canvas,' + W + ' .leaflet-layer canvas{filter:none;}';
  }

  // 왈슨 카툰(12/12) — 모든 화면 공통 모양만(화면마다 박힌 것은 손대지 않음). TT는 위 H 규칙(h1 굵기 800 등)보다 세게
  {
    var T = 'html[data-palette="toon"]', TT = 'html[data-palette="toon"][data-palette][data-page]';
    var TOON_FONT = "'Jua', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif !important";
    var TMAIN = ['.btn-main', '.btn-primary', '.btn-save', '.report-btn', '.big', '.btn.main', '.row button.go', '.dk-btn', '.wf-save', '.sx-go', '.sr-again'];
    css +=
      T + '.has-pattern body,' + T + ' body{background-image:radial-gradient(rgba(120, 90, 50, .08) 1px, transparent 1.3px) !important;background-size:14px 14px !important;background-repeat:repeat !important;}' +
      // 제목 — 둥근 글꼴(굵기는 하나뿐이라 400)
      TT + ' h1,' + TT + ' .panel>h2,' + TT + ' .q>h2,' + TT + ' .card>h2,' + TT + ' .who-name' +
        '{font-family:' + TOON_FONT + ';font-weight:400 !important;letter-spacing:0 !important;}' +
      // 판 — 진갈색 2px 테 · 둥근 모서리 · 아래로 깔린 그림자
      TT + ' .panel,' + TT + ' .card,' + TT + ' .q,' + TT + ' .got,' + TT + ' .poop-cal,' + TT + ' .mode' +
        '{border:2px solid var(--line) !important;border-radius:18px !important;box-shadow:0 4px 0 rgba(74, 52, 38, .2) !important;}' +
      // 주 버튼 — 눌리는 버튼(아래 그림자 4px, 누르면 내려앉음), 글씨는 둥근 글꼴
      TT + ' ' + TMAIN.join(',' + TT + ' ') +
        '{background:var(--hl) !important;color:var(--hl-ink) !important;border:2px solid var(--line) !important;border-radius:16px !important;box-shadow:0 4px 0 var(--line) !important;' +
        'font-family:' + TOON_FONT + ';font-weight:400 !important;letter-spacing:0 !important;}' +
      TT + ' ' + TMAIN.join(':active,' + TT + ' ') + ':active{transform:translateY(4px) !important;box-shadow:0 0 0 var(--line) !important;filter:none !important;}' +
      // 고른 것
      T + ' .opts button[aria-pressed="true"],' + T + ' .format button[aria-pressed="true"],' + T + ' .theme-opt[aria-pressed="true"],' + T + ' .chip[aria-pressed="true"],' + T + ' .chips button[aria-pressed="true"]' +
        '{border:2px solid var(--line) !important;box-shadow:0 2px 0 var(--line) !important;}' +
      T + ' .bar>i{box-shadow:inset 0 0 0 2px var(--line) !important;}' +
      // 탭 막대 — 위 모서리 둥글게, 안 고른 탭 아이콘도 옅게 채움(지금 탭 칸은 다른 테마와 같은 모양 — 12/12 가르시아 "탭버튼은 버튼 효과 빼줘, 글씨 간격 깨지니까")
      T + ' .tabbar{border-top:2px solid var(--line) !important;border-radius:22px 22px 0 0;}' +
      T + ' .tabbar a:not([aria-current="page"]) .tb-fill{display:inline;fill:#ead7b4;}' +
      T + ' .tabbar a:not([aria-current="page"]) .tb-line{fill:var(--panel);}' +
      T + ' .tabbar-beta{border:2px solid var(--line) !important;}' +
      // 보조 버튼·고르는 칸(워킹패스 인사 신호·QR 교환 등)도 같은 테
      TT + ' .btn-secondary,' + TT + ' .sigs button,' + TT + ' .qs-seg' +
        '{border:2px solid var(--line) !important;border-radius:16px !important;box-shadow:0 3px 0 var(--line) !important;}' +
      TT + ' .sigs button[aria-pressed="true"]{background:var(--accent-tint) !important;}' +
      // [아지트] 방 칸·방 위 단추·아래 산책 한 줄
      T + '[data-page="azit"] .stage{border:2px solid var(--line) !important;border-radius:22px !important;box-shadow:0 5px 0 rgba(74, 52, 38, .22) !important;}' +
      T + '[data-page="azit"] :is(.cafebtn,.vtbtn,.fullbtn,.lightbtn,.wholebtn,.minebtn,.fulledit,.edfab,.giftbtn,.snapbtn,.addbtn,.signbtn)' +
        '{border:2px solid var(--line) !important;box-shadow:0 3px 0 var(--line) !important;}' +
      T + '[data-page="azit"] .walkline{background:var(--panel);border:2px solid var(--line);border-radius:18px;box-shadow:0 3px 0 rgba(74, 52, 38, .2);padding-left:10px;padding-right:12px;}' +
      T + '[data-page="azit"] .wl-house{color:var(--accent) !important;font-weight:700 !important;}';
  }

  var st = document.createElement('style');
  st.id = 'walson-theme';
  st.textContent = css;
  document.head.appendChild(st);
  var cst = document.createElement('style');   // 내 색(고를 때마다 이것만 다시 씀)
  cst.id = 'walson-theme-custom';
  cst.textContent = customCss();
  document.head.appendChild(cst);
  var tst = document.createElement('style');   // 모노 포인트 색(게이지를 움직일 때마다 이것만 다시 씀)
  tst.id = 'walson-theme-mono-tint';
  tst.textContent = tintCss();
  document.head.appendChild(tst);

  // 모노 — 화면마다 덮어쓰기(theme-mono.css, 160KB쯤이라 모노일 때만)와 글꼴(IBM Plex Sans KR). 처음 열 때는 그리기 전에 받게 document.write
  function monoFiles() {
    var fs = [['theme-mono.css?v=10', 'walson-mono-css'], [MONO_FONT_URL, 'walson-mono-font']];
    if (PALETTES[key] && PALETTES[key].mono) fs.push(['theme-wmono.css?v=4', 'walson-wmono-css']);   // 왈슨 모노 — 회색 칸을 따뜻하게(theme-mono.css 뒤)
    fs.forEach(function (f) {
      if (document.getElementById(f[1])) return;
      if (document.readyState === 'loading' && document.currentScript) {
        document.write('<link rel="stylesheet" id="' + f[1] + '" href="' + f[0] + '">');
      } else {
        var l = document.createElement('link');
        l.rel = 'stylesheet'; l.id = f[1]; l.href = f[0];
        document.head.appendChild(l);
      }
    });
  }
  if (key === 'mono' || PALETTES[key].mono) monoFiles();

  // 왈슨 카툰 제목 글꼴(주아) — 카툰일 때만
  function toonFont() {
    if (document.getElementById('walson-toon-font')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.id = 'walson-toon-font'; l.href = 'https://fonts.googleapis.com/css2?family=Jua&display=swap';
    document.head.appendChild(l);
  }
  if (key === 'toon') toonFont();

  // 제목·숫자 글꼴(Black Han Sans) — 화면에 없으면 붙인다
  if (!document.querySelector('link[href*="Black+Han+Sans"]')) {
    var lk = document.createElement('link');
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap';
    document.head.appendChild(lk);
  }

  function paintMeta(k) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', k === 'mono' ? monoBg() : PALETTES[k].bg);   // 휴대폰 위쪽 띠 색
  }
  paintMeta(key);

  window.WalsonTheme = {
    name: 'soft',
    isBrutal: false,
    palette: key,
    palettes: PALETTES,
    themes: { soft: { label: '차분', desc: '', color: PALETTES[key].bg } },
    set: function () { /* 모양 테마는 하나뿐 — 색은 setPalette */ },
    // 화면 색 바꾸기(설정 판·프로필) — 이 기기에만 저장, 지금 화면에 바로 반영
    setPalette: function (k) {
      if (!PALETTES[k]) return;
      try { localStorage.setItem(KEY, k); } catch (e) { /* 저장 못 해도 지금 화면엔 반영 */ }
      key = k;
      if (k === 'mono' || PALETTES[k].mono) monoFiles();
      if (k === 'toon') toonFont();
      apply(k);
      applyTint();
      paintMeta(k);
      this.palette = k;
    },
    // 내 색 — { bg, hl, ink }('#rrggbb', 빠진 것은 지금 내 색 그대로)를 저장하고 내 색으로 바꾼다
    setCustom: function (c) {
      var cur = PALETTES.custom.pick;
      c = c || {};
      c = { bg: isHex(c.bg) ? c.bg : cur.bg, hl: isHex(c.hl) ? c.hl : cur.hl, ink: isHex(c.ink) ? c.ink : cur.ink };
      try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e) { /* 저장 못 해도 지금 화면엔 반영 */ }
      PALETTES.custom = derive(c);
      cst.textContent = customCss();
      this.setPalette('custom');
    },
    hasCustom: function () { return !!loadCustom(); },
    // 모노 포인트 색 — h = 색상 각도(0~360), null = 먹색. save false면 화면에만(게이지를 끄는 동안)
    monoTint: function () { return tint; },
    monoColor: function (h) { return h == null ? PALETTES.mono.hl : monoColor(h); },
    setMonoTint: function (h, save) {
      tint = h == null || !isFinite(h) ? null : Math.max(0, Math.min(360, Math.round(h)));
      if (save !== false) { try { if (tint == null) localStorage.removeItem(TKEY); else localStorage.setItem(TKEY, String(tint)); } catch (e) { /* 지금 화면엔 반영 */ } }
      tst.textContent = tintCss();
      applyTint();
    },
    // 모노 바탕색 — h = 색상 각도, null = 원래 연회색
    monoBg: function () { return bgTint; },
    monoBgColor: function (h) { return h == null ? PALETTES.mono.bg : monoBgColor(h); },
    setMonoBg: function (h, save) {
      bgTint = h == null || !isFinite(h) ? null : Math.max(0, Math.min(360, Math.round(h)));
      if (save !== false) { try { if (bgTint == null) localStorage.removeItem(BKEY); else localStorage.setItem(BKEY, String(bgTint)); } catch (e) { /* 지금 화면엔 반영 */ } }
      tst.textContent = tintCss();
      applyTint();
      if (this.palette === 'mono') paintMeta('mono');
    },
    choices: CHOICES,
    isDark: isDark,
    contrast: contrast
  };
})();

// 누름 반응·넘어가는 중 표시(2026-12-11 가르시아 "터치를 해도 반응이 느린 점 · 눌렀는지 아닌지 알 길이 없다 · 로딩 인디케이터를 돌려야 하나")
// ① 누르는 동안 버튼·링크가 살짝 어두워짐(:active — 아이폰은 touchstart 듣는 이가 있어야 :active가 켜짐) · 두 번 눌러 확대 기다림 없앰(touch-action)
// ② 다른 화면으로 넘어갈 때(같은 사이트 링크·탭·location 이동) 0.15초가 지나도 아직이면 화면 맨 위에 가는 진행 막대 — 다음 화면이 뜨면 없어짐.
//    뒤로 가기로 돌아온 화면(bfcache)에선 지움. 화면이 직접 부를 땐 WalsonBusy.show()·hide()
(function () {
  if (window.WalsonBusy) return;
  // :where()로 무게 0 — 화면이 따로 정한 touch-action(밀어서 핀 꽂기 role=button의 none 등)을 덮지 않게(12/16 가르시아 "밀어서 핀 꽂기가 밀리지 않네")
  var css = ':where(a,button,[role="button"],summary,label){touch-action:manipulation;}' +
    // 한국어는 낱말 단위로 줄바꿈(12/12 — "파 / 일"처럼 낱말 가운데서 꺾이던 것), 넘치는 긴 낱말만 끊음
    'body{word-break:keep-all;overflow-wrap:break-word;}' +
    // 끝줄에 한 낱말만 남는 줄바꿈을 줄임(12/23 글씨 점검) — 모르는 브라우저는 그냥 지나침
    '@supports (text-wrap:pretty){body{text-wrap:pretty;}}h1,h2,h3{text-wrap:balance;}' +
    'button:not(:disabled):active,[role="button"]:active,a[href]:active,summary:active{filter:brightness(0.86);}' +
    '#walson-busy{position:fixed;left:0;top:0;height:3px;width:0;z-index:2147483646;pointer-events:none;opacity:0;' +
      'background:var(--hl,#f2b52f);box-shadow:0 0 0 1px rgba(0,0,0,0.08);transition:opacity .15s;}' +
    '#walson-busy.on{opacity:1;animation:walsonBusy 2.4s cubic-bezier(.2,.7,.3,1) forwards;}' +
    '@keyframes walsonBusy{0%{width:0}30%{width:45%}100%{width:88%}}' +
    '@media (prefers-reduced-motion: reduce){#walson-busy.on{animation:none;width:70%;}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  document.addEventListener('touchstart', function () {}, { passive: true });
  var bar = null, t = 0;
  function show() {
    clearTimeout(t);
    t = setTimeout(function () {
      if (!document.body) return;
      if (!bar) { bar = document.createElement('div'); bar.id = 'walson-busy'; bar.setAttribute('aria-hidden', 'true'); }
      if (!bar.isConnected) document.body.appendChild(bar);
      bar.classList.remove('on'); void bar.offsetWidth; bar.classList.add('on');
    }, 150);
  }
  function hide() { clearTimeout(t); if (bar) bar.classList.remove('on'); }
  window.WalsonBusy = { show: show, hide: hide };
  window.addEventListener('pageshow', hide);
  // 같은 사이트 링크를 누르면(새 창·같은 화면 #·다운로드 빼고) — 화면 스크립트가 막은 누름(preventDefault)은 빼려고 한 틀 뒤에 봄
  document.addEventListener('click', function (e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search && u.hash)) return;
    setTimeout(function () { if (!e.defaultPrevented) show(); }, 0);
  });
  // 스크립트가 location으로 넘기는 이동도(되는 브라우저만 — Navigation API)
  if (window.navigation && navigation.addEventListener) {
    navigation.addEventListener('navigate', function (e) {
      if (e.hashChange || e.downloadRequest || !e.canIntercept && e.destination && new URL(e.destination.url).origin !== location.origin) return;
      if (e.navigationType === 'push' || e.navigationType === 'replace') { try { if (new URL(e.destination.url).pathname !== location.pathname) show(); } catch (x) { /* 그대로 */ } }
    });
  }
})();

// 글자 크기(12/12 가르시아 "모든 걸 노인으로 맞출 게 아니라 설정에서 조절할 수 있게 — 그러면 UI가 간섭받을 수밖에"):
// 화면은 보통 크기로 짓고, 크게 보고 싶은 사람은 톱니 판 [글자 크기]에서 고름(quick-set.js) — 이 휴대폰 walson_font 's'|'m'|'l'.
// 화면 통째로 CSS zoom(작게 0.9 · 크게 1.15). 지도·그림판 놀이처럼 누르는 자리를 캔버스·지도 좌표로 읽는 화면은 zoom이 어긋나게 해서 빼고(NOZOOM),
// [산책] 탭은 하늘(그림판)은 그대로 두고 아래 서랍 내용만.
(function () {
  var Z = { s: 0.9, l: 1.15 }, v = 'm';
  try { v = localStorage.getItem('walson_font') || 'm'; } catch (e) { v = 'm'; }
  var NOZOOM = /\/(town|walk|azit|sky|first-star|cafe-rush|go|walk-end|night)\.html$/;
  function apply(k) {
    var de = document.documentElement, z = Z[k] || 1, page = location.pathname;
    de.classList.remove('fz-s', 'fz-l'); if (Z[k]) de.classList.add('fz-' + k);
    var st = document.getElementById('walson-fz') || document.createElement('style');
    st.id = 'walson-fz';
    st.textContent = z === 1 || NOZOOM.test(page) ? '' : /\/(index\.html)?$/.test(page) ? 'body.wsh-on .wrap.wsh-dr > :not(.wsh-grip){zoom:' + z + ';}body:not(.wsh-on){zoom:' + z + ';}' : 'body{zoom:' + z + ';}';
    if (!st.parentNode) (document.head || de).appendChild(st);
  }
  apply(v);
  window.WalsonFont = { get: function () { try { return localStorage.getItem('walson_font') || 'm'; } catch (e) { return 'm'; } },
    set: function (k) { try { if (k === 'm') localStorage.removeItem('walson_font'); else localStorage.setItem('walson_font', k); } catch (e) { /* 이번만 */ } apply(k); } };
})();
