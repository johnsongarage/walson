// 왈왈광장 세로 영상 굽기(2026-12-25) — 시안 화면의 '영상'을 한 장씩 뽑아 1080×1920 · 30장/초 MP4로(소리 포함).
// 저장소 맨 위에서:
//   node _dev/plaza-video.mjs snack --out 폴더               → 폴더/plaza-snack.mp4(음악 + 효과음) · plaza-snack-fx.mp4(효과음만 — 인스타에서 음악을 고를 때)
//   node _dev/plaza-video.mjs snack --stills 0,1.5,6.3 --out 폴더  → 그 순간만 jpg로(확인용)
//   node _dev/plaza-video.mjs all --out 폴더                  → 세 편 모두
// 강아지 그림은 영상용 큰 판(_dev/plaza-atlas.py --unit 440)을 임시 폴더에 구워 바꿔 끼운다 — 저장소엔 안 들어간다.
// 필요한 것: playwright(크로미움) · ffmpeg · python3(Pillow) · Pretendard와 Black Han Sans 글꼴(시스템에 깔려 있거나 인터넷)
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const which = !a[0] || a[0] === 'all' ? ['snack', 'ball', 'walk'] : [a[0]], out = path.resolve(opt('out', 'plaza-out')), stills = opt('stills'), FPS = 30;
const hi = opt('hi', path.join(os.tmpdir(), 'plaza-hi')), root = process.cwd(), W = +opt('w', 1080), q = opt('query', '');
fs.mkdirSync(out, { recursive: true });
if (!fs.existsSync(path.join(hi, 'plaza-data.js')) || a.includes('--fresh')) spawnSync('python3', ['_dev/plaza-atlas.py', '--unit', '440', '--quality', '90', '--out', hi], { stdio: 'inherit' });

const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const srv = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/\.\./g, ''), big = path.join(hi, p), f = fs.existsSync(big) && fs.statSync(big).isFile() ? big : path.join(root, p);
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = srv.address().port, br = await chromium.launch();

for (const v of which) {
  const pg = await br.newPage({ viewport: { width: W, height: W * 16 / 9 }, deviceScaleFactor: 1 }), errs = [];
  pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  await pg.goto(`http://localhost:${port}/plaza-${v}-sian.html?shoot=1${q ? '&' + q : ''}`);
  const dur = await pg.evaluate(() => window.PLAZA_SHOOT.ready.then(() => window.PLAZA_SHOOT.dur));
  const t0 = Date.now();
  if (stills) {
    const want = stills === 'all' ? Array.from({ length: Math.floor(dur * 2) }, (_, i) => i / 2) : stills.split(',').map(Number), set = new Map(want.map((t) => [Math.round(t * FPS), t]));
    for (let i = 0; i <= Math.max(...set.keys()); i++) {
      const d = await pg.evaluate(([n, w]) => window.PLAZA_SHOOT.frame(n, w), [i, set.has(i)]);
      if (set.has(i)) fs.writeFileSync(path.join(out, `${v}-${set.get(i).toFixed(2).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
  } else {
    const silent = path.join(out, `.${v}.mp4`), N = Math.round(dur * FPS);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) { const d = await pg.evaluate((n) => window.PLAZA_SHOOT.frame(n, true), i); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    for (const fx of [false, true]) {
      const wav = path.join(out, `.${v}.wav`), mp4 = path.join(out, `plaza-${v}${fx ? '-fx' : ''}.mp4`); fs.writeFileSync(wav, Buffer.from(await pg.evaluate((x) => window.PLAZA_SHOOT.mix(x), fx), 'base64'));
      // 북소리에 음악이 묻히지 않게 살짝 누른 뒤 크기 맞추기
      spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-c:v', 'copy', '-af', 'acompressor=threshold=-22dB:ratio=2.6:attack=4:release=160:makeup=2,loudnorm=I=-15:TP=-2:LRA=11,aresample=192000,alimiter=limit=0.79:level=false:attack=2:release=60', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'inherit' });
      fs.rmSync(wav); console.log(mp4, (fs.statSync(mp4).size / 1e6).toFixed(1) + 'MB', dur + '초');
    }
    fs.rmSync(silent);
  }
  console.log(v, ((Date.now() - t0) / 1000).toFixed(0) + '초 걸림', errs.length ? '오류 ' + errs.slice(0, 5).join(' | ') : '오류 없음');
  await pg.close();
}
await br.close(); srv.close();
