// 아지트 역할·성격(2026-11-30 가르시아 "역할을 부여받은 개가 컨셉을 유지하고 어디까지 아지트에서 놀 수 있을까" → Claude 의견 → "응, 넣어 줘").
// 우리 개에게 역할(개사장님 · 개탐정 — 열둘을 얕게 말고 하나씩 깊게)과 성격(위·걱정·츤데레, role-card.js와 같은 세 갈래)을 입히면 [아지트] 내 방에서:
//   ① 들어올 때 한마디 — 시간대별 · 어제 결재 이어받기 · 오늘 잰 산책이 있으면 칭찬(안 걸은 날은 아무 말 안 함, 수트 기획서 5-3)
//   ② 누를수록 무너지는 츤데레 — 1~5번째 말이 이어지고 5번째에 벌러덩(20초 안 누르면 처음부터)
//   ③ 결재판(개탐정은 사건 수첩) — 하루 한 건, [승인]·[반려]로 한마디가 다르고 내일 그 일을 기억한다
//   ④ 가만히 두면 혼잣말(한 번 열 때 네 번까지) · 소품과 놀 때 한마디를 반쯤 역할 말로
//   ⑤ 하루 한 번, 드물게 역할을 벗은 진심 한마디
// 역할을 안 입혀도 ②는 그냥 강아지 말로 된다. 대사는 손으로 쓴 것만(서버·AI 없음), 고른 것·결재 기록은 이 휴대폰(localStorage)에만.
(function () {
  if (window.WalsonAzitRole) return;
  var KEY = 'walson_azit_role';

  var FLAVORS = [['up', '위', '주인 위에 있는 개'], ['care', '걱정', '주인을 걱정하는 개'], ['tsun', '츤데레', '위인 척 걱정하는 개']];

  // 역할 없이 누를 때(그냥 강아지)
  var PLAIN_TAP = ['멍?', '헤헤', '더 해 줘!', '거기 좋아!', '(벌러덩) 배도!'];
  var PLAIN_MORE = ['(꼬리 붕붕)', '헥헥 좋아', '또 해 줘!'];

  var ROLES = {
    boss: {
      label: '개사장님',
      title: function (n) { return n ? n + ' 사장님' : '개사장님'; },
      // 들어올 때 — 시간대(아침 5~11시 · 낮 ~17시 · 저녁 ~22시 · 밤) × 성격
      enter: {
        morning: {
          up: ['출근 확인. 지각은 아니군.', '아침 회의 시작한다. 안건은 간식.'],
          care: ['일어났어? 아침은 꼭 먹고 가.', '오늘 날씨 봤어? 따뜻하게 입어.'],
          tsun: ['늦잠 잤지? …피곤하면 더 자도 되고.', '아침 결재 올라왔다. 너 밥 먼저 먹고.'] },
        day: {
          up: ['점심시간이다. 사장 간식부터 결재해.', '업무 보고해. 오늘 몇 번 나 생각했어?'],
          care: ['점심은 먹었어? 대충 때우지 말고.', '일 많지? 물 한 잔 마셔.'],
          tsun: ['바쁜 척하지 마. …진짜 바쁘면 쉬고.', '보고 싶어서 연 거 아니지? 나도 아니야.'] },
        evening: {
          up: ['퇴근했나? 이제부터 내 근무 시간이다.', '저녁 간식 회의 들어간다. 자리 비우지 마.'],
          care: ['오늘도 고생했어. 칼퇴 잘했다.', '힘든 일 있었어? 사장한테 다 말해.'],
          tsun: ['왔냐. …기다린 거 아니다.', '오늘 야근 없지? 있으면 내가 반려한다.'] },
        night: {
          up: ['이 시간까지 안 자? 사장 명령이다, 자라.', '야간 경비는 내가 선다. 들어가.'],
          care: ['늦었어. 폰 그만 보고 자.', '오늘 하루 수고 많았어. 푹 자.'],
          tsun: ['안 자고 뭐 해. …나 보러 온 거면 봐줌.', '야근 금지다. …걱정돼서 아니고.'] }
      },
      // 어제(사흘 안) 결재 이어받기 — {doc} = 서류 이름
      recall: {
        yes: { up: '어제 「{doc}」 승인 고맙다. 오늘도 기대한다.', care: '어제 「{doc}」 승인해 줘서 고마워. 무리한 건 아니지?', tsun: '어제 「{doc}」 승인한 거… 기억하고 있다.' },
        no: { up: '어제 「{doc}」 반려한 거 잊지 않았다.', care: '어제 「{doc}」 반려 괜찮아. 네 말이 맞을 거야.', tsun: '어제 「{doc}」 반려한 거… 서운한 거 아니다.' }
      },
      // 오늘 잰 산책이 있을 때만(하루 한 번) — {min} = 오늘 걸은 분
      walked: ['오늘 산책 실적 좋다. 보너스는 간식으로.', '오늘 {min}분 순찰 완료. 승진 고려하겠다.', '현장 순찰 수고했다. 회사가 잘 돌아간다.', '같이 걸으니 매출이 오른다. …기분이.'],
      // 누를수록 — 다섯 번째에 벌러덩, 그 뒤엔 more
      tap: {
        up: ['사장실은 노크하고 들어와.', '…근무 시간에 쓰다듬는 거야?', '좋아. 특별히 허락한다.', '더. 이건 지시다.', '(벌러덩) 오늘 회의는 여기서 끝.'],
        care: ['왔어? 손이 차갑네.', '너도 좀 쉬어. 나만 쉬지 말고.', '이렇게 있으니까 좋다.', '오늘 힘들었지. 다 알아.', '(벌러덩) 같이 누워. 사장 지시야.'],
        tsun: ['건드리지 마. 업무 중이다.', '…서류 구겨진다.', '…쪼끔만이다.', '거기 말고. 귀 뒤.', '(벌러덩) …이건 회의록에 적지 마.']
      },
      tapMore: ['(배 보여 주는 중)', '…계속해.', '오늘 결재는 다 승인이다.', '이건 업무 외 시간이다.'],
      // 가만히 두면
      idle: ['(서류를 넘긴다) 흠…', '(시계를 본다) 퇴근 몇 시더라.', '이번 분기 간식 실적이 부진하다.', '(의자에 기대 존다) …zZ', '비서! …아, 너구나.', '회의 자료 어디 뒀지.'],
      idleFl: { up: '오늘 내 결재 서류 안 봤지?', care: '쟤 요즘 잠은 잘 자나…', tsun: '심심해서 부른 거 아니다.' },
      // 소품과 놀 때(azit.html REACT 종류별) — 반쯤은 이 말로
      act: {
        play: ['체력 관리도 사장 업무다.', '회의 전 몸풀기.'],
        eat: ['법인 카드로 먹는다.', '시식회다. 업무다.'],
        rest: ['잠깐 결재 쉬는 시간.', '사장은 쉬는 것도 일이다.'],
        read: ['보고서 검토 중.', '흠, 오타가 있군.'],
        look: ['현장 점검 중.', '이건 회사 비품이다.'],
        walk: ['출장 간다.', '현장 순찰 중.']
      },
      // 결재 서류 — 하루 한 건(날짜 차례로 돌아감)
      docs: ['간식 예산 두 배 인상안', '사장실(방석) 확장 공사', '주말 늦잠 허용안', '삑삑이 장난감 추가 구매', '목욕 일정 무기한 연기안',
        '산책 코스 신규 개척안', '낮잠 시간 정규화', '택배 상자 사장실 귀속안', '퇴근 후 쓰다듬기 의무화', '간식 서랍 열쇠 사장 보관안'],
      ask: { up: '결재 올린다. 빨리 도장 찍어.', care: '이거 한 번만 봐 줄래? 바쁘면 나중에.', tsun: '결재해. …싫으면 말고.' },
      answer: {
        yes: { up: ['좋아. 역시 내 직원이다.', '승인 확인. 보너스 지급 예정.'], care: ['고마워. 너도 무리하지 마.', '승인 고마워. 같이 하자.'], tsun: ['…당연한 결과다. 고마운 건 아니다.', '흥, 승인할 줄 알았다. …고마워.'] },
        no: { up: ['반려라니. 내일 재상정한다.', '흠. 이번 분기는 참는다.'], care: ['그래, 네 말이 맞을 거야.', '괜찮아. 네가 편한 게 먼저야.'], tsun: ['…흥. 서운한 거 아니다.', '반려? …다음엔 간식 붙여서 올린다.'] }
      },
      board: { btn: '결재 1건', btnDone: '결재판', name: '의 결재판', yes: '승인', no: '반려', yesDone: '승인했어요. ', noDone: '반려했어요. ' },
      done: '오늘 결재는 끝났다. 내일 새 서류 올린다.',
      // 하루 한 번, 드물게 — 역할을 벗은 진심
      heart: { up: '이 회사, 너 없으면 안 돌아간다.', care: '사장 같은 거 안 해도 돼. 너만 괜찮으면.', tsun: '…사실 사장 놀이 너랑 하려고 하는 거다.' }
    },
    // 개탐정(11/30 가르시아 "개탐정도 같은 식으로 넣어 줘") — 결재판 대신 사건 수첩: 하루 한 사건 + 우리 개의 추리 → [인정]·[반론]
    detective: {
      label: '개탐정',
      title: function (n) { return n ? '탐정 ' + n : '개탐정'; },
      enter: {
        morning: {
          up: ['기상 확인. 어젯밤 행적을 보고해.', '아침 수사 회의다. 단서는 간식 냄새.'],
          care: ['잘 잤어? 눈 밑이 수상하게 어두운데.', '아침 먹었어? 먹은 증거가 안 보여.'],
          tsun: ['늦잠 잤군. …피곤하면 수사 미뤄 줄게.', '일찍 일어났네. 수상하군. …칭찬 아니고.'] },
        day: {
          up: ['점심 메뉴 진술해. 거짓말은 냄새로 안다.', '오후 수사 개시. 조수는 따라와.'],
          care: ['점심 거른 거 아니지? 단서가 그렇게 말해.', '오늘 표정이 수상해. 무슨 일 있어?'],
          tsun: ['날 보러 온 건 아니지? …알아, 추리했어.', '바쁜 척 연기, 다 보인다. …쉬어도 돼.'] },
        evening: {
          up: ['귀가 확인. 오늘 동선을 진술해.', '저녁 냄새 분석 중. 오늘 메뉴는 고기군.'],
          care: ['오늘 힘들었지? 어깨가 다 말해 줘.', '수고했어. 오늘 사건은 여기서 종결.'],
          tsun: ['왔냐. …기다린 거 아니다. 잠복이다.', '늦었군. 걱정한 게 아니라 수사한 거다.'] },
        night: {
          up: ['이 시간에 접속? 수상하다. 자라.', '야간 잠복은 내가 한다. 들어가.'],
          care: ['늦었어. 오늘 사건은 내일 풀자.', '폰 그만 보고 자. 단서는 도망 안 가.'],
          tsun: ['안 자고 뭐 해. …나 보러 온 거면 봐줌.', '자라. …걱정돼서 하는 수사 아니다.'] }
      },
      recall: {
        yes: { up: '어제 「{doc}」 추리 인정 고맙다. 역시 명탐정이지.', care: '어제 「{doc}」 믿어 줘서 고마워.', tsun: '어제 「{doc}」 인정한 거… 당연한 거다.' },
        no: { up: '어제 「{doc}」 반론, 아직 재수사 중이다.', care: '어제 「{doc}」 반론 맞았을지도. 네 눈이 정확해.', tsun: '어제 「{doc}」 반론한 거… 분해서 잠 못 잔 거 아니다.' }
      },
      walked: ['오늘 현장 조사 완료. 단서가 많았다.', '오늘 {min}분 잠복 수사. 훌륭한 조수다.', '산책로 냄새 감식 끝. 사건 해결.', '같이 걸으니 추리가 잘 된다. …진짜로.'],
      tap: {
        up: ['증거 훼손 금지. 손 떼.', '…지금 탐정 쓰다듬는 거야?', '좋아. 수사 협조로 인정한다.', '더. 귀 뒤에 단서가 있다.', '(벌러덩) 사건은… 내일 푼다.'],
        care: ['손 차갑네. 밖에 오래 있었구나.', '너도 좀 쉬어. 조수가 쓰러지면 안 돼.', '이렇게 있으니 추리가 안 되네. 좋아서.', '오늘 힘든 일 있었지? 다 보여.', '(벌러덩) 같이 쉬자. 탐정 지시야.'],
        tsun: ['건드리지 마. 추리 중이다.', '…돋보기 떨어진다.', '…쪼끔만이다.', '거기 말고. 턱 밑.', '(벌러덩) …이건 수사 기록에 적지 마.']
      },
      tapMore: ['(배 보여 주는 중)', '…계속해. 이것도 수사다.', '오늘 범인은 너다. 귀여움 죄.', '사건 종결. 쓰다듬기로.'],
      idle: ['(돋보기로 바닥을 본다) 흠…', '(킁킁) 이 냄새… 간식 서랍이군.', '범인은 이 방 안에 있다.', '(코트 깃을 세운다) 수상해.', '조수! …아, 너구나.', '단서가 하나 모자라.'],
      idleFl: { up: '내 추리 보고서 아직 안 읽었지?', care: '쟤 요즘 왜 이렇게 피곤해 보이지…', tsun: '심심해서 수사하는 거 아니다.' },
      act: {
        play: ['증거물 확보!', '이건 압수품이다.'],
        eat: ['증거 인멸 중.', '맛 감식 중이다.'],
        rest: ['잠복 중. 깨우지 마.', '탐정도 쉬어야 추리가 된다.'],
        read: ['사건 파일 검토 중.', '흠, 이 문장 수상하군.'],
        look: ['현장 감식 중.', '여기서 냄새가 난다.'],
        walk: ['미행 중.', '현장으로 출동.']
      },
      // 사건 — t = 사건 이름, c = 우리 개의 추리
      docs: [
        { t: '사라진 양말 한 짝 사건', c: '범인은 세탁기다. 증거는 냄새.' },
        { t: '간식 봉지 바스락 사건', c: '범인은 나다. …아니, 바람이다.' },
        { t: '소파 밑 공 실종 사건', c: '공은 스스로 굴러갔다. 단독 범행.' },
        { t: '새벽 3시 짖음 사건', c: '범인은 택배 차 소리다. 나는 경비를 섰을 뿐.' },
        { t: '방석 털 대량 발견 사건', c: '털은 내 것이 아니다. …아마도.' },
        { t: '현관 신발 냄새 사건', c: '오늘 다녀온 곳: 공원, 편의점, 수상한 빵집.' },
        { t: '리모컨 침 묻음 사건', c: '범인은 리모컨이 너무 맛있게 생긴 탓이다.' },
        { t: '사라진 치즈 한 장 사건', c: '증거는 내 입가에 있다. 하지만 정황일 뿐.' },
        { t: '창밖 고양이 출몰 사건', c: '용의자는 노란 고양이. 내일 잠복 들어간다.' },
        { t: '주인 퇴근 지연 사건', c: '범인은 회사다. 나는 오늘도 현관에서 기다렸다.' }],
      ask: { up: '내 추리에 이의 있나?', care: '어때? 너도 그렇게 생각해?', tsun: '믿든 말든 네 맘이다.' },
      answer: {
        yes: { up: ['역시. 명탐정의 추리는 틀리지 않는다.', '인정 확인. 조수 승진이다.'], care: ['믿어 줘서 고마워. 넌 최고의 조수야.', '그치? 같이 푸니까 쉽다.'], tsun: ['…당연하다. 고마운 건 아니다.', '흥, 인정할 줄 알았다. …고마워.'] },
        no: { up: ['반론? 흥미롭군. 재수사한다.', '이의 기각… 아니, 내일 다시 본다.'], care: ['그래, 네 말이 맞을지도. 다시 볼게.', '고마워, 덕분에 놓친 걸 봤어.'], tsun: ['…흥. 분한 거 아니다.', '반론? …다음엔 증거 더 가져온다.'] }
      },
      board: { btn: '사건 1건', btnDone: '사건 수첩', name: '의 사건 수첩', yes: '인정', no: '반론', yesDone: '인정했어요. ', noDone: '반론했어요. ' },
      done: '오늘 사건은 종결이다. 내일 새 사건이 들어온다.',
      heart: { up: '이 세상 미스터리 중에 네가 제일 좋다.', care: '탐정 같은 거 안 해도 돼. 네 옆이면 돼.', tsun: '…사실 제일 궁금한 건 너다.' }
    }
  };

  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    if (!ROLES[s.kind]) s.kind = '';
    if (!FLAVORS.some(function (f) { return f[0] === s.fl; })) s.fl = 'tsun';
    return s;
  }
  var st = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 저장 못 해도 이번엔 그대로 */ } }

  function pad(n) { return String(n).padStart(2, '0'); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayNo(k) { var p = String(k).split('-'); return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function role() { return ROLES[st.kind] || null; }
  function slot() { var h = new Date().getHours(); return h >= 5 && h < 11 ? 'morning' : h < 17 ? 'day' : h < 22 ? 'evening' : 'night'; }
  // 같은 말이 바로 또 나오지 않게(마지막 말은 한 번 거른다)
  var lastLine = '';
  function fresh(a) { var b = a.filter(function (x) { return x !== lastLine; }); var s = pick(b.length ? b : a); lastLine = s; return s; }

  function todayWalkMin() {   // 오늘 [산책 시작]으로 잰 5분 넘는 산책(다녀와서 적은 것은 빼고 — 보상 차등과 같은 기준)
    if (!window.WalsonStore) return 0;
    var k = dayKey(), m = 0;
    try {
      WalsonStore.walks().forEach(function (w) { if (w && w.date === k && w.logged !== 'after' && (Number(w.durationMin) || 0) >= 5) m += Number(w.durationMin) || 0; });
    } catch (e) { return 0; }
    return Math.round(m);
  }
  function heartOnce() {   // 하루 한 번만, 드물게
    var r = role(); if (!r || st.heart === dayKey() || Math.random() > 0.15) return '';
    st.heart = dayKey(); save(); return r.heart[st.fl];
  }

  // 결재(사건) 기록은 역할마다 — 다른 역할로 바꾸면 남의 서류를 기억하지 않게. 예전 기록(kind 없음)은 개사장님 것
  function ansOf() { var a = st.ans; return a && (a.kind || 'boss') === st.kind ? a : null; }
  function docOf(d) { return typeof d === 'string' ? { t: d } : d; }
  var tapN = 0, tapT = 0, idleN = 0;
  var API = {
    FLAVORS: FLAVORS,
    ROLES: ROLES,
    kind: function () { return st.kind; },
    flavor: function () { return st.fl; },
    label: function () { var r = role(); return r ? r.label : ''; },
    title: function (name) { var r = role(); return r ? r.title(name) : ''; },
    wear: function (kind, fl) {
      st.kind = ROLES[kind] ? kind : '';
      if (fl && FLAVORS.some(function (f) { return f[0] === fl; })) st.fl = fl;
      tapN = 0; save();
    },
    // 아지트에 들어올 때 — 어제 결재 이어받기 > 오늘 산책 칭찬 > 시간대 인사. 역할이 없으면 ''
    enter: function () {
      var r = role(); if (!r) return '';
      var today = dayKey(), a = ansOf();
      if (a && a.day < today && dayNo(today) - dayNo(a.day) <= 3 && st.recalled !== today) {
        st.recalled = today; save();
        return r.recall[a.yes ? 'yes' : 'no'][st.fl].replace('{doc}', a.doc);
      }
      var min = todayWalkMin();
      if (min && st.praised !== today) {
        st.praised = today; save();
        return fresh(r.walked).replace('{min}', String(min));
      }
      return fresh(r.enter[slot()][st.fl]);
    },
    // 누를 때 — { say, belly(벌러덩 차례), n(몇 번째) }
    tap: function () {
      var now = Date.now(), r = role();
      if (now - tapT > 20000) tapN = 0;
      tapT = now; tapN++;
      var ladder = r ? r.tap[st.fl] : PLAIN_TAP, more = r ? r.tapMore : PLAIN_MORE;
      if (tapN <= ladder.length) return { say: ladder[tapN - 1], belly: tapN === ladder.length, n: tapN };
      var h = tapN === ladder.length + 2 ? heartOnce() : '';
      return { say: h || fresh(more), belly: false, n: tapN, heart: !!h };
    },
    // 가만히 둘 때 — 한 번 열 때 네 번까지(역할이 없으면 '')
    idle: function () {
      var r = role(); if (!r || idleN >= 4) return '';
      idleN++;
      var h = idleN >= 2 ? heartOnce() : '';
      if (h) return h;
      return Math.random() < 0.25 ? r.idleFl[st.fl] : fresh(r.idle);
    },
    // 소품과 놀 때 — 반쯤 역할 말로 바꿔 준다(아니면 원래 말)
    act: function (kind, say) {
      var r = role(); if (!r || !r.act[kind] || Math.random() < 0.5) return say;
      return fresh(r.act[kind]);
    },
    // 결재판 — 오늘 서류 · 이미 답했나
    sign: function () {
      var r = role(); if (!r) return null;
      var today = dayKey(), doc = docOf(r.docs[((dayNo(today) % r.docs.length) + r.docs.length) % r.docs.length]);
      var a = ansOf(); if (a && a.day !== today) a = null;
      return { doc: doc.t, clue: doc.c || '', ask: r.ask[st.fl], done: !!a, yes: a ? a.yes : null, doneLine: r.done, board: r.board };
    },
    answer: function (yes) {
      var r = role(), s = API.sign(); if (!r || !s || s.done) return '';
      st.ans = { day: dayKey(), kind: st.kind, doc: s.doc, yes: !!yes }; save();
      return pick(r.answer[yes ? 'yes' : 'no'][st.fl]);
    }
  };
  window.WalsonAzitRole = API;
})();
