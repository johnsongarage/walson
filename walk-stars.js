// 산책 별자리(2026-11-27 가르시아 "5번과 4번 2번 진행해" — 첫 경험 기획안 ②·④·⑤). 시안: constellation-sian.html.
// 규칙(11/27 가르시아 "켜고 걸은 사람에게 이 정도 메리트는 있어야지" · "한 달 기준은 보름 이상으로" · "한 달 내내 걸은 가치도 인정"):
//   산책 = 별 1개(1분부터 — 12/22 가르시아 "모두 1분으로", 예전 5분) — 12/14부터 다녀와서 적은 산책도(하루 AFTER_PER_DAY개까지, reward-rules.js after.starsPerDay · 11/27~12/13엔 잰 산책만).
//   같은 날 또 걸으면 새 별 대신 그 별이 밝아진다(걸은 분을 더함). 보름(15일)이면 우리 개 머리 모양 별자리 완성 —
//   윤곽 12 → 코 → 왼눈 → 오른눈(마지막 둘이 눈이라 다 채우면 "눈을 떠요"). 16일째부터는 별가루, 25일이면 은하수, 하루도 안 빠지면 보름달
//   (달은 걸은 날만큼 차오른다). 크기 = 그날 걸은 분, 색 = 시간대(아침·낮·저녁·밤).
//   별을 누르면 그날의 "산책 별" 카드(dayCard — 11/27 "별을 누르면 영수증인데 이런 형태여야겠다, 영수증 너무 숫자야").
// "우리가 만난 날 별"(④ 처음 온 날도 하늘이 비어 있지 않게): 이 기기에서 별자리를 처음 본 날 하나 — 산책 별 수에 세지 않는다.
// 쓰는 곳: [아지트] 창가 줄·큰 하늘(azit.html), 산책 끝 "별 하나 떴어요"(walk-end.html).
// 저장: 별은 산책 기록(WalsonStore.walks)에서 그때그때 센다 — 따로 저장하는 건 만난 날(localStorage) 하나. 밖으로 보내는 것 없음.
//
//   WalsonStars.month(walks?, ym?)   → { ym, stars:[{date, min, h}], over:[…별가루], walks, days, full, dayCapped } — 별을 세거나 늘어놓을 땐 walks(stars는 켜진 뼈대 점이라 겹침)
//   WalsonStars.lastWalkStar(walks?) → 마지막 산책이 이번 달 별이 됐는지 { got, index, month, reason }
//   WalsonStars.thumb(canvas)        → 작은 창가 하늘(아지트 줄)
//   WalsonStars.open({ fresh, room }) → 큰 하늘 판(저장·공유). fresh면 마지막 별이 날아와 앉는다. room = 아지트 방 캔버스(공유 그림에 같이)
//   WalsonStars.sky(opts?)           → 1년 하늘 { dog, name, months:[{back, ym, stars:[{min,h}], over}] } — 이 기기 기록(3D 하늘 sky.html)
//   WalsonStars.skyCount(달)         → { stars, days } — sky()·decode() 달 하나의 별 수와 별자리에 켜진 날(점 수로 세면 겹친다, 11/29)
//   WalsonStars.encode(sky, { name, color }) / decode(text) → 공유 링크 글자(2026-11-27 "3D 하늘 공유" 1단계).
//     링크에 싣는 것: 도트 강아지 · (고르면) 이름 · 달마다 별의 크기 4단계와 시간대 4가지(고르면 모두 흰 별) · 별가루 수.
//     싣지 않는 것: 날짜·시각·걸은 분·위치. 주소 # 뒤에 있어서 서버로 가지 않는다.
(function () {
  'use strict';
  // 11/28 가르시아 "진행"(별자리 기획 검토 1·2): 별 = [산책 시작]으로 잰 산책 한 번마다 하나(하루에 몇 번이든 새 별 — 그 산책의 분·시간대 그대로).
  //   별자리 뼈대(우리 개 얼굴 점 GOAL개 = 윤곽 12 + 코 + 눈 둘)는 걸은 **날**로 켠다 — DAYS일이면 다 켜져 눈을 뜸(하루에 두 점쯤).
  //   하루에 여러 번 걸어도 뼈대는 그날 몫만 — 몰아서 채울 수 없고, 뼈대가 다 찬 뒤에도 산책하면 별은 늘 뜬다(그날 점 옆 작은 별 · 별가루).
  //   단계: DAYS(8)일 별자리 완성(눈을 떠요) → BORUM(15)일 보름(별자리가 반짝) → MILKY(25)일 은하수 → 하루도 안 빠지면 보름달(숨은 보너스, 목표로 안 내건다).
  //   GOAL은 예전 화면이 "점 수"로 쓰는 이름 그대로(15).
  var GOAL = 15, DAYS = 8, BORUM = 15, PER_DAY = 1, MIN = 1, MILKY = 25, AFTER_KEEP = '2026-11-27', MET_KEY = 'walson_sky_met';
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cfg() { return window.WALSON_CONFIG || {}; }
  function brand() { return cfg().brand || { name: 'WALSON', nameKo: '왈슨', tagline: '당신과 강아지의 유의미한 산책' }; }
  function appUrl() { return cfg().appUrl || 'https://walson.co.kr'; }

  // ── 별자리 자리(시안 DOGS — _dev/constellation-points.py가 icons/dot-dogs/px 그림에서 뽑은 것) ──
  var DOGS = {
    chihuahua: { line: [[14,53],[11,30],[5,25],[0,1],[7,1],[19,13],[40,16],[53,3],[61,2],[56,25],[49,31],[48,53]], face: [[19.3,32],[41,32.1],[30,38.5]] },   // 12/1 흰색 새 그림
    pom: { line: [[3,43],[0,36],[1,25],[10,0],[22,5],[31,5],[40,0],[45,2],[48,20],[52,25],[53,32],[51,43]], face: [[18.5,24.8],[33.7,24.7],[25.8,31.7]] },   // 12/1 새 그림
    maltese: { line: [[19, 49], [28, 35], [20, 27], [16, 18], [27, 6], [39, 1], [47, 0], [60, 4], [70, 12], [67, 26], [59, 36], [63, 49]], face: [[38, 21.5], [54, 21.5], [48, 29.5]] },
    shiba: { line: [[48,71],[54,62],[50,51],[54,31],[51,6],[57,3],[68,13],[90,11],[101,0],[109,6],[114,48],[112,71]], face: [[71,35.7],[92.7,34.6],[82,50]] },   // 12/1 새 그림
    poodle: { line: [[13, 45], [14, 36], [8, 39], [0, 30], [6, 16], [19, 3], [33, 0], [43, 3], [56, 16], [62, 30], [53, 31], [51, 45]], face: [[23.5, 24], [39, 23.3], [31, 31]] },
    dachs: { line: [[14, 34], [4, 31], [0, 17], [12, 4], [22, 0], [30, 0], [40, 4], [52, 17], [48, 31], [42, 33], [36, 26], [37, 34]], face: [[17.5, 15.5], [34, 15.5], [25.5, 26]] },   // 12/1 갈색 새 그림
    jindo: { line: [[9,59],[6,47],[8,33],[3,6],[11,1],[23,14],[38,13],[51,0],[56,1],[57,18],[52,37],[53,59]], face: [[20.1,31.7],[39.4,31.6],[30.1,45]] },   // 12/1 새 그림
    knit: { close: true, line: [[25, 70], [20, 60], [7, 56], [4, 64], [0, 61], [0, 47], [5, 37], [0, 33], [13, 4], [19, 0], [26, 4], [36, 33]], face: [[11, 47], [20.5, 50], [14, 52]] },
    // 11/27 새 견종 — _dev/constellation-points.py
    spitz: { line: [[1,47],[1,25],[7,13],[9,2],[13,0],[23,9],[31,9],[41,0],[45,2],[49,21],[52,24],[52,47]], face: [[18.8,25.6],[35.3,25.6],[27,33]] },
    cocker: { line: [[34,65],[33,45],[40,36],[46,16],[60,4],[68,0],[83,0],[102,13],[111,36],[118,45],[120,57],[117,65]], face: [[64.2,23.9],[86.9,23.9],[75.3,32]] },
    chihuahua_long: { line: [[7,49],[6,33],[0,14],[1,2],[7,0],[22,9],[34,9],[50,0],[56,2],[54,28],[49,34],[49,49]], face: [[18.1,27.5],[37,27.5],[27.5,32.7]] },
    bichon: { line: [[14,51],[16,45],[1,36],[0,28],[14,8],[26,0],[42,1],[63,22],[66,34],[62,39],[52,39],[51,51]], face: [[24.2,27.4],[41.9,27.4],[33,33]] },
    golden: { line: [[45,55],[49,41],[39,24],[40,19],[53,4],[65,0],[82,0],[94,4],[108,21],[106,28],[98,41],[102,55]], face: [[63.2,19.6],[83.8,19.6],[73,30]] },
    schnauzer: { line: [[11,45],[13,39],[0,9],[13,0],[36,4],[44,0],[57,9],[50,24],[45,27],[47,34],[44,39],[49,45]], face: [[19.1,20.1],[37.8,20.1],[28.5,28]] },
    frenchie: { line: [[5,49],[7,27],[2,22],[0,5],[7,0],[17,13],[31,13],[41,0],[47,3],[46,22],[41,27],[43,49]], face: [[13,27.5],[35,27.5],[24.5,31.5]] },
    sheltie: { line: [[39,57],[40,36],[49,21],[46,4],[60,0],[73,8],[87,0],[98,4],[96,21],[104,36],[107,46],[106,57]], face: [[64.7,26.9],[80.2,26.8],[72.5,42.3]] },
    bedlington: { line: [[4,32],[2,24],[2,16],[6,10],[11,4],[19,0],[27,3],[32,9],[36,16],[36,24],[34,30],[31,32]], face: [[11.6,16],[24.2,16.4],[18.5,26]] },   // 12/1 새 그림(51×80점) — 왼쪽 귀 끝 → 정수리 → 오른쪽 귀 끝
    maltipoo: { line: [[13,45],[14,36],[8,39],[0,30],[6,16],[19,3],[33,0],[43,3],[56,16],[62,30],[50,35],[49,45]], face: [[22.7,24.4],[39.4,24.4],[31,32.1]] },
    greyhound: { line: [[35,45],[35,26],[32,15],[18,11],[26,2],[35,0],[41,3],[69,2],[77,11],[63,15],[60,26],[60,45]], face: [[38.8,16.6],[56.3,16.6],[47,33]] },
    bordercollie: { line: [[48,61],[45,44],[50,30],[41,7],[59,0],[71,7],[87,7],[102,0],[115,5],[107,25],[111,45],[111,61]], face: [[68,28],[91,28],[79.5,43]] },
    beagle: { line: [[48,55],[39,51],[32,29],[43,15],[47,8],[66,0],[86,0],[104,8],[108,15],[119,29],[117,38],[108,55]], face: [[62,22.1],[89.2,22.2],[76,35]] },
    corgi: { line: [[7,47],[9,28],[0,11],[1,2],[9,1],[20,12],[37,12],[48,1],[54,0],[57,11],[48,28],[49,47]], face: [[19.8,24.8],[37.2,24.8],[28.5,32.1]] },
    yorkie: { line: [[7,45],[0,22],[0,1],[4,0],[12,4],[15,9],[32,9],[43,0],[47,1],[47,22],[39,41],[41,45]], face: [[14.7,24.4],[31.5,24.5],[23,31.5]] },
    shihtzu: { line: [[12,43],[14,37],[2,32],[0,21],[7,10],[17,2],[28,0],[44,2],[60,19],[61,28],[47,39],[51,43]], face: [[21.3,20.9],[38.7,20.9],[30,27.5]] },
    minpin: { line: [[7,49],[6,24],[0,13],[5,0],[18,11],[34,11],[46,0],[51,2],[51,13],[45,24],[41,42],[46,49]], face: [[17.2,27],[34.7,27],[25.9,34.1]] }
  };
  var TOD = [
    { name: '아침', c: [255, 226, 150], from: 5, to: 11 }, { name: '낮', c: [255, 255, 255], from: 11, to: 17 },
    { name: '저녁', c: [255, 204, 128], from: 17, to: 20 }, { name: '밤', c: [172, 212, 255], from: 20, to: 29 }
  ];
  var MET_C = [255, 222, 150];   // 만난 날 별 — 연노랑(12/01 가르시아 "별은 노란색이 맞아 핑크빛으로 하지 말자" — 저녁 별도 분홍 → 호박빛)
  function todOf(h) { for (var i = 0; i < 3; i++) if (h >= TOD[i].from && h < TOD[i].to) return TOD[i]; return TOD[3]; }
  function starSize(min) { return Math.max(0, Math.min(1, (min - 10) / 50)); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp01(v); return 1 - Math.pow(1 - v, 3); }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp01(a).toFixed(3) + ')'; }
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function ymOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1); }

  // ── 별 세기 ──
  function allWalks() { try { return (window.WalsonStore && WalsonStore.walks()) || []; } catch (e) { return []; } }
  function hourOf(w) {
    var t = w.startedAt || w.endedAt;
    if (t) { var d = new Date(t); if (!isNaN(d)) return d.getHours() + d.getMinutes() / 60; }
    return 18;   // 시간을 모르는 기록(예전 기록)은 저녁 별
  }
  // 별을 받나 — reward-rules.js WALK_REWARDS(산책 보상표)의 live.stars · after.stars(베타면 덮은 값)
  function rewardCfg() { try { var RR = window.RewardRules; return RR && RR.walkRewards ? RR.walkRewards() : null; } catch (e) { return null; } }
  function starsPerDay() { return PER_DAY; }   // 하루 1칸(예전 화면이 부르는 이름 그대로)
  function countable(w) { return w && typeof w.date === 'string' && (Number(w.durationMin) || 0) >= MIN; }
  // 적은 산책 하루 별 수(12/14) — 그날 적은 산책 중 몇 번째인지(기록 차례, MIN분부터 셈, 별로 올린 것은 빼고)
  function afterCap(cfg) { var n = cfg && cfg.after && cfg.after.starsPerDay; return n > 0 ? n : 2; }
  function afterRank(w, walks) {
    var r = 0, key = walkKey(w);
    (walks || allWalks()).some(function (x) {
      if (x === w || (x && walkKey(x) === key)) return true;   // 다른 곳에서 다시 읽은 같은 산책도
      // 12/22 전의 5분 안 된 산책은 자리를 차지하지 않는다 — 기준을 1분으로 낮추면서 이미 뜬 별이 사라지지 않게
      if (x && x.logged === 'after' && !x.rescued && x.date === w.date && countable(x) && (x.date >= '2026-12-22' || x.durationMin >= 5)) r++;
      return false;
    });
    return r;
  }
  // 켜고 걸은 별인가(12/14 가르시아 "켜고 걸은 별만 빛나게") — 다녀와서 적은 산책(별로 올린 것도)은 빛살 없이 은은한 점
  function liveStar(x) { var w = x && x.walk ? x.walk : x; return !(w && w.logged === 'after'); }
  function starWalk(w, cfg, walks) {
    if (!countable(w)) return false;
    if (w.rescued) return true;   // 별로 올린 산책(구제 — 아래 rescue)
    if (w.logged !== 'after') return !cfg || !!cfg.live.stars;
    if (cfg && !cfg.after.stars) return w.date <= AFTER_KEEP;   // 다녀와서 적은 산책으로 이미 뜬 별(11/27까지)은 남긴다
    return afterRank(w, walks) < afterCap(cfg);
  }
  // ── 별로 올리기(구제, 2026-12-01 가르시아 "억울하게 기록을 못 한 경우" → "5회로 · 그렇게 진행하고 배포해") ──
  //   웹에선 켜고 걸어야 별(치팅 방지)인데, 깜빡하고 다녀와 적은 날도 그날 찍은 사진이 있으면 한 달 RESCUE번까지 별로 올린다.
  //   올린 별은 w.rescued(올린 시각)로 표시만 남긴다 — 화면엔 똑같은 별, 나중에 실물 보상·순위가 생기면 이 표시로 빼고 센다.
  //   한 달 횟수는 reward-rules.js WALK_REWARDS.rescuePerMonth(없으면 5). 네이티브(화면 꺼도 위치 기록)가 나오면 구제 대신 자동 감지
  function rescueMax() { var c = rewardCfg(); return c && c.rescuePerMonth != null ? c.rescuePerMonth : 5; }
  function hasPhoto(w) { try { return !!(window.WalkPhotos && WalkPhotos.keysOf ? WalkPhotos.keysOf(w).length : w && w.photoKey); } catch (e) { return !!(w && w.photoKey); } }
  function rescueUsed(ym) { return allWalks().filter(function (w) { return w && w.rescued && typeof w.date === 'string' && w.date.slice(0, 7) === ym; }).length; }
  function rescueLeft(ym) { return Math.max(0, rescueMax() - rescueUsed(ym)); }
  // 올릴 수 있나 — 'ok' · 'star'(이미 별) · 'short'(MIN분 미만) · 'photo'(그날 사진 없음) · 'used'(이 달 다 씀)
  function rescueState(w) {
    if (!w || typeof w.date !== 'string') return 'none';
    if (starWalk(w, rewardCfg())) return 'star';
    if (!countable(w)) return 'short';
    if (!hasPhoto(w)) return 'photo';
    if (rescueLeft(w.date.slice(0, 7)) <= 0) return 'used';
    return 'ok';
  }
  function walkKey(w) { try { return window.WalsonStore && WalsonStore.walkId ? WalsonStore.walkId(w) : String(w.endedAt || w.loggedAt || w.startedAt || w.date || ''); } catch (e) { return ''; } }
  function rescue(w) {
    if (rescueState(w) !== 'ok') return false;
    var key = walkKey(w), arr = allWalks(), hit = null;
    arr.forEach(function (x) { if (!hit && walkKey(x) === key) hit = x; });
    if (!hit) return false;
    hit.rescued = Date.now();
    try { WalsonStore.saveWalks(arr); } catch (e) { return false; }
    w.rescued = hit.rescued;
    return true;
  }
  function daysIn(ym) { return new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate(); }
  // 그 달 별(11/28) — ym 'YYYY-MM'
  //   stars = 켜진 뼈대 점(길이 0~GOAL, 점 j는 dayOf(j)번째 걸은 날의 첫 산책으로 그림) · over = 나머지 산책 별(그날 점 옆 near 또는 별가루)
  //   walks = 산책 별 전부(한 번에 하나) · days = 걸은 날 수 · full(DAYS일) · borum(15일) · milky(25일) · allDays · moon(0~1)
  //   ※ stars엔 같은 산책이 두 점에 들어 있을 수 있다(그날 산책이 점보다 적을 때 — 12/02부터 두 번째 산책은 두 번째 점) — 별을 세거나 늘어놓을 땐 walks, stars.concat(over)는 그림·누르기 자리에만(11/29)
  // 12/14 가르시아 "달마다 채워야 할 별 수가 2~3개 유동적으로 · 어떤 날은 산책하면 2개를 잇게 — 완성했다는 효능감": 그 달 별 수 = 그 달 별자리 점 수(goalOf, 15~18 —
  //   곡선이 테두리에서 벌어지는 곳에 점을 더 찍으므로 모양마다 다름). 완성은 그대로 걸은 날 DAYS(8)일 — 별이 많은 달은 어떤 날 두 개, 어떤 날 세 개를 잇는다
  var GOAL_MAX = 18;
  function goalOf(ym, dog) { var f = frozenOf(ym, dog); if (f) return f; var n = 0; try { n = shapePoints(dog || dogId(), ym).length; } catch (e) { n = 0; } return n >= GOAL ? Math.min(GOAL_MAX, n) : GOAL; }
  function dayOf(j, g) { return Math.floor(j * DAYS / (g || GOAL)); }   // 뼈대 점 j를 켜는 날(0부터) — 하루 두세 점
  function litOf(days, g) { g = g || GOAL; var n = 0; for (var j = 0; j < g; j++) if (dayOf(j, g) < days) n++; return n; }
  function month(walks, ym) {
    walks = walks || allWalks(); ym = ym || ymOf(new Date());
    var cfg = rewardCfg(), byDay = {}, keys = [], list = [];
    walks.forEach(function (w) {
      if (!w || typeof w.date !== 'string' || w.date.slice(0, 7) !== ym || !starWalk(w, cfg, walks)) return;
      var one = { date: w.date, min: Math.round(Number(w.durationMin) || 0), km: (window.WalsonStore && WalsonStore.kmShown ? WalsonStore.kmShown(w) : 0), n: 1, h: hourOf(w), walk: w };   // walk: 별 기억 카드(star-memory.js)가 그날 기록을 읽는다
      list.push(one);
      if (!byDay[w.date]) { byDay[w.date] = []; keys.push(w.date); }
      byDay[w.date].push(one);
    });
    keys.sort();
    var goal = goalOf(ym), n = keys.length;
    if (n && !frozenOf(ym)) { var sh0 = null; try { sh0 = newShape(dogId(), ym); } catch (e) {} if (!sh0 || sh0.fin !== false) freezeGoal(ym, goal); }   // 걸은 날이 생기면 그 달 별 수를 고정
    var dim = daysIn(ym), lit = litOf(n, goal), stars = [], used = [];
    // 그날 켜지는 뼈대 점(하루 두 점쯤)은 그날 산책 차례대로 — 하루 두 번 걸으면 두 번째 산책이 두 번째 점(12/02 가르시아 "별이 위치가 이상한데 점검" —
    // 예전엔 두 점 다 첫 산책 몫이라 두 번째 산책이 첫 점 옆 아주 작은 별로 겹쳐 보였다). 산책이 점보다 적으면 남은 점은 첫 산책, 많으면 나머지는 그날 첫 점 옆 작은 별
    var seen = {};
    for (var j = 0; j < lit; j++) {
      var dk = keys[dayOf(j, goal)], k = seen[dk] || 0, list0 = byDay[dk], one = list0[k] || list0[0];
      seen[dk] = k + 1; stars.push(one); if (used.indexOf(one) < 0) used.push(one);
    }
    var over = [];
    keys.forEach(function (k, di) {
      var near = -1;
      for (var q = 0; q < lit; q++) if (dayOf(q, goal) === di) { near = q; break; }
      byDay[k].forEach(function (one) {
        if (used.indexOf(one) >= 0) return;
        over.push(near >= 0 ? { date: one.date, min: one.min, km: one.km, n: 1, h: one.h, near: near, walk: one.walk } : one);
      });
    });
    return { ym: ym, goal: goal, stars: stars, over: over, walks: list, days: n, dim: dim, lit: lit,
      full: n >= DAYS, borum: n >= BORUM, milky: n >= MILKY, allDays: n >= dim, moon: Math.min(1, n / dim), dayCapped: false };
  }
  // 1년 하늘·받은 하늘의 달 하나(sky()·decode() — stars = 켜진 뼈대 점, over = 나머지 별 수)의 별 수(11/29).
  //   점 수로 세면 그날 첫 산책이 두 점쯤 겹친다 → 점이 켜진 날 수(= 뼈대에 쓰인 산책 수) + over. days = 별자리에 켜진 날(DAYS까지)
  function skyCount(md) {
    var g = (md && md.goal) || (md && md.ym ? goalOf(md.ym) : GOAL), lit = Math.min(md && md.stars ? md.stars.length : 0, g), days = lit ? dayOf(lit - 1, g) + 1 : 0;
    return { stars: days + (Number(md && md.over) || 0), days: days };
  }
  // ── 1년 하늘 + 공유 링크 글자 ──
  var DOG_IDS = ['pom', 'poodle', 'maltese', 'chihuahua', 'dachs', 'jindo', 'shiba', 'knit', 'spitz', 'cocker', 'chihuahua_long', 'bichon', 'golden', 'schnauzer', 'frenchie', 'sheltie', 'bedlington', 'maltipoo', 'greyhound', 'bordercollie', 'beagle', 'corgi', 'yorkie', 'shihtzu', 'minpin'];   // 링크에 번호로 실린다 — 순서 바꾸지 말 것(새 것은 뒤에)
  var SIZE_MIN = [10, 22, 37, 60], TOD_H = [8, 13, 18, 21];   // 크기 4단계·시간대 4가지 → 그리기용 분·시
  function sizeIdx(min) { return min < 15 ? 0 : min < 30 ? 1 : min < 45 ? 2 : 3; }
  function todIdx(h) { var t = todOf(h); return TOD.indexOf(t); }
  function ymBack(ym, back) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 - back; while (m < 0) { m += 12; y--; } return y + '-' + pad2(m + 1); }
  // 이 기기 1년 하늘 — 이번 달(별 0개여도)과 지난 11달 중 별이 있는 달
  function sky() {
    var walks = allWalks(), now = ymOf(new Date()), out = [];
    for (var b = 0; b < 12; b++) {
      var ym = ymBack(now, b), m = month(walks, ym);
      if (b && !m.stars.length) continue;
      // over = 산책 수 − 켜진 날 수(skyCount가 날 수 + over로 세니 받은 하늘의 별 수가 산책 수와 같게 — 12/02 뼈대 점에 그날 두 번째 산책이 앉으면서)
      var lit0 = Math.min(m.stars.length, m.goal), d0 = lit0 ? dayOf(lit0 - 1, m.goal) + 1 : 0;
      out.push({ back: b, ym: ym, goal: m.goal, stars: m.stars.map(function (s) { return { min: s.min, h: s.h }; }), over: Math.max(0, m.walks.length - d0) });
    }
    return { dog: dogId(), name: dogName(), months: out, mine: true };
  }
  // 1.{강아지 번호}.{YYYYMM}.{이름}.{달들} — 달 = {몇 달 전 36진수 1자}{별마다 16진수 1자(크기×4 + 시간대)}[~별가루 36진수]
  function encode(s, o) {
    o = o || {};
    var nm = o.name && s.name ? encodeURIComponent(s.name).replace(/\./g, '%2E') : '';
    var segs = s.months.map(function (m) {
      var t = m.back.toString(36) + m.stars.slice(0, GOAL_MAX).map(function (x) { return (sizeIdx(x.min) * 4 + (o.color === false ? 1 : todIdx(x.h))).toString(16); }).join('');
      return t + (m.over ? '~' + Math.min(35, m.over).toString(36) : '');
    });
    return ['1', Math.max(0, DOG_IDS.indexOf(s.dog)), s.months.length ? s.months[0].ym.replace('-', '') : ymOf(new Date()).replace('-', ''), nm, segs.join('_')].join('.');
  }
  function decode(text) {
    var p = String(text || '').replace(/^#/, '').split('.');
    // 강아지 번호는 DOG_IDS 안이면 다(11/30 — 예전엔 0~7만 받아 골든·웰시코기 같은 강아지 하늘 링크가 "열지 못했어요"로 떴다)
    if (p.length !== 5 || p[0] !== '1' || !/^\d{1,2}$/.test(p[1]) || +p[1] >= DOG_IDS.length || !/^\d{6}$/.test(p[2]) || p[4].length > 260) return null;
    var y = +p[2].slice(0, 4), mo = +p[2].slice(4, 6);
    if (y < 2025 || y > 2100 || mo < 1 || mo > 12) return null;
    var name = '';
    try { name = decodeURIComponent(p[3]).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 8); } catch (e) { name = ''; }
    var ym = y + '-' + pad2(mo), months = [], seen = {};
    var segs = p[4] ? p[4].split('_') : [];
    for (var i = 0; i < segs.length && i < 12; i++) {
      var m = /^([0-9b])([0-9a-f]{0,18})(?:~([0-9a-z]))?$/.exec(segs[i]);
      if (!m) return null;
      var back = parseInt(m[1], 36);
      if (seen[back]) continue; seen[back] = 1;
      months.push({ back: back, ym: ymBack(ym, back), over: m[3] ? parseInt(m[3], 36) : 0,
        stars: m[2].split('').filter(Boolean).map(function (c) { var v = parseInt(c, 16); return { min: SIZE_MIN[v >> 2], h: TOD_H[v & 3] }; }) });
    }
    months.sort(function (a, b) { return a.back - b.back; });
    return { dog: DOG_IDS[+p[1]], name: name, months: months, mine: false };
  }
  function shareUrl(code) { return appUrl() + '/sky.html?from=sky#' + code; }

  // 마지막 산책이 별이 됐나(산책 끝 화면) — 기록이 저장된 뒤 부른다
  //   → { got(새 별), index(그달 몇 번째 — 0부터), date, month, dust(16일째부터) } · got이 아니면 reason: 'brighter'(오늘 별이 더 밝아짐) · 'after'(다녀와서 적은 산책) · 'short'(MIN분 미만)
  function lastWalkStar(walks) {
    walks = walks || allWalks();
    var w = walks[walks.length - 1];
    if (!w) return { got: false, reason: 'none' };
    var ym = w.date ? w.date.slice(0, 7) : ymOf(new Date());
    var now = month(walks, ym), before = month(walks.slice(0, -1), ym);
    if (now.walks.length > before.walks.length) {
      // 새 별 — 뼈대 점이 새로 켜졌으면 그 점, 아니면 별가루·그날 점 옆(맨 끝)
      var idx = now.lit > before.lit ? now.lit - 1 : now.stars.length + now.over.length - 1;
      var ms = milestone(now) !== milestone(before) ? milestone(now) : '';
      return { got: true, index: idx, date: w.date, month: now, dust: !(now.lit > before.lit), newDay: now.days > before.days, milestone: ms };
    }
    if (!countable(w)) return { got: false, reason: 'short', month: now };
    if (w.logged === 'after') return { got: false, reason: rewardCfg() && rewardCfg().after.stars ? 'afterCap' : 'after', cap: afterCap(rewardCfg()), month: now };
    return { got: false, reason: 'none', month: now };
  }
  function metDay() {
    var v = '';
    try { v = localStorage.getItem(MET_KEY) || ''; } catch (e) { v = ''; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      v = dateKey(new Date());   // 이미 산책 기록이 있던 사람은 첫 산책 날이 만난 날
      allWalks().forEach(function (w) { if (w && /^\d{4}-\d{2}-\d{2}$/.test(w.date) && w.date < v) v = w.date; });
      try { localStorage.setItem(MET_KEY, v); } catch (e) { /* 저장 안 되는 브라우저면 오늘로만 */ }
    }
    return v;
  }
  function dogId() {
    var id = 'pom';
    try { if (window.WalsonAzit) id = (WalsonAzit.starDog || WalsonAzit.myDog)(WalsonAzit.loadState()) || 'pom'; } catch (e) { id = 'pom'; }
    return DOGS[id] ? id : 'pom';
  }
  function petId() {   // 그림으로 보이는 우리 개(12/23 풍선일 수 있음) — 별자리 모양은 dogId
    try { if (window.WalsonAzit && WalsonAzit.starter && WalsonAzit.starter()) return WalsonAzit.myDog(WalsonAzit.loadState()); } catch (e) { /* 아래로 */ }
    return dogId();
  }
  function dogName() {
    var p = {};
    try { p = (window.WalsonStore && WalsonStore.profile()) || {}; } catch (e) { p = {}; }
    return String(p.name || '').trim().slice(0, 8);
  }
  function starName() { var n = dogName(); return n ? n + '자리' : '우리 개 별자리'; }

  // ── 하늘 그리기 ──
  // 별 자리: 0~11 윤곽 · 12 코 · 13 왼눈 · 14 오른눈
  // 12/13 가르시아 "앱에 적용해줘"(우리 개 별자리 — 온몸 옆모습 시안): 별자리 모양은 dog-constellation.js —
  //   내 하늘이고 사진으로 그린 우리 개가 있으면 그 그림에서 잰 모양(WalsonDogStars.mine — 앉은 정면, 움직이는 우리 개가 있으면 옆모습)
  //   → 견종 옆모습(dog-constellation-data.js) → 예전 얼굴 모양(DOGS). 받은 하늘(SKYREC.mine false)은 우리 개 그림을 안 씀.
  function ownSky() { return !window.SKYREC || window.SKYREC.mine !== false; }
  // 12/14 가르시아 "저거 산책탭에도 반영해"(12월 별자리 시안의 윤곽 따라가는 선) — 별은 윤곽 위(14) + 눈,
  //   별 사이 선은 윤곽 점(c)을 그대로 따라감(shapePaths). 견종은 시안 [점 편집]으로 고친 자리(constellation-edit-data.js 'walk:견종')를 얹음
  var SHAPE_MEMO = {}, SHRINK = 0.9, ADD_GAP = 0.07, ADD_MAX = 3;
  // edit = 시안 [점 편집] 값 — 배열(원래 별 차례) 또는 { s: 원래 별 배열, add: 더한 별 [[x, y], …] }(add가 있으면 저절로 더하기 대신 그 별들)
  // want = 그 달 고정된 별 수(눈 포함, 0이면 없음) — 모자라면 가장 벌어진 곳부터 기준(ADD_GAP)과 상관없이 채우고, 넘으면 더한 별을 덜 씀
  function outlineShape(id, src, edit, want) {
    var c = src.c, k = src.k.slice(), pts = src.pts.map(function (p) { return [p[0], p[1]]; }), K = k.length, hasEye = pts.length > K, eyeJ = pts.length - 1;   // 물건(뼈다귀·개집)은 눈 없음
    // 12/14 상반신(dog-constellation.js bust): open = 양 끝 별을 잇지 않는 열린 줄 · 안쪽 별이 여럿(코 → 눈 차례, nose = 첫째가 코)
    var open = !!src.open, nIn = pts.length - K;
    var addE = edit && !Array.isArray(edit) && Array.isArray(edit.add) ? edit.add : null;
    edit = edit && !Array.isArray(edit) ? edit.s : edit;
    var W = src.m ? src.m[0] : 0, H = src.m ? src.m[1] : 0, ox = src.m ? src.m[2] : 0, oy = src.m ? src.m[3] : 0;
    var nearC = function (x, y) { var bi = 0, bd = 1e18; for (var i = 0; i < c.length; i++) { var d = (c[i][0] - x) * (c[i][0] - x) + (c[i][1] - y) * (c[i][1] - y); if (d < bd) { bd = d; bi = i; } } return bi; };
    if (edit && src.m) {
      edit.forEach(function (q, j) {
        if (!q || j >= pts.length) return;
        var x = (q[0] * W + ox) / 6, y = (q[1] * H + oy) / 6;
        if (j < K) { var bi = nearC(x, y); k[j] = bi; pts[j] = [c[bi][0], c[bi][1]]; }
        else pts[j] = [x, y];
      });
    }
    // 12/14 가르시아 "윤곽은 윤곽대로 두고 90퍼센트로 축소해서 지점들을 찍고 곡선 말고 직선으로 둘러서 연결": 윤곽 별을 윤곽 한가운데(넓이 중심) 쪽으로
    //   SHRINK만큼 당겨 빛나는 윤곽 안쪽에 찍음(윤곽 그림은 그대로) — 별 사이 선은 아래 곡선(같은 날 곧은 선 번복)
    var A = 0, cx = 0, cy = 0;
    for (var i0 = 0; i0 < c.length; i0++) { var p0 = c[i0], p1 = c[(i0 + 1) % c.length], cr = p0[0] * p1[1] - p1[0] * p0[1]; A += cr; cx += (p0[0] + p1[0]) * cr; cy += (p0[1] + p1[1]) * cr; }
    if (Math.abs(A) > 1e-6) { cx /= 3 * A; cy /= 3 * A; } else { cx = 0; cy = 0; c.forEach(function (q) { cx += q[0] / c.length; cy += q[1] / c.length; }); }
    for (var j0 = 0; j0 < K; j0++) pts[j0] = [cx + (pts[j0][0] - cx) * SHRINK, cy + (pts[j0][1] - cy) * SHRINK];
    // 12/14 가르시아 "곡선이 테두리와 거리가 너무 벌어지는 곳엔 점을 하나 더 찍어 곡선을 당겨 와": 곡선(아래와 같은 구심 캣멀롬)과
    //   90% 윤곽 사이가 그림 크기의 ADD_GAP보다 벌어진 곳 중 가장 큰 곳에 윤곽 별 하나를 더 — ADD_MAX개까지(그 달 별 수 15~18)
    var crc = function (P0, P1, P2, P3, t) {
      var d = function (a, b) { return Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4, 0.5); };
      var t0 = 0, t1 = t0 + d(P0, P1), t2 = t1 + d(P1, P2), t3 = t2 + d(P2, P3), u = t1 + (t2 - t1) * t;
      var L = function (A, B, ta, tb) { var w = (u - ta) / (tb - ta); return [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w]; };
      var A1 = L(P0, P1, t0, t1), A2 = L(P1, P2, t1, t2), A3 = L(P2, P3, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
      return L(B1, B2, t1, t2);
    };
    var curveOf = function (j) { var n = k.length, q0 = open && j === 0 ? pts[0] : pts[(j - 1 + n) % n], q1 = pts[j], q2 = pts[(j + 1) % n], q3 = open && j + 2 >= n ? pts[n - 1] : pts[(j + 2) % n], pl = []; for (var s2 = 0; s2 <= 16; s2++) pl.push(crc(q0, q1, q2, q3, s2 / 16)); return pl; };
    var segD = function (p, a, b) { var vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy, t = l ? ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - vx * t, p[1] - a[1] - vy * t); };
    var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; c.forEach(function (q) { bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); });
    var gapMax = Math.max(bx1 - bx0, by1 - by0) * ADD_GAP, cs = function (q) { return [cx + (q[0] - cx) * SHRINK, cy + (q[1] - cy) * SHRINK]; };
    var innerP = pts.slice(K); pts = pts.slice(0, K);
    var base = K + nIn, need = want ? Math.max(0, Math.min(ADD_MAX, want - base)) : -1, added = [];
    // 손으로 더한 별(시안 [점 편집]) — 윤곽에 붙여 윤곽 차례대로 끼움
    var insertAt = function (ci) {
      var n = k.length, at = n;
      for (var j2 = 0; j2 < n; j2++) { var a = k[j2], b = k[(j2 + 1) % n], la = (b - a + c.length) % c.length || c.length, lc = (ci - a + c.length) % c.length; if (lc > 0 && lc < la) { at = j2 + 1; break; } }
      k.splice(at, 0, ci); pts.splice(at, 0, cs(c[ci])); added.push(ci);
    };
    if (addE && src.m) addE.slice(0, need >= 0 ? need : ADD_MAX).forEach(function (q) {
      if (!q) return; var ci = nearC((q[0] * W + ox) / 6, (q[1] * H + oy) / 6);
      if (k.indexOf(ci) < 0) insertAt(ci);
    });
    for (var add = added.length; add < (need >= 0 ? need : addE ? 0 : ADD_MAX); add++) {
      var bj = -1, bi2 = -1, bg = need >= 0 ? 0 : gapMax;
      for (var j1 = 0; j1 < k.length - (open ? 1 : 0); j1++) {
        var pl0 = curveOf(j1), a0 = k[j1], len = (k[(j1 + 1) % k.length] - a0 + c.length) % c.length;
        for (var st = 2; st < len - 1; st++) {
          var ci = (a0 + st) % c.length, qp = cs(c[ci]), md = 1e9;
          for (var m2 = 1; m2 < pl0.length; m2++) md = Math.min(md, segD(qp, pl0[m2 - 1], pl0[m2]));
          if (md > bg) { bg = md; bj = j1; bi2 = ci; }
        }
      }
      if (bj < 0) break;
      k.splice(bj + 1, 0, bi2); pts.splice(bj + 1, 0, cs(c[bi2])); added.push(bi2);
    }
    K = k.length; innerP.forEach(function (q) { pts.push(q); }); eyeJ = K;
    var names = [], edges = [], paths = [];
    for (var j = 0; j < K; j++) names.push('o' + j);
    var inNames = innerP.map(function (_, i) { return src.nose && i === 0 ? 'nose' : 'eye' + (nIn - (src.nose ? 1 : 0) > 1 ? (src.nose ? i - 1 : i) : ''); });
    inNames.forEach(function (nm) { names.push(nm); });
    // 12/14 가르시아 "사용자 사진이면 뼈대는 엉성해질 수 있어 — 테두리를 곡선으로 은은하게 연결하는 게 타협안": 별 사이를 부드러운 곡선으로 —
    //   윤곽 굴곡을 다 따라가지 않고 별만 매끄럽게 지나감. 은은함은 그리는 곳의 선 밝기(산책 탭 CURVE_A)
    //   구심 캣멀롬(별 간격이 고르지 않아도 휘어 나가거나 꼬이지 않음 — crc는 위)
    for (j = 0; j < K - (open ? 1 : 0); j++) {
      edges.push([j, (j + 1) % K]);
      var q0 = open && j === 0 ? pts[0] : pts[(j - 1 + K) % K], q1 = pts[j], q2 = pts[(j + 1) % K], q3 = open && j + 2 >= K ? pts[K - 1] : pts[(j + 2) % K], pl = [];
      for (var s2 = 0; s2 <= 10; s2++) pl.push(crc(q0, q1, q2, q3, s2 / 10));
      paths.push(pl);
    }
    // 12/16 가르시아 "별자리에 눈코 연결하는 선은 빼줘 · 임시로 별자리 테두리만 잇는 선으로": 눈·코 별은 별로만 두고 잇지 않는다(예전: 눈 → 코 또는 가장 가까운 윤곽 별과 곧게)
    // added = 더한 별의 윤곽 번호(시안 [점 편집]이 보여 주고 고침) · cen = 당기는 한가운데 · src = 잰 값(시안이 그림 자리로 바꿀 때)
    return { id: id, pts: pts, names: names, edges: edges, paths: paths, added: added.map(function (ci) { return k.indexOf(ci); }), cen: [cx, cy], src: src };
  }
  // 달마다 바뀌는 별자리(12/14 가르시아 "12 개월 바뀌는거 별자리에도 반영해주고" — 시안 규칙 ②): 2026년 12월 = 산책 가자부터 달마다 다음 모양,
  //   열두 달이면 처음으로. 그 전 달은 모두 산책 가자. 산책 가자가 아닌 달은 견종 카툰 동작 컷(물건은 소품 그림)을 휴대폰에서 재서(dog-constellation.js themed),
  //   아직 안 쟀으면 그 화면은 산책 가자 모양으로 대신하고 조금 뒤 재 둠(이번 달·다음 달은 미리). 사진으로 그린 우리 개는 산책 가자 달만 우리 개 그림
  var THEME_START = 2026 * 12 + 11;   // 2026-12
  // 12/14 상반신으로 바꾸며(가르시아 "3x3에서 상반신으로 활용하기 좋은 사진 골라내서 · 얼굴 위주로") 얼굴이 잘 보이는 다섯 + 물건 둘, 일곱 달마다 처음으로
  //   (첫 달은 정면 얼굴 앉아 · 서기·놀자는 옆 얼굴이라 정해 둔 네모만 봄 · 뺀 쿨쿨·킁킁·폴짝·배 보여 주기·꼬리콥터는 얼굴이 묻히거나 온몸 동작 — dog-constellation.js POSE)
  // 12/14 12개월 표(가르시아 "표대로 앱 순서 바꾸고 배포해줘" — 시안 constellation-variety-sian.html): 동작 다섯 사이를 계절 용품으로, 12월부터 차례대로
  var THEMES = ['sit', 'walk', 'bone', 'beg', 'tree', 'bow', 'house', 'umbrella', 'lie', 'bowl', 'shoes', 'pole'];
  var THEME_NAME = { sit: '앉아', walk: '산책 가자', beg: '손 주세요', bow: '놀자!', lie: '엎드려', bone: '뼈다귀', house: '개집', tree: '공원 나무', umbrella: '우산', bowl: '밥그릇', shoes: '산책 신발', pole: '전봇대' };
  function themeOf(ym) {
    ym = ym || ymOf(new Date());
    var n = (+ym.slice(0, 4)) * 12 + (+ym.slice(5, 7)) - 1 - THEME_START;
    return n < 0 ? 'sit' : THEMES[n % THEMES.length];
  }
  // 그 달 별 수 고정(12/14 가르시아 "그 달 별 수 고정해줘"): 내 하늘에서 그 달에 걸은 날이 생기고 모양이 다 정해진 첫 순간의 별 수를
  //   이 휴대폰에 적어 두고(walson_star_goal {달: 수}), 그 뒤로 그림이 바뀌거나(우리 개 그림·견종·[점 편집]) 늦게 재도 별 수는 그대로 —
  //   몇 번째 별이 어느 산책인지가 밀리지 않게. 모양은 그 수에 맞춰 더한 별을 늘리거나 줄임(outlineShape want). 받은 하늘·다른 강아지는 안 씀
  var GOAL_KEY = 'walson_star_goal';
  function frozenGoals() { try { var o = JSON.parse(localStorage.getItem(GOAL_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function frozenOf(ym, id) { if (!ym || !ownSky() || (id && id !== dogId())) return 0; var n = +frozenGoals()[ym]; return n >= GOAL && n <= GOAL_MAX ? n : 0; }
  function freezeGoal(ym, n) { if (!ownSky() || frozenOf(ym)) return; try { var o = frozenGoals(); o[ym] = n; localStorage.setItem(GOAL_KEY, JSON.stringify(o)); } catch (e) {} }
  function memoShape(key, src, edit, want) { var mk = key + '#' + (want || 0) + (src.open ? 'b' : ''); return SHAPE_MEMO[mk] || (SHAPE_MEMO[mk] = outlineShape(key, src, edit, want)); }
  function newShape(id, ym) {
    var th = themeOf(ym), want = frozenOf(ym || ymOf(new Date()), id), fin = true;
    // 사진으로 그린 우리 개는 앉아(정면 얼굴) 달에 그 정면 그림(상반신), 나머지는 견종 카툰 컷 상반신 — 손으로 고친 [점 편집]은 옛 온몸 모양 것이라 상반신엔 안 씀
    var art = false; try { var a0 = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); art = !!(a0 && a0.hi) && id === dogId() && ownSky(); } catch (e) {}
    if (!(th === 'sit' && art) && window.WalsonDogStars && WalsonDogStars.themed) {
      var key = WalsonDogStars.themeKey(th, id), t = WalsonDogStars.themed(key);
      if (t) return memoShape('t:' + key + (t.bk ? '@' + t.bk : ''), t, t.open ? null : (window.WALSON_CONST_EDIT || {})[key], want);
      fin = false;   // 아직 안 잼 — 예전 산책 가자 모양으로 대신(이 수로는 고정하지 않음)
    }
    var out = null;
    if (id === dogId() && ownSky() && window.WalsonDogStars) {
      var m = WalsonDogStars.mine();
      if (m) { if (m.c && m.k) return memoShape('me:' + m.at, m, null, want); return { id: 'me', pts: m.pts, names: m.names, edges: m.edges }; }
      try { var a = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); if (a && a.hi) fin = false; } catch (e) {}   // 우리 개 그림을 아직 안 잼
    }
    var D = window.WALSON_DOG_STARS;
    if (D && D[id]) {
      if (D[id].c && D[id].k) out = memoShape(id, D[id], (window.WALSON_CONST_EDIT || {})['walk:' + id], want);
      else out = { id: id, pts: D[id].pts, names: D._names, edges: D._edges };
    }
    if (out && !fin) { out = Object.assign({}, out); out.fin = false; }
    return out;
  }
  // 이번 달·다음 달 모양을 미리 재 둠(달이 바뀐 첫날에도 그 달 모양으로 열리게) — 화면이 뜨고 조금 뒤 쉬는 틈에
  setTimeout(function () {
    var go = function () {
      if (!window.WalsonDogStars || !WalsonDogStars.warm) return;
      var d = new Date(), nx = new Date(d.getFullYear(), d.getMonth() + 1, 1), id = dogId();
      WalsonDogStars.warm([ymOf(d), ymOf(nx)].map(function (ym) { return WalsonDogStars.themeKey(themeOf(ym), id); }));
    };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 5000 }); else go();
  }, 15000);   // 12/25 렉 — [산책] 탭에서도 여는 도중 0.7초쯤 멈춰서 모든 화면이 늦게   // 12/20 렉 — [아지트]는 방이 다 뜬 뒤에(한 달에 한 번 재는 일이라 늦어도 됨)
  // 꺾인 선 그리기(prog 0~1만큼 앞에서부터) — 윤곽 따라가는 선을 그리는 곳 모두 씀
  function strokePoly(g, pl, prog) {
    if (!pl || pl.length < 2) return;
    var tot = 0, i; for (i = 1; i < pl.length; i++) tot += Math.hypot(pl[i].x - pl[i - 1].x, pl[i].y - pl[i - 1].y);
    var left = tot * (prog == null ? 1 : prog);
    g.beginPath(); g.moveTo(pl[0].x, pl[0].y);
    for (i = 1; i < pl.length && left > 0; i++) { var d = Math.hypot(pl[i].x - pl[i - 1].x, pl[i].y - pl[i - 1].y), f = Math.min(1, left / (d || 1)); g.lineTo(pl[i - 1].x + (pl[i].x - pl[i - 1].x) * f, pl[i - 1].y + (pl[i].y - pl[i - 1].y) * f); left -= d; }
    g.stroke();
  }
  // 별 사이 선의 윤곽 점(그림 단위) — shapeEdges와 같은 차례, 곧은 줄이면 null
  function shapePaths(id, ym) { var n = newShape(id, ym); return n && n.paths ? n.paths : null; }
  // 그림에서 잰 바깥 윤곽 전체(닫힌 고리, 그림 단위) — 별자리 탭 열두 달 그림자(sky.html)가 면을 채울 때. 없으면 null
  function shapeOutline(id, ym) { var n = newShape(id, ym); return n && n.src && n.src.c && n.src.c.length > 2 ? n.src.c : null; }
  // 별자리 윤곽 그림 주소(Promise) — 새 모양이면 그 그림, 아니면 예전 선 그림
  function figUrl(id, ym) {
    var n = newShape(id, ym);
    if (n && window.WalsonDogStars) return WalsonDogStars.figUrl(n.id);
    return Promise.resolve('icons/walk-home/fig/' + id + '.png?v=1');
  }
  // 12/20 가르시아 "모양 버그도 고쳐줘": 그 달 모양을 아직 안 쟀으면 예전 모양으로 대신 그려서, 처음 연 화면과 다음에 연 화면의 별자리가 달랐다 —
  //   shapeFin = 잰 모양인지, shapeReady = 재고 나서(Promise, 잰 모양이면 true) — 화면은 기다렸다 그리거나 다 재면 다시 그림
  function shapeFin(id, ym) { var n = null; try { n = newShape(id, ym); } catch (e) {} return !n || n.fin !== false; }
  function shapeReady(id, ym) {
    if (shapeFin(id, ym)) return Promise.resolve(true);
    var W = window.WalsonDogStars; if (!W || !W.measure) return Promise.resolve(false);
    var th = themeOf(ym), art = false; try { var a0 = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); art = !!(a0 && a0.hi) && id === dogId() && ownSky(); } catch (e) {}
    var p = th === 'sit' && art && W.ensure ? W.ensure() : W.measure(W.themeKey(th, id));
    return Promise.resolve(p).then(function () { return shapeFin(id, ym); }, function () { return false; });
  }
  function shapePoints(id, ym) {
    var n = newShape(id, ym);
    if (n) return n.pts.map(function (p, i) { var nm = n.names[i] || '', eye = nm.indexOf('eye') === 0; return { x: p[0], y: p[1], eye: eye, outline: !eye && nm !== 'nose' }; });
    var d = DOGS[id] || DOGS.pom;
    return d.line.concat([d.face[2], d.face[0], d.face[1]]).map(function (p, i) { return { x: p[0], y: p[1], eye: i >= 13, outline: i < 12 }; });
  }
  function shapeEdges(id, ym) {
    var n = newShape(id, ym);
    if (n) return n.edges.map(function (e) { return [e[0], e[1]]; });
    var d = DOGS[id] || DOGS.pom, e = [];
    for (var k = 1; k < d.line.length; k++) e.push([k - 1, k]);
    if (d.close) e.push([d.line.length - 1, 0]);
    return e;
  }
  // 바탕(밤하늘 + 은하수 + 작은 별 + 초승달) — 한 번 그려 두고 다시 씀
  // o = { milky: 25일 은하수, moon: 0(초승달)~1(보름달 — 한 달 하루도 안 빠짐) }
  function paintNight(g, w, h, u, seed, o) {
    o = o || {};
    var r = rng(seed), i;
    var grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, 'hsl(238, 62%, 7%)'); grd.addColorStop(0.6, 'hsl(246, 50%, 13%)'); grd.addColorStop(1, 'hsl(262, 46%, 22%)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 20; i++) {
      var t = r(), x = w * (-0.1 + 1.2 * t), y = h * (0.85 - 0.7 * t) + (r() - 0.5) * h * 0.1, rad = (0.07 + r() * 0.13) * Math.max(w, h);
      var hue = 235 + r() * 75, gg = g.createRadialGradient(x, y, 0, x, y, rad);
      gg.addColorStop(0, 'hsla(' + hue.toFixed(0) + ', 70%, 70%, ' + (0.03 + r() * 0.03).toFixed(3) + ')'); gg.addColorStop(1, 'hsla(' + hue.toFixed(0) + ', 70%, 60%, 0)');
      g.fillStyle = gg; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    g.restore();
    if (o.milky) {   // 25일 — 같은 대각선을 따라 은하수가 짙게(빛 덩이 + 촘촘한 잔별)
      var rm = rng(seed + 11);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (i = 0; i < 46; i++) {
        var tm = rm(), mx2 = w * (-0.1 + 1.2 * tm), my2 = h * (0.85 - 0.7 * tm) + (rm() - 0.5) * h * 0.08, rad2 = (0.05 + rm() * 0.1) * Math.max(w, h);
        var hue2 = 250 + rm() * 70, g2 = g.createRadialGradient(mx2, my2, 0, mx2, my2, rad2);
        g2.addColorStop(0, 'hsla(' + hue2.toFixed(0) + ', 80%, 82%, ' + (0.07 + rm() * 0.06).toFixed(3) + ')'); g2.addColorStop(1, 'hsla(' + hue2.toFixed(0) + ', 80%, 70%, 0)');
        g.fillStyle = g2; g.beginPath(); g.arc(mx2, my2, rad2, 0, 7); g.fill();
      }
      var nm = (w / u) * (h / u) / 260;
      for (i = 0; i < nm; i++) {
        var tq = rm(), qx = w * (-0.1 + 1.2 * tq) + (rm() - 0.5) * w * 0.08, qy = h * (0.85 - 0.7 * tq) + (rm() - 0.5) * h * 0.14;
        g.fillStyle = 'hsla(' + (215 + rm() * 80).toFixed(0) + ', 90%, 92%, ' + (0.25 + rm() * 0.5).toFixed(3) + ')';
        g.beginPath(); g.arc(qx, qy, (0.3 + rm() * 0.7) * u, 0, 7); g.fill();
      }
      g.restore();
    }
    var n = (w / u) * (h / u) / 900;
    for (i = 0; i < n; i++) {
      var sx = r() * w, sy = r() * h, s = Math.pow(r(), 3);
      g.fillStyle = 'hsla(' + (205 + r() * 70).toFixed(0) + ', 80%, ' + (86 + r() * 14).toFixed(0) + '%, ' + (0.2 + 0.6 * s).toFixed(3) + ')';
      g.beginPath(); g.arc(sx, sy, (0.35 + s * 1.05) * u, 0, 7); g.fill();
    }
    // 달 — 걸은 날만큼 차오른다(초승달 → 하루도 안 빠지면 보름달, 둘레 빛도 커짐)
    var ph = clamp01(o.moon || 0), mx = w * 0.87, my = h * 0.1, mr = Math.max(4, Math.min(w, h) * 0.035) * (1 + 0.2 * ph);
    var mg = g.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * (3.4 + 1.6 * ph));
    mg.addColorStop(0, 'hsla(48, 100%, 86%, ' + (0.22 + 0.2 * ph).toFixed(3) + ')'); mg.addColorStop(1, 'hsla(48, 100%, 86%, 0)');
    g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr * (3.4 + 1.6 * ph), 0, 7); g.fill();
    var mc = document.createElement('canvas'); mc.width = mc.height = Math.ceil(mr * 2 + 4);
    var m = mc.getContext('2d'), c0 = mc.width / 2;
    m.fillStyle = 'hsl(48, 100%, 90%)'; m.beginPath(); m.arc(c0, c0, mr, 0, 7); m.fill();
    if (ph < 1) { m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(c0 + mr * (0.45 + 1.8 * ph), c0 - mr * 0.25 * (1 - ph), mr * 0.88, 0, 7); m.fill(); }
    g.drawImage(mc, mx - c0, my - c0);
  }
  function drawStar(g, x, y, r, c, a, flare) {
    if (a <= 0.003 || r <= 0) return;
    var R4 = r * 4.4, gr = g.createRadialGradient(x, y, 0, x, y, R4);
    gr.addColorStop(0, rgba(c, 0.95 * a)); gr.addColorStop(0.22, rgba(c, 0.38 * a)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R4, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,' + clamp01(a).toFixed(3) + ')'; g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.fill();
    if (flare > 0.01) {
      var L = r * (3.2 + 5.5 * flare);
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = Math.max(0.6, r * 0.28);
      var lg = g.createLinearGradient(x - L, y, x + L, y);
      lg.addColorStop(0, rgba(c, 0)); lg.addColorStop(0.5, rgba(c, 0.75 * a * flare)); lg.addColorStop(1, rgba(c, 0));
      g.strokeStyle = lg; g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.stroke();
      var vg = g.createLinearGradient(x, y - L, x, y + L);
      vg.addColorStop(0, rgba(c, 0)); vg.addColorStop(0.5, rgba(c, 0.75 * a * flare)); vg.addColorStop(1, rgba(c, 0));
      g.strokeStyle = vg; g.beginPath(); g.moveTo(x, y - L); g.lineTo(x, y + L); g.stroke();
      g.restore();
    }
  }

  // 하늘 하나(캔버스 픽셀 단위) — box 안에 별자리, 만난 날 별은 왼쪽 위.
  // st = { dog, stars, over, fresh(마지막 별 애니메이션 시작 ms) }
  function Sky(w, h, u, st, box) {
    var bg = document.createElement('canvas'); bg.width = w; bg.height = h;
    paintNight(bg.getContext('2d'), w, h, u, 7, { milky: st.milky, moon: st.moon });
    var sym = st.ym || (st.m && st.m.ym), pts = shapePoints(st.dog, sym), x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    var bx = box || { x: w * 0.16, y: h * 0.17, w: w * 0.68, h: h * 0.7 };   // 별자리 놓을 칸(공유 그림은 오른쪽에)
    var s = Math.min(bx.w / Math.max(1, x1 - x0), bx.h / Math.max(1, y1 - y0));
    var ox = bx.x + (bx.w - (x1 - x0) * s) / 2 - x0 * s, oy = bx.y + (bx.h - (y1 - y0) * s) / 2 - y0 * s;
    var P = pts.map(function (p) { return { x: ox + p.x * s, y: oy + p.y * s, eye: p.eye, outline: p.outline }; }), G = P.length;   // 그 달 별 수
    var E = shapeEdges(st.dog, sym), PA0 = shapePaths(st.dog, sym);
    // 선마다 화면 점(작은 번호 별 → 큰 번호 별 차례 — 새 별 쪽으로 자람)
    var PL = E.map(function (e, i) {
      var raw = PA0 && PA0[i], pl = raw ? raw.map(function (q) { return { x: ox + q[0] * s, y: oy + q[1] * s }; }) : [P[e[0]], P[e[1]]];
      return e[0] > e[1] ? pl.slice().reverse() : pl;
    });
    var met = { x: w * 0.1, y: h * 0.1 };
    // 별가루 자리 — 별자리 둘레
    var rr = rng(97), cx = bx.x + bx.w / 2, cy = bx.y + bx.h / 2, span = Math.max(bx.w, bx.h), dust = [];
    for (var k = 0; k < 40; k++) {
      var best = null;
      for (var tries = 0; tries < 14 && !best; tries++) {
        var a = rr() * Math.PI * 2, d = (0.5 + rr() * 0.3) * span, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.9;
        if (x < 12 * u || x > w - 12 * u || y < 12 * u || y > h - 12 * u) continue;
        if (P.some(function (p) { return Math.hypot(p.x - x, p.y - y) < 14 * u; })) continue;
        best = { x: x, y: y };
      }
      dust.push(best || { x: 12 * u + rr() * (w - 24 * u), y: 12 * u + rr() * h * 0.3 });
    }
    var tw = [], r2 = rng(31);
    for (var i = 0; i < 12; i++) tw.push({ x: r2() * w, y: r2() * h, r: (0.7 + r2() * 0.8) * u, sp: 0.6 + r2() * 1.2, ph: r2() * 7 });
    var SHOOT = 520, POP = 460;
    var unit = w / 360;   // 별 크기는 하늘 폭 기준(시안과 같은 느낌)

    function look(sx) { return { r: (1.5 + 2.4 * starSize(sx.min)) * unit, c: todOf(sx.h).c }; }
    // 그날 점 옆 작은 별(11/28 — 같은 날 또 걸은 산책): 점 둘레 작은 고리 위에 하나씩(날마다 같은 자리)
    function nearPos(it, k) {
      var c = P[it.near], ang = (k * 2.4 + it.near * 0.9) % (Math.PI * 2), d = (11 + 3 * (k % 3)) * unit;   // 12/02 — 그날 점과 겹쳐 보이지 않게 조금 떨어뜨림(6 → 11)
      return { x: c.x + Math.cos(ang) * d, y: c.y + Math.sin(ang) * d };
    }
    var allNow = function () { return st.stars.concat(st.over); };
    function pos(i) {
      if (i < st.stars.length && i < G) return P[i];
      var all = allNow(), it = all[i];
      if (it && it.near != null && P[it.near]) { var k = 0; for (var q = st.stars.length; q < i; q++) if (all[q].near === it.near) k++; return nearPos(it, k); }
      var di = 0; for (var q2 = st.stars.length; q2 < i; q2++) if (all[q2].near == null) di++;
      return dust[di % dust.length];
    }

    this.met = met; this.P = P; this.pos = pos; this.w = w; this.h = h;
    this.draw = function (g, now) {
      var all = st.stars.concat(st.over), n = all.length, lit = Math.min(st.stars.length, G), full = lit >= G, borum = !!st.borum;
      var fi = st.fresh ? (st.freshIdx != null && st.freshIdx < n ? st.freshIdx : n - 1) : -1, at = st.fresh ? now - st.fresh : 1e9;   // 새 별 = 마지막 산책의 별(11/28)
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
      tw.forEach(function (t) { drawStar(g, t.x, t.y, t.r, [220, 228, 255], 0.22 + 0.28 * (0.5 + 0.5 * Math.sin(now / 1000 * t.sp + t.ph)), 0); });
      // 만난 날 별(분홍, 은은히 반짝)
      drawStar(g, met.x, met.y, 2.6 * unit, MET_C, 0.95, 0.35 + 0.15 * Math.sin(now / 900));
      // 아직 안 뜬 윤곽(흐린 점) — 눈·코는 숨김
      for (i = lit; i < G; i++) {
        if (!P[i].outline || i === fi) continue;
        g.fillStyle = 'hsla(235, 60%, 85%, 0.22)'; g.beginPath(); g.arc(P[i].x, P[i].y, 1.2 * unit, 0, 7); g.fill();
      }
      // 선 — 두 별이 다 뜨면, 새 별 쪽으로 자람
      g.save(); g.lineCap = 'round';
      g.lineJoin = 'round';
      E.forEach(function (e, ei) {
        var last = Math.max(e[0], e[1]);
        if (last >= lit) return;
        var prog = 1;
        if (last === fi) prog = clamp01((at - SHOOT) / (POP + 120));
        if (prog <= 0) return;
        var al = full ? 0.7 : 0.5;
        g.strokeStyle = 'hsla(225, 100%, 88%, ' + (al * 0.22).toFixed(3) + ')'; g.lineWidth = 4 * unit; strokePoly(g, PL[ei], prog);
        g.strokeStyle = 'hsla(225, 100%, 90%, ' + al.toFixed(3) + ')'; g.lineWidth = 1.2 * unit; strokePoly(g, PL[ei], prog);
      });
      g.restore();
      // 별
      for (i = 0; i < n; i++) {
        var L = look(all[i]), sc = 1, flare = L.r > 3 * unit ? 0.25 : 0, p = pos(i);
        if (i === fi) {
          if (at < SHOOT) continue;
          var tp = (at - SHOOT) / POP;
          sc = tp < 1 ? (tp < 0.55 ? 1.7 * ease(tp / 0.55) : 1.7 - 0.7 * ease((tp - 0.55) / 0.45)) : 1;
          flare = Math.max(flare, 1 - clamp01(tp));
        }
        var onShape = i < lit;
        if (onShape && P[i].eye) { L = { r: L.r * 1.15, c: [255, 214, 236] }; if (full) flare = Math.max(flare, 0.32 + 0.12 * Math.sin(now / 700 + i)); }
        if (onShape && borum) flare = Math.max(flare, 0.22 + 0.14 * Math.sin(now / 800 + i * 0.7));   // 보름 — 별자리 전체가 반짝(11/28)
        if (!onShape && all[i].near != null) L = { r: L.r * 0.62, c: L.c };   // 그날 점 옆 작은 별
        else if (!onShape) flare = Math.max(flare, 0.4);
        var twk = 0.88 + 0.12 * Math.sin(now / 900 * (0.8 + (i % 5) * 0.23) + i * 1.7);
        if (all[i].walk) {   // 12/14 켜고 걸은 별만 빛살 — 적은 별은 은은하게(새로 뜨는 순간 번쩍임은 그대로)
          if (liveStar(all[i])) flare = Math.max(flare, 0.2 + 0.08 * Math.sin(now / 1100 + i));
          else { if (i !== fi) flare = 0; twk *= 0.78; }
        }
        drawStar(g, p.x, p.y, L.r * sc, L.c, twk, flare);
        // 내가 문장을 고쳤거나 한 줄을 남긴 별 — 분홍 테(별 기억 카드)
        if (st.marked && st.marked[i] && i !== fi) { g.strokeStyle = 'hsla(330, 100%, 80%, 0.85)'; g.lineWidth = 1.2 * unit; g.beginPath(); g.arc(p.x, p.y, L.r + 3.5 * unit, 0, 7); g.stroke(); }
      }
      // 새 별 — 만난 날 별 쪽에서 별똥별이 날아와 자리 잡고 고리가 퍼짐
      if (fi >= 0 && at < SHOOT + POP + 500) {
        var tg = pos(fi), f = { x: w * 0.96, y: h * 0.02 };
        if (at < SHOOT) {
          var q = ease(at / SHOOT), hx = f.x + (tg.x - f.x) * q, hy = f.y + (tg.y - f.y) * q, q2 = ease(Math.max(0, at / SHOOT - 0.28));
          var tx = f.x + (tg.x - f.x) * q2, ty = f.y + (tg.y - f.y) * q2, sgd = g.createLinearGradient(tx, ty, hx, hy);
          sgd.addColorStop(0, 'hsla(220, 100%, 92%, 0)'); sgd.addColorStop(1, 'hsla(220, 100%, 96%, 0.95)');
          g.strokeStyle = sgd; g.lineWidth = 1.8 * unit; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
          drawStar(g, hx, hy, 1.8 * unit, [235, 240, 255], 1, 0.3);
        } else {
          var rq = clamp01((at - SHOOT) / (POP + 500));
          g.strokeStyle = 'hsla(330, 100%, 86%, ' + (0.7 * (1 - rq)).toFixed(3) + ')'; g.lineWidth = 1.5 * unit;
          g.beginPath(); g.arc(tg.x, tg.y, (3 + 24 * ease(rq)) * unit, 0, 7); g.stroke();
        }
      }
      return fi >= 0 && at < SHOOT + POP + 500;   // 아직 움직이는 중
    };
  }
  function stateNow(fresh) {
    var m = month();
    var lw = fresh ? lastWalkStar() : null;
    return { dog: dogId(), stars: m.stars, over: m.over, milky: m.milky, borum: m.borum, moon: m.moon, fresh: fresh && !REDUCE && (m.stars.length + m.over.length) ? performance.now() + 350 : 0,
      freshIdx: lw && lw.got && lw.month && lw.month.ym === m.ym ? lw.index : null, m: m };
  }
  function countText(m) {
    var w = m.walks ? m.walks.length : m.stars.length + m.over.length;
    return '별 ' + w + '개 · ' + m.days + '일';
  }

  function milestone(m) { return m.allDays ? '보름달이 떴어요' : m.milky ? '은하수가 흘러요' : m.borum ? '보름을 채웠어요' : m.full ? '별자리를 완성했어요' : ''; }   // 11/30 이름 줄이기 — '눈을 떴어요' → 쉬운 말
  function monthLabel(ym) { return Number(ym.slice(5, 7)) + '월'; }

  // ── 아지트 창가 작은 하늘 ──
  function thumb(cv) {
    if (!cv) return;
    var dpr = Math.min(3, window.devicePixelRatio || 1), cw = cv.clientWidth || 56, ch = cv.clientHeight || 56;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    metDay();
    var st = stateNow(false), sky = new Sky(cv.width, cv.height, dpr * 0.6, st);
    sky.draw(cv.getContext('2d'), 0);
  }

  // ── 큰 하늘 판 ──
  var CSS = '.wst-back{position:fixed;inset:0;z-index:1150;background:rgba(10,8,30,.55);display:flex;align-items:flex-end;justify-content:center}' +
    '.wst-sheet{width:100%;max-width:440px;max-height:96vh;max-height:96dvh;overflow:auto;background:var(--panel,#fff);color:var(--ink,#222);border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box}' +
    '.wst-h{display:flex;align-items:baseline;gap:8px;margin:0 0 2px}.wst-h b{font-size:18px;font-weight:900}.wst-h span{margin-left:auto;font-size:15px;font-weight:800;color:var(--accent,#e0457b)}' +
    '.wst-sub{margin:0 0 10px;font-size:15px;color:var(--ink-soft,#666);line-height:1.45}' +
    '.wst-sky{position:relative;border-radius:14px;overflow:hidden;background:#0b0a24}.wst-sky canvas{display:block;width:100%}' +
    '.wst-tag{position:absolute;left:10px;bottom:8px;font-size:13px;font-weight:800;color:#ffe7a8;background:rgba(20,16,50,.55);padding:3px 7px;border-radius:999px;pointer-events:none}' +
    '.wst-pop{position:absolute;max-width:200px;font-size:14px;line-height:1.4;color:#fff;background:rgba(20,16,50,.86);border:1px solid rgba(255,255,255,.18);padding:6px 9px;border-radius:10px;pointer-events:none}' +
    '.wst-empty{margin:10px 0 0;font-size:15px;line-height:1.5;color:var(--ink,#222);background:var(--hl,#fff0f6);padding:10px 12px;border-radius:12px}' +
    '.wst-rule{margin:10px 0 0;font-size:14px;color:var(--ink-soft,#666);line-height:1.5}' +
    '.wst-3d{display:block;margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--accent,#17123f);color:var(--panel,#fff);font-weight:900;font-size:16px;text-decoration:none;text-align:center}' +
    '.wst-btns{display:flex;gap:8px;margin-top:12px}.wst-btns button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line,#ddd);background:var(--bg,#fafafa);color:var(--ink,#222);font:inherit;font-size:16px;font-weight:800}' +
    '.wst-btns button.main{background:var(--accent,#e0457b);border-color:var(--accent,#e0457b);color:var(--panel,#fff)}';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtDay(k) { return Number(k.slice(5, 7)) + '월 ' + Number(k.slice(8, 10)) + '일'; }

  // 이번 달 어디까지 왔나 — 보름 → 25일 은하수 → 하루도 안 빠지면 보름달
  function goalText(m) {
    var who = dogName() || '우리 개';
    if (m.allDays) return '한 달 내내 함께 걸었어요. 하늘에 보름달이 떴어요.';
    if (m.milky) return m.days + '일 걸어 은하수가 흘러요.';
    // 11/29 규칙 한 곳 — 규칙 설명 대신 다음까지 며칠만(규칙은 보상 받는 법 #constellation)
    if (m.borum) return '보름을 채웠어요 · 은하수까지 ' + (MILKY - m.days) + '일';
    if (m.full) return who + ' 별자리 완성 · 보름까지 ' + (BORUM - m.days) + '일';
    return who + ' 별자리 완성까지 ' + (DAYS - m.days) + '일';
  }

  // ── 그날의 산책 별 카드(1번 — 11/27 가르시아가 보낸 "오늘의 산책 별" 그림 모양) — 1080×1350, 저장·공유도 이 그림 ──
  // 큰 별(색 = 시간대, 반짝이·둘레 빛 = 걸은 분) · 날짜 · 걸은 시간 · 거리(시간만 잰 날은 시간대) · 그날 산책 횟수 · 우리 개 한마디 · 홍보 두 줄
  var CARD_STAR = [   // 시간대(TOD 순서)별 별 색 — 밝은 곳 · 몸 · 가장자리 · 테두리
    ['#fff6c4', '#ffd24a', '#f2a93b', '#e0822f'], ['#ffffff', '#ffe58a', '#f5c64a', '#e2a13a'],
    ['#fff1d6', '#ffc46b', '#f0a040', '#d47f2a'], ['#eef6ff', '#a7cdff', '#6aa6f0', '#477fd2']
  ];
  var THANKS = ['오늘도 함께 걸어 줘서 고마워.', '같이 걸어서 좋았어. 내일도 가자!', '오늘 냄새 최고였어. 킁킁.', '너랑 걷는 시간이 제일 좋아.', '발바닥이 신났어. 또 나가자!'];
  // 그날 별 — s = 그날 첫 산책(카드에 그리는 별), nth = 이달 몇 번째 걸은 날(11/29 — stars 자리는 하루 두 점쯤이라 날 순서가 아니다)
  function dayStar(date) {
    var m = month(null, date.slice(0, 7)), all = m.stars.concat(m.over), days = {};
    for (var i = 0; i < all.length; i++) if (all[i].date === date) {
      m.walks.forEach(function (w) { if (w.date <= date) days[w.date] = 1; });
      return { s: all[i], nth: Object.keys(days).length, m: m };
    }
    return null;
  }
  function starPath(g, cx, cy, R, r, rot) {
    g.beginPath();
    for (var i = 0; i < 10; i++) { var a = rot + i * Math.PI / 5, rr = i % 2 ? r : R; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath();
  }
  function sparkle(g, x, y, R, col) {   // 네 갈래 반짝이
    g.fillStyle = col; g.beginPath();
    g.moveTo(x, y - R); g.quadraticCurveTo(x + R * 0.16, y - R * 0.16, x + R, y); g.quadraticCurveTo(x + R * 0.16, y + R * 0.16, x, y + R);
    g.quadraticCurveTo(x - R * 0.16, y + R * 0.16, x - R, y); g.quadraticCurveTo(x - R * 0.16, y - R * 0.16, x, y - R); g.fill();
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function dayCard(date) {
    var hit = dayStar(date); if (!hit) return null;
    var st = hit.s, W = 1080, H = 1350, b = brand(), today = dateKey(new Date());
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), font = 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    var tod = todOf(st.h), col = CARD_STAR[TOD.indexOf(tod)] || CARD_STAR[0], tier = sizeIdx(st.min), r = rng(parseInt(date.replace(/-/g, ''), 10) || 7);
    g.fillStyle = '#111a33'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffd38a'; g.font = '900 52px ' + font;
    g.fillText(date === today ? '오늘의 산책 별' : fmtDay(date) + '의 산책 별', W / 2, 100);
    // 하늘 칸 — 가운데 보랏빛 + 빛살 + 잔별
    var sx = 48, sy = 140, sw = W - 96, sh = 700, cx = W / 2, cy = sy + sh / 2;
    g.save(); rrect(g, sx, sy, sw, sh, 40); g.clip();
    var bgd = g.createLinearGradient(0, sy, 0, sy + sh); bgd.addColorStop(0, '#0a0b26'); bgd.addColorStop(1, '#151240'); g.fillStyle = bgd; g.fillRect(sx, sy, sw, sh);
    var glow = g.createRadialGradient(cx, cy, 0, cx, cy, sh * 0.62); glow.addColorStop(0, 'rgba(98, 84, 200, ' + (0.55 + 0.1 * tier) + ')'); glow.addColorStop(1, 'rgba(60, 50, 150, 0)');
    g.fillStyle = glow; g.fillRect(sx, sy, sw, sh);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 18; k++) {   // 빛살
      var a0 = k * Math.PI / 9 + 0.1, a1 = a0 + Math.PI / 30 + r() * 0.04, L = sh * 0.95;
      g.fillStyle = 'rgba(140, 125, 255, ' + (0.05 + 0.02 * tier).toFixed(3) + ')';
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * L, cy + Math.sin(a0) * L); g.lineTo(cx + Math.cos(a1) * L, cy + Math.sin(a1) * L); g.closePath(); g.fill();
    }
    g.restore();
    for (k = 0; k < 170; k++) {   // 잔별
      var px = sx + r() * sw, py = sy + r() * sh, ps = Math.pow(r(), 3);
      if (Math.hypot(px - cx, py - cy) < 240) continue;
      g.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.6 * ps).toFixed(3) + ')'; g.beginPath(); g.arc(px, py, 1.4 + ps * 3.2, 0, 7); g.fill();
    }
    // 큰 별 — 둘레 빛 → 테두리 → 몸(둥근 끝) → 윗면 빛
    var R = 168 + tier * 12, ri = R * 0.5, rot = -Math.PI / 2;
    var halo = g.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * (1.9 + 0.2 * tier)); halo.addColorStop(0, col[1] + 'aa'); halo.addColorStop(1, col[1] + '00');
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R * (1.9 + 0.2 * tier), 0, 7); g.fill();
    g.lineJoin = 'round';
    starPath(g, cx, cy + 6, R, ri, rot); g.strokeStyle = col[3]; g.lineWidth = 34; g.stroke();
    var body = g.createRadialGradient(cx - R * 0.25, cy - R * 0.35, R * 0.05, cx, cy, R * 1.05);
    body.addColorStop(0, col[0]); body.addColorStop(0.45, col[1]); body.addColorStop(1, col[2]);
    starPath(g, cx, cy, R, ri, rot); g.strokeStyle = col[1]; g.lineWidth = 22; g.stroke(); g.fillStyle = body; g.fill();
    g.save(); starPath(g, cx, cy, R * 0.62, ri * 0.62, rot); g.clip();
    var shine = g.createLinearGradient(cx, cy - R * 0.7, cx, cy + R * 0.2); shine.addColorStop(0, 'rgba(255,255,255,0.55)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = shine; g.fillRect(cx - R, cy - R, R * 2, R * 1.2); g.restore();
    // 반짝이 — 오래 걸을수록 많이
    var spots = [[-1.25, -0.85, 0.42], [1.05, -0.95, 0.28], [1.42, 0.35, 0.36], [-1.4, 0.45, 0.24], [-0.2, 1.3, 0.24], [0.55, 1.25, 0.18]];
    for (k = 0; k < 2 + tier && k < spots.length; k++) sparkle(g, cx + spots[k][0] * R, cy + spots[k][1] * R, spots[k][2] * R, 'rgba(255, 246, 214, 0.95)');
    g.restore();
    // 하늘 칸 왼쪽 위 — 이달 몇 번째 걸은 날의 별(눈 뜬 별 = DAYS일째 — 11/28 걸은 날 8일 완성)
    var mm = hit.m, nth = hit.nth;
    var tag = monthLabel(date.slice(0, 7)) + ' · ' + nth + '일째 별' + (mm.allDays && nth === mm.dim ? ' · 보름달' : nth === MILKY ? ' · 은하수' : nth === DAYS ? ' · 별자리 완성' : '');
    g.font = '800 30px ' + font; var tw = g.measureText(tag).width + 40;
    g.fillStyle = 'rgba(255,255,255,0.14)'; rrect(g, sx + 26, sy + 24, tw, 52, 26); g.fill();
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.fillText(tag, sx + 46, sy + 61); g.textAlign = 'center';
    // 날짜 · 숫자 셋 · 한마디
    var d = date.split('-');
    g.fillStyle = '#ffd38a'; g.font = '900 64px ' + font; g.fillText(d[0] + '년 ' + Number(d[1]) + '월 ' + Number(d[2]) + '일', W / 2, 940);
    var hm = st.min >= 60 ? Math.floor(st.min / 60) + '시간' + (st.min % 60 ? ' ' + st.min % 60 + '분' : '') : st.min + '분';
    var cols = [[hm, '산책 시간'], st.km >= 0.05 ? [(Math.round(st.km * 10) / 10) + 'km', '산책 거리'] : [tod.name, '산책 시간대'], [st.n + '회', '산책 횟수']];
    cols.forEach(function (cc, i) {
      var x = W / 2 + (i - 1) * 330;
      g.fillStyle = '#ffd38a'; g.font = '900 52px ' + font; g.fillText(cc[0], x, 1040);
      g.fillStyle = '#c3cbe2'; g.font = '700 32px ' + font; g.fillText(cc[1], x, 1092);
    });
    var who = dogName(), line = THANKS[Math.floor(r() * THANKS.length)];
    g.fillStyle = '#eef1fb'; g.font = '700 38px ' + font; g.fillText((who ? who + ': ' : '') + line, W / 2, 1176);
    // 홍보 두 줄(밖에 나가는 그림 — site-config.js brand)
    g.fillStyle = '#ff8fbf'; g.font = '900 40px ' + font; g.fillText(b.name, W / 2, 1262);
    g.fillStyle = '#9aa6c4'; g.font = '700 28px ' + font; g.fillText(b.tagline, W / 2, 1306);
    g.textAlign = 'left';
    return c;
  }
  // 큰 그림을 화면 크기로 곱게(반씩 줄여 — canvas-view.js와 같은 셈, 이 파일만 읽는 화면에서도)
  function fitTo(big, w, h) {
    var cur = big;
    while (cur.width / 2 >= w && cur.height / 2 >= h) {
      var t = document.createElement('canvas'); t.width = Math.round(cur.width / 2); t.height = Math.round(cur.height / 2);
      var tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(cur, 0, 0, t.width, t.height); cur = t;
    }
    var v = document.createElement('canvas'); v.width = w; v.height = h;
    var vg = v.getContext('2d'); vg.imageSmoothingQuality = 'high'; vg.drawImage(cur, 0, 0, w, h);
    return v;
  }
  var CARD_CSS = '.wsc-back{position:fixed;inset:0;z-index:1160;background:rgba(6,6,22,.92);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}' +
    '.wsc-box{position:relative;width:100%;max-width:400px}.wsc-view{border-radius:18px;overflow:hidden;line-height:0;background:#111a33}.wsc-view canvas{display:block;width:100%;height:auto}' +
    '.wsc-x{position:absolute;right:8px;top:8px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:18px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.wsc-btns{display:flex;gap:8px;margin-top:10px}.wsc-btns button,.wsc-btns a{flex:1;min-height:46px;display:flex;align-items:center;justify-content:center;border-radius:12px;border:0;background:#2b3358;color:#fff;font:inherit;font-size:16px;font-weight:800;text-decoration:none;white-space:nowrap;cursor:pointer}' +
    '.wsc-btns .main{background:#ffe08a;color:#2a2140}';
  // openDay('YYYY-MM-DD', { skyLink: 아지트 창가로 가는 주소 }) — 그날 별이 없으면 null
  function openDay(date, opts) {
    opts = opts || {};
    var ds = dayStar(date); if (!ds) return null;
    // 12/04 밤 가르시아 "별을 누르면 2D 사진 허접하게" — 새 공유 사진(star-card.js)이 있는 화면이면 그걸로, 없으면 예전 별 카드
    if (window.WalsonStarCard && WalsonStarCard.share && ds.s.walk) return WalsonStarCard.share(ds.s.walk) || {};
    if (!document.getElementById('wsc-css')) { var stl = document.createElement('style'); stl.id = 'wsc-css'; stl.textContent = CARD_CSS; document.head.appendChild(stl); }
    var back = document.createElement('div'); back.className = 'wsc-back';
    back.innerHTML = '<div class="wsc-box" role="dialog" aria-modal="true" aria-label="' + esc(fmtDay(date)) + '의 산책 별"><div class="wsc-view"></div>' +
      '<button type="button" class="wsc-x" data-a="close" aria-label="닫기"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" style="display:block"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>' +
      '<div class="wsc-btns"><button type="button" data-a="save">저장</button><button type="button" data-a="share" class="main">공유</button>' +
      (opts.skyLink ? '<a href="' + esc(opts.skyLink) + '">하늘에서 보기</a>' : '') + '</div></div>';
    document.body.appendChild(back);
    var view = back.querySelector('.wsc-view'), big = null;
    function paint() {
      big = dayCard(date); if (!big) return;
      var cw = view.clientWidth || 360, dpr = Math.min(3, window.devicePixelRatio || 1), vw = Math.round(cw * dpr), vh = Math.round(vw * big.height / big.width);
      var v = fitTo(big, vw, vh); v.setAttribute('role', 'img'); v.setAttribute('aria-label', fmtDay(date) + ' 산책 별 — ' + dayStar(date).s.min + '분');
      view.textContent = ''; view.appendChild(v);
    }
    paint();
    if (document.fonts && document.fonts.load) document.fonts.load('900 52px Pretendard').then(function () { if (back.parentNode) paint(); }, function () {});
    function close() { back.remove(); document.removeEventListener('keydown', onKey, true); }
    function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    document.addEventListener('keydown', onKey, true);
    // 창문을 손가락으로 떼는 순간 판이 뜨니, 뒤따라오는 클릭(같은 자리)이 판을 바로 닫거나 별을 누르지 않게 잠깐 막는다(12/03)
    var born = Date.now();
    back.addEventListener('click', function (e) { if (Date.now() - born < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
    back.addEventListener('click', function (e) {
      if (e.target === back) { close(); return; }
      var ab = e.target && e.target.closest && e.target.closest('[data-a]'), a = ab && ab.getAttribute('data-a');   // 12/04 버튼 안 그림(svg)을 눌러도
      if (a === 'close') close();
      else if ((a === 'save' || a === 'share') && big && window.WalsonSave) {
        var file = 'walson-star-' + date + '.png';
        if (a === 'save') WalsonSave.save(big, file);
        else WalsonSave.share(big, file, (dogName() || '우리 개') + '와 ' + fmtDay(date) + ' 산책 별 ✦\n' + brand().name + ' — ' + brand().tagline + '\n' + appUrl());
      }
    });
    return { close: close };
  }

  function rotated() { return document.body.classList.contains('azit-rot'); }   // 아지트 세로 휴대폰 전체 보기 — 판이 90도 돌아 있다
  function open(opts) {
    opts = opts || {};
    if (!document.getElementById('wst-css')) { var stl = document.createElement('style'); stl.id = 'wst-css'; stl.textContent = CSS; document.head.appendChild(stl); }
    var met = metDay(), st = stateNow(!!opts.fresh), m = st.m, nm = starName(), n = m.stars.length + m.over.length;
    var back = document.createElement('div'); back.className = 'wst-back';
    back.innerHTML = '<div class="wst-sheet" role="dialog" aria-modal="true" aria-label="이번 달 별자리">' +
      '<p class="wst-h"><b>' + esc(monthLabel(m.ym)) + ' 하늘 · ' + esc(nm) + '</b><span>' + esc(countText(m)) + '</span></p>' +
      '<p class="wst-sub">' + esc(goalText(m)) + '</p>' +
      '<div class="wst-sky"><canvas aria-label="이번 달 별자리 하늘"></canvas><span class="wst-tag">노란 별 · 우리가 만난 날 ' + esc(fmtDay(met)) + '</span></div>' +
      (n ? '' : '<p class="wst-empty">노란 별은 우리가 만난 날 별이에요. 산책하고 오면 창밖에 첫 별이 떠요.</p>') +
      '<p class="wst-rule"><a href="rewards.html#stars" style="color:inherit;font-weight:800">보상 받는 법 ›</a></p>' +   // 11/29 4단계 — 별 누르기는 손가락으로(아래)   // 11/29 옛 규칙 줄(걸은 날마다 1개·보름 완성) 뺌 — 규칙은 보상 받는 법 한 곳
      // 별이 아직 없으면 공유는 숨긴다 — 처음 온 사람에게 "보내기"부터 보이지 않게(11/27). 3D는 앞으로 생길 얼굴 윤곽이 보여서 둔다
      '<a class="wst-3d" href="sky.html">✦ 하늘을 3D로 둘러보기 ›</a>' +
      '<div class="wst-btns">' + (n ? '<button type="button" data-a="save">저장</button><button type="button" data-a="share" class="main">공유</button>' : '') +
      '<button type="button" data-a="close">닫기</button></div></div>';
    document.body.appendChild(back);
    var box = back.querySelector('.wst-sky'), cv = box.querySelector('canvas');
    var dpr = Math.min(3, window.devicePixelRatio || 1), cw = box.clientWidth || 340, chh = Math.round(cw * 0.95);
    if (rotated()) chh = Math.min(chh, Math.round(window.innerWidth * 0.5));   // 눕힌 판은 위아래가 짧다 — 하늘을 낮게(버튼까지 보이게)
    cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr); cv.style.height = chh + 'px';
    function mark() { st.marked = window.WalsonMemory ? st.stars.concat(st.over).map(function (x) { return x.walk ? WalsonMemory.has(x.walk) : false; }) : null; }
    mark();
    var sky = new Sky(cv.width, cv.height, dpr, st), g = cv.getContext('2d'), raf = 0, alive = true, popEl = null;
    function frame(now) { raf = 0; if (!alive) return; sky.draw(g, now); if (!REDUCE) raf = requestAnimationFrame(frame); }
    if (REDUCE) sky.draw(g, 0); else raf = requestAnimationFrame(frame);
    // 11/29 글자 줄이기 4단계 — 처음 한 번 가장 최근 별 위에 손가락(hint-hand.js가 있는 화면만, 밤하늘과 같은 key)
    (function () { var n = st.stars.length + st.over.length; if (window.WalsonHand && n && !rotated()) { var p = sky.pos(n - 1); WalsonHand.show(cv, { key: 'star-tap', kind: 'tap', at: [p.x / cv.width, p.y / cv.height], delay: 1400 }); } })();
    function close() { alive = false; if (raf) cancelAnimationFrame(raf); back.remove(); document.removeEventListener('keydown', onKey); if (opts.onClose) opts.onClose(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    // 별 누르기 → 그날 산책
    cv.addEventListener('click', function (e) {
      var rc = cv.getBoundingClientRect(), x, y;
      if (rotated()) { x = (e.clientY - rc.top) * cv.width / rc.height; y = (rc.right - e.clientX) * cv.height / rc.width; }   // 판째 90도 돈 아지트 전체 보기(12/03)
      else { x = (e.clientX - rc.left) * cv.width / rc.width; y = (e.clientY - rc.top) * cv.height / rc.height; }
      var all = st.stars.concat(st.over), best = -2, bd = 26 * dpr;
      if (Math.hypot(sky.met.x - x, sky.met.y - y) < bd) { best = -1; bd = Math.hypot(sky.met.x - x, sky.met.y - y); }
      for (var i = 0; i < all.length; i++) { var p = sky.pos(i), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } }
      if (popEl) { popEl.remove(); popEl = null; }
      if (best < -1) return;
      if (best >= 0) {
        // 별 기억 카드(11/28 — star-memory.js가 있는 [아지트]에서만): 그날의 하늘·기록·문장. 카드 안 [별 카드]로 아래 별 카드(저장·공유)
        var hit = all[best], ds = window.WalsonMemory && hit.walk ? dayStar(hit.date) : null;
        if (ds) {
          WalsonMemory.open(hit.walk, { nth: ds.nth, monthStars: ds.m.walks.map(function (x) { return x.walk; }), name: nm, dog: petId(),
            onChange: function () { mark(); if (REDUCE) sky.draw(g, 0); } });
          return;
        }
        openDay(hit.date); return;   // 11/27 별을 누르면 그날의 산책 별 카드
      }
      var html = '<b>우리가 만난 날 별</b><br>' + fmtDay(met) + ' — 왈슨에서 처음 만난 날', at = sky.met;
      popEl = document.createElement('div'); popEl.className = 'wst-pop'; popEl.innerHTML = html; box.appendChild(popEl);
      var left = at.x / dpr - 90, top = at.y / dpr + 14;
      popEl.style.left = Math.max(6, Math.min(cw - 206, left)) + 'px';
      popEl.style.top = (top + 60 > chh ? Math.max(6, at.y / dpr - 64) : top) + 'px';
    });
    // 창문을 손가락으로 떼는 순간 판이 뜨니, 뒤따라오는 클릭(같은 자리)이 판을 바로 닫거나 별을 누르지 않게 잠깐 막는다(12/03)
    var born = Date.now();
    back.addEventListener('click', function (e) { if (Date.now() - born < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
    back.addEventListener('click', function (e) {
      if (e.target === back) { close(); return; }
      var ab = e.target && e.target.closest && e.target.closest('[data-a]'), a = ab && ab.getAttribute('data-a');   // 12/04 버튼 안 그림(svg)을 눌러도
      if (a === 'close') close();
      else if (a === 'save' || a === 'share') {
        var c = card({ room: opts.room, st: st });
        var file = 'walson-sky-' + m.ym + '.png';
        if (a === 'save') { if (window.WalsonSave) WalsonSave.save(c, file); }
        else if (window.WalsonSave) WalsonSave.share(c, file, shareText(m));
      }
    });
    return { close: close };
  }
  function shareText(m) {
    var b = brand();
    // 별자리 진행 = 걸은 날 / DAYS일(예전 night.html 공유 글과 같게 — m.stars.length는 켜진 뼈대 점 수라 날이 아니다, 11/29)
    return (dogName() || '우리 개') + '와 ' + monthLabel(m.ym) + ' 산책 별자리 ' + Math.min(m.days, DAYS) + '/' + DAYS + '일 ✦\n' + b.name + ' — ' + b.tagline + '\n' + appUrl();
  }

  // 이번 달 별자리 모양을 다 재 두기(skyShot 앞 — 워킹패스처럼 별자리 화면을 안 거친 곳에서 그릴 때, 12/17). 늦어도 4초
  function prepShape() {
    var DS = window.WalsonDogStars; if (!DS) return Promise.resolve();
    var ym = ymOf(new Date()), id = dogId(), th = themeOf(ym), art = false;
    try { var a = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); art = !!(a && a.hi); } catch (e) {}
    var p = th === 'sit' && art ? Promise.resolve(DS.ensure()) : (DS.themed(DS.themeKey(th, id)) ? Promise.resolve() : Promise.resolve(DS.figUrl('t:' + DS.themeKey(th, id))));
    return Promise.race([p.catch(function () {}), new Promise(function (ok) { setTimeout(ok, 4000); })]);
  }
  // 이번 달 별자리만 그린 한 장(12/17 우리 개 자랑 링크 — dog-show.js가 webp로 구워 보냄). 글자 없음, 받는 화면(show.html)이 숫자를 따로 씀
  function skyShot(W, H) {
    var st = stateNow(false), m = st.m || month(), c = document.createElement('canvas'); c.width = W; c.height = H;
    var sky = new Sky(W, H, W / 415, { dog: st.dog, ym: m.ym, stars: st.stars, over: st.over, milky: st.milky, moon: st.moon, fresh: 0 },
      { x: W * 0.12, y: H * 0.1, w: W * 0.76, h: H * 0.8 });
    sky.draw(c.getContext('2d'), 1200);
    return c;
  }

  // ── 한 장 그림(⑤) — 1080×1350: 하늘 + (있으면) 아지트 방 + 제목 + 홍보 두 줄 + 앱 주소(글자, QR 아님) ──
  function card(o) {
    o = o || {};
    var st = o.st || stateNow(false), m = st.m || month(), W = 1080, H = 1350, b = brand();
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    var room = o.room && o.room.width ? o.room : null;
    // 방이 있으면: 하늘(위 590) → 방(가로 꽉) → 홍보 두 줄·주소. 없으면 하늘을 크게. 별자리는 오른쪽, 제목은 왼쪽 아래(겹치지 않게)
    var skyH = room ? 590 : 1010;
    var box = room ? { x: W * 0.42, y: skyH * 0.2, w: W * 0.46, h: skyH * 0.72 } : null;
    var sky = new Sky(W, skyH, 2.6, { dog: st.dog, ym: m.ym, stars: st.stars, over: st.over, milky: st.milky, moon: st.moon, fresh: 0 }, box);
    sky.draw(g, 1200);
    g.setTransform(1, 0, 0, 1, 0, 0);
    var font = 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    // 하늘 위 글자
    g.textBaseline = 'alphabetic';
    g.fillStyle = 'rgba(255,255,255,.96)'; g.font = '900 64px ' + font;
    g.fillText(monthLabel(m.ym) + ' 하늘', 56, skyH - 150);
    g.font = '900 48px ' + font; g.fillText(starName(), 56, skyH - 88);
    g.fillStyle = 'rgba(255,209,230,.95)'; g.font = '800 32px ' + font;
    g.fillText(countText(m) + (milestone(m) ? ' · ' + milestone(m) : ''), 56, skyH - 38);
    // 아래 판
    g.fillStyle = '#fff6fa'; g.fillRect(0, skyH, W, H - skyH);
    if (room) {
      var rw = W - 64, rh = Math.round(rw * room.height / room.width), maxH = H - skyH - 200;
      if (rh > maxH) { rh = maxH; rw = Math.round(rh * room.width / room.height); }
      var rx = (W - rw) / 2, ry = skyH + 28;
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.save(); g.beginPath(); if (g.roundRect) g.roundRect(rx, ry, rw, rh, 24); else g.rect(rx, ry, rw, rh); g.clip();
      g.drawImage(room, rx, ry, rw, rh); g.restore();
    }
    // 홍보 두 줄 + 주소(글자)
    g.textAlign = 'center';
    g.fillStyle = '#e0457b'; g.font = '900 60px ' + font; g.fillText(b.name, W / 2, H - 112);
    g.fillStyle = '#3a2a33'; g.font = '800 34px ' + font; g.fillText(b.tagline, W / 2, H - 64);
    g.fillStyle = '#8a7480'; g.font = '700 26px ' + font; g.fillText(appUrl().replace(/^https?:\/\//, ''), W / 2, H - 26);
    g.textAlign = 'left';
    return c;
  }

  window.WalsonStars = { isStar: function (w) { return starWalk(w, rewardCfg()); }, liveStar: liveStar, rescue: rescue, rescueState: rescueState, rescueLeft: rescueLeft, rescueMax: rescueMax, hasPhoto: hasPhoto, Sky: Sky, GOAL: GOAL, goalOf: goalOf, outlineShape: outlineShape, PER_DAY: PER_DAY, perDay: starsPerDay, MIN: MIN, MILKY: MILKY, month: month, lastWalkStar: lastWalkStar, metDay: metDay,
    starName: starName, countText: countText, goalText: goalText, thumb: thumb, open: open, card: card, skyShot: skyShot, prepShape: prepShape, todOf: todOf,
    DAYS: DAYS, BORUM: BORUM, dayCard: dayCard, openDay: openDay, dogId: dogId, petId: petId, dogName: dogName, fmtDay: fmtDay, milestone: milestone,
    // 3D 하늘(sky.html)이 같이 쓰는 것
    sky: sky, skyCount: skyCount, encode: encode, decode: decode, shareUrl: shareUrl, shapePoints: shapePoints, shapeFin: shapeFin, shapeReady: shapeReady, shapeEdges: shapeEdges, shapePaths: shapePaths, shapeOutline: shapeOutline, strokePoly: strokePoly, figUrl: figUrl, shapeNew: function (id, ym) { return !!newShape(id, ym); }, themeOf: themeOf, themeName: function (ym) { return THEME_NAME[themeOf(ym)]; }, starSize: starSize,
    rng: rng, SkyCanvas: Sky, MET_C: MET_C, brand: brand, appUrl: appUrl };
})();
