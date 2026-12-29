/* 강아지 소리(2026-12-29) — 전역 window.DogSound.
   가르시아가 구해 온 진짜 강아지 소리(Pixabay)를 상황별로 잘라 둔 것 — sounds/dog/*.mp3. 자른 자리와 원본 이름은 _dev/dog-sound-cut.py. 새소리·바람·부엉이·킁킁도 같은 날 저녁에 받은 녹음.
   아무 화면에서나 쓸 수 있게 따로 둔다(왈왈광장 소리 plaza-sound.js는 그대로). 끄고 켜는 것은 그쪽과 같은 저장 칸을 쓴다.

   쓰는 법
     DogSound.unlock(['walk', 'pant'])   누른 순간에 부른다(아이폰). 이름을 주면 그것만 받는다 — 안 주면 다 받는다
     DogSound.play('shake', { v: 0.6 })  한 번 — v 크기 · r 빠르기(높낮이) · pan 왼쪽 -1 ~ 오른쪽 1
     DogSound.hold('walk', 0.5)          이어 도는 소리의 크기를 맞춘다 — 0이면 스르르 꺼진다
     DogSound.has('walk')                다 받아서 낼 수 있는지 */
(function () {
  'use strict';
  // 상황별 목록 — say: 어떤 때, loop: 이어 도는 소리
  const LIST = {
    walk:   { say: '걷는 발소리', loop: true },
    pant:   { say: '헥헥 — 뛴 뒤 · 신났을 때', loop: true },
    breath: { say: '엎드려 쉬는 숨', loop: true },
    rain:   { say: '빗소리(파일 없이 만든다)', loop: true, syn: true },
    whistle: { say: '휘파람 — 개를 부를 때(파일 없이 만든다)', syn: true },
    day:    { say: '낮의 새소리 — 늘 깔린다', loop: true, xf: 2, rate: 0.92 },
    chirp:  { say: '가까이서 우는 새 한 마리 — 새벽 · 해 질 녘', loop: true, xf: 1.5, rate: 0.85 },
    wind:   { say: '나뭇잎 스치는 바람 — 낮이나 밤이나 늘 깔린다', loop: true, xf: 2 },
    owl:    { say: '부엉이 두 번 — 밤에 가끔' },
    sniff1: { say: '킁킁(두 번)' },
    sniff2: { say: '킁킁(두 번) 둘' },
    yawn1:  { say: '하품 — 사람 하품을 높여 개 소리처럼' },
    yawn2:  { say: '하품 둘' },
    sneeze: { say: '재채기 — 작게 틀면 킁킁 끝의 콧김' },
    shake:  { say: '부르르 털기' },
    lick:   { say: '발 핥기 — 쉴 때' },
    drink:  { say: '물 마시기' },
    growl1: { say: '으르렁(길게) — 경계' },
    growl2: { say: '으르렁(짧게)' },
    snarl:  { say: '으르렁대다 짖기 — 달려들 때' },
    bark1:  { say: '컹 한 번 — 놀랐을 때 · 쫓을 때' },
    bark2:  { say: '작은 개 왈왈 — 다른 개' },
    yap1:   { say: '반가운 짖음 — 놀자' },
    yap2:   { say: '반가운 짖음 둘' },
    far:    { say: '멀리서 짖는 소리 — 동네 어딘가' },
    whine1: { say: '낑낑 — 조를 때' },
    whine2: { say: '낑낑(짧게)' },
    cry:    { say: '크게 우는 소리 — 지금은 안 씀' }
  };
  const AC = window.AudioContext || window.webkitAudioContext, XF0 = 0.4;   // 이어 돌 때 앞뒤를 겹치는 길이(초) — 긴 둘레 소리는 목록의 xf만큼 길게
  const raw = {}, buf = {}, loops = {};
  let ctx = null, bus = null, muted = false;
  try { muted = localStorage.getItem('walson_plaza_mute') === '1'; } catch (e) { /* 못 읽어도 소리는 켬 */ }

  function fetchOne(n) {
    if (LIST[n].syn) return Promise.resolve(null);
    return (raw[n] = raw[n] || fetch('sounds/dog/' + n + '.mp3?v=1').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
  }
  function load(names) { (names || Object.keys(LIST)).forEach((n) => { if (LIST[n]) fetchOne(n); }); }
  async function decode(names) {
    await Promise.all((names || Object.keys(LIST)).filter((n) => LIST[n] && !buf[n]).map(async (n) => {
      if (LIST[n].syn) { buf[n] = ({ rain: rainBuf, whistle: whistleBuf })[n](); return; }
      const a = await fetchOne(n); if (!a) return;
      buf[n] = await new Promise((ok) => { try { ctx.decodeAudioData(a.slice(0), ok, () => ok(null)); } catch (e) { ok(null); } });
    }));
  }
  function rainBuf() {   // 빗소리 — 걸러 낸 잡음 4초(앞뒤를 겹쳐 돌린다)
    const sr = ctx.sampleRate, b = ctx.createBuffer(1, sr * 4, sr), d = b.getChannelData(0);
    let lp = 0, s = 12345;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; const w = s / 4294967296 * 2 - 1; lp += (w - lp) * 0.35; d[i] = (w - lp) * 0.5 + lp * 0.25; }
    return b;
  }
  function whistleBuf() {   // 휘파람 두 마디 — 올라가는 맑은 소리
    const sr = ctx.sampleRate, b = ctx.createBuffer(1, Math.floor(sr * 0.55), sr), d = b.getChannelData(0);
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, k = t < 0.2 ? t / 0.2 : t < 0.27 ? -1 : (t - 0.27) / 0.28;
      if (k < 0) { d[i] = 0; continue; }
      const f = t < 0.2 ? 1500 + 500 * k : 1700 + 900 * Math.min(1, k * 1.6);
      ph += 2 * Math.PI * f / sr; d[i] = Math.sin(ph) * Math.sin(Math.PI * Math.min(1, k)) * 0.5;
    }
    return b;
  }
  async function unlock(names) {
    if (!AC) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return; }
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 5; lim.connect(ctx.destination);
      bus = ctx.createGain(); bus.gain.value = muted ? 0 : 0.9; bus.connect(lim);
      document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
    }
    if (ctx.state === 'suspended') ctx.resume();
    await decode(names);
  }
  const ok = () => ctx && !muted && ctx.state === 'running';
  function has(n) { return !!buf[n]; }
  function out(p) {
    const g = ctx.createGain(); g.gain.value = p.v == null ? 1 : p.v;
    if (p.pan && ctx.createStereoPanner) { const s = ctx.createStereoPanner(); s.pan.value = Math.max(-1, Math.min(1, p.pan)); g.connect(s); s.connect(bus); } else g.connect(bus);
    return g;
  }
  function play(n, p) {
    if (!ok() || !buf[n]) return false;
    p = p || {};
    const s = ctx.createBufferSource(); s.buffer = buf[n]; s.playbackRate.value = p.r || 1; s.connect(out(p)); s.start(ctx.currentTime + (p.at || 0));
    return true;
  }
  // 이어 도는 소리 — 한 벌이 끝나기 XF초 전에 다음 벌을 겹쳐 시작한다(mp3 앞뒤 빈틈이 있어 그냥 돌리면 끊긴다)
  function spin(n) {
    const L = loops[n]; if (!L || !L.on || !ctx) return;
    if (ctx.state !== 'running') { L.timer = setTimeout(() => spin(n), 500); return; }
    const b = buf[n], t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), rate = LIST[n].rate || 1, d = b.duration / rate, XF = LIST[n].xf || XF0;   // rate: 느리게 돌리기(새소리)
    s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + XF); g.gain.setValueAtTime(1, t + d - XF); g.gain.linearRampToValueAtTime(0.0001, t + d);
    s.connect(g); g.connect(L.g); s.start(t); s.stop(t + d + 0.05);
    L.timer = setTimeout(() => spin(n), (d - XF) * 1000);
  }
  function hold(n, v) {
    if (!ctx || !buf[n]) return;
    let L = loops[n];
    if (!L) { L = loops[n] = { g: ctx.createGain(), on: false, v: 0, timer: 0 }; L.g.gain.value = 0; L.g.connect(bus); }
    v = v || 0; if (v === L.v) return; L.v = v;
    L.g.gain.setTargetAtTime(v, ctx.currentTime, v > 0 ? 0.12 : 0.25);
    if (v > 0 && !L.on) { L.on = true; clearTimeout(L.off); spin(n); }
    if (v === 0 && L.on) { clearTimeout(L.off); L.off = setTimeout(() => { if (L.v === 0) { L.on = false; clearTimeout(L.timer); } }, 1500); }
  }
  function mute(v) {
    if (v != null) { muted = !!v; try { localStorage.setItem('walson_plaza_mute', muted ? '1' : '0'); } catch (e) { /* 못 적어도 이번엔 바뀜 */ } if (bus) bus.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.02); }
    return muted;
  }

  window.DogSound = { list: LIST, load, unlock, play, hold, has, mute };
})();
