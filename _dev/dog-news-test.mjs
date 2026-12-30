// 우리 개가 먼저 꺼내는 한마디(dog-news.js) 시험 — node --test _dev/dog-news-test.mjs
// 시각은 모두 이 지역 생성자로 만든다(어느 시간대에서 돌려도 같게).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const N = createRequire(import.meta.url)('../dog-news.js');
const at = (d, h = 10, m = 0) => new Date(2026, 11, d, h, m).getTime();   // 2026년 12월 d일
const walk = (d, h, min, more = {}) => ({ startedAt: new Date(at(d, h) - min * 6e4).toISOString(), endedAt: at(d, h), durationMin: min, ...more });
const first = () => 0;   // 고를 때 늘 맨 앞 문장
// 기념할 번째(첫 산책)가 끼지 않게 오래된 산책 하나를 깔아 둠
const old = walk(1, 9, 20);
const ask = (now, walks, state, lines) => N.next({ now, walks: [old].concat(walks), state: state || N.blank(), lines, rnd: first });

test('긴 산책을 어제 했으면 그 일을 꺼낸다', () => {
  const p = ask(at(30), [walk(29, 18, 50)]);
  assert.equal(p.kind, 'long');
  assert.match(p.text, /어제/);
  assert.match(p.text, /50분/);
});

test('꺼낼 일이 없으면 없다고 한다', () => {
  assert.equal(ask(at(30), []), null);
  assert.equal(N.next({ now: at(30), walks: [], state: N.blank() }), null);
  assert.equal(N.next({ now: at(30) }), null);
});

test('한 번 꺼낸 산책은 다시 안 꺼낸다', () => {
  const w = [walk(29, 18, 50)], p = ask(at(30), w), s = N.done(N.blank(), p, at(30));
  assert.equal(ask(at(31), w, s), null);
});

test('하루 한마디 — 같은 날엔 다른 일이 있어도 더 안 꺼낸다', () => {
  const w = [walk(28, 18, 50), walk(29, 18, 8)], p = ask(at(30), w), s = N.done(N.blank(), p, at(30));
  assert.equal(ask(at(30, 20), w, s), null);
  assert.notEqual(ask(at(31), w, s), null);   // 날이 바뀌면 남은 일을 꺼냄
});

test('사흘 지난 산책은 안 꺼낸다 — 그저께까지', () => {
  assert.equal(ask(at(30), [walk(27, 18, 50)]), null);
  assert.match(ask(at(30), [walk(28, 18, 50)]).text, /그저께/);
});

test('오늘 산책은 끝나고 세 시간 뒤부터', () => {
  assert.equal(ask(at(30, 12), [walk(30, 10, 50)]), null);
  assert.match(ask(at(30, 13), [walk(30, 10, 50)]).text, /아까/);
});

test('센 일 먼저 — 며칠 만에 온 날은 그 말, 다음 날 긴 산책', () => {
  let s = N.visit(N.blank(), at(25));
  s = N.visit(s, at(29));
  const w = [walk(28, 18, 50)], p = ask(at(29), w, s);
  assert.equal(p.kind, 'away');
  s = N.done(s, p, at(29));
  assert.equal(ask(at(30), w, N.visit(s, at(30))).kind, 'long');
});

test('종류 가르기', () => {
  assert.equal(ask(at(30), [walk(29, 18, 8)]).kind, 'short');
  assert.equal(ask(at(30), [walk(29, 18, 25)]).kind, 'walk');
  const rain = ask(at(30), [walk(29, 18, 25, { weather: 'rain' })]);
  assert.equal(rain.kind, 'hard'); assert.match(rain.text, /비 오는데/);
  assert.match(ask(at(30), [walk(29, 18, 25, { weather: 'snow' })]).text, /눈 오는데/);
  const late = ask(at(30), [walk(29, 23, 25)]);   // 22시 35분에 나감
  assert.equal(late.kind, 'hard'); assert.match(late.text, /밤늦게/);
  assert.equal(ask(at(30), [walk(29, 18, 25, { poopMarks: [{ t: 1 }] })]).kind, 'poop');
  assert.equal(ask(at(30), [walk(29, 18, 25, { poop: 1 })]).kind, 'poop');
  assert.equal(ask(at(30), [walk(29, 18, 25, { poop: 0 })]).kind, 'walk');
});

test('다녀와서 적은 산책은 시각으로 밤을 가리지 않는다', () => {
  assert.equal(ask(at(30), [walk(29, 23, 25, { logged: 'after' })]).kind, 'walk');
});

test('기념할 번째 — 첫 산책과 열 번째', () => {
  const p = N.next({ now: at(30), walks: [walk(29, 18, 25)], state: N.blank(), rnd: first });
  assert.equal(p.kind, 'nth'); assert.match(p.text, /첫 산책/);
  const nine = Array.from({ length: 9 }, (_, i) => walk(2 + i, 9, 20));
  const ten = N.next({ now: at(30), walks: nine.concat([walk(29, 18, 25)]), state: N.blank(), rnd: first });
  assert.equal(ten.kind, 'nth'); assert.match(ten.text, /10번째 산책/);
});

test('안고·개모차 외출은 안 꺼낸다', () => {
  assert.equal(ask(at(30), [walk(29, 18, 50, { did: ['carry'] })]), null);
  assert.equal(ask(at(30), [walk(29, 18, 50, { did: ['stroller'] })]), null);
});

test('visit — 이틀 넘게 만에 열면 며칠 만에', () => {
  const s0 = N.visit(N.blank(), at(20));
  assert.equal(N.visit(s0, at(21)).away, null);
  const s3 = N.visit(s0, at(23));
  assert.deepEqual(s3.away, { d: N.dayOf(at(23)), n: 3 });
  assert.match(N.next({ now: at(23), walks: [], state: s3, rnd: first }).text, /사흘/);
  assert.match(N.next({ now: at(29), walks: [], state: N.visit(s0, at(29)), rnd: first }).text, /한참/);
  assert.equal(N.visit(N.blank(), at(20)).away, null);   // 처음 연 날
});

test('며칠 만에는 그날만 — 말 안 하고 넘긴 다음 날엔 안 꺼낸다', () => {
  const s = N.visit(N.visit(N.blank(), at(20)), at(23));
  assert.equal(N.next({ now: at(24), walks: [], state: N.visit(s, at(24)), rnd: first }), null);
});

test('소품·간식 메모 — 같은 날은 개수만 늘고, 다음 날 꺼낸다', () => {
  let s = N.note(N.blank(), 'treat', at(29, 9));
  s = N.note(s, 'treat', at(29, 15));
  assert.equal(s.notes.length, 1);
  const p = ask(at(30), [], s, { treat: ['{w} 간식 {n}개'] });
  assert.equal(p.kind, 'treat'); assert.equal(p.text, '어제 간식 2개');
  assert.equal(ask(at(30), [], N.done(s, p, at(30)), { treat: ['{w} 간식 {n}개'] }), null);
  const it = ask(at(30), [], N.note(N.blank(), 'item', at(29)), { item: ['{w} 새 소품'] });
  assert.equal(it.text, '어제 새 소품');
  assert.equal(N.visit(N.note(N.blank(), 'item', at(20)), at(29)).notes.length, 0);   // 사흘 지난 메모는 버림
});

test('같은 문장은 14일 쉰다 — 그 종류가 다 쉬는 중이면 건너뛴다', () => {
  const L = { walk: ['{w} 걸었지'] };
  const p = ask(at(6), [walk(5, 18, 25)], null, L), s = N.done(N.blank(), p, at(6));
  assert.equal(p.text, '어제 걸었지');
  assert.equal(ask(at(19), [walk(18, 18, 25)], s, L), null);          // 13일 뒤
  assert.equal(ask(at(20), [walk(19, 18, 25)], s, L).text, '어제 걸었지');   // 14일 뒤
});

test('고른 문장만 쓴다 — 한 종류를 다 끄면 그 종류는 말하지 않는다', () => {
  assert.equal(ask(at(30), [walk(29, 18, 50)], null, { long: [] }), null);
  assert.equal(ask(at(30), [walk(29, 18, 50), walk(28, 18, 8)], null, { long: [], short: ['{w} {m}분'] }).text, '그저께 8분');
});

test('이상한 기록·깨진 상태에도 멈추지 않는다', () => {
  const bad = [null, {}, { durationMin: 'x' }, { endedAt: 'x', durationMin: 30 }, { endedAt: at(31, 23), durationMin: 30 }, 7, 'w'];
  assert.doesNotThrow(() => N.next({ now: at(30), walks: bad, state: N.blank(), rnd: first }));
  assert.equal(N.next({ now: at(30), walks: bad, state: N.blank(), rnd: first }), null);
  [null, [], 'x', 3, { ev: 'x', said: [], notes: 'n', away: 5, open: 'o', day: {} }].forEach((raw) => {
    const s = N.clean(raw);
    assert.deepEqual(s, N.blank());
    assert.doesNotThrow(() => N.done(N.visit(s, at(30)), { kind: 'walk', key: 'w:1', line: 'a', text: 'a' }, at(30)));
  });
  assert.deepEqual(N.clean({ ev: ['a', 3], said: { a: 5, b: 'x' }, notes: [{ k: 'item', t: 9, n: 1 }, { k: 'x' }], away: { d: 1, n: 2 }, open: 4, day: 5 }),
    { open: 4, away: { d: 1, n: 2 }, day: 5, ev: ['a'], said: { a: 5 }, notes: [{ k: 'item', t: 9, n: 1 }] });
});

test('done — 꺼낸 일은 60개까지, 14일 지난 문장 표시는 버린다', () => {
  let s = N.blank();
  for (let i = 0; i < 70; i++) s = N.done(s, { kind: 'walk', key: 'w:' + i, line: 'L' + (i % 3), text: 't' }, at(1) + i * 864e5);
  assert.equal(s.ev.length, 60);
  assert.equal(s.ev[0], 'w:69');
  assert.equal(Object.keys(s.said).length, 3);
  const away = N.done(N.visit(N.visit(N.blank(), at(20)), at(23)), { kind: 'away', key: 'away:1', line: 'a', text: 'a' }, at(23));
  assert.equal(away.away, null);
});

test('모든 추천 문장 — 값을 넣어도 자리가 안 남고 받침 조사가 어색하지 않다', () => {
  assert.deepEqual(Object.keys(N.LINES), N.KINDS);
  const D = ['이틀', '사흘', '나흘', '닷새', '엿새', '일주일', '한참'], W = ['아까', '어제', '그저께'], H = ['비 오는데', '눈 오는데', '밤늦게'];
  N.KINDS.forEach((k) => {
    assert.equal(N.LINES[k].length, 5, k + ' 다섯 문장');
    N.LINES[k].forEach((line) => {
      // 값 자리 바로 뒤엔 띄어쓰기·문장 부호나 '분'·'개'만('{w}가'는 셋 다 받침이 없어 됨)
      assert.doesNotMatch(line.replace(/\{w\}가/g, ''), /\}(?![ .,?!분개]|$)/, line);
      const NS = k === 'nth' ? ['첫', '10번째', '365번째'] : ['1', '3'];
      D.forEach((d) => W.forEach((w) => H.forEach((h) => NS.forEach((n) => {
        const t = N.fill(line, { d, w, h, n, m: 50 });
        assert.doesNotMatch(t, /[{}]/, line);
        assert.ok(t.length <= 34, '두 줄 안: ' + t);
      }))));
    });
  });
});

test('시안 후보 문장(dog-news-more.js) — 종류마다 일곱, 추천과 안 겹치고 같은 규칙', () => {
  const M = createRequire(import.meta.url)('../dog-news-more.js');
  assert.deepEqual(Object.keys(M), N.KINDS);
  const seen = new Set();
  N.KINDS.forEach((k) => {
    assert.equal(M[k].length, 7, k + ' 일곱 문장');
    M[k].concat(N.LINES[k]).forEach((line) => { assert.ok(!seen.has(line), '겹침: ' + line); seen.add(line); });
    M[k].forEach((line) => {
      assert.doesNotMatch(line.replace(/\{w\}가/g, ''), /\}(?![ .,?!분개]|$)/, line);
      const t = N.fill(line, { d: '일주일', w: '그저께', h: '비 오는데', n: k === 'nth' ? '365번째' : '3', m: 50 });
      assert.doesNotMatch(t, /[{}]/, line);
      assert.ok(t.length <= 34, '두 줄 안(' + t.length + '): ' + t);
    });
  });
});

// ── 12/30 검토에서 나온 것 ──
test('다녀와서 적은 산책(시각 없이 date·loggedAt만)도 꺼낸다', () => {
  const after = (date, min, loggedAt) => ({ date, durationMin: min, logged: 'after', loggedAt, route: [] });
  const p = ask(at(30), [after('2026-12-29', 50, at(29, 20))]);
  assert.equal(p.kind, 'long'); assert.match(p.text, /어제 50분/);
  assert.match(ask(at(30), [after('2026-12-28', 50, at(29, 9))]).text, /그저께/);   // 다음 날 적어도 걸은 날로
  assert.match(ask(at(30, 15), [{ date: '2026-12-29', durationMin: 25, logged: 'after' }]).text, /어제/);   // 적은 때가 없어도
  assert.equal(ask(at(30, 12), [after('2026-12-30', 50, at(30, 11))]), null);   // 방금 적은 건 세 시간 뒤
  assert.match(ask(at(30, 14), [after('2026-12-30', 50, at(30, 11))]).text, /아까/);
});

test('다녀와서 적은 산책도 번째에 센다 · 샘플(demo) 산책은 세지도 꺼내지도 않는다', () => {
  const nine = Array.from({ length: 9 }, (_, i) => ({ date: '2026-12-0' + (i + 1), durationMin: 20, logged: 'after', loggedAt: at(i + 1, 20) }));
  const ten = N.next({ now: at(30), walks: nine.concat([walk(29, 18, 25)]), state: N.blank(), rnd: first });
  assert.equal(ten.kind, 'nth'); assert.match(ten.text, /10번째 산책/);
  assert.equal(ask(at(30), [walk(29, 18, 50, { demo: true })]), null);
  const demos = Array.from({ length: 8 }, (_, i) => walk(2 + i, 9, 20, { demo: true }));
  assert.equal(N.next({ now: at(30), walks: demos.concat([old, walk(29, 18, 25)]), state: N.blank(), rnd: first }).kind, 'walk');   // 진짜로는 두 번째
});

test('세 시간 규칙은 자정을 넘어도 — 밤 11시 50분에 끝낸 산책을 0시 5분에 꺼내지 않는다', () => {
  const w = [walk(29, 18, 50), { startedAt: at(29, 23, 0), endedAt: at(29, 23, 50), durationMin: 50, weather: 'rain' }];
  const p = ask(at(30, 0, 5), w);
  assert.equal(p.key, 'w:' + at(29, 18));   // 저녁 산책만
  assert.match(ask(at(30, 3), [w[1]]).text, /어제/);
  const s = N.note(N.blank(), 'treat', at(29, 23, 55));
  assert.equal(ask(at(30, 0, 5), [], s), null);
  assert.equal(ask(at(30, 3), [], s).kind, 'treat');
});

test('앱 기록은 시각이 숫자(밀리초) — 출발 시각으로 밤을 가린다', () => {
  // 21시 30분 출발 · 22시 40분 끝 · 걸은 시간을 30분으로 고친 산책 = 밤늦게가 아님
  assert.equal(ask(at(30), [{ startedAt: at(29, 21, 30), endedAt: at(29, 22, 40), durationMin: 30 }]).kind, 'walk');
  const late = ask(at(30), [{ startedAt: at(29, 23, 0), durationMin: 30 }]);   // 끝난 때가 없으면 출발 + 분
  assert.equal(late.kind, 'hard'); assert.match(late.text, /밤늦게/);
});

test('이상한 기록이 섞여도 멀쩡한 산책은 꺼낸다', () => {
  const p = N.next({ now: at(30), walks: [null, {}, { durationMin: 'x' }, old, { endedAt: 'x' }, walk(29, 18, 50), 7], state: N.blank(), rnd: first });
  assert.equal(p.kind, 'long');
});

test("'한참' 만에 와도 말이 어색하지 않다 — '한참 치' 같은 꼴 없음", () => {
  N.LINES.away.forEach((line) => assert.doesNotMatch(N.fill(line, { d: '한참' }), /한참 치/));
});
