/* 새 기능 알림(2026-12-08 가르시아 "당분간 추가돼서 추천하는 기능들을 앱 상단 바에 5초 정도 · 누르고 들어가면 업데이트 기능 설명하는 페이지").
   탭 화면(tabbar.js가 불러옴) 위에 작은 띠 하나를 5초 — 누르면 소식 화면 news.html#그 줄.
   데이터는 아래 NEWS 한 곳(최근이 위) — news.html도 이걸 읽는다. 새 기능을 내면 맨 위에 한 줄.
   한 줄은 날짜가 DAYS일 안인 것 중 아직 안 본 가장 새것(walson_news).
   첫 만남·소개·가게·놀이 같은 특별 주소, 산책 중 띠가 있을 땐 띄우지 않는다. 어디로도 보내지 않음. */
(function () {
  var NEWS = [
    { id: 'furniture-1230', date: '2026-12-30', icon: '🪞', img: 'gift_open', title: '아지트에 새 가구가 왔어요',
      short: '화장대 · 전신거울 · 빈백이 왔어요',
      desc: '걸은 날이 쌓이면 화장대와 전신거울, 드레스룸 행거, 낮은 침대, 모던한 소파가 와요. 빈백과 둥근 의자, 캐비닛은 산책 선물 상자에서 나와요. 거울 앞에 서면 우리 개가 비쳐요. 전부터 있던 소파와 조명, 액자, 방석, 스피커도 새 그림으로 바뀌었어요. 조명은 꾸미기에서 누르고 [바꾸기]로 튤립과 천 갓 스탠드 중에 골라요.',
      go: 'azit.html', goLabel: '아지트 보기' },
    { id: 'cafe-regular', date: '2026-12-10', icon: '📒', img: 'notebook', title: '멍카페 단골 모드',
      short: '멍카페 단골 모드 — "늘 먹던 걸로!"',
      desc: '멍카페 영업 전 카드 위 [단골]을 고르면 이름표 단 단골들이 찾아와요. 처음엔 메뉴를 그림으로 말해 주고, 다시 오면 "늘 먹던 걸로!" — 기억해서 내 주세요. 깜빡하면 힌트와 수첩이 도와줘요. 단계마다 친구·닮은꼴·노트북 단골 같은 새 손님이 와요.',
      go: 'azit.html?shop=cafe&mode=reg', goLabel: '단골 모드 하기' },
    { id: 'cafe', date: '2026-12-08', icon: '☕', img: 'cafe', title: '멍카페가 열렸어요',
      short: '멍카페 오픈! 우리 개가 바리스타',
      desc: '[아지트] 내 방 오른쪽 위 [⋯]에서 [멍카페]를 누르면 우리 개가 카페 사장이 돼요. 손님이 원하는 메뉴를 눌러 30초 동안 주문을 받아 보세요. 단계를 깰수록 빨라지고, 4단계부터 아이스 아메리카노가 메뉴에 올라요.',
      go: 'azit.html?shop=cafe', goLabel: '멍카페 가기' },
    { id: 'marks', date: '2026-12-08', icon: '📍', img: 'pin', title: '[동네] 지도에 남긴 자리',
      short: '산책 중 남긴 응가·소변 자리를 지도에서',
      desc: '산책 중 핀 줄을 밀어 남긴 응가·소변·친구 자리가 [동네] 지도에 점으로 보여요(지난 30일). 위 칩 [남긴 자리]로 켜고 끄고, 점을 누르면 언제·산책 몇 분째였는지 나와요. 나만 봐요.',
      go: 'town.html', goLabel: '[동네] 지도 보기', drawer: true },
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
  var DAYS = 14, KEY = 'walson_news';
  // 12/29 [동네]는 서랍 — drawer: true인 소식은 서랍 보기(?drawer=1)에서만(눌러도 [산책]으로 넘어가는 줄을 보여 주지 않게)
  var drawerOn = false;
  try { drawerOn = window.WalsonDrawer ? WalsonDrawer.on() : sessionStorage.getItem('walson_drawer') === '1'; } catch (e) { drawerOn = false; }
  if (!drawerOn) NEWS = NEWS.filter(function (it) { return !it.drawer; });
  window.WalsonNews = { list: NEWS };
  if (/news\.html/.test(location.pathname)) return;

  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 저장이 안 되면 그냥 둠 */ } }

  // 특별 주소(첫 만남·소개·가게·놀이·편집·시험)에선 띄우지 않는다
  if (/[?&](first|tour|shop|house|play|meme|arttry|again|replay|sky|fade|visit|warm)=/.test(location.search)) return;
  if (/first-star\.html|walk\.html|go\.html|walk-end\.html/.test(location.pathname)) return;
  var st = load(), now = Date.now(), day = today();
  st.n = st.n || {};
  // 12/15 처음 온 사람에겐 다 새것 — 쓰기 시작한 날(since) 뒤에 나온 소식만(가르시아 "1~6번 고쳐줘"). since는 처음 본 날, 이미 걷던 사람은 가장 이른 산책 날
  if (!st.since) {
    var first = day;
    try { (JSON.parse(localStorage.getItem('petwalk_walks') || '[]') || []).forEach(function (w) { if (w && typeof w.date === 'string' && w.date < first) first = w.date.slice(0, 10); }); } catch (e) { /* 오늘로 */ }
    st.since = first; save(st);
  }
  // 12/26 위에서 내려오던 띠(5초)를 없애고 [아지트] 방 아래 한 줄로(azit.html LINE) — 여기선 보여 줄 소식 하나만 고른다. 한 번 누르거나 ×면 그 소식은 끝
  window.WalsonNews.next = function () {
    return NEWS.filter(function (it) {
      var age = (now - new Date(it.date + 'T00:00:00').getTime()) / 86400000;
      return age <= DAYS && age >= -1 && it.date > st.since && (st.n[it.id] || 0) < 3;
    })[0] || null;
  };
  window.WalsonNews.seen = function (id) { st.n[id] = 3; save(st); };
  document.dispatchEvent(new Event('walson-news'));
})();
