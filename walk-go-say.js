// 산책 나갈 때 우리 개 한마디(2026-12-23 가르시아 "첫 산책일 때는 설레임을 · 나갈 때마다 한마디 툭 던지는 것들에서도 깨알 재미를").
// 전역 window.WalsonGoSay.next({ walks, rain, snow }) → 한 줄. go.html 산책 시작 연출(goIntro)의 말풍선이 쓴다. 말은 여기 한 곳에서만 고친다.
//   첫 산책 → 설렘 · 기념할 번째(10·30·50·100…) → 그 말 · 나머지는 오늘 상황(비·눈·오늘 또·시간대·요일·계절)과 아무 때나 하는 말을 반반.
//   최근에 한 말(이 휴대폰 walson_go_said, 16개)은 건너뛴다. 보내는 것 없음.
// 말 규칙: 두 줄 안(26자까지 — 말풍선이 1.5초쯤 떠 있음) · 오랜만이라고 탓하거나 재촉하지 않음 · 강아지가 사람 음식을 먹는 말 없음 · 뛰거나 줄을 놓게 하는 말 없음.
//   {you} = 나를 부르는 말, ~ = 말버릇(walk-voice.js와 같은 설정 walson_voice)
(function () {
  'use strict';
  if (window.WalsonGoSay) return;
  var KEY = 'walson_go_said', KEEP = 16;

  var FIRST = ['첫 산책이다~! 꼬리가 안 멈춰!', '우리 첫 산책이야~! 심장이 콩콩해!', '진짜 나가는 거지~? 꿈 아니지?', '{you}랑 첫 산책~! 나 너무 떨려!', '이 순간만 기다렸어~! 첫 산책!'];
  var SECOND = ['또 나간다~! 꿈에도 나왔어!', '두 번째 산책~! 이제 좀 알 것 같아!', '이번엔 내가 길 안내할게~!'];
  var NTH = {
    10: '벌써 열 번째 산책이야~!', 30: '서른 번째 산책~! 우리 좀 멋지다!', 50: '쉰 번째야~! 이 동네 다 내 친구야!',
    100: '백 번째 산책~! {you}, 최고야!', 200: '이백 번째~! 전봇대도 우릴 알아봐!', 365: '365번째 산책~! 일 년 치 행복이야!'
  };

  // when(f) — f = { h 시, dow 요일(0 일), mo 달, today 오늘 이미 끝낸 산책 수, rain, snow }
  var NOW = [
    { when: function (f) { return f.rain; }, big: 1, lines: ['우산 챙겼지~?', '비 와도 가자~!', '웅덩이는 내가 먼저 볼게~!', '비 냄새 맡으러 출동~!', '내 발은 네 개라 네 배로 젖어~!', '비 오는 날은 전봇대가 한산해~!'] },
    { when: function (f) { return f.snow; }, big: 1, lines: ['눈이다~! 내 발도장 찍을래!', '온 동네가 하얘~! 빨리 보자!', '눈밭 첫 발자국은 내 거야~!', '코에 눈 올리고 올게~!', '뽀득뽀득하러 가자~!'] },
    { when: function (f) { return f.today >= 1; }, big: 1, lines: ['오늘 또 나가~? 이거 진짜야?', '한 번 더~? {you}, 사랑해!', '아까 못 맡은 냄새가 있었어~!', '2차 가자, 2차~!', '오늘 무슨 날이야~? 신난다!'] },
    { when: function (f) { return f.h >= 4 && f.h < 7; }, lines: ['새벽 공기는 우리가 1등~!', '참새보다 우리가 먼저야~!', '{you}, 눈 떴지? 감은 거 아니지?', '아직 아무도 안 맡은 냄새다~!'] },
    { when: function (f) { return f.h >= 7 && f.h < 11; }, lines: ['좋은 아침~! 전봇대 신문 왔나?', '냄새 맡으러 출근합니다~!', '아침 순찰 나간다~!', '{you}, 머리 눌렸어~! 귀여워!', '밤새 누가 다녀갔나 보자~!'] },
    { when: function (f) { return f.h >= 11 && f.h < 16; }, lines: ['햇볕 자리 맡으러 가자~!', '광합성 하러 갑시다~!', '낮잠은 다녀와서 잘래~!', '해가 나 보러 나왔나 봐~!'] },
    { when: function (f) { return f.h >= 16 && f.h < 20; }, lines: ['퇴근길 냄새 점검하러~!', '노을은 내가 먼저 볼게~!', '저녁 순찰 시간입니다~!', '이 시간엔 친구들이 많아~!'] },
    { when: function (f) { return f.h >= 20 || f.h < 4; }, lines: ['밤 산책은 비밀 작전이야~!', '쉿~, 동네가 자고 있어!', '달이 따라오나 볼래~!', '어두우면 나만 믿어~!', '별 하나 켜러 가자~!'] },
    { when: function (f) { return f.dow === 1; }, lines: ['월요일이래~! 난 매일 좋은데!', '월요병엔 산책이 약이야~!'] },
    { when: function (f) { return f.dow === 5; }, lines: ['금요일이다~! 꼬리에 불났어!', '불금은 산책이지~!'] },
    { when: function (f) { return f.dow === 0 || f.dow === 6; }, lines: ['주말이다~! {you} 하루 종일 내 거!', '오늘은 회사 안 가지~? 앗싸!'] },
    { when: function (f) { return f.mo >= 3 && f.mo <= 5; }, lines: ['꽃 냄새가 날 불러~!', '나비야, 거기 있어~!'] },
    { when: function (f) { return f.mo >= 6 && f.mo <= 8; }, lines: ['그늘로만 골라 갈게~!', '매미랑 할 말이 있어~!', '물 챙겼지~? 내 것도!'] },
    { when: function (f) { return f.mo >= 9 && f.mo <= 11; }, lines: ['낙엽 바스락하러 가자~!', '가을 냄새 한 바퀴~!'] },
    { when: function (f) { return f.mo === 12 || f.mo <= 2; }, lines: ['난 털옷 입었어~! {you}는?', '코가 시려도 못 참지~!', '입김 누가 더 큰지 보자~!'] }
  ];
  var ANY = ['가자~!', '나간다~!', '출발~!', '신난다~!', '가즈아~!',
    '전봇대 뉴스 보러 가자~!', '오늘 동네는 내가 지킨다~!', '문 열어~! 바깥이 날 불러!', '봉투 챙겼지~? 난 준비됐어!',
    '{you}, 신발 그거 신게~?', '나 오늘 좀 멋지지~?', '엉덩이가 먼저 나가고 있어~!', '참새들아, 내가 간다~!',
    '리드줄은 {you}가, 길은 내가~!', '집은 소파가 지킬 거야~!', '냄새가 식기 전에 가자~!', '꼬리 시동 걸렸어~! 부릉부릉!',
    '옆집 멍멍이 만나면 비켜 줘~!', '{you} 산책시키러 가 볼까~!', '내가 {you} 운동시켜 줄게~!', '오늘의 할 일: 킁킁~!',
    '나 부른 거 맞지~? 산책이랬지?', '‘산’ 소리만 나도 벌떡이야~!', '코 충전 완료~! 100퍼센트!', '중요한 약속 있어~! 전봇대랑.',
    '인사할 친구가 줄 섰어~!', '폰은 넣어 두고 나 봐~!', '어디 가냐고~? 나도 몰라! 신나!', '간다~! 양말은 나중에 숨길게!', '현관까지 1초 걸렸어~!'];

  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function rnd(l) { return l[Math.floor(Math.random() * l.length)]; }
  function josa(w, a, b) { var c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0 ? a : b); }
  function fill(s) {
    var o = read('walson_voice') || {}, c = typeof o.c === 'string' ? o.c.slice(0, 6) : rnd(['멍', '왈', '월']), you = typeof o.you === 'string' && o.you ? o.you.slice(0, 8) : '주인';
    return s.replace(/~/g, c ? ', ' + c : '').replace(/, ([^,\s]+),/g, ', $1')
      .replace(/\{you\}랑/g, josa(you, '이랑', '랑')).replace(/\{you\}가/g, josa(you, '이', '가')).replace(/\{you\}는/g, josa(you, '은', '는')).replace(/\{you\}/g, you);
  }
  // 최근에 한 말은 빼고 하나 — 그 갈래를 다 했으면 아무 때나 하는 말에서
  function fresh(list, said) { function un(l) { return l.filter(function (s) { return said.indexOf(s) < 0; }); }
    var l = un(list); if (!l.length) l = un(ANY); return rnd(l.length ? l : list); }
  function dayOf(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }

  function next(o) {
    var t = o.now || new Date(), walks = (o.walks || []).filter(function (w) { return w && !w.demo; }), nth = walks.length + 1, key = dayOf(t);
    var said = read(KEY); said = Array.isArray(said) ? said : [];
    var f = { h: t.getHours(), dow: t.getDay(), mo: t.getMonth() + 1, today: walks.filter(function (w) { return w.date === key; }).length, rain: !!o.rain, snow: !!o.snow }, line;
    if (nth === 1) line = fresh(FIRST, said);
    else if (NTH[nth]) line = NTH[nth];
    else if (nth === 2 && !f.today) line = fresh(SECOND, said);
    else {
      var hit = NOW.filter(function (r) { return r.when(f); }), big = hit.filter(function (r) { return r.big; });
      var pool = big.length && Math.random() < 0.7 ? rnd(big).lines : hit.length && Math.random() < 0.5 ? rnd(hit).lines : ANY;
      line = fresh(pool, said);
    }
    try { localStorage.setItem(KEY, JSON.stringify([line].concat(said.filter(function (s) { return s !== line; })).slice(0, KEEP))); } catch (e) { /* 다음에 또 나올 수 있을 뿐 */ }
    return fill(line);
  }
  // 12/30 가르시아 "나갈때 하는 멘트들이 너무 작위적이니까 간단하게 신남을 표현하는 의태어 같은걸로" — 문장 없이 의태어 하나. 바로 앞에 한 여섯은 건너뜀
  var CHEER = ['폴짝폴짝!', '살랑살랑!', '들썩들썩!', '방방!', '콩콩콩!', '쫑긋!', '총총총!', '씰룩씰룩!', '두근두근!', '빙글빙글!', '팔랑팔랑!', '깡충!'], CKEY = 'walson_go_cheer';
  function cheer() {
    var said = read(CKEY); said = Array.isArray(said) ? said : [];
    var line = rnd(CHEER.filter(function (s) { return said.indexOf(s) < 0; }));
    try { localStorage.setItem(CKEY, JSON.stringify([line].concat(said).slice(0, 6))); } catch (e) { /* 다음에 또 나올 수 있을 뿐 */ }
    return line;
  }
  window.WalsonGoSay = { next: next, cheer: cheer, fill: fill, all: { first: FIRST, second: SECOND, nth: NTH, now: NOW, any: ANY } };
})();
