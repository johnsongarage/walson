// 세 순간 ① "네 발소리를 들었어"(12/17 왈슨월드 · 12/21 가르시아 "B안으로 가자, 첫 순간부터 만들어줘")
// 앱을 여는 것 = 내 발소리. 우리 개가 달려와 "왔어?" 하고 반김.
// 언제: 앱을 새로 열 때(같은 사이트에서 넘어온 게 아닐 때 — 앱 안 탭 이동은 아님) · 다른 앱에 3분 넘게 갔다 돌아올 때.
//   한 번 반기면 10분은 다시 안 함(walson_ear_at). 이 탭 세션에 한 번 반긴 뒤 탭을 옮겨도 안 함(walson_ear_s).
//   index.html이 마지막 탭으로 넘길 땐 walson_ear_go 표시를 남겨 넘겨받은 화면이 반김.
// 말은 우리 개가 직접(동물의숲 톤) — 탓·재촉·'산책 가자' 없음. 그림은 각 화면이(산책 탭 = 버튼 아래에서 튀어 오름, 아지트 = 문으로 달려감)
(function () {
  var GAP = 10 * 60e3, AWAY = 3 * 60e3;
  var here = location.origin + location.pathname.replace(/[^/]*$/, '').replace(/\/sample\/$/, '/');
  var inner = (document.referrer || '').indexOf(here) === 0, go = false;
  try { go = sessionStorage.getItem('walson_ear_go') === '1'; sessionStorage.removeItem('walson_ear_go'); } catch (e) { go = false; }
  var openLoad = !inner || go;
  function q(re) { return re.test(location.search); }
  // 12/30 시안(refine-sian.html '다듬음') 안에서만 — 새 인사말, 시안을 열 때마다 반김. 앱에 넣을 땐 TRY = true(아래 due의 한 줄은 빼고)
  var TRY = false; try { TRY = !!(window.frameElement && window.frameElement.getAttribute('data-try') === 'refine'); } catch (e) { TRY = false; }
  function due(why, gone) {
    if (TRY && why === 'load' && /refine-sian/.test(document.referrer || '')) return true;
    if (q(/[?&]ear=1\b/)) return true;   // 시험
    if (q(/[?&]ear=0\b/)) return false;
    var now = Date.now(), at = 0, s = null;
    try { at = +(localStorage.getItem('walson_ear_at') || 0); s = sessionStorage.getItem('walson_ear_s'); } catch (e) { return false; }
    if (now - at < GAP) return false;
    if (why === 'load') return openLoad && !s;
    if (why === 'back') return gone >= AWAY;
    return false;
  }
  function take() { try { localStorage.setItem('walson_ear_at', String(Date.now())); sessionStorage.setItem('walson_ear_s', '1'); } catch (e) { /* 다음에 또 반길 뿐 */ } }
  // 12/23 가르시아 "너야 너다 이거는 흐름상 이상해 — 밖에 진짜 누가 왔는지 알려 주는 것 같은데 '왔어?' 정도면 돼, 느낌표 연출은 빼자"
  //   발소리·"너야? 너다!" 같은 말과 소리 물결·느낌표를 빼고, 온 사람(견주)에게 바로 건네는 한마디만
  // 12/30 가르시아 "왔어라고 물어볼게아니라 친근함을 느낄수있는 말" → 스물여섯 가운데 "정도가 쓸만하네"로 고른 넷만. 직전 둘은 건너뜀
  var HELLO = ['보고 싶었어!', '헤헤, 나 여기!', '쓰담쓰담 해 줘!', '오늘도 반가워!'];
  // 산책을 조르는 말(같은 날 "산책을 조르는 말들도 추천해봐" — 문구는 제안) — [산책] 탭에서 우리 개를 톡 눌렀을 때만. 앱을 열 때 인사로는 조르지 않음
  //   고른 인사말과 같은 결로: 짧고 곧은 말, 재치 부린 문장·탓하는 말 없음
  var COAX = {
    first: ['산책 가자!', '우리 나가자!', '같이 걷자!', '한 바퀴만, 응?', '나 준비 다 했어!', '바깥 냄새 맡고 싶어!', '문 열어 줘!', '오늘은 어디로 갈까?', '5분만 나갔다 오자!', '나 지금 나가고 싶어!'],   // 오늘 아직
    again: ['한 바퀴 더!', '또 나가자!', '아까 거기 또 가자!', '한 번만 더, 응?'],   // 오늘 다녀온 뒤
    rain: ['우산 쓰고 가자!', '비 냄새 맡으러 가자!'],
    snow: ['눈 밟으러 가자!', '발자국 찍으러 가자!'],
    night: ['밤 산책 가자!', '별 보러 나가자!']   // 밤 하늘일 때
  };
  function fresh(list, key, keep) {   // 최근에 한 말은 빼고 하나
    var said = []; try { said = JSON.parse(localStorage.getItem(key) || '[]'); if (!Array.isArray(said)) said = []; } catch (e) { said = []; }
    said = said.slice(0, keep);
    var l = list.filter(function (s) { return said.indexOf(s) < 0; }); if (!l.length) l = list;
    var s = l[Math.floor(Math.random() * l.length)];
    try { localStorage.setItem(key, JSON.stringify([s].concat(said).slice(0, keep))); } catch (e) { /* 다음에 또 나올 수 있을 뿐 */ }
    return s;
  }
  function line() { return TRY ? fresh(HELLO, 'walson_ear_said', 2) : '왔어?'; }
  // o = { rain, snow, night, walked } — 시안 밖에선 빈 글(부르는 쪽이 예전 말을 씀). 비·눈·밤이면 셋에 한 번쯤 그 말
  function coax(o) {
    if (!TRY) return '';
    var s = o.rain ? COAX.rain : o.snow ? COAX.snow : o.night ? COAX.night : null;
    return fresh(s && Math.random() < .35 ? s : o.walked ? COAX.again : COAX.first, 'walson_coax_said', o.walked ? 2 : 5);
  }
  window.WalsonEar = { due: due, take: take, line: line, coax: coax, lines: { hello: HELLO, coax: COAX } };
})();
