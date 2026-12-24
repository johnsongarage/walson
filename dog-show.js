// 우리 개 자랑 링크(2026-12-17 가르시아 "링크로 방문했다면 그걸(우리 개를) 자랑하고 싶지, 아지트를 자랑하고 싶진 않거든" →
//   "출시를 미루더라도 B(서버) 형태로"). 전역 window.WalsonDogShow.
// 왜: 방 구경 링크(#see — 주소 글자)는 방만 보여 줬다. 받은 사람이 먼저 봐야 할 건 우리 개 — 사진으로 그린 우리 개 그림은 글자가 아니라
//   주소에 담을 수 없어서 서버에 잠깐 맡긴다. 받는 화면은 show.html(우리 개 무대 → 소개 → 이번 달 별자리 → 방 구경).
// 보내는 것(서버 표 walson_show — hq walson/docs/supabase-dog-show.sql): 우리 개 이름·견종·크기·성별·인사 신호·한 줄 소개(정해진 문장),
//   이번 달 산책 숫자 합계(산책 수·분·비 오는 날·밤 산책·바깥 구경한 주·치운 응가), 이번 달 별자리 걸은 날 수, 방 모습 글자(azit-room.js linkEncode),
//   사진으로 그린 우리 개 그림 한 장(없으면 견종 그림 번호만), 이번 달 별자리 그림 한 장.
// 보내지 않는 것: 위치·산책 길·날짜와 시각·진짜 사진·견주 이름·연락처·자유 글.
// 누가 보나: 링크를 가진 사람 누구나(번호 10글자 무작위, 목록·검색 없음). 마지막으로 보낸 날부터 30일 뒤 사라지고 [링크 끄기]면 바로.
// 처음 한 번은 판에서 무엇이 가는지 보여 주고 [링크 만들기]를 눌러야 만든다(미리 동의된 것 없음). 이 휴대폰 walson_show { id, key, at } — 백업·옮기기 파일엔 안 실음.
// 12/18 가르시아 "자기 개가 엉터리로 나온 게 링크로 퍼지는 거 막는 법" → 보내기 전에 받는 사람이 볼 그림을 크게 보여 주고 묻는다
//   ([그린 그림]·[견종 그림] — 고른 것은 walson_show.pic, 그린 그림이면 그 그림 at을 .sig에). 링크를 만든 뒤 방 강아지 그림이 바뀌면
//   아지트가 checkArt()를 불러 "자랑 링크 그림도 바꿀까요?"를 한 번 묻는다(같은 그림엔 다시 안 물음 — .asked). 퍼진 링크도 서버 그림을 읽으니 바로 바뀜.
// 아이폰은 기다린 뒤엔 공유 창을 못 여니 — 올리기가 끝나면 판의 [보내기]를 한 번 더 누른다.
//
// WalsonDogShow.open({ room: '1.xxx'(방 모습 글자 — 아지트에서), from: 'azit'|'pass' })
// WalsonDogShow.off() → Promise · state() · url()
(function () {
  if (window.WalsonDogShow) return;
  var KEY = 'walson_show', ROOM_KEY = 'walson_room_code';
  var IMG_MAX = 150000;   // 서버 한도 160KB 아래

  function cfg() { var c = window.WALSON_CONFIG && WALSON_CONFIG.cloudBackup; return c && c.url && c.anonKey ? c : null; }
  function getJ(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function setJ(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 이번만 */ } }
  function state() { var s = getJ(KEY); return s && /^[a-z0-9]{10}$/.test(s.id) && /^[0-9a-f]{32}$/.test(s.key) ? s : null; }
  function rnd(n, abc) { var b = new Uint8Array(n), o = ''; crypto.getRandomValues(b); for (var i = 0; i < n; i++) o += abc[b[i] % abc.length]; return o; }
  function newState() { return { id: rnd(10, 'abcdefghijkmnpqrstuvwxyz23456789'), key: rnd(32, '0123456789abcdef'), at: 0 }; }
  function base() { var C = window.WALSON_CONFIG || {}; return (C.appUrl || (location.origin + location.pathname.replace(/[^/]*$/, ''))).replace(/\/$/, ''); }
  function url(s) { s = s || state(); return s ? base() + '/s/dog/#' + s.id : ''; }

  function rpc(name, args) {
    var c = cfg();
    if (!c) { var e0 = new Error('서버가 아직 준비되지 않았어요.'); e0.code = 'off'; return Promise.reject(e0); }
    return fetch(c.url.replace(/\/$/, '') + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: /^sb_/.test(c.anonKey) ? { 'Content-Type': 'application/json', apikey: c.anonKey }
        : { 'Content-Type': 'application/json', apikey: c.anonKey, Authorization: 'Bearer ' + c.anonKey },
      body: JSON.stringify(args)
    }).then(function (r) {
      if (!r.ok) { var e = new Error(r.status === 404 ? '서버가 아직 자랑 링크를 모르는 옛 판이에요.' : '서버에 닿지 못했어요(' + r.status + ').'); e.code = r.status === 404 ? 'old' : 'net'; throw e; }
      return r.json();
    }, function () { var e = new Error('인터넷 연결을 확인해 주세요.'); e.code = 'net'; throw e; });
  }

  // 화면에 없는 스크립트를 차례로 받기(워킹패스엔 별자리 파일이 없다) — 같은 파일이 이미 있으면 건너뜀
  function need(list) {
    return list.reduce(function (p, src) {
      return p.then(function () {
        var name = src.split('?')[0];
        if (document.querySelector('script[src^="' + name + '"]')) return;
        return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.body.appendChild(s); });
      });
    }, Promise.resolve());
  }
  var DEPS = ['reward-rules.js?v=32', 'azit-room.js?v=130', 'dog-anchor.js?v=4', 'dog-constellation-data.js?v=2', 'constellation-edit-data.js?v=2',
    'constellation-box-data.js?v=8', 'dog-constellation.js?v=17', 'walk-stars.js?v=51', 'dog-stage.js?v=5'];

  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); im.onload = function () { ok(im.naturalWidth ? im : null); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function blob64(b) { return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(String(fr.result).split(',')[1] || null); }; fr.onerror = function () { ok(null); }; fr.readAsDataURL(b); }); }
  function toBlob(c, type, q) { return new Promise(function (ok) { try { c.toBlob(function (b) { ok(b); }, type, q); } catch (e) { ok(null); } }); }
  // 캔버스 → 160KB 안 그림(webp가 되면 webp, 사파리는 png로 돌아옴 — 투명이 필요 없으면 jpeg로)
  function encode(c, opaque) {
    var tries = [['image/webp', 0.86], ['image/webp', 0.7]].concat(opaque ? [['image/jpeg', 0.85], ['image/jpeg', 0.7]] : [['image/png']]);
    var i = 0;
    function next() {
      if (i >= tries.length) return Promise.resolve(null);
      var t = tries[i++];
      return toBlob(c, t[0], t[1]).then(function (b) {
        if (b && b.size <= IMG_MAX && (b.type === t[0] || (!opaque && b.type === 'image/png'))) return blob64(b);
        return next();
      });
    }
    return next();
  }
  function shrink(im, maxSide) {
    var k = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return c;
  }
  function artNow() { var a = getJ('walson_dog_art'); return a && (a.hi || a.png) ? a : null; }
  function artSig() { var a = artNow(); return a ? String(a.at || (a.hi || a.png).length) : ''; }
  function artImage() {
    var a = artNow(), src = a && (a.hi || a.png); if (!src) return Promise.resolve(null);
    return loadImg(src).then(function (im) {
      if (!im) return null;
      return encode(shrink(im, 320), false).then(function (b) { return b || encode(shrink(im, 240), false); });
    });
  }
  function skyImage() {
    if (!window.WalsonStars || !WalsonStars.skyShot) return Promise.resolve(null);
    return Promise.resolve(WalsonStars.prepShape ? WalsonStars.prepShape() : null).then(function () {
      try { var c = WalsonStars.skyShot(720, 600); return c ? encode(c, true) : null; } catch (e) { return null; }
    });
  }
  function sizeOf(p) { return /^(small|medium|large)$/.test(p.size) ? p.size : ''; }

  // 보낼 것 모으기 → { data, art(base64|null), sky(base64|null) }
  function build(opts) {
    return need(DEPS).then(function () {
      var p = (window.WalsonStore && WalsonStore.profile()) || {}, AZ = window.WalsonAzit;
      var walks = (window.WalsonStore && WalsonStore.walks()) || [];
      walks = walks.filter(function (w) { return !w || !Array.isArray(w.dogs) || !w.dogs.length || w.dogs.indexOf('main') >= 0; });   // 대표 강아지가 간 산책만
      var d = window.WalsonDogStage ? WalsonDogStage.monthOf(walks) : null, m = window.WalsonStars ? WalsonStars.month() : null;
      var dex = '';
      try { if (AZ) dex = AZ.myDog ? AZ.myDog(AZ.loadState()) : (AZ.dogFromBreed(p.breed || '') || ''); } catch (e) { dex = ''; }
      var tag = window.DogTags ? DogTags.lineFor(p) : '';
      var room = opts && opts.room ? opts.room : (getJ(ROOM_KEY) || {}).code || '';
      var data = { v: 1, n: String(p.name || '').slice(0, 12), b: String(p.breed || '').slice(0, 20), d: /^[a-z0-9_]{2,24}$/.test(dex) ? dex : '',
        z: sizeOf(p), x: p.sex === 'female' || p.sex === 'male' ? p.sex : '', g: /^(green|yellow|red)$/.test(p.signal) ? p.signal : '', t: String(tag || '').slice(0, 40),
        m: d ? { ym: d.ym, walks: d.walks, min: Math.round(d.min), rain: d.rain, night: d.night, weeks: d.weeks, poop: d.poop, today: !!d.today } : null,
        s: m ? { ym: m.ym, days: m.days, full: !!m.full } : null,
        r: typeof room === 'string' && room.length < 9000 && /^1\.[A-Za-z0-9_-]+$/.test(room) ? room : '' };
      var pic = opts && opts.pic === 'breed' ? 'breed' : 'art';
      return Promise.all([pic === 'art' ? artImage() : null, skyImage()]).then(function (r) { return { data: data, art: r[0], sky: r[1] }; });
    });
  }

  function send(opts) {
    opts = opts || {};
    var s = state() || newState();
    return build(opts).then(function (pack) {
      if (!pack.data.n) { var e = new Error('워킹패스에 우리 개 이름을 먼저 적어 주세요.'); e.code = 'noname'; throw e; }
      return rpc('walson_show_put', { p_id: s.id, p_key: s.key, p_data: pack.data, p_art: pack.art, p_sky: pack.sky }).then(function (r) {
        if (r === 'wait' && opts.must) { var ew = new Error('방금 보냈어요. 1분 뒤에 다시 해 주세요.'); ew.code = 'wait'; throw ew; }
        if (r === 'ok' || (r === 'wait' && state())) {
          s.pic = pack.art ? 'art' : 'breed'; s.sig = pack.art ? artSig() : ''; s.asked = '';
          if (r === 'ok') s.at = Date.now(); setJ(KEY, s); return s;
        }
        if (r === 'taken') { setJ(KEY, null); return send(opts); }   // 번호가 겹침(거의 없음) — 새 번호로
        var e = new Error(r === 'full' ? '오늘은 자랑 링크가 너무 많이 만들어졌어요. 내일 다시 해 주세요.' : r === 'bad' ? '이름에 전화번호나 인터넷 주소가 있으면 링크를 만들 수 없어요.' : '링크를 만들지 못했어요.');
        e.code = r; throw e;
      });
    });
  }
  function off() {
    var s = state(); if (!s) return Promise.resolve(true);
    return rpc('walson_show_off', { p_id: s.id, p_key: s.key }).then(function () { setJ(KEY, null); return true; });
  }
  function views() { var s = state(); return s ? rpc('walson_show_views', { p_id: s.id, p_key: s.key }).catch(function () { return null; }) : Promise.resolve(null); }

  // ── 판 ──
  var CSS = '.dsh{position:fixed;inset:0;z-index:3100;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,16,12,.45);-webkit-tap-highlight-color:transparent}' +
    '.dsh-c{width:100%;max-width:480px;max-height:92dvh;overflow:auto;background:var(--panel,#fffaf0);color:var(--ink,#2c2018);border-radius:22px 22px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.2)}' +
    '.dsh h2{margin:0 0 6px;font-size:21px;font-weight:800}.dsh p{margin:0 0 10px;font-size:15px;line-height:1.55;color:var(--ink-soft,#6b5a4a)}' +
    '.dsh ul{margin:0 0 12px;padding:0;list-style:none;font-size:14px;line-height:1.5}.dsh li{padding:6px 0 6px 22px;position:relative;border-top:1px dashed var(--panel-border,#e2d3b6)}' +
    '.dsh li:before{content:"";position:absolute;left:4px;top:13px;width:8px;height:8px;border-radius:50%;background:var(--hl,#f2b52f)}.dsh li.no:before{background:#c9bba8}' +
    '.dsh li b{color:var(--ink,#2c2018)}' +
    '.dsh .row{display:flex;gap:8px;margin-top:12px}.dsh button{flex:1;min-height:52px;border-radius:14px;font:700 16px Pretendard,system-ui,sans-serif;cursor:pointer;border:1.5px solid var(--ink,#2c2018);background:var(--panel,#fffaf0);color:var(--ink,#2c2018)}' +
    '.dsh button.main{background:var(--hl,#f2b52f);color:var(--hl-ink,#2c2018)}.dsh .lite{border:0;background:none;min-height:44px;font-weight:600;font-size:14px;color:var(--ink-soft,#6b5a4a);text-decoration:underline;flex:none;padding:0 6px}' +
    '.dsh .spin{width:34px;height:34px;margin:18px auto;border-radius:50%;border:4px solid var(--panel-border,#e2d3b6);border-top-color:var(--hl,#f2b52f);animation:dshS .9s linear infinite}' +
    '@keyframes dshS{to{transform:rotate(360deg)}}.dsh .url{font-size:13px;word-break:break-all;background:var(--bg,#f6eedb);border-radius:10px;padding:8px 10px;margin:4px 0 0;color:var(--ink-soft,#6b5a4a)}' +
    '.dsh .pv{display:flex;flex-direction:column;align-items:center;gap:6px;margin:6px 0 12px;padding:14px;border-radius:16px;background:var(--bg,#f6eedb)}' +
    '.dsh .pv img{width:180px;height:180px;object-fit:contain}.dsh .pv .pvq{font-size:15px;font-weight:700;color:var(--ink,#2c2018)}' +
    '.dsh .pick{display:flex;gap:8px;width:100%}.dsh .pick button{min-height:44px;font-size:15px;border-radius:12px}' +
    '.dsh .pick button[aria-pressed="true"]{background:var(--hl,#f2b52f);color:var(--hl-ink,#2c2018)}' +
    '.dsh .note{min-height:20px;margin-top:8px;font-size:14px;color:var(--ink-soft,#6b5a4a);text-align:center}';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tr(how) { try { if (window.WalsonTrack) WalsonTrack.send('share', { what: 'dog_show', how: how }); } catch (e) { /* 그냥 */ } }

  function open(opts) {
    opts = opts || {};
    if (!document.getElementById('dsh-css')) { var st = document.createElement('style'); st.id = 'dsh-css'; st.textContent = CSS; document.head.appendChild(st); }
    var root = document.createElement('div'); root.className = 'dsh'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '우리 개 자랑 링크');
    var card = document.createElement('div'); card.className = 'dsh-c'; root.appendChild(card); document.body.appendChild(root);
    var p = (window.WalsonStore && WalsonStore.profile()) || {}, nm = p.name || '우리 개';
    function close() { root.remove(); }
    root.addEventListener('click', function (e) { if (e.target === root) close(); });

    // 받는 사람이 볼 그림 — 그린 그림이 있으면 그것과 견종 그림 중 고름(처음엔 지난번 고른 것, 없으면 그린 그림)
    var st0 = state(), art = artNow(), dexSrc = '';
    var pic = !art ? 'breed' : st0 && st0.pic === 'breed' ? 'breed' : 'art';
    function pvHtml() {
      var src = pic === 'art' && art ? (art.hi || art.png) : dexSrc;
      return '<div class="pv">' + (src ? '<img alt="" src="' + esc(src) + '">' : '') +
        '<div class="pvq">받는 사람은 ' + esc(nm) + '를 이 그림으로 만나요</div>' +
        (art ? '<div class="pick"><button type="button" data-a="pa" aria-pressed="' + (pic === 'art') + '">그린 그림</button>' +
          '<button type="button" data-a="pb" aria-pressed="' + (pic === 'breed') + '">견종 그림</button></div>' : '') + '</div>';
    }
    function consent() {
      var again = !!state();
      card.innerHTML = '<h2>' + esc(nm) + ' 자랑 링크</h2>' + pvHtml() + (again ? '' : '<p>링크를 받은 사람이 ' + esc(nm) + '를 먼저 만나고, 방도 구경해요.</p>' +
        '<ul><li><b>보내는 것</b> — ' + (pic === 'art' ? '사진으로 그린 ' + esc(nm) + ' 그림(진짜 사진 아님)' : '견종 그림') + ' · 이름·견종·인사 · 이번 달 산책 숫자 · 별자리 그림 · 방 모습</li>' +
        '<li class="no"><b>안 보내는 것</b> — 위치·산책 길·산책한 날짜와 시각·진짜 사진</li>' +
        '<li><b>누가 보나</b> — 링크를 가진 사람 누구나. 마지막으로 보낸 날부터 30일 뒤 사라지고, 언제든 끌 수 있어요 <a href="privacy.html#show" style="color:inherit">자세히</a></li></ul>') +
        '<div class="row"><button type="button" data-a="x">취소</button><button type="button" class="main" data-a="go">' + (again ? '이 그림으로 보내기' : '링크 만들기') + '</button></div>';
    }
    function busy() { card.innerHTML = '<h2>' + esc(nm) + ' 자랑 링크</h2><div class="spin" aria-label="만드는 중"></div><p style="text-align:center">링크를 만드는 중이에요…</p>'; }
    function ready(s) {
      var mob = !!(window.WalsonDevice && WalsonDevice.isMobile() && navigator.share);
      card.innerHTML = '<h2>링크가 준비됐어요</h2><p>' + esc(nm) + ' ' + (s.pic === 'breed' ? '견종 그림' : '그림') + '과 이번 달 산책이 담겼어요. 30일 동안 열려요.</p>' +
        '<div class="url">' + esc(url(s)) + '</div><div class="note" id="dsh-note"></div>' +
        '<div class="row">' + (mob ? '<button type="button" class="main" data-a="share">카톡·메신저로 보내기</button>' : '') +
        '<button type="button"' + (mob ? '' : ' class="main"') + ' data-a="copy">링크 복사</button></div>' +
        '<div class="row" style="justify-content:space-between"><button type="button" class="lite" data-a="off">링크 끄기</button><button type="button" class="lite" data-a="x">닫기</button></div>';
      views().then(function (n) { var el = card.querySelector('#dsh-note'); if (el && n > 0) el.textContent = '지금까지 ' + n + '번 열어 봤어요'; });
    }
    function fail(e) {
      var old = e && (e.code === 'old' || e.code === 'off') && opts.roomUrl;
      card.innerHTML = '<h2>링크를 만들지 못했어요</h2><p>' + esc((e && e.message) || '잠시 뒤 다시 해 주세요.') + '</p>' +
        '<div class="row"><button type="button" data-a="x">닫기</button>' + (old ? '<button type="button" class="main" data-a="room">방 링크만 보내기</button>' : '<button type="button" class="main" data-a="go">다시 해 보기</button>') + '</div>';
    }
    function go() {
      busy();
      send({ room: opts.room, pic: pic }).then(ready, fail);
    }
    function note(t) { var el = card.querySelector('#dsh-note'); if (el) el.textContent = t; }
    card.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a'), s = state(), text = nm + ' 좀 보세요 🐾';
      if (a === 'x') close();
      else if (a === 'pa' || a === 'pb') { pic = a === 'pa' ? 'art' : 'breed'; consent(); }
      else if (a === 'go') go();
      else if (a === 'share' && s) {
        WalsonDevice.share({ title: nm + ' 자랑', text: text, url: url(s) }).then(function () { tr('share'); }, function (err) {
          if (!(err && err.name === 'AbortError')) note('공유 창을 열지 못했어요 — [링크 복사]를 눌러요');
        });
      } else if (a === 'copy' && s) {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + '\n' + url(s)).then(function () { tr('copy'); note('복사했어요 — 카톡·메신저에 붙여 넣어요'); }, function () { note('복사하지 못했어요'); });
        else note('이 브라우저에선 복사하지 못해요');
      } else if (a === 'off') {
        if (!confirm('자랑 링크를 끌까요? 받은 사람도 더는 못 봐요.')) return;
        off().then(function () { card.innerHTML = '<h2>링크를 껐어요</h2><p>서버에서 지웠어요. 다시 보내면 새 링크가 생겨요.</p><div class="row"><button type="button" data-a="x">닫기</button></div>'; },
          function (err) { note((err && err.message) || '끄지 못했어요'); });
      } else if (a === 'room' && opts.roomUrl) {
        var t2 = nm + '네 방에 놀러 와요 🐾';
        if (window.WalsonDevice && WalsonDevice.isMobile() && navigator.share) WalsonDevice.share({ title: nm + '네 방', text: t2, url: opts.roomUrl }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(t2 + '\n' + opts.roomUrl).then(function () { card.querySelector('p').textContent = '방 링크를 복사했어요'; });
      }
    });
    if (!cfg()) { fail({ code: 'off', message: '서버가 아직 준비되지 않았어요.' }); return; }
    // 견종 그림 번호는 아지트 파일을 받아야 알아서 — 잠깐 돌기를 보이고 판을 그림
    busy();
    need(DEPS).then(function () {
      try { var AZ = window.WalsonAzit, d = AZ && (AZ.myDog ? AZ.myDog(AZ.loadState()) : AZ.dogFromBreed(p.breed || '')); if (d && AZ.dogSrc) dexSrc = AZ.dogSrc(d); else if (d) dexSrc = 'icons/soft/dex/' + d + '.webp'; } catch (e) { dexSrc = ''; }
      if (root.isConnected) consent();
    });
  }

  // 링크를 만든 뒤 방 강아지 그림(walson_dog_art)이 바뀌었으면 한 번 묻기 — 아지트가 내 방을 열거나 꾸미기를 닫을 때 부름
  function checkArt() {
    var s = state(); if (!s || s.pic !== 'art' || !cfg()) return;
    var sig = artSig(); if (!sig || sig === s.sig || sig === s.asked) return;
    if (document.querySelector('.dsh')) return;
    s.asked = sig; setJ(KEY, s);   // 이 그림엔 다시 안 물음
    var a = artNow(), p = (window.WalsonStore && WalsonStore.profile()) || {}, nm = p.name || '우리 개';
    if (!document.getElementById('dsh-css')) { var st = document.createElement('style'); st.id = 'dsh-css'; st.textContent = CSS; document.head.appendChild(st); }
    var root = document.createElement('div'); root.className = 'dsh'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '자랑 링크 그림 바꾸기');
    root.innerHTML = '<div class="dsh-c"><h2>자랑 링크 그림도 바꿀까요?</h2><div class="pv"><img alt="" src="' + esc(a.hi || a.png) + '"></div>' +
      '<p>' + esc(nm) + ' 그림이 바뀌었어요. 바꾸면 이미 보낸 링크에서도 이 그림이 보여요.</p><div class="note" id="dsh-note"></div>' +
      '<div class="row"><button type="button" data-a="x">그대로 둘게요</button><button type="button" class="main" data-a="up">바꾸기</button></div></div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) {
      var b = e.target === root ? root : e.target.closest && e.target.closest('[data-a]'); if (!b) return;
      var act = b === root ? 'x' : b.getAttribute('data-a');
      if (act === 'x') { root.remove(); return; }
      if (act === 'up') {
        var n = root.querySelector('#dsh-note'); n.textContent = '바꾸는 중이에요…'; b.disabled = true;
        send({ pic: 'art', must: true }).then(function () { n.textContent = '바꿨어요'; setTimeout(function () { root.remove(); }, 900); },
          function (err) { var t = getJ(KEY); if (t) { t.asked = ''; setJ(KEY, t); } n.textContent = (err && err.message) || '바꾸지 못했어요'; b.disabled = false; });
      }
    });
  }

  // 아지트가 내 방 모습 글자를 적어 두면(walson_room_code) 워킹패스에서 보낼 때도 방이 같이 간다
  function saveRoom(code) { if (typeof code === 'string' && /^1\.[A-Za-z0-9_-]+$/.test(code)) setJ(ROOM_KEY, { code: code, at: Date.now() }); }

  window.WalsonDogShow = { open: open, off: off, state: state, url: url, saveRoom: saveRoom, build: build, views: views, checkArt: checkArt };
})();
