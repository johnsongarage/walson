/* 우리 개 무대(12/12 가르시아 "내가 만든 강아지 캐릭터가 앱 곳곳에 · 글 대신 화면을 차지 · 워킹패스에서 우리 개가 날뛰는 게 중요" →
   시안 dog-hero-sian.html · walkingpass-stage-sian.html → "넘어가자" — 기획 hq notes/walkingpass-dog-stage-plan.md).
   [워킹패스] 맨 위: 우리 개 크게(오늘 걸었으면 폴짝, 아니면 쉼) · 발밑 그림자(등급 받침 그림이 오면 바꿔 끼움) · 곁에 최근 받은 소품 ·
   글자는 이름 하나(누르면 고치기) · 캐릭터가 없으면 발치 사진기(= 그림 만들기).
   숫자(12/12 "숫자는 어디서든 볼 수 있게, 맨숫자 말고 알아주는 연출로"): [이번 달] = 숫자 카드 바로 · 우리 개를 누르면 반기는 한마디 / 알아주는 말.
   알아주는 말은 우리 개가 겪은 것으로, 기록이 없는 칸(날씨·응가를 안 적음)은 말도 숫자도 없음, 더 하라는 말·남과 견주기 없음.
   빈도: MODE 'all'(시험 — 누를 때마다 번갈아, 초반 기본) · 'new'(출시 — 이번 달 처음 넘은 고비만, 하루 하나). 주소 ?know=all|new 로 이 탭 동안 바꿈.
   이 휴대폰 기록만 읽고 어디로도 보내지 않는다. 저장: walson_know(말한 고비 — 아이·달마다), walson_know_day(하루 하나). 백업·옮기기 파일엔 안 실어도 됨. */
(function () {
  'use strict';
  var MODE = 'all';   // 12/12 초반 시험 — 반응을 보고 'new'로
  try {
    var qm = /[?&]know=(all|new)/.exec(location.search);
    if (qm) sessionStorage.setItem('walson_know_mode', qm[1]);
    MODE = sessionStorage.getItem('walson_know_mode') || MODE;
  } catch (e) { /* 기본 */ }
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var SAY = {
    happy: ['오늘 냄새 진짜 좋았어, 멍', '또 가자! 내일도!', '발바닥이 아직 신나 있어'],
    rest: ['오늘은 뒹굴뒹굴하는 날이야, 멍', '여기서 기다릴게~', '나갈 땐 불러 줘, 바로 갈게']
  };
  function hm(m) { m = Math.round(m); var h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; }
  var KNOW = [
    { k: 'weeks', name: '바깥 구경한 주', steps: [2, 4, 8, 12], line: function (d) { return '모두 ' + d.weeks + '주 바깥 구경했어, 멍'; } },   // 12/16 연속 주 → 모두 몇 주(빠진 주가 있어도 줄지 않게)
    { k: 'rain', name: '비·눈 오는 날', steps: [1, 3, 5], line: function (d) { return d.rain === 1 ? '비 오는데도 같이 나갔지. 비 냄새 좋더라' : '비 냄새 맡은 날이 ' + d.rain + '번이야'; } },
    { k: 'night', name: '밤·새벽', steps: [1, 3, 5], line: function (d) { return d.night === 1 ? '밤에 나가 줬지. 밤엔 냄새가 달라' : '밤 산책 ' + d.night + '번. 밤엔 냄새가 달라'; } },
    { k: 'walks', name: '같이 나간 산책', steps: [1, 5, 10, 20, 30], line: function (d) { return d.walks < 5 ? '이번 달은 ' + d.walks + '번. 그날들 다 좋았어' : '이번 달 벌써 ' + d.walks + '번째 나들이야'; } },
    { k: 'min', name: '밖에 있던 시간', steps: [60, 180, 300, 600, 1200], fmt: hm, line: function (d) { return '이번 달 밖에서 냄새 맡은 시간이 ' + hm(d.min) + ' 넘었어'; } },
    { k: 'poop', name: '치운 응가', steps: [10, 30, 50], line: function (d) { return '내 응가 ' + d.poop + '번이나 치웠대… 좀 부끄럽다'; } }
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function monday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
  function fromKey(k) { var p = String(k || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

  // 이번 달 숫자 — 산책 기록에서(다녀와서 적은 산책도 시간에 넣음 — 알아주는 숫자라 보상 셈보다 너그럽게, 12/12)
  function monthOf(walks, now) {
    now = now || new Date();
    var ym = now.getFullYear() + '-' + pad(now.getMonth() + 1), today = dayKey(now);
    var list = (walks || []).filter(function (w) { return w && typeof w.date === 'string' && w.date.slice(0, 7) === ym; });
    var d = { walks: list.length, min: 0, rain: null, night: 0, weeks: 0, poop: null, today: false };
    list.forEach(function (w) {
      d.min += Number(w.durationMin) || 0;
      if (w.date === today) d.today = true;
      if (w.weather) d.rain = (d.rain || 0) + (w.weather === 'rain' || w.weather === 'snow' ? 1 : 0);
      if (w.poop != null && w.poop !== '') d.poop = (d.poop || 0) + (w.poopLeft ? 0 : (Number(w.poop) || 0));   // 못 치운 날은 '치운 응가'에 안 셈
      var t = w.startedAt ? new Date(w.startedAt) : null;
      if (t && !isNaN(t.getTime()) && w.logged !== 'after') { var h = t.getHours(); if (h >= 22 || h < 7) d.night++; }
    });
    // 바깥 구경한 주 — 산책이 있는 주를 모두 셈(12/16 전엔 이번 주부터 거슬러 이어진 주만)(빠진 주를 짚지 않고 이어진 것만)
    var wk = {};
    (walks || []).forEach(function (w) { if (w && w.date) wk[dayKey(monday(fromKey(w.date)))] = true; });
    d.weeks = Object.keys(wk).filter(function (k) { return fromKey(k) <= now; }).length;   // 12/16 가르시아 "안 하면 잃는 구조는 막는다" — 이어진 주가 아니라 산책한 주를 모두
    d.ym = ym;
    return d;
  }

  function getJ(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function setJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 못 저장하면 다음에 다시 말함 */ } }
  function crossed(f, d) { var v = d[f.k], top = 0; if (v == null) return 0; f.steps.forEach(function (s) { if (v >= s) top = s; }); return top; }
  function fv(f, v) { return f.fmt ? f.fmt(v) : v; }

  var CSS = '.dstg{position:relative;height:clamp(320px,52dvh,460px);margin:0 0 14px;border-radius:22px;overflow:hidden;isolation:isolate;user-select:none;-webkit-user-select:none;touch-action:manipulation;' +
    'background:radial-gradient(120% 80% at 50% 45%,#fff8e6,#f6e6c4 70%,#ecd4a6);border:1.5px solid var(--panel-border,#e2d3b6);color:#2c2018}' +
    '.dstg .glow{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.65),rgba(255,255,255,0) 68%);pointer-events:none}' +
    '.dstg .stand{position:absolute;left:50%;bottom:var(--sb,74px);width:0;height:0;transform:scale(var(--k,1));transform-origin:0 0;transition:transform .35s cubic-bezier(.3,1.2,.5,1)}' +
    '.dstg .shd{position:absolute;left:-70px;top:-6px;width:140px;height:26px;border:0;padding:0;border-radius:50%;background:radial-gradient(closest-side,rgba(70,44,20,.28),rgba(70,44,20,0));cursor:pointer}' +
    '.dstg .dogb{position:absolute;left:-100px;bottom:-6px;width:200px;height:215px;border:0;padding:0;background:none;cursor:pointer}' +
    '.dstg .dog{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:200px;max-height:215px;transform-origin:50% 100%;filter:drop-shadow(0 6px 6px rgba(40,24,10,.18))}' +
    '.dstg .dog.rest{animation:dstgB 3.6s ease-in-out infinite}.dstg .dog.happy{animation:dstgH 2.4s ease-in-out infinite}' +
    '@keyframes dstgB{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,.985)}}' +
    '@keyframes dstgH{0%,55%,100%{transform:translateY(0) scale(1,1)}62%{transform:translateY(0) scale(1.05,.93)}72%{transform:translateY(-26px) scale(.97,1.04) rotate(-3deg)}82%{transform:translateY(0) scale(1.04,.95)}88%{transform:translateY(-8px)}}' +
    '.dstg .zz{position:absolute;left:56px;bottom:170px;font:700 18px Pretendard,sans-serif;opacity:0;animation:dstgZ 3.6s ease-in-out infinite;pointer-events:none}' +
    '@keyframes dstgZ{0%{opacity:0;transform:translate(0,0) scale(.7)}30%{opacity:.8}100%{opacity:0;transform:translate(14px,-30px) scale(1.1)}}' +
    '.dstg .spk{position:absolute;width:8px;height:8px;border-radius:50%;background:#fff3b0;box-shadow:0 0 8px #ffd34a;opacity:0;pointer-events:none;animation:dstgS 2.4s ease-out infinite}' +
    '@keyframes dstgS{0%,68%{opacity:0;transform:translate(0,0) scale(.4)}76%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1)}}' +
    '.dstg .cam{position:absolute;left:52px;bottom:4px;width:40px;height:40px;border-radius:50%!important;border:2px solid #2c2018;background:#fffaf0;display:grid;place-items:center;cursor:pointer;z-index:3;padding:0;color:#2c2018}' +
    '.dstg .cam svg{width:20px;height:20px}' +
    '.dstg .prop{position:absolute;max-height:58px;max-width:62px;object-fit:contain;filter:drop-shadow(0 4px 4px rgba(40,24,10,.16));pointer-events:none;transition:opacity .25s}' +
    '.dstg .nm{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);border:0;background:none;padding:6px 14px;cursor:pointer;font:800 22px Pretendard,sans-serif;color:#2c2018;letter-spacing:.02em;transition:opacity .25s;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis}' +
    '.dstg .say{position:absolute;left:50%;top:16px;transform:translateX(-50%) scale(.7);opacity:0;max-width:min(270px,86%);width:max-content;background:#fffaf0;color:#2c2018;border:2px solid #2c2018;border-radius:16px;padding:8px 13px;font:600 16px/1.4 Pretendard,sans-serif;text-align:center;transition:opacity .18s,transform .22s cubic-bezier(.3,1.5,.5,1);pointer-events:none;z-index:5}' +
    '.dstg .say.on{opacity:1;transform:translateX(-50%) scale(1)}' +
    '.dstg .nums{position:absolute;left:12px;right:12px;bottom:12px;background:#fffaf0;border:2px solid #2c2018;border-radius:18px;padding:12px 16px 8px;z-index:6;transform:translateY(16px);opacity:0;pointer-events:none;transition:opacity .2s,transform .25s cubic-bezier(.3,1.4,.5,1)}' +
    '.dstg .nums.on{opacity:1;transform:none;pointer-events:auto}.dstg .nums h3{margin:0 0 4px;font-size:17px}' +
    '.dstg .nums ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:2px 12px}' +
    '.dstg .nums li{display:flex;flex-direction:column;padding:5px 0;font-size:14px;color:#6b5a4a;border-top:1px dashed #e2d3b6}' +
    '.dstg .nums li b{font-size:20px;font-weight:800;color:#2c2018;white-space:nowrap}' +
    '.dstg .nums .x{position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;font-size:24px;color:#6b5a4a;cursor:pointer}' +
    '.dstg.numsOn .stand{transform:translateY(var(--up,-150px)) scale(calc(var(--k,1)*.6))}' +
    '.dstg .nm .pen{width:15px;height:15px;margin-left:6px;vertical-align:-1px;opacity:.5}' +
    '.dstg.hasGrd .nm{bottom:30px}' +
    '.dstg .grd{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);border:0;background:none;padding:4px 10px;cursor:pointer;font:700 13px Pretendard,sans-serif;color:#7a6a52;white-space:nowrap;transition:opacity .25s}' +
    '.dstg.numsOn .prop,.dstg.numsOn .nm,.dstg.numsOn .cam,.dstg.numsOn .grd{opacity:0;pointer-events:none}' +
    '.dstg .trace{position:absolute;left:8px;right:8px;bottom:4px;font:500 11px Pretendard,sans-serif;color:#8a7a6a;text-align:center;pointer-events:none}' +
    '.dstg-mon{flex:none;margin-left:auto;display:flex;align-items:center;gap:5px;min-height:40px;padding:4px 12px;border:1.5px solid var(--ink,#2c2018);border-radius:99px;background:var(--panel,#fffaf0);color:var(--ink,#2c2018);font:700 14px Pretendard,sans-serif;cursor:pointer}' +
    '.dstg-mon svg{width:18px;height:18px}' +
    '@media (prefers-reduced-motion:reduce){.dstg .dog,.dstg .zz,.dstg .spk{animation:none!important}}';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>';
  var CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';

  // o.month: 이미 센 이번 달 숫자(monthOf 꼴 — 자랑 링크 show.html이 보낸 사람 숫자로) · o: { host, monthHost, name, src, walks, dogId, cam(bool), onName, onCam, onPed, props:[src…], trace(bool) } — 소품은 나중에 setProps로도
  var PEN = '<svg class="pen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  function mount(o) {
    if (!document.getElementById('dstg-css')) { var st = document.createElement('style'); st.id = 'dstg-css'; st.textContent = CSS; document.head.appendChild(st); }
    var d = o.month || monthOf(o.walks), dogId = o.dogId || 'main', host = o.host;
    host.innerHTML = ''; host.classList.add('dstg'); host.hidden = false;
    host.appendChild(el('div', 'glow'));
    var propsBox = el('div'); host.appendChild(propsBox);
    var stand = el('div', 'stand'); host.appendChild(stand);
    var shd = el('button', 'shd'); shd.type = 'button'; shd.setAttribute('aria-label', '산책 등급 — 보상 받는 법'); stand.appendChild(shd);
    var dogb = el('button', 'dogb'); dogb.type = 'button'; dogb.setAttribute('aria-label', (o.name || '우리 개') + ' — 눌러서 한마디');
    var img = el('img', 'dog ' + (d.today ? 'happy' : 'rest')); img.alt = ''; img.src = o.src; dogb.appendChild(img); stand.appendChild(dogb);
    if (o.cam) { var cam = el('button', 'cam', CAM); cam.type = 'button'; cam.setAttribute('aria-label', '우리 개 그림 만들기'); stand.appendChild(cam); cam.onclick = function () { o.onCam && o.onCam(); }; }
    if (!d.today && !REDUCE) stand.appendChild(el('div', 'zz', 'z'));
    if (d.today && !REDUCE) [[-60, -70], [64, -60], [-30, -110], [40, -118]].forEach(function (v, i) {
      var s = el('div', 'spk'); s.style.left = '-4px'; s.style.bottom = '90px'; s.style.setProperty('--dx', v[0] + 'px'); s.style.setProperty('--dy', v[1] + 'px'); s.style.animationDelay = (i * 0.05) + 's'; stand.appendChild(s);
    });
    var say = el('div', 'say'); host.appendChild(say);
    var nm = el('button', 'nm'); nm.type = 'button'; nm.textContent = o.name || ''; nm.setAttribute('aria-label', (o.name || '우리 개') + ' 정보 고치기'); host.appendChild(nm);
    if (o.onName) nm.insertAdjacentHTML('beforeend', PEN);   // 12/20 고칠 수 있다는 표시(예전엔 이름을 눌러야만 열려서 아무도 몰랐음)
    if (o.grade) {   // 12/20 등급 한 줄 — 무대가 뜨면 아래 등급 막대가 숨어서 '경력'이 안 보였음. 누르면 받침과 같이 보상표
      var grd = el('button', 'grd'); grd.type = 'button'; grd.textContent = o.grade; grd.onclick = function () { o.onPed && o.onPed(); };
      host.appendChild(grd); host.classList.add('hasGrd');
    }
    var nums = el('div', 'nums', '<button class="x" type="button" aria-label="닫기">×</button><h3></h3><ul></ul>'); nums.setAttribute('role', 'dialog'); nums.setAttribute('aria-label', '이번 달 숫자'); host.appendChild(nums);
    var trace = o.trace ? el('div', 'trace') : null; if (trace) host.appendChild(trace);

    function layout() {
      var W = host.clientWidth, H = host.clientHeight; if (!W || !H) return;
      var k = Math.max(.86, Math.min(1.3, H / 380)), sb = Math.round(Math.max(70, H * 0.2));
      host.style.setProperty('--k', k.toFixed(3)); host.style.setProperty('--sb', sb + 'px');
      host.style.setProperty('--up', Math.round(14 + 215 * k * .6 - (H - sb)) + 'px');
      propsBox.innerHTML = '';
      var at = [W / 2 - 110 * k - 56, W / 2 + 96 * k, W / 2 - 100 * k - 6];
      (o.props || []).slice(0, 3).forEach(function (src, i) {
        var p = el('img', 'prop'); p.alt = ''; p.src = src;
        p.style.left = Math.max(6, Math.min(W - 68, at[i])) + 'px'; p.style.bottom = (sb - 8 + (i === 2 ? 6 : 0)) + 'px';
        propsBox.appendChild(p);
      });
    }
    layout();
    window.addEventListener('resize', layout);

    // 누르기
    var sayT, sayI = 0, knowI = 0, greetI = 0;
    function sayOn(t, ms) { say.textContent = t; say.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(function () { say.classList.remove('on'); }, ms); }
    function pick() {
      var ok = KNOW.filter(function (f) { return crossed(f, d) > 0; });
      if (MODE === 'all') {
        if (sayI++ % 2 === 0 || !ok.length) return null;
        return { f: ok[knowI++ % ok.length], why: '시험 모드 — 말할 수 있는 ' + ok.length + '개 차례로' };
      }
      var today = dayKey(new Date()), days = getJ('walson_know_day') || {};
      if (days[dogId] === today) return null;
      var all = getJ('walson_know') || {}, key = dogId + ':' + d.ym, seen = all[key] || {};
      for (var i = 0; i < ok.length; i++) {
        var c = crossed(ok[i], d);
        if ((seen[ok[i].k] || 0) < c) {
          seen[ok[i].k] = c; all = {}; all[key] = seen;   // 지난달 것은 버림(이번 달만 기억)
          setJ('walson_know', all); days[dogId] = today; setJ('walson_know_day', days);
          return { f: ok[i], why: '출시 모드 — ' + ok[i].name + ' ' + fv(ok[i], c) + ' 고비를 이번 달 처음 넘음' };
        }
      }
      return null;
    }
    dogb.onclick = function () {
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { /* 진동 없음 */ }
      var p = pick();
      if (p) { sayOn(p.f.line(d), 3600); if (trace) trace.textContent = p.why; }
      else {
        var list = SAY[d.today ? 'happy' : 'rest']; sayOn(list[greetI++ % list.length], 2600);
        if (trace) trace.textContent = MODE === 'all' ? '반기는 한마디(시험 모드는 번갈아)' : '반기는 한마디 — 새로 넘은 고비 없음 또는 오늘 몫 말함';
      }
    };
    nm.onclick = function () { o.onName && o.onName(); };
    shd.onclick = function () { o.onPed && o.onPed(); };
    function openNums() {
      var rows = [['같이 나간 산책', d.walks, '번'], ['같이 밖에 있던 시간', d.min, ''], ['비·눈 오는 날', d.rain, '번'],
        ['밤·새벽에', d.night, '번'], ['바깥 구경한 주', d.weeks, '주'], ['치운 응가', d.poop, '번']].filter(function (r) { return r[1] > 0; });
      nums.querySelector('h3').textContent = (o.name ? o.name + '랑 ' : '') + '이번 달';
      nums.querySelector('ul').innerHTML = rows.length ? rows.map(function (r) { return '<li><span>' + r[0] + '</span><b>' + (r[2] ? r[1] + r[2] : hm(r[1])) + '</b></li>'; }).join('')
        : '<li style="grid-column:1/-1"><span>이번 달은 아직 같이 나간 산책이 없어요</span></li>';
      say.classList.remove('on'); nums.classList.add('on'); host.classList.add('numsOn');
    }
    function closeNums() { nums.classList.remove('on'); host.classList.remove('numsOn'); }
    nums.querySelector('.x').onclick = closeNums;
    if (o.monthHost) {
      var mb = el('button', 'dstg-mon', CAL + '이번 달'); mb.type = 'button';
      mb.onclick = function () { if (nums.classList.contains('on')) closeNums(); else openNums(); };
      o.monthHost.appendChild(mb);
    }
    return { month: d, say: sayOn, openNums: openNums, closeNums: closeNums, setProps: function (list) { o.props = list || []; layout(); } };
  }

  window.WalsonDogStage = { mount: mount, monthOf: monthOf, KNOW: KNOW, mode: function () { return MODE; } };
})();
