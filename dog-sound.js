/* 강아지 소리(2026-12-29) — 전역 window.DogSound.
   가르시아가 구해 온 진짜 강아지 소리(Pixabay)를 상황별로 잘라 둔 것 — sounds/dog/*.mp3. 자른 자리와 원본 이름은 _dev/dog-sound-cut.py.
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
    day:    { say: '낮의 둘레 소리 — 바람결과 새(파일 없이 만든 임시 · 진짜 녹음을 받으면 바꾼다)', loop: true, syn: true },
    night:  { say: '밤의 둘레 소리 — 풀벌레(파일 없이 만든 임시)', loop: true, syn: true },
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
  const AC = window.AudioContext || window.webkitAudioContext, XF = 0.4;   // XF: 이어 돌 때 앞뒤를 겹치는 길이(초)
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
      if (LIST[n].syn) { buf[n] = ({ rain: rainBuf, whistle: whistleBuf, day: dayBuf, night: nightBuf })[n](); return; }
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
  function air(d, amp) {   // 아주 여린 바람결 — 가운데 높이만 남긴 잡음이 천천히 세졌다 약해진다(한 벌 안에서 세 번 — 돌려도 이어진다)
    let a = 0, b = 0, s = 2468;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; const w = s / 4294967296 * 2 - 1; a += (w - a) * 0.12; b += (w - b) * 0.025; d[i] += (a - b) * amp * (0.62 + 0.38 * Math.sin(2 * Math.PI * 3 * i / d.length)); }
  }
  function dayBuf() {   // 낮 — 바람결 위에 새 몇 마리가 드문드문(16초, 앞뒤를 겹쳐 돌린다). 받은 녹음이 없어 만든 임시
    const sr = ctx.sampleRate, b = ctx.createBuffer(1, sr * 16, sr), d = b.getChannelData(0);
    let s = 97531; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    air(d, 0.07);
    for (let k = 0, at = 0.7; at < 15; k++) {   // 한 마디 = 짧은 소리 둘~다섯
      const kind = r() < 0.5, notes = 2 + Math.floor(r() * 4), f0 = kind ? 2500 + r() * 900 : 3400 + r() * 1300, amp = 0.05 + r() * 0.09;
      let u = at;
      for (let j = 0; j < notes; j++) {
        const len = kind ? 0.09 + r() * 0.06 : 0.05 + r() * 0.04, fa = f0 * (1 + (r() - 0.5) * 0.18), fb = fa * (kind ? 0.72 + r() * 0.1 : 1.18 + r() * 0.2), i0 = Math.floor(u * sr), n = Math.floor(len * sr);
        let ph = 0;
        for (let i = 0; i < n && i0 + i < d.length; i++) { const x = i / n, f = fa + (fb - fa) * x * x + (kind ? 0 : Math.sin(x * 38) * 160); ph += 2 * Math.PI * f / sr; d[i0 + i] += Math.sin(ph) * Math.sin(Math.PI * x) ** 2 * amp; }
        u += len + 0.03 + r() * 0.07;
      }
      at = u + 0.5 + r() * 1.7;
    }
    return b;
  }
  function nightBuf() {   // 밤 — 풀벌레 둘이 서로 다른 박자로(12초). 받은 녹음이 없어 만든 임시
    const sr = ctx.sampleRate, b = ctx.createBuffer(1, sr * 12, sr), d = b.getChannelData(0);
    air(d, 0.05);
    [[4300, 0.62, 0.05, 0], [4850, 0.83, 0.032, 0.31]].forEach(([f, per, amp, off]) => {
      for (let at = off; at < 11.9; at += per) for (let j = 0; j < 3; j++) {   // 찌-찌-찌 세 번
        const i0 = Math.floor((at + j * 0.042) * sr), n = Math.floor(0.026 * sr);
        for (let i = 0; i < n && i0 + i < d.length; i++) { const x = i / n; d[i0 + i] += Math.sin(2 * Math.PI * f * i / sr) * Math.sin(Math.PI * x) * amp; }
      }
    });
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
    const b = buf[n], t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), d = b.duration;
    s.buffer = b; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + XF); g.gain.setValueAtTime(1, t + d - XF); g.gain.linearRampToValueAtTime(0.0001, t + d);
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
