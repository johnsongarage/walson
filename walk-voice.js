// 산책 끝 우리 개 한마디(2026-12-07 가르시아 "개는 사랑하지만 산책은 숙제일 수 있다 · 의미를 주는 앱" → 시안 walk-voice-sian.html → "이대로 앱에 넣고 배포해줘").
// 전역 window.WalsonVoice. 산책 끝 기록 판 [저장하기] 뒤, 하늘로 가기 전에 우리 개가 한마디(12/10부터 멍카페 시작 연출과 같은 네모 창 — 아래 play):
//   ① 통역 — 견주에겐 숙제였던 산책이 개에게 무엇이었는지(산책 끝 답·분·시작 시각·하늘 — 묻는 것을 더하지 않음, 하나도 안 골라도 나옴)
//   ② 알아봐 주기 — 비·눈·늦은 밤·이른 아침·한 시간 넘게·10분 안 날만(매번 하면 값싸진다). 역할을 입었으면 그 역할 말투.
// 탓하는 말·재촉("다음엔 더")은 넣지 않는다. 같은 산책은 늘 같은 말(시작 시각·분으로 고름). 그림은 새로 그리지 않는다 —
// 우리 개 움직임 컷(웃기·졸기) → 역할 옷 → 사진으로 그린 캐릭터 → 옷 입은 견종 컷 → 견종 도트. 아무것도 저장·전송하지 않는다.
// 말을 고치면 시안 walk-voice-sian.html 표도 같이(시안은 이 파일을 읽지 않고 같은 표를 따로 갖고 있다).
(function () {
  'use strict';
  if (window.WalsonVoice) return;

  // 위에서부터 먼저 맞는 줄 하나(w = { min, h(시작 시각, 모르면 null), feel: lots|ok|short|'', poop: 숫자|-1, wx })
  // 12/07 "우리집 강아지가 직접 말하는 걸, 동물의숲 톤으로" — ~ 자리에 말버릇(", 멍"), {you} 자리에 나를 부르는 말. 시안 walk-voice-talk-sian.html과 같은 표
  function night(w) { return w.h != null && (w.h >= 22 || w.h < 5); }
  // 12/21 가르시아 "강아지 말 몇 개 더" — 갈래마다 말을 늘리고, 계절(추운 달·더운 달)·주말 갈래를 더함. 같은 산책은 늘 같은 말(pick)
  var TRANSLATE = [
    { k: 'lots', when: function (w) { return w.feel === 'lots'; },
      lines: ['있잖아, 오늘 전봇대마다 동네 소식이 빼곡했어~!', '오늘 냄새 지도를 새로 그렸다구~! 옆 동네 친구가 다녀간 것까지 알아냈어!', '코가 쉴 틈이 없었어~! 오늘 읽을 게 너무 많았다구!',
        '풀잎 하나하나 다 맡아 봤어~! 오늘 일기 쓸 거 많아!', '코로 신문 한 부 다 읽고 왔어~! 재밌는 소식 많더라!', '{you}가 기다려 줘서 끝까지 다 맡았어~! 고마워!', '이 동네 냄새는 이제 내가 박사야~!', '같은 길인데 냄새가 매일 달라~! 신기하지?', '코가 오늘 일 제일 많이 했어~! 칭찬해 줘!', '킁킁, 킁킁! 아직도 코끝에 바깥 냄새가 남아 있어~!', '구석구석 인사 다 하고 왔어~! 속이 시원해!', '모퉁이 돌 때마다 새 냄새가 있었어~! 보물찾기 같았어!'] },
    { k: 'rain', when: function (w) { return w.wx === 'rain'; }, lines: ['비 오는 날 냄새는 완전히 다른 세상이야~!', '젖은 풀 냄새 맡아 봤어? 최고였어~!', '빗소리 들으면서 걷는 거 은근 좋더라~!',
        '웅덩이에 내 얼굴 비치는 거 봤어~? 잘생겼더라!', '발은 젖었는데 마음은 뽀송해~!', '비 냄새랑 흙냄새 섞인 거 있지? 나 그거 좋아해~!'] },
    { k: 'snow', when: function (w) { return w.wx === 'snow'; }, lines: ['뽀득뽀득! 눈 밟는 소리는 매번 처음 듣는 것 같아~!', '눈 위에 내 발자국 봤어? 도장 쾅쾅 찍었어~!', '코끝은 차가운데 이상하게 신나~!',
        '눈 냄새 맡아 봤어~? 차갑고 깨끗한 냄새야!', '온 동네가 하얘졌어~! 우리가 먼저 밟았다구!', '눈송이가 코에 앉았다 갔어~! 간질간질했어!'] },
    { k: 'poop', when: function (w) { return w.poop >= 1; }, lines: ['밖에서 시원하게 해결했어~! 몸이 깃털 같아!', '오늘 볼일 완료~! 개운하다, 개운해!', '할 일 다 하고 오니까 세상이 다 내 거 같아~!',
        '자리 고르느라 빙글빙글 돌았는데 완벽했어~!', '속이 편하니까 발걸음도 사뿐사뿐했어~!', '큰일 하나 끝냈다구~! 이제 간식 생각나!', '오늘 자리 진짜 잘 골랐지~? 나 안목 있어!', '시원하다, 시원해~! 집에 오는 길이 날아갈 것 같았어!'] },
    { k: 'long', when: function (w) { return w.min >= 40; }, lines: ['와아, 오늘 동네 끝까지 가 봤어! 다리가 기분 좋게 묵직해~.', '오늘은 탐험가였어~! 모르는 골목까지 다 가 봤어!',
        '이만큼 걸었으니까 오늘은 꿀잠이야~!', '{you}랑 오래 있어서 제일 좋았어~!', '발바닥이 뿌듯해~! 오늘 진짜 많이 봤어!'] },
    { k: 'short', when: function (w) { return w.min < 10 || w.feel === 'short'; }, lines: ['짧아도 괜찮아! 바깥 공기 한 모금이면 충분해~!', '잠깐이라도 바깥은 바깥이야~! 꼬리가 저절로 흔들렸어!',
        '딱 한 바퀴, 딱 좋았어~!', '짧고 굵게 다녀왔어~! 나 기분 좋아!', '문 열리는 소리만으로도 벌써 신났었어~!', '금방 다녀와도 {you}랑이면 좋아~!'] },
    { k: 'weekend', soft: 1, when: function (w) { return w.dow === 0 || w.dow === 6; }, lines: ['주말이라 {you}랑 느긋하게 걸어서 좋았어~!', '주말 산책은 발걸음부터 달라~! 천천히 다 둘러봤어!',
        '주말엔 동네도 느긋해~! 친구들 냄새도 많더라!', '{you}가 안 바쁜 날이 제일 좋아~!'] },
    { k: 'cold', soft: 1, when: function (w) { return w.mo === 12 || w.mo <= 2; }, lines: ['귀가 시려도 밖은 밖이야~! 다녀오니까 집이 더 포근해!', '하얀 입김이 폴폴 났어~! 나 용 같았지?',
        '찬 바람 쐬고 와서 이불 속이 더 좋아졌어~!', '겨울 공기는 코가 뻥 뚫려~!', '나 털옷 입고 태어나서 다행이야~!'] },
    { k: 'hot', soft: 1, when: function (w) { return w.mo >= 6 && w.mo <= 8; }, lines: ['더운데도 나갔다구~! 그늘마다 쉬어 가는 거 최고야!', '풀숲이 제일 시원한 자리야~! 오늘 거기 다 알아 뒀어!',
        '다녀와서 마시는 물이 제일 시원해~!', '매미 소리 들었어~? 엄청 크더라!'] },
    { k: 'morning', soft: 1, when: function (w) { return w.h != null && w.h >= 5 && w.h < 10; }, lines: ['좋은 아침! 아침 바람에 귀가 펄럭펄럭했어~!', '아침 공기는 차갑고 새거야~! 하루가 반짝반짝 시작됐어!',
        '아침 이슬 냄새 맡아 봤어~? 상쾌해!', '오늘 하루 일등으로 시작했어~!'] },
    { k: 'evening', soft: 1, when: function (w) { return w.h != null && w.h >= 17 && w.h < 22; }, lines: ['저녁 냄새가 제일 진하다니까~! 퇴근한 친구들 소식 다 들었어!', '노을 진 하늘 봤어~? 나 오늘 그 밑에서 걸었다구!',
        '하루 끝에 {you}랑 걷는 게 제일 좋아~!', '저녁밥 냄새가 골목마다 달라~! 다 맡았어!'] },
    { k: 'night', soft: 1, when: night, lines: ['밤길은 조용해서 좋아~. 동네가 다 우리 거 같았어!', '가로등 밑 내 그림자가 엄청 길었어~! 나 키 큰 개 같았지?',
        '달이 우리 따라오는 거 봤어~?', '조용하니까 {you} 발소리가 잘 들렸어~!'] },
    { k: 'day', soft: 1, when: function (w) { return w.h != null && w.h >= 10 && w.h < 17; }, lines: ['햇빛 냄새 잔뜩 묻혀 왔어~! 킁킁 맡아 볼래?', '햇볕이 등을 따끈따끈 데워 줬어~!',
        '해가 높으니까 동네가 다 환했어~!', '햇볕 자리마다 잠깐씩 서 있었어~! 따뜻했어!'] },
    { k: 'any', soft: 1, when: function () { return true; }, lines: ['바깥 냄새 잔뜩 묻혀 왔어~! 킁킁 맡아 볼래?', '{you}랑 나가면 어디든 재밌어~!',
        '문밖은 언제 나가도 새로워~!', '다녀오니까 집이 더 좋아~!'] }   // 시각 모르는 산책(다녀와서 적음)
  ];
  // 12/22 가르시아 "강아지 말도 늘리기" — 자세히 적기에서 고른 있었던 일(did)에도 우리 개가 대답
  var DIDS = {
    new: ['처음 가 본 길이었어~! 냄새가 전부 새거였다구!', '새 길은 모퉁이마다 두근두근해~!', '그 길 또 가 보고 싶어~! 아직 못 맡은 게 있어!', '오늘 내 지도가 조금 더 커졌어~!'],
    friend: ['오늘 만난 친구, 냄새 좋더라~!', '친구랑 인사했어~! 꼬리로 말했어!', '아까 그 친구 또 만나고 싶어~!', '코 인사 한 번이면 벌써 친구야~!'],
    run: ['바람보다 빨랐지~? 나 봤지?', '귀가 뒤로 쫙 날렸어~! 신났어!', '심장이 콩콩콩! 달리는 거 최고야~!', '{you}도 꽤 빠르던데~? 놀랐어!'],
    slow: ['천천히 걸으니까 다 보였어~!', '내 걸음에 맞춰 줘서 고마워~!', '느릿느릿, 그게 내 속도야~! 좋았어!', '서두르지 않으니까 냄새도 더 진했어~!'],
    rest: ['잠깐 앉아서 바람 쐰 거 좋았어~!', '쉬는 동안 구경도 많이 했어~!', '{you} 옆에 앉아 있으니까 편했어~!', '쉬엄쉬엄 가니까 다리가 편했어~!']
  };
  // 12/22 걷지 않은 외출(안고 · 개모차 — did carry|stroller) — 걸었다는 말 대신 늘 여기서
  var OUTS = {
    carry: ['{you} 품에서 보는 동네가 제일 좋아~!', '안겨서 맡는 바람 냄새도 최고야~!', '{you} 심장 소리 들으면서 바람 쐤어~. 포근했어!',
        '걷지 않아도 바깥은 다 느껴졌어~!', '{you} 팔이 내 전망대였어~! 다 보였어!', '안긴 채로 코만 킁킁했어~! 그것도 좋더라!'],
    stroller: ['개모차 타고 동네 한 바퀴~! 바람이 솔솔 불었어!', '앉아서 구경하는 것도 산책이야~! 다 봤어!', '{you}랑 개모차 산책~! 바람에 귀가 살랑살랑했어!',
        '내 자리에서 동네 구경 다 했어~!', '바퀴가 도르르, 나는 킁킁~! 편하고 좋았어!', '지나가는 친구들한테 앉아서 인사했어~!']
  };
  // 다 건너뛴 날(산책 끝 한 문장이 이미 다 말함) — 알아봐 주기(ACK)도 없으면 여기서
  var TOGETHER = ['오늘도 같이 걸어서 좋았어~!', '{you}랑 걸으면 시간이 금방 가~!', '{you} 옆에서 걷는 게 제일 좋아~!'];
  var ACK = [
    { k: 'wet', when: function (w) { return w.wx === 'rain' || w.wx === 'snow'; },
      lines: ['비 오는데 나가 준 거 다 알아~! {you} 최고야!'],
      boss: '우천 산책 결재 완료. 자네 오늘 고생했네.', chef: '궂은 날 장 보러 나가 주셨군요. 고마워요.' },
    { k: 'late', when: night,
      lines: ['{you}도 졸렸을 텐데 나가 줬구나~. 고마워!'],
      boss: '야근 산책 결재. 수고 많았네.', chef: '늦은 밤 출장 산책, 수고하셨어요.' },
    { k: 'early', when: function (w) { return w.h != null && w.h >= 5 && w.h < 7; },
      lines: ['{you}, 이렇게 일찍 일어나 준 거야~? 감동이야!'],
      boss: '새벽 출근 결재. 부지런하군.', chef: '새벽 시장 같은 산책이었어요. 고마워요.' },
    { k: 'hour', when: function (w) { return w.min >= 60; },
      lines: ['한 시간 넘게 같이 걸었어~! {you} 다리는 괜찮아?'],
      boss: '장시간 현장 시찰 결재. 자네 다리부터 챙기게.', chef: '오늘 코스 요리처럼 길었어요. 고생하셨어요.' },
    { k: 'brief', when: function (w) { return w.min < 10; },
      lines: ['바빴을 텐데 잠깐이라도 나가 줬잖아~. 그걸로 충분해!'],
      boss: '짧아도 결재는 결재. 다녀온 걸로 됐네.', chef: '간단한 한 접시도 요리죠. 고마워요.' }
  ];
  // 말하는 꼴 설정 — 이 휴대폰 walson_voice { c: 말버릇, you: 나를 부르는 말, 예전 sound 칸은 안 씀 }. 처음엔 멍·주인
  var SET_KEY = 'walson_voice';
  function settings() {
    var o = null; try { o = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); } catch (e) { o = null; }
    o = o && typeof o === 'object' ? o : {};
    return { c: typeof o.c === 'string' ? o.c.slice(0, 6) : '멍', mixC: typeof o.c !== 'string', you: typeof o.you === 'string' && o.you ? o.you.slice(0, 8) : '주인' };   // 12/21 가르시아 "너랑 대신 주인이랑" — 처음 부르는 말 너 → 주인
  }
  function setSettings(patch) {
    var o = settings(); for (var k in patch) o[k] = patch[k];
    try { localStorage.setItem(SET_KEY, JSON.stringify({ c: o.c, you: o.you })); } catch (e) { /* 이번만 */ }
  }
  function hasBatchim(w) { var c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
  function fill(s, set) { return s.replace(/~/g, set.c ? ', ' + set.c : '').replace(/\{you\}랑/g, set.you + (hasBatchim(set.you) ? '이랑' : '랑')).replace(/\{you\}가/g, set.you + (hasBatchim(set.you) ? '이' : '가')).replace(/\{you\}/g, set.you); }   // 주인이랑 · 너랑

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }

  // 산책 기록 → 말 재료
  function factsOf(walk) {
    var min = Math.max(0, Math.round(Number(walk.durationMin) || 0)), h = null;
    var t = walk.startedAt ? new Date(walk.startedAt) : walk.endedAt ? new Date(new Date(walk.endedAt).getTime() - min * 6e4) : null;
    if (t && !isNaN(t.getTime()) && walk.logged !== 'after') h = t.getHours();
    var sn = Number(walk.sniff) || 0, dd = walk.date ? new Date(walk.date + 'T12:00:00') : t;
    var mo = dd && !isNaN(dd.getTime()) ? dd.getMonth() + 1 : 0, dow = dd && !isNaN(dd.getTime()) ? dd.getDay() : -1;
    var feel = walk.feel === 'short' ? 'short' : walk.feel === 'enough' ? (sn >= 4 ? 'lots' : 'ok') : '';
    var poop = walk.poop == null || walk.poop === '' ? -1 : Number(walk.poop), did = Array.isArray(walk.did) ? walk.did : [];
    return { min: min, h: h, feel: feel, poop: isNaN(poop) ? -1 : poop, did: did, dn: dd && !isNaN(dd.getTime()) ? Math.round(dd.getTime() / 864e5) : 0, out: did.indexOf('carry') >= 0 ? 'carry' : did.indexOf('stroller') >= 0 ? 'stroller' : '', wx: walk.weather || '', salt: t ? t.getDate() * 13 + t.getMinutes() : 0, mo: mo, dow: dow };
  }
  function mix(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return n >>> 0; }   // 12/21 고르는 수를 고루 섞음(비슷한 산책끼리 한 말로 쏠리지 않게)
  function pick(list, w, i) { return list[mix(((w.h || 0) * 31 + w.min * 7 + w.salt) * 97 + i) % list.length]; }
  // 12/22 같은 갈래 안에서는 날마다 다음 말로 — 매일 같은 걸 골라도 가짓수만큼은 되풀이되지 않게(오후 산책은 반 바퀴 뒤 말)
  function turn(list, w, i) { return list[(w.dn + i * 5 + (w.h != null && w.h >= 14 ? Math.floor(list.length / 2) : 0)) % list.length]; }
  // skip — 건너뛸 말 갈래(12/21 산책 끝: 그날 한 문장이 이미 한 이야기는 우리 개가 또 하지 않게). 다 건너뛰면 마지막 한 줄
  function linesOf(walk, role, skip) {
    var w = factsOf(walk), t = null, a = null, i;
    var set = settings();
    if (set.mixC) set.c = pick(['멍', '왈', '월'], w, 23);   // 12/21 가르시아 "멍과 왈 월 이렇게 섞어 주자" — 산책마다 말버릇 하나(한 산책 안에선 같게)
    var tk = '';
    // 12/21 앞 갈래(냄새·비·눈·응가·긴·짧은·있었던 일)는 맞는 것 가운데 하나, 뒤 갈래(주말·계절·시간대)는 맞는 것 가운데 산책마다 하나(겨울 내내 같은 말만 나오지 않게)
    var soft = [];
    if (w.out) { t = fill(turn(OUTS[w.out], w, 41), set); tk = 'out'; }
    else {
    var hard = [];   // 고른 것·날씨처럼 오늘 일어난 일 — 여럿이면 산책마다 하나에 대답(12/22, 전엔 늘 맨 앞 것만)
    for (i = 0; i < TRANSLATE.length; i++) {
      var r = TRANSLATE[i]; if ((skip && skip.indexOf(r.k) >= 0) || !r.when(w)) continue;
      if (r.soft) { if (r.k !== 'any' || !soft.length) soft.push(i); continue; }
      hard.push([r.k, r.lines, i]);
    }
    w.did.forEach(function (k, j) { if (DIDS[k] && !(skip && skip.indexOf(k) >= 0)) hard.push([k, DIDS[k], 50 + j]); });
    if (hard.length) { var hi = hard[mix(w.dn * 7919 + w.min * 131 + (w.h || 0) * 17) % hard.length]; t = fill(turn(hi[1], w, hi[2]), set); tk = hi[0]; }
    }
    if (!t && soft.length) { var si = soft[mix(w.salt * 7919 + w.min * 131 + (w.h || 0) * 17 + 5) % soft.length]; t = fill(turn(TRANSLATE[si].lines, w, si), set); tk = TRANSLATE[si].k; }
    for (i = 0; i < ACK.length; i++) if (!(w.out && ACK[i].k === 'hour') && ACK[i].when(w)) { a = (role && ACK[i][role]) || fill(pick(ACK[i].lines, w, i + 9), set); break; }
    if (!t && skip && !a) t = fill(pick(TOGETHER, w, 3), set);   // 알아봐 주기가 있으면 그 말(say 없음 → ack)
    // 12/14 가르시아 "산책 끝 한마디 창" — 첫 말이 응가 말이면 응가 자세, 실컷 킁킁이면 놀자 자세(몸 자세 판 — 없는 그림이면 예전 얼굴)
    var face = tk === 'poop' ? 'poop' : tk === 'lots' || tk === 'run' || tk === 'friend' ? 'play' : a ? 'proud' : (w.feel === 'lots' || w.poop >= 1) ? 'happy' : (w.min >= 40 || night(w)) ? 'tired' : 'sit';
    return { say: t, ack: a, face: face };
  }

  // 누가 말하나 — 이 산책에 대표 강아지가 갔으면 대표, 아니면 같이 간 첫 아이(12/03 여러 마리)
  // pic(face) → { src, px, hi } — hi는 얼굴을 당겨도 버티는 큰 그림(사진 캐릭터 원본·카툰 견종), 없으면 src 그대로
  var MOTION_FACE = { happy: 'happy', proud: 'happy', tired: 'sleep', sit: 'sit1', poop: 'poop', play: 'happy' };
  // 새 동작 판(③ 6판 — 잠·엎드리기·놀자 / 서기·킁킁·응가 / 조르기·으르렁·배): 자리 이름이 달라 sit1 = 잠 · happy = 조르기. 앉은 얼굴은 캐릭터 그림 그대로(12/08)
  var MOTION_FACE_NEW = { happy: 'happy', proud: 'happy', tired: 'sit1', sit: '', poop: 'poop', play: 'sleep' };   // 새 판 'sleep' 자리 = 놀자
  // 견종 카툰 몸 자세 판(icons/soft/<견종>/pose9) — 얼굴마다 컷, 못 받으면 앉은 그림(src)으로
  var POSE_FACE = { poop: 'poop', play: 'bow', happy: 'beg', proud: 'beg', tired: 'lie' };
  function breedPic(d, AZ, face) {
    var o = { src: AZ.dogSrc(d), px: false }, c = POSE_FACE[face];
    if (c) o.hi = 'icons/soft/' + (AZ.liveDog ? AZ.liveDog(d) : d) + '/pose9/' + c + '.webp?v=' + (AZ.DEX_V || 1);
    return o;
  }   // 12/11 견종은 늘 카툰 앉은 그림(도트 없앰 — 도트만 있던 강아지는 원래 견종)
  function speaker(walk) {
    var p = (window.WalsonStore && WalsonStore.profile && WalsonStore.profile()) || {};
    var AZ = window.WalsonAzit, st = null;
    try { st = AZ && AZ.loadState ? AZ.loadState() : null; } catch (e) { st = null; }
    var dogs = Array.isArray(walk.dogs) && walk.dogs.length ? walk.dogs : ['main'];
    if (dogs.indexOf('main') < 0) {
      var id = dogs[0], o = (Array.isArray(p.others) ? p.others : []).filter(function (x) { return x && x.id === id; })[0];
      var kid = st && st.kids ? st.kids[id] : null;
      return { name: (o && o.name) || '', role: '', size: o && o.size, pic: function (face) {
        if (kid && kid.png) return { src: kid.png, px: !kid.art };
        if (kid && kid.dog && AZ) return breedPic(kid.dog, AZ, face);
        return null;
      } };
    }
    var role = '';
    try { role = window.WalsonAzitRole ? WalsonAzitRole.kind() : ((json('walson_azit_role') || {}).kind || ''); } catch (e) { role = ''; }
    if (!(window.WalsonDrawer && WalsonDrawer.on())) role = '';   // 12/09 역할은 서랍 — 서랍 보기가 아니면 그냥 우리 개 말투·그림
    return { name: p.name || '', role: role, size: p.size, pic: function (face) {
      if (st && st.dogPhoto && st.photoDog) {
        var art = json('walson_dog_art'), m = json('walson_dog_motion');
        var mf = m && m.h && (m.h.walk1 || 1) > 1.3 ? MOTION_FACE_NEW[face] : MOTION_FACE[face];   // azit.html motionSync와 같은 가림
        if (art && m && m.cuts && m.art === art.at && mf && m.cuts[mf]) return { src: m.cuts[mf], px: false };
        var of = json('walson_dog_outfit'), o = role && of && of[role];
        if (o && o.px && !o.off) return { src: o.px, px: false, hi: o.hi };
        return { src: st.photoDog.png, px: !st.photoDog.art, hi: st.photoDog.art && art && art.png };
      }
      var d = AZ && AZ.myDog ? AZ.myDog(st) : st && st.dog;
      if (!d || !AZ) return null;
      return breedPic(d, AZ, face);
    } };
  }

  // 멍카페 시작 연출과 같은 꼴(12/10 가르시아 "산책 끝나고 강아지가 멘트 치는 거, 멍카페에 있는 강아지가 멘트하는 거랑 같은 효과로"):
  // 화면을 어둡게 덮고 가운데 네모 창이 톡 → 창 안에서 우리 개 얼굴을 당겨 보이며 콩콩 · 왼쪽 위 이름 카드 · 아래 말풍선에 한 글자씩
  // → 다 말하면 몸 전체로 줌아웃 → 창이 오므라들며 닫힘. 창 그리기·당김 한도는 cafe-intro.js와 같은 규칙(원본 한 점이 CSS 1.3픽셀까지).
  // 카운터·잔·3·2·1·소리는 없다(소리는 12/07 "보이스는 다 빼" 그대로).
  var CSS = '.wv{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;' +
    'background:rgba(20,16,12,0);transition:background .45s;touch-action:manipulation}' +
    '.wv.in{background:rgba(20,16,12,.42)}.wv.out{background:rgba(20,16,12,0)}' +
    '.wv-win{position:relative;width:min(78vw,300px,74vh);aspect-ratio:1;border-radius:22px;overflow:hidden;background:#f6e9d6;border:4px solid #fff7ea;box-shadow:0 14px 40px rgba(0,0,0,.35);' +
    'transform:scale(.6);opacity:0;transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .3s}' +
    '.wv.in .wv-win{transform:scale(1);opacity:1}' +
    '.wv.out .wv-win{transform:scale(.35) translateY(30%);opacity:0;transition:transform .45s ease-in,opacity .4s ease-in}' +
    '.wv-win canvas{display:block;width:100%;height:100%}' +
    '.wv-tag{position:absolute;left:10px;top:10px;padding:6px 12px 7px 10px;border-radius:10px;background:#fff7ea;border:2px solid #c98b55;box-shadow:0 2px 0 #a8693a;white-space:nowrap;text-align:left;' +
    'font:900 16px/1.1 Pretendard,system-ui,sans-serif;color:#5a3a22;transform:rotate(-3deg)}' +
    '.wv-tag small{display:block;font:800 12px/1.2 Pretendard,system-ui,sans-serif;color:#a8693a;letter-spacing:.06em}' +
    '.wv-say{position:absolute;left:12px;right:12px;bottom:12px;padding:10px 12px;border-radius:14px;background:#fff;color:#3a2a1e;font:800 16px/1.35 Pretendard,system-ui,sans-serif;text-align:center;word-break:keep-all;' +
    'box-shadow:0 3px 10px rgba(0,0,0,.18);transform:scale(.85);opacity:0;transition:transform .18s,opacity .18s}' +
    '.wv-say.on{transform:scale(1);opacity:1}' +
    '.wv-say::after{content:"";position:absolute;left:50%;top:-9px;margin-left:-8px;border:8px solid transparent;border-top:0;border-bottom-color:#fff}' +
    '.wv-more{position:absolute;right:9px;bottom:3px;font-size:12px;color:#c9a46a;opacity:0}' +
    '.wv.wait .wv-more{opacity:1;animation:wv-blink .9s steps(2) infinite}' +
    '@keyframes wv-blink{50%{opacity:.2}}' +
    '@media (prefers-reduced-motion: reduce){.wv-win,.wv.in .wv-win,.wv.out .wv-win{transition:opacity .3s;transform:none}.wv.wait .wv-more{animation:none}}';

  function load(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); im.onload = function () { ok(im.naturalWidth ? im : null); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  // 얼굴 자리(그림 안 비율) — dog-anchor.js가 있으면 재고, 없으면 치비 어림
  function headOf(im) {
    var a = null;
    try { a = window.WalsonAnchor && WalsonAnchor.measure ? WalsonAnchor.measure(im) : null; } catch (e) { a = null; }
    return a && a.hw ? a : { hx: 0.5, hy: 0.04, hw: 0.7 };
  }

  // 보이기 — 말을 한 줄씩(누르면 다 찍힘 → 다음 줄, 가만히 두면 2초쯤 뒤 다음), 다 말하면 줌아웃 → 닫고 done(). 말할 게 없거나 그림이 없으면 바로 done()
  function show(walk, done) {
    var fin = false, started = false;
    function bail() { if (fin) return; fin = true; if (done) done(); }
    try {
      var sp = speaker(walk), v = linesOf(walk, sp.role === 'boss' || sp.role === 'chef' ? sp.role : ''), pic = sp.pic(v.face);
      if (!v.say || !pic) { bail(); return; }
      // 그림을 기다리는 건 잠깐만 — 1.5초 넘게 못 받으면 건너뜀(하늘로 가는 길을 막지 않게)
      var guard = setTimeout(bail, 1500);
      load(pic.hi || pic.src).then(function (im) {
        if (!im && pic.hi) return load(pic.src).then(function (im2) { return { im: im2, px: pic.px }; });
        return { im: im, px: pic.hi ? false : pic.px };
      }).then(function (r) {
        if (r.im || !pic.alt) return r;
        return load(pic.alt).then(function (im3) { return { im: im3, px: true }; });   // 카툰 그림이 없는 견종 — 도트로
      }).then(function (r) {
        clearTimeout(guard);
        if (fin) return;
        if (!r.im) { bail(); return; }
        started = true;
        sp.body = v.face === 'poop' || v.face === 'play';   // 자세가 보여야 하는 컷은 얼굴 당김 없이 몸 전체로(12/14)
        play(r.im, r.px, sp, [v.say].concat(v.ack ? [v.ack] : []), function () { bail(); });
      }, function () { clearTimeout(guard); bail(); });
    } catch (e) { if (!started) bail(); }
  }

  function play(im, px, sp, queue, done) {
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.getElementById('wv-css')) { var s = document.createElement('style'); s.id = 'wv-css'; s.textContent = CSS; document.head.appendChild(s); }
    var root = document.createElement('div'), timers = [], typer = null, raf = 0, phase = 'talk', outAt = 0, gone = false;
    root.className = 'wv'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', (sp.name || '우리 개') + '의 한마디');
    root.innerHTML = '<div class="wv-win"><canvas></canvas><div class="wv-tag"><small>오늘 산책 다녀온</small></div><div class="wv-say" aria-live="polite"><span class="wv-txt"></span><span class="wv-more">▾</span></div></div>';
    root.querySelector('.wv-tag').appendChild(document.createTextNode(sp.name || '우리 개'));
    var win = root.querySelector('.wv-win'), cv = root.querySelector('canvas'), say = root.querySelector('.wv-say'), txt = root.querySelector('.wv-txt');
    document.body.appendChild(root);
    var later = function (ms, f) { timers.push(setTimeout(f, ms)); };
    function end() {
      if (gone) return; gone = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); clearTimeout(typer);
      if (root.parentNode) root.parentNode.removeChild(root); done();
    }

    // 카메라 — cafe-intro.js와 같은 셈: 얼굴을 원본이 버티는 만큼(CSS 1.3픽셀)만 당기고, 몸 전체보다 1.25배가 안 되면 처음부터 몸 전체로
    var S = Math.min(window.devicePixelRatio || 1, 3), size = win.getBoundingClientRect().width || 280, W0 = cv.width = cv.height = Math.round(size * S);
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, hd = headOf(im);
    var hx = hd.hx * w, hw = hd.hw * w, chin = hd.ny != null ? hd.ny * h : hd.hy * h + Math.min(h * 0.55, hw * 0.92);
    var fx = hd.fx != null ? hd.fx * w : hx, fy = (hd.hy * h + chin + hw * 0.3) / 2, fs = Math.max(hw * 1.35, chin + hw * 0.4 - hd.hy * h);
    var zOut = W0 * 0.84 / Math.max(w, h), zIn = Math.min(W0 / fs, 1.3 * S), zoomOn = zIn >= zOut * 1.25;
    if (sp.body) zoomOn = false;
    if (!zoomOn) zIn = zOut;
    var g = cv.getContext('2d'), t0 = performance.now(), ZOOM = 600;
    function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function draw(now) {
      var t = now - t0, W = cv.width, e = phase === 'talk' ? 0 : ease((now - outAt) / ZOOM);
      var cx0 = zoomOn ? fx : w / 2, cy0 = zoomOn ? fy : h / 2;
      var z = zIn + (zOut - zIn) * e, cx = cx0 + (w / 2 - cx0) * e, cy = cy0 + (h / 2 - cy0) * e;
      var talking = phase === 'talk' && root.classList.contains('talking') && !calm;
      var bob = talking ? Math.sin(t / 110) * W * 0.008 : 0, rot = talking ? Math.sin(t / 170) * 0.025 : 0;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#f6e9d6'; g.fillRect(0, 0, W, W);
      g.fillStyle = '#efdcc2'; for (var k = 0; k < 6; k++) g.fillRect(0, W * (0.62 + k * 0.08), W, W * 0.04);   // 바닥 줄
      g.save(); g.translate(W / 2, W * (zoomOn ? 0.44 + 0.04 * e : 0.47) + bob); g.rotate(rot); g.scale(z, z); g.translate(-cx, -cy);
      g.imageSmoothingEnabled = !px; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
      g.restore();
      if (!gone) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    var cur = '', pos = 0;
    function paint() {   // 남은 글자는 숨겨 둬 말풍선 크기는 처음부터 그대로(cafe-intro.js typeIn과 같게)
      var ch = Array.from(cur);
      txt.innerHTML = esc(ch.slice(0, pos).join('')) + '<span style="visibility:hidden">' + esc(ch.slice(pos).join('')) + '</span>';
    }
    function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function waitNext() {
      root.classList.remove('talking'); root.classList.add('wait');
      later(Math.max(1800, Array.from(cur).length * 40), next);
    }
    function type() {
      var ch = Array.from(cur);
      if (pos >= ch.length) { typer = null; waitNext(); return; }
      var c = ch[pos++]; paint();
      typer = setTimeout(type, /[.!?]/.test(c) ? 260 : c === ',' ? 140 : c === ' ' ? 30 : 48);
    }
    function next() {
      timers.forEach(clearTimeout); timers = []; clearTimeout(typer); typer = null;
      if (!queue.length) { close(); return; }
      cur = queue.shift(); pos = 0;
      root.classList.remove('wait'); say.setAttribute('aria-label', cur);
      say.classList.remove('on');
      later(calm ? 0 : 60, function () {
        say.classList.add('on');
        if (calm) { pos = Array.from(cur).length; paint(); waitNext(); return; }
        paint(); root.classList.add('talking'); typer = setTimeout(type, 120);
      });
    }
    function close() {   // 몸 전체로 줌아웃 → 창이 오므라들며 닫힘
      if (phase !== 'talk') return; phase = 'zoom'; outAt = performance.now();
      root.classList.remove('talking', 'wait'); say.classList.remove('on');
      later(calm ? 0 : ZOOM + 170, function () { root.classList.remove('in'); root.classList.add('out'); later(calm ? 300 : 450, end); });
    }
    root.addEventListener('click', function () {
      if (phase !== 'talk') return;
      if (root.classList.contains('talking')) {   // 찍는 중 누르면 한 번에
        clearTimeout(typer); typer = null; pos = Array.from(cur).length; paint(); waitNext(); return;
      }
      if (say.classList.contains('on')) next();
    });
    requestAnimationFrame(function () { root.classList.add('in'); });
    later(calm ? 0 : 380, next);
  }

  window.WalsonVoice = { show: show, lines: linesOf, settings: settings, setSettings: setSettings };
})();
