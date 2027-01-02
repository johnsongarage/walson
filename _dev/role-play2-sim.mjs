// 본능 직업 셈(2027-01-02 가르시아 "저거 외에 아예 새로운 역할극과 액션을 … 개 특성을 살리고 사용자도 돈을 쓰고 싶은 욕구가 생기게끔") — node _dev/role-play2-sim.mjs [판 수]
// 사람 직업을 개에게 입히는 대신, 개가 원래 하는 짓 하나에 직함을 붙인 역할 열 가지. 화면·그림 없이 규칙만 돌려
// ① 대본 없이 장면이 생기나 ② 죽은 역할이 없나 ③ 어떤 둘이 만나면 잘 이어지나 ④ 역할을 하나 더 가지면(겸직) 내 개가 낀 장면이 느나 를 센다.
// 장면 = 개가 한 일이 넷 넘게 이어지고 두 마리 넘게 낌. 되돌아옴 = 그 줄의 처음과 끝이 같은 개.
const N = Number(process.argv[2]) || 2000, SEC = 120, DT = 0.2;
const NAME = { banker: '보물 은행원(묻기)', detective: '탐정(킁킁)', digger: '발굴 반장(파기)', courier: '택배 기사(물어오기)', guard: '경비대장(지키기·짖기)',
  realtor: '부동산 중개인(표시하기)', teacher: '몰이 선생님(몰기)', singer: '가수(하울링)', beggar: '영업 사원(조르기)', napper: '침대 시험관(낮잠)' };
const ALL = Object.keys(NAME);
import { createRequire } from 'node:module';
const E = createRequire(import.meta.url)('../role-instinct-engine.js');   // 규칙은 엔진 한 곳에 — 시안 화면과 같은 규칙
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function play(seed, cast) {   // cast: [[역할, …], …] — 0번이 내 개
  const g = E.create({ seed, cast });
  for (let k = 0; k < SEC / DT; k++) g.step(DT);
  return g.W.scenes.map(x => ({ ...x, roles: new Set(x.roles) }));
}

const pickCast = (s, n, k) => { const R = rng(s * 40503 + 7), a = [...ALL]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n * k); };
function batch(name, castOf) {
  let sc = 0, none = 0, mine = 0, loop = 0; const sig = new Map(), roleN = {}, roleP = {}, pairN = {}, pairP = {};
  for (let s = 1; s <= N; s++) {
    const cast = castOf(s), scenes = play(s * 7919, cast), present = [...new Set(cast.flat())].sort();
    present.forEach(r => roleP[r] = (roleP[r] || 0) + 1); for (let i = 0; i < present.length; i++) for (let j = i + 1; j < present.length; j++) pairP[present[i] + '+' + present[j]] = (pairP[present[i] + '+' + present[j]] || 0) + 1;
    if (!scenes.length) none++;
    for (const x of scenes) { sc++; if (x.mine) mine++; if (x.loop) loop++; sig.set(x.sig, (sig.get(x.sig) || 0) + 1);
      const rs = [...x.roles].sort(); rs.forEach(r => roleN[r] = (roleN[r] || 0) + 1); for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) pairN[rs[i] + '+' + rs[j]] = (pairN[rs[i] + '+' + rs[j]] || 0) + 1; }
  }
  const top = [...sig.values()].sort((a, b) => b - a).slice(0, 10).reduce((a, b) => a + b, 0);
  console.log(`\n■ ${name}\n  2분에 장면 ${(sc / N).toFixed(2)}개 · 장면 없는 판 ${(none / N * 100).toFixed(0)}% · 내 개가 낀 장면 2분에 ${(mine / N).toFixed(2)}개 · 서로 다른 장면 ${sig.size}가지 · 흔한 10가지 몫 ${(top / Math.max(1, sc) * 100).toFixed(0)}% · 되돌아옴 ${(loop / Math.max(1, sc) * 100).toFixed(0)}%`);
  return { roleN, roleP, pairN, pairP, sig };
}
console.log(`판 수 ${N} · 한 판 ${SEC}초 · 개 네 마리 · 역할 ${ALL.length}가지`);
const r = batch('열 역할 중 아무 넷(한 마리 한 역할)', s => pickCast(s, 4, 1).map(x => [x]));
console.log('  역할별 — 그 역할이 있는 판에서 그 역할이 낀 장면(2분):'); ALL.map(k => [k, (r.roleN[k] || 0) / r.roleP[k]]).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`   ${v.toFixed(2)}  ${NAME[k]}`));
const pairs = Object.keys(r.pairP).map(k => [k, (r.pairN[k] || 0) / r.pairP[k]]).sort((a, b) => b[1] - a[1]);
console.log('  잘 이어지는 둘(둘 다 있는 판에서 둘이 같이 낀 장면, 2분):'); pairs.slice(0, 8).forEach(([k, v]) => console.log(`   ${v.toFixed(2)}  ${k.split('+').map(x => NAME[x]).join(' + ')}`));
console.log('  거의 안 이어지는 둘:'); pairs.slice(-5).forEach(([k, v]) => console.log(`   ${v.toFixed(2)}  ${k.split('+').map(x => NAME[x]).join(' + ')}`));
console.log('  많이 나온 장면 셋:'); [...r.sig.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([k, n]) => console.log(`   ${n}번  ${k}`));
console.log('  한 번만 나온 장면 보기 둘:'); [...r.sig.entries()].filter(x => x[1] === 1 && x[0].split('>').length >= 7).slice(0, 2).forEach(([k]) => console.log('   ' + k));
batch('내 개만 겸직(역할 둘) — 나머지 셋은 한 역할', s => { const c = pickCast(s, 5, 1); return [[c[0], c[4]], [c[1]], [c[2]], [c[3]]]; });
batch('모두 겸직(한 마리 역할 둘)', s => { const c = pickCast(s, 4, 2); return [0, 1, 2, 3].map(i => [c[i * 2], c[i * 2 + 1]]); });
batch('같은 역할 넷', s => { const c = pickCast(s, 1, 1)[0]; return [[c], [c], [c], [c]]; });
batch('내 개 혼자(한 역할)', s => [[pickCast(s, 1, 1)[0]]]);
