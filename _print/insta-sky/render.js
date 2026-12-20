// 캐러셀 굽기: 저장소 맨 위에서 python3 -m http.server 8765 를 켜 둔 채
//   node _print/insta-sky/render.js [sample]
// → _print/insta-sky/out/1~5.png (1080×1350). sample을 붙이면 화면 칸에 '견본 화면' 띠.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const sample = process.argv[2] === 'sample';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 1400 } });
  await p.goto('http://localhost:8765/_print/insta-sky/carousel.html' + (sample ? '?sample=1' : ''));
  await p.waitForFunction(() => [...document.querySelectorAll('[data-shot]')].every(e => e.dataset.ready));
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
