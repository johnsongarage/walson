/* 왈왈광장 소리(2026-12-25 시안) — 전역 window.PlazaSound.
   짖기·낑낑·팝·음악은 멍카페에서 쓰는 파일(sounds/cafe/*.mp3, Pixabay — 출처 표시 없이 써도 됨), 나머지(부스럭·휙·통통·코골이…)는
   소리 파일 없이 휴대폰에서 바로 만든다(Web Audio).
   같은 목록으로 두 군데에 쓴다: 화면에서 바로 들려주기(play·music)와 영상용 소리 한 줄로 굽기(mixdown — _dev/plaza-video.mjs). */
(function () {
  'use strict';
  const FILES = ['bark1', 'bark2', 'bark3', 'bark4', 'bark5', 'bark6', 'whine1', 'whine2', 'pack1', 'pack2', 'pop', 'bgm'];
  const BGM_LOOP = [0.045, 0.045 + 48 * 60 / 135.11];   // cafe-sound.js와 같은 이어 도는 구간
  const AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const raw = {};
  let ctx = null, bus = null, musicG = null, musicSrc = null, buf = {}, muted = false, wantMusic = 0;
  try { muted = localStorage.getItem('walson_plaza_mute') === '1'; } catch (e) { /* 저장을 못 읽어도 소리는 켬 */ }

  function load() {
    FILES.forEach((n) => { raw[n] = raw[n] || fetch('sounds/cafe/' + n + '.mp3?v=1').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null); });
  }
  async function decode(c) {
    load();
    const out = {};
    await Promise.all(FILES.map(async (n) => {
      const a = await raw[n]; if (!a) return;
      out[n] = await new Promise((ok) => { try { c.decodeAudioData(a.slice(0), ok, () => ok(null)); } catch (e) { ok(null); } });
    }));
    return out;
  }
  // 늘 같은 잡음(영상은 다시 구워도 같은 소리)
  function rnd(seed) { let a = (seed * 1e4) >>> 0 || 7; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function noise(c) {
    if (c._nz) return c._nz;
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0), r = rnd(3);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    return (c._nz = b);
  }
  function nz(c, out, t, len, type, f, q, vol, f2) {   // 걸러 낸 잡음 한 토막
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noise(c); s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + len); fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, len * 0.2)); g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, (t * 0.37) % 1.5); s.stop(t + len + 0.02);
  }
  function tone(c, out, t, len, type, f, vol, f2, at) {   // 음 하나
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (at || 0.006)); g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  const SYN = {
    rustle(c, o, t, p) { const r = rnd(t + 1), n = 26, d = p.d || 0.42; for (let i = 0; i < n; i++) nz(c, o, t + r() * d, 0.012 + r() * 0.03, 'bandpass', 2600 + r() * 5200, 1.4, 0.35 + r() * 0.6); nz(c, o, t, d, 'highpass', 5200, 0.5, 0.1); },
    whoosh(c, o, t) { nz(c, o, t, 0.34, 'bandpass', 420, 1.1, 0.75, 2600); },
    swish(c, o, t) { nz(c, o, t, 0.16, 'bandpass', 900, 1.2, 0.6, 2400); },
    boing(c, o, t) { tone(c, o, t, 0.28, 'sine', 210, 0.5, 520); tone(c, o, t + 0.02, 0.2, 'triangle', 420, 0.12, 900); },
    hup(c, o, t) { tone(c, o, t, 0.13, 'sine', 420, 0.36, 760); },
    tick(c, o, t) { tone(c, o, t, 0.05, 'square', 1500, 0.08); },
    type(c, o, t) { nz(c, o, t, 0.03, 'bandpass', 3000, 2, 0.4); tone(c, o, t, 0.04, 'triangle', 880, 0.12); },
    drum(c, o, t) { tone(c, o, t, 0.62, 'sine', 118, 0.95, 44); nz(c, o, t, 0.05, 'lowpass', 900, 0.7, 0.4); },
    alert(c, o, t) { tone(c, o, t, 0.1, 'square', 740, 0.13); tone(c, o, t + 0.07, 0.34, 'square', 1108, 0.15); },
    ding(c, o, t) { tone(c, o, t, 0.9, 'sine', 1318, 0.26); tone(c, o, t + 0.09, 1.1, 'sine', 1976, 0.22); },
    tada(c, o, t) { [523, 659, 784, 1047].forEach((f, i) => { tone(c, o, t + i * 0.075, 0.5, 'triangle', f, 0.3); tone(c, o, t + i * 0.075, 0.3, 'sine', f * 2, 0.08); }); },
    down(c, o, t) { [494, 440, 392, 330].forEach((f, i) => tone(c, o, t + i * 0.13, 0.26, 'triangle', f, 0.26, f * 0.96)); },
    note(c, o, t, p) { tone(c, o, t, 0.42, 'triangle', p.f || 660, 0.34); tone(c, o, t, 0.16, 'sine', (p.f || 660) * 3, 0.06); },
    jingle(c, o, t) { const r = rnd(t + 9); for (let i = 0; i < 9; i++) tone(c, o, t + i * 0.045 + r() * 0.02, 0.16, 'sine', 3200 + r() * 2600, 0.09 + r() * 0.07); },
    bounce(c, o, t) { tone(c, o, t, 0.13, 'sine', 250, 0.55, 105); nz(c, o, t, 0.03, 'lowpass', 1600, 0.7, 0.25); },
    thud(c, o, t) { tone(c, o, t, 0.16, 'sine', 135, 0.6, 58); nz(c, o, t, 0.07, 'lowpass', 700, 0.7, 0.4); },
    flop(c, o, t) { const r = rnd(t + 5); for (let i = 0; i < 9; i++) { const u = t + r() * 0.13; tone(c, o, u, 0.14, 'sine', 120 + r() * 50, 0.32, 60); nz(c, o, u, 0.09, 'lowpass', 1100, 0.6, 0.24); } },
    patter(c, o, t, p) { const r = rnd(t + 2), d = p.d || 1.1, n = Math.round(d * 34); for (let i = 0; i < n; i++) { const u = r() * d, e = Math.sin(Math.PI * Math.min(1, u / d * 0.92 + 0.08)); nz(c, o, t + u, 0.05, 'lowpass', 500 + r() * 500, 0.8, 0.5 * e + 0.05); } },
    dig(c, o, t) { for (let i = 0; i < 3; i++) nz(c, o, t + i * 0.11, 0.08, 'bandpass', 1300, 0.9, 0.34); },
    crunch(c, o, t) { const r = rnd(t + 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) nz(c, o, t + i * 0.13 + r() * 0.05, 0.03, 'bandpass', 1500 + r() * 1800, 1.4, 0.55); },
    scratch(c, o, t) { nz(c, o, t, 0.1, 'bandpass', 700, 2.4, 0.9, 3400); nz(c, o, t + 0.09, 0.15, 'bandpass', 3200, 2.4, 0.9, 380); tone(c, o, t, 0.2, 'sawtooth', 620, 0.1, 90); },
    snore(c, o, t) { nz(c, o, t, 0.62, 'bandpass', 300, 2.4, 1.5, 520); nz(c, o, t + 0.78, 0.5, 'bandpass', 1500, 1, 0.24, 900); },
    growl(c, o, t, p) {
      const d = p.d || 0.9, s = c.createOscillator(), a = c.createOscillator(), ag = c.createGain(), g = c.createGain(), f = c.createBiquadFilter();
      s.type = 'sawtooth'; s.frequency.setValueAtTime(74, t); s.frequency.linearRampToValueAtTime(92, t + d); a.type = 'square'; a.frequency.value = 27; ag.gain.value = 0.3;
      f.type = 'lowpass'; f.frequency.value = 620; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.12); g.gain.linearRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(g); a.connect(ag); ag.connect(g.gain); g.connect(o); s.start(t); a.start(t); s.stop(t + d + 0.02); a.stop(t + d + 0.02);
    },
    riser(c, o, t, p) { nz(c, o, t, p.d || 0.9, 'bandpass', 300, 1.4, 0.05, 4200); tone(c, o, t, p.d || 0.9, 'sine', 180, 0.16, 720, (p.d || 0.9) * 0.9); },
    birds(c, o, t) { const r = rnd(t + 8); for (let i = 0; i < 5; i++) { const u = t + i * 0.12 + r() * 0.05; tone(c, o, u, 0.08, 'sine', 2600 + r() * 1400, 0.15, 3600 + r() * 900); } },
    wind(c, o, t) { nz(c, o, t, 1.5, 'bandpass', 380, 0.8, 0.36, 620); }
  };
  function fire(c, b, out, n, t, p) {
    p = p || {};
    const g = c.createGain(); g.gain.value = p.v == null ? 1 : p.v;
    if (p.pan && c.createStereoPanner) { const s = c.createStereoPanner(); s.pan.value = Math.max(-1, Math.min(1, p.pan)); g.connect(s); s.connect(out); } else g.connect(out);
    if (SYN[n]) { SYN[n](c, g, t, p); return; }
    if (!b[n]) return;
    const s = c.createBufferSource(); s.buffer = b[n]; s.playbackRate.value = p.r || 1; s.connect(g); s.start(t);
  }
  function bgmOn(c, b, out, t, vol) {
    if (!b.bgm) return null;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b.bgm; s.loop = true; s.loopStart = BGM_LOOP[0]; s.loopEnd = BGM_LOOP[1];
    g.gain.value = vol; s.connect(g); g.connect(out); s.start(t, BGM_LOOP[0]);
    return { s, g };
  }

  // ── 화면에서 바로 ──
  async function unlock() {   // 누른 순간에 불러야 아이폰에서 소리가 열린다
    if (!AC) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return; }
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.connect(ctx.destination);
      bus = ctx.createGain(); bus.gain.value = muted ? 0 : 0.85; bus.connect(lim);
      document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
      buf = await decode(ctx);
      if (wantMusic) music(wantMusic);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function play(n, p) { if (ctx && !muted && ctx.state === 'running') fire(ctx, buf, bus, n, ctx.currentTime + ((p && p.at) || 0), p); }
  function music(vol) {
    wantMusic = vol || 0;
    if (!ctx) return;
    if (musicSrc) { const m = musicSrc; musicSrc = null; m.g.gain.setTargetAtTime(0, ctx.currentTime, 0.02); m.s.stop(ctx.currentTime + 0.2); }
    if (wantMusic) musicSrc = bgmOn(ctx, buf, bus, ctx.currentTime, wantMusic);
  }
  function mute(v) {
    if (v != null) { muted = !!v; try { localStorage.setItem('walson_plaza_mute', muted ? '1' : '0'); } catch (e) { /* 못 적어도 이번엔 바뀜 */ } if (bus) bus.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.02); }
    return muted;
  }

  // ── 영상용 한 줄로 굽기 — events: [{ t, n, p }] · n이 'bgm'이면 p.v(0 = 끔) ──
  async function mixdown(events, dur, o) {   // o.fx: 음악 없이 효과음만(인스타에서 음악을 고를 때)
    const c = new OAC(2, Math.ceil(dur * 48000), 48000), b = await decode(c);
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = 0.002; lim.connect(c.destination);
    const out = c.createGain(); out.gain.value = 0.9; out.connect(lim);
    let cur = null;
    events.slice().sort((x, y) => x.t - y.t).forEach((e) => {
      if (e.n !== 'bgm') { fire(c, b, out, e.n, e.t, e.p); return; }
      if (cur) { cur.g.gain.setValueAtTime(cur.v, e.t); cur.g.gain.linearRampToValueAtTime(0, e.t + 0.04); cur.s.stop(e.t + 0.06); cur = null; }
      if (e.p && e.p.v && !(o && o.fx)) { cur = bgmOn(c, b, out, e.t, e.p.v); if (cur) cur.v = e.p.v; }
    });
    if (cur) { cur.g.gain.setValueAtTime(cur.v, Math.max(0, dur - 0.5)); cur.g.gain.linearRampToValueAtTime(0, dur); }
    const r = await c.startRendering(), L = r.getChannelData(0), R = r.getChannelData(1), n = r.length;
    const w = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, v) => { for (let i = 0; i < v.length; i++) w.setUint8(o + i, v.charCodeAt(i)); };
    s(0, 'RIFF'); w.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 2, true);
    w.setUint32(24, 48000, true); w.setUint32(28, 192000, true); w.setUint16(32, 4, true); w.setUint16(34, 16, true); s(36, 'data'); w.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { w.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); w.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    return new Uint8Array(w.buffer);
  }

  window.PlazaSound = { load, unlock, play, music, mute, mixdown };
})();
