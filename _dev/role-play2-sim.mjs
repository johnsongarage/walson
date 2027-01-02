// 본능 직업 셈(2027-01-02 가르시아 "저거 외에 아예 새로운 역할극과 액션을 … 개 특성을 살리고 사용자도 돈을 쓰고 싶은 욕구가 생기게끔") — node _dev/role-play2-sim.mjs [판 수]
// 사람 직업을 개에게 입히는 대신, 개가 원래 하는 짓 하나에 직함을 붙인 역할 열 가지. 화면·그림 없이 규칙만 돌려
// ① 대본 없이 장면이 생기나 ② 죽은 역할이 없나 ③ 어떤 둘이 만나면 잘 이어지나 ④ 역할을 하나 더 가지면(겸직) 내 개가 낀 장면이 느나 를 센다.
// 장면 = 개가 한 일이 넷 넘게 이어지고 두 마리 넘게 낌. 되돌아옴 = 그 줄의 처음과 끝이 같은 개.
const N = Number(process.argv[2]) || 2000, SEC = 120, DT = 0.2;
const NAME = { banker: '보물 은행원(묻기)', detective: '탐정(킁킁)', digger: '발굴 반장(파기)', courier: '택배 기사(물어오기)', guard: '경비대장(지키기·짖기)',
  realtor: '부동산 중개인(표시하기)', teacher: '몰이 선생님(몰기)', singer: '가수(하울링)', beggar: '영업 사원(조르기)', napper: '침대 시험관(낮잠)' };
const ALL = Object.keys(NAME);
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function play(seed, cast) {   // cast: [[역할, …], …] — 0번이 내 개
  const R = rng(seed), W = { t: 0, ev: [], items: [], spots: [], flags: [], scenes: [] }, chains = {};
  const dogs = cast.map((roles, i) => ({ id: i, roles, x: 12 + i * 76 / Math.max(1, cast.length - 1), post: 12 + i * 76 / Math.max(1, cast.length - 1), busy: 0, rest: R() * 2, goal: null, carry: null, immune: 0, cd: {}, sleep: false }));
  const clamp = x => Math.max(4, Math.min(96, x)), has = (d, r) => d.roles.includes(r);
  const near = (x, list, r, ok) => { let b = null, bd = r; for (const o of list) { const dd = Math.abs(o.x - x); if (dd <= bd && (!ok || ok(o))) { bd = dd; b = o; } } return b; };
  function ev(kind, d, cause, role) {
    const c = cause ? W.ev[cause - 1] : null;
    const e = { id: W.ev.length + 1, kind, by: d ? d.id : -1, role: d ? role : '', cause: c ? c.id : 0, depth: (c ? c.depth : 0) + (d ? 1 : 0), root: c ? c.root : W.ev.length + 1 };
    W.ev.push(e);
    const ch = chains[e.root] || (chains[e.root] = { depth: 0, leaf: e.id, last: W.t, dogs: new Set(), done: false });
    ch.last = W.t; if (d) ch.dogs.add(d.id); if (e.depth > ch.depth) { ch.depth = e.depth; ch.leaf = e.id; }
    return e;
  }
  const act = (d, dur) => { d.busy = W.t + dur; d.goal = null; d.rest = 0.4 + R() * 1.4; };
  const go = (d, x, fast, arrive) => { d.goal = { x: clamp(x), fast, arrive }; };
  function startle(d, cause) {
    d.immune = W.t + 6; d.sleep = false; const o = ev('oops', d, cause, 'dog'); d.stir = { ev: o.id, t: W.t };
    if (d.carry) { const it = d.carry; it.held = false; it.x = clamp(d.x + 4); it.ev = o.id; it.delivered = false; it.guard = -1; it.last = d.id; d.carry = null; }
    act(d, 1.4);
  }
  function noise(e, x, r, p, src, kind) {
    for (const d of dogs) {
      if (d === src || Math.abs(d.x - x) > r) continue;
      if (has(d, 'singer') && !d.sleep && (d.cd.howl || 0) < W.t && R() < 0.7) { d.cd.howl = W.t + 8; d.pending = { kind: 'howl', cause: e.id }; continue; }
      if (kind === 'howl' && has(d, 'guard') && (d.cd.bark || 0) < W.t && R() < 0.3) { d.pending = { kind: 'bark', cause: e.id }; continue; }
      if (d.immune > W.t || R() > (d.sleep ? Math.min(1, p * 2) : p)) continue;
      startle(d, e.id);
    }
  }
  function bark(g, cause) { g.cd.bark = W.t + 5; const e = ev('bark', g, cause, 'guard'); noise(e, g.x, 30, 0.35, g, 'bark'); act(g, 1.2); return e; }
  function howl(d, cause) { const e = ev('howl', d, cause, 'singer');
    for (const o of dogs) if (o !== d && !has(o, 'singer') && !o.sleep && !o.goal && !o.carry && o.busy < W.t && Math.abs(o.x - d.x) < 30 && R() < 0.25) { ev('join', o, e.id, 'dog'); act(o, 1.5); }
    noise(e, d.x, 40, 0.15, d, 'howl'); act(d, 2); }
  function take(d, it, cause, role, then) {   // 놓인 물건 집으러 가기 — 지키는 개가 곁에 있으면 먼저 짖는다
    go(d, it.x, role === 'courier', () => {
      if (it.held || !W.items.includes(it)) return act(d, 0.5);
      const g = it.guard >= 0 && it.guard !== d.id ? dogs[it.guard] : null;
      if (g && Math.abs(g.x - it.x) < 14 && !g.sleep && (g.cd.bark || 0) < W.t) { const b = bark(g, cause); if (R() < 0.6 && d.immune < W.t) return startle(d, b.id); }
      it.held = true; it.guard = -1; d.carry = it; then(ev(role === 'courier' ? 'fetch' : 'take', d, cause, role));
      for (const o of dogs) if (o !== d && !o.goal && o.busy < W.t && !o.carry && !o.sleep && Math.abs(o.x - d.x) < 22 && R() < (it.kind === 'ball' ? 0.25 : 0.08)) {   // 본능: 물고 뛰면 쫓는다
        const c = ev('chase', o, W.ev.length, 'dog'); o.stir = { ev: c.id, t: W.t }; go(o, d.x, true, () => act(o, 0.8)); o.goal.follow = d;
      }
    });
  }
  const free = it => !it.held;
  const RULE = {
    banker(d) { const it = near(d.x, W.items, 40, o => free(o) && o.last !== d.id); if (!it) return false;
      take(d, it, it.ev, 'banker', e => go(d, clamp(d.x + (R() < 0.5 ? -1 : 1) * (15 + R() * 25)), false, () => {
        const b = ev('bury', d, e.id, 'banker'); W.items.splice(W.items.indexOf(it), 1); d.carry = null; W.spots.push({ type: 'buried', x: d.x, kind: it.kind, found: false, ev: b.id, until: W.t + 70 }); act(d, 1.8); })); return true; },
    detective(d) { const s = near(d.x, W.spots, 45, o => o.type === 'buried' && !o.found); if (!s || R() > 0.8) return false;
      go(d, s.x - 4, false, () => { if (!W.spots.includes(s) || s.found) return act(d, 0.5); const e = ev('find', d, s.ev, 'detective'); s.found = true; s.ev = e.id; act(d, 1.6); }); return true; },
    detective2(d) { const f = near(d.x, W.flags, 40, o => o.owner !== d.id && !o.tracked); if (!f || R() > 0.6) return false;
      go(d, f.x - 3, false, () => { if (!W.flags.includes(f)) return act(d, 0.5); const e = ev('track', d, f.ev, 'detective'); f.tracked = true; const o = dogs[f.owner]; act(d, 1.4);
        if (!o.sleep && o.immune < W.t && R() < 0.5) startle(o, e.id); }); return true; },
    digger(d) { const s = near(d.x, W.spots, 45, o => o.type === 'buried' && o.found); if (!s) return false;
      go(d, s.x, false, () => { if (!W.spots.includes(s)) return act(d, 0.5); const e = ev('dig', d, s.ev, 'digger'); W.spots.splice(W.spots.indexOf(s), 1);
        W.items.push({ kind: s.kind, x: clamp(d.x + 3), held: false, ev: e.id, guard: -1, delivered: false, last: -1 }); W.spots.push({ type: 'hole', x: d.x, ev: e.id, until: W.t + 40 }, { type: 'mound', x: clamp(d.x - 6), ev: e.id, until: W.t + 40 });
        noise(e, d.x, 8, 0.2, d); act(d, 2); }); return true; },
    courier(d) { const it = near(d.x, W.items, 50, o => free(o) && !o.delivered && o.last !== d.id); if (!it || R() > 0.8) return false;
      take(d, it, it.ev, 'courier', e => { let to = null, far = -1; for (const o of dogs) if (o !== d && Math.abs(o.x - d.x) > far) { far = Math.abs(o.x - d.x); to = o; } if (!to) return act(d, 0.5);
        go(d, to.x + (d.x < to.x ? -6 : 6), true, () => { const e2 = ev('deliver', d, e.id, 'courier'); it.held = false; it.x = d.x; it.ev = e2.id; it.delivered = true; it.last = d.id; d.carry = null; noise(e2, d.x, 14, 0.2, d, 'bark'); act(d, 1.4); }); }); return true; },
    guard(d) { const it = near(d.x, W.items, 12, o => free(o) && o.guard < 0); if (it) { const e = ev('guard', d, it.ev, 'guard'); it.guard = d.id; it.ev = e.id; it.last = d.id; act(d, 1.2); return true; }
      if (Math.abs(d.x - d.post) > 20 && !W.items.some(o => o.guard === d.id)) { go(d, d.post, false, () => act(d, 0.8)); return true; } return false; },
    realtor(d) { if ((d.cd.flag || 0) > W.t) return false;
      const mine = x => W.flags.some(f => f.owner === d.id && Math.abs(f.x - x) < 5);
      const f = near(d.x, W.flags, 40, o => o.owner !== d.id), s = f || near(d.x, W.spots, 40, o => !mine(o.x)); if (!s) return false;
      go(d, s.x + 2, false, () => { if (mine(s.x)) return act(d, 0.5); d.cd.flag = W.t + 4; const e = ev(f ? 'reflag' : 'flag', d, s.ev, 'realtor');
        if (f && W.flags.includes(f)) W.flags.splice(W.flags.indexOf(f), 1); W.flags.push({ x: s.x, owner: d.id, ev: e.id, until: W.t + 50 });
        const g = dogs.find(o => o !== d && has(o, 'guard') && Math.abs(o.post - s.x) < 12 && !o.sleep && (o.cd.bark || 0) < W.t); if (g && R() < 0.7) bark(g, e.id); act(d, 1.4); }); return true; },
    teacher(d) { if ((d.cd.herd || 0) > W.t) return false;
      const o = near(d.x, dogs, 55, x => x !== d && x.stir && W.t - x.stir.t < 6 && !x.carry);
      if (o) { d.cd.herd = W.t + 5; const st = o.stir; o.stir = null; go(d, o.x, true, () => { const e = ev('herd', d, st.ev, 'teacher'); act(d, 1.2);
        if (!o.carry && !o.sleep) { o.busy = 0; go(o, o.post, false, () => { ev('lined', o, e.id, 'dog'); act(o, 1); }); } }); return true; }
      let to = null, far = 35; for (const o of dogs) if (o !== d && !o.goal && o.busy < W.t && !o.sleep && Math.abs(o.x - d.x) > far) { far = Math.abs(o.x - d.x); to = o; }
      if (!to || R() > 0.45) return false; d.cd.herd = W.t + 9; const e = ev('herd', d, 0, 'teacher'); act(d, 1.5);
      go(to, d.x + (to.x < d.x ? -7 : 7), false, () => { ev('lined', to, e.id, 'dog'); act(to, 1); }); return true; },
    singer() { return false; },
    beggar(d) { if ((d.cd.beg || 0) > W.t) return false; const t = near(d.x, dogs, 35, o => o !== d && !o.sleep && (o.carry || W.items.some(i => i.guard === o.id && Math.abs(i.x - o.x) < 14))); if (!t) return false;
      d.cd.beg = W.t + 7; go(d, t.x + (d.x < t.x ? -5 : 5), false, () => { const it = t.carry || W.items.find(i => i.guard === t.id); if (!it) return act(d, 0.5);
        const e = ev('beg', d, it.ev, 'beggar'); act(d, 1.8);
        if (R() < 0.55) { const g = ev('give', t, e.id, 'dog'); it.held = false; it.guard = -1; it.delivered = false; it.x = d.x; it.ev = g.id; it.last = t.id; if (t.carry === it) { t.carry = null; act(t, 1); } }
        else if (has(t, 'guard') && (t.cd.bark || 0) < W.t) bark(t, e.id); }); return true; },
    napper(d) { const s = near(d.x, W.spots, 40, o => o.type === 'mound' || (o.type === 'buried' && o.found)); if (!s || R() > 0.7) return false;
      go(d, s.x, false, () => { if (!W.spots.includes(s)) return act(d, 0.5); const e = ev('nap', d, s.ev, 'napper'); W.spots.push({ type: 'sleeper', x: d.x, ev: e.id, until: W.t + 6 }); noise(e, d.x, 25, 0, d, 'snore'); if (s.type === 'mound') W.spots.splice(W.spots.indexOf(s), 1); else { s.found = false; s.ev = e.id; } d.sleep = true; act(d, 6); }); return true; }
  };
  const IDLE = {
    digger(d) { if (R() > 0.3) return false; const e = ev('dig', d, 0, 'digger'); W.spots.push({ type: 'hole', x: d.x, ev: e.id, until: W.t + 40 }, { type: 'mound', x: clamp(d.x - 6), ev: e.id, until: W.t + 40 });
      if (R() < 0.5 && W.items.length < 6) W.items.push({ kind: 'bone', x: clamp(d.x + 3), held: false, ev: e.id, guard: -1, delivered: false, last: -1 }); act(d, 2); return true; },
    beggar(d) { if (R() > 0.35 || (d.cd.beg || 0) > W.t || W.items.length >= 6) return false; d.cd.beg = W.t + 9; go(d, 80, false, () => { const e = ev('beg', d, 0, 'beggar');
      W.items.push({ kind: 'treat', x: d.x, held: false, ev: ev('cartgive', null, e.id).id, guard: -1, delivered: false, last: d.id }); act(d, 1.8); }); return true; },
    singer(d) { if (R() > 0.2 || (d.cd.howl || 0) > W.t) return false; d.cd.howl = W.t + 8; howl(d, 0); return true; },
    napper(d) { if (R() > 0.2) return false; const e = ev('nap', d, 0, 'napper'); W.spots.push({ type: 'sleeper', x: d.x, ev: e.id, until: W.t + 5 }); noise(e, d.x, 25, 0, d, 'snore'); d.sleep = true; act(d, 5); return true; },
    realtor(d) { if (R() > 0.25 || (d.cd.flag || 0) > W.t) return false; d.cd.flag = W.t + 4; const e = ev('flag', d, 0, 'realtor'); W.flags.push({ x: d.x, owner: d.id, ev: e.id, until: W.t + 50 }); act(d, 1.4); return true; }
  };
  let nextW = 2 + R() * 3;
  function world() {
    const r = R(), x = 15 + R() * 70;
    if (r < 0.4 && W.items.length < 5) W.items.push({ kind: 'treat', x: 78 + R() * 10, held: false, ev: ev('cartdrop', null, 0).id, guard: -1, delivered: false, last: -1 });
    else if (r < 0.6 && W.items.length < 5) W.items.push({ kind: 'ball', x, held: false, ev: ev('ballin', null, 0).id, guard: -1, delivered: false, last: -1 });
    else if (r < 0.8) noise(ev('siren', null, 0), 50, 60, 0.05, null, 'siren');
    else noise(ev('bike', null, 0), x, 20, 0.3, null, 'bike');
  }
  for (let k = 0; k < SEC / DT; k++) {
    W.t += DT; if (W.t >= nextW) { world(); nextW = W.t + 6 + R() * 7; }
    for (const d of dogs) {
      if (d.pending && d.busy < W.t + 0.01 && !d.goal) { const p = d.pending; d.pending = null; if (p.kind === 'howl') howl(d, p.cause); else bark(d, p.cause); continue; }
      if (d.goal) { if (d.goal.follow) d.goal.x = d.goal.follow.x; const dx = d.goal.x - d.x, sp = (d.goal.fast ? 22 : 11) * DT;
        if (Math.abs(dx) <= sp) { d.x = d.goal.x; const a = d.goal.arrive; d.goal = null; a ? a() : act(d, 0.6); } else d.x += dx > 0 ? sp : -sp; if (d.carry) d.carry.x = d.x; continue; }
      if (d.busy > W.t) continue; d.sleep = false; d.pending = null;
      if (d.rest > 0) { d.rest -= DT; continue; }
      const rs = d.roles.length > 1 && R() < 0.5 ? [...d.roles].reverse() : d.roles;
      if (rs.some(r => RULE[r](d) || (r === 'detective' && RULE.detective2(d))) || rs.some(r => IDLE[r] && IDLE[r](d))) continue;
      R() < 0.6 ? go(d, d.x + (R() - 0.5) * 45, false, () => act(d, 0.8)) : act(d, 1 + R());
    }
    W.items = W.items.filter(i => i.held || true); W.spots = W.spots.filter(s => s.until > W.t); W.flags = W.flags.filter(f => f.until > W.t);
    for (const k2 in chains) { const ch = chains[k2]; if (ch.done || W.t - ch.last < 6) continue; ch.done = true; if (ch.depth < 4 || ch.dogs.size < 2) continue;
      const path = []; let e = W.ev[ch.leaf - 1]; while (e) { path.unshift(e); e = e.cause ? W.ev[e.cause - 1] : null; }
      const dp = path.filter(p => p.by >= 0);
      W.scenes.push({ depth: ch.depth, sig: path.map(p => (p.role ? p.role + '.' : '') + p.kind).join('>'), roles: new Set(dp.map(p => p.role).filter(r => r !== 'dog')), mine: dp.some(p => p.by === 0), mineStart: dp[0].by === 0, loop: dp[0].by === dp[dp.length - 1].by && dp.length >= 4 }); }
  }
  return W.scenes;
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
