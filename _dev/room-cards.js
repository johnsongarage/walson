// 집 구경 객실 카드 사진 찍기(12/26) — 모델하우스 배치(showrooms-data.js)를 바꾸면 다시: node _dev/room-cards.js [방 id …]
//   진짜 아지트 화면을 띄워 방마다 손님 강아지 없이 찍고 바깥을 비운 PNG를 _tmp에 → python3 _dev/room-cards.py가 icons/room-card/ webp로
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), OUT = process.env.OUT || '/tmp/room-cards', only = process.argv.slice(2);
const h = 13 - new Date().getUTCHours(), NOON = h ? 'Etc/GMT' + (h > 0 ? '-' : '+') + Math.abs(h) : 'UTC';   // 언제 찍어도 창밖이 낮(오후 1시)
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f);
  if (f.endsWith('azit.html')) b = String(b).replace('window.__azit = {', 'window.__azit = { rcGo: function (id) { AZ.SHOWROOMS.forEach(function (s, k) { if (s.id === id) goTo(-2 - k); }); }, rcHide: function () { Object.assign(guest, { i: -900, j: -900, ti: -900, tj: -900, act: null, rest: 999 }); },');
  r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b);
}).listen(0, async () => {
  const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'showrooms-data.js'), 'utf8'))(w);
  const ids = w.WALSON_SHOWROOMS.map(r => r.id).filter(id => !only.length || only.includes(id)), b = await chromium.launch();
  const url = 'http://localhost:' + srv.address().port + '/azit.html';
  await Promise.all([0, 1, 2, 3].map(async n => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: NOON, serviceWorkers: 'block' }), p = await c.newPage();
    await p.route(/supabase|script\.google|jsdelivr/, x => x.abort());
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.addInitScript("localStorage.petwalk_profile=JSON.stringify({name:'콩이',breed:'푸들'});localStorage.walson_tour_v1='1'");
    await p.goto(url); await p.waitForTimeout(4000);
    for (let k = n; k < ids.length; k += 4) {
      await p.evaluate(id => { __azit.rcGo(id); __azit.rcHide(); }, ids[k]); await p.waitForTimeout(ids[k] === 'garden' ? 9000 : 4500);   // 소품이 많은 마당 집은 다 피어난 뒤에(12/26 반투명하게 찍혔음)
      fs.writeFileSync(path.join(OUT, ids[k] + '.png'), Buffer.from((await p.evaluate(() => { __azit.rcHide(); return __azit.shot(5, 14); })).split(',')[1], 'base64')); console.log(ids[k]);
    }
  }));
  await b.close(); srv.close();
});
