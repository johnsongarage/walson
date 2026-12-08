/* 멍카페 소리(12/08 가르시아 "카페 잔잔한 음악 → 피크타임이면 개들이 웅성웅성 · 끝 효과 · 시작 카운트 효과" → "1번으로 만들어줘"):
   소리 파일 없이 이 휴대폰에서 바로 만든다(Web Audio) — 음악은 잔잔한 재즈 화음 넷을 돌리고, 웅성거림은 걸러 낸 잡음 + 개 소리 조각.
   azit.html이 부르는 것: start()(영업 시작 누를 때 — 아이폰은 누른 순간에만 소리가 열림) · tick(n)·go()(3·2·1, cafe-intro.js) ·
   peak()(피크타임 띠) · end()(30초 끝) · stop()(그만두기) · button()(소리 끄기 단추, 이 휴대폰 walson_cafe_mute). */
(function () {
  var KEY = 'walson_cafe_mute', PLAY_SOUND = false;   // 플레이 중 음악·웅성거림 — 되살리려면 true(go·peak)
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
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    crowdBus = ctx.createGain(); crowdBus.gain.value = 0; crowdBus.connect(master);
    fxBus = ctx.createGain(); fxBus.gain.value = 0.5; fxBus.connect(master);
    document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (playing) ctx.resume(); });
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
    while (nextBar < ctx.currentTime + 0.6) { scheduleBar(nextBar, barIdx++); nextBar += BAR; }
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

  var S = {
    start: function () {   // 영업 시작 — 잔잔한 음악이 스며듦
      if (!init()) return;
      if (ctx.state === 'suspended') ctx.resume();
      gen++;
      if (playing) { S.calm(); return; }
      playing = true; var t = ctx.currentTime + 0.05;
      nextBar = t; barIdx = 0; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(0, t); musicBus.gain.linearRampToValueAtTime(0.55, t + 1.5);
      loop();
    },
    calm: function () { if (!ctx) return; var t = ctx.currentTime; crowdOn = false; ramp(crowdBus.gain, 0, t, 0.6); ramp(musicBus.gain, 0.55, t, 0.8); },
    tick: function (n) { if (!ctx) return; var t = ctx.currentTime; blip(n === 1 ? 990 : 880, t, 0.16, 0.5); blip(n === 1 ? 1980 : 1760, t, 0.06, 0.12, 'triangle'); },
    arm: function () { if (init() && ctx.state === 'suspended') ctx.resume(); },   // 소리만 열어 둠(한 판 더 — 음악 없이 끝 효과만)
    go: function () {   // 시작 '땡' — 플레이 중엔 조용히(12/08 가르시아 "플레이 중간에 나는 소리는 없애줘"): 인트로 음악은 여기서 잦아듦
      if (!ctx) return; var t = ctx.currentTime;
      if (playing && !PLAY_SOUND) { gen++; ramp(musicBus.gain, 0, t, 0.6); halt(900); }
      [1318.5, 1975.5].forEach(function (f) { blip(f, t, 0.9, 0.35); blip(f * 2.01, t, 0.35, 0.06, 'triangle'); });
    },
    peak: function () {   // 피크타임 웅성웅성 — 지금은 안 씀(플레이 중 조용히, 12/08 가르시아)
      if (!PLAY_SOUND || !ctx || !playing || crowdOn) return; var t = ctx.currentTime;
      crowdOn = true; yipT = t + 0.4; if (!crowdNodes) crowdStart(t);
      ramp(crowdBus.gain, 0.85, t, 1.4); ramp(musicBus.gain, 0.4, t, 1.4);
    },
    end: function () {   // 30초 끝 — 호루라기 '삐익' + 반짝 오름 화음, 웅성거림·음악이 잦아듦
      if (!ctx) return; var t = ctx.currentTime;
      blip(2100, t, 0.18, 0.18, 'square'); blip(2350, t + 0.2, 0.45, 0.18, 'square');
      [523.3, 659.3, 784.0, 1046.5].forEach(function (f, i) { blip(f, t + 0.75 + i * 0.11, 0.9, 0.3); });
      crowdOn = false; ramp(crowdBus.gain, 0, t + 0.3, 1.6); ramp(musicBus.gain, 0, t + 0.6, 2.4);
      halt(3200);
    },
    stop: function () { if (!ctx) return; var t = ctx.currentTime; crowdOn = false; ramp(crowdBus.gain, 0, t, 0.5); ramp(musicBus.gain, 0, t, 0.8); halt(1000); },
    button: null
  };
  function halt(ms) {   // 잦아든 뒤 멈춤 — 그사이 새 판(start)이 시작됐으면 그대로 둠
    var g = gen;
    setTimeout(function () {
      if (g !== gen) return;
      playing = false; clearTimeout(timer);
      if (crowdNodes) { crowdNodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); crowdNodes = null; }
    }, ms);
  }
  S.button = function () {   // 소리 끄기 단추
      if (btn) return btn;
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'shop-snd';
      function show() { btn.textContent = muted ? '🔇' : '🔊'; btn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기'); btn.setAttribute('aria-pressed', muted ? 'true' : 'false'); }
      btn.addEventListener('click', function () {
        muted = !muted; try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {}
        if (master) ramp(master.gain, muted ? 0 : 1, ctx.currentTime, 0.15);
        show();
      });
      show(); return btn;
  };
  window.WalsonCafeSound = S;
})();
