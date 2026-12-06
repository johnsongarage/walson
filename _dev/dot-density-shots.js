// 도트 해상도 비교 시안(dot-density-sian.html)에 쓸 방 사진 찍기 — 2026-12-06
// 앱 아지트 모델하우스를 휴대폰(가로 1082 기기 픽셀)으로 찍는다(방 넓이 비교). 강아지 점 그림을 바꿔 끼울 수도 있다:
//   now = 지금 그림 · px2 = Scale2x 한 번(점 2배) · px4 = Scale2x 두 번(점 4배 — 거의 매끈)
// 넓은 방 = 같은 기기 픽셀 폭에 화면 폭(CSS)만 넓혀(412 → 560) 방 한 점이 작게 보이는 것을 흉내 낸다.
// (점 그림을 바꿔 끼워 찍어 보니 휴대폰 화면에선 거의 같아서 시안엔 now만 — 강아지 비교는 _dev/dot-density-dogs.py)
// 파일은 서버 없이 route로 내준다. 쓰는 법(저장소 맨 위에서): node _dev/dot-density-shots.js && python3 _dev/dot-density-pack.py
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'sian-ref/dot-density/shots');
const TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', png: 'image/png', webp: 'image/webp', json: 'application/json', woff2: 'font/woff2', svg: 'image/svg+xml', jpg: 'image/jpeg' };
const PX_W = 1082;   // 기기 픽셀 폭(412 × 2.625)

async function shot(browser, variant, cssW, room, out, mode) {
  const land = mode === 'full';
  const p = await browser.newPage({ viewport: land ? { width: 915, height: 412 } : { width: cssW, height: 900 }, deviceScaleFactor: land ? 2.625 : PX_W / cssW, isMobile: true, hasTouch: true });
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'walson.test') return r.abort();
    let rel = decodeURIComponent(u.pathname);
    const m = /^\/icons\/dot-dogs\/px\/(.+\.png)$/.exec(rel);
    if (m && variant !== 'now') rel = '/sian-ref/dot-density/' + variant + '/' + m[1];
    const f = path.join(ROOT, rel);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: TYPES[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.goto('http://walson.test/azit.html#show' + (room > 1 ? '=' + room : ''));
  await p.waitForTimeout(5000);
  if (mode === 'zoom') { await p.click('#vtbtn'); await p.waitForTimeout(300); await p.click('#vt-in'); await p.waitForTimeout(300); await p.click('#vt-in'); await p.waitForTimeout(1500); }
  if (land) { await p.click('#fullbtn'); await p.waitForTimeout(2000); await p.screenshot({ path: out }); }
  else await p.locator('#stage').screenshot({ path: out });
  await p.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  // 모드: 412 = 휴대폰 기본 · 560 = 방 전체가 한눈에(넓은 방 크기 흉내) · zoom = [⋯] → [+] 두 번 · full = 가로 전체 화면
  for (const room of [1, 2]) for (const v of ['now']) for (const m of ['412', '560', 'zoom', 'full']) {
    const out = path.join(OUT, `r${room}-${v}-${m}.png`);
    await shot(b, v, m === '560' ? 560 : 412, room, out, m);
    console.log('찍음', path.basename(out));
  }
  await b.close();
})();
