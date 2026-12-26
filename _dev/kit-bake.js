// 모델하우스 방 바탕(벽·바닥) 미리 굽기 (2026-12-21 가르시아 "모델하우스 바탕 미리 굽기랑 쉬는 틈 나누기 진행해줘")
// 휴대폰이 집에 들어갈 때마다 벽 색·바닥 무늬를 칠하느라 1~2초 멈췄다 → 집마다 그 그림을 원본 배율(방 한 점 4.5픽셀)로 미리 구워 둔다.
//   python3 -m http.server 8765  (저장소 맨 위에서 띄워 두고)
//   node _dev/kit-bake.js
// → icons/soft/kit/bake/<번호>.webp + kit-bake-data.js. 모델하우스 구조·벽지·바닥을 고치거나(편집 화면 저장) 벽·바닥 조각(azit.html KIT_BASE_V)을 바꾸면 다시 돌린다.
//   다시 안 돌려도 고장 나진 않는다 — 번호가 안 맞는 집은 예전처럼 휴대폰이 만든다(느릴 뿐).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'icons/soft/kit/bake');
const BASE = process.env.BASE || 'http://localhost:8765/';
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 420, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + 'index.html');
  await p.evaluate(() => { localStorage.setItem('petwalk_profile', JSON.stringify({ name: '보리', breed: '비글' })); localStorage.setItem('walson_tour_v1', JSON.stringify({ s: 'done', t: Date.now() })); localStorage.setItem('walson_azit_seen', '1'); });
  await p.goto(BASE + 'azit.html?bake=0&small=0'); await p.waitForTimeout(6000);
  const n = await p.evaluate(() => window.WalsonAzit.SHOWROOMS.length);
  fs.mkdirSync(OUT, { recursive: true });
  const data = {}, keep = new Set();
  for (let k = 0; k < n; k++) {
    const sr = await p.evaluate(k => { const r = window.WalsonAzit.SHOWROOMS[k]; return r && { id: r.id, name: r.name }; }, k);
    await p.evaluate(v => window.__azit.goTo(v), -2 - k);
    for (let t = 0; t < 80; t++) { await p.waitForTimeout(150); const i = await p.evaluate(() => window.__azit.kitInfo()); if (!i.busy && !i.pend && !i.job && t > 10) break; }
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => window.__azit.bake());
    if (!r || r.view !== -2 - k) { console.log('건너뜀', k, sr && sr.name); continue; }
    const buf = Buffer.from(r.url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, r.h + '.webp'), buf); keep.add(r.h + '.webp');
    data[r.h] = crypto.createHash('md5').update(buf).digest('hex').slice(0, 6);
    console.log('구움', sr && sr.name, r.h, r.w + 'x' + r.hh, Math.round(buf.length / 1024) + 'KB');
  }
  fs.readdirSync(OUT).forEach(f => { if (!keep.has(f)) fs.unlinkSync(path.join(OUT, f)); });
  fs.writeFileSync(path.join(ROOT, 'kit-bake-data.js'), '// 모델하우스 방 바탕(벽·바닥) 미리 구운 그림 목록 — node _dev/kit-bake.js가 만듦(손으로 고치지 않음). { 번호: 판 }\nwindow.WALSON_KIT_BAKE = ' + JSON.stringify(data) + ';\n');
  console.log('errs', errs.slice(0, 3));
  await b.close();
})();
