// 알림 차례(2026-12-25 가르시아 "크리스마스는 제일 마지막이야 · 알림 순서를 관리하는 뭔가를 하나 만들어서 순차적으로 나오게") —
//   저절로 뜨는 창·띠는 모두 여기에 줄을 세운다. 한 번에 하나만, ORDER 차례대로, 화면이 조용할 때만(앞 창을 닫고 잠깐 쉰 뒤 다음).
//   새 알림을 만들면 ORDER에 이름 한 칸을 넣고 add 또는 once로 — 화면마다 따로 setTimeout으로 띄우지 않는다.
//   add({ id, want(): 지금 띄울 게 있나, show(), calm: 조용해야 하는 ms(숫자 또는 함수) }) — 계속 지켜보는 것
//   once(id, show, calm) — 한 번 띄우고 줄에서 빠지는 것 · wake() — 다시 살펴보기 · busy = 지금 다른 것이 떠 있나(화면이 정함)
(function () {
  'use strict';
  var ORDER = [
    'move',      // 이사 상자를 다 놓은 뒤 '자리를 바꿔 볼까요?'
    'end',       // 첫 소개 끝 카드(첫 산책 나가기 · 다음 산책 때)
    'sketch',    // 사진으로 그린 우리 개가 다 됐어요 · 못 그렸어요
    'came',      // 첫 산책 선물(걷는 모습) 도착
    'ask',       // 첫 산책 선물 받을까요?
    'photo',     // 사진으로 데려올까요?
    'install',   // 홈 화면에 둘까요?
    'news',      // 새로 생긴 것 띠
    'xmas'       // 크리스마스 방 — 늘 맨 마지막
  ];
  var CALM = 1500, STEP = 300, items = [], timer = 0, since = 0, idle = 0;
  var Q = window.WalsonQueue = {
    ORDER: ORDER,
    busy: function () { return false; },
    add: function (o) { items = items.filter(function (x) { return x.id !== o.id; }); items.push(o); items.sort(function (a, b) { return rank(a) - rank(b); }); Q.wake(); },
    once: function (id, show, calm) { Q.add({ id: id, calm: calm, one: true, want: function () { return true; }, show: show }); },
    waiting: function () { return items.filter(want).map(function (x) { return x.id; }); },
    wake: function () { idle = 0; if (!timer) { since = 0; timer = setTimeout(tick, STEP); } }
  };
  function rank(o) { var k = ORDER.indexOf(o.id); return k < 0 ? ORDER.length - 1.5 : k; }   // 적지 않은 이름은 크리스마스 바로 앞
  function want(o) { try { return !!o.want(); } catch (e) { return false; } }
  function tick() {
    timer = 0;
    var on = true, now = Date.now(); try { on = document.hidden || Q.busy(); } catch (e) { on = false; }
    if (on) since = 0; else if (!since) since = now;
    if (!on) {
      var o = items.filter(want)[0];
      if (!o) { if (++idle > 30) return; }   // 띄울 게 없으면 9초쯤 보다가 쉼 — wake()로 다시
      else {
        idle = 0;
        var c = typeof o.calm === 'function' ? o.calm() : o.calm || CALM;
        if (now - since >= c) {   // 앞 차례가 기다리는 동안 뒤 차례는 못 끼어든다
          if (o.one) items = items.filter(function (x) { return x !== o; });
          since = 0;
          if (window.WalsonHand) WalsonHand.hide();   // 손가락 안내 위에 겹치지 않게
          try { o.show(); } catch (e) { items = items.filter(function (x) { return x !== o; }); setTimeout(function () { throw e; }, 0); }
        }
      }
    }
    timer = setTimeout(tick, STEP);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) Q.wake(); });
})();
