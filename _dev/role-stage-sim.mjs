// 역할극 산책로 셈 — 저장소 맨 위에서: node _dev/role-stage-sim.mjs [판 수] [장면 기준 — 몇 번 이어져야 장면인지, 기본 4]
// 규칙 엔진(role-stage-engine.js)을 화면 없이 돌려, 대본 없이 '장면'(개가 한 일이 넷 넘게 이어지고 두 마리 넘게 낌)이 얼마나·얼마나 다르게 생기는지 센다.
// 하트 숫자는 엔진이 흉내 낸 값이라 여기서 보지 않는다(사람이 좋아할지는 이 셈으로 알 수 없다).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../role-stage-engine.js');
const N = Number(process.argv[2]) || 2000, MIN = Number(process.argv[3]) || 4, SEC = 120, ROLES = ['boss', 'chef', 'housewife', 'rider'];

function run(seed, roles, rules) {
  const g = S.create({ seed, min: MIN, dogs: roles.map((r, i) => ({ role: r, mine: i === 0 })), rules });
  for (let t = 0; t < SEC * 10; t++) g.step(0.1);
  return g.W;
}
function batch(name, rolesOf, rules) {
  let scenes = 0, mine = 0, none = 0, maxD = 0, ev = 0; const sig = new Map(), depth = {}, perRun = [];
  for (let s = 1; s <= N; s++) {
    const W = run(s * 7919, rolesOf(s), rules);
    ev += W.events.length; perRun.push(W.scenes.length); if (!W.scenes.length) none++;
    const seen = new Set(); let rep = 0;
    for (const sc of W.scenes) {
      scenes++; if (sc.mine) mine++; maxD = Math.max(maxD, sc.depth);
      depth[sc.depth] = (depth[sc.depth] || 0) + 1; sig.set(sc.sig, (sig.get(sc.sig) || 0) + 1);
    }
  }
  const top = [...sig.entries()].sort((a, b) => b[1] - a[1]);
  const top10 = top.slice(0, 10).reduce((a, b) => a + b[1], 0);
  perRun.sort((a, b) => a - b);
  console.log(`\n■ ${name}`);
  console.log(`  2분에 장면 ${(scenes / N).toFixed(2)}개(가운데값 ${perRun[N >> 1]}) · 장면 없는 판 ${(none / N * 100).toFixed(1)}% · 우리 개가 낀 장면 ${(mine / Math.max(1, scenes) * 100).toFixed(0)}%`);
  console.log(`  서로 다른 장면 ${sig.size}가지 · 많이 나온 10가지가 전체의 ${(top10 / Math.max(1, scenes) * 100).toFixed(0)}% · 가장 긴 이어짐 ${maxD}`);
  console.log('  이어진 길이: ' + Object.keys(depth).sort((a, b) => a - b).map(d => `${d}→${(depth[d] / scenes * 100).toFixed(0)}%`).join('  '));
  return top;
}
const all4 = () => ROLES, rnd = s => { let x = s * 2654435761 >>> 0; return [0, 1, 2, 3].map(i => ROLES[(x >>> (i * 5)) % 4]); };
console.log(`판 수 ${N} · 한 판 ${SEC}초 · 개 네 마리 · 장면 기준 ${MIN}번 이어짐`);
const top = batch('네 역할 다 있음(규칙 전부)', all4, {});
console.log('  많이 나온 장면 다섯:'); top.slice(0, 5).forEach(([k, n]) => console.log('   ' + n + '번  ' + k));
console.log('  한 번만 나온 장면 보기 셋:'); top.filter(x => x[1] === 1).slice(0, 3).forEach(([k]) => console.log('   ' + k));
batch('역할 아무렇게나(겹칠 수 있음)', rnd, {});
batch('같은 역할 넷(사장님만)', () => ['boss', 'boss', 'boss', 'boss'], {});
batch('본능 끔(소리·쫓기·냄새·뒹굴기 없음) — 역할 규칙만', all4, { noise: false, motion: false, smell: false, soft: false });
batch('역할 규칙 끔 — 본능과 혼자 하는 일만', all4, { role: false });
batch('산책로 일 끔(비둘기·자전거·수레·바람 없음)', all4, { world: false });
