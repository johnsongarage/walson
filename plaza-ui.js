/* 왈왈광장 시안 껍데기(2026-12-25) — 영상/게임 갈아타기 · 소리 · 시작판/결과판 · 결과 카드 저장·공유 · 하루 넘겨 보기.
   화면마다 PlazaPage({ id, title, bg, bgs, props, dur, story(st), game(ui) })만 부른다.
   적는 것: 이 휴대폰 localStorage 'walson_plaza_sian' 하나(시안 기록 — 실제 앱 기록과 상관없음). 보내는 것 없음.
   ?shoot=1 = 영상 굽기(_dev/plaza-video.mjs)용 — 1080×1920, 단추 없음. */
(function () {
  'use strict';
  const P = window.Plaza, Q = new URLSearchParams(location.search), KEY = 'walson_plaza_sian';
  const TABS = [['snack', '부스럭'], ['ball', '던지는 척'], ['walk', '산…책!']];
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const box = { get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 못 적어도 진행 */ } } };
  // 오늘 = 날짜 번호(하루 넘겨 보기로 민 날 포함). 한국 날짜가 아니라 이 휴대폰 날짜
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5) + (box.get().shift || 0); };
  const dateText = (n) => { const d = new Date(n * 864e5); return (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일'; };
  // 사진으로 그린 우리 개(있으면) — 광장 26번째로 선다
  const myArt = () => { try { const a = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); return a && (a.hi || a.png) || null; } catch (e) { return null; } };

  window.PlazaPage = function (o) {
    const mk = (cv, x) => P.create(cv, Object.assign({ bg: o.bg, seed: o.seed || 7 }, x));

    // 이 화면이 쓰는 글자를 스크립트에서 긁어 글꼴 조각을 미리 받는다
    const glyphs = () => Promise.all(['plaza-' + o.id + '.js', 'plaza-engine.js', 'site-config.js'].map((f) => { const e = Array.from(document.scripts).find((x) => x.src.includes('/' + f)); return e ? fetch(e.src).then((r) => r.text()).then((t) => (f === 'site-config.js' ? t.slice(0, 6000) : t.replace(/\/\*[\s\S]*?\*\/|\/\/ .*/g, ''))).catch(() => '') : ''; })).then((a) => P.fonts(a.join('') + JSON.stringify(window.PLAZA_DATA.breeds).replace(/[^가-힣]/g, '')));

    // ── 영상 굽기 ──
    if (Q.get('shoot')) {
      const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100vw'; document.body.style.margin = 0; document.body.appendChild(cv);
      const st = mk(cv, { shoot: true }); st.fit(innerWidth, Math.round(innerWidth * 16 / 9), 1);
      let at = -1;
      window.PLAZA_SHOOT = {
        dur: o.dur, st,
        ready: Promise.all([st.load(P.order.concat('sketch'), o.bgs || [o.bg], Object.keys(P.P)), glyphs()]).then(() => { o.story(st); st.step(1 / 60); }),
        frame(n, want) { while (at < n) { if (at >= 0) st.step(1 / 30); at++; } if (!want) return null; st.draw(); return cv.toDataURL('image/jpeg', 0.94); },
        async mix(fx) { const u = await PlazaSound.mixdown(st.log, o.dur, { fx }); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
      };
      return;
    }

    // ── 화면 ──
    const app = el(`<div class="app"><header class="bar">
      <nav class="seg" aria-label="시안">${TABS.map((t, i) => `<a href="plaza-${t[0]}-sian.html" ${t[0] === o.id ? 'aria-current="page"' : ''} aria-label="${i + 1}안 ${t[1]}">${i + 1}안</a>`).join('')}</nav><span class="sp"></span>
      <div class="seg" role="group" aria-label="보기"><button type="button" data-m="video">영상</button><button type="button" data-m="game">게임</button></div>
      <button type="button" class="snd" aria-label="소리"></button></header>
      <main class="stage"><canvas></canvas><div class="lay"></div></main></div>`);
    document.body.appendChild(app);
    const stage = app.querySelector('.stage'), cv = app.querySelector('canvas'), lay = app.querySelector('.lay'), snd = app.querySelector('.snd');
    let st = null, mode = '', raf = 0, last = 0, seq = 0, paused = false, cap = 2, gap = 0.016, seen = 0;
    const icon = () => { const m = PlazaSound.mute(); snd.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/>' + (m ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>') + '</svg>'; snd.setAttribute('aria-pressed', String(!m)); snd.setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기'); };
    snd.onclick = () => { PlazaSound.mute(!PlazaSound.mute()); PlazaSound.unlock(); icon(); }; icon();

    function fit() {
      if (!st) return;
      const r = stage.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, cap);
      let w = r.width, h = r.height;
      if (mode === 'video') { const s = Math.min(w / 9, h / 16); w = s * 9; h = s * 16; }
      cv.style.width = w + 'px'; cv.style.height = h + 'px'; st.fit(w, h, dpr);
    }
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (ts - last) / 1000); if (dt < 1 / 70) return;   // 120Hz 화면에서도 60장까지만
      last = ts; if (!st || paused) return;
      // 느린 휴대폰이면 선명도를 한 칸씩(두 번까지) 낮춰 끊김을 줄인다 — 한 장에 34밀리초 넘게 걸리는 때가 이어지면
      if (st.t > 0.8) { gap += (dt - gap) * 0.06; if (++seen > 36 && gap > 0.034 && cap > 1.1) { cap = cap > 1.5 ? 1.5 : 1.1; seen = 0; fit(); } }
      if (!st.hold) st.step(dt); st.draw(); if (st.endAt && st.t > st.endAt) { const f = st.onEnd; st.endAt = 0; f && f(); }
    }
    const ui = {
      P, box, today, dateText, myArt, el, esc, lay, stage,
      get st() { return st; },
      fresh(x) { st = mk(cv, x); fit(); return st; },
      clear() { lay.innerHTML = ''; },
      add(h) { const e = typeof h === 'string' ? el(h) : h; lay.appendChild(e); return e; },
      hud(h) { let e = lay.querySelector('.hud'); if (!e) e = ui.add('<div class="hud"></div>'); if (e._h !== h) { e._h = h; e.innerHTML = h; } return e; },
      sheet(h) { lay.querySelectorAll('.sheet').forEach((x) => x.remove()); return ui.add('<section class="sheet" role="dialog" aria-live="polite">' + h + '</section>'); },
      // 그림을 받는 동안 — 0.4초 넘게 걸릴 때만 보인다. 돌려주는 함수를 부르면 치운다
      wait() { let e = null; const t = setTimeout(() => { e = ui.add('<p class="wait" role="status">강아지들 오는 중이에요</p>'); }, 400); return () => { clearTimeout(t); if (e) e.remove(); }; },
      // 결과판 아래 줄 — 한 번 더 · 카드 저장 · 공유 · 우리 개. 시안용 [하루 넘겨 보기]는 판 밖 오른쪽 위
      foot: (again) => `<div class="acts"><button type="button" class="big" data-a="again">${again || '한 번 더'}</button><button type="button" class="sm" data-a="card">카드 저장</button><button type="button" class="sm" data-a="share">공유</button></div>
        <a class="link" href="welcome.html?from=plaza-${o.id}">${myArt() ? '산책하러 가기' : '우리 개도 광장에 세우기'}</a>`,
      wire(s, card, name) {
        const mock = ui.add('<button type="button" class="mock">시안용 · 하루 넘겨 보기</button>'); s.style.maxHeight = 'calc(100% - 72px)';   // 작은 휴대폰에서 판이 이 단추를 덮지 않게
        mock.onclick = () => { const v = box.get(); v.shift = (v.shift || 0) + 1; box.set(v); go('game'); };
        s.addEventListener('click', (e) => {
          const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
          if (a === 'again') { ui.again = true; go('game'); }
          if (a === 'card') WalsonSave.save(card(), name + '.png');
          if (a === 'share') WalsonSave.share(card(), name + '.png', ((window.WALSON_CONFIG || {}).appUrl || 'https://walson.co.kr'));
        });
      },
      // 화면 누르기 — 판(시작·결과) 위가 아니면 어디든. on(true|false)
      hold(on) { ui._hold = on; },
      // 끌기 — fn(종류, 무대 좌표) 종류: down · move · up
      drag(fn) { ui._drag = fn; },
      pt(e) { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return { x: ((e.clientX - r.left) * k - st.view.ox) / st.view.s, y: ((e.clientY - r.top) * k - st.view.oy) / st.view.s }; },
      // 강아지 얼굴 작은 그림(정면)
      face(id, px, cut) { const c = document.createElement('canvas'), i = P.img(P.breedSrc(id)), r = P.breeds[id].cuts[cut || 'sit']; c.width = c.height = px; const f = () => { const k = px / Math.max(r[2], r[3]); c.getContext('2d').drawImage(i, r[0], r[1], r[2], r[3], (px - r[2] * k) / 2, px - r[3] * k, r[2] * k, r[3] * k); }; if (i.rdy) f(); else i.ok.then(f); return c; },
      // 결과 카드 1080×1350 — draw(g)가 가운데를 그리고, 아래 띠에 WALSON 두 줄
      card(draw) {
        const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), B = (window.WALSON_CONFIG || {}).brand || { name: 'WALSON', tagline: '당신과 강아지의 유의미한 산책' };
        g.fillStyle = P.C.cream; g.fillRect(0, 0, 1080, 1350); draw(g, c);
        g.fillStyle = P.C.ink; g.fillRect(0, 1206, 1080, 144);
        P.text(g, B.name, 60, 1262, 50, { align: 'left', font: P.FT, w: 900, stroke: null, fill: P.C.yel }); P.text(g, B.tagline, 60, 1314, 31, { align: 'left', font: P.FT, w: 600, stroke: null, fill: '#f5ead6' });
        P.text(g, ((window.WALSON_CONFIG || {}).appUrl || 'https://walson.co.kr').replace(/^https?:\/\//, ''), 1020, 1280, 38, { align: 'right', font: P.FT, w: 800, stroke: null, fill: '#f5ead6' });
        return c;
      },
      go
    };

    let pid = null;
    const off = (e) => { if (pid === null || (e && e.pointerId !== undefined && e.pointerId !== pid)) return; pid = null; if (ui._hold) ui._hold(false); if (ui._drag) ui._drag('up', e && e.clientX !== undefined ? ui.pt(e) : null); };
    cv.addEventListener('pointerdown', (e) => { if (mode !== 'game' || pid !== null) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) { /* 못 잡아도 진행 */ } e.preventDefault(); if (ui._hold) ui._hold(true); if (ui._drag) ui._drag('down', ui.pt(e)); });
    cv.addEventListener('pointermove', (e) => { if (e.pointerId === pid && ui._drag) ui._drag('move', ui.pt(e)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => cv.addEventListener(n, off));
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => { if (mode === 'game' && ui.key && !e.repeat && !e.target.closest('button,a')) { if (e.code === 'Space') e.preventDefault(); ui.key(e.code); } if (e.code === 'Space' && mode === 'game' && ui._hold && !e.target.closest('button,a')) { e.preventDefault(); if (!e.repeat) ui._hold(true); } });
    addEventListener('keyup', (e) => { if (e.code === 'Space' && ui._hold) ui._hold(false); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { off(); PlazaSound.music(0); } last = performance.now(); });

    function playVideo(sound) {
      const my = ++seq; ui.clear(); PlazaSound.music(0); ui.fresh(); st.hush = !sound; const s = st, note = ui.wait(); s.hold = true;   // 그림이 다 와야 이야기 시계가 간다(느린 통신에서 앞 장면이 몰리지 않게)
      const b = ui.add('<button type="button" class="play">' + (sound ? '처음부터' : '소리 켜고 보기') + '</button>'); b.hidden = !!sound; b.onclick = () => { PlazaSound.unlock().then(() => { if (my === seq) playVideo(true); }); };
      s.load(P.order.concat('sketch'), o.bgs || [o.bg], o.props).then(() => { note(); PlazaSound.load(); if (s !== st) return; s.hold = false; o.story(s); s.endAt = o.dur; s.onEnd = () => { if (sound) { b.hidden = false; paused = true; PlazaSound.music(0); b.onclick = () => { paused = false; playVideo(true); }; } else playVideo(false); }; });
    }
    function go(m) {
      mode = m; seq++; paused = false; seen = 0; gap = 0.016; ui._hold = ui._drag = ui.key = null; PlazaSound.music(0); ui.clear(); stage.classList.toggle('is-video', m === 'video');
      app.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      history.replaceState(null, '', location.pathname + '?v=' + m + (Q.get('debug') ? '&debug=1' : ''));
      if (m === 'video') playVideo(false); else { ui.fresh(); const s = st, L = st.load(P.order.concat('sketch'), o.bgs || [o.bg], o.props), note = ui.wait(); o.game(ui); ui.again = false; const b = lay.querySelector('.sheet > .big'); let ok = false; L.then(() => { ok = true; note(); PlazaSound.load(); if (b) b.disabled = false; }); setTimeout(() => { if (!ok && s === st && b) b.disabled = true; }, 0); }
    }
    app.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { PlazaSound.unlock(); if (mode !== b.dataset.m) go(b.dataset.m); }; });
    addEventListener('resize', fit);
    if (Q.get('debug')) window.__plaza = { ui, get st() { return st; } };
    raf = requestAnimationFrame(loop); glyphs();
    go(Q.get('v') === 'game' ? 'game' : 'video');
  };
})();
