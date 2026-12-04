// 산책 끝 → 하늘로 넘어가는 연출(12/04 밤 가르시아 "A랑 B 섞어서"):
// 산책 화면 큰 시간 숫자(#clock)가 별가루로 흩어지고(B) → 별가루가 한 점으로 모여 빛이 되고 → 그 빛이 위로 떠오르며(A) 화면이 밤하늘 남색으로 →
// 산책 끝 화면(walk-end.html — 흐린 하늘이 스며들고 기록 판이 스르륵)으로. 약 1.7초, 동작 줄이기면 바로 넘어감.
// 쓰는 곳: walk-engine.js(길 기록 산책)·go.html(시간만 재기). WalsonEndFx.go('walk-end.html')
(function () {
  var NAVY = '#0f1030';   // walk-end.html 첫 바탕과 같은 색(이어 보이게)
  function go(url) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var src = document.getElementById('clock');
    if (reduce || !src || !document.body) { location.replace(url); return; }
    var W = innerWidth, H = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    var cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;pointer-events:auto;touch-action:none';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var g = cv.getContext('2d');
    // 숫자 모양 그대로 점 뽑기 — 화면 숫자를 같은 글꼴·자리로 그려 칠해진 곳만
    var r = src.getBoundingClientRect(), cs = getComputedStyle(src), text = src.textContent || '0';
    var off = document.createElement('canvas'), ow = Math.max(1, Math.ceil(r.width)), oh = Math.max(1, Math.ceil(r.height));
    off.width = ow; off.height = oh;
    var og = off.getContext('2d');
    og.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; og.textBaseline = 'middle'; og.textAlign = 'center'; og.fillStyle = '#fff';
    og.fillText(text, ow / 2, oh / 2);
    var px = og.getImageData(0, 0, ow, oh).data, pts = [], step = Math.max(2, Math.round(oh / 22));
    for (var y = 0; y < oh; y += step) for (var x = 0; x < ow; x += step) if (px[(y * ow + x) * 4 + 3] > 120) pts.push({ x: r.left + x, y: r.top + y, a: Math.random() * 6.283, v: 20 + Math.random() * 60, d: Math.random() * 0.25, s: 0.8 + Math.random() * 1.2 });
    if (!pts.length) for (var k = 0; k < 40; k++) pts.push({ x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height, a: Math.random() * 6.283, v: 20 + Math.random() * 60, d: Math.random() * 0.25, s: 1 + Math.random() });
    var color = cs.color || '#cfcfd4';
    var cx = W / 2, cy = H * 0.42, topY = -40;   // 모이는 자리 · 떠올라 사라지는 자리
    document.body.appendChild(cv);
    src.style.visibility = 'hidden'; if (src.parentNode) Array.prototype.forEach.call(src.parentNode.querySelectorAll('small'), function (n) { n.style.transition = 'opacity .3s'; n.style.opacity = 0; });   // '분'도 같이
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* 진동 없는 기기 */ }
    var t0 = performance.now(), done = false;
    function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
    function glow(x, y, rad, al) {
      var gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(255,255,255,' + al + ')'); gr.addColorStop(0.3, 'rgba(255,246,214,' + (al * 0.55) + ')'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
    }
    function frame(now) {
      var t = (now - t0) / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      // 바탕이 밤하늘 남색으로 짙어짐
      g.globalAlpha = Math.min(1, t / 0.9); g.fillStyle = NAVY; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      // ① 0~0.55초 숫자가 별가루로 흩어짐 → ② 0.45~1.05초 한 점으로 모임
      var lightY = cy, rise = ease((t - 1.05) / 0.6);
      lightY = cy + (topY - cy) * rise;
      if (t < 1.15) {
        pts.forEach(function (p) {
          var sp = ease((t - p.d) / 0.55), sx = p.x + Math.cos(p.a) * p.v * sp, sy = p.y + Math.sin(p.a) * p.v * sp - 18 * sp;
          var gather = ease((t - 0.45 - p.d * 0.6) / 0.55), x = sx + (cx - sx) * gather, y = sy + (cy - sy) * gather;
          var al = t < 0.12 ? 1 : 0.85 * (1 - gather * 0.6);
          g.fillStyle = t < 0.18 ? color : 'rgba(255,248,225,' + al.toFixed(3) + ')';
          g.beginPath(); g.arc(x, y, p.s * (1 - gather * 0.5), 0, 6.283); g.fill();
        });
      }
      // ③ 모인 빛이 부풀었다가 위로 떠오름(꼬리)
      var on = ease((t - 0.75) / 0.4);
      if (on > 0) {
        for (var i = 1; i <= 6 && rise > 0; i++) glow(cx, lightY + i * 16 * rise, 10 - i, (0.35 * (1 - i / 7) * on).toFixed(3));
        glow(cx, lightY, 34 + 10 * Math.sin(Math.min(1, t / 1.1) * Math.PI), (0.9 * on).toFixed(3));
      }
      if (t < 1.7) requestAnimationFrame(frame);
      else if (!done) { done = true; location.replace(url); }
    }
    requestAnimationFrame(frame);
    setTimeout(function () { if (!done) { done = true; location.replace(url); } }, 2600);   // 그림이 멈춰도 넘어가게
  }
  window.WalsonEndFx = { go: go };
})();
