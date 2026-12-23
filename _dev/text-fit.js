// 글씨 점검 자(2026-12-23 가르시아 "글씨가 화면을 벗어나거나 작아서 안 보인다거나 줄바꿈이 어색하다거나 깨진다거나 하는 부분을 점검해줘").
// 앱 화면을 휴대폰 크기로 띄워 ① 화면 밖·잘린 글씨 ② 12px 아래 작은 글씨 ③ 낱말 중간 줄바꿈·끝줄 외톨이(2자 이하)·두 줄이 된 짧은 버튼
// ④ 깨진 글자(undefined·NaN·□)를 찾는다. 찾은 것이 다 잘못은 아니다 — 캡처를 보고 고른다. 캔버스에 그린 글씨는 못 잰다(캡처로 본다).
//
//   node _dev/text-fit.js [--w 360] [--font s|m|l] [--name 강아지이름] [--min 12] [--shots 폴더] [--pretendard 폴더] [화면 …]
//
// --pretendard: npm pretendard@1.3.9를 푼 폴더 — 주면 진짜 글꼴로 줄바꿈을 잰다(없으면 기기 기본 글꼴이라 줄바꿈이 다름).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const av = process.argv.slice(2), opt = {}, only = [];
for (let i = 0; i < av.length; i++) { if (av[i].startsWith('--')) opt[av[i].slice(2)] = av[++i]; else only.push(av[i]); }
const W = +(opt.w || 360), H = W < 350 ? 640 : W < 380 ? 740 : 844;
const click = (sel) => async (p) => { await p.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('못 찾음 ' + s); e.click(); }, sel); await p.waitForTimeout(900); };
const all = (...f) => async (p) => { for (const x of f) await x(p); };
// [이름, 주소, 연 뒤 할 일] — 샘플 기록을 담되 샘플 띠는 끈 상태(실제 사용자처럼)로 본다. '샘플띠'만 켠 상태
const PAGES = [
  ['산책', 'index.html'], ['산책-톱니', 'index.html', click('#set-btn')], ['산책-서랍', 'index.html', click('.wsh-dr-h, .wsh-dr button')],
  ['동네', 'town.html'], ['동네-톱니', 'town.html', click('#set-btn')], ['산책중', 'go.html'], ['길기록', 'walk.html'], ['산책끝', 'walk-end.html'],
  ['기록', 'walk-history.html'], ['아지트', 'azit.html'], ['워킹패스', 'my-card.html'], ['하늘', 'sky.html'], ['첫별', 'first-star.html?again=1&replay=1'],
  ['만난친구', 'dex.html'], ['내QR', 'dex.html?show=me'], ['친구', 'friends.html'], ['프로필', 'profile.html'], ['시작', 'start.html'], ['환영', 'welcome.html'],
  ['보상', 'rewards.html'], ['새소식', 'news.html'], ['알림', 'message.html'], ['위치안내', 'location-guide.html'], ['소개', 'about.html'], ['개인정보', 'privacy.html'], ['약관', 'terms.html'],
  ['서랍', 'drawer.html'], ['지킴이', 'guardians.html'], ['키링', 'keyring.html'], ['유형', 'walk-type.html'], ['효도', 'hyodo.html'], ['응가', 'poop-toon.html'],
  ['영화', 'film.html'], ['자랑', 'show.html'], ['역할사진', 'role-photo.html'], ['멍카페', 'azit.html?shop=cafe'], ['멍카페러시', 'cafe-rush.html'], ['방문', 'visit.html'], ['동반준비', 'pet-ready.html'], ['모델하우스', 'house/'], ['샘플띠', 'rewards.html', async (p) => { await p.evaluate(() => localStorage.setItem('petwalk_sample_mode', '1')); await p.goto(p.url().replace(/[^/]*$/, 'my-card.html')); await p.waitForTimeout(1500); }],
  ['산책적기', 'index.html', click('#after-btn')], ['산책-한달카드', 'index.html', click('#month-card')], ['산책-홈화면', 'index.html', async (p) => { await p.evaluate(() => window.WalsonInstall && WalsonInstall.open()); await p.waitForTimeout(800); }],
  ['산책중-시작', 'go.html', all(click('#start-btn'), (p) => p.waitForTimeout(2500))], ['산책중-메뉴', 'go.html', all(click('#start-btn'), (p) => p.waitForTimeout(2500), click('#menu-btn'))], ['산책중-끝내기', 'go.html', all(click('#start-btn'), (p) => p.waitForTimeout(2500), click('#end-btn'))],
  ['산책끝-자세히', 'walk-end.html', async (p) => { await p.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find((e) => /자세히 적기/.test(e.textContent)); b && b.click(); }); await p.waitForTimeout(1200); }],
  ['동네-메모', 'town.html', async (p) => { await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === '메모'); b && b.click(); }); await p.waitForTimeout(500); }], ['동네-찾기', 'town.html', all(click('#find-btn'), async (p) => { await p.fill('#find-q', '바람 부는 언덕 산책길'); await p.waitForTimeout(400); })],
  ['아지트-톱니', 'azit.html', click('#azset-btn')], ['아지트-꾸미기', 'azit.html', click('#addbtn')], ['아지트-소품', 'azit.html', all(click('#addbtn'), click('#toc-item-btn'))], ['아지트-더보기', 'azit.html', click('#vtbtn')], ['아지트-사진', 'azit.html', click('#vt-shot')], ['아지트-첫만남', 'azit.html?first=1'],
  ['하늘-판', 'sky.html', click('#grab')], ['하늘-보내기', 'sky.html', click('#share')], ['하늘-별', 'sky.html?new=1', (p) => p.waitForTimeout(3000)], ['QR-앱없는분', 'dex.html?show=me', click('#nonuser-btn')], ['유형-질문', 'walk-type.html', async (p) => { await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /시작하기/.test(e.textContent)).click()); await p.waitForTimeout(600); }],
];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const serve = () => new Promise((ok) => { const s = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok(s)); });

function audit(MIN) {
  const out = [], vw = document.documentElement.clientWidth;
  const seen = (el) => { if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) { if (+getComputedStyle(e).opacity < 0.05) return false; if (e.tagName === 'DETAILS' && !e.open) { const m = e.querySelector(':scope>summary'); if (!(m && m.contains(el))) return false; } } return true; };
  const nm = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '')) ;
  const where = (e) => { const p = []; for (let x = e; x && x !== document.body && p.length < 3; x = x.parentElement) { p.unshift(nm(x)); if (x.id) break; } return p.join(' > '); };
  const blocks = new Map(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) {
    const t = n.nodeValue; if (!t.trim()) continue; const el = n.parentElement;
    if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|OPTION)$/.test(el.tagName) || !seen(el)) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const cs = getComputedStyle(el); if (cs.clipPath === 'inset(50%)' || (el.clientWidth === 1 && el.clientHeight === 1)) continue;
    const add = (k, x) => out.push({ k, t: t.trim().replace(/\s+/g, ' ').slice(0, 60), w: where(el), x });
    // 배율(글자 크기 설정 zoom·transform)까지 넣은 보이는 크기
    const fs0 = parseFloat(cs.fontSize), scale = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1, px = fs0 * (scale || 1) * (el.currentCSSZoom && Math.abs(scale - 1) < .01 ? el.currentCSSZoom : 1);
    if (px < MIN - 0.1) add('작음', px.toFixed(1) + 'px');
    if (/undefined|NaN|\[object|\uFFFD|null/.test(t)) add('깨짐', '');
    let cx = 0; for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const c = getComputedStyle(e); if (/(auto|scroll)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1 && e !== document.body) { cx = 2; break; }
      if (e !== document.body && /(hidden|clip)/.test(c.overflowX + c.overflowY)) { const q = e.getBoundingClientRect(); if (b.right > q.right + 1.5 || b.left < q.left - 1.5) { add('잘림', nm(e) + ' 가로 ' + Math.round(Math.max(b.right - q.right, q.left - b.left)) + 'px'); cx = 1; break; }
        if (/(hidden|clip)/.test(c.overflowY) && (b.bottom > q.bottom + 4 || b.top < q.top - 4) && b.top < q.bottom && b.bottom > q.top) { add('잘림', nm(e) + ' 세로'); cx = 1; break; } }
      if (c.position === 'fixed') break; }
    if (!cx && (b.right > vw + 1.5 || b.left < -1.5) && b.right > 0 && b.left < vw) add('화면밖', '왼 ' + Math.round(b.left) + ' 오른 ' + Math.round(b.right) + '/' + vw);
    let blk = el; while (blk !== document.body && /^inline$|contents/.test(getComputedStyle(blk).display)) blk = blk.parentElement;
    if (!blocks.has(blk)) blocks.set(blk, []); blocks.get(blk).push(n);
  }
  blocks.forEach((ns, blk) => {   // 줄마다 글자를 모아 본다
    const lines = []; let cur = null, prev = null, mid = '';
    ns.forEach((nd) => { const s = nd.nodeValue; if (s.length > 1500) return; for (let i = 0; i < s.length; i++) { const r = document.createRange(); r.setStart(nd, i); r.setEnd(nd, i + 1); const b = r.getClientRects()[0]; const sp = /\s/.test(s[i]);
      if (!b || !b.width) { if (sp) prev = ' '; continue; }
      if (!cur || b.top > cur.bot - 2) { if (cur && !sp && prev && !/\s/.test(prev) && /[가-힣A-Za-z0-9]/.test(prev) && /[가-힣A-Za-z0-9]/.test(s[i]) && nd === cur.nd) mid = prev + '/' + s[i]; cur = { t: '', bot: b.bottom, nd }; lines.push(cur); }
      cur.bot = Math.max(cur.bot, b.bottom); cur.nd = nd; cur.t += s[i]; prev = s[i]; } });
    if (lines.length < 2) return; const L = lines.map((l) => l.t.trim()).filter(Boolean), last = L[L.length - 1] || '', txt = L.join(' / ').slice(0, 110), w = where(blk);
    if (mid) out.push({ k: '낱말꺾임', t: txt, w, x: mid });
    if (L.length > 1 && last.replace(/[\s.,!?]/g, '').length <= 2 && !blk.querySelector('br')) out.push({ k: '외톨이', t: txt, w, x: last });
    const btn = blk.closest('button,a,[role=button],summary,h1,h2,th'); if (btn && L.length > 1 && L.join('').length <= 16 && !blk.querySelector('br')) out.push({ k: '버튼두줄', t: txt, w, x: '' });
  });
  if (document.documentElement.scrollWidth > vw + 1) out.push({ k: '가로밀림', t: '', w: 'html', x: document.documentElement.scrollWidth + '/' + vw });
  const u = new Map(); out.forEach((o) => { const k = o.k + o.w + (o.k === '작음' ? o.x : o.t); if (!u.has(k)) u.set(k, o); else u.get(k).n = (u.get(k).n || 1) + 1; }); return [...u.values()];
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/', browser = await chromium.launch();
  const list = PAGES.filter((p) => !only.length || only.includes(p[0])), res = [];
  if (opt.shots) fs.mkdirSync(opt.shots, { recursive: true });
  const mk = async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: 'ko-KR', timezoneId: 'Asia/Seoul', isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Mobile Safari/537.36' });
    await ctx.addInitScript((f) => { try { sessionStorage.setItem('walson_splash_shown', '1'); localStorage.setItem('walson_track_consent', 'no'); localStorage.setItem('walson_font', f); } catch (e) { /* 그대로 */ } }, opt.font || 'm');
    await ctx.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(base) || /^(data|blob):/.test(u)) return r.continue();
      const m = opt.pretendard && u.match(/pretendard@v?1\.3\.9\/(.+?)(\?|$)/), f = m && path.join(opt.pretendard, m[1]); return f && fs.existsSync(f) ? r.fulfill({ path: f, contentType: TYPES[path.extname(f)], headers: { 'access-control-allow-origin': '*' } }) : r.abort(); });
    const p = await ctx.newPage(); p.on('dialog', (d) => d.dismiss().catch(() => {}));
    await p.goto(base + 'index.html?sample=on', { waitUntil: 'load' }); await p.waitForTimeout(2000);
    if (opt.name) await p.evaluate((n) => { const q = JSON.parse(localStorage.getItem('petwalk_profile') || '{}'); q.name = n; localStorage.setItem('petwalk_profile', JSON.stringify(q)); }, opt.name);
    await p.evaluate(() => { localStorage.removeItem('petwalk_sample_mode'); });
    p.snap = await p.evaluate(() => JSON.stringify(localStorage));
    return p; };
  await Promise.all([0, 1, 2, 3, 4].map(async () => { const p = await mk();
    while (list.length) { const [name, url, act] = list.shift(), errs = []; const h = (e) => errs.push(e.message); p.on('pageerror', h);
      let m = [], note = ''; try { await p.goto(base + 'manifest.json'); await p.evaluate((s) => { const o = JSON.parse(s); localStorage.clear(); Object.keys(o).forEach((k) => localStorage.setItem(k, o[k])); }, p.snap); await p.goto(base + url, { waitUntil: 'load', referer: base + 'town.html', timeout: 20000 }); await p.waitForTimeout(3000); if (act) await act(p); await p.evaluate(() => document.fonts.ready.then(() => 1)); m = await p.evaluate(audit, +(opt.min || 12)); } catch (e) { note = String(e).slice(0, 120); }
      if (opt.shots) await p.screenshot({ path: path.join(opt.shots, name + '.png'), fullPage: !/산책|동네|아지트|하늘|길기록|첫별|카페|톱니|샘플띠/.test(name) }).catch(() => {});
      p.off('pageerror', h); res.push({ name, url, at: p.url().replace(base, ''), m, note, errs }); } }));
  await browser.close(); srv.close();
  res.sort((a, b) => PAGES.findIndex((p) => p[0] === a.name) - PAGES.findIndex((p) => p[0] === b.name));
  res.forEach((r) => { console.log('\n■ ' + r.name + ' ' + r.url + (r.at !== r.url ? ' → ' + r.at : '') + (r.note ? ' !! ' + r.note : '') + (r.errs.length ? ' 오류 ' + r.errs[0].slice(0, 80) : ''));
    r.m.forEach((o) => console.log('  [' + o.k + '] ' + o.x + (o.n ? ' ×' + o.n : '') + ' | ' + o.t + ' | ' + o.w)); });
})();
