// 옮기기 번호 — 전역 window.WalsonMove. (2026-12-23 가르시아 "txt로 하니까 카톡 안 되네" → "남이 악용하기 너무 좋지 않나" → "옮기기 번호 만들기")
// 옛 휴대폰에서 번호 여덟 글자를 만들고 새 휴대폰에서 넣으면 기록이 넘어간다. 한 번 쓰면 서버에서 바로 지워지고, 안 써도 10분이면 못 쓴다.
// 기록은 이 휴대폰에서 번호로 잠가(PBKDF2 60만 번 → AES-GCM) 보낸다. 번호는 서버에 보내지 않고, 번호로 계산한 값(id)만 보낸다.
// 무엇을 싣나: cloud-backup.js payload() 한 곳(사진·걸은 길·핀·가게 방문 도장 빼고) — 여기서 따로 고르지 않는다.
// 서버 쪽: hq walson/docs/supabase-move-code.sql(맡기기·꺼내기 함수 둘)
(function () {
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';   // 헷갈리는 0·1·I·O 뺌
  var enc = new TextEncoder();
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
    return fetch(c.url.replace(/\/$/, '') + '/rest/v1/rpc/' + name, { method: 'POST', headers: h, body: JSON.stringify(args) }).then(function (r) {
      if (!r.ok) throw new Error('서버에 닿지 못했어요(' + r.status + '). 잠시 뒤 다시 해 주세요.');
      return r.json();
    }, function () { throw new Error('인터넷 연결을 확인해 주세요.'); });
  }
  var WHY = { big: '기록이 너무 커서 번호로 옮길 수 없어요. 아래 파일로 옮겨 주세요.', many: '너무 여러 번 했어요. 잠시 뒤 다시 해 주세요.', full: '지금 옮기는 분이 많아요. 잠시 뒤 다시 해 주세요.',
    used: '이미 쓴 번호예요. 옛 휴대폰에서 번호를 다시 만들어 주세요.', none: '번호가 틀렸거나 10분이 지났어요.' };
  function why(r) { return new Error(WHY[r && r.why] || '옮기지 못했어요. 다시 해 주세요.'); }

  // 만들기 → { code: 'K7MP-3XQA', until: 끝나는 때(ms), walks }
  function make() {
    if (localStorage.getItem('petwalk_sample_mode') === '1' || localStorage.getItem('walson_trial_backup')) return Promise.reject(new Error('지금은 샘플 기록을 보는 중이에요. 샘플을 끈 뒤 다시 해 주세요.'));
    var data = window.WalsonCloud && WalsonCloud.payload();
    if (!data) return Promise.reject(new Error('기록을 다 읽지 못했어요. 새로고침한 뒤 다시 해 주세요.'));
    var text = JSON.stringify({ app: 'walson', kind: 'code', v: 1, at: new Date().toISOString(), data: data });
    var walks = 0; try { walks = JSON.parse(data.petwalk_walks || '[]').length; } catch (e) { /* 0 */ }
    if (!walks && !data.petwalk_profile) return Promise.reject(new Error('아직 옮길 기록이 없어요.'));
    function go(left) {
      var code = newCode(), iv = crypto.getRandomValues(new Uint8Array(12));
      return keys(code).then(function (k) {
        return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k.key, enc.encode(text)).then(function (ct) {
          return rpc('walson_move_put', { p_id: k.id, p_data: 'm1.' + WalsonBackup.b64(iv) + '.' + WalsonBackup.b64(new Uint8Array(ct)) });
        });
      }).then(function (r) {
        if (r && r.ok) return { code: show(code), until: Date.now() + 10 * 60 * 1000, walks: walks };   // 서버 시각과 휴대폰 시계가 달라도 맞게 남은 시간으로
        if (r && r.why === 'dup' && left) return go(left - 1);
        throw why(r);
      });
    }
    return go(2);
  }
  function fetchCode(code) {
    code = clean(code);
    if (code.length !== 8) return Promise.reject(new Error('번호 여덟 글자를 넣어 주세요.'));
    return keys(code).then(function (k) { return rpc('walson_move_take', { p_id: k.id }).then(function (r) { if (!r || !r.ok) throw why(r); return { k: k, data: r.data }; }); });
  }
  // 받기: 꺼내서 풀고 이 휴대폰 기록과 합친다 → { walks }
  function take(code) {
    return fetchCode(code).then(function (r) {
      var p = String(r.data).split('.');
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: WalsonBackup.unb64(p[1]) }, r.k.key, WalsonBackup.unb64(p[2]));
    }).then(function (buf) {
      var obj = JSON.parse(new TextDecoder().decode(buf));
      if (!obj || obj.app !== 'walson' || !obj.data) throw new Error('옮기지 못했어요. 옛 휴대폰에서 번호를 다시 만들어 주세요.');
      var off = (window.PetwalkSample && PetwalkSample.isOn()) ? PetwalkSample.turnOff() : Promise.resolve();
      return off.then(null, function () {}).then(function () {
        // 같은 강아지면 이 휴대폰에 있던 사진은 지킨다(번호로는 사진이 안 오므로)
        var same = false; try { same = JSON.parse(localStorage.getItem('petwalk_profile')).name === JSON.parse(obj.data.petwalk_profile).name; } catch (e) { same = false; }
        return WalsonBackup.importAll(obj, true, same ? { take: { petwalk_profile: true } } : {});
      }).then(function () { var n = 0; try { n = JSON.parse(obj.data.petwalk_walks || '[]').length; } catch (e) { n = 0; } return { walks: n }; });
    });
  }
  // 지우기: 만든 번호를 안 쓰고 없앤다(꺼내고 버림). 이미 썼거나 지났으면 그대로 끝
  //   → 이미 누가 썼으면 'used'(남이 가져간 것일 수 있어 화면이 알려 준다)
  function drop(code) { return fetchCode(code).then(function () { return ''; }, function (e) { if (e.message === WHY.used) return 'used'; if (e.message !== WHY.none) throw e; return ''; }); }

  window.WalsonMove = { available: function () { return !!cfg() && !!(window.crypto && crypto.subtle); }, make: make, take: take, drop: drop };
})();
