/* 멍카페 미식 평 컷인(12/11 가르시아 "클리어 시에 가끔 방문하는 강아지들이 이 집 음식 맛에 대한 평가를 — 컷인으로" → "그렇게 만들어줘 · 다양한 대사 버전 리스트로"):
   통과 축하(cafe-clear.js) 뒤·영업 종료 창 앞에, 그 판에서 음식을 받아 간 손님 하나가 먹은 메뉴로 한 줄 평 + 별점.
   언제(azit.html이 due()로 물음) — 통과한 판만 · 처음 통과한 판·별 셋 판·그 단계를 처음 깬 판은 꼭 · 그 밖엔 두 판에 한 번쯤.
   누가 — 특별 손님(까칠이 치와와·변덕쟁이 허스키·솜뭉치)이나 단골이 있으면 먼저, 아니면 아무 손님.
   대사는 LINES(상황별)·BREED(견종별 — 그 판에 견종 대사가 있는 손님이 오면 다섯에 넷은 이쪽, 안 본 줄부터 주머니로 골고루(bagPick), 말투 tone마다 말풍선 모양) 한 곳(시안 cafe-review-sian.html이 번호째 보여 줌 — 뺄 줄은 지우고, 번호는 다시 매겨도 됨).
   {m} = 먹은 메뉴 · {boss} = 사장(우리 개) 이름 · {nm} = 단골 이름. 산책·보상과 묶지 않음, 이 휴대폰에 셈만(walson_cafe_review). */
(function () {
  var KEY = 'walson_cafe_review';
  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // 묶음 — w: 뽑힐 무게(맞는 묶음끼리), when: 맞는 조건(azit.html이 넘기는 ctx로)
  var LINES = {
    base: { t: '누구나', w: 1, a: [
      '음… 이 집, 냄새부터 합격이다멍.',
      '한 입 먹고 꼬리가 저절로 돌아갔어.',
      '{boss} 사장, 손이 빠르군. 마음에 들어.',
      '여기 단골 해도 되겠는데? 킁킁.',
      '맛은 별 다섯, 사장님 센스도 별 다섯.',
      '줄 선 보람이 있었다. 다음엔 친구 데려올게.',
      '이 맛… 산책 코스에 넣어야겠어.',
      '그릇까지 핥았다. 더 할 말 있나?',
      '평론 7년 견생, 이 정도면 인정.',
      '배부르니 졸리다. 칭찬은 자고 일어나서 할게.',
      '사장님, 비밀 레시피 있죠? 코가 다 알아요.',
      '집에 가서 자랑할 맛이야. 왈!',
      '빨리 나왔고, 따끈했고, 귀여웠다. 끝.',
      '오늘 견생 맛집 하나 추가요.'
    ] },
    m0: { t: '개파이를 먹은 손님', w: 2, a: [
      '{m} 바삭함이 귀 끝까지 전해졌어.',
      '파이 결이 몇 겹이야? 세다가 다 먹었다.',
      '{m} 한 조각에 오늘 하루가 바삭해졌어.',
      '부스러기까지 맛있어. 바닥 청소는 내가 할게.',
      '이 파이, 간식 서랍에 넣어 두고 싶다.'
    ] },
    m1: { t: '멍푸치노를 먹은 손님', w: 2, a: [
      '{m} 거품에 코를 박았다. 후회 없음.',
      '거품 수염 생겼어. 사진 찍어 줘.',
      '{m} 한 잔에 낮잠이 확 달아났다멍.',
      '부드러워… 구름을 핥는 기분이야.',
      '발바닥 라떼아트, 먹기 아까웠는데 먹었다.'
    ] },
    m2: { t: '고구마 라떼를 먹은 손님', w: 2, a: [
      '{m}, 할머니 집 생각나는 맛.',
      '달달해서 꼬리가 두 배로 흔들렸어.',
      '고구마는 진리야. 이 집은 진리를 알아.',
      '따끈달달. 겨울 산책 끝엔 무조건 이거.',
      '한 모금에 고구마 밭을 뛰는 기분.'
    ] },
    m3: { t: '아이스 아메리카노를 먹은 손님', w: 2, a: [
      '아아 시원하다! 혀가 얼음 위를 달렸어.',
      '얼음 소리부터 맛있다. 짤랑짤랑.',
      '산책 끝엔 아아지. 이 집 아아 잘하네.',
      '차가운데 마음은 따뜻해지는 아아.',
      '얼음까지 와그작. 이게 진짜 아아다멍.'
    ] },
    quick: { t: '빨리 받은 손님', w: 2, a: [
      '앉자마자 나왔다. 사장, 혹시 마법견?',
      '주문하고 꼬리 세 번 흔들었는데 나왔어.',
      '이렇게 빠르면 기다리는 재미가 없잖아! 좋다는 뜻.',
      '따끈할 때 받았다. 타이밍 장인이군.',
      '눈 깜빡하니 내 앞에 있었다. 순간이동?'
    ] },
    combo: { t: '콤보가 길었던 판', w: 2, a: [
      '사장 손이 안 보이더라. 잔상만 봤어.',
      '주문이 쏟아지는데 하나도 안 틀려. 무서운 집.',
      '척척척! 구경하다 내 거 식을 뻔.',
      '저 사장, 바리스타 대회 나가야 해.',
      '뒤에서 보니 춤추는 줄 알았어. 리듬감 최고.'
    ] },
    clean: { t: '놓친 손님 없는 판', w: 2, a: [
      '다들 웃으며 나가더군. 그게 이 집 맛이야.',
      '오늘 이 집에서 화난 손님 하나도 못 봤어.',
      '줄은 길었는데 짜증 낸 개가 없었다. 신기해.',
      '모두 배부르게! 사장 마음씨가 보인다.',
      '빈손으로 나간 손님 0. 장사는 이렇게 하는 거야.'
    ] },
    allstar: { t: '별 셋 판', w: 3, a: [
      '완벽해. 미슐멍 별 세 개 드립니다.',
      '흠잡을 데가 없어서 심심할 지경이군.',
      '이 집 이름, 내 수첩 맨 앞장에 적었다.',
      '오늘 영업은 교과서에 실려야 해.',
      '별을 더 주고 싶은데 세 개밖에 없네.'
    ] },
    first: { t: '처음 통과한 판', w: 4, a: [
      '새로 생긴 집이라더니, 첫날부터 대박이네!',
      '개업 축하해, {boss} 사장! 맛은 내가 보증할게.',
      '오픈 첫 손님이었다고 자랑할 거야.',
      '이 집 뜨겠는데? 지금 와 둔 게 다행이야.'
    ] },
    picky: { t: '까칠이 치와와', w: 6, a: [
      '…흥. 인정하기 싫지만, 맛있다.',
      '까다로운 내 입맛을 통과했다. 영광인 줄 알아.',
      '오늘은 화 안 내고 간다. 이게 최고 칭찬이야.',
      '다음에도 이 맛이면… 또 와 줄 수도 있지.',
      '별 넷. 하나는 다음을 위해 남겨 두지. 흥.',
      '치와와 미식가가 웃었다. 기록해 둬.'
    ] },
    fickle: { t: '변덕쟁이 허스키', w: 6, a: [
      '이거 시킬까 저거 시킬까… 결국 다 맛있었어!',
      '주문 바꿔서 미안! 그래도 바꾼 게 정답이었다.',
      '아우우~ 맛있다는 소리야. 허스키식 칭찬.',
      '다음엔 처음부터 이걸로 할게. 아마도. 아마…',
      '변덕 부려도 다 받아 주는 집. 여기 좋다.'
    ] },
    fluff: { t: '솜뭉치 단체', w: 6, a: [
      '우리 셋 다 같은 거 먹고 같이 행복해졌어.',
      '솜뭉치 셋, 만장일치로 별 다섯!',
      '한 번에 셋 다 챙겨 주다니, 센스 만점.',
      '털까지 폭신해지는 맛이야. 몽글몽글.',
      '셋이 나눠 먹으니 세 배로 맛있다.'
    ] },
    reg: { t: '단골(하트 4개까지)', w: 5, a: [
      '역시 늘 먹던 거. 말 안 해도 아는 집.',
      '{nm} 또 왔다! 이 맛에 단골 하지.',
      '기억해 줘서 고마워. 꼬리가 알아서 흔들려.',
      '내 입맛은 {boss} 사장이 제일 잘 알아.'
    ] },
    regmax: { t: '찐단골(하트 5개)', w: 7, a: [
      '여긴 이제 우리 집 부엌이나 마찬가지야.',
      '{boss} 사장이랑 나, 눈빛만 봐도 통하지.',
      '찐단골 {nm} 보증. 여기가 최고.',
      '다른 카페는 못 가겠어. 입맛이 길들었거든.',
      '매일 와도 매일 처음처럼 맛있어.'
    ] },
    party: { t: '단골 파티를 연 판', w: 4, a: [
      '파티 최고였어! 단체 사진 나 잘 나왔지?',
      '다 같이 먹으니 더 맛있다. 또 파티해 줘!',
      '모두의 주문을 다 기억하다니, 사장 천재야?'
    ] }
  };

  // 견종별 대사(12/11 가르시아가 구해 온 줄 — "전부 살려도 좋을 만큼의 깨알 멘트") — 그 견종 손님이 평할 때 먼저 뽑힘.
  // tone: gourmet 멍슐랭 가이드(진지·깐깐) · hype 텐션 폭발 · tsun 시크·츤데레 · rel 사장(우리 개)과 엮이는 사이 — 말풍선 모양이 tone마다 다름.
  // 앱에 없는 견종은 비슷한 그림으로: 사모예드 → 스피츠 · 도베르만 → 미니핀 · 동네 친구 믹스견 → 진돗개 그림(이름표는 '동네 친구')
  var BREED = {
    frenchie: { bn: '프렌치불독', tone: 'gourmet', a: ['음… 원두 로스팅이 아주 묵직하군. 내 주름이 하나 펴지는 맛이야.'] },
    shiba: { bn: '시바견', tone: 'gourmet', a: ['(눈을 가늘게 뜨며) 흠, 나쁘지 않군. 내일도 산책 길에 들러 주지.', '이 맛이면 내일 당장 동물농장 PD님께 제보 메일 간다.'] },
    poodle: { bn: '푸들', tone: 'gourmet', a: ['우아한 풍미네요! 털이 한 층 더 몽실몽실해지는 기분이에요.', '잠깐, 이거 동물농장 섭외 1순위 각인데? 카메라 각도부터 잡아.'] },
    dachs: { bn: '닥스훈트', tone: 'gourmet', a: ['맛의 깊이가 내 허리만큼이나 길고 진하구먼!'] },
    golden: { bn: '골든 리트리버', tone: 'hype', a: ['사장님! 이거 너무 맛있어서 꼬리가 프로펠러처럼 돌아가요!!'] },
    corgi: { bn: '웰시코기', tone: 'hype', a: ['짧은 다리로 뛰어온 보람이 있다! 식빵 굽게 만드는 맛이야!'] },
    beagle: { bn: '비글', tone: 'hype', a: ['이 집 맛집이네! 간식 창고 어디예요? 제가 다 먹어 치울게요!', '사장님, 동물농장 나가면 저 일요일 아침에 TV 나와요? 멍!'] },
    spitz: { bn: '스피츠', tone: 'hype', a: ['헤헤, 너무 맛있어서 웃음이 멈추질 않아요! 사장님 최고!'] },
    husky: { bn: '허스키', tone: 'tsun', a: ['흥, 딱히 네가 만들어서 맛있는 건 아니야. 그냥 내 입맛에 맞을 뿐이지.'] },
    chihuahua: { bn: '치와와', tone: 'tsun', a: ['(부들부들 떨며) 이, 이 정도 맛에 내가 감동할 것 같아?! …한 잔 더 줘.'] },
    minpin: { bn: '미니핀', tone: 'tsun', a: ['카리스마 넘치는 맛이군. 이 구역 카페는 네가 접수해라.'] },
    jindo: { bn: '동네 친구', tone: 'rel', who: '동네 친구', a: ['야, 너 맨날 사고만 치더니 언제 이렇게 훌륭한 바리스타가 됐냐?'] },
    schnauzer: { bn: '할아버지 슈나우저', tone: 'rel', who: '할아버지 슈나우저', a: ['허허, 녀석. 콧수염에 거품 묻는 줄도 모르고 맛있게 먹었네 그려.'] },
    maltese: { bn: '아기 말티즈', tone: 'rel', who: '아기 말티즈', a: ['멍! (아직 어려서 말은 못 하지만 눈이 반짝거린다!)'] },
    // 12/11 새 카툰 견종(움직임 판이 생긴 견종) — 같은 네 말투로 한 줄씩
    bordercollie: { bn: '보더콜리', tone: 'gourmet', a: ['주문부터 서빙까지 동선이 완벽해. 양 떼 몰듯 손님을 모는군.'] },
    greyhound: { bn: '그레이하운드', tone: 'gourmet', a: ['시속 70킬로로 달려왔는데, 기다린 보람이 있는 맛이군.'] },
    bedlington: { bn: '베들링턴 테리어', tone: 'gourmet', a: ['양처럼 생겼다고 풀만 먹는 줄 알았지? 이 원두, 제대로야.'] },
    shihtzu: { bn: '시츄', tone: 'gourmet', a: ['(앞머리를 넘기며) 흠, 앞은 잘 안 보여도 맛은 또렷하군.'] },
    pom: { bn: '포메', tone: 'hype', a: ['사장님! 이거 마시니까 털이 두 배로 부풀었어요! 솜사탕 된 기분!'] },
    bichon: { bn: '비숑', tone: 'hype', a: ['솜뭉치 인생 최고의 한 잔! 코에 거품 묻은 거 귀엽죠?'] },
    maltipoo: { bn: '말티푸', tone: 'hype', a: ['말티즈 반, 푸들 반, 맛은 백 점 만점에 이백 점!'] },
    cocker: { bn: '코카스파니엘', tone: 'hype', a: ['귀가 컵에 빠질 뻔했어요! 그래도 한 방울도 안 남기고 다 마셨어요!'] },
    sheltie: { bn: '셸티', tone: 'hype', a: ['와아, 너무 맛있어서 짖는 걸 참을 수가 없어요! 멍멍멍!'] },
    yorkie: { bn: '요크셔테리어', tone: 'tsun', a: ['작다고 무시하지 마. …근데 이건 인정. 맛있어.'] },
    chihuahua_long: { bn: '장모 치와와', tone: 'tsun', a: ['(긴 털을 휘날리며) 우아한 나한테 어울리는 맛이네. 이번만 칭찬해 줄게.'] },
    // 12/14 힙합개(가르시아가 준 그림)
    dachs_hiphop: { bn: '힙합 닥스', tone: 'hype', a: ['Yo 사장님! 이 라떼 비트 미쳤다~ 내 금목걸이보다 반짝여!', '(선글라스를 슬쩍 내리며) 체크 원 투… 이 집 커피, 내 플로우랑 딱이야.'] }
  };
  var TONE_TAG = { gourmet: '멍슐랭 가이드' };   // 이름표 — 없으면 '오늘의 미식 평'
  var SP_TONE = { picky: 'tsun', fickle: 'tsun', fluff: 'hype' };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  // 이번 판에 나올지 — 처음 통과·별 셋·그 단계를 처음 깬 판은 꼭, 그 밖엔 두 판에 한 번쯤(바로 앞 판에 나왔으면 쉼)
  //   12/11 가르시아 "견종 대사가 좀 더 자주 · 스테이지마다 골고루" — 세 판에 한 번 → 단계마다 처음 깨면 꼭 + 두 판에 한 번
  function due(o) {
    var s = load(), first = !s.clears, all = o.stars && o.stars[0] && o.stars[1] && o.stars[2];
    var lk = o.lv != null ? (o.mode || '') + o.lv : null, lvs = s.lvs || [], newLv = lk != null && lvs.indexOf(lk) < 0;
    if (newLv) { lvs.push(lk); s.lvs = lvs; }
    s.clears = (s.clears | 0) + 1;
    var go = first || all || newLv || (!s.lastShown && Math.random() < 0.5);
    s.lastShown = go ? 1 : 0; if (go) s.shown = (s.shown | 0) + 1;
    save(s);
    return go ? { first: first, all: !!all } : null;
  }
  // 견종 대사 주머니(12/11) — 그 판 손님 중 아직 안 본 견종 대사가 있는 손님을 골라 그 줄을 씀, 모든 줄을 다 보면 처음부터
  //   fans: [{ b, … }] → { i: 손님 번호, j: 줄 번호, rep: 이미 본 줄이면 1 } | null
  function bagPick(fans) {
    var s = load(), seen = s.bseen || [], all = [];
    Object.keys(BREED).forEach(function (k) { BREED[k].a.forEach(function (x, j) { all.push(k + ':' + j); }); });
    seen = seen.filter(function (id) { return all.indexOf(id) >= 0; });
    if (all.every(function (id) { return seen.indexOf(id) >= 0; })) seen = [];
    var fresh = [], old = [];
    fans.forEach(function (f, i) { var B = BREED[f.b]; if (!B) return; B.a.forEach(function (x, j) { (seen.indexOf(f.b + ':' + j) < 0 ? fresh : old).push({ i: i, j: j, id: f.b + ':' + j }); }); });
    var c = fresh.length ? rnd(fresh) : old.length ? rnd(old) : null;
    if (!c) return null;
    if (seen.indexOf(c.id) < 0) seen.push(c.id);
    s.bseen = seen; save(s);
    return { i: c.i, j: c.j, rep: fresh.length ? 0 : 1 };
  }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  // 대사 고르기 — 상황 묶음도 묶음마다 안 본 줄부터(lseen), 12/11 가르시아 "1, 2 너가 추천하는대로"
  // ctx: { m(메뉴 번호), menu(이름), boss, nm, sp('picky'|'fickle'|'fluff'), hearts, quick, combo, clean, all, first, party }
  function pickLine(ctx) { return pick(ctx).line; }
  function pick(ctx) {
    var bl = !ctx.sp && !ctx.nm && BREED[ctx.b];
    if (ctx.bj != null && BREED[ctx.b] && BREED[ctx.b].a[ctx.bj]) {   // 주머니에서 고른 견종 줄(특별 손님·단골도 — 이름 줄은 그 손님 것 그대로)
      var B = BREED[ctx.b], own = ctx.sp || ctx.nm;
      return { line: fill(B.a[ctx.bj], ctx), tone: B.tone, tag: TONE_TAG[B.tone], who: own ? '' : B.who || B.bn + ' 손님' };
    }
    if (bl && ctx.bj === undefined && Math.random() < 0.75) return { line: fill(rnd(bl.a), ctx), tone: bl.tone, tag: TONE_TAG[bl.tone], who: bl.who || bl.bn + ' 손님' };
    var ok = { base: 1 };
    ok['m' + ctx.m] = ctx.m != null;
    ok.quick = ctx.quick; ok.combo = ctx.combo; ok.clean = ctx.clean; ok.allstar = ctx.all; ok.first = ctx.first; ok.party = ctx.party;
    if (ctx.sp) ok[ctx.sp] = 1;
    if (ctx.nm) ok[ctx.hearts >= 5 ? 'regmax' : 'reg'] = 1;
    var keys = Object.keys(LINES).filter(function (k) { return ok[k]; }), sum = 0;
    keys.forEach(function (k) { sum += LINES[k].w; });
    var r = Math.random() * sum, key = keys[0];
    for (var i = 0; i < keys.length; i++) { r -= LINES[keys[i]].w; if (r <= 0) { key = keys[i]; break; } }
    var arr = LINES[key].a, st = load(), ls = st.lseen || {}, seen = (ls[key] || []).filter(function (n) { return n < arr.length; });
    if (seen.length >= arr.length) seen = [];   // 묶음 주머니(12/11) — 묶음마다 안 본 줄부터, 다 보면 처음부터
    var idx = rnd(arr.map(function (x, n) { return n; }).filter(function (n) { return seen.indexOf(n) < 0; }));
    seen.push(idx); ls[key] = seen; st.lseen = ls; save(st);
    return { line: fill(arr[idx], ctx), tone: ctx.sp ? SP_TONE[ctx.sp] : ctx.nm ? 'rel' : key === 'combo' || key === 'quick' ? 'hype' : '', tag: '', who: bl ? bl.who || bl.bn + ' 손님' : '' };
  }
  function fill(s, ctx) { return s.replace(/\{m\}/g, ctx.menu || '이거').replace(/\{boss\}/g, ctx.boss || '우리').replace(/\{nm\}/g, ctx.nm || '나'); }
  function scoreOf(ctx) { return ctx.sp === 'picky' ? (ctx.all ? 5 : 4) : ctx.all || ctx.quick || ctx.clean || ctx.nm ? 5 : 4; }

  function css() {
    if (document.getElementById('cafereview-css')) return;
    var s = document.createElement('style'); s.id = 'cafereview-css';
    s.textContent = [
      '.cr-bg { position: fixed; inset: 0; z-index: 1400; display: flex; align-items: center; justify-content: center; background: rgba(20,16,12,.46); transition: background .35s; touch-action: manipulation; }',
      '.cr-bg.out { background: rgba(20,16,12,0); }',
      '.cr-win { position: relative; width: min(82vw, 300px); max-height: 86vh; border-radius: 22px; overflow: hidden; background: #f6e9d6; border: 4px solid #fff7ea; box-shadow: 0 14px 40px rgba(0,0,0,.35); transform: translateX(60%) rotate(4deg); opacity: 0; transition: transform .42s cubic-bezier(.2,1.3,.4,1), opacity .25s; }',
      '.cr-win.on { transform: none; opacity: 1; }',
      '.cr-win.off { transform: translateX(-60%) rotate(-4deg); opacity: 0; transition: transform .35s ease-in, opacity .3s ease-in; }',
      '.cr-tag { position: relative; z-index: 2; display: table; margin: 12px auto 2px; padding: 5px 11px 6px 10px; border-radius: 10px; background: #5a3a22; color: #fff7ea; font: 900 14px/1.1 Pretendard, system-ui, sans-serif; transform: rotate(-3deg); box-shadow: 0 2px 0 #3a2414; }',
      '.cr-stage { position: relative; height: min(46vw, 170px, 34vh); background: linear-gradient(#f6e9d6 70%, #efdcc2 70%); }',
      '.cr-dog { position: absolute; left: 50%; bottom: 4px; height: 92%; max-width: 80%; object-fit: contain; transform: translateX(-50%); animation: cr-bob .5s ease-in-out infinite alternate; }',
      '.cr-dog.px { image-rendering: pixelated; }',
      '@keyframes cr-bob { from { transform: translateX(-50%) translateY(0); } to { transform: translateX(-50%) translateY(-4px); } }',
      '.cr-dish { position: absolute; right: 12px; bottom: 8px; width: 54px; height: 54px; border-radius: 50%; background: #fff; box-shadow: 0 3px 8px rgba(0,0,0,.18); display: flex; align-items: center; justify-content: center; }',
      '.cr-dish img { width: 44px; height: 44px; object-fit: contain; }',
      '.cr-body { padding: 10px 14px 14px; text-align: center; }',
      '.cr-who { font: 800 14px/1.3 Pretendard, system-ui, sans-serif; color: #8a5a36; }',
      '.cr-stars { margin: 2px 0 8px; font: 900 24px/1 Pretendard, system-ui, sans-serif; letter-spacing: 2px; color: #d9cbb4; }',
      '.cr-stars b { color: #e8a91c; font-weight: 900; display: inline-block; transform: scale(0); transition: transform .22s cubic-bezier(.2,1.6,.4,1); }',
      '.cr-stars b.on { transform: scale(1); }',
      '.cr-say { position: relative; padding: 10px 12px; border-radius: 14px; background: #fff; color: #3a2a1e; font: 800 16px/1.4 Pretendard, system-ui, sans-serif; word-break: keep-all; box-shadow: 0 3px 10px rgba(0,0,0,.12); min-height: 1.4em; }',
      '.cr-say::after { content: ""; position: absolute; left: 50%; top: -8px; margin-left: -8px; border: 8px solid transparent; border-top: 0; border-bottom-color: #fff; }',
      '.cr-say.hype { border: 3px solid #f2b52f; background: #fff8e2; font-weight: 900; animation: cr-hop .32s ease-in-out 3 alternate; }',
      '@keyframes cr-hop { from { transform: scale(1); } to { transform: scale(1.04) rotate(-1deg); } }',
      '.cr-say.hype::after { border-bottom-color: #f2b52f; }',
      '.cr-say.tsun { border: 2px dashed #b0453b; animation: cr-shiver .09s linear 14 alternate; }',
      '@keyframes cr-shiver { from { transform: translateX(-1.5px); } to { transform: translateX(1.5px); } }',
      '.cr-say.tsun::after { border-bottom-color: #b0453b; }',
      '.cr-say.gourmet { border: 2px solid #2c2018; font-family: "Nanum Myeongjo", "Noto Serif KR", serif; font-weight: 800; letter-spacing: -.01em; }',
      '.cr-say.gourmet::after { border-bottom-color: #2c2018; }',
      '.cr-say.rel { border: 2px solid #d9a27a; background: #fff4ea; }',
      '.cr-say.rel::after { border-bottom-color: #d9a27a; }',
      '.cr-tag.gourmet { background: #1f1a15; color: #f2d27a; letter-spacing: .04em; }',
      '@media (prefers-reduced-motion: reduce) { .cr-win, .cr-win.on, .cr-win.off { transform: none; transition: opacity .25s; } .cr-dog, .cr-say { animation: none !important; } .cr-stars b { transform: none; transition: none; } }'
    ].join('\n');
    document.head.appendChild(s);
  }
  function snd(k) { var S = window.WalsonCafeSound; if (S && S[k]) try { S[k](); } catch (e) {} }

  // 보이기 — o: { src(손님 그림 주소), px(도트), who(이름 줄), dish(메뉴 그림 주소), line, score, onDone }
  function play(o) {
    css();
    var done = false, timers = [];
    function at(ms, f) { timers.push(setTimeout(f, ms)); }
    var bg = document.createElement('div'); bg.className = 'cr-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-label', '오늘의 미식 평');
    var win = document.createElement('div'); win.className = 'cr-win';
    var tag = document.createElement('div'); tag.className = 'cr-tag'; tag.textContent = o.tag || '오늘의 미식 평'; if (o.tone) tag.classList.add(o.tone);
    var stage = document.createElement('div'); stage.className = 'cr-stage';
    if (o.src) { var im = new Image(); im.alt = ''; im.className = 'cr-dog' + (o.px ? ' px' : ''); im.src = o.src; stage.appendChild(im); }
    if (o.dish) { var dw = document.createElement('div'); dw.className = 'cr-dish'; var di = new Image(); di.alt = ''; di.src = o.dish; dw.appendChild(di); stage.appendChild(dw); }
    var body = document.createElement('div'); body.className = 'cr-body';
    var who = document.createElement('div'); who.className = 'cr-who'; who.textContent = o.who || '오늘의 손님';
    var st = document.createElement('div'); st.className = 'cr-stars'; st.setAttribute('aria-label', '별점 ' + o.score + '점');
    var bs = []; for (var i = 0; i < 5; i++) { var b = document.createElement('b'); b.textContent = '★'; if (i >= o.score) b.style.color = '#d9cbb4'; bs.push(b); st.appendChild(b); }
    var say = document.createElement('div'); say.className = 'cr-say' + (o.tone ? ' ' + o.tone : ''); say.setAttribute('aria-label', o.line);
    body.appendChild(who); body.appendChild(st); body.appendChild(say);
    win.appendChild(tag); win.appendChild(stage); win.appendChild(body); bg.appendChild(win);
    document.body.appendChild(bg);
    requestAnimationFrame(function () { win.classList.add('on'); });
    // 별이 하나씩 톡 → 대사 한 글자씩 → 2.2초 쉬고 닫힘(누르면: 쓰는 중이면 다 쓰고, 다 썼으면 닫힘)
    bs.forEach(function (b, i) { at(REDUCE ? 0 : 260 + i * 90, function () { b.classList.add('on'); if (i < o.score) snd('type'); }); });
    var ch = Array.from(o.line), n = 0, typing = true;
    function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function show() { say.innerHTML = esc(ch.slice(0, n).join('')) + '<span style="visibility:hidden">' + esc(ch.slice(n).join('')) + '</span>'; }
    show();
    function typed() { typing = false; n = ch.length; show(); at(2200, close); }
    at(REDUCE ? 0 : 760, function next() { if (!typing) return; if (n >= ch.length) return typed(); n++; show(); at(REDUCE ? 0 : 38, next); });
    function close() {
      if (done) return; done = true; timers.forEach(clearTimeout);
      win.classList.remove('on'); win.classList.add('off'); bg.classList.add('out');
      setTimeout(function () { if (bg.parentNode) bg.parentNode.removeChild(bg); if (o.onDone) o.onDone(); }, REDUCE ? 0 : 360);
    }
    bg.addEventListener('pointerdown', function (e) { e.preventDefault(); if (typing) { timers.forEach(clearTimeout); timers = []; bs.forEach(function (b) { b.classList.add('on'); }); typed(); } else close(); });
    at(9000, close);   // 무엇이 막혀도 9초면 닫힘
  }
  window.WalsonCafeReview = { LINES: LINES, BREED: BREED, due: due, bagPick: bagPick, pick: pick, pickLine: pickLine, scoreOf: scoreOf, play: play };
})();
