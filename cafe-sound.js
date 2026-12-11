/* 멍카페 소리(12/08 가르시아 "카페 잔잔한 음악 → 피크타임이면 개들이 웅성웅성 · 끝 효과 · 시작 카운트 효과" → "1번으로 만들어줘"):
   소리 파일 없이 이 휴대폰에서 바로 만든다(Web Audio) — 음악은 잔잔한 재즈 화음 넷을 돌리고, 웅성거림은 걸러 낸 잡음 + 개 소리 조각.
   azit.html이 부르는 것: start()(영업 시작 누를 때 — 아이폰은 누른 순간에만 소리가 열림) · tick(n)·go()(3·2·1, cafe-intro.js) ·
   peak()(피크타임 띠) · end()(30초 끝) · stop()(그만두기) · button()(소리 끄기 단추, 이 휴대폰 walson_cafe_mute).
   개 소리(12/09 가르시아 "주문할 때 마구 짖는 소리 · 실패하면 낑낑 · 너무 정신 사나우면 내가 누를 때 팝 소리만, 이것도 대기"):
   받은 소리(Pixabay — 출처 표시 없이 써도 됨)를 잘라 둔 sounds/cafe/*.mp3 — order()(손님 주문이 뜰 때 · 한 번에 몰리면 다같이 왈왈) ·
   fail()(틀리게 냄·지쳐 나간 손님 — 낑낑) · pop()(내가 메뉴 단추를 누를 때). SFX = 'bark'면 짖기·낑낑만, 'pop'이면 팝만
   (이 휴대폰만 바꿔 보기: localStorage walson_cafe_sfx = 'pop' 또는 콘솔 WalsonCafeSound.mode('pop')).
   게임 음악(12/09 가르시아 "박자 빠른 게 마음에 들어 · 약간 낮게 깔고 개 짖는 소리와 끄응 하는 소리가 잘 들리게"):
   받은 곡 Bouncy Again(goldensoundlabs, Pixabay) → sounds/cafe/bgm.mp3, 박자 135에 맞춰 12마디를 이어 돎(BGM_LOOP).
   음악은 낮게(BGM_VOL) 깔고 짖기·낑낑이 날 땐 잠깐 더 줄였다 돌아옴(duck). 곡을 못 받으면 예전 재즈 화음. */
(function () {
  var KEY = 'walson_cafe_mute', CROWD = false;
  var SFX = 'bark';   // 'bark' — 주문 짖기·실패 낑낑 · 'pop' — 누를 때 팝만(대기 중인 다른 방식)
  try { var sx = localStorage.getItem('walson_cafe_sfx'); if (sx === 'pop' || sx === 'bark') SFX = sx; } catch (e) {}
  var CLIPS = { bark: ['bark1', 'bark2', 'bark3', 'bark4', 'bark5', 'bark6'], pack: ['pack1', 'pack2'], whine: ['whine1', 'whine2'], pop: ['pop'] };
  var BGM_VOL = 0.3, SYN_VOL = 0.55, BGM_LOOP = [0.045, 0.045 + 48 * 60 / 135.11];   // 곡 음량 · 화음 음량 · 이어 도는 구간(초)
  var SHOPPAGE = /[?&]shop=cafe\b/.test(location.search), raw = {}, bgmBuf = null, bgmState = 'none', fileSrc = null, duckG = null, lastType = 0;
  if (SHOPPAGE && window.fetch) {   // 가게 화면이면 미리 받아 둠(영업 시작을 누르면 바로 풀어 씀) — 다른 아지트 화면은 안 받음
    ['bgm'].concat(CLIPS.bark, CLIPS.pack, CLIPS.whine, CLIPS.pop).forEach(function (n) {
      raw[n] = fetch('sounds/cafe/' + n + '.mp3?v=1').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); });
    });
    bgmState = 'loading';
  }
  var buf = {}, loaded = false, sfxBus = null, lastBark = -9, lastPack = -9, lastWhine = -9, orders = [];   // 피크타임 웅성거림 — 12/08 가르시아 "웅성거리는 소리"를 빼 달라 해서 꺼 둠, 되살리려면 true
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, musicBus = null, crowdBus = null, fxBus = null;
  var muted = false; try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {}
  var gen = 0, playing = false, nextBar = 0, barIdx = 0, timer = 0, crowdOn = false, crowdNodes = null, yipT = 0, btn = null;
  var BPM = 76, BEAT = 60 / BPM, BAR = BEAT * 4;
  // Cmaj7 → Am7 → Dm7 → G7 (주파수 Hz)
  var CHORDS = [[261.6, 329.6, 392.0, 493.9], [220.0, 261.6, 329.6, 392.0], [293.7, 349.2, 440.0, 523.3], [196.0, 246.9, 293.7, 349.2]];
  var BASS = [65.4, 55.0, 73.4, 49.0];
  var MEL = [[659.3, 587.3, 523.3, 493.9], [523.3, 493.9, 440.0, 392.0], [587.3, 523.3, 440.0, 349.2], [493.9, 440.0, 392.0, 440.0]];

  function init() {
    if (ctx || !AC) return !!ctx;
    try { ctx = new AC(); } catch (e) { return false; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
    duckG = ctx.createGain(); duckG.gain.value = 1; duckG.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(duckG);
    crowdBus = ctx.createGain(); crowdBus.gain.value = 0; crowdBus.connect(master);
    fxBus = ctx.createGain(); fxBus.gain.value = 0.5; fxBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
    loadClips();
    document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (playing && !held) ctx.resume(); });
    return true;
  }
  function ramp(p, v, t, dur) { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + dur); }

  // ── 음악 — 부드러운 건반(사인+삼각) 화음 · 낮은 베이스 · 가끔 멜로디 · 솔질 같은 잡음 ──
  function keyNote(f, t, len, vol, dest) {
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o1.type = 'sine'; o2.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f * 2.001;
    lp.type = 'lowpass'; lp.frequency.value = 1800;
    var g2 = ctx.createGain(); g2.gain.value = 0.15;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(dest || musicBus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o1.start(t); o2.start(t); o1.stop(t + len + 0.05); o2.stop(t + len + 0.05);
  }
  var noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf = b);
  }
  function brush(t, vol) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(); f.type = 'highpass'; f.frequency.value = 6000;
    s.connect(f); f.connect(g); g.connect(musicBus);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.12);
    s.start(t, Math.random()); s.stop(t + 0.15);
  }
  function scheduleBar(t, k) {
    var c = CHORDS[k % 4];
    c.forEach(function (f, i) { keyNote(f, t + i * 0.025, BAR * 0.95, 0.045); });   // 살짝 펼친 화음
    keyNote(c[1], t + BEAT * 2.5, BEAT * 1.4, 0.03);
    keyNote(BASS[k % 4], t, BEAT * 1.8, 0.11); keyNote(BASS[k % 4] * 1.5, t + BEAT * 2, BEAT * 1.6, 0.08);
    if (k % 2 === 1) MEL[k % 4].forEach(function (f, i) { if (i !== 2 || Math.random() < 0.6) keyNote(f, t + i * BEAT + (i % 2 ? BEAT * 0.33 : 0), BEAT * 0.9, 0.035); });
    for (var b = 0; b < 4; b++) { brush(t + b * BEAT, 0.018); brush(t + b * BEAT + BEAT * 0.66, 0.009); }
  }
  function loop() {
    if (!playing) return;
    if (bgmState === 'loading') { timer = setTimeout(loop, 100); return; }   // 곡을 받는 중 — 기다림
    if (bgmBuf && !fileSrc) startFile();
    if (!fileSrc) while (nextBar < ctx.currentTime + 0.6) { scheduleBar(nextBar, barIdx++); nextBar += BAR; }
    if (crowdOn && ctx.currentTime > yipT) { yip(ctx.currentTime + Math.random() * 0.2); yipT = ctx.currentTime + 0.35 + Math.random() * 1.1; }
    timer = setTimeout(loop, 150);
  }

  // ── 웅성웅성 — 사람 말소리 대역의 잡음을 느리게 출렁이게 + 짧은 '왕·끙·멍' 조각 ──
  function crowdStart(t) {
    var src = ctx.createBufferSource(); src.buffer = noise(); src.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.9;
    var bp2 = ctx.createBiquadFilter(); bp2.type = 'peaking'; bp2.frequency.value = 1400; bp2.gain.value = 6;
    var g = ctx.createGain(); g.gain.value = 0.22;
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 3.3; lg.gain.value = 0.09;   // 말소리처럼 출렁
    var lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = 0.37; lg2.gain.value = 260;
    lfo.connect(lg); lg.connect(g.gain); lfo2.connect(lg2); lg2.connect(bp.frequency);
    src.connect(bp); bp.connect(bp2); bp2.connect(g); g.connect(crowdBus);
    src.start(t); lfo.start(t); lfo2.start(t);
    crowdNodes = [src, lfo, lfo2];
  }
  function yip(t) {   // 개 소리 조각 — 톱니파를 위아래로 미끄러뜨려 걸러 냄
    var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    var base = 380 + Math.random() * 420, len = 0.08 + Math.random() * 0.14, up = Math.random() < 0.5;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(base * (up ? 0.8 : 1.25), t); o.frequency.exponentialRampToValueAtTime(base * (up ? 1.3 : 0.7), t + len);
    f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 700; f.Q.value = 2.5;
    o.connect(f); f.connect(g); g.connect(crowdBus);
    var v = 0.05 + Math.random() * 0.07;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.start(t); o.stop(t + len + 0.03);
  }

  // ── 효과음 ──
  function blip(f, t, len, vol, type) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(fxBus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.start(t); o.stop(t + len + 0.05);
  }

  // ── 개 소리 — 받은 소리 조각(sounds/cafe) ──
  function decode(n, ok, bad) {
    var p = raw[n] || fetch('sounds/cafe/' + n + '.mp3?v=1').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); });
    p.then(function (ab) {
      var pr = ctx.decodeAudioData(ab, ok, bad);   // 예전 사파리는 되부르기만
      if (pr && pr.catch) pr.catch(function () {});
    }).catch(bad);
  }
  function loadClips() {
    if (loaded) return; loaded = true;
    Object.keys(CLIPS).forEach(function (k) {
      CLIPS[k].forEach(function (n) { decode(n, function (b) { (buf[k] = buf[k] || []).push(b); }, function () {}); });
    });
    if (SHOPPAGE) decode('bgm', function (b) { bgmBuf = b; bgmState = 'ok'; }, function () { bgmState = 'none'; });
  }
  function musicVol() { return bgmBuf ? BGM_VOL : SYN_VOL; }
  function startFile() {   // 받은 곡 — 12마디를 이어 돎
    var t = ctx.currentTime + 0.02, s = ctx.createBufferSource();
    s.buffer = bgmBuf; s.loop = true; s.loopStart = BGM_LOOP[0]; s.loopEnd = Math.min(BGM_LOOP[1], bgmBuf.duration);
    s.connect(musicBus); s.start(t, BGM_LOOP[0]); fileSrc = s;
    musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(BGM_VOL, t + 0.6);
  }
  function duck(t, dur) {   // 짖기·낑낑 동안 음악을 잠깐 더 낮춤
    var p = duckG.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t);
    p.linearRampToValueAtTime(0.35, t + 0.04); p.setValueAtTime(0.35, t + dur); p.linearRampToValueAtTime(1, t + dur + 0.35);
  }
  function clip(k, t, rate, vol) {
    var l = buf[k]; if (!ctx || !l || !l.length) return 0;
    var b = l[Math.floor(Math.random() * l.length)], s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g); g.connect(sfxBus); s.start(t);
    if (k !== 'pop') duck(t, b.duration / rate);
    return b.duration / rate;
  }
  function live() { if (!ctx) return false; if (ctx.state === 'suspended') ctx.resume(); return true; }

  var held = false;   // 일시정지(12/11) — 다른 앱에서 돌아와도 멈춘 채
  var S = {
    pause: function () { held = true; if (ctx) ctx.suspend(); },
    resume: function () { held = false; if (ctx && playing) ctx.resume(); },
    start: function () {   // 영업 시작 — 잔잔한 음악이 스며듦
      if (!init()) return;
      if (ctx.state === 'suspended') ctx.resume();
      gen++;
      if (playing) { S.calm(); return; }
      playing = true; var t = ctx.currentTime + 0.05;
      nextBar = t; barIdx = 0; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(0, t); if (!bgmBuf && bgmState !== 'loading') musicBus.gain.linearRampToValueAtTime(SYN_VOL, t + 1.5);
      loop();
    },
    calm: function () { if (!ctx) return; var t = ctx.currentTime; crowdOn = false; ramp(crowdBus.gain, 0, t, 0.6); ramp(musicBus.gain, musicVol(), t, 0.8); },
    type: function () {   // 인트로 글자 타자 — 아주 작은 '톡'
      if (!ctx || ctx.currentTime - lastType < 0.035) return; var t = ctx.currentTime; lastType = t;
      blip(1700 + Math.random() * 500, t, 0.03, 0.07, 'triangle');
    },
    tick: function (n) { if (!ctx) return; var t = ctx.currentTime; blip(n === 1 ? 990 : 880, t, 0.16, 0.5); blip(n === 1 ? 1980 : 1760, t, 0.06, 0.12, 'triangle'); },
    arm: function () { if (init() && ctx.state === 'suspended') ctx.resume(); },   // 소리만 열어 둠(한 판 더 — 음악 없이 끝 효과만)
    go: function () {   // 시작 '땡'
      if (!ctx) return; var t = ctx.currentTime;
      [1318.5, 1975.5].forEach(function (f) { blip(f, t, 0.9, 0.35); blip(f * 2.01, t, 0.35, 0.06, 'triangle'); });
    },
    peak: function () {   // 피크타임 웅성웅성 — 지금은 꺼 둠(CROWD)
      if (!CROWD || !ctx || !playing || crowdOn) return; var t = ctx.currentTime;
      crowdOn = true; yipT = t + 0.4; if (!crowdNodes) crowdStart(t);
      ramp(crowdBus.gain, 0.85, t, 1.4); ramp(musicBus.gain, musicVol() * 0.73, t, 1.4);
    },
    end: function () {   // 30초 끝 — 호루라기 '삐익' + 반짝 오름 화음, 웅성거림·음악이 잦아듦
      if (!ctx) return; var t = ctx.currentTime;
      blip(2100, t, 0.18, 0.18, 'square'); blip(2350, t + 0.2, 0.45, 0.18, 'square');
      [523.3, 659.3, 784.0, 1046.5].forEach(function (f, i) { blip(f, t + 0.75 + i * 0.11, 0.9, 0.3); });
      crowdOn = false; ramp(crowdBus.gain, 0, t + 0.3, 1.6); ramp(musicBus.gain, 0, t + 0.6, 2.4);
      halt(3200);
    },
    win: function () {   // 통과 축하(12/10 cafe-clear.js) — 짧은 팡파르 '빠바밤!'
      if (!live()) return; var t = ctx.currentTime;
      [[523.3, 0], [659.3, 0.1], [784.0, 0.2], [1046.5, 0.32]].forEach(function (n) { blip(n[0], t + n[1], 0.5, 0.28, 'triangle'); });
      [1046.5, 1318.5, 1568.0].forEach(function (f) { blip(f, t + 0.5, 1.1, 0.16); });
    },
    star: function (k) {   // 별 하나 쿵 — 별마다 한 음씩 높게
      if (!live()) return; var t = ctx.currentTime, f = [880, 1108.7, 1318.5][k | 0] || 880;
      blip(f, t, 0.5, 0.32, 'triangle'); blip(f * 2, t + 0.02, 0.35, 0.1);
    },
    order: function () {   // 손님 주문이 뜸 — 한 마리 '왕!', 1.2초 안에 셋 넘게 몰리면 다같이 왈왈
      if (SFX !== 'bark' || !live()) return; var t = ctx.currentTime;
      orders = orders.filter(function (x) { return t - x < 1.2; }); orders.push(t);
      if ((orders.length >= 3 || Math.random() < 0.12) && t - lastPack > 2.2 && buf.pack) { lastPack = t; lastBark = t; clip('pack', t, 0.95 + Math.random() * 0.1, 0.8); return; }
      if (t - lastBark < 0.14) return;   // 겹쳐 뭉개지지 않게
      lastBark = t;
      clip('bark', t, 0.88 + Math.random() * 0.3, 0.7 + Math.random() * 0.3);
      if (Math.random() < 0.3) clip('bark', t + 0.18 + Math.random() * 0.12, 0.9 + Math.random() * 0.35, 0.45);   // 가끔 옆 손님이 따라 짖음
    },
    fail: function () {   // 틀림·놓친 손님 — 낑낑
      if (SFX !== 'bark' || !live()) return; var t = ctx.currentTime;
      if (t - lastWhine < 0.7) return; lastWhine = t;
      clip('whine', t, 0.95 + Math.random() * 0.12, 0.9);
    },
    pop: function () {   // 내가 메뉴 단추를 누름 — 팝(SFX 'pop'일 때만)
      if (SFX !== 'pop' || !live()) return;
      clip('pop', ctx.currentTime, 0.9 + Math.random() * 0.25, 0.9);
    },
    mode: function (m) { if (m === 'pop' || m === 'bark') { SFX = m; try { localStorage.setItem('walson_cafe_sfx', m); } catch (e) {} } return SFX; },
    stop: function () { if (!ctx) return; var t = ctx.currentTime; crowdOn = false; ramp(crowdBus.gain, 0, t, 0.5); ramp(musicBus.gain, 0, t, 0.8); halt(1000); },
    button: null
  };
  function halt(ms) {   // 잦아든 뒤 멈춤 — 그사이 새 판(start)이 시작됐으면 그대로 둠
    var g = gen;
    setTimeout(function () {
      if (g !== gen) return;
      playing = false; clearTimeout(timer);
      if (fileSrc) { try { fileSrc.stop(); } catch (e) {} fileSrc = null; }
      if (crowdNodes) { crowdNodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); crowdNodes = null; }
    }, ms);
  }
  S.button = function () {   // 소리 끄기 단추
      if (btn) return btn;
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'shop-snd';
      function show() {   // 아이콘 + 켬·끔 글자(12/09 가르시아 "위에 사운드 on/off" — 아이콘만으론 단추인지 몰라서)
        var I = window.WalsonCafeIcons;
        btn.innerHTML = (I ? I.html(muted ? 'mute' : 'sound', 18) : (muted ? '🔇' : '🔊')) + '<span>' + (muted ? '끔' : '켬') + '</span>';
        btn.setAttribute('aria-label', muted ? '소리 꺼짐 — 누르면 켜기' : '소리 켜짐 — 누르면 끄기'); btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      }
      btn.addEventListener('click', function () {
        muted = !muted; try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {}
        if (master) ramp(master.gain, muted ? 0 : 1, ctx.currentTime, 0.15);
        show();
      });
      show(); return btn;
  };
  window.WalsonCafeSound = S;
})();
