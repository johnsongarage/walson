// 우리 개 역할 그림(2026-11-30) — 역할·말풍선 말·그림 짜기를 한 곳에. 전역 window.WalsonRoleCard.
// 쓰는 곳: [아지트] 우리 개 역할 사진(role-photo.html) · 수트 짤 현장 시험(suit-sian.html) · 효도 카드(hyodo.html — 11/30 5060 입구).
// 역할(가르시아 "개재벌 개탐정 개쉐프 개디제이 개머스크 개우주견 개킹 개의사 개히어로 개대리 개해적 같은 캐릭터를 우리 집 개한테 부여하는 거야.
//   그리고 주인을 걱정한다거나 주인 위에 있는 거야"): 이름은 서버 함수 SCENES(supabase/functions/dog-sheet/index.ts)와 같다.
//   개머스크는 실존 인물이라 개로켓사장(로켓 회사 대표). 옷은 흔한 모양만, 적십자 표시 X — 서버 글에서.
// 말풍선 세 갈래: 위(주인 위에 있는 개) · 걱정(주인을 걱정하는 개) · 츤데레(둘 다). 우리 개 목소리(개대리만 존댓말 — 그게 웃음), 보호자는 '집사'.
//   산책을 안 한 날을 탓하는 말은 넣지 않는다(잔소리는 역할극 안에서만).
// 그림: 장면(정사각형)에 말풍선·제목·왈슨 두 줄(site-config brand — 홍보물 규칙)을 얹는다. 그림 속 QR·링크 없음.
//   두 모양 — 카톡용 4:5(1080×1350) · 스토리 9:16(1080×1920). 저장 그림 색은 화면 색과 상관없이 크림·젤리 핑크·딥 차콜.
//
// WalsonRoleCard.compose(card, kind, fmt, { name, forView, idle }) → 캔버스(card.big[fmt]에 그려 둔다)
//   card = { img, busy, t0, err, fl, li, custom, tx, ty, big: {} } — newCard()로 만든다
(function () {
  if (window.WalsonRoleCard) return;
  var CFG = window.WALSON_CONFIG || {};
  var BRAND = CFG.brand || { name: 'WALSON', tagline: '당신과 강아지의 유의미한 산책' };
  var CREAM = '#fffdfd', PINK = '#ff5c9d', INK = '#121215', INK2 = '#5c5560';

  // 말 갈래 이름(12/1 가르시아 "역할 사진 말 갈래도 근엄개·걱정말개·츤데레개로" — [아지트] 성격 이름과 같게). 저장 값 up·care·tsun은 그대로
  var FLAVORS = [['up', '근엄개'], ['care', '걱정말개'], ['tsun', '츤데레개']];
  function flavorName(v) { for (var i = 0; i < FLAVORS.length; i++) if (FLAVORS[i][0] === v) return FLAVORS[i][1]; return v === 'own' ? '직접 쓴 말' : ''; }
  var KINDS = {
    boss: { label: '개사장님', title: function (n) { return n ? n + ' 사장님' : '개사장님'; }, lines: {
      up: ['오늘 산책 결재 올려!', '간식 예산 두 배로 해.'],
      care: ['오늘도 고생 많았어. 칼퇴해.', '직원 건강이 회사 자산이야.'],
      tsun: ['야근 금지다. …걱정돼서 아니고.', '보너스는 산책이다. 같이 가.'] } },
    chaebol: { label: '개재벌', title: function (n) { return n ? n + ' 회장님' : '개재벌'; }, lines: {
      up: ['이 산책로, 오늘부로 내 거다.', '금수저? 난 금뼈다귀 물고 태어났다.'],
      care: ['집사, 넌 내 유일한 상속자야.', '돈보다 건강이야. 일찍 자.'],
      tsun: ['이 간식 받고 산책 가.', '이 공원 통째로 샀다. …너 뛰라고.'] } },
    detective: { label: '개탐정', title: function (n) { return n ? '탐정 ' + n : '개탐정'; }, lines: {
      up: ['범인은 간식 서랍을 연 너야.', '냄새가 수상해. 3분만 조사하지.'],
      care: ['오늘 표정이 어둡던데. 무슨 일이야?', '네 걱정은 내가 다 찾아낼게.'],
      tsun: ['수상해. 요즘 왜 이렇게 피곤해 보여?', '사건 조사 중. …네 기분 말이야.'] } },
    chef: { label: '개요리사', title: function (n) { return n ? n + ' 셰프' : '개요리사'; }, lines: {
      up: ['오늘 메뉴는 내가 정한다. 닭가슴살.', '간 보기는 셰프 특권이다.'],
      care: ['밥은 먹고 다니는 거지?', '따뜻한 거 먹고 푹 쉬어.'],
      tsun: ['메뉴는 내 맘. 대신 너 먼저 먹어.', '맛없으면 남겨. …다 먹었네?'] } },
    barista: { label: '개바리스타', title: function (n) { return n ? '바리스타 ' + n : '개바리스타'; }, lines: {
      up: ['오늘의 한 잔은 내가 정한다.', '줄 서. 단골부터 내려 준다.'],
      care: ['커피 말고 물도 마셔.', '오늘은 따뜻한 걸로 줄게.'],
      tsun: ['네 자리 비워 놨다. …우연히.', '샷 하나 더 넣었다. 서비스 아니다.'] } },
    housewife: { label: '개주부', title: function (n) { return n ? '살림왕 ' + n : '개주부'; }, lines: {
      up: ['집안일은 내가 한다. 너는 발 들어.', '오늘 이불 빨래 결재 났다.'],
      care: ['수건 새로 걸어 놨어. 푹 쉬어.', '집 걱정은 말고 너부터 챙겨.'],
      tsun: ['바닥 닦아 놨다. …미끄러지지 마.', '양말 짝 맞춰 놨다. 우연히.'] } },
    dj: { label: '개디제이', title: function (n) { return n ? 'DJ ' + n : '개디제이'; }, lines: {
      up: ['집사, 볼륨 올려. 산책 BGM 간다.', '오늘 플레이리스트는 내가 짠다.'],
      care: ['기분 꿀꿀한 날엔 이 노래야.', '오늘도 수고했어. 한 곡 틀어 줄게.'],
      tsun: ['볼륨 올려. 오늘 너 기분 살린다.', '신청곡 받는다. 너한테만.'] } },
    rocket: { label: '개로켓사장', title: function (n) { return n ? '로켓 회사 ' + n + ' 대표' : '개로켓사장'; }, lines: {
      up: ['다음 산책은 화성에서 한다.', '로켓 연료는 간식이다. 채워 둬.'],
      care: ['지구에 너 두고는 못 가.', '어디를 가도 너부터 태울게.'],
      tsun: ['화성 이사 확정. 너도 태워 간다.', '자리 하나 남았다. …네 자리야.'] } },
    astro: { label: '개우주견', title: function (n) { return n ? '우주견 ' + n : '개우주견'; }, lines: {
      up: ['지구는 내가 지킨다. 집사는 간식만.', '우주 순찰 출발! 문 열어.'],
      care: ['밤길 무서우면 불러. 바로 착륙할게.', '우주 어디서든 너부터 찾을게.'],
      tsun: ['순찰 끝. 지구에선 너만 지킨다.', '외계인보다 네가 더 신경 쓰여.'] } },
    king: { label: '개킹', title: function (n) { return n ? n + ' 대왕' : '개킹'; }, lines: {
      up: ['짐의 산책 시간이다. 채비하라.', '간식을 진상하라.'],
      care: ['백성이 배고프면 짐도 슬프다.', '오늘은 짐이 너를 지키겠다.'],
      tsun: ['짐이 명한다. 오늘은 푹 쉬어라.', '어명이다. 아프지 마라.'] } },
    doctor: { label: '개의사', title: function (n) { return n ? n + ' 원장님' : '개의사'; }, lines: {
      up: ['의사 말 들어. 간식 처방 두 배.', '진료 끝. 다음 환자 집사.'],
      care: ['요즘 피곤해 보여. 같이 쉬자.', '물 많이 마시고 일찍 자.'],
      tsun: ['진료비는 간식. 처방은 일찍 자기.', '아프면 나한테 먼저 말해. 원장 명령.'] } },
    hero: { label: '개히어로', title: function (n) { return n ? '히어로 ' + n : '개히어로'; }, lines: {
      up: ['도시는 내가 지킨다. 집사는 줄만 잡아.', '출동이다! 간식 챙겨.'],
      care: ['무서운 일 있으면 불러. 날아갈게.', '오늘 힘들었지? 내가 지켜 줄게.'],
      tsun: ['세상은 내일 구한다. 오늘은 너 먼저.', '히어로는 바빠. …근데 너는 예외.'] } },
    daeri: { label: '개대리', title: function (n) { return n ? n + ' 대리' : '개대리'; }, lines: {
      up: ['부장님, 간식 결재 부탁드립니다.', '오늘 산책 회의는 제가 주관합니다.'],
      care: ['오늘도 고생하셨습니다, 집사님.', '퇴근 산책 같이 가실래요?'],
      tsun: ['부장님, 오늘 야근 결재 반려입니다.', '보고 끝. 이제 쉬세요. 제 지시입니다.'] } },
    pirate: { label: '개해적', title: function (n) { return n ? '해적 선장 ' + n : '개해적'; }, lines: {
      up: ['이 소파는 이제 내 배다.', '집사, 갑판 청소해!'],
      care: ['폭풍이 와도 너는 내가 지킨다.', '보물보다 네가 먼저야.'],
      tsun: ['이 집 보물은 내 거다. 너 말이야.', '배에서 내리지 마. …위험하니까.'] } },
    copter: { label: '꼬리콥터', title: function (n) { return '꼬리콥터 ' + (n || '출동'); }, lines: {
      up: ['꼬리콥터 출동! 집사는 걸어와.', '산책로까지 3초 컷!'],
      care: ['늦으면 데리러 날아갈게.', '높이 날아도 너부터 보여.'],
      tsun: ['먼저 간다. …안 오면 다시 올게.', '착륙은 네 옆에만 한다.'] } },
    cute: { label: '그냥 귀엽게', title: function (n) { return n || '우리 개'; }, lines: {
      up: ['나 오늘 좀 예쁘지?', '간식은 언제 나와?'],
      care: ['오늘도 산책 고마워!', '오늘 하루 어땠어?'],
      tsun: ['산책 가자. 네가 가고 싶어 하니까.', '쓰다듬어도 돼. 오늘만.'] } },
    // 효도 재롱(11/30 가르시아 "5060 어머니에게 재롱 떠는 형태 — 김치를 만들어 오는 강아지, 청국장 끓여 오는 강아지" → "만들어 줘") — hyodo.html.
    //   말은 갈래(위·걱정·츤데레) 대신 받는 사람마다(mom 엄마 · grandma 할머니 — 카드의 fl 칸에 넣는다), 글씨는 크게(big).
    //   음식은 엄마 몫 — 강아지가 먹는 말은 넣지 않는다(CLAUDE.md). 공유 글의 링크는 page(hyodo.html)로 — 받은 사람이 바로 "우리 개도 해 보기".
    hyo_kimjang: { label: '김장 해 오기', page: 'hyodo.html', big: true, title: function (n) { return ga(n) + ' 김장했어요'; }, lines: {
      mom: ['엄마, 이번 김장은 내가 할게', '엄마는 쉬어. 배추는 내가 버무릴게'],
      grandma: ['할머니, 김장 도와드리러 왔어요', '할머니, 올해 김장은 제가 할게요'] } },
    hyo_soup: { label: '청국장 끓여 오기', page: 'hyodo.html', big: true, title: function (n) { return ga(n) + ' 청국장 끓였어요'; }, lines: {
      mom: ['엄마, 청국장 끓여 왔어', '엄마, 밥 먹을 시간이야'],
      grandma: ['할머니, 청국장 끓여 왔어요', '할머니, 진지 드세요'] } },
    hyo_anma: { label: '어깨 주물러 드리기', page: 'hyodo.html', big: true, title: function (n) { return ga(n) + ' 안마해 드려요'; }, lines: {
      mom: ['엄마, 여기 앉아. 어깨 주물러 줄게', '오늘 많이 힘들었지? 시원하게 해 줄게'],
      grandma: ['할머니, 어깨 주물러 드릴게요', '할머니, 시원하세요?'] } }
  };
  // "콩이가" · "별이가"(받침이 있으면 이가) · 이름이 없으면 "우리 강아지가"
  function ga(n) {
    n = String(n || '').trim(); if (!n) return '우리 강아지가';
    var c = n.charCodeAt(n.length - 1) - 0xAC00;
    return n + (c >= 0 && c < 11172 && c % 28 ? '이가' : '가');
  }
  var HYODO = ['hyo_kimjang', 'hyo_soup', 'hyo_anma'];
  var TO = [['mom', '엄마'], ['grandma', '할머니']];
  var ROLES = ['boss', 'chaebol', 'detective', 'chef', 'barista', 'housewife', 'dj', 'rocket', 'astro', 'king', 'doctor', 'hero', 'daeri', 'pirate'];
  var EXTRAS = ['copter', 'cute'];
  var ALL = ROLES.concat(EXTRAS);
  function label(k) { return KINDS[k] ? KINDS[k].label : k; }

  // 서버가 옛 판일 때 Gemini 앱에 붙여 넣을 글(수트 시험) — 서버(supabase/functions/dog-sheet/index.ts SCENE_COMMON·SCENES)와 같은 글. 고칠 땐 둘 다.
  var WEAR = "(the clothes fit a dog's body; the head, face and ears stay the real dog)";
  var SCENE_EN = {
    boss: 'Scene - THE BOSS: the dog is the boss of a small company. It wears a neat dark navy business suit jacket over a white shirt with a red necktie ' + WEAR + '. It sits upright behind a wooden office desk, front paws resting on the desk next to a few blank papers and a coffee mug. Keep the front center of the desk plain and clear - a name plate will be added there later, so do not draw one. A confident, slightly grumpy boss face with one eyebrow raised, looking straight at the viewer. Behind it: a plain office wall, a window and a small plant.',
    chaebol: "Scene - THE CHAIRMAN: the dog is the chairman of a super-rich family business group. It wears a deep burgundy silk dressing robe and a thick gold chain necklace " + WEAR + ", and holds a small shiny gold spoon in its mouth. It sits upright behind a glossy black marble desk with a few gold bars and a golden dog bone on top. Keep the front center of the desk plain and clear - a name plate will be added there later, so do not draw one. No money bills or envelopes. A proud, smug face with the chin up and half-closed eyes, looking at the viewer. Behind it: a penthouse office with tall glass windows showing a city skyline at night with tiny lights.",
    detective: 'Scene - THE DETECTIVE: the dog is a classic detective in a beige trench coat and a brown detective hat ' + WEAR + '. One front paw holds a big magnifying glass near its face, one eye looking bigger through the lens. A curious, suspicious face looking at the viewer. Behind it: a plain wall with a cork board holding a few blank notes and red strings, and a desk lamp.',
    chef: "Scene - THE CHEF: the dog is a head chef in a white chef's jacket and a tall white chef's hat " + WEAR + '. It stands behind a kitchen counter, one front paw holding a wooden spoon, next to a small steaming pot and a plate with a neat little meal. A proud, caring face looking at the viewer. Behind it: a plain kitchen wall with a few hanging pans.',
    barista: 'Scene - THE BARISTA: the dog is a cafe barista in a dark brown barista apron over a light striped shirt and a small brown flat cap ' + WEAR + '. It stands behind a small wooden cafe counter next to a shiny espresso machine, one front paw holding a white cup of latte with a little paw-shaped latte art on top. A warm, proud face looking at the viewer. Behind it: a plain cafe wall with a shelf of a few jars of coffee beans (no labels).',
    housewife: 'Scene - THE HOMEMAKER: the dog is a cheerful homemaker in a pink-and-white checkered apron, a red polka-dot headscarf tied in a bow on top of the head, and yellow rubber gloves on the front paws ' + WEAR + '. It stands in a tidy, sunny living room next to a small woven laundry basket with neatly folded towels, one gloved front paw proudly holding up a fluffy folded towel toward the viewer. A small upright vacuum cleaner stands nearby. A proud, caring face looking at the viewer. Behind it: a plain living-room wall and a window with soft sunlight. No food anywhere.',
    dj: 'Scene - THE DJ: the dog is a club DJ wearing big headphones over its ears and a cap turned backward ' + WEAR + '. One front paw spins a record on a DJ booth with two turntables and a small mixer. An excited face with the mouth open, looking at the viewer. Behind it: a plain dark wall with soft colorful party light dots.',
    rocket: 'Scene - THE ROCKET COMPANY CEO: the dog is the boss of a space rocket company, wearing a smart dark jacket with a small blank name badge ' + WEAR + '. It stands proudly in front of a big white rocket on a launch pad, one front paw pointing up at the sky. A confident, dreamy face looking at the viewer. Behind it: a pale sky with a small faint red planet.',
    astro: 'Scene - THE SPACE DOG: the dog wears a white spacesuit and a round clear helmet ' + WEAR + '; its face is clearly visible through the glass. It floats in space next to a small round spaceship window, little stars around and the blue Earth small in a lower corner. A brave, happy face looking at the viewer. The top of the picture is plain dark space.',
    king: 'Scene - THE KING: the dog wears a small golden crown and a red royal cape with white fur trim ' + WEAR + '. It sits on a big royal throne with red cushions, one front paw holding a short golden scepter topped with a little bone shape. A regal, proud face looking at the viewer. Behind it: a plain castle wall with a plain red banner (no symbols).',
    doctor: "Scene - THE DOCTOR: the dog wears a white doctor's coat with a stethoscope around its neck " + WEAR + '. It sits behind a clinic desk with a small medicine box (no red cross symbol), one front paw raised as if saying "take care". A kind, caring face looking at the viewer. Behind it: a plain clinic wall, a small plant and a window.',
    hero: 'Scene - THE HERO: the dog is a superhero with a flowing red cape and a simple dark eye mask ' + WEAR + ' - no logos and no emblem on the chest. It stands heroically on a rooftop with a city skyline far below, chest out, cape blowing in the wind. A brave, kind face looking at the viewer. Behind it: a plain evening sky.',
    daeri: 'Scene - THE OFFICE WORKER: the dog is a hard-working junior office worker in a white shirt, a slightly crooked necktie and an ID badge on a lanyard (blank badge) ' + WEAR + '. It sits at a small cubicle desk with a laptop (blank screen), a stack of blank papers and a coffee mug. A polite, slightly tired face with a small earnest smile, looking at the viewer. Behind it: a plain cubicle wall with a blank sticky note.',
    pirate: "Scene - THE PIRATE CAPTAIN: the dog wears a black pirate captain's hat and a black eye patch over one eye " + WEAR + '. It stands on the deck of a small wooden ship next to the steering wheel, one front paw on a small open treasure chest full of gold coins. A bold, playful grin looking at the viewer. Behind it: a plain blue sky and a strip of sea.',
    copter: 'Scene - TAIL-COPTER: the dog flies through a bright blue sky above a green park. Its tail spins above its back like a helicopter rotor - draw the tail as a fast blurred circle with a few short curved spin marks around it (spin marks only around the tail). Ears flap in the wind, legs dangle, a big happy excited face with the mouth open. A few small fluffy clouds; tiny trees and a path far below.',
    cute: 'Scene - JUST CUTE: the dog sits on a round soft cushion in a cozy room with a happy face and a gentle smile, looking at the viewer. Behind it: a plain soft wall and a small sunny window.',
    hyo_kimjang: "Scene - KIMCHI-MAKING DAY (gimjang) FOR MOM: the viewer is the dog's mom or grandma, so draw no people at all. The dog is making kimchi for her. It wears a small red-and-white checked apron and bright pink rubber kitchen gloves on its front paws " + WEAR + '. It sits behind a big round red plastic basin full of halved napa cabbages coated in red kimchi seasoning, one gloved paw proudly holding up a cabbage leaf toward the viewer. Next to the basin: a few fresh white cabbages and a closed glass jar. A proud, caring face looking at the viewer, as if saying "Mom, take a rest - I will do it". The dog only makes the kimchi - it does not eat, lick or taste anything. Behind it: a plain warm kitchen wall.',
    hyo_soup: "Scene - SOYBEAN STEW FOR MOM: the viewer is the dog's mom or grandma, so draw no people at all. The dog has cooked a home meal for her. It wears a small simple apron " + WEAR + ' and holds a small wooden tray with both front paws: on the tray a black Korean earthenware pot (ttukbaegi) of bubbling brown soybean paste stew with tofu cubes, softly steaming, a bowl of white rice, a spoon and chopsticks. A warm, gentle, proud face looking at the viewer, as if saying "Mom, dinner is ready". The dog only serves it - it does not eat, lick or taste anything. Behind it: a plain cozy home wall and the edge of a low wooden dining table.',
    hyo_anma: "Scene - SHOULDER MASSAGE FOR MOM: the viewer is the dog's mom or grandma, so draw no people at all. The dog offers her a massage. It kneels on a warm yellow heated floor mat next to a soft floor cushion set out for her, one front paw holding a classic wooden back scratcher (a long thin stick with a small curved hand at the end), the other front paw raised toward the viewer as if about to rub her shoulders. A small folded towel beside it. A sweet, caring face looking at the viewer, as if saying \"Sit here - let me rub your shoulders\". Behind it: a plain warm living-room wall."
  };
  function promptOf(kind, breed) {
    return 'Use the dog in the FIRST attached image as the only character reference' + (breed ? ' (breed: ' + breed + ')' : '') + '.\n' +
      'Draw ONE square picture starring THIS SAME DOG. Its owner must instantly recognize their own dog: keep the face, eyes, nose, ear shape, coat colors, markings, coat texture (curly, fluffy, long, wiry or smooth) and tail shape exactly like the reference.\n' +
      'Never draw a leash, lead or harness; if the photo has one, leave it out and fill in the fur it covered.\n' +
      'Style: cute pixel art with chunky visible pixels and a dark outline, bright soft colors, like a cozy indie game scene. One dog only.\n' +
      'Composition: the dog is the big main character, about half the height of the picture, in the lower middle, its face clearly visible and turned toward the viewer.\n' +
      'Keep the top quarter of the picture simple and empty (plain wall or plain sky, nothing in it) - a speech bubble will be added there later.\n' +
      'No text, letters, numbers, logos, signatures or watermarks anywhere - papers, signs and screens stay blank.\n' + SCENE_EN[kind];
  }

  // 저장 그림 두 모양 — 장면(정사각형)이 놓이는 자리 sx·sy·s
  var FMT = {
    kakao: { w: 1080, h: 1350, sx: 0, sy: 0, s: 1080 },   // 카톡 가족방·피드 — 위 장면, 아래 띠(제목·왈슨 두 줄)
    story: { w: 1080, h: 1920, sx: 60, sy: 440, s: 960 }  // 인스타 스토리 — 위 제목, 가운데 장면, 아래 왈슨 두 줄(위아래 가림 자리는 비움)
  };

  // 카드 하나 — 처음 말 갈래는 무작위(한 갈래만 먼저 보여 주지 않게)
  function newCard() {
    return { img: null, busy: false, t0: 0, err: '', tries: 0, src: '', fl: FLAVORS[Math.floor(Math.random() * 3)][0], li: 0, custom: '', tx: 0.5, ty: 0.5, big: {} };
  }
  function lineOf(card, kind) { var ls = (KINDS[kind] && KINDS[kind].lines[card.fl]) || []; return card.custom || ls[card.li] || ls[0] || ''; }
  function sayOf(card) { return card.custom ? 'own' : card.fl; }
  function nextFlavor(card) {
    var i = 0;
    FLAVORS.forEach(function (f, j) { if (f[0] === card.fl) i = j; });
    if (!card.custom) card.fl = FLAVORS[(i + 1) % FLAVORS.length][0];
    card.li = 0; card.custom = '';
  }

  // ── 그리기 ──
  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function wrap(g, text, maxW) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (!cur || g.measureText(t).width <= maxW) cur = t; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    var out = [];   // 한 낱말이 너무 길면 글자로 자른다
    lines.forEach(function (l) {
      if (g.measureText(l).width <= maxW) { out.push(l); return; }
      var s = '';
      Array.from(l).forEach(function (ch) { if (s && g.measureText(s + ch).width > maxW) { out.push(s); s = ch; } else s += ch; });
      if (s) out.push(s);
    });
    return out.slice(0, 3);
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function drawScene(g, c, x, y, s, idle) {
    if (c.img) {
      var w = c.img.naturalWidth, h = c.img.naturalHeight, m = Math.min(w, h);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(c.img, (w - m) / 2, (h - m) / 2, m, m, x, y, s, s);
      return;
    }
    g.fillStyle = '#f6e9ef'; g.fillRect(x, y, s, s);
    g.fillStyle = INK2; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 ' + Math.round(s * 0.06) + 'px Pretendard, sans-serif';
    g.fillText(c.busy ? '그리는 중…' : c.err ? '못 그렸어요' : '그림을 기다려요', x + s / 2, y + s * 0.56);
    g.font = '700 ' + Math.round(s * 0.036) + 'px Pretendard, sans-serif';
    g.fillText(c.busy ? Math.floor((Date.now() - c.t0) / 1000) + '초 · 보통 20~40초' : c.err ? '아래 안내를 봐 주세요' : (idle || ''), x + s / 2, y + s * 0.64);
  }
  // 말풍선 — 위 4분의 1(그림에 비워 달라고 한 자리)에, 꼬리는 (tx, ty) 쪽으로
  function bubble(g, text, ox, oy, s, tx, ty, big) {
    if (!text) return;
    var fs = Math.round(s * (big ? 0.062 : 0.05)), lh = fs * 1.3;   // big: 효도 카드(5060이 카톡에서 바로 읽게)
    g.font = '800 ' + fs + 'px Pretendard, sans-serif';
    var lines = wrap(g, text, s * 0.74), tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, g.measureText(l).width); });
    var padX = s * 0.042, padY = s * 0.026, r = s * 0.04, half = s * 0.028;
    var bw = tw + padX * 2, bh = lines.length * lh + padY * 2;
    var px = ox + tx * s, py = oy + ty * s;
    var bx = clamp(px - bw / 2, ox + s * 0.04, ox + s * 0.96 - bw), by = oy + s * 0.045;
    var baseX = clamp(px, bx + r + half, bx + bw - r - half), baseY = by + bh;
    var dx = px - baseX, dy = py - baseY, d = Math.sqrt(dx * dx + dy * dy) || 1;
    var len = clamp(d - s * 0.05, s * 0.045, s * 0.1);
    if (dy < s * 0.02) { dx = 0; dy = 1; d = 1; }   // 꼬리는 늘 아래로
    var tipX = baseX + dx / d * len, tipY = baseY + Math.max(s * 0.03, dy / d * len);
    function shape() {
      g.beginPath();
      g.moveTo(bx + r, by);
      g.lineTo(bx + bw - r, by); g.arcTo(bx + bw, by, bx + bw, by + r, r);
      g.lineTo(bx + bw, baseY - r); g.arcTo(bx + bw, baseY, bx + bw - r, baseY, r);
      g.lineTo(baseX + half, baseY); g.lineTo(tipX, tipY); g.lineTo(baseX - half, baseY);
      g.lineTo(bx + r, baseY); g.arcTo(bx, baseY, bx, baseY - r, r);
      g.lineTo(bx, by + r); g.arcTo(bx, by, bx + r, by, r);
      g.closePath();
    }
    g.save();
    g.translate(s * 0.008, s * 0.01); shape(); g.fillStyle = 'rgba(18, 18, 21, 0.22)'; g.fill();   // 스티커 그림자
    g.restore();
    shape(); g.fillStyle = '#ffffff'; g.fill();
    g.lineWidth = Math.max(3, s * 0.006); g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(function (l, i) { g.fillText(l, bx + bw / 2, by + padY + lh * (i + 0.5) + fs * 0.04); });
  }
  // 명패(11/30 가르시아 "개사장은 책상 앞에 명패도 만들고 이름도 넣는 게 좋을 것 같은데") — 그림 속 글자는 깨져서(특히 한글)
  // 그림엔 빈 책상 앞만 두고, 앱이 이름을 넣은 금빛 명패를 책상 앞 가운데(장면 아래쪽)에 얹는다. 도트 느낌 — 진한 테두리 · 각진 판 · 아래 그림자.
  // 개재벌(11/30 컨셉)은 흑대리석에 금글씨 "회장 ○○" — 사장님의 금빛 "대표이사"보다 한 단계 위로 보이게
  var PLATES = { boss: function (n) { return '대표이사 ' + (n || '우리 개'); }, chaebol: function (n) { return '회장 ' + (n || '우리 개'); } };
  var PLATE_LOOK = { chaebol: 'marble' };
  function plate(g, text, ox, oy, s, look) {
    var fs = Math.round(s * 0.042), px = Math.max(2, Math.round(s * 0.006));
    g.font = '900 ' + fs + 'px Pretendard, sans-serif';
    var w = Math.min(s * 0.7, g.measureText(text).width + s * 0.1), h = Math.round(s * 0.085);
    var x = Math.round(ox + (s - w) / 2), y = Math.round(oy + s * 0.972 - h);
    g.fillStyle = 'rgba(18, 18, 21, 0.35)'; g.fillRect(x + px * 2, y + px * 2, w, h);   // 그림자
    g.fillStyle = INK; g.fillRect(x - px, y - px, w + px * 2, h + px * 2);            // 테두리
    if (look === 'marble') {   // 흑대리석 — 검은 판에 흰 결 두 줄, 금 테 · 금글씨
      var mg = g.createLinearGradient(x, y, x + w, y + h);
      mg.addColorStop(0, '#3b3a40'); mg.addColorStop(0.5, '#1c1b20'); mg.addColorStop(1, '#2e2d33');
      g.fillStyle = mg; g.fillRect(x, y, w, h);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.strokeStyle = 'rgba(255, 255, 255, 0.16)'; g.lineWidth = Math.max(1, px * 0.7);
      g.beginPath(); g.moveTo(x + w * 0.06, y + h); g.quadraticCurveTo(x + w * 0.2, y + h * 0.4, x + w * 0.34, y); g.stroke();
      g.beginPath(); g.moveTo(x + w * 0.64, y + h); g.quadraticCurveTo(x + w * 0.78, y + h * 0.55, x + w * 0.93, y); g.stroke();
      g.restore();
      g.fillStyle = 'rgba(255, 255, 255, 0.2)'; g.fillRect(x + px, y + px, w - px * 2, px);   // 윗면 빛
      g.strokeStyle = '#d9a93f'; g.lineWidth = px; g.strokeRect(x + px * 2.5, y + px * 2.5, w - px * 5, h - px * 5);   // 금 테
      g.fillStyle = '#f3cf6a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, x + w / 2, y + h / 2 + fs * 0.05);
      return;
    }
    var gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#f8dc84'); gr.addColorStop(0.55, '#e3b350'); gr.addColorStop(1, '#c48a2c');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255, 255, 255, 0.45)'; g.fillRect(x + px, y + px, w - px * 2, px);   // 윗면 빛
    g.strokeStyle = 'rgba(96, 62, 12, 0.6)'; g.lineWidth = px; g.strokeRect(x + px * 2.5, y + px * 2.5, w - px * 5, h - px * 5);   // 새긴 줄
    g.fillStyle = '#3a2810'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x + w / 2, y + h / 2 + fs * 0.05);
  }
  function fitFont(g, text, weight, size, maxW) {
    var px = size;
    g.font = weight + ' ' + px + 'px Pretendard, sans-serif';
    while (px > 24 && g.measureText(text).width > maxW) { px -= 2; g.font = weight + ' ' + px + 'px Pretendard, sans-serif'; }
  }
  // o.forView: 화면 미리 보기일 때만 "다시 그리는 중" 띠를 얹는다(저장·보내기 그림엔 없음) · o.idle: 그림이 없을 때 작은 안내
  function compose(c, kind, f, o) {
    o = o || {};
    var F = FMT[f] || FMT.kakao;
    var cv = c.big[f] || (c.big[f] = document.createElement('canvas'));
    if (cv.width !== F.w) cv.width = F.w;
    if (cv.height !== F.h) cv.height = F.h;
    var g = cv.getContext('2d'), title = KINDS[kind].title(o.name || ''), big = !!KINDS[kind].big;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, F.w, F.h);
    if (f !== 'story') {
      g.fillStyle = '#fff3f7'; g.fillRect(0, 0, F.w, F.h);
      drawScene(g, c, F.sx, F.sy, F.s, o.idle);
      g.fillStyle = '#ffd3e3'; g.fillRect(0, F.s, F.w, 6);
      g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      fitFont(g, title, '900', big ? 76 : 64, F.w - 120); g.fillText(title, 60, F.s + 118);
      g.font = '900 38px Pretendard, sans-serif'; g.fillStyle = PINK; g.fillText(BRAND.name, 60, F.s + 214);
      var bw = g.measureText(BRAND.name).width;
      g.font = '700 32px Pretendard, sans-serif'; g.fillStyle = INK2; g.fillText(BRAND.tagline, 60 + bw + 18, F.s + 213);
    } else {
      var gr = g.createLinearGradient(0, 0, 0, F.h);
      gr.addColorStop(0, '#ffdce9'); gr.addColorStop(0.55, '#fff1f6'); gr.addColorStop(1, CREAM);
      g.fillStyle = gr; g.fillRect(0, 0, F.w, F.h);
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      fitFont(g, title, '900', big ? 92 : 80, F.w - 140); g.fillText(title, F.w / 2, 350);
      g.save();
      g.shadowColor = 'rgba(18, 18, 21, 0.18)'; g.shadowBlur = 44; g.shadowOffsetY = 16;
      rr(g, F.sx - 16, F.sy - 16, F.s + 32, F.s + 32, 52); g.fillStyle = '#ffffff'; g.fill();
      g.restore();
      g.save(); rr(g, F.sx, F.sy, F.s, F.s, 38); g.clip(); drawScene(g, c, F.sx, F.sy, F.s, o.idle); g.restore();
      g.textAlign = 'center';
      g.font = '900 56px Pretendard, sans-serif'; g.fillStyle = PINK; g.fillText(BRAND.name, F.w / 2, 1592);
      g.font = '700 38px Pretendard, sans-serif'; g.fillStyle = INK2; g.fillText(BRAND.tagline, F.w / 2, 1656);
    }
    if (c.img && PLATES[kind]) {
      g.save(); if (f === 'story') { rr(g, F.sx, F.sy, F.s, F.s, 38); g.clip(); }   // 스토리는 장면 둥근 모서리 안에서만
      plate(g, PLATES[kind](o.name || ''), F.sx, F.sy, F.s, PLATE_LOOK[kind]); g.restore();
    }
    if (c.img) bubble(g, lineOf(c, kind), F.sx, F.sy, F.s, c.tx, c.ty, big);
    if (o.forView && c.busy && c.img) {
      var bh = F.s * 0.12;
      g.fillStyle = 'rgba(18, 18, 21, 0.72)'; g.fillRect(F.sx, F.sy + F.s - bh, F.s, bh);
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 ' + Math.round(F.s * 0.045) + 'px Pretendard, sans-serif';
      g.fillText('다시 그리는 중… ' + Math.floor((Date.now() - c.t0) / 1000) + '초', F.sx + F.s / 2, F.sy + F.s - bh / 2);
    }
    return cv;
  }
  // 그림을 톡 누른 자리 → 말풍선 꼬리가 가리킬 곳(장면 안 비율). 장면 밖이면 null
  function tailAt(f, fx, fy) {
    var F = FMT[f] || FMT.kakao, x = (fx * F.w - F.sx) / F.s, y = (fy * F.h - F.sy) / F.s;
    if (x < 0 || x > 1 || y < 0 || y > 1) return null;
    return { tx: x, ty: Math.max(0.3, y) };   // 말풍선 자리보다 아래만
  }
  function shareText(kind, name, from) {
    var K = KINDS[kind], base = String(CFG.appUrl || 'https://johnsongarage.co.kr/walson').replace(/\/+$/, '');
    if (K.page) return K.title(name || '') + ' 🐾\n우리 집 강아지도 해 보기 👉 ' + base + '/' + K.page + '?from=' + (from || 'hyodo') + '\n' + BRAND.name + ' · ' + BRAND.tagline;
    return K.title(name || '') + ' 🐾\n' + BRAND.name + ' · ' + BRAND.tagline + '\n' + base + '/?from=' + (from || 'suit-' + kind);
  }
  // 글꼴이 늦게 오면 다시 그리게(캔버스 글씨가 기본 글꼴로 남지 않게)
  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['900 64px Pretendard', '800 54px Pretendard', '700 32px Pretendard'].map(function (f) { return document.fonts.load(f); }));
  }

  window.WalsonRoleCard = { FLAVORS: FLAVORS, flavorName: flavorName, KINDS: KINDS, ROLES: ROLES, EXTRAS: EXTRAS, ALL: ALL, HYODO: HYODO, TO: TO, ga: ga, label: label,
    promptOf: promptOf, SCENE_EN: SCENE_EN, FMT: FMT, newCard: newCard, lineOf: lineOf, sayOf: sayOf, nextFlavor: nextFlavor,
    compose: compose, tailAt: tailAt, shareText: shareText, fonts: fonts };
})();
