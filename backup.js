// 기록 옮기기(2026-11-15, hq 개발 후보). 전역 window.WalsonBackup.
// 왜: 카톡·크롬 창과 홈 화면에 설치한 왈슨은 저장 공간이 따로라서, 설치하면 주민증·산책 기록이 안 넘어간다.
// 서버 없이 "파일로 내보내기 → 다른 곳에서 불러오기"로 옮긴다. 파일은 사용자가 직접 갖고 다니고 어디로도 올리지 않는다.
// 담는 것: 이 사이트의 왈슨 기록(petwalk_*, walson_*)과 산책 사진(오늘의 한 장).
// 빼는 것: 운영자 토큰·스팟 편집 초안(운영자 기기 정보), 샘플 모드 자료(지어낸 기록), 통계 대기열.
(function () {
  // walson_account·walson_account_pkce = 카카오 로그인 세션(12/01 account.js — 토큰이라 파일·주소에 넣지 않고, 불러오기도 건드리지 않음)
  var SKIP = /^(petwalk_admin_token|walson_queue_key|petwalk_spot_draft|petwalk_sample_.*|walson_track_queue|walson_cloud|walson_account|walson_account_base|walson_account_owner|walson_account_pkce|walson_invite|walson_visit_days|walson_loc_backup|walson_loc_key|walson_loc_pending|walson_loc_sync|walson_account_locwant|walson_azit_admin|walson_photo_backup|walson_photo_up|walson_pic_backup|walson_pic_wait|walson_show|walson_news_v1|walson_item_last)$/;   // walson_cloud = 서버 백업 복구 코드(파일·주소에 넣지 않음, 11/23)
  var ARRAY_MERGE = {   // 합치기 때 겹침을 가리는 기준
    // loggedAt(다녀왔어요)·endedAt(길 기록)이 있으면 넣어서, 같은 날 같은 분 수의 다른 산책이 하나로 합쳐지지 않게(2026-11-16)
    // 12/04 사진 열쇠는 시각이 없을 때만 — 서버 백업은 사진 열쇠를 빼고 맡겨서, 넣어 두면 되찾아 합칠 때 같은 산책이 둘이 됐다
    // 12/22 걸은 시간을 고친 산책은 처음 분(origMin)으로 — 고치기 전 백업과 합쳐도 둘이 되지 않게
    // 12/22 기록 안전 점검: 시간만 재기 산책엔 끝난 시각이 없어 같은 날 20분씩 두 번 걸으면 맞출 때 하나가 사라졌다(사진을 붙이면 거꾸로 둘이 됨) → 출발 시각도 본다
    petwalk_walks: function (w) { return [w.date, w.origMin || w.durationMin, w.distanceKm || 0, w.loggedAt || w.endedAt || w.startedAt || w.photoKey || ''].join('|'); },
    petwalk_pins: function (p) { return p.id || [p.lat, p.lng, p.memo].join('|'); },
    petwalk_visits: function (v) { return v.s + '|' + v.d; },
    petwalk_dex: function (d) { return d.i; }   // 강아지 도감(dex.html) — 같은 강아지는 하나만
  };
  // 12/22 가르시아 "보상 합치게 고치기" — 카카오로 되찾아 합치거나 파일을 불러와 합칠 때, 아래 칸은 통째로 덮어써서 이 휴대폰에서 받은 보상이 사라졌다
  //   → 양쪽 것을 다 남긴다. 새 보상 칸(통째로 저장하는 목록·표)을 만들면 여기에도 한 줄. mine·theirs = 읽은 값(둘 다 있을 때만 부름)
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function union(a, b, id) { var seen = {}, out = []; arr(a).concat(arr(b)).forEach(function (x) { var k = id ? id(x || {}) : String(x); if (!seen['_' + k]) { seen['_' + k] = 1; out.push(x); } }); return out; }
  function deepMax(a, b, or) {   // 숫자는 큰 쪽(별은 비트 합치기), 표는 칸마다, 나머지는 이 휴대폰 것
    if (a == null) return b;
    if (typeof a === 'number' && typeof b === 'number') return or ? a | b : Math.max(a, b);
    if (isObj(a) && isObj(b)) { var o = {}; Object.keys(a).concat(Object.keys(b)).forEach(function (k) { if (!(k in o)) o[k] = k in a ? deepMax(a[k], b[k], or) : b[k]; }); return o; }
    return a;
  }
  function cafeMerge(a, b) { var o = Object.assign({}, b, a); o.lv = Math.max(a.lv | 0, b.lv | 0); ['best', 'book', 'met', 'seen', 'plays'].forEach(function (k) { if (a[k] != null || b[k] != null) o[k] = deepMax(a[k], b[k]); }); if (a.stars || b.stars) o.stars = deepMax(a.stars, b.stars, true); return o; }
  function placed(st) { var h = arr(st.hidden); return Object.keys(isObj(st.pos) ? st.pos : {}).filter(function (id) { return h.indexOf(id) < 0; }).length; }
  // 방 배치는 섞지 않고 더 많이 꾸민 쪽(같으면 이 휴대폰 방) — 새 휴대폰에서 한 번 걷고 로그인해도 꾸며 둔 방이 빈 방으로 덮이지 않게.
  //   다른 쪽 방에만 있던 소품은 방에 쏟지 않고 꾸미기 판에 넣어 둔다. 사진으로 그린 우리 개(서버엔 안 실림)는 이 휴대폰 것을 잇는다
  function roomFromThem(a, b) { return placed(b) > placed(a); }
  function roomMerge(a, b) {
    var them = roomFromThem(a, b), o = Object.assign({}, them ? b : a), x = them ? a : b;
    if (them && a.photoDog) ['dog', 'dogAuto', 'photoDog', 'dogPhoto'].forEach(function (k) { if (k in a) o[k] = a[k]; });
    if (isObj(a.kids) || isObj(b.kids)) { o.kids = Object.assign({}, x.kids, o.kids); Object.keys(isObj(a.kids) ? a.kids : {}).forEach(function (k) { o.kids[k] = Object.assign({}, a.kids[k], o.kids[k]); }); }
    var seen = arr(o.seen), more = arr(x.seen).filter(function (id) { return seen.indexOf(id) < 0; });
    if (Array.isArray(o.seen)) { o.seen = seen.concat(more); o.hidden = union(o.hidden, more); }
    return o;
  }
  var WALK_LOCAL = ['route', 'stampRoute', 'routeBreaks', 'poopMarks', 'peeMarks', 'friendMarks', 'parks', 'photoKey', 'photoKeys'];   // 서버엔 안 실려 이 휴대폰 것을 지킬 칸
  var GONE = 'walson_walk_gone';   // 지운 산책(walk-edit.js [이 산책 지우기]) — 다른 곳과 합칠 때 되살아나지 않게(account.js)
  function walkId(w) { return ARRAY_MERGE.petwalk_walks(w || {}); }
  // 이 휴대폰에서 안 바뀐 칸을 서버의 새 값으로(account.js) — 서버에 안 싣는 사진·우리 개 그림은 이 휴대폰 것을 지킴
  function takeOver(k, a, b) {
    var o = Object.assign({}, b), keepPhoto = function (to, from) { ['photo', 'photoOrig', 'photoFrame'].forEach(function (f) { if (to && from && to[f] == null && from[f] != null) to[f] = from[f]; }); return to; };
    if (k === 'petwalk_profile') {
      keepPhoto(o, a);
      if (Array.isArray(o.others)) o.others = o.others.map(function (d) { var m = arr(a.others).filter(function (x) { return x && d && x.id === d.id; })[0]; return keepPhoto(Object.assign({}, d), m); });
    }
    if (k === 'petwalk_azit') {
      if (a.photoDog && !o.photoDog) { o.photoDog = a.photoDog; o.dogPhoto = a.dogPhoto; }
      Object.keys(isObj(o.kids) ? o.kids : {}).forEach(function (id) { var m = isObj(a.kids) && a.kids[id]; if (m && m.png && o.kids[id] && !o.kids[id].png) { o.kids[id].png = m.png; o.kids[id].art = m.art; } });
    }
    return o;
  }
  var REWARD_MERGE = {
    walson_walk_gone: function (a, b) { return union(a, b).slice(-300); },
    walson_pin_gone: function (a, b) { return union(a, b).slice(-300); },   // 지운 핀 번호(store.js savePins)
    petwalk_azit_kept_v1: function (a, b) { return union(a, b); },   // 받은 소품
    petwalk_gift_v1: function (a, b) {   // 선물 상자 — 나온 소품·연 산책·덤 카드
      return Object.assign({}, b, a, { got: union(a.got, b.got), used: union(a.used, b.used), bonus: union(a.bonus, b.bonus, function (x) { return x.id + '|' + x.d; }), dry: Math.max(a.dry || 0, b.dry || 0) });
    },
    petwalk_azit: roomMerge,
    walson_movein: function (a, b) {   // 이사 상자·집들이 할 일 — 한쪽에서라도 고른 상자·한 일·받은 것은 그대로
      var o = Object.assign({}, b, a), pk = {}; arr(b.box).forEach(function (x) { if (x && x.p) pk[x.k] = x.p; });
      o.box = arr(a.box).map(function (x) { return x && !x.p && pk[x.k] ? Object.assign({}, x, { p: pk[x.k] }) : x; });
      o.done = Object.assign({}, b.done, a.done); o.got = Object.assign({}, b.got, a.got); o.mv = union(a.mv, b.mv); o.wish = a.wish || b.wish || ''; o.end = a.end || b.end || 0; return o;
    },
    walson_cafe_rush: cafeMerge, walson_cafe_regular: cafeMerge,   // 멍카페 단계·별
    walson_star_memory: function (a, b) { return Object.assign({}, b, a); }   // 별에 적은 한 줄 — 산책마다, 겹치면 이 휴대폰 것
  };
  function parsed(t) { try { var v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function keys() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (/^(petwalk_|walson_)/.test(k) && !SKIP.test(k)) out.push(k);
    }
    return out;
  }
  function blobToDataUrl(b) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b); });
  }
  function dataUrlToBlob(u) {
    var m = /^data:([^;]+);base64,(.*)$/.exec(u || '');
    if (!m) return null;
    var bin = atob(m[2]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: m[1] });
  }
  // ── 파일 검증 값(2026-11-15, 치팅 방지 ②) ──
  // 내용 + 고정 문자열을 SHA-256으로 묶어 sig에 넣는다. 메모장으로 기록을 고치면 값이 안 맞아 불러오지 않는다.
  // 코드가 공개돼 있어 작정하면 다시 계산할 수 있다 — 손쉬운 조작만 막는 장치. 진짜 확인은 현장 명단(카드 번호).
  var SALT = 'walson-backup-v1:dasan';
  function canonical(obj) {
    var keys = Object.keys(obj || {}).sort(), out = {};
    keys.forEach(function (k) { out[k] = obj[k]; });
    return JSON.stringify(out);
  }
  function signOf(obj) {
    var text = SALT + '|' + obj.at + '|' + canonical(obj.data) + '|' + canonical(obj.photos);
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('이 브라우저에서는 기록 옮기기를 쓸 수 없어요(보안 연결 필요).'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function walksOf(obj) { try { return JSON.parse(obj) || []; } catch (e) { return []; } }

  // 내보내기 → { app, kind, v, at, data:{키:문자열}, photos:{열쇠:dataURL} }
  // ── 파일 잠그기(2026-12-23 가르시아 "남이 악용하기 너무 좋지 않나") — 파일엔 사진·걸은 길·핀까지 있어 비밀번호로 잠근다(PBKDF2 60만 번 → AES-GCM) ──
  function b64(u) { var s = ''; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { var bin = atob(s), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function pwKey(pw, salt) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(String(pw)), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 600000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function lockFile(obj, pw) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return pwKey(pw, salt).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj))); })
      .then(function (ct) { return { app: 'walson', kind: 'backup-lock', v: 1, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) }; });
  }
  function openFile(o, pw) {
    return pwKey(pw, unb64(o.salt)).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, k, unb64(o.ct)); })
      .then(function (buf) { return new TextDecoder().decode(buf); }, function () { var e = new Error('비밀번호가 맞지 않아요.'); e.needPw = true; throw e; });
  }
  // 옮길 것 모으기 — 파일(exportAll)과 옮기기 번호(move-code.js)가 같은 것을 싣는다: 기록·지도 기록·설정 전부 + 산책 사진 열쇠(새 산책부터)
  function collect() {
    if (localStorage.getItem('petwalk_sample_mode') === '1') throw new Error('지금은 샘플 기록을 보는 중이에요. [산책]에서 "샘플 끄기"를 누른 뒤 다시 해 주세요.');
    var data = {}, photoKeys = [];   // 한 산책에 여러 장(12/01 photoKeys)도 다 담는다
    keys().forEach(function (k) { data[k] = localStorage.getItem(k); });
    walksOf(data.petwalk_walks).slice().reverse().forEach(function (w) { (window.WalkPhotos && WalkPhotos.keysOf ? WalkPhotos.keysOf(w) : (w && w.photoKey ? [w.photoKey] : [])).forEach(function (k) { if (photoKeys.indexOf(k) < 0) photoKeys.push(k); }); });
    return { data: data, photoKeys: photoKeys, walks: walksOf(data.petwalk_walks).length };
  }
  function exportAll(pw) {
    if (!pw || String(pw).length < 6) return Promise.reject(new Error('파일 비밀번호를 6글자 이상으로 정해 주세요.'));
    var c; try { c = collect(); } catch (e) { return Promise.reject(e); }
    var data = c.data, photoKeys = c.photoKeys;
    var photos = {};
    var jobs = photoKeys.map(function (k) {
      return (window.WalkPhotos ? WalkPhotos.get(k) : Promise.resolve(null)).then(function (b) {
        return b ? blobToDataUrl(b).then(function (u) { photos[k] = u; }) : null;
      }).catch(function () { /* 사진 하나 못 읽어도 나머지는 담는다 */ });
    });
    var obj;
    return Promise.all(jobs).then(function () {
      obj = { app: 'walson', kind: 'backup', v: 2, at: new Date().toISOString(), data: data, photos: photos };
      return signOf(obj);
    }).then(function (sig) {
      obj.sig = sig;
      return lockFile(obj, pw);
    }).then(function (locked) {
      var walks = walksOf(data.petwalk_walks).length;
      var blob = new Blob([JSON.stringify(locked)], { type: 'text/plain' });   // 휴대폰 공유 창이 받는 형식(.txt)
      return { blob: blob, name: 'walson-backup-' + today() + '.txt', walks: walks, photos: Object.keys(photos).length };
    });
  }

  // pw: 잠긴 파일의 비밀번호. 없거나 틀리면 needPw 표시가 붙은 오류(화면이 비밀번호를 묻는다). 12/23 전의 안 잠긴 파일도 읽는다
  function read(file, pw) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { got(r.result, false); };
      function got(text, inner) {
        try {
          var obj = JSON.parse(text);
          if (!inner && obj && obj.app === 'walson' && obj.kind === 'backup-lock') {
            if (!pw) { var ne = new Error('잠긴 파일이에요. 비밀번호를 넣어 주세요.'); ne.needPw = true; rej(ne); return; }
            openFile(obj, pw).then(function (t) { got(t, true); }, rej);
            return;
          }
          if (!obj || obj.app !== 'walson' || obj.kind !== 'backup' || !obj.data) throw new Error('왈슨 기록 파일이 아니에요.');
          if (!obj.sig) throw new Error('예전 형식의 왈슨 기록 파일이에요. 기록이 있는 곳에서 다시 내보내 주세요.');
          signOf(obj).then(function (sig) {
            if (sig !== obj.sig) rej(new Error('파일 내용이 바뀌어서 불러올 수 없어요. 기록이 있는 곳에서 다시 내보내 주세요.'));
            else res(obj);
          }, rej);
          return;
        } catch (e) { rej(new Error(/왈슨|예전 형식/.test(e.message) ? e.message : '파일을 읽지 못했어요(왈슨 기록 파일인지 확인해 주세요).')); }
      }
      r.onerror = function () { rej(new Error('파일을 읽지 못했어요.')); };
      r.readAsText(file);
    });
  }
  function summary(obj) {
    var p = {}; try { p = JSON.parse(obj.data.petwalk_profile || '{}') || {}; } catch (e) { p = {}; }
    return { walks: walksOf(obj.data.petwalk_walks).length, photos: Object.keys(obj.photos || {}).length, name: p.name || '', at: (obj.at || '').slice(0, 10) };
  }

  // 바깥에서 들어오는 기록(옮기기 링크·번호·파일·카카오)은 여기 한 곳에서 거른다(12/23 보안 점검): 서명은 계산법이 공개라 누구나 만들 수 있고,
  //   글 속에 숨긴 화면 코드(<img onerror=…>)가 그대로 그려지면 기록·로그인·운영자 열쇠를 빼 갈 수 있었다. 태그·on…=·javascript: 만 못 쓰는 글자로 바꾸고 나머지 글은 그대로("<3" 등)
  function safeText(s) {
    if (/^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]*$/i.test(s)) return s;   // 그림은 그대로
    if (/^\s*[[{]/.test(s)) { try { return JSON.stringify(safeVal(JSON.parse(s))); } catch (e) { /* 그냥 글 */ } }
    return s.replace(/<(?=[a-z\/!?])/gi, '＜').replace(/\b(on[a-z]+\s*)=/gi, '$1＝').replace(/\b(javascript\s*):/gi, '$1：');
  }
  function safeVal(v) {
    if (typeof v === 'string') return safeText(v);
    if (Array.isArray(v)) return v.map(safeVal);
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { if (k !== '__proto__') o[safeText(k)] = safeVal(v[k]); }); return o; }
    return v;
  }
  function safeData(data) {
    var out = {};
    Object.keys(data || {}).forEach(function (k) { var v = data[k]; out[k] = typeof v === 'string' && /<|\\u00|on[a-z]+\s*=|javascript/i.test(v) ? safeText(v) : v; });
    return out;
  }

  // 불러오기. merge=true면 산책·핀·방문 도장·보상(REWARD_MERGE)은 이 기기 것과 합치고(겹치는 건 하나로), 나머지는 파일 값으로.
  // merge=false면 이 기기의 왈슨 기록을 파일 내용으로 바꾼다. 운영자 토큰은 어느 쪽이든 건드리지 않는다.
  function importAll(obj, merge, opts) {
    opts = opts || {};
    var data = safeData(obj.data), failed = false;
    // 치팅 방지 ①: "키링 받음"은 불러오기로 절대 지워지지 않는다(이 기기·파일 중 한쪽이라도 받았으면 유지)
    var keyringHere = localStorage.getItem('petwalk_keyring');
    // 샘플을 보는 중이었다면 샘플 자료부터 걷어 낸다(파일은 진짜 기록)
    ['petwalk_sample_mode', 'petwalk_sample_backup', 'petwalk_sample_spots'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } });
    if (!merge) keys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } });
    var roomA = merge && parsed(localStorage.getItem('petwalk_azit')), roomB = merge && parsed(data.petwalk_azit), take = opts.take || {}, keepRoom = !!(roomA && roomB) && !take.petwalk_azit && !roomFromThem(roomA, roomB);
    Object.keys(data).forEach(function (k) {
      if (!/^(petwalk_|walson_)/.test(k) || SKIP.test(k)) return;
      var v = data[k];
      if (merge && k === 'walson_kit_room' && keepRoom && localStorage.getItem(k)) return;   // 창·문·넓힌 방은 고른 방과 한 벌
      if (merge && take[k]) {
        var tA = parsed(localStorage.getItem(k)), tB = parsed(v);
        if (isObj(tA) && isObj(tB)) v = JSON.stringify(takeOver(k, tA, tB));
      } else if (merge && REWARD_MERGE[k]) {
        var rA = parsed(localStorage.getItem(k)), rB = parsed(v);
        if (rA && !rB) return;
        if (rA && rB && Array.isArray(rA) === Array.isArray(rB)) { try { v = JSON.stringify(REWARD_MERGE[k](rA, rB)); } catch (e) { return; } }   // 못 합치면 이 휴대폰 것 그대로
      }
      if (merge && ARRAY_MERGE[k]) {
        var mine = walksOf(localStorage.getItem(k)), theirs = walksOf(v), seen = {}, out = [], nth = {};
        // 같은 것이면 하나로 — 한쪽에만 있는 칸(예: 위치 없이 되찾은 산책에 나중 백업의 걸은 길·자리)은 채워 넣는다(12/04)
        mine.concat(theirs).forEach(function (x, i) {
          var id = ARRAY_MERGE[k](x || {});
          if (k === 'petwalk_walks' && x && !(x.loggedAt || x.endedAt || x.startedAt)) {   // 시각이 하나도 없는 예전 산책 — 한쪽 안에서 똑같이 생긴 것끼리는 합치지 않게 몇 번째인지로 가름
            var side = (i < mine.length ? 'm' : 't') + id; nth[side] = (nth[side] || 0) + 1; if (nth[side] > 1) id += '#' + nth[side];
          }
          if (seen[id] == null) { seen[id] = out.length; out.push(x); return; }
          var a = out[seen[id]];
          // 12/22 [기록 고치기]로 고친 산책(edited = 고친 시각)은 나중에 고친 쪽 답으로 — 걸은 길·자리·사진은 있던 것을 지킴
          if (k === 'petwalk_walks' && a && x && (Number(x.edited) || 0) > (Number(a.edited) || 0)) {
            var nx = Object.assign({}, x); WALK_LOCAL.forEach(function (f) { if (a[f] != null) nx[f] = a[f]; }); out[seen[id]] = nx; return;
          }
          if (a && x && typeof a === 'object' && typeof x === 'object') Object.keys(x).forEach(function (f) {
            var have = a[f];
            if (have == null || (Array.isArray(have) && !have.length && Array.isArray(x[f]) && x[f].length)) a[f] = x[f];
          });
        });
        if (k === 'petwalk_walks' && opts.sync) {   // 어느 쪽에서든 지운 산책은 뺀다
          var gone = {}; arr(parsed(localStorage.getItem(GONE))).concat(arr(parsed(data[GONE]))).forEach(function (id) { gone['_' + id] = 1; });
          out = out.filter(function (w) { return !gone['_' + walkId(w)]; });
        }
        if (k === 'petwalk_walks') out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
        v = JSON.stringify(out);
      } else if (merge && !take[k] && k === 'petwalk_profile' && localStorage.getItem(k)) {
        // 합치기: 프로필은 이 기기에 이미 있으면 그대로 두되, 비어 있는 칸만 파일에서 채운다
        try {
          var cur = JSON.parse(localStorage.getItem(k)) || {}, inc = JSON.parse(v) || {};
          Object.keys(inc).forEach(function (f) { if (cur[f] == null || cur[f] === '') cur[f] = inc[f]; });
          if (inc.name && inc.breed && !inc.starter) delete cur.starter;   // 12/23 견종 강아지로 쓰던 사람의 기록이면 새 휴대폰에서도 그 강아지(azit-room.js starter)
          v = JSON.stringify(cur);
        } catch (e) { /* 그대로 */ }
      }
      if (k === 'walson_friends') {   // 12/11 서버 백업엔 친구 열쇠가 없다 — 이 휴대폰에 열쇠가 있으면 그대로 둔다
        try { var fNew = JSON.parse(v) || {}, fOld = JSON.parse(localStorage.getItem(k) || 'null'); if (fOld && fOld.key && !fNew.key) { fNew.key = fOld.key; if (fOld.on) fNew.on = fOld.on; v = JSON.stringify(fNew); } else if (!fNew.key && fNew.on) { fNew.on = false; v = JSON.stringify(fNew); } } catch (e) { /* 그대로 */ }
      }
      try { localStorage.setItem(k, v); } catch (e) { failed = true; }
    });
    var keyringThere = data.petwalk_keyring || null;
    var keep = keyringHere || keyringThere;
    try { if (keep) localStorage.setItem('petwalk_keyring', keep); } catch (e) { failed = true; }
    // 치팅 방지 ③: 기록을 불러온 적이 있음을 남긴다(키링 표에 작게 보인다). 파일에 이미 있던 날짜는 이어 간다.
    //   같은 휴대폰 안에서 카톡 → 크롬으로 옮긴 것(opts.moved)은 따로 "옮겨 옴"으로 약하게 남긴다.
    // 파일에서 되살린 산책은 지운 목록에서 뺀다(다음에 카카오와 맞출 때 또 사라지지 않게)
    if (!opts.sync) try {
      var gl = arr(parsed(localStorage.getItem(GONE)));
      if (gl.length) { var back = {}; walksOf(data.petwalk_walks).forEach(function (w) { back['_' + walkId(w)] = 1; }); localStorage.setItem(GONE, JSON.stringify(gl.filter(function (id) { return !back['_' + id]; }))); }
    } catch (e) { /* 그대로 */ }
    // 되살린 핀도 지운 목록에서 빼고, 핀·길 이어 보기는 서버 것과 처음부터 다시 맞춘다(파일로 바꾼 것이 서버 핀을 지우지 않게 — loc-sync.js)
    if (!opts.sync) try {
      var pl = arr(parsed(localStorage.getItem('walson_pin_gone')));
      if (pl.length) { var pb = {}; walksOf(data.petwalk_pins).forEach(function (p) { if (p) pb['_' + p.id] = 1; }); localStorage.setItem('walson_pin_gone', JSON.stringify(pl.filter(function (id) { return !pb['_' + id]; }))); }
      localStorage.removeItem('walson_loc_sync');
    } catch (e) { /* 그대로 */ }
    if (!opts.sync || opts.mark) try {   // 카카오로 늘 맞추는 것은 '불러옴'으로 안 남김
      var markKey = opts.moved ? 'petwalk_moved_at' : 'petwalk_imported_at';
      var prevImports = localStorage.getItem(markKey);
      localStorage.setItem(markKey, today() + (prevImports && prevImports !== today() ? ',' + prevImports : ''));
    } catch (e) { /* 표시용이라 실패해도 진행 */ }
    if (failed) return Promise.reject(new Error('이 휴대폰 저장 공간이 부족해서 일부를 불러오지 못했어요.'));
    var photos = obj.photos || {};
    var jobs = Object.keys(photos).map(function (k) {
      var b = dataUrlToBlob(photos[k]);
      return (b && window.WalkPhotos) ? WalkPhotos.put(k, b).catch(function () { /* 사진 하나 실패해도 계속 */ }) : null;
    });
    return Promise.all(jobs);
  }

  // ── 카톡 창 → 크롬·사파리로 한 번에 옮기기(2026-11-15) ──
  // 기록을 주소의 # 뒷부분에 담아 카톡의 "바깥 브라우저로 열기"로 넘긴다. # 뒷부분은 서버로 가지 않고 이 휴대폰 안에서만 넘어간다.
  // 주소 길이에 한계가 있어 가벼운 기록만 담는다. 위치는 담지 않는다:
  //  - 산책의 걸은 길(route)·사진 열쇠는 뺀다. 발도장 판정용 점(stampRoute)은 "도장을 받은 장소의 중심점"(공개된 장소 좌표)으로 바꾼다.
  //  - 내가 찍은 핀, 진행 중인 산책(시간만 재기·길 기록 둘 다), 코스 짜기, 서버 가정 시험판 자료는 뺀다.
  //    길 기록 중인 산책(petwalk_active_route)은 걸은 궤적 원본이라 가장 민감한데 빠져 있었다 — 주소가 브라우저 기록 등에
  //    남을 수 있어 2026-11-17 뺌(가르시아 "고쳐 줘", PLATFORM_PLAN 8절). 받는 쪽도 이 칸들은 받지 않는다(예전에 만든 주소).
  // 기기 번호·처음 유입 코드(walson_*)는 같이 넘겨, 통계에서 같은 사람이 두 기기로 세어지지 않게 한다.
  var MOVE_SKIP = /^(petwalk_location_explained|petwalk_pins|walson_pin_gone|petwalk_active_walk|petwalk_active_route|petwalk_course_builder_state|petwalk_mock_db|petwalk_mock_server|petwalk_demo_.*|petwalk_infra_shown)$/;
  var MOVE_PREFIX = '#walson-move=';
  var MOVE_MAX = 300000;   // 이보다 길면 강아지 사진을 빼고 보낸다
  function b64urlEncode(str) {
    var bin = unescape(encodeURIComponent(str));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return decodeURIComponent(escape(atob(s)));
  }
  function lightWalks(raw) {
    var places = (window.RewardRules && RewardRules.PLACES) || [];
    return JSON.stringify(walksOf(raw).map(function (w) {
      var o = {};
      Object.keys(w || {}).forEach(function (k) { if (k !== 'route' && k !== 'stampRoute' && k !== 'photoKey' && k !== 'photoKeys') o[k] = w[k]; });
      var hit = [];
      (w.stampRoute || w.route || []).forEach(function (pt) {
        places.forEach(function (pl) {
          if (pl.pending || hit.indexOf(pl) >= 0 || !pl.center) return;
          var dLat = (pt[0] - pl.center[0]) * 111.32, dLng = (pt[1] - pl.center[1]) * 111.32 * Math.cos(pl.center[0] * Math.PI / 180);
          if (Math.sqrt(dLat * dLat + dLng * dLng) <= pl.radiusKm) hit.push(pl);
        });
      });
      o.route = [];
      o.stampRoute = hit.map(function (pl) { return [pl.center[0], pl.center[1]]; });
      return o;
    }));
  }
  // 사진(dataURL)을 긴 쪽 max px 이하로 줄인다. 못 줄이면 그대로
  function shrinkPhoto(u, max) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height));
        if (k >= 1) { resolve(u); return; }
        try {
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.82));
        } catch (e) { resolve(u); }
      };
      img.onerror = function () { resolve(u); };
      img.src = u;
    });
  }
  // 옮기기 주소 만들기 → { url, walks, photoDropped }
  function moveLink(baseUrl) {
    if (localStorage.getItem('petwalk_sample_mode') === '1') {
      return Promise.reject(new Error('지금은 샘플 기록을 보는 중이에요. [산책]에서 "샘플 끄기"를 누른 뒤 옮겨 주세요.'));
    }
    var data = {};
    keys().forEach(function (k) { if (!MOVE_SKIP.test(k)) data[k] = localStorage.getItem(k); });
    if (data.petwalk_walks) data.petwalk_walks = lightWalks(data.petwalk_walks);
    // 프로필 사진(2026-11-18부터 맞춘 사진 최대 720px + 맞추기용 원본): 원본·맞춤은 주소에 넣지 않고, 맞춘 사진은 320px로 줄여 담는다
    // (예전 240px 사진만큼 가볍게 — 그대로 담으면 주소가 길어져 아래에서 사진이 통째로 빠지기 쉽다)
    var prep = Promise.resolve(), p0 = null;
    try { p0 = data.petwalk_profile && JSON.parse(data.petwalk_profile); } catch (e) { p0 = null; }
    if (p0 && typeof p0 === 'object') {
      delete p0.photoOrig; delete p0.photoFrame;
      if (typeof p0.photo === 'string' && p0.photo.indexOf('data:image/') === 0 && p0.photo.length > 60000) {
        prep = shrinkPhoto(p0.photo, 320).then(function (u) { p0.photo = u; });
      }
      // 12/04 버그(아이폰 사파리 → 홈 화면 옮기기가 안 됨): 같이 사는 아이(others)의 사진·원본이 그대로 실려 주소가 2MB 가까이 됐다 —
      // 아이들도 원본·맞춤은 빼고 맞춘 사진만 320px로
      if (Array.isArray(p0.others)) p0.others.forEach(function (o) {
        if (!o || typeof o !== 'object') return;
        delete o.photoOrig; delete o.photoFrame;
        if (typeof o.photo === 'string' && o.photo.indexOf('data:image/') === 0 && o.photo.length > 60000) {
          prep = prep.then(function () { return shrinkPhoto(o.photo, 320).then(function (u) { o.photo = u; }); });
        }
      });
      prep = prep.then(function () { data.petwalk_profile = JSON.stringify(p0); });
    }
    var photoDropped = false;
    function build() {
      var obj = { app: 'walson', kind: 'move', v: 1, at: new Date().toISOString(), data: data, photos: {} };
      return signOf(obj).then(function (sig) {
        obj.sig = sig;
        return (baseUrl || location.href.split('#')[0]) + MOVE_PREFIX + b64urlEncode(JSON.stringify(obj));
      });
    }
    return prep.then(build).then(function (url) {
      if (url.length <= MOVE_MAX || !data.petwalk_profile) return url;
      try {   // 너무 길면 강아지 사진(같이 사는 아이 것도)만 빼고 다시
        var p = JSON.parse(data.petwalk_profile) || {}, had = !!p.photo;
        delete p.photo;
        (p.others || []).forEach(function (o) { if (o && o.photo) { had = true; delete o.photo; } });
        if (!had) return url;
        data.petwalk_profile = JSON.stringify(p); photoDropped = true;
      } catch (e) { return url; }
      return build();
    }).then(function (url) {
      return { url: url, walks: walksOf(data.petwalk_walks).length, photoDropped: photoDropped };
    });
  }
  // 주소의 #walson-move=… 를 읽어 검증 → 옮겨 담기. 없으면 null
  // hash: 주소 대신 받은 글(2026-11-18 아이폰 홈 화면 앱 — 사파리에서 복사해 붙여넣은 '#walson-move=…'). 없으면 지금 주소
  function hasMoveLink(hash) { return (hash || location.hash).indexOf(MOVE_PREFIX) === 0; }
  // ask({ walks, name }): 받기 전에 묻기 — false면 아무것도 안 넣고 { canceled: true }(12/23 보안 점검: 남이 보낸 링크를 눌러도 저절로 들어오지 않게)
  function receiveMove(hash, ask) {
    hash = hash || location.hash;
    if (!hasMoveLink(hash)) return Promise.resolve(null);
    var obj;
    try {
      obj = JSON.parse(b64urlDecode(hash.slice(MOVE_PREFIX.length)));
      if (!obj || obj.app !== 'walson' || obj.kind !== 'move' || !obj.data || !obj.sig) throw new Error('bad');
    } catch (e) { return Promise.reject(new Error('옮기기 주소가 잘려서 기록을 읽지 못했어요. 카톡 창에서 다시 눌러 주세요.')); }
    return signOf(obj).then(function (sig) {
      if (sig !== obj.sig) throw new Error('옮기기 주소 내용이 바뀌어서 불러오지 않았어요.');
      if (ask && !ask(summary(obj))) return true;
      // 받는 쪽이 샘플을 보는 중이면 샘플부터 끈다(샘플 기록과 섞이지 않게, 샘플 전에 있던 내 기록은 살린다)
      var off = (window.PetwalkSample && PetwalkSample.isOn()) ? PetwalkSample.turnOff() : Promise.resolve();
      return off.then(function () {}, function () {});
    }).then(function (no) {
      if (no) return { canceled: true, walks: 0 };
      // 예전에 만든 주소에 들어 있던 진행 중 산책 궤적 등은 받지 않는다(서명을 확인한 뒤에 걷어 낸다)
      Object.keys(obj.data).forEach(function (k) { if (MOVE_SKIP.test(k)) delete obj.data[k]; });
      var mine = walksOf(localStorage.getItem('petwalk_walks'));
      return importAll(obj, true, { moved: true }).then(function () { return { walks: walksOf(obj.data.petwalk_walks).length, hadOwn: mine.length }; });
    });
  }

  window.WalsonBackup = { walkId: walkId, safeVal: safeVal, exportAll: exportAll, collect: collect, read: read, b64: b64, unb64: unb64, summary: summary, importAll: importAll,
    moveLink: moveLink, hasMoveLink: hasMoveLink, receiveMove: receiveMove };
})();
