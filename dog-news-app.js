// 우리 개가 먼저 꺼내는 한마디 — 앱 쪽 연결(12/30 가르시아 "앱에 넣기"). 계산은 dog-news.js(WalsonDogNews), 여기는 읽고 적는 일만.
// 적는 곳: 이 휴대폰의 walson_news_v1 한 칸(지난번 연 때 · 꺼낸 일 · 쉬는 문장 · 소품/간식 메모). 서버·통계로 보내지 않는다(카카오 백업은 실을 칸 목록 cloud-backup.js ALLOW에 없어 안 실림).
//   [기록 옮기기] 파일에는 다른 칸처럼 같이 담긴다(내가 갖고 다니는 파일) — 잃어도 같은 말이 한 번 더 나올 뿐. 산책은 있는 기록(WalsonStore.walks)을 읽기만, '며칠 만에'는 앱을 연 날(walson_visit_days — [산책]만 연 날도 셈)을 읽기만.
// 쓰는 곳: azit.html — 열 때 open → 마중·첫 톡에서 peek → 말풍선이 뜨면 said · 소품을 처음 놓거나 간식을 먹으면 note
(function (root) {
  function make(N, env) {
    var KEY = 'walson_news_v1', VISITS = 'walson_visit_days', SAMPLE = 'petwalk_sample_mode', mem = null;
    function get(k) { try { return env.get(k); } catch (e) { return null; } }
    function on() { return get(SAMPLE) !== '1'; }   // 샘플 모드(지어낸 기록)에선 말하지도 적지도 않음
    function read() {
      if (mem) return N.clean(mem);
      try { return N.clean(JSON.parse(get(KEY) || 'null')); } catch (e) { return N.blank(); }
    }
    function write(s) { try { env.set(KEY, JSON.stringify(s)); mem = null; } catch (e) { mem = s; } }   // 저장이 막히면 켜 둔 동안만 기억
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
      var s = read(), prev = lastVisit(now);
      if (prev && (!s.open || N.dayOf(s.open) < N.dayOf(prev))) s.open = prev;
      write(N.visit(s, now));
    }
    // 오늘 꺼낼 한마디({ kind, key, line, text }) — 없으면 null. 보기만 해선 안 닫힌다
    function peek(now) {
      if (!on()) return null;
      try { return N.next({ now: now, walks: env.walks(), state: read() }); } catch (e) { return null; }
    }
    function said(pick, now) { if (on() && pick) write(N.done(read(), pick, now)); }   // 말풍선이 정말 떴을 때
    function note(kind, now) { if (on()) write(N.note(read(), kind, now)); }   // 'item' 소품을 처음 놓음 · 'treat' 간식을 먹음
    return { open: open, peek: peek, said: said, note: note };
  }
  if (typeof module === 'object' && module.exports) { module.exports = { make: make }; return; }
  if (!root.WalsonDogNews) return;
  root.WalsonDogNewsApp = make(root.WalsonDogNews, {
    get: function (k) { return localStorage.getItem(k); },
    set: function (k, v) { localStorage.setItem(k, v); },
    walks: function () { return root.WalsonStore && root.WalsonStore.walks ? root.WalsonStore.walks() : []; }
  });
})(typeof window !== 'undefined' ? window : this);
