// 캐러셀 굽기: 저장소 맨 위에서 python3 -m http.server 8765 를 켜 둔 채
//   node _print/insta-walkgo/render.js 
// → _print/insta-walkgo/out/1~8.png (1080×1350).
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 1400 } });
  await p.goto('http://localhost:8765/_print/insta-walkgo/carousel.html');
  await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
  await p.evaluate(() => document.fonts.ready);
  const out = path.join(__dirname, 'out');
  require('fs').mkdirSync(out, { recursive: true });
  for (const s of await p.$$('section')) {
    const n = await s.getAttribute('data-n');
    await s.screenshot({ path: path.join(out, n + '.png') });
  }
  await b.close();
  console.log('done', out);
})();
