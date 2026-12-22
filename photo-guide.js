// 우리 개 사진 찍는 법(2026-12-08 가르시아 "강아지 사진 찍을 때 가이드가 필요해 — 주의사항으로 안내").
// 2026-12-22 가르시아 "사진찍어 올리는법 가이드도 복잡한가?" → "한 장으로 줄이기": 옆으로 넘기던 판 세 장(이렇게 넷 · 피해요 넷 · 찍으러 가기)을
//   한 장으로 — 큰 예시 하나 + 세 줄 + 피할 것 작은 그림 넷 + 바로 [사진 고르기]. 판은 처음 한 번만, 그 뒤엔 바로 사진첩(dog-art.js guideThenFile).
// 전역 window.WalsonPhotoGuide. 기준은 sian-ref/char-test/PROMPT.md 사진 20장 유형표 — 돌려보내는 사진이 몰리는 유형이 나오면 여기를 고친다.
//
// WalsonPhotoGuide.open({ onPick, back })  — 판을 띄움. onPick이 있으면 아래 [사진 고르기] 단추(누르면 본 것으로 적고 닫고 onPick), back이면 휴대폰 뒤로 가기로 닫힘
// WalsonPhotoGuide.seen() / markSeen() — 이 휴대폰에서 판을 거쳐 사진을 고른 적 있는지(walson_photo_guide). ×로 닫기만 한 사람에겐 다음에 또 보여 준다.
// WalsonPhotoGuide.html() — 판 안 내용만(시안 dog-art-result-sian.html)
(function () {
  if (window.WalsonPhotoGuide) return;
  var KEY = 'walson_photo_guide';
  var TITLE = '이런 사진이면 잘 그려져요';
  // 그림은 icons/photo-guide/<이름>.webp(휴대폰 화면 속 장면만, 3:4) — 프롬프트 sian-ref/photo-guide/PROMPTS.md
  var GOOD = { pic: 'light', t: ['혼자 있는 사진', '얼굴이 잘 보이게', '밝은 곳에서 몸 전체'] };
  var BAD = [{ pic: 'small', t: '멀리서' }, { pic: 'two', t: '여럿이' }, { pic: 'dark', t: '어둡게' }, { pic: 'back', t: '뒷모습' }];
  // 옷은 그대로 그려요(입힌 채면 옷 입은 그림)
  var FOOT = '옷은 입은 대로, 리드줄은 빼고 그려요';

  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* 그대로 */ } }

  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style');
    s.textContent =
      '.pg-bg{position:fixed;inset:0;z-index:1400;background:rgba(20,16,20,.55);display:flex;align-items:flex-end;justify-content:center}' +
      '.pg{width:100%;max-width:460px;max-height:92vh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#2a2026);border-radius:18px 18px 0 0;padding:16px 16px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box}' +
      '@media (min-width:600px){.pg-bg{align-items:center}.pg{border-radius:18px}}' +
      '.pg h2{margin:0 0 12px;font-size:19px;font-weight:900;letter-spacing:-.01em}' +
      '.pg-x{float:right;width:40px;height:40px;margin:-8px -8px 0 0;border:0;background:none;color:var(--ink-soft,#6f6168);font-size:24px;cursor:pointer}' +
      '.pg-good{display:flex;align-items:center;gap:16px}' +
      '.pg-good img{flex:none;display:block;width:42%;max-width:170px;aspect-ratio:3/4;object-fit:cover;border-radius:14px;border:2.5px solid #3c8c5a;box-sizing:border-box}' +
      '.pg-good ul{margin:0;padding:0;list-style:none;display:grid;gap:14px}' +
      '.pg-good li{display:flex;align-items:flex-start;gap:8px;font-size:17px;font-weight:800;line-height:1.35;word-break:keep-all}' +
      '.pg-good li i,.pg-bad i{flex:none;font-style:normal;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff}' +
      '.pg-good li i{width:22px;height:22px;background:#3c8c5a;font-size:14px}' +
      '.pg h3{margin:18px 0 6px;font-size:14px;font-weight:800;color:var(--ink-soft,#6f6168)}' +
      '.pg-bad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}' +
      '.pg-bad figure{position:relative;margin:0;text-align:center}' +
      '.pg-bad img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}' +
      '.pg-bad i{position:absolute;top:4px;right:4px;width:18px;height:18px;background:#c4564a;font-size:12px;line-height:1}' +
      '.pg-bad figcaption{margin-top:4px;font-size:14px;font-weight:700}' +
      '.pg-foot{margin:12px 0 0;font-size:14px;line-height:1.5;color:var(--ink-soft,#6f6168);word-break:keep-all}' +
      // 단추는 왈슨 노랑(12/22 가르시아 "버튼 노란색") — 어느 화면 색이어도 같게
      '.pg-go{display:block;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:12px;background:#f2b52f;color:#2c2018;font:inherit;font-size:17px;font-weight:900;cursor:pointer}';
    document.head.appendChild(s);
  }
  function img(p) { return '<img src="icons/photo-guide/' + p + '.webp" alt="">'; }
  function html() {
    return '<div class="pg-good">' + img(GOOD.pic) + '<ul>' + GOOD.t.map(function (t) { return '<li><i aria-hidden="true">✓</i>' + t + '</li>'; }).join('') + '</ul></div>' +
      '<h3>이건 피해요</h3><div class="pg-bad">' + BAD.map(function (b) { return '<figure>' + img(b.pic) + '<i aria-hidden="true">×</i><figcaption>' + b.t + '</figcaption></figure>'; }).join('') + '</div>' +
      '<p class="pg-foot">' + FOOT + '</p>';
  }
  function open(o) {
    o = o || {}; css();
    var bg = document.createElement('div'); bg.className = 'pg-bg';
    bg.innerHTML = '<div class="pg" role="dialog" aria-modal="true" aria-label="' + TITLE + '"><button type="button" class="pg-x" aria-label="닫기">×</button>' +
      '<h2>' + TITLE + '</h2>' + html() + '<button type="button" class="pg-go">' + (o.onPick ? '사진 고르기' : '알겠어요') + '</button></div>';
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
    function key(e) { if (e.key === 'Escape') close(); }
    bg.addEventListener('click', function (e) {
      if (e.target === bg || e.target.closest('.pg-x')) { close(); return; }
      if (e.target.closest('.pg-go')) { close(); if (o.onPick) { markSeen(); o.onPick(); } }
    });
    document.addEventListener('keydown', key);
    document.body.appendChild(bg);
    return close;
  }
  window.WalsonPhotoGuide = { open: open, html: html, css: css, seen: seen, markSeen: markSeen };
})();
