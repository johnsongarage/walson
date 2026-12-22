// 스팟 편집 페이지(spot-editor.html)가 GitHub 저장소에 바로 커밋하는 부분 — 2026-11-15.
// 전역 window.SpotGitHub.
//
// 왜 이렇게: 사이트(GitHub Pages)는 서버가 없어서, 편집한 내용을 모두에게 보이게 하려면 저장소의
// spots-data.js와 spots/photos/를 바꿔 커밋해야 한다. 운영자(가르시아)의 GitHub 토큰으로 GitHub API를
// 불러 한 번에 커밋 하나를 만든다 → Pages가 다시 배포 → 몇 분 뒤 모든 사람 화면에 반영.
//
// 토큰:
//   - 운영자가 GitHub에서 직접 만든 "fine-grained" 토큰. 이 저장소 하나, Contents 읽기/쓰기만.
//   - 운영자 컴퓨터의 이 브라우저 localStorage(petwalk_admin_token)에만 둔다. 다른 데로 보내지 않는다(api.github.com만).
//   - 토큰이 있는 기기 = 운영자 기기. [동네] 지도의 "스팟 편집" 버튼은 이 기기에서만 보인다.
//   - 주의: 옛 주소(johnsongarage.co.kr) 아래의 다른 사이트(예: money-matching-excel)는 같은 출처라 거기 남은 값을 읽을 수 있다 — 그래서 권한을 이 저장소로만 좁힌다.
(function () {
  var OWNER = 'johnsongarage';   // 2026-11-15 kery27/petwalk-dasan에서 옮김
  var REPO = 'walson';
  var BRANCH = 'main';
  var DATA_PATH = 'spots-data.js';
  var PHOTO_DIR = 'spots/photos/';
  var TOKEN_KEY = 'petwalk_admin_token';
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;

  var HEADER =
    '// 동네 스팟 데이터 — 자동 생성 파일.\n' +
    '// 운영자의 스팟 편집 페이지(spot-editor.html)가 이 파일을 통째로 다시 쓴다.\n' +
    '// 손으로 고쳐도 되지만 편집 페이지로 반영하면 덮어써진다. 사진은 spots/photos/ 에 있다.\n' +
    '// 공용 시설과 가게만 넣는다 — 개인 집이나 특정인의 위치는 넣지 않는다.\n' +
    'window.PETWALK_SPOTS = [\n';

  function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch (e) { /* 무시 */ } }
  function hasToken() { return !!token(); }

  function gh(method, path, body) {
    return fetch(API + path, {
      method: method,
      headers: {
        'Authorization': 'Bearer ' + token(),
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store'
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) {
          var msg = j && j.message ? j.message : ('HTTP ' + r.status);
          if (r.status === 401) msg = '토큰이 맞지 않거나 만료됐어요';
          if (r.status === 403 || r.status === 404) msg = '이 토큰으로는 저장소에 쓸 수 없어요(' + msg + ')';
          var err = new Error(msg); err.status = r.status; throw err;
        }
        return j;
      });
    });
  }

  // UTF-8 문자열 ↔ base64
  function utf8ToB64(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    var bin = atob(b64.replace(/\s/g, '')), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // spots-data.js 읽기: 스팟 목록 + (있으면) 직접 만든 종류 목록
  function parseArray(text, marker) {
    var start = text.indexOf(marker);
    if (start < 0) return null;
    start += marker.length - 1;                 // '[' 위치
    var end = text.indexOf('\n];', start);
    if (end < 0) throw new Error('spots-data.js 모양이 예상과 달라요');
    return JSON.parse(text.slice(start, end + 2));
  }
  // 한 줄짜리 객체(window.X = {...};) 읽기 — 수호견 팝업 문구
  function parseObject(text, marker) {
    var start = text.indexOf(marker);
    if (start < 0) return null;
    start += marker.length - 1;                 // '{' 위치
    var end = text.indexOf('};\n', start);
    if (end < 0) end = text.indexOf('};', start);
    if (end < 0) throw new Error('spots-data.js 모양이 예상과 달라요');
    return JSON.parse(text.slice(start, end + 1));
  }
  function parseData(text) {
    var spots = parseArray(text, 'window.PETWALK_SPOTS = [');
    if (!spots) throw new Error('spots-data.js 모양이 예상과 달라요');
    // 예시 수호견(2026-11-17)은 파일에선 따로 두고(공개 목록에 안 섞이게), 편집 페이지에선 스팟 목록에 demo: true로 섞어 같이 고친다
    var demo = parseArray(text, 'window.PETWALK_DEMO_GUARDIANS = [');
    (demo || []).forEach(function (d) { if (d && d.id) { d.demo = true; d.source = 'demo'; spots.push(d); } });
    return {
      spots: spots,
      demoListed: !!demo,                         // 파일에 예시 목록이 있었는지(없으면 편집 페이지가 기본 예시로 시작)
      guardianText: parseObject(text, 'window.PETWALK_GUARDIAN_TEXT = {'),
      categories: parseArray(text, 'window.PETWALK_SPOT_CATEGORIES = [') || [],
      // null = 파일에 아직 없음(편집 페이지가 reward-rules.js의 기본 세 곳으로 시작한다)
      stampPlaces: parseArray(text, 'window.PETWALK_STAMP_PLACES = ['),
      // null = 파일에 아직 없음(편집 페이지가 infra-pins.js의 기본 묶음으로 시작한다)
      mapGroups: parseArray(text, 'window.PETWALK_MAP_GROUPS = [')
    };
  }
  function buildData(spots, categories, stampPlaces, mapGroups, guardianText) {
    var demo = spots.filter(function (s) { return s && s.demo; });
    spots = spots.filter(function (s) { return !(s && s.demo); });
    var body = spots.map(function (s) { return '  ' + JSON.stringify(s); }).join(',\n');
    var cats = (categories || []).map(function (c) { return '  ' + JSON.stringify(c); }).join(',\n');
    return HEADER + body + (body ? '\n' : '') + '];\n' +
      '// 운영자가 편집 페이지에서 직접 만든 종류 — { key, label, color }. 아이콘은 별표로 같다.\n' +
      'window.PETWALK_SPOT_CATEGORIES = [\n' + cats + (cats ? '\n' : '') + '];\n' +
      (stampPlaces ? '// 우리 개 발도장 장소 — { id, name, lat, lng, radiusM, kind: park|water|building }. reward-rules.js가 읽는다.\n' +
        'window.PETWALK_STAMP_PLACES = [\n' + stampPlaces.map(function (p) { return '  ' + JSON.stringify(p); }).join(',\n') +
        (stampPlaces.length ? '\n' : '') + '];\n' : '') +
      (mapGroups ? '// 지도 묶음·우선순위 — { id, label, layers: [{ key, zoom: far|mid|near, off }] }. 위에 있을수록 먼저·위에 보인다. infra-pins.js가 읽는다.\n' +
        'window.PETWALK_MAP_GROUPS = [\n' + mapGroups.map(function (g) { return '  ' + JSON.stringify(g); }).join(',\n') +
        (mapGroups.length ? '\n' : '') + '];\n' : '') +
      '// 예시 지킴이 — 사장님께 보여 드리는 예시 화면(town.html?guardian_demo=1)에만 나온다. 공개 지도·다른 화면은 읽지 않는다.\n' +
      'window.PETWALK_DEMO_GUARDIANS = [\n' + demo.map(function (d) { return '  ' + JSON.stringify(d); }).join(',\n') + (demo.length ? '\n' : '') + '];\n' +
      (guardianText ? '// 지킴이 팝업 문구·보이는 줄 — infra-pins.js가 읽는다(없는 칸은 기본값).\n' +
        'window.PETWALK_GUARDIAN_TEXT = ' + JSON.stringify(guardianText) + ';\n' : '');
  }

  // 토큰 확인: 이 저장소에 쓸 수 있는지
  function check() {
    return gh('GET', '').then(function (repo) {
      if (!repo.permissions || !repo.permissions.push) throw new Error('이 토큰은 읽기만 돼요. Contents를 "Read and write"로 만들어 주세요');
      return true;
    });
  }

  // 지금 저장소(main)의 스팟 목록과 그 커밋 sha
  function load() {
    return gh('GET', '/git/ref/heads/' + BRANCH).then(function (ref) {
      var sha = ref.object.sha;
      return gh('GET', '/contents/' + DATA_PATH + '?ref=' + sha).then(function (file) {
        var d = parseData(b64ToUtf8(file.content));
        return { spots: d.spots, categories: d.categories, stampPlaces: d.stampPlaces, mapGroups: d.mapGroups, guardianText: d.guardianText, demoListed: d.demoListed, headSha: sha };
      });
    });
  }

  function sha1Hex(b64) {
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return crypto.subtle.digest('SHA-1', bytes).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }

  // 편집한 목록을 커밋 하나로 올린다.
  //  - dataURL 사진은 spots/photos/<id>-<g|p>-<해시>.jpg 파일로 올리고 경로로 바꾼다
  //  - 목록에서 더 안 쓰는 사진 파일은 같은 커밋에서 지운다
  //  - baseSha: 편집을 시작할 때 본 커밋. 그 사이 누가(다른 컴퓨터에서) 바꿨으면 멈추고 알린다
  // categories: 직접 만든 종류 목록(spots-data.js에 같이 쓴다)
  // stampPlaces: 우리 개 발도장 장소(넘기지 않으면 파일에 쓰지 않는다)
  // mapGroups: 지도 묶음·우선순위(넘기지 않으면 파일에 쓰지 않는다)
  function publish(spots, baseSha, message, categories, stampPlaces, mapGroups, guardianText) {
    var work = JSON.parse(JSON.stringify(spots));
    var uploads = [];   // { path, b64 }
    var jobs = [];
    work.forEach(function (s) {
      [['photo', s, 'p'], ['photo', s.guardian, 'g']].forEach(function (t) {
        var holder = t[1], kind = t[2];
        if (!holder || typeof holder.photo !== 'string') return;
        var m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(holder.photo);
        if (!m) return;
        var ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        jobs.push(sha1Hex(m[2]).then(function (hex) {
          var path = PHOTO_DIR + s.id + '-' + kind + '-' + hex.slice(0, 10) + '.' + ext;
          holder.photo = path;
          uploads.push({ path: path, b64: m[2] });
        }));
      });
    });

    var headSha, baseTree;
    return Promise.all(jobs).then(function () {
      return gh('GET', '/git/ref/heads/' + BRANCH);
    }).then(function (ref) {
      headSha = ref.object.sha;
      if (baseSha && headSha !== baseSha) {
        // 저장소가 그 사이 바뀌었다 — 스팟 데이터가 바뀌었을 때만 막는다(다른 파일 커밋은 상관없음)
        return gh('GET', '/compare/' + baseSha + '...' + headSha).then(function (cmp) {
          var touched = (cmp.files || []).some(function (f) { return f.filename === DATA_PATH || f.filename.indexOf(PHOTO_DIR) === 0; });
          if (touched) throw new Error('편집을 시작한 뒤 다른 곳에서 스팟이 바뀌었어요. "다시 불러오기"로 최신을 받아서 다시 해 주세요');
        });
      }
    }).then(function () {
      return gh('GET', '/git/commits/' + headSha);
    }).then(function (commit) {
      baseTree = commit.tree.sha;
      return gh('GET', '/git/trees/' + baseTree + '?recursive=1');
    }).then(function (tree) {
      var used = {};
      work.forEach(function (s) {
        if (s.photo) used[s.photo] = true;
        if (s.guardian && s.guardian.photo) used[s.guardian.photo] = true;
      });
      var existing = (tree.tree || []).filter(function (t) { return t.type === 'blob' && t.path.indexOf(PHOTO_DIR) === 0; });
      var deletions = existing.filter(function (t) { return !used[t.path]; }).map(function (t) {
        return { path: t.path, mode: '100644', type: 'blob', sha: null };
      });
      var have = {};
      existing.forEach(function (t) { have[t.path] = true; });
      var newFiles = uploads.filter(function (u, i, arr) {
        return !have[u.path] && arr.findIndex(function (x) { return x.path === u.path; }) === i;
      });
      // 사진 blob 만들기 → 데이터 파일 blob → 새 트리
      return Promise.all(newFiles.map(function (u) {
        return gh('POST', '/git/blobs', { content: u.b64, encoding: 'base64' }).then(function (b) {
          return { path: u.path, mode: '100644', type: 'blob', sha: b.sha };
        });
      })).then(function (photoEntries) {
        return gh('POST', '/git/blobs', { content: utf8ToB64(buildData(work, categories, stampPlaces, mapGroups, guardianText)), encoding: 'base64' }).then(function (b) {
          return photoEntries.concat(deletions, [{ path: DATA_PATH, mode: '100644', type: 'blob', sha: b.sha }]);
        });
      });
    }).then(function (entries) {
      return gh('POST', '/git/trees', { base_tree: baseTree, tree: entries });
    }).then(function (newTree) {
      if (newTree.sha === baseTree) return { headSha: headSha, spots: work, nothing: true };
      return gh('POST', '/git/commits', { message: message || '[spots] 동네 스팟 갱신 (편집 페이지)', tree: newTree.sha, parents: [headSha] })
        .then(function (c) { return gh('PATCH', '/git/refs/heads/' + BRANCH, { sha: c.sha }).then(function () { return c; }); })
        .then(function (c) { return { headSha: c.sha, spots: work, commitUrl: c.html_url }; });
    });
  }

  // 파일 하나를 통째로 다시 쓴다(11/28 모델하우스 배치 showrooms-data.js — azit.html?house=edit).
  // 지금 main의 그 파일 sha를 받아 그 위에 커밋 하나. 그 사이 누가 바꿨어도 받은 sha 기준이라 GitHub가 막지 않는다(파일 하나라 마지막 저장이 이김).
  function putFile(path, text, message) {
    return gh('GET', '/contents/' + path + '?ref=' + BRANCH).catch(function () { return {}; }).then(function (f) {
      var body = { message: message, content: utf8ToB64(text), branch: BRANCH };
      if (f && f.sha) body.sha = f.sha;
      return gh('PUT', '/contents/' + path, body);
    });
  }
  window.SpotGitHub = {
    OWNER: OWNER, REPO: REPO, parseData: parseData, buildData: buildData, hasToken: hasToken, setToken: setToken, check: check, load: load, publish: publish, putFile: putFile
  };
})();
