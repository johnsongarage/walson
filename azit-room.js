// 산책 아지트 데이터(2026-11-23 개방명록 2단계 — 가르시아 "아지트는 탭 하나 더 두던가" → "2단계로 가자"). 전역 window.WalsonAzit.
// [아지트] 탭(azit.html)과 도감 화면 QR(dex.html)이 같이 쓴다. 그리는 것은 azit.html(시안 azit-sian-b.html에서 옮김 → 11/23 밤 새 방 azit-sian-c.html).
//
// - 내 방: 이 휴대폰 산책 기록으로 "생긴" 소품만 놓는다(포인트로 사는 상점 X — 9/24 보상 폐지 이후 원칙).
//   고른 도트 강아지·벽지·머리 장식·빼 둔 소품·옮긴 자리·오늘 기분은 petwalk_azit(이 휴대폰에만).
// - 친구 방(마실): 단짝이 그 자리에서 띄운 화면 QR에 실려 온 "방 모습" 몇 글자(r) — 도감 항목의 room. 서버 없음.
//   방 모습 = 도트 강아지 · 벽지 · 머리 장식 · 산책 등급 · 놓은 소품(있다/없다만).
//   놓은 자리 · 산책 횟수 · 날짜 · 장소 이름 · 발도장을 어디서 받았는지는 담지 않는다.
//   키링 QR·카드 주소 보내기(시각 없는 주소)에는 안 싣는다 — 인쇄해 두는 것이라.
// 이 파일보다 store.js · spots-data.js · reward-rules.js를 먼저 불러야 한다(산책 기록 → 생긴 소품).
(function () {
  var KEY = (window.WalsonStore && WalsonStore.KEYS && WalsonStore.KEYS.azit) || 'petwalk_azit';

  // 도트 강아지 8마리(받은 그림 icons/dot-dogs — 도트 강아지 시안과 같은 그림). 방 모습에 번호로 실려 가니
  // 순서를 바꾸거나 지우지 말 것 — 새 강아지는 맨 뒤에. fur = 털 대표 색(그림의 털 부분 평균, 2026-11-23 계산),
  // sizes = 이 크기 강아지를 대신 보여 줄 때 후보(방 모습이 없는 친구 — 털색·크기로 가장 비슷한 것).
  var DOGS = [
    { id: 'pom',       breed: '포메',     fur: '#ec9c55', sizes: 's' },
    { id: 'poodle',    breed: '푸들',     fur: '#a75c31', sizes: 'sm' },
    { id: 'maltese',   breed: '말티즈',   fur: '#e8e6df', sizes: 's' },
    { id: 'knit',      breed: '파란 니트', fur: '',        sizes: '' },    // 니트를 입은 그림이라 대신 보여 주기엔 안 씀(고르기만)
    { id: 'chihuahua', breed: '치와와',   fur: '#f6e6d2', sizes: 's' },
    { id: 'dachs',     breed: '닥스훈트', fur: '#8b4115', sizes: 'sm' },   // 12/1 갈색 새 그림(가르시아 "갈색닥스가 기본")
    { id: 'jindo',     breed: '진돗개',   fur: '#f0e6d6', sizes: 'ml' },
    { id: 'shiba',     breed: '시바',     fur: '#e2a464', sizes: 'ml' },
    // 11/27 새 견종(제미나이 초록 바탕 → _dev/dot-dog-green.py, 원본 sian-ref/dot-dogs-new/src) — 순서는 방 모습 번호라 뒤에만 더한다
    { id: 'spitz',          breed: '스피츠',       fur: '#f2efe8', sizes: 'sm' },
    { id: 'cocker',         breed: '코카스파니엘', fur: '#d9a868', sizes: 'm' },
    { id: 'chihuahua_long', breed: '장모 치와와',  fur: '#ecd3a8', sizes: 's' },
    { id: 'bichon',         breed: '비숑',         fur: '#f3f0ea', sizes: 's' },
    { id: 'golden',         breed: '골든 리트리버', fur: '#e2b45c', sizes: 'l' },
    { id: 'schnauzer',      breed: '슈나우저',     fur: '#8a8a8c', sizes: 'sm' },
    { id: 'frenchie',       breed: '프렌치불독',   fur: '#e3c497', sizes: 'sm' },
    { id: 'sheltie',        breed: '셔틀랜드 쉽독', fur: '#c8762e', sizes: 'm' },
    { id: 'bedlington',     breed: '베들링턴 테리어', fur: '#efede6', sizes: 'm' },
    { id: 'maltipoo',       breed: '말티푸',       fur: '#f2ece0', sizes: 's' },
    { id: 'greyhound',      breed: '그레이하운드', fur: '#8c939c', sizes: 'l' },
    { id: 'bordercollie',   breed: '보더콜리',     fur: '#2f2d30', sizes: 'ml' },
    { id: 'beagle',         breed: '비글',         fur: '#c98a4b', sizes: 'sm' },
    { id: 'corgi',          breed: '웰시코기',     fur: '#e0954a', sizes: 'sm' },
    { id: 'yorkie',         breed: '요크셔테리어', fur: '#c87a35', sizes: 's' },
    { id: 'shihtzu',        breed: '시츄',         fur: '#efe6d6', sizes: 's' },
    { id: 'minpin',         breed: '미니핀',       fur: '#2c2a2c', sizes: 's' },
    // 12/02 가르시아 "개사장 옷 입은 견종을 선택 견종에 추가해서 올려 봐" — 직업 판(sian-ref/job/job_boss_*.webp) 정장 입고 앉은 컷(o_sit) → _dev/dot-dog-green.py.
    // 옷 입은 그림이라 니트처럼 남의 개를 대신 보여 주기엔 안 씀(fur·sizes 비움, 고르기만)
    { id: 'pom_boss',       breed: '포메 · 사장 정장',   fur: '', sizes: '' },
    { id: 'maltipoo_boss',  breed: '말티푸 · 사장 정장', fur: '', sizes: '' },
    // 같은 날 "옷 입은 모든 견종 다 반영" — 받아 둔 직업 판(sian-ref/job) 정장·조리복·앞치마·라이더 옷 입고 앉은 컷
    { id: 'bordercollie_chef', breed: '보더콜리 · 요리사', fur: '', sizes: '' },
    { id: 'dachs_chef',        breed: '닥스훈트 · 요리사', fur: '', sizes: '' },
    { id: 'beagle_house',      breed: '비글 · 주부',       fur: '', sizes: '' },
    { id: 'bichon_house',      breed: '비숑 · 주부',       fur: '', sizes: '' },
    { id: 'frenchie_rider',    breed: '프렌치불독 · 라이더', fur: '', sizes: '' },
    // 12/08 가르시아 "오늘 생성한 강아지들을 새 아지트에 — 도트 견종 대체" — 허스키는 도트가 없어 카툰 그림(icons/soft/new/dog_husky.webp)만.
    // 예전 아지트(카툰 시험이 아닌 방)에선 진돗개 도트로 대신 그린다(azit.html dogsReady)
    { id: 'husky',             breed: '허스키',            fur: '#5a5a60', sizes: 'ml' },
    // 12/15 풍선 강아지(가르시아 "견종을 선택 안 하거나 나한테 없는 걸 하면 풍선개" → "2번으로" — 첫 별 화면에서 모두 풍선개로 시작, 견종을 고르면 펑).
    //   견종을 모르는 우리 개의 기본(myDog — 예전 포메). 남의 개를 대신 보여 주기엔 안 씀(fur·sizes 비움). 그림 icons/soft/dex/balloon · 동작 icons/soft/balloon/pose9
    { id: 'balloon',           breed: '풍선 강아지',       fur: '', sizes: '' },
    // 12/15 풍선 강아지 털 색(가르시아 "풍선개 털 색 고르기도 넣어줘") — 흰 풍선을 색마다 칠해 둔 그림(_dev/balloon-tint.py), 색마다 견종 하나처럼
    { id: 'balloon_pink',      breed: '풍선 강아지 · 분홍', fur: '', sizes: '' },
    { id: 'balloon_sky',       breed: '풍선 강아지 · 하늘', fur: '', sizes: '' },
    { id: 'balloon_yellow',    breed: '풍선 강아지 · 노랑', fur: '', sizes: '' },
    { id: 'balloon_mint',      breed: '풍선 강아지 · 민트', fur: '', sizes: '' },
    { id: 'balloon_lavender',  breed: '풍선 강아지 · 보라', fur: '', sizes: '' }
  ];
  // 12/24 스케치 강아지(가르시아 "처음엔 덜갖춰진 아바타를준다는 의미였어" → "스케치로 앱에 넣어" · "견종에 맞는 스케치가 들어가지?") — 새로 시작한 사람(프로필 starter 2)의 우리 개.
  //   견종 그림에서 색만 뺀 선 그림(_dev/starter-sketch.py), 견종마다 하나(sketch_<견종>). 견종을 모르거나 믹스·그림 없는 견종은 처진 귀(골든). 사진을 올리면 색이 칠해져 진짜 우리 개로
  DOGS.filter(function (d) { return d.fur; }).forEach(function (d) { DOGS.push({ id: 'sketch_' + d.id, breed: '스케치 강아지', fur: '', sizes: '' }); });
  function sketchOf(breed) { return 'sketch_' + (dogFromBreed(breed) || 'golden'); }
  var BALLOON_COLORS = [['balloon', '흰색', '#f4f1ea'], ['balloon_pink', '분홍', '#f4a9c0'], ['balloon_sky', '하늘', '#9fcdf0'],
    ['balloon_yellow', '노랑', '#f5d77a'], ['balloon_mint', '민트', '#9edcc4'], ['balloon_lavender', '보라', '#c4b0ec']];   // 첫 별 화면 풍선 색 고르기
  // 프로필 견종 글자 → 도트 강아지(처음 한 번 — 아지트에서 언제든 바꿀 수 있다). 위에서부터 먼저 맞는 것
  var BREED_RULES = [
    [/말티푸|maltipoo/i, 'maltipoo'], [/슈나우저|schnauzer/i, 'schnauzer'], [/프렌치|프불|french|불독|bulldog/i, 'frenchie'],
    [/요크|yorkie|yorkshire/i, 'yorkie'], [/시츄|시추|shih/i, 'shihtzu'], [/미니핀|핀셔|pinscher/i, 'minpin'],
    [/보더|border/i, 'bordercollie'], [/그레이하운드|greyhound|휘핏|whippet/i, 'greyhound'], [/비글|beagle/i, 'beagle'], [/코기|corgi|웰시|welsh/i, 'corgi'],
    [/셸티|쉘티|셔틀랜드|sheltie|shetland|콜리|collie/i, 'sheltie'], [/베들링턴|bedlington/i, 'bedlington'], [/포메|pomeranian/i, 'pom'], [/푸들|poodle/i, 'poodle'],
    [/비숑|bichon/i, 'bichon'], [/스피츠|spitz|사모예드|samoyed/i, 'spitz'], [/코카|cocker|스패?니엘|spaniel/i, 'cocker'],
    [/골든|golden|리트리버|retriever|래브라도|labrador/i, 'golden'],
    [/(장모|롱코트|long).*(치와와|chihuahua)|(치와와|chihuahua).*(장모|롱코트|long)/i, 'chihuahua_long'],
    [/말티|maltese/i, 'maltese'], [/치와와|chihuahua/i, 'chihuahua'], [/닥스|dachs/i, 'dachs'],
    [/진돗|진도|jindo/i, 'jindo'], [/시바|shiba/i, 'shiba'], [/허스키|husky|말라뮤트|malamute/i, 'husky']
  ];
  var THEMES = ['jelly', 'lilac', 'night', 'pink'];      // 벽지(그림 색은 azit.html). 방 모습에는 첫 글자 j·l·n·p — pink = 옛 분홍 방(11/24 기본이 크림으로 바뀌며 네 번째로 남김)

  // 소품 — 순서 고정(방 모습에 자리 번호로 실려 간다). 새 소품은 맨 뒤에.
  // need: 생기는 조건 — walks 산책 횟수(워킹패스 성장과 같은 셈, 1분부터) · level 산책 등급(1 산책 러버 · 2 프로 산책러 · 3 핑크 앰배서더)
  //       stamps 받은 발도장 장소 수 · shop 가게 QR을 찍은 적 · steady 꾸준함 도장을 받은 주 수. 비어 있으면 처음부터.
  //   11/23 모델하우스 2단계에 더한 것: pass 워킹패스가 있음 · photos 오늘의 한 장 장수 · poop 산책 끝 "응가 치웠나요"에 답한 치운 횟수(1번·2번 이상)
  //       · keyring 키링을 받음 · park 공원 발도장 장소 수 · steady5 5일 도장 넘게 받은 도장판 수(12/16 — 주가 아니라 걸은 날 7칸 판). 모두 "산 것"이 아니라 "한 것".
  //       (교환 수 — 단짝 몇 마리 — 를 조건으로 거는 건 아직 정하지 않아서 넣지 않았다. 11/23 "교환 횟수엔 돈 되는 보상 X")
  // 11/23 밤 새 방(가르시아 "탭에 넣기" — 산책 아지트 C안): 그림은 icons/azit-room(spr = 파일 이름, 받은 그림을 방 크기에 맞춘 것 +
  // _dev/azit-extra.py로 그린 것). 방은 분홍 빈 방 394×220점 — 바닥 자리는 두 벽 모서리(199,74)에서 오른쪽 벽 따라 i, 왼쪽 벽 따라 j
  // (한 칸 = 가로 2점·세로 1점, 바닥은 대략 i 0~100 · j 0~85), 벽 소품은 (벽 R·L, 모서리에서 u칸, 그림 가운데가 바닥 줄에서 h점 위).
  // face: 벽 소품 그림이 어느 벽 방향으로 그려졌는지 — 다른 벽에 걸면 좌우로 뒤집는다. decal: 바닥에 까는 것(러그·매트, 자리는 그림 가운데).
  // corner: 두 벽 모서리에 걸친 것(가랜드 — 끌지 않는다). 예전 8×8칸 자리는 POS_V가 달라 새 처음 자리로 놓인다.
  // 처음 자리는 다 생긴 방을 그려 보며 손으로(붙박이 선반·창·계단을 피해서, 트로피는 오른쪽 선반에 — 11/24부터 사진 액자는 두 선반 사이·엽서 하나는 아래 선반 오른쪽 위, 선반 위는 화분 자리).
  // 내 방은 옮길 수 있다, 친구 방은 늘 이 자리.
  // 11/26 고해상도 방(가르시아 "고해상도 시안을 적용해줘" → 실제 [아지트]에): 방 = 받은 크림 방 원본(방 한 점 = 원본 4.5픽셀, 429×341점).
  //   바닥 칸은 그대로 101×86(앞쪽은 j 92까지 더 넓음), 두 벽 모서리 바닥 (217.6, 163.6)에서 오른쪽 벽 따라 i(한 칸 = 가로 2점·세로 0.8점),
  //   왼쪽 벽 따라 j(가로 2점·세로 0.87점). 벽 자리 (벽, u칸, 그림 가운데가 바닥 줄에서 h점 위)는 같은 뜻 — 벽이 높아져 h가 커졌다(천장 ≈ 157).
  //   붙박이 선반 둘은 오른쪽 벽 모서리 쪽, 창은 오른쪽 벽 u 44~89, 문은 왼쪽 벽 u 68~90(벽 소품은 왼쪽 벽 u 66까지).
  //   처음 자리는 고해상도 시안(azit-hd-sian.html — 다른 세션이 꾸민 꽉 찬 방) 배치를 바탕으로 다시 — 예전에 옮겨 둔 자리는 POS_V 3으로 새 처음 자리로.
  //   트로피는 새 그림에 벽 선반이 없어 붙박이 선반 위 소품으로, 가랜드는 모서리 대신 창 위에(azit.html GARLAND_AT).
  // 크리스마스 시즌 소품(12/21 가르시아 "조명 상시, 소품만 시즌 — 내년 2월 1일 마감") — 트리·선물 상자·리스·전구 가랜드는 이 날 전에 아지트를 열면 생기고(받은 목록에 남아 계속 가짐),
  // 이 날부터는 새로 생기지 않는다. 벽난로·랜턴·담요 같은 포근한 밤 소품과 '포근한 밤' 조명은 일년 내내
  var XMAS_END = '2027-02-01';
  var ITEMS = [
    { id: 'frame', spr: 'frame_jelly_pink', face: 'L', wall: 'L', u: 54, h: 96, name: '등급 액자', need: { level: 1 } },
    { id: 'card0', spr: 'postcard_paw', face: 'L', wall: 'R', u: 40, h: 116, name: '엽서', need: { stamps: 1 } },
    { id: 'card1', spr: 'postcard_paw', face: 'L', wall: 'R', u: 40, h: 82, name: '엽서', need: { stamps: 2 } },   // 11/24 위 선반 위 벽 → 아래 선반 오른쪽 위(선반에 화분 올릴 자리)
    { id: 'bed', spr: 'cushion_cafe_beige', i: 84, j: 46, name: '가게 방석', need: { shop: 1 } },
    { id: 'trophy', spr: 'trophy', shelf: true, sh: 0, i: 16, j: 4, name: '트로피', need: { steady: 3 } },   // 11/26 고해상도 방 — 받은 새 그림엔 벽 선반이 없어 붙박이 선반 위에(자리가 차 있으면 선반 아래 바닥)
    { id: 'plant', spr: 'plant_pot', i: 2, j: 2, name: '화분', need: { walks: 10 } },
    { id: 'bowl', spr: 'feeder_wood_2bowl', i: 10, j: 48, name: '밥그릇', need: {} },
    // 12/04 가르시아 "원조 뼈다귀는 특별한 방법으로" → 초창기(2026년 안에 온) 강아지만 — 예전엔 산책 1번(need walks 1). 이미 받은 사람은 받은 목록(KEPT_KEY)에 남는다
    // 같은 날 저녁 가르시아 "그렇게 하자" — 원조 세 가지를 첫날 한꺼번에 주지 않고 첫 산책들에 하나씩(뼈다귀 1번 · 명패 2번 · 개껌 3번).
    //   자격(walson_early)은 12/31까지 써 본 것으로 정해지고, 산책은 그 뒤여도 받는다
    { id: 'bone', spr: 'toy_bone', shelf: true, i: 50, j: 62, name: '원조 뼈다귀', need: { early: 1, walks: 1 }, stash: true },   // 12/23 가르시아 "비슷하게 생긴 두 개가 덩그러니 — 둘 중 하나만" → 방엔 처음 방 뼈다귀(bone_toy) 하나, 이건 꾸미기에 넣어 둠
    { id: 'carrot', spr: 'carrot_plush', shelf: true, i: 62, j: 36, name: '당근 인형', need: { walks: 5 } },
    { id: 'ball', spr: 'ball_yellow', shelf: true, i: 70, j: 44, name: '공', need: {} },   // 12/11 처음 자리 52·24 → 70·44(우리 개 처음 자리와 겹쳐 발밑에 가려져서)
    // 12/11 가르시아 "최초로 만든 방이 너무 썰렁해" → "침대·매트·시계, 선반은 하나만, 공이랑 뼈도 남겨 줘(던지며 상호작용)": 처음 방 기본 살림.
    //   모델하우스 가구 그림을 같이 쓰되(시계는 처음 방 벽에 맞게 크게 — house_clock_l, 폭 24점) 소품은 따로(모델하우스 배치·전용 표시에 안 걸리게). starter = 예전부터 쓰던 사람은 방에 바로 안 놓고 [내 소품]에 넣어 둠
    { id: 'start_bed', spr: 'house_bed_round', i: 16, j: 20, mirror: true, name: '둥근 개 침대', need: {}, starter: true },
    { id: 'start_mat', spr: 'house_doormat', decal: true, move: true, tapWalk: true, i: 8, j: 66, name: '현관 매트', need: {}, starter: true },
    { id: 'start_clock', spr: 'house_clock_l', face: 'L', wall: 'L', u: 28, h: 96, name: '벽시계', need: {}, starter: true },
    { id: 'bone_toy', spr: 'toy_bone', shelf: true, i: 62, j: 56, name: '뼈다귀', need: {}, starter: true },
    { id: 'flag', spr: 'flag_stand', i: 40, j: 3, name: '마스터 깃발', need: { level: 3 } },
    // ── 11/23 모델하우스 2단계 ──
    { id: 'rug', spr: 'rug_pattern', i: 70, j: 50, decal: true, move: true, tapWalk: true, name: '러그', need: { walks: 3 } },
    { id: 'photo', spr: 'frame_photo', face: 'L', wall: 'L', u: 26, h: 96, name: '우리 개 사진 액자', need: { pass: 1 } },   // 11/24 아래 선반 위 → 두 선반 사이
    { id: 'basket', spr: 'basket_blue_carrot', i: 40, j: 72, name: '장난감 바구니', need: { walks: 15 } },
    { id: 'house', spr: 'sofa_bed', i: 66, j: 10, mirror: true, name: '구름 소파', need: { walks: 20 } },   // 11/23 새 방부터 집 대신 소파
    { id: 'shelf', spr: 'board_postcard', face: 'R', wall: 'L', u: 43, h: 56, name: '사진 게시판', need: { photos: 2 } },
    { id: 'poopbag', spr: 'bag_dispenser', face: 'L', wall: 'L', u: 12, h: 56, name: '응가 봉투 걸이', need: { poop: 13 } },   // 11/23 밤 받은 디스펜서 그림으로. 그림은 왼쪽 벽에 붙는 모양(벽 고리가 왼쪽 위, 몸통이 방 쪽으로 나옴) — face L(11/23 밤 가르시아 "풉백이 반대 방향으로 걸려")
    { id: 'keyhook', spr: 'keyhook_rail', face: 'R', wall: 'L', u: 28, h: 58, name: '키링 걸이', need: { keyring: 1 } },
    { id: 'lamp', spr: 'lamp_stand', i: 6, j: 22, name: '튤립 조명', need: { steady: 1 } },
    { id: 'mat', spr: 'picnic_mat', i: 24, j: 72, decal: true, move: true, tapWalk: true, name: '피크닉 매트', need: { park: 1 } },
    { id: 'garland', spr: 'garland_R', face: 'R', wall: 'R', u: 67, h: 140, winTop: true, name: '가랜드', need: { days: 9 } },   // 11/26 창 위 오른쪽 벽 · 12/13 가르시아 "가랜드도 소품처럼" — 모서리(corner) 대신 벽 소품: 옮기기·방향·빼기, 처음 자리는 창 위(winTop — 저장 값 {corner: 1}도 '처음 자리'로 읽음)
    // 단짝 액자(11/23 가르시아 "추천대로" — 교환 수 문턱 보상("단짝 3마리면 가랜드") 대신): 첫 단짝부터 걸리고 최근 단짝 도트 강아지가 들어간다.
    // 숫자를 채우는 보상이 아니라 방이 친구로 채워지는 것(11/23 결정 "방이 채워지는 것 자체가 보상"과 같은 결)
    { id: 'palframe', spr: 'frame_pal', face: 'R', wall: 'L', u: 40, h: 97, name: '단짝 액자', need: { pals: 1 } },
    // ── 11/23 밤 받은 그림 세 장(가르시아 "에셋을 추가해봤어 같은 느낌으로 실제로 추가해줘") — 29개 ──
    // stash: 생기면 [내 소품]에 들어오고 눌러야 방에 놓인다(소품이 51개라 한꺼번에 놓이면 방이 엉켜서). 자리는 눌렀을 때 처음 놓이는 곳.
    // both: 글자가 있는 벽 그림 — 왼쪽 벽에선 뒤집지 않고 왼쪽 벽용 그림(spr + '_L')을 쓴다(글씨가 거울처럼 되지 않게).
    // 생기는 조건은 Claude 제안(11/23 밤) — 모두 "한 것"(산책·발도장·가게 QR·응가 치움·꾸준함·오늘의 한 장 + 산책 기록으로 세는
    //   밤 산책 night · 겨울 산책 winter · 40분 넘는 산책 long · 킁킁 지수 4 이상 산책 sniff). 단짝 수는 조건으로 쓰지 않는다(11/23).
    // turn: 보는 방향을 바꿀 수 있는 팻말(11/27 가르시아 "팻말의 각도를 바꿀 수 있게 해 줘") — 정면 · 왼쪽(L) · 오른쪽(R). 뒤집지 않고 바닥 기울기대로 비스듬히(글씨가 거울처럼 되지 않게)
    // mirror: 보는 방향을 좌우로 바꿀 수 있는 바닥 소품(11/29 가르시아 "침대·유모차도 팻말 바꾸듯이") — 글씨가 없어 그림을 좌우로 뒤집는다(state.turn[id] = 'M')
    // tapWalk: 큰 깔개(러그·피크닉 매트, 11/28 가르시아 "러그 위치 이동 — 꾹 눌러 옮기기") — 톡은 바닥처럼 강아지가 걸어가고(방 가운데를 넓게 덮어서), 꾹(0.6초) 눌러야 들려서 옮긴다
    // move: 바닥에 깔지만 끌어서 옮길 수 있는 깔개(11/24 가르시아 "배변패드 위치 변경되게") — 작아서 걷기·화면 밀기를 덜 가린다(러그·매트는 그대로)
    { id: 'pee_pad', spr: 'pee_pad', i: 98, j: 24, decal: true, move: true, name: '배변판', need: {}, stash: true },
    { id: 'bubble_visited', spr: 'bubble_visited', face: 'R', both: true, wall: 'L', u: 18, h: 124, name: '다녀감 말풍선', need: { retired: 1 }, stash: true },
    { id: 'sign_snack', spr: 'sign_snack', i: 14, j: 60, turn: true, name: '간식 내놔라 팻말', need: { walks: 4 }, stash: true },
    { id: 'board_refuse', spr: 'board_refuse', i: 30, j: 84, turn: true, name: '안가 안걸어 팻말', need: { walks: 6 }, stash: true },
    { id: 'toy_chicken', spr: 'toy_chicken', shelf: true, i: 64, j: 66, name: '삑삑이 닭 인형', need: { walks: 8 }, stash: true },
    { id: 'food_box', spr: 'food_box', i: 5, j: 36, name: '사료통', need: { walks: 12 }, stash: true },
    { id: 'grooming_basket', spr: 'grooming_basket', shelf: true, i: 18, j: 76, name: '미용 바구니', need: { walks: 22 }, stash: true },
    { id: 'bubble_interior', spr: 'bubble_interior', face: 'R', both: true, wall: 'L', u: 48, h: 116, name: '인테리어 맛집 말풍선', need: { retired: 1 }, stash: true },
    { id: 'pet_stairs', spr: 'pet_stairs', i: 22, j: 3, name: '강아지 계단', need: { walks: 30 }, stash: true },
    { id: 'panel_guestbook', spr: 'panel_guestbook', face: 'R', both: true, wall: 'L', u: 34, h: 118, name: '집사의 삶 판넬', need: { retired: 1 }, stash: true },
    { id: 'donut_cushion', spr: 'donut_cushion', i: 56, j: 44, name: '도넛 쿠션', need: { walks: 45 }, stash: true },
    { id: 'balloons', spr: 'balloons', i: 90, j: 30, name: '헬륨 풍선 다발', need: { walks: 50 }, stash: true },
    { id: 'cafe_cup', spr: 'cafe_cup', shelf: true, sh: 2, i: 80, j: 14, name: '동네 카페 컵', need: { shop: 2 }, stash: true },
    { id: 'stamp_regular', spr: 'stamp_regular', face: 'R', both: true, wall: 'R', u: 37, h: 44, name: '단골 인증 스탬프', need: { shop: 3 }, stash: true },
    { id: 'sign_meetup', spr: 'sign_meetup', i: 94, j: 40, turn: true, name: '산책길 조우 팻말', need: { stamps: 8 }, stash: true },
    { id: 'cone_barricade', spr: 'cone_barricade', i: 86, j: 64, name: '라바콘 바리케이드', need: { stamps: 8 }, stash: true },
    { id: 'parasol_set', spr: 'parasol_set', i: 76, j: 82, name: '카페 파라솔', need: { stamps: 10 }, stash: true },
    { id: 'bubble_poop', spr: 'bubble_poop', face: 'R', both: true, wall: 'L', u: 24, h: 116, name: '오늘도 똥줍 말풍선', need: { retired: 1 }, stash: true },
    { id: 'trophy_poop', spr: 'trophy_poop', shelf: true, i: 46, j: 82, name: '황금 똥 트로피', need: { poop: 33 }, stash: true },
    { id: 'bubble_chihuahua', spr: 'bubble_chihuahua', face: 'R', both: true, wall: 'L', u: 38, h: 104, name: '참지않긔 말풍선', need: { retired: 1 }, stash: true },
    { id: 'leash_hook', spr: 'leash_hook', face: 'L', wall: 'L', u: 59, h: 60, name: '리드줄 걸이', need: { steady: 4 }, stash: true },
    { id: 'raincoat_rack', spr: 'raincoat_rack', i: 8, j: 70, name: '우비 옷걸이', need: { steady: 5 }, stash: true },
    { id: 'scroll_dogslife', spr: 'scroll_dogslife', face: 'R', both: true, wall: 'L', u: 64, h: 114, name: '개팔자 상팔자 포스터', need: { level: 2 }, stash: true },
    { id: 'treat_jar', spr: 'treat_jar', shelf: true, sh: 3, i: 8, j: 44, name: '간식 통', need: { photos: 5 }, stash: true },
    { id: 'neon_chihuahua', spr: 'neon_chihuahua', face: 'R', wall: 'L', u: 10, h: 96, name: '치와와 네온사인', need: { night: 7 }, stash: true },
    { id: 'nosework_mat', spr: 'nosework_mat', i: 44, j: 44, name: '노즈워크 매트', need: { sniff: 4 }, stash: true },
    { id: 'stroller', spr: 'stroller', i: 92, j: 8, mirror: true, name: '강아지 유모차', need: { long: 6 }, stash: true },
    { id: 'cart_bungeoppang', spr: 'cart_bungeoppang', i: 76, j: 24, name: '붕어빵 포장마차', need: { winter: 11 }, stash: true },
    // ── 11/24 꽉 찬 방(가르시아 "이런 느낌의 배치 가능하겠냐? 꽉 차 있고 선반 위에도 화분과 풀들이 … 선반 사이에 액자도" → "앱에 넣어 줘") — 19개 ──
    // 받은 그림(11/23 밤 시트)에 있었는데 아직 소품이 아니던 것(분홍 가시 공은 두 장이 같은 그림이라 하나). 모두 stash.
    // shelf: 붙박이 선반(SHELVES)에 올릴 수 있는 작은 것 — 끌어서 선반 가까이 놓으면 선반 위로(당근 인형·카페 컵·황금 똥 트로피·간식 통도).
    //   11/24 가르시아 "선반에 올리려고 끌었는데 안 올라가" → 뼈다귀·공 다섯·닭 인형·미용 바구니·물그릇·파란 식기도(선반 폭에 맞는 작은 것)
    //   sh = 처음 놓이는 선반 자리 번호(그 자리가 차 있으면 i·j 바닥에).
    // 생기는 조건은 Claude 제안(11/24) — 모두 "한 것". 산책 횟수 사이사이(2·6·7·9·11 …)를 채워 걸을수록 방이 꾸준히 찬다.
    { id: 'daisy', spr: 'plant_daisy', shelf: true, sh: 1, i: 18, j: 64, name: '데이지 화분', need: { stamps: 3 }, stash: true },
    { id: 'cactus', spr: 'plant_cactus', shelf: true, sh: 4, i: 32, j: 4, name: '선인장 화분', need: { walks: 7 }, stash: true },
    { id: 'bonsai', spr: 'plant_cherry_blossom', shelf: true, sh: 0, i: 3, j: 58, name: '벚나무 화분', need: { steady: 7 }, stash: true },
    // 걸이 화분은 모서리 왼쪽 천장에서(오른쪽은 오늘의 한 장 게시판 자리라) — 넝쿨이 위 선반 끝에 걸쳐 내려온다
    { id: 'hanging_plant', spr: 'plant_hanging', wall: 'L', u: 4, h: 124, name: '걸이 화분', need: { walks: 16 }, stash: true },
    { id: 'frame_dog', spr: 'frame_dog', face: 'R', wall: 'L', u: 10, h: 124, name: '강아지 초상화', need: { photos: 9 }, stash: true },
    { id: 'frame_gold', spr: 'frame_gold', face: 'L', wall: 'L', u: 60, h: 96, name: '물결 액자', need: { steady: 8 }, stash: true },
    { id: 'banner', spr: 'banner_flag_blue', face: 'R', wall: 'L', u: 56, h: 118, name: '파란 깃발 배너', need: { steady: 10 }, stash: true },
    { id: 'cushion_yellow', spr: 'cushion_yellow', i: 26, j: 30, name: '노란 꽃 방석', need: { walks: 9 }, stash: true },
    { id: 'cushion_blue', spr: 'cushion_blue', i: 40, j: 86, name: '파란 줄무늬 방석', need: { walks: 14 }, stash: true },
    { id: 'cushion_pink', spr: 'cushion_pink', i: 30, j: 40, name: '분홍 꽃 방석', need: { walks: 18 }, stash: true },
    { id: 'cushion_mint', spr: 'cushion_cafe_mint', i: 96, j: 48, name: '민트 뼈다귀 방석', need: { shop: 4 }, stash: true },
    { id: 'water_bowl', spr: 'water_bowl_blue', shelf: true, i: 18, j: 44, name: '물그릇', need: { walks: 2 }, stash: true },
    { id: 'feeder_blue', spr: 'feeder_blue_2bowl', shelf: true, i: 12, j: 78, name: '파란 식기', need: { walks: 24 }, stash: true },
    { id: 'basket_wicker', spr: 'basket_wicker_carrot', i: 88, j: 54, name: '당근 라탄 바구니', need: { walks: 27 }, stash: true },
    { id: 'rope', spr: 'toy_rope_blue', i: 76, j: 66, name: '밧줄 장난감', need: { walks: 6 }, stash: true },
    { id: 'ball_tennis', spr: 'ball_tennis', shelf: true, i: 70, j: 28, name: '테니스공', need: { walks: 11 }, stash: true },
    { id: 'ball_watermelon', spr: 'ball_watermelon', shelf: true, i: 94, j: 62, name: '수박 공', need: { walks: 13 }, stash: true },
    { id: 'ball_pastel', spr: 'ball_pastel', shelf: true, i: 84, j: 72, name: '무지개 공', need: { walks: 17 }, stash: true },
    { id: 'ball_spiky', spr: 'ball_spiky_pink_1', shelf: true, i: 60, j: 74, name: '분홍 가시 공', need: { walks: 21 }, stash: true },
    // ── 11/30 역할 소품(가르시아가 프롬프트로 받은 그림 — _dev/azit-role-items.py, 원본 sian-ref/azit-role) ──
    // [아지트]에서 우리 개에게 개사장님 역할을 입히면 생긴다(산책 없이 — 역할은 산책을 묻지 않는다, hq DECISIONS 11/30). 역할을 벗으면 방에서도 빠지고
    // (자리는 기억), 다시 입히면 그 자리로. 책상 명패는 빈 판(뒤집어도 거울 글씨가 안 되게) · 커피 머신은 우리 개가 가서 놀 때 내리는 그림(coffee_machine_on)으로.
    { id: 'desk_boss', spr: 'desk_boss', i: 44, j: 34, name: '사장님 책상', need: { roleBoss: 1 }, stash: true },
    { id: 'coffee_machine', spr: 'coffee_machine', i: 10, j: 50, name: '커피 머신', need: { roleCafe: 1 }, stash: true },
    // 11/30 개요리사 소품(가르시아 "요리사도 넣을 거고 김치도" → 받은 그림, _dev/azit-role-items.py chef) — 주방 세트 · 김치 항아리(놀 때 뚜껑 연 그림) · 김치 접시.
    // 김치·음식은 집사(엄마) 몫 — 강아지가 먹는 모습은 넣지 않는다(마늘·고춧가루)
    { id: 'kitchen_chef', spr: 'kitchen_chef', i: 40, j: 12, name: '주방 세트', need: { roleChef: 1 }, stash: true },
    { id: 'hood_chef', spr: 'hood_chef', face: 'R', wall: 'R', u: 41, h: 57, name: '주방 후드', need: { roleChef: 1 }, stash: true },   // 주방 세트 위 벽
    { id: 'kimchi_jar', spr: 'kimchi_jar', i: 90, j: 16, name: '김치 항아리', need: { roleChef: 1 }, stash: true },
    { id: 'kimchi_plate', spr: 'kimchi_plate', i: 70, j: 30, name: '김치 접시', need: { roleChef: 1 }, stash: true },
    // ── 12/01 새 소품(가르시아 11/30 "선반 위치를 조절하게 · 선반 3가지 늘리고 · 주크박스·망원경·지붕 있는 개집·거울" → 받은 그림, _dev/azit-more-items.py) ──
    // 12/01 기본 나무 벽 선반 둘 — 방 그림에 붙어 있던 붙박이 선반(예전 SHELVES 0~5)을 옮기는 선반으로(가르시아 11/30 "선반 위치를 조절하게").
    // 처음 자리는 예전 선반 자리, 자리 번호도 예전 그대로(0~2 위 · 3~5 아래)라 선반에 올려 둔 소품·모델하우스 배치가 그대로 남는다. 누구나 처음부터 있음
    // 자리 폭 24(12/05 가르시아 "똥 트로피랑 금색 트로피도 선반 위에 안 올라가" — 20이면 트로피 24·황금 똥 트로피 23점이 못 올라감)
    { id: 'shelf_up', spr: 'shelf_wall', face: 'R', wall: 'R', u: 19.4, h: 88, name: '나무 벽 선반', need: {}, base: true,   // 12/11 가르시아 "첫 선반 위치 좀 더 아래로" — 100.4 → 88(옮겨 둔 사람은 그대로)
      slot0: 0, slots: [[20, 10, 24], [38, 16, 24], [56, 23, 24]] },
    { id: 'shelf_low', spr: 'shelf_wall', face: 'R', wall: 'R', u: 19.4, h: 66, name: '나무 벽 선반(아래)', need: {}, base: true, stash: true,   // 12/11 처음 방엔 선반 하나만(새로 온 사람은 [내 소품]에)
     
      slot0: 3, slots: [[20, 10, 24], [38, 16, 24], [56, 23, 24]] },
    // 옮기는 선반 — slots = 소품을 올리는 자리 [x, y(윗면 줄), 폭, 높이 한도](선반 그림 왼쪽 위에서 방 점, 뒤집으면 좌우로), slot0 = 자리 번호 시작
    // (붙박이 선반 0~5와 안 겹치게 — 저장한 자리 {shelf: 번호}). 선반을 옮기면 올린 소품이 같이 간다(azit.html slotsOf). 바닥 선반 위 소품은 선반 바로 앞 순서로 그린다
    // 12/01 2단 → 1단(가르시아 "1단 수납으로 해야겠네 — 가운데 선반을 뚫고 있어서" → 받은 흰 수납장, _dev/azit-items-1201b.py). 자리 번호 10~13만(예전 14·15에 둔 소품은 바닥으로)
    { id: 'shelf_cubby', spr: 'shelf_cubby', i: 60, j: 6, name: '1단 수납장', need: { walks: 9 }, stash: true,
      slot0: 10, slots: [[13, 10, 24], [43, 23, 24], [28, 16.5, 30]] },   // 12/23 가르시아 "흰색 수납장 위에 소품을 올려놓는 공간" — 윗면 셋(뒤·앞·가운데). 예전 아래 칸 둘은 지금 그림에 없는 칸이라 뺌(가운데 = 예전 12번)
    { id: 'shelf_ladder', spr: 'shelf_ladder', i: 6, j: 64, name: '사다리 선반', need: { walks: 15 }, stash: true,
      slot0: 20, slots: [[19, 14, 16], [18, 27, 17, 16], [17, 40, 18, 16], [17, 53, 20, 16]] },
    // 12/07 가르시아 "구름선반은 에셋에서 제거해 줘" — gone: 아무도 갖지 않음(관리자도)·선물·목록·친구 방에서 빠짐. 줄은 남겨 둠(친구에게 가는 방 글자가 목록 순서 번호라)
    { id: 'shelf_cloud', spr: 'shelf_cloud', gone: true, face: 'R', wall: 'L', u: 56, h: 78, name: '구름 벽 선반', need: { walks: 4 }, stash: true,
      slot0: 30, slots: [[12, 17, 16], [26, 24, 16]] },
    { id: 'record_player', spr: 'record_player', shelf: true, i: 30, j: 58, name: '레코드 플레이어', need: { walks: 12 }, stash: true },   // 놀면 도는 그림(record_player_on)
    { id: 'telescope', spr: 'telescope', i: 64, j: 8, name: '망원경', need: { night: 4 }, stash: true },   // 창(오른쪽 벽) 아래에서 창 쪽을 본다
    { id: 'house_roof', spr: 'house_roof', i: 22, j: 62, name: '지붕 있는 개집', need: { walks: 26 }, stash: true },   // 들어가면 입구로 얼굴만(azit.html RIDES)
    { id: 'mirror_wall', spr: 'mirror_wall', face: 'R', wall: 'L', u: 30, h: 70, name: '거울', need: { walks: 6 }, stash: true },
    // 12/01 작은 테이블 · 커피잔(가르시아 "작은 테이블도 하나" → 받은 그림 "추가해 줘", _dev/azit-items-1201b.py) — 테이블은 위판에 소품 셋을 올리는 바닥 선반
    { id: 'table_small', spr: 'table_small', i: 70, j: 40, name: '작은 테이블', need: { walks: 8 }, stash: true,
      slot0: 40, slots: [[25, 7, 24], [19, 14, 16], [32, 14, 16]] },   // 뒤 하나(레코드도) · 앞 둘
    // 커피잔 다섯(12/01 가르시아 "커피 머신에서 커피를 만들면 커피를 자동으로 에셋에 추가 · 들고 다닐 수 있게 · 5잔까지") — 내 방에서 우리 개가
    // 커피를 다 내릴 때마다 한 잔씩 방(머신 옆 바닥)에 놓인다(azit.html brewDone). 다른 소품처럼 옮기고 선반·테이블에 올린다. 한 번 생긴 잔은 역할을 벗어도 남는다
    { id: 'coffee_cup', spr: 'coffee_cup', shelf: true, i: 74, j: 52, name: '커피잔', need: { cups: 1 } },
    { id: 'coffee_cup2', spr: 'coffee_cup', shelf: true, i: 74, j: 52, name: '커피잔(둘째)', need: { cups: 2 } },
    { id: 'coffee_cup3', spr: 'coffee_cup', shelf: true, i: 74, j: 52, name: '커피잔(셋째)', need: { cups: 3 } },
    { id: 'coffee_cup4', spr: 'coffee_cup', shelf: true, i: 74, j: 52, name: '커피잔(넷째)', need: { cups: 4 } },
    { id: 'coffee_cup5', spr: 'coffee_cup', shelf: true, i: 74, j: 52, name: '커피잔(다섯째)', need: { cups: 5 } },
    // 12/02 개주부 소품 — 맨 뒤에 붙인다(방 모습 글자 snapshot이 목록 순서 번호라 가운데 끼우면 친구에게 가는 방이 밀린다)
    //   (가르시아 "개주부부터" → job-props-sian.html 프롬프트로 받은 그림, _dev/azit-house-items.py) — 빨래 바구니(들어가 얼굴만 — azit.html RIDES)
    // · 청소기(옆에 가면 켜지고(vacuum_on) 우리 개는 화들짝). 개주부 역할을 입히면 생긴다
    { id: 'laundry_basket', spr: 'laundry_basket', i: 30, j: 70, name: '빨래 바구니', need: { roleHouse: 1 }, stash: true },
    { id: 'vacuum', spr: 'vacuum', i: 62, j: 20, name: '청소기', need: { roleHouse: 1 }, stash: true },
    // 12/04 입주 선물 개껌(가르시아 "개껌으로 할까 — 원조 뼈다귀는 나중에 특별한 방법으로") — 첫 아지트 소개(azit-tour.js) 입주식에서 받는다.
    // 그림은 받기 전까지 뼈다귀 그림을 빌려 씀(받으면 spr만 바꿈). 던질 수 있음(azit.html BALLS)
    // 같은 날 가르시아 "개벽다구만 나오니까 유저를 놀리는 기분" → 입주 선물은 케이크(그 자리에서 먹음)·문패로 바꾸고 개껌은 원조 멍주민 몫만(이미 받은 사람은 남음)
    { id: 'chew', spr: 'toy_bone', shelf: true, i: 64, j: 76, name: '개껌', need: { retired: 1 } },   // 12/23 뼈다귀와 같은 그림이라 새로 안 줌(이미 받은 사람은 그대로)
    // 12/04 초창기 강아지 명패(가르시아 "원조 멍주민") — 2026년 안에 온 강아지만. 그림은 받기 전까지 금색 액자를 빌려 씀(받으면 spr만 바꿈)
    // 12/23 가르시아 "명패를 제거하고 입주식에서 빼자"(글씨가 깨져 보여서) — 원조 명패·문패 둘 다 gone: 이미 받은 사람 방에서도 빠짐. 줄은 남김(방 공유 글자가 줄 차례로 셈)
    { id: 'plaque_early', spr: 'plaque_early', gone: true, face: 'R', both: true, wall: 'L', u: 46, h: 70, name: '원조 멍주민 명패', need: { early: 1, walks: 2 } },   // 12/23 가르시아 "너무 구석이야 — 시계 아래 왼쪽 여유 있는 공간쯤"
    // 12/04 입주 선물 문패(가르시아 "케이크 + ○○네 집 문패") — 입주식에서 받는다. 판에 그 방 강아지 이름 + "네 아지트"(12/04 저녁, 처음엔 "네 집")를 앱이 써 넣음(azit.html namedPlate).
    // 그림은 받기 전까지 임시 나무 판(sian-ref/azit-asset/nameplate_temp.png → _dev/azit-asset.py --width 34 --kind wall)
    // 12/04 밤 가르시아 "문패 다는 자리는 방문 위 · 벽 각도대로" — 왼쪽 벽 문 위(u 78.6 = 문 가운데), 그림은 왼쪽 벽 기울기(face 'L')
    { id: 'nameplate', spr: 'nameplate', gone: true, face: 'L', wall: 'L', u: 78.6, h: 92, name: '우리 아지트 문패', need: { tour: 1 } },
    // 12/09 공원 소품(켜고 걸으면 더 2단계 — 가르시아 "2단계 공원 소품 프롬프트" → 받은 그림, _dev/park-items.py) — 서로 다른 공원 1·3·5곳(walk-merit.js parks).
    // 96번째부터라 친구에게 가는 방 모습 글자(snapshot)엔 안 실림(내 방에서만). 가로등은 톡 = 켜고 끄기(azit.html parkLampOn), 벤치엔 우리 개가 앉음(SEATS)
    { id: 'park_bench', spr: 'park_bench', i: 66, j: 60, mirror: true, name: '공원 벤치', need: { parks: 1 }, stash: true },
    { id: 'park_lamp', spr: 'park_lamp', i: 88, j: 34, name: '공원 가로등', need: { parks: 3 }, stash: true },
    { id: 'park_tree', spr: 'park_tree', i: 12, j: 86, name: '공원 나무', need: { parks: 5 }, stash: true },
    // 12/10 모델하우스 2단계 그림(가르시아가 받은 열 장 — _dev/house-items.py) — need.house: 모델하우스에서만(사용자는 안 가짐, 관리자만 꾸미기에)
    { id: 'house_sofa', spr: 'house_sofa', i: 50, j: 20, mirror: true, name: '소파', need: { house: 1 }, stash: true },
    { id: 'house_rug', spr: 'house_rug', decal: true, move: true, tapWalk: true, i: 60, j: 50, mirror: true, name: '큰 러그', need: { house: 1 }, stash: true },
    { id: 'house_plant', spr: 'house_plant', i: 14, j: 12, name: '큰 화분', need: { house: 1 }, stash: true },
    { id: 'house_counter', spr: 'house_counter', i: 128, j: 18, mirror: true, name: '주방 카운터', need: { house: 1 }, slot0: 50, slots: [[55, 31, 20], [88, 49, 18]], stash: true },
    { id: 'house_fridge', spr: 'house_fridge', i: 160, j: 14, mirror: true, name: '냉장고', need: { house: 1 }, stash: true },
    { id: 'house_table', spr: 'house_table', i: 128, j: 60, mirror: true, name: '식탁', need: { house: 1 }, slot0: 54, slots: [[30, 26, 18], [60, 16, 18]], stash: true },
    { id: 'house_coffee_table', spr: 'house_coffee_table', i: 56, j: 52, mirror: true, name: '거실 테이블', need: { house: 1 }, slot0: 56, slots: [[18, 18, 18], [34, 13, 18], [50, 18, 18]], stash: true },
    { id: 'house_sideboard', spr: 'house_sideboard', i: 96, j: 14, mirror: true, name: '수납장', need: { house: 1 }, slot0: 52, slots: [[24, 10, 18], [40, 18, 18]], stash: true },
    { id: 'house_cabinet', spr: 'house_cabinet', face: 'R', wall: 'R', u: 128, h: 120, name: '벽 찬장', need: { house: 1 }, stash: true },
    { id: 'house_chair', spr: 'house_chair', i: 112, j: 62, mirror: true, name: '식탁 의자', need: { house: 1 }, stash: true },
    { id: 'house_bench', spr: 'house_bench', i: 14, j: 60, mirror: true, name: '현관 벤치', need: { house: 1 }, stash: true },
    { id: 'house_aircon', spr: 'house_aircon', face: 'R', wall: 'R', u: 40, h: 140, name: '에어컨', need: { house: 1 }, stash: true },
    { id: 'house_bush', spr: 'house_bush', i: 150, j: 84, name: '작은 덤불', need: { house: 1 }, stash: true },
    { id: 'house_fence', spr: 'house_fence', i: 140, j: 90, mirror: true, name: '울타리', need: { house: 1 }, stash: true },
    { id: 'house_kettle', spr: 'house_kettle', shelf: true, i: 120, j: 14, name: '주전자', need: { house: 1 }, stash: true },
    { id: 'house_pot', spr: 'house_pot', shelf: true, i: 134, j: 14, name: '냄비', need: { house: 1 }, stash: true },
    { id: 'house_plates', spr: 'house_plates', shelf: true, i: 126, j: 60, name: '접시', need: { house: 1 }, stash: true },
    { id: 'house_board', spr: 'house_board', shelf: true, i: 140, j: 14, name: '도마', need: { house: 1 }, stash: true },
    { id: 'house_vase', spr: 'house_vase', shelf: true, i: 56, j: 52, name: '꽃병', need: { house: 1 }, stash: true },
    { id: 'house_fruit', spr: 'house_fruit', shelf: true, i: 132, j: 60, name: '딸기 바구니', need: { house: 1 }, stash: true },
    { id: 'house_doormat', spr: 'house_doormat', decal: true, move: true, tapWalk: true, i: 10, j: 30, name: '현관 매트', need: { house: 1 }, stash: true },
    { id: 'house_shoes', spr: 'house_shoes', i: 18, j: 40, name: '신발', need: { house: 1 }, stash: true },
    { id: 'house_bag', spr: 'house_bag', i: 22, j: 70, name: '산책 가방', need: { house: 1 }, stash: true },
    { id: 'house_clock', spr: 'house_clock', face: 'L', wall: 'R', u: 90, h: 140, name: '벽시계', need: { house: 1 }, stash: true },
    { id: 'house_calendar', spr: 'house_calendar', face: 'L', wall: 'R', u: 110, h: 110, name: '달력', need: { house: 1 }, stash: true },
    { id: 'house_robot', spr: 'house_robot', i: 80, j: 70, name: '로봇 청소기', need: { walks: 21 }, stash: true },   // 12/14 가르시아 "로봇 청소기 선물 상자 소품으로" — 모델하우스 전용에서 풂
    { id: 'house_lavender', spr: 'house_lavender', i: 160, j: 70, name: '라벤더 화분', need: { house: 1 }, stash: true },
    { id: 'house_flowers', spr: 'house_flowers', i: 150, j: 70, name: '꽃밭', need: { house: 1 }, stash: true },
    { id: 'house_tap', spr: 'house_tap', i: 166, j: 60, name: '정원 수도', need: { house: 1 }, stash: true },
    { id: 'house_umbrella', spr: 'house_umbrella', i: 10, j: 74, name: '우산꽂이', need: { house: 1 }, stash: true },
    { id: 'house_blanket', spr: 'house_blanket', i: 50, j: 20, name: '담요 바구니', need: { house: 1 }, stash: true },
    { id: 'house_stones', spr: 'house_stones', decal: true, move: true, tapWalk: true, i: 150, j: 80, name: '디딤돌', need: { house: 1 }, stash: true },
    // 12/10 더 받은 넷 — 가르시아 "소파 양옆에 우퍼 스피커 · 러그 위 작은 테이블에 소품 · 오른쪽 모서리에 싱크대"
    { id: 'house_lcounter', spr: 'house_lcounter', i: 140, j: 24, mirror: true, name: 'ㄱ자 주방', need: { house: 1 }, slot0: 60, slots: [[32, 36, 20], [74, 22, 20], [100, 24, 20], [152, 50, 20]], stash: true },
    { id: 'house_hood', spr: 'house_hood', wall: 'R', face: 'R', u: 150, h: 120, name: '레인지 후드', need: { house: 1 }, stash: true },
    { id: 'house_speaker', spr: 'house_speaker', i: 14, j: 10, mirror: true, name: '크림 스피커', need: { house: 1 }, stash: true },
    { id: 'house_speaker2', spr: 'house_speaker', i: 84, j: 10, mirror: true, name: '크림 스피커', need: { house: 1 }, stash: true },
    { id: 'house_chair2', spr: 'house_chair2', i: 120, j: 66, mirror: true, name: '방석 의자', need: { house: 1 }, stash: true },
    { id: 'house_chair3', spr: 'house_chair2', i: 96, j: 76, mirror: true, name: '방석 의자', need: { house: 1 }, stash: true },
    // 12/10 개 침대 넷·스탠드 에어컨(가르시아 "추가한 에셋들가지고 분위기에 맞게 한번더 구성" — _dev/house-items.py) — 침대엔 앉음(azit.html SEATS)
    { id: 'house_bed_round', spr: 'house_bed_round', i: 40, j: 70, mirror: true, name: '둥근 개 침대', need: { house: 1 }, stash: true },
    { id: 'house_bed_square', spr: 'house_bed_square', i: 60, j: 70, mirror: true, name: '네모 개 침대', need: { house: 1 }, stash: true },
    { id: 'house_bed_flat', spr: 'house_bed_flat', i: 80, j: 70, mirror: true, name: '납작 방석', need: { house: 1 }, stash: true },
    { id: 'house_bed_fluffy', spr: 'house_bed_fluffy', i: 100, j: 70, mirror: true, name: '복슬 도넛 침대', need: { house: 1 }, stash: true },
    { id: 'house_aircon_stand', spr: 'house_aircon_stand', i: 20, j: 20, mirror: true, name: '스탠드 에어컨', need: { house: 1 }, stash: true },
    // 12/11 멍카페 10단계 보상(가르시아 "10단계는 깨기 어렵게 · 보상도 배치 소품으로") — 러시·단골 어느 쪽이든 10단계를 깨면(별 하나 이상) · 가게 바 카운터 그림
    { id: 'cafe_bar', spr: 'cafe_bar', i: 30, j: 60, mirror: true, name: '멍카페 바 카운터', need: { cafe10: 1 }, stash: true },
    // 12/13 전봇대(가르시아 "에셋으로 전봇대 추가해줘. 뜬금없는 재미야" — 그림 AI 없이 코드로 그린 카툰 _dev/pole-art.py) — 산책 선물 카드 소품, 우리 개가 킁킁 뒤 영역 표시(azit.html REACT·trActDone)
    { id: 'pole', spr: 'pole', i: 22, j: 26, mirror: true, name: '동네 전봇대', need: { walks: 19 }, stash: true },
    // 12/15 왈슨 배구공(가르시아 "장난감으로 넣어주고 기믹도" — 왈슨이 윌슨을 아는 느낌, 상표·손바닥 얼굴 대신 발바닥 얼굴) — 처음 방 장난감(starter),
    //   던지면 우리 개가 "왈슨! 어디 가!" 하며 쫓아감(azit.html VOLLEY)
    { id: 'volleyball', spr: 'volleyball', shelf: true, i: 46, j: 70, name: '왈슨 배구공', need: {}, stash: true },   // 12/23 가르시아 "배구공도 처음부터 주지 마 — 나중에 제공되게" → 걸은 날 11일 이정표(MILESTONES)
    // 12/16 간식 선반(가르시아 "간식 선반은 늘려서 넣어줘" → "간식선반으로 바꾸고" — 받은 판 세로 1.23배, _dev/jar-shelf-cut.py) — 걸은 날 40일 이정표.
    //   빈 병 열두 개에 앱이 간식을 그려 넣고(azit.html jarFill), 톡 하면 우리 개가 조르고 간식이 날아와 냠(간식 통과 같은 길 — 하루 3번)
    { id: 'jar_shelf', spr: 'jar_shelf', face: 'L', wall: 'L', u: 40, h: 62, name: '간식 선반', need: { days: 40 }, stash: true },
    // 12/16 가르시아 "미리 만들어 둔 개크·개흐를 보상 에셋으로 맛보게 · 나도 저렇게 만들어 보고 싶게" — 명화 패러디 액자 둘(_dev/masterpiece-frames.py, 걸은 날 이정표), 톡 = 감상 카드(azit.html artView)
    { id: 'art_gogh', spr: 'art_gogh', face: 'L', wall: 'L', u: 74, h: 96, name: '명화 「개흐의 자화상」', need: { days: 8 }, stash: true },
    { id: 'art_munch', spr: 'art_munch', face: 'L', wall: 'L', u: 88, h: 96, name: '명화 「개크의 절규」', need: { days: 20 }, stash: true },
    // 12/21 포근한 밤 소품(가르시아가 받은 그림 열둘 — _dev/cozy-items.py, 시안 azit-cozy-sian.html): 처음엔 모두에게 → 12/22 작은 다섯은 선물 상자(GIFT_POOL)·벽난로 14일·텐트 45일·책장 50일(MILESTONES), 시즌 넷만 모두에게. 생기면 넣어 둠. 켜고 끄는 다섯은 azit.html COZY_LIT
    { id: 'cozy_fireplace', spr: 'cozy_fireplace', i: 50, j: 8, mirror: true, name: '벽난로', slot0: 70, slots: [[22, 11, 26], [40, 19, 26], [58, 27.5, 26], [74, 35, 22]], stash: true },
    { id: 'cozy_tent', spr: 'cozy_tent', i: 30, j: 44, mirror: true, name: '담요 텐트', stash: true },
    { id: 'cozy_tree', spr: 'cozy_tree', i: 86, j: 14, mirror: true, name: '크리스마스 트리', need: { until: XMAS_END }, stash: true },
    { id: 'cozy_garland', spr: 'cozy_garland', face: 'R', wall: 'R', u: 40, h: 150, name: '전구 가랜드', need: { until: XMAS_END }, stash: true },
    { id: 'cozy_lantern', spr: 'cozy_lantern', shelf: true, i: 22, j: 66, mirror: true, name: '촛불 랜턴', stash: true },
    { id: 'cozy_bookshelf', spr: 'cozy_bookshelf', i: 14, j: 8, mirror: true, name: '책장', slot0: 80, slots: [[12, 9.5, 24], [27, 17, 30], [41, 24, 24]], stash: true },
    { id: 'cozy_basket', spr: 'cozy_basket', i: 68, j: 14, mirror: true, name: '포근한 담요 바구니', stash: true },
    { id: 'cozy_gifts', spr: 'cozy_gifts', i: 94, j: 26, mirror: true, name: '선물 상자', need: { until: XMAS_END }, stash: true },
    { id: 'cozy_cocoa', spr: 'cozy_cocoa', i: 54, j: 54, mirror: true, name: '코코아 쟁반', stash: true },
    { id: 'cozy_blanket', spr: 'cozy_blanket', i: 48, j: 30, mirror: true, name: '체크 담요 방석', stash: true },
    { id: 'cozy_rug', spr: 'cozy_rug', decal: true, move: true, tapWalk: true, i: 56, j: 50, mirror: true, name: '노르딕 러그', stash: true },
    { id: 'cozy_wreath', spr: 'cozy_wreath', face: 'L', wall: 'L', u: 50, h: 110, name: '리스', need: { until: XMAS_END }, stash: true },
    // 12/21 별빛 프로젝터(가르시아 "한 달 정산은 영화 틀어 주는 게 맞다" → "프로젝터 선물 만들기") — 처음 별자리를 완성한 달(걸은 날 8일)에 옴.
    //   톡 = 그 달 산책 영화(film.html — 장면 고르기는 walk-film.js). 그림은 받은 카툰 끈 판(icons/soft/film/projector_off)
    { id: 'projector', spr: 'projector', i: 84, j: 30, name: '별빛 프로젝터', need: { films: 1 }, stash: true },
    // 12/22 벽 소품 다섯(가르시아 "추천 다섯으로 정하고" → 받은 그림 — _dev/fun5-cut.py): 우리 개 얼굴·이름·치운 횟수를 앱이 얹음(azit.html FUN). 말풍선 넷·집사의 삶 판넬(need.retired) 대신
    { id: 'wanted', spr: 'wanted', face: 'R', both: true, wall: 'L', u: 40, h: 96, name: '현상수배 전단', stash: true },
    { id: 'award', spr: 'award', face: 'R', both: true, wall: 'L', u: 26, h: 100, name: '칭찬 상장', need: { poop: 6 }, stash: true },
    { id: 'magazine', spr: 'magazine', face: 'R', both: true, wall: 'L', u: 50, h: 96, name: '잡지 표지 액자', stash: true },
    { id: 'neon_walk', spr: 'neon_walk', face: 'R', both: true, wall: 'L', u: 30, h: 108, name: '산책 네온사인', stash: true },
    { id: 'throne', spr: 'throne', face: 'R', both: true, wall: 'L', u: 60, h: 98, name: '왕좌 초상화', stash: true },
    // 12/25 호텔 세트(가르시아 "호텔예약 감성을 활용" → 받은 그림 — _dev/hotel-items.py). 받는 날은 아래 MILESTONES 22·26·27·29일(12/25 가르시아 "추천대로 앱에 넣기")
    { id: 'hotel_bed', spr: 'hotel_bed', i: 36, j: 46, mirror: true, name: '호텔 침대', need: { house: 1 }, slot0: 95, slots: [[106, 66, 56]], stash: true },
    { id: 'hotel_headboard', spr: 'hotel_headboard', face: 'L', wall: 'L', u: 27, h: 32, name: '침대 머리판', need: { house: 1 }, slot0: 90, slots: [[20, 50, 20], [58, 31, 20], [96, 12, 20]], stash: true },
    { id: 'hotel_pendant', spr: 'hotel_pendant', face: 'L', wall: 'L', u: 60, h: 102, name: '천장 조명', need: { house: 1 }, stash: true },
    { id: 'hotel_table', spr: 'hotel_table', i: 10, j: 72, name: '원목 협탁', need: { house: 1 }, slot0: 94, slots: [[19, 13, 32]], stash: true },
    { id: 'hotel_lamp', spr: 'hotel_lamp', shelf: true, i: 20, j: 74, name: '버섯 램프', need: { house: 1 }, stash: true },
    { id: 'hotel_art', spr: 'hotel_art', face: 'L', wall: 'L', u: 27, h: 98, name: '파란 발바닥 그림', need: { house: 1 }, stash: true },
    { id: 'hotel_art_black', spr: 'hotel_art_black', face: 'L', wall: 'L', u: 27, h: 98, name: '먹 발바닥 그림', need: { house: 1 }, stash: true },
    { id: 'hotel_bolster', spr: 'hotel_bolster', shelf: true, i: 60, j: 70, mirror: true, name: '파란 줄무늬 베개', need: { house: 1 }, stash: true },
    { id: 'hotel_bolster_brown', spr: 'hotel_bolster_brown', shelf: true, i: 60, j: 80, mirror: true, name: '갈색 줄무늬 베개', need: { house: 1 }, stash: true },
    // 12/30 모던·시크(가르시아 "모던하고 시크한데 20·30일 수도 있는 소품" → 받은 그림 — _dev/cute-items.py)
    { id: 'chic_sofa', spr: 'chic_sofa', i: 50, j: 20, mirror: true, name: '차콜 소파', need: { house: 1 }, stash: true },
    { id: 'chic_cabinet', spr: 'chic_cabinet', i: 90, j: 14, mirror: true, name: '스틸 수납장', need: { house: 1 }, slot0: 98, slots: [[24, 27, 22], [50, 13.5, 22]], stash: true },
    { id: 'chic_lamp', spr: 'chic_lamp', i: 14, j: 14, mirror: true, name: '아치 조명', need: { house: 1 }, stash: true },
    { id: 'chic_table', spr: 'chic_table', i: 60, j: 60, name: '유리 협탁', need: { house: 1 }, slot0: 97, slots: [[21, 11, 28]], stash: true },
    // 12/30 무난한 가구(가르시아 "2030 여성들이 가지고 싶어하는 가구 … 무난한 버전" → 받은 그림 — _dev/cute-items.py plain)
    { id: 'plain_vanity', spr: 'plain_vanity', i: 14, j: 40, mirror: true, name: '화장대', need: { house: 1 }, slot0: 101, slots: [[46, 49, 22]], stash: true },
    { id: 'plain_stool', spr: 'plain_stool', i: 28, j: 44, name: '화장대 스툴', need: { house: 1 }, stash: true },
    { id: 'plain_mirror', spr: 'plain_mirror', i: 10, j: 60, mirror: true, name: '아치 전신거울', need: { house: 1 }, stash: true },
    { id: 'plain_beanbag', spr: 'plain_beanbag', i: 60, j: 60, mirror: true, name: '빈백', need: { house: 1 }, stash: true },
    { id: 'plain_rack', spr: 'plain_rack', i: 50, j: 14, mirror: true, name: '드레스룸 행거', need: { house: 1 }, stash: true },
    { id: 'plain_bed', spr: 'plain_bed', i: 40, j: 40, mirror: true, name: '낮은 침대', need: { house: 1 }, stash: true },
    { id: 'plain_armchair', spr: 'plain_armchair', i: 40, j: 20, mirror: true, name: '둥근 의자', need: { house: 1 }, stash: true },
    { id: 'plain_drawers', spr: 'plain_drawers', i: 80, j: 14, mirror: true, name: '버터 캐비닛', need: { house: 1 }, slot0: 100, slots: [[23, 13, 28]], stash: true },
    // 12/30 가르시아 "꽃 전등 말고 일반 무드의 전등도 살려서 선택할수 있게" — 튤립 조명으로 바꾸기 전 천 갓 스탠드. 튤립과 같은 날 같이 생기고(넣어 둠) [바꾸기]로 갈아 끼움
    { id: 'lamp_basic', spr: 'lamp_basic', i: 12, j: 26, mirror: true, name: '스탠드 조명', need: { steady: 1 }, stash: true }
  ];
  // 12/14 별빛 에디션(가르시아 "별무늬로해서 넣어줘" — 시안 starlight-sian.html): 그 달 별자리(walk-stars.js THEMES)를 완성하면(걸은 날 8일)
  //   그 달 짝 소품의 별빛판 — 그림은 새로 받지 않고 원래 소품 그림에 앱이 남색 밤빛·금빛 테·별 무늬를 입힘(azit.html starArt).
  //   소품 id star_<달 이름>, 그림 이름 star_<원래 그림>(앉기·눕기·놀기 같은 동작은 원래 소품 것을 그대로 — azit.html 별빛 블록).
  //   실적은 명예로만(실물·공짜로 안 바꿈) · 한정판이라 그 달을 놓치면 열두 달 뒤 같은 별자리 달에 다시
  // 12/14 가르시아 "별빛에디션 효과는 보류해야겟어 너무 정적이야 생각햇던거랑 다르다" — 보류. 다시 열 땐 true(그림 효과부터 다시 — azit.html starArt·drawStarlight)
  var STAR_ED_ON = false;
  var STAR_ED = [['sit', 'cushion_yellow', '노란 방석'], ['walk', 'house_bag', '산책 가방'], ['bone', 'bone_toy', '뼈다귀'], ['beg', 'treat_jar', '간식 통'],
    ['tree', 'park_tree', '공원 나무'], ['bow', 'ball_tennis', '테니스공'], ['house', 'house_roof', '지붕 있는 개집'], ['umbrella', 'house_umbrella', '우산꽂이'],
    ['lie', 'house_bed_round', '둥근 개 침대'], ['bowl', 'bowl', '밥그릇'], ['shoes', 'house_shoes', '신발'], ['pole', 'pole', '동네 전봇대']];
  STAR_ED.forEach(function (a) {
    var b = byIdRaw(a[1]); if (!b) return;
    var it = { id: 'star_' + a[0], spr: 'star_' + b.spr, i: b.i, j: b.j, name: '별빛 ' + a[2], need: { star: a[0] }, stash: true, star: a[0], base: b.id };
    if (!STAR_ED_ON) it.gone = true;   // 보류 중엔 아무도 갖지 않음(관리자도) — 목록·선물·친구 방에서 빠짐, 줄은 남김
    ['shelf', 'sh', 'mirror'].forEach(function (k) { if (b[k] != null) it[k] = b[k]; });
    ITEMS.push(it);
  });
  function byIdRaw(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  var CUPS = ['coffee_cup', 'coffee_cup2', 'coffee_cup3', 'coffee_cup4', 'coffee_cup5'], CUP_KEY = 'walson_azit_cups';
  var TOUR_GIFT = 'walson_tour_gift';   // 12/04 입주 선물(처음 개껌 → 같은 날 문패)을 받았나 — 첫 아지트 소개 입주식에서 1
  function tourGift() { try { return localStorage.getItem(TOUR_GIFT) ? 1 : 0; } catch (e) { return 0; } }
  // 초창기 강아지(12/04 가르시아 "12월 31일 전까지") — EARLY_END(이날 포함)까지 이 휴대폰에서 왈슨을 쓴 적이 있으면.
  // 그 사이에 열면 표시(walson_early)를 남기고, 표시가 없어도 그때까지의 산책·연 날 기록이 있으면 초창기로 본다(기록 옮기기 파일에도 실림)
  var EARLY_END = '2026-12-31', EARLY_KEY = 'walson_early';
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tourPending() {   // 첫 아지트 소개(azit.html?tour=1)가 입주식 전인가 — 그동안은 입주 선물을 방에 두지 않는다
    try {
      var o = JSON.parse(localStorage.getItem('walson_tour_v1') || 'null'), pre = ['sky', 'house', 'cer'];
      if (/[?&]tour=1/.test(location.search)) return !o || /[?&]again=1/.test(location.search) || pre.indexOf(o.s) >= 0;
      return !!(o && pre.indexOf(o.s) >= 0);
    } catch (e) { return false; }
  }
  function earlyUser() {
    try {
      if (localStorage.getItem(EARLY_KEY)) return 1;
      if (WalsonStore.sampleOn && WalsonStore.sampleOn()) return 0;   // 샘플 산책으로는 안 셈
      var hit = ymd(new Date()) <= EARLY_END;
      if (!hit) { var vd = JSON.parse(localStorage.getItem('walson_visit_days') || '[]'); hit = Array.isArray(vd) && vd.some(function (d) { return d && d <= EARLY_END; }); }
      if (!hit) hit = WalsonStore.walks().some(function (w) { return w && w.date && w.date <= EARLY_END; });
      if (hit) { localStorage.setItem(EARLY_KEY, '1'); return 1; }
    } catch (e) { /* 못 읽으면 아님 */ }
    return 0;
  }
  function cupsMade() { try { var n = Number(localStorage.getItem(CUP_KEY)); return n > 0 ? Math.min(CUPS.length, Math.floor(n)) : 0; } catch (e) { return 0; } }
  // 저장한 선반 자리 번호가 있는 자리인지 — 붙박이 선반(SHELVES) 또는 옮기는 선반(slot0~)
  function slotOk(n) {
    n = Number(n);
    if (SHELVES[n]) return true;
    return ITEMS.some(function (it) { return it.slots && n >= it.slot0 && n < it.slot0 + it.slots.length; });
  }
  // 보는 방향 바꾸기(11/29 가르시아 "각도를 회전하는 기능은 거의 다 들어가야 — 방석류 제외") — 바닥·선반·깔개 소품은 기본으로 mirror(좌우 뒤집기).
  // 빼는 것: 벽 소품(걸린 벽 따라 정해짐) · 가랜드 · 팻말(turn — 글씨라 _L 원본) · 방석류 · 글자·로고가 있어 뒤집으면 거울 글씨가 되는 것(_L 원본을 받으면 turn으로)
  // 같은 종류(11/29 가르시아 — Cornerlet "다른 디자인으로 바꿔 끼우기"): 방에서 고른 소품의 도구 줄 [바꾸기] → 같은 줄의 다른(받았고 방에 없는) 소품이 그 자리에
  var VARIANTS = [
    ['bed', 'cushion_yellow', 'cushion_blue', 'cushion_pink', 'cushion_mint', 'donut_cushion', 'star_sit'],   // 방석
    ['ball', 'ball_tennis', 'ball_watermelon', 'ball_pastel', 'ball_spiky', 'star_bow', 'volleyball'],                       // 공
    ['plant', 'daisy', 'cactus', 'bonsai'],                                                        // 화분
    ['bowl', 'feeder_blue', 'water_bowl', 'star_bowl'],                                                         // 밥그릇·물그릇
    ['basket', 'basket_wicker'],                                                                   // 바구니
    ['bone', 'carrot', 'toy_chicken', 'rope'],                                                     // 장난감
    ['bubble_visited', 'bubble_interior', 'bubble_poop', 'bubble_chihuahua'],                      // 벽 말풍선
    ['frame_gold', 'frame_dog', 'frame'],                                                          // 액자(사진·단짝 액자는 속 그림이 있어 빼고)
    ['lamp', 'lamp_basic', 'chic_lamp'],                                                           // 스탠드 조명(12/30)
    ['sign_snack', 'board_refuse'],                                                                // 팻말
    ['bone_toy', 'star_bone'], ['treat_jar', 'star_beg'], ['park_tree', 'star_tree'], ['house_roof', 'star_house'], ['pole', 'star_pole'],   // 12/14 별빛 에디션 ↔ 원래 소품
    ['house_bag', 'star_walk'], ['house_umbrella', 'star_umbrella'], ['house_bed_round', 'star_lie'], ['house_shoes', 'star_shoes']
  ];
  function variantGroup(id) { for (var g = 0; g < VARIANTS.length; g++) if (VARIANTS[g].indexOf(id) >= 0) return VARIANTS[g]; return null; }
  // 12/09 가르시아 "방향 바꾸기가 없는 에셋 추가": 깃발·카페 컵(카툰은 글씨 없음 — 예전 도트 컵은 azit.html이 막음)·붕어빵 포장마차(카툰은 글씨 판을 바로 읽히게 옮긴 뒤집은 원본 — azit.html MIRROR_ART)를 풂
  var NO_MIRROR = ['star_sit', 'bed', 'cushion_yellow', 'cushion_blue', 'cushion_pink', 'cushion_mint', 'donut_cushion', 'sign_meetup'];
  ITEMS.forEach(function (it) { if (!it.wall && !it.corner && !it.turn && NO_MIRROR.indexOf(it.id) < 0) it.mirror = true; });
  // 등이 있는 가구(12/28 가르시아 "첫 산책 소파가 각도가 틀어져서 나와") — back = 뒤집지 않은 그림의 등이 붙는 벽('L' 왼쪽 벽 · 'R' 오른쪽 벽).
  //   저절로 놓일 때(azit.html goodPick) 붙은 벽과 등이 다르면 뒤집어 놓는다. 앞뒤가 없는 소품은 안 적는다. 새 가구 그림을 넣으면 여기에도
  var BACK = { L: ['house', 'house_speaker', 'house_speaker2', 'hotel_bed'],
    R: ['pet_stairs', 'shelf_cubby', 'shelf_ladder', 'house_sofa', 'house_bench', 'house_sideboard', 'house_counter', 'house_fridge', 'house_aircon_stand',
      'cozy_fireplace', 'cozy_bookshelf', 'kitchen_chef', 'coffee_machine', 'park_bench'] };
  ['L', 'R'].forEach(function (k) { BACK[k].forEach(function (id) { var it = byIdRaw(id); if (it && it.mirror) it.back = k; }); });
  byIdRaw('house_lcounter').ell = true;   // ㄱ자 — 두 벽에 다 붙는 가구라 방 모서리에
  // 붙박이 선반 자리 — 방 그림에 있는 선반 둘(오른쪽 벽 모서리 쪽)의 윗면. shelf 소품을 올려놓는 곳, 한 자리에 하나.
  // x·y = 올린 그림의 아래 가운데(방 점), w = 올릴 수 있는 그림 폭, hmax = 키(아래 선반은 위 선반 밑까지 약 23점이라 낮은 것만).
  // 0~2 = 위 선반 왼쪽·가운데·오른쪽, 3~5 = 아래 선반. 11/26 고해상도 방(azit-hd-sian.html SHELF 선 위) — 예전 점 방의 선반 넷은 POS_V 3으로 버림.
  // 번호가 저장·모델하우스에 쓰이니 순서를 바꾸지 말 것(새 자리는 맨 뒤에)
  // 12/01부터 방 그림에 붙은 선반은 없다 — 자리는 다 선반 소품(slots)에서(azit.html slotsOf). 예전 자리(오른쪽 벽 모서리 쪽 둘):
  // 위 {239.8, 70.4} {258.8, 78.2} {275.2, 84.9} · 아래 {239.8, 98.9} {257.2, 106.0} {274.6, 113.1}
  var SHELVES = [];
  // 기본 선반(base) — 예전 앱 친구 방·모델하우스처럼 선반 소품이 안 적힌 방에도 처음 자리로 넣는다(예전엔 방 그림에 늘 있던 것)
  function withBase(ids) {
    var out = ids.slice();
    ITEMS.forEach(function (it) { if (it.base && out.indexOf(it.id) < 0) out.push(it.id); });
    return out;
  }
  var POS_V = 3;   // 저장한 자리의 좌표 판 — 3 = 11/26 고해상도 방(429×341점), 2 = 11/23 새 방(394×220점). 다른 판 자리는 읽지 않고 새 처음 자리로
  // 머리 위 장식 — 순서 고정(방 모습에 1부터 번호, 0 = 없음)
  var ACCS = [
    { id: 'ribbon', name: '리본',      need: {} },
    { id: 'cap',    name: '산책 모자', need: { steady: 3 } },
    { id: 'crown',  name: '왕관',      need: { level: 2 } }
  ];
  var MOODS = ['신나요', '간식 생각', '산책 가고 싶어', '졸려요', '킁킁 탐색 중'];

  // 12/20 모델하우스 렉 — 방을 그릴 때마다 소품마다 목록 전체(수백 줄)를 훑었다 → 목록마다 번호 표를 기억(자리가 바뀌었으면 다시 훑음)
  var byIdMemo = typeof WeakMap === 'function' ? new WeakMap() : null;
  function byId(list, id) {
    if (byIdMemo && list) {
      var m = byIdMemo.get(list); if (!m || m.n !== list.length) { m = { n: list.length, at: {} }; for (var k = 0; k < list.length; k++) if (list[k] && !(list[k].id in m.at)) m.at[list[k].id] = k; byIdMemo.set(list, m); }
      var j = m.at[id]; if (j != null && list[j] && list[j].id === id) return list[j];
    }
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null;
  }
  function indexOf(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }
  function hexRgb(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  // ── 산책 기록 → 생긴 것 ──
  var RANK_NAMES = ['산책 입문자', '산책 러버', '프로 산책러', '산책 마스터'];   // 11/30 핑크 컨셉 뺌 — 예전 '핑크 앰배서더'
  function rankName(level) {
    var RR = window.RewardRules, r = RR && RR.RANKS && RR.RANKS[level];
    return r ? r.name : (RANK_NAMES[level] || RANK_NAMES[0]);
  }
  function rankMin(level) {
    var RR = window.RewardRules, r = RR && RR.RANKS && RR.RANKS[level];
    return r ? r.minWalks : [0, 5, 15, 30][level] || 0;
  }
  // 실시간 산책 = [시작]·[끝]을 눌러 잰 산책(길 기록·시간만 재기). 다녀와서 몇 분만 적은 것(logged: 'after')은 아님
  function isLive(w) { return !!w && w.logged !== 'after'; }
  var WALK_MIN = (window.RewardRules && window.RewardRules.RECORD_MIN_MINUTES) || 1;   // 산책으로 세는 최소 시간(12/22 가르시아 "모두 1분으로 낮추기" — 5분이던 것)
  function minsOf(w) { return Number(w && w.durationMin) || 0; }
  function rewardCfg() {
    var RR = window.RewardRules;
    try { if (RR && RR.walkRewards) return RR.walkRewards(); } catch (e) { /* 아래 기본값 */ }
    return { live: { dayCap: 2, special: true }, after: { dayCap: 1, special: false }, needScale: 1 };
  }
  // 12/31 읽기만 하는 산책 기록(store.js walksSeen — 같은 내용이면 다시 풀지 않음). 휴대폰에 예전 store.js가 남아 있는 잠깐은 예전처럼
  function walksRead() { return WalsonStore.walksSeen ? WalsonStore.walksSeen() : WalsonStore.walks(); }
  function progress() {
    var RR = window.RewardRules, walks = walksRead(), p = null, st = null;   // 12/31 읽기만 — 다시 풀지 않음
    try { p = RR ? RR.computeProgress(walks) : null; } catch (e) { p = null; }
    try { st = RR ? RR.steady(walks) : null; } catch (e) { st = null; }
    var n = (p && p.walks) || 0, level = 0;
    for (var l = 1; l < 4; l++) if (n >= rankMin(l)) level = l;
    var prof = WalsonStore.profile(), visited = (p && p.visited) || {}, poop = 0, photos = 0;
    var night = 0, winter = 0, long = 0, sniff = 0;                // 11/23 밤 새 소품 조건 — WALK_MIN분부터 센다(산책 횟수와 같은 결)
    // 소품 조건의 산책 셈은 하루 2번까지(11/24 가르시아 — 하루에 여러 번 짧게 나가 빨리 모으지 않게, 사람마다 속도를 비슷하게).
    // 등급(산책 입문자~핑크 앰배서더)은 워킹패스와 같게 RewardRules 셈 그대로
    // 11/27 가르시아 "12번 그렇게 해" — 실시간 산책(길 기록·시간만 재기: [시작]과 [끝]을 눌러 잰 것)과 다녀와서 적은 산책을 나눈다.
    //   다녀왔어요는 하루 1번까지만 세고(하루 2번 중 한 자리), 특별 소품(밤·긴·킁킁·사진·응가)은 실시간 산책만. 겨울은 날짜뿐이라 모두.
    //   거리는 웹앱에서 화면이 꺼지면 끊겨 믿기 어려워서 소품 조건에 쓰지 않는다(시간만).
    // 숫자는 reward-rules.js WALK_REWARDS(산책 보상표) 한 곳에서 — 베타면 덮은 값
    var cfg = rewardCfg();
    var perDay = {}, perDayAfter = {}, itemWalks = 0, DAY_CAP = cfg.live.dayCap, AFTER_CAP = cfg.after.dayCap;
    var cntOf = new Map();   // 산책 → 하루 자리 안에 들었나(1·0). 12/31 산책에 직접 적지 않는다 — 읽기만 하는 목록(walksRead)을 여럿이 같이 봄
    // 같은 날이면 잰 산책을 먼저 센다 — 다녀왔어요는 시작 시각이 없어 맨 앞에 서서 잰 밤 산책 자리를 뺏었다
    // 12/22 5분 안 된 산책은 맨 뒤 — 짧은 산책이 하루 자리를 먼저 차지해 밤·긴 산책 소품이 빠지지 않게(예전에 센 것도 그대로)
    walks.slice().sort(function (a, b) { return (minsOf(b) >= 5 ? 1 : 0) - (minsOf(a) >= 5 ? 1 : 0) || (isLive(b) ? 1 : 0) - (isLive(a) ? 1 : 0) || String((a && a.startedAt) || '').localeCompare(String((b && b.startedAt) || '')); }).forEach(function (w) {
      if (minsOf(w) < WALK_MIN) return;
      var d = w.date || String(w.startedAt || '').slice(0, 10);
      if (!isLive(w)) { if ((perDayAfter[d] || 0) >= AFTER_CAP) { cntOf.set(w, 0); return; } }
      perDay[d] = (perDay[d] || 0) + 1;
      if (perDay[d] <= DAY_CAP) { itemWalks++; cntOf.set(w, 1); if (!isLive(w)) perDayAfter[d] = (perDayAfter[d] || 0) + 1; } else cntOf.set(w, 0);
    });
    walks.forEach(function (w) {
      if (!w) return;
      var live = isLive(w), sp = live ? cfg.live.special : cfg.after.special;   // 특별 소품을 받는 산책인가
      if (w.photoKey && sp) photos++;                             // 오늘의 한 장을 남긴 산책
      var pp = Number(w.poop); if (sp && !w.poopLeft && (pp === 1 || pp === 2)) poop += pp;   // 못 치운 날(poopLeft)은 안 셈   // "응가 치웠나요" — 1번·2번 이상(2로 셈)
      var mins = Number(w.durationMin) || 0;
      var cnt = cntOf.get(w);
      if (mins < WALK_MIN || !cnt) return;                               // 하루 3번째부터는 밤·겨울·긴·킁킁 산책에도 안 셈
      var mo = /^\d{4}-(\d{2})/.exec(w.date || ''), m = mo ? Number(mo[1]) : 0;
      if (m === 12 || m === 1 || m === 2) winter++;               // 겨울(12~2월) 산책 — 다녀왔어요도
      if (!sp) return;                                            // 밤·긴·킁킁은 특별 소품을 받는 산책만(기본: 잰 산책)
      var at = w.startedAt ? new Date(w.startedAt) : null, hr = at && !isNaN(at) ? at.getHours() : -1;
      if (hr >= 20 || (hr >= 0 && hr < 5)) night++;                // 밤 산책(저녁 8시~새벽 5시에 나감)
      if (mins >= 40) long++;                                     // 40분 넘게 걸은 산책
      if (Number(w.sniff) >= 4) sniff++;                          // 킁킁 지수 4 이상(실컷 맡음)
    });
    // 12/09 들른 공원(walk-merit.js가 길 기록 산책 끝에 적은 parks — 공원 안 3분 넘게) — 서로 다른 이름 수
    var parkSeen = {};
    walks.forEach(function (w) { ((w && w.parks) || []).forEach(function (pk) { if (pk && pk.n) parkSeen[pk.n] = 1; }); });
    // 12/15 걸은 날 이정표 — 걸은 서로 다른 날(잰 산책·적은 산책 모두, 하루 여러 번이어도 하루)
    var daySeen = {};
    walks.forEach(function (w) { if (minsOf(w) < WALK_MIN) return; var d = w.date || String(w.startedAt || '').slice(0, 10); if (d) daySeen[d] = 1; });
    var park = ((RR && RR.PLACES) || []).filter(function (pl) { return pl.kind === 'park' && visited[pl.id]; }).length;
    var by = (st && st.byLevel) || [0, 0, 0];
    return {
      walks: Math.min(n, itemWalks),                              // 소품 조건용(하루 2번까지). 등급은 level(n)
      rankWalks: n,
      stamps: Object.keys(visited).length,
      shop: WalsonStore.visits().length,
      steady: (st && st.total) || 0,
      level: level, rank: rankName(level),
      pass: prof && prof.name ? 1 : 0, photos: photos, poop: poop, keyring: WalsonStore.keyring() ? 1 : 0, park: park,
      steady5: (by[1] || 0) + (by[2] || 0),                       // 5일·7일 도장을 받은 판
      pals: WalsonStore.dex().filter(function (e) { return e && e.pal; }).length,   // 도감 단짝 수(그 자리에서 서로 찍은 친구)
      night: night, winter: winter, long: long, sniff: sniff,
      days: Object.keys(daySeen).length,                         // 12/15 걸은 날(이정표 MILESTONES)
      films: jarMonths().length,                                 // 12/21 별자리를 완성한 달 수(별빛 프로젝터 · 달마다 영화)
      parks: Object.keys(parkSeen).length,                       // 12/09 서로 다른 공원 수(공원 소품 1·3·5곳)
      roleBoss: roleNow() === 'boss' ? 1 : 0,                     // 11/30 [아지트] 우리 개 역할이 개사장님(azit-role.js 저장 walson_azit_role)
      roleCafe: roleNow() === 'boss' || roleNow() === 'barista' ? 1 : 0,  // 11/30 커피 머신 — 개사장님이나 개바리스타(가르시아 "커피 머신 바리스타에도 생기게")
      roleChef: roleNow() === 'chef' ? 1 : 0,                             // 11/30 주방 세트·김치 — 개요리사
      roleHouse: roleNow() === 'housewife' ? 1 : 0,                       // 12/02 빨래 바구니·청소기 — 개주부
      cups: cupsMade(),                                                   // 12/01 커피 머신에서 내린 잔(5까지)
      early: earlyUser(),                                                 // 12/04 초창기 강아지(원조 뼈다귀·원조 멍주민 명패)
      star: starDone(),                                                   // 12/14 별빛 에디션 — 별자리를 완성한 달 {달 이름: 'YYYY-MM' 처음 완성한 달}
      cafe10: cafeTop(),                                                  // 12/11 멍카페 10단계를 깼는지(러시 walson_cafe_rush · 단골 walson_cafe_regular — 별 첫 칸)
      tour: tourGift() || (earlyUser() && !tourPending()) ? 1 : 0         // 12/04 입주 선물(문패) — 초창기 강아지는 소개를 못 봤어도(소개 중엔 입주식 전까지 숨김)
    };
  }
  // 별빛 에디션 — 12/16 가르시아 "안 하면 잃는 구조는 막는다": 그 달 안에 8일(놓치면 1년 뒤)이 아니라 걸은 날이 쌓일 때마다 —
  // 걸은 날(walk-stars.js month().days — 별자리와 같은 셈) 8일마다 하나, 그때 뜬 달의 별자리부터(이미 있으면 그다음 달 별자리). {달 이름: 'YYYY-MM' 받은 달}
  var STAR_EVERY = 8;
  function starDone() {
    var S = window.WalsonStars, out = {};
    if (!S || !S.month || !S.themeOf) return out;
    try {
      if (WalsonStore.sampleOn && WalsonStore.sampleOn()) return out;   // 샘플 산책으로는 안 셈
      var walks = walksRead(), yms = {}, sum = 0;
      walks.forEach(function (w) { if (w && typeof w.date === 'string') yms[w.date.slice(0, 7)] = 1; });
      Object.keys(yms).sort().forEach(function (ym) {
        var before = Math.floor(sum / STAR_EVERY); sum += S.month(walks, ym).days || 0;
        for (var n = Math.floor(sum / STAR_EVERY) - before; n > 0; n--) {
          for (var k = 0; k < 12; k++) {
            var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + k, at = (y + Math.floor(m / 12)) + '-' + ('0' + (m % 12 + 1)).slice(-2), t = S.themeOf(at);
            if (t && !out[t]) { out[t] = ym; break; }
          }
        }
      });
    } catch (e) { /* 못 읽으면 없음 */ }
    return out;
  }
  // 12/16 별자리를 완성한(걸은 날 8일) 달 — 오래된 달부터, 유리병 선반에 차례로 담김(최근 열두 달까지)
  function jarMonths() {
    var S = window.WalsonStars, out = [];
    if (!S || !S.month) return out;
    try {
      if (WalsonStore.sampleOn && WalsonStore.sampleOn()) return out;
      var walks = walksRead(), yms = {};
      walks.forEach(function (w) { if (w && typeof w.date === 'string') yms[w.date.slice(0, 7)] = 1; });
      Object.keys(yms).sort().forEach(function (ym) { if (S.month(walks, ym).full) out.push(ym); });
    } catch (e) { /* 못 읽으면 없음 */ }
    return out.slice(-12);
  }
  function ymText(ym) { return ym ? +ym.slice(0, 4) + '년 ' + +ym.slice(5, 7) + '월' : ''; }
  // 그 별자리가 뜨는 다음 달(이번 달 포함) — '2027년 3월 손 주세요'
  function starNext(t) {
    var S = window.WalsonStars, d = new Date(), y = d.getFullYear(), m = d.getMonth();
    for (var k = 0; k < 12 && S && S.themeOf; k++) { var ym = (y + Math.floor((m + k) / 12)) + '-' + ('0' + ((m + k) % 12 + 1)).slice(-2); if (S.themeOf(ym) === t) return ym; }
    return '';
  }
  function starName(t) { var S = window.WalsonStars, ym = starNext(t); return (S && S.themeName && ym ? '\'' + S.themeName(ym) + '\' ' : '') + '별자리'; }
  function cafeTop() { try { var a = JSON.parse(localStorage.getItem('walson_cafe_rush') || '{}') || {}, b = JSON.parse(localStorage.getItem('walson_cafe_regular') || '{}') || {}; return ((a.stars && a.stars[10]) | 0) & 1 || ((b.stars && b.stars[10]) | 0) & 1 ? 1 : 0; } catch (e) { return 0; } }
  // 지금 아지트에서 입힌 역할(azit-role.js가 저장) — 이 파일만 부르는 화면에서도 읽히게 저장값을 직접 본다
  function roleNow() { try { var r = JSON.parse(localStorage.getItem('walson_azit_role') || 'null'); return (r && r.kind) || ''; } catch (e) { return ''; } }
  var NEED_KEYS = ['walks', 'level', 'stamps', 'shop', 'steady', 'pass', 'photos', 'poop', 'keyring', 'park', 'steady5', 'pals', 'night', 'winter', 'long', 'sniff', 'roleBoss', 'roleCafe', 'roleChef', 'roleHouse', 'cups', 'tour', 'early', 'parks', 'house', 'cafe10', 'days', 'films'];
  // 발도장 조건은 지금 있는 장소 수까지만(11/24 — 장소가 5곳뿐이라 8·10곳 소품을 아무도 못 얻었음). 장소가 늘면 원래 수로 돌아간다
  function placeCount() {
    var RR = window.RewardRules;
    return ((RR && RR.PLACES) || []).filter(function (pl) { return !pl.pending; }).length;
  }
  // 보상표 needScale(베타 등) — 횟수 조건을 줄인다(올림, 최소 1). 등급·워킹패스·키링·단짝처럼 한 번짜리는 그대로
  var SCALE_KEYS = ['walks', 'steady', 'photos', 'poop', 'night', 'winter', 'long', 'sniff', 'steady5'];
  function scaled(need) {
    var k = rewardCfg().needScale;
    if (!k || k === 1) return need;
    var o = {}; for (var f in need) o[f] = need[f];
    SCALE_KEYS.forEach(function (f) { if (o[f]) o[f] = Math.max(1, Math.ceil(o[f] * k)); });
    return o;
  }
  function eff(need) {
    need = scaled(need || {});
    if (!need.stamps && !need.park) return need;
    var n = placeCount(), o = {};
    for (var k in need) o[k] = need[k];
    if (n > 0) { if (need.stamps) o.stamps = Math.min(need.stamps, n); return o; }
    // 11/24 전국판 — 발도장 장소가 없으면(다산동 세 곳을 화면에서 뺌) 발도장 N곳 → 40분 넘게 걷는 산책 N번, 공원 발도장 → 1번
    // (멀리 다녀오는 산책으로 대신 — 모두 "산 것"이 아니라 "한 것" 그대로)
    if (need.stamps) { o.long = Math.max(o.long || 0, need.stamps); delete o.stamps; }
    if (need.park) { o.long = Math.max(o.long || 0, 1); delete o.park; }
    return o;
  }
  // 아지트 관리자 모드(12/05 가르시아 "임시로 아지트 관리자 모드 — 기어 버튼 관리자 활성화 칸, 비밀번호를 넣으면 모든 에셋이 추가") —
  // 이 휴대폰에 ADMIN_KEY가 '1'이면 모든 소품·머리 장식을 가진 것으로 본다(조건·선물·역할 상관없이). 받은 목록(KEPT_KEY)엔 남기지 않아 끄면 원래대로.
  // 켜고 끄기·비밀번호 확인은 azit.html(톱니 판). 샘플을 켠 동안은 꺼진 셈. 백업·옮기기 파일엔 안 실음(backup.js·cloud-backup.js SKIP)
  var ADMIN_KEY = 'walson_azit_admin';
  function adminOn() { try { return localStorage.getItem(ADMIN_KEY) === '1' && !(WalsonStore.sampleOn && WalsonStore.sampleOn()); } catch (e) { return false; } }
  function met(need, p) {
    if (adminOn()) return true;
    if (need && need.until && todayKey() >= need.until) return false;   // 시즌 소품 — 마감 날부터는 새로 안 생김
    if (need && need.retired) return false;   // 12/22 새 소품으로 바꾼 옛 간판 — 이미 받은 사람만(받은 목록 KEPT_KEY)
    if (need && need.gift) return false;   // 12/15 선물 상자 소품은 상자에서 고른 것만(owns가 받은 목록으로 셈)
    if (need && need.star && !(p.star && p.star[need.star])) return false;
    if (need && need.or && met(need.or, p)) return true;   // 12/15 이정표 소품 — 예전 조건(공원·발도장 등)을 이미 채운 사람은 그대로
    need = eff(need);
    for (var k = 0; k < NEED_KEYS.length; k++) { var key = NEED_KEYS[k]; if (need[key] && !((p[key] || 0) >= need[key])) return false; }
    return true;
  }
  // 소품을 누르면 뜨는 글(모델하우스·친구 방) — how: 어떻게 생기는지, mine: 나는 어떤지
  function howText(need, p) {
    if (need && need.retired) return { how: '예전에 받은 소품이에요', mine: '' };
    if (need && need.gift) return { how: '산책 선물 상자에서 나와요', mine: '' };
    if (need && need.until) { var e = need.until.split('-'); return { how: '크리스마스 시즌 소품이에요 — ' + (todayKey() < need.until ? +e[1] + '월 ' + +e[2] + '일 전에 아지트를 열면 생겨요' : '시즌이 끝났어요'), mine: met(need, p) ? '나도 있어요' : '나는 아직 없어요' }; }
    need = eff(need);
    var how;
    if (need.days) how = '산책한 날이 ' + need.days + '일이 되면 생겨요(걸은 날 이정표)';
    else if (need.films) how = '한 달에 8일 걸어 별자리를 완성하면 생겨요 — 그 달 산책을 필름으로 틀어 줘요';
    else if (need.early) how = need.walks ? '2026년에 온 강아지가 산책 ' + need.walks + '번 하면 생겨요' : '2026년에 온 강아지만 받았어요';
    else if (need.level) { var rn = rankName(need.level), c = rn.charCodeAt(rn.length - 1); how = rn + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? '이' : '가') + ' 되면 생겨요'; }
    else if (need.walks) how = '산책 ' + need.walks + '번 하면 생겨요';
    else if (need.stamps) how = '발도장 ' + need.stamps + '곳 받으면 생겨요';
    else if (need.shop) how = need.shop > 1 ? '가게 QR을 ' + need.shop + '번 찍으면 생겨요' : '가게 QR을 찍으면 생겨요';
    else if (need.steady) how = '꾸준함 도장 ' + need.steady + '개 받으면 생겨요';   // 12/16 도장은 주가 아니라 걸은 날 도장판에서
    else if (need.pass) how = '우리 강아지를 등록하면 생겨요';
    else if (need.photos) how = '산책 사진을 ' + need.photos + '장 남기면 생겨요';
    else if (need.poop) how = '산책 끝에 응가를 ' + need.poop + '번 치우면 생겨요';
    else if (need.keyring) how = '키링을 받으면 생겨요';
    else if (need.park) how = '공원 발도장을 받으면 생겨요';
    else if (need.parks) how = '위치를 켜고 걸어 서로 다른 공원 ' + need.parks + '곳에 들르면 생겨요';
    else if (need.steady5) how = '꾸준함 도장판에 5일 걸으면 생겨요';
    else if (need.pals) how = '단짝이 생기면 걸려요 — 최근 단짝 강아지가 들어가요';
    else if (need.night) how = '밤 산책(저녁 8시~새벽 5시)을 ' + need.night + '번 하면 생겨요';
    else if (need.winter) how = '겨울(12~2월)에 ' + need.winter + '번 산책하면 생겨요';
    else if (need.long) how = '40분 넘게 걷는 산책을 ' + need.long + '번 하면 생겨요';
    else if (need.sniff) how = '킁킁 4 이상인 산책을 ' + need.sniff + '번 하면 생겨요';
    else if (need.roleBoss) how = '우리 개에게 사장 역할을 입히면 생겨요';   // 12/1 역할 단추 이름(사장·탐정·재벌·요리사·바리스타)과 같게
    else if (need.roleCafe) how = '우리 개에게 사장이나 바리스타 역할을 입히면 생겨요';
    else if (need.roleChef) how = '우리 개에게 요리사 역할을 입히면 생겨요';
    else if (need.roleHouse) how = '우리 개에게 주부 역할을 입히면 생겨요';
    else if (need.cups) how = '커피 머신에서 커피를 내리면 생겨요(5잔까지)';
    else if (need.tour) how = '입주식 때 받는 집들이 선물이에요';
    else if (need.house) how = '집 구경에서만 볼 수 있어요';
    else if (need.cafe10) how = '멍카페 10단계를 깨면 생겨요';
    else if (need.star) how = '걸은 날 8일마다 하나씩 생기는 별빛 에디션이에요(그때 뜬 별자리부터)';   // 12/16 달 안에 8일 → 쌓인 걸은 날
    else how = '처음부터 있어요';
    // 특별 소품은 [시작]을 눌러 잰 산책만(11/27) — 다녀와서 적은 산책은 안 셈. 11/29 소품마다 붙이던 이 말은 뺐다(규칙은 보상 받는 법 #special 한 곳)
    var once = need.shop === 1 || need.pass || need.keyring || need.park || need.pals || need.roleBoss || need.roleCafe || need.roleChef || need.roleHouse || need.cups || need.house || need.cafe10 || need.star || need.films;   // 한 번 하면 되는 것은 "아직 없어요"
    return { how: how, mine: met(need, p) ? '나도 있어요' : (once ? '나는 아직 없어요' : '나는 ' + needText(need, p)) };
  }
  // 소품 칸 아래 작은 글씨 — 생겼으면 어떻게 생겼는지, 아니면 얼마나 남았는지
  function needText(need, p) {
    if (need && need.retired) return '예전 소품';
    if (need && need.gift) return '산책 선물';
    need = eff(need);
    var ok = met(need, p);
    if (need.days) return ok ? '걸은 날 ' + need.days + '일' : '걸은 날 ' + (need.days - (p.days || 0)) + '일 더';
    if (need.films) return ok ? '별자리 완성' : '한 달 별자리 완성';
    if (need.until) return '크리스마스 한정';   // 12/21 시즌 소품
    if (need.early) return ok ? '원조 멍주민' : (p.early && need.walks ? '산책 ' + (need.walks - (p.walks || 0)) + '번 더' : '2026년에 온 강아지 선물');   // 12/16 '2026년 한정' → 선물(마감을 내밀지 않게)
    if (need.level) return ok ? rankName(need.level) : '산책 ' + (rankMin(need.level) - (p.rankWalks != null ? p.rankWalks : p.walks)) + '번 더';
    if (need.walks) return ok ? (need.walks === 1 ? '첫 산책' : '산책 ' + need.walks + '번') : '산책 ' + (need.walks - p.walks) + '번 더';
    if (need.stamps) return ok ? '발도장 ' + need.stamps + '곳' : '발도장 ' + (need.stamps - p.stamps) + '곳 더';
    if (need.shop) return need.shop > 1 ? (ok ? '가게 QR ' + need.shop + '번' : '가게 QR ' + (need.shop - (p.shop || 0)) + '번 더') : (ok ? '가게 QR' : '가게 QR 찍으면');
    if (need.steady) return ok ? '꾸준함 도장 ' + need.steady + '개' : '꾸준함 도장 ' + (need.steady - p.steady) + '개 더';
    if (need.pass) return ok ? '강아지 등록' : '강아지 등록하면';
    if (need.photos) return ok ? '사진 ' + need.photos + '장' : '사진 ' + (need.photos - (p.photos || 0)) + '장 더';
    if (need.poop) return ok ? '응가 치움 ' + need.poop + '번' : '응가 치움 ' + (need.poop - (p.poop || 0)) + '번 더';
    if (need.keyring) return ok ? '키링' : '키링 받으면';
    if (need.park) return ok ? '공원 발도장' : '공원 발도장 받으면';
    if (need.parks) return ok ? '공원 ' + need.parks + '곳' : '공원 ' + (need.parks - (p.parks || 0)) + '곳 더';
    if (need.steady5) return ok ? '꾸준함 5일' : '도장판 5일 걸으면';
    if (need.pals) return ok ? '단짝' : '단짝이 생기면';
    if (need.night) return ok ? '밤 산책 ' + need.night + '번' : '밤 산책 ' + (need.night - (p.night || 0)) + '번 더';
    if (need.winter) return ok ? '겨울 산책 ' + need.winter + '번' : '겨울 산책 ' + (need.winter - (p.winter || 0)) + '번 더';
    if (need.long) return ok ? '긴 산책 ' + need.long + '번' : '40분 산책 ' + (need.long - (p.long || 0)) + '번 더';
    if (need.sniff) return ok ? '킁킁 산책 ' + need.sniff + '번' : '킁킁 산책 ' + (need.sniff - (p.sniff || 0)) + '번 더';
    if (need.roleBoss) return ok ? '사장' : '사장 역할을 입히면';
    if (need.roleCafe) return ok ? (roleNow() === 'barista' ? '바리스타' : '사장') : '사장·바리스타 역할로';
    if (need.roleChef) return ok ? '요리사' : '요리사 역할을 입히면';
    if (need.roleHouse) return ok ? '주부' : '주부 역할을 입히면';
    if (need.cups) return ok ? '내린 커피' : '커피를 내리면';
    if (need.tour) return ok ? '입주 선물' : '입주식 선물';
    if (need.house) return '집 구경';
    if (need.cafe10) return ok ? '멍카페 10단계' : '멍카페 10단계 깨면';
    if (need.star) return ok ? ymText(p.star[need.star]) + ' 별자리' : '걸은 날 8일마다';
    return '처음부터';
  }

  // 지금은 받을 길이 닫힌 소품인가(12/22 가르시아 "그렇게" — '아직 안 생긴 것'에 못 받는 소품이 보이던 것): 역할·가게 QR·공원 들르기는 서랍, 키링은 나눔 전,
  //   원조(2026년에 온 강아지)·시즌은 때가 지난 것. 커피잔은 커피 머신이 생긴 뒤부터 보임. 서랍 보기에선 다 보임. 이미 가진 것은 부르는 쪽에서 거른다
  function closedNeed(need, p) {
    if (!need || (window.WalsonDrawer && WalsonDrawer.on())) return false;
    if (need.retired) return true;
    if (need.or && !closedNeed(need.or, p)) return false;
    if (need.days || need.gift) return false;
    return !!(need.roleBoss || need.roleCafe || need.roleChef || need.roleHouse || need.shop || need.parks ||
      (need.keyring && !(window.RewardRules && RewardRules.KEYRING && RewardRules.KEYRING.open)) || (need.early && !p.early) || (need.until && todayKey() >= need.until) ||
      (need.cups && !owns(byId(ITEMS, 'coffee_machine'), p)));
  }
  // 모델하우스에서 소품을 누르면 뜨는 한 줄 — 얻는 길(12/10 가르시아 "8번부터" — 구경하다 갖고 싶어진 마음을 산책으로 잇게)
  function wantText(need, p) {
    if (met(need, p)) return '내 방에도 있어요';
    if (need && need.gift) return '산책하면 선물 상자에서 나와요';
    if (need && !need.early && !need.until && !need.cups && closedNeed(need, p)) return '이 집에만 있는 가구예요';   // 12/22 닫힌 길은 안내하지 않음
    need = eff(need);
    var n = function (k) { return need[k] - (p[k] || 0); }, tail = ' 내 방에도 와요';
    if (need.house) return '이 집에만 있는 가구예요';
    if (need.days) return '산책한 날이 ' + n('days') + '일 더 쌓이면' + tail;
    if (need.cafe10) return '멍카페 10단계를 깨면' + tail;
    if (need.star) return '걸은 날 8일마다 하나씩' + tail;
    if (need.early) return p.early && need.walks ? '산책 ' + (need.walks - (p.walks || 0)) + '번 더 하면' + tail : '2026년에 온 강아지만 받았어요';
    if (need.level) return '산책 ' + (rankMin(need.level) - (p.rankWalks != null ? p.rankWalks : p.walks)) + '번 더 하면' + tail;
    if (need.walks) return '산책 ' + n('walks') + '번 더 하면' + tail;
    if (need.parks) return '다른 공원 ' + n('parks') + '곳 더 들르면' + tail;
    if (need.long) return '40분 넘는 산책 ' + n('long') + '번 더 하면' + tail;
    if (need.night) return '밤 산책 ' + n('night') + '번 더 하면' + tail;
    if (need.winter) return '겨울 산책 ' + n('winter') + '번 더 하면' + tail;
    if (need.sniff) return '실컷 킁킁한 산책 ' + n('sniff') + '번 더 하면' + tail;
    if (need.photos) return '산책 사진 ' + n('photos') + '장 더 남기면' + tail;
    if (need.poop) return '산책 끝에 응가 ' + n('poop') + '번 더 치우면' + tail;
    if (need.steady) return '꾸준함 도장 ' + n('steady') + '개 더 받으면' + tail;
    if (need.stamps) return '발도장 ' + n('stamps') + '곳 더 받으면' + tail;
    if (need.steady5) return '도장판에 5일 걸으면' + tail;
    if (need.tour) return '입주식 때 받는 선물이에요';
    return howText(need, p).how.replace(/생겨요$/, '내 방에도 와요');
  }

  // ── 도트 강아지 고르기 ──
  var SIZE_CODE = { small: 's', medium: 'm', large: 'l', s: 's', m: 'm', l: 'l' };
  // 크기·털색으로 가장 비슷한 도트 강아지(방 모습이 없는 친구, 견종을 안 적은 우리 개) — 털색은 프로필 사진 가운데 색이라 대강
  function guessDog(size, color) {
    var sc = SIZE_CODE[size] || 'm';
    var pool = DOGS.filter(function (d) { return d.sizes.indexOf(sc) >= 0; });
    if (!pool.length) pool = DOGS.filter(function (d) { return d.fur; });
    if (!/^#[0-9a-f]{6}$/i.test(color || '')) return pool[0].id;
    var c = hexRgb(color), best = pool[0].id, bd = Infinity;
    pool.forEach(function (d) {
      var f = hexRgb(d.fur), dr = c[0] - f[0], dg = c[1] - f[1], db = c[2] - f[2];
      var dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;   // 사람 눈에 가깝게 초록을 무겁게
      if (dist < bd) { bd = dist; best = d.id; }
    });
    return best;
  }
  // 12/11 도트만 있던 강아지(니트·옷 입은 견종 일곱 — 서랍)는 카툰 그림이 있는 원래 견종으로 읽는다. 목록(DOGS) 자리는 그대로 —
  //   친구에게 가는 방 모습 글자가 목록 번호라서 빼지 않는다
  var DOT_ALIAS = { knit: 'bichon', pom_boss: 'pom', maltipoo_boss: 'maltipoo', bordercollie_chef: 'bordercollie', dachs_chef: 'dachs',
    beagle_house: 'beagle', bichon_house: 'bichon', frenchie_rider: 'frenchie' }, DEX_V = 49;   // DEX_V = azit.html SOFT_V와 같이
  function liveDog(id) { return DOT_ALIAS[id] || id; }
  // 소품 카툰 원본이 있는 판(icons/soft/<판>/<이름>.webp) — azit.html SOFT_SRC와 선물 창(walk-gift.js)이 같이 읽음. 판을 바꾸면 DEX_V도 올림
  // 12/23 파란 줄무늬·분홍 꽃 방석은 2a에 서로 바뀌어 들어가 있어 바로 넣은 fix 판을 씀
  var SOFT_SRC = {'lamp_basic':'plain','lamp_basic_on':'plain','house_speaker':'cute','house_fruit':'cute','plain_vanity':'plain','plain_stool':'plain','plain_mirror':'plain','plain_beanbag':'plain','plain_rack':'plain','plain_rack_top':'plain','plain_bed':'plain','plain_bed_top':'plain','plain_armchair':'plain','plain_drawers':'plain','chic_sofa':'chic','chic_cabinet':'chic','chic_lamp':'chic','chic_lamp_on':'chic','chic_table':'chic','hotel_bed':'new','hotel_headboard':'new','hotel_pendant':'new','hotel_table':'new','hotel_lamp':'new','hotel_art':'new','hotel_art_black':'new','hotel_bolster':'new','hotel_bolster_brown':'new','wanted':'fun5','wanted_L':'fun5','award':'cute','award_L':'cute','magazine':'fun5','magazine_L':'fun5','throne':'cute','throne_L':'cute','neon_walk':'fun5','neon_walk_L':'fun5','neon_walk_off':'fun5','neon_walk_off_L':'fun5','projector':'new','bag_dispenser':'2e','ball_yellow':'2s2','basket_blue_carrot':'c2','board_postcard':'2e','cafe_cup':'2s','carrot_plush':'2s2','cushion_cafe_beige':'c2','donut_cushion':'2l','feeder_wood_2bowl':'c2','flag_stand':'2c','food_box':'2b','garland_R':'2e','grooming_basket':'2c','keyhook_rail':'2e','lamp_stand':'cute','lamp_stand_on':'cute','leash_hook':'2e','pee_pad':'2m','pet_stairs':'2c','picnic_mat':'2a','plant_pot':'2m','postcard_paw':'2e','raincoat_rack':'2c','rug_pattern':'2l','sofa_bed':'cute','toy_bone':'2s2','treat_jar':'2s','trophy':'cute','nameplate':'app','cushion_yellow':'cute','cushion_blue':'fix','cushion_pink':'cute','cushion_cafe_mint':'2a','feeder_blue_2bowl':'2b','water_bowl_blue':'2s2','basket_wicker_carrot':'2c','banner_flag_blue':'2c','plant_hanging':'2d','toy_rope_blue':'1a','ball_tennis':'2s','ball_watermelon':'2s','ball_pastel':'2s','ball_spiky_pink_1':'2s','toy_chicken':'1a','plant_cherry_blossom':'cute','plant_cactus':'1a','plant_daisy':'2s2','balloons':'2c','nosework_mat':'2a','trophy_poop':'2s2','parasol_set':'cute','cone_barricade':'2c','cart_bungeoppang':'new','shelf_wall':'new','shelf_cubby':'1b','shelf_ladder':'new','shelf_cloud':'app','record_player':'2s2','record_player_on':'2s2','telescope':'2c','mirror_wall':'new','table_small':'1b','acc_ribbon':'2s','acc_cap':'2s','acc_crown':'2s','kitchen_chef':'new','kitchen_chef_on':'new','hood_chef':'3l','coffee_machine':'3l','coffee_machine_on':'3l','coffee_machine_cup':'3l','kimchi_jar':'3m','kimchi_jar_open':'3m','kimchi_plate':'3m','vacuum':'3m','vacuum_on':'3m','neon_chihuahua':'fun5','neon_chihuahua_off':'fun5','coffee_cup':'3s','stroller':'new','sign_snack':'cute','sign_snack_L':'cute','board_refuse':'cute','board_refuse_L':'cute','frame_jelly_pink':'fix2','frame_gold':'cute','frame_dog':'fix2','frame_photo':'fix2','frame_pal':'fix2','bubble_visited':'fix2','bubble_visited_L':'fix2','bubble_interior':'fix2','bubble_interior_L':'fix2','panel_guestbook':'fix2','panel_guestbook_L':'fix2','bubble_poop':'fix2','bubble_poop_L':'fix2','bubble_chihuahua':'fix2','bubble_chihuahua_L':'fix2','sign_meetup':'fix2','sign_meetup_L':'fix2','scroll_dogslife':'cute','scroll_dogslife_L':'cute','stamp_regular':'fix2','stamp_regular_L':'fix2','plaque_early':'fix2','plaque_early_L':'fix2','desk_boss':'fix2','house_roof':'fix2','laundry_basket':'fix2','park_bench':'new','park_lamp':'new','pole':'cute','jar_shelf':'fix2','art_gogh':'cute','art_munch':'cute','volleyball':'new','park_lamp_on':'new','park_tree':'new'};
  function artSrc(n) {   // 소품 그림 이름 → 카툰 원본 주소(모델하우스 소품은 new, 각도 맞춘 넷은 fix)
    var d = n === 'house_roof' ? 'fix2' : /^(house|cozy)_/.test(n) && !SOFT_SRC[n] ? 'new' : ['hood_chef', 'keyhook_rail', 'shelf_cubby', 'table_small'].indexOf(n) >= 0 ? 'fix' : SOFT_SRC[n];
    return d ? 'icons/soft/' + d + '/' + n + '.webp?v=' + DEX_V : null;
  }
  // 12/15 가르시아 "믹스예요 누르면 크기랑 털색으로 비슷한 견종 고르게" — 첫 별 화면 [믹스]에서 크기·털 색을 고르면 이 표로 닮은 견종(손으로 고른 표 —
  //   guessDog 털색 거리로는 큰 갈색이 보더콜리가 나와서). 고른 견종은 프로필 mixDog(견종 글자는 '믹스' 그대로), 털 색은 fur
  var MIX_FUR = [['white', '흰색', '#f4f1ea'], ['cream', '크림', '#ecd3a8'], ['tan', '황갈색', '#dc9a55'], ['brown', '갈색', '#8b4a22'], ['gray', '회색', '#8a8a8c'], ['black', '검정', '#2c2a2c']];
  var MIX = {
    small:  { white: 'maltese', cream: 'maltipoo', tan: 'pom', brown: 'poodle', gray: 'schnauzer', black: 'minpin' },
    medium: { white: 'spitz', cream: 'jindo', tan: 'shiba', brown: 'beagle', gray: 'schnauzer', black: 'bordercollie' },
    large:  { white: 'jindo', cream: 'golden', tan: 'golden', brown: 'sheltie', gray: 'husky', black: 'bordercollie' } };
  // 12/21 가르시아 "믹스만 풍선으로" — 믹스는 닮은 견종 대신 풍선 강아지(색은 balloon_<색>). MIX 표는 예전 프로필 읽기용으로만 남김
  function mixDog(size, col) { return /^balloon(_[a-z]+)?$/.test(col || '') ? col : 'balloon'; }
  function mixBalloon(id) { return /^balloon(_[a-z]+)?$/.test(id || '') ? id : 'balloon'; }   // 예전 믹스 프로필(닮은 견종 mixDog)도 풍선으로
  function dogFromBreed(breed) {
    var b = String(breed || '');
    for (var i = 0; i < BREED_RULES.length; i++) if (BREED_RULES[i][0].test(b)) return BREED_RULES[i][1];
    return null;
  }

  // ── 왈슨 모델하우스(2026-11-23 가르시아 "정성들여 꾸민 버전을 샘플로 보여주는 것도 있어야 해" → "추천대로 만들어",
  //    hq notes/petwalk-azit-showroom.md) — 앱 캐릭터 왈슨(치와와)이 꾸민 예시 방. 진짜 사람·강아지 방이 아니라 구경용(늘 "예시" 표지).
  //    소품은 모두 산책으로 생기는 것만(사는 것 X). 자리는 손으로 하나하나 — 벽 소품은 두 벽에 나눠 걸고, 바닥은 이야기 있게
  //    (트로피·깃발은 안쪽 구석, 방석 옆 밥그릇·뼈다귀, 창가 화분, 앞쪽 놀이 자리), 강아지가 다니는 가운데는 비운다.
  //    1단계(11/23)는 한 채, 2단계(같은 날 "2단계로 가자")에 새 소품 10개를 그리고 세 채로.
  //    방마다 그 방에 놓은 소품과 자리(pos) — 자리는 손으로 하나하나 화면에 띄워 보며 맞춘 것.
  //    11/23 밤 새 방부터는 처음 자리(ITEMS)를 그대로 쓰고 방마다 몇 개만 옮긴다(over) — 세 채를 그려 보며 맞춘 자리.
  //    벽지: 핑크 앰배서더 = 분홍 방(11/24부터 theme 'pink' — 기본 jelly는 크림 방), 밤산책 라운지 = 밤 블랙 핑크 방, 공원 피크닉 = 라일락 방.
  function roomPos(ids, over) {
    var pos = {};
    ids.forEach(function (id) {
      var it = byId(ITEMS, id), o = over && over[id];
      if (o) pos[id] = o;
      else if (it.corner || it.winTop) pos[id] = { corner: 1 };
      else if (it.wall) pos[id] = { wall: it.wall, u: it.u, h: it.h };
      else if (it.sh != null) pos[id] = { shelf: it.sh };   // 선반 위(11/24)
      else pos[id] = { i: it.i, j: it.j };
    });
    return pos;
  }
  var SHOWROOMS_FILE = false;   // showrooms-data.js에서 읽었나(12/02 — 읽은 방엔 기본 선반을 덧붙이지 않음)
  var VIBES = ['', 'cozy', 'warm', 'pastel', 'vintage', 'vivid', 'nordic', 'film', 'mono', 'night'];   // (모델하우스 방마다 분위기를 읽느라 SHOWROOMS보다 위에, 12/21) 12/21 포근한 밤(cozy) — 원래 색 바로 다음
  var SHOWROOMS = [
    // 12/16 가르시아 "살림왕 집사네 2번째, 발디딜틈없는방 3번째, 그다음이 밤마실 · 나머지 두 개는 제거" — 말랑 젤리 하우스·돗자리 피크닉 방 뺌
    { id: 'home', name: '살림왕 집사네', owner: '왈슨', dog: 'chihuahua', theme: 'lilac', acc: 'ribbon', level: 1,
      line: '꾸준히 걸으면 살림이 늘어요',   // 리드줄 걸이·봉투 디스펜서·우비 옷걸이(문 쪽), 소파 옆 계단, 사료통·간식 통·밥그릇
      dogs: { host: [34, 32], guest: [46, 28] },
      pos: roomPos(['leash_hook', 'poopbag', 'panel_guestbook', 'shelf', 'house', 'pet_stairs', 'stroller', 'raincoat_rack', 'food_box',
        'treat_jar', 'bowl', 'grooming_basket', 'donut_cushion', 'pee_pad', 'plant'],
        { pet_stairs: { i: 44, j: 4 } }) },
    // 11/24 꽉 찬 방(가르시아 받은 그림 "이런 느낌의 배치") — 선반마다 화분, 액자 셋, 걸이 화분, 바닥 가득. 11/26 고해상도 방에선 시안(azit-hd-sian.html) 배치 그대로에 가깝게
    { id: 'full', name: '발 디딜 틈 없는 방', owner: '왈슨', dog: 'chihuahua', theme: 'jelly', acc: 'crown', level: 3,
      line: '오래 걸으면 이렇게 꽉 차요',   // 위 선반 트로피·데이지, 아래 선반 선인장, 왼쪽 벽 액자 셋·걸이 화분 · 소파·방석 셋·식기 둘·바구니 둘·공 넷
      dogs: { host: [40, 34], guest: [58, 30] },   // 러그 위·앞(소파·방석이 가려지지 않게)
      pos: roomPos(['frame_dog', 'frame_gold', 'daisy', 'cactus', 'frame', 'bonsai', 'hanging_plant', 'trophy', 'banner',
        'house', 'plant', 'cushion_yellow', 'bowl', 'food_box', 'feeder_blue', 'water_bowl', 'basket', 'basket_wicker',
        'cushion_blue', 'cushion_pink', 'bone', 'rope', 'ball_tennis', 'ball_watermelon', 'ball_spiky', 'ball_pastel', 'rug'],
        { frame_gold: { wall: 'L', u: 26, h: 96 }, frame_dog: { wall: 'L', u: 40, h: 97 }, bonsai: { i: 3, j: 58 } }) },
    { id: 'night', name: '밤마실 멍라운지', owner: '왈슨', dog: 'chihuahua', theme: 'night', acc: 'cap', level: 2,
      line: '꾸준히 걸으면 이렇게 돼요',   // 꾸준함 — 창가 방석 옆 스탠드 조명·러그, 오늘의 한 장 게시판, 키링 걸이
      dogs: { host: [36, 40], guest: [60, 36] },   // 러그 앞뒤로 나란히(창가 방석·스탠드가 가려지지 않게)
      pos: roomPos(['garland', 'frame', 'shelf', 'keyhook', 'photo', 'rug', 'trophy', 'lamp', 'plant', 'bed', 'bowl', 'basket', 'ball'],
        { bed: { i: 66, j: 14 }, lamp: { i: 86, j: 8 } }) },
    // 11/23 밤 B급 소품을 보여 주는 방(파일엔 없음 — 파일이 없을 때만)
    { id: 'meme', name: '아무말 대잔치 방', owner: '왈슨', dog: 'chihuahua', theme: 'jelly', acc: 'crown', level: 2,
      line: '웃긴 소품을 모으면 이렇게 돼요',   // 족자·말풍선·네온, 창가 붕어빵 포장마차, 팻말·대자보, 노즈워크 매트·삑삑이
      dogs: { host: [46, 36], guest: [58, 44] },
      pos: roomPos(['garland', 'scroll_dogslife', 'bubble_visited', 'neon_chihuahua', 'bubble_interior', 'balloons', 'cart_bungeoppang',
        'trophy_poop', 'sign_snack', 'toy_chicken', 'cone_barricade', 'cafe_cup', 'nosework_mat', 'board_refuse'],
        { balloons: { i: 6, j: 8 }, cart_bungeoppang: { i: 66, j: 14 }, trophy_poop: { shelf: 0 } }) }
  ];
  // 11/28 가르시아 "방 내용 수정을 내가 할 수 있게, 유저는 못 보게" — 배치는 showrooms-data.js(window.WALSON_SHOWROOMS)에서.
  // 관리자 편집(azit.html?house=edit)이 그 파일을 저장소에 다시 쓴다. 파일이 없거나 방 모양이 이상하면 위 기본 배치를 그대로 쓴다.
  // 만드는 중인 집(draft)은 운영자만 — 모델하우스 편집(?house=edit)·아지트 관리자 모드. 다른 사람의 [집 구경]엔 안 보임
  var draftOk = adminOn() || /[?&]house=edit\b/.test(location.search);
  var ROOM_FIRST = 'roomaf39g';   // 첫 모델하우스 — 12/21 가르시아 "크리스마스 맞이방을 첫번째로, 두번째를 큰방(마당 있는 멍하우스)으로 당분간"(12/10~ 정원 있는 집)
  // 12/16 가르시아 집 구경 순서 — 마당 있는 멍하우스 · 살림왕 집사네 · 발 디딜 틈 없는 방 · 밤마실 멍라운지(모르는 집은 그 뒤). 뺀 두 집은 예전 편집 화면이 파일에 다시 써도 안 보이게
  // 12/21 크리스마스 맞이방 첫째 · 마당 있는 멍하우스 둘째(당분간) — 둘 다 공개(만드는 중 표시를 파일에 다시 써도 보이게 ROOM_OPEN)
  var ROOM_ORDER = ['roomaf39g', 'garden', 'home', 'full', 'night'], ROOM_GONE = ['pink', 'picnic', 'hotel2', 'hotel3'], ROOM_OPEN = ['garden'];
  // 12/26 가르시아 "집구경에서 호텔방 갯수 줄이자" — 넷 가운데 하얀 호텔방·밤의 호텔방만 남김(파랑·회색은 파일에 두고 숨김)
  function roomRank(r) { var k = ROOM_ORDER.indexOf(r.id); return k < 0 ? ROOM_ORDER.length : k; }
  // 집 구조(12/10) — { slot: {'L:0,1': 'small' …}, ext: {r, l} }. 창·문 종류 이름은 azit.html KIT_KIND가 거름(모르는 이름은 안 그림)
  function cleanKit(k) {
    if (!k || typeof k !== 'object' || !k.slot || typeof k.slot !== 'object') return null;
    var slot = {}, e = k.ext && typeof k.ext === 'object' ? k.ext : {};
    Object.keys(k.slot).forEach(function (key) { var v = k.slot[key]; if (/^[LR]:\d{1,2},\d{1,2}$/.test(key) && /^[a-z_]{2,12}$/.test(v)) slot[key] = v; });
    var out = { slot: slot, ext: { r: Math.max(0, Math.min(3, e.r | 0)), l: Math.max(0, Math.min(3, e.l | 0)) } };
    // 바닥 구역(현관 타일·주방 타일) — 칸 네모 {i0, j0, i1, j1, m: wood|tile|carpet, h, t}, 여섯까지
    var zs = Array.isArray(k.zones) ? k.zones.map(function (z) {
      if (!z || ['wood', 'tile', 'carpet', 'grass'].indexOf(z.m) < 0) return null;   // grass = 정원 잔디(12/10, 모델하우스 구역만 — 바닥 고르는 칸엔 없음)
      var c = function (v) { return Math.max(0, Math.min(20, v | 0)); }, h = Number(z.h), t = Number(z.t);
      var q = { i0: c(z.i0), j0: c(z.j0), i1: c(z.i1), j1: c(z.j1), m: z.m, h: isFinite(h) ? (h < 0 ? -1 : Math.round(h) % 360) : 30, t: isFinite(t) ? Math.max(0, Math.min(1, t)) : 0.3 };
      return q.i1 > q.i0 && q.j1 > q.j0 ? q : null;
    }).filter(Boolean).slice(0, 6) : [];
    if (zs.length) out.zones = zs;
    if (k.garden) out.garden = Math.max(1, Math.min(3, k.garden | 0));   // 12/10 방 앞 정원 띠 깊이(칸) — 방 밖, 한 단 낮게(모델하우스만)
    return out;
  }
  (function useData(list) {
    if (!Array.isArray(list) || !list.length) return;
    var ok = list.map(cleanRoom).filter(function (r) { return r && Object.keys(r.pos).length && (!r.draft || draftOk || r.id === ROOM_FIRST || ROOM_OPEN.indexOf(r.id) >= 0); });
    // 12/10 가르시아 "정원있는 방을 첫번째 모델하우스로" — 순서·공개를 코드에서도 정함(열려 있던 예전 편집 화면이 파일을 예전 순서·draft로 다시 써도 그대로)
    ok = ok.filter(function (r) { return ROOM_GONE.indexOf(r.id) < 0; });
    ok.sort(function (a, b) { return (b.id === ROOM_FIRST) - (a.id === ROOM_FIRST) || roomRank(a) - roomRank(b); });
    ok.forEach(function (r) { if (r.id === ROOM_FIRST || ROOM_OPEN.indexOf(r.id) >= 0) r.draft = 0; });
    if (ok.length) { SHOWROOMS = ok; SHOWROOMS_FILE = true; }
  })(window.WALSON_SHOWROOMS);
  // 방 한 채를 모양대로 다듬음 — showrooms-data.js와 방 구경 링크(12/17, 남이 만든 글자라 같은 규칙으로 꼼꼼히)가 같이 씀
  function cleanRoom(r) {
      if (!r || typeof r.id !== 'string' || !r.pos || typeof r.pos !== 'object') return null;
      var pos = {};
      Object.keys(r.pos).forEach(function (id) {
        var it = byId(ITEMS, id), p = r.pos[id];
        if (!it || !p || typeof p !== 'object') return;
        if (it.corner || (it.winTop && p.corner)) pos[id] = { corner: 1 };   // 가랜드 처음 자리(창 위)
        else if (it.wall && (p.wall === 'R' || p.wall === 'L') && isFinite(p.u) && isFinite(p.h)) pos[id] = { wall: p.wall, u: +p.u, h: +p.h };
        else if (it.shelf && p.shelf != null && slotOk(p.shelf)) pos[id] = { shelf: +p.shelf };
        else if (!it.wall && isFinite(p.i) && isFinite(p.j)) pos[id] = { i: +p.i, j: +p.j };
      });
      var d = r.dogs && r.dogs.host && r.dogs.guest ? r.dogs : { host: [40, 34], guest: [58, 30] };
      // 집주인 강아지 시작 포즈(11/29 가르시아 "모델하우스에 배치할 강아지 시작 위치·시작 포즈") — seat = 앉은(탄) 소품 id, flip = 오른쪽 보기
      var po = r.pose && typeof r.pose === 'object' ? { seat: byId(ITEMS, r.pose.seat) ? r.pose.seat : '', flip: !!r.pose.flip } : { seat: '', flip: false };
      return { id: r.id.slice(0, 20), name: String(r.name || '왈슨의 방').slice(0, 30), owner: String(r.owner || '왈슨').slice(0, 12),
        dog: byId(DOGS, r.dog) ? liveDog(r.dog) : 'chihuahua', theme: THEMES.indexOf(r.theme) >= 0 ? r.theme : 'jelly', acc: cleanAcc(r.acc || ''),
        level: Math.max(0, Math.min(3, parseInt(r.level, 10) || 0)), line: String(r.line || '').slice(0, 40), dogs: d, pose: po, pos: pos, turn: cleanTurn(r.turn),
        // 12/10 가르시아 "모델하우스 퀄리티 — 집마다 구조"(대표 방 기획): 집마다 창·문 자리·넓이(kit)·바닥·벽 색·커튼. 바닥·벽은 아래 CURTAINS 뒤에서 다듬음(그 규칙이 더 아래에 있어서)
        kit: cleanKit(r.kit), floorRaw: r.floor || null, wallRaw: r.wall || null,
        curtain: typeof r.curtain === 'string' && /^[a-z]{2,8}$/.test(r.curtain) ? r.curtain : '',
        sky: ['day', 'sunset', 'night', 'rain', 'snow'].indexOf(r.sky) >= 0 ? r.sky : '',   // 집마다 창밖(12/13) — '' = 받아 둔 날씨·시간 따라
        vibe: cleanVibe(r.vibe),   // 12/21 가르시아 "모델하우스에는 톤 반영이 안 되어 있어 — 방별로 톤 정보가 저장" — 집마다 방 분위기(null = 원래 색)
        draft: r.draft ? 1 : 0 };
  }
  // 방마다 놓은 소품 = pos에 자리가 있는 것(소품 순서대로)
  // 12/02 가르시아 "모델하우스를 편집하면 벽 나무 선반 둘이 자동 생성되는 버그" — 편집 화면(azit.html HE)은 적힌 소품만 보이는데 구경 화면만 기본 선반(base)을 덧붙여
  // 둘이 달랐다(선반을 빼고 저장해도 구경 화면엔 다시 생김). showrooms-data.js에서 읽은 방은 적힌 그대로 — 기본 선반에 소품을 올려 둔 방은 그 선반을 파일에 적어 둠(같은 날).
  // 파일이 없을 때 쓰는 안의 기본 배치만 예전처럼 기본 선반을 덧붙인다
  SHOWROOMS.forEach(function (s) { var ids = ITEMS.filter(function (it) { return s.pos[it.id] && !it.gone; }).map(function (it) { return it.id; }); s.items = SHOWROOMS_FILE ? ids : withBase(ids); });
  function copyPosOf(pos) { var o = {}; Object.keys(pos).forEach(function (k) { var p = pos[k], c = {}; for (var f in p) c[f] = p[f]; o[k] = c; }); return o; }
  // 샘플 모드의 내 방(공원 시연·처음 온 사람) — 샘플 강아지 왈슨이 지금 가진 소품을 1번 방과 같은 손 배치로. 벽지는 모델하우스와 다르게 라일락.
  // 1번 방에 없는 소품은 빼 둔 걸로(샘플 방이 흐트러지지 않게 — [내 소품]에서 넣을 수 있다).
  // 샘플을 끄면 원래대로(sample-data.js가 petwalk_azit을 보관했다 되돌린다). sample: true = 이 상태가 샘플용이라는 표시
  var SAMPLE_V = 8;   // 샘플 방 모양 번호 — 8 = 12/01 붙박이 선반 → 옮기는 선반 소품, 7 = 고해상도 방(11/26) — 소품·배치가 바뀌면 올린다(예전 샘플 방은 새로 만든다). 3 = 단짝 액자 더함(11/23), 4 = 새 방(11/23 밤), 5 = 새 소품 28개(11/23 밤), 6 = 꽉 찬 방 소품 19개·사진 액자 자리(11/24)
  function sampleState() {
    var room = byId(SHOWROOMS, 'pink') || byId(SHOWROOMS, 'garden') || SHOWROOMS[0];   // 12/21 첫째가 크리스마스 맞이방이 되어도 샘플 방은 예전 그대로(정원 있는 집)
      // 12/10 정원 있는 집이 첫째로(모델하우스 전용 소품뿐이라 샘플 방 바탕으론 안 맞음) — 샘플은 산책 마스터의 방
    var all = ITEMS.map(function (it) { return it.id; }).concat(ACCS.map(function (a) { return a.id; }));
    return { sample: true, sampleV: SAMPLE_V, dog: 'chihuahua', dogAuto: false, dogPhoto: false, photoDog: null, theme: 'lilac', acc: 'crown',
      hidden: ITEMS.filter(function (it) { return !room.pos[it.id] && !it.base; }).map(function (it) { return it.id; }),
      pos: copyPosOf(room.pos), seen: all, mood: '산책 가고 싶어', moodDay: todayKey() };
  }

  // ── 내 방 상태(petwalk_azit) ──
  // {dog, dogAuto(우리가 골라 준 것 — 사용자가 고르면 false), theme, acc, hidden[빼 둔 소품], pos{소품: 옮긴 자리}, seen[본 적 있는 소품], mood, moodDay, sample,
  //  dogPhoto(우리 개 = 워킹패스 사진으로 만든 도트), photoDog{sig(만든 사진 표), png(도트 그림 — 1칸 = 1점)}}
  // 워킹패스 사진 도트(11/24 가르시아 "나의 워킹패스를 가져와서 고를 수 있게")는 이 휴대폰 방에서만 그린다 — 방 모습 QR엔 dog(닮은 도트 강아지)만,
  // 서버 백업엔 빼고 보낸다(cloud-backup.js — 사진처럼)
  // 샘플 모드인데 샘플용 상태가 아니면(샘플을 막 켰거나, 이 규칙 전에 샘플로 연 아지트) 샘플 방으로 시작한다
  function cleanPos(raw) {
    var pos = {};
    if (raw && typeof raw === 'object') Object.keys(raw).forEach(function (id) {
      var p = raw[id], it = byId(ITEMS, id);
      if (!it || !p || typeof p !== 'object' || it.corner || p.corner) return;   // 가랜드 처음 자리(창 위)는 저장 안 함
      if (it.wall && (p.wall === 'R' || p.wall === 'L') && isFinite(p.u) && isFinite(p.h)) pos[id] = { wall: p.wall, u: +p.u, h: +p.h };
      else if (it.shelf && p.shelf != null && slotOk(p.shelf)) pos[id] = { shelf: Number(p.shelf) };   // 선반 위(11/24)
      else if (!it.wall && isFinite(p.i) && isFinite(p.j)) pos[id] = { i: +p.i, j: +p.j };
    });
    return pos;
  }
  function cleanTurn(raw) {   // 팻말 방향 { id: 'L' | 'R' } — 정면은 적지 않는다
    var t = {};
    if (raw && typeof raw === 'object') Object.keys(raw).forEach(function (id) {
      var it = byId(ITEMS, id); if (!it) return;
      if (it.turn && raw[id] === 'L') t[id] = 'L';
      else if (it.mirror && raw[id] === 'M') t[id] = 'M';   // 좌우 뒤집은 소품(11/29 [방향 바꾸기]) — 예전엔 여기서 빠져 다시 열면 원래 방향으로 돌아갔다
    });
    return t;
  }
  function cleanHidden(raw) { return Array.isArray(raw) ? raw.filter(function (id) { return !!byId(ITEMS, id); }) : []; }
  // 같이 사는 아이(12/03 가르시아 "3마리까지 · 아지트에 추가한 강아지를 어떻게 관리" → "추천안대로 만들어") — 아이 id(dogs.js others)마다
  // 견종 도트 dog · 머리 장식 acc · 역할 role · 성격 fl · 사진으로 그린 캐릭터 png(방 그림, art). 이 휴대폰에만(친구에게 가는 방 모습엔 대표 강아지만)
  function cleanKids(k) {
    var o = {}; if (!k || typeof k !== 'object') return o;
    Object.keys(k).slice(0, 4).forEach(function (id) {
      var v = k[id]; if (!/^[a-z0-9]{1,24}$/i.test(id) || id === 'main' || !v || typeof v !== 'object') return;
      var r = { dog: byId(DOGS, v.dog) ? liveDog(v.dog) : null, acc: cleanAcc(v.acc || ''), role: typeof v.role === 'string' ? v.role.slice(0, 20) : '',
        fl: ['up', 'care', 'tsun'].indexOf(v.fl) >= 0 ? v.fl : 'tsun' };
      if (typeof v.png === 'string' && v.png.indexOf('data:image/png;base64,') === 0 && v.png.length < 80000) { r.png = v.png; if (v.art === true) r.art = true; }
      o[id] = r;
    });
    return o;
  }
  function cleanAcc(a) { return (a === '' || byId(ACCS, a)) ? a : ''; }   // 처음엔 머리 위 장식 없이(11/29 가르시아 "머리 리본은 기본적으로 안 쓰고 있게" — 예전 기본은 리본)
  // 벽지 내 색(11/30 가르시아 "벽지 톤을 색상 바에서 · 위아래 다르게" → "만들어 줘") — { up: {h, t}, down: {h, t} }
  // h = 색(0~359, -1 = 무채색), t = 톤(0 연하게 ~ 1 진하게). 그리기는 azit.html wallTint(크림 방 위에 벽 자리만 다시 칠함). 없으면 null = 고른 기본 벽지
  // 무늬(11/30 이어서 "위아래 무늬도 다르게, 발바닥 무늬 넣을지 말지도") — pat: none·paw·stripe·dot·check. 없으면 위 = 발바닥, 아래 = 없음(처음 모습)
  var WALL_PATS = ['none', 'paw', 'stripe', 'dot', 'check', 'board', 'flute', 'board_w', 'shiplap', 'wainscot', 'brick'];   // board = 나무 판벽 · flute 템바보드 · board_w 넓은 판 · shiplap 가로 판 · wainscot 웨인스코팅 · brick 벽돌(12/10)
  function cleanWallPart(p, defPat) {
    if (!p || typeof p !== 'object') return null;
    var h = Number(p.h), t = Number(p.t);
    if (!isFinite(h) || !isFinite(t)) return null;
    var r = { h: h < 0 ? -1 : Math.round(h) % 360, t: Math.round(Math.max(0, Math.min(1.5, t)) * 100) / 100,   // 톤은 1.5까지(12/10 더 진한 색)
      pat: WALL_PATS.indexOf(p.pat) >= 0 ? p.pat : defPat };
    var sv = Number(p.s); if (p.s != null && isFinite(sv)) r.s = Math.round(Math.max(0, Math.min(1, sv)) * 100) / 100;   // 선명함(12/10, 없으면 예전 셈)
    return r;
  }
  function cleanWall(w) {
    if (!w || typeof w !== 'object') return null;
    var up = cleanWallPart(w.up, 'paw'), down = cleanWallPart(w.down, 'none');
    return up && down ? { up: up, down: down } : null;
  }
  // 바닥 색·재질(11/30 가르시아 "123까지 하고" — Cornerlet 롤러 탭) — { m: wood(나무결 그대로)·tile(타일)·carpet(카펫), h, t }(h·t는 벽지 내 색 막대와 같은 값).
  // 그리기는 azit.html floorTint(크림 방 바닥 자리만 다시 칠함 — _dev/azit-floor-mask.py). 없으면 null = 방 그림 바닥 그대로. 친구에게 가는 방 모습엔 안 감
  var FLOOR_MATS = ['wood', 'tile', 'carpet'];
  function cleanFloor(f) {
    if (!f || typeof f !== 'object' || FLOOR_MATS.indexOf(f.m) < 0) return null;
    var h = Number(f.h), t = Number(f.t);
    if (!isFinite(h) || !isFinite(t)) return null;
    return { m: f.m, h: h < 0 ? -1 : Math.round(h) % 360, t: Math.round(Math.max(0, Math.min(1, t)) * 100) / 100 };
  }
  // 소품 색(11/30 Cornerlet 물방울) — { 소품 id: 색 이름 }. 그림에서 가장 많은 색 둘레만 고른 색으로 돌린다(azit.html dyedName). 내 방에서만 — 친구에겐 원래 색
  var DYES = ['pink', 'red', 'orange', 'yellow', 'mint', 'sky', 'blue', 'purple', 'gray'];
  function cleanDye(d) {
    var o = {};
    if (d && typeof d === 'object') Object.keys(d).forEach(function (id) { if (byId(ITEMS, id) && DYES.indexOf(d[id]) >= 0) o[id] = d[id]; });
    return o;
  }
  // 친구에게 가는 방 모습엔 벽지 글자 하나뿐(예전 앱도 읽어야 해서 그대로) — 내 색이면 가장 가까운 기본 벽지 글자로
  function themeLetter(st) {
    var w = st.wall;
    if (!w) return st.theme.charAt(0);
    var h = w.up.h, t = w.up.t;
    if (t >= 0.75) return 'n';                         // 아주 진하면 밤 블랙 핑크
    if (h < 0) return 'j';                             // 무채색 → 크림
    if (h >= 235 && h < 315) return 'l';               // 보라 쪽 → 라일락
    if (h >= 315 || h < 25) return 'p';                // 분홍·빨강 쪽 → 분홍
    return 'j';                                        // 그 밖(노랑·초록·파랑 등) → 크림 발바닥
  }
  // 워킹패스 사진 도트 — 작은 PNG(점 그림이라 몇 KB)만 받는다. 모양이 이상하면 없는 것으로
  // art: 사진으로 그린 우리 개 캐릭터(11/30 dog-art.js — 그림 공장). 없으면 워킹패스 사진 도트(11/24). 둘 다 같은 자리(방 그림 png)
  function cleanPhotoDog(p) {
    if (!(p && typeof p === 'object' && typeof p.sig === 'string' && typeof p.png === 'string' &&
      p.png.indexOf('data:image/png;base64,') === 0 && p.png.length < 80000)) return null;
    var o = { sig: p.sig.slice(0, 40), png: p.png };
    if (p.art === true) o.art = true;
    return o;
  }
  var CURTAINS = ['', 'pink', 'lilac', 'sky', 'mint', 'navy', 'none'];   // 'none' = 커튼 없이 창만(12/11 가르시아 "커튼을 아예 제거하는 기능" — 조각 방만)
    // 커튼 색(11/30 가르시아 "수정 모드에서 커튼 고르게") — '' = 크림(방 그림 그대로), 그림 색은 azit.html
  // 모델하우스 바닥·벽 색·커튼(12/10) — 위 useData가 날것으로 받아 둔 것을 내 방과 같은 규칙으로 다듬음
  SHOWROOMS.forEach(function (sr) {
    sr.floor = cleanFloor(sr.floorRaw); sr.wall = cleanWall(sr.wallRaw); delete sr.floorRaw; delete sr.wallRaw;
    if (CURTAINS.indexOf(sr.curtain) <= 0) sr.curtain = '';
  });
  // ── 방 구경 링크(12/17 가르시아 "방구경" — 멍월드 상상판 파도타기 1단) ──
  // 방 사진을 보낼 때 링크에 내 방 모습(놓은 소품·자리·벽지·바닥·창문·강아지 견종·이름)을 글자로 실어 보낸다 — 서버를 거치지 않고 주소 # 뒤에만(서버 기록에 안 남음).
  // 위치·산책 기록·진짜 사진·사진으로 그린 우리 개 그림은 싣지 않는다(강아지는 견종 카툰). 받은 쪽은 모델하우스처럼 구경만 — 우리 개가 손님으로 들어가고, 소품 카드는 얻는 길.
  // 남이 만든 글자라 cleanRoom·cleanFloor·cleanWall로 모델하우스와 같은 규칙으로 다듬고, 모델하우스 전용·사라진 소품은 버린다.
  var LINK_MAX = 9000;   // # 뒤 글자 한도
  function b64u(str) {
    var b = new TextEncoder().encode(str), t = '';
    for (var i = 0; i < b.length; i++) t += String.fromCharCode(b[i]);
    return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64u(code) {
    var t = atob(code.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(t.length);
    for (var i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
    return new TextDecoder().decode(b);
  }
  function linkEncode(o) { try { return '1.' + b64u(JSON.stringify(o)); } catch (e) { return ''; } }
  function linkRoom(code) {
    try {
      if (typeof code !== 'string' || code.length > LINK_MAX || code.slice(0, 2) !== '1.') return null;
      var raw = JSON.parse(unb64u(code.slice(2)));
      if (!raw || typeof raw !== 'object' || !raw.pos || typeof raw.pos !== 'object') return null;
      var pos = {};
      Object.keys(raw.pos).slice(0, 140).forEach(function (id) { var it = byId(ITEMS, id); if (it && !it.gone && !(it.need && it.need.house)) pos[id] = raw.pos[id]; });
      var nm = String(raw.n || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12) || '친구 강아지';
      var r = cleanRoom({ id: 'link', name: nm + '네 방', owner: nm, dog: raw.dog, theme: raw.theme, acc: '', level: 0, pos: pos, turn: raw.turn,
        kit: raw.kit, floor: raw.floor, wall: raw.wall, curtain: raw.curtain, line: '' });
      if (!r || !Object.keys(r.pos).length) return null;
      r.floor = cleanFloor(r.floorRaw); r.wall = cleanWall(r.wallRaw); delete r.floorRaw; delete r.wallRaw;
      if (CURTAINS.indexOf(r.curtain) <= 0) r.curtain = '';
      r.items = ITEMS.filter(function (it) { return r.pos[it.id] && !it.gone; }).map(function (it) { return it.id; });
      r.link = 1;
      return r;
    } catch (e) { return null; }
  }
  // 받은 방을 모델하우스 맨 앞에(이 화면을 연 동안만 — 저장 안 함)
  function addLinkRoom(r) { if (!r) return false; SHOWROOMS = SHOWROOMS.filter(function (s) { return !s.link; }); SHOWROOMS.unshift(r); if (window.WalsonAzit) window.WalsonAzit.SHOWROOMS = SHOWROOMS; return true; }
  var CURTAIN_PATS = ['', 'paw', 'stripe', 'dot', 'check'];   // 커튼 무늬(11/30 "커튼에 무늬도") — '' = 없음
  // 방 분위기(12/12 가르시아 "아지트 에셋의 채도를 조절 · 이 분위기 저 분위기") — 방 전체 그림에 거는 색 필터. p 고른 분위기 · s 채도 · b 밝기(내 방에서만, 친구에게 가는 방 모습엔 안 실음)
  function cleanVibe(v) {
    if (!v || typeof v !== 'object') return null;
    var n = function (x, lo, hi, d) { x = +x; return isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x * 100) / 100)) : d; };
    var o = { p: VIBES.indexOf(v.p) >= 0 ? v.p : '', s: n(v.s, 0, 1.6, 1), b: n(v.b, 0.7, 1.2, 1) };
    return (!o.p && o.s === 1 && o.b === 1) ? null : o;
  }
  var SKIES = ['', 'day', 'sunset', 'night', 'rain', 'snow'];   // 창밖 풍경 — 비·눈은 실제 날씨가 아니라 고른 것(위치를 안 보낸다)
  function loadState() {
    var s = WalsonStore.object(KEY) || {};
    if (WalsonStore.sampleOn && WalsonStore.sampleOn() && (s.sample !== true || s.sampleV !== SAMPLE_V)) return sampleState();
    var newPos = s.posV === POS_V;   // 예전 방(8×8칸) 자리·되돌리기는 새 방 좌표가 아니라서 읽지 않는다(새 처음 자리로)
    var u = newPos && s.undo && typeof s.undo === 'object' ? s.undo : null;
    return {
      dog: byId(DOGS, s.dog) ? liveDog(s.dog) : null,
      dogAuto: s.dogAuto !== false,
      photoDog: cleanPhotoDog(s.photoDog),
      dogPhoto: s.dogPhoto === true && !!cleanPhotoDog(s.photoDog),
      theme: THEMES.indexOf(s.theme) >= 0 ? s.theme : 'jelly',
      wall: cleanWall(s.wall),   // 벽지 내 색(11/30) — null이면 theme 그대로
      floor: cleanFloor(s.floor),   // 바닥 색·재질(11/30) — null이면 방 그림 바닥
      dye: cleanDye(s.dye),         // 소품 색(11/30) — { 소품 id: 색 이름 }
      acc: cleanAcc(s.acc),
      kids: cleanKids(s.kids),   // 같이 사는 아이(12/03)
      hidden: cleanHidden(s.hidden),
      pos: newPos ? cleanPos(s.pos) : {},
      turn: cleanTurn(s.turn),   // 팻말 보는 방향(11/27)
      seen: Array.isArray(s.seen) ? withBase(s.seen.filter(function (id) { return !!byId(ITEMS, id) || !!byId(ACCS, id); })) : null,   // null = 아지트를 처음 연다 · 기본 선반(12/01)은 원래 방에 있던 것이라 "새로 생겼어요"에 안 뜨게
      mood: (s.moodDay === todayKey() && MOODS.indexOf(s.mood) >= 0) ? s.mood : '',   // 오늘 기분은 그날만
      moodDay: s.moodDay === todayKey() ? s.moodDay : '',
      sample: s.sample === true, sampleV: s.sampleV,
      curtain: CURTAINS.indexOf(s.curtain) > 0 ? s.curtain : '',
      curtainPat: CURTAIN_PATS.indexOf(s.curtainPat) > 0 ? s.curtainPat : '',
      vibe: cleanVibe(s.vibe),   // 방 분위기(12/12) — null이면 원래 색
      look: cleanLook(s.look),   // 방 스타일(12/25)을 고르기 전 내 방
      sky: SKIES.indexOf(s.sky) > 0 ? s.sky : '',   // 창밖 풍경(11/29 가르시아 "방 꾸미기에서 고르기") — '' = 시간 따라(낮·노을·밤)
      lampOn: s.lampOn === true,   // 스탠드 조명 켬(11/24 — 톡 누르면 켜고 끔)
      neonOff: s.neonOff === true, neonWalkOff: s.neonWalkOff === true,
      cozyOff: (function (m) { var o = {}; if (m && typeof m === 'object') Object.keys(m).forEach(function (k) { if (/^[a-z]+_[a-z]+$/.test(k) && m[k] === true) o[k] = true; }); return o; })(s.cozyOff),   // 12/21 끈 포근한 밤 소품(처음은 켬)
      parkLampOn: s.parkLampOn === true,   // 공원 가로등 켬(12/09 — 톡 누르면 켜고 끔)   // 칵테일 네온 끔(12/07 — 톡 누르면 켜고 끔, 기본은 켬)
      // [이 방처럼 놓기] 전 모습(되돌리기용, 11/23) — 벽지·머리 장식·자리·빼 둔 소품
      undo: u ? { theme: THEMES.indexOf(u.theme) >= 0 ? u.theme : 'jelly', wall: cleanWall(u.wall), floor: cleanFloor(u.floor), acc: cleanAcc(u.acc), pos: cleanPos(u.pos), hidden: cleanHidden(u.hidden),
        from: typeof u.from === 'string' ? u.from.slice(0, 20) : '' } : null
    };
  }
  function saveState(st) {
    if (window.__walsonNoSave) return true;   // 12/08 시안이 여는 azit.html?arttry=1 — 둘러보기만, 이 휴대폰 방에 쓰지 않음
    var o = { dog: st.dog, dogAuto: !!st.dogAuto, theme: st.theme, acc: st.acc, hidden: st.hidden, pos: st.pos, posV: POS_V, seen: st.seen || undefined /* 12/24 방을 아직 안 연 사람(null)은 비워 둠 — []로 적으면 예전 방으로 알고 선반 둘·침대 없이 열림 */, mood: st.mood, moodDay: st.moodDay };
    if (st.lampOn) o.lampOn = true;
    if (st.neonOff) o.neonOff = true;
    if (st.neonWalkOff) o.neonWalkOff = true;
    if (st.parkLampOn) o.parkLampOn = true;
    if (st.cozyOff && Object.keys(st.cozyOff).length) o.cozyOff = st.cozyOff;
    if (st.sky) o.sky = st.sky;
    if (st.vibe) o.vibe = cleanVibe(st.vibe);
    if (st.look) o.look = st.look;
    if (st.wall) o.wall = st.wall;
    if (st.floor) o.floor = st.floor;
    if (st.dye && Object.keys(st.dye).length) o.dye = st.dye;
    if (st.curtain) o.curtain = st.curtain;
    if (st.curtainPat) o.curtainPat = st.curtainPat;
    if (st.turn && Object.keys(st.turn).length) o.turn = st.turn;
    if (st.sample) { o.sample = true; o.sampleV = st.sampleV; }
    if (st.undo) o.undo = st.undo;
    if (st.photoDog) { o.photoDog = st.photoDog; if (st.dogPhoto) o.dogPhoto = true; }
    if (st.kids && Object.keys(st.kids).length) o.kids = st.kids;
    return WalsonStore.setJSON(KEY, o);
  }
  // [이 방처럼 놓기](11/23 모델하우스 2단계) — 모델하우스 room의 벽지·머리 장식·자리를 내 방으로. 그 방 소품 자리를 모두 옮기고(빼 뒀으면 다시 넣음 —
  // 아직 없는 소품은 생기면 그 자리에 놓인다), 그 방에 없는 내 소품은 넣어 둔다([내 소품]에서 다시 꺼낼 수 있다).
  // 바로 전 모습은 undo에 남겨 [되돌리기]로.
  function copyRoom(st, p, room) {
    st.undo = { theme: st.theme, wall: st.wall || null, floor: st.floor || null, acc: st.acc, pos: copyPosOf(st.pos), hidden: st.hidden.slice(), from: room.id };
    st.theme = room.theme; st.wall = null; st.floor = null;   // 모델하우스 벽지·바닥 그대로(내 색·바닥은 되돌리기로 돌아온다)
    var a = byId(ACCS, room.acc); if (a && met(a.need, p)) st.acc = room.acc;
    Object.keys(room.pos).forEach(function (id) {
      var c = {}, q = room.pos[id]; for (var f in q) c[f] = q[f];
      st.pos[id] = c;
      var h = st.hidden.indexOf(id); if (h >= 0) st.hidden.splice(h, 1);
    });
    unlockedItems(p).forEach(function (id) { if (!room.pos[id] && st.hidden.indexOf(id) < 0) st.hidden.push(id); });
    return st;
  }
  function undoCopy(st) {
    if (!st.undo) return st;
    st.theme = st.undo.theme; st.wall = st.undo.wall || null; st.floor = st.undo.floor || null; st.acc = st.undo.acc; st.pos = st.undo.pos; st.hidden = st.undo.hidden; st.undo = null;
    return st;
  }
  // 우리 개 도트 강아지 — 직접 고른 것 → 견종 → 털색(color가 있으면 크기와 함께) → 지난번에 털색으로 골라 둔 것 → 크기 → 워킹패스가 없으면 포메(시안 B안 기본).
  // 직접 고르기 전(dogAuto)에는 열 때마다 다시 고른다 — 나중에 견종을 적거나 바꾸면 따라가게(11/23 빈틈)
  // 12/23 가르시아 "풍선으로 만들기" — 견종을 골라도 완성된 견종 강아지를 주면 남의 개가 들어온 것 같아서, 새로 시작한 사람(프로필 starter)의
  //   우리 개는 모두 풍선, 사진을 올리면 진짜 우리 개. 견종은 정보로만(그림 참고·워킹패스·별자리 모양 = starDog).
  //   운영자가 사진 그리기를 끄면(dog-art.js ping → walson_breed_back '1') 예전처럼 견종 강아지로. 이미 쓰던 사람은 starter가 없어 그대로
  function starter() {
    var p = WalsonStore.profile() || {};
    if (!p.starter) return '';
    try { if (localStorage.getItem('walson_breed_back') === '1') return ''; } catch (e) { /* 풍선으로 */ }
    if (p.starter === 2 && !/^balloon(_[a-z]+)?$/.test(p.mixDog || '')) return sketchOf(p.breed);   // 12/24부터 새로 온 사람은 스케치(풍선 색을 직접 골랐으면 풍선)
    return mixBalloon(p.mixDog);
  }
  function myDog(st, color) { return st && st.dog && st.dogAuto === false ? liveDog(st.dog) : starter() || liveDog(myDog0(st, color)); }
  function starDog(st) {   // 별자리 모양에 쓰는 강아지 — 풍선이어도 고른 견종으로
    return starter() && dogFromBreed((WalsonStore.profile() || {}).breed) || myDog(st, null);
  }
  function myDog0(st, color) {
    if (st && st.dog && st.dogAuto === false) return st.dog;
    var p = WalsonStore.profile() || {};
    var b = dogFromBreed(p.breed);
    if (b) return b;
    if (p.mixDog || /믹스/.test(p.breed || '')) return mixBalloon(p.mixDog);   // 12/15 믹스 → 12/21 믹스는 풍선 강아지(예전에 고른 닮은 견종도 풍선으로)
    if (color) return guessDog(p.size, color);
    if (st && st.dog) return st.dog;
    return p.size ? guessDog(p.size, null) : 'balloon';   // 12/15 견종도 크기도 모르면 풍선 강아지(예전 포메)
  }
  // 이미 받은 소품은 그대로(11/27) — 소품은 산책 기록으로 매번 다시 세서, 셈 규칙을 바꾸면(다녀왔어요 하루 1번·특별 소품은 실시간만)
  // 예전 규칙으로 받은 소품이 사라질 수 있다. 바꾸기 전 규칙으로 한 번 세어 둔 목록(KEPT_KEY)은 계속 가진 것으로 친다.
  // 샘플을 켠 동안은 세지 않는다(샘플 산책 소품이 진짜 방에 남지 않게) — 끄고 처음 열 때 센다.
  var KEPT_KEY = 'petwalk_azit_kept_v1', keptCache = null;
  function legacyProgress() {
    var p = progress(), walks = WalsonStore.walks(), perDay = {}, n = 0, photos = 0, poop = 0, night = 0, winter = 0, long = 0, sniff = 0;
    walks.slice().sort(function (a, b) { return String((a && a.startedAt) || '').localeCompare(String((b && b.startedAt) || '')); }).forEach(function (w) {
      if (!w) return;
      if (w.photoKey) photos++;
      var pp = Number(w.poop); if (pp === 1 || pp === 2) poop += pp;
      var mins = Number(w.durationMin) || 0; if (mins < 5) return;
      var d = w.date || String(w.startedAt || '').slice(0, 10);
      perDay[d] = (perDay[d] || 0) + 1; if (perDay[d] > 2) return;
      n++;
      var at = w.startedAt ? new Date(w.startedAt) : null, hr = at && !isNaN(at) ? at.getHours() : -1;
      if (hr >= 20 || (hr >= 0 && hr < 5)) night++;
      var mo = /^\d{4}-(\d{2})/.exec(w.date || ''), m = mo ? Number(mo[1]) : 0;
      if (m === 12 || m === 1 || m === 2) winter++;
      if (mins >= 40) long++;
      if (Number(w.sniff) >= 4) sniff++;
    });
    var o = {}; for (var k in p) o[k] = p[k];
    o.walks = Math.min(p.rankWalks, n); o.photos = photos; o.poop = poop; o.night = night; o.winter = winter; o.long = long; o.sniff = sniff;
    return o;
  }
  function keptItems() {
    if (keptCache) return keptCache;
    var saved = null;
    try { saved = WalsonStore.getJSON ? WalsonStore.getJSON(KEPT_KEY) : JSON.parse(localStorage.getItem(KEPT_KEY) || 'null'); } catch (e) { saved = null; }
    if (Array.isArray(saved)) return (keptCache = saved);
    if (window.__walsonHouseEdit || (WalsonStore.sampleOn && WalsonStore.sampleOn())) return [];
    var lp = null; try { lp = legacyProgress(); } catch (e) { lp = null; }
    if (!lp) return [];
    var gc = giftCfg(), before = 0;
    if (gc.on && gc.from) {   // 산책 선물(11/29) — 산책 횟수 소품은 선물이 시작되기 전에 걸은 만큼만 예전 셈으로
      var pd = {};
      WalsonStore.walks().forEach(function (w) { var d = w && w.date; if (!d || d >= gc.from || (Number(w.durationMin) || 0) < 5) return; pd[d] = (pd[d] || 0) + 1; if (pd[d] <= 2) before++; });
    }
    var ids = ITEMS.filter(function (it) { return !isRoleItem(it) && (gc.on && isGiftItem(it) ? (it.pool.w || 0) > 0 && it.pool.w <= before : met(it.need, lp)); }).map(function (it) { return it.id; });
    try { if (WalsonStore.setJSON) WalsonStore.setJSON(KEPT_KEY, ids); else localStorage.setItem(KEPT_KEY, JSON.stringify(ids)); } catch (e) {}
    return (keptCache = ids);
  }
  // ── 산책 선물(11/29 — reward-rules.js WALK_REWARDS.gift) ── 산책 횟수로만 생기던 소품은 잰 산책 한 번마다 카드 세 장 중 하나를 골라 받는다.
  // 받은 것·쓴 산책은 petwalk_gift_v1(이 휴대폰). 모델하우스 편집·샘플에선 예전 셈(전부 연 진행도·샘플 산책)
  var GIFT_KEY = 'petwalk_gift_v1';
  function giftCfg() { var RR = window.RewardRules, c = null; try { c = RR && RR.walkRewards ? RR.walkRewards() : null; } catch (e) { c = null; } return (c && c.gift) || { on: false }; }
  function giftMode() { return !!giftCfg().on && !window.__walsonHouseEdit && !(WalsonStore.sampleOn && WalsonStore.sampleOn()); }
  // 선물 상자 주머니(12/15 가르시아 "선물 상자 규칙부터 앱에 넣어줘" — 시안 item-supply-sian.html):
  //   [소품, 등급 0 보통 · 1 귀함 · 2 아주 귀함, 테마 night·rain·park·long]. 산책 횟수 소품 + 모델하우스 작은 소품 + 못 얻던 소품 몇 개.
  //   여기 넣은 소품은 조건이 { gift: 1 }로 바뀌어 상자에서 고른 것만 가진다(예전 산책 횟수는 pool.w — 선물 전에 걸은 만큼 남기는 셈에만).
  //   새 소품은 이 표에 한 줄 더하면 다 받은 사람에게도 다음 상자부터 나온다
  var GIFT_POOL = [
    ['water_bowl', 0], ['sign_snack', 0], ['carrot', 0], ['rope', 0], ['board_refuse', 0, 'rain'],
    ['mirror_wall', 0], ['cactus', 0, 'park'], ['toy_chicken', 0], ['ball_tennis', 0, 'park'], ['ball_watermelon', 0], ['ball_pastel', 0],
    ['ball_spiky', 0], ['food_box', 0], ['record_player', 0, 'night'], ['house_kettle', 0], ['house_pot', 0], ['house_plates', 0],
    ['house_board', 0], ['house_vase', 0], ['house_fruit', 0], ['house_shoes', 0, 'long'], ['house_bag', 0, 'long'], ['house_clock', 0],
    ['house_calendar', 0], ['house_flowers', 0, 'park'], ['house_lavender', 0, 'park'], ['house_umbrella', 0, 'rain'], ['daisy', 0, 'park'], ['cafe_cup', 0],
    ['plant', 1, 'park'], ['cushion_yellow', 1], ['cushion_blue', 1], ['cushion_pink', 1], ['table_small', 1], ['shelf_cubby', 1],
    ['shelf_ladder', 1], ['basket', 1], ['hanging_plant', 1, 'park'], ['feeder_blue', 1], ['grooming_basket', 1], ['basket_wicker', 1],
    ['house_robot', 1], ['house_blanket', 1, 'night'], ['house_tap', 1, 'park'], ['house_bed_flat', 1, 'night'], ['house_bed_fluffy', 1, 'night'],
    ['donut_cushion', 1, 'night'], ['rug', 1], ['cushion_mint', 1], ['cone_barricade', 1, 'rain'],
    // 12/22 가르시아 "그렇게 옮기고" — 포근한 밤 작은 소품 다섯(처음부터 다 주던 것 → 상자에서). 이미 받은 사람은 받은 목록(KEPT_KEY)으로 그대로
    ['cozy_cocoa', 0], ['cozy_lantern', 1, 'night'], ['cozy_basket', 1], ['cozy_blanket', 1], ['cozy_rug', 1],
    // 12/22 벽 소품 다섯 중 넷(표창장은 응가 치운 횟수) — 우리 개가 들어가는 것
    ['neon_walk', 1, 'night'], ['throne', 1], ['wanted', 2], ['magazine', 2],
    ['pet_stairs', 2, 'long'], ['balloons', 2], ['pole', 2, 'long'], ['house_roof', 2, 'rain'],
    // 12/30 새 소품 다섯(나머지 일곱은 걸은 날 — MILESTONES)
    ['chic_table', 1], ['plain_drawers', 1], ['plain_beanbag', 1], ['plain_armchair', 1], ['chic_lamp', 2, 'night']
  ];
  GIFT_POOL.forEach(function (g) {
    var it = byId(ITEMS, g[0]); if (!it || it.gone) return;
    var n = it.need || {}, ks = Object.keys(n);
    it.pool = { r: g[1], t: g[2] || '', w: ks.length === 1 && ks[0] === 'walks' ? n.walks : 0 };
    it.need = { gift: 1 };
  });
  // 걸은 날 이정표(12/15 가르시아 "응 이정표도 넣어줘" — 시안 item-supply-sian.html MILES): 산책한 날(잰 산책·적은 산책 모두)이
  //   N일이 되면 그 묶음 가구가 한꺼번에 생긴다. 모델하우스 큰 가구가 내 방으로 오는 길 — 55일이면 다 옴.
  //   예전 조건(공원·발도장 등)을 이미 채운 사람은 need.or로 그대로. 40·50·60일(쌓이는 소품)은 그림을 받으면 여기 줄을 더한다
  //   12/22 가르시아 "커피 머신은 주는 걸로" — 역할 소품이던 커피 머신을 주방 묶음(16일)에(커피잔 다섯도 내려서 생김). 역할로 이미 가진 사람은 need.or로 그대로
  //   12/22 가르시아 "5일째 몰리는 거 분산해줘" — 하루에 상자 말고 셋(묶음은 하나로 셈)까지만 생기게 날을 나눔: 큰 화분 5→4 · 스피커 5→6 · 가랜드 9(예전 도장판 5일) ·
  //   주방 15→16(15일은 산책 등급 소품) · 공원 나무 30→37 · 파라솔 35→42 · 스탠드 에어컨 18→55. 사진·응가·밤·긴·킁킁·겨울·도장 소품 횟수도 겹치지 않게(ITEMS need). 날이나 횟수를 바꾸면 겹침을 다시 볼 것
  //   12/30 가르시아 "40대 느낌이 나는 것과 20·30 느낌" → "세 가지 다 앱에 넣고 배포해줘": 첫 산책 선물은 버섯 램프(22일에서), 강아지 소파는 22일로. 이미 받은 사람은 받은 목록(KEPT_KEY)으로 그대로
  //   12/30 가르시아 "26개 다 배포해줘. 언제줄지 정해줘" — 하루 한 번 걷는 사람 기준으로 한산한 날에: 화장대 세트 5(첫 주) · 전신거울 13 · 행거 19 · 낮은 침대 23 · 모던 거실 32
  var MILESTONES = [
    [1, '첫 산책 선물', ['hotel_lamp']], [2, '침실', ['house_bed_square']], [3, '거실', ['house_sofa', 'house_coffee_table']], [4, '큰 화분', ['house_plant']], [5, '화장대 세트', ['plain_vanity', 'plain_stool']],
    [6, '음악', ['house_speaker', 'house_speaker2']], [7, '식탁 세트', ['house_table', 'house_chair', 'house_chair2', 'house_chair3']], [8, '명화 「개흐의 자화상」', ['art_gogh']],
    [9, '가랜드', ['garland']], [10, '수납 · 방 넓히기', ['house_sideboard', 'house_cabinet']], [11, '왈슨 배구공', ['volleyball']], [12, '냉장고', ['house_fridge']], [13, '아치 전신거울', ['plain_mirror']], [14, '벽난로', ['cozy_fireplace']],
    [16, '주방', ['house_counter', 'house_hood', 'coffee_machine']], [18, '시원한 집', ['house_aircon']], [19, '드레스룸 행거', ['plain_rack']], [20, '명화 「개크의 절규」', ['art_munch']], [21, '현관', ['house_bench', 'house_rug']],
    [22, '호텔 협탁', ['hotel_table'], 1], [22, '구름 소파', ['house']], [23, '낮은 침대', ['plain_bed']],   // 넷째 값 = 호텔 세트 몇 번째(획득 카드 '호텔 세트 1/4')
    [25, '큰 주방', ['house_lcounter']], [26, '천장 조명', ['hotel_pendant'], 2], [27, '발바닥 그림과 긴 베개', ['hotel_art', 'hotel_art_black', 'hotel_bolster', 'hotel_bolster_brown'], 3],
    [29, '호텔 침대', ['hotel_bed', 'hotel_headboard'], 4], [30, '정원 · 마당', ['house_bush', 'house_fence', 'house_stones']], [32, '모던 거실', ['chic_sofa', 'chic_cabinet']], [35, '공원 한 켠 · 마당 넓히기', ['park_bench', 'park_lamp']], [37, '공원 나무', ['park_tree']],
    [40, '간식 선반', ['jar_shelf']], [42, '카페 파라솔', ['parasol_set']], [45, '담요 텐트', ['cozy_tent']], [50, '책장', ['cozy_bookshelf']], [55, '스탠드 에어컨', ['house_aircon_stand']]
  ];
  MILESTONES.forEach(function (m) {
    m[2].forEach(function (id) {
      var it = byId(ITEMS, id); if (!it || it.gone) return;
      var old = it.need || {}, o = { days: m[0] };
      if (!old.house && !old.walks && Object.keys(old).length) o.or = old;   // 강아지 소파(예전 산책 20번)는 1일이 더 빨라 안 둠
      it.need = o; it.mile = { d: m[0], name: m[1], hotel: m[3] || 0 }; it.stash = true;   // 생기면 넣어 둠(방이 갑자기 엉키지 않게)
    });
  });
  // 12/16 방 넓히기·마당(가르시아 "집 확장·베란다 확장 어떻게 개방" → "그렇게 하고"): 걸은 날로 열고, 넓히는 건 꾸미기 [스킨] [창·문]에서 내가 원할 때(되돌리기도).
  //   room = 뒤 벽 따라 4칸씩 넓힐 수 있는 횟수(내 방은 오른쪽으로만 — 12/16, 왼쪽 앞 끝은 마당 자리), garden = 방 앞 마당 깊이(칸). 관리자 모드는 다 열림
  var EXPAND = { room: [10], garden: [30, 35] };   // 12/16 가르시아 "지금 모델하우스만큼만" — 가장 넓은 마당 있는 멍하우스(오른쪽 +4칸·마당 2칸)까지
  // 12/25 방 스타일(가르시아 "벽지나 타일 방의 스타일을 개조할수있게" → 처음 3개만, 나머지는 산책으로 "응" → "앱에 바로 넣기", 시안 room-style-sian.html):
  //   누르면 벽·바닥·커튼·창(두 칸)·문이 한꺼번에. 창·문은 있던 자리 그대로 모양만. days = 여는 걸은 날(0 = 처음부터). 벽·바닥·커튼을 따로 고르는 칸은 늘 다 열림
  //   값은 앱에 있는 벽 무늬·바닥·창·문·커튼만(새 그림 없음). 날을 바꾸면 rewards.html 이정표 줄도. 목록 그림 icons/room-style/<id>_room.webp(빈 방)
  function styleOf(id, name, days, up, down, floor, curtain, win, door) {
    function w(a) { return { h: a[0], t: a[1], pat: a[2], s: a[3] }; }
    return { id: id, name: name, days: days, wall: cleanWall({ up: w(up), down: w(down) }), floor: cleanFloor({ m: floor[0], h: floor[1], t: floor[2] }), curtain: curtain, win: win, door: door };
  }
  var STYLES = [
    styleOf('cabin', '나무 별장', 0, [42, .1, 'none', .3], [28, .55, 'board', .4], ['wood', 30, .4], 'none', 'grid', 'door_panel'),
    styleOf('check', '분홍 체크', 0, [345, .14, 'stripe', .35], [345, .2, 'check', .35], ['tile', 345, .1], 'pink', 'dome', 'door_pane'),
    styleOf('nordic', '하얀 북유럽', 0, [40, .04, 'none', .08], [40, .1, 'shiplap', .08], ['wood', 36, .1], 'none', 'duo', 'door_pane'),
    styleOf('mint', '민트 주방', 5, [150, .14, 'none', .2], [45, .05, 'wainscot', .15], ['tile', 150, .14], 'mint', 'dome', 'door_arch'),
    styleOf('brick', '벽돌 공방', 13, [14, .45, 'brick', .38], [14, .45, 'brick', .38], ['wood', 24, .62], 'none', 'wood', 'door'),
    styleOf('beach', '바닷가 집', 17, [205, .16, 'none', .35], [205, .05, 'shiplap', .15], ['wood', 38, .14], 'sky', 'dome', 'door_panel'),
    styleOf('forest', '숲속 오두막', 23, [95, .42, 'none', .22], [95, .55, 'wainscot', .24], ['wood', 28, .5], 'none', 'wood', 'door'),
    styleOf('navy', '밤바다 서재', 28, [215, .62, 'none', .28], [215, .72, 'flute', .3], ['wood', 26, .55], 'navy', 'wood', 'door_arch')
  ];
  function styleOpen(s, p) { return adminOn() || !s.days || ((p || progress()).days || 0) >= s.days; }
  // 스타일을 고르기 전 내 방(되돌아가는 [원래 방]) — { wall, floor, curtain, slot: { 'R:2,0': 창·문 종류 } }
  function cleanLook(l) {
    if (!l || typeof l !== 'object') return null;
    var o = { wall: cleanWall(l.wall), floor: cleanFloor(l.floor), curtain: CURTAINS.indexOf(l.curtain) > 0 ? l.curtain : '', slot: {} }, sl = l.slot;
    if (sl && typeof sl === 'object') Object.keys(sl).slice(0, 40).forEach(function (k) { if (/^[LR]:\d{1,2},\d{1,2}$/.test(k) && typeof sl[k] === 'string' && /^[a-z_]{2,12}$/.test(sl[k])) o.slot[k] = sl[k]; });
    return o;
  }
  function expandOpen(p) {
    if (adminOn()) return { room: 6, garden: 3 };
    var d = ((p || progress()) || {}).days || 0;
    return { room: EXPAND.room.filter(function (x) { return d >= x; }).length, garden: EXPAND.garden.filter(function (x) { return d >= x; }).length };
  }
  function nextMile(p) {
    var d = (p && p.days) || 0;
    for (var k = 0; k < MILESTONES.length; k++) if (MILESTONES[k][0] > d) return { d: MILESTONES[k][0], name: MILESTONES[k][1], left: MILESTONES[k][0] - d };
    return null;
  }
  // 덤 카드(둘째 상자·소품이 다 떨어진 뒤) — 줄어들지 않음. 간식은 내 방에서 우리 개가 먹고, 방 효과는 그날 하루 방에
  var GIFT_BONUS = [
    { id: 'jerky', name: '육포', kind: 'treat' }, { id: 'sweetpotato', name: '군고구마', kind: 'treat' }, { id: 'mungpuccino', name: '멍푸치노', kind: 'treat' },
    { id: 'petals', name: '꽃잎 날리기', kind: 'fx' }, { id: 'bubbles', name: '비눗방울', kind: 'fx' }
  ];
  function isGiftItem(it) { return !!(it && it.pool && !it.gone); }
  function giftState() {
    var g = null; try { g = WalsonStore.getJSON ? WalsonStore.getJSON(GIFT_KEY) : JSON.parse(localStorage.getItem(GIFT_KEY) || 'null'); } catch (e) { g = null; }
    g = g && Array.isArray(g.got) && Array.isArray(g.used) ? g : { got: [], used: [] };
    if (!Array.isArray(g.bonus)) g.bonus = [];   // 받은 덤 카드 [{ id, d: 날짜, seen }]
    if (typeof g.dry !== 'number') g.dry = 0;    // 귀함 이상이 안 나온 소품 상자 수(천장)
    return g;
  }
  function giftSave(g) { try { if (WalsonStore.setJSON) WalsonStore.setJSON(GIFT_KEY, g); else localStorage.setItem(GIFT_KEY, JSON.stringify(g)); } catch (e) { /* 못 저장하면 다음에 다시 */ } }
  function walkKey(w) { return String(w.startedAt || '') + '|' + (w.date || '') + '|' + (w.origMin || w.durationMin || 0); }   // origMin: 시간을 고친 산책의 처음 분(walk-edit.js) — 고쳐도 같은 산책, 선물 한 번만
  function daysAgo(d) { var t = Date.parse(d + 'T12:00:00'); return isNaN(t) ? 999 : Math.round((Date.now() - t) / 864e5); }
  // 선물을 받을 수 있는 산책 — [{ key, w, box: 'item'|'bonus' }]
  //   from부터 잰 산책 하루 perDay상자. rule2 날부터: 적은 산책도 하루 afterPerDay상자(합쳐 perDay까지) · 그날 첫 상자만 소품, 나머지는 덤 카드
  function giftTokens() {
    var c = giftCfg(), per = {}, perAfter = {}, out = [];
    if (!c.on) return out;
    // 12/22 이미 상자를 연 산책이 그날 맨 앞 — 적은 산책 상자를 연 뒤 잰 산책이 앞에 서면 그날 상자가 하나 더 나오던 것 막음
    // 12/22 상자를 연 날은 끝 — 연 산책을 지우고 다시 적어도 그날 상자가 또 나오지 않게(열쇠 가운데 칸이 날짜)
    var used = giftState().used, openedOn = {}; used.forEach(function (k) { openedOn[String(k).split('|')[1]] = 1; });
    var wasUsed = function (w) { return used.indexOf(walkKey(w)) >= 0 ? 1 : 0; };
    walksRead().filter(function (w) { return w && minsOf(w) >= (c.short && (w.date || '') >= c.short ? WALK_MIN : 5); }).sort(function (a, b) { return wasUsed(b) - wasUsed(a) || String(a.startedAt || a.date || '').localeCompare(String(b.startedAt || b.date || '')); }).forEach(function (w) {
      var d = w.date || ''; if (c.from && d < c.from) return;
      var neu = !!c.rule2 && d >= c.rule2;
      if (neu && c.bonus === false && openedOn[d] && !wasUsed(w)) return;
      if (!isLive(w)) { if (!neu) return; perAfter[d] = (perAfter[d] || 0) + 1; if (perAfter[d] > (c.afterPerDay || 0)) return; }
      per[d] = (per[d] || 0) + 1; if (per[d] > (c.perDay || 2)) return;
      if (neu && per[d] > 1 && c.bonus === false) return;   // 12/21 덤 상자 뺌 — rule2 날부터 하루 한 상자
      out.push({ key: walkKey(w), w: w, box: neu && per[d] > 1 ? 'bonus' : 'item' });
    });
    return out;
  }
  // 역할 소품(11/30 — 사장님 책상·커피 머신)은 지금 입힌 역할만 따른다: 받아 둔 목록(KEPT_KEY)에 넣지 않고, 들어 있어도 보지 않는다.
  // 역할을 벗으면 방에서 빠지고(자리는 방 저장에 남음), 다시 입히면 그 자리로
  function isRoleItem(it) { return !!(it && it.need && (it.need.roleBoss || it.need.roleCafe || it.need.roleChef || it.need.roleHouse)); }
  function owns(it, p) {
    if (!it || it.gone) return false;
    if (adminOn()) return true;   // 관리자 모드(12/05) — 다 가진 것으로
    if (isRoleItem(it)) return met(it.need, p);
    if (giftMode() && isGiftItem(it)) return keptItems().indexOf(it.id) >= 0 || giftState().got.indexOf(it.id) >= 0;
    if (isGiftItem(it) && !giftMode()) return !!giftCfg().on ? (!!(WalsonStore.sampleOn && WalsonStore.sampleOn()) || !!window.__walsonHouseEdit || keptItems().indexOf(it.id) >= 0) : keptItems().indexOf(it.id) >= 0 || giftState().got.indexOf(it.id) >= 0;   // 샘플·모델하우스 편집은 다 가진 셈
    return met(it.need, p) || keptItems().indexOf(it.id) >= 0 || giftState().got.indexOf(it.id) >= 0;
  }
  // 이사 상자·집들이 할 일(12/23 — azit-movein.js)에서 고른 소품을 가진 것으로. 받은 목록(petwalk_gift_v1 got)에 남아 카카오 저장에도 실림
  function giveItem(id) { if (!byId(ITEMS, id)) return; var g = giftState(); if (g.got.indexOf(id) < 0) { g.got.push(id); giftSave(g); } }
  // 준 것을 도로 — 이사 상자 [다시 고르기](1/2). 방에 한 번 놓이면 받은 목록(KEPT_KEY)에도 적히니 둘 다에서 지워야 방과 카드가 처음대로 돌아온다
  function takeItem(id) {
    var g = giftState(); if (g.got.indexOf(id) >= 0) { g.got = g.got.filter(function (x) { return x !== id; }); giftSave(g); }
    var k = keptItems(); if (k.indexOf(id) < 0) return;
    keptCache = k.filter(function (x) { return x !== id; });
    try { if (WalsonStore.setJSON) WalsonStore.setJSON(KEPT_KEY, keptCache); else localStorage.setItem(KEPT_KEY, JSON.stringify(keptCache)); } catch (e) {}
  }
  function giftLeft(p) { return ITEMS.filter(function (it) { return isGiftItem(it) && !owns(it, p); }); }
  // 아직 안 연 상자(산책 열쇠 목록). 소품 상자는 받을 소품이 남아 있을 때 — 다 떨어지면 덤 카드로.
  // 덤 카드 상자는 사흘 안 산책만(예전 산책이 한꺼번에 몰려오지 않게)
  function giftPending(p) {
    if (!giftMode()) return [];
    var g = giftState(), left = giftLeft(p || progress()).length;
    return giftTokens().filter(function (t) {
      if (g.used.indexOf(t.key) >= 0) return false;
      if (t.box === 'item' && left) return true;
      if (giftCfg().bonus === false) return false;   // 12/21 덤 상자 뺌 — 소품을 다 모으면 상자도 끝
      return !!giftCfg().rule2 && (t.w.date || '') >= giftCfg().rule2 && daysAgo(t.w.date) <= 3;
    }).map(function (t) { return t.key; });
  }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rnd(s) { var h = hashStr(s); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; }   // FNV 뒤 섞기 한 번 더(비슷한 열쇠끼리 쏠리지 않게)
  function tokenOf(key) { var ts = giftTokens(); for (var i = 0; i < ts.length; i++) if (ts[i].key === key) return ts[i]; return null; }
  // 그날 산책 테마 — 밤(저녁 7시~새벽 5시 시작) · 비(하늘 비·눈) · 공원(어디서 걸었어요 = 공원) · 긴 산책(40분 넘게)
  function walkThemes(w) {
    var out = []; if (!w) return out;
    var h = w.startedAt ? new Date(Number(w.startedAt) || w.startedAt).getHours() : -1;
    if (h >= 19 || (h >= 0 && h < 5)) out.push('night');
    if (w.weather === 'rain' || w.weather === 'snow') out.push('rain');
    if (w.where === 'park') out.push('park');
    if ((Number(w.durationMin) || 0) >= 40) out.push('long');
    return out;
  }
  function giftBox(key) { var t = tokenOf(key); if (!t) return 'item'; return t.box === 'bonus' || !giftLeft(progress()).length ? 'bonus' : 'item'; }
  // 세 장 — 산책 열쇠로 섞어 늘 같은 패(새로 열어도 바뀌지 않게). 소품 상자: [소품 id …], 덤 상자: ['bonus:육포 id' …]
  function giftDeal(key, p) {
    var t = tokenOf(key), c = giftCfg();
    if (giftBox(key) === 'bonus') return GIFT_BONUS.map(function (b) { return { id: 'bonus:' + b.id, r: rnd(key + '#' + b.id) }; }).sort(function (a, b) { return a.r - b.r; }).slice(0, 3).map(function (x) { return x.id; });
    var left = giftLeft(p || progress());
    if (!(c.rule2 && t && (t.w.date || '') >= c.rule2)) {   // 예전 상자(규칙 바뀌기 전 산책) — 예전처럼 고르게 섞기
      return left.map(function (it) { return { id: it.id, r: rnd(key + '#' + it.id) }; }).sort(function (a, b) { return a.r - b.r; }).slice(0, 3).map(function (x) { return x.id; });
    }
    var odds = c.odds || [70, 25, 5], g = giftState(), hand = [], used = {};
    function take(list, salt) {
      list = list.filter(function (it) { return !used[it.id]; }); if (!list.length) return null;
      var it = list.map(function (q) { return { q: q, r: rnd(key + '#' + salt + '#' + q.id) }; }).sort(function (a, b) { return a.r - b.r; })[0].q;
      used[it.id] = 1; hand.push(it.id); return it;
    }
    function byRank(r) { return left.filter(function (it) { return it.pool.r === r; }); }
    function rankAt(k) {   // 카드 한 장의 등급 — 그 등급이 다 떨어졌으면 가까운 등급
      var x = rnd(key + '#rank' + k) * 100, r = x < odds[0] ? 0 : x < odds[0] + odds[1] ? 1 : 2;
      var order = r === 2 ? [2, 1, 0] : r === 1 ? [1, 2, 0] : [0, 1, 2];
      for (var i = 0; i < order.length; i++) if (byRank(order[i]).some(function (it) { return !used[it.id]; })) return order[i];
      return -1;
    }
    // ① 테마 한 장(그날 산책에 맞는 테마 소품이 남아 있으면)
    var th = walkThemes(t && t.w).filter(function (x) { return left.some(function (it) { return it.pool.t === x; }); });
    if (th.length) { var pickT = th[Math.floor(rnd(key + '#theme') * th.length)]; take(left.filter(function (it) { return it.pool.t === pickT; }), 'theme'); }
    // ② 천장 — 귀함 이상이 pity-1상자 내리 없었으면 귀함 이상 한 장
    if (g.dry >= (c.pity || 8) - 1 && !hand.some(function (id) { return byId(ITEMS, id).pool.r >= 1; })) take(left.filter(function (it) { return it.pool.r >= 1; }), 'pity');
    // ③ 나머지는 등급을 뽑아서
    for (var k = 0; hand.length < 3 && k < 9; k++) { var r = rankAt(k); if (r < 0) break; take(byRank(r), 'c' + k); }
    // 섞어서 테마·천장 카드가 늘 첫 자리에 있지 않게
    return hand.map(function (id) { return { id: id, r: rnd(key + '#pos#' + id) }; }).sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.id; });
  }
  // 12/19 가르시아 "카드 없애고 상자를 열었을 때 어차피 도파민이 있는 거니까 고르는 거에 의미를 두지 말자" — 상자 하나 = 소품 하나, 오늘 산책이 고른다.
  // 같은 패(giftDeal)에서: ① 천장이 찼으면 귀함 이상 ② 그날 산책 테마(밤·비·공원·긴 산책) 소품 ③ 아니면 섞인 첫 장(등급 확률 그대로). why = 고른 테마('' = 그냥)
  // 12/30 처음 여는 상자 둘은 정해 둠 — 레코드 플레이어 · 걸이 화분(첫인상에 예쁜 것부터). 이미 가졌으면 원래대로, 두 상자 넘게 연 사람도 원래대로
  var FIRST_BOX = ['record_player', 'hanging_plant'];
  function giftFirst(p) {
    if (giftState().used.length >= FIRST_BOX.length) return '';
    p = p || progress(); return FIRST_BOX.filter(function (id) { var it = byId(ITEMS, id); return isGiftItem(it) && !owns(it, p); })[0] || '';
  }
  function giftDraw(key, p) {
    var hand = giftDeal(key, p) || [], t = tokenOf(key), c = giftCfg(), g = giftState();
    if (!hand.length) return null;
    if (hand[0].indexOf('bonus:') === 0) return { id: hand[0], why: '' };
    var f1 = giftFirst(p); if (f1) return { id: f1, why: '' };
    var items = hand.map(function (id) { return byId(ITEMS, id); }).filter(Boolean);
    if (g.dry >= (c.pity || 8) - 1) { var rare = items.filter(function (it) { return it.pool && it.pool.r >= 1; })[0]; if (rare) return { id: rare.id, why: '' }; }
    var th = walkThemes(t && t.w);
    for (var i = 0; i < items.length; i++) if (items[i].pool && items[i].pool.t && th.indexOf(items[i].pool.t) >= 0) return { id: items[i].id, why: items[i].pool.t };
    return { id: hand[0], why: '' };
  }
  function giftPick(key, id) {
    var g = giftState(), hand = null;
    if (g.used.indexOf(key) >= 0) return;
    try { hand = giftDeal(key); } catch (e) { hand = null; }
    g.used.push(key);
    if (id && id.indexOf('bonus:') === 0) g.bonus.push({ id: id.slice(6), d: todayKey(), seen: 0 });
    else {
      if (id && g.got.indexOf(id) < 0) g.got.push(id);
      var gotIt = id && byId(ITEMS, id);   // 12/19 상자 하나 = 소품 하나 — 천장은 받은 소품 등급으로 셈(예전엔 세 장 중 귀함이 끼기만 해도 0)
      if (hand && hand.length) g.dry = gotIt && gotIt.pool && gotIt.pool.r >= 1 ? 0 : g.dry + 1;
    }
    if (g.bonus.length > 40) g.bonus = g.bonus.slice(-40);
    giftSave(g);
  }
  function giftBonus(id) { for (var i = 0; i < GIFT_BONUS.length; i++) if (GIFT_BONUS[i].id === id) return GIFT_BONUS[i]; return null; }
  // 덤 카드 쓰기 — 안 먹은 간식 하나(먹으면 seen) · 오늘 방 효과
  function giftTreat(mark) {
    var g = giftState();
    for (var i = 0; i < g.bonus.length; i++) { var b = g.bonus[i], d = giftBonus(b.id); if (d && d.kind === 'treat' && !b.seen) { if (mark) { b.seen = 1; giftSave(g); } return d; } }
    return null;
  }
  function giftFxToday() {
    var g = giftState(), t = todayKey();
    for (var i = g.bonus.length - 1; i >= 0; i--) { var b = g.bonus[i], d = giftBonus(b.id); if (d && d.kind === 'fx' && b.d === t) return d; }
    return null;
  }
  function giftBoxesToday() { var t = todayKey(); return Math.max(giftTokens().filter(function (x) { return x.w.date === t; }).length, giftState().used.some(function (k) { return String(k).split('|')[1] === t; }) ? 1 : 0); }
  function hasItem(it, p) { return owns(it, p); }
  function unlockedItems(p) {
    var kept = keptItems();
    var ids = ITEMS.filter(function (it) { return owns(it, p); }).map(function (it) { return it.id; });
    // 한 번 받은 소품은 남긴다 — 베타(조건 완화)가 끝나도, 보상표를 고쳐도 사라지지 않게. 샘플을 켠 동안은 남기지 않음
    var add = ids.filter(function (id) { return kept.indexOf(id) < 0 && !isRoleItem(byId(ITEMS, id)); });
    // 관리자 모델하우스 편집(azit.html?house=edit — 모든 소품을 연 가짜 진행도)에선 남기지 않는다
    if (add.length && !adminOn() && !window.__walsonHouseEdit && !(WalsonStore.sampleOn && WalsonStore.sampleOn())) {
      keptCache = kept.concat(add);
      try { if (WalsonStore.setJSON) WalsonStore.setJSON(KEPT_KEY, keptCache); else localStorage.setItem(KEPT_KEY, JSON.stringify(keptCache)); } catch (e) {}
    }
    return ids;
  }
  function placedItems(st, p) { return unlockedItems(p).filter(function (id) { return st.hidden.indexOf(id) < 0; }); }
  function accOn(st, p) { var a = byId(ACCS, st.acc); return a && met(a.need, p) ? a.id : ''; }

  // ── 방 모습 몇 글자(화면 QR의 r) ── [강아지 번호][벽지 j·l·n][머리 장식 0~][산책 등급 0~3][놓은 소품 16진수(1~32번)][.33~64번][.65~96번]
  // 예: "0j1" + "1" + "2c4", 33번째부터 놓았으면 "…2c4.3", 65번째부터면 "…2c4.0.1". 받은 쪽은 모르는 번호·자리는 버리고 읽는다(나중에 강아지·소품이 늘어도 예전 앱이 깨지지 않게).
  // 11/23 밤 소품이 50개가 되어 뒤에 ".16진수"를 붙였다(그 전 앱은 이 글자가 붙은 방을 "아직 방 구경 전"으로 본다 — 새로 열면 바뀜).
  // 11/24 꽉 찬 방 소품으로 69개 — 한 칸 더(".16진수" 둘째). 11/23 밤 앱은 둘째 칸이 붙은 방만 "아직 방 구경 전"으로 본다.
  function snapshot(st, p, color) {
    var w = [0, 0, 0];
    placedItems(st, p).forEach(function (id) {
      var k = indexOf(ITEMS, id);
      if (k < 0 || k >= 96) return;
      w[k >> 5] = (w[k >> 5] | (1 << (k & 31))) >>> 0;
    });
    var di = indexOf(DOGS, myDog(st, color)), ai = indexOf(ACCS, accOn(st, p));
    if (di > 35) di = indexOf(DOGS, 'balloon');   // 번호가 한 글자라 뒤쪽 강아지(색 풍선·스케치)는 흰 풍선으로
    var tail = w[2] ? '.' + w[1].toString(16) + '.' + w[2].toString(16) : w[1] ? '.' + w[1].toString(16) : '';
    return (di < 0 ? 0 : di).toString(36) + themeLetter(st) + (ai + 1).toString(36) + String(Math.max(0, Math.min(3, p.level))) +
      w[0].toString(16) + tail;
  }
  function mySnapshot(color) { try { return snapshot(loadState(), progress(), color); } catch (e) { return null; } }
  // 남이 만든 QR일 수 있으니 모양을 꼼꼼히 — 맞으면 {dog(모르면 null), theme, acc, level, items[]}, 아니면 null
  // 소품 자리는 16진수 8글자(소품 32개)까지 읽는다 — 소품을 늘리기 전에 읽는 쪽부터 넓혀 둔 것(11/23, 처음엔 4글자 = 16개)
  function parseRoom(r) {
    var m = /^([0-9a-z])([a-z])([0-9a-z])([0-9])([0-9a-f]{1,8})(?:\.([0-9a-f]{1,8}))?(?:\.([0-9a-f]{1,8}))?$/.exec(typeof r === 'string' ? r : '');
    if (!m) return null;
    var d = DOGS[parseInt(m[1], 36)], th = THEMES.filter(function (t) { return t.charAt(0) === m[2]; })[0] || 'jelly';
    var a = ACCS[parseInt(m[3], 36) - 1], w = [m[5], m[6], m[7]].map(function (x) { return x ? parseInt(x, 16) >>> 0 : 0; });
    return {
      dog: d ? liveDog(d.id) : null, theme: th, acc: a ? a.id : '', level: Math.min(3, parseInt(m[4], 10)),
      items: withBase(ITEMS.filter(function (it, i) { return i < 96 && !it.gone && (w[i >> 5] >>> (i & 31)) & 1; }).map(function (it) { return it.id; }))
    };
  }

  window.WalsonAzit = {
    ADMIN_KEY: ADMIN_KEY, adminOn: adminOn,   // 12/05 관리자 모드
    CUPS: CUPS, CUP_KEY: CUP_KEY, cupsMade: cupsMade, TOUR_GIFT: TOUR_GIFT,   // 12/01 커피잔
    KEY: KEY, DOGS: DOGS, ITEMS: ITEMS, ACCS: ACCS, THEMES: THEMES, SKIES: SKIES, CURTAINS: CURTAINS, CURTAIN_PATS: CURTAIN_PATS, MOODS: MOODS, SHELVES: SHELVES, FLOOR_MATS: FLOOR_MATS, DYES: DYES,
    STAR_ED_ON: STAR_ED_ON, byId: byId, progress: progress, met: met, needText: needText, howText: howText, wantText: wantText, closedNeed: closedNeed, rankName: rankName,
    SHOWROOMS: SHOWROOMS, sampleState: sampleState, copyRoom: copyRoom, undoCopy: undoCopy,
    guessDog: guessDog, dogFromBreed: dogFromBreed, myDog: myDog, starDog: starDog, starter: starter, sketchOf: sketchOf, MIX_FUR: MIX_FUR, mixDog: mixDog, BALLOON_COLORS: BALLOON_COLORS,
    VIBES: VIBES, cleanVibe: cleanVibe, loadState: loadState, saveState: saveState, unlockedItems: unlockedItems, hasItem: hasItem,
    variantGroup: variantGroup, giftMode: giftMode, isGiftItem: isGiftItem, giftPending: giftPending, giftDeal: giftDeal, giftDraw: giftDraw, giftPick: giftPick, giftBox: giftBox, giftBonus: giftBonus, giftTreat: giftTreat, giftFxToday: giftFxToday, giftBoxesToday: giftBoxesToday, MILESTONES: MILESTONES, nextMile: nextMile, EXPAND: EXPAND, expandOpen: expandOpen, STYLES: STYLES, styleOpen: styleOpen, jarMonths: jarMonths, GIFT_BONUS: GIFT_BONUS, walkThemes: walkThemes, giftLeft: giftLeft, giveItem: giveItem, takeItem: takeItem, giftState: giftState, isLive: isLive, placedItems: placedItems, accOn: accOn,
    snapshot: snapshot, mySnapshot: mySnapshot, parseRoom: parseRoom, todayKey: todayKey,
    linkEncode: linkEncode, linkRoom: linkRoom, addLinkRoom: addLinkRoom,   // 12/17 방 구경 링크
    // 12/11 가르시아 "도트를 카툰으로 대체하고 도트를 앱에서 제거" — 견종 그림은 모두 카툰 앉은 그림(icons/soft/dex). 예전 도트(icons/dot-dogs)는 안 받음.
    //   dogPxSrc는 예전 이름 그대로 두고 같은 카툰 그림을 준다(부르는 곳이 많아서)
    liveDog: liveDog, DEX_V: DEX_V, SOFT_SRC: SOFT_SRC, artSrc: artSrc,
    dogSrc: function (id) { return 'icons/soft/dex/' + liveDog(id) + '.webp?v=' + DEX_V; },
    dogPxSrc: function (id) { return 'icons/soft/dex/' + liveDog(id) + '.webp?v=' + DEX_V; }
  };
})();
