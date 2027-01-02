// 첫 환영 장면과 이사 상자 창이 겹치지 않는지 — NODE_PATH=$(npm root -g) node _dev/movein-tour-test.js (약 40초)
//   ① 환영 도중 방 아래 [열기](0.3초·3초 뒤) ② 기다렸다가 카드의 [상자 열어 보기] — 어느 쪽이든 창은 하나, 상자 셋 뒤 '첫 산책 나가기' 카드가 한 번
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = 'http://localhost:' + srv.address().port, b = await chromium.launch(); let bad = 0;
  async function one(name, wait) {
    const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, defaultBrowserType: undefined }), errs = [], say = [];
    await c.route('**/*', r => r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await c.addInitScript(() => { if (!localStorage.getItem('petwalk_profile')) localStorage.setItem('petwalk_profile', JSON.stringify({ name: '보리', breed: '', starter: 2 })); });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    const n = s => p.locator(s).count(), ok = (v, t) => { if (!v) say.push(t); };
    try {
      await p.goto(base + '/azit.html?tour=1', { waitUntil: 'domcontentloaded' });
      if (wait == null) await p.getByText('상자 열어 보기').click({ timeout: 30000 });
      else { await p.locator('#wl-open:visible').waitFor({ timeout: 20000 }); await p.waitForTimeout(wait); ok(!await n('.tr-endbg'), '누르기 전에 카드가 이미 뜸'); await p.locator('#wl-open').click({ timeout: 4000 }); }
      await p.locator('.mi-back').waitFor({ timeout: 4000 });
      for (let i = 0; i < 24; i++) { if (await n('.tr-endbg')) { ok(false, '고르는 창 위에 카드가 겹침(' + i * .5 + '초 뒤)'); break; } await p.waitForTimeout(500); }
      ok(!await n('.tr-skip') , '[건너뛰기]가 남음');
      if (!say.length) {
        for (let i = 1; i <= 3; i++) { await p.getByText('이사 상자 ' + i + ' / 3').waitFor({ timeout: 4000 }); await p.waitForTimeout(400); await p.locator('.mi-card').first().click(); }
        await p.getByText('첫 산책 나가기').waitFor({ timeout: 20000 }); ok(await n('.tr-endbg') === 1 && !await n('.mi-back'), '끝 카드가 하나가 아님');
        await p.getByText('다음 산책 때').click(); await p.waitForTimeout(4000); ok(!await n('.tr-endbg'), '끝 카드가 다시 뜸');
      }
    } catch (e) { say.push(String(e.message).split('\n')[0]); }
    if (errs.length) say.push('오류 ' + errs.join(' | '));
    if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, name + '.png') }).catch(() => {});
    if (say.length) bad++; console.log((say.length ? '실패 ' : '통과 ') + name + (say.length ? ' — ' + say.join(' · ') : '')); await c.close();
  }
  await Promise.all([one('바로 누름', 300), one('환영 도중 누름', 3000), one('카드로 엶', null)]);
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
