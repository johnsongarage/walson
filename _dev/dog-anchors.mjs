// 견종 카툰 컷의 부착 자리 표 만들기(12/10) — dog-anchor.js 규칙으로 모두 재서 dog-anchor-data.js에 적는다.
// 받은 그림을 다시 자르거나(softcartoon-cut.py·softcartoon-dex.py) 새 견종을 넣으면 다시 돌린다:
//   python3 -m http.server 8765 --bind 127.0.0.1   (저장소 맨 위에서, 따로 켜 둠)
//   node _dev/dog-anchors.mjs [--sheet 확인그림.png]
// 손으로 고친 값(by: 'hand' — 자리 고치기 시안에서 저장한 것)은 다시 돌려도 그대로 둔다.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'dog-anchor-data.js');
const BASE = process.env.WALSON_BASE || 'http://127.0.0.1:8765/';
const sheetAt = process.argv.indexOf('--sheet') > 0 ? process.argv[process.argv.indexOf('--sheet') + 1] : '';

// 컷마다 보는 방향(받은 판 차례 — PROMPTS.md ③ 6·7판): 정면은 f, 옆은 r. 잠·배는 알아서(자세가 제각각)
const CUTS = { dex: 'f', sleep: '', lie: 'f', bow: 'r', stand: 'r', sniff: 'r', poop: '', beg: 'f', growl: 'r', belly: '' };
const breeds = fs.readdirSync(path.join(root, 'icons', 'soft')).filter(b => fs.existsSync(path.join(root, 'icons', 'soft', b, 'pose9')));

const old = {};
try { const m = /window\.WALSON_ANCHORS\s*=\s*(\{[\s\S]*\});/.exec(fs.readFileSync(OUT, 'utf8')); if (m) Object.assign(old, JSON.parse(m[1])); } catch (e) {}

const jobs = [];
// 앉은 그림은 dex 폴더 모두(손님용 미용 견종 포함)
for (const f of fs.readdirSync(path.join(root, 'icons', 'soft', 'dex')).filter(f => f.endsWith('.webp'))) {
  const b = f.slice(0, -5); if (!breeds.includes(b)) jobs.push({ key: `${b}/dex`, src: `icons/soft/dex/${f}`, hint: 'f' });
}
for (const b of breeds) for (const c of Object.keys(CUTS)) {
  const src = c === 'dex' ? `icons/soft/dex/${b}.webp` : `icons/soft/${b}/pose9/${c}.webp`;
  if (fs.existsSync(path.join(root, src))) jobs.push({ key: `${b}/${c}`, src, hint: CUTS[c] });
}

const br = await chromium.launch();
const pg = await br.newPage();
await pg.goto(BASE + 'dog-anchor-data.js').catch(() => {});
await pg.setContent('<!doctype html><body></body>');
await pg.goto(BASE + 'sian.html');   // 같은 출처에서 그림을 읽으려고(캔버스가 더럽혀지지 않게)
await pg.addScriptTag({ url: BASE + 'dog-anchor.js?t=' + Date.now() });
const got = await pg.evaluate(async ({ jobs, base, sheet, old }) => {
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = base + s; });
  const out = {}, ims = {}, snouts = {};
  for (const j of jobs) { const im = await load(j.src); if (!im) continue; ims[j.key] = im; out[j.key] = WalsonAnchor.measure(im, j.hint) || WalsonAnchor.measure(im, ''); if (j.hint === 'r') { const sn = WalsonAnchor.snout(im, 1); snouts[j.key] = old[j.key] && old[j.key].by === 'hand' ? WalsonAnchor.pickMouth(sn, old[j.key]) : sn; } }
  let png = '';
  if (sheet) {   // 확인 그림: 칸마다 컷 + 정수리(빨강)·얼굴(초록)·목(파랑)·머리 너비 선
    const keys = Object.keys(ims), C = 10, cell = 150, cv = document.createElement('canvas');
    cv.width = C * cell; cv.height = Math.ceil(keys.length / C) * (cell + 14);
    const g = cv.getContext('2d'); g.fillStyle = '#eee'; g.fillRect(0, 0, cv.width, cv.height);
    keys.forEach((k, n) => {
      const im = ims[k], a = out[k], x0 = (n % C) * cell, y0 = Math.floor(n / C) * (cell + 14);
      const s = Math.min((cell - 8) / im.naturalWidth, (cell - 8) / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, ox = x0 + (cell - w) / 2, oy = y0 + 4;
      g.drawImage(im, ox, oy, w, h);
      g.fillStyle = '#000'; g.font = '10px sans-serif'; g.fillText(k + (a ? ' ' + a.dir : ' ✗'), x0 + 2, y0 + cell + 10);
      if (!a) return;
      const P = (fx, fy, c) => { g.fillStyle = c; g.beginPath(); g.arc(ox + fx * w, oy + fy * h, 4, 0, 7); g.fill(); };
      g.strokeStyle = 'red'; g.lineWidth = 2; g.beginPath();
      const cx = ox + a.hx * w, cy = oy + a.hy * h, hw = a.hw * w / 2;
      g.moveTo(cx - hw * Math.cos(a.a), cy - hw * Math.sin(a.a)); g.lineTo(cx + hw * Math.cos(a.a), cy + hw * Math.sin(a.a)); g.stroke();
      P(a.hx, a.hy, 'red'); P(a.fx, a.fy, '#0a0'); P(a.nx, a.ny, 'blue');
    });
    png = cv.toDataURL('image/png');
  }
  return { out, png, snouts };
}, { jobs, base: BASE, sheet: !!sheetAt, old });
await br.close();

const res = {};
let miss = 0;
for (const j of jobs) {
  if (old[j.key] && old[j.key].by === 'hand') res[j.key] = old[j.key];
  else if (got.out[j.key]) { const { eyes, nose, ...v } = got.out[j.key]; res[j.key] = v; } else { miss++; continue; }   // 눈·코 자리는 표에 안 적음
  // 입(12/10) — 옆모습 컷은 실루엣 코끝에서(눈·코를 잘못 잡아도 맞음). 손으로 입을 고친 값(mh)은 그대로
  const sn = got.snouts[j.key], R = v => Math.round(v * 1000) / 1000;
  if (old[j.key] && old[j.key].mh) res[j.key] = Object.assign({}, res[j.key], { mx: old[j.key].mx, my: old[j.key].my, mh: 1 });
  else if (sn) res[j.key] = Object.assign({}, res[j.key], { mx: R(sn.x), my: R(sn.y) });
}
const keys = Object.keys(res).sort();
const body = keys.map(k => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(res[k])).join(',\n');
fs.writeFileSync(OUT, `// 강아지 그림 부착 자리 표 — node _dev/dog-anchors.mjs 가 만듦(규칙 dog-anchor.js). by 'hand' = 손으로 고친 값(다시 돌려도 남음)
// 키 '견종/컷'(dex = 앉은 그림 한 장, 나머지 = 몸 자세 판 pose9 컷) · 값은 그림 안 비율 — hx·hy 정수리, hw 머리 너비, fx·fy 얼굴, nx·ny 목, mx·my 입(mh = 입을 손으로), a 기울기, dir f·r·l
window.WALSON_ANCHORS = {
${body}
};
`);
if (sheetAt && got.png) fs.writeFileSync(sheetAt, Buffer.from(got.png.split(',')[1], 'base64'));
console.log(`재었음 ${keys.length} · 못 찾음 ${miss}`);
