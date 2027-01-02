// 소품 한마디 — NODE_PATH=$(npm root -g) node _dev/item-talk-test.js (약 1분, SHOT=폴더면 화면도)
//   보통 소품은 눌러도 말 없이 몸짓 · 웃긴 소품은 세 번에 한 번 · 산책 묻기는 늘 · 새로 받은 소품은 처음 한 번 · 혼자 돌아다닐 때·모델하우스는 말 없음
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = 'http://localhost:' + srv.address().port, b = await chromium.launch(); let bad = 0;
  async function room(items, said) {
    const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, defaultBrowserType: undefined });
    await c.route('**/*', r => r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await c.addInitScript(([items, said]) => {
      if (localStorage.petwalk_profile) return;
      localStorage.petwalk_profile = JSON.stringify({ name: '보리', breed: '비글' }); localStorage.petwalk_gift_v1 = JSON.stringify({ got: items, used: [], bonus: [], dry: 0 });
      localStorage.walson_movein = JSON.stringify({ v: 1, box: [], todo: [], mv: [], done: {}, got: {}, end: 1 });
      if (said) localStorage.walson_item_said = JSON.stringify(said);
    }, [items, said]);
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e).slice(0, 160)));
    await p.goto(base + '/azit.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__azit && __azit.act && __azit.roomIds().length, null, { timeout: 20000 }); await p.waitForTimeout(6000);
    await p.evaluate(ids => __azit.place(ids), items); await p.waitForTimeout(900); return p;   // 넣어 둔 소품을 방에
  }
  async function tap(p, id, shot) {   // 눌러서 끝날 때까지 나온 말과 자세
    const says = [], cuts = []; if (!await p.evaluate(i => __azit.tapItem(i), id)) { ok(false, '방에 없음 ' + id); return { says, cuts }; }
    let on = false; for (let k = 0; k < 130; k++) { await p.waitForTimeout(100); const a = await p.evaluate(() => __azit.act()); if (on && (!a || a.id !== id)) break; if (!a || !a.on || a.id !== id) continue;
      if (!on && shot && process.env.SHOT) { await p.waitForTimeout(450); await p.screenshot({ path: path.join(process.env.SHOT, shot + '.png') }); } on = true; if (a.say && !says.includes(a.say)) says.push(a.say); if (a.cut && !cuts.includes(a.cut)) cuts.push(a.cut); }
    if (!on) ok(false, '놀지 못함 ' + id); return { says, cuts };
  }
  function ok(v, t) { if (!v) bad++; console.log((v ? '통과 ' : '실패 ') + t); }
  await Promise.all([
    (async () => { const p = await room(['plant', 'mirror_wall', 'leash_hook']);   // 이미 가진 소품
      const a = await tap(p, 'plant', 'plant'); ok(!a.says.length && a.cuts.includes('o_sniff'), '화분 — 말 없이 킁킁 ' + JSON.stringify(a));
      const c = await tap(p, 'start_clock', 'clock'); ok(!c.says.length && c.cuts.includes('o_happy'), '벽시계 — 말 없이 올려다봄 ' + JSON.stringify(c));
      ok(!p.errs.length, '오류 없음 ' + p.errs); })(),
    (async () => { const p = await room(['mirror_wall']); const n = []; for (let i = 0; i < 4; i++) n.push((await tap(p, 'mirror_wall', i ? '' : 'mirror')).says.length); ok(n.join() === '1,0,0,1', '거울 — 세 번에 한 번, 한마디만 ' + n); ok(!p.errs.length, '오류 없음 ' + p.errs); })(),
    (async () => { const p = await room(['leash_hook', 'plant'], ['leash_hook']);   // plant는 새로 받은 것
      const x = await tap(p, 'plant'), y = await tap(p, 'plant'); ok(x.says.length === 1 && !y.says.length, '새 화분 — 처음 한 번만 ' + JSON.stringify([x.says, y.says]));
      for (let i = 0; i < 2; i++) { const w = await tap(p, 'leash_hook'); ok(w.says.length === 1, '리드줄 ' + (i + 1) + '번째 — 늘 말함 ' + w.says); await p.waitForTimeout(500); ok(await p.locator('#walkask:visible').count() === 1, '산책 묻기 뜸'); await p.locator('#wa-no').click({ timeout: 3000 }).catch(() => ok(false, '[다음에] 못 누름')); await p.waitForTimeout(2200); }
      ok(!p.errs.length, '오류 없음 ' + p.errs); })(),
    (async () => { const p = await room(['mirror_wall', 'plant', 'cushion_blue']), s = []; let n = 0; for (let i = 0; i < 5; i++) { if (!await p.evaluate(() => __azit.actNow())) break; for (let k = 0; k < 90; k++) { await p.waitForTimeout(100); const a = await p.evaluate(() => __azit.act()); if (a && a.on) { n++; await p.waitForTimeout(500); const v = (await p.evaluate(() => __azit.act())) || {}; if (v.say) s.push(v.id + ':' + v.say); break; } } }
      ok(n >= 4 && !s.length, '혼자 돌아다니기 ' + n + '번 — 말 없음 ' + s); ok(!p.errs.length, '오류 없음 ' + p.errs); })(),
    (async () => { const p = await room([]), says = []; await p.evaluate(() => __azit.house(1)); await p.evaluate(() => { const r = document.getElementById('react'); window.__says = []; new MutationObserver(() => { if (!r.hidden && r.textContent) __says.push(r.textContent); }).observe(r, { childList: true, attributes: true }); });
      await p.waitForTimeout(42000); says.push(...new Set(await p.evaluate(() => __says))); ok(says.length <= 3, '모델하우스 42초 — 인사 둘과 많아야 하나 더: ' + says.join(' / ')); ok(!p.errs.length, '오류 없음 ' + p.errs); })()
  ]);
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
