// 영업 카드 뽑기: 시안 보드 PNG, 인쇄소용 앞·뒤 PDF(재단 여유 1.5mm)·600dpi PNG → out/(커밋 안 함)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, OUT = path.join(DIR, 'out');
fs.mkdirSync(OUT, { recursive: true });
const dog = process.argv[2] || 'maltese';
const URL = 'file://' + path.join(DIR, 'card.html');
(async () => {
  const launch = {};
  if (process.env.HTTPS_PROXY) launch.proxy = { server: process.env.HTTPS_PROXY };
  const browser = await chromium.launch(launch);
  async function open(hash, dpr) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 700 }, deviceScaleFactor: dpr });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(URL + '#' + hash + '&dog=' + dog, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const ok = await page.evaluate(() => document.fonts.check('10px "Black Han Sans"') && document.fonts.check('900 10px "Noto Sans KR"'));
    if (!ok || errs.length) console.log('글꼴/오류 확인', hash, ok, errs);
    return { ctx, page };
  }
  let { ctx, page } = await open('board', 2);
  await page.locator('.board').screenshot({ path: path.join(OUT, 'card-board-' + dog + '.png') });
  await ctx.close();
  for (const k of ['front', 'back']) {
    ({ ctx, page } = await open(k, 600 / 96));
    await page.pdf({ path: path.join(OUT, 'card-' + k + '-' + dog + '-print.pdf'), width: '93mm', height: '53mm', printBackground: true, pageRanges: '1' });
    await page.locator('.side').screenshot({ path: path.join(OUT, 'card-' + k + '-' + dog + '-600dpi.png') });
    await ctx.close();
  }
  await browser.close();
  console.log(fs.readdirSync(OUT).join('\n'));
})().catch((e) => { console.error(e); process.exit(1); });
