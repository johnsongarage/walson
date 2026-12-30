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
  // 12/30 가르시아 "왔어라고 물어볼게아니라 친근함을 느낄수있는 말이어야해. 깨알같은멘트도 추천해봐" — 묻지 않고 반기는 말 + 깨알 + 시간대.
  //   말 규칙: 한 줄(13자쯤까지) · 밖에서 누가 온 것처럼 말하지 않음(12/23 "너야? 너다!" 뺌) · 기다렸다고 탓하거나 산책을 재촉하지 않음 · 최근 여덟은 건너뜀
  var LINES = {
    warm: ['보고 싶었어!', '헤헤, 나 여기!', '쓰담쓰담 해 줘!', '오늘도 반가워!', '네가 제일 좋아!', '내 옆에 앉아!', '얼굴 보니까 좋다!'],
    fun: ['나 안 잤어. 진짜야.', '소파는 내가 안 그랬어.', '방금 간식 소리 났지?', '꼬리가 먼저 알아봤어!', '네 양말, 내가 지켰어.', '아무 일도 없었어. 아마.', '방금 나 좀 귀여웠지?', '네 자리 데워 놨어!', '폰 말고 나, 나!', '나 부른 거 맞지?'],
    dawn: ['잘 잤어? 난 네 번 깼어.', '부은 얼굴도 좋아!', '아침이다, 뽀뽀!'],       // 5~11시
    noon: ['햇볕 자리 맡아 놨어!', '낮잠 같이 잘래?'],                             // 11~17시
    eve: ['오늘 고생했어!', '이제 나랑 놀 시간!'],                                  // 17~21시
    late: ['오늘 고생했어!', '이불 데워 놨어!', '같이 눕자, 여기!']                  // 21~5시
  };
  function line() {
    if (!TRY) return '왔어?';
    var h = new Date().getHours(), r = Math.random(), said = [];
    var pool = r < .45 ? LINES.warm : r < .8 ? LINES.fun : h >= 5 && h < 11 ? LINES.dawn : h >= 11 && h < 17 ? LINES.noon : h >= 17 && h < 21 ? LINES.eve : LINES.late;
    try { said = JSON.parse(localStorage.getItem('walson_ear_said') || '[]'); if (!Array.isArray(said)) said = []; } catch (e) { said = []; }
    function un(l) { return l.filter(function (s) { return said.indexOf(s) < 0; }); }
    var l = un(pool); if (!l.length) l = un(LINES.warm.concat(LINES.fun));
    var s = l[Math.floor(Math.random() * l.length)];
    try { localStorage.setItem('walson_ear_said', JSON.stringify([s].concat(said).slice(0, 8))); } catch (e) { /* 다음에 또 나올 수 있을 뿐 */ }
    return s;
  }
  window.WalsonEar = { due: due, take: take, line: line, lines: LINES };
})();
