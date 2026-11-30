// 글자 자(2026-11-29 가르시아 "기획안대로 1단계 지우기부터 진행해" — 글자 줄이기 기획안의 첫 도구).
// 주요 화면을 휴대폰 크기(390×844)로 열어 "보이는 글자"를 센다 — 공백은 빼고, 숫자·이름·탭 막대·샘플 띠는 포함.
// 샘플 기록을 켠 채로 재서, 기록이 찬 화면 기준이다. 배포 전에 돌려서 첫 화면 예산(80자)을 넘는 화면을 본다.
//
//   node _dev/text-budget.js            표만
//   node _dev/text-budget.js --long     화면마다 20자 넘는 줄도
//   node _dev/text-budget.js --json 파일  자세한 결과를 파일로
//
// 저장소 폴더를 스스로 띄워(127.0.0.1, 빈 포트) 연다. 바깥으로 나가는 요청(통계·글꼴·지도·CDN)은 모두 막는다 —
// 그래서 글꼴은 기기 기본 글꼴로 그려지고, 줄바꿈이 조금 달라 첫 화면 수는 실제 휴대폰과 몇 자 다를 수 있다. 전·후 비교용.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const BUDGET = 80;   // 첫 화면(스크롤 없이) 예산 — 기획안
const PAGES = [
  ['산책(예전 오늘)', 'index.html'], ['동네', 'town.html'], ['산책 시작 전', 'go.html'], ['산책 끝', 'walk-end.html'],
  ['기록(탭 밖)', 'walk-history.html'], ['아지트', 'azit.html'], ['아지트 첫 만남', 'azit.html?first=1'], ['워킹패스', 'my-card.html'],
  ['밤하늘', 'night.html'], ['3D 하늘', 'sky.html'], ['보상 받는 법', 'rewards.html'], ['(본보기) 쉬운 왈슨 시안', 'easy-sian.html'],
];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

// 페이지 안에서 — 보이는 글자를 블록(문단·버튼 등)별로 모아 센다
function measure() {
  const vh = innerHeight, isBlock = (d) => !/^inline/.test(d) && d !== 'contents';
  // 접힌 칸(<details> 닫힘) 안 글자는 안 보이는 것 — 요즘 크롬은 닫힌 칸 안에도 상자 크기를 남겨서 따로 거른다(11/29 고침)
  const visible = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false;
      if (e.tagName === 'DETAILS' && !e.open) { const sm = e.querySelector(':scope > summary'); if (!(sm && sm.contains(el))) return false; }
    }
    return true;
  };
  const blocks = new Map(), walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (!t) continue;
    const el = n.parentElement; if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|OPTION)$/.test(el.tagName) || !visible(el)) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 1 || b.height < 1) continue;
    let blk = el; while (blk && blk !== document.body && !isBlock(getComputedStyle(blk).display)) blk = blk.parentElement;
    const key = blk || document.body, cur = blocks.get(key) || { text: '', top: Infinity, btn: !!(key.closest && key.closest('button,a,[role=button],label')) };
    cur.text += (cur.text ? ' ' : '') + t; cur.top = Math.min(cur.top, b.top + scrollY); blocks.set(key, cur);
  }
  const chars = (s) => s.replace(/\s/g, '').length;
  const list = [...blocks.values()].map(x => ({ t: x.text, c: chars(x.text), top: Math.round(x.top), btn: x.btn }));
  const btns = [...document.querySelectorAll('button,a,[role=button]')].filter(e => visible(e) && e.getBoundingClientRect().width > 0 && (e.innerText || '').trim());
  return {
    all: list.reduce((s, x) => s + x.c, 0), top: list.filter(x => x.top < vh).reduce((s, x) => s + x.c, 0),
    sentences: list.filter(x => x.c >= 20 && !x.btn).length, dots: (list.map(x => x.t).join('\n').match(/·/g) || []).length,
    btnAvg: btns.length ? +(btns.reduce((s, e) => s + chars(e.innerText), 0) / btns.length).toFixed(1) : 0,
    long: list.filter(x => x.c >= 20 && !x.btn).sort((a, b) => b.c - a.c).map(x => x.c + '자 | ' + x.t),
  };
}

(async () => {
  const args = process.argv.slice(2), jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : '';
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('walson_splash_shown', '1'); localStorage.setItem('walson_track_consent', 'no'); } catch (e) { /* 그대로 */ } });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));   // 바깥 요청은 모두 막음
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  await page.goto(base + 'index.html?sample=on', { waitUntil: 'load' }); await page.waitForTimeout(2000);
  const rows = [];
  for (const [name, url] of PAGES) {
    // 앱 안에서 온 것처럼(같은 사이트 referer) — [오늘]이 [동네]로 넘기지 않게
    await page.goto(base + url, { waitUntil: 'load', referer: base + 'town.html' }).catch(() => {});
    await page.waitForTimeout(2500);
    const m = await page.evaluate(measure).catch((e) => ({ err: String(e) }));
    rows.push(Object.assign({ name, url }, m));
  }
  await browser.close(); srv.close();
  const pad = (s, n) => { s = String(s); let w = 0; for (const ch of s) w += /[가-힣]/.test(ch) ? 2 : 1; return s + ' '.repeat(Math.max(0, n - w)); };
  console.log(pad('화면', 26) + pad('첫 화면', 9) + pad('전체', 7) + pad('설명 줄', 9) + pad("'·'", 6) + '버튼 평균');
  rows.forEach((r) => console.log(pad(r.name, 26) + pad(r.top + (r.top > BUDGET && !/본보기/.test(r.name) ? ' !' : ''), 9) + pad(r.all, 7) + pad(r.sentences, 9) + pad(r.dots, 6) + r.btnAvg));
  const app = rows.filter((r) => !/본보기/.test(r.name));
  console.log('첫 화면 평균 ' + Math.round(app.reduce((s, r) => s + r.top, 0) / app.length) + '자 · 전체 합 ' + app.reduce((s, r) => s + r.all, 0) + '자 · 예산 ' + BUDGET + '자를 넘는 화면 ' + app.filter((r) => r.top > BUDGET).length + '/' + app.length);
  if (args.includes('--long')) rows.forEach((r) => { console.log('\n■ ' + r.name); (r.long || []).forEach((l) => console.log('  ' + l)); });
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(rows, null, 1));
})();
