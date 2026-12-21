// 세 순간 ① "네 발소리를 들었어"(12/17 왈슨월드 · 12/21 가르시아 "B안으로 가자, 첫 순간부터 만들어줘")
// 앱을 여는 것 = 내 발소리. 우리 개가 귀를 쫑긋 → 달려와 반김. 개가 주인 발소리·도어락을 먼저 알아채는 걸 그대로.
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
  function due(why, gone) {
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
  var LINES = {
    morning: ['네 발소리 들었어!', '왔다 왔다!', '좋은 아침! 너 깼구나'],
    day: ['네 발소리 들었어!', '왔다 왔다!', '어? 너야? 너다!'],
    evening: ['네 발소리 들었어!', '왔구나! 기다렸어', '발소리 듣고 바로 알았지'],
    night: ['네 발소리 들었어!', '이 시간에 왔네? 반가워', '쉿, 나만 깼어']
  };
  function line() {
    var h = new Date().getHours(), k = h >= 5 && h < 11 ? 'morning' : h < 17 ? 'day' : h < 22 ? 'evening' : 'night', L = LINES[k];
    return L[Math.floor(Math.random() * L.length)];
  }
  window.WalsonEar = { due: due, take: take, line: line, LINES: LINES };
})();
