/* 새 기능 알림(2026-12-08 가르시아 "당분간 추가돼서 추천하는 기능들을 앱 상단 바에 5초 정도 · 누르고 들어가면 업데이트 기능 설명하는 페이지").
   탭 화면(tabbar.js가 불러옴) 위에 작은 띠 하나를 5초 — 누르면 소식 화면 news.html#그 줄.
   데이터는 아래 NEWS 한 곳(최근이 위) — news.html도 이걸 읽는다. 새 기능을 내면 맨 위에 한 줄.
   띠는 날짜가 DAYS일 안인 것 중 이 휴대폰에서 덜 본 가장 새것 · 하루 한 번 · 한 줄에 세 번까지(walson_news).
   첫 만남·소개·가게·놀이 같은 특별 주소, 산책 중 띠가 있을 땐 띄우지 않는다. 어디로도 보내지 않음. */
(function () {
  var NEWS = [
    { id: 'cafe-regular', date: '2026-12-10', icon: '📒', img: 'notebook', title: '멍카페 단골 모드',
      short: '멍카페 단골 모드 — "늘 먹던 걸로!"',
      desc: '멍카페 영업 전 카드 위 [단골]을 고르면 이름표 단 단골들이 찾아와요. 처음엔 메뉴를 그림으로 말해 주고, 다시 오면 "늘 먹던 걸로!" — 기억해서 내 주세요. 깜빡하면 힌트와 수첩이 도와줘요. 단계마다 친구·닮은꼴·노트북 단골 같은 새 손님이 와요.',
      go: 'azit.html?shop=cafe&mode=reg', goLabel: '단골 모드 하기' },
    { id: 'cafe', date: '2026-12-08', icon: '☕', img: 'cafe', title: '멍카페가 열렸어요',
      short: '멍카페 오픈! 우리 개가 바리스타',
      desc: '[아지트] 내 방 왼쪽 아래 [☕ 멍카페]를 누르면 우리 개가 카페 사장이 돼요. 손님이 원하는 메뉴를 눌러 30초 동안 주문을 받아 보세요. 단계를 깰수록 빨라지고, 4단계부터 아이스 아메리카노가 메뉴에 올라요.',
      go: 'azit.html?shop=cafe', goLabel: '멍카페 가기' },
    { id: 'marks', date: '2026-12-08', icon: '📍', img: 'pin', title: '[동네] 지도에 남긴 자리',
      short: '산책 중 남긴 응가·소변 자리를 지도에서',
      desc: '산책 중 핀 줄을 밀어 남긴 응가·소변·친구 자리가 [동네] 지도에 점으로 보여요(지난 30일). 위 칩 [남긴 자리]로 켜고 끄고, 점을 누르면 언제·산책 몇 분째였는지 나와요. 이 휴대폰에만 남아요.',
      go: 'town.html', goLabel: '[동네] 지도 보기' },
    { id: 'walkmap', date: '2026-12-08', icon: '🗺️', img: 'map', title: '산책마다 작은 지도',
      short: '별을 누르면 그 산책 길이 작은 지도로',
      desc: '하늘에서 별 하나를 누르고 [기록 보기]를 열면 그 산책의 길과 응가·소변·친구 자리가 작은 지도로 나와요. 자리 옆 숫자는 산책 시작부터 몇 분째인지예요.',
      go: 'sky.html', goLabel: '하늘 보기' },
    { id: 'nightwalk', date: '2026-12-08', icon: '🌙', img: 'moon', title: '산책 중 밤 화면',
      short: '밤 산책엔 눈부시지 않은 밤 화면',
      desc: '산책 중 화면을 검정 바탕으로 바꿀 수 있어요. 산책 중 메뉴 [밤 화면으로] 또는 톱니 설정 판 [산책 중 화면]에서 골라요.',
      go: 'index.html', goLabel: '[산책] 가기' },
    { id: 'voice', date: '2026-12-07', icon: '🐶', img: 'dog', title: '산책 끝에 우리 개 한마디',
      short: '산책을 저장하면 우리 개가 한마디',
      desc: '산책 기록을 저장하면 우리 개가 오늘 산책이 어땠는지 직접 말해 줘요. 비 오는 날·늦은 밤처럼 힘든 날은 알아봐 줘요.',
      go: 'index.html', goLabel: '산책 나가기' }
  ];
  var DAYS = 14, KEY = 'walson_news', SHOW_MS = 5000;
  window.WalsonNews = { list: NEWS };
  if (/news\.html/.test(location.pathname)) return;

  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 저장이 안 되면 그냥 둠 */ } }

  // 특별 주소(첫 만남·소개·가게·놀이·편집·시험)에선 띄우지 않는다
  if (/[?&](first|tour|shop|house|play|meme|arttry|again|replay|sky|fade|visit|warm)=/.test(location.search)) return;
  if (/first-star\.html|walk\.html|go\.html|walk-end\.html/.test(location.pathname)) return;
  var st = load(), now = Date.now(), day = today();
  if (st.d === day) return;   // 하루 한 번
  st.n = st.n || {};
  // 12/15 처음 온 사람에겐 다 새것 — 쓰기 시작한 날(since) 뒤에 나온 소식만(가르시아 "1~6번 고쳐줘"). since는 처음 본 날, 이미 걷던 사람은 가장 이른 산책 날
  if (!st.since) {
    var first = day;
    try { (JSON.parse(localStorage.getItem('petwalk_walks') || '[]') || []).forEach(function (w) { if (w && typeof w.date === 'string' && w.date < first) first = w.date.slice(0, 10); }); } catch (e) { /* 오늘로 */ }
    st.since = first; save(st);
  }
  var pick = null;
  NEWS.forEach(function (it) {
    var age = (now - new Date(it.date + 'T00:00:00').getTime()) / 86400000;
    if (age > DAYS || age < -1) return;
    if (it.date <= st.since) return;
    if ((st.n[it.id] || 0) >= 3) return;
    if (!pick || (st.n[it.id] || 0) < (st.n[pick.id] || 0)) pick = it;
  });
  if (!pick) return;

  function show() {
    if (document.querySelector('.live-band, .care-band')) return;   // 산책 중이거나 공지가 떠 있으면 그쪽이 먼저
    st.d = day; st.n[pick.id] = (st.n[pick.id] || 0) + 1; save(st);
    var css = document.createElement('style');
    css.textContent =
      '.wn-band{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top, 0px));z-index:2500;transform:translate(-50%,-140%);' +
        'display:flex;align-items:center;gap:8px;width:min(92vw,460px);padding:10px 8px 10px 14px;border-radius:16px;' +
        'background:var(--panel,#fffaf3);color:var(--ink,#2c2018);border:1.5px solid var(--hl,#f2b52f);' +
        'box-shadow:0 6px 20px rgba(0,0,0,.18);transition:transform .45s cubic-bezier(.2,.9,.3,1.2);' +
        'font:700 15px/1.35 Pretendard,-apple-system,"Malgun Gothic",sans-serif;}' +
      '.wn-band.on{transform:translate(-50%,0);}' +
      '.wn-band a{flex:1;display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;min-width:0;}' +
      '.wn-band b{flex-shrink:0;padding:2px 7px;border-radius:999px;background:var(--hl,#f2b52f);color:var(--hl-ink,var(--ink,#2c2018));font-size:12px;font-weight:800;}' +
      '.wn-band .wn-ic{width:28px;height:28px;object-fit:contain;flex-shrink:0;margin:-4px 0;}' +
      '.wn-band span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
      '.wn-band button{flex-shrink:0;width:32px;height:32px;border:0;background:none;color:var(--ink-soft,#8a7a68);font-size:20px;line-height:1;cursor:pointer;}' +
      '.wn-band i{position:absolute;left:14px;right:14px;bottom:4px;height:2px;border-radius:2px;background:var(--hl,#f2b52f);transform-origin:left;animation:wnBar ' + SHOW_MS + 'ms linear forwards;}' +
      '@keyframes wnBar{from{transform:scaleX(1);}to{transform:scaleX(0);}}' +
      '@media (prefers-reduced-motion: reduce){.wn-band{transition:none;}.wn-band i{animation:none;}}';
    document.head.appendChild(css);
    var band = document.createElement('div');
    band.className = 'wn-band';
    band.setAttribute('role', 'status');
    var a = document.createElement('a');
    a.href = 'news.html#' + pick.id;
    a.innerHTML = '<b>NEW</b>';
    var t = document.createElement('span');
    t.textContent = (pick.img ? '' : pick.icon + ' ') + pick.short + ' ›';
    if (pick.img) { var im = document.createElement('img'); im.className = 'wn-ic'; im.alt = ''; im.src = 'icons/ui/' + pick.img + '.webp?v=1'; a.appendChild(im); }   // 12/16 받은 카툰 아이콘
    a.appendChild(t);
    var x = document.createElement('button');
    x.type = 'button'; x.setAttribute('aria-label', '닫기'); x.textContent = '×';
    band.appendChild(a); band.appendChild(x); band.appendChild(document.createElement('i'));
    document.body.appendChild(band);
    function hide() { band.classList.remove('on'); setTimeout(function () { if (band.parentNode) band.parentNode.removeChild(band); }, 500); }
    x.addEventListener('click', hide);
    requestAnimationFrame(function () { requestAnimationFrame(function () { band.classList.add('on'); }); });
    setTimeout(hide, SHOW_MS + 450);
  }
  // 시작 화면(강아지 로고 2초)이 걷힌 뒤에
  // [아지트]에선 창들과 겹치지 않게 차례대로(notice-queue.js, 12/25)
  function later() { setTimeout(function () { if (window.WalsonQueue) WalsonQueue.once('news', show, 2500); else show(); }, document.querySelector('.splash, #splash') ? 2600 : 900); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
})();
