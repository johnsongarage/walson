/* 멍카페 시작 연출(12/08 가르시아 "게임 시작할 때 우리 강아지가 인트로로 5초 정도 → 매장 전환"):
   아지트 화면 위 작은 네모 창 안에 카운터 뒤에 선 우리 개 얼굴을 당겨 보이고,
   (12/10 가르시아 "베레모는 정면도 잘 안 맞고 사용자 사진에 얹으면 엉망 · 넥타이도 알 길이 없어" → "그렇게 고쳐서 배포해줘":
    우리 개에게는 아무것도 입히지 않는다 — 사장 느낌은 앞을 가리는 카운터·잔, 창 위 명찰 카드, 혼잣말로. 예전 베레모·나비넥타이·명찰은 dressed()에서 뺌)
   피크타임을 혼자 쳐내는 한두 마디 → 몸 전체로 줌아웃 → 창이 닫히며 3·2·1 → 게임 시작.
   azit.html은 WalsonCafeIntro.play({ img, px, head, name, stage, lines })만(lines — 혼잣말 두 마디, 없으면 TALKS에서) 부른다 — 끝나면 Promise가 풀림.
   창·말·카운트다운은 이 파일 한 곳. 누르면 바로 3·2·1로. 동작 줄이기면 당기기·흔들림 없이 차례만. */
(function () {
  var V = '1';
  var CUP = 'icons/soft/shop/latte.webp?v=' + V;   // 카운터 위 잔
  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // 피크타임 혼잣말 — 한 판에 두 마디(큰소리 → 허둥지둥), 성격 다섯 중 아무거나(12/09 가르시아 "2문장으로 · 견종별로 하지 말고 랜덤")
  var TALKS = [
    ['내 솜씨면 백 잔도 거뜬하지. 어, 에스프레소 버튼이 어디 있더라?', '손님이 저렇게 많이 온다고? 꼬리가 덜덜 떨려서 컵을 못 잡겠어!'],   // 허당 젠틀맨
    ['흥, 이 정도 러시는 간식 먹기보다 쉬워. 라떼아트 각도까지 완벽하게 뽑아 주지.', '잠깐만, 주문서가 왜 계속 길어져?! 내 털 빠지면 안 되는데 큰일 났다!'],   // 까칠한 천재
    ['왈왈! 내가 카페를 통째로 접수한다! 우유 거품도 빛의 속도로 내줄게!', '아악, 문이 왜 안 닫혀! 사방에서 날 부르니까 머리가 핑핑 돌아!'],   // 에너자이저
    ['여, 연습한 대로만 하면 프로 바리스타야! 오늘 매출 최고 기록 찍어 볼게!', '히잉, 다들 나만 쳐다보는 것 같아... 실수해서 간식 깎이면 어떡하지?'],   // 소심한 노력파
    ['에헴, 바리스타는 원래 여유가 생명이지. 급할 거 하나도 없어, 천천히 와.', '헉, 숨이 턱까지 차오른다! 15초만 버티면 진짜 간식 주는 거 맞지?!']   // 여유만만 베짱이
  ];
  // 12/12 — 멘트는 cafe-talk.js(WALSON_CAFE_TALK) 한 곳에서 읽는다(위 TALKS는 그 파일이 없거나 깨졌을 때만)
  function talkSet(k) {
    var T = window.WALSON_CAFE_TALK, a = T && T[k], out = [];
    if (a && a.length) a.forEach(function (r) { if (r && r.a && r.b) out.push([String(r.a), String(r.b)]); });
    return out;
  }
  function pickTalk() { var a = talkSet('rush'); if (!a.length) a = TALKS; return a[Math.floor(Math.random() * a.length)].slice(); }
  function card() { var c = (window.WALSON_CAFE_TALK || {}).card || {}; return { top: c.top || '멍카페 사장', name: c.name && c.name.indexOf('{name}') >= 0 ? c.name : '바리스타 {name}' }; }
  var SPD = 1.5;   // 12/09 가르시아 "인트로가 너무 기니까 지금보다 1.5배 빠르게" — 모든 시간을 이것으로 나눔
  var SAY_MS = 2700 / SPD, CNT = 800 / SPD;   // 한 마디 · 3·2·1 한 칸

  function load(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function css() {
    if (document.getElementById('cafeintro-css')) return;
    var s = document.createElement('style'); s.id = 'cafeintro-css';
    s.textContent = [
      '.ci-bg { position: fixed; inset: 0; z-index: 1400; display: flex; align-items: center; justify-content: center; background: rgba(20, 16, 12, .42); transition: background .5s; touch-action: manipulation; }',
      '.ci-bg.out { background: rgba(20, 16, 12, 0); }',
      '.ci-win { position: relative; width: min(78vw, 300px, 74vh); aspect-ratio: 1; border-radius: 22px; overflow: hidden; background: #f6e9d6; border: 4px solid #fff7ea; box-shadow: 0 14px 40px rgba(0,0,0,.35); transform: scale(.6); opacity: 0; transition: transform .45s cubic-bezier(.2,1.4,.4,1), opacity .3s; }',
      '.ci-win.on { transform: scale(1); opacity: 1; }',
      '.ci-win.off { transform: scale(.35) translateY(30%); opacity: 0; transition: transform .45s ease-in, opacity .4s ease-in; }',
      '.ci-win canvas { display: block; width: 100%; height: 100%; }',
      '.ci-tagline { position: absolute; left: 10px; top: 10px; padding: 6px 12px 7px 10px; border-radius: 10px; background: #fff7ea; border: 2px solid #c98b55; box-shadow: 0 2px 0 #a8693a; white-space: nowrap; text-align: left; font: 900 16px/1.1 Pretendard, system-ui, sans-serif; color: #5a3a22; transform: rotate(-3deg); }',
      '.ci-tagline small { display: block; font: 800 12px/1.2 Pretendard, system-ui, sans-serif; color: #a8693a; letter-spacing: .06em; }',
      '.ci-say { position: absolute; left: 12px; right: 12px; bottom: 12px; padding: 10px 12px; border-radius: 14px; background: #fff; color: #3a2a1e; font: 800 16px/1.35 Pretendard, system-ui, sans-serif; text-align: center; word-break: keep-all; box-shadow: 0 3px 10px rgba(0,0,0,.18); transform: scale(.85); opacity: 0; transition: transform .18s, opacity .18s; }',
      '.ci-say.on { transform: scale(1); opacity: 1; }',
      '.ci-say::after { content: ""; position: absolute; left: 50%; top: -9px; margin-left: -8px; border: 8px solid transparent; border-top: 0; border-bottom-color: #fff; }',
      '.ci-num { position: absolute; left: 50%; top: 50%; font: 900 96px/1 Pretendard, system-ui, sans-serif; color: #fff; text-shadow: 0 4px 0 #7a4a2a, 0 8px 24px rgba(0,0,0,.4); transform: translate(-50%, -50%) scale(.4); opacity: 0; pointer-events: none; }',
      '.ci-num.on { animation: ci-pop .6s ease-out forwards; }',
      '@keyframes ci-pop { 0% { transform: translate(-50%,-50%) scale(1.8); opacity: 0; } 18% { transform: translate(-50%,-50%) scale(1); opacity: 1; } 75% { opacity: 1; } 100% { transform: translate(-50%,-50%) scale(.8); opacity: 0; } }',
      '@media (prefers-reduced-motion: reduce) { .ci-win, .ci-win.on, .ci-win.off { transition: opacity .3s; transform: none; } .ci-num.on { animation: ci-fade .9s forwards; } @keyframes ci-fade { 0%, 80% { opacity: 1; transform: translate(-50%,-50%); } 100% { opacity: 0; transform: translate(-50%,-50%); } } }'
    ].join('\n');
    document.head.appendChild(s);
  }

  // 우리 개 한 장(원래 크기 그림 좌표) — 머리(head: hx·hy·hw 비율)로 턱·얼굴 자리만 셈. 옷·장식은 입히지 않음(12/10)
  function dressed(o, bow, tag, U, beret) {
    bow = tag = beret = null;
    var im = o.img, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    var hd = o.head || { hx: 0.5, hy: 0.04, hw: 0.7 };
    var hx = hd.hx * w, hw = hd.hw * w;
    var chin = hd.ny != null ? hd.ny * h : hd.hy * h + Math.min(h * 0.55, hw * 0.92);   // 턱 — 부착 자리 표(dog-anchor.js ny)가 있으면 그 값, 없으면 치비 어림(머리 키 ≈ 머리 너비)
    var nkx = hd.nx != null ? hd.nx * w : hx;   // 목 가운데(나비넥타이·명찰 기준 — 3/4 그림은 정수리와 가로 자리가 다름, 12/10)
    // 베레모 — 머리 꼭대기에 살짝 눌러 쓰고 오른쪽으로 기울임(위로 넘치면 판을 위로 늘림)
    var rw = beret ? hw * 0.92 : 0, rh = beret ? rw * beret.height / beret.width : 0, rx = hx + hw * 0.05, rb = hd.hy * h + rh * 0.5;
    var pad = beret ? Math.max(0, Math.ceil(rh * 1.15 - rb)) : 0;
    var c = document.createElement('canvas'); c.width = Math.round(w * U); c.height = Math.round((h + pad) * U);
    var g = c.getContext('2d'); g.scale(U, U); g.translate(0, pad); g.imageSmoothingEnabled = !o.px; g.drawImage(im, 0, 0, w, h);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    var tw = 0, th = 0, tx = 0, ty = 0;
    if (tag) {   // 명찰 — 가슴 왼쪽(보는 쪽)
      tw = hw * 0.62 * 0.7; th = tw * tag.height / tag.width; tx = nkx - hw * 0.4; ty = chin + hw * 0.12;   // 12/09 가르시아 '명찰 크기 70%로'
      if (ty + th > h * 0.97) ty = h * 0.97 - th;
      g.drawImage(tag, tx, ty, tw, th);
      var nm = String(o.name || '').slice(0, 6);
      if (nm) {   // 이름 칸 — 왼쪽 34%(집게)·오른쪽 6%·위 22%·아래 8%를 뺀 자리
        var bx = tx + tw * 0.34, bw = tw * 0.6, by = ty + th * 0.22, bh = th * 0.7;
        var fs = Math.min(bh * 0.62, bw / Math.max(2, nm.length) * 1.05);
        g.fillStyle = '#5a3a2a'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '900 ' + fs + 'px Pretendard, system-ui, sans-serif';
        g.fillText(nm, bx + bw / 2, by + bh / 2, bw);
      }
    }
    if (bow) {   // 나비넥타이 — 턱 바로 아래 가운데
      var bw2 = hw * 0.5, bh2 = bw2 * bow.height / bow.width;
      g.drawImage(bow, nkx - bw2 / 2, chin - bh2 * 0.35, bw2, bh2);
    }
    if (beret) {
      g.save(); g.translate(rx, rb); g.rotate(0.12 + (hd.a || 0));
      g.drawImage(beret, -rw / 2, -rh, rw, rh); g.restore();
    }
    return { c: c, U: U, w: w, h: h + pad, fx: hx, fy: pad + (hd.hy * h + chin + hw * 0.3) / 2, fs: Math.max(hw * 1.35, chin + hw * 0.4 - hd.hy * h), chin: pad + chin, hw: hw };   // 얼굴~턱 아래 가운데·그 칸 크기
  }

  function play(o) {
    o = o || {};
    if (!o.img || !(o.img.naturalWidth || o.img.width)) return countOnly(o);
    css();
    return Promise.all([load(CUP)]).then(function (a) {
      var cup = a[0], bow = null, tag = null, beret = null;
      return new Promise(function (done) {
        var bg = document.createElement('div'); bg.className = 'ci-bg';
        bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-label', '멍카페 영업 준비');
        var win = document.createElement('div'); win.className = 'ci-win';
        var cv = document.createElement('canvas'), S = Math.min(window.devicePixelRatio || 1, 3);
        var line = document.createElement('div'); line.className = 'ci-tagline'; var cd = card(), sm = document.createElement('small'); sm.textContent = cd.top; line.appendChild(sm); line.appendChild(document.createTextNode(cd.name.replace('{name}', o.name || '우리 개')));
        var say = document.createElement('div'); say.className = 'ci-say';   // 타자 중 글자마다 읽히지 않게 알림 칸(aria-live)은 두지 않음 — 다 쓴 문장은 aria-label
        var num = document.createElement('div'); num.className = 'ci-num';
        win.appendChild(cv); win.appendChild(line); win.appendChild(say); bg.appendChild(win); bg.appendChild(num);
        document.body.appendChild(bg);
        var size = win.getBoundingClientRect().width || 280, W0 = cv.width = cv.height = Math.round(size * S);
        // 줌은 원본 그림이 버티는 만큼만(12/08 가르시아 "줌잉하니까 화질 깨짐 — 막을 수 없으면 줌인 보류"):
        // 원본 한 점이 화면에서 CAP(CSS 1.3픽셀)보다 커지지 않게. 그만큼 당겨도 몸 전체보다 1.25배가 안 되면 줌 없이 몸 전체로 대사만
        var iw = o.img.naturalWidth || o.img.width, ih = o.img.naturalHeight || o.img.height;
        var D0 = dressed(o, null, null, 1, beret), CAP = 1.3 * S, zOutS = W0 * 0.9 / Math.max(D0.w, D0.h);   // 베레모만큼 위로 늘어난 판
        var zInS = Math.min(W0 / D0.fs, CAP), zoomOn = zInS >= zOutS * 1.25;
        if (!zoomOn) zInS = zOutS;
        var U = Math.max(1, Math.min(Math.ceil(zInS), Math.floor(Math.sqrt(4e6 / (iw * ih)))));   // 명찰·글씨를 또렷하게 — 판은 400만 점까지
        var D = dressed(o, bow, tag, U, beret);
        var g = cv.getContext('2d');
        var lines = (o.lines && o.lines.length ? o.lines : pickTalk()).slice();   // o.lines — 단골 모드 혼잣말(cafe-regular.js)
        var t0 = performance.now(), phase = 'talk', outAt = 0, raf = 0, timers = [];
        var TALK = lines.length * SAY_MS + 200, ZOOM = 600;
        function at(ms, f) { timers.push(setTimeout(f, ms)); }
        function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
        function draw(now) {
          var t = now - t0, W = cv.width;
          // 카메라 — 얼굴 당김(2.2배 남짓) → 끝에 몸 전체로
          var zIn = zInS, zOut = zOutS, e = phase === 'talk' ? 0 : ease((now - outAt) / ZOOM);
          var fx = zoomOn ? D.fx : D.w / 2, fy = zoomOn ? D.fy : D.h / 2;
          var z = zIn + (zOut - zIn) * e, cx = fx + (D.w / 2 - fx) * e, cy = fy + (D.h / 2 - fy) * e;
          var bob = REDUCE || phase !== 'talk' ? 0 : Math.sin(t / 110) * W * 0.008, rot = REDUCE || phase !== 'talk' ? 0 : Math.sin(t / 170) * 0.025;
          g.fillStyle = '#f6e9d6'; g.fillRect(0, 0, W, W);
          g.fillStyle = '#efdcc2'; for (var s = 0; s < 6; s++) g.fillRect(0, W * (0.62 + s * 0.08), W, W * 0.04);   // 바닥 줄
          g.save(); g.translate(W / 2, W * (zoomOn ? 0.44 + 0.03 * e : 0.47) + bob); g.rotate(rot); g.scale(z, z); g.translate(-cx, -cy);
          g.imageSmoothingEnabled = !o.px; g.drawImage(D.c, 0, 0, D.w, D.h);
          counter(g);
          g.restore();
          if (phase !== 'gone') raf = requestAnimationFrame(draw);
        }
        // 카운터 — 우리 개 앞(그림 좌표), 윗면이 턱 조금 아래라 가슴부터 가림 · 위에 잔 하나(12/10 — 옷 대신 '카운터 뒤 사장')
        function counter(g) {
          var top = Math.min(D.h * 0.86, D.chin + D.hw * 0.32), L = -D.w * 0.9, R = D.w * 1.9, th = D.hw * 0.16, bot = D.h * 1.6;
          g.imageSmoothingEnabled = true;
          g.fillStyle = '#8a5530'; g.fillRect(L, top + th, R - L, bot - top - th);   // 앞판
          g.fillStyle = 'rgba(255,255,255,.07)'; for (var k = 0; k < 4; k++) g.fillRect(L, top + th + (bot - top) * (0.12 + k * 0.2), R - L, D.hw * 0.025);   // 나뭇결 줄
          g.fillStyle = '#c98b55'; g.fillRect(L, top, R - L, th);   // 윗판
          g.fillStyle = '#e3ad78'; g.fillRect(L, top, R - L, th * 0.3);
          g.fillStyle = '#5a3a22'; g.fillRect(L, top + th, R - L, D.hw * 0.02);
          if (cup) { var cw = D.hw * 0.5, ch = cw * cup.height / cup.width; g.drawImage(cup, D.fx + D.hw * 0.62, top - ch * 0.86, cw, ch); }
        }
        function speak(i) {   // 타자 치듯 한 글자씩(12/09 가르시아 "인트로 글씨를 타자치는 효과로") — 남은 글자는 숨겨 둬 말풍선 크기는 처음부터 그대로
          say.classList.remove('on');
          at(REDUCE ? 0 : 60, function () { say.classList.add('on'); typeIn(say, lines[i], SAY_MS * 0.55); });
        }
        function typeIn(el, txt, ms) {
          var ch = Array.from(txt), n = 0, step = Math.max(18, Math.min(55, ms / Math.max(1, ch.length)));
          function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
          function show() { el.innerHTML = esc(ch.slice(0, n).join('')) + '<span style="visibility:hidden">' + esc(ch.slice(n).join('')) + '</span>'; }
          el.setAttribute('aria-label', txt);
          if (REDUCE) { n = ch.length; show(); return; }
          show();
          (function next() { if (n >= ch.length) return; n++; show(); if (ch[n - 1] !== ' ') snd('type'); at(step, next); })();
        }
        function zoomOut() {
          if (phase !== 'talk') return; phase = 'zoom'; outAt = performance.now();
          say.classList.remove('on'); line.textContent = '피크타임 준비 완료!';
          at(ZOOM + 170, count);
        }
        function count() {
          if (phase === 'count' || phase === 'gone') return; phase = 'count';
          timers.forEach(clearTimeout); timers = [];
          win.classList.remove('on'); win.classList.add('off'); bg.classList.add('out');
          if (o.onCount) try { o.onCount(3 * CNT); } catch (e) {}   // 3·2·1 시작 — 가게가 소품을 피움(12/13)
          [3, 2, 1].forEach(function (n, i) {
            at(170 + i * CNT, function () { num.classList.remove('on'); void num.offsetWidth; num.textContent = n; num.classList.add('on'); snd('tick', n); if (navigator.vibrate && !REDUCE) try { navigator.vibrate(12); } catch (e) {} });
          });
          at(170 + 3 * CNT - 100, finish);
        }
        function finish() {
          snd('go'); phase = 'gone'; cancelAnimationFrame(raf); timers.forEach(clearTimeout);
          if (bg.parentNode) bg.parentNode.removeChild(bg);
          done();
        }
        bg.addEventListener('pointerdown', function (e) { e.preventDefault(); if (phase === 'talk' || phase === 'zoom') count(); });
        raf = requestAnimationFrame(draw);
        requestAnimationFrame(function () { win.classList.add('on'); });
        lines.forEach(function (_, i) { at(230 + i * SAY_MS, function () { speak(i); }); });
        at(230 + TALK, zoomOut);
      });
    });
  }
  // 그림이 없으면 3·2·1만
  function snd(k, n) { var S = window.WalsonCafeSound; if (S) try { S[k](n); } catch (e) {} }   // 3·2·1 '틱'·'땡' — cafe-sound.js
  function countOnly(o) {
    css();
    if (o && o.onCount) try { o.onCount(3 * CNT); } catch (e) {}
    return new Promise(function (done) {
      var bg = document.createElement('div'); bg.className = 'ci-bg out';
      var num = document.createElement('div'); num.className = 'ci-num'; bg.appendChild(num); document.body.appendChild(bg);
      [3, 2, 1].forEach(function (n, i) { setTimeout(function () { num.classList.remove('on'); void num.offsetWidth; num.textContent = n; num.classList.add('on'); snd('tick', n); }, i * CNT); });
      setTimeout(function () { snd('go'); bg.remove(); done(); }, 3 * CNT - 100);
    });
  }
  window.WalsonCafeIntro = { play: play };
})();
