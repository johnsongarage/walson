// 사이트에 올릴 파일만 dist/로 모은다 — 2026-12-22 Cloudflare 이전(wrangler.jsonc가 배포 때 부른다).
// 저장소 맨 위에서: node _dev/build-site.mjs
// 화면·그림은 그대로 복사만 한다(바꾸거나 줄이지 않음). 작업용 폴더·문서는 올리지 않는다.
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'dist';
const SKIP_TOP = new Set([OUT, '_dev', '_print', 'docs', 'server', 'supabase', 'node_modules', 'test-results', 'keyring-sample-order',
  'CLAUDE.md', 'README.md', 'wrangler.jsonc', 'package.json', 'package-lock.json']);
// 빼는 폴더 안이지만 화면이 읽는 파일 — 프롬프트 시안(dog-prompt-sian.html·dog-pose-prompt-sian.html)
const KEEP = ['supabase/functions/dog-sheet/index.ts'];
const MAX_FILES = 20000, MAX_BYTES = 25 * 1024 * 1024;   // Cloudflare 무료 한도

fs.rmSync(OUT, { recursive: true, force: true });
let n = 0; const dirs = [], tooBig = [];
function copy(rel) {
  const to = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(rel, to);
  n++;
  if (fs.statSync(rel).size > MAX_BYTES) tooBig.push(rel);
  if (path.basename(rel) === 'index.html') dirs.push(path.dirname(rel).split(path.sep).join('/'));
}
(function walk(dir) {
  for (const e of fs.readdirSync(dir || '.', { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === '__pycache__' || (!dir && SKIP_TOP.has(e.name))) continue;
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) walk(rel); else if (e.isFile()) copy(rel);
  }
})('');
KEEP.forEach(copy);
if (tooBig.length || n > MAX_FILES) { console.error('Cloudflare 한도를 넘었어요', { files: n, tooBig }); process.exit(1); }

// 폴더 주소 → 그 안의 index.html (GitHub Pages와 같은 모양: /house → /house/ → house/index.html)
const rules = ['/ /index.html 200'];
for (const d of dirs.filter((d) => d !== '.').sort()) rules.push(`/${d} /${d}/ 301`, `/${d}/ /${d}/index.html 200`);
if (rules.length > 2000) { console.error('폴더 주소 규칙이 2,000개를 넘었어요', rules.length); process.exit(1); }
fs.writeFileSync(path.join(OUT, '_redirects'), rules.join('\n') + '\n');

// 캐시 10분 = GitHub Pages와 같게(sw.js 머리말 — 탭을 옮길 때마다 서버에 다시 묻지 않게). 임시 주소(workers.dev)는 검색에 안 잡히게.
// 보안 헤더(12/23 보안 점검): 다른 사이트가 우리 화면을 끼워 쓰지 못하게(산책 끝 화면이 하늘을 끼워 쓰므로 우리끼리는 됨) · 파일 종류를 짐작하지 않게 ·
//   바깥으로 나갈 때 주소 뒷부분은 안 알림 · 늘 https(1년, 하위 주소는 빼고). 카메라·위치는 우리 화면만
fs.writeFileSync(path.join(OUT, '_headers'),
  '/*\n  Cache-Control: public, max-age=600\n' + [
    'Strict-Transport-Security: max-age=31536000', 'X-Content-Type-Options: nosniff', 'X-Frame-Options: SAMEORIGIN',
    "Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'", 'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy: camera=(self), geolocation=(self), microphone=(self)',
  ].map((h) => '  ' + h + '\n').join('') +
  // 글꼴은 1년 저장(12/28) — 주소에 ?v=가 붙어 있어 바꾸면 새로 받는다. 10분마다 다시 물으면 화면을 옮길 때 글씨가 깜빡 바뀐다
  '\n/vendor/pretendard/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n' + '\nhttps://:project.:account.workers.dev/*\n  X-Robots-Tag: noindex\n');
console.log(`dist: 파일 ${n}개, 폴더 주소 ${dirs.length}개`);
