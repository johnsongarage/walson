// 산책 영화(월정산) 장면 고르기 — 전역 window.WalsonFilm (2026-12-21)
// 12/21 가르시아 "한 달 정산은 영화 틀어 주는 게 맞다" → "실제 기록 연결부터" (hq DECISIONS 12/21 — 완성 순간 보상 + 다음 달 개봉·공유, 첫 달은 예고편).
// 그 달 별 산책(walk-stars.js month — 별을 받은 산책만)을 이 휴대폰 기록에서 읽어 장면 8개 안쪽을 고른다.
//   읽는 것: 날짜·시작 시각·분·km · 응가(poopMarks 수 또는 끝 답 poop) · 소변(peeMarks 수) · 냄새(끝 답 sniff 1~5) · 친구(friendMarks·있었던 일 friend·그날 도감에 넣은 친구 이름)
//            · 하늘(weather) · 있었던 일(did) · 내 한 줄(star-memory.js mine · 산책 중 한 줄 notes) · 사진 열쇠(walk-photos.js keysOf)
//   안 읽는 것: 걸은 길·좌표·핀·공원 이름 — 영화는 공유되니까 위치는 하나도 안 씀.
//   보내는 것 없음(사진도 이 휴대폰 IndexedDB에서 그 자리에서만 꺼냄).
// 필요한 파일(먼저): store.js · walk-photos.js · walk-stars.js · star-memory.js (azit-room.js가 있으면 우리 개 견종을 읽음)
(function () {
  'use strict';
  var MAX = 8;   // 영화 장면 수(위)
  var TOD = [{ n: '아침', bg: 'dawn', from: 5, to: 11 }, { n: '낮', bg: 'day', from: 11, to: 17 }, { n: '저녁', bg: 'dusk', from: 17, to: 20 }, { n: '밤', bg: 'night', from: 20, to: 29 }];
  function todOf(h) { for (var i = 0; i < 3; i++) if (h >= TOD[i].from && h < TOD[i].to) return TOD[i]; return TOD[3]; }
  // 친구 견종은 기록에 없어서(도감엔 크기만) 크기에 맞는 견종을 이름으로 하나 고정해 그림 — 문장엔 견종 이름을 안 씀
  var FRIEND_BY_SIZE = { small: ['pom', 'poodle', 'chihuahua', 'yorkie', 'bichon'], medium: ['shiba', 'corgi', 'beagle', 'schnauzer'], large: ['golden', 'jindo', 'husky', 'bordercollie'] };
  function hashOf(s) { var h = 7; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function S() { return window.WalsonStars; }

  // ── 기록 하나 → 영화 재료(위치 없음) ──
  function dexMet(date) {   // 그날 도감에 넣은(처음 만났거나 마지막으로 만난) 친구
    try {
      var dex = JSON.parse(localStorage.getItem((window.WalsonStore && WalsonStore.KEYS && WalsonStore.KEYS.dex) || 'petwalk_dex') || '[]');
      return (Array.isArray(dex) ? dex : []).filter(function (d) { return d && (d.first === date || d.last === date); });
    } catch (e) { return []; }
  }
  function lineOf(w) {
    try { var my = window.WalsonMemory && WalsonMemory.mine(w); if (my && my.line) return String(my.line); } catch (e) {}
    if (Array.isArray(w.notes)) { var t = w.notes.map(function (n) { return n && n.text; }).filter(Boolean)[0]; if (t) return String(t); }
    return '';
  }
  function photoKeys(w) { try { return window.WalkPhotos ? WalkPhotos.keysOf(w) : (w.photoKey ? [w.photoKey] : []); } catch (e) { return []; } }
  function fromWalk(one, mineDog) {   // one = WalsonStars.month().walks 한 칸 { date, min, km, h, walk }
    var w = one.walk || {}, did = Array.isArray(w.did) ? w.did : [];
    var friends = dexMet(one.date), fm = Array.isArray(w.friendMarks) ? w.friendMarks.length : 0, f = null;
    if (friends.length || fm || did.indexOf('friend') >= 0) {
      var fd = friends[0] || null, pool = FRIEND_BY_SIZE[fd && fd.s] || FRIEND_BY_SIZE.small;
      pool = pool.filter(function (b) { return b !== mineDog; });
      f = { name: fd && fd.n ? String(fd.n).slice(0, 8) : '', breed: pool[hashOf((fd && fd.n) || one.date) % pool.length] };
    }
    return {
      walk: w, date: one.date, d: Number(one.date.slice(8, 10)), h: one.h == null ? 18 : one.h, min: one.min || 0, km: Number(one.km) || 0,
      poop: Array.isArray(w.poopMarks) ? w.poopMarks.length : Math.round(Number(w.poop) || 0),
      pee: (Array.isArray(w.peeMarks) ? w.peeMarks.length : 0) + (Number(w.peeNoSpot) || 0),   // peeNoSpot: 자리를 못 받은 소변(go.html)
      sniff: Math.round(Number(w.sniff) || 0),   // 끝 답 1~5(안 골랐으면 0)
      friend: f, weather: w.weather || '', did: did, line: lineOf(w), photos: photoKeys(w)
    };
  }

  // ── 장면 고르기 — 점수 높은 순으로 MAX개(같은 종류는 하나 고를 때마다 점수 깎음), 보여 주는 건 날짜 순 ──
  //   사진 5 · 내 한 줄 3 · 친구 3 · 가장 오래 2 · 그 달 마지막 2 · 별자리 완성한 날 2 · 눈·비 1.5 · 새 길 1.5 · 응가 0.5 · 냄새 0.2×단계 · 분/60
  function kindOf(x, longest) {
    if (x.friend) return 'friend';
    if (x.did.indexOf('carry') >= 0) return 'carry';       // 12/22 걷지 않은 외출 — '걸었어요' 자막 대신
    if (x.did.indexOf('stroller') >= 0) return 'stroller';
    if (x === longest) return 'long';
    if (x.weather === 'snow' || x.weather === 'rain') return x.weather;
    if (x.did.indexOf('new') >= 0) return 'new';
    if (x.did.indexOf('run') >= 0) return 'run';
    if (x.sniff >= 4) return 'sniff';
    if (x.poop) return 'poop';
    if (x.did.indexOf('rest') >= 0) return 'rest';
    return 'plain';
  }
  function pick(list, opt) {
    opt = opt || {}; var max = opt.max || MAX, days = opt.doneDay || 0;
    if (!list.length) return [];
    var longest = list.reduce(function (a, x) { return x.min > a.min ? x : a; }, list[0]), last = list[list.length - 1];
    var seenDay = {}, nDay = 0, doneOne = null;
    list.forEach(function (x) { if (!seenDay[x.date]) { seenDay[x.date] = 1; nDay++; if (days && nDay === days) doneOne = x; } });
    var rows = list.map(function (x, i) {
      var sc = x.min / 60 + x.sniff * 0.2 + (x.poop ? 0.5 : 0), why = [];
      if (x.photos.length) { sc += 5; why.push('사진'); }
      if (x.line) { sc += 3; why.push('한 줄'); }
      if (x.friend) { sc += 3; why.push('친구'); }
      if (x === longest) { sc += 2; why.push('가장 오래'); }
      if (x === last) { sc += 2; why.push('마지막 산책'); }
      if (x === doneOne) { sc += 2; why.push('별자리 완성한 날'); }
      if (x.weather === 'snow' || x.weather === 'rain') { sc += 1.5; why.push(x.weather === 'snow' ? '눈' : '비'); }
      if (x.did.indexOf('new') >= 0) { sc += 1.5; why.push('새 길'); }
      return { x: x, i: i, sc: sc, why: why, kind: kindOf(x, longest), longest: x === longest, done: x === doneOne };
    });
    var left = rows.slice(), top = [];
    while (top.length < max && left.length) {
      left.sort(function (a, b) { return b.sc - a.sc; });
      var o = left.shift(); top.push(o);
      left.forEach(function (r) { if (r.kind === o.kind) r.sc -= 2.5; });
    }
    return top.sort(function (a, b) { return a.i - b.i; });
  }

  // ── 장면 하나 — 사진 없는 날 그림(그날 시간대 배경 + 한 일로 고른 동작) · 자막 ──
  var LINES = {
    friend: function (x) { return (x.friend.name ? x.friend.name + josa(x.friend.name, '를', '을') : '친구를') + ' 만나 코 인사했어요'; },
    carry: function () { return '품에 안겨 바람을 쐤어요'; },
    stroller: function () { return '개모차 타고 동네 구경'; },
    long: function (x) { return x.min + '분, 이번 달 가장 오래 걸은 날'; },
    snow: function () { return '눈을 맞으며 같이 걸었어요'; },
    rain: function () { return '빗속에서도 산책은 빼먹지 않았어요'; },
    new: function () { return '처음 가 본 길로 나섰어요'; },
    run: function () { return '신나게 뛰었어요'; },
    rest: function () { return '쉬엄쉬엄, 우리 속도로'; },
    sniff: function (x, t) { return { 아침: '아침 화단 냄새를 실컷 맡았어요', 낮: '햇살 아래 냄새 탐정이 됐어요', 저녁: '노을 지는 길에서 킁킁, 또 킁킁', 밤: '밤 냄새를 하나하나 맡았어요' }[t.n]; },
    poop: function (x, t) { return { 아침: '아침부터 시원하게 해결!', 낮: '시원하게 해결하고 가볍게', 저녁: '저녁 산책, 시원하게 해결!', 밤: '밤 산책, 할 일은 다 했어요' }[t.n]; },
    plain: function (x, t) { return { 아침: '아침 공기 마시며 천천히', 낮: '햇살 좋은 길을 천천히 걸었어요', 저녁: '노을 지는 길을 같이 걸었어요', 밤: '조용한 밤길을 둘이 걸었어요' }[t.n]; }
  };
  var POSE = { friend: 'stand', carry: 'stand', stroller: 'stand', long: 'walk', snow: 'stand', rain: 'stand', new: 'walk', run: 'walk', rest: 'lie', sniff: 'sniff', poop: 'poop', plain: 'stand' };
  function josa(n, a, b) { var c = n.charCodeAt(n.length - 1); return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? b : a; }
  function scenes(rows) {
    var prev = null;
    return rows.map(function (r, k) {
      var x = r.x, t = todOf(x.h), pose = POSE[r.kind];
      if (r.kind === 'plain') pose = ['stand', 'beg', 'bow'][k % 3];
      if (pose === prev && pose !== 'walk') pose = pose === 'stand' ? 'beg' : 'stand';
      prev = pose;
      return {
        x: x, why: r.why, kind: r.kind, done: r.done,
        bg: x.weather === 'rain' || x.weather === 'snow' ? 'cloudy' : t.bg, tod: t.n, pose: pose, flip: k % 4 === 3,
        friend: x.friend, photo: x.photos[0] || null,
        d: Number(x.date.slice(5, 7)) + '월 ' + x.d + '일', m: x.min,
        line: x.line || LINES[r.kind](x, t)
      };
    });
  }

  // ── 한 달 ── ym 'YYYY-MM'
  function myDog() { try { return S() ? S().dogId() : 'pom'; } catch (e) { return 'pom'; } }
  function month(ym, opt) {
    opt = opt || {};
    var st = S(), m = st ? st.month(null, ym) : { walks: [] }, dog = opt.dog || myDog();
    var list = (m.walks || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.h || 0) - (b.h || 0); }).map(function (o) { return fromWalk(o, dog); });
    return plan(list, { ym: ym, dog: dog, max: opt.max, doneDay: (st && st.DAYS) || 8 });
  }
  function plan(list, o) {
    var days = {}; list.forEach(function (x) { days[x.date] = 1; });
    var nDays = Object.keys(days).length, DAYS = o.doneDay || 8;
    var rows = pick(list, { max: o.max, doneDay: DAYS });
    return {
      ym: o.ym, dog: o.dog, list: list, scenes: scenes(rows),
      stats: { n: list.length, days: nDays, km: list.reduce(function (s, x) { return s + x.km; }, 0), min: list.reduce(function (s, x) { return s + x.min; }, 0),
        poop: list.reduce(function (s, x) { return s + x.poop; }, 0), friends: list.filter(function (x) { return x.friend; }).length },
      complete: nDays >= DAYS, need: Math.max(0, DAYS - nDays)
    };
  }
  // 별 산책이 있는 달(최신이 위)
  function months() {
    var out = {};
    try { (window.WalsonStore ? WalsonStore.walks() : []).forEach(function (w) { if (w && typeof w.date === 'string' && (!S() || S().isStar(w))) out[w.date.slice(0, 7)] = 1; }); } catch (e) {}
    return Object.keys(out).sort().reverse();
  }
  // 사진 열쇠 → 그림(이 휴대폰 IndexedDB에서만). 못 읽으면 null
  function photo(key) {
    if (!key || !window.WalkPhotos) return Promise.resolve(null);
    return WalkPhotos.get(key).then(function (blob) {
      if (!blob) return null;
      return new Promise(function (res) { var im = new Image(), u = URL.createObjectURL(blob); im.onload = function () { res(im); }; im.onerror = function () { URL.revokeObjectURL(u); res(null); }; im.src = u; });
    }, function () { return null; });
  }

  window.WalsonFilm = { MAX: MAX, month: month, months: months, plan: plan, photo: photo, todOf: todOf };
})();
