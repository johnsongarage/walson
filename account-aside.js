// 앞사람 기록 따로 두기 — 전역 window.WalsonAside. (2026-12-24 가르시아 "그대로 두고 고쳐줘")
// 왜: 한 휴대폰에서 다른 카카오로 들어오면 앞사람 산책이 묻지도 않고 새 계정에 올라갔다. [새로 시작하기]를 고르면 앞사람 기록을 지우지 않고
//   이 휴대폰 IndexedDB(walson_aside)에 옮겨 두었다가, 그 카카오로 다시 들어오거나 프로필 [가져오기]를 누르면 돌려준다. 서버로는 안 보낸다.
// 산책 사진(petwalk-photos)은 열쇠로만 찾으므로 그대로 둔다 — 기록이 돌아오면 사진도 다시 보인다.
// account.js가 필요할 때만 불러온다.
(function () {
  // 기록이 아니라 이 휴대폰·지금 로그인 것이라 옮기지 않는 칸(화면 색·소리 같은 보기 설정 포함)
  var STAY = new RegExp('^(petwalk_admin_token|petwalk_spot_draft|petwalk_sample_.*|petwalk_location_explained|petwalk_camera_explained|petwalk_demo_.*|petwalk_keep_screen.*' +
    '|walson_account.*|walson_invite|walson_terms_ok|walson_photo_backup|walson_pic_backup|walson_track_.*|walson_device|walson_from_.*|walson_open_day|walson_start_sent|walson_visit_days|walson_cloud_ask' +
    '|walson_art_dev|walson_outfit_free|walson_azit_admin|walson_err_sent|walson_.*_draft|walson_trace.*|walson_drawer|walson_install_.*|walson_notice.*' +
    '|walson_theme|walson_palette.*|walson_mono_.*|walson_soft|walson_font|walson_simple|walson_map_.*|walson_day_paint|walson_cafe_mute|walson_cafe_sfx)$');
  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no idb'));
      var q = indexedDB.open('walson_aside', 1);
      q.onupgradeneeded = function () { q.result.createObjectStore('sets', { keyPath: 'id' }); };
      q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); };
    });
  }
  function run(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('sets', mode), q = fn(tx.objectStore('sets'));
        tx.oncomplete = function () { db.close(); res(q.result); };
        tx.onerror = tx.onabort = function () { db.close(); rej(tx.error || new Error('idb')); };
      });
    });
  }
  function keys() { var o = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^(petwalk_|walson_)/.test(k) && !STAY.test(k)) o.push(k); } return o; }
  function snap() { var d = {}; keys().forEach(function (k) { d[k] = localStorage.getItem(k); }); return d; }
  function clear() { keys().forEach(function (k) { localStorage.removeItem(k); }); }
  function fill(d) { Object.keys(d || {}).forEach(function (k) { localStorage.setItem(k, d[k]); }); }   // 자리가 모자라면 던짐 — 부른 쪽이 되돌린다
  function info(d) {
    var n = 0, name = '';
    try { n = (JSON.parse(d.petwalk_walks || '[]') || []).length; } catch (e) { n = 0; }
    try { name = String((JSON.parse(d.petwalk_profile || '{}') || {}).name || '').slice(0, 20); } catch (e) { name = ''; }
    return { name: name, walks: n };
  }
  // 지금 기록을 옮겨 둔다: 넣고 → 다시 읽어 똑같은지 본 다음에야 부른 쪽이 비운다
  function put(uid) {
    var d = snap(), i = info(d), row = { id: (uid || 'none') + '|' + Date.now(), uid: uid || '', at: new Date().toISOString(), name: i.name, walks: i.walks, data: d };
    return run('readwrite', function (s) { return s.put(row); }).then(function () { return run('readonly', function (s) { return s.get(row.id); }); }).then(function (back) {
      if (!back || JSON.stringify(back.data) !== JSON.stringify(d)) throw new Error('verify');
      return row;
    }).catch(function () { throw new Error('이 휴대폰에 앞 기록을 따로 둘 자리를 만들지 못했어요. 아무것도 바꾸지 않았어요.'); });
  }
  function list() { return run('readonly', function (s) { return s.getAll(); }).then(function (l) { return l || []; }); }
  function drop(id) { return run('readwrite', function (s) { return s.delete(id); }); }
  // 달 영화가 쓰는 앞사람 방 그림(아지트를 열면 다시 만들어진다)
  function clearRoomShot() {
    try { sessionStorage.removeItem('walson_film_room'); sessionStorage.removeItem('walson_film_geo'); } catch (e) { /* 그대로 */ }
    try { var q = indexedDB.open('walson_film', 1); q.onupgradeneeded = function () { q.result.createObjectStore('room'); };
      q.onsuccess = function () { try { var t = q.result.transaction('room', 'readwrite'); t.objectStore('room').delete('last'); t.oncomplete = function () { q.result.close(); }; } catch (e) { /* 그대로 */ } }; } catch (e) { /* 그대로 */ }
  }
  window.WalsonAside = { snap: snap, clear: clear, fill: fill, put: put, list: list, drop: drop, info: info, clearRoomShot: clearRoomShot };
})();
