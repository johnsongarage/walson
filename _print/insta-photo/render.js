// 저장소 맨 위에서 python3 -m http.server 8765 를 켜 둔 채: node _print/insta-photo/render.js [내보낼 폴더]
// → feed.png(1080×1350) · frames/0000.jpg…(1080×1920, 초당 30장 — ffmpeg로 mp4)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = process.argv[2] || path.join(__dirname, 'out'), FPS = 30, SEC = 6, W = 3;
(async () => {
  fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
  const b = await chromium.launch();
  const open = async (v, h) => {
    const p = await b.newPage({ viewport: { width: 1080, height: h } });
    await p.goto('http://localhost:8765/_print/insta-photo/promo.html?v=' + v);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
    if (!await p.evaluate(() => document.fonts.check("40px 'Black Han Sans'", '가'))) throw new Error('제목 글꼴을 못 받음');
    return p;
  };
  await (await open('feed', 1350)).screenshot({ path: path.join(out, 'feed.png') });
  await Promise.all([...Array(W).keys()].map(async w => {
    const p = await open('reel', 1920);
    for (let i = w; i < FPS * SEC; i += W) {
      await p.evaluate(t => seek(t), i / FPS);
      await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 });
    }
  }));
  await b.close();
})();
