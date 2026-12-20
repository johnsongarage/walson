/* 키링 — 우리 개 굿즈(2026-12-16 가르시아 시안 keyring-goods-sian.html → 12/20 "소프트 카툰체로 · 지난번 시안에서 적용했던 키링 타입으로" — 워킹패스에 운영자 기기만).
   우리 개 캐릭터 윤곽대로 자른 투명 아크릴 · 앞뒤 같은 그림 · 작은 이름판(이름만). 높이 60mm 기준(1mm ≈ 12.7점).
   그리기만 한다 — 아무것도 보내거나 저장하지 않는다(파일 저장은 부르는 쪽이 save로).

   WalsonKeyringGoods.build(img, name) → { front, back, files(), save(canvas, label), W, H, hole }
     img: 다 읽은 Image(사진으로 그린 우리 개·견종 카툰 그림), name: 이름판 글자
     front·back: 화면용 아크릴 모습 캔버스(back = 뒤에서 본 모습)
     files(): { front, back, cut, wf, wb } — 각 [이름, 캔버스] 업체에 보낼 인쇄 파일 */
(function () {
  var C = { ink: '#2c2018', paper: '#fffaf0', line: '#9fb2be' };
  var W = 600, H = 760, EDGE = 22;

  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function solid(src, color) {
    var c = mk(src.width, src.height), g = c.getContext('2d');
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  function dilate(shape, r, color) {   // 둘레로 r만큼 넓힘
    var c = mk(shape.width, shape.height), g = c.getContext('2d'), s = solid(shape, color), a, t;
    for (a = 0; a < 36; a++) { t = a / 36 * Math.PI * 2; g.drawImage(s, Math.cos(t) * r, Math.sin(t) * r); }
    for (a = 0; a < 18; a++) { t = a / 18 * Math.PI * 2; g.drawImage(s, Math.cos(t) * r * 0.5, Math.sin(t) * r * 0.5); }
    g.drawImage(s, 0, 0);
    return c;
  }
  function mirror(src) { var c = mk(src.width, src.height), g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); return c; }
  function fit(g, t, size, weight, maxW, min) {
    g.font = weight + ' ' + size + 'px Pretendard, sans-serif';
    while (g.measureText(t).width > maxW && size > min) { size--; g.font = weight + ' ' + size + 'px Pretendard, sans-serif'; }
    return size;
  }

  function build(img, name) {
    name = String(name || '우리 개').trim() || '우리 개';
    var L = {}, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var dh = 470, dw = dh * iw / ih;
    if (dw > 440) { dw = 440; dh = dw * ih / iw; }
    L.dx = (W - dw) / 2; L.dy = 140;
    var dog = mk(W, H); dog.getContext('2d').drawImage(img, L.dx, L.dy, dw, dh); L.dog = dog;
    // 고리 구멍은 강아지 맨 윗점 위
    var d = dog.getContext('2d').getImageData(0, 0, W, H).data, top = null;
    for (var y = 0; y < H && !top; y++) {
      var x0 = -1, x1 = -1, n = 0;
      for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x0 < 0) x0 = x; x1 = x; n++; }
      if (n > 3) top = { x: (x0 + x1) / 2, y: y };
    }
    top = top || { x: W / 2, y: L.dy };
    L.hole = { x: top.x, y: top.y - 40 };
    L.plate = { x: W / 2 - 130, y: Math.min(L.dy + dh - 30, H - EDGE - 72), w: 260, h: 64 };
    var sh = mk(W, H), g = sh.getContext('2d');
    g.drawImage(dog, 0, 0); g.fillStyle = '#000';
    rr(g, L.plate.x, L.plate.y, L.plate.w, L.plate.h, 24); g.fill();
    g.beginPath(); g.arc(L.hole.x, L.hole.y, 38, 0, 7); g.fill(); g.fillRect(L.hole.x - 22, L.hole.y, 44, 60);
    L.board = dilate(sh, EDGE, '#000');   // 아크릴 판 전체(칼선 안)

    function punch(g2, hx) { g2.save(); g2.globalCompositeOperation = 'destination-out'; g2.beginPath(); g2.arc(hx, L.hole.y, 15, 0, 7); g2.fill(); g2.restore(); }
    function acrylic(g2, back) {
      var board = back ? mirror(L.board) : L.board, hx = back ? W - L.hole.x : L.hole.x;
      g2.drawImage(dilate(board, 3, C.line), 0, 0);
      g2.globalAlpha = 0.82; g2.drawImage(solid(board, '#e8f2f8'), 0, 0); g2.globalAlpha = 1;
      g2.save(); g2.globalCompositeOperation = 'source-atop';
      var gr = g2.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.35, 'rgba(255,255,255,0)');
      gr.addColorStop(0.6, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, 'rgba(255,255,255,.35)'); gr.addColorStop(0.66, 'rgba(255,255,255,0)');
      g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore();
      punch(g2, hx);
      g2.strokeStyle = C.line; g2.lineWidth = 3; g2.beginPath(); g2.arc(hx, L.hole.y, 16, 0, 7); g2.stroke();
    }
    // 인쇄층: 강아지 + 작은 이름판(이름만). back이면 그림만 좌우로 뒤집고 글씨는 바로
    function printLayer(back) {
      var c = mk(W, H), g2 = c.getContext('2d'), p = L.plate, px = back ? W - p.x - p.w : p.x;
      g2.drawImage(back ? mirror(L.dog) : L.dog, 0, 0);
      g2.fillStyle = C.paper; rr(g2, px, p.y, p.w, p.h, 22); g2.fill();
      g2.strokeStyle = C.ink; g2.lineWidth = 4; rr(g2, px + 2, p.y + 2, p.w - 4, p.h - 4, 20); g2.stroke();
      g2.textAlign = 'center'; g2.fillStyle = C.ink;
      fit(g2, name, 40, 800, p.w - 36, 28); g2.fillText(name, px + p.w / 2, p.y + 46);
      return c;
    }
    function face(back, prt) {
      var c = mk(W, H), g2 = c.getContext('2d');
      acrylic(g2, back); g2.drawImage(prt, 0, 0); punch(g2, back ? W - L.hole.x : L.hole.x);
      return c;
    }
    var FP = printLayer(false), BP = printLayer(true);
    function holed(c, hx) { var o = mk(W, H), g2 = o.getContext('2d'); g2.drawImage(c, 0, 0); punch(g2, hx); return o; }
    return {
      W: W, H: H, hole: L.hole,
      front: face(false, FP), back: face(true, BP),
      files: function () {
        var cut = mk(W, H), cg = cut.getContext('2d');
        cg.drawImage(dilate(L.board, 3, '#000'), 0, 0);
        cg.globalCompositeOperation = 'destination-out'; cg.drawImage(L.board, 0, 0);
        cg.globalCompositeOperation = 'source-over'; cg.strokeStyle = '#000'; cg.lineWidth = 3; cg.beginPath(); cg.arc(L.hole.x, L.hole.y, 15, 0, 7); cg.stroke();
        return {
          front: ['앞면', holed(FP, L.hole.x)],
          back: ['뒷면', holed(BP, W - L.hole.x)],
          cut: ['칼선', cut],
          wf: ['흰바탕-앞', solid(holed(FP, L.hole.x), '#000')],
          wb: ['흰바탕-뒤', solid(holed(BP, W - L.hole.x), '#000')]
        };
      },
      save: function (c, label) {
        var a = document.createElement('a'); a.download = 'walson-keyring-' + name + '-' + label + '.png'; a.href = c.toDataURL('image/png'); a.click();
      }
    };
  }

  window.WalsonKeyringGoods = { build: build };
})();
