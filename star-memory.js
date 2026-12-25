// 별 기억 카드(2026-11-28) — 전역 window.WalsonMemory. [아지트] 큰 하늘 판(walk-stars.js)에서 별을 누르면 연다.
// 가르시아 "별을 눌렀을 때 ① 그날의 하늘 ② 그날의 기록 ③ 그날의 문장(왈슨이 데이터를 재해석한 짧은 기억 문장)
//   + 왈슨 문장을 고치거나 자기만의 한 줄 — 시스템이 해석한 기억과 사용자가 남긴 기억이 같이" → "앱 [아지트]에 붙이기".
// 시안: star-memory-sian.html(날씨 있음/없음 두 모드). 앱은 아직 날씨를 받지 않아서 "날씨 없음" 쪽만 —
//   해 지는 시각·달 모양·절기는 날짜와 시각만으로 휴대폰이 계산하고, 나머지는 내 산책 기록(습관·간격·가장 긴 산책·걸은 날 이정표)에서.
//   동네 날씨를 붙이려면 날짜 + 동네 중심 좌표를 밖으로 보내야 해서 따로 확인받고 붙인다(CLAUDE.md 개인정보).
// 문장은 정해 둔 규칙으로 만든다(AI·서버 없음). 문장마다 근거를 같이 보인다.
// 고친 문장·내 한 줄: localStorage walson_star_memory { [WalsonStore.walkId]: { edit, line, at } } — 이 휴대폰에만(기록 옮기기 파일엔 들어감).
// 그림 칸(하늘 장면)은 테마와 상관없이 그 시간 하늘 색이라 hsl()로 적는다.
// 11/30 main 합치기: 별자리는 걸은 날로 센다(walk-stars.js DAYS 8일 완성 · BORUM 15일 보름 · MILKY 25일 은하수) — "15번째 별 = 눈"은 뺌.
//   main의 별 카드(walk-stars.js openDay — 저장·공유 한 장)는 이 카드 아래 [별 카드로 저장·공유]로. 글씨는 보조 14px 이상(CLAUDE.md 글자 줄이기 6단계).
// 11/30 문장에 산책 끝 답(냄새·응가·충분했나요 — endOf)을 넣음(가르시아 "그날 산책 마친 정보에 따라 한 문장 요약도 들어가야").
//   3D 하늘(sky.html)에서 별에 다가가면 보이는 한 문장도 이것(sentence) — 내가 고친 문장·내 한 줄은 mine()으로 같이.
(function () {
  'use strict';
  var KEY = 'walson_star_memory';
  // 해 지는 시각 기준 — 동네를 모르니 전국 가운데로 어림(남북 끝 차이 20분 안팎). 위치는 쓰지 않는다.
  var HOME = { lat: 36.5, lon: 127.8 };
  var KO_N = ['', '하루', '이틀', '사흘', '나흘', '닷새', '엿새', '이레'];
  var WD = '일월화수목금토';

  function store() { return window.WalsonStore; }
  function walks() { try { return (store() && store().walks()) || []; } catch (e) { return []; } }
  function idOf(w) { return store() && store().walkId ? store().walkId(w) : String(w.endedAt || w.loggedAt || w.startedAt || w.date); }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function save(all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* 저장 못 해도 화면은 그대로 */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function hmText(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return (m / 60 | 0) + ':' + pad2(m % 60); }
  function todName(h) { return h >= 5 && h < 11 ? '아침' : h >= 11 && h < 17 ? '낮' : h >= 17 && h < 20 ? '저녁' : '밤'; }
  function dayNum(date) { return Math.round(new Date(date + 'T12:00:00').getTime() / 864e5); }
  function eul(s) { var c = String(s).charCodeAt(String(s).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '을' : '를'; }

  // ── 산책 하나 읽기 ──
  function read(w) {
    var min = Math.round(Number(w.durationMin) || 0), start = null;
    if (w.logged !== 'after') {
      var t = w.startedAt ? new Date(w.startedAt) : w.endedAt ? new Date(new Date(w.endedAt).getTime() - min * 6e4) : null;
      if (t && !isNaN(t)) start = t.getHours() * 60 + t.getMinutes();
    }
    var km = (window.WalsonStore && WalsonStore.kmShown ? WalsonStore.kmShown(w) : 0);   // 길이 이어졌을 때만(12/08)
    return { w: w, date: w.date, min: min, start: start, tod: start == null ? null : todName(start / 60 | 0),
      km: km || null, after: w.logged === 'after' };
  }
  function countable(w) { return w && typeof w.date === 'string' && (Number(w.durationMin) || 0) >= 1; }   // walk-stars.js MIN과 같게(12/22)

  // ── 휴대폰 안에서 계산되는 것(밖으로 보내는 것 없음) ──
  function sunsetMin(date) {   // NOAA 근사식, 한국 시각(분)
    var d = new Date(date + 'T12:00:00+09:00'), y0 = new Date(date.slice(0, 4) + '-01-01T12:00:00+09:00');
    var N = Math.round((d - y0) / 864e5) + 1, g = 2 * Math.PI / 365 * (N - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = HOME.lat * Math.PI / 180, ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(dec)) - Math.tan(la) * Math.tan(dec)) * 180 / Math.PI;
    return Math.round(720 - 4 * (HOME.lon - ha) - eq + 540);
  }
  function moonAge(date, min) {   // 0 = 삭, 0.5 = 보름(기준 삭 2000-01-06 18:14 UTC, 삭망월 29.53일)
    var t = new Date(date + 'T00:00:00+09:00').getTime() + (min == null ? 21 * 60 : min) * 6e4;
    var a = ((t / 864e5 + 2440587.5 - 2451550.26) / 29.530588853) % 1; return a < 0 ? a + 1 : a;
  }
  function moonName(a) {
    return a < 0.03 || a > 0.97 ? '그믐' : a < 0.22 ? '초승달' : a < 0.29 ? '상현달' : a < 0.46 ? '차오르는 달' : a < 0.54 ? '보름달'
      : a < 0.71 ? '기우는 달' : a < 0.78 ? '하현달' : '그믐달';
  }
  // 12/25 가르시아 "이모지와 소개 문구부터 고쳐줘" — 달력·해·달 이모지 대신 앱 선 그림(휴대폰마다 다르게 보이지 않게)
  function flowIcon(b) { return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" stroke="#6b4226" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none">' + b + '</svg>'; }
  var IC_CAL = '<rect x="4" y="5.6" width="16" height="14.4" rx="2" fill="#fff4e3"/><path d="M4 10h16M8.4 3.6v3.6M15.6 3.6v3.6"/><path d="M8 14h2.4M13.6 14H16" stroke="#c98a4b"/>';
  var IC_SUN = '<path d="M6.6 17a5.4 5.4 0 0 1 10.8 0z" fill="#f4bf4f"/><path d="M3 17h18M7 20.4h10M12 5.6v2.6M4.8 9.4l1.7 1.6M19.2 9.4l-1.7 1.6"/>';
  function moonIcon(a) {   // a 0 = 삭 · 0.5 = 보름 — 밝은 쪽을 실제 모양대로(작은 그림이라 초승달은 조금 굵게)
    var r = 8, k = Math.cos(a * 2 * Math.PI), wax = a < 0.5, lit = '';
    if (a > 0.03 && a < 0.97) lit = '<path d="M12 4A8 8 0 0 ' + (wax ? 1 : 0) + ' 12 20A' + Math.max(0.1, Math.abs(k) * r * (k > 0 ? 0.7 : 1)).toFixed(1) + ' 8 0 0 ' + ((wax ? k > 0 : k <= 0) ? 0 : 1) + ' 12 4z" fill="#f4bf4f" stroke="none"/>';
    return flowIcon('<circle cx="12" cy="12" r="8" fill="#e6dccb" stroke="none"/>' + lit + '<circle cx="12" cy="12" r="8"/>');
  }
  // 절기(해마다 하루쯤 달라짐 — 앞뒤 하루로 본다)
  var TERMS = [['01-05', '소한'], ['01-20', '대한'], ['02-04', '입춘'], ['02-19', '우수'], ['03-05', '경칩'], ['03-20', '춘분'], ['04-05', '청명'], ['04-20', '곡우'],
    ['05-05', '입하'], ['05-21', '소만'], ['06-05', '망종'], ['06-21', '하지'], ['07-07', '소서'], ['07-22', '대서'], ['08-07', '입추'], ['08-23', '처서'],
    ['09-07', '백로'], ['09-23', '추분'], ['10-08', '한로'], ['10-23', '상강'], ['11-07', '입동'], ['11-22', '소설'], ['12-07', '대설'], ['12-22', '동지']];
  function termOf(date) {
    var d0 = new Date('2001-' + date.slice(5) + 'T12:00');
    for (var i = 0; i < TERMS.length; i++) { var dd = Math.round((d0 - new Date('2001-' + TERMS[i][0] + 'T12:00')) / 864e5); if (Math.abs(dd) <= 1) return { name: TERMS[i][1], off: dd }; }
    return null;
  }
  function seasonText(date) {
    var t = termOf(date); if (t) return t.name + ' 무렵';
    var m = +date.slice(5, 7), d = +date.slice(8, 10);
    return m + '월 ' + (d <= 10 ? '초' : d <= 20 ? '중순' : '끝자락');
  }

  // ── 그날에 맞는 것(점수가 높을수록 드문 것) ──
  // ctx: { all: 이 기기 산책 기록(시간 순), at: 이 산책의 자리, monthStars: 이번 달 별 산책들, nth: 이번 달 걸은 날 몇째(1부터), name: 별자리 이름 }
  function facts(r, ctx) {
    var out = [], prev = ctx.all.slice(0, ctx.at).filter(countable).map(read);
    var last = prev[prev.length - 1], gap = last ? dayNum(r.date) - dayNum(last.date) : 0;
    var nm = ctx.name, nth = ctx.nth || 0;
    if (r.start != null) {
      var tod = r.tod, s = r.start, e = r.start + r.min, ss = sunsetMin(r.date);
      if (ss >= s - 10 && ss <= e + 10)
        out.push({ k: 'sunset', score: 7, say: '해가 지던 무렵 나가서 ' + r.min + '분, 걷는 사이 하늘이 저물었어요.', second: '걷는 사이 해가 졌어요.', lead: '해가 지던 무렵',
          why: '해 진 시각 ' + hmText(ss) + '(날짜로 휴대폰이 계산) · 산책 ' + hmText(s) + '~' + hmText(e) });
      if (tod === '밤' && prev.length && !prev.some(function (o) { return o.tod === '밤'; }))
        out.push({ k: 'firstNight', score: 8, lead: '처음으로 함께 나간 밤', why: '내 기록 중 첫 밤 산책(' + hmText(s) + ')' });
      var ma = moonAge(r.date, s);
      if ((tod === '저녁' || tod === '밤') && Math.abs(ma - 0.5) < 0.05)
        out.push({ k: 'fullMoon', score: 8, lead: '보름달이 뜨는 ' + tod, why: '달 모양 보름(날짜와 시각으로 휴대폰이 계산)' });
      var timed = prev.filter(function (o) { return o.tod; }).slice(-20), cnt = {};
      timed.forEach(function (o) { cnt[o.tod] = (cnt[o.tod] || 0) + 1; });
      var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      if (timed.length >= 5 && top && top !== tod && cnt[top] / timed.length >= 0.6)
        out.push({ k: 'unusual', score: 7, lead: '평소엔 ' + top + '에 걷다가 이날은 ' + tod + '에 나간 길', why: '지난 ' + timed.length + '번 중 ' + cnt[top] + '번이 ' + top + ' 산책' });
      var run = 1, prevDay = dayNum(r.date);
      for (var j = prev.length - 1; j >= 0; j--) {
        var o = prev[j], dd = prevDay - dayNum(o.date);
        if (dd === 0) continue;
        if (dd !== 1 || o.tod !== tod) break;
        run++; prevDay = dayNum(o.date);
      }
      if (run >= 3) out.push({ k: 'streak', score: 6, lead: (KO_N[run] || run + '일') + ' 내리 ' + tod + '마다 나간 길', why: '이어진 ' + run + '일 모두 ' + tod + ' 산책' });
    }
    var term = termOf(r.date);
    if (term && (term.name === '동지' || term.name === '하지') && term.off) term = null;   // 12/21 처음 온 사람 점검 — '밤이 가장 긴 동지'가 전날·다음 날에도 나와 이틀 내리 같은 말이었음 → 동지·하지는 그날만
    if (term) out.push(term.name === '동지'
      ? { k: 'term', score: 8, lead: '일 년 중 밤이 가장 긴 동지', why: '절기 동지(날짜만)' }
      : term.name === '하지' ? { k: 'term', score: 8, lead: '일 년 중 낮이 가장 긴 하지', why: '절기 하지(날짜만)' }
      : { k: 'term', score: 5, lead: term.name + ' 무렵' + (r.tod ? '의 ' + r.tod : ''), second: term.name + ' 무렵이었어요.',
          why: '절기 ' + term.name + (term.off ? (term.off > 0 ? ' 다음 날' : ' 전날') : ' 당일') + '(날짜만)' });
    var ms = ctx.monthStars || [];
    // 12/21 처음 온 사람 점검 — 세 번 다 25분이어도 '가장 긴 산책'이라 했음 → 이 산책보다 짧은 게 하나는 있고 같은 길이는 이 산책뿐일 때만
    if (ms.length >= 3 && ms.every(function (o) { return (Number(o.durationMin) || 0) <= r.min; }) && ms.some(function (o) { return (Number(o.durationMin) || 0) < r.min; }) &&
        ms.filter(function (o) { return (Number(o.durationMin) || 0) === r.min; }).length <= 1)
      out.push({ k: 'longest', score: 7, lead: '이번 달 가장 길었던 산책', second: '이번 달 가장 긴 산책이에요.', why: '이번 달 산책 중 가장 김(' + r.min + '분)' });
    if (gap >= 4) {
      var gn = KO_N[gap] || gap + '일';
      out.push({ k: 'gap', score: 6, lead: gn + ' 만에 나간 길', second: gn + ' 만의 산책이었어요.', why: '지난 산책 ' + Number(last.date.slice(5, 7)) + '/' + Number(last.date.slice(8, 10)) + ' 뒤 ' + gap + '일' });
    }
    if (!prev.length) out.push({ k: 'first', score: 9, lead: '왈슨에서 처음 함께 걸은 날', why: '이 휴대폰의 첫 산책' });
    // 이정표 — 이번 달 걸은 날로(walk-stars.js DAYS·BORUM·MILKY)
    var S = window.WalsonStars;
    var mile = S && nth ? (nth === S.MILKY ? ['은하수가 흐른 날', '은하수가 흐르기 시작한 별이에요.'] : nth === S.BORUM ? ['보름을 채운 날', '보름을 채운 별이에요.']
      : nth === S.DAYS ? [nm + eul(nm) + ' 완성한 날', nm + eul(nm) + ' 완성한 별이에요.'] : null) : null;
    if (mile) out.push({ k: 'mile', score: 7, lead: mile[0], second: mile[1], why: '이번 달 걸은 날 ' + nth + '일째' });
    // 켜고 걸으면 더(12/09, walk-merit.js가 산책 끝에 판정) — 공원은 처음 들른 곳이면 앞에, 늘 가는 곳이면 뒤로.
    // 공유 사진(ctx.share — star-card.js)엔 공원 이름을 넣지 않는다(자주 가는 곳은 사는 곳을 알려 줘서 — 가르시아 12/09 "그대로")
    var pk = Array.isArray(r.w.parks) && r.w.parks[0];
    if (pk && pk.min > 0) {
      var pn = !ctx.share && pk.n ? pk.n : '', firstPark = pn && !prev.some(function (o) { return (o.w.parks || []).some(function (q) { return q.n === pk.n; }); });
      out.push({ k: 'park', score: firstPark ? 7.5 : 4, lead: (pn ? pn + '에' : '공원에') + ' 들른 길', second: (pn ? pn : '공원') + '에서 ' + pk.min + '분쯤 걸었어요.',
        why: '공원 안에서 약 ' + pk.min + '분(걸은 길과 지도의 공원으로 휴대폰이 계산)' + (firstPark ? ' · 처음 들른 공원' : '') });
    }
    var nr = Number(r.w.newRoadM) || 0;
    if (nr > 0) out.push({ k: 'newRoad', score: 7, lead: '처음 걸어 본 길로 나선 날', second: '처음 걸어 본 길이 ' + (nr >= 1000 ? (Math.round(nr / 100) / 10) + 'km' : nr + 'm') + '쯤 있었어요.',
      why: '지난 산책들에 없던 길 ' + nr + 'm(이 휴대폰 기록으로 계산)' });
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  // ── 산책 끝 답(walk-end.html — 냄새 sniff 1~5 · 응가 poop 0·1·2(2번 이상) · 충분했나요 feel enough|short) ──
  // 11/30 가르시아 "그날 산책 마친 정보에 따라 한 문장 요약도 들어가야" — 답이 있으면 문장 가운데에 그 산책 모습을 넣는다.
  // 말마다 이어 쓰는 꼴(~고)과 꾸미는 꼴(~은) 둘. 답을 하나도 안 골랐으면 null(예전 문장 그대로)
  var SNIFF = { 5: ['냄새를 실컷 맡고', '냄새를 실컷 맡은'], 4: ['냄새를 많이 맡고', '냄새를 많이 맡은'], 3: ['냄새도 맡고', '냄새도 맡은'],
    2: ['냄새를 조금 맡고', '냄새를 조금 맡은'], 1: ['냄새는 거의 못 맡고', '냄새는 거의 못 맡은'] };
  // 12/01 기록 적는 칸 자세히 — 오늘 있었던 일(did, 여러 개)·하늘(weather)도 문장 재료로. 있었던 일이 먼저, 그다음 하늘·냄새·응가
  // 12/22 걷지 않은 외출(안고 · 개모차) — '걸은'이라 적지 않게 하늘·마무리 말도 따로
  var OUT = { carry: ['품에 안겨 바람을 쐬고', '품에 안겨 바람을 쐰', '안고 바람 쐼'], stroller: ['개모차를 타고 바람을 쐬고', '개모차를 타고 바람을 쐰', '개모차 탐'] };
  var WXO = { clear: ['맑은 하늘을 보고', '맑은 하늘을 본', '맑음'], rain: ['빗소리를 듣고', '빗소리를 들은', '비'], snow: ['눈을 구경하고', '눈을 구경한', '눈'] };
  function outOf(w) { var d = w && Array.isArray(w.did) ? w.did : []; return d.indexOf('carry') >= 0 ? 'carry' : d.indexOf('stroller') >= 0 ? 'stroller' : ''; }
  var DID = { new: ['새 길로 가서', '새 길로 간', '새 길'], friend: ['친구를 만나고', '친구를 만난', '친구를 만남'], run: ['신나게 뛰고', '신나게 뛴', '신나게 뜀'],
    slow: ['느긋하게 걷고', '느긋하게 걸은', '느긋하게 걸음'], rest: ['쉬엄쉬엄 쉬어 가고', '쉬엄쉬엄 쉬어 간', '쉬었다 옴'] };
  var WXS = { clear: ['맑은 하늘 아래 걷고', '맑은 하늘 아래 걸은', '맑음'], rain: ['빗속을 걷고', '빗속을 걸은', '비'], snow: ['눈을 맞으며 걷고', '눈을 맞으며 걸은', '눈'] };
  function endOf(w) {
    var sn = Math.round(Number(w.sniff) || 0), pp = Math.round(Number(w.poop) || 0), bits = [], out = outOf(w), WXT = out ? WXO : WXS;
    if (out) bits.push({ p: OUT[out], why: '있었던 일 ' + OUT[out][2] });
    (Array.isArray(w.did) ? w.did : []).forEach(function (k) { if (DID[k]) bits.push({ p: DID[k], why: '있었던 일 ' + DID[k][2] }); });
    if (WXT[w.weather]) bits.push({ p: WXT[w.weather], why: '하늘 ' + WXT[w.weather][2] });
    if (SNIFF[sn]) bits.push({ p: SNIFF[sn], why: '냄새 ' + sn + '/5' });
    // 12/21 "못 치웠어요"(poopLeft — walk-end-3.js)를 고른 날도 '치운'이라 적던 것 — 못 치운 날은 '응가도 한'
    var left = !!w.poopLeft;
    if (pp >= 2) bits.push({ p: left ? ['응가를 두어 번 하고', '응가를 두어 번 한'] : ['응가를 두어 번 치우고', '응가를 두어 번 치운'], why: '응가 2번 이상' });
    else if (pp === 1) bits.push({ p: left ? ['응가도 하고', '응가도 한'] : ['응가도 치우고', '응가도 치운'], why: '응가 1번' });
    var feel = w.feel === 'enough' || w.feel === 'short' ? w.feel : null;
    if (!bits.length && !feel) return null;
    return { bits: bits, feel: feel, out: out };
  }
  // 문장 마무리(12/01 가르시아 "문장이 중요해서 완성하는 문장 마무리에 변화를") — 같은 말로만 끝나지 않게 산책마다 고른다.
  // 고르는 건 날짜·분·시작 시각으로 정해져서 같은 산책은 늘 같은 문장(열 때마다 바뀌지 않음). 산책 안 한 날을 탓하거나 "다음엔 더" 같은 재촉은 넣지 않는다
  var TAIL = {
    enough: [', 충분히 걸었어요.', ', 둘 다 흡족한 길이었어요.', ', 발걸음이 가벼웠어요.', ', 꽉 채워 걸었어요.', ', 오늘 몫을 다 걸었어요.'],
    short: [', 잠깐이어도 좋았어요.', ', 조금 짧게 다녀왔어요.', ', 가볍게 한 바퀴였어요.', ', 짧고 가볍게 다녀왔어요.'],   // 12/22 답이 '아쉬워요' → '짧게'라 아쉽다는 말 뺌
    none: ['이었어요.', '을 함께 걸었어요.', '이 하늘에 별을 띄웠어요.', '을 둘이서 걸었어요.']   // "46분" 뒤에 바로 붙는 꼴
  // 12/07 가르시아 "추모 느낌 — 고쳐서 배포": '별이 됐어요'(반려동물이 떠났을 때 쓰는 말)·'남았어요'·'기억이에요'를 빼고 뜨다·켜다·잇다로
  };
  var TAIL_OUT = {
    enough: [', 바깥 바람이 참 좋았어요.', ', 둘 다 흡족한 나들이였어요.', ', 콧바람을 넉넉히 쐤어요.'],
    short: [', 잠깐이어도 좋은 바람이었어요.', ', 짧고 포근하게 다녀왔어요.'],
    none: ['을 함께 다녀왔어요.', '이 하늘에 별을 띄웠어요.', ', 둘이서 같은 바람을 맞았어요.']
  };
  var STAR = ['하늘에 별 하나를 띄웠어요.', '별자리에 빛 하나를 켰어요.', '별자리에 한 점을 보탰어요.', '별자리를 한 칸 이었어요.'];   // '산책이 ' 뒤에 붙음
  function pickOf(list, r) { return list[Math.abs(dayNum(r.date) * 7 + r.min * 3 + (r.start || 0)) % list.length]; }
  // 여는 말 + 산책 끝 답 — "해가 지던 무렵, 냄새를 실컷 맡고 응가도 치운 46분, 충분히 걸었어요." 여는 말이 긴 날은 응가·냄새 순으로 덜어 낸다(근거 줄도 문장에 든 것만)
  function endSentence(r, fs, end) {
    var a = r.start == null ? fs.filter(function (f) { return f.lead && /^(gap|term|longest|first|mile)$/.test(f.k); })[0]
      : fs.filter(function (f) { return f.lead; })[0];
    var lead = a ? a.lead : seasonText(r.date) + (r.tod ? '의 ' + r.tod : '');
    if (end.out) lead = lead.replace('걸은 날', '나선 날').replace('걷다가', '나가다가');
    // 여럿이면 앞은 이어 쓰는 꼴(~고), 마지막만 꾸미는 꼴(~은) — 세 개까지, 길면 뒤에서부터 덜어 낸다
    var frontOf = function (u) { return u.map(function (x, i) { return i === u.length - 1 ? x.p[1] : x.p[0]; }).join(' '); };
    var use = end.bits.slice(0, 3);
    while (use.length > 1 && (lead + frontOf(use)).length > (use.length >= 3 ? 40 : 32)) use = use.slice(0, -1);
    if (use.length < 3 && (lead + frontOf(use)).length > 36) use = [];   // 12/22 세 개가 37~40자면 위에서 통과하고 여기서 통째로 빠졌음 — 많이 적은 날일수록 빈 문장
    var front = frontOf(use), why = use.map(function (u) { return u.why; });
    if (end.feel) why.push(end.feel === 'enough' ? '충분했어요' : '짧게 다녀왔어요');
    var basis = (a ? [a.why] : ['계절 ' + seasonText(r.date) + '(날짜만)']).concat(why.length ? ['산책 끝에 고른 답 — ' + why.join(' · ')] : [],
      ['걸은 시간 ' + r.min + '분' + (r.start != null ? ' · ' + hmText(r.start) + ' 시작' : '')]);
    return { text: lead + ', ' + (front ? front + ' ' : '') + r.min + '분' + pickOf((end.out ? TAIL_OUT : TAIL)[end.feel || 'none'], r), basis: basis, main: a ? a.k : 'end' };
  }

  // ── 문장 ──
  function sentence(r, ctx) {
    var fs = facts(r, ctx), end = endOf(r.w);
    if (end) return endSentence(r, fs, end);
    if (r.start == null) {
      var fa = fs.filter(function (f) { return f.lead && /^(gap|term|longest|first|mile)$/.test(f.k); })[0];
      var day = Number(r.date.slice(5, 7)) + '월 ' + Number(r.date.slice(8, 10)) + '일';
      return { text: (fa ? fa.lead : day) + ', ' + r.min + '분을 다녀온 산책이 ' + pickOf(STAR, r),
        basis: (fa ? [fa.why] : []).concat(['다녀와서 적은 산책이라 시각은 몰라요 — 시간대·해·달은 빼요', '걸은 시간 ' + r.min + '분(적은 값)']) };
    }
    var startTxt = hmText(r.start);
    if (!fs.length) {
      var wd = WD[new Date(r.date + 'T12:00').getDay()];
      return { text: seasonText(r.date) + ', ' + wd + '요일 ' + r.tod + '의 ' + r.min + '분이 ' + pickOf(STAR, r),
        basis: ['계절 ' + seasonText(r.date) + '(날짜만)', '시간대 ' + r.tod + '(' + startTxt + ') · 걸은 시간 ' + r.min + '분'] };
    }
    var a = fs[0], text = a.say || a.lead + ', ' + r.min + '분의 산책이 ' + pickOf(STAR, r), basis = [a.why];
    var b = fs.filter(function (f) { return f.second && f.k !== a.k; })[0];
    if (b) { text += ' ' + b.second; basis.push(b.why); }
    basis.push('걸은 시간 ' + r.min + '분 · ' + startTxt + ' 시작');
    return { text: text, basis: basis, main: a.k };
  }

  // ── ① 그날의 하늘 장면(날씨는 모름 — 시간대·해·달만) ──
  var GRAD = { 아침: ['hsl(205 70% 68%)', 'hsl(35 90% 84%)'], 낮: ['hsl(205 78% 58%)', 'hsl(198 70% 84%)'], 저녁: ['hsl(255 42% 34%)', 'hsl(15 85% 68%)'], 밤: ['hsl(236 52% 9%)', 'hsl(240 40% 22%)'] };
  function rng(seed) { var a = seed | 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function drawMoon(g, x, y, rad, a, bgc) {
    if (a < 0.03 || a > 0.97) return;   // 삭 — 별만
    var glow = g.createRadialGradient(x, y, 0, x, y, rad * 3); glow.addColorStop(0, 'rgba(255,250,220,.35)'); glow.addColorStop(1, 'rgba(255,250,220,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(x, y, rad * 3, 0, 7); g.fill();
    g.fillStyle = 'hsl(50 90% 88%)'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    if (Math.abs(a - 0.5) > 0.04) {
      var off = 2 * rad * (1 - Math.abs(a - 0.5) * 2);
      g.save(); g.beginPath(); g.arc(x, y, rad + 0.5, 0, 7); g.clip();
      g.fillStyle = bgc; g.beginPath(); g.arc(a < 0.5 ? x - off : x + off, y, rad + 1, 0, 7); g.fill(); g.restore();
    }
  }
  function drawScene(cv, r, sent, dogImg) {
    var dpr = Math.min(window.devicePixelRatio || 1, 3), W = cv.clientWidth || 360, H = 140;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var tod = r.tod || '낮', key = sent.main, gr = GRAD[tod];
    var dusk = tod === '저녁' && r.start != null && r.start > sunsetMin(r.date) + 20;
    if (key === 'sunset') gr = ['hsl(262 40% 32%)', 'hsl(18 90% 66%)'];
    else if (dusk) gr = ['hsl(240 45% 15%)', 'hsl(268 32% 36%)'];
    if (r.start == null) gr = ['hsl(220 30% 72%)', 'hsl(35 50% 88%)'];   // 시각 모름 — 은은한 낮
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, gr[0]); bg.addColorStop(1, gr[1]);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var rr = rng(dayNum(r.date) * 97 + (r.start || 0)), groundY = H - 28;
    if (r.start != null && (tod === '밤' || dusk)) {
      for (var i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + rr() * 0.6).toFixed(2) + ')'; g.fillRect(rr() * W, rr() * (groundY - 20), 1.4, 1.4); }
      drawMoon(g, W * 0.78, 36, 13, moonAge(r.date, r.start), gr[0]);
    } else if (r.start != null) {
      var sx = tod === '아침' ? W * 0.18 : tod === '낮' ? W * 0.5 : W * 0.8, sy = tod === '낮' ? 30 : tod === '아침' ? 60 : groundY - 4;
      var halo = g.createRadialGradient(sx, sy, 0, sx, sy, 46); halo.addColorStop(0, 'rgba(255,240,200,.75)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = halo; g.beginPath(); g.arc(sx, sy, 46, 0, 7); g.fill();
      g.fillStyle = tod === '저녁' || key === 'sunset' ? 'hsl(22 95% 62%)' : 'hsl(45 100% 80%)'; g.beginPath(); g.arc(sx, sy, 14, 0, 7); g.fill();
    }
    g.fillStyle = tod === '밤' || dusk ? 'hsl(240 25% 12%)' : tod === '저녁' ? 'hsl(260 20% 26%)' : 'hsl(140 18% 42%)';
    g.fillRect(0, groundY, W, H - groundY);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, groundY, W, 2);
    if (dogImg && dogImg.complete && dogImg.naturalWidth) {
      var dh = 34, dw = dh * dogImg.naturalWidth / dogImg.naturalHeight;
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(dogImg, W * 0.14, groundY - dh + 8, dw, dh);
    }
  }

  // ── 카드 ──
  // z-index: 큰 하늘 판(walk-stars.js .wst-back 1150) 위, 별 카드(.wsc-back 1160) 아래 — [별 카드로 저장·공유]가 이 카드 위에 뜬다
  var CSS = '.wsm-back{position:fixed;inset:0;z-index:1155;background:rgba(10,8,30,.5);display:flex;align-items:flex-end;justify-content:center}' +
    '.wsm{width:100%;max-width:440px;max-height:94vh;max-height:94dvh;overflow-y:auto;background:var(--bg,#fffdfd);color:var(--ink,#121215);border-radius:22px 22px 0 0;padding:14px 14px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box;animation:wsm-up .28s ease-out}' +
    '@keyframes wsm-up{from{transform:translateY(36px);opacity:0}to{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.wsm{animation:none}}' +
    '.wsm-head{display:flex;align-items:center;justify-content:space-between;margin:0 2px 8px}.wsm-head b{font-size:18px;font-weight:900}.wsm-head small{display:block;font-size:14px;font-weight:700;color:var(--ink-soft,#6b6b70);margin-top:2px}' +
    '.wsm-x{border:0;background:var(--panel,#fff);color:var(--ink,#121215);width:40px;height:40px;border-radius:50%;font-size:20px;font-weight:800;cursor:pointer;flex:none}' +
    '.wsm-part{margin:14px 2px 6px;font-size:14px;font-weight:900;color:var(--accent,#b4567a)}' +
    '.wsm-scene{position:relative;border-radius:16px;overflow:hidden}.wsm-scene canvas{display:block;width:100%;height:140px}' +
    '.wsm-tag{position:absolute;left:10px;top:9px;font-size:14px;font-weight:800;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.45)}' +
    '.wsm-flow{display:flex;gap:4px;margin-top:8px}.wsm-flow div{flex:1;text-align:center;border-radius:10px;padding:6px 2px 6px;background:var(--panel,#fff);font-size:16px;line-height:1.1}' +
    '.wsm-flow small{display:block;font-size:14px;font-weight:800;color:var(--ink-soft,#6b6b70);margin-top:4px}' +
    '.wsm-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.wsm-facts div{background:var(--panel,#fff);border:1px solid var(--panel-border,#f0d6e2);border-radius:12px;padding:8px 9px}' +
    '.wsm-facts small{display:block;font-size:14px;font-weight:700;color:var(--ink-soft,#6b6b70)}.wsm-facts b{display:block;font-size:16px;font-weight:900;margin-top:2px;word-break:keep-all}.wsm-facts b.dim{font-size:14px;font-weight:700;color:var(--ink-soft,#6b6b70)}' +
    '.wsm-line{background:var(--panel,#fff);border:1px solid var(--panel-border,#f0d6e2);border-radius:16px;padding:13px 13px 11px}' +
    '.wsm-who{font-size:14px;font-weight:800;color:var(--ink-soft,#6b6b70);display:flex;align-items:center;gap:6px;flex-wrap:wrap}.wsm-badge{background:var(--hl,#fff0f6);color:var(--hl-ink,#121215);border-radius:999px;padding:2px 9px}' +
    '.wsm-said{margin:7px 0 0;font-size:17px;line-height:1.55;font-weight:800;word-break:keep-all}' +
    '.wsm-basis{margin:9px 0 0;padding:0;list-style:none;font-size:14px;line-height:1.6;color:var(--ink-soft,#6b6b70)}.wsm-basis li:before{content:"· "}' +
    '.wsm-orig{margin-top:8px;font-size:14px;color:var(--ink-soft,#6b6b70)}.wsm-orig summary{cursor:pointer;font-weight:700}.wsm-orig p{margin:5px 0 0;line-height:1.5}' +
    '.wsm-mine{margin-top:9px;border-left:3px solid var(--accent,#b4567a);padding:4px 0 4px 10px}.wsm-mine p{margin:4px 0 0;font-size:16px;font-weight:700;line-height:1.5;word-break:keep-all}' +
    '.wsm-btns{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}.wsm-btns button{border:1.5px solid var(--panel-border,#f0d6e2);background:var(--bg,#fffdfd);color:var(--ink,#121215);border-radius:999px;padding:9px 14px;font:inherit;font-size:15px;font-weight:800;cursor:pointer}' +
    '.wsm-btns button.main{background:var(--accent,#b4567a);border-color:var(--accent,#b4567a);color:#fff}' +
    '.wsm-end{margin-top:12px}.wsm-end button{flex:1;min-height:46px}' +
    '.wsm-edit textarea,.wsm-edit input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;font-weight:700;color:var(--ink,#121215);background:var(--bg,#fffdfd);border:1.5px solid var(--panel-border,#f0d6e2);border-radius:12px;padding:9px 10px;margin-top:8px;resize:vertical}' +
    '.wsm-cnt{text-align:right;font-size:14px;color:var(--ink-soft,#6b6b70);margin-top:3px}' +
    '.wsm-note{margin:12px 2px 0}.wsm-lock{display:inline-flex;align-items:center;gap:5px;font-size:14px;font-weight:700;color:var(--ink-soft,#6b6b70);text-decoration:none}.wsm-lock svg{width:13px;height:13px;flex:none}';
  var LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/><path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';

  // w: 산책 기록 하나, o: { nth(이번 달 걸은 날 몇째, 1부터), monthStars(이번 달 별 산책 기록들), name(별자리 이름), dog(도트 강아지 id), onChange }
  function open(w, o) {
    o = o || {};
    if (!w || !w.date) return null;
    if (!document.getElementById('wsm-css')) { var stl = document.createElement('style'); stl.id = 'wsm-css'; stl.textContent = CSS; document.head.appendChild(stl); }
    var all = walks(), at = atOf(all, w);
    var r = read(w), name = o.name || '우리 개 별자리', nth = o.nth || 0;
    var ctx = { all: all, at: at, monthStars: o.monthStars || [], nth: nth, name: name };
    var sent = sentence(r, ctx), id = idOf(w), mode = 'view';
    var d = new Date(r.date + 'T12:00');
    var title = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()] + '요일';
    var sub = nth ? name + ' · ' + nth + '일째 별' : '';
    var ma = moonAge(r.date, r.start), ss = sunsetMin(r.date);
    var S = window.WalsonStars, canCard = !!(S && S.openDay);

    var back = document.createElement('div'); back.className = 'wsm-back';
    back.innerHTML = '<div class="wsm" role="dialog" aria-modal="true" aria-label="' + esc(title) + ' 별 기억">' +
      '<div class="wsm-head"><div><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></div><button type="button" class="wsm-x" data-a="close" aria-label="닫기">×</button></div>' +
      '<p class="wsm-part">① 그날의 하늘</p>' +
      '<div class="wsm-scene"><canvas aria-hidden="true"></canvas><span class="wsm-tag"></span></div>' +
      '<div class="wsm-flow"><div>' + flowIcon(IC_CAL) + '<small>' + esc(seasonText(r.date)) + '</small></div><div>' + flowIcon(IC_SUN) + '<small>해 짐 ' + hmText(ss) + '</small></div>' +
        (r.start == null ? '' : '<div>' + moonIcon(ma) + '<small>' + esc(moonName(ma)) + '</small></div>') + '</div>' +
      '<p class="wsm-part">② 그날의 기록</p>' +
      '<div class="wsm-facts">' + [
        ['날짜', (d.getMonth() + 1) + '/' + d.getDate() + ' ' + WD[d.getDay()]],
        ['시간대', r.tod, '시각 모름'],
        ['걸은 시간', r.min + '분'],
        ['거리', r.km ? r.km.toFixed(1) + 'km' : null, r.after ? '적은 산책' : '길 조각남'],
        ['시작', r.start != null ? hmText(r.start) : null, '모름'],
        ['산책', r.after ? '다녀와서 적음' : '잰 산책']
      ].map(function (c) { return '<div><small>' + c[0] + '</small>' + (c[1] != null ? '<b>' + esc(c[1]) + '</b>' : '<b class="dim">' + c[2] + '</b>') + '</div>'; }).join('') + '</div>' +
      '<p class="wsm-part">③ 그날의 문장</p>' +
      '<div class="wsm-line"></div>' +
      (canCard ? '<div class="wsm-btns wsm-end"><button type="button" data-a="card">✦ 별 카드로 저장·공유</button></div>' : '') +
      '<p class="wsm-note"><a class="wsm-lock" href="privacy.html">' + LOCK + '이 휴대폰에만 남아요</a></p>' +
      '</div>';
    document.body.appendChild(back);
    var cv = back.querySelector('canvas'), line = back.querySelector('.wsm-line');
    back.querySelector('.wsm-tag').textContent = r.start == null ? '그날 · 다녀와서 적은 산책'
      : r.tod + ' ' + hmText(r.start) + ((r.tod === '저녁' || r.tod === '밤') ? ' · ' + moonName(ma) : '');
    var dogImg = new Image();
    dogImg.onload = function () { drawScene(cv, r, sent, dogImg); };
    if (o.dog) dogImg.src = window.WalsonAzit && WalsonAzit.dogSrc ? WalsonAzit.dogSrc(o.dog) : 'icons/soft/dex/' + o.dog + '.webp';   // 12/11 도트 없앰 — 카툰 앉은 그림
    drawScene(cv, r, sent, null);

    function draw() {
      var my = myOf(w);
      if (mode === 'edit' || mode === 'line') {
        var isEdit = mode === 'edit', max = isEdit ? 80 : 120;
        line.innerHTML = '<div class="wsm-who"><span class="wsm-badge">' + (isEdit ? '문장 고치기' : '내 한 줄') + '</span>' + (isEdit ? '왈슨 문장을 내 말로' : '이 별에 남길 말') + '</div>' +
          '<div class="wsm-edit">' + (isEdit ? '<textarea rows="3" maxlength="80"></textarea>' : '<input maxlength="120" placeholder="예) 우산 들고 나갔는데 결국 안 썼다">') + '<div class="wsm-cnt"></div></div>' +
          '<div class="wsm-btns"><button type="button" class="main" data-a="ok">' + (isEdit ? '저장' : '남기기') + '</button>' +
          ((isEdit ? my.edit : my.line) ? '<button type="button" data-a="clear">' + (isEdit ? '왈슨 문장으로 되돌리기' : '지우기') + '</button>' : '') +
          '<button type="button" data-a="cancel">취소</button></div>';
        var f = line.querySelector(isEdit ? 'textarea' : 'input'), cnt = line.querySelector('.wsm-cnt');
        f.value = isEdit ? (my.edit || sent.text) : (my.line || '');
        var c1 = function () { cnt.textContent = f.value.length + '/' + max; }; f.addEventListener('input', c1); c1();
        try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
        return;
      }
      var edited = !!my.edit;
      line.innerHTML = '<div class="wsm-who"><span class="wsm-badge">' + (edited ? '내가 고친 문장' : '왈슨의 문장') + '</span></div>' +
        '<p class="wsm-said"></p>' +
        (edited ? '<details class="wsm-orig"><summary>왈슨 원래 문장</summary><p></p></details>'
                : '<ul class="wsm-basis">' + sent.basis.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>') +
        (my.line ? '<div class="wsm-mine"><div class="wsm-who">내 한 줄</div><p></p></div>' : '') +
        '<div class="wsm-btns"><button type="button" data-a="toEdit">✎ 문장 고치기</button><button type="button" data-a="toLine">' + (my.line ? '내 한 줄 고치기' : '+ 내 한 줄') + '</button></div>';
      line.querySelector('.wsm-said').textContent = edited ? my.edit : sent.text;
      if (edited) line.querySelector('.wsm-orig p').textContent = sent.text;
      if (my.line) line.querySelector('.wsm-mine p').textContent = my.line;
    }
    function put(fn) {
      var allm = load(), my = allm[id] || {};
      fn(my);
      if (my.edit || my.line || my.noNote) { my.at = Date.now(); allm[id] = my; } else delete allm[id];
      save(allm); mode = 'view'; draw();
      if (o.onChange) o.onChange();
    }
    draw();
    function close() { back.remove(); document.removeEventListener('keydown', onKey, true); if (o.onClose) o.onClose(); }
    function onKey(e) {
      if (e.key !== 'Escape' || document.querySelector('.wsc-back')) return;   // 위에 별 카드가 떠 있으면 그것부터(별 카드가 닫음)
      e.stopPropagation(); close();
    }
    document.addEventListener('keydown', onKey, true);   // 아래 큰 하늘 판보다 먼저 닫힘
    back.addEventListener('click', function (e) {
      if (e.target === back) { close(); return; }
      var t = e.target.closest && e.target.closest('[data-a]'), a = t && t.getAttribute('data-a');
      if (!a) return;
      if (a === 'close') close();
      else if (a === 'card') { if (S && S.openDay) S.openDay(r.date); }   // main의 별 카드(그날 첫 산책 한 장 — 저장·공유)
      else if (a === 'toEdit') { mode = 'edit'; draw(); }
      else if (a === 'toLine') { mode = 'line'; draw(); }
      else if (a === 'cancel') { mode = 'view'; draw(); }
      else if (a === 'ok') {
        var v = (line.querySelector('textarea, input').value || '').replace(/[\u0000-\u001f]/g, ' ').trim();
        if (mode === 'edit') put(function (my) { if (v && v !== sent.text) my.edit = v.slice(0, 80); else delete my.edit; });
        else put(function (my) { if (v) { my.line = v.slice(0, 120); delete my.noNote; } else { delete my.line; if (notesText(w)) my.noNote = 1; } });
      } else if (a === 'clear') {
        if (mode === 'edit') put(function (my) { delete my.edit; }); else put(function (my) { delete my.line; if (notesText(w)) my.noNote = 1; });
      }
    });
    return { close: close };
  }
  // 그 산책에 내가 남긴 것이 있나(별에 분홍 테)
  // 산책 중 남긴 한 줄(12/03 — walk.html 고르기 판 [한 줄] → 산책 기록 w.notes [{ t, text }])은 내 한 줄을 따로 적지 않았을 때 그 자리에.
  // 카드에서 [지우기]를 누르면 noNote로 표시해 다시 나오지 않게
  function notesText(w) { return w && Array.isArray(w.notes) ? w.notes.map(function (n) { return n && n.text; }).filter(Boolean).join(' · ') : ''; }
  function myOf(w) {
    var my = w ? load()[idOf(w)] || {} : {};
    if (!my.line && !my.noNote) { var nt = notesText(w); if (nt) { my = Object.assign({}, my); my.line = nt; } }
    return my;
  }
  function has(w) { var my = myOf(w); return !!(my.edit || my.line); }
  // 내가 고친 문장·내 한 줄(11/30 — 3D 하늘 sky.html 별 하나 화면이 같이 보인다). 없으면 null
  function mine(w) { var my = myOf(w); return my.edit || my.line ? { edit: my.edit || '', line: my.line || '' } : null; }
  // 이 산책이 기록 몇째인지 — walks()는 부를 때마다 새로 읽어 같은 물건이 아니라, 못 찾으면 산책 열쇠(walkId)로 찾는다
  function atOf(all, w) {
    var at = all.indexOf(w);
    if (at < 0) { var id = idOf(w); for (var i = 0; i < all.length; i++) if (idOf(all[i]) === id) { at = i; break; } }
    return at < 0 ? all.length : at;
  }

  // 산책 끝 기록 칸의 "별에 적을 한 줄"(12/01) — 별 기억 카드에서 남기는 한 줄과 같은 자리(빈 글이면 지움, 고친 문장 edit은 그대로)
  function setLine(w, text) {
    var all = load(), id = idOf(w), t = String(text || '').trim().slice(0, 40), cur = all[id] || {};
    if (t) cur.line = t; else delete cur.line;
    if (cur.edit || cur.line) { cur.at = Date.now(); all[id] = cur; } else delete all[id];
    save(all);
  }
  window.WalsonMemory = { setLine: setLine, open: open, has: has, mine: mine, sentence: function (w, o) { o = o || {}; var all = walks(); return sentence(read(w), { all: all, at: atOf(all, w), monthStars: o.monthStars || [], nth: o.nth || 0, name: o.name || '우리 개 별자리', share: !!o.share }); },
    sunsetMin: sunsetMin, moonAge: moonAge, moonName: moonName, termOf: termOf };
})();
