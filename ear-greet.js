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
  // 12/23 가르시아 "너야 너다 이거는 흐름상 이상해 — 밖에 진짜 누가 왔는지 알려 주는 것 같은데 '왔어?' 정도면 돼, 느낌표 연출은 빼자"
  //   발소리·"너야? 너다!" 같은 말과 소리 물결·느낌표를 빼고, 온 사람(견주)에게 바로 건네는 한마디만
  function line() { return '왔어?'; }
  window.WalsonEar = { due: due, take: take, line: line };
})();
