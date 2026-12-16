// 공유 링크 미리보기 그림 — 견종마다 으르렁 판(12/16 가르시아 "공유 이미지 다양화 · 으르렁거리는 거 넣어").
// 저장소 맨 위에서 정적 서버(python3 -m http.server 8765)를 띄우고: node _dev/share-og.mjs → og/grr·og/star/<견종>.png(1600×800 — 으르렁은 python으로 128색 png, 별 판은 jpg 품질 86)
// 그다음 python3 _dev/share-pages.py 가 s/ 아래 공유 주소 페이지를 만든다. 그림을 바꾸면 share-pages.py의 V를 올린다.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
const dogs = fs.readdirSync('icons/soft').filter(d => !/^balloon/.test(d) && fs.existsSync(`icons/soft/${d}/pose9/growl.webp`));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 800 } });
// 별 카드 판(12/16 "별 카드 공유에도 미리보기") — og-star.html → og/star/<견종>.png. node _dev/share-og.mjs star 면 별 판만, grr 면 으르렁만
const only = process.argv[2] || '';
for (const [kind, page] of [['grr', 'og.html'], ['star', 'og-star.html']]) {
  if (only && only !== kind) continue;
  fs.mkdirSync(`og/${kind}`, { recursive: true });
  for (const d of dogs) {
    await p.goto(`http://localhost:8765/_print/logo/${page}?dog=${d}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => { const i = document.getElementById('face'); return i.complete && i.naturalWidth > 0; });
    await p.screenshot({ path: `og/${kind}/${d}.png` });   // 별 판은 python으로 jpg(품질 86)로 바꾸고 png를 지운다
    console.log(kind, d);
  }
}
await b.close();
