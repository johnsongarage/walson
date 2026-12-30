// 먼저 꺼내는 한마디 — 앱 쪽 연결(dog-news-app.js) 시험 — node --test _dev/dog-news-app-test.mjs
// 저장(localStorage)과 산책 기록을 가짜로 넣어 본다. 시각은 이 지역 생성자로.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const N = req('../dog-news.js');
const make = req('../dog-news-app.js').make;
const at = (d, h = 10, m = 0) => new Date(2026, 11, d, h, m).getTime();   // 2026년 12월 d일
const key = (d) => '2026-12-' + ('0' + d).slice(-2);
const walk = (d, h, min, more = {}) => ({ startedAt: at(d, h) - min * 6e4, endedAt: at(d, h), durationMin: min, ...more });
const old = walk(1, 9, 20);   // 첫 산책이 끼지 않게

function env(walks = [], seed = {}) {
  const box = { ...seed };
  return { box, walks: () => walks, get: (k) => (k in box ? box[k] : null), set: (k, v) => { box[k] = String(v); } };
}

test('어제 긴 산책 — 열면 꺼낼 말이 있고, 말한 뒤엔 그날 다시 없음', () => {
  const e = env([old, walk(29, 18, 50)]), A = make(N, e);
  A.open(at(30));
  const p = A.peek(at(30));
  assert.equal(p.kind, 'long'); assert.match(p.text, /어제/);
  assert.equal(A.peek(at(30)).key, p.key);   // 보기만 해선 안 닫힘
  A.said(p, at(30));
  assert.equal(A.peek(at(30, 15)), null);
  assert.equal(make(N, e).peek(at(30, 16)), null);   // 다시 열어도(저장에서 읽음)
});

test('이 휴대폰에만 — walson_news_v1 한 칸에만 적는다', () => {
  const e = env([old, walk(29, 18, 50)]), A = make(N, e);
  A.open(at(30)); A.said(A.peek(at(30)), at(30)); A.note('treat', at(30, 12));
  assert.deepEqual(Object.keys(e.box), ['walson_news_v1']);
});

test("'며칠 만에'는 앱을 연 날로 잰다 — [산책]만 열었던 날도 연 날", () => {
  // 아지트는 25일에 마지막으로 열었지만 28·29일에 앱을 열었다(walson_visit_days) → 30일에 '닷새 만'이 아님
  const st = JSON.stringify(N.visit(N.blank(), at(25)));
  const e = env([], { walson_news_v1: st, walson_visit_days: JSON.stringify([key(25), key(28), key(29), key(30)]) });
  const A = make(N, e); A.open(at(30));
  assert.equal(A.peek(at(30)), null);
});

test('처음 넣은 날에도 — 연 날 기록으로 며칠 만인지 안다', () => {
  const e = env([], { walson_visit_days: JSON.stringify([key(20), key(26), key(30)]) }), A = make(N, e);
  A.open(at(30));
  const p = A.peek(at(30));
  assert.equal(p.kind, 'away'); assert.match(p.text, /나흘/);
  A.open(at(30, 15));   // 같은 날 또 열어도 그대로
  assert.equal(A.peek(at(30, 15)).kind, 'away');
});

test('연 날 기록이 없으면(운영자 휴대폰) 아지트를 연 날로', () => {
  const e = env(), A = make(N, e);
  A.open(at(24)); assert.equal(A.peek(at(24)), null);
  A.open(at(27));
  assert.match(A.peek(at(27)).text, /사흘/);
});

test('간식·새 소품 메모 — 세 시간 뒤부터, 같은 날은 개수로', () => {
  const e = env(), A = make(N, e);
  A.open(at(29)); A.note('treat', at(29, 11)); A.note('treat', at(29, 12)); A.note('item', at(29, 13));
  assert.equal(A.peek(at(29, 14)), null);
  A.open(at(30));
  const p = A.peek(at(30));
  assert.equal(p.kind, 'item');   // 소품이 간식보다 먼저
  A.said(p, at(30)); A.open(at(31));
  const t = make(N, e).peek(at(31));
  assert.equal(t.kind, 'treat'); assert.match(t.text, /그저께/);
});

test('샘플 모드에선 말하지도 적지도 않는다', () => {
  const e = env([old, walk(29, 18, 50)], { petwalk_sample_mode: '1' }), A = make(N, e);
  A.open(at(30)); A.note('treat', at(30));
  assert.equal(A.peek(at(30)), null);
  assert.deepEqual(Object.keys(e.box), ['petwalk_sample_mode']);
});

test('저장이 깨졌거나 막혀도 멈추지 않는다 — 막히면 켜 둔 동안만 기억', () => {
  const broken = env([old, walk(29, 18, 50)], { walson_news_v1: '{oops', walson_visit_days: 'x' });
  const A = make(N, broken); A.open(at(30));
  assert.equal(A.peek(at(30)).kind, 'long');
  const shut = { walks: () => [old, walk(29, 18, 50)], get: () => { throw new Error('막힘'); }, set: () => { throw new Error('막힘'); } };
  const B = make(N, shut); B.open(at(30));
  const p = B.peek(at(30)); assert.equal(p.kind, 'long');
  B.said(p, at(30));
  assert.equal(B.peek(at(30, 15)), null);   // 같은 말을 또 하지 않음
  const bad = make(N, { walks: () => { throw new Error('못 읽음'); }, get: () => null, set: () => {} });
  bad.open(at(30)); assert.equal(bad.peek(at(30)), null);
});

test('화면을 켜 둔 채 자정을 넘기면 — 다시 물으면 새 날의 말', () => {
  const e = env([old, walk(29, 12, 25), walk(29, 19, 50)]), A = make(N, e);
  A.open(at(29, 23)); const a = A.peek(at(29, 23)); A.said(a, at(29, 23));
  assert.equal(A.peek(at(29, 23, 30)), null);
  A.open(at(30, 0, 30));
  const b = A.peek(at(30, 0, 30));
  assert.ok(b); assert.notEqual(b.key, a.key);
});

test('새 소식 판(whatsnew.js)의 window.WalsonNews와 이름이 겹치지 않는다', async () => {
  const fs = await import('node:fs'), vm = await import('node:vm');
  const win = { WalsonNews: { list: ['새 소식'] }, localStorage: { getItem: () => null, setItem: () => {} } };
  const ctx = vm.createContext({ window: win });
  ['../dog-news.js', '../dog-news-app.js'].forEach((f) => vm.runInContext(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), ctx));
  assert.deepEqual(win.WalsonNews, { list: ['새 소식'] });
  assert.equal(typeof win.WalsonDogNews.next, 'function');
  assert.equal(typeof win.WalsonDogNewsApp.peek, 'function');
  assert.equal(win.WalsonDogNewsApp.peek(Date.now()), null);
});

// ── 12/30 앱 연결 검토에서 나온 것 ──
test('같은 소품은 한 번만 적는다 — 뺐다 다시 넣어도, 다시 열어도', () => {
  const e = env(), A = make(N, e);
  const items = () => (JSON.parse(e.box.walson_news_v1).notes.find((n) => n.k === 'item') || { n: 0 }).n;
  A.note('item', at(29, 10), 'house_sofa'); A.note('item', at(29, 11), 'house_sofa');
  assert.equal(items(), 1);
  make(N, e).note('item', at(29, 12), 'house_sofa');
  assert.equal(items(), 1);
  A.note('item', at(29, 13), 'cozy_tree');
  assert.equal(items(), 2);
  A.open(at(30)); A.said(A.peek(at(30)), at(30));   // 말하고 닫아도 적어 둔 소품은 남는다
  A.note('item', at(30, 12), 'cozy_tree');
  assert.equal(JSON.parse(e.box.walson_news_v1).notes.filter((n) => n.k === 'item' && N.dayOf(n.t) === N.dayOf(at(30))).length, 0);
});

test('처음 켠 날 이미 갖고 있던 소품은 새 소품이 아니다 — 한 번만 적어 둔다', () => {
  const e = env(), A = make(N, e);
  A.seed(['house_sofa', 'bowl']);
  A.note('item', at(29, 10), 'house_sofa');
  assert.equal(A.peek(at(30)), null);
  A.seed(['house_sofa', 'bowl', 'cozy_tree']);   // 두 번째부터는 아무것도 안 더함 — 그 뒤 받은 소품은 새 소품
  A.note('item', at(29, 11), 'cozy_tree');
  assert.equal(A.peek(at(30)).kind, 'item');
  assert.deepEqual(Object.keys(e.box), ['walson_news_v1']);
});

test('5분 체험(지어낸 기록) 중에도 말하지도 적지도 않는다', () => {
  const e = env([old, walk(29, 18, 50)], { walson_trial_backup: '{}' }), A = make(N, e);
  A.open(at(30)); A.note('treat', at(30)); A.seed(['bowl']);
  assert.equal(A.peek(at(30)), null);
  assert.deepEqual(Object.keys(e.box), ['walson_trial_backup']);
});
