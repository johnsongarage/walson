// 옮기기 번호 — 전역 window.WalsonMove. (2026-12-23 가르시아 "txt로 하니까 카톡 안 되네" → "남이 악용하기 너무 좋지 않나" → "옮기기 번호 만들기")
// 옛 휴대폰에서 번호 여덟 글자를 만들고 새 휴대폰에서 넣으면 기록이 넘어간다. 한 번 쓰면 서버에서 바로 지워지고, 안 써도 10분이면 못 쓴다.
// 기록은 이 휴대폰에서 번호로 잠가(PBKDF2 60만 번 → AES-GCM) 보낸다. 번호는 서버에 보내지 않고, 번호로 계산한 값(id)만 보낸다.
// 무엇을 싣나: 파일로 옮기기와 똑같이 전부(backup.js collect — 기록·걸은 길·핀·가게 도장·설정·산책 사진). 12/23 가르시아 "사진도 같이" · "핀 박은 거 하나도 안 딸려오냐"
//   위치가 들어가므로 반드시 잠가서만 보낸다. 1MB쯤씩 나눠 올리고, 받는 쪽은 번호를 쓰고 받은 표(ticket)로 조각을 받은 뒤 서버에서 지운다.
// 서버 쪽: hq walson/docs/supabase-move-code.sql
(function () {
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';   // 헷갈리는 0·1·I·O 뺌
  var enc = new TextEncoder(), WAIT = 40000;
  function cfg() { var c = window.WALSON_CONFIG && WALSON_CONFIG.cloudBackup; return c && c.url && c.anonKey ? c : null; }
  function hex(u) { return Array.prototype.map.call(u, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function newCode() { var b = crypto.getRandomValues(new Uint8Array(8)), s = ''; for (var i = 0; i < 8; i++) s += ALPHA[b[i] & 31]; return s; }
  function clean(s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }
  function show(code) { return code.slice(0, 4) + '-' + code.slice(4); }
  function sha(text, raw) { var a = enc.encode(text), u = new Uint8Array(a.length + raw.length); u.set(a); u.set(raw, a.length); return crypto.subtle.digest('SHA-256', u); }
  function keys(code) {
    return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('walson-move-v1'), iterations: 600000, hash: 'SHA-256' }, k, 256);
    }).then(function (bits) {
      var raw = new Uint8Array(bits);
      return Promise.all([sha('id|', raw), sha('key|', raw)]);
    }).then(function (r) {
      return crypto.subtle.importKey('raw', r[1], { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']).then(function (k) { return { id: hex(new Uint8Array(r[0])), key: k }; });
    });
  }
  function rpc(name, args) {
    var c = cfg(), h = { 'Content-Type': 'application/json', apikey: c.anonKey };
    if (!/^sb_/.test(c.anonKey)) h.Authorization = 'Bearer ' + c.anonKey;
    // 답이 안 오면 끝없이 기다리지 않게 끊는다(WAIT) — 부르는 쪽이 다시 해 본다
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, WAIT);
    return fetch(c.url.replace(/\/$/, '') + '/rest/v1/rpc/' + name, { method: 'POST', headers: h, body: JSON.stringify(args), signal: ac.signal }).then(function (r) {
      if (!r.ok) { var e = new Error('서버에 닿지 못했어요(' + r.status + '). 잠시 뒤 다시 해 주세요.'); e.http = 1; throw e; }
      return r.json();
    }).then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e && e.http ? e : new Error('인터넷 연결을 확인하고 다시 해 주세요.'); });
  }
  var WHY = { big: '기록이 너무 커서 번호로 옮길 수 없어요. 아래에서 파일로 옮겨 주세요.', many: '너무 여러 번 했어요. 잠시 뒤 다시 해 주세요.', full: '지금 옮기는 분이 많아요. 잠시 뒤 다시 해 주세요.',
    used: '이미 쓴 번호예요. 옛 휴대폰에서 번호를 다시 만들어 주세요.', none: '번호가 틀렸거나 10분이 지났어요.' };
  function why(r) { return new Error(WHY[r && r.why] || '옮기지 못했어요. 다시 해 주세요.'); }

  var CHUNK = 1100000, MAX = 38, ROOM = 24e6;   // 조각 하나(바이트) · 조각 수(서버는 40까지) · 사진이 이보다 크면 긴 변 800px로 줄여 보냄
  function seal(k, bytes) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k.key, bytes).then(function (ct) { return 'm1.' + WalsonBackup.b64(iv) + '.' + WalsonBackup.b64(new Uint8Array(ct)); });
  }
  function unseal(k, packed) {
    var p = String(packed).split('.');
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: WalsonBackup.unb64(p[1]) }, k.key, WalsonBackup.unb64(p[2])).then(function (b) { return new Uint8Array(b); });
  }
  function again(fn, left) { return fn().catch(function (e) { if (!left) throw e; return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return again(fn, left - 1); }); }); }
  function one(list, fn) { return list.reduce(function (p, x, i) { return p.then(function () { return fn(x, i); }); }, Promise.resolve()); }
  // 사진 묶음 하나 = [머리말 길이 4바이트][머리말 JSON: 사진마다 열쇠·종류·크기][사진들]
  function packPhotos(list) {
    var head = enc.encode(JSON.stringify(list.map(function (p) { return { k: p.k, t: p.b.type, n: p.b.size }; }))), len = new Uint8Array(4);
    new DataView(len.buffer).setUint32(0, head.length);
    return new Blob([len, head].concat(list.map(function (p) { return p.b; }))).arrayBuffer().then(function (a) { return new Uint8Array(a); });
  }
  function unpackPhotos(u) {
    var n = new DataView(u.buffer, u.byteOffset).getUint32(0), at = 4 + n;
    return JSON.parse(new TextDecoder().decode(u.subarray(4, at))).map(function (h) { var b = new Blob([u.slice(at, at + h.n)], { type: h.t }); at += h.n; return { k: h.k, b: b }; });
  }
  function readPhotos(ks) {
    var out = [], sum = 0;
    if (!window.WalkPhotos) return Promise.resolve(out);
    return one(ks, function (k) { return WalkPhotos.get(k).then(function (b) { if (b && b.size) { out.push({ k: k, b: b }); sum += b.size; } }, function () {}); }).then(function () {
      return one(out, function (p) {
        if (sum <= ROOM && p.b.size <= CHUNK - 2000) return;
        return WalkPhotos.shrink(p.b, 800).then(function (s) { if (s.size < p.b.size) p.b = s; }, function () {});
      });
    }).then(function () { return out; });
  }

  // 만들기 → { code: 'K7MP-3XQA', until: 끝나는 때(ms), walks, photos, left: 못 담은 사진 수 }. say(글): 진행
  function make(say) {
    var c;
    try {
      if (localStorage.getItem('walson_trial_backup')) throw new Error('지금은 샘플 기록을 보는 중이에요. 샘플을 끈 뒤 다시 해 주세요.');
      c = WalsonBackup.collect();
    } catch (e) { return Promise.reject(e); }
    if (!c.walks && !c.data.petwalk_profile) return Promise.reject(new Error('아직 옮길 기록이 없어요.'));
    var text = enc.encode(JSON.stringify({ app: 'walson', kind: 'code', v: 2, at: new Date().toISOString(), data: c.data })), jobs = [], i;
    for (i = 0; i < text.length; i += CHUNK) jobs.push(text.subarray(i, i + CHUNK));
    var nj = jobs.length;
    return readPhotos(c.photoKeys).then(function (ph) {
      var bag = [], size = 0, left = 0, sent = 0;
      function flush() { if (bag.length) { jobs.push(bag); sent += bag.length; } bag = []; size = 0; }
      ph.forEach(function (p) {
        if (p.b.size > CHUNK - 2000) { left++; return; }
        if (size + p.b.size + 200 > CHUNK - 2000) flush();
        if (jobs.length >= MAX) { left++; return; }
        bag.push(p); size += p.b.size + 200;
      });
      flush();
      function go(tries) {
        var code = newCode();
        return keys(code).then(function (k) {
          return one(jobs, function (j, n) {
            if (say && jobs.length > 1) say('올리는 중… ' + Math.round(n / jobs.length * 100) + '%');
            return (n < nj ? Promise.resolve(j) : packPhotos(j)).then(function (u) { return seal(k, u); }).then(function (d) {
              return again(function () { return rpc('walson_move_part', { p_id: k.id, p_n: n, p_data: d }); }, 2);
            }).then(function (r) { if (!r || !r.ok) throw why(r); });
          }).then(function () { return seal(k, enc.encode(JSON.stringify({ v: 2, j: nj, n: jobs.length }))); })
            .then(function (d) { return again(function () { return rpc('walson_move_put', { p_id: k.id, p_data: d, p_parts: jobs.length }); }, 2); });   // 됐는데 답만 끊겼으면 'dup' → 새 번호로 다시
        }).then(function (r) {
          if (r && r.ok) return { code: show(code), until: Date.now() + 10 * 60 * 1000, walks: c.walks, photos: sent, left: left };   // 서버 시각과 휴대폰 시계가 달라도 맞게 남은 시간으로
          if (r && r.why === 'dup' && tries) return go(tries - 1);
          throw why(r);
        });
      }
      return go(2);
    });
  }
  function fetchCode(code) {
    code = clean(code);
    if (code.length !== 8) return Promise.reject(new Error('번호 여덟 글자를 넣어 주세요.'));
    return keys(code).then(function (k) { return rpc('walson_move_take', { p_id: k.id }).then(function (r) { if (!r || !r.ok) throw why(r); return { k: k, data: r.data, ticket: r.ticket }; }); });
  }
  function done(r) { return r.ticket ? rpc('walson_move_done', { p_ticket: r.ticket }).catch(function () { /* 15분 뒤 저절로 지워짐 */ }) : Promise.resolve(); }
  // 받기: 조각을 받아 풀고 이 휴대폰 기록과 합친다 → { walks, photos, lost: 못 받은 사진 묶음 수 }
  function take(code, say) {
    return fetchCode(code).then(function (r) {
      function part(n) {
        return again(function () { return rpc('walson_move_part_take', { p_ticket: r.ticket, p_n: n }); }, 3).then(function (d) { if (!d) throw new Error('받는 중에 끊겼어요. 옛 휴대폰에서 번호를 다시 만들어 주세요.'); return unseal(r.k, d); });
      }
      var m, buf = [], photos = 0, lost = 0, walks = 0;
      return unseal(r.k, r.data).then(function (u) {
        m = JSON.parse(new TextDecoder().decode(u));
        var ns = []; for (var i = 0; i < m.j; i++) ns.push(i);
        return one(ns, function (n) { return part(n).then(function (u) { buf.push(u); }); });
      }).then(function () { return new Blob(buf).text(); }).then(function (t) {
        var obj = JSON.parse(t);
        if (!obj || obj.app !== 'walson' || !obj.data) throw new Error('옮기지 못했어요. 옛 휴대폰에서 번호를 다시 만들어 주세요.');
        try { walks = JSON.parse(obj.data.petwalk_walks || '[]').length; } catch (e) { walks = 0; }
        var off = (window.PetwalkSample && PetwalkSample.isOn()) ? PetwalkSample.turnOff() : Promise.resolve();
        return off.then(null, function () {}).then(function () { return WalsonBackup.importAll(obj, true); });
      }).then(function () {   // 사진은 하나 못 받아도 나머지는 계속
        var ns = []; for (var i = m.j; i < m.n; i++) ns.push(i);
        return one(ns, function (n) {
          if (say) say('사진 받는 중… ' + Math.round((n - m.j) / ns.length * 100) + '%');
          return part(n).then(function (u) { return one(unpackPhotos(u), function (p) { return WalkPhotos.put(p.k, p.b).then(function () { photos++; }); }); }).catch(function () { lost++; });
        });
      }).then(function () { return done(r); }).then(function () { return { walks: walks, photos: photos, lost: lost }; }, function (e) { return done(r).then(function () { throw e; }); });
    });
  }
  // 지우기: 만든 번호를 안 쓰고 없앤다(꺼내고 버림). 이미 누가 썼으면 'used'(남이 가져간 것일 수 있어 화면이 알려 준다)
  function drop(code) { return fetchCode(code).then(done).then(function () { return ''; }, function (e) { if (e.message === WHY.used) return 'used'; if (e.message !== WHY.none) throw e; return ''; }); }

  window.WalsonMove = { available: function () { return !!cfg() && !!(window.crypto && crypto.subtle); }, make: make, take: take, drop: drop };
})();
