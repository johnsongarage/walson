// store.js walksSeen — 읽기만 하는 산책 기록(12/31). 같은 내용이면 다시 풀지 않는다
// 돌리기: node --test _dev/store-walks-test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const SRC = fs.readFileSync(new URL('../store.js', import.meta.url), 'utf8');
function boot(box = {}) {
  let parses = 0;
  const storage = (b) => ({ getItem: (k) => (k in b ? b[k] : null), setItem: (k, v) => { b[k] = String(v); }, removeItem: (k) => { delete b[k]; }, clear: () => { for (const k in b) delete b[k]; }, key: (i) => Object.keys(b)[i] ?? null, get length() { return Object.keys(b).length; } });
  const win = { localStorage: storage(box), sessionStorage: storage({}), location: { pathname: '/azit.html', search: '' }, JSON: { parse: (s) => { if (String(s).length > 200) parses++; return JSON.parse(s); }, stringify: JSON.stringify } };
  win.window = win;
  vm.runInNewContext(SRC, win);
  return { S: win.WalsonStore, box, parses: () => parses };
}
const walk = (d, n = 30) => ({ date: d, durationMin: 30, route: Array.from({ length: n }, (_, k) => ({ lat: 10 + k, lng: 20 + k })) });

test('walksSeen은 walks와 같은 내용을 준다', () => {
  const { S } = boot({ petwalk_walks: JSON.stringify([walk('2026-12-29'), walk('2026-12-30')]) });
  assert.equal(JSON.stringify(S.walksSeen()), JSON.stringify(S.walks()));
});

test('내용이 그대로면 다시 풀지 않는다 — 몇 번을 불러도 한 번', () => {
  const { S, parses } = boot({ petwalk_walks: JSON.stringify([walk('2026-12-29'), walk('2026-12-30')]) });
  const a = S.walksSeen(); for (let i = 0; i < 50; i++) S.walksSeen();
  assert.equal(parses(), 1);
  assert.equal(S.walksSeen(), a);
});

test('기록이 바뀌면 새 내용 — 저장소를 거쳐 적든 바깥에서 적든', () => {
  const { S, box } = boot({ petwalk_walks: JSON.stringify([walk('2026-12-29')]) });
  assert.equal(S.walksSeen().length, 1);
  S.saveWalks([walk('2026-12-29'), walk('2026-12-30')]);
  assert.equal(S.walksSeen().length, 2);
  box.petwalk_walks = JSON.stringify([walk('2026-12-29'), walk('2026-12-30'), walk('2026-12-31')]);
  assert.equal(S.walksSeen().length, 3);
  delete box.petwalk_walks;
  assert.equal(S.walksSeen().length, 0);
});

test('없거나 깨졌거나 목록이 아니면 빈 목록 — walks와 같게', () => {
  for (const raw of [undefined, '', 'null', '{"a":1}', '[{"date":"2026-12-', '"x"']) {
    const { S } = boot(raw === undefined ? {} : { petwalk_walks: raw });
    assert.deepEqual(Array.from(S.walksSeen()), Array.from(S.walks()), String(raw));
    assert.equal(S.walksSeen().length, 0);
  }
});

test('walks는 예전처럼 부를 때마다 새 목록 — 고쳐 써도 walksSeen에 안 샌다', () => {
  const { S } = boot({ petwalk_walks: JSON.stringify([walk('2026-12-29')]) });
  const mine = S.walks(); mine.push(walk('2026-12-31')); mine[0].date = '1999-01-01';
  assert.equal(S.walksSeen().length, 1);
  assert.equal(S.walksSeen()[0].date, '2026-12-29');
});
