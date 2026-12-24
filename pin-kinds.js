/* 핀 종류(2026-12-20 가르시아 "핀 종류 고르기부터 바로 만들어줘"):
 * 산책 중 [핀]을 고르면 종류를 하나 더 고른다 — 좋은 곳 · 조심 · 물 · 쉼터 · 그냥.
 * 저장은 내 핀(WalsonStore.pins)의 kind 칸(그냥·예전 핀은 비어 있음). 이 휴대폰에만 남는다.
 * 산책 화면 둘(go.html·walk.html)과 [동네](town.html) 지도·[메모] 목록이 이 한 곳을 읽는다 — 종류를 더하면 여기만. */
(function () {
  var KINDS = [
    { k: 'good', label: '좋은 곳', color: '#e09a14', glyph: '<path d="M12 6.6l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 14.8l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fff"/>' },
    { k: 'warn', label: '조심', color: '#d1453b', glyph: '<path d="M12 6.5v5.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15" r="1.4" fill="#fff"/>' },
    { k: 'water', label: '물', color: '#2f86cf', glyph: '<path d="M12 6.4c2.2 2.8 3.4 4.6 3.4 6.2a3.4 3.4 0 0 1-6.8 0c0-1.6 1.2-3.4 3.4-6.2z" fill="#fff"/>' },
    { k: 'rest', label: '쉼터', color: '#3f9356', glyph: '<path d="M7.5 11.5h9M8.2 14.2h7.6M9 11.5v4.8M15 11.5v4.8M8.5 8.6h7" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>' },
    { k: '', label: '그냥', color: '', glyph: '<circle cx="12" cy="11.2" r="2.6" fill="#fff"/>' }
  ];
  var BY = {};
  KINDS.forEach(function (o) { BY[o.k] = o; });
  function of(k) { return BY[k || ''] || BY['']; }
  // 핀 모양 그림(물방울 핀 + 흰 글자) — color가 비면 화면 포인트 색
  function icon(k, size) {
    var o = of(k), s = size || 24, c = o.color || 'var(--accent, #6e2f38)';
    return '<svg class="pk-kind-ic" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' +
      '<path d="M12 22s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12z" fill="' + c + '" stroke="#fff" stroke-width="1.4"/>' + o.glyph + '</svg>';
  }
  // 산책 화면 고르기 판의 둘째 줄(종류) 단추들
  function buttons() {
    return KINDS.map(function (o) {
      return '<button type="button" data-pk="' + o.k + '">' + icon(o.k, 28) + o.label + '</button>';
    }).join('');
  }
  window.WalsonPinKinds = { KINDS: KINDS, of: of, icon: icon, buttons: buttons };
})();
