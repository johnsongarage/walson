// 역할극 산책로 — 규칙 엔진(2027-01-02 시안 role-stage-sian.html · 셈 _dev/role-stage-sim.mjs 가 같이 쓴다)
// 가르시아 "산책로에서 우리 개가 역할극을 할 수 있는 상황도 생기면 좋은 거지 · 창발성이 발생해야 해 · 시뮬레이션도 돌려보자".
// 장면을 대본으로 쓰지 않는다. 있는 것은 셋뿐:
//   ① 역할마다 하는 일 셋(그림 아홉 컷의 둘째 줄) — 일을 하면 소리·냄새·움직임이 나거나 물건이 생긴다
//   ② 개 본능 넷(역할과 상관없이) — 큰 소리에 놀란다 · 움직이는 걸 쫓는다 · 냄새에 간다 · 푹신한 데서 뒹군다
//   ③ 역할마다 "이런 물건을 보면 이 일을 한다" 한두 줄 — 어질러진 것 → 살림꾼 청소기, 놓인 물건 → 사장님 도장·라이더 배달, 재료 → 요리사 볶기
// 한 일(ev)마다 무엇 때문에 했는지(cause)를 적어 두고, 개가 한 일이 넷 넘게(opts.min) 이어지고 두 마리 넘게 끼면 '장면'으로 센다.
// 화면이 없어도 돈다(node). 무작위는 seed 하나로 — 같은 seed면 같은 산책로.
(function (root) {
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // 그림 컷 차례: 0 앉기 · 1·2 걷기 · 3·4·5 하는 일 · 6 뿌듯 · 7 앗 · 8 잠
  var ROLES = {
    boss: { name: '사장님', acts: [['read', '서류 보기', '서류를 봤다'], ['stamp', '도장 찍기', '도장을 찍었다'], ['call', '전화 받기', '전화로 불렀다']] },
    chef: { name: '요리사', acts: [['stir', '간 보기', '간을 봤다'], ['fry', '볶기', '볶았다'], ['serve', '냄비 들기', '한 냄비 내왔다']] },
    housewife: { name: '살림꾼', acts: [['fold', '빨래 개기', '빨래를 갰다'], ['vac', '청소기', '청소기를 돌렸다'], ['shop', '장 보기', '장을 봐 왔다']] },
    rider: { name: '라이더', acts: [['ride', '출발', '스쿠터로 달렸다'], ['carry', '달리기', '배달했다'], ['ring', '벨 누르기', '벨을 눌렀다']] }
  };
  var THING = { paper: '흩어진 서류', flour: '밀가루', leaves: '낙엽', box: '상자', dish: '냄비', basket: '장바구니', stack: '갠 빨래', towels: '흩어진 빨래' };
  // 한마디 — 상황(무엇 때문에)에 따라 고른다. 없으면 그 일의 기본 말
  var SAY = {
    'boss.read': ['이 보고서, 간식 얘기가 없네.'], 'boss.stamp': ['결재.'], 'boss.call': ['전원 집합. 회의다.'],
    'boss.stamp.dish': ['회식 승인.'], 'boss.stamp.box': ['배달 확인. 도장 쾅.'], 'boss.stamp.basket': ['장 본 값, 승인.'], 'boss.stamp.stack': ['빨래 상태 양호.'],
    'boss.read.paper': ['내 서류가 왜 여기 있지.'],
    'chef.stir': ['음, 조금 더 끓이자.'], 'chef.fry': ['불 조심! 물러나.'], 'chef.serve': ['다 됐다. 뜨거우니까 불어.'], 'chef.fry.basket': ['재료 왔다. 불 올려!'],
    'housewife.fold': ['양말 한 짝 어디 갔어.'], 'housewife.vac': ['발 들어. 지나간다.'], 'housewife.shop': ['대파가 싸더라.'],
    'housewife.vac.paper': ['서류는 서류함에!'], 'housewife.vac.flour': ['누가 밀가루를 쏟았어.'], 'housewife.vac.leaves': ['낙엽은 내가 치운다.'], 'housewife.vac.towels': ['방금 갠 건데!'],
    'rider.ride': ['간식 배달 갑니다!'], 'rider.carry': ['식기 전에 간다!'], 'rider.ring': ['배달 왔습니다!'],
    'rider.carry.dish': ['냄비 배달, 식기 전에!'], 'rider.carry.stack': ['빨래도 배달돼요.'], 'rider.carry.basket': ['장바구니 퀵이요!'],
    oops: { boss: ['앗, 서류가!'], chef: ['앗, 밀가루!'], housewife: ['으악, 깜짝이야!'], rider: ['어어, 상자!'] },
    chase: ['저거 뭐야! 잡아!', '거기 서!'], sniff: ['킁킁. 이 냄새는…', '맛있는 냄새다.'], roll: ['푹신하다!', '여기 내 자리.'], gather: ['네, 갑니다.', '회의요? 간식 나와요?'],
    sleep: ['…잠깐 눈만.'], proud: ['봤지?', '오늘 일 잘했다.']
  };

  // 조사 — 받침이 있으면 이·을, 없으면 가·를
  function bat(w) { var c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
  function sub(role) { var n = ROLES[role].name; return n + (bat(n) ? '이' : '가'); }
  function obj(kind) { var n = THING[kind]; return n + (bat(n) ? '을' : '를'); }

  function create(opts) {
    opts = opts || {};
    var R = rng(opts.seed || 1), on = opts.rules || {};
    function rule(k) { return on[k] !== false; }
    var W = { t: 0, dogs: [], things: [], events: [], scenes: [], fx: [], hearts: 0, passers: [], cart: 84, leaf: 12, watchers: opts.watchers || 12 };
    var chains = {}, nid = 1, minDepth = opts.min || 4, nextWorld = 3 + R() * 4;
    function pick(a) { return a[Math.floor(R() * a.length)]; }
    function clamp(x) { return Math.max(6, Math.min(94, x)); }

    (opts.dogs || []).forEach(function (o, i) {
      W.dogs.push({ id: i, role: o.role, breed: o.breed || '', mine: !!o.mine, x: o.x != null ? o.x : 14 + i * (72 / Math.max(1, (opts.dogs.length - 1))),
        dir: 1, frame: 0, busy: 0, rest: 1 + R() * 2, goal: null, carry: null, energy: 6 + Math.floor(R() * 5), immune: 0, act: '', fast: false });
    });

    // ── 일 적기 ──
    function ev(kind, d, x, cause, txt, extra) {
      var c = cause ? W.events[cause - 1] : null;
      var e = { id: W.events.length + 1, t: W.t, kind: kind, by: d ? d.id : -1, role: d ? d.role : '', x: x, cause: c ? c.id : 0,
        depth: (c ? c.depth : 0) + (d ? 1 : 0), root: c ? c.root : W.events.length + 1, txt: txt };
      if (extra) for (var k in extra) e[k] = extra[k];
      W.events.push(e);
      var ch = chains[e.root] || (chains[e.root] = { root: e.root, depth: 0, leaf: e.id, last: W.t, dogs: {}, n: 0, hearts: 0, done: false });
      ch.last = W.t; if (d) { ch.dogs[d.id] = 1; ch.n++; }
      if (e.depth > ch.depth) { ch.depth = e.depth; ch.leaf = e.id; }
      if (d && e.depth >= 2) {   // 구경꾼 하트(흉내) — 이어질수록 조금 더
        var h = Math.round(Math.min(e.depth, 6) * (0.4 + R() * 0.8) * W.watchers / 12);
        if (h) { ch.hearts += h; W.hearts += h; W.fx.push({ type: 'heart', n: h, x: x }); }
      }
      return e;
    }
    function say(d, key, sub) {
      var a = (sub && SAY[key + '.' + sub]) || SAY[key]; if (!a) return;
      if (!Array.isArray(a)) a = a[d.role] || [];
      if (a.length) W.fx.push({ type: 'say', dog: d.id, text: pick(a) });
    }
    function thing(kind, x, e, o) {
      var th = { id: nid++, kind: kind, x: clamp(x), ev: e ? e.id : 0, mess: kind === 'paper' || kind === 'flour' || kind === 'leaves' || kind === 'towels',
        soft: kind === 'stack' || kind === 'leaves', stamped: false, delivered: false, held: false, by: -1, until: W.t + 45 };
      if (o) for (var k in o) th[k] = o[k];
      W.things.push(th); return th;
    }
    function drop(th) { var i = W.things.indexOf(th); if (i >= 0) W.things.splice(i, 1); }
    function near(x, list, r, ok) {
      var best = null, bd = r;
      list.forEach(function (o) { var dd = Math.abs(o.x - x); if (dd <= bd && (!ok || ok(o))) { bd = dd; best = o; } });
      return best;
    }
    function free(th) { return !th.held; }
    function doAct(d, frame, dur, act) { d.frame = frame; d.busy = W.t + dur; d.act = act || ''; d.goal = null; d.fast = false; d.rest = 0.5 + R() * 1.6; }
    function go(d, x, fast, arrive) { d.goal = { x: clamp(x), arrive: arrive }; d.fast = !!fast; }

    // ── 퍼지는 것: 소리 · 움직임 · 냄새 ──
    function noise(e, x, r, p, src) {
      if (!rule('noise')) return;
      W.dogs.forEach(function (d) {
        if (d === src || Math.abs(d.x - x) > r || d.immune > W.t || R() > p) return;
        startle(d, e);
      });
    }
    function startle(d, e) {
      d.immune = W.t + 7;
      var o = ev('oops', d, d.x, e.id, sub(d.role) + ' 깜짝 놀랐다');
      say(d, 'oops');
      if (d.carry) { var th = d.carry; th.held = false; th.x = clamp(d.x + (R() < 0.5 ? -5 : 5)); th.ev = o.id; th.delivered = false; d.carry = null; }
      else if (d.role === 'boss') thing('paper', d.x + 6, o);
      else if (d.role === 'chef') thing('flour', d.x + 5, o);
      doAct(d, 7, 1.5, 'oops');
    }
    function motion(e, target, p) {
      if (!rule('motion')) return;
      W.dogs.forEach(function (d) {
        if (d.busy > W.t || d.goal || d.carry || Math.abs(d.x - target.x) > 45 || R() > p) return;
        var c = ev('chase', d, d.x, e.id, sub(d.role) + ' 쫓아갔다'); say(d, 'chase'); d.energy--;
        go(d, target.x, true, function () { if (target.fly) target.fly(c); doAct(d, 6, 1.2, 'proud'); });
        d.goal.follow = target;
      });
    }
    function smell(e, x, r, p, src) {
      if (!rule('smell')) return;
      W.dogs.forEach(function (d) {
        if (d === src || d.role === 'chef' || d.busy > W.t || d.goal || d.carry || Math.abs(d.x - x) > r || Math.abs(d.x - x) < 6 || R() > p) return;
        go(d, x + (d.x < x ? -6 : 6), false, function () { ev('sniff', d, d.x, e.id, sub(d.role) + ' 냄새 맡으러 왔다'); say(d, 'sniff'); doAct(d, 0, 1.4, 'sniff'); });
      });
    }

    // ── 역할이 하는 일 ──
    var DO = {
      read: function (d, cause, th) {
        var e = ev('read', d, d.x, cause, '사장님이 서류를 봤다'); say(d, 'boss.read', th && th.kind); if (th) drop(th);
        d.energy -= 2; doAct(d, 3, 2, 'read');
      },
      stamp: function (d, cause, th) {
        var e = ev('stamp', d, d.x, cause, '사장님이 ' + (th ? THING[th.kind] + '에 ' : '') + '도장을 찍었다'); say(d, 'boss.stamp', th && th.kind);
        if (th) { th.stamped = true; th.ev = e.id; }
        noise(e, d.x, 12, 0.3, d); d.energy--; doAct(d, 4, 1.8, 'stamp');
      },
      call: function (d, cause) {
        var e = ev('call', d, d.x, cause, '사장님이 전화로 불렀다'); say(d, 'boss.call'); doAct(d, 5, 2, 'call');
        W.dogs.forEach(function (o) {
          if (o === d || o.goal || o.carry || Math.abs(o.x - d.x) > 45 || R() > 0.6) return;
          var wake = o.act === 'sleep' && o.busy > W.t; if (o.busy > W.t && !wake) return;
          go(o, d.x + (o.x < d.x ? -9 : 9), false, function () { ev('gather', o, o.x, e.id, sub(o.role) + ' 불려 왔다'); say(o, 'gather'); doAct(o, 0, 1.6, 'gather'); });
          if (wake) o.busy = 0;
        });
      },
      stir: function (d, cause) { var e = ev('stir', d, d.x, cause, '요리사가 간을 봤다'); say(d, 'chef.stir'); smell(e, d.x, 22, 0.35, d); doAct(d, 3, 2, 'stir'); },
      fry: function (d, cause, th) {
        var e = ev('fry', d, d.x, cause, '요리사가 ' + (th ? '받은 재료로 ' : '') + '볶았다'); say(d, 'chef.fry', th && th.kind); if (th) drop(th);
        thing('dish', d.x + 4, e, { by: d.id }); smell(e, d.x, 38, 0.6, d); noise(e, d.x, 9, 0.2, d); d.energy--; doAct(d, 4, 2.2, 'fry');
      },
      serve: function (d, cause, th) {   // 냄비를 들고 가까운 개에게(사장님 먼저)
        var to = near(d.x, W.dogs, 60, function (o) { return o !== d && o.role === 'boss'; }) || near(d.x, W.dogs, 60, function (o) { return o !== d; });
        if (!th || !to) { var e0 = ev('serve', d, d.x, cause, '요리사가 한 냄비 내왔다'); say(d, 'chef.serve'); smell(e0, d.x, 30, 0.5, d); doAct(d, 5, 1.8, 'serve'); return; }
        th.held = true; d.carry = th; d.frame = 5;
        go(d, to.x + (d.x < to.x ? -7 : 7), false, function () {
          var e = ev('serve', d, d.x, cause, '요리사가 ' + ROLES[to.role].name + '에게 한 냄비 내왔다'); say(d, 'chef.serve');
          th.held = false; th.x = d.x; th.ev = e.id; th.delivered = true; th.to = to.id; d.carry = null; smell(e, d.x, 26, 0.5, d); doAct(d, 5, 1.6, 'serve');
        });
      },
      fold: function (d, cause) { var e = ev('fold', d, d.x, cause, '살림꾼이 빨래를 갰다'); say(d, 'housewife.fold'); thing('stack', d.x + 5, e, { by: d.id }); doAct(d, 3, 2.2, 'fold'); },
      vac: function (d, cause, th) {
        var e = ev('vac', d, d.x, cause, '살림꾼이 ' + (th ? obj(th.kind) + ' ' : '') + '청소기로 치웠다'); say(d, 'housewife.vac', th && th.kind); if (th) drop(th);
        noise(e, d.x, 26, 0.6, d); d.energy--; doAct(d, 4, 2.2, 'vac');
      },
      shop: function (d, cause) {   // 수레까지 가서 장바구니를 들고, 요리사가 있으면 그 앞에 놓는다
        go(d, W.cart - 8, false, function () {
          var e = ev('shop', d, d.x, cause, '살림꾼이 장을 봤다'); say(d, 'housewife.shop');
          var th = thing('basket', d.x, e, { by: d.id, held: true }); d.carry = th; d.frame = 5;
          var chef = near(d.x, W.dogs, 100, function (o) { return o.role === 'chef'; });
          go(d, chef ? chef.x + 8 : 20 + R() * 50, false, function () {
            var e2 = ev('bring', d, d.x, e.id, '살림꾼이 장바구니를 ' + (chef ? '요리사 앞에 ' : '') + '내려놨다');
            th.held = false; th.x = d.x; th.ev = e2.id; d.carry = null; doAct(d, 6, 1.2, 'proud');
          });
        });
      },
      ride: function (d, cause) {
        var e = ev('ride', d, d.x, cause, '라이더가 스쿠터로 달렸다'); say(d, 'rider.ride'); d.frame = 3; d.energy--;
        noise(e, d.x, 20, 0.45, d); motion(e, d, 0.3);
        go(d, d.x < 50 ? 60 + R() * 30 : 10 + R() * 30, true, function () { doAct(d, 0, 0.8, ''); }); d.goal.ride = true;
      },
      carry: function (d, cause, th) {   // 놓인 물건을 집어 가장 먼 개에게
        if (!th) { var e0 = ev('carry', d, d.x, cause, '라이더가 빈 배달통으로 달렸다'); say(d, 'rider.carry'); go(d, 10 + R() * 80, true, function () { doAct(d, 0, 0.8, ''); }); d.frame = 4; return; }
        go(d, th.x, true, function () {
          if (th.held || W.things.indexOf(th) < 0) { doAct(d, 0, 0.6, ''); return; }
          var to = null, far = -1; W.dogs.forEach(function (o) { if (o !== d && o.id !== th.by && Math.abs(o.x - d.x) > far) { far = Math.abs(o.x - d.x); to = o; } });
          if (!to) { doAct(d, 0, 0.6, ''); return; }
          var e = ev('carry', d, d.x, th.ev || cause, '라이더가 ' + obj(th.kind) + ' 실었다'); say(d, 'rider.carry', th.kind);
          th.held = true; d.carry = th; d.energy--; noise(e, d.x, 16, 0.35, d);
          go(d, to.x + (d.x < to.x ? -8 : 8), true, function () {
            var e2 = ev('ring', d, d.x, e.id, '라이더가 ' + ROLES[to.role].name + '에게 ' + obj(th.kind) + ' 배달했다'); say(d, 'rider.ring');
            th.held = false; th.x = d.x; th.ev = e2.id; th.delivered = true; th.to = to.id; d.carry = null; noise(e2, d.x, 10, 0.25, d); doAct(d, 5, 1.6, 'ring');
          });
          d.goal.ride = true;
        });
      },
      ring: function (d, cause) {
        var e = ev('ring', d, d.x, cause, '라이더가 벨을 눌렀다'); say(d, 'rider.ring'); noise(e, d.x, 14, 0.35, d); doAct(d, 5, 1.6, 'ring');
      }
    };

    // ── 가만히 있을 때 무엇을 할지 — 보이는 물건이 먼저, 없으면 혼자 하는 일 ──
    function think(d) {
      if (d.energy <= 0) { ev('sleep', d, d.x, 0, sub(d.role) + ' 졸았다'); say(d, 'sleep'); d.energy = 7 + Math.floor(R() * 4); doAct(d, 8, 5 + R() * 3, 'sleep'); return; }
      var th, x = d.x;
      if (rule('soft') && (th = near(x, W.things, 12, function (o) { return o.soft && free(o) && o.by !== d.id; })) && R() < 0.3) {
        return go(d, th.x, false, function () {
          if (W.things.indexOf(th) < 0 || th.held) return doAct(d, 0, 0.5, '');
          var e = ev('roll', d, d.x, th.ev, sub(d.role) + ' ' + THING[th.kind] + ' 위에서 뒹굴었다'); say(d, 'roll');
          if (th.kind === 'stack') th.kind = 'towels'; th.soft = false; th.mess = true; th.ev = e.id; doAct(d, 8, 2, 'roll');
        });
      }
      if (!rule('role')) return idle(d);
      if (d.role === 'boss') {
        if ((th = near(x, W.things, 42, function (o) { return free(o) && !o.stamped && !o.mess; }))) return go(d, th.x - 6, false, function () { if (W.things.indexOf(th) >= 0 && free(th)) DO.stamp(d, th.ev, th); else doAct(d, 0, 0.5, ''); });
        if ((th = near(x, W.things, 30, function (o) { return o.kind === 'paper'; })) && R() < 0.5) return go(d, th.x - 5, false, function () { if (W.things.indexOf(th) >= 0) DO.read(d, th.ev, th); else doAct(d, 0, 0.5, ''); });
      } else if (d.role === 'chef') {
        if ((th = near(x, W.things, 50, function (o) { return o.kind === 'basket' && free(o); }))) return go(d, th.x - 6, false, function () { if (W.things.indexOf(th) >= 0 && free(th)) DO.fry(d, th.ev, th); else doAct(d, 0, 0.5, ''); });
        if ((th = near(x, W.things, 14, function (o) { return o.kind === 'dish' && free(o) && !o.delivered && o.by === d.id; })) && R() < 0.6) return DO.serve(d, th.ev, th);
      } else if (d.role === 'housewife') {
        if ((th = near(x, W.things, 55, function (o) { return o.mess && free(o); }))) return go(d, th.x - 7, false, function () { if (W.things.indexOf(th) >= 0) DO.vac(d, th.ev, th); else doAct(d, 0, 0.5, ''); });
      } else if (d.role === 'rider') {
        if ((th = near(x, W.things, 55, function (o) { return free(o) && !o.mess && !o.delivered; })) && R() < 0.75) return DO.carry(d, th.ev, th);
      }
      idle(d);
    }
    function idle(d) {
      var r = R();
      if (d.role === 'boss') { if (r < 0.3) return DO.read(d, 0); if (r < 0.45) return DO.call(d, 0); if (r < 0.55) return DO.stamp(d, 0); }
      if (d.role === 'chef') { if (r < 0.25) return DO.stir(d, 0); if (r < 0.5) return DO.fry(d, 0); }
      if (d.role === 'housewife') { if (r < 0.25) return DO.fold(d, 0); if (r < 0.5) return DO.shop(d, 0); }
      if (d.role === 'rider') { if (r < 0.4) return DO.ride(d, 0); if (r < 0.5) return DO.ring(d, 0); }
      if (r < 0.8) return go(d, d.x + (R() - 0.5) * 50, false, function () { doAct(d, 0, 0.8 + R(), ''); });
      doAct(d, 0, 1 + R() * 1.5, '');
    }

    // ── 산책로에서 일어나는 일(개가 한 게 아님) ──
    function world() {
      var r = R(), e, x = 15 + R() * 70;
      if (r < 0.25) {
        e = ev('pigeon', null, x, 0, '비둘기가 내려앉았다');
        var p = { kind: 'pigeon', x: x, until: W.t + 12, gone: false, fly: function (c) { if (p.gone) return; p.gone = true; p.until = W.t + 1.2; ev('flew', null, p.x, c.id, '비둘기가 날아갔다'); W.fx.push({ type: 'flew', x: p.x }); } };
        W.passers.push(p); motion(e, p, 0.5);
      } else if (r < 0.4) {
        e = ev('bike', null, x, 0, '자전거가 지나갔다'); W.passers.push({ kind: 'bike', x: -10, vx: 26, until: W.t + 5 }); noise(e, x, 20, 0.35); motion(e, { x: 90 }, 0.2);
      } else if (r < 0.55) {
        e = ev('scooter', null, x, 0, '배달 오토바이가 지나갔다'); W.passers.push({ kind: 'delivery', x: 110, vx: -30, until: W.t + 5 }); noise(e, x, 30, 0.6);
        if (R() < 0.45) thing('box', x, ev('boxdrop', null, x, e.id, '상자가 하나 떨어졌다'));
      } else if (r < 0.75) {
        e = ev('cart', null, W.cart, 0, '붕어빵 수레에서 냄새가 났다'); W.fx.push({ type: 'puff', x: W.cart }); smell(e, W.cart, 40, 0.5);
      } else if (r < 0.9) {
        e = ev('wind', null, W.leaf, 0, '바람에 낙엽이 흩어졌다'); thing('leaves', W.leaf + 6 + R() * 18, e);
      } else {
        e = ev('jogger', null, x, 0, '달리는 사람이 지나갔다'); W.passers.push({ kind: 'jogger', x: -10, vx: 20, until: W.t + 6 }); motion(e, { x: 85 }, 0.35);
      }
    }

    function finish(ch) {
      ch.done = true;
      var dogs = Object.keys(ch.dogs).length;
      if (ch.depth < minDepth || dogs < 2) return;
      var path = [], e = W.events[ch.leaf - 1];
      while (e) { path.unshift(e); e = e.cause ? W.events[e.cause - 1] : null; }
      var sc = { t: W.t, depth: ch.depth, dogs: dogs, hearts: ch.hearts, path: path,
        sig: path.map(function (p) { return (p.role ? p.role + '.' : '') + p.kind; }).join('>'),
        mine: path.some(function (p) { return p.by >= 0 && W.dogs[p.by].mine; }) };
      W.scenes.push(sc); W.fx.push({ type: 'scene', scene: sc });
    }

    function step(dt) {
      W.t += dt;
      if (rule('world') && W.t >= nextWorld) { world(); nextWorld = W.t + 6 + R() * 7; }
      W.dogs.forEach(function (d) {
        if (d.goal) {
          if (d.goal.follow) d.goal.x = clamp(d.goal.follow.x);
          var dx = d.goal.x - d.x, sp = (d.fast ? 20 : 10) * dt;
          if (Math.abs(dx) <= sp) { d.x = d.goal.x; var a = d.goal.arrive; d.goal = null; d.fast = false; if (a) a(); else doAct(d, 0, 0.8, ''); }
          else { d.x += dx > 0 ? sp : -sp; d.dir = dx > 0 ? 1 : -1; if (!d.carry && !(d.goal && d.goal.ride)) d.frame = Math.floor(W.t * 6) % 2 ? 1 : 2; else if (d.goal.ride && !d.carry) d.frame = 3; else if (d.goal.ride) d.frame = 4; }
          if (d.carry) d.carry.x = d.x;
          return;
        }
        if (d.busy > W.t) return;
        if (d.frame !== 0 && !d.cmd) d.frame = 0;
        if (d.rest > 0) { d.rest -= dt; return; }
        d.act = ''; think(d);
      });
      W.passers = W.passers.filter(function (p) { if (p.vx) p.x += p.vx * dt; return p.until > W.t; });
      W.things = W.things.filter(function (th) { return th.held || th.until > W.t; });
      for (var k in chains) if (!chains[k].done && W.t - chains[k].last > 6) finish(chains[k]);
    }

    // 내가 시키기 — 우리 개가 지금 자리에서 그 일을 한다(가까운 물건이 있으면 그걸로)
    function command(id, act) {
      var d = W.dogs[id]; if (!d || !DO[act]) return;
      if (d.carry) { d.carry.held = false; d.carry = null; }
      d.goal = null; d.busy = 0;
      var th = null;
      if (act === 'stamp') th = near(d.x, W.things, 16, function (o) { return free(o) && !o.stamped; });
      if (act === 'read') th = near(d.x, W.things, 16, function (o) { return o.kind === 'paper'; });
      if (act === 'fry') th = near(d.x, W.things, 16, function (o) { return o.kind === 'basket' && free(o); });
      if (act === 'serve') th = near(d.x, W.things, 16, function (o) { return o.kind === 'dish' && free(o); });
      if (act === 'vac') th = near(d.x, W.things, 22, function (o) { return o.mess && free(o); });
      if (act === 'carry') th = near(d.x, W.things, 60, function (o) { return free(o) && !o.mess; });
      DO[act](d, th ? th.ev : 0, th);
    }
    function moveTo(id, x) { var d = W.dogs[id]; if (!d || d.carry) return; d.busy = 0; go(d, x, false, function () { doAct(d, 0, 0.6, ''); }); }

    return { W: W, step: step, command: command, moveTo: moveTo };
  }

  var API = { create: create, ROLES: ROLES, THING: THING };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.WalsonRoleStage = API;
})(typeof window !== 'undefined' ? window : this);
