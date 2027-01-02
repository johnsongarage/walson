// 본능 직업 — 규칙 엔진(2027-01-02 시안 role-instinct-sian.html · 셈 _dev/role-play2-sim.mjs 가 같이 쓴다)
// 가르시아 "저거 외에 아예 새로운 역할극과 액션을 … 개 특성을 살리고 사용자도 돈을 쓰고 싶은 욕구가 생기게끔".
// 사람 직업을 개에게 입히는 대신, 개가 원래 하는 짓 하나에 직함을 붙인다. 역할마다 '남기는 것'과 '반응하는 것'이 하나씩 있고, 장면은 대본 없이 그 둘이 물려서 생긴다.
// 한 마리가 역할을 둘 가질 수 있다(겸직). 장면 = 개가 한 일이 넷 넘게(opts.min) 이어지고 두 마리 넘게 낌.
// 화면이 없어도 돈다(node). 무작위는 seed 하나로. 한마디(say)·자세(pose)는 무작위를 쓰지 않는다 — 셈 숫자가 화면 때문에 바뀌지 않게.
(function (root) {
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  var ROLES = {
    banker: { name: '보물 은행원', short: '은행원', does: '물건을 물어다 묻어요', btn: '물어다 묻기' },
    detective: { name: '탐정', short: '탐정', does: '묻힌 것과 남의 깃발을 킁킁 찾아요', btn: '킁킁 찾기' },
    digger: { name: '발굴 반장', short: '발굴 반장', does: '땅을 파서 묻힌 걸 꺼내요', btn: '땅 파기' },
    courier: { name: '택배 기사', short: '택배 기사', does: '놓인 물건을 멀리 있는 개에게 물어다 줘요', btn: '물어다 주기' },
    guard: { name: '경비대장', short: '경비대장', does: '곁의 물건을 지키고 짖어요', btn: '짖기' },
    realtor: { name: '부동산 중개인', short: '중개인', does: '새 자리마다 깃발을 꽂아요', btn: '깃발 꽂기' },
    teacher: { name: '몰이 선생님', short: '몰이 선생님', does: '놀라거나 뛰는 개를 제자리로 몰아요', btn: '몰기' },
    singer: { name: '가수', short: '가수', does: '소리가 나면 따라 노래해요', btn: '노래하기' },
    beggar: { name: '영업 사원', short: '영업 사원', does: '뭔가 가진 개와 수레 앞에서 졸라요', btn: '조르기' },
    napper: { name: '침대 시험관', short: '침대 시험관', does: '푹신한 자리를 찾아 자요', btn: '낮잠 자기' }
  };
  var ITEM = { treat: '간식', ball: '공', bone: '뼈' };
  var SAY = {
    take: ['이건 내가 맡아 둘게.'], bury: ['예금 완료. 아무도 몰라.'], find: ['킁킁. 여기 뭔가 묻혔어.'], track: ['이 깃발, 누구 거지.'], dig: ['나온다, 나온다!'],
    fetch: ['택배 받아 가요!'], deliver: ['택배 왔습니다!'], guard: ['이건 내가 지킨다.'], bark: ['거기 누구야!'], flag: ['여기 터 좋다. 찜.'], reflag: ['이 자리는 이제 내 거.'],
    herd: ['자, 제자리로!'], lined: ['네, 갑니다.'], howl: ['아우우—'], join: ['아우—'], beg: ['한 입만.'], give: ['…그래, 가져가.'], nap: ['여기 푹신하다.'], oops: ['깜짝이야!'], chase: ['거기 서!']
  };
  function bat(w) { var c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
  function sub(n) { return n + (bat(n) ? '이' : '가'); }
  function obj(n) { return n + (bat(n) ? '을' : '를'); }

  function create(opts) {
    opts = opts || {};
    var R = rng(opts.seed || 1), cast = opts.cast || [], names = opts.names || [], minDepth = opts.min || 4, useFx = !!opts.fx;
    var W = { t: 0, ev: [], items: [], spots: [], flags: [], scenes: [], fx: [], dogs: [], cart: 84 }, chains = {}, uid = 1, sayN = 0;
    var dogs = W.dogs;
    cast.forEach(function (roles, i) {
      var x = 12 + i * 76 / Math.max(1, cast.length - 1);
      dogs.push({ id: i, roles: roles, x: x, post: x, dir: 1, busy: 0, rest: R() * 2, goal: null, carry: null, immune: 0, cd: {}, sleep: false, pose: 'stand', stir: null, pending: null });
    });
    function clamp(x) { return Math.max(4, Math.min(96, x)); }
    function has(d, r) { return d.roles.indexOf(r) >= 0; }
    function near(x, list, r, ok) { var b = null, bd = r; list.forEach(function (o) { var dd = Math.abs(o.x - x); if (dd <= bd && (!ok || ok(o))) { bd = dd; b = o; } }); return b; }
    function who(d, role) { return names[d.id] || ROLES[role === 'dog' ? d.roles[0] : role].short; }
    function text(kind, d, role, it) {
      var s = d ? sub(who(d, role)) + ' ' : '', o = it ? obj(ITEM[it.kind]) + ' ' : '';
      switch (kind) {
        case 'take': return s + o + '물었다'; case 'bury': return s + '땅에 묻었다'; case 'find': return s + '묻힌 자리를 찾았다'; case 'track': return s + '깃발 주인을 쫓았다';
        case 'dig': return s + (it ? o + '파냈다' : '땅을 팠다'); case 'fetch': return s + o + '물었다'; case 'deliver': return s + '배달했다'; case 'guard': return s + o + '지켰다';
        case 'bark': return s + '짖었다'; case 'flag': return s + '깃발을 꽂았다'; case 'reflag': return s + '남의 깃발을 바꿔 꽂았다'; case 'herd': return s + '몰았다'; case 'lined': return s + '제자리로 갔다';
        case 'howl': return s + '노래했다'; case 'join': return s + '따라 불렀다'; case 'beg': return s + '졸랐다'; case 'give': return s + '내줬다'; case 'nap': return s + '잠들었다';
        case 'oops': return s + '깜짝 놀랐다'; case 'chase': return s + '쫓아갔다';
        case 'cartdrop': return '수레에서 간식이 떨어졌다'; case 'ballin': return '공이 굴러왔다'; case 'siren': return '사이렌이 울렸다'; case 'bike': return '자전거가 지나갔다'; case 'cartgive': return '수레에서 간식이 나왔다';
      }
      return kind;
    }
    function ev(kind, d, cause, role, it) {
      var c = cause ? W.ev[cause - 1] : null;
      var e = { id: W.ev.length + 1, kind: kind, by: d ? d.id : -1, role: d ? role : '', cause: c ? c.id : 0, depth: (c ? c.depth : 0) + (d ? 1 : 0), root: c ? c.root : W.ev.length + 1, txt: text(kind, d, role, it) };
      W.ev.push(e);
      var ch = chains[e.root] || (chains[e.root] = { depth: 0, leaf: e.id, last: W.t, dogs: {}, done: false });
      ch.last = W.t; if (d) ch.dogs[d.id] = 1; if (e.depth > ch.depth) { ch.depth = e.depth; ch.leaf = e.id; }
      if (useFx) {
        if (d && SAY[kind]) W.fx.push({ type: 'say', dog: d.id, text: SAY[kind][sayN++ % SAY[kind].length] });
        else if (!d) W.fx.push({ type: 'world', kind: kind });
      }
      return e;
    }
    function item(kind, x, e, last) { var it = { id: uid++, kind: kind, x: x, held: false, ev: e, guard: -1, delivered: false, last: last == null ? -1 : last }; W.items.push(it); return it; }
    function spot(type, x, e, until, kind) { var s = { id: uid++, type: type, x: x, ev: e, until: until, kind: kind, found: false }; W.spots.push(s); return s; }
    function act(d, dur, pose) { d.busy = W.t + dur; d.goal = null; d.rest = 0.4 + R() * 1.4; d.pose = pose || 'stand'; }
    function go(d, x, fast, arrive) { d.goal = { x: clamp(x), fast: fast, arrive: arrive }; }
    function startle(d, cause) {
      d.immune = W.t + 6; d.sleep = false; var o = ev('oops', d, cause, 'dog'); d.stir = { ev: o.id, t: W.t };
      if (d.carry) { var it = d.carry; it.held = false; it.x = clamp(d.x + 4); it.ev = o.id; it.delivered = false; it.guard = -1; it.last = d.id; d.carry = null; }
      act(d, 1.4, 'belly');
    }
    function noise(e, x, r, p, src, kind) {
      dogs.forEach(function (d) {
        if (d === src || Math.abs(d.x - x) > r) return;
        if (has(d, 'singer') && !d.sleep && (d.cd.howl || 0) < W.t && R() < 0.7) { d.cd.howl = W.t + 8; d.pending = { kind: 'howl', cause: e.id }; return; }
        if (kind === 'howl' && has(d, 'guard') && (d.cd.bark || 0) < W.t && R() < 0.3) { d.pending = { kind: 'bark', cause: e.id }; return; }
        if (d.immune > W.t || R() > (d.sleep ? Math.min(1, p * 2) : p)) return;
        startle(d, e.id);
      });
    }
    function bark(g, cause) { g.cd.bark = W.t + 5; var e = ev('bark', g, cause, 'guard'); noise(e, g.x, 30, 0.35, g, 'bark'); act(g, 1.2, 'growl'); return e; }
    function howl(d, cause) {
      var e = ev('howl', d, cause, 'singer');
      dogs.forEach(function (o) { if (o !== d && !has(o, 'singer') && !o.sleep && !o.goal && !o.carry && o.busy < W.t && Math.abs(o.x - d.x) < 30 && R() < 0.25) { ev('join', o, e.id, 'dog'); act(o, 1.5, 'beg'); } });
      noise(e, d.x, 40, 0.15, d, 'howl'); act(d, 2, 'beg');
    }
    function take(d, it, cause, role, then) {   // 놓인 물건 집으러 가기 — 지키는 개가 곁에 있으면 먼저 짖는다
      go(d, it.x, role === 'courier', function () {
        if (it.held || W.items.indexOf(it) < 0) return act(d, 0.5);
        var g = it.guard >= 0 && it.guard !== d.id ? dogs[it.guard] : null;
        if (g && Math.abs(g.x - it.x) < 14 && !g.sleep && (g.cd.bark || 0) < W.t) { var b = bark(g, cause); if (R() < 0.6 && d.immune < W.t) return startle(d, b.id); }
        it.held = true; it.guard = -1; d.carry = it; then(ev(role === 'courier' ? 'fetch' : 'take', d, cause, role, it));
        dogs.forEach(function (o) {   // 본능: 물고 뛰면 쫓는다
          if (o !== d && !o.goal && o.busy < W.t && !o.carry && !o.sleep && Math.abs(o.x - d.x) < 22 && R() < (it.kind === 'ball' ? 0.25 : 0.08)) {
            var c = ev('chase', o, W.ev.length, 'dog'); o.stir = { ev: c.id, t: W.t }; go(o, d.x, true, function () { act(o, 0.8); }); o.goal.follow = d;
          }
        });
      });
    }
    function free(it) { return !it.held; }
    function holeAt(d, e) { spot('hole', d.x, e.id, W.t + 40); spot('mound', clamp(d.x - 6), e.id, W.t + 40); }
    var RULE = {
      banker: function (d) {
        var it = near(d.x, W.items, 40, function (o) { return free(o) && o.last !== d.id; }); if (!it) return false;
        take(d, it, it.ev, 'banker', function (e) { go(d, clamp(d.x + (R() < 0.5 ? -1 : 1) * (15 + R() * 25)), false, function () {
          var b = ev('bury', d, e.id, 'banker'); W.items.splice(W.items.indexOf(it), 1); d.carry = null; spot('buried', d.x, b.id, W.t + 70, it.kind); act(d, 1.8, 'bow'); }); });
        return true;
      },
      detective: function (d) {
        var s = near(d.x, W.spots, 45, function (o) { return o.type === 'buried' && !o.found; }); if (!s || R() > 0.8) return false;
        go(d, s.x - 4, false, function () { if (W.spots.indexOf(s) < 0 || s.found) return act(d, 0.5); var e = ev('find', d, s.ev, 'detective'); s.found = true; s.ev = e.id; act(d, 1.6, 'sniff'); });
        return true;
      },
      detective2: function (d) {
        var f = near(d.x, W.flags, 40, function (o) { return o.owner !== d.id && !o.tracked; }); if (!f || R() > 0.6) return false;
        go(d, f.x - 3, false, function () { if (W.flags.indexOf(f) < 0) return act(d, 0.5); var e = ev('track', d, f.ev, 'detective'); f.tracked = true; var o = dogs[f.owner]; act(d, 1.4, 'sniff');
          if (!o.sleep && o.immune < W.t && R() < 0.5) startle(o, e.id); });
        return true;
      },
      digger: function (d) {
        var s = near(d.x, W.spots, 45, function (o) { return o.type === 'buried' && o.found; }); if (!s) return false;
        go(d, s.x, false, function () { if (W.spots.indexOf(s) < 0) return act(d, 0.5); var it0 = { kind: s.kind }, e = ev('dig', d, s.ev, 'digger', it0); W.spots.splice(W.spots.indexOf(s), 1);
          item(s.kind, clamp(d.x + 3), e.id); holeAt(d, e); noise(e, d.x, 8, 0.2, d); act(d, 2, 'bow'); });
        return true;
      },
      courier: function (d) {
        var it = near(d.x, W.items, 50, function (o) { return free(o) && !o.delivered && o.last !== d.id; }); if (!it || R() > 0.8) return false;
        take(d, it, it.ev, 'courier', function (e) {
          var to = null, far = -1; dogs.forEach(function (o) { if (o !== d && Math.abs(o.x - d.x) > far) { far = Math.abs(o.x - d.x); to = o; } }); if (!to) return act(d, 0.5);
          go(d, to.x + (d.x < to.x ? -6 : 6), true, function () { var e2 = ev('deliver', d, e.id, 'courier'); it.held = false; it.x = d.x; it.ev = e2.id; it.delivered = true; it.last = d.id; d.carry = null; noise(e2, d.x, 14, 0.2, d, 'bark'); act(d, 1.4, 'bow'); });
        });
        return true;
      },
      guard: function (d) {
        var it = near(d.x, W.items, 12, function (o) { return free(o) && o.guard < 0; });
        if (it) { var e = ev('guard', d, it.ev, 'guard', it); it.guard = d.id; it.ev = e.id; it.last = d.id; act(d, 1.2, 'lie'); return true; }
        if (Math.abs(d.x - d.post) > 20 && !W.items.some(function (o) { return o.guard === d.id; })) { go(d, d.post, false, function () { act(d, 0.8); }); return true; }
        return false;
      },
      realtor: function (d) {
        if ((d.cd.flag || 0) > W.t) return false;
        function mine(x) { return W.flags.some(function (f) { return f.owner === d.id && Math.abs(f.x - x) < 5; }); }
        var f = near(d.x, W.flags, 40, function (o) { return o.owner !== d.id; }), s = f || near(d.x, W.spots, 40, function (o) { return !mine(o.x); }); if (!s) return false;
        go(d, s.x + 2, false, function () { if (mine(s.x)) return act(d, 0.5); d.cd.flag = W.t + 4; var e = ev(f ? 'reflag' : 'flag', d, s.ev, 'realtor');
          if (f && W.flags.indexOf(f) >= 0) W.flags.splice(W.flags.indexOf(f), 1); W.flags.push({ id: uid++, x: s.x, owner: d.id, ev: e.id, until: W.t + 50 });
          var g = null; dogs.some(function (o) { if (o !== d && has(o, 'guard') && Math.abs(o.post - s.x) < 12 && !o.sleep && (o.cd.bark || 0) < W.t) { g = o; return true; } return false; });
          if (g && R() < 0.7) bark(g, e.id); act(d, 1.4, 'stand'); });
        return true;
      },
      teacher: function (d) {
        if ((d.cd.herd || 0) > W.t) return false;
        var o = near(d.x, dogs, 55, function (x) { return x !== d && x.stir && W.t - x.stir.t < 6 && !x.carry; });
        if (o) { d.cd.herd = W.t + 5; var st = o.stir; o.stir = null; go(d, o.x, true, function () { var e = ev('herd', d, st.ev, 'teacher'); act(d, 1.2, 'bow');
          if (!o.carry && !o.sleep) { o.busy = 0; go(o, o.post, false, function () { ev('lined', o, e.id, 'dog'); act(o, 1); }); } }); return true; }
        var to = null, far = 35; dogs.forEach(function (x) { if (x !== d && !x.goal && x.busy < W.t && !x.sleep && Math.abs(x.x - d.x) > far) { far = Math.abs(x.x - d.x); to = x; } });
        if (!to || R() > 0.45) return false; d.cd.herd = W.t + 9; var e = ev('herd', d, 0, 'teacher'); act(d, 1.5, 'bow');
        go(to, d.x + (to.x < d.x ? -7 : 7), false, function () { ev('lined', to, e.id, 'dog'); act(to, 1); }); return true;
      },
      singer: function () { return false; },
      beggar: function (d) {
        if ((d.cd.beg || 0) > W.t) return false;
        var t = near(d.x, dogs, 35, function (o) { return o !== d && !o.sleep && (o.carry || W.items.some(function (i) { return i.guard === o.id && Math.abs(i.x - o.x) < 14; })); }); if (!t) return false;
        d.cd.beg = W.t + 7; go(d, t.x + (d.x < t.x ? -5 : 5), false, function () {
          var it = t.carry; if (!it) W.items.some(function (i) { if (i.guard === t.id) { it = i; return true; } return false; }); if (!it) return act(d, 0.5);
          var e = ev('beg', d, it.ev, 'beggar'); act(d, 1.8, 'beg');
          if (R() < 0.55) { var g = ev('give', t, e.id, 'dog'); it.held = false; it.guard = -1; it.delivered = false; it.x = d.x; it.ev = g.id; it.last = t.id; if (t.carry === it) { t.carry = null; act(t, 1, 'lie'); } }
          else if (has(t, 'guard') && (t.cd.bark || 0) < W.t) bark(t, e.id);
        });
        return true;
      },
      napper: function (d) {
        var s = near(d.x, W.spots, 40, function (o) { return o.type === 'mound' || (o.type === 'buried' && o.found); }); if (!s || R() > 0.7) return false;
        go(d, s.x, false, function () { if (W.spots.indexOf(s) < 0) return act(d, 0.5); var e = ev('nap', d, s.ev, 'napper'); spot('sleeper', d.x, e.id, W.t + 6); noise(e, d.x, 25, 0, d, 'snore');
          if (s.type === 'mound') W.spots.splice(W.spots.indexOf(s), 1); else { s.found = false; s.ev = e.id; } d.sleep = true; act(d, 6, 'sleep'); });
        return true;
      }
    };
    var IDLE = {
      digger: function (d, force) { if (!force && R() > 0.3) return false; var e = ev('dig', d, 0, 'digger'); holeAt(d, e);
        if (R() < 0.5 && W.items.length < 6) item('bone', clamp(d.x + 3), e.id); act(d, 2, 'bow'); return true; },
      beggar: function (d, force) { if (!force && (R() > 0.35 || (d.cd.beg || 0) > W.t || W.items.length >= 6)) return false; d.cd.beg = W.t + 9; go(d, 80, false, function () { var e = ev('beg', d, 0, 'beggar');
        item('treat', d.x, ev('cartgive', null, e.id).id, d.id); act(d, 1.8, 'beg'); }); return true; },
      singer: function (d, force) { if (!force && (R() > 0.2 || (d.cd.howl || 0) > W.t)) return false; d.cd.howl = W.t + 8; howl(d, 0); return true; },
      napper: function (d, force) { if (!force && R() > 0.2) return false; var e = ev('nap', d, 0, 'napper'); spot('sleeper', d.x, e.id, W.t + 5); noise(e, d.x, 25, 0, d, 'snore'); d.sleep = true; act(d, 5, 'sleep'); return true; },
      realtor: function (d, force) { if (!force && (R() > 0.25 || (d.cd.flag || 0) > W.t)) return false; d.cd.flag = W.t + 4; var e = ev('flag', d, 0, 'realtor'); W.flags.push({ id: uid++, x: d.x, owner: d.id, ev: e.id, until: W.t + 50 }); act(d, 1.4, 'stand'); return true; }
    };
    var nextW = 2 + R() * 3;
    function world() {
      var r = R(), x = 15 + R() * 70;
      if (r < 0.4 && W.items.length < 5) item('treat', 78 + R() * 10, ev('cartdrop', null, 0).id);
      else if (r < 0.6 && W.items.length < 5) item('ball', x, ev('ballin', null, 0).id);
      else if (r < 0.8) noise(ev('siren', null, 0), 50, 60, 0.05, null, 'siren');
      else noise(ev('bike', null, 0), x, 20, 0.3, null, 'bike');
    }
    function tryRoles(d, rs) {
      var i;
      for (i = 0; i < rs.length; i++) if (RULE[rs[i]](d) || (rs[i] === 'detective' && RULE.detective2(d))) return true;
      for (i = 0; i < rs.length; i++) if (IDLE[rs[i]] && IDLE[rs[i]](d)) return true;
      return false;
    }
    function finish(ch) {
      ch.done = true; var n = Object.keys(ch.dogs).length; if (ch.depth < minDepth || n < 2) return;
      var path = [], e = W.ev[ch.leaf - 1]; while (e) { path.unshift(e); e = e.cause ? W.ev[e.cause - 1] : null; }
      var dp = path.filter(function (p) { return p.by >= 0; }), roles = {};
      dp.forEach(function (p) { if (p.role !== 'dog') roles[p.role] = 1; });
      var sc = { t: W.t, depth: ch.depth, dogs: n, path: path, sig: path.map(function (p) { return (p.role ? p.role + '.' : '') + p.kind; }).join('>'), roles: Object.keys(roles),
        mine: dp.some(function (p) { return p.by === 0; }), mineStart: dp[0].by === 0, loop: dp[0].by === dp[dp.length - 1].by && dp.length >= 4 };
      W.scenes.push(sc); if (useFx) W.fx.push({ type: 'scene', scene: sc });
    }
    function step(dt) {
      W.t += dt; if (W.t >= nextW) { world(); nextW = W.t + 6 + R() * 7; }
      dogs.forEach(function (d) {
        if (d.pending && d.busy < W.t + 0.01 && !d.goal) { var p = d.pending; d.pending = null; if (p.kind === 'howl') howl(d, p.cause); else bark(d, p.cause); return; }
        if (d.goal) {
          if (d.goal.follow) d.goal.x = d.goal.follow.x;
          var dx = d.goal.x - d.x, sp = (d.goal.fast ? 22 : 11) * dt;
          if (Math.abs(dx) <= sp) { d.x = d.goal.x; var a = d.goal.arrive; d.goal = null; if (a) a(); else act(d, 0.6); } else { d.x += dx > 0 ? sp : -sp; d.dir = dx > 0 ? 1 : -1; }
          if (d.carry) d.carry.x = d.x; return;
        }
        if (d.busy > W.t) return; d.sleep = false; d.pending = null; d.pose = 'stand';
        if (d.rest > 0) { d.rest -= dt; return; }
        var rs = d.roles.length > 1 && R() < 0.5 ? d.roles.slice().reverse() : d.roles;
        if (tryRoles(d, rs)) return;
        if (R() < 0.6) go(d, d.x + (R() - 0.5) * 45, false, function () { act(d, 0.8); }); else act(d, 1 + R());
      });
      W.spots = W.spots.filter(function (s) { return s.until > W.t; }); W.flags = W.flags.filter(function (f) { return f.until > W.t; });
      for (var k in chains) if (!chains[k].done && W.t - chains[k].last >= 6) finish(chains[k]);
    }
    // 내가 시키기(화면에서만) — 그 역할의 규칙을 지금 바로 해 본다. 할 게 없으면 false
    function command(id, role) {
      var d = dogs[id]; if (!d || d.carry || d.sleep) return false; d.goal = null; d.busy = 0; d.pending = null; d.cd = {};
      for (var i = 0; i < 8; i++) if (RULE[role](d) || (role === 'detective' && RULE.detective2(d))) return true;
      if (IDLE[role]) return IDLE[role](d, true);
      if (role === 'guard') { bark(d, 0); return true; }
      return false;
    }
    function moveTo(id, x) { var d = dogs[id]; if (!d || d.carry || d.sleep) return; d.busy = 0; go(d, x, false, function () { act(d, 0.6); }); }
    return { W: W, step: step, command: command, moveTo: moveTo };
  }
  var API = { create: create, ROLES: ROLES, ITEM: ITEM };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.WalsonRoleInstinct = API;
})(typeof window !== 'undefined' ? window : this);
