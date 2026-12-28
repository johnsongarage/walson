// 첫 화면(first-star.html 낮) 방 그림 — [아지트]에 처음 들어가면 보이는 진짜 방을 강아지 없이 찍어 바깥만 투명하게(12/28 비평 "앞 방과 들어간 방이 다름").
// 처음 방(기본 벽·바닥·처음 소품)을 바꾸면 다시 돌리고 first-star.html roomImg ?v=를 올린다.
// 저장소 맨 위에서 서버를 켠 뒤: node _dev/first-star-room-real.js http://127.0.0.1:5174/ <투명 전 png>  →  python3 _dev/first-star-room-real.py <png>
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [, , base, out] = process.argv, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  await c.route(u => u.origin !== new URL(base).origin, r => r.abort());
  const p = await c.newPage(); await p.goto(base + 'first-star.html');
  await p.evaluate(() => { WalsonStore.saveProfile({ name: '콩이', starter: 2 }); });
  await p.goto(base + 'azit.html?tour=1'); await p.waitForSelector('.tr-end button.main', { timeout: 25000 });   // 처음 방이 다 갖춰진 뒤
  await p.goto(base + 'go.html'); await p.waitForTimeout(3000);   // 산책 중이면 방에 강아지가 없음
  await p.goto(base + 'azit.html'); await p.waitForTimeout(6000);
  const u = await p.evaluate(() => __azit.shot(4.5, 14));
  fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
