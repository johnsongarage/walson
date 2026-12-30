// 우리 개가 먼저 꺼내는 한마디 — 내가 한 일 장부(12/30 가르시아 "애완새가 여행 갔다 와서 켤 때마다 편지를 보내는 앱 … 말을 걸어오는 기능의 엔진 두뇌를 업그레이드"
//   → "골라 둔 말 장치로" → "B 장부로" → "설계대로 시안 만들기"). 같은 날 "앱에 넣기" — 아지트(azit.html, 연결은 dog-news-app.js)와 시안 dog-news-sian.html이 같이 쓴다. 브라우저 이름은 WalsonDogNews(WalsonNews는 새 소식 판 whatsnew.js 것).
// 앱이 진짜 아는 일 하나를 골라 하루 한마디. 한 번 꺼낸 일은 다시 안 꺼내고, 사흘 지난 일은 버리고, 같은 문장은 두 주 쉰다.
// 이 파일은 계산만 한다 — 화면·저장을 모름. 쓰는 쪽이 상태(State)를 읽어 주고, 돌려받은 새 상태를 적는다. 시험: node --test _dev/dog-news-test.mjs
//   State = { open 지난번 연 때, away 며칠 만에 {d 그날, n 며칠}, day 마지막으로 말한 날, ev 꺼낸 일 열쇠들, said {문장: 말한 날}, notes 소품·간식 메모 [{k, t, n}] }
(function (root) {
  'use strict';
  var KINDS = ['away', 'nth', 'long', 'short', 'hard', 'poop', 'walk', 'item', 'treat'];   // 센 차례
  var OLD = 3;            // 날 차이가 이만큼이면 낡은 일(아까·어제·그저께까지)
  var FRESH = 3 * 36e5;   // 방금 한 일은 이만큼 지난 뒤부터 — 산책 끝 한마디(walk-voice.js)가 방금 말했으므로
  var REST = 14;          // 같은 문장을 다시 안 하는 날 수(habit-talk-sian.html과 같게)
  var KEEP = 60;          // 꺼낸 일 열쇠를 기억하는 개수
  var LONG = 40, SHORT = 15;   // 분 — 긴 산책은 아지트 발도장 기준과 같게
  var NTH = [1, 10, 30, 50, 100, 200, 365];   // 기념할 번째(walk-go-say.js와 같게, 첫 산책 포함)
  var DAYS = { 2: '이틀', 3: '사흘', 4: '나흘', 5: '닷새', 6: '엿새', 7: '일주일' }, WHEN = ['아까', '어제', '그저께'];
  var HARD = { rain: '비 오는데', snow: '눈 오는데', late: '밤늦게' };

  // 대사 — 손으로 쓴 것만(12/30 가르시아가 시안에서 후보 108개 중 64개를 고름). 두 문장 안, 값이 들어가도 두 줄 안
  //   {w} 아까·어제·그저께 · {m} 분 · {d} 이틀…일주일·한참 · {n} 첫·N번째(nth) 또는 개수(treat) · {h} 비 오는데·눈 오는데·밤늦게
  //   값 자리 바로 뒤에 조사를 붙이지 않는다(받침이 값마다 달라서) — 띄어 쓰거나 '{w}가'·'{m}분'·'{n}개'만
  var LINES = {
    away: ['{d} 만이네. 문 앞에 있었던 건 우연이야.', '{d} 동안 네 냄새가 옅어졌어. 다시 묻혀 줘.', '{d} 만이야. 세고 있었던 건 아니야.', '왔네. {d} 밀린 꼬리 흔들기 지금 한다.', '{d} 만이네. 안 삐졌어. 조금만 삐졌어.'],
    nth: ['{w}가 우리 {n} 산책이었어. 나 세고 있었어.', '{w} {n} 산책 했지. 전봇대한테도 말해 놨어.', '{n} 산책 한 발이야. 만져 봐도 돼.', '{w} {n} 산책, 냄새까지 다 기억해.', '{w}가 {n} 산책이었어. 다음 것도 같이 가.'],
    long: ['{w} {m}분 걸었지. 발바닥이 아직 기억해.', '{w} 많이 걸어서 다리 하나는 아직 자.', '{w} {m}분이면 전봇대 소식을 다 읽은 거야.', '{w} 걷고 마신 물이 제일 맛있었어.', '{w} 오래 걸었지. 나는 다리가 네 개라 괜찮아.',
      '{w} {m}분 걸은 거, 동네에 다 소문냈어.', '{w} 오래 걸어서 네 걸음 소리 외웠어.'],
    short: ['{w} 산책 {m}분. 신발 신는 게 더 오래 걸렸어.', '{w} {m}분이면 전봇대 두 개야. 소식을 반만 읽었어.', '{w} {m}분이었지. 짧아도 나간 건 나간 거야.', '{w} 산책은 예고편이었지. 본편 기다릴게.', "{w} {m}분. 발바닥이 '벌써?' 그랬어.",
      '{w} 짧게 돈 거, 바빴구나. 봐줄게.', '{w} 나간 김에 한 바퀴 더 돌 줄 알았지.'],
    hard: ['{w} {h} 나가 줬지. 다 보고 있었어.', '{w} {h} 나갔지. 너도 나가고 싶었구나.', '{w} {h} 걸었잖아. 네 발도 닦았어?', '{w} {h} 나간 건 우리 둘만 알아.', '{w} {h} 나가 줘서 고마워. 한 번만 말할 거야.',
      '{w} {h} 같이 나간 거, 오래 기억할 거야.', '{w} {h} 걸은 길, 냄새가 평소랑 달랐어.'],
    poop: ['{w} 응가 치워 준 거 봤어. 못 본 척했어.', '{w} 내 응가 어디 갔어. 네가 가져갔지.', '{w} 응가 자리, 오래 골랐어. 대충 한 거 아니야.', '{w} 응가하고 뒷발 찬 건 서명이야.', '{w} 빙빙 돈 건 방향 맞춘 거야. 중요해.',
      '{w} 응가 기다려 줘서 고마워. 급하게 못 해.', '{w} 응가 치우는 너, 동네 개들이 다 봤어.'],
    walk: ['{w} {m}분 걸었지. 딱 좋았어.', '{w} 산책 냄새가 아직 코에 남았어.', '{w} 전봇대에 답장 남겼어. 답 오면 알려 줄게.', '{w} 맡은 냄새 중에 모르는 게 하나 있었어.', '{w} 같이 걸은 길, 발이 외워 뒀어.',
      '{w} {m}분이었지. 내 발은 더 갈 수 있었어.', '{w} 산책하고 와서 물이 맛있었어.', '{w} 나갔다 온 뒤로 집 냄새가 새로워.', '{w} 산책 얘기, 앞집 개한테 해 줄 거야.'],
    item: ['{w} 새로 놓은 거, 냄새 다 맡아 놨어.', '{w} 새로 온 애, 안 움직이더라. 합격이야.', '{w} 방이 좀 달라졌지. 지도 다시 그렸어.', '{w} 새 물건, 한 번 짖어 봤어. 대답 없더라.', '{w} 그거 놓을 때 나 밖에 있었지. 돌아와서 놀랐어.',
      '{w} 놓은 거 옆이 이제 내 자리야.', '{w} 새로 놓은 거, 내 냄새 묻혀 놨어. 우리 거야.', '{w} 새 물건 밑에 뭐 숨길 수 있나 봤어.'],
    treat: ['{w} 간식 잘 먹었어. 그릇까지 확인했어.', '{w} 간식 {n}개였지. 나 세는 거 잘해.', '{w} 간식 먹는 꿈 꿨어. 깨 보니 진짜 먹었더라.', '{w} 간식 받은 거, 앞집 개한테 다 말했어.', '{w} 간식 고마워. 인사는 꼬리로 했어.',
      '{w} 간식 줄 때 네 손 냄새가 제일 좋았어.', '{w} 간식 자리에 다시 가 봤어. 없더라.', '{w} 간식 먹고 그릇을 세 번 핥았어. 예의야.', '{w} 간식, 포장 뜯는 소리부터 알았어.']
  };
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : 0; }
  function dayOf(ms) { return Math.floor((ms - new Date(ms).getTimezoneOffset() * 6e4) / 864e5); }   // 이 지역 날짜 번호
  function blank() { return { open: 0, away: null, day: 0, ev: [], said: {}, notes: [] }; }
  // 저장돼 있던 것이 깨졌거나 옛 모양이어도 쓸 수 있는 상태로(늘 새 객체)
  function clean(raw) {
    var s = blank(); if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return s;
    s.open = num(raw.open); s.day = num(raw.day);
    if (raw.away && typeof raw.away === 'object' && num(raw.away.d) && num(raw.away.n)) s.away = { d: raw.away.d, n: raw.away.n };
    if (Array.isArray(raw.ev)) s.ev = raw.ev.filter(function (k) { return typeof k === 'string'; }).slice(0, KEEP);
    if (raw.said && typeof raw.said === 'object' && !Array.isArray(raw.said)) Object.keys(raw.said).forEach(function (k) { if (num(raw.said[k])) s.said[k] = raw.said[k]; });
    if (Array.isArray(raw.notes)) raw.notes.forEach(function (n) { if (n && (n.k === 'item' || n.k === 'treat') && num(n.t)) s.notes.push({ k: n.k, t: n.t, n: num(n.n) || 1 }); });
    return s;
  }

  // 화면을 열 때 — 지난번 연 날에서 이틀 넘게 지났으면 '며칠 만에'(그날 하루만 꺼낼 수 있음)
  function visit(state, now) {
    var s = clean(state), today = dayOf(now), gap = s.open ? today - dayOf(s.open) : 0;
    s.away = gap >= 2 ? { d: today, n: gap } : s.away && s.away.d === today ? s.away : null;
    s.open = now;
    s.notes = s.notes.filter(function (n) { return today - dayOf(n.t) < OLD; });
    return s;
  }
  // 소품을 새로 놓았다·간식을 먹었다 — 같은 날 같은 일은 개수만
  function note(state, kind, now) {
    var s = clean(state), today = dayOf(now), had = false;
    if (kind !== 'item' && kind !== 'treat') return s;
    s.notes.forEach(function (n) { if (n.k === kind && dayOf(n.t) === today) { n.n++; n.t = now; had = true; } });
    if (!had) s.notes.push({ k: kind, t: now, n: 1 });
    return s;
  }

  function ms(v) { var t = typeof v === 'string' ? Date.parse(v) : num(v); return t > 0 ? t : 0; }   // 앱 기록은 밀리초 숫자, 옛 기록·시안은 글자
  // 산책이 끝난 때 — 다녀와서 적은 산책(date·loggedAt만)은 그날 적었으면 적은 때, 다른 날 적었으면 걸은 날 낮
  function endOf(w) {
    if (!w || typeof w !== 'object') return 0;
    var t = ms(w.endedAt); if (t) return t;
    var a = ms(w.startedAt); if (a) return a + minOf(w) * 6e4;
    var noon = typeof w.date === 'string' ? ms(w.date + 'T12:00:00') : 0, lg = ms(w.loggedAt);
    return noon && lg && dayOf(lg) !== dayOf(noon) ? noon : lg || noon;
  }
  function minOf(w) { return Math.max(0, Math.round(Number(w.durationMin) || 0)); }
  function has(w, k) { return Array.isArray(w.did) && w.did.indexOf(k) >= 0; }
  // 산책 하나 = 일 하나(가장 센 종류로)
  function walkFact(w, t, nth) {
    var m = minOf(w), h = null, v = { m: m || null };
    if (w.logged !== 'after') h = new Date(ms(w.startedAt) || t - m * 6e4).getHours();   // 다녀와서 적은 산책은 시각을 모름
    var hard = w.weather === 'rain' || w.weather === 'snow' ? w.weather : h != null && (h >= 22 || h < 5) ? 'late' : '';
    var poop = (Array.isArray(w.poopMarks) && w.poopMarks.length > 0) || Number(w.poop) > 0;
    var kind = NTH.indexOf(nth) >= 0 ? 'nth' : m >= LONG ? 'long' : m > 0 && m < SHORT ? 'short' : hard ? 'hard' : poop ? 'poop' : 'walk';
    if (kind === 'nth') v.n = nth === 1 ? '첫' : nth + '번째';
    if (kind === 'hard') v.h = HARD[hard];
    return { kind: kind, v: v };
  }
  function fill(line, v) { return String(line).replace(/\{(\w)\}/g, function (all, k) { return v && v[k] != null ? v[k] : all; }); }
  function ready(line, v) { return !/\{\w\}/.test(fill(line, v)); }   // 값이 없는 자리가 남는 문장은 못 씀(분을 모르는 산책 등)

  // 오늘 꺼낼 한마디 — 없으면 null. 상태는 안 바꾼다(정말 말했을 때 done)
  //   o = { now, walks 산책 기록들, state, lines 종류별 고른 문장(준 종류만 바꿈 — 빈 목록이면 그 종류는 말 안 함), rnd 0~1 }
  function next(o) {
    o = o || {};
    var now = num(o.now) || Date.now(), st = clean(o.state), today = dayOf(now), rnd = o.rnd || Math.random, L = o.lines || {}, list = [];
    if (st.day === today) return null;   // 하루 한마디
    function when(t) { var dd = today - dayOf(t); return dd < 0 || dd >= OLD || now - t < FRESH ? null : WHEN[dd]; }   // 세 시간은 자정을 넘어도 센다
    if (st.away && st.away.d === today) list.push({ kind: 'away', key: 'away:' + today, t: now, v: { d: DAYS[st.away.n] || '한참' } });
    (Array.isArray(o.walks) ? o.walks : []).filter(function (w) { return w && !w.demo; }).map(function (w) { return { w: w, t: endOf(w) }; })   // 샘플 산책은 세지도 꺼내지도 않음(walk-go-say.js와 같게)
      .filter(function (x) { return x.t > 0 && x.t <= now; }).sort(function (a, b) { return a.t - b.t; })
      .forEach(function (x, i) {
        var w = x.w, wh = when(x.t); if (!wh || has(w, 'carry') || has(w, 'stroller')) return;   // 안고·개모차 외출은 걷는 말이 안 맞음
        var f = walkFact(w, x.t, i + 1); f.v.w = wh;
        list.push({ kind: f.kind, key: 'w:' + String(w.endedAt || w.loggedAt || w.startedAt || w.date || x.t), t: x.t, v: f.v });
      });
    st.notes.forEach(function (n) { var wh = when(n.t); if (wh) list.push({ kind: n.k, key: n.k + ':' + dayOf(n.t), t: n.t, v: { w: wh, n: n.n } }); });
    list.sort(function (a, b) { return KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || b.t - a.t; });
    for (var i = 0; i < list.length; i++) {
      var e = list[i]; if (st.ev.indexOf(e.key) >= 0) continue;
      var all = Array.isArray(L[e.kind]) ? L[e.kind] : LINES[e.kind] || [];
      var ok = all.filter(function (s) { return typeof s === 'string' && ready(s, e.v) && !(st.said[s] && today - st.said[s] < REST); });
      if (!ok.length) continue;   // 그 종류 문장이 다 쉬는 중이면 다음 일로
      var line = ok[Math.min(ok.length - 1, Math.floor(rnd() * ok.length))];
      return { kind: e.kind, key: e.key, line: line, text: fill(line, e.v) };
    }
    return null;
  }
  // 정말 말한 뒤 — 그 일을 닫는다
  function done(state, pick, now) {
    var s = clean(state), today = dayOf(now); if (!pick || typeof pick.key !== 'string') return s;
    s.day = today;
    s.ev = [pick.key].concat(s.ev.filter(function (k) { return k !== pick.key; })).slice(0, KEEP);
    if (typeof pick.line === 'string') s.said[pick.line] = today;
    Object.keys(s.said).forEach(function (k) { if (today - s.said[k] >= REST) delete s.said[k]; });
    if (pick.kind === 'away') s.away = null;
    return s;
  }

  var api = { KINDS: KINDS, LINES: LINES, dayOf: dayOf, blank: blank, clean: clean, visit: visit, note: note, next: next, done: done, fill: fill };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.WalsonDogNews = api;
})(typeof window !== 'undefined' ? window : null);
