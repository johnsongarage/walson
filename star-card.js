// 별 공유 사진 · 겹친 사진 — 2026-12-01 가르시아
//   "공유하기 하려면 별자리가 맞지 영수증은 의미 없어 보인다 … 산책 후 영수증에 들어간 내용들 별자리 화면과 분위기에 맞게 톤다운된 숫자와 정보 위주로,
//    찍은 숫자 기록과 정리된 멘트까지 해서 세로 화면으로 공유할 수 있는 사진" → "그렇게 해줘 · 오늘 찍은 사진이 여러 개면 겹쳐서 보이게 하고 맨 앞 것만,
//    누르면 드래그해서 죽 펼쳐 볼 수도 · 겹쳐서 여러 개가 있다 정도로만 알 수 있게 · 하늘에 보이는 사진들에도"
// 전역 window.WalsonStarCard — sky.html(별 하나 · 기록 요약 판) · walk-history.html(그날 창) · index.html([산책] 오늘 별)이 같이 쓴다.
//
// ① draw(산책) → 1080×1920 캔버스(Promise). 밤하늘 + 이 달 우리 개 별자리(오늘 별만 밝게) + "12월의 9번째 별" + 겹친 사진(맨 앞 한 장) +
//    한 문장(star-memory.js — 별 하나 화면과 같은 말) + 흐린 숫자 줄 + WALSON 두 줄(site-config.js brand, 홍보물 규칙).
//    넣지 않는 것: 위치·경로·지도·장소 이름(영수증과 같은 원칙). 사진은 이 휴대폰 저장소(walk-photos.js)에서 읽어 이 휴대폰 안에서만 그린다.
// ② stack(사진들) → 겹친 사진 묶음 요소. 맨 앞 한 장만 보이고 뒤로 한두 장 테두리만 비뚤게 — 몇 장인지 숫자는 안 적는다.
//    누르면 spread — 묶음 자리에서 사진들이 옆으로 죽 펼쳐지고 손가락으로 끌어 넘겨 본다(빈 곳·×·뒤로 가기로 닫힘).
// ③ share(산책) → 공유 사진 미리 보기 판(저장·공유 버튼).
(function () {
  var W = 1080, H = 1920;
  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SANS = 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var SERIF = "'Hahmlet', Pretendard, 'Apple SD Gothic Neo', serif";
  var WD = '일월화수목금토';

  function S() { return window.WalsonStars; }
  function P() { return window.WalkPhotos; }
  function wid(w) { return window.WalsonStore && WalsonStore.walkId ? WalsonStore.walkId(w) : String(w.endedAt || w.loggedAt || w.startedAt || w.date); }
  function keysOf(w) { var p = P(); return p && p.keysOf ? p.keysOf(w) : (w && w.photoKey ? [w.photoKey] : []); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function brand() { var c = window.WALSON_CONFIG || {}; return c.brand || { name: 'WALSON', tagline: '당신과 강아지의 유의미한 산책' }; }
  function hourOf(w) { var t = w.startedAt || w.endedAt; if (t) { var d = new Date(t); if (!isNaN(d)) return d.getHours() + d.getMinutes() / 60; } return 18; }
  function hm(min) { min = Math.round(min) || 0; return min >= 60 ? Math.floor(min / 60) + '시간' + (min % 60 ? ' ' + (min % 60) + '분' : '') : min + '분'; }

  // 글꼴 — 별 하나 화면과 같은 함렛(구글 글꼴). 없는 화면이면 붙이고, 그리기 전에 받아 둔다(못 받으면 기본 글씨)
  function fonts() {
    if (!document.querySelector('link[data-hahmlet]') && !Array.prototype.some.call(document.querySelectorAll('link[href*="Hahmlet"]'), function () { return true; })) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-hahmlet', '1');
      l.href = 'https://fonts.googleapis.com/css2?family=Hahmlet:wght@300;500;800;900&display=swap'; document.head.appendChild(l);
    }
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = new Promise(function (ok) { setTimeout(ok, 2500); });
    return Promise.race([Promise.all(["800 54px 'Hahmlet'", "300 36px 'Hahmlet'", "800 46px Pretendard"].map(function (f) { return document.fonts.load(f, '가나다별').catch(function () {}); })), t]);
  }

  // 그 산책 사진들 → [{ url, img, a }] (못 읽은 건 뺌). 다 쓰면 free(list)
  function photosOf(w) {
    var p = P(), ks = keysOf(w);
    if (!p || !ks.length) return Promise.resolve([]);
    return Promise.all(ks.map(function (k) {
      return p.get(k).then(function (b) {
        if (!b) return null;
        var url = URL.createObjectURL(b), im = new Image();
        return new Promise(function (ok) {
          im.onload = function () { ok({ url: url, img: im, a: im.naturalWidth / Math.max(1, im.naturalHeight) }); };
          im.onerror = function () { URL.revokeObjectURL(url); ok(null); };
          im.src = url;
        });
      }, function () { return null; });
    })).then(function (got) { return got.filter(Boolean); });
  }
  function free(list) { (list || []).forEach(function (x) { if (x && x.url) URL.revokeObjectURL(x.url); }); }

  // 이 산책이 그 달 몇째 별인지 · 하늘 그림에서 자리
  function starInfo(w) {
    var St = S(); if (!St) return null;
    var ym = String(w.date).slice(0, 7), m = St.month(WalsonStore.walks(), ym), me = wid(w), nth = 0;
    m.walks.forEach(function (x, i) { if (wid(x.walk) === me) nth = i + 1; });
    var all = m.stars.concat(m.over), idx = -1;
    for (var i = 0; i < all.length; i++) if (all[i].walk && wid(all[i].walk) === me) { idx = i; break; }
    return { m: m, nth: nth, idx: idx, ym: ym };
  }
  function sentenceOf(w, info) {
    var my = window.WalsonMemory && WalsonMemory.mine ? WalsonMemory.mine(w) : null;
    if (my && my.edit) return { text: my.edit, line: my.line || '' };
    var text = '';
    try {
      if (window.WalsonMemory && info) {
        var days = {}; info.m.walks.forEach(function (x) { if (x.date <= w.date) days[x.date] = 1; });
        text = WalsonMemory.sentence(w, { nth: Object.keys(days).length, monthStars: info.m.walks.map(function (x) { return x.walk; }), name: S().starName(), share: true }).text;   // 공유 사진 — 공원 이름 빼기(12/09)
      }
    } catch (e) { text = ''; }
    return { text: text || hm(Number(w.durationMin)) + '의 산책이 하늘에 별 하나를 띄웠어요.', line: my && my.line || '' };
  }
  function numsOf(w) {
    var bits = [hm(Number(w.durationMin))], km = (window.WalsonStore && WalsonStore.kmShown ? WalsonStore.kmShown(w) : 0);   // 길이 이어졌을 때만(12/08)
    if (km) bits.push((Math.round(km * 10) / 10) + 'km');
    if (Number(w.sniff) > 0) bits.push('킁킁 ' + Math.min(5, Number(w.sniff)) + '/5');
    if (Number(w.poop) > 0) bits.push('응가 ' + Number(w.poop));
    return bits;
  }
  function dayLine(w) {
    var d = new Date(w.date + 'T12:00:00'), tod = S() ? S().todOf(hourOf(w)).name : '';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WD[d.getDay()] + '요일' + (w.logged === 'after' ? '' : ' ' + tod);
  }

  // 글 줄 나누기(띄어쓰기 기준, 너무 긴 낱말은 글자로)
  function wrap(g, text, maxW, maxLines) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (wd) {
      var t = cur ? cur + ' ' + wd : wd;
      if (g.measureText(t).width <= maxW) { cur = t; return; }
      if (cur) lines.push(cur);
      cur = wd;
      while (g.measureText(cur).width > maxW && cur.length > 1) {
        var k = cur.length; while (k > 1 && g.measureText(cur.slice(0, k)).width > maxW) k--;
        lines.push(cur.slice(0, k)); cur = cur.slice(k);
      }
    });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/, '…'); }
    return lines;
  }
  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function cover(g, im, x, y, w, h) {
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih);
    g.drawImage(im, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k);
  }
  // 사진 한 장(액자 — 얇은 크림 테 + 그늘)
  function framed(g, im, cx, cy, w, h, rot) {
    g.save(); g.translate(cx, cy); g.rotate(rot || 0);
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 14;
    g.fillStyle = 'rgba(255,250,240,.96)'; rr(g, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 26); g.fill();
    g.shadowColor = 'transparent';
    if (im) { g.save(); rr(g, -w / 2, -h / 2, w, h, 18); g.clip(); cover(g, im, -w / 2, -h / 2, w, h); g.restore(); }
    else { g.fillStyle = '#2a2c55'; rr(g, -w / 2, -h / 2, w, h, 18); g.fill(); }
    g.restore();
  }

  // ① 공유 사진
  // opt.bare(12/02 가르시아 "오늘 칸 이미지 글씨가 아예 안 보여" → "추천안대로"): 글씨 없이 별자리 + 그 별 빛덩어리만, 1080×1440(3:4) — [산책] 오늘 칸 작은 미리 보기용.
  //   사진은 안 그린다(사진이 있으면 그 칸이 사진 그대로 — 같은 날 "사진 먼저, 없으면 별, 별도 없으면 기본"), 빛덩어리는 그림 한가운데("별 위치가 사진 중앙에 오게").
  //   한 문장은 그 화면이 글씨로 따로 적는다(sentence). 저장·공유는 늘 글씨 있는 원래 그림
  function draw(w, opt) {
    var bare = !!(opt && opt.bare), diary = !!(opt && opt.diary), H = bare ? 1440 : 1920;
    var St = S();
    if (!St || !St.Sky) return Promise.reject(new Error('별 그림을 불러오지 못했어요'));
    var info = starInfo(w), photos;
    return Promise.all([fonts(), bare ? [] : photosOf(w)]).then(function (a) {
      photos = a[1];
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var g = c.getContext('2d'), m = info.m;
      // 하늘 + 이 달 별자리(위쪽 칸)
      var box = bare ? { x: 220, y: 60, w: 640, h: 340 } : { x: 250, y: 150, w: 580, h: 430 };
      var sky = new St.Sky(W, H, 2.6, { dog: St.dogId(), ym: m.ym, stars: m.stars, over: m.over, milky: m.milky, moon: m.moon, fresh: 0 }, box);
      sky.draw(g, 1200);
      g.setTransform(1, 0, 0, 1, 0, 0);
      // 오늘 별 — 시간대 색 빛무리
      var col = St.todOf(hourOf(w)).c;
      if (info.idx >= 0) {
        var p = sky.pos(info.idx), rg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 70);
        rg.addColorStop(0, 'rgba(' + col + ',.85)'); rg.addColorStop(0.25, 'rgba(' + col + ',.32)'); rg.addColorStop(1, 'rgba(' + col + ',0)');
        g.fillStyle = rg; g.beginPath(); g.arc(p.x, p.y, 70, 0, 7); g.fill();
        g.strokeStyle = 'rgba(' + col + ',.7)'; g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, 26, 0, 7); g.stroke();
      }
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillStyle = 'rgba(206,203,246,.92)'; g.font = "300 38px " + SERIF;
      var mon = Number(info.ym.slice(5, 7)) + '월';
      if (!bare) g.fillText(info.nth ? mon + '의 ' + (info.nth === 1 ? '첫' : info.nth + '번째') + ' 별' : mon + '의 하늘', W / 2, 672);
      // 아래 글을 먼저 재고, 남는 높이에 사진
      var say = sentenceOf(w, info);
      // 산책 일기(opt.diary — 12/02 가르시아 "산책 기록을 다 적었더니 … 내가 적은 게 나오게"): 내가 적은 한 줄이 있으면 그것을 큰 글씨로, 앱이 지은 문장은 아래 작게
      if (diary && say.line) say = { text: say.line, line: say.text };
      g.font = "800 54px " + SERIF; var L1 = wrap(g, say.text, 880, 3);
      g.font = "300 36px " + SERIF; var L2 = say.line ? wrap(g, say.line, 860, 2) : [];
      var textH = L1.length * 76 + (L2.length ? 24 + L2.length * 52 : 0);
      var numsY = 1688, textTop = numsY - 120 - textH;   // 숫자 두 줄 위로 글
      var top = bare ? 570 : 730, bot = bare ? 1400 : textTop - 70;
      // 사진 — 맨 앞 한 장 + 뒤로 두 장까지 테두리만 비뚤게(몇 장인지는 숫자로 안 적음)
      var avail = Math.max(260, bot - top), cy = bare ? H / 2 : top + avail / 2;
      if (diary && photos.length > 1) {
        // 산책 일기 — 여러 장이면 6장까지 두 줄 지그재그(12/02 "위에 6장 정도까지는 지그재그로"): 제 모양(2:3~3:2) 같은 넓이 조각,
        // 위 줄은 0·2·4번째(아랫변을 가운데 선에), 아래 줄은 1·3·5번째(윗변을 가운데 선에, 반 칸 밀려서)
        var ps = photos.slice(0, 6).map(function (x) { var a = Math.max(0.667, Math.min(1.5, x.a || 1)); return { img: x.img, w: Math.sqrt(a), h: 1 / Math.sqrt(a) }; });
        var GAP = 0.06, rowW = function (k) { var r = ps.filter(function (x, i) { return i % 2 === k; }); return r.reduce(function (s2, x) { return s2 + x.w; }, 0) + GAP * Math.max(0, r.length - 1); };
        var off = ps[0].w / 2 + GAP / 2, totW = Math.max(rowW(0), off + rowW(1));
        var topH = Math.max.apply(null, ps.filter(function (x, i) { return i % 2 === 0; }).map(function (x) { return x.h; }));
        var botH = Math.max.apply(null, ps.filter(function (x, i) { return i % 2 === 1; }).map(function (x) { return x.h; }));
        var sc = Math.min(940 / totW, (avail - 30) / (topH + botH + GAP)), x0 = W / 2 - totW * sc / 2, mid = top + (avail - (topH + botH + GAP) * sc) / 2 + topH * sc;
        var xs = [0, off];
        ps.forEach(function (x, i) {
          var k = i % 2, pw2 = x.w * sc, ph2 = x.h * sc, cx2 = x0 + (xs[k] + x.w / 2) * sc;
          var cy2 = k ? mid + GAP * sc + ph2 / 2 : mid - ph2 / 2;
          framed(g, x.img, cx2, cy2, pw2 - 18, ph2 - 18, 0);
          xs[k] += x.w + GAP;
        });
      } else if (diary && photos.length) {
        // 산책 일기 — 한 장이면 제 비율대로 크게(12/02 "한 장일 때 사진 크기를 비율에 맞게 더 키워줘")
        var f1 = photos[0], a1 = Math.max(0.6, Math.min(1.7, f1.a || 1));
        var ph1 = avail - 50, pw1 = ph1 * a1; if (pw1 > 900) { pw1 = 900; ph1 = pw1 / a1; }
        framed(g, f1.img, W / 2, cy, pw1, ph1, 0);
      } else if (photos.length) {
        var f = photos[0], ar = Math.max(0.75, Math.min(1.34, f.a || 1));
        var ph = Math.min(avail - 40, 640), pw = ph * ar; if (pw > 720) { pw = 720; ph = pw / ar; }
        var back = photos.slice(1, 3);
        back.reverse().forEach(function (b, k) { framed(g, b.img, W / 2 + (k ? -26 : 30), cy + (k ? 10 : -8), pw, ph, k ? -0.075 : 0.06); });
        framed(g, f.img, W / 2, cy, pw, ph, photos.length > 1 ? -0.012 : 0);
      } else {
        // 사진이 없는 날 — 그 별의 빛덩어리
        var r = Math.min(avail / 2, 300), og = g.createRadialGradient(W / 2, cy, 0, W / 2, cy, r);
        og.addColorStop(0, 'rgba(' + col + ',.55)'); og.addColorStop(0.35, 'rgba(' + col + ',.18)'); og.addColorStop(1, 'rgba(' + col + ',0)');
        g.fillStyle = og; g.beginPath(); g.arc(W / 2, cy, r, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(W / 2, cy, 7, 0, 7); g.fill();
      }
      if (bare) { free(photos); return c; }
      // 한 문장 · 내 한 줄
      g.shadowColor = 'rgba(5,6,26,.8)'; g.shadowBlur = 18;
      g.fillStyle = '#f4f1ff'; g.font = "800 54px " + SERIF;
      L1.forEach(function (t, i) { g.fillText(t, W / 2, textTop + 56 + i * 76); });
      if (L2.length) { g.fillStyle = 'rgba(240,236,255,.82)'; g.font = "300 36px " + SERIF; L2.forEach(function (t, i) { g.fillText(t, W / 2, textTop + L1.length * 76 + 24 + 40 + i * 52); }); }
      g.shadowBlur = 0; g.shadowColor = 'transparent';
      // 흐린 숫자 두 줄 — 그날 · 숫자
      g.fillStyle = 'rgba(175,169,236,.88)'; g.font = '600 30px ' + SANS;
      g.fillText(dayLine(w), W / 2, numsY - 50);
      g.fillStyle = 'rgba(206,203,246,.95)'; g.font = '600 34px ' + SANS;
      g.fillText(numsOf(w).join('  ·  '), W / 2, numsY);
      // WALSON 두 줄
      g.strokeStyle = 'rgba(127,119,221,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W / 2 - 150, 1752); g.lineTo(W / 2 + 150, 1752); g.stroke();
      var b = brand();
      g.fillStyle = 'rgba(236,232,255,.95)'; g.font = '800 44px ' + SANS;
      if ('letterSpacing' in g) g.letterSpacing = '10px';
      g.fillText(b.name, W / 2 + 5, 1818);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.fillStyle = 'rgba(159,151,230,.92)'; g.font = '500 28px ' + SANS;
      g.fillText(b.tagline, W / 2, 1866);
      free(photos);
      return c;
    }, function (e) { free(photos); throw e; });
  }

  // ①-2 한 달 카드(12/01 가르시아 "별자리 한 달 카드로 다시 만들어줘" — 예전 [산책] 이달 칸의 한 달 리포트(month-report.js) 자리).
  //   그 달 별자리를 크게 + 그 달 이름("12월 하늘" · 우리 개 별자리) + 이정표(별자리 완성·보름·은하수·보름달) + 그 달 사진 조각 몇 장(산책마다 맨 앞 한 장, 최근 것부터 5장) +
  //   한 줄 + 흐린 숫자(걸은 날·산책·시간·거리 / 가장 오래 걸은 날·가장 긴 연속) + WALSON 두 줄. 위치·경로·장소 이름은 넣지 않는다
  function monthFacts(ym) {
    var list = (WalsonStore.walks() || []).filter(function (w) { return w && typeof w.date === 'string' && w.date.slice(0, 7) === ym; });
    var days = {}, min = 0, longest = null;   // 거리 합계는 뺐다(12/08)
    list.forEach(function (w) {
      days[w.date] = 1; min += Number(w.durationMin) || 0;
      if (!longest || (Number(w.durationMin) || 0) > (Number(longest.durationMin) || 0)) longest = w;
    });
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7), dim = new Date(y, m, 0).getDate(), run = 0, best = 0;
    for (var d = 1; d <= dim; d++) { if (days[ym + '-' + (d < 10 ? '0' : '') + d]) { run++; best = Math.max(best, run); } else run = 0; }
    return { list: list, days: Object.keys(days).length, walks: list.length, min: Math.round(min), longest: longest, streak: best };
  }
  function monthPhotos(list) {
    var p = P(); if (!p) return Promise.resolve([]);
    var picks = list.filter(function (w) { return keysOf(w).length; }).slice(-5).reverse();
    return Promise.all(picks.map(function (w) {
      var k = keysOf(w)[0];
      return p.get(k).then(function (b) {
        if (!b) return null;
        var url = URL.createObjectURL(b), im = new Image();
        return new Promise(function (ok) { im.onload = function () { ok({ url: url, img: im, a: im.naturalWidth / Math.max(1, im.naturalHeight) }); }; im.onerror = function () { URL.revokeObjectURL(url); ok(null); }; im.src = url; });
      }, function () { return null; });
    })).then(function (got) { return got.filter(Boolean); });
  }
  function drawMonth(ym) {
    var St = S();
    if (!St || !St.Sky) return Promise.reject(new Error('별 그림을 불러오지 못했어요'));
    var f = monthFacts(ym), photos;
    return Promise.all([fonts(), monthPhotos(f.list)]).then(function (a) {
      photos = a[1];
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var g = c.getContext('2d'), m = St.month(WalsonStore.walks(), ym), mon = Number(ym.slice(5, 7)) + '월';
      // 별자리 크게(위쪽 절반)
      var box = { x: 170, y: 210, w: 740, h: 620 };
      var sky = new St.Sky(W, H, 2.6, { dog: St.dogId(), ym: m.ym, stars: m.stars, over: m.over, milky: m.milky, borum: m.borum, moon: m.moon, fresh: 0 }, box);
      sky.draw(g, 1600);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.shadowColor = 'rgba(5,6,26,.8)'; g.shadowBlur = 16;
      g.fillStyle = 'rgba(206,203,246,.92)'; g.font = "300 40px " + SERIF; g.fillText(ym.slice(0, 4) + '년 ' + mon + ' 하늘', W / 2, 126);
      g.fillStyle = '#f4f1ff'; g.font = "800 64px " + SERIF; g.fillText(St.starName(), W / 2, 930);
      var ms = St.milestone ? St.milestone(m) : '';
      g.fillStyle = 'rgba(255,211,138,.92)'; g.font = "500 34px " + SERIF;
      if (ms || m.walks.length) g.fillText(ms || ('별 ' + m.walks.length + '개가 떴어요'), W / 2, 990);
      g.shadowBlur = 0; g.shadowColor = 'transparent';
      // 그 달 사진 조각 — 비뚤게 한 줄(사진이 없으면 건너뜀)
      var rowY = 1200;
      if (photos.length) {
        var n = photos.length, sz = n <= 2 ? 300 : n === 3 ? 260 : 210, gap = n <= 3 ? 30 : 8, tot = n * sz + (n - 1) * gap, x0 = (W - tot) / 2 + sz / 2;
        photos.forEach(function (ph, i) {
          var ar = Math.max(0.75, Math.min(1.34, ph.a || 1)), w = ar >= 1 ? sz : sz * ar, h = ar >= 1 ? sz / ar : sz;
          framed(g, ph.img, x0 + i * (sz + gap), rowY + (i % 2 ? 16 : -12), w, h, (i % 2 ? 1 : -1) * (0.04 + 0.02 * (i % 3)));
        });
      } else rowY = 1110;
      // 한 줄 + 흐린 숫자
      var name = St.dogName ? St.dogName() : '';
      var gwa = name ? ((name.charCodeAt(name.length - 1) - 0xAC00) % 28 > 0 && name.charCodeAt(name.length - 1) >= 0xAC00 ? '과 ' : '와 ') : '';
      var line = f.days ? mon + ', ' + (name ? name + gwa : '') + f.days + '일을 걸었어요.' : mon + '엔 쉬었어요.';
      var ty = photos.length ? 1500 : 1300;
      g.shadowColor = 'rgba(5,6,26,.8)'; g.shadowBlur = 16;
      g.fillStyle = '#f4f1ff'; g.font = "800 50px " + SERIF; wrap(g, line, 900, 2).forEach(function (t, i) { g.fillText(t, W / 2, ty + i * 70); });
      g.shadowBlur = 0; g.shadowColor = 'transparent';
      var n1 = ['걸은 날 ' + f.days + '일', '산책 ' + f.walks + '번', hm(f.min)];
      var n2 = [];
      if (f.longest) { var ld = new Date(f.longest.date + 'T12:00:00'); n2.push('가장 오래 걸은 날 ' + (ld.getMonth() + 1) + '/' + ld.getDate() + ' ' + hm(Number(f.longest.durationMin))); }
      if (f.streak >= 2) n2.push('연속 ' + f.streak + '일');
      g.fillStyle = 'rgba(206,203,246,.95)'; g.font = '600 34px ' + SANS; if (f.walks) g.fillText(n1.join('  ·  '), W / 2, 1640);
      if (n2.length) { g.fillStyle = 'rgba(175,169,236,.88)'; g.font = '600 30px ' + SANS; g.fillText(n2.join('  ·  '), W / 2, 1692); }
      // WALSON 두 줄
      g.strokeStyle = 'rgba(127,119,221,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W / 2 - 150, 1752); g.lineTo(W / 2 + 150, 1752); g.stroke();
      var b = brand();
      g.fillStyle = 'rgba(236,232,255,.95)'; g.font = '800 44px ' + SANS;
      if ('letterSpacing' in g) g.letterSpacing = '10px';
      g.fillText(b.name, W / 2 + 5, 1818);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.fillStyle = 'rgba(159,151,230,.92)'; g.font = '500 28px ' + SANS;
      g.fillText(b.tagline, W / 2, 1866);
      free(photos);
      return c;
    }, function (e) { free(photos); throw e; });
  }

  // ② 겹친 사진 — list = [{ url, a }] (url은 부른 쪽이 관리)
  var CSS = '' +
    '.wst{position:relative;display:block;margin:0 auto;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.wst i{position:absolute;inset:0;border-radius:14px;background:#f6f0e6 center/cover no-repeat;border:4px solid #fffaf0;box-shadow:0 6px 18px rgba(0,0,0,.35)}' +
    '.wst i.b1{transform:rotate(5deg) translate(7px,-3px)}.wst i.b2{transform:rotate(-6deg) translate(-8px,3px)}' +
    '.wst i.f{transform:rotate(-1deg)}.wst.one i.f{transform:none}' +
    '.wst:focus-visible{outline:2px solid #ffd38a;outline-offset:6px;border-radius:16px}' +
    '.wsp{position:fixed;inset:0;z-index:2100;background:rgba(5,6,26,0);transition:background .3s;display:flex;flex-direction:column;justify-content:center}' +
    '.wsp.on{background:rgba(5,6,26,.86)}' +
    '.wsp .row{display:flex;align-items:center;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:20px calc(50vw - min(39vw,170px));scrollbar-width:none;touch-action:pan-x;-webkit-overflow-scrolling:touch}' +
    '.wsp .row::-webkit-scrollbar{display:none}.wsp .row{user-select:none;-webkit-user-select:none;cursor:grab}.wsp .row.drag{cursor:grabbing}.wsp .row img{-webkit-user-drag:none;cursor:pointer}' +
    '.wsp .row img{flex:none;display:block;width:auto;height:auto;max-height:min(62vh,520px);max-width:86vw;border-radius:14px;border:4px solid #fffaf0;scroll-snap-align:center;box-shadow:0 10px 28px rgba(0,0,0,.5);' +
    'transition:transform .5s cubic-bezier(.2,.85,.3,1),opacity .35s;background:#f6f0e6}' +
    '.wsp .x{position:absolute;top:calc(12px + env(safe-area-inset-top));right:14px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:inherit;font-size:26px;line-height:1;cursor:pointer}' +
    '.wsp .dots{display:flex;justify-content:center;gap:7px;margin-top:6px}.wsp .dots b{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.3)}.wsp .dots b.on{background:#fff}' +
    '@media (max-width:600px){.wsp .row img{max-width:74vw}}' +   /* 12/03 휴대폰 — 옆 사진이 손가락으로 누를 만큼 보이게 */
    '@media (prefers-reduced-motion: reduce){.wsp,.wsp .row img{transition:none}}';
  function css() { if (document.getElementById('wst-css')) return; var st = document.createElement('style'); st.id = 'wst-css'; st.textContent = CSS; document.head.appendChild(st); }

  // 묶음 요소 — size: 맨 앞 사진의 긴 변(px). 사진 모양대로(너무 길쭉하면 3:4·4:3까지)
  function stack(list, o) {
    css(); o = o || {};
    var size = o.size || 180, f = list[0], ar = Math.max(0.75, Math.min(1.34, (f && f.a) || 1));
    var w = ar >= 1 ? size : Math.round(size * ar), h = ar >= 1 ? Math.round(size / ar) : size;
    var el = document.createElement('button'); el.type = 'button';
    el.className = 'wst' + (list.length > 1 ? '' : ' one');
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.setAttribute('aria-label', list.length > 1 ? '산책 사진 여러 장 — 펼쳐 보기' : '산책 사진 크게 보기');
    var html = '';
    if (list[2]) html += '<i class="b2" style="background-image:url(' + list[2].url + ')"></i>';
    if (list[1]) html += '<i class="b1" style="background-image:url(' + list[1].url + ')"></i>';
    html += '<i class="f" style="background-image:url(' + (f ? f.url : '') + ')"></i>';
    el.innerHTML = html;
    el.addEventListener('click', function (e) { e.stopPropagation(); spread(list, el); });
    return el;
  }

  // 펼치기 — 묶음 자리에서 옆으로 죽 펼쳐짐(끌어서 넘김)
  var open = null;
  function spread(list, from) {
    css(); if (open) open.close(true);
    var el = document.createElement('div'); el.className = 'wsp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '산책 사진');
    el.innerHTML = '<div class="row">' + list.map(function (p, i) { return '<img alt="산책 사진 ' + (i + 1) + '" src="' + p.url + '" draggable="false">'; }).join('') + '</div>' +
      (list.length > 1 ? '<div class="dots" aria-hidden="true">' + list.map(function (p, i) { return '<b' + (i ? '' : ' class="on"') + '></b>'; }).join('') + '</div>' : '') +
      '<button type="button" class="x" aria-label="닫기">×</button>';
    document.body.appendChild(el);
    var row = el.querySelector('.row'), imgs = row.querySelectorAll('img'), dots = el.querySelectorAll('.dots b');
    // 양 끝 여백 — 첫 장·마지막 장도 가운데에 올 만큼(사진 폭이 저마다라 그림을 읽은 뒤 다시)
    function ends() {
      var a = imgs[0], z = imgs[imgs.length - 1], hw = row.clientWidth / 2; if (!a) return;
      row.style.paddingLeft = Math.max(12, hw - a.offsetWidth / 2) + 'px'; row.style.paddingRight = Math.max(12, hw - z.offsetWidth / 2) + 'px';
    }
    ends();
    Array.prototype.forEach.call(imgs, function (im) { if (!im.complete) im.addEventListener('load', ends); });
    // 처음엔 모두 묶음 자리에 겹쳐 있다가 → 제자리로
    var fr = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    if (fr && !REDUCE) {
      Array.prototype.forEach.call(imgs, function (im, i) {
        var r = im.getBoundingClientRect(), dx = fr.left + fr.width / 2 - (r.left + r.width / 2), dy = fr.top + fr.height / 2 - (r.top + r.height / 2), k = Math.max(0.2, fr.height / Math.max(1, r.height));
        im.style.transition = 'none'; im.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ') rotate(' + (i ? (i % 2 ? 5 : -6) : -1) + 'deg)';
        im.style.opacity = i > 2 ? '0' : '1';
      });
      void row.offsetWidth;
      Array.prototype.forEach.call(imgs, function (im, i) { im.style.transition = ''; im.style.transitionDelay = (i * 45) + 'ms'; im.style.transform = ''; im.style.opacity = ''; });
    }
    requestAnimationFrame(function () { el.classList.add('on'); });
    // 지금 가운데 사진 · 가운데로 옮기기
    var want = -1;   // 옮기는 중이면 그 사진(휠·화살표를 연달아 눌러도 한 장씩 차례로)
    function cur() {
      if (want >= 0) return want;
      var mid = row.scrollLeft + row.clientWidth / 2, best = 0, bd = 1e9;
      Array.prototype.forEach.call(imgs, function (im, i) { var d = Math.abs(im.offsetLeft + im.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function leftOf(i) { var im = imgs[i]; return im ? im.offsetLeft + im.offsetWidth / 2 - row.clientWidth / 2 : row.scrollLeft; }
    var snapT = 0;
    function center(i) {   // 12/03 가르시아 "펼쳐진 사진들 중에 옆을 누르면 그 사진이 가운데로"
      i = Math.max(0, Math.min(imgs.length - 1, i)); want = i;
      row.style.scrollSnapType = 'none'; clearTimeout(snapT);   // 끌다 놓은 자리에서 딸깍 붙지 않고 부드럽게
      try { row.scrollTo({ left: leftOf(i), behavior: REDUCE ? 'auto' : 'smooth' }); } catch (e) { row.scrollLeft = leftOf(i); }
      snapT = setTimeout(function () { want = -1; row.style.scrollSnapType = ''; }, REDUCE ? 0 : 650);
    }
    row.addEventListener('scroll', function () {
      if (!dots.length) return;
      var best = cur();
      Array.prototype.forEach.call(dots, function (d, i) { d.classList.toggle('on', i === best); });
    }, { passive: true });
    row.addEventListener('dragstart', function (e) { e.preventDefault(); });   // PC — 그림 끌어가기(유령 그림)가 넘기기를 막았다
    // PC — 마우스로 끌어 넘기기. 세게 휙 끌면 여러 장 넘어감(놓을 때 속도만큼 더 가서 가장 가까운 사진에 멈춤)
    var drag = null;
    row.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      clearTimeout(snapT); want = -1;
      drag = { x: e.clientX, s: row.scrollLeft, moved: false, from: cur(), pts: [{ x: e.clientX, t: e.timeStamp }] };
      row.style.scrollSnapType = 'none'; row.classList.add('drag');
    });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    function onMove(e) {
      if (!drag) return; var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5) drag.moved = true;
      row.scrollLeft = drag.s - dx;
      drag.pts.push({ x: e.clientX, t: e.timeStamp }); if (drag.pts.length > 8) drag.pts.shift();
    }
    function onUp(e) {
      if (!drag) return; var d = drag; drag = null; row.classList.remove('drag');
      if (!d.moved) { row.style.scrollSnapType = ''; return; }
      el.__moved = Date.now();
      var now = e && e.timeStamp || 0, p = d.pts.filter(function (q) { return now - q.t < 120; }), v = 0;
      if (p.length > 1) v = (p[p.length - 1].x - p[0].x) / Math.max(16, p[p.length - 1].t - p[0].t);   // px/ms, 오른쪽으로 끌면 +
      var aim = row.scrollLeft - v * 420, best = 0, bd = 1e9;
      Array.prototype.forEach.call(imgs, function (im, i) { var dd = Math.abs(leftOf(i) - aim); if (dd < bd) { bd = dd; best = i; } });
      var dx = (e && e.clientX || d.x) - d.x;
      if (best === d.from && Math.abs(dx) > 40) best = d.from + (dx < 0 ? 1 : -1);   // 조금만 끌어도 한 장은 넘어가게
      center(best);
    }
    // PC 휠 — 위아래로 굴려도 옆으로 한 장씩
    var wheelAt = 0;
    row.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault(); var t = Date.now(); if (t - wheelAt < 350) return; wheelAt = t;
      center(cur() + (e.deltaY > 0 ? 1 : -1));
    }, { passive: false });
    // 옆 사진을 누르면 그 사진이 가운데로
    row.addEventListener('click', function (e) {
      if (e.target.tagName !== 'IMG') return;
      if (el.__moved && Date.now() - el.__moved < 300) return;
      var i = Array.prototype.indexOf.call(imgs, e.target);
      if (i >= 0 && i !== cur()) center(i);
    });
    function close(now) {
      if (!el.parentNode) return; open = null;
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); window.removeEventListener('keydown', key);
      if (now || REDUCE) { el.remove(); return; }
      el.classList.remove('on'); Array.prototype.forEach.call(imgs, function (im) { im.style.opacity = '0'; im.style.transform = 'scale(.9)'; });
      setTimeout(function () { el.remove(); }, 300);
    }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); center(cur() + (e.key === 'ArrowRight' ? 1 : -1)); } }   // 브라우저가 스스로 조금 미는 것과 겹치지 않게
    window.addEventListener('keydown', key);
    el.addEventListener('click', function (e) {
      if (el.__moved && Date.now() - el.__moved < 300) return;
      if (e.target.tagName !== 'IMG') close();
    });
    open = { close: close };
    return open;
  }

  // ③ 공유 사진 판 — 미리 보기 + [저장·공유]
  function share(w, opt) { return panel(function () { return draw(w, opt); }, 'walson-star-' + w.date + '.png', 'star_card'); }
  // 공유 창에 같이 가는 글 — 받은 사람 카톡엔 밤하늘 + 우리 견종 미리보기(12/16 가르시아 "별 카드 공유에도 미리보기" — s/star/<견종>/, _dev/share-pages.py).
  // 견종은 아지트 방 강아지(petwalk_azit dog) — 그림이 없는 견종(옷 입은 견종 등)·모르면 치와와. 글은 받는 앱에 따라 빠질 수 있다.
  var STAR_DOGS = ['beagle', 'bedlington', 'bichon', 'bordercollie', 'chihuahua', 'chihuahua_long', 'cocker', 'corgi', 'dachs', 'frenchie', 'golden', 'greyhound', 'husky',
    'jindo', 'maltese', 'maltipoo', 'minpin', 'pom', 'poodle', 'schnauzer', 'sheltie', 'shiba', 'shihtzu', 'spitz', 'yorkie'];   // og/star에 그림이 있는 견종 — 새 견종은 share-og.mjs·share-pages.py 뒤 여기도(azit.html GRR과 같은 목록)
  function shareText() {
    var C = window.WALSON_CONFIG || {}, d = '';
    try { d = (JSON.parse(localStorage.getItem('petwalk_azit') || 'null') || {}).dog || ''; } catch (e) { d = ''; }
    if (STAR_DOGS.indexOf(d) < 0) d = 'chihuahua';
    return (C.brand ? C.brand.name + ' · ' + C.brand.tagline : 'WALSON') + (C.appUrl ? '\n' + C.appUrl + '/s/star/' + d + '/' : '');
  }
  function shareMonth(ym) { return panel(function () { return drawMonth(ym); }, 'walson-sky-' + ym + '.png', 'star_month'); }
  function panel(make, fileName, what) {
    css();
    var CSS2 = '.wsc{position:fixed;inset:0;z-index:2050;background:rgba(5,6,26,.97);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(56px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom))}' +
      '.wsc .wpv{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}' +
      '.wsc canvas{display:block;max-height:100%;max-width:100%;border-radius:16px;box-shadow:0 12px 36px rgba(0,0,0,.5)}' +
      '.wsc .go{flex:none;min-width:220px;height:52px;border:0;border-radius:14px;background:#b4567a;color:#fff;font:inherit;font-size:17px;font-weight:800;cursor:pointer}' +
      '.wsc .x{position:absolute;top:calc(10px + env(safe-area-inset-top));right:12px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:inherit;font-size:26px;line-height:1;cursor:pointer}' +
      '.wsc .msg{color:#cecbf6;font-size:16px}';
    if (!document.getElementById('wsc-css')) { var st = document.createElement('style'); st.id = 'wsc-css'; st.textContent = CSS2; document.head.appendChild(st); }
    var el = document.createElement('div'); el.className = 'wsc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '별 공유 사진');
    el.innerHTML = '<button type="button" class="x" aria-label="닫기">×</button><div class="wpv"><p class="msg">그리는 중…</p></div>';
    document.body.appendChild(el);
    function close() { el.remove(); window.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    window.addEventListener('keydown', key);
    el.querySelector('.x').addEventListener('click', close);
    make().then(function (big) {
      if (!el.parentNode) return;
      var pv = el.querySelector('.wpv'), view = document.createElement('canvas');
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', '별 공유 사진 미리 보기');
      pv.innerHTML = ''; pv.appendChild(view);
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'go';
      btn.textContent = window.WalsonSave ? WalsonSave.label() : '저장';
      el.appendChild(btn);   // 단추를 먼저 붙이고 남은 높이를 잰다
      // 화면 칸 크기만큼(세로 9:16) — canvas-view.js가 곱게 줄인다
      var r = pv.getBoundingClientRect(), hh = Math.max(200, r.height), ww = Math.min(r.width, hh * 9 / 16);
      view.style.width = Math.round(ww) + 'px'; view.style.height = Math.round(ww * 16 / 9) + 'px';
      if (window.WalsonView) WalsonView.show(view, big); else { view.width = big.width; view.height = big.height; view.getContext('2d').drawImage(big, 0, 0); }
      btn.addEventListener('click', function () {
        if (window.WalsonSave) WalsonSave.canvas(big, fileName, shareText());
        window.WalsonTrack && WalsonTrack.send('card_saved', { what: what });
      });
    }, function (e) { var m = el.querySelector('.msg'); if (m) m.textContent = '그리지 못했어요 — ' + (e && e.message || ''); });
    return { close: close };
  }

  function hasStar(w) { try { var i = starInfo(w); return !!(i && i.idx >= 0); } catch (e) { return false; } }
  function sentence(w) { try { return sentenceOf(w, starInfo(w)); } catch (e) { return null; } }
  window.WalsonStarCard = { draw: draw, sentence: sentence, hasStar: hasStar, drawMonth: drawMonth, shareMonth: shareMonth, photosOf: photosOf, free: free, stack: stack, spread: spread, share: share, keysOf: keysOf, numsOf: numsOf, dayLine: dayLine };
})();
