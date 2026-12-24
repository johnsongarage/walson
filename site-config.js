// 사이트 공통 설정(2026-11-15). 값만 바꾸면 여러 화면에 한꺼번에 반영된다.
// 옛 주소(johnsongarage.co.kr/walson/…)로 열면 새 주소의 같은 화면으로 넘긴다(2026-12-22 walson.co.kr 이전 — ?·# 그대로).
// 기록은 주소마다 따로라, 이 휴대폰에 산책·워킹패스·운영자 토큰이 있으면 넘기지 않는다(기록을 옮긴 뒤 직접 새 주소로).
(function () {
  if (!/^(www\.)?johnsongarage\.co\.kr$/.test(location.hostname) || !/^\/walson(\/|$)/.test(location.pathname)) return;
  try {
    var w = JSON.parse(localStorage.getItem('petwalk_walks') || '[]'), p = JSON.parse(localStorage.getItem('petwalk_profile') || '{}') || {};
    if ((w && w.length) || p.name || p.cardNo || localStorage.getItem('petwalk_active_route') || localStorage.getItem('petwalk_active_walk') ||
        localStorage.getItem('petwalk_admin_token')) return;
  } catch (e) { return; }   // 모르면 넘기지 않는다
  window.WALSON_TRACK_SKIP = true;   // 넘어간 쪽에서 한 번만 센다
  location.replace('https://walson.co.kr/' + location.pathname.replace(/^\/walson\/?/, '') + location.search + location.hash);
})();
window.WALSON_CONFIG = {
  // 홍보물 필수 문구(2026-11-17 가르시아 "이 문구가 앞으로 홍보 전단에 반드시 들어가야 해") — 글자 그대로, 고칠 땐 여기 한 곳만.
  // 쓰는 곳: 공원 포스터·전단(poster.html), 방문 키트 안내지·명함(visit-kit.html), 제휴 제안서(partner-proposal.html),
  //         카운터 체크인 QR(checkin-qr.html), 산책 영수증 아래 줄(walk-receipt.js). 새 홍보물을 만들면 꼭 넣는다(CLAUDE.md 텍스트 규칙).
  // 11/18 가르시아 "APP 문구 빼는 걸로 통일" — 'APP WALSON' → 'WALSON'(사업자 정보 서비스명 '왈슨(WALSON)'과 같은 이름)
  // nameKo: 한글 이름(11/18 가르시아 "전단에 한글 왈슨도 추가해줘") — 필수 두 줄은 아니고 곁에 붙이는 이름. 쓰는 곳: 공원 포스터·전단(poster.html)
  brand: { name: 'WALSON', nameKo: '왈슨', tagline: '당신과 강아지의 유의미한 산책' },
  // 홍보 훅 문구(2026-11-29 가르시아 "산책만 했는데 풀옵션이 됐다 — 이 문구를 카톡 말고도 홍보용으로 써야") — 고칠 땐 여기 한 곳만.
  // 필수 두 줄(brand)과는 따로 — 홍보물엔 brand 두 줄을 꼭 넣고, 이건 눈길 끄는 제목으로 곁들인다. 별 이야기는 제목이 아니라 설명 줄에.
  // 숫자(산책 30번 등)는 넣지 않는다 — 풀옵션 소품은 산책 횟수 말고도 가게·사진·밤 산책 조건이 섞여 있어서(azit-room.js need).
  // 쓰는 곳: 카톡 미리보기 그림(_print/logo/og-azit-hook.html → og/walson-og-azit.png)과 house·s/p/full. (12/23 첫 화면·동네 링크 미리보기는 으르렁 치와와 og/walson-og.png로)
  // 출시판 역할·옷(12/03 가르시아 "초기에는 역할 옷 두 번까지만, 사장님·요리사만"): open = [아지트] 꾸미기에 보이는 역할(이미 다른 역할을 입은 사람은 그 역할도 보임),
  // outfitMax = 이 휴대폰이 역할 옷을 그려 받을 수 있는 횟수(첫 바로 그리기·신청·다시 그리기 모두 한 번씩). 서버 dog-sheet OUTFIT_OPEN·OUTFIT_MAX와 같게 고친다.
  // 다 열려면 open을 지우면 된다(없으면 모든 역할)
  roles: { open: ['boss', 'chef'], outfitMax: 2 },
  promo: {
    hook: ['산책만 했는데', '풀옵션이 됐다'],   // 두 줄 제목
    hookEm: '풀옵션',                           // 둘째 줄에서 크게 강조할 말
    before: '빈 방', after: '풀옵션', arrow: ['한 건', '산책뿐'],
    title: '산책만 했는데 풀옵션이 됐다 · 왈슨',
    desc: '빈 방에서 풀옵션까지, 산책으로 키우는 우리 개 아지트. 밤하늘엔 우리 개 별자리도 떠요.'
  },
  // 워킹패스 그림(기본·도트 카드)·키링 앞면에 찍는 QR의 글자(2026-11-24 가르시아 "그렇게 바꿔 줘 — 큐싱"). 링크가 아니다 —
  // 휴대폰 카메라로 찍으면 이 글만 보이고 아무 데도 안 열린다. 앱이 없는 사람에게 왈슨이 직접 내놓은 입구(카톡 채널)를 알려 준다.
  // 친구 카드 QR(도감 화면·키링 뒷면)은 dex-card.js cardText. 링크 QR은 왈슨이 직접 내놓는 것(공원 안내판·가게 카운터·명함·제안서)만.
  cardQrText: "WALSON · 카카오톡에서 '왈슨' 검색",
  // 앱 주소(2026-11-27 별자리 공유) — 공유 그림 아래·공유 글에 글자로 적는다(받은 사람이 들어올 길). QR로는 넣지 않는다(위 QR 원칙).
  appUrl: 'https://walson.co.kr',
  // 운영자(사업자) 정보(2026-11-17 가르시아) — 카카오톡 채널 비즈니스 심사가 반려돼서: 홈페이지에서 서비스명(왈슨)과
  // 하단 사업자 정보가 같이 보여야 한다(카카오 '사업자-채널 연관성 확인 방법'). 사업자등록증 그대로 적는다.
  // 쓰는 곳: 왈슨 소개(about.html)·개인정보 안내(privacy.html) 맨 아래(아래 WalsonBizInfo). 심사가 11/18 승인돼서
  // [오늘]·주민증 만들기 하단 한 줄과 [동네] 시트의 줄은 뺐다(가르시아 "이미 승인났으니까 소개 페이지면 충분").
  // 주소·전화번호는 일부러 안 적는다 — 문의는 카카오톡 채널. 주소는 이용약관(terms.html) 운영자 칸에만(12/23 가르시아).
  // service: 사업자 정보에 적는 서비스명(가르시아 "(WALSON)으로 해 줘, APP은 굳이") — 홍보물 문구(brand)와는 따로
  // 이용약관 시행일(12/23 가르시아 "오픈하기로 하면 변경하자, 임의로 2026-12-25") → 하루 당겨 12-24 오픈 — 오픈 날이 바뀌면 여기만 고친다. 쓰는 곳: terms.html·privacy.html 맨 위, 가입 동의 때 남기는 값(profile.html)
  terms: { date: '2026-12-24' },
  business: { service: '왈슨(WALSON)', name: '존슨거라지(Johnson Garage)', owner: '강훈민', regNo: '778-17-02429' },
  // 카카오톡 채널 주소(예: 'https://pf.kakao.com/_abcd'). 비어 있으면 "새 소식 받기" 버튼이 숨는다.
  // 쓰는 곳: [오늘] 아래 링크, 주민증 완료 화면, 키링 받기 화면.
  kakaoChannel: 'https://pf.kakao.com/_IxocNX',   // 2026-11-17 채널 '왈슨' 개설(비즈니스 심사 중). 1:1 채팅은 이 주소 + /chat
  // 사용 통계를 받을 Apps Script 웹 앱 주소(docs/TRACKING.md). 비어 있으면 통계를 보내지 않는다(track.js).
  trackUrl: 'https://script.google.com/macros/s/AKfycbyok_QqmfxYkBO48P7YciODmE7awhL52LzIc_x3bG-oU6T0nz9oNo-hoF4Hf76VNo7P/exec',
  // 크기별 보통 하루 산책 시간(분) — [산책] 탭 오늘 한 줄 아래 '○형견 견주들 보통 N분 · 오늘 M분 더 걸었어요'(walk-sky-home.js).
  //   0이면 그 크기는 꺼짐. 운영자가 통계 시트 '요약'의 '크기별 하루 산책 시간' 표에서 '켜도 됨'(한 주 30대 이상)인 크기만 '보통 하루(분)'을 넣는다
  //   (2026-12-15 가르시아 "운영자가 시트 보고 설정값 넣는 방식" · hq DECISIONS 12/15 — 더 걸은 날만 보이고 덜 걸은 날엔 숫자도 숨김). 고치면 이 파일 ?v= 올리기
  sizeNorm: { small: 0, medium: 0, large: 0 },
  // 서버 백업(복구 코드, 2026-11-23 — cloud-backup.js, docs/supabase-backup.sql). Supabase 프로젝트 주소와 공개(anon/publishable) 키.
  // 비어 있으면 서버 백업 화면이 안 보이고 아무것도 보내지 않는다. service_role(secret) 키는 절대 여기에 넣지 않는다.
  cloudBackup: { url: 'https://dioklspwkjsnluncguxn.supabase.co', anonKey: 'sb_publishable_uakDQXKJpSt73z1gt_cYEQ_e0npsccT' },   // 2026-11-23 가르시아 프로젝트(서울)
  // 카카오로 기록 지키기(가입, 2026-12-01 가르시아 "써 보다가 가입을 권하는" → "그러자" — account.js, docs/supabase-account.sql).
  // false면 가입 칸이 안 보이고 아무것도 보내지 않는다(5일 판은 복구 코드 백업으로). true는 가르시아 설정이 끝난 뒤에만 —
  // 카카오 개발자 앱 · Supabase 카카오 공급자·Redirect URLs · SQL 실행 · 위치기반서비스사업 신고 준비(hq 남은 일). 켤 땐 이 파일 번호(?v=)도 올린다.
  // 'admin'(12/03 가르시아 "배포해 두고 관리자만 · 새더라도 서버에서 거를 장치") = 운영자 토큰이 있는 기기에만 보임. 서버 가입 문은 SQL의 walson_account_gate.
  account: 'admin',
  // 지도 기록(걸은 길·산책 중 남긴 자리·내 핀·가게 방문 도장)도 서버 백업·카카오 기록에 맡기기(2026-12-04 가르시아 "진행해. 그리고 확장해" — cloud-backup.js LOC_KEY).
  // 위치정보를 서버로 보내는 일이라 위치기반서비스사업 신고를 마친 뒤 켠다(privacy.html "보내는 기능이 생기면 그 전에 신고" 약속).
  // false = 동의 칸이 안 보이고 위치는 하나도 안 보냄 · 'admin' = 운영자 토큰 기기만(시험) · true = 모두(각자 따로 동의해야 보냄).
  // 12/24 가르시아 "끄고 창 없애줘" — 끔. 위치는 휴대폰에만 두기로 해서 운영자 기기에만 남아 있었고, 로그인할 때마다 지도 기록 비밀번호를 물었다.
  //   끄면 서버에 잠겨 있던 것도 다음 저장 때 빠진다(휴대폰의 걸은 길·핀은 그대로).
  locBackup: false,
  // 핀·걸은 길 이어 보기(위치 자동 연동, 2026-12-24 가르시아 "둘 다 진행해줘" — loc-sync.js, 서버 hq walson/docs/supabase-loc-sync.sql). 비밀번호 없이 카카오 로그인만으로 이어진다.
  // ⚠ 위치기반서비스사업 신고를 마치기 전에는 켜지 않는다. 켜는 순서: 신고 → SQL 실행 → 서버 문 열기 → locTerms.date(위치 약관 시행일) → locSync true.
  // false = 동의 칸이 안 보이고 위치는 하나도 안 보냄 · 'admin' = 운영자 토큰 기기만 · true = 가입한 사람 가운데 따로 동의한 사람.
  locSync: false,
  locTerms: { date: '' },
  // 산책 사진도 카카오 기록에 맡기기(2026-12-12 가르시아 "그러자" — account.js 사진 맡기기, 서버 SQL은 hq walson/docs/supabase-photo-backup.sql).
  // 긴 변 800px WebP로 줄여 비공개 저장소에 — 잠그지 않아 운영자가 볼 수 있다. 가입한 사람이 프로필에서 따로 켜야 보낸다(미리 켜지 않음).
  // false = 칸이 안 보이고 사진은 안 보냄 · 'admin' = 운영자·초대 기기만 · true = 가입한 모두.
  // 12/24 가르시아 "같이 켜줘" — 가입을 모두에게 여는 날 사진·우리 개 그림도 같이. 이 칸은 가입(account)이 열린 기기에서만 듣는다 —
  //   그래서 미리 true로 두어도 account가 'admin'인 동안은 운영자·초대 기기만 그대로다. account를 true로 바꾸며 이 파일 번호(?v=)를 올리면 같이 켜진다.
  photoBackup: true,
  // 카카오에 닉네임만 묻는 로그인(2026-12-12 — account.js kakaoKey): 카카오 REST API 키(공개 값). 비어 있으면 예전 길(Supabase가 이메일·프로필 사진까지 물음).
  // 넣기 전 준비: 카카오 앱 OpenID Connect 켬 · Redirect URI에 …/walson/profile.html · 클라이언트 시크릿 '사용 안 함' ·
  //   Supabase Kakao 공급자 Client IDs에 같은 키 · 'Allow users without an email' 켬(hq 남은 일).
  kakaoLogin: { key: '29200398178d82e909f439fa7402f6df' },
  // 지도 그림(타일)을 받아 오는 곳(2026-11-16 한곳에 모음). 지도 화면([산책]·[동네]·스팟 편집)이 모두 이 값을 쓴다.
  // 지금: OpenStreetMap 공용 서버 — 가입·키·요금 없음. 대신 사용량이 많아지면 차단될 수 있고(이용 정책), 속도·가동 보장이 없고,
  //       한국 지도는 네이버·카카오보다 덜 자세하다. 출처 표시(© OpenStreetMap)는 의무라 지우지 않는다.
  // 갈아탈 때: url·attribution(·필요하면 maxZoom)만 바꾸면 된다 — 예: 국토부 브이월드, MapTiler 같은 타일 서비스(키가 들어가면 그 서비스의 도메인 제한을 꼭 건다).
  //           카카오맵·네이버 지도는 타일 주소만 바꾸는 방식이 아니라 각자 SDK를 써야 해서 지도 코드를 고쳐야 한다.
  mapTiles: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap',
    maxZoom: 19
  }
};
// Leaflet 지도에 위 지도 그림을 붙인다. 설정이 없거나 깨져 있어도 지도가 뜨도록 OpenStreetMap을 기본으로 둔다.
window.WalsonMapTiles = function (map) {
  var t = (window.WALSON_CONFIG && window.WALSON_CONFIG.mapTiles) || {};
  return L.tileLayer(t.url || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: t.maxZoom || 19,
    attribution: t.attribution || '&copy; OpenStreetMap'
  }).addTo(map);
};
// 사업자 정보를 el 안에 그린다. long이면 개인정보 안내용 여러 줄(서비스명·문의 포함), 아니면 화면 하단 한 줄.
window.WalsonBizInfo = function (el, long) {
  var C = window.WALSON_CONFIG || {}, B = C.business;
  if (!el || !B || !B.name) return;
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  if (!long) {
    el.innerHTML = '왈슨 운영 · 상호 ' + esc(B.name) + ' · 대표 ' + esc(B.owner) + ' · 사업자등록번호 ' + esc(B.regNo);
  } else {
    var ch = C.kakaoChannel ? '<a href="' + esc(C.kakaoChannel) + '" target="_blank" rel="noopener">카카오톡 채널 \'왈슨\'</a>' : '';
    el.innerHTML = '<b>운영자(사업자) 정보</b><br>' +
      '서비스명: ' + esc(B.service || '왈슨') + '<br>' +
      '상호: ' + esc(B.name) + '<br>대표자: ' + esc(B.owner) + '<br>사업자등록번호: ' + esc(B.regNo) +
      (ch ? '<br>문의: ' + ch : '');
  }
  el.hidden = false;
};
// 서랍(2026-12-09 가르시아 "잡탕이 된 것 같아" → "나머지는 서랍 · 서랍 페이지를 따로 — 빼놓은 화면들은 분명히 까먹거든"):
// 산책·산책의 기억과 묶이지 않은 기능은 지우지 않고 화면에서만 내린다. 목록·들어가는 길은 drawer.html 한 곳.
// 서랍 페이지에서 ?drawer=1로 들어오면 이 탭(세션) 동안 서랍 기능이 다시 보이고, 왼쪽 아래 '서랍 보기 중' 알약 [끄기](?drawer=0)로 끈다.
// 화면에서 내리는 법: 요소에 data-drawer="이름"을 붙이면 서랍 보기가 아닐 때 숨는다(아래 한 줄 CSS) · 코드에선 WalsonDrawer.on()으로 가른다.
// 서랍에 넣거나 꺼낼 땐 drawer.html ITEMS도 같이 고친다.
window.WalsonDrawer = (function () {
  var on = false;
  try {
    var q = location.search;
    if (/[?&]drawer=1\b/.test(q)) sessionStorage.setItem('walson_drawer', '1');
    if (/[?&]drawer=0\b/.test(q)) sessionStorage.removeItem('walson_drawer');
    on = sessionStorage.getItem('walson_drawer') === '1';
  } catch (e) { on = false; }
  var de = document.documentElement;
  if (on) de.classList.add('walson-drawer');
  var css = document.createElement('style');
  css.textContent = 'html:not(.walson-drawer) [data-drawer]{display:none!important}' +
    '.drawer-pill{position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:99999;display:flex;gap:6px;align-items:center;padding:5px 6px 5px 11px;border-radius:999px;background:#2b2b2f;color:#fff;font:700 13px/1 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
    '.drawer-pill a{color:#2b2b2f;background:#ffd84d;border-radius:999px;padding:5px 9px;text-decoration:none}';
  (document.head || de).appendChild(css);
  function pill() {
    if (!on || !document.body || document.querySelector('.drawer-pill')) return;
    var d = document.createElement('div');
    d.className = 'drawer-pill';
    d.innerHTML = '서랍 보기 중 <a href="drawer.html">목록</a><a href="' + location.pathname.replace(/^.*\//, '') + '?drawer=0">끄기</a>';
    document.body.appendChild(d);
  }
  if (on) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pill); else pill(); }
  return { on: function () { return on; } };
})();
// 심플 비교판(2026-12-14 가르시아 "엣지있게는 심플하게야" → "simple=1 대로 진행하자"): 주소에 ?simple=1을 붙여 열면 이 탭(세션) 동안
// 지금 앱에서 덜어 낸 모습으로 보이고, 오른쪽 아래 알약 [끄기](?simple=0)로 끈다. 저장 값은 아무것도 바꾸지 않는다 — 비교해 보고 고른 줄만 기본으로 올린다.
// 덜어 내는 것은 모두 여기 CSS 한 곳 + 코드에서 WalsonSimple.on()으로 가르는 곳(tabbar.js 탭 셋 · theme.js 왈슨 모노 고정 · quick-set.js 화면 색 ·
// first-star.html 견종·별자리 장면 · index.html [동네]로 넘기기). 요소에 data-simple-hide면 심플일 때 숨고, data-simple-only면 심플일 때만 보인다.
window.WalsonSimple = (function () {
  var on = false;
  try {
    var q = location.search;
    if (/[?&]simple=1\b/.test(q)) sessionStorage.setItem('walson_simple', '1');
    if (/[?&]simple=0\b/.test(q)) sessionStorage.removeItem('walson_simple');
    on = sessionStorage.getItem('walson_simple') === '1';
  } catch (e) { on = false; }
  var de = document.documentElement;
  if (on) de.classList.add('walson-simple');
  var S = 'html.walson-simple ';
  var css = document.createElement('style');
  css.textContent = 'html.walson-simple [data-simple-hide]{display:none!important}html:not(.walson-simple) [data-simple-only]{display:none!important}' +
    // [산책] 탭 — 숫자는 걸은 날 하나(발바닥 별 줄·지난달 칸·이번 주 요일 줄 뺌), [다녀왔어요]는 버튼 아래 작은 글자
    S + '.wsh-paw,' + S + '.wsh-past,' + S + '.wsh-wk{display:none!important}' +
    S + '.wsh-q{grid-template-columns:1fr!important}' +
    S + '.wsh-q button{min-height:38px!important;border-left:0!important;border-top:1px solid var(--glassB);font-size:14px!important;font-weight:600!important;opacity:.75}' +
    // 12/14 가르시아 "월별기록 버튼 일단 제거" — 'O월 기록'은 이제 모두 톱니 옆 달력 아이콘(walk-sky-home.js), 심플은 버튼 판이 [다녀왔어요] 줄만큼 높아진 만큼 강아지를 올림
    S + '.wsh-dog{bottom:calc(var(--tabbar-h, 72px) + 62px + 14px + 38px)!important}' +
    S + 'body.wsh-scene .wsh-dog{bottom:calc(var(--tabbar-h, 72px) + 10px + 14px + 38px)!important}' +
    // [아지트] 내 방 — 방 위엔 [꾸미기]와 ⋯만(멍카페는 ⋯ 안, 전체 화면은 원래 ⋯ 안에도 있음, [방 전체]는 두 손가락으로)
    S + '#cafebtn,' + S + '#wholebtn,' + S + '#fullbtn{display:none!important}' +
    S + '.vtrow #vt-full{display:flex!important}' +
    '.simple-pill{position:fixed;left:50%;transform:translateX(-50%);top:env(safe-area-inset-top, 0px);z-index:99999;display:flex;gap:6px;align-items:center;padding:2px 3px 3px 9px;border-radius:0 0 10px 10px;background:#2b2b2f;color:#fff;font:700 11px/1 system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.2)}' +
    '.simple-pill a{color:#2b2b2f;background:#ffd84d;border-radius:999px;padding:3px 7px;text-decoration:none}';
  (document.head || de).appendChild(css);
  function pill() {
    if (!on || !document.body || document.querySelector('.simple-pill')) return;
    var d = document.createElement('div');
    d.className = 'simple-pill';
    d.innerHTML = '심플 보기 <a href="' + location.pathname.replace(/^.*\//, '') + '?simple=0">끄기</a>';
    document.body.appendChild(d);
  }
  if (on) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pill); else pill(); }
  return { on: function () { return on; } };
})();
