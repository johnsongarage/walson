// 불멍 릴스 굽기(2027-01-02 가르시아 "불멍 릴스 만들기") — bulmeong-sian.html을 그대로 쓰고, 버튼·칠판·바구니를 뺀 1080×1920 · 30장/초 MP4로(장작 소리 포함).
// 저장소 맨 위에서:
//   node _dev/bulmeong-video.mjs --out 폴더                → 폴더/walson-bulmeong.mp4 · 표지 jpg
//   node _dev/bulmeong-video.mjs --stills 0,2.5,6 --out 폴더  → 그 순간만 jpg로(확인용)
// 시안 파일은 고치지 않는다 — 내보낼 때만 아래 PATCH를 메모리에서 끼운다(안 맞으면 멈춘다).
// 필수 두 줄은 site-config.js brand에서. 필요한 것: playwright(크로미움) · ffmpeg
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const out = path.resolve(opt('out', 'bulmeong-out')), stills = opt('stills'), FPS = 30, DUR = 13, N = DUR * FPS, root = process.cwd();
fs.mkdirSync(out, { recursive: true });

// 화면 안에서 도는 것 — 시안의 변수(me·folk·come …)를 그대로 쓴다
const SHOOT = `
  window.SHOOT = (function () {
    var f = 0, done = {}, once = function (k, t, fn) { if (f / 30 >= t && !done[k]) { done[k] = 1; fn(); } };
    var doze = function (d, side, len) { if (!d) return; d.act = 'doze'; d.at = 0; d.side = side; d.len = len; };
    var still = function () { folk.concat(me).forEach(function (d) { if (d.st === 'sit' && !d.act) d.wait = 99; }); };
    function tickOne() {
      var t = f / 30; next = 99; capT = 0; still();
      once('a', .9, function () { come(); }); once('b', 3, function () { come(); }); once('c', 4.1, function () { come(); }); once('d', 4.5, function () { come(); });
      once('look', 3.5, function () { me.act = 'tilt'; me.at = 0; me.len = 1.6; me.side = 1; });
      once('lean', 4.9, function () { me.near = 7; });
      once('z1', 6.4, function () { doze(folk[1], -1, 8); }); once('z2', 7.2, function () { doze(folk[0], -1, 8); }); once('z3', 8, function () { doze(me, 1, 9); }); once('z4', 8.8, function () { doze(folk[2], 1, 9); });
      step(1 / 30); f++;
    }
    var LINES = [[0, 2.9, '퇴근하고', 462], [0, 2.9, '여기 앉고 싶다', 560], [6.3, 8.2, '아무도 말 안 함', 300], [8.4, 10.2, '그게 좋음', 300]]   // 첫 자막은 벽난로 아치 안, 나머지는 위쪽 빈 벽;
    function words() {
      var t = f / 30, W = cv.width, B = window.WALSON_CONFIG && window.WALSON_CONFIG.brand || window.SITE_CONFIG && window.SITE_CONFIG.brand; g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
      var put = function (s, y, px, w, al) { g.globalAlpha = al; g.font = w + ' ' + px + 'px WalsonSans'; g.shadowColor = 'rgba(20,8,6,.85)'; g.shadowBlur = 26; g.shadowOffsetY = 3; g.fillStyle = '#fff4df'; g.fillText(s, W / 2, y); g.shadowBlur = 0; g.shadowOffsetY = 0; g.globalAlpha = 1; };
      LINES.forEach(function (l, i) { var al = Math.min(i > 1 ? clamp((t - l[0]) / .3, 0, 1) : 1, clamp((l[1] - t) / .3, 0, 1)); if (al > 0) put(l[2], l[3], i > 1 ? 88 : 80, 800, al); });
      var e = ease((t - 10.3) / .6); if (e > 0) { put(B.name, 232, 112, 900, e); put(B.tagline, 332, 52, 700, e); }
    }
    // 혼자일 땐 가까이, 친구가 앉는 동안 조금씩 물러난다
    function cam2() { var k = ease((f / 30 - 2.7) / 4.6), w = mix(312, VW, k), vh = w * 16 / 9; return { x: mix(34, 0, k), y: mix(795, 820, k) - vh, w: w }; }
    window.__cam = cam2;
    var load = Promise.all([800, 700, 900].map(function (w) { return document.fonts.load(w + ' 80px WalsonSans', '퇴근하고 여기 앉고 싶다 아무도 말 안 함 그게 좋음 WALSON 당신과 강아지의 유의미한 산책'); }).concat(['beagle', 'corgi', 'maltese'].map(function (b) { return sitIm(b).decode(); }), ['beagle', 'corgi', 'maltese'].map(function (b) { return walkIm(b).decode(); })));
    var ready = load.then(function () { return new Promise(function (r) { setTimeout(r, 300); }); }).then(function () { fit(); for (var i = 0; i < 90; i++) step(1 / 30); sparks = []; window.__clock = 0; begin(); cam = 0; if (low) { low.gain.cancelScheduledValues(0); low.gain.value = .05; } folk = []; draw(); });
    return { ready: ready, frame: function (n, want) { while (f < n) { window.__clock = f / 30; tickOne(); } if (!want) return ''; draw(); words(); return cv.toDataURL('image/jpeg', .95); },
      wav: function () { return ac.startRendering().then(function (b) { var L = b.getChannelData(0), Q2 = b.getChannelData(1), o = new Int16Array(L.length * 2); for (var i = 0; i < L.length; i++) { o[2 * i] = clamp(L[i], -1, 1) * 32767; o[2 * i + 1] = clamp(Q2[i], -1, 1) * 32767; } var u = new Uint8Array(o.buffer), s = ''; for (i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }); },
      log: function () { return folk.map(function (d) { return d.k + ':' + d.st; }).join(' '); } };
  })();
})();`;
let src = fs.readFileSync('bulmeong-sian.html', 'utf8');
const patch = (from, to) => { if (src.split(from).length !== 2) throw new Error('시안이 바뀌어 못 끼움: ' + from.slice(0, 60)); src = src.replace(from, () => to); };
patch('  requestAnimationFrame(frame);\n})();', SHOOT);
patch('yamOver(); baskets(); touches();', 'yamOver(); touches();');
patch('function view() { if (!CAFE) return {', 'function view() { if (window.__cam) return window.__cam(); if (!CAFE) return {');
patch("x.save(); x.translate(222, 218); x.fillStyle = '#7a4d37';", "x.save(); x.translate(222, -900); x.fillStyle = '#7a4d37';");   // 칠판 — 자막 자리라 치운다
patch('YT = -OY; YE = YT + VH; BS = S;', 'YT = -OY - 60; YE = YT + 60 + VH; BS = S;'); patch('var top = -OY - 10,', 'var top = -OY - 70,');   // 카메라가 위로 가는 만큼 벽을 더 그린다
patch("setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f)", "setValueAtTime(v * 2.2, t); a.gain.exponentialRampToValueAtTime(.0001, t + len * 1.5); s.connect(f)");   // 타닥 소리는 크게
patch('exponentialRampToValueAtTime(.045 / (i + 1)', 'exponentialRampToValueAtTime(.014 / (i + 1)');   // 문 종은 작게
// 씨앗을 고정한 난수 + 미리 그려 두는 소리판(시계는 화면 프레임)
src = src.replace('<head>', () => `<head><style>body > *:not(#stage), #stage > *:not(canvas) { display: none !important; } #stage, #stage > #cv { position: fixed !important; inset: 0 !important; width: 1080px !important; height: 1920px !important; max-width: none !important; max-height: none !important; transform: none !important; }</style><script>
(function () { var s = 20270102; Math.random = function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
window.__clock = 0; window.AudioContext = class extends OfflineAudioContext { constructor() { super(2, 48000 * ${DUR}, 48000); } get currentTime() { return window.__clock; } get state() { return 'running'; } }; })();</script>`);

const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]).replace(/\.\./g, ''), f = path.join(root, p);
  if (p === '/bulmeong-sian.html') { r.writeHead(200, { 'Content-Type': TYPE['.html'] }); r.end(src); return; }
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
const br = await chromium.launch(), errs = [], t0 = Date.now();
async function open() {
  const pg = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await pg.route('**/*', (r) => r.request().url().startsWith('http://localhost') || r.request().url().startsWith('data:') ? r.continue() : r.abort());
  pg.on('pageerror', (e) => errs.push(String(e))); await pg.goto(`http://localhost:${srv.address().port}/bulmeong-sian.html?dog=beagle&seed=7`); await pg.evaluate(() => window.SHOOT.ready); return pg;
}
const shot = async (pg, n, f) => fs.writeFileSync(f, Buffer.from((await pg.evaluate((i) => window.SHOOT.frame(i, true), n)).split(',')[1], 'base64'));
if (stills) {
  const pg = await open(); for (const t of stills.split(',').map(Number)) { await shot(pg, Math.round(t * FPS), path.join(out, `s-${t.toFixed(2).padStart(5, '0')}.jpg`)); console.log(t, await pg.evaluate(() => window.SHOOT.log())); }
} else {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bul-')), K = Math.min(4, os.cpus().length), mp4 = path.join(out, 'walson-bulmeong.mp4');
  await Promise.all(Array.from({ length: K }, async (_, k) => {   // 같은 씨앗이라 나눠 뽑아도 이어진다
    const pg = await open(); for (let i = Math.floor(N * k / K); i < Math.floor(N * (k + 1) / K); i++) await shot(pg, i, path.join(tmp, String(i).padStart(4, '0') + '.jpg'));
    if (k === K - 1) { await pg.evaluate((n) => window.SHOOT.frame(n), N); fs.writeFileSync(path.join(tmp, 'a.raw'), Buffer.from(await pg.evaluate(() => window.SHOOT.wav()), 'base64')); }
  }));
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', path.join(tmp, 'a.raw'),
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-af', `loudnorm=I=-20:TP=-2:LRA=11,aresample=48000,afade=t=out:st=${DUR - .5}:d=0.5`, '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  if (r.status) throw new Error('ffmpeg 실패'); fs.copyFileSync(path.join(tmp, '0015.jpg'), path.join(out, 'walson-bulmeong-cover.jpg')); fs.rmSync(tmp, { recursive: true });
  console.log(mp4, (fs.statSync(mp4).size / 1e6).toFixed(1) + 'MB');
}
console.log(((Date.now() - t0) / 1000).toFixed(0) + '초 걸림', errs.length ? '오류 ' + errs.slice(0, 4).join(' | ') : '오류 없음');
await br.close(); srv.close();
