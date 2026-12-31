// 우리 개가 먼저 꺼내는 한마디 — 앱 쪽 연결(12/30 가르시아 "앱에 넣기"). 계산은 dog-news.js(WalsonDogNews), 여기는 읽고 적는 일만.
// 적는 곳: 이 휴대폰의 walson_news_v1 한 칸(지난번 연 때 · 꺼낸 일 · 쉬는 문장 · 소품/간식 메모). 서버·통계로 보내지 않는다 — 카카오 백업은 실을 칸 목록(cloud-backup.js ALLOW)에 없고,
//   기록 옮기기(파일·옮기기 번호)는 backup.js SKIP에 넣어 뺐다. 잃어도 같은 말이 한 번 더 나올 뿐. 산책은 있는 기록(WalsonStore.walks)을 읽기만, '며칠 만에'는 앱을 연 날(walson_visit_days — [산책]만 연 날도 셈)을 읽기만.
// 쓰는 곳: azit.html — 열 때 open(+ 처음 한 번 seed) → 마중·첫 톡에서 peek → 말풍선이 뜨면 said · 소품을 처음 놓거나 간식을 먹으면 note
(function (root) {
  function make(N, env) {
    var KEY = 'walson_news_v1', VISITS = 'walson_visit_days', SAMPLE = 'petwalk_sample_mode', TRIAL = 'walson_trial_backup', PUT = 300, mem = null;
    function get(k) { try { return env.get(k); } catch (e) { return null; } }
    function on() { return get(SAMPLE) !== '1' && !get(TRIAL); }   // 샘플 모드·5분 체험(지어낸 기록)에선 말하지도 적지도 않음
    // 저장 한 칸 = 말 장치 상태(dog-news.js) + put 적어 둔 소품(한 번만 적으려고) + seeded 처음 켠 날 갖고 있던 소품을 적어 둠
    function load() {
      var raw = mem;
      if (!raw) { try { raw = JSON.parse(get(KEY) || 'null'); } catch (e) { raw = null; } }
      var o = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
      return { s: N.clean(o), put: (Array.isArray(o.put) ? o.put : []).filter(function (x) { return typeof x === 'string'; }).slice(-PUT), seeded: !!o.seeded };
    }
    function store(d) {
      var o = d.s; o.put = d.put.slice(-PUT); if (d.seeded) o.seeded = 1;
      try { env.set(KEY, JSON.stringify(o)); mem = null; } catch (e) { mem = o; }   // 저장이 막히면 켜 둔 동안만 기억
    }
    function lastVisit(now) {   // 오늘 전에 마지막으로 앱을 연 날(그날 낮) — 없으면 0
      var today = N.dayOf(now), best = 0, list;
      try { list = JSON.parse(get(VISITS) || '[]'); } catch (e) { list = []; }
      (Array.isArray(list) ? list : []).forEach(function (d) {
        var t = typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? Date.parse(d + 'T12:00:00') : 0;
        if (t > best && N.dayOf(t) < today) best = t;
      });
      return best;
    }
    // 화면을 열 때·다른 앱에서 돌아올 때 — 며칠 만인지 재고 낡은 메모를 버림
    function open(now) {
      if (!on()) return;
      var d = load(), prev = lastVisit(now);
      if (prev && (!d.s.open || N.dayOf(d.s.open) < N.dayOf(prev))) d.s.open = prev;
      d.s = N.visit(d.s, now); store(d);
    }
    // 오늘 꺼낼 한마디({ kind, key, line, text }) — 없으면 null. 보기만 해선 안 닫힌다
    function peek(now) {
      if (!on()) return null;
      try { return N.next({ now: now, walks: env.walks(), state: load().s }); } catch (e) { return null; }
    }
    function said(pick, now) { if (!on() || !pick) return; var d = load(); d.s = N.done(d.s, pick, now); store(d); }   // 말풍선이 정말 떴을 때
    // 'treat' 간식을 먹음 · 'item' 소품을 처음 놓음(id — 같은 소품은 한 번만: 뺐다 다시 넣는 건 새 소품이 아님)
    function note(kind, now, id) {
      if (!on()) return;
      var d = load();
      if (kind === 'item' && id) { if (d.put.indexOf(id) >= 0) return; d.put.push(id); }
      d.s = N.note(d.s, kind, now); store(d);
    }
    // 처음 켠 날 한 번 — 그때 이미 갖고 있던 소품은 새 소품이 아니다
    function seed(ids) {
      if (!on()) return;
      var d = load(); if (d.seeded) return;
      (Array.isArray(ids) ? ids : []).forEach(function (id) { if (typeof id === 'string' && d.put.indexOf(id) < 0) d.put.push(id); });
      d.seeded = true; store(d);
    }
    return { open: open, peek: peek, said: said, note: note, seed: seed };
  }
  if (typeof module === 'object' && module.exports) { module.exports = { make: make }; return; }
  if (!root.WalsonDogNews) return;
  root.WalsonDogNewsApp = make(root.WalsonDogNews, {
    get: function (k) { return localStorage.getItem(k); },
    set: function (k, v) { localStorage.setItem(k, v); },
    walks: function () { var S = root.WalsonStore; return !S ? [] : S.walksSeen ? S.walksSeen() : S.walks(); }   // 읽기만(12/31) — 톡 할 때마다 기록을 다시 풀지 않게
  });
})(typeof window !== 'undefined' ? window : this);
