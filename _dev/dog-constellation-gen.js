// 견종 별자리 만들기 — node _dev/dog-constellation-gen.js (python3 -m http.server 8765가 저장소에서 떠 있어야 함)
// 견종 카툰 옆으로 걷는 그림(icons/soft/<견종>/walk6/0.webp)을 dog-constellation.js로 재서(윤곽 따라 별 — outline)
//   icons/walk-home/fig2/<견종>.png(→ _dev/dog-constellation-webp.py가 webp로) + dog-constellation-data.js
// 견종 그림을 다시 자르거나 새 견종을 넣으면 다시 돌리고 data 파일의 _v를 올린다. 별 자리만 바꿀 땐 NOIMG=1(그림은 그대로).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/dog-constellation-sian.html');
  await p.waitForFunction(() => window.WalsonDogStars);
  const ids = fs.readdirSync(path.join(ROOT, 'icons/soft')).filter((d) => fs.existsSync(path.join(ROOT, 'icons/soft', d, 'walk6/0.webp'))).sort();
  const out = {}; fs.mkdirSync(path.join(ROOT, 'icons/walk-home/fig2'), { recursive: true });
  for (const id of ids) {
    const r = await p.evaluate(async (id) => {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'icons/soft/' + id + '/walk6/0.webp?v=1'; });
      const sh = WalsonDogStars.shapeOf(WalsonDogStars.analyze(im, { mode: 'outline' }));
      return { pts: sh.pts, edges: sh.edges, names: sh.names, c: sh.c, k: sh.k, m: sh.m, w: sh.fig.width, h: sh.fig.height, png: sh.fig.toDataURL('image/png') };
    }, id);
    if (!process.env.NOIMG) fs.writeFileSync(path.join(ROOT, 'icons/walk-home/fig2', id + '.png'), Buffer.from(r.png.split(',')[1], 'base64'));
    const eyeE = r.edges.find((e) => r.names[e[0]] === 'eye');
    out[id] = { pts: r.pts, w: r.w, h: r.h, c: r.c, k: r.k, m: r.m.map((v) => Math.round(v * 10) / 10), e: eyeE ? eyeE[1] : null };
    var names = r.names, edges = r.edges;
    console.log(id, r.w, r.h);
  }
  const head = '// 견종 별자리(온몸 옆모습, 윤곽 따라 별) — node _dev/dog-constellation-gen.js 가 만듦(규칙 dog-constellation.js). 단위 = 윤곽 그림(icons/walk-home/fig2) 6점\n' +
    '// pts 별 15(윤곽 14 + 눈) · c 윤곽 점 · k 윤곽 별의 윤곽 번호 · e 눈과 잇는 별 · m 그림 안 비율→단위 [W, H, ox, oy](손으로 고친 자리 constellation-edit-data.js \'walk:견종\')\n';
  const body = 'window.WALSON_DOG_STARS = ' + JSON.stringify(Object.assign({ _v: 1, _names: names }, out)) + ';\n';
  fs.writeFileSync(path.join(ROOT, 'dog-constellation-data.js'), head + body);
  await b.close();
})();
