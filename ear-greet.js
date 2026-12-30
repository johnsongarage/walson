// 세 순간 ① "네 발소리를 들었어"(12/17 왈슨월드 · 12/21 가르시아 "B안으로 가자, 첫 순간부터 만들어줘")
// 앱을 여는 것 = 내 발소리. 우리 개가 달려와 반김(12/30까지 "왔어?").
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
  function line() { return fresh(HELLO, 'walson_ear_said', 2); }
  // o = { rain, snow, night, walked }. 비·눈·밤이면 셋에 한 번쯤 그 말
  function coax(o) {
    var s = o.rain ? COAX.rain : o.snow ? COAX.snow : o.night ? COAX.night : null;
    return fresh(s && Math.random() < .35 ? s : o.walked ? COAX.again : COAX.first, 'walson_coax_said', o.walked ? 2 : 5);
  }
  // 우리 개를 톡 — 몸짓 뒤 한마디(12/30 가르시아 "몸짓+말 좋아" → "아지트에 넣기", 시안 dog-talk-sian.html — 문구는 제안). [아지트] azit.html talkTap이 씀
  //   개가 알아챈 것 하나를 개답게 진지하게. 조르기만 하지 않고, 며칠 못 나간 날(rest)은 탓으로 들릴 말 없음. 상황은 앱이 정말 아는 것(시각·비·오늘 걸었는지)만
  var TALK = {
    day: ['문 앞에 앉아 봤어. 그냥.', '줄은 저기 있어. 혹시 해서.', '집 냄새는 다 맡았어.', '밖에서 누가 나 불렀어. 아마도.', '양말 어디 있는지 나 알아.'],
    eve: ['전봇대에 답장해야 돼.', '밥 먹고 나면 그거잖아. 그거.', '해 지기 전에 볼일이 좀 있어.', '발바닥이 심심하대.', '아래층 개 발소리 났어. 들었어?'],
    rain: ['비 오면 냄새가 커져. 진짜야.', '젖는 건 발만이야. 네 개뿐이야.', '창문에서 흙냄새 난다.', '우비 입을게. 가만있을게.', '금방 그칠걸. 내 코가 그랬어.'],
    night: ['안 졸려. 눈만 감은 거야.', '밤 냄새는 낮이랑 달라.', '한 바퀴면 푹 잘 것 같은데.', '조용하니까 다 들린다.', '불 끄기 전에 나 한 번 봐 줘.'],
    rest: ['전봇대는 어디 안 가. 괜찮아.', '옆자리도 좋아. 여기 있을래.', '양말 하나 물어 왔어. 선물이야.', '나가도 좋고, 이렇게 있어도 좋아.', '쓰담쓰담은 신발 없어도 되잖아.'],
    after: ['발에서 아직 밖 냄새 나.', '아까 그 냄새, 누군지 생각났어.', '한 번 더 가도 모르는 척해 줄게.', '걷고 마시는 물이 맛있어.', '자는 거 아니야. 생각 중이야.']
  };
  function talk(sc) { return fresh(TALK[sc] || TALK.day, 'walson_talk_said_' + sc, 3); }
  window.WalsonEar = { due: due, take: take, line: line, coax: coax, talk: talk, lines: { hello: HELLO, coax: COAX, talk: TALK } };
})();
