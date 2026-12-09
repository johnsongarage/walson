/* 멍카페 아이콘 — 기본 이모지 대신 아지트 카페 톤(진한 갈색 선·크림·캐러멜) SVG 한 곳(12/09 가르시아 "이모지를 기본 말고 svg로, 아지트 카페 톤에 맞게")
   WalsonCafeIcons.html(이름, px) → 글자 사이에 끼우는 <svg> 글 · .el(이름, px) → 요소 · .draw(ctx, 이름, x, y, px) → 캔버스 가운데에(아직 못 읽었으면 false) */
(function () {
  var O = '#6b4226', CR = '#fff4e3', CA = '#c98a4b', RD = '#d0584a', YL = '#f4bf4f', GR = '#5b9a52';
  var L = 'stroke="' + O + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  var SPK = '<path d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z" fill="' + CR + '" ' + L + '/>';
  var P = {
    cup: '<path d="M8.6 6.6c-.8-1 .8-1.8 0-3M12.4 6.6c-.8-1 .8-1.8 0-3" fill="none" stroke="' + CA + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M16.4 10.4h1.3a2.3 2.3 0 0 1 0 4.6h-1.6" fill="none" ' + L + '/>' +
      '<path d="M4.4 8.8h12v4.6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" fill="' + CR + '" ' + L + '/>' +
      '<path d="M5 10.8h10.8" stroke="' + CA + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M3 21h15" ' + L + '/>',
    heart: '<path d="M12 20s-7.6-4.6-7.6-10.1A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.6 2.3C19.6 15.4 12 20 12 20z" fill="' + YL + '" ' + L + '/>' +
      '<path d="M7.4 10.2a2 2 0 0 1 1.8-1.6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
    angry: '<g fill="none" stroke="' + RD + '" stroke-width="2.4" stroke-linecap="round">' +
      '<path d="M9.2 4.2c.3 2.8-1 4.4-4.8 4.8"/><path d="M14.8 4.2c-.3 2.8 1 4.4 4.8 4.8"/>' +
      '<path d="M9.2 19.8c.3-2.8-1-4.4-4.8-4.8"/><path d="M14.8 19.8c-.3-2.8 1-4.4 4.8-4.8"/></g>',
    party: '<path d="M3.8 20.4l4.6-11.2 6.6 6.6z" fill="' + YL + '" ' + L + '/>' +
      '<path d="M6 15.2l3 3M7.3 12.2l4.6 4.6" stroke="' + CA + '" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M12.6 8.6c.4-2.1 1.9-3.2 3.9-3.2M15.4 11.4c1.7-.9 3.2-.6 4.6.6" fill="none" stroke="' + RD + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="19" cy="5.6" r="1.2" fill="' + GR + '"/><circle cx="11.4" cy="4.2" r="1" fill="' + CA + '"/><circle cx="20.2" cy="15.6" r="1" fill="' + CA + '"/>',
    paw: '<ellipse cx="12" cy="15.4" rx="4.3" ry="3.7" fill="' + CA + '" ' + L + '/>' +
      '<circle cx="6.6" cy="10.4" r="1.8" fill="' + CA + '" ' + L + '/><circle cx="9.8" cy="7" r="1.9" fill="' + CA + '" ' + L + '/>' +
      '<circle cx="14.2" cy="7" r="1.9" fill="' + CA + '" ' + L + '/><circle cx="17.4" cy="10.4" r="1.8" fill="' + CA + '" ' + L + '/>',
    copter: '<path d="M2.6 9.6c1 .8 2 1.1 3.1 1.1M21.4 9.6c-1 .8-2 1.1-3.1 1.1" fill="none" stroke="' + CA + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<ellipse cx="12" cy="6" rx="9" ry="1.8" fill="' + CR + '" ' + L + '/>' +
      '<path d="M12 7.8v3" ' + L + '/>' +
      '<ellipse cx="7.6" cy="14" rx="1.6" ry="2.8" transform="rotate(20 7.6 14)" fill="' + O + '"/><ellipse cx="16.4" cy="14" rx="1.6" ry="2.8" transform="rotate(-20 16.4 14)" fill="' + O + '"/>' +
      '<circle cx="12" cy="14.6" r="4.4" fill="' + CA + '" ' + L + '/>' +
      '<path d="M10.4 14.2h.01M13.6 14.2h.01" stroke="' + O + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M11 16.4c.6.5 1.4.5 2 0" fill="none" stroke="' + O + '" stroke-width="1.3" stroke-linecap="round"/>',
    sound: SPK + '<path d="M14.6 9.2a4 4 0 0 1 0 5.6M17.2 6.8a7.3 7.3 0 0 1 0 10.4" fill="none" ' + L + '/>',
    mute: SPK + '<path d="M15 9.6l5 5M20 9.6l-5 5" fill="none" stroke="' + RD + '" stroke-width="1.9" stroke-linecap="round"/>',
    timer: '<circle cx="12" cy="13.6" r="7" fill="' + CR + '" ' + L + '/>' +
      '<path d="M12 13.6V9.8M12 13.6l2.6 1.6M10 3.6h4M12 3.6v3M18 7.2l1.2-1.2" fill="none" ' + L + '/>',
    laptop: '<rect x="5" y="5.6" width="14" height="9.4" rx="1.5" fill="' + CR + '" ' + L + '/>' +
      '<path d="M3 18.6h18l-1.6-3.6H4.6z" fill="' + CA + '" ' + L + '/>',
    book: '<path d="M5.6 4.2h11.6a1.4 1.4 0 0 1 1.4 1.4v14.2H7.2a1.6 1.6 0 0 1-1.6-1.6z" fill="' + CR + '" ' + L + '/>' +   // 단골 수첩(12/09) — 공책 + 빨간 끈
      '<path d="M5.6 18.2a1.6 1.6 0 0 1 1.6-1.6h11.4M8.6 4.2v12.4" fill="none" ' + L + '/>' +
      '<path d="M11 8.6h4.6M11 11.4h3.4" stroke="' + CA + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M14.6 4.2v6l1.3-1.1 1.3 1.1v-6" fill="' + RD + '" stroke="' + O + '" stroke-width="1.1" stroke-linejoin="round"/>'
  };
  function svg(n) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>'; }
  var imgs = {};
  function img(n) {
    if (!imgs[n]) { var im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(n).replace('<svg ', '<svg width="96" height="96" ')); imgs[n] = im; }
    return imgs[n];
  }
  Object.keys(P).forEach(img);   // 캔버스용은 미리 읽어 둠
  window.WalsonCafeIcons = {
    names: Object.keys(P),
    html: function (n, px) { return '<span class="cfi" style="display:inline-block;width:' + (px || 18) + 'px;height:' + (px || 18) + 'px;vertical-align:-0.18em;line-height:0">' + svg(n).replace('<svg ', '<svg width="100%" height="100%" ') + '</span>'; },
    el: function (n, px) { var s = document.createElement('span'); s.innerHTML = this.html(n, px); return s.firstChild; },
    draw: function (ctx, n, x, y, px) { var im = img(n); if (!im.complete || !im.naturalWidth) return false; ctx.drawImage(im, x - px / 2, y - px / 2, px, px); return true; }
  };
})();
