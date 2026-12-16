// 산책 끝 짤(2026-12-16 가르시아 "개 인스타 짤은 살아 움직이는데 기록 쌓기는 어렵다" → 시안 walk-meme-sian.html → "산책 끝 저장하기 뒤에 짤 넣어줘").
// 전역 window.WalsonMeme. 산책 끝 기록 판 [저장하기] → (선물 · 우리 개 한마디) → 이 짤 창 → 하늘.
//   톡톡 답(응가·냄새·짧게·공원·하늘·있었던 일)과 걸은 분·시각, 지난 산책 기록(이 휴대폰 WalsonStore.walks)으로 짤 한 장.
//   꼴 셋: 업무 일지 · 속보 · 산책 리뷰 — 월요일·금요일·월말은 특별판(일지 꼴), 눈에 띄는 날은 속보, 평소엔 일지. 창에서 다른 꼴로 바꿔 봄.
//   새 그림·AI 없이 카툰 견종 몸 자세 컷(icons/soft/<견종>/pose9)에 글만. 사진으로 그린 우리 개는 그 그림 한 장.
//   아무것도 저장·전송하지 않는다(보내기는 사용자가 누를 때 공유 창). 말·그리기를 고치면 시안도 같이(시안은 이 파일을 읽지 않음).
(function () {
  'use strict';
  if (window.WalsonMeme) return;
  var BR = (window.WALSON_CONFIG && WALSON_CONFIG.brand) || { name: 'WALSON', tagline: '당신과 강아지의 유의미한 산책' };
  function json(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  // ── 말 ──
  function jong(s) { var c = s.charCodeAt(s.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
  function ga(n) { return n + (jong(n) ? '이가' : '가'); }
  function nun(n) { return n + (jong(n) ? '이는' : '는'); }
  function seedOf(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function pick(arr, s) { return arr[(s >>> 0) % arr.length]; }
  var TOD = { am: '아침', day: '낮', pm: '저녁', night: '밤' };
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];

  function weekStart(d) { var s = new Date(d); s.setDate(s.getDate() - (s.getDay() + 6) % 7); s.setHours(0, 0, 0, 0); return s; }
  // 기록 비교 — 그 날(tl[i])과 그 앞 기록으로. 눈에 띄는 차례로 한 줄씩
  function stats(tl, i) {
    var me = tl[i], past = tl.slice(i + 1), ws = weekStart(me.date), wk = tl.slice(i).filter(function (e) { return e.walk && e.date >= ws; });
    var streak = 0; for (var k = i; k < tl.length && tl[k].walk; k++) streak++;
    var lws = new Date(ws); lws.setDate(lws.getDate() - 7);
    var lw = past.filter(function (e) { return e.walk && e.date >= lws && e.date < ws; });
    var mo = tl.slice(i).filter(function (e) { return e.walk && e.date.getMonth() === me.date.getMonth(); });
    var y = tl[i + 1], sum = function (L, k) { return L.reduce(function (a, e) { return a + (k === 'poop' ? e.poop : e[k] || 0); }, 0); };
    var o = { streak: streak, wkDays: wk.length, wkPoop: sum(wk, 'poop'), wkMax: wk.length >= 3 && wk.every(function (e) { return e.m <= me.m; }),
      lw: { days: lw.length, min: sum(lw, 'm'), poop: sum(lw, 'poop') },
      mo: { days: mo.length, poop: sum(mo, 'poop'), max: mo.reduce(function (a, e) { return Math.max(a, e.m); }, 0), rain: mo.filter(function (e) { return e.wx === 'rain'; }).length },
      first: !past.some(function (e) { return e.walk; }), yDiff: y && y.walk ? me.m - y.m : null, back: y && !y.walk && past.some(function (e) { return e.walk; }),
      friendFirst: me.did.friend && !wk.slice(1).some(function (e) { return e.did.friend; }) };
    var L = [];
    if (o.first) L.push('첫 출근 · 신입 사원');
    // 연속 출근은 고비 날(3·5·7·10·14·21·30일)에만 앞에 — 매일 같은 줄이 되지 않게, 그 밖엔 맨 뒤 후보
    var SM = [3, 5, 7, 10, 14, 21, 30], skTxt = streak >= 7 ? streak + '일 연속 출근 · 개근상 확정' : streak + '일 연속 출근 · 개근상 후보';
    if (SM.indexOf(streak) >= 0) L.push(skTxt);
    if (me.wx === 'rain' && o.mo.rain >= 2) L.push('비 오는 날 산책 이번 달 ' + o.mo.rain + '번째');
    if (o.wkMax) L.push('이번 주 최장 근무');
    if (o.friendFirst) L.push('이번 주 첫 거래처 미팅');
    if (me.poop && o.wkPoop >= 3) L.push('이번 주 응가 실적 ' + o.wkPoop + '건');
    if (o.back) L.push('어제 쉬고 오늘 복귀');
    if (o.yDiff != null && o.yDiff >= 10) L.push('어제보다 ' + o.yDiff + '분 더 일함');
    else if (o.yDiff != null && o.yDiff <= -10) L.push('어제보다 ' + -o.yDiff + '분 덜 일함 · 내일 만회 예정');
    if (streak >= 3 && SM.indexOf(streak) < 0) L.push(skTxt);
    o.lines = L;
    return o;
  }
  // 특별판 — 월요일 주간 회의록 · 금요일 불금 퇴근 보고 · 그달 마지막 날 이달의 인사평가
  function edition(d) { var n = new Date(d); n.setDate(n.getDate() + 1); return n.getMonth() !== d.getMonth() ? 'month' : d.getDay() === 1 ? 'mon' : d.getDay() === 5 ? 'fri' : ''; }
  var ED_NAME = { mon: '월요일 특별판', fri: '금요일 특별판', month: '월말 특별판' };

  // ① 업무 일지(+ 특별판)
  function report(f) {
    var a = f.a, st = f.st, rows, title = f.n + ' 산책 업무 일지', stamp = ['결재', '간식 필요'], end;
    if (f.ed === 'month') {
      var md = st.mo.days, g = md >= 20 ? 'S' : md >= 12 ? 'A' : md >= 6 ? 'B' : 'C';
      title = (f.d.getMonth() + 1) + '월 인사평가 · ' + f.n;
      rows = [['출근 일수', md + '일'], ['응가 실적', st.mo.poop + '건'], ['최장 근무', st.mo.max + '분'], ['우천 근무', st.mo.rain + '번'],
        ['종합 평가', g + ' · ' + { S: '최우수 사원', A: '우수 사원', B: '성실 사원', C: '천천히 성장 중' }[g]]];
      stamp = [g, '등급'];
      end = { S: '간식 인상 대상자입니다.', A: '다음 달도 잘 부탁해요.', B: '다음 달엔 개근 도전.', C: '천천히 가도 괜찮아요. 다음 달도 같이.' }[g];
      return { title: title, rows: rows, end: end, stamp: stamp };
    }
    if (f.ed === 'mon') {
      title = f.n + ' 주간 회의록';
      rows = [['지난주 출근', st.lw.days ? st.lw.days + '일 · ' + st.lw.min + '분' : '기록 없음 · 이번 주가 시작'], ['지난주 응가', st.lw.poop + '건'],
        ['오늘 근무', TOD[f.tod] + ' ' + f.m + '분'], ['이번 주 목표', pick(['간식 증량', '7일 개근', '새 길 1곳 개척', '전봇대 전수 조사'], f.s)]];
      if (st.lines[0]) rows.push(['안건', st.lines[0]]);
      stamp = ['회의 끝', '간식 타임'];
      end = pick(['월요병 없음. 월요일에도 산책은 좋음.', '회의 끝. 바로 간식 시간입니다.', '이번 주도 잘 부탁드립니다.'], f.s >>> 2);
      return { title: title, rows: rows, end: end, stamp: stamp };
    }
    rows = [['근무', TOD[f.tod] + ' ' + f.m + '분' + (f.long ? ' (초과 근무)' : f.short ? ' (조기 퇴근)' : '')]];
    if (st.lines[0]) rows.push(['실적', st.lines[0]]);
    if (a.poop) rows.push(['응가', a.poop > 1 ? '2건 처리 · 실적 우수' : pick(['1건 처리 완료', '1건 · 깔끔하게 마감', '1건 · 봉투 회수 완료'], f.s >>> 1)]);
    else if (a.nopoop) rows.push(['응가', pick(['보류 · 내일로 이월', '오늘은 휴업', '검토 중 · 결론 못 냄'], f.s >>> 1)]);
    if (a.sniff) rows.push(['냄새 조사', pick(['완료 · 전봇대 우선 처리', '전 구역 조사 완료', '이상 냄새 3건 보고', '풀숲 정밀 조사'], f.s)]);
    if (a.park) rows.push(['출장', '공원 현장 점검']);
    if (a.did.new) rows.push(['신규 개척', '처음 가 본 길 확보']);
    if (a.did.friend) rows.push(['미팅', '동네 거래처 1건 · 엉덩이 인사']);
    if (a.did.run) rows.push(['체력 단련', '전력 질주 실시']);
    if (f.wx === 'rain') rows.push(['특이 사항', '우천 근무 · 수당 청구 예정']);
    else if (f.wx === 'snow') rows.push(['특이 사항', '눈 위 발도장 다수']);
    if (st.lines[1] && rows.length < 6) rows.push(['비고', st.lines[1]]);
    if (f.ed === 'fri') {
      title = f.n + ' 불금 퇴근 보고'; stamp = ['퇴근', '불금'];
      rows.splice(1, 0, ['이번 주 출근', st.wkDays + '일']);
      end = pick(['불금입니다. 주말엔 길게 부탁드립니다.', '이번 주 업무 끝. 주말 특근 환영.', '퇴근합니다. 간식으로 회식 부탁.'], f.s >>> 3);
    } else end = f.short ? '근무가 짧았음. 내일 연장 근무 희망.' : pick(['간식은 선불입니다.', '결재 부탁드립니다. 간식으로.', '내일도 출근하겠습니다.', '오늘도 무사고 근무.', '보고 끝. 이제 낮잠 시간.'], f.s >>> 3);
    return { title: title, rows: rows.slice(0, 6), end: end, stamp: stamp };
  }
  // ② 속보 — 제목은 그날 가장 눈에 띄는 일, 아래 줄은 기록 비교가 있으면 그것
  function news(f) {
    var a = f.a, h, sub;
    if (a.poop > 1) { h = ga(f.n) + ' 오늘 응가 2회… "역대급 컨디션"'; sub = '보호자 "봉투가 모자랄 뻔"'; }
    else if (f.wx === 'rain') { h = ga(f.n) + ' 빗속 산책 강행… 털 젖음 확인'; sub = '귀가 직후 몸 털기로 거실 침수'; }
    else if (f.wx === 'snow') { h = ga(f.n) + ' 눈 위 질주… 목격자 다수'; sub = '발 시려도 "한 바퀴 더" 요구'; }
    else if (a.did.friend) { h = ga(f.n) + ' 동네 친구와 비공개 회동'; sub = '엉덩이 냄새로 근황 교환한 듯'; }
    else if (f.short) { h = ga(f.n) + ' 산책 ' + f.m + '분 만에 귀가… "아쉽다" 표정'; sub = '측근 "내일은 길게 가자고 전해 달라"'; }
    else if (f.long) { h = ga(f.n) + ' ' + f.m + '분 장거리 산책 완주'; sub = '귀가 후 물 한 그릇 원샷'; }
    else if (a.did.new) { h = ga(f.n) + ' 처음 가 본 길 개척 성공'; sub = '"이 동네 이제 내 구역"'; }
    else if (a.sniff) { h = nun(f.n) + ' 오늘도 냄새 수사 중… 전봇대 집중 조사'; sub = '수사 결과는 공개하지 않기로'; }
    else { h = ga(f.n) + ' ' + f.m + '분 산책 무사히 마쳐'; sub = '꼬리 흔들며 귀가한 것으로 알려져'; }
    if (f.st.lines[0]) sub = '[기록] ' + f.st.lines[0];
    return { h: h, sub: sub };
  }
  // ③ 산책 리뷰
  function review(f) {
    var a = f.a, st = 3 + (a.sniff ? 1 : 0) + (a.park || a.did.new ? 1 : 0) + (a.did.run ? 1 : 0) - (f.short ? 2 : 0) - (f.wx === 'rain' ? 1 : 0);
    st = Math.max(1, Math.min(5, st));
    var lines = [];
    lines.push('냄새 · ' + (a.sniff ? '풍부함. 전봇대 맛집.' : '무난함. 다음엔 더 맡고 싶음.'));
    lines.push('길이 · ' + (f.short ? '너무 짧음. 반성 바람.' : f.long ? '배부를 만큼 걸음.' : '딱 좋았음.'));
    if (f.wx === 'rain') lines.push('날씨 · 비 맞음. 수건 서비스 필요.');
    else if (a.park) lines.push('분위기 · 공원 뷰 최고.');
    else if (a.did.friend) lines.push('서비스 · 친구 만남 이벤트 좋았음.');
    lines.push('재방문 의사 · ' + (st >= 4 ? '내일 아침 당장.' : '있음. 대신 길게.'));
    return { st: st, lines: lines };
  }

  // ── 그림 ──
  var IMG = {};
  function img(src) {
    if (IMG[src]) return IMG[src];
    var p = new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; });
    return (IMG[src] = p);
  }
  function cutFor(kind, f) {
    var a = f.a;
    if (kind === 'report') return f.ed === 'month' ? 'beg' : f.ed === 'mon' ? 'lie' : f.ed === 'fri' ? 'bow' : a.poop ? 'poop' : a.sniff ? 'sniff' : a.did.run ? 'bow' : 'stand';
    if (kind === 'news') return a.poop > 1 ? 'poop' : f.wx === 'rain' || f.short ? 'growl' : a.did.friend ? 'bow' : f.long ? 'lie' : a.sniff ? 'sniff' : 'stand';
    var r = review(f); return r.st >= 4 ? 'beg' : r.st <= 2 ? 'growl' : 'lie';
  }
  function dogImg(br, cut) {
    return img('icons/soft/' + br + '/pose9/' + cut + '.webp').then(function (im) { return im || img('icons/soft/dex/' + br + '.webp'); });
  }
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function wrap(x, t, maxW) {   // 낱말 단위 줄바꿈
    var w = String(t || '').split(' '), out = [], cur = '';
    w.forEach(function (s) { var tr = cur ? cur + ' ' + s : s; if (x.measureText(tr).width > maxW && cur) { out.push(cur); cur = s; } else cur = tr; });
    if (cur) out.push(cur); return out;
  }
  function fitText(x, t, maxW, size, weight) { var z = size; do { x.font = weight + ' ' + z + 'px Pretendard, sans-serif'; z -= 2; } while (x.measureText(t).width > maxW && z > 18); }
  function brand(x, W, H, dark) {
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = dark ? '#fff' : '#2c2018'; x.font = '900 40px Pretendard, sans-serif'; x.fillText(BR.name, W / 2, H - 70);
    x.fillStyle = dark ? 'rgba(255,255,255,.75)' : '#6e5a48'; x.font = '700 28px Pretendard, sans-serif'; x.fillText(BR.tagline, W / 2, H - 30);
  }
  function putDog(x, im, cx, by, maxW, maxH) {
    if (!im) return;
    var k = Math.min(maxW / im.width, maxH / im.height), w = im.width * k, h = im.height * k;
    x.fillStyle = 'rgba(60,40,20,.14)'; x.beginPath(); x.ellipse(cx, by - 4, w * 0.36, 18, 0, 0, Math.PI * 2); x.fill();
    x.drawImage(im, cx - w / 2, by - h, w, h);
  }
  var W = 1080, H = 1350;
  // 바탕색(12/16 가르시아 "배경 컬러도 3·4종 정도로") — 꼴마다 같은 팔레트: bg 바탕 · deep 결재판 · paper 종이 · n1·n2 속보 화면 위·아래
  var PALS = [
    { n: '크림', bg: '#f6eedb', deep: '#7a4b2c', paper: '#fffaf0', n1: '#1d2547', n2: '#33427a' },
    { n: '민트', bg: '#dcefe3', deep: '#2f6f5a', paper: '#fbfffc', n1: '#123d33', n2: '#2f6f5a' },
    { n: '핑크', bg: '#f8e0e6', deep: '#a3466a', paper: '#fffafb', n1: '#4a1d33', n2: '#a3466a' },
    { n: '하늘', bg: '#dbe9f7', deep: '#3b5f99', paper: '#fbfdff', n1: '#16233f', n2: '#3b5f99' }
  ];
  var PAL = PALS[0];

  function drawReport(c, f, im) {
    var x = c.getContext('2d'), r = report(f), d = f.d;
    x.fillStyle = PAL.bg; x.fillRect(0, 0, W, H);
    x.fillStyle = PAL.deep; rr(x, 70, 60, W - 140, H - 220, 36); x.fill();
    x.fillStyle = PAL.paper; rr(x, 100, 120, W - 200, H - 300, 22); x.fill();
    x.fillStyle = '#c9a46a'; rr(x, W / 2 - 110, 40, 220, 70, 16); x.fill();
    if (f.ed) { x.fillStyle = '#c0392b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 26px Pretendard, sans-serif'; x.fillText(ED_NAME[f.ed], W / 2, 76); x.fillStyle = '#fff'; }
    x.fillStyle = '#2c2018'; x.textAlign = 'left'; x.textBaseline = 'middle';
    fitText(x, r.title, 600, 60, 900); x.fillText(r.title, 150, 210);
    x.fillStyle = '#6e5a48'; x.font = '700 30px Pretendard, sans-serif'; fitText(x, (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DOW[d.getDay()] + '요일 · 담당: ' + f.n, 560, 30, 700); x.fillText((d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DOW[d.getDay()] + '요일 · 담당: ' + f.n, 150, 270);
    x.strokeStyle = '#e2d3b6'; x.lineWidth = 3; x.beginPath(); x.moveTo(150, 310); x.lineTo(W - 150, 310); x.stroke();
    var y = 370;
    r.rows.forEach(function (row) {
      x.fillStyle = '#a35a1c'; x.font = '800 32px Pretendard, sans-serif'; x.fillText(row[0], 150, y);
      x.fillStyle = '#2c2018'; fitText(x, row[1], W - 150 - 360, 34, 700); x.fillText(row[1], 360, y);
      x.strokeStyle = '#efe4d0'; x.beginPath(); x.moveTo(150, y + 38); x.lineTo(W - 150, y + 38); x.stroke();
      y += 78;
    });
    x.fillStyle = '#2c2018'; x.font = '800 34px Pretendard, sans-serif'; wrap(x, r.end, 430).forEach(function (l, i) { x.fillText(l, 150, 960 + i * 46); });
    putDog(x, im, W - 290, H - 200, 360, 360);
    x.save(); x.translate(W - 205, 225); x.rotate(-0.22); x.strokeStyle = '#c0392b'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 74, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#c0392b'; x.textAlign = 'center'; var big = r.stamp[0].length === 1;
    x.font = '900 ' + (big ? 70 : 36) + 'px Pretendard, sans-serif'; x.fillText(r.stamp[0], 0, big ? -8 : -14);
    x.font = '900 26px Pretendard, sans-serif'; x.fillText(r.stamp[1], 0, big ? 44 : 26); x.restore();
    brand(x, W, H);
  }
  function drawNews(c, f, im) {
    var x = c.getContext('2d'), r = news(f);
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.n1); g.addColorStop(1, PAL.n2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    putDog(x, im, W / 2, 900, 620, 600);
    x.fillStyle = '#c0392b'; x.fillRect(0, 930, 230, 90); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 52px Pretendard, sans-serif'; x.fillText('속보', 115, 976);
    x.fillStyle = '#fffaf0'; x.fillRect(230, 930, W - 230, 90); x.fillStyle = '#2c2018'; x.textAlign = 'left'; x.font = '800 30px Pretendard, sans-serif'; x.fillText('왈슨 뉴스 · ' + (f.d.getMonth() + 1) + '/' + f.d.getDate() + ' ' + TOD[f.tod] + ' 산책 ' + f.m + '분', 260, 976);
    x.fillStyle = '#fff'; x.fillRect(0, 1020, W, 190);
    x.fillStyle = '#111'; x.font = '900 52px Pretendard, sans-serif'; var hl = wrap(x, r.h, W - 100); x.textAlign = 'left';
    hl.slice(0, 2).forEach(function (l, i) { x.fillText(l, 50, 1068 + i * 62); });
    x.fillStyle = '#555'; fitText(x, r.sub, W - 100, 30, 700); x.fillText(r.sub, 50, hl.length > 1 ? 1190 : 1135);
    x.fillStyle = '#f2b52f'; x.font = '900 34px Pretendard, sans-serif'; x.textAlign = 'left'; x.fillText('● LIVE', 50, 80);
    brand(x, W, H, true);
  }
  function drawReview(c, f, im) {
    var x = c.getContext('2d'), r = review(f);
    x.fillStyle = PAL.bg; x.fillRect(0, 0, W, H);
    x.fillStyle = '#2c2018'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 58px Pretendard, sans-serif'; x.fillText('오늘 산책 리뷰', W / 2, 120);
    x.font = '900 92px Pretendard, sans-serif'; var s = ''; for (var i = 0; i < 5; i++) s += i < r.st ? '★' : '☆';
    x.fillStyle = '#f2b52f'; x.fillText(s, W / 2, 240);
    putDog(x, im, 250, 720, 400, 420);
    x.font = '700 32px Pretendard, sans-serif'; var LL = r.lines.map(function (l) { return wrap(x, l, 470); }), bh = 60 + LL.reduce(function (a, q) { return a + q.length * 44 + 20; }, 0);
    x.fillStyle = PAL.paper; rr(x, 470, 330, 540, bh, 28); x.fill(); x.strokeStyle = '#e2d3b6'; x.lineWidth = 3; x.stroke();
    x.textAlign = 'left'; var y = 390;
    LL.forEach(function (q) { x.fillStyle = '#2c2018'; q.forEach(function (t) { x.fillText(t, 505, y); y += 44; }); y += 20; });
    x.fillStyle = '#6e5a48'; x.font = '700 30px Pretendard, sans-serif'; x.textAlign = 'center'; x.fillText('— ' + f.n + ' (견생 리뷰어 · ' + f.m + '분 이용)', W / 2, 880);
    x.fillStyle = '#2c2018'; x.font = '800 36px Pretendard, sans-serif'; x.fillText(r.st >= 4 ? '"사장님이 산책을 잘 아시네요"' : r.st <= 2 ? '"사장님 반성하세요"' : '"다음엔 조금 더 길게요"', W / 2, 980);
    brand(x, W, H);
  }

  function autoKind(f) { var a = f.a; return f.ed ? 'report' : a.poop > 1 || f.wx === 'rain' || f.wx === 'snow' || a.did.friend || f.short || a.did.new || f.long ? 'news' : 'report'; }
  var DRAW = { report: drawReport, news: drawNews, review: drawReview };

  // ── 산책 기록 → 시안과 같은 날 줄(tl[0] = 오늘 이 산책, tl[i] = i일 전 — 그날 산책을 하나로 합침) ──
  var WXK = { clear: 'sun', partly: 'sun', cloudy: 'cloud', rain: 'rain', snow: 'snow' };
  function dayStr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function todOf(h) { return h == null ? 'day' : h >= 5 && h < 11 ? 'am' : h < 17 && h >= 11 ? 'day' : h >= 17 && h < 21 ? 'pm' : 'night'; }
  function entryOf(w) {
    var m = Math.max(0, Math.round(Number(w.durationMin) || 0)), h = null;
    var t = w.startedAt ? new Date(w.startedAt) : w.endedAt ? new Date(new Date(w.endedAt).getTime() - m * 6e4) : null;
    if (t && !isNaN(t.getTime()) && w.logged !== 'after') h = t.getHours();
    var p = w.poop == null || w.poop === '' ? -1 : Number(w.poop), did = {};
    (Array.isArray(w.did) ? w.did : []).forEach(function (k) { did[k] = true; });
    return { walk: true, m: m, tod: todOf(h), poop: p > 0 ? Math.min(2, p) : 0, nopoop: p === 0, sniff: w.feel === 'enough' && Number(w.sniff) >= 4, short: w.feel === 'short',
      park: w.where === 'park', wx: WXK[w.weather] || '', did: did, salt: t ? t.getDate() * 13 + t.getMinutes() : 0 };
  }
  function timeline(walk, walks) {
    var base = walk.date && /^\d{4}-\d\d-\d\d$/.test(walk.date) ? new Date(+walk.date.slice(0, 4), +walk.date.slice(5, 7) - 1, +walk.date.slice(8, 10)) : new Date();
    var by = {}, id = window.WalsonStore && WalsonStore.walkId ? WalsonStore.walkId(walk) : '';
    (walks || []).forEach(function (w) {
      if (!w || typeof w.date !== 'string' || (id && WalsonStore.walkId(w) === id)) return;
      var e = entryOf(w), o = by[w.date];
      if (!o) by[w.date] = e;
      else { o.m += e.m; o.poop = Math.min(2, o.poop + e.poop); o.nopoop = o.nopoop && e.nopoop; o.sniff = o.sniff || e.sniff; o.park = o.park || e.park;
        if (e.wx === 'rain' || e.wx === 'snow') o.wx = e.wx; for (var k in e.did) o.did[k] = true; }
    });
    var tl = [], me = entryOf(walk); me.date = base; tl.push(me);
    for (var i = 1; i <= 40; i++) {
      var d = new Date(base); d.setDate(d.getDate() - i);
      var e = by[dayStr(d)];
      tl.push(e ? Object.assign(e, { date: d }) : { walk: false, m: 0, poop: 0, did: {}, date: d });
    }
    return tl;
  }
  function factsOf(tl, name) {
    var e = tl[0], s = seedOf(name + e.m + e.tod + e.date.getDate() + JSON.stringify(e.did) + e.poop + e.wx + e.salt);
    return { n: name || '우리 개', m: e.m, tod: e.tod, s: s, wx: e.wx, a: e, d: e.date,
      short: e.short || e.m < 12, long: e.m >= 50, st: stats(tl, 0), ed: edition(e.date) };
  }

  // 그림 — 사진으로 그린 우리 개면 그 한 장, 아니면 아지트 방 견종의 몸 자세 컷
  function dogOf(kind, f) {
    var AZ = window.WalsonAzit, st = null;
    try { st = AZ && AZ.loadState ? AZ.loadState() : json('petwalk_azit'); } catch (e) { st = null; }
    if (st && st.dogPhoto && st.photoDog) { var art = json('walson_dog_art'); var src = (art && art.png) || (st.photoDog.art && st.photoDog.png); if (src) return img(src); }
    var d = AZ && AZ.myDog ? AZ.myDog(st) : (st && st.dog) || '';
    if (!d) d = 'chihuahua';
    var live = AZ && AZ.liveDog ? AZ.liveDog(d) : d, v = (AZ && AZ.DEX_V) || 1;
    return img('icons/soft/' + live + '/pose9/' + cutFor(kind, f) + '.webp?v=' + v).then(function (im) {
      return im || img(AZ && AZ.dogSrc ? AZ.dogSrc(d) : 'icons/soft/dex/' + live + '.webp');
    });
  }
  function shareText() {
    var C = window.WALSON_CONFIG || {}, d = (json('petwalk_azit') || {}).dog || '';
    var OK = ['beagle', 'bedlington', 'bichon', 'bordercollie', 'chihuahua', 'chihuahua_long', 'cocker', 'corgi', 'dachs', 'frenchie', 'golden', 'greyhound', 'husky',
      'jindo', 'maltese', 'maltipoo', 'minpin', 'pom', 'poodle', 'schnauzer', 'sheltie', 'shiba', 'shihtzu', 'spitz', 'yorkie'];   // star-card.js STAR_DOGS와 같게
    if (OK.indexOf(d) < 0) d = 'chihuahua';
    return '오늘 산책 짤 🐾' + (C.appUrl ? '\n' + C.appUrl + '/s/star/' + d + '/' : '');
  }

  // ── 창 ──
  var CSS = '.wm{position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px 16px calc(16px + env(safe-area-inset-bottom));' +
    'background:rgba(8,9,30,.72);opacity:0;transition:opacity .35s ease;-webkit-tap-highlight-color:transparent}' +
    '.wm.in{opacity:1}.wm-cv{display:block;max-width:min(420px,100%);max-height:calc(100dvh - 190px);width:auto;height:auto;border-radius:14px;box-shadow:0 10px 36px rgba(0,0,0,.45);' +
    'transform:scale(.9);transition:transform .45s cubic-bezier(.2,1.3,.4,1)}.wm.in .wm-cv{transform:none}' +
    '.wm-kinds{display:flex;gap:6px}.wm-kinds button{font:700 14px/1 Pretendard,system-ui,sans-serif;padding:8px 12px;border-radius:999px;border:1.5px solid rgba(255,255,255,.35);background:transparent;color:#fff}' +
    '.wm-kinds button[aria-pressed=true]{background:#fff3c4;border-color:#fff3c4;color:#2c2018}' +
    '.wm-row{display:flex;gap:8px;width:min(420px,100%)}.wm-row button{flex:1;font:800 16px/1 Pretendard,system-ui,sans-serif;padding:14px 0;border-radius:14px;border:0}' +
    '.wm-send{background:#fff3c4;color:#2c2018}.wm-go{background:rgba(255,255,255,.14);color:#fff}' +
    '@media (prefers-reduced-motion:reduce){.wm,.wm-cv{transition:none}}';
  function show(walk, done) {
    var fin = false;
    function finish() { if (fin) return; fin = true; if (done) done(); }
    try {
      var p = (window.WalsonStore && WalsonStore.profile && WalsonStore.profile()) || {};
      var walks = window.WalsonStore && WalsonStore.walks ? WalsonStore.walks() : [];
      var f = factsOf(timeline(walk, walks), (p.name || '').trim());
      PAL = PALS[(f.s >>> 5) % PALS.length];
    } catch (e) { finish(); return; }
    if (!document.getElementById('wm-css')) { var sty = document.createElement('style'); sty.id = 'wm-css'; sty.textContent = CSS; document.head.appendChild(sty); }
    var root = document.createElement('div'); root.className = 'wm'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '오늘 산책 짤');
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'wm-cv';
    var kinds = document.createElement('div'); kinds.className = 'wm-kinds';
    var row = document.createElement('div'); row.className = 'wm-row';
    var send = document.createElement('button'); send.type = 'button'; send.className = 'wm-send';
    send.textContent = window.WalsonDevice && WalsonDevice.isMobile && WalsonDevice.isMobile() ? '짤 보내기' : '짤 저장';
    var go = document.createElement('button'); go.type = 'button'; go.className = 'wm-go'; go.textContent = '하늘로 가기 ›';
    row.appendChild(send); row.appendChild(go);
    root.appendChild(cv); root.appendChild(kinds); root.appendChild(row);
    var cur = autoKind(f), tick = 0, ready = false;
    function paint(k) {
      cur = k; var my = ++tick;
      [].forEach.call(kinds.children, function (b) { b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); });
      return dogOf(k, f).then(function (im) { if (my === tick) { DRAW[k](cv, f, im); ready = true; } });
    }
    [['report', f.ed ? '특별판' : '업무 일지'], ['news', '속보'], ['review', '리뷰']].forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k[0]; b.textContent = k[1];
      b.addEventListener('click', function () { paint(k[0]); });
      kinds.appendChild(b);
    });
    send.addEventListener('click', function () {
      if (!ready || !window.WalsonSave) return;
      WalsonSave.canvas(cv, 'walson-walk-' + cur + '.png', shareText());
      try { if (window.WalsonTrack) WalsonTrack.send('share', { what: 'walk_meme', how: WalsonSave.isMobile() ? 'share' : 'save' }); } catch (e) { /* 통계 실패는 그냥 */ }
    });
    function close() {
      root.classList.remove('in'); history.state && history.state.wm && history.back();
      setTimeout(function () { root.remove(); finish(); }, 300);
    }
    go.addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    // 휴대폰 뒤로 가기 = 하늘로
    try { history.pushState({ wm: 1 }, ''); } catch (e) { /* 그대로 */ }
    window.addEventListener('popstate', function pop() { window.removeEventListener('popstate', pop); if (!fin && root.isConnected) { root.classList.remove('in'); setTimeout(function () { root.remove(); finish(); }, 300); } });
    var guard = setTimeout(function () { if (!ready) { root.remove(); finish(); } }, 3000);   // 그림을 못 그리면 건너뜀
    var start = function () { paint(cur).then(function () { clearTimeout(guard); if (fin) return; document.body.appendChild(root); requestAnimationFrame(function () { root.classList.add('in'); }); }); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start, start); else start();
  }

  window.WalsonMeme = { show: show };
})();
