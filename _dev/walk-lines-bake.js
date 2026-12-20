// 산책 중 선 세계(walk-lines.js) 지나가는 이웃 강아지 선 그림을 미리 구워 둔다(12/20 가르시아 "산책 화면 렉" → "세 가지 다 고쳐").
// 예전엔 휴대폰이 화면을 열 때·새 견종이 지나갈 때 lineDog(점마다 계산)를 돌려 화면이 멈췄다 — 이제 구운 그림을 받기만 한다.
// 쓰는 법: (walson 폴더에서 python3 -m http.server 8765 를 켜 두고) node _dev/walk-lines-bake.js
//   → icons/line/dog/<견종>/<front|growl|poop|sniff|stand|w0~w5>.webp
// walk-lines.js의 PASS_DOGS 키·FRONT_DOGS·lineDog를 바꾸면 다시 돌리고 walk-lines.js의 LINE_V를 올린다.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'walk-lines.js'), 'utf8');
const pass = src.match(/var PASS_DOGS = (\[[\s\S]*?\]), PD = \{\};/)[1];
const front = src.slice(src.indexOf('var FRONT_DOGS = ') + 17, src.indexOf("]);   // 미용한") + 2);
const fnStart = src.indexOf('  function lineDog(');
const fnEnd = src.indexOf('    return c;\n  }', fnStart) + '    return c;\n  }'.length;
const lineDogSrc = src.slice(fnStart, fnEnd);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/go.html?lines=0');
  const out = await p.evaluate(async ({ pass, front, lineDogSrc }) => {
    var dogImg = null; eval(lineDogSrc.replace('function lineDog', 'window.__lineDog = function'));
    var PASS_DOGS = eval(pass), FRONT_DOGS = eval(front), res = [];
    function load(u) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = u; }); }
    async function bake(dir, name, u, h) {
      var im = await load(u); if (!im) { res.push([dir, name, null]); return; }
      var c = window.__lineDog({ width: h * im.naturalWidth / im.naturalHeight, height: h }, im, false);
      res.push([dir, name, c.toDataURL('image/png')]);
    }
    for (var b of FRONT_DOGS) await bake(b, 'front', 'icons/soft/dex/' + b + '.webp', 52 * 1.25);
    for (var d of PASS_DOGS) {
      for (var n of ['growl', 'poop', 'sniff', 'stand']) await bake(d[0], n, 'icons/soft/' + d[0] + '/pose9/' + n + '.webp', d[1]);
      for (var j = 0; j < 6; j++) await bake(d[0], 'w' + j, 'icons/soft/' + d[0] + '/walk6/' + j + '.webp', d[1]);
    }
    return res;
  }, { pass, front, lineDogSrc });
  let n = 0, miss = [];
  for (const [dir, name, url] of out) {
    if (!url) { miss.push(dir + '/' + name); continue; }
    const d = path.join(ROOT, 'icons/line/dog', dir); fs.mkdirSync(d, { recursive: true });
    const png = path.join(d, name + '.png'); fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],"WEBP",lossless=True,method=6)', png, png.replace(/\.png$/, '.webp')]);
    fs.unlinkSync(png); n++;
  }
  console.log('구움', n, '장 · 없는 그림', miss.length ? miss.join(' ') : '없음');
  await b.close();
})();
