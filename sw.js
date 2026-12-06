// "홈 화면에 추가"(설치)용 서비스워커(2026-09-26) + 빠른 탭 이동 캐시(2026-12-02).
//
// 2026-11-18 가르시아 "1, 2로 고쳐줘" — 폰에서 탭 이동이 느렸다. 11/15부터 탭을 옮길 때마다 화면 파일(HTML)을
// 서버에 새로 확인하고(cache: 'no-cache') 그 답을 기다렸기 때문. 그래서 화면(HTML)은 지금도 서비스워커가 손대지 않는다 —
// 크롬(123+)은 화면 요청을 서비스워커를 거치지 않고 바로 받게 길 안내(addRoutes)를 해 둔다.
//
// 2026-12-02 가르시아 "산책 완료 시 로딩이 오래 걸려 · 탭 전환 반응이 느려": GitHub Pages는 파일을 10분만 캐시하게 해서,
// 10분이 지나면 탭을 옮길 때마다 스크립트·그림 40여 개를 서버에 다시 물어보고 답을 기다렸다(휴대폰 망에선 한 번에 수백 ms).
// 이제 번호가 붙은 파일(?v= — 고치면 번호를 올리는 규칙)과 vendor/(라이브러리)·그림·글꼴은 이 휴대폰에 둔 것을 바로 쓰고,
// 받은 지 6시간이 넘었으면 뒤에서 조용히 새것을 받아 둔다(stale-while-revalidate) — 번호를 깜빡하고 안 올린 파일·바꾼 그림도 그 다음 번엔 새것이 된다.
// 번호 없는 파일·화면(HTML)·서버 요청(Supabase 등)은 예전처럼 브라우저에 맡긴다.
// 미리 받아 두기: 화면이 {type:'warm', pages:[...]}를 보내면 그 화면들이 쓰는 번호 붙은 파일을 미리 받아 둔다
// (산책 중엔 하늘·산책 끝, 탭 화면에선 다른 탭 — 처음 한 번 느린 것도 줄이려고).
var CACHE = 'walson-static-1';
var PAGES = 'walson-pages-2';   // 탭 화면 파일 — 번호가 없어 static과 따로(지울 때 헷갈리지 않게)
// 12/06 아이폰 "버튼 터치가 안 먹힘 · 시간이 지나 다시 켜도" — 이름을 올려 예전에 둔 탭 화면(12/05에 고친 아지트 html 터치 막기가 남은 판 등)을
// 새 서비스워커가 켜지는 즉시 버린다. 둔 화면을 꺼낼 땐 그 화면이 부르는 번호 붙은 파일이 이 휴대폰에 다 있을 때만(아래 complete) —
// 예전 번호가 지워졌으면 서버는 번호를 무시하고 새 파일을 주므로 예전 화면 + 새 스크립트가 섞인다
var FONT_HOSTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

// 2026-12-03 가르시아 "탭 이동이 느리게 느껴져" → C안: 탭 네 화면(아지트·산책·동네·워킹패스)의 화면 파일(HTML)도 이 휴대폰에 두고
// 바로 보여 준 뒤 뒤에서 늘 새것을 받아 둔다 — 탭마다 GitHub까지 다녀오던 시간이 없어지고, 새 배포는 그다음 번 열 때 보인다.
// 그래서 11/18의 '화면 이동은 서비스워커를 거치지 않게'(addRoutes) 길 안내는 뺐다. 다른 화면(HTML)은 예전처럼 브라우저가 받는다.
var TAB_PAGES = /\/(index|azit|town|my-card)\.html$/;
self.addEventListener('install', function (event) {
  self.skipWaiting();
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== PAGES; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function cacheable(url) {
  if (url.origin === self.location.origin) {
    if (/\.html?$/.test(url.pathname) || url.pathname.slice(-1) === '/') return false;
    // 그림·글꼴도(아지트 한 번 열 때 그림이 300장 넘게 — 12/02 측정) — 고치면 다음 번에 새것으로 바뀐다(뒤에서 받아 둠)
    return /[?&]v=/.test(url.search) || url.pathname.indexOf('/vendor/') >= 0 || /\.(webp|png|jpe?g|gif|svg|woff2?)$/i.test(url.pathname);
  }
  return FONT_HOSTS.indexOf(url.hostname) >= 0;
}
// 같은 파일의 예전 번호는 지운다(캐시가 끝없이 커지지 않게)
function putFresh(cache, req, res) {
  var u = new URL(req.url);
  if (!/[?&]v=/.test(u.search)) return cache.put(req, res);   // 번호 없는 그림은 지울 예전 판이 없다
  return cache.keys().then(function (ks) {
    ks.forEach(function (k) { var ku = new URL(k.url); if (ku.origin === u.origin && ku.pathname === u.pathname && ku.search !== u.search) cache.delete(k); });
    return cache.put(req, res);
  });
}
// 받은 때를 응답 머리(x-walson-at)에 적어 둔다 — 6시간 안엔 뒤에서 다시 묻지 않는다(그림 300장을 열 때마다 다시 받지 않게)
var FRESH_MS = 6 * 3600 * 1000;
function stamp(res) {
  if (res.type === 'opaque') return res;   // 다른 곳 글꼴 — 머리를 못 바꾼다(글꼴은 거의 안 바뀌니 그대로)
  var h = new Headers(res.headers); h.set('x-walson-at', String(Date.now()));
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
function refresh(cache, req) {
  return fetch(req).then(function (res) {
    if (res && (res.ok || res.type === 'opaque')) { var keep = stamp(res.clone()); return putFresh(cache, req, keep).then(function () { return res; }); }
    return res;
  });
}
function stale(hit) {
  if (hit.type === 'opaque') return false;
  var at = +hit.headers.get('x-walson-at') || 0;
  return Date.now() - at > FRESH_MS;
}

// 둔 화면이 부르는 번호 붙은 파일(같은 곳)이 캐시에 다 있는지 — 하나라도 없으면 false
function complete(hit) {
  return hit.clone().text().then(function (html) {
    var urls = {}, re = /(?:src|href)=["']([^"']+[?&]v=[^"']*)["']|from\s+['"]([^'"]+[?&]v=[^'"]*)['"]/g, m;
    while ((m = re.exec(html))) {
      try { var u = new URL(m[1] || m[2], hit.url || self.location.href); if (u.origin === self.location.origin) urls[u.href] = 1; } catch (e) { /* 건너뜀 */ }
    }
    return caches.open(CACHE).then(function (cache) {
      return Promise.all(Object.keys(urls).map(function (h) { return cache.match(h); }));
    }).then(function (hits) { return hits.every(Boolean); });
  }).catch(function () { return false; });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url; try { url = new URL(req.url); } catch (e) { return; }
  // 탭 화면: 물음표 뒤 글자가 없을 때만(?sample=on·?first=1 같은 건 예전처럼) — 둔 게 있으면 바로, 늘 뒤에서 새것
  if (req.mode === 'navigate' && url.origin === self.location.origin && !url.search && TAB_PAGES.test(url.pathname) && url.pathname.indexOf('/sample/') < 0) {
    var key = new Request(url.origin + url.pathname);
    event.respondWith(caches.open(PAGES).then(function (cache) {
      var fresh = fetch(req).then(function (res) {
        if (res && res.ok && !res.redirected) return cache.put(key, res.clone()).then(function () { return res; });
        return res;
      });
      return cache.match(key).then(function (hit) {
        if (!hit) return fresh;
        return complete(hit).then(function (ok) {
          if (ok) { event.waitUntil(fresh.catch(function () {})); return hit; }
          return fresh.catch(function () { return hit; });   // 파일이 모자라면 새 화면 — 오프라인이면 그래도 둔 것
        });
      });
    }));
    return;
  }
  if (!cacheable(url)) return;   // respondWith를 부르지 않는다 — 브라우저가 서비스워커가 없을 때와 똑같이 받는다
  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(req).then(function (hit) {
      if (hit) {
        if (stale(hit)) event.waitUntil(refresh(cache, req).then(function () {}, function () {}));
        return hit;
      }
      return refresh(cache, req);
    });
  }));
});

// 미리 받아 두기 — 화면 파일을 읽어 그 안의 번호 붙은 파일(스크립트·스타일·import)을 받아 캐시에 넣는다
self.addEventListener('message', function (event) {
  var d = event.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.pages)) return;
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return Promise.all(d.pages.slice(0, 8).map(function (page) {
      var base = new URL(page, self.location.href);
      return fetch(base).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
        var urls = {}, re = /(?:src|href)=["']([^"']+)["']|from\s+['"]([^'"]+)['"]/g, m;
        while ((m = re.exec(html))) {
          var s = m[1] || m[2]; if (!s || /^(data:|#|mailto:|javascript:)/.test(s)) continue;
          try { var u = new URL(s, base); if (cacheable(u) && u.origin === self.location.origin) urls[u.href] = 1; } catch (e) { /* 건너뜀 */ }
        }
        return Promise.all(Object.keys(urls).map(function (href) {
          var rq = new Request(href);
          return cache.match(rq).then(function (hit) { return hit || refresh(cache, rq).catch(function () {}); });
        }));
      }).catch(function () {});
    }));
  }));
});
