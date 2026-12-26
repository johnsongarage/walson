// 아지트 속도 검사(12/26 가르시아 "배포하고 속도 검사 만들어줘") — 배포 전에: node _dev/azit-speed.js
//   지금 배포된 것(origin/main)과 고친 것(이 폴더)을 같은 컴퓨터에서 번갈아 재서, 느려졌으면 '느려짐'과 함께 1로 끝남(괜찮으면 0, 못 쟀으면 2).
//   기준·대상 바꾸기: node _dev/azit-speed.js <기준 커밋> [대상 커밋]
//   휴대폰 흉내(화면 Pixel 5, CPU 4배 느리게)라 숫자는 실제 폰과 다름 — 전과 후를 견주는 용도. 재는 동안 다른 무거운 일을 돌리지 않는다
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), BASE = process.argv[2] || 'origin/main', HEAD = process.argv[3] || '';
const CPU = 4, MS = 1200, ROUNDS = 3, SLOWER = 1.25, FLOOR = 1, MIN_FPS = 20;   // 한 장 그리는 시간이 1.25배이면서 1ms 넘게 늘면 느려짐 · 초당 20장 아래로 떨어져도
const ROOMS = [['내 방', 'home', 'day'], ['내 방(비)', 'home', 'rain'], ['크리스마스 방(눈)', 0, 'snow'], ['마당 있는 집', 1, 'day'], ['소품 많은 집(비)', 2, 'rain']];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const ANCHOR = '  function step(ts) {\n    raf = 0;';
const HOOK = `  window.__sp = { rec: null,
    room: function (r, sky) { skyNow = function () { return sky; }; goTo(r === 'home' ? -1 : -2 - r); staticDirty = true; kick(); },
    ready: function () { return !(kitPend > 0 || blBusy() || veilUp() || hdLate || staticDirty); },
    walk: function (i, j) { [host, guest].forEach(function (d) { d.rest = 99; d.act = null; }); var c = clampFloor({ i: i, j: j }), d = view === -1 || !lent() ? host : guest; d.ti = c.i; d.tj = c.j; kick(); } };
  function step(ts) { var n0 = stepLast, t0 = performance.now(); step0(ts); if (__sp.rec && stepLast !== n0) __sp.rec.push([ts, performance.now() - t0, moving(host) || moving(guest)]); }
  function step0(ts) {
    raf = 0;`;
function side(ref) {   // 커밋이면 이 폴더와 다른 파일만 그 커밋에서 꺼냄(그림이 커서 통째로 안 꺼냄)
  const diff = ref ? new Set(git('diff', '--name-only', '--no-renames', '-z', ref).toString().split('\0')) : new Set(), mem = {};
  return u => {
    let b;
    if (diff.has(u)) { if (!(u in mem)) { try { mem[u] = git('show', ref + ':' + u); } catch (e) { mem[u] = null; } } b = mem[u]; }
    else { const f = path.join(ROOT, u); b = f.startsWith(ROOT + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : null; }
    if (b && u === 'azit.html') { const s = b.toString(); if (!s.includes(ANCHOR)) throw new Error('azit.html step() 모양이 바뀌었어요 — 이 파일의 ANCHOR를 맞춰 주세요'); b = Buffer.from(s.replace(ANCHOR, () => HOOK)); }
    return b;
  };
}
const serve = get => new Promise(ok => { const s = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).slice(1); let b = null; try { b = get(u); } catch (e) { console.error(e.message); }
  r.writeHead(b ? 200 : 404, { 'content-type': T[path.extname(u)] || 'application/octet-stream' }); r.end(b || ''); }).listen(0, '127.0.0.1', () => ok(s)); });
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];

(async () => {
  const sides = [{ n: '전', get: side(BASE) }, { n: '후', get: side(HEAD) }];
  sides.forEach(s => s.get('azit.html'));   // 훅이 맞는지 먼저
  const b = await chromium.launch(); let bad = [], drop = 0;
  await Promise.all(sides.map(async s => {
    s.srv = await serve(s.get);
    const c = await b.newContext({ ...devices['Pixel 5'], serviceWorkers: 'block' });
    await c.route(u => u.hostname !== '127.0.0.1', x => x.abort());
    await c.addInitScript("localStorage.petwalk_profile=JSON.stringify({name:'콩이',breed:'푸들'});localStorage.walson_tour_v1='1';");
    s.p = await c.newPage(); s.p.on('pageerror', e => bad.push(s.n + ' 화면 오류: ' + e.message)); s.cd = await c.newCDPSession(s.p);
    await s.p.goto('http://127.0.0.1:' + s.srv.address().port + '/azit.html'); await s.p.waitForFunction(() => window.__sp, null, { timeout: 20000 }); await s.p.waitForTimeout(2000);
  }));
  console.log(`기준 ${BASE} → 대상 ${HEAD || '이 폴더'} · 휴대폰 흉내 CPU ${CPU}배\n`);
  for (const [name, room, sky] of ROOMS) {
    await Promise.all(sides.map(async s => { await s.p.evaluate(([r, k]) => __sp.room(r, k), [room, sky]); await s.p.waitForTimeout(1200); await s.p.waitForFunction(() => __sp.ready(), null, { timeout: 8000 }); s.ms = []; s.fps = []; }));
    for (let r = 0; r < ROUNDS; r++) for (const s of r % 2 ? [...sides].reverse() : sides) {   // 번갈아 — 컴퓨터가 잠깐 바빠도 한쪽만 손해 보지 않게
      await s.p.bringToFront(); await s.cd.send('Emulation.setCPUThrottlingRate', { rate: CPU });
      const rec = await s.p.evaluate(async ([k, ms]) => { __sp.walk(...[[60, 10], [10, 60], [60, 60]][k]); await new Promise(r => setTimeout(r, 250)); __sp.rec = []; await new Promise(r => setTimeout(r, ms)); const x = __sp.rec; __sp.rec = null; return x; }, [r, MS]);
      await s.cd.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const gap = []; for (let i = 1; i < rec.length; i++) if (rec[i][2] && rec[i - 1][2]) gap.push(rec[i][0] - rec[i - 1][0]);
      if (gap.length < 5) continue;
      s.ms.push(avg(rec.filter(x => x[2]).map(x => x[1]))); s.fps.push(1000 / avg(gap));
    }
    if (sides.some(s => s.ms.length < 2)) { bad.push(name + ': 강아지가 걷지 않아 못 쟀어요'); continue; }
    const [m0, m1] = sides.map(s => med(s.ms)), [f0, f1] = sides.map(s => med(s.fps));
    const slow = (m1 > m0 * SLOWER && m1 - m0 > FLOOR) || (f1 < MIN_FPS && f1 < f0 * 0.9);
    const few = !slow && f1 < f0 * 0.7; if (few) drop++;   // 그리는 시간은 비슷한데 장수만 줄어듦 — 앱이 스스로 30장으로 내린 것(walkSlow)일 수 있어 막지는 않고 알림
    if (slow) process.exitCode = 1;
    console.log(`${slow ? '느려짐' : few ? '장수↓ ' : m1 < m0 / SLOWER && m0 - m1 > FLOOR ? '빨라짐' : '그대로'}  ${name}: 한 장 ${m0.toFixed(1)} → ${m1.toFixed(1)}ms · 초당 ${f0.toFixed(0)} → ${f1.toFixed(0)}장`);
  }
  await b.close(); sides.forEach(s => s.srv.close());
  if (bad.length) { console.log('\n못 잰 것\n' + [...new Set(bad)].join('\n')); process.exitCode = 2; }
  else if (!process.exitCode && drop) console.log('\n장수가 줄어든 방이 있어요 — 한 번 더 재서 또 나오면 까닭을 찾고 배포');
  else console.log(process.exitCode ? '\n느려진 방이 있어요 — 고치고 배포' : '\n괜찮아요');
})().catch(e => { console.error(e); process.exit(2); });
