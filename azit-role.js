// 아지트 역할·성격(2026-11-30 가르시아 "역할을 부여받은 개가 컨셉을 유지하고 어디까지 아지트에서 놀 수 있을까" → Claude 의견 → "응, 넣어 줘").
// 우리 개에게 역할(지금은 개사장님 하나 — 하나를 깊게)과 성격(위·걱정·츤데레, role-card.js와 같은 세 갈래)을 입히면 [아지트] 내 방에서:
//   ① 들어올 때 한마디 — 시간대별 · 어제 결재 이어받기 · 오늘 잰 산책이 있으면 칭찬(안 걸은 날은 아무 말 안 함, 수트 기획서 5-3)
//   ② 누를수록 무너지는 츤데레 — 1~5번째 말이 이어지고 5번째에 벌러덩(20초 안 누르면 처음부터)
//   ③ 결재판 — 하루 한 건, [승인]·[반려]로 한마디가 다르고 내일 그 일을 기억한다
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
      done: '오늘 결재는 끝났다. 내일 새 서류 올린다.',
      // 하루 한 번, 드물게 — 역할을 벗은 진심
      heart: { up: '이 회사, 너 없으면 안 돌아간다.', care: '사장 같은 거 안 해도 돼. 너만 괜찮으면.', tsun: '…사실 사장 놀이 너랑 하려고 하는 거다.' }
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
      var today = dayKey(), a = st.ans;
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
      var today = dayKey(), doc = r.docs[((dayNo(today) % r.docs.length) + r.docs.length) % r.docs.length];
      var a = st.ans && st.ans.day === today ? st.ans : null;
      return { doc: doc, ask: r.ask[st.fl], done: !!a, yes: a ? a.yes : null, doneLine: r.done };
    },
    answer: function (yes) {
      var r = role(), s = API.sign(); if (!r || !s || s.done) return '';
      st.ans = { day: dayKey(), doc: s.doc, yes: !!yes }; save();
      return pick(r.answer[yes ? 'yes' : 'no'][st.fl]);
    }
  };
  window.WalsonAzitRole = API;
})();
