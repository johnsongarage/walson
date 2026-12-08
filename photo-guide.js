// 우리 개 사진 찍는 법(2026-12-08 가르시아 "강아지 사진 찍을 때 가이드가 필요해 — 주의사항으로 안내").
// 전역 window.WalsonPhotoGuide. 그림 공장(dog-art.js → 서버 CHAR 프롬프트)이 잘 그리는 사진과 못 그리는 사진을 그림 칸 여덟 장으로 —
// 글은 칸마다 한 줄(글자 줄이기 규칙). 기준은 sian-ref/char-test/PROMPT.md 사진 20장 유형표: 시험 결과(×가 몰린 유형)가 나오면 여기 칸을 고친다.
//
// WalsonPhotoGuide.open({ onPick, back })  — 판을 띄움. onPick이 있으면 아래 [사진 고르기] 단추(누르면 닫고 onPick), back이면 휴대폰 뒤로 가기로 닫힘
// WalsonPhotoGuide.seen() / markSeen() — 이 휴대폰에서 본 적 있는지(walson_photo_guide). dog-art.js가 처음 [사진 고르기] 때 한 번 먼저 띄운다.
// WalsonPhotoGuide.TIPS — 칸 목록(시안 dog-art-result-sian.html이 같이 읽음)
(function () {
  if (window.WalsonPhotoGuide) return;
  var KEY = 'walson_photo_guide';

  // 칸: good = 이렇게 · bad = 이건 피해요. pic = 아래 그림 이름, t = 한 줄
  //   그림은 이모티콘 그림 여덟 장으로 바꾸는 중(12/08 가르시아 "샘플 이미지니까 다듬은 형태 — 이모티콘 형태 8컷 프롬프트로") —
  //   받은 그림을 icons/photo-guide/<pic>.webp로 넣고 IMG에 이름을 적으면 그 칸만 그림으로, 없는 칸은 아래 SVG 그대로
  var TIPS = [
    { good: true, pic: 'big', t: '혼자, 화면 가득' },
    { good: true, pic: 'eye', t: '눈높이에서, 카메라 보는 얼굴' },
    { good: true, pic: 'whole', t: '발·꼬리까지 몸 전체' },
    { good: true, pic: 'light', t: '밝은 낮, 창가나 밖' },
    { good: false, pic: 'small', t: '멀리서 작게' },
    { good: false, pic: 'two', t: '다른 개·사람과 같이' },
    { good: false, pic: 'dark', t: '어두운 밤 · 흔들림' },
    { good: false, pic: 'back', t: '뒤돌아본 · 옆모습만' }
  ];
  //   받는 그림은 휴대폰 화면 속 장면만(세로 3:4) — 휴대폰 틀·모서리 표시·셔터는 앱이 얹는다(12/08 가르시아 "1로 갈거야":
  //   그림 AI에 휴대폰까지 그리게 하면 여덟 장마다 기종이 조금씩 바뀜). 프롬프트는 sian-ref/photo-guide/PROMPTS.md
  var IMG = { big: 1, eye: 1, whole: 1, light: 1, small: 1, two: 1, dark: 1, back: 1 };   // 받은 그림이 있는 칸(_dev/photo-guide-cut.py)
  // 옷은 그대로 그려요(입힌 채면 옷 입은 그림) — 칸 대신 맨 아래 한 줄
  var FOOT = '옷을 입고 찍으면 옷도 같이 그려요 · 리드줄은 빼고 그려요';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function seen() { return !!get(); }
  function markSeen() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* 그대로 */ } }

  // ── 그림(SVG) — 사진 칸 안 강아지. 앞모습 dog(x, y, s) · 뒷모습 back · 사람 손 ──
  var INK = '#5b4636', FUR = '#e8b77a', FUR2 = '#fff4e2', NOSE = '#3a2a22';
  function dog(x, y, s, o) {
    o = o || {};
    var f = o.fur || FUR;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round">' +
      '<path d="M-15 -4 l-7 -12 q8 -2 14 6z" fill="' + f + '"/>' + '<path d="M15 -4 l7 -12 q-8 -2 -14 6z" fill="' + f + '"/>' +   // 귀
      '<ellipse cx="0" cy="34" rx="17" ry="16" fill="' + f + '"/>' +   // 몸
      '<path d="M15 40 q14 -4 12 -18" fill="none" stroke-width="5" stroke="' + INK + '"/><path d="M15 40 q14 -4 12 -18" fill="none" stroke-width="2.4" stroke="' + f + '"/>' +   // 꼬리
      '<rect x="-12" y="44" width="8" height="10" rx="3" fill="' + f + '"/><rect x="4" y="44" width="8" height="10" rx="3" fill="' + f + '"/>' +   // 다리
      '<circle cx="0" cy="8" r="17" fill="' + f + '"/>' +   // 머리
      '<ellipse cx="0" cy="15" rx="8" ry="6" fill="' + FUR2 + '" stroke="none"/>' +
      '<circle cx="-6.5" cy="6" r="2.6" fill="' + NOSE + '" stroke="none"/><circle cx="6.5" cy="6" r="2.6" fill="' + NOSE + '" stroke="none"/>' +
      '<ellipse cx="0" cy="12.5" rx="3" ry="2.2" fill="' + NOSE + '" stroke="none"/>' +
      '</g>';
  }
  function back(x, y, s) {   // 뒤돌아 앉은 개
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round" fill="' + FUR + '">' +
      '<path d="M-15 -4 l-7 -12 q8 -2 14 6z"/><path d="M15 -4 l7 -12 q-8 -2 -14 6z"/>' +
      '<ellipse cx="0" cy="34" rx="17" ry="16"/><circle cx="0" cy="8" r="17"/>' +
      '<path d="M0 46 q3 8 -2 12" fill="none" stroke-width="5"/><path d="M0 46 q3 8 -2 12" fill="none" stroke-width="2.4" stroke="' + FUR + '"/>' +
      '</g>';
  }
  function frame(inner, o) {
    o = o || {};
    var bg = o.dark ? '#2c2a3a' : '#eaf3fb', ground = o.dark ? '#3a3748' : '#d7e8c8';
    return '<svg viewBox="0 0 120 100" aria-hidden="true">' +
      '<rect x="1" y="1" width="118" height="98" rx="10" fill="' + bg + '"/>' +
      '<rect x="1" y="70" width="118" height="29" fill="' + ground + '"/>' +
      (o.sun ? '<circle cx="100" cy="18" r="9" fill="#ffd66b"/>' : '') +
      (o.moon ? '<path d="M100 10 a10 10 0 1 0 6 18 a8 8 0 1 1 -6 -18z" fill="#f3e7a8"/>' : '') +
      inner +
      '<rect x="1" y="1" width="118" height="98" rx="10" fill="none" stroke="#2a2026" stroke-opacity=".18" stroke-width="2"/>' +
      '</svg>';
  }
  var PICS = {
    big: function () { return frame(dog(60, 26, 1.12)); },
    eye: function () { return frame(dog(60, 30, 1) + '<path d="M8 40 h16 M96 40 h16" stroke="#7aa6d6" stroke-width="2" stroke-dasharray="3 3"/>'); },
    whole: function () { return frame(dog(60, 24, 1.05) + '<path d="M22 10 v-4 h6 M98 6 h6 v4 M22 88 v4 h6 M98 92 h6 v-4" fill="none" stroke="#3c8c5a" stroke-width="2.4"/>'); },
    light: function () { return frame(dog(56, 28, 1), { sun: true }); },
    small: function () { return frame('<g opacity=".95">' + dog(72, 58, 0.32) + '</g>' + '<path d="M18 74 l14 -20 l14 20z" fill="#b8d3a0"/>'); },
    two: function () {
      return frame(dog(42, 30, 0.82) + dog(84, 36, 0.72, { fur: '#c9c4bf' }) +
        '<path d="M96 70 q-6 -14 -22 -12 q-6 6 0 12" fill="#f2c9a5" stroke="' + INK + '" stroke-width="2"/>');   // 사람 손
    },
    dark: function () { return frame('<g style="filter:blur(1.2px)" opacity=".7">' + dog(56, 30, 1) + dog(60, 30, 1) + '</g>', { dark: true, moon: true }); },
    back: function () { return frame(back(60, 30, 1)); }
  };

  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style');
    s.textContent =
      '.pg-bg{position:fixed;inset:0;z-index:1400;background:rgba(20,16,20,.55);display:flex;align-items:flex-end;justify-content:center}' +
      '.pg{width:100%;max-width:460px;max-height:92vh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#2a2026);border-radius:18px 18px 0 0;padding:16px 16px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box}' +
      '@media (min-width:600px){.pg-bg{align-items:center}.pg{border-radius:18px}}' +
      '.pg h2{margin:0 0 10px;font-size:19px;font-weight:900;letter-spacing:-.01em}' +
      '.pg-x{float:right;width:40px;height:40px;margin:-8px -8px 0 0;border:0;background:none;color:var(--ink-soft,#6f6168);font-size:24px;cursor:pointer}' +
      '.pg h3{margin:12px 0 6px;font-size:15px;font-weight:900;display:flex;align-items:center;gap:6px}' +
      '.pg h3 i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;color:#fff;font-size:14px}' +
      '.pg .ok i{background:#3c8c5a}.pg .no i{background:#c4564a}' +
      '.pg-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.pg-c{margin:0;border-radius:12px;overflow:hidden;background:var(--panel,#fff);border:1.5px solid var(--panel-border,#eee)}' +
      '.pg-c svg{display:block;width:100%;height:auto}' +
      '.pg-c figcaption{padding:6px 8px 8px;font-size:14px;font-weight:700;line-height:1.35;word-break:keep-all}' +
      '.pg-c.no{position:relative}.pg-c.no::after{content:"";position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;background:#c4564a url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 22 22%27%3E%3Cpath d=%27M7 7l8 8M15 7l-8 8%27 stroke=%27white%27 stroke-width=%272.6%27 stroke-linecap=%27round%27/%3E%3C/svg%3E") center/100% no-repeat}' +
      '.pg-foot{margin:10px 0 0;font-size:14px;line-height:1.5;color:var(--ink-soft,#6f6168);word-break:keep-all}' +
      // 휴대폰 틀(앱이 그림) — 칸은 6:5 크림 바탕, 가운데 세로 휴대폰, 화면은 3:4
      '.pg-ph{display:flex;align-items:center;justify-content:center;aspect-ratio:6/5;background:#fbf1df}' +
      '.pg-ph-b{position:relative;height:78%;padding:6% 4% 9%;background:#fff;border:2.5px solid #5b4636;border-radius:16px}' +
      '.pg-ph-b::before{content:"";position:absolute;top:2.6%;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#5b4636}' +
      '.pg-scr{position:relative;height:100%;aspect-ratio:3/4;border-radius:6px;overflow:hidden;background:#dfeefa}' +
      '.pg-scr img{display:block;width:100%;height:100%;object-fit:cover}' +
      '.pg-scr svg{position:absolute;inset:0;width:100%;height:100%}' +
      '.pg-mini .pg-ph-b{border-width:1.5px;border-radius:8px}.pg-mini .pg-ph-b::before{width:3px;height:3px;margin-left:-1.5px}' +
      '.pg-slides{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -16px;-webkit-overflow-scrolling:touch}' +
      '.pg-slides::-webkit-scrollbar{display:none}' +
      '.pg-s{flex:0 0 100%;scroll-snap-align:center;scroll-snap-stop:always;padding:0 16px;box-sizing:border-box}' +
      '.pg-s h3{margin-top:0}' +
      '.pg-last{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-height:100%;gap:6px}' +
      '.pg-last .pg-mini{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%;margin:4px 0 6px}' +
      '.pg-last .pg-mini>*{border-radius:8px;overflow:hidden;border:1.5px solid #3c8c5a}' +
      '.pg-last .pg-mini svg,.pg-last .pg-mini img{display:block;width:100%;height:auto}' +
      '.pg-last b{font-size:18px;font-weight:900}' +
      '.pg-bar{display:flex;align-items:center;gap:10px;margin-top:12px}' +
      '.pg-dots{display:flex;gap:6px;flex:1}' +
      '.pg-dots i{width:8px;height:8px;border-radius:50%;background:var(--ink-soft,#6f6168);opacity:.3}' +
      '.pg-dots i.on{opacity:1;width:20px;border-radius:4px;background:var(--ink,#2a2026)}' +
      '.pg-next{min-height:46px;padding:0 18px;border:2px solid var(--ink,#2a2026);border-radius:12px;background:var(--panel,#fff);color:var(--ink,#2a2026);font:inherit;font-size:16px;font-weight:900;cursor:pointer}' +
      '.pg-bar .pg-go{flex:1;margin-top:0}' +
      '.pg-bar [hidden]{display:none}' +
      '.pg-go{display:block;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:12px;background:var(--accent,#a3466a);color:var(--bg,#fff);font:inherit;font-size:17px;font-weight:900;cursor:pointer}';
    document.head.appendChild(s);
  }
  // 화면 위에 얹는 것: 네 모서리 흰 꺾쇠 + 아래 셔터
  var SCR_TOP = '<svg viewBox="0 0 30 40" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round">' +
    '<path d="M3 7V3h4M23 3h4v4M3 29v4h4M27 29v4h-4"/>' +
    '<circle cx="15" cy="36" r="2.4" fill="#fff" stroke="#5b4636" stroke-opacity=".35" stroke-width=".6"/></svg>';
  function pic(t) {
    if (!IMG[t.pic]) return PICS[t.pic]();
    return '<div class="pg-ph"><div class="pg-ph-b"><div class="pg-scr"><img src="icons/photo-guide/' + t.pic + '.webp" alt="" loading="lazy">' + SCR_TOP + '</div></div></div>';
  }
  function card(t) {
    return '<figure class="pg-c ' + (t.good ? 'ok' : 'no') + '">' + pic(t) + '<figcaption>' + t.t + '</figcaption></figure>';
  }
  // 판 안 내용만(시안에서 그대로 늘어놓기)
  function html() {
    return '<h3 class="ok"><i>✓</i>이렇게</h3><div class="pg-grid">' + TIPS.filter(function (t) { return t.good; }).map(card).join('') + '</div>' +
      '<h3 class="no"><i>!</i>이건 피해요</h3><div class="pg-grid">' + TIPS.filter(function (t) { return !t.good; }).map(card).join('') + '</div>' +
      '<p class="pg-foot">' + FOOT + '</p>';
  }
  // 판(12/08 가르시아 "잘 찍은 것 4컷 한번에 보여준 후 옆으로 스크롤해서 넘기게 — 잘한 것 못한 것 그다음 찍으러 가기"):
  //   ① 이렇게 넷 ② 이건 피해요 넷 ③ 찍으러 가기(이렇게 넷을 작게 한 줄 + 옷·리드줄 한 줄 + 단추). 손가락으로 옆으로 넘기거나 [다음 ›].
  function slides(o) {
    var good = TIPS.filter(function (t) { return t.good; }), bad = TIPS.filter(function (t) { return !t.good; });
    return '<div class="pg-slides">' +
      '<section class="pg-s"><h3 class="ok"><i>✓</i>이렇게 찍어요</h3><div class="pg-grid">' + good.map(card).join('') + '</div></section>' +
      '<section class="pg-s"><h3 class="no"><i>!</i>이건 피해요</h3><div class="pg-grid">' + bad.map(card).join('') + '</div></section>' +
      '<section class="pg-s"><div class="pg-last"><b>' + (o.onPick ? '이제 찍으러 가요' : '이렇게만 찍으면 돼요') + '</b>' +
        '<div class="pg-mini">' + good.map(function (t) { return '<div>' + pic(t) + '</div>'; }).join('') + '</div>' +
        '<p class="pg-foot">' + FOOT + '</p></div></section>' +
      '</div>';
  }
  function open(o) {
    o = o || {}; css(); markSeen();
    var N = 3, at = 0;
    var bg = document.createElement('div'); bg.className = 'pg-bg';
    bg.innerHTML = '<div class="pg" role="dialog" aria-modal="true" aria-label="잘 그려지는 사진"><button type="button" class="pg-x" aria-label="닫기">×</button>' +
      '<h2>잘 그려지는 사진</h2>' + slides(o) +
      '<div class="pg-bar"><div class="pg-dots"><i></i><i></i><i></i></div><button type="button" class="pg-next">다음 ›</button>' +
      '<button type="button" class="pg-go" hidden>' + (o.onPick ? '사진 고르기' : '알겠어요') + '</button></div></div>';
    var box = bg.querySelector('.pg-slides'), next = bg.querySelector('.pg-next'), go = bg.querySelector('.pg-go');
    var dots = bg.querySelectorAll('.pg-dots i');
    function paint() {
      for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === at);
      next.hidden = at >= N - 1; go.hidden = at < N - 1;
    }
    box.addEventListener('scroll', function () {
      var i = Math.round(box.scrollLeft / Math.max(1, box.clientWidth));
      if (i !== at) { at = Math.max(0, Math.min(N - 1, i)); paint(); }
    }, { passive: true });
    function to(i) { box.scrollTo({ left: i * box.clientWidth, behavior: 'smooth' }); }
    // o.back(12/08 — 앱 흐름): 휴대폰 뒤로 가기로 판을 닫게 history 한 칸(그 화면의 뒤로 가기 처리는 state.pg를 보고 건너뜀)
    var hist = false;
    if (o.back) try { history.pushState({ pg: 1 }, ''); hist = true; } catch (e) { hist = false; }
    function onPop() { if (bg.parentNode) { hist = false; close(); } }
    if (hist) window.addEventListener('popstate', onPop);
    function close() {
      if (bg.parentNode) bg.parentNode.removeChild(bg);
      document.removeEventListener('keydown', key);
      window.removeEventListener('popstate', onPop);
      if (hist) { hist = false; try { if (history.state && history.state.pg) history.back(); } catch (e) { /* 그대로 */ } }
    }
    function key(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') to(Math.min(N - 1, at + 1));
      else if (e.key === 'ArrowLeft') to(Math.max(0, at - 1));
    }
    bg.addEventListener('click', function (e) {
      if (e.target === bg || e.target.closest('.pg-x')) { close(); return; }
      if (e.target.closest('.pg-next')) { to(at + 1); return; }
      if (e.target.closest('.pg-go')) { close(); if (o.onPick) o.onPick(); }
    });
    document.addEventListener('keydown', key);
    document.body.appendChild(bg);
    paint();
    return close;
  }
  window.WalsonPhotoGuide = { open: open, html: html, css: css, seen: seen, markSeen: markSeen, TIPS: TIPS, FOOT: FOOT, IMG: IMG };
})();
