// 우리 개 캐릭터(2026-11-30 가르시아 "그렇게 만들어" — 사진 한 장 → 우리 개 캐릭터). 전역 window.WalsonDogArt.
// 왜: 아지트 방·역할 그림 같은 가상 콘텐츠는 전부 "이게 우리 애다"에 걸려 있는데, 방 강아지는 견종 그림이었다(말티즈면 다 같은 개).
//     그림 공장(서버 함수 dog-sheet → Gemini)으로 우리 개 사진 한 장 → 우리 개 캐릭터 한 장(12/06부터 소프트 카툰 — 그 전 판은 도트)을 그려, 방 강아지와 역할 그림의 바탕으로 쓴다.
// 흐름: 사진 고르기 → 1024px로 줄여 다시 그린 JPEG(찍은 곳 같은 사진 정보는 따라가지 않음) → 서버 함수(layout 'char') → Gemini가 그린 그림
//       → dog-sheet.js 'char'로 초록 바탕 빼고 자르기 → 큰 그림(긴 변 320px — 역할 그림 참고·미리 보기) + 방 그림(키 88점, 점 하나 = 한 픽셀).
//       바로 그리기는 모두 두 번(서버 CHAR_MAX — 처음 + 다시 그리기 1번), 그린 것 중 제일 닮은 걸 고른다. 그 뒤는 그림 신청 — 한 사람 모두 2번(서버 ASK_MAX, 12/23).
// 보내는 것: 사진 한 장 → 왈슨 서버 함수 → 구글 Gemini가 그림을 그려 돌려준다. 사진·결과 그림은 서버에 받은 날부터 90일(서버 KEEP_DAYS) 둔다 — 개인정보 안내 #art(사진 보관은 끌 수 있음)(서버 기록 표엔 번호·날짜·됐는지만),
//   구글 쪽은 유료 API 약관대로 — 개인정보 안내 privacy.html#art.
// 저장: 고른 캐릭터만 이 휴대폰(localStorage walson_dog_art — 서버 백업엔 빼고, cloud-backup.js SKIP). 사진은 저장하지 않는다.
// 서버가 옛 판이면(ping에 layouts·'char'가 없음) 쓰지 않는다 — 화면은 예전처럼 견종 강아지로.
//
// WalsonDogArt.ping() → Promise<{ ok, char, scenes }>     (한 번 묻고 10분 기억 — 그리지 않아 돈·한도 안 씀)
// WalsonDogArt.photo(file) → Promise<{ b64, url, sig }>
// WalsonDogArt.draw({ b64, sig, breed }) → Promise<{ hi, px, at }>   실패면 { why, code }로 reject
// WalsonDogArt.role({ ref, kind, breed }) → Promise<HTMLImageElement>   역할 장면 — ref = 고른 캐릭터(hi)
// WalsonDogArt.load() → { png, at } | null · save(cand) → true/false · toAzit(cand) — 아지트 방 강아지로(다른 화면에서 고를 때)
// WalsonDogArt.errText(e)
// WalsonDogArt.asksLeft() → 남은 그림 신청(null = 한도 없음·모름)
// WalsonDogArt.maker(box, { breed(), onPick(cand), onBusy(bool), onAsk(신청), onLimit() 신청 횟수를 다 써서 막힘 }) — 사진 고르기 · 그리는 중 · 고르기 · 다시 그리기(첫 만남·아지트·역할 사진)
(function () {
  if (window.WalsonDogArt) return;
  var CFG = window.WALSON_CONFIG || {}, CB = CFG.cloudBackup || {};
  var FN = CB.url ? String(CB.url).replace(/\/+$/, '') + '/functions/v1/dog-sheet' : '';
  var KEY = 'walson_dog_art', DEV = 'walson_art_dev', PING = 'walson_art_ping';
  var KEEP_KEY = 'walson_keep_photo';   // 원본 사진 보관(서버 KEEP_DAYS — 받은 날부터 90일)
  var TRIES = 2, PX_H = 88, HI = 320;   // HI: 큰 그림 긴 변 — 역할 그림 참고·미리 보기에 넉넉하고, localStorage에 무겁지 않게(PNG 100KB 안팎)

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i += 7) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  // 이 휴대폰 번호(서버 한도를 세는 이름 — 사람·사진을 알 수 있는 값이 아님)
  function dev() {
    var d = get(DEV);
    if (!d || !/^[a-z0-9]{4,10}$/.test(d)) { d = Math.random().toString(36).slice(2, 9).replace(/[^a-z0-9]/g, '') || 'x'; set(DEV, d); }
    return d;
  }
  function loadImg(src) {
    return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { no({ why: 'img' }); }; im.src = src; });
  }
  // 12/20 밤 점검: 그림 서버가 아예 답을 안 하는 때가 있었다(다른 서버 함수는 바로 답함) — 기다림에 끝을 둔다.
  //   ms 안에 답(본문까지)이 없으면 끊고 why 'slow'. 서버에서 그리던 것은 그쪽에서 끝날 수 있어 '세지 않아요'라고는 말하지 않음.
  function post(body, ms) {
    var ac = window.AbortController ? new AbortController() : null, cut = false;
    var t = ac ? setTimeout(function () { cut = true; ac.abort(); }, ms) : 0;
    var opt = { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CB.anonKey || '' }, body: JSON.stringify(body) };
    if (ac) opt.signal = ac.signal;
    return fetch(FN, opt)
      .then(function (r) { return r.json().catch(function () { return { ok: false, why: cut ? 'slow' : 'http', code: r.status }; }); },
        function () { throw { why: cut ? 'slow' : 'off' }; })
      .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  function call(body) {
    if (!FN) return Promise.reject({ why: 'off' });
    return post(body, 120000);
  }

  // ── 서버 판 확인 ──
  var pingP = null, GIFT_OPEN = 'walson_gift_open';
  // 12/22 5분 체험 시연(가르시아 "체험 버전은 내가 그린 사진을 고르고 그 결과를 보여 주게 — 그림 공장 가장 마지막 그림"):
  //   체험 화면(trial-sian.html) 안에 ?trial=1로 뜬 화면이면 서버에 그리지 않고, 체험 화면이 준 그림(window.parent.WalsonTrialArt → data URL)을 결과로
  var TRIAL = (function () { try { return /[?&]trial=1/.test(location.search) && window.parent !== window && typeof window.parent.WalsonTrialArt === 'function' ? window.parent.WalsonTrialArt : null; } catch (e) { return null; } })();
  function ping() {
    if (TRIAL) return Promise.resolve({ ok: true, char: true, scenes: [], outfits: [], queue: 0, qkinds: [], outfitMax: 0, outfitUsed: 0, macct: false, charMax: 0, charUsed: 0, off: [] });
    if (pingP) return pingP;
    try {
      var c = JSON.parse(sessionStorage.getItem(PING) || 'null');
      if (c && Date.now() - c.at < 600000) return (pingP = Promise.resolve(counts(c.r)));
    } catch (e) { /* 기억 없음 */ }
    pingP = (FN ? post({ ping: 1, dev: dev() }, 10000) : Promise.resolve(null))
      .then(function (j) {
        var r = { ok: !!(j && j.ok && j.v), char: !!(j && j.ok && Array.isArray(j.layouts) && j.layouts.indexOf('char') >= 0), scenes: (j && j.ok && j.scenes) || [],
          outfits: (j && j.ok && Array.isArray(j.layouts) && j.layouts.indexOf('outfit') >= 0 && j.outfits) || [],
          queue: (j && j.ok && Number(j.queue)) || 0,
          qkinds: (j && j.ok && Array.isArray(j.qkinds) && j.qkinds) || [],   // 12/05 캐릭터·동작 신청 줄(새 판 서버만)
          outfitMax: (j && j.ok && Number(j.outfitMax)) || 0, outfitUsed: (j && j.ok && Number(j.outfitUsed)) || 0,
          gift: !!(j && j.ok && j.gift), giftMore: !!(j && j.ok && j.giftMore),   // 12/23 giftMore = 이미 받았는데 운영자가 한 번 더 열어 줌(서버 12-23e부터)
          giftDays: (j && j.ok && Number(j.giftDays)) || 1,   // 12/22 첫 산책 선물 — 이 휴대폰이 아직 안 받았는지 · 지금 받으면 며칠 안에(새 판 서버만)
          macct: !!(j && j.ok && j.macct), rule11: !!(j && j.ok && j.rule11), tk: !!(j && j.ok && j.tk), queueFull: !!(j && j.ok && j.queueFull),   // 12/22 룰(바로 1+1 · 나머지는 신청, 한 번에 하나) 새 판 서버 · 오늘 신청이 다 찼는지
          charMax: (j && j.ok && Number(j.charMax)) || 0, charUsed: (j && j.ok && Number(j.charUsed)) || 0,
          askMax: (j && j.ok && Number(j.askMax)) || 0, askUsed: (j && j.ok && Number(j.askUsed)) || 0,   // 12/23 사진 신청 한도 · 쓴 횟수(서버 12-23b부터 — 옛 판은 0)   // 12/15 사진 그리기 횟수(서버가 셈 — 새 판 서버만)   // 12/15 동작 판을 카카오 계정으로 세는 새 판 서버   // 12/03 출시판 옷 횟수(새 판 서버만)
          off: (j && j.ok && Array.isArray(j.off) && j.off) || [] };   // 운영자가 꺼 둔 그림(11/30 켜기·끄기 — char·outfit·role·hyodo …)   // 역할 옷 신청 줄(11/30) — 늦어도 몇 시간 안인지, 0이면 신청 줄 없는 옛 판   // 역할 옷(11/30) — 새 판 서버만
        try { sessionStorage.setItem(PING, JSON.stringify({ at: Date.now(), r: r })); } catch (e) { /* 그대로 */ }
        if (r.ok) set('walson_breed_back', r.off.indexOf('char') >= 0 || r.off.indexOf('all') >= 0 ? '1' : '');   // 12/23 사진 그리기를 끄면 풍선 대신 예전 견종 강아지(azit-room.js starter)
        if (r.ok) set(GIFT_OPEN, r.gift && !r.giftMore ? '1' : '');   // 산책 끝 화면(walk-end-3.js)이 서버에 묻지 않고 보는 값
        return counts(r);
      }, function () { pingP = null; return { ok: false, off: true, char: false, scenes: [] }; });   // 연결이 안 되면 기억하지 않는다(다음에 다시)
    return pingP;
  }
  function pingForget() { pingP = null; try { sessionStorage.removeItem(PING); } catch (e) { /* 그대로 */ } }   // 횟수·선물이 바뀜 — 다음 ping은 서버에 새로 물음

  // ── 사진 → 보낼 JPEG ──
  function photo(file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight));
        var w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
        // 다시 그려 새로 만든 JPEG — 원래 사진의 찍은 곳·기기 같은 정보는 따라가지 않는다
        var data = c.toDataURL('image/jpeg', 0.9), b64 = data.slice(data.indexOf(',') + 1);
        URL.revokeObjectURL(url);
        ok({ b64: b64, url: data, sig: hash(b64).slice(0, 6) });
      };
      im.onerror = function () { URL.revokeObjectURL(url); no({ why: 'img' }); };
      im.src = url;
    });
  }

  // ── 그린 그림 → 큰 그림(hi) + 방 그림(px) ──
  function smallCopy(src, w, h) {   // 반씩 줄여 가며 곱게
    var sw = src.width, sh = src.height;
    while (sw / 2 >= w * 1.5) {
      var t = document.createElement('canvas'); t.width = Math.round(sw / 2); t.height = Math.round(sh / 2);
      var tg = t.getContext('2d'); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high'; tg.drawImage(src, 0, 0, t.width, t.height);
      src = t; sw = t.width; sh = t.height;
    }
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h);
    return c;
  }
  function hiOf(src) {
    var k = Math.min(1, HI / Math.max(src.width, src.height));
    return (k < 1 ? smallCopy(src, Math.round(src.width * k), Math.round(src.height * k)) : src).toDataURL('image/png');
  }
  // 방 그림 — 키 88점(견종 도트와 비슷한 크기, 방에선 44점 키로 그린다). 테두리는 반투명 없이 딱 잘라 점 그림처럼
  function pxOf(src) {
    var th = Math.min(PX_H, src.height), tw = Math.max(1, Math.round(src.width * th / src.height));
    var c = smallCopy(src, tw, th), g = c.getContext('2d'), d = g.getImageData(0, 0, tw, th), a = d.data;
    for (var i = 3; i < a.length; i += 4) a[i] = a[i] >= 110 ? 255 : 0;
    g.putImageData(d, 0, 0);
    return c.toDataURL('image/png');
  }
  function fromImage(im) {
    if (!window.WalsonSheet) throw { why: 'cut' };
    var s = WalsonSheet.cut(im, 'char'), p = s.poses && s.poses.sit1;
    if (!p || p.h < 60 || p.w < 30) throw { why: 'cut' };
    return { hi: hiOf(p.c), px: pxOf(p.c), at: Date.now() };
  }
  // 12/15 그리기 횟수는 서버가 센다 — 카카오로 들어와 있으면 계정 토큰(계정으로 셈), 운영자 기기면 운영자 열쇠(안 셈)를 같이 보냄
  function drawAuth() {
    var A = window.WalsonAccount, op = get('walson_queue_key') || '';
    var t = A && A.signedIn && A.signedIn() && A.token ? A.token().catch(function () { return ''; }) : Promise.resolve('');
    return t.then(function (token) { var o = {}; if (token) o.token = token; if (op) o.opKey = op; return o; });
  }
  // 12/25 강아지를 못 찾은 사진(서버 why nodog)은 이 창에서 기억 — 같은 사진을 또 넣으면 보내지 않고 바로 알림(하루 3번 셈을 헛되이 쓰지 않게)
  var NODOG = 'walson_art_nodog';
  function nodogs() { try { var a = JSON.parse(sessionStorage.getItem(NODOG) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function nodogAdd(sig) { if (sig) try { sessionStorage.setItem(NODOG, JSON.stringify(nodogs().concat(sig).slice(-10))); } catch (e) { /* 다음엔 서버가 봄 */ } }
  // ── 번호표(12/27 가르시아 "왜 그림을 못받아 이거고쳐") ── 다 그린 그림은 그때 열려 있던 화면에만 왔다 — 떠나면 횟수만 쓰고 못 받음.
  //   그리기 전에 무작위 번호를 이 휴대폰(walson_art_tk)에 적고 서버에도 보냄 → 서버가 그 번호로 그림을 맡아 둠(찾아가면 지움, 안 찾아가면 7일) → 답을 못 받았거나 화면을 다시 열면 그 번호로 찾아감.
  //   서버가 옛 판(ping에 tk 없음)이면 번호표 없이 예전 그대로.
  var TK_KEY = 'walson_art_tk', srvTk = false, tkBusy = false;
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var a = crypto.getRandomValues(new Uint8Array(16)); a[6] = a[6] & 15 | 64; a[8] = a[8] & 63 | 128;
    return Array.prototype.map.call(a, function (x, i) { return (i === 4 || i === 6 || i === 8 || i === 10 ? '-' : '') + ('0' + x.toString(16)).slice(-2); }).join('');
  }
  function tkGet() { try { var t = JSON.parse(get(TK_KEY) || 'null'); return t && t.id && Date.now() - t.at < 7 * 864e5 ? t : null; } catch (e) { return null; } }
  function tkDone(id, got) {   // 답을 받음 — 번호표를 버리고, 받은 그림이면 서버에 맡아 둔 것도 지움
    var t = tkGet(); if (t && t.id === id) try { localStorage.removeItem(TK_KEY); } catch (e) { /* 그대로 */ }
    if (got) post({ q: 'got', id: id }, 10000).catch(function () { /* 서버가 7일 뒤 지운다 */ });
  }
  function tkWait(id, err) {   // 3초마다 물음. err = 서버에 그 번호가 없을 때(사진이 가기 전에 끊김) 낼 이유
    var none = 0, off = 0, until = Date.now() + 240000;
    function rest() { return new Promise(function (ok) { setTimeout(ok, 3000); }).then(ask); }
    function ask() {
      return post({ q: 'check', ids: [id] }, 20000).then(function (j) { if (!j || !j.ok || !Array.isArray(j.items)) throw { why: 'off' }; return j.items[0] || { state: 'none' }; })
        .then(function (it) {
          off = 0;
          if (it.state === 'done' && it.image) { tkDone(id, true); return { ok: true, layout: 'char', image: it.image, mime: it.mime }; }
          if (it.state === 'fail') { tkDone(id, true); return { ok: false, why: it.why || 'gemini' }; }
          if (it.state === 'draw') { if (Date.now() < until) return rest(); tkDone(id, true); throw { why: 'slow', end: 1 }; }
          if (++none < 3) return rest();
          tkDone(id); throw { why: (err && err.why) || 'lost', end: 1 };
        }, function () { if (++off < 6) return rest(); throw { why: 'off', end: 1 }; });   // 인터넷이 없음 — 번호표는 남겨 두고 다음에 다시
    }
    return ask();
  }
  // 화면을 다시 열었을 때 — 그리던 그림이 있으면 { kid, at, p: 그림 }, 없으면 null
  function drawResume() {
    var t = tkGet(); if (TRIAL || !FN || tkBusy || !t) return null;
    tkBusy = true;
    return { kid: t.kid || '', at: t.at, p: tkWait(t.id).then(drawn).then(function (c) { tkBusy = false; pingForget(); return kept(c, t.kid); }, function (e) { tkBusy = false; throw e; }) };
  }
  function draw(o) {
    if (!TRIAL && o.sig && !get('walson_queue_key') && nodogs().indexOf(o.sig) >= 0) return Promise.reject({ why: 'nodog', same: true });
    if (TRIAL) return TRIAL().then(loadImg).then(function (im) {
      try { return fromImage(im); } catch (e) { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return { hi: hiOf(c), px: pxOf(c), at: Date.now() }; }   // 이미 잘린 그림이면 그대로
    }, function () { throw { why: 'slow' }; });
    return drawAuth().then(function (au) {
      var body = { dog: 'u' + dev() + '_' + (o.sig || 'x'), kind: 'photo', breed: o.breed || '', image: o.b64, mime: 'image/jpeg', layout: 'char', keepPhoto: !!o.keepPhoto };
      if (o.tk) body.tk = o.tk;
      if (o.again) body.again = true;   // 12/24 같은 아이 두 번째 — 카리스마 견종도 살짝 미소(서버 C20)
      Object.keys(au).forEach(function (k) { body[k] = au[k]; });
      if (!o.tk) return call(body);
      return call(body).then(function (j) { if (j && !j.ok && j.why === 'http') throw j; tkDone(o.tk, j && j.ok); return j; })
        .catch(function (e) { return tkWait(o.tk, e); });   // 답을 못 받음(연결 끊김·휴대폰이 잠김) — 서버가 맡아 둔 그림을 찾아감
    })
      .then(function (j) {
        if (j && j.why === 'tries') set(TRY_KEY, String(j.max || TRIES));   // 서버가 다 썼다고 하면 이 휴대폰도 맞춤
        if (j && j.why === 'nodog') nodogAdd(o.sig);
        if (!j || !j.ok) throw (j || {});
        if (j.max) srvTries = { max: j.max, used: Math.max(0, j.max - (j.left || 0)) };   // 서버가 센 수
        if (j.layout !== 'char') throw { why: 'old' };   // 옛 판은 캐릭터 대신 동작 그림을 보낸다
        return loadImg('data:' + (j.mime || 'image/png') + ';base64,' + j.image);
      })
      .then(fromImage);
  }
  function drawn(j) {   // 맡아 둔 그림(번호표) → 캐릭터 한 장
    if (!j.ok) throw j;
    return loadImg('data:' + (j.mime || 'image/png') + ';base64,' + j.image).then(fromImage);
  }
  // 역할 장면 — 고른 캐릭터를 흰 바탕에 얹어 참고 그림으로(투명 칸이 검게 읽히지 않게)
  function role(o) {
    return loadImg(o.ref).then(function (im) {
      var pad = Math.round(Math.max(im.naturalWidth, im.naturalHeight) * 0.12);
      var c = document.createElement('canvas'); c.width = im.naturalWidth + pad * 2; c.height = im.naturalHeight + pad * 2;
      var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, pad, pad);
      var data = c.toDataURL('image/png');
      return call({ dog: 'r' + dev() + '_' + o.kind, kind: 'photo', breed: o.breed || '', image: data.slice(data.indexOf(',') + 1), mime: 'image/png', layout: 'scene', suit: o.kind });
    }).then(function (j) {
      if (!j || !j.ok) throw (j || {});
      if (j.layout !== 'scene') throw { why: 'old' };
      return loadImg('data:' + (j.mime || 'image/png') + ';base64,' + j.image);
    });
  }

  // 역할 옷(11/30 가르시아 "개사장·개바리스타·개요리사처럼 우리 집 개가 그 옷으로 돌아다니게" → A안) — 고른 캐릭터를 참고 그림으로,
  // 그 역할 옷을 입은 앉은 캐릭터 한 장(서버 layout 'outfit') → 캐릭터와 같은 자르기 → 방 그림. 역할마다 이 휴대폰에 하나(OUT_KEY)
  var OUT_KEY = 'walson_dog_outfit';
  function outfit(o) {
    return loadImg(o.ref).then(function (im) {
      var pad = Math.round(Math.max(im.naturalWidth, im.naturalHeight) * 0.12);
      var c = document.createElement('canvas'); c.width = im.naturalWidth + pad * 2; c.height = im.naturalHeight + pad * 2;
      var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, pad, pad);
      var data = c.toDataURL('image/png');
      return call({ dog: 'o' + dev() + '_' + o.kind, kind: 'photo', breed: o.breed || '', image: data.slice(data.indexOf(',') + 1), mime: 'image/png', layout: 'outfit', suit: o.kind });
    }).then(function (j) {
      if (!j || !j.ok) throw (j || {});
      if (j.layout !== 'outfit') throw { why: 'old' };
      useOne();
      return loadImg('data:' + (j.mime || 'image/png') + ';base64,' + j.image);
    }).then(fromImage);
  }
  function outfits() { try { var o = JSON.parse(get(OUT_KEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function saveOutfit(kind, cand) {
    var o = outfits();
    if (cand) o[kind] = { px: cand.px, hi: cand.hi, at: cand.at || Date.now(), n: ((o[kind] && o[kind].n) || 0) + 1, off: false }; else delete o[kind];
    if (set(OUT_KEY, JSON.stringify(o))) return true;
    if (cand) delete o[kind].hi;   // 큰 그림(멍카페 인트로용)은 자리가 모자라면 빼고 — 방 그림만이라도 남게
    return set(OUT_KEY, JSON.stringify(o));
  }
  function outfitOn(kind, on) { var o = outfits(); if (!o[kind]) return; o[kind].off = !on; set(OUT_KEY, JSON.stringify(o)); }

  // ── 역할 옷 신청 줄(11/30 가르시아 "신청하면 게이지가 차오르고 얼마나 걸릴지 알려 주고, 내가 수동으로 만들어 주고, 못 했을 땐 API" · "오자마자 입히는 건 하나만") ──
  // 첫 한 벌만 바로 그린다(outfit — FREE_KEY에 썼다고 적음). 그다음부터는 신청: 우리 개 캐릭터 그림(진짜 사진 아님)을 서버 줄에 올리고,
  // 운영자가 손으로 만들거나 마감(서버 QUEUE_HOURS)에 API로. 도착을 물어 받아 가면 서버 줄은 지운다. 이 휴대폰엔 신청 번호·시각만(Q_KEY).
  var FREE_KEY = 'walson_outfit_free', Q_KEY = 'walson_outfit_q';
  function freeLeft() { return !get(FREE_KEY) && !Object.keys(outfits()).length; }
  function freeUsed() { set(FREE_KEY, '1'); }
  // 옷 그린 횟수(12/03 출시판 — site-config roles.outfitMax, 서버도 휴대폰 번호로 따로 센다). 처음 읽을 땐 예전에 받은 옷 수로 시작
  var USED_KEY = 'walson_outfit_used';
  function usedN() {
    var v = get(USED_KEY);
    if (v === null) { var o = outfits(), n = 0; Object.keys(o).forEach(function (k) { n += (o[k] && o[k].n) || 1; }); n += Object.keys(pending()).length; set(USED_KEY, String(n)); return n; }
    return Number(v) || 0;
  }
  function useOne() { set(USED_KEY, String(usedN() + 1)); }
  // 남은 횟수 — r: ping() 결과(서버가 센 수가 더 크면 그걸로). 한도가 없으면 Infinity
  function outfitLeft(r) {
    var R = CFG.roles || {}, max = (r && r.outfitMax) || Number(R.outfitMax) || 0;
    if (!max) return Infinity;
    return Math.max(0, max - Math.max(usedN(), (r && r.outfitUsed) || 0));
  }
  function pending() { try { var o = JSON.parse(get(Q_KEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function setPending(o) { set(Q_KEY, JSON.stringify(o)); }
  function padRef(src) {   // 캐릭터 그림에 흰 여백 — 바로 그리기와 같은 참고 그림
    return loadImg(src).then(function (im) {
      var pad = Math.round(Math.max(im.naturalWidth, im.naturalHeight) * 0.12);
      var c = document.createElement('canvas'); c.width = im.naturalWidth + pad * 2; c.height = im.naturalHeight + pad * 2;
      var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, pad, pad);
      var d = c.toDataURL('image/png'); return d.slice(d.indexOf(',') + 1);
    });
  }
  function askOutfit(o) {
    return padRef(o.ref).then(function (b64) {
      var body = { q: 'ask', dev: dev(), suit: o.kind, image: b64, mime: 'image/png' }, op = get('walson_queue_key'); if (op) body.opKey = op;
      return call(body);
    }).then(function (j) {
      if (!j || !j.ok) throw (j || {});
      useOne();
      var p = pending(); p[o.kind] = { id: j.id, at: Date.parse(j.at) || Date.now(), due: Date.parse(j.due) || Date.now() + 864e5 }; setPending(p); askLog(o.kind, p[o.kind]);
      return p[o.kind];
    });
  }
  // 12/05 가르시아 "신청을 초기에 풀어주고 신청이 오면 내가 알림" — 옷 말고도 신청 줄에 넣는 것 둘(옷 횟수와 따로, 종류마다 하나씩 기다림):
  //   char = 하루·한 달 한도에 막혔을 때 사진을 맡겨 두기(진짜 사진이 그려질 때까지 서버 줄에 — privacy.html #art) · motion = 우리 개 캐릭터 → 3×3 동작 판
  function askKind(kind, b64, mime) {
    return call({ q: 'ask', dev: dev(), suit: kind, image: b64, mime: mime }).then(function (j) {
      if (!j || !j.ok) throw (j || {});
      var p = pending(); p[kind] = { id: j.id, at: Date.parse(j.at) || Date.now(), due: Date.parse(j.due) || Date.now() + 864e5 }; setPending(p);
      return p[kind];
    });
  }
  function track(r) { try { if (window.WalsonTrack) WalsonTrack.send('art', { r: r }); } catch (e) { /* 통계 실패는 그냥 */ } }   // 12/06 사진 그리기 지표
  // 12/15 맡겨 두기도 서버가 셈(한 사람당 한 번) — 계정 토큰·운영자 열쇠를 같이 보냄
  function askChar(o) {
    return drawAuth().then(function (au) {
      var body = { q: 'ask', dev: dev(), suit: 'char', image: o.b64, mime: 'image/jpeg', keepPhoto: get(KEEP_KEY) !== '0' };   // 12/23 신청 사진도 보관(서버 12-23c부터)
      if (o.redo) body.redo = true;   // 옛 서버(12-15i)의 '다시 한 번'
      if (o.why) body.why = o.why;   // 12/22 이유
      Object.keys(au).forEach(function (k) { body[k] = au[k]; });
      return call(body);
    }).then(function (j) {
      if (!j || !j.ok) { if (j && j.why === 'asked') set(ASKED_KEY, '1'); if (j && j.why === 'reasked') set(REASK_KEY, '1'); if (j && j.why === 'amax') { srvAsk = { max: j.max || 2, used: j.max || 2 }; pingForget(); } throw (j || {}); }
      if (srvAsk) srvAsk.used++; pingForget();
      var p = pending(); p.char = { id: j.id, at: Date.parse(j.at) || Date.now(), due: Date.parse(j.due) || Date.now() + 864e5 }; if (o.redo) p.char.redo = 1; if (o.kid) p.char.kid = o.kid; /* 12/23 같이 사는 아이 그림 — 이 휴대폰에만 적어 두고(서버엔 안 보냄) 도착하면 그 아이에게 */ setPending(p); askLog('char', p.char);
      return p.char;
    });
  }
  // 12/15 가르시아 "동작 다시 신청 한도" → "계정당 한 번 · 카톡 가입자에 한해서" → "계정당 3번이야 다른 사진으로 찍더라도":
  //   동작 판은 카카오로 기록 지키기 계정만, 계정 하나에 MOTION_MAX번(사진·캐릭터를 바꿔도 같이 셈 — 서버가 계정으로 셈, 서버 MOTION_MAX와 같게).
  //   그려진 판이 잘리지 않아 버리면 계정마다 한 번 되돌려 받음(q 'mbad'). 남은 횟수는 q 'mleft'로 물어 이 휴대폰에 잠깐 기억(walson_motion_left — {uid, used, at}).
  //   12/15 가르시아 "다시는 1번 더하게만 하고 안 나오면 그 유저는 보내드리는 걸로" — 계정당 2번(처음 + 다시 1번).
  var MOTION_MAX = 2, MLEFT_KEY = 'walson_motion_left';
  function acct() { var A = window.WalsonAccount; return A && A.signedIn && A.signedIn() && A.token ? A : null; }
  function motionAcct() {   // 'closed' = 이 휴대폰에선 카카오 가입이 안 열림 · 'out' = 열렸는데 안 들어옴 · 'in'
    var A = window.WalsonAccount;
    if (!A || !A.open || !A.open()) return 'closed';
    return acct() ? 'in' : 'out';
  }
  function mleftMemo() { try { var o = JSON.parse(get(MLEFT_KEY) || 'null'), A = acct(), st = A && A.state(); return o && st && o.uid === st.uid ? o : null; } catch (e) { return null; } }
  function motionLeft() { var o = mleftMemo(); return o ? Math.max(0, (o.max || MOTION_MAX) - (o.used || 0)) : null; }   // null = 아직 모름
  function motionCount(force) {   // 서버에 물어 기억 — 남은 수(모르면 null)
    var A = acct(); if (!A) return Promise.resolve(null);
    var o = mleftMemo(); if (o && !force && Date.now() - o.at < 600000) return Promise.resolve(motionLeft());
    return A.token().then(function (t) { return call({ q: 'mleft', token: t, dev: dev() }); }).then(function (j) {
      if (!j || !j.ok) return null;
      set(MLEFT_KEY, JSON.stringify({ uid: A.state().uid, used: Number(j.used) || 0, max: Number(j.max) || MOTION_MAX, at: Date.now() }));
      return motionLeft();
    }, function () { return null; });
  }
  function canAskMotion() {
    if (!load() || pending().motion || motionAcct() !== 'in') return false;
    var n = motionLeft(); return n === null || n > 0;
  }
  // 12/22 가르시아 "첫 산책 선물 시안" → "가입 없이 앱에 넣기": 첫 동작 판은 첫 산책을 마친 휴대폰에 가입 없이 선물로(서버 q ask gift — 휴대폰마다 한 번).
  //   walson_walk_gift { s: 'later'(나중에) | 'asked'(그리는 중) | 'came'(도착, 아직 안 보여 줌) | 'done' } · 돌려보내졌거나 잘리지 않은 판이면 지워서 다시 받게
  var WGIFT = 'walson_walk_gift';
  function walkGiftState() { try { return (JSON.parse(get(WGIFT) || 'null') || {}).s || ''; } catch (e) { return ''; } }
  function setWalkGift(s) {
    if (s) { set(WGIFT, JSON.stringify({ s: s, at: Date.now() })); if (s !== 'later') set(GIFT_OPEN, ''); return; }
    try { localStorage.removeItem(WGIFT); } catch (e) { /* 그대로 */ }
    pingForget();   // 서버에 다시 물어 선물이 열렸는지 봄
  }
  function walkGift(r) {   // '' = 없음 · 'wait' = 다른 그림을 기다리는 중 · 'ready' = 받을 수 있음(첫 산책을 마쳤는지는 화면이 봄)
    if (!r || !r.gift || !load() || motion() || pending().motion) return '';
    if (walkGiftState() && walkGiftState() !== 'later') return '';
    var n = motionLeft(); if (n !== null && n < MOTION_MAX) return '';   // 이 계정으로 이미 받아 봄
    return Object.keys(pending()).length ? 'wait' : 'ready';
  }
  function walkMore(r) {   // 운영자가 걷는 모습을 한 번 더 열어 줌(문의) — 가입 없이 선물로 받은 사람. 가입한 사람은 남은 횟수(mleft)로 저절로 열림. 값은 walkGift와 같음
    if (!r || !r.giftMore || !load() || pending().motion || motionAcct() === 'in') return '';
    return Object.keys(pending()).length ? 'wait' : 'ready';
  }
  function dueText(due) {   // 약속한 때 — '내일 이맘때까지' · '모레까지' · 'N일 안에'
    var h = (due - Date.now()) / 36e5; return h <= 0 ? '곧' : h <= 24 ? '내일 이맘때까지' : h <= 48 ? '모레까지' : Math.ceil(h / 24) + '일 안에';
  }
  function askMotion(o) {
    var A = acct(); if (!A && !o.gift) return Promise.reject({ why: 'macct' });
    return Promise.all([padRef(o.ref), A ? A.token().catch(function (e) { if (o.gift) return ''; throw e; }) : '']).then(function (x) {
      var body = { q: 'ask', dev: dev(), suit: 'motion', image: x[0], mime: 'image/png' }; if (x[1]) body.token = x[1]; if (o.gift) body.gift = true;
      var op = get('walson_queue_key'); if (op) body.opKey = op; if (o.why) body.why = o.why;   // 12/22 마음에 안 드는 판 다시 — 이유
      return call(body).then(function (j) {
        if (!j || !j.ok) throw (j || {});
        var p = pending(); p.motion = { id: j.id, at: Date.parse(j.at) || Date.now(), due: Date.parse(j.due) || Date.now() + 864e5 }; if (o.gift) { p.motion.gift = 1; setWalkGift('asked'); } setPending(p); askLog('motion', p.motion);
        return p.motion;
      });
    }).then(function (q) { motionCount(true); if (o.gift) pingForget(); track(o.gift ? 'gift' : 'motion'); return q; },
      function (e) { if (e && e.why === 'mlimit') motionCount(true); if (o.gift && e && (e.why === 'gused' || e.why === 'gclosed')) { setWalkGift('done'); pingForget(); } throw e; });
  }
  function motionBad(id) {   // 잘리지 않아 버린 판 — 계정마다 한 번 셈에서 뺌
    var A = acct(); if (!A) return call({ q: 'mbad', id: id, dev: dev() }).catch(function () { /* 그대로 */ });   // 가입 없이 받은 첫 산책 선물 — 휴대폰 번호로
    return A.token().then(function (t) { return call({ q: 'mbad', id: id, token: t, dev: dev() }); }).then(function () { return motionCount(true); }, function () { /* 그대로 */ });
  }
  // 동작 판 → 방 그림 컷(앉은 컷 키 88점에 맞춘 같은 배율). 이 휴대폰 walson_dog_motion { art: 캐릭터 at, cuts: {이름: 그림}, h: {이름: 앉은 컷 대비 높이} }
  var MOTION_KEY = 'walson_dog_motion', MOTION_NEED = ['sit1', 'walk1', 'walkmid', 'happy'];
  function motionOf(im) {
    if (!window.WalsonSheet) throw { why: 'cut' };
    var s = WalsonSheet.cut(im, '3x3'), P = s.poses || {}, base = P.sit1;
    MOTION_NEED.forEach(function (n) { if (!P[n] || P[n].h < 40 || P[n].w < 24) throw { why: 'cut' }; });
    var k = Math.min(1, PX_H / base.h), cuts = {}, h = {};
    Object.keys(P).forEach(function (n) {
      var p = P[n], w = Math.max(1, Math.round(p.w * k)), hh = Math.max(1, Math.round(p.h * k));
      var c = smallCopy(p.c, w, hh), g = c.getContext('2d'), d = g.getImageData(0, 0, w, hh), a = d.data;
      for (var i = 3; i < a.length; i += 4) a[i] = a[i] >= 110 ? 255 : 0;
      g.putImageData(d, 0, 0);
      cuts[n] = c.toDataURL('image/png'); h[n] = Math.round(p.h / base.h * 1000) / 1000;
    });
    return { cuts: cuts, h: h, at: Date.now() };
  }
  function motion() {   // 지금 캐릭터의 동작 판(캐릭터를 다시 그렸으면 없음)
    try { var m = JSON.parse(get(MOTION_KEY) || 'null'), a = load(); return m && m.cuts && a && m.art === a.at ? m : null; } catch (e) { return null; }
  }
  function saveMotion(m) { var a = load(); if (!a || !m) return false; m.art = a.at; return set(MOTION_KEY, JSON.stringify(m)); }
  var arrived = {};   // 막 도착한 캐릭터(char) — 아지트가 바로 방에 들이도록
  function takeArrived(k) { var c = arrived[k]; delete arrived[k]; return c || null; }
  // 도착 확인 — 온 옷은 저장하고 서버 줄을 지운다. 돌려주는 것: 도착한 역할 이름들(+ 'char'·'motion', 잘리지 않아 버린 건 'bad:종류')
  var checking = null;
  function checkQueue() {
    if (checking) return checking;
    var p = pending(), ks = Object.keys(p);
    if (!ks.length || !FN) return Promise.resolve([]);
    checking = call({ q: 'check', ids: ks.map(function (k) { return p[k].id; }) }).then(function (j) {
      if (!j || !j.ok || !Array.isArray(j.items)) return [];
      var got = [];
      return j.items.reduce(function (chain, it) {
        var k = ks.filter(function (x) { return p[x] && p[x].id === it.id; })[0]; if (!k) return chain;
        if (it.state === 'none') { askEnd(it.id, 'gone'); if (p[k].gift) setWalkGift(''); delete p[k]; return chain; }
        if (it.state === 'back') {   // 12/15 운영자가 돌려보냄 — 쓴 기회는 서버가 돌려줬으니 이 휴대폰도 다시 맡길 수 있게
          if (k === 'char') { try { localStorage.removeItem(p[k].redo ? REASK_KEY : ASKED_KEY); } catch (e) { /* 그대로 */ } pingForget(); }
          if (k === 'motion') { motionCount(true); if (p[k].gift) setWalkGift(''); }
          if (k !== 'char' && k !== 'motion') set(USED_KEY, String(Math.max(0, usedN() - 1)));   // 12/22 옷도 이 휴대폰 셈에서 돌려줌(서버만 돌려줘서 남은 횟수가 그대로였음)
          askEnd(it.id, 'back', it.why || 'other');
          delete p[k]; call({ q: 'got', id: it.id }).catch(function () { /* 서버가 7일 뒤 지운다 */ });
          set(BACK_KEY, JSON.stringify({ k: k, why: it.why || 'other', at: Date.now() }));
          got.push('back:' + k + ':' + (it.why || 'other'));
          return chain;
        }
        if (it.due) p[k].due = Date.parse(it.due) || p[k].due;
        if (it.state !== 'done' || !it.image) { p[k].state = it.state; return chain; }
        var done = function (st) { askEnd(it.id, st || 'done'); delete p[k]; var g = { q: 'got', id: it.id }; if (st === 'bad') g.bad = true; return post(g, 10000).catch(function () { /* 서버가 7일 뒤 지운다 */ }); };   // bad = 못 쓴 그림(사진 신청이면 서버가 횟수를 돌려줌)
        return chain.then(function () { return loadImg('data:' + (it.mime || 'image/png') + ';base64,' + it.image); })
          .then(function (im) { return k === 'motion' ? motionOf(im) : fromImage(im); }).then(function (cand) {   // 12/23 자르기를 앞 칸으로 — 전엔 잘리지 않은 그림이 아래 '못 쓴 그림' 줄로 못 가고 '그리는 중'에 멈췄다
          if (k === 'motion') { saveMotion(cand); if (p[k].gift) setWalkGift('came'); done(); got.push(k); return; }
          if (k === 'char' && p[k].kid) { gotAdd(cand, true); cand.kid = p[k].kid; arrived.char = cand; if (!window.__walsonAzitLive) kidToAzit(cand); }   // 12/23 같이 사는 아이 사진 — 전엔 대표 강아지를 덮어써서 대표의 그림·걷는 모습이 사라져 보였다
          else if (k === 'char') { gotAdd(cand, true); save(cand); arrived.char = cand; if (!window.__walsonAzitLive) toAzit(cand); }   // 맡긴 사진 그림도 받은 그림 목록에(바로 그리기 횟수엔 안 셈)
          else saveOutfit(k, cand);
          done(); got.push(k);
        }, function () {
          if (k === 'motion') return motionBad(it.id).then(function () { var gf = p[k].gift; done('bad'); if (gf) setWalkGift(''); got.push('bad:motion'); });   // 12/15 계정 셈에서 한 번 빼고 버림
          if (k === 'char') return done('bad').then(function () { pingForget(); got.push('bad:' + k); });   // 그림이 잘 안 나왔으면 버리고 다시 신청하게
          /* 옷은 잘리지 않으면 다음에 다시 */
        });
      }, Promise.resolve()).then(function () { setPending(p); return got; });
    }).then(function (g) { checking = null; return g; }, function () { checking = null; return []; });
    return checking;
  }

  // 캐릭터 털 대표 색 — 단짝 휴대폰에 보일 닮은 도트 강아지를 고를 때(견종을 안 적었을 때). 테두리처럼 아주 어두운 점은 빼고 평균
  function furOf(im) {
    try {
      var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'); g.drawImage(im, 0, 0);
      var d = g.getImageData(0, 0, w, h).data, r = 0, gg = 0, b = 0, n = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200 || d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 40) continue;
        r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
      }
      if (n < 20) return '';
      var hx = function (v) { v = Math.round(v / n); return (v < 16 ? '0' : '') + v.toString(16); };
      return '#' + hx(r) + hx(gg) + hx(b);
    } catch (e) { return ''; }
  }

  // ── 저장(이 휴대폰에만) ──
  function load() { try { var o = JSON.parse(get(KEY) || 'null'); return o && o.png ? o : null; } catch (e) { return null; } }
  function save(cand) { return !!cand && set(KEY, JSON.stringify({ png: cand.hi, at: cand.at || Date.now(), v: 1 })); }
  // 아지트 방 강아지로(아지트 밖 화면에서 고를 때 — 아지트 안에선 azit.html이 직접)
  function toAzit(cand) {
    try {
      if (!window.WalsonAzit || !cand) return false;
      if (window.WalsonStore && WalsonStore.sampleOn && WalsonStore.sampleOn()) return false;   // 샘플 방을 보는 중엔 내 방을 건드리지 않는다
      var st = WalsonAzit.loadState();
      st.photoDog = { sig: 'art', png: cand.px, art: true }; st.dogPhoto = true;
      WalsonAzit.saveState(st);
      return true;
    } catch (e) { return false; }
  }

  function kidToAzit(cand) {   // 같이 사는 아이에게 — 그새 프로필에서 뺀 아이면 받은 그림 목록에만
    try {
      if (!window.WalsonAzit || !hasKid(cand.kid) || (window.WalsonStore && WalsonStore.sampleOn && WalsonStore.sampleOn())) return false;
      var st = WalsonAzit.loadState(); if (!st.kids) st.kids = {};
      st.kids[cand.kid] = Object.assign({ dog: null, acc: '', role: '', fl: 'tsun' }, st.kids[cand.kid], { png: cand.px, art: true });
      WalsonAzit.saveState(st); return true;
    } catch (e) { return false; }
  }
  function hasKid(id) { try { var p = JSON.parse(get('petwalk_profile') || 'null'); return !!(p && Array.isArray(p.others) && p.others.some(function (o) { return o && o.id === id; })); } catch (e) { return false; } }

  // 12/15 돌려보낸 이유 — 아지트 알림·사진 고르기 판 위 한 줄(BACK_KEY, 다시 맡기거나 하루 지나면 안 보임)
  var BACK_KEY = 'walson_art_back';
  // 돌려보내기 이유 — 운영자 화면(outfit-queue.html)에서 고르는 말과 휴대폰에 뜨는 말이 같은 표(12/22 가르시아 "거절 사유가 정확히 표시가 안되고 있어" — 움직임·옷은 무엇을 골라도 한 문장이었음)
  var BACK_WHY = { nodog: '강아지가 안 보여요', small: '너무 작거나 흐려요', many: '여러 마리예요', other: '그리기 어려워요' };
  function backWhy(why) { return Object.prototype.hasOwnProperty.call(BACK_WHY, why) ? BACK_WHY[why] : BACK_WHY.other; }
  function backText(why, k) {
    var ph = !k || k === 'char', redo = why === 'nodog' || why === 'small' || why === 'many';   // 움직임·옷은 사진이 아니라 우리 개 그림을 보냄
    return '이유: ' + backWhy(why) + '. ' + (ph ? '우리 개만 크게 나온 사진으로 다시 신청해 주세요.' : redo ? '우리 개 그림을 새로 그린 뒤 신청하면 더 잘 나와요.' : '다시 신청해 주세요.') + ' 쓴 기회는 돌려드렸어요.';
  }
  // ── 신청 내역(12/22 가르시아 "신청했어 내가 거절했어 … 서버에서 응답 온 거 어디서 볼 수 있는지 유저도 확인할 화면이 있어야겠는데") ──
  //   전엔 답이 아지트 알림 3초로 지나가고(휴대폰 꾸미기 중엔 그것도 안 뜸), 움직임·옷은 다시 볼 곳이 없었다. 신청마다 한 줄을 이 휴대폰에만 남긴다.
  //   walson_art_log [{ id, k: char|motion|역할, at, due, st: wait|done|back|bad|gone, why, end, seen }] 최근 LOG_MAX개 — gone = 서버에 줄이 없음(지웠거나 7일 지남)
  var LOG_KEY = 'walson_art_log', LOG_MAX = 12;
  function logGet() { try { var a = JSON.parse(get(LOG_KEY) || 'null'); return Array.isArray(a) ? a : null; } catch (e) { return null; } }
  function logPut(a) { a.sort(function (x, y) { return (y.at || 0) - (x.at || 0); }); set(LOG_KEY, JSON.stringify(a.slice(0, LOG_MAX))); }
  function asks() {   // 이 화면이 생기기 전에 신청한 것(기다리는 줄·마지막으로 돌려보낸 것)도 채워서 돌려준다
    var a = logGet(), p = pending(), add = false;
    if (!a) {
      a = []; add = true;
      try { var b = JSON.parse(get(BACK_KEY) || 'null'); if (b && b.at) a.push({ id: 'b' + b.at, k: b.k, at: b.at, st: 'back', why: b.why, end: b.at }); } catch (e) { /* 없음 */ }
    }
    Object.keys(p).forEach(function (k) {
      var x = a.filter(function (y) { return y.id === p[k].id; })[0];
      if (!x) { a.push({ id: p[k].id, k: k, at: p[k].at, due: p[k].due, st: 'wait' }); add = true; } else if (x.st === 'wait' && p[k].due) x.due = p[k].due;
    });
    if (add) logPut(a);
    return a;
  }
  function askLog(k, q) { var a = asks().filter(function (x) { return x.id !== q.id; }), x = { id: q.id, k: k, at: q.at, due: q.due, st: 'wait' }; if (q.kid) x.kid = q.kid; a.push(x); logPut(a); }
  function askEnd(id, st, why) {
    var a = asks(), x = a.filter(function (y) { return y.id === id; })[0]; if (!x || x.st !== 'wait') return;   // 이미 답을 받은 줄은 그대로
    x.st = st; x.why = why || ''; x.end = Date.now(); logPut(a);
  }
  function asksNew() { return asks().filter(function (x) { return !x.seen && (x.st === 'back' || x.st === 'bad' || x.st === 'gone'); }).length; }   // 다시 신청해야 하는데 아직 안 본 답
  function askText(x) {   // [상태, 설명]
    if (x.st === 'wait') return ['그리는 중', x.due ? '늦어도 ' + dueText(x.due) + ' 답이 와요.' : '하루 안에 답이 와요.'];
    if (x.st === 'done') return ['도착했어요', x.k === 'char' ? '꾸미기 [강아지]에서 볼 수 있어요.' : x.k === 'motion' ? '이제 방에서 걷고, 눕고, 킁킁거려요.' : '꾸미기 [강아지]의 역할에서 입고 벗어요.'];
    if (x.st === 'back') return ['그리지 못했어요', backText(x.why, x.k)];
    if (x.st === 'bad') return ['그리지 못했어요', x.k === 'char' ? '이 사진으로는 그림이 잘 안 나왔어요. 다른 사진으로 다시 신청해 주세요.' : '그림이 잘 안 나왔어요. 다시 신청해 주세요.'];
    return ['끝난 신청', '그림 없이 끝난 신청이에요. 그림이 필요하면 다시 신청해 주세요.'];
  }
  // 신청 내역 판 — opt: { name(k) 역할 옷 이름, refresh() 답 확인(Promise), retry(k) [다시 신청하기], onSeen() }
  function openAsks(opt) {
    opt = opt || {}; css();
    var old = document.querySelector('.dart-asks'); if (old) old.remove();
    var from = document.activeElement, bg = el('div', 'dart-asks'), bx = el('div', 'dart-asks-box'), hd = el('div', 'dart-asks-hd'), x = el('button', 'dart-asks-x', '×'), ul = el('div', 'dart-asks-list'), ft = el('p', 'dart-tip');
    bx.setAttribute('role', 'dialog'); bx.setAttribute('aria-modal', 'true'); bx.setAttribute('aria-label', '신청한 그림'); x.type = 'button'; x.setAttribute('aria-label', '닫기');
    hd.appendChild(el('b', '', '신청한 그림')); hd.appendChild(x); bx.appendChild(hd); bx.appendChild(ul); bx.appendChild(contactRow()); bx.appendChild(ft); bg.appendChild(bx); document.body.appendChild(bg);
    function close() { document.removeEventListener('keydown', key, true); bg.remove(); if (from && from.focus) try { from.focus({ preventScroll: true }); } catch (e) { /* 그대로 */ } }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    function day(t) { var d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
    function paint() {
      var a = asks(), p = pending(), had = {}; ul.innerHTML = '';
      a.sort(function (m, n) { return (n.at || 0) - (m.at || 0); }).forEach(function (q) {
        var t = askText(q), li = el('div', 'dart-asks-li is-' + q.st), top = el('div', 'dart-asks-top');
        top.appendChild(el('b', '', q.k === 'char' ? (q.kid && opt.kidName && opt.kidName(q.kid) || '우리 개') + ' 그림' : q.k === 'motion' ? '걷는 모습' : (opt.name ? opt.name(q.k) : '역할') + ' 옷')); top.appendChild(el('span', '', t[0]));
        li.appendChild(top); li.appendChild(el('p', '', t[1]));
        li.appendChild(el('small', '', String(q.id).charAt(0) === 'b' && q.at === q.end ? day(q.end) + ' 답' : day(q.at) + ' 신청' + (q.end ? ' · ' + day(q.end) + ' 답' : '')));
        if (!had[q.k] && !p[q.k] && opt.retry && (!opt.canRetry || opt.canRetry(q.k)) && (q.st === 'back' || q.st === 'bad' || q.st === 'gone')) {   // 같은 종류는 가장 최근 것에만
          var b = el('button', 'dart-again', '다시 신청하기'); b.type = 'button'; b.addEventListener('click', function () { close(); opt.retry(q.k, q.kid || ''); }); li.appendChild(b);
        }
        had[q.k] = 1; ul.appendChild(li);
      });
      if (!a.length) ul.appendChild(el('p', 'dart-tip', '아직 신청한 그림이 없어요.'));
      var n = asksNew(); if (n) { a.forEach(function (q) { if (q.st !== 'wait') q.seen = 1; }); logPut(a); }
      if (n && opt.onSeen) opt.onSeen();
    }
    x.addEventListener('click', close); bg.addEventListener('click', function (e) { if (e.target === bg) close(); }); document.addEventListener('keydown', key, true);
    paint(); x.focus({ preventScroll: true });
    var tail = '이 목록은 이 휴대폰에만 남아요.';
    ft.textContent = tail;
    if (Object.keys(pending()).length && opt.refresh) { ft.textContent = '답이 왔는지 보는 중…'; opt.refresh().then(function () { if (bg.isConnected) { paint(); ft.textContent = '아지트를 열 때마다 답이 왔는지 확인해요. ' + tail; } }); }
  }
  // 문의 줄(12/22 가르시아 "고객 문의한다면 내 번호를 어디서 확인하냐") — 이 휴대폰 번호(전화번호 아님) · 복사 · 카톡 채널. 운영자 화면(outfit-queue.html)에서 이 번호로 찾는다
  function contactRow() {
    css();
    var r = el('div', 'dart-no'), t = el('span', '', '문의 번호 '), b = el('button', '', '복사'), n = dev(), ch = (window.WALSON_CONFIG || {}).kakaoChannel; t.appendChild(el('b', '', n)); b.type = 'button';
    b.addEventListener('click', function () {
      var ok = function () { b.textContent = '복사했어요'; setTimeout(function () { b.textContent = '복사'; }, 2000); };
      var old = function () { var i = el('textarea'); i.value = n; i.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; r.appendChild(i); i.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { /* 번호는 보이니 직접 */ } i.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(n).then(ok, old); else old();
    });
    r.appendChild(t); r.appendChild(b);
    if (ch) { var a = el('a', '', '카톡으로 문의'); a.href = ch.replace(/\/$/, '') + '/chat'; a.target = '_blank'; a.rel = 'noopener'; r.appendChild(a); }
    return r;
  }
  function backNote() { try { var o = JSON.parse(get(BACK_KEY) || 'null'); return o && Date.now() - o.at < 864e5 ? o : null; } catch (e) { return null; } }
  function errText(e) {
    var w = e && e.why;
    if ((w === 'day' || w === 'month') && asksLeft() === 0) return w === 'day' ? '오늘은 그림이 다 찼어요. 내일 다시 해 주세요.' : '이번 달은 그림이 다 찼어요. 다음 달 1일에 다시 열려요.';   // 맡길 횟수도 없음
    if (w === 'day' || w === 'month') return '왈슨 공장에서 한 장씩 그려요. 사진을 맡겨 주시면 길면 하루 걸려요.';
    if (w === 'amax') return '그림 신청은 한 사람 ' + ((e && e.max) || (srvAsk && srvAsk.max) || 2) + '번까지예요.';
    if (w === 'limit') return '역할 옷은 ' + ((e && e.max) || 2) + '번까지 그려 드려요.';
    if (w === 'tries') return '우리 개 그림은 ' + ((e && e.max) || TRIES) + '번까지 그려 드려요.';
    if (w === 'asked') return '사진은 한 번만 맡길 수 있어요.';
    if (w === 'reasked') return '다시 그려 드릴 수 있는 횟수를 다 썼어요.';
    if (w === 'full') return '오늘 신청은 다 찼어요. 내일 다시 열려요.';
    if (w === 'one') return '기다리는 그림이 있어요. 신청은 한 번에 하나씩이에요 — 그림이 오면 다시 신청해 주세요.';
    if (w === 'ipday') return '오늘은 이 인터넷에서 그림을 많이 그렸어요. 내일 다시 해 주세요.';
    if (w === 'mlimit') return '움직이는 우리 개는 한 계정에 ' + ((e && e.max) || MOTION_MAX) + '번까지 그려 드려요.';
    if (w === 'gused') return '첫 산책 선물은 이미 받았어요.';
    if (w === 'gclosed') return '선물을 준비하고 있어요. 조금 뒤에 다시 해 주세요.';
    if (w === 'macct') return '움직이는 우리 개는 카카오로 기록을 지키면 그려 드려요.';
    if (w === 'closed') return '이 역할 옷은 아직 준비 중이에요.';
    if (w === 'dog') return '이 사진으로는 다 그렸어요. 다른 사진으로 해 보세요.';
    if (w === 'gemini') return '그림이 잘 안 됐어요. 다시 해 볼게요 — 실패한 건 세지 않아요.';
    if (w === 'nodog') return e.same ? '아까 그 사진이에요. 우리 개가 크게 나온 다른 사진으로 골라 주세요.'
      : '사진에서 강아지를 못 찾았어요. ' + (e.left === 0 ? '오늘은 여기까지예요. 내일 우리 개가 크게 나온 사진으로 다시 해 주세요.' : '우리 개가 크게 나온 사진으로 골라 주세요.') + ' 그리는 횟수는 그대로예요.';
    if (w === 'misses') return '오늘은 여기까지예요. 내일 우리 개가 크게 나온 사진으로 다시 해 주세요. 그리는 횟수는 그대로예요.';
    if (w === 'noimage' || w === 'cut') return '그림에서 우리 개를 못 찾았어요. 강아지가 크게 나온 사진으로 해 보세요.';
    if (w === 'bad' || w === 'img') return '사진을 읽지 못했어요. 다른 사진으로 해 보세요.';
    if (w === 'old') return '아직 준비 중이에요. 조금 뒤에 다시 해 주세요.';
    if (w === 'paused') return '지금은 그림 그리기를 잠시 쉬고 있어요. 조금 뒤에 다시 해 주세요.';
    if (w === 'many') return '신청은 네 개까지 기다릴 수 있어요.';
    if (w === 'drawing') return '아까 고른 사진을 그리고 있어요. 다 그리면 방으로 와요.';
    if (w === 'lost') return '사진이 다 가기 전에 화면이 닫혔어요. 사진을 다시 골라 주세요. 그리는 횟수는 그대로예요.';
    if (w === 'slow') return '그림 공장이 지금 답이 없어요. 조금 뒤에 다시 해 주세요.';
    return '인터넷 연결을 확인하고 다시 해 주세요.';
  }

  // ── 고르기 화면(작은 판) ──
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style');
    s.textContent =
      '.dart{display:block}' +
      '.dart-pick{display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:12px;border:2px dashed var(--ink-soft);background:var(--panel);color:var(--ink);font:inherit;font-size:16px;font-weight:800;text-align:left;cursor:pointer}' +
      '.dart-pick img{width:52px;height:52px;object-fit:cover;flex:none;border:2px solid var(--ink)}' +
      '.dart-pick small{display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-top:2px}' +
      '.dart-pick small{word-break:keep-all}' +
      '.dart-note{margin:6px 0 0;font-size:14px;line-height:1.5;color:var(--ink-soft);word-break:keep-all}' +
      '.dart-guide{padding:0;border:0;background:none;color:var(--ink);font:inherit;font-weight:800;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
      '.dart-busy{margin:10px 0 0;font-size:16px;font-weight:800;color:var(--ink)}' +
      '.dart-busy small{display:block;font-size:14px;font-weight:600;color:var(--ink-soft)}' +
      '.dart-cands{display:flex;gap:8px;margin-top:10px}' +
      '.dart-cands:empty{display:none}' +
      '.dart-cands{flex-wrap:wrap}.dart-cands button{position:relative;flex:0 0 84px;height:84px;padding:4px;border:2px solid var(--panel-border);background:var(--bg);cursor:pointer}' +
      '.dart-cands button[aria-pressed="true"]{border-color:var(--ink);box-shadow:0 0 0 3px var(--hl)}' +
      '.dart-cands img{width:100%;height:100%;object-fit:contain}' +
      '.dart-tip{margin:6px 0 0;font-size:14px;color:var(--ink-soft)}.dart-tip[hidden]{display:none}.dart-head{margin-top:10px;font-weight:800}.dart-head:empty{display:none}' +
      '.dart-askb{position:absolute;left:-4px;top:-6px;padding:1px 5px;border-radius:6px;background:var(--ink);color:var(--bg);font-size:11px;font-weight:800}' +
      '.dart-pick[hidden],.dart-again[hidden],.dart-why[hidden]{display:none}' +
      '.dart-why{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.dart-why b{flex:1 1 100%;font-size:15px}.dart-why button{min-height:44px;padding:8px 12px;border:2px solid var(--ink);background:var(--panel);color:var(--ink);font:inherit;font-size:15px;font-weight:700;cursor:pointer}' +
      '.dart-again{margin-top:8px;padding:9px 12px;border:2px solid var(--ink);background:var(--panel);color:var(--ink);font:inherit;font-size:15px;font-weight:800;cursor:pointer}' +
      '.dart-again:disabled{opacity:.45;cursor:default}' +
      '.dart-msg{margin:8px 0 0;font-size:15px;font-weight:700;line-height:1.5;color:var(--accent);word-break:keep-all}' +
      '.dart-msg:empty{display:none}' +
      '.dart-asks{position:fixed;left:0;top:0;width:100%;height:100%;z-index:4000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:rgba(20,14,8,.5)}' +
      'body.azit-rot .dart-asks{width:var(--az-h);height:var(--az-w);transform-origin:0 0;transform:translateX(var(--az-w)) rotate(90deg)}' +
      '.dart-asks-box{width:100%;max-width:420px;max-height:100%;overflow:auto;box-sizing:border-box;padding:16px;border-radius:18px;background:var(--panel,#fff);color:var(--ink,#2a2116)}' +
      '.dart-asks-hd{display:flex;align-items:center;justify-content:space-between;font-size:19px}.dart-asks-x{width:44px;height:44px;margin:-8px -10px -8px 0;border:0;background:none;color:inherit;font:inherit;font-size:26px;cursor:pointer}' +
      '.dart-no{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 0 2px;border-top:1px solid var(--panel-border,#ddd);font-size:15px;color:var(--ink)}.dart-no span{flex:1 1 auto}.dart-no b{user-select:all;-webkit-user-select:all;letter-spacing:.04em}' +
      '.dart-no button,.dart-no a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;box-sizing:border-box;border:1.5px solid var(--panel-border,#ccc);border-radius:10px;background:none;color:inherit;font:inherit;font-size:14px;font-weight:800;text-decoration:none;cursor:pointer}' +
      '.dart-asks-li{padding:14px 0;border-top:1px solid var(--panel-border,#ddd)}.dart-asks-li:first-child{border-top:0}' +
      '.dart-asks-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:16px}.dart-asks-top span{flex:none;padding:3px 9px;border-radius:999px;border:1px solid currentColor;font-size:13px;font-weight:800}' +
      '.dart-asks-li.is-back .dart-asks-top span,.dart-asks-li.is-bad .dart-asks-top span{background:var(--hl,#f2b431);color:var(--hl-ink,#2a2116)}' +
      '.dart-asks-li p{margin:6px 0 4px;font-size:15px;line-height:1.5;word-break:keep-all}.dart-asks-li small{display:block;font-size:13px;color:var(--ink-soft)}.dart-asks-li .dart-again{min-height:44px}';
    document.head.appendChild(s);
  }
  function guideLoad() {   // photo-guide.js를 따로 붙이지 않은 화면도 쓰게
    if (window.WalsonPhotoGuide || document.querySelector('script[data-pg]')) return;
    var sc = document.createElement('script'); sc.src = 'photo-guide.js?v=7'; sc.setAttribute('data-pg', '1'); document.head.appendChild(sc);
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  // ── 받은 그림 · 바로 두 번 · 나머지는 신청(12/08 가르시아 — 흐름 시험 시안 dog-art-flow-sian.html을 앱으로) ──
  //   받은 그림: 사진을 바꿔도 이 휴대폰 목록에 남아 다시 고를 수 있다(walson_dog_art_got, 최근 GOT_MAX장 — 서버 백업엔 빼고)
  //   두 번: 다른 사진으로 바꿔 그려도 이 휴대폰에서 모두 TRIES번(된 것만 셈 — 실패는 안 셈, walson_art_tries)
  //   신청: 두 번을 다 쓰면 한 번에 하나씩(서버 rule11 판 — 옛 판은 한 사람당 한 번 walson_art_asked) — 운영자가 손으로(하루 상한 없음), 운영자가 손 받기를 닫으면 API가 바로(서버 스위치 hand)
  //   맡겨서 받은 그림은 두 번에 세지 않는다. 산책으로 기회 충전은 나중에. 아지트 관리자 모드(walson_azit_admin)는 횟수 없음
  var GOT_KEY = 'walson_dog_art_got', TRY_KEY = 'walson_art_tries', ASKED_KEY = 'walson_art_asked', REASK_KEY = 'walson_art_reasked', GOT_MAX = 6;
  function gotList() { try { var a = JSON.parse(get(GOT_KEY) || '[]'); return Array.isArray(a) ? a.filter(function (c) { return c && c.hi && c.px; }) : []; } catch (e) { return []; } }
  function gotAdd(c, ask) {
    var a = gotList().filter(function (x) { return x.at !== c.at; });
    a.push({ hi: c.hi, px: c.px, at: c.at || Date.now(), ask: ask ? 1 : 0 });
    var cur = load(), keepAt = cur && cur.at;
    while (a.length > GOT_MAX) { var i = 0; while (i < a.length - 1 && a[i].at === keepAt) i++; a.splice(i, 1); }   // 오래된 것부터(지금 방에 있는 그림은 남김)
    while (a.length && !set(GOT_KEY, JSON.stringify(a))) a.shift();   // 저장소가 차면 더 덜어 냄
  }
  function admin() { return get('walson_azit_admin') === '1'; }
  // 12/15 서버가 센 수(그린 뒤 받은 left·max, ping의 charMax·charUsed) — 이 휴대폰 기록과 큰 쪽으로. 숫자는 서버 CHAR_MAX가 정함
  //   12/23 가르시아 "추천대로 만들기" — 그림 신청은 한 사람 모두 2번(서버 ASK_MAX — ping askMax·askUsed). 달이 바뀌어도 다시 안 열림, 돌려보내거나 못 쓴 그림은 안 셈
  var srvTries = null, srvAsk = null;
  function counts(r) {   // ping 답 — 서버가 센 이 휴대폰 수를 받아 둠(카카오 계정의 그리기 수는 그릴 때 받음)
    if (r && r.charMax && !(window.WalsonAccount && WalsonAccount.signedIn && WalsonAccount.signedIn())) srvTries = { max: r.charMax, used: r.charUsed || 0 };
    srvTk = !!(r && r.tk);
    srvAsk = r && r.askMax ? { max: r.askMax, used: r.askUsed || 0 } : null;
    return r;
  }
  function asksLeft() { return !srvAsk || admin() || get('walson_queue_key') ? null : Math.max(0, srvAsk.max - srvAsk.used); }   // null = 한도 없음(운영자) · 모름(옛 서버)
  // 12/24 가르시아 "두번째 그리는 경우에는 살짝 웃고 있게" — 그려 본 아이(대표 me · 같이 사는 아이 번호). 이 표가 생기기 전에 그린 사람은 이 휴대폰에서 된 횟수로(서버 수는 못 자른 그림도 세서 안 씀)
  var DREW_KEY = 'walson_art_drew';
  function drewMap() { try { return JSON.parse(get(DREW_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function drew(kid) { var m = drewMap(); return kid ? !!m[kid] : !!m.me || (!Object.keys(m).length && +(get(TRY_KEY) || 0) > 0); }
  function drewSet(kid) { var m = drewMap(); if (kid && drew('')) m.me = 1; m[kid || 'me'] = 1; set(DREW_KEY, JSON.stringify(m)); }
  function triesMax() { return (srvTries && srvTries.max) || TRIES; }
  function triesUsed() { return Math.max(0, +(get(TRY_KEY) || 0) || 0, (srvTries && srvTries.used) || 0); }
  function triesLeft() { return admin() ? 99 : Math.max(0, triesMax() - triesUsed()); }
  function asked() { return get(ASKED_KEY) === '1'; }
  // 12/22 가르시아 "품질이 떨어져서 맘에 안 드는 걸 다시 그려 달라는데 돈을 받는다?" → "무료로 바꾸기": [한 장 더 그리기 · 1,000원] 시험(12/20)을 내림.
  //   그 버튼은 다시 그려 달라고 한 뒤에만 떠서 아쉬운 사람에게만 돈 얘기를 했다. 12/22 룰(가르시아 "1번 +1번까지만 하고 나머지는 신청"): 바로 그리기 1 + 다시 1, 그 뒤는 [그림 신청하기] — 이유(REDO_WHY)를 고르고 사진을 맡김 · 한 번에 하나 · 하루 받는 수는 서버(rule11 판)가 셈.
  //   누른 휴대폰의 약속(한 장 무료)은 walson_art_more(누른 날)에 그대로 남아 있음 — 다시 그리기가 무료라 지켜짐
  var REDO_WHY = [['like', '안 닮았어요'], ['color', '색이 달라요'], ['shape', '모양이 이상해요']];
  // 어떤 점이 아쉬웠는지 고르는 줄 — 누르면 cb(이유). 사진 고르기 판·아지트 움직임 줄이 같이 씀
  function whyRow(cb, more) {   // more = '새 사진으로 한 장 더'도(그림 신청)
    css();
    var w = el('div', 'dart-why'), h = el('b', '', more ? '왜 신청하시나요?' : '어떤 점이 아쉬웠나요?'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', h.textContent); w.appendChild(h);
    REDO_WHY.concat(more ? [['new', '새 사진으로 한 장 더']] : []).forEach(function (x) { var b = el('button', '', x[1]); b.type = 'button'; b.addEventListener('click', function () { cb(x[0]); }); w.appendChild(b); });
    return w;
  }
  function reasked() { return get(REASK_KEY) === '1'; }

  function kept(c, kid) {   // 그림이 옴 — 받은 그림 목록·횟수에 적음
    track('ok'); drewSet(kid);
    if (!admin()) set(TRY_KEY, String(Math.max(triesUsed(), +(get(TRY_KEY) || 0) + 1)));
    gotAdd(c, false); return c;
  }
  // 사진 한 장을 그리고 받은 그림·횟수까지 적어 둠 — 고르기 판(maker)과 첫 화면(first-star.html)이 같이 씀. o: { breed, kid }
  function drawKeep(p, o) {
    o = o || {}; var first = !p.drawn, t = null;
    if (tkBusy) return Promise.reject({ why: 'drawing' });
    tkBusy = true;
    var old = tkGet(), back = old && old.sig === p.sig && old.kid === (o.kid || '') ? tkWait(old.id).then(drawn).catch(function (e) { if (e && e.why === 'lost') return null; throw e; }) : null;   // 같은 사진으로 다시 — 아까 그리던 것이 와 있으면 새로 그리지 않음
    if (srvTk && !TRIAL) t = { id: uuid(), at: Date.now(), sig: p.sig || '', kid: o.kid || '' };
    return Promise.resolve(back).then(function (c) { if (c) return c; if (t) set(TK_KEY, JSON.stringify(t)); return draw({ tk: t ? t.id : '', again: drew(o.kid), b64: p.b64, sig: p.sig, breed: o.breed || '', keepPhoto: get(KEEP_KEY) !== '0' && first }); })   // 원본은 그 사진의 첫 그림 때 한 번만
      .then(function (c) { tkBusy = false; p.drawn = true; return kept(c, o.kid); }, function (e) { tkBusy = false; track(e && (e.why === 'day' || e.why === 'month') ? 'full' : 'fail'); throw e; });
  }
  function maker(box, opt) {
    opt = opt || {}; css();
    box.innerHTML = '';
    var st = { photo: null, cands: [], sel: -1, busy: false, t0: 0, err: '', asking: false, pickAsk: false }, timer = 0;
    function mine() {   // 받은 그림 · 지금 쓰는 그림 표시(같이 사는 아이면 그 아이가 쓰는 그림)
      var now = load(), curPx = opt.cur ? opt.cur() : '';
      st.cands = gotList(); st.sel = -1;
      st.cands.forEach(function (c, i) { if (opt.cur ? curPx && c.px === curPx : now && c.at === now.at) st.sel = i; });
    }
    mine();
    var file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
    var pick = el('button', 'dart-pick'); pick.type = 'button';
    // 원본 사진 보관(11/30 가르시아 "컴플레인 오면 원본을 봐야" → 같은 날 "그렇게 상세하게 안내할 필요 없어, 다른 곳에 — 괜히 이탈할 것 같아"):
    //   이 화면엔 안내를 더하지 않고 기본으로 보관(어떤 사진이 무엇으로 그려졌는지 봐야 해서 — 12/23 가르시아 "확인을 해야되는데 왜 지우냐"), 끄기·설명은 개인정보 안내(privacy.html #art) 한 곳에서(walson_keep_photo '0'이면 안 보냄)
    guideLoad();
    var note = el('p', 'dart-note');
    var gl = el('button', 'dart-guide', '잘 그려지는 사진 ›'); gl.type = 'button'; note.appendChild(gl);
    note.appendChild(document.createTextNode(' · 그림은 구글 Gemini가 그려요. '));
    var nl = el('a', '', '자세히'); nl.href = 'privacy.html#art'; note.appendChild(nl);
    var busy = el('p', 'dart-busy'), head = el('p', 'dart-tip dart-head'), list = el('div', 'dart-cands'), tip = el('p', 'dart-tip', '제일 닮은 그림을 골라 주세요');
    var again = el('button', 'dart-again'); again.type = 'button';
    var msg = el('p', 'dart-msg');
    var ask = el('button', 'dart-again dart-ask'); ask.type = 'button'; ask.hidden = true;
    var askNote = el('p', 'dart-tip', ''); askNote.hidden = true;
    // 12/15 가르시아 "맡긴 그림 다시 그려 주세요 한 번 열어줘" — 맡겨서 받은 그림이 있을 때만, 한 번(walson_art_reasked) · 사진 찍는 법 → 사진 고르기 → 맡김
    var redo = el('button', 'dart-again dart-ask'); redo.type = 'button'; redo.hidden = true;
    var redoNote = el('p', 'dart-tip'); redoNote.hidden = true;
    var why = whyRow(function (k) { st.pickAsk = true; st.redo = !st.rule && asked(); st.why = k; st.whyOpen = false; render(); guideThenFile(); }, true); why.hidden = true;
    var root = el('div', 'dart');
    [file, pick, note, busy, head, list, tip, again, msg, ask, redo, why, askNote, redoNote].forEach(function (n) { root.appendChild(n); });
    box.appendChild(root);
    // [우리 개 사진 고르기] → 처음 한 번만 사진 찍는 법(12/22 가르시아 "한 장으로 줄이기" — 12/08 '늘 먼저' 번복), 그 뒤엔 바로 사진첩. 다시 보기는 '잘 그려지는 사진 ›'
    function guideThenFile() {
      if (window.WalsonPhotoGuide && !WalsonPhotoGuide.seen()) WalsonPhotoGuide.open({ back: true, onPick: function () { file.click(); } });
      else file.click();
    }
    pick.addEventListener('click', function () {
      if (st.busy || st.asking) return;
      st.redo = false; st.why = ''; st.pickAsk = !!(st.offDraw && (st.rule || !asked()));   // 12/15 바로 그리기를 꺼 둔 동안은 사진을 고르면 바로 맡김
      guideThenFile();
    });
    gl.addEventListener('click', function () { if (window.WalsonPhotoGuide) WalsonPhotoGuide.open({ back: true }); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; file.value = '';
      if (!f) return;
      photo(f).then(function (p) {
        st.photo = p; st.err = '';
        if (st.pickAsk) { st.pickAsk = false; askGo(); return; }
        go();
      }, function (e) { st.err = errText(e); render(); });
    });
    again.addEventListener('click', go);
    // 맡겨 두기 — 한도에 막혀 고른 사진이 있으면 그 사진, 두 번을 다 써서 신청하면 사진 찍는 법 → 새로 고른 사진
    ask.addEventListener('click', function () {
      if (st.asking || st.busy) return;
      if (st.full && st.photo) { st.why = ''; askGo(); return; }
      if (st.rule && st.cands.length) { st.whyOpen = !st.whyOpen; render(); return; }   // 받은 그림이 있으면 무엇이 아쉬운지 먼저
      st.why = '';
      st.redo = false; st.pickAsk = true; guideThenFile();
    });
    redo.addEventListener('click', function () {
      if (st.asking || st.busy) return;
      st.whyOpen = !st.whyOpen; render();
    });
    function askGo() {
      if (!st.photo || st.asking) return;
      st.asking = true; render();
      var re = !!st.redo; st.redo = false;
      askChar({ b64: st.photo.b64, redo: re, why: st.why || '', kid: opt.kid || '' }).then(function (q) { track('ask'); set(re ? REASK_KEY : ASKED_KEY, '1'); try { localStorage.removeItem(BACK_KEY); } catch (e) { /* 그대로 */ } st.full = false; st.err = ''; if (opt.onAsk) opt.onAsk(q); },
        function (e) {
          if (e && e.why === 'amax') { st.err = st.full ? errText({ why: st.full }) : ''; if (opt.onLimit) opt.onLimit(); return; }   // 이유는 단추 아래 줄에
          st.err = errText(e); if (e && e.why === 'full') st.qFull = true;
        })
        .then(function () { st.asking = false; render(); });
    }
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]'); if (!b) return;
      choose(+b.dataset.i);
    });
    function choose(i) { st.sel = i; render(); if (opt.onPick) opt.onPick(st.cands[i]); }
    function go() {
      if (st.busy || !st.photo) return;
      if (triesLeft() <= 0) { st.err = ''; render(); return; }
      if (st.offDraw) { track('full'); st.full = 'month'; st.err = errText({ why: 'month' }); render(); return; }   // 바로 그리기를 꺼 둔 동안은 맡기기만
      st.busy = true; st.err = ''; st.t0 = Date.now(); render(); tick();
      if (opt.onBusy) opt.onBusy(true);
      drawKeep(st.photo, { breed: opt.breed ? opt.breed() : '', kid: opt.kid })
        .then(function (c) {
          st.cands = gotList(); st.busy = false;
          var i = st.cands.length - 1; st.cands.forEach(function (x, k) { if (x.at === c.at) i = k; });
          choose(i);
        }, function (e) { st.full = e && (e.why === 'day' || e.why === 'month') ? e.why : ''; st.err = errText(e); if (e && /^(nodog|misses)$/.test(e.why)) st.photo.no = true; st.busy = false; })
        .then(function () { tick(); render(); if (opt.onBusy) opt.onBusy(false); });
    }
    function tick() {
      if (st.busy && !timer) timer = setInterval(render, 1000);
      if (!st.busy && timer) { clearInterval(timer); timer = 0; }
    }
    function render() {
      var left = triesLeft(), P = pending(), waitQ = P.char, other = !waitQ && Object.keys(P).length > 0, canAsk = st.qOK && !waitQ && (st.rule || !asked()), aLeft = asksLeft(), noAsk = aLeft === 0;   // noAsk = 신청을 다 씀
      pick.innerHTML = '';
      if (st.photo) { var im = el('img'); im.src = st.photo.url; im.alt = ''; pick.appendChild(im); }
      var tx = el('span', '', st.photo ? '다른 사진으로' : '우리 개 사진 고르기');
      tx.appendChild(el('small', '', left <= 0 ? '모두 그렸어요' : '바로 그리기 ' + triesMax() + '번 · ' + left + '번 남음'));
      if (admin()) tx.lastChild.textContent = '관리자 — 횟수 없음';
      if (st.offDraw) { tx.firstChild.textContent = '맡길 사진 고르기'; tx.lastChild.textContent = '운영자가 늦어도 하루 안에 답해 드려요'; }
      pick.appendChild(tx);
      pick.hidden = st.offDraw ? (st.rule ? st.cands.length > 0 || other || st.qFull || noAsk : asked()) || !!waitQ || st.asking : left <= 0 && !st.busy;
      pick.disabled = st.busy || st.asking;
      busy.hidden = !st.busy;
      busy.innerHTML = '';
      if (st.busy) { busy.appendChild(document.createTextNode('우리 개를 그리는 중… ' + Math.floor((Date.now() - st.t0) / 1000) + '초')); busy.appendChild(el('small', '', '보통 20~40초 걸려요')); }
      list.innerHTML = '';
      st.cands.forEach(function (c, i) {
        var b = el('button'); b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-pressed', String(st.sel === i));
        b.setAttribute('aria-label', (i + 1) + '번째 받은 그림' + (c.ask ? '(맡긴 사진)' : ''));
        var im = el('img'); im.src = c.hi; im.alt = ''; b.appendChild(im);
        if (c.ask) b.appendChild(el('span', 'dart-askb', '맡김'));
        list.appendChild(b);
      });
      head.textContent = st.cands.length ? '받은 그림' : '';
      tip.hidden = st.cands.length < 2;
      again.hidden = !st.photo || st.photo.no || st.busy || left <= 0 || (!st.photo.drawn && !st.err) || st.full;
      again.disabled = st.busy;
      again.textContent = st.photo && st.photo.drawn ? '안 닮았어요 — 다시 그리기(' + left + '번 남음)' : '다시 해 보기';
      var m = st.paused ? errText({ why: 'paused' }) : st.err;
      if (!m && waitQ && !st.busy) m = '왈슨 공장에서 그리는 중이에요. 길면 하루 걸려요.';
      if (!m && !waitQ && !st.busy) { var bn = backNote(); if (bn && bn.k === 'char') m = backText(bn.why, 'char'); }   // 12/15 운영자가 돌려보낸 이유   // 12/06 가르시아 "하루 안에라고 해줘 — 초기엔 그것보다 빨리 갈 테니"
      if (!m && !st.rule && st.offDraw && asked() && !waitQ && !st.busy) m = st.cands.length ? '받은 그림 중에서 골라 주세요.' : '사진 맡기기는 한 번이에요.';
      if (!m && left <= 0 && !st.busy && !canAsk) m = st.cands.length ? '모두 그렸어요. 받은 그림 중에서 골라 주세요.' : '모두 그렸어요.';
      msg.textContent = m;
      var showAsk = canAsk && !st.busy && !st.paused && (st.offDraw ? !!st.rule && (st.cands.length > 0 || other || st.qFull || noAsk) : st.full ? !!st.photo && !noAsk : left <= 0);
      ask.hidden = !showAsk; askNote.hidden = !showAsk;
      ask.disabled = st.asking || noAsk || (st.rule && (other || st.qFull)); ask.setAttribute('aria-expanded', String(!!st.whyOpen));
      askNote.textContent = noAsk ? errText({ why: 'amax' }) : st.rule && other ? errText({ why: 'one' }) : st.rule && st.qFull ? errText({ why: 'full' })
        : '운영자가 직접 보고 늦어도 하루 안에 답해 드려요 · ' + (st.rule ? '오픈 기간 무료 · ' + (aLeft === null ? '한 번에 하나씩' : aLeft + '번 남음') : '한 번');
      ask.textContent = st.asking ? '맡기는 중…' : st.full ? '이 사진으로 신청하기' : '그림 신청하기';
      var showRedo = !st.rule && st.qOK && asked() && !reasked() && !waitQ && !st.busy && !st.paused && st.cands.some(function (c) { return c.ask; });
      redo.hidden = !showRedo; redoNote.hidden = !showRedo; why.hidden = !(showRedo || (showAsk && st.rule && !st.full && !ask.disabled)) || !st.whyOpen; redo.setAttribute('aria-expanded', String(!!st.whyOpen));
      redoNote.textContent = '무료예요. 사진을 골라 맡기면(같은 사진도 돼요) 운영자가 하루 안에 다시 그려 드려요 · 한 번';
      redo.disabled = st.asking;
      redo.textContent = st.asking ? '맡기는 중…' : '맡긴 그림이 아쉬워요 — 다시 그려 주세요';
      if (st.paused) { pick.disabled = true; again.hidden = true; }
    }
    function sync() { return ping().then(function (r) {
      st.qOK = !!(r && r.qkinds && r.qkinds.indexOf('char') >= 0); st.rule = !!(r && r.rule11); st.qFull = !!(r && r.queueFull);
      if (r && Array.isArray(r.off) && r.off.indexOf('char') >= 0) {   // 연결이 안 되면 off가 true로 온다
        if (st.qOK) st.offDraw = true;   // 꺼 둬도 맡기기는 받는다 — 사진을 고르면 [사진 맡겨 두기]
        else st.paused = true;
      }
      render();
    }); }   // 운영자가 캐릭터 그리기를 꺼 두면 고르기부터 막는다
    render(); sync();
    // pick — 바깥 [+] 칸에서도 바로 사진 고르기(12/24, 누른 그 자리에서 불러야 휴대폰이 사진첩을 연다)
    return { selected: function () { return st.cands[st.sel] || null; }, busy: function () { return st.busy; }, pick: function () { if (!pick.hidden && !pick.disabled) pick.click(); }, sync: function () { mine(); return sync(); } };   // sync — 열어 둔 사이 신청의 답이 오면 다시 그림
  }

  // 그림 → 선만 남긴 스케치(12/24 스케치 강아지 — 다 그린 순간 우리 개 스케치에 색이 칠해지게). _dev/starter-sketch.py와 같은 셈
  function sketchImg(src) {
    return loadImg(src).then(function (im) {
      var k = Math.min(1, 420 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
      function cv(a, b) { var c = document.createElement('canvas'); c.width = a; c.height = b; var g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return { c: c, g: g }; }
      var A = cv(w, h), B = cv(w, h), S = cv(Math.max(1, Math.round(w / 14)), Math.max(1, Math.round(h / 14))), T = cv(w, h);
      A.g.drawImage(im, 0, 0, w, h);
      B.g.fillStyle = '#fff'; B.g.fillRect(0, 0, w, h); B.g.drawImage(A.c, 0, 0);
      S.g.drawImage(smallCopy(B.c, S.c.width, S.c.height), 0, 0); T.g.drawImage(S.c, 0, 0, w, h);
      var a = A.g.getImageData(0, 0, w, h), p = a.data, q = B.g.getImageData(0, 0, w, h).data, r = T.g.getImageData(0, 0, w, h).data, al = new Uint8Array(w * h), e = 2, i, x, y;
      for (i = 0; i < w * h; i++) al[i] = p[i * 4 + 3];
      function lum(d, j) { return d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11; }
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        i = y * w + x; if (!al[i]) continue;
        var j = i * 4, g0 = lum(q, j), n = Math.min(x < e ? 0 : al[i - e], x >= w - e ? 0 : al[i + e], y < e ? 0 : al[i - e * w], y >= h - e ? 0 : al[i + e * w]);
        var v = Math.max(Math.min(1, Math.max(0, (lum(r, j) - g0 - 5) / 38)), Math.min(1, Math.max(0, (60 - g0) / 34)), Math.max(0, al[i] - n) / 255 * .95);
        p[j] = 255 - 181 * v; p[j + 1] = 253 - 189 * v; p[j + 2] = 247 - 189 * v;
      }
      A.g.putImageData(a, 0, 0); return A.c.toDataURL('image/png');
    });
  }
  window.WalsonDogArt = { sketchImg: sketchImg, ping: ping, photo: photo, draw: draw, drawKeep: drawKeep, drawResume: drawResume, role: role, load: load, save: save, toAzit: toAzit, errText: errText, backText: backText, backNote: backNote, asks: asks, asksNew: asksNew, openAsks: openAsks, maker: maker, guideLoad: guideLoad,
    fromImage: fromImage, furOf: furOf, TRIES: TRIES, triesLeft: triesLeft, asksLeft: asksLeft, gotList: gotList, outfit: outfit, outfits: outfits, saveOutfit: saveOutfit, outfitOn: outfitOn,
    askNo: function () { return dev(); },
    freeLeft: freeLeft, freeUsed: freeUsed, outfitLeft: outfitLeft, pending: pending, askOutfit: askOutfit, checkQueue: checkQueue,
    askChar: askChar, askMotion: askMotion, canAskMotion: canAskMotion, contactRow: contactRow, BACK_WHY: BACK_WHY, backWhy: backWhy, walkGift: walkGift, walkMore: walkMore, walkGiftState: walkGiftState, setWalkGift: setWalkGift, dueText: dueText, motionLeft: motionLeft, motionCount: motionCount, motionAcct: motionAcct, motionOf: motionOf, motion: motion, saveMotion: saveMotion, takeArrived: takeArrived, whyRow: whyRow };
})();
