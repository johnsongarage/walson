/**
 * 왈슨 사용 통계 받기 — Google Apps Script (2026-11-15)
 * 이 파일을 운영자의 구글 시트 > 확장 프로그램 > Apps Script 에 통째로 붙여 넣고 웹 앱으로 배포한다.
 * 설치 순서는 저장소 docs/TRACKING.md.
 *
 * 앱(track.js)이 보내는 것: 무작위 기기 번호, 시각, 이벤트 이름, 화면, 유입 코드, 홈 화면 앱인지,
 *   샘플·운영자 표시, 이벤트별 작은 값(걸은 시간 구간, 새 발도장 개수 등). 위치·이름·사진은 오지 않는다.
 * 시트:
 *   log   — 받은 그대로 한 줄씩(원본)
 *   요약  — refreshDashboard()가 log로 계산. 1시간마다 자동 실행되게 트리거를 건다.
 *
 * 2026-12-06 가르시아 "중요한 지표만" — 받는 이벤트를 일곱 가지로 줄였다(앱 track.js와 같은 이름):
 *   open(기기당 하루 한 번, kind new·back) · start_done(이름·견종 받음, 기기당 한 번) · art(사진 그리기 r ok·full·fail·ask·motion·more — more = 한 장 더 그리기 시험 누름, 12/20)
 *   walk_done(산책 마침 mode time·gps·after) · share(공유) · friend(친구 넣음) · store_visit(가게 QR) · game(멍카페 한 판 act start·end·quit)
 * 요약 맨 위: 이달의 수집가(그 달 기록한 날 8일 이상인 기기 — 북극성, 12/15).
 * 요약에서 보는 것: 유입별 새 기기 → 시작 마침 → 사진 그리기 → 7일 안 첫 산책 → 7일 재방문, 그리고 기준 숫자 '이번 주 산책 1번 이상 기기'.
 * 새로 시작할 땐 resetLog()를 한 번 실행(log·요약 시트를 비움).
 */

var LOG_SHEET = 'log';
var DASH_SHEET = '요약';
var TZ = 'Asia/Seoul';
var EVENTS = ['open', 'start_done', 'art', 'walk_done', 'share', 'friend', 'store_visit', 'game', 'rooms'];   // game = 멍카페 한 판(12/10)
var HEADER = ['받은 시각', '날짜', '기기', '이벤트', '화면', '유입', '첫 유입', '홈화면앱', '샘플', '운영자', '값', '테스트'];
// 시뮬레이터(simulate.html)가 보낸 기록은 '테스트' 칸이 1 — 운영 요약에서 빼고 '요약(테스트)'에서만 센다.
// 테스트 기록만 보낸 쪽 날짜(m.t)를 쓴다(지난 30일을 몇 초 만에 만들기 위해). 실제 기록은 늘 받은 시각.

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > 300000) return ok_();
    var m = JSON.parse(raw);
    // 시뮬레이터 묶음 전송(테스트 전용): { tt:1, batch:[이벤트…] } — 한 기기의 몇십 일치를 한 번에
    if (m && m.tt && Array.isArray(m.batch)) { appendBatch_(m.batch); return ok_(); }
    if (raw.length > 2000) return ok_();
    var row = rowOf_(m, false);
    if (!row) return ok_();
    // 한 기기가 1분에 60번 넘게 보내면 버린다(오작동·장난 방지). 테스트는 600번까지.
    var cache = CacheService.getScriptCache();
    var key = 'n_' + m.d;
    var n = Number(cache.get(key) || 0) + 1;
    cache.put(key, String(n), 60);
    if (n > (row[11] ? 600 : 60)) return ok_();
    withLock_(function () { sheet_(LOG_SHEET, HEADER).appendRow(row); });
  } catch (err) {
    // 통계는 실패해도 앱에는 영향 없음
  }
  return ok_();
}

// 이벤트 하나 → log 한 줄(검사에 걸리면 null). forceTest면 테스트 줄로.
function rowOf_(m, forceTest) {
  if (!m || EVENTS.indexOf(m.e) < 0 || !/^w[0-9a-f]{8,20}$/.test(String(m.d || ''))) return null;
  var test = (forceTest || m.tt) ? 1 : 0;
  var now = new Date(), when = now;
  if (test && m.t) { var tt = new Date(m.t); if (!isNaN(tt) && tt <= now && now - tt < 400 * 86400000) when = tt; }
  var clean = function (v, len) { return String(v == null ? '' : v).replace(/[^0-9A-Za-z_\-가-힣<+.]/g, '').slice(0, len || 30); };
  var extra = {};
  if (m.x && typeof m.x === 'object') Object.keys(m.x).slice(0, 5).forEach(function (k) { extra[clean(k, 15)] = clean(m.x[k], 20); });
  return [
    now,
    Utilities.formatDate(when, TZ, 'yyyy-MM-dd'),
    m.d, m.e, clean(m.p), clean(m.f), clean(m.ff),
    m.app ? 1 : 0, m.s ? 1 : 0, m.a ? 1 : 0,
    Object.keys(extra).length ? JSON.stringify(extra) : '',
    test
  ];
}
function appendBatch_(items) {
  // 묶음은 300줄까지, 잠금 안에서 한 번에 쓴다.
  var rows = items.slice(0, 300).map(function (m) { return rowOf_(m, true); }).filter(Boolean);
  if (!rows.length) return;
  withLock_(function () {
    var sh = sheet_(LOG_SHEET, HEADER);
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADER.length).setValues(rows);
  });
}
// log에 쓰는 곳은 모두 이 잠금을 거친다(2026-11-15 시뮬레이터로 발견).
// 잠금 없이 여러 실행이 동시에 appendRow 하면 같은 줄에 덮어써 기록이 사라졌다(주민증 줄이 빠져 '산책 > 주민증'이 됨).
// 잠금을 못 잡으면(10초) 그 한 건은 버린다 — 남의 줄을 덮어쓰는 것보다 낫다.
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return false;
  try { fn(); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  return true;
}

// 시뮬레이터가 결과를 읽어 가는 곳: ?test=summary → 테스트 기록만으로 계산한 요약·월간 표(JSON). 실제 기록은 내보내지 않는다.
function doGet(e) {
  if (e && e.parameter && e.parameter.test === 'summary') {
    var test = allRows_().filter(function (r) { return r[11]; });
    var lines = {};   // 첫 유입 코드 → 줄 수(시뮬레이터가 보낸 줄 수와 맞춰 빠진 줄을 찾는다)
    test.forEach(function (r) { var k = r[6] || r[5] || '(없음)'; lines[k] = (lines[k] || 0) + 1; });
    var b = buildSummary_(test);
    return ContentService.createTextOutput(JSON.stringify({ out: b.out, monthly: monthlyRows_(b), lines: lines }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ok_();
}
function allRows_() {
  var log = sheet_(LOG_SHEET, HEADER);
  return log.getLastRow() > 1 ? log.getRange(2, 1, log.getLastRow() - 1, HEADER.length).getValues() : [];
}

function ok_() { return ContentService.createTextOutput('ok'); }

function sheet_(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (header && sh.getLastRow() === 0) { sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}

/**
 * 요약 시트 다시 계산 — 샘플 모드·운영자 기기 줄은 뺀다.
 *  1) 기준 숫자(주별): 산책한 기기 · 방문 · 새 기기 · 공유
 *  2) 유입별(새 기기): 시작 마침 → 사진 그림 → 공유 → 7일 안 첫 산책 → 7일 재방문
 *  3) 멍카페 → 산책(게임한 새 기기와 안 한 새 기기의 7일 안 첫 산책·재방문) · 4) 일별 · 5) 재방문율 · 6) 가게 방문(있을 때만)
 */
function refreshDashboard() {
  // 자동(1시간)과 손으로 누른 실행이 겹치면 요약을 두 번 지웠다 쓰므로 한 번에 하나만.
  // log 쓰기 잠금(스크립트 잠금)과 다른 문서 잠금을 써서, 계산하는 동안에도 기록 받기가 막히지 않게 한다.
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(1000)) return;
  try { refreshDashboard_(); } finally { lock.releaseLock(); }
}
function refreshDashboard_() {
  var log = sheet_(LOG_SHEET, HEADER);
  if (log.getLastColumn() < HEADER.length) log.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);   // 예전 시트에 '테스트' 칸 이름 붙이기
  var all = allRows_();
  // 운영 요약: 샘플·운영자·테스트 빼고. 의견 페이지(feedback) 답은 앱을 쓴 게 아니라서 따로 센다(12/28)
  var real = all.filter(function (r) { return !r[8] && !r[9] && !r[11]; });
  var fb = real.filter(function (r) { return r[4] === 'feedback'; });
  if (fb.length) writeSheet_('견주 답', feedbackRows_(fb), 5);
  var b = buildSummary_(real.filter(function (r) { return r[4] !== 'feedback'; }));
  writeSheet_(DASH_SHEET, b.out, 13);
  writeSheet_('월간 리포트', monthlyRows_(b), 8);
  // 테스트 요약: 시뮬레이터 기록만(있을 때만)
  var tests = all.filter(function (r) { return r[11]; });
  if (tests.length) {
    var t = buildSummary_(tests);
    writeSheet_('요약(테스트)', t.out, 13);
    writeSheet_('월간 리포트(테스트)', monthlyRows_(t), 8);
  }
}
// 의견 페이지(walson.co.kr/feedback, 12/28) — 질문마다 보기별로 몇 명이 골랐나. 한 사람이 바꿔 누르면 마지막 것만. 차례는 feedback/index.html의 Q와 같게
var FB_Q = {
  '01': ['산책 가자 했을 때 얼굴', '벌써 현관', '진짜? 지금?', '왜 이제 말해', '오늘은 패스'],
  '02': ['지금 뭐 해요', '배 까고 누움', '기절', '놀자!', '이유 없이 삐짐'],
  '03': ['귀여워서 산 물건(최근)', '텐트', '방석', '우비', '유모차', '다른 거 샀어요', '산 적 없어요'],
  '04': ['갤러리 강아지 사진', '가끔 한 장', '절반쯤', '내 사진이 없음'],
  '05': ['강아지 방', '하얀 호텔방', '분홍 거실', '민트 주방', '숲속 캠핑방'],
  '06': ['그림체', '스케치', '카툰', '도트'],
  '07': ['방 꾸미기', '여백파', '꽉꽉파'],
  '08': ['산책 끝나고 남는 것', '방 소품', '별자리', '산책 한 장면', '간식이면 돼요'],
  '09': ['캐릭터 · 방 채우기', '사진이 캐릭터로', '산책하면 방 채우기', '둘 다 별로예요'],
  '10': ['산책 앱 써 본 적', '지금도 써요', '써 보고 지웠어요', '써 본 적 없어요']
};
function feedbackRows_(rows) {
  var last = {}, people = {};
  rows.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (r) {
    var x = {}; try { x = JSON.parse(r[10]) || {}; } catch (e) { return; }
    var q = FB_Q[x.q], a = Number(x.a);
    if (x.act !== 'fb' || !q || !q[a] || a < 1) return;
    (last[x.q] || (last[x.q] = {}))[r[2]] = a; people[r[2]] = 1;
  });
  var out = [['답한 기기 ' + Object.keys(people).length + '대 — 한 기기의 마지막 답만'], ['질문', '보기', '고른 기기', '비율', '답한 기기']];
  Object.keys(FB_Q).sort().forEach(function (k) {
    var q = FB_Q[k], ids = Object.keys(last[k] || {}), total = ids.length;
    for (var a = 1; a < q.length; a++) {
      var c = ids.filter(function (i) { return last[k][i] === a; }).length;
      out.push([a === 1 ? q[0] : '', q[a], c, total ? Math.round(c / total * 100) + '%' : '', a === 1 ? total : '']);
    }
  });
  return out;
}
function writeSheet_(name, out, width) {
  out = out.map(function (r) { r = r.slice(); while (r.length < width) r.push(''); return r; });
  var sh = sheet_(name);
  sh.clearContents();
  sh.getRange(1, 1, out.length, width).setValues(out);
}

// rows(이미 거른 줄)로 요약 표(out)와 월간 재료를 만든다 — 운영·테스트가 같은 계산을 쓴다
function buildSummary_(rows) {
  var dev = {};     // 기기 → { first, old, days, from, start, art, walk1 (처음 잰 산책 날), walked, share }
  var day = {}, week = {}, months = {}, shops = {}, sizes = {};   // sizes: 주 → 크기 → 기기 → 날짜 → 그날 걸은 분(5분 칸 가운데 값 합)
  var thisMonth = Utilities.formatDate(new Date(), TZ, 'yyyy-MM');
  function D(k) { return day[k] || (day[k] = { visit: {}, fresh: 0, back: {}, start: 0, ok: 0, full: 0, ask: 0, motion: 0, more: 0, walk: {}, share: {}, game: {}, plays: 0 }); }
  function weekOf(k) { var d = new Date(k + 'T00:00:00'); var w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
  function W(k) { var w = weekOf(k); return week[w] || (week[w] = { visit: {}, fresh: 0, walk: {}, share: {}, rec: {}, timer: 0, after: 0, pinned: 0, pins: 0 }); }
  function M(k) { var m = k.slice(0, 7); return months[m] || (months[m] = { visit: {}, fresh: {}, start: 0, walkers: {}, walks: 0, shopDev: {}, recDays: {} }); }
  function dkey(r) { return typeof r[1] === 'string' ? r[1] : Utilities.formatDate(new Date(r[1]), TZ, 'yyyy-MM-dd'); }
  rows.sort(function (a, b) { var x = dkey(a), y = dkey(b); return x < y ? -1 : x > y ? 1 : a[0] - b[0]; });
  rows.forEach(function (r) {
    var date = dkey(r), id = r[2], ev = r[3], x = {};
    try { x = r[10] ? JSON.parse(r[10]) : {}; } catch (e) { x = {}; }
    var g = dev[id];
    if (!g) {
      // log를 비우기 전부터 쓰던 기기(앱이 kind back으로 보냄)는 '새 기기'로 세지 않는다
      g = dev[id] = { first: date, old: ev === 'open' && x.kind === 'back', days: {}, from: r[6] || r[5] || '(없음)', start: false, art: false, walk1: '', share: false, game1: '' };
      if (!g.old) { D(date).fresh++; W(date).fresh++; M(date).fresh[id] = 1; }
    }
    var d = D(date), w = W(date), mo = M(date);
    if (!g.days[date] && date !== g.first) d.back[id] = 1;
    g.days[date] = 1; d.visit[id] = 1; w.visit[id] = 1; mo.visit[id] = 1;
    var measured = ev === 'walk_done' && (x.mode === 'time' || x.mode === 'gps');
    if (ev === 'start_done') { d.start++; mo.start++; g.start = true; }
    if (ev === 'art') { if (['ok', 'full', 'ask', 'motion', 'more'].indexOf(x.r) >= 0) d[x.r]++; if (x.r === 'ok') g.art = true; }
    // 12/15 산책 다이어리 — 타이머·다녀와서 적음 모두 '기록', 타이머 산책에 남긴 핀(pins)
    if (ev === 'walk_done') {
      w.rec[id] = 1; if (!g.rec1) g.rec1 = date;
      (mo.recDays[id] || (mo.recDays[id] = {}))[date] = 1;
      if (x.mode === 'after') w.after++; else { w.timer++; var pn = Number(x.pins) || 0; if (pn > 0) w.pinned++; w.pins += pn; }
    }
    // 12/15 크기별 하루 산책 시간 — 5분 칸 기록만(그 전 옛 칸 '<10' '10-30' … 은 뺌), 크기 모름(none) 뺌
    if (ev === 'walk_done' && /^(small|medium|large)$/.test(String(x.size || ''))) {
      var bk = String(x.min_bucket || ''), mm = bk === '120+' ? 120 : /^\d+-\d+$/.test(bk) && Number(bk.split('-')[1]) - Number(bk.split('-')[0]) === 5 ? Number(bk.split('-')[0]) + 2.5 : null;
      if (mm != null) {
        var zw = sizes[weekOf(date)] || (sizes[weekOf(date)] = {}), zs = zw[x.size] || (zw[x.size] = {}), zd = zs[id] || (zs[id] = {});
        zd[date] = (zd[date] || 0) + mm;
      }
    }
    if (measured) { d.walk[id] = 1; w.walk[id] = 1; mo.walkers[id] = 1; mo.walks++; if (!g.walk1) g.walk1 = date; }
    if (ev === 'game' && x.act === 'start') { d.game[id] = 1; if (!g.game1) g.game1 = date; }
    if (ev === 'game' && x.act === 'end') { d.plays++; g.ends = (g.ends || 0) + 1; }
    if (ev === 'share') { d.share[id] = 1; w.share[id] = 1; g.share = true; if (/^cafe_/.test(String(x.what || ''))) g.cafeShare = true; }
    if (ev === 'store_visit' && x.shop) {
      mo.shopDev[x.shop + '|' + id] = 1;
      var sp = shops[x.shop] || (shops[x.shop] = { dev: {}, month: {} });
      sp.dev[id] = (sp.dev[id] || 0) + 1;
      if (date.slice(0, 7) === thisMonth) sp.month[id] = 1;
    }
  });
  var n = function (o) { return Object.keys(o).length; };
  var pct = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '-'; };
  var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }
  function backWithin(g, k) { return Object.keys(g.days).some(function (d) { var t = daysBetween(g.first, d); return t >= 1 && t <= k; }); }
  var newIds = Object.keys(dev).filter(function (id) { return !dev[id].old; });

  // 0) 북극성 — 이달의 수집가(12/15 가르시아 "수집 욕심을 내는 사람이 100명") · 기록한 날(타이머·다녀와서 적음)이 서로 다른 8일 이상 = 그 달 별자리 완성
  var out = [['★ 북극성: 이달의 수집가 — 그 달에 기록한 날이 서로 다른 8일 이상인 기기 (목표 100 · 후보 4~7일 · 이번 달은 지금까지)'],
    ['달', '★ 수집가 (8일+)', '15일 이상', '후보 (4~7일)', '기록한 기기', '지난달 수집가', '지난달 수집가 중 이번 달도 8일+']];
  var colOf = function (mo) {
    var r = { c: {}, c15: 0, cand: 0, rec: 0 };
    Object.keys(mo.recDays).forEach(function (id) {
      var k = n(mo.recDays[id]); r.rec++;
      if (k >= 8) r.c[id] = 1; if (k >= 15) r.c15++; if (k >= 4 && k < 8) r.cand++;
    });
    return r;
  };
  var mkeys = Object.keys(months).sort();
  mkeys.slice().reverse().slice(0, 12).forEach(function (k) {
    var cur = colOf(months[k]), i = mkeys.indexOf(k), prev = i > 0 ? colOf(months[mkeys[i - 1]]) : null;
    var kept = prev ? Object.keys(prev.c).filter(function (id) { return cur.c[id]; }).length : '';
    out.push([k + (k === thisMonth ? ' (지금까지)' : ''), n(cur.c), cur.c15, cur.cand, cur.rec, prev ? n(prev.c) : '', prev ? kept + ' (' + pct(kept, n(prev.c)) + ')' : '']);
  });
  if (!mkeys.length) out.push(['아직 없음']);

  // 1) 기준 숫자 — 주별
  out.push([''], ['기준 숫자: 그 주에 산책을 1번 이상 잰 기기 (샘플·운영자 기기 제외, 주는 월요일부터)'],
    ['주', '★ 산책한 기기', '방문 기기', '새 기기', '공유한 기기']);
  Object.keys(week).sort().reverse().slice(0, 12).forEach(function (k) {
    var w = week[k]; out.push([k, n(w.walk), n(w.visit), w.fresh, n(w.share)]);
  });
  if (!Object.keys(week).length) out.push(['아직 없음']);

  // 1-2) 산책 다이어리(12/15) — 적은 산책도 기록으로 셈 · 타이머 산책에 핀을 남기는지
  out.push([''], ['산책 다이어리 — 주별 (타이머·다녀와서 적음 모두 기록, 핀은 타이머 산책만)'],
    ['주', '기록한 기기', '기기당 기록', '타이머 산책', '다녀와서 적음', '핀 남긴 타이머 산책', '타이머 산책당 핀']);
  Object.keys(week).sort().reverse().slice(0, 12).forEach(function (k) {
    var w = week[k], rc = n(w.rec), all = w.timer + w.after;
    out.push([k, rc, rc ? Math.round(all / rc * 10) / 10 : '-', w.timer, w.after, pct(w.pinned, w.timer), w.timer ? Math.round(w.pins / w.timer * 10) / 10 : '-']);
  });

  // 1-3) 크기별 하루 산책 시간(12/15 가르시아 "운영자가 시트 보고 설정값 넣는 방식") — 크기별 비교는 그 크기 기기가 한 주 30대 이상일 때 켠다(hq DECISIONS 12/15).
  //   보통 = 기기마다 그 주 걸은 날의 하루 평균(분)을 낸 뒤, 기기들의 가운데 값(5분 단위 반올림). 켜려면 site-config.js sizeNorm에 이 숫자를 넣는다
  var SZ = { small: '소형', medium: '중형', large: '대형' };
  out.push([''], ['크기별 하루 산책 시간 — 주별 (5분 칸 기록만, 크기 모름 뺌 · 30대 이상이면 site-config.js sizeNorm에 \'보통\' 분을 넣어 켬)'],
    ['주', '크기', '기록한 기기', '보통 하루(분)', '켜도 되나']);
  Object.keys(sizes).sort().reverse().slice(0, 8).forEach(function (k) {
    ['small', 'medium', 'large'].forEach(function (z) {
      var zs = sizes[k][z]; if (!zs) return;
      var per = Object.keys(zs).map(function (id) { var ds = Object.keys(zs[id]); return ds.reduce(function (a, d) { return a + zs[id][d]; }, 0) / ds.length; }).sort(function (a, b) { return a - b; });
      var h = per.length, med = h % 2 ? per[(h - 1) / 2] : (per[h / 2 - 1] + per[h / 2]) / 2;
      out.push([k, SZ[z], h, Math.round(med / 5) * 5, h >= 30 ? '켜도 됨' : (30 - h) + '대 더']);
    });
  });
  if (!Object.keys(sizes).length) out.push(['아직 없음']);

  // 2) 유입별 — 새 기기만
  var src = {};
  newIds.forEach(function (id) {
    var g = dev[id], s = src[g.from] || (src[g.from] = { n: 0, start: 0, art: 0, old7: 0, walk7: 0, rec7: 0, back7: 0, share: 0 });
    s.n++; if (g.start) s.start++; if (g.art) s.art++; if (g.share) s.share++;
    if (daysBetween(g.first, today) >= 7) {
      s.old7++;
      if (g.walk1 && daysBetween(g.first, g.walk1) <= 7) s.walk7++;
      if (g.rec1 && daysBetween(g.first, g.rec1) <= 7) s.rec7++;
      if (backWithin(g, 7)) s.back7++;
    }
  });
  out.push([''], ['유입별 (새 기기, 처음 들어온 경로 기준 · 7일 숫자는 첫 방문 뒤 7일이 지난 기기만)'],
    ['유입 코드', '새 기기', '시작 마침', '사진 그림 됨', '공유', '7일 지난 기기', '7일 안 첫 산책', '7일 안 첫 기록(적은 산책 포함)', '7일 재방문']);
  Object.keys(src).sort(function (a, b) { return src[b].n - src[a].n; }).forEach(function (k) {
    var s = src[k];
    out.push([k, s.n, s.start + ' (' + pct(s.start, s.n) + ')', s.art + ' (' + pct(s.art, s.n) + ')', s.share + ' (' + pct(s.share, s.n) + ')',
      s.old7, pct(s.walk7, s.old7), pct(s.rec7, s.old7), pct(s.back7, s.old7)]);
  });
  if (!newIds.length) out.push(['아직 없음']);

  // 3) 멍카페 → 산책 — 게임이 산책으로 이어지는 문인지(12/10)
  var gm = { y: { n: 0, w: 0, b: 0, pre: 0 }, no: { n: 0, w: 0, b: 0 } };
  newIds.forEach(function (id) {
    var g = dev[id]; if (daysBetween(g.first, today) < 7) return;
    var played = g.game1 && daysBetween(g.first, g.game1) <= 7, c = played ? gm.y : gm.no;
    c.n++;
    if (g.walk1 && daysBetween(g.first, g.walk1) <= 7) { c.w++; if (played && g.game1 <= g.walk1) gm.y.pre++; }
    if (backWithin(g, 7)) c.b++;
  });
  out.push([''], ['멍카페 → 산책 (새 기기 · 첫 방문 뒤 7일이 지난 기기만 · 7일 안에 멍카페를 시작했는지로 나눔)'],
    ['', '기기', '7일 안 첫 산책', '7일 재방문', '게임을 먼저 하고 산책']);
  out.push(['멍카페 한 기기', gm.y.n, pct(gm.y.w, gm.y.n), pct(gm.y.b, gm.y.n), pct(gm.y.pre, gm.y.n)]);
  out.push(['안 한 기기', gm.no.n, pct(gm.no.w, gm.no.n), pct(gm.no.b, gm.no.n), '']);

  // 3-2) 멍카페 — 다시 하는지 · 짤을 보내는지(12/13 가르시아 "통계" — 짤·카드 저장·공유는 share what cafe_gif·cafe_card)
  var cf = { n: 0, end: 0, two: 0, five: 0, sh: 0 };
  Object.keys(dev).forEach(function (id) {
    var g = dev[id]; if (!g.game1) return;
    cf.n++; if (g.ends >= 1) cf.end++; if (g.ends >= 2) cf.two++; if (g.ends >= 5) cf.five++; if (g.cafeShare) cf.sh++;
  });
  out.push([''], ['멍카페 — 다시 하는지·짤 보내는지 (멍카페를 시작한 기기, 지금까지)'],
    ['', '시작한 기기', '한 판 끝까지', '두 판 이상', '다섯 판 이상', '짤·카드 저장·공유']);
  out.push(['기기', cf.n, pct(cf.end, cf.n), pct(cf.two, cf.n), pct(cf.five, cf.n), pct(cf.sh, cf.n)]);

  // 4) 일별
  out.push([''], ['일별'], ['날짜', '방문 기기', '새 기기', '다시 온 기기', '시작 마침', '그림 됨', '그림 막힘(한도)', '사진 맡김', '움직임 신청', '한 장 더 누름', '산책한 기기', '공유한 기기', '멍카페 한 기기', '멍카페 끝낸 판']);
  Object.keys(day).sort().reverse().slice(0, 60).forEach(function (k) {
    var d = day[k];
    out.push([k, n(d.visit), d.fresh, n(d.back), d.start, d.ok, d.full, d.ask, d.motion, d.more, n(d.walk), n(d.share), n(d.game), d.plays]);
  });

  // 5) 재방문율 — 새 기기
  out.push([''], ['재방문율 (새 기기 · 첫 방문 뒤 N일 안에 다른 날 다시 옴, N일이 지난 기기만)'], ['기간', '대상 기기', '다시 온 기기', '비율']);
  [1, 7, 14, 30].forEach(function (k) {
    var base = 0, back = 0;
    newIds.forEach(function (id) { var g = dev[id]; if (daysBetween(g.first, today) < k) return; base++; if (backWithin(g, k)) back++; });
    out.push([k + '일', base, back, pct(back, base)]);
  });

  // 6) 가게 방문 — 있을 때만
  if (Object.keys(shops).length) {
    out.push([''], ['가게 방문 (카운터 QR, 기기 기준)'], ['가게(스팟 번호)', '방문한 기기', '두 번 이상 온 기기', '이번 달 방문 기기']);
    Object.keys(shops).forEach(function (k) {
      var sp = shops[k], ids = Object.keys(sp.dev);
      out.push([k, ids.length, ids.filter(function (i) { return sp.dev[i] >= 2; }).length, n(sp.month)]);
    });
  }
  out.push([''], ['마지막 계산: ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm')]);
  return { out: out, months: months, dev: dev };
}

/**
 * 월간 리포트 시트 — 한 달 합계(기기 기준 추정). 제휴 가게에 보여 줄 땐 이 합계만. 최근 달이 위.
 */
function monthlyRows_(b) {
  var months = b.months;
  var keys = Object.keys(months).sort().reverse();
  var out = [['월간 리포트 (샘플·운영자 기기 제외, 기기 기준 추정)'],
    ['달', '방문 기기', '새 기기', '시작 마침', '산책한 기기', '잰 산책 수', '가게 방문(기기·가게)', '다음 달에도 온 비율(새 기기)']];
  keys.forEach(function (k) {
    var mo = months[k];
    var y = Number(k.slice(0, 4)), m = Number(k.slice(5, 7));
    var next = (m === 12 ? (y + 1) + '-01' : y + '-' + ('0' + (m + 1)).slice(-2));
    var fresh = Object.keys(mo.fresh), back = 0, nextMo = months[next];
    fresh.forEach(function (id) { if (nextMo && nextMo.visit[id]) back++; });
    out.push([k, Object.keys(mo.visit).length, fresh.length, mo.start, Object.keys(mo.walkers).length, mo.walks,
      Object.keys(mo.shopDev).length, nextMo ? (fresh.length ? Math.round(back / fresh.length * 100) + '%' : '-') : '(다음 달 전)']);
  });
  if (!keys.length) out.push(['아직 없음']);
  return out;
}

/** 새로 시작: log와 요약 시트를 모두 비운다(12/06 가르시아 "log는 비우고 시작"). Apps Script 편집기에서 한 번 실행. */
function resetLog() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var log = sheet_(LOG_SHEET, HEADER);
    // 고정 줄(제목) 아래를 모두 지우면 시트가 거절한다 — 한 줄은 남기고 내용만 비움
    var last = log.getLastRow();
    if (last > 2) log.deleteRows(3, last - 2);
    if (last > 1) log.getRange(2, 1, 1, log.getLastColumn()).clearContent();
    log.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);
    [DASH_SHEET, '월간 리포트', '요약(테스트)', '월간 리포트(테스트)'].forEach(function (nm) {
      var sh = ss.getSheetByName(nm); if (sh) sh.clearContents();
    });
  } finally { lock.releaseLock(); }
  refreshDashboard();
}

/** 시뮬레이터가 만든 테스트 기록만 지운다(실제 기록은 그대로). Apps Script 편집기에서 직접 실행. */
function deleteTestRows() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var log = sheet_(LOG_SHEET, HEADER);
    var all = allRows_();
    var keep = all.filter(function (r) { return !r[11]; });
    if (keep.length === all.length) return;
    log.getRange(2, 1, all.length, HEADER.length).clearContent();
    if (keep.length) log.getRange(2, 1, keep.length, HEADER.length).setValues(keep);
    if (all.length > keep.length) log.deleteRows(2 + keep.length, all.length - keep.length);
    ['요약(테스트)', '월간 리포트(테스트)'].forEach(function (n) {
      var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);
      if (sh) SpreadsheetApp.getActiveSpreadsheet().deleteSheet(sh);
    });
  } finally { lock.releaseLock(); }
}

/** 처음 한 번 실행: 1시간마다 refreshDashboard가 돌게 트리거를 건다 */
function installHourlyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'refreshDashboard') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('refreshDashboard').timeBased().everyHours(1).create();
  refreshDashboard();
}

/** 보관 기간: 400일이 지난 log 줄을 지운다(개인정보 안내의 보관 기간과 맞춤). 필요하면 월 1회 트리거로 */
function deleteOldRows() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try { deleteOldRows_(); } finally { lock.releaseLock(); }
}
function deleteOldRows_() {
  var log = sheet_(LOG_SHEET, HEADER);
  var last = log.getLastRow();
  if (last < 2) return;
  var cutoff = new Date(Date.now() - 400 * 86400000);
  var dates = log.getRange(2, 1, last - 1, 1).getValues();
  var n = 0;
  while (n < dates.length && new Date(dates[n][0]) < cutoff) n++;
  if (n && n === dates.length) { if (n > 1) log.deleteRows(3, n - 1); log.getRange(2, 1, 1, log.getLastColumn()).clearContent(); }   // 모두 지울 땐 한 줄은 남김(고정 줄 아래를 다 지우면 시트가 거절)
  else if (n) log.deleteRows(2, n);
}
