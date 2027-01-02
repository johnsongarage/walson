// 첫날 이사 상자 흐름 — NODE_PATH=$(npm root -g) node _dev/movein-tour-test.js (약 50초, SHOT=폴더면 화면도)
//   방 안의 상자를 누름 · 환영 도중 [열기] · 건너뛴 뒤 · 다시 고르기 · 고르다 닫고 다시 · 다시 연 사람(상자 둘 남음 — 예전 판) · 작은 화면 · 동작 줄이기
//   어느 쪽이든: 창은 늘 하나, 고른 소품 셋이 방에, 상자가 방에 안 남음, 끝나면 '첫 산책 나가기' 카드 한 번
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = 'http://localhost:' + srv.address().port, b = await chromium.launch(); let bad = 0;
  async function one(name, how, opt) {
    opt = opt || {};
    const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, defaultBrowserType: undefined, ...opt }), errs = [], say = [], t0 = Date.now(); let n = 0;
    await c.route('**/*', r => r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await c.addInitScript(() => { if (!localStorage.getItem('petwalk_profile')) localStorage.setItem('petwalk_profile', JSON.stringify({ name: '보리', breed: '', starter: 2 })); });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    const cnt = s => p.locator(s).count(), ok = (v, t) => { if (!v) say.push(t); }, shot = async () => { if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, name + String(n++).padStart(2, '0') + '.png') }).catch(() => {}); };
    const step = i => p.getByText('이사 상자 ' + i + ' / 3').waitFor({ timeout: 12000 }), pick = async k => { await p.waitForTimeout(450); await shot(); await p.locator('.mi-card').nth(k).click(); };
    const ids = []; const got = () => p.evaluate(() => JSON.parse(localStorage.getItem('petwalk_gift_v1') || '{"got":[]}').got);
    try {
      await p.goto(base + '/azit.html?tour=1', { waitUntil: 'domcontentloaded' });
      if (how === 'early') { await p.locator('#wl-open:visible').waitFor({ timeout: 20000 }); await p.waitForTimeout(2500); await p.evaluate(() => document.getElementById('wl-open').click()); }
      else if (how === 'skip') { await p.waitForTimeout(3500); await p.locator('.tr-skip').click(); await p.waitForTimeout(1500); await shot(); await p.locator('#mbbtn').click({ timeout: 5000 }); }
      else { if (how === 'box') { for (let i = 0; i < 4; i++) { await p.waitForTimeout(1700); await shot(); } } await p.locator('#mbtip:visible').waitFor({ timeout: 25000 }); say.ms = Date.now() - t0; ok(!await cnt('.tr-endbg'), '상자를 누르기 전에 카드가 뜸'); await p.waitForTimeout(500); await shot(); await p.locator('#mbbtn').click({ timeout: 4000 }); }
      if (how === 'reload') { await step(1); await pick(0); await step(2); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); ok(!await p.locator('#mbbtn:visible').count(), '다시 열었는데 상자 누르는 칸이 남음'); await p.locator('#wl-open').click({ timeout: 5000 }); await p.getByText('이사 상자 2 / 3').waitFor({ timeout: 5000 }); await pick(0); await p.waitForTimeout(500); await pick(0); await p.locator('.mi-back').waitFor({ state: 'detached', timeout: 6000 }); await p.waitForTimeout(3000); await shot(); ok((await got()).length === 3, '소품이 셋이 아님'); }
      else {
        for (let i = 1; i <= 3; i++) {
          await step(i); ok(!await cnt('.tr-endbg'), '고르는 창 위에 카드가 겹침');
          if (how === 'close' && i === 2) { await p.locator('.mi-x').click(); await p.waitForTimeout(1500); await shot(); await p.locator('#mbbtn').click({ timeout: 4000 }); await step(2); }
          await pick(how === 'again' ? 0 : i % 3);
          if (how === 'again') {   // 상자 셋 모두 — 앞에 고른 것이 방·받은 목록에서 사라지고 카드는 처음 셋 그대로
            const inRoom = () => p.evaluate(() => window.__azit.roomIds()), kept = () => p.evaluate(() => JSON.parse(localStorage.getItem('petwalk_azit_kept_v1') || '[]'));
            await p.waitForTimeout(700); const a = (await got()).slice(-1)[0]; await p.locator('#mbre').click({ timeout: 6000 }); await step(i); await p.waitForTimeout(300);
            ok(!(await got()).includes(a) && !(await kept()).includes(a) && !(await inRoom()).includes(a), i + '번 상자: 다시 고르기 뒤 앞 소품이 남음 ' + a); ok(await cnt('.mi-card') === 3, i + '번 상자: 다시 고를 카드가 셋이 아님');
            await pick(1); await p.waitForTimeout(900); const z = (await got()).slice(-1)[0], r = await inRoom(); ok(a !== z && r.includes(z) && !r.includes(a), i + '번 상자: 다시 고른 것이 방에 없음'); await shot();
          }
          if (how === 'box' || how === 'small') { await p.waitForTimeout(2600); await shot(); }
        }
        await p.getByText('첫 산책 나가기').waitFor({ timeout: 20000 }); await p.waitForTimeout(600); await shot();
        ok(await cnt('.tr-endbg') === 1 && !await cnt('.mi-back'), '끝 카드가 하나가 아님'); ok((await got()).length === 3, '소품이 셋이 아님: ' + await got());
        say.end = Date.now() - t0; await p.getByText('다음 산책 때').click(); await p.waitForTimeout(3000); ok(!await cnt('.tr-endbg'), '끝 카드가 다시 뜸');
        ok(!await p.evaluate(() => document.body.classList.contains('mb-play')) && !await p.locator('#mbbtn:visible, #mbtip:visible, #mbre:visible').count(), '상자 장면이 안 끝남'); await shot();
      }
    } catch (e) { say.push(String(e.message).split('\n')[0]); await shot(); }
    if (errs.length) say.push('오류 ' + errs.join(' | '));
    if (say.length) bad++; console.log((say.length ? '실패 ' : '통과 ') + name + (say.ms ? ' · 상자까지 ' + (say.ms / 1000).toFixed(1) + '초' : '') + (say.end ? ' · 끝 ' + (say.end / 1000).toFixed(1) + '초' : '') + (say.length ? ' — ' + say.join(' · ') : '')); await c.close();
  }
  const A = [['a상자', 'box'], ['b환영중', 'early'], ['c건너뜀', 'skip'], ['d다시고르기', 'again']], B = [['e닫기', 'close'], ['f다시열기', 'reload'], ['g작은화면', 'small', { viewport: { width: 320, height: 568 } }], ['h동작줄이기', 'calm', { reducedMotion: 'reduce' }]];
  const P = (process.env.PART || 'AB').split('').map(x => x === 'A' ? A : B);
  for (const L of P) await Promise.all(L.map(a => one(...a)));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
