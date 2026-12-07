// 산책 끝 우리 개 한마디(2026-12-07 가르시아 "개는 사랑하지만 산책은 숙제일 수 있다 · 의미를 주는 앱" → 시안 walk-voice-sian.html → "이대로 앱에 넣고 배포해줘").
// 전역 window.WalsonVoice. 산책 끝 기록 판 [저장하기] 뒤, 하늘로 가기 전에 우리 개가 올라와 한마디:
//   ① 통역 — 견주에겐 숙제였던 산책이 개에게 무엇이었는지(산책 끝 답·분·시작 시각·하늘 — 묻는 것을 더하지 않음, 하나도 안 골라도 나옴)
//   ② 알아봐 주기 — 비·눈·늦은 밤·이른 아침·한 시간 넘게·10분 안 날만(매번 하면 값싸진다). 역할을 입었으면 그 역할 말투.
// 탓하는 말·재촉("다음엔 더")은 넣지 않는다. 같은 산책은 늘 같은 말(시작 시각·분으로 고름). 그림은 새로 그리지 않는다 —
// 우리 개 움직임 컷(웃기·졸기) → 역할 옷 → 사진으로 그린 캐릭터 → 옷 입은 견종 컷 → 견종 도트. 아무것도 저장·전송하지 않는다.
// 말을 고치면 시안 walk-voice-sian.html 표도 같이(시안은 이 파일을 읽지 않고 같은 표를 따로 갖고 있다).
(function () {
  'use strict';
  if (window.WalsonVoice) return;

  // 위에서부터 먼저 맞는 줄 하나(w = { min, h(시작 시각, 모르면 null), feel: lots|ok|short|'', poop: 숫자|-1, wx })
  // 12/07 "우리집 강아지가 직접 말하는 걸, 동물의숲 톤으로" — ~ 자리에 말버릇(", 멍"), {you} 자리에 나를 부르는 말. 시안 walk-voice-talk-sian.html과 같은 표
  function night(w) { return w.h != null && (w.h >= 22 || w.h < 5); }
  var TRANSLATE = [
    { k: 'lots', when: function (w) { return w.feel === 'lots'; },
      lines: ['있잖아, 오늘 전봇대마다 동네 소식이 빼곡했어~!', '오늘 냄새 지도를 새로 그렸다구~! 옆 동네 친구가 다녀간 것까지 알아냈어!'] },
    { k: 'rain', when: function (w) { return w.wx === 'rain'; }, lines: ['비 오는 날 냄새는 완전히 다른 세상이야~!', '젖은 풀 냄새 맡아 봤어? 최고였어~!'] },
    { k: 'snow', when: function (w) { return w.wx === 'snow'; }, lines: ['뽀득뽀득! 눈 밟는 소리는 매번 처음 듣는 것 같아~!'] },
    { k: 'poop', when: function (w) { return w.poop >= 1; }, lines: ['밖에서 시원~하게 해결했어! 몸이 깃털 같아~!', '오늘 볼일 완료~! 개운하다, 개운해!'] },
    { k: 'long', when: function (w) { return w.min >= 40; }, lines: ['와아, 오늘 동네 끝까지 가 봤어! 다리가 기분 좋게 묵직해~.'] },
    { k: 'short', when: function (w) { return w.min < 10 || w.feel === 'short'; }, lines: ['짧아도 괜찮아! 바깥 공기 한 모금이면 충분해~!'] },
    { k: 'morning', when: function (w) { return w.h != null && w.h >= 5 && w.h < 10; }, lines: ['좋은 아침! 아침 바람에 귀가 펄럭펄럭했어~!'] },
    { k: 'evening', when: function (w) { return w.h != null && w.h >= 17 && w.h < 22; }, lines: ['저녁 냄새가 제일 진하다니까~! 퇴근한 친구들 소식 다 들었어!'] },
    { k: 'night', when: night, lines: ['밤길은 조용해서 좋아~. 동네가 다 우리 거 같았어!'] },
    { k: 'day', when: function (w) { return w.h != null; }, lines: ['햇빛 냄새 잔뜩 묻혀 왔어~! 킁킁 맡아 볼래?'] },
    { k: 'any', when: function () { return true; }, lines: ['바깥 냄새 잔뜩 묻혀 왔어~! 킁킁 맡아 볼래?'] }   // 시각 모르는 산책(다녀와서 적음)
  ];
  var ACK = [
    { k: 'wet', when: function (w) { return w.wx === 'rain' || w.wx === 'snow'; },
      lines: ['비 오는데 나가 준 거 다 알아~! {you} 최고야!'],
      boss: '우천 산책 결재 완료. 자네 오늘 고생했네.', chef: '궂은 날 장 보러 나가 주셨군요. 고마워요.' },
    { k: 'late', when: night,
      lines: ['{you}도 졸렸을 텐데 나가 줬구나~. 고마워!'],
      boss: '야근 산책 결재. 수고 많았네.', chef: '늦은 밤 출장 산책, 수고하셨어요.' },
    { k: 'early', when: function (w) { return w.h != null && w.h >= 5 && w.h < 7; },
      lines: ['{you}, 이렇게 일찍 일어나 준 거야~? 감동이야!'],
      boss: '새벽 출근 결재. 부지런하군.', chef: '새벽 시장 같은 산책이었어요. 고마워요.' },
    { k: 'hour', when: function (w) { return w.min >= 60; },
      lines: ['한 시간 넘게 같이 걸었어~! {you} 다리는 괜찮아?'],
      boss: '장시간 현장 시찰 결재. 자네 다리부터 챙기게.', chef: '오늘 코스 요리처럼 길었어요. 고생하셨어요.' },
    { k: 'brief', when: function (w) { return w.min < 10; },
      lines: ['바빴을 텐데 잠깐이라도 나가 줬잖아~. 그걸로 충분해!'],
      boss: '짧아도 결재는 결재. 다녀온 걸로 됐네.', chef: '간단한 한 접시도 요리죠. 고마워요.' }
  ];
  // 말하는 꼴 설정 — 이 휴대폰 walson_voice { c: 말버릇, you: 나를 부르는 말, sound: 'off'면 소리 없음 }. 처음엔 멍·너·소리 켬
  var SET_KEY = 'walson_voice';
  function settings() {
    var o = null; try { o = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); } catch (e) { o = null; }
    o = o && typeof o === 'object' ? o : {};
    return { c: typeof o.c === 'string' ? o.c.slice(0, 6) : '멍', you: typeof o.you === 'string' && o.you ? o.you.slice(0, 8) : '너', sound: o.sound !== 'off' };
  }
  function setSettings(patch) {
    var o = settings(); for (var k in patch) o[k] = patch[k];
    try { localStorage.setItem(SET_KEY, JSON.stringify({ c: o.c, you: o.you, sound: o.sound ? 'on' : 'off' })); } catch (e) { /* 이번만 */ }
  }
  function fill(s, set) { return s.replace(/~/g, set.c ? ', ' + set.c : '').replace(/\{you\}/g, set.you); }

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }

  // 산책 기록 → 말 재료
  function factsOf(walk) {
    var min = Math.max(0, Math.round(Number(walk.durationMin) || 0)), h = null;
    var t = walk.startedAt ? new Date(walk.startedAt) : walk.endedAt ? new Date(new Date(walk.endedAt).getTime() - min * 6e4) : null;
    if (t && !isNaN(t.getTime()) && walk.logged !== 'after') h = t.getHours();
    var sn = Number(walk.sniff) || 0;
    var feel = walk.feel === 'short' ? 'short' : walk.feel === 'enough' ? (sn >= 4 ? 'lots' : 'ok') : '';
    var poop = walk.poop == null || walk.poop === '' ? -1 : Number(walk.poop);
    return { min: min, h: h, feel: feel, poop: isNaN(poop) ? -1 : poop, wx: walk.weather || '', salt: t ? t.getDate() * 13 + t.getMinutes() : 0 };
  }
  function pick(list, w, i) { return list[Math.abs((w.h || 0) * 31 + w.min * 7 + w.salt + i) % list.length]; }
  function linesOf(walk, role) {
    var w = factsOf(walk), t = null, a = null, i;
    var set = settings();
    for (i = 0; i < TRANSLATE.length; i++) if (TRANSLATE[i].when(w)) { t = fill(pick(TRANSLATE[i].lines, w, i), set); break; }
    for (i = 0; i < ACK.length; i++) if (ACK[i].when(w)) { a = (role && ACK[i][role]) || fill(pick(ACK[i].lines, w, i + 9), set); break; }
    return { say: t, ack: a, face: a ? 'proud' : (w.feel === 'lots' || w.poop >= 1) ? 'happy' : (w.min >= 40 || night(w)) ? 'tired' : 'sit' };
  }

  // 누가 말하나 — 이 산책에 대표 강아지가 갔으면 대표, 아니면 같이 간 첫 아이(12/03 여러 마리)
  var JOB = ['pom_boss', 'maltipoo_boss', 'bordercollie_chef', 'dachs_chef', 'beagle_house', 'bichon_house', 'frenchie_rider'];
  var JOB_FACE = { happy: 'o_happy', proud: 'r_proud', tired: 'r_tired', sit: 'o_sit' };
  var MOTION_FACE = { happy: 'happy', proud: 'happy', tired: 'sleep', sit: 'sit1' };
  function speaker(walk) {
    var p = (window.WalsonStore && WalsonStore.profile && WalsonStore.profile()) || {};
    var AZ = window.WalsonAzit, st = null;
    try { st = AZ && AZ.loadState ? AZ.loadState() : null; } catch (e) { st = null; }
    var dogs = Array.isArray(walk.dogs) && walk.dogs.length ? walk.dogs : ['main'];
    if (dogs.indexOf('main') < 0) {
      var id = dogs[0], o = (Array.isArray(p.others) ? p.others : []).filter(function (x) { return x && x.id === id; })[0];
      var kid = st && st.kids ? st.kids[id] : null;
      return { name: (o && o.name) || '', role: '', size: o && o.size, pic: function () {
        if (kid && kid.png) return { src: kid.png, px: !kid.art };
        if (kid && kid.dog && AZ) return { src: AZ.dogSrc(kid.dog), px: true };
        return null;
      } };
    }
    var role = '';
    try { role = window.WalsonAzitRole ? WalsonAzitRole.kind() : ((json('walson_azit_role') || {}).kind || ''); } catch (e) { role = ''; }
    return { name: p.name || '', role: role, size: p.size, pic: function (face) {
      if (st && st.dogPhoto && st.photoDog) {
        var art = json('walson_dog_art'), m = json('walson_dog_motion');
        if (art && m && m.cuts && m.art === art.at && m.cuts[MOTION_FACE[face]]) return { src: m.cuts[MOTION_FACE[face]], px: false };
        var of = json('walson_dog_outfit'), o = role && of && of[role];
        if (o && o.px && !o.off) return { src: o.px, px: false };
        return { src: st.photoDog.png, px: !st.photoDog.art };
      }
      var d = AZ && AZ.myDog ? AZ.myDog(st) : st && st.dog;
      if (!d || !AZ) return null;
      if (JOB.indexOf(d) >= 0) return { src: 'icons/dot-dogs/job/' + d + '/' + JOB_FACE[face] + '.png', px: true };
      return { src: AZ.dogSrc(d), px: true };
    } };
  }

  // 동물의숲 톤 대화 상자(12/07 — 시안 walk-voice-talk-sian.html): 아래 넓은 상자 + 이름표 + 한 글자씩, 말하는 동안 우리 개가 콩콩
  var CSS = '.wv{position:fixed;inset:0;z-index:2000;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;' +
    'background:linear-gradient(rgba(8,10,30,0) 45%,rgba(8,10,30,.55))}' +
    '.wv-dog{position:absolute;left:50%;bottom:calc(178px + env(safe-area-inset-bottom,0px));width:140px;height:140px;transform:translate(-50%,170px) scale(.6);opacity:0;transition:transform .5s cubic-bezier(.2,1.4,.4,1),opacity .3s}' +
    '.wv-dog img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;transform-origin:50% 100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,.4))}' +
    '.wv-dog img.px{image-rendering:pixelated}' +
    '.wv.in .wv-dog{transform:translate(-50%,0) scale(1);opacity:1}' +
    '.wv.talking .wv-dog img{animation:wv-bob .22s ease-in-out infinite alternate}' +
    '@keyframes wv-bob{from{transform:translateY(0) scaleY(1)}to{transform:translateY(-4px) scaleY(.97)}}' +
    '.wv-box{position:absolute;left:12px;right:12px;margin:0 auto;max-width:420px;bottom:calc(22px + env(safe-area-inset-bottom,0px));min-height:136px;box-sizing:border-box;padding:26px 18px 18px;border-radius:26px;' +
    'background:#fffaf0;color:#2a2440;font:700 18px/1.5 Pretendard,-apple-system,"Apple SD Gothic Neo",sans-serif;word-break:keep-all;' +
    'box-shadow:0 8px 20px rgba(0,0,0,.3);opacity:0;transform:translateY(14px);transition:opacity .25s,transform .3s}' +
    '.wv.boxon .wv-box{opacity:1;transform:none}' +
    '.wv-name{position:absolute;left:18px;top:-15px;padding:4px 14px;border-radius:999px;background:#ffe9a8;color:#2a2440;font-size:15px;font-weight:900;transform:rotate(-3deg);box-shadow:0 2px 6px rgba(0,0,0,.2)}' +
    '.wv-more{position:absolute;right:18px;bottom:10px;font-size:14px;color:#b39a5a;opacity:0}' +
    '.wv.wait .wv-more{opacity:1;animation:wv-blink .9s steps(2) infinite}' +
    '@keyframes wv-blink{50%{opacity:.2}}' +
    '@media (prefers-reduced-motion: reduce){.wv-dog,.wv-box{transition:none}.wv.talking .wv-dog img,.wv.wait .wv-more{animation:none}}';

  // 옹알이 — 음성 파일 없이 글자(한글 음절)마다 짧은 소리, 모음으로 높낮이, 크기로 목소리 높이
  var VOWEL = [4, 3, 5, 4, 2, 3, 5, 4, -1, 0, 1, 2, 0, -2, -1, 0, 1, -2, -1, 1, 6];   // 중성 21개 → 반음
  var BASE = { s: 620, m: 470, l: 340 }, PITCH = { s: 2, m: 1.6, l: 1.15 }, RATE = { s: 1.55, m: 1.45, l: 1.3 };
  var ac = null;
  function blip(ch, last, size) {
    if (!ac) return;
    var code = ch.charCodeAt(0) - 0xac00; if (code < 0 || code > 11171) return;
    try {
      var v = Math.floor((code % 588) / 28), f = BASE[size] * Math.pow(2, (VOWEL[v] + (last ? 3 : 0) + (Math.random() * 1.2 - .6)) / 12);
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.12, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      o2.type = 'square'; o2.frequency.setValueAtTime(f * 2, t); g2.gain.value = 0.012;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(ac.destination);
      o.start(t); o2.start(t); o.stop(t + 0.08); o2.stop(t + 0.08);
    } catch (e) { /* 소리 없이 */ }
  }
  // 진짜 읽기 — 이 휴대폰 안 한국어 목소리(localService)만, 높고 빠르게. 글을 서버로 보내는 목소리(크롬 PC 'Google 한국의' 등)는 쓰지 않는다. 없으면 옹알이
  var SY = window.speechSynthesis || null;
  function koVoice() {
    if (!SY) return null;
    try { return SY.getVoices().filter(function (v) { return /^ko/i.test(v.lang) && v.localService; })[0] || null; } catch (e) { return null; }
  }
  if (SY) { try { SY.getVoices(); } catch (e) { /* 목록 미리 부르기 */ } }
  // 누른 순간(저장 버튼)에 불러 소리를 열어 둔다 — 아이폰은 손가락이 닿은 순간이 아니면 소리·읽기를 막음
  function prime() {
    if (!settings().sound) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
    // 읽기는 여기서 열지 않는다 — show()가 같은 누름 안에서 첫 줄을 바로 읽음(아이폰은 빈 글자로 열면 안 열리기도 해서)
  }
  // 읽기 — 읽고 있을 때만 멈춘 뒤 말함(사파리는 멈춤 바로 뒤 말하기를 삼키기도 함)
  function utter(text, voice, size) {
    if (SY.speaking || SY.pending) SY.cancel();
    var u = new SpeechSynthesisUtterance(text.replace(/~/g, ''));
    u.lang = voice.lang || 'ko-KR'; u.voice = voice; u.pitch = PITCH[size]; u.rate = RATE[size]; u.volume = 1;
    SY.speak(u);
  }
  function sizeOf(z) { return z === 'large' ? 'l' : z === 'medium' ? 'm' : 's'; }

  // 보이기 — 말을 한 줄씩(누르면 다 찍힘 → 다음 줄, 가만히 두면 2초 뒤 다음), 다 말하면 done(). 말할 게 없거나 그림이 없으면 바로 done()
  function show(walk, done) {
    var fin = false, timers = [], typer = null, root = document.createElement('div');
    function end() {
      if (fin) return; fin = true; timers.forEach(clearTimeout); clearTimeout(typer);
      try { if (SY && reading) SY.cancel(); } catch (e) { /* 그냥 */ }
      if (root.parentNode) root.parentNode.removeChild(root); if (done) done();
    }
    var reading = false;
    try {
      var sp = speaker(walk), v = linesOf(walk, sp.role === 'boss' || sp.role === 'chef' ? sp.role : ''), pic = sp.pic(v.face);
      if (!v.say || !pic) { if (done) done(); return; }
      var set = settings(), size = sizeOf(sp.size), voice = set.sound ? koVoice() : null;
      var spoke1 = false;   // 첫 줄은 누른 순간(이 함수가 불린 그 자리)에 바로 읽기 시작 — 아이폰은 손가락이 닿은 순간이 아니면 읽기를 막음
      if (voice) { try { utter(v.say, voice, size); spoke1 = true; } catch (e) { spoke1 = false; } }
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (set.sound && !voice && !ac) prime();
      if (!document.getElementById('wv-css')) { var s = document.createElement('style'); s.id = 'wv-css'; s.textContent = CSS; document.head.appendChild(s); }
      root.className = 'wv'; root.setAttribute('role', 'status'); root.setAttribute('aria-live', 'polite');
      root.innerHTML = '<div class="wv-dog"><img alt=""></div><div class="wv-box"><span class="wv-name"></span><span class="wv-txt"></span><span class="wv-more">▾</span></div>';
      var img = root.querySelector('img'), txt = root.querySelector('.wv-txt'), nm = root.querySelector('.wv-name');
      if (sp.name) nm.textContent = sp.name; else nm.style.display = 'none';
      if (pic.px) img.className = 'px';
      img.onerror = function () { end(); };
      img.src = pic.src;
      img.alt = sp.name || '우리 개';
      var queue = [v.say].concat(v.ack ? [v.ack] : []), cur = '', pos = 0;
      var later = function (ms, f) { timers.push(setTimeout(f, ms)); };
      function waitNext() {
        root.classList.remove('talking'); root.classList.add('wait');
        later(Math.max(1800, cur.length * 40), next);
      }
      function type() {
        if (pos >= cur.length) { typer = null; waitNext(); return; }
        var ch = cur[pos++]; txt.textContent = cur.slice(0, pos);
        if (!reading && set.sound && /[가-힣]/.test(ch)) blip(ch, /^[\s!?.~,]*$/.test(cur.slice(pos)), size);
        var pause = reading ? (/[.!?,]/.test(ch) ? 120 : ch === ' ' ? 20 : 62) : /[.!?]/.test(ch) ? 260 : ch === ',' ? 140 : ch === ' ' ? 30 : 48;
        typer = setTimeout(type, pause);
      }
      function next() {
        timers.forEach(clearTimeout); timers = []; clearTimeout(typer);
        if (!queue.length) { end(); return; }
        cur = queue.shift(); pos = 0; txt.textContent = '';
        root.classList.remove('wait');
        reading = false;
        if (spoke1) { spoke1 = false; reading = true; }
        else if (voice) { try { utter(cur, voice, size); reading = true; } catch (e) { reading = false; } }
        if (calm) { pos = cur.length; txt.textContent = cur; waitNext(); return; }
        root.classList.add('talking');
        typer = setTimeout(type, 120);
      }
      root.addEventListener('click', function () {
        if (root.classList.contains('talking')) {   // 찍는 중 누르면 한 번에
          clearTimeout(typer); typer = null; pos = cur.length; txt.textContent = cur; waitNext(); return;
        }
        if (root.classList.contains('boxon')) next();
      });
      document.body.appendChild(root);
      later(60, function () { root.classList.add('in'); });
      later(480, function () { root.classList.add('boxon'); next(); });
    } catch (e) { end(); }
  }

  window.WalsonVoice = { show: show, lines: linesOf, prime: prime, koVoice: koVoice, settings: settings, setSettings: setSettings };
})();
