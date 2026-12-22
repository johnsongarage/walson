// 산책 끝 → 산책 끝 화면(walk-end.html)으로 넘어가는 짧은 전환.
// 12/04 밤엔 큰 시간 숫자가 별가루 → 빛 → 위로 떠올라 하늘로(가르시아 "A랑 B 섞어서")였다. 그땐 산책 끝이 곧 하늘이었다.
// 12/21 가르시아 "기록하기 화면 전에 별로 올라갈 이유가 없다 — 기록 끝내면 별로 한 번 더 올라가잖아": 12/20 3박자(walk-end-3.js)는
//   ① 거리 그림 위 기록 → ② 적은 한 줄이 별로 뭉쳐 하늘에 박힘이라, 별로 오르는 건 ②에서 한 번만. 여기선 숫자만 스러지고 남색으로 가라앉아 넘어감(약 0.45초).
// 쓰는 곳: walk-engine.js(길 기록 산책)·go.html(시간만 재기). WalsonEndFx.go('walk-end.html')
(function () {
  // 12/21 가르시아 "산책 끝나면 오트밀 그대로 — 왜 남색이 끼어드냐": 남색으로 가라앉지 않고 이 화면 바탕색 그대로 덮고 넘어감(walk-end.html 첫 바탕도 오트밀)
  var NAVY = '#f6efe2';
  function bgOf() { var c = document.body ? getComputedStyle(document.body).backgroundColor : ''; return c && !/rgba\(.*,\s*0\)|transparent/.test(c) ? c : NAVY; }
  // 12/22 기록 안전 점검: 지하·엘리베이터처럼 인터넷이 없을 때 끝내면 브라우저 오류 화면이 떴다(기록은 이미 저장됨).
  //   → 저장됐다고 알려 주고, 인터넷이 돌아오면 저절로 끝 화면으로
  function waitNet(url) {
    var b = document.createElement('div');
    b.id = 'endfx-off'; b.setAttribute('role', 'alertdialog'); b.setAttribute('aria-label', '산책을 저장했어요');
    b.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#f6efe2;color:#3a2a1c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:28px;text-align:center;font-family:Pretendard,system-ui,sans-serif;word-break:keep-all';
    b.innerHTML = '<b style="font-size:22px;font-weight:900">산책을 저장했어요</b><p style="margin:0;font-size:16px;line-height:1.6">지금 인터넷이 끊겨 있어요.<br>연결되면 이어서 보여 줄게요.<br>앱을 닫아도 기록은 남아요.</p>' +
      '<button type="button" style="margin-top:10px;padding:14px 28px;border:0;border-radius:14px;background:#3a2a1c;color:#fff;font:800 16px Pretendard,system-ui,sans-serif">다시 열기</button>';
    function next() { location.replace(url); }
    b.querySelector('button').addEventListener('click', function () { if (navigator.onLine === false) { this.textContent = '아직 연결이 안 됐어요'; return; } next(); });
    window.addEventListener('online', next);
    document.body.appendChild(b);
  }
  function go(url) {
    if (navigator.onLine === false && document.body) { waitNet(url); return; }
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !document.body) { location.replace(url); return; }
    var src = document.getElementById('clock');
    if (src) { src.style.transition = 'opacity .25s'; src.style.opacity = 0; if (src.parentNode) Array.prototype.forEach.call(src.parentNode.querySelectorAll('small'), function (n) { n.style.transition = 'opacity .25s'; n.style.opacity = 0; }); }
    var cv = document.createElement('div');
    cv.style.cssText = 'position:fixed;inset:0;z-index:99999;background:' + bgOf() + ';opacity:0;transition:opacity .4s ease-in;pointer-events:auto;touch-action:none';
    document.body.appendChild(cv);
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* 진동 없는 기기 */ }
    var done = false;
    function next() { if (!done) { done = true; location.replace(url); } }
    requestAnimationFrame(function () { requestAnimationFrame(function () { cv.style.opacity = 1; }); });
    setTimeout(next, 450);
    setTimeout(next, 1500);   // 그림이 멈춰도 넘어가게
  }
  window.WalsonEndFx = { go: go };
})();
