// 카톡 안 브라우저 → 크롬·사파리로 넘기기(2026-11-15). 전역 window.WalsonInApp. track.js보다 먼저 불러야 한다.
// 왜: 카톡 안에서 열린 왈슨과 크롬·사파리(그리고 홈 화면 앱)는 기록 저장 공간이 따로다.
//     카톡에서 한참 쓰다 설치하면 기록이 안 넘어가고, 통계에도 같은 사람이 기기 두 대로 잡힌다.
// 1) 카톡에서 처음 열었고 이 창에 기록이 없으면 → 바로 바깥 브라우저로 연다(카톡 공식 주소 kakaotalk://web/openExternal).
//    잃을 기록이 없을 때만 자동이다. 이 창에서는 통계도 보내지 않는다(넘어간 쪽에서 한 번만 센다).
// 2) 이미 기록이 있으면 자동으로 넘기지 않는다 → [오늘]·[프로필]의 "크롬으로 옮기기" 버튼(backup.js moveLink)으로.
// 3) 옮기기 주소(#walson-move=…)로 열린 쪽은 통계를 잠시 멈춘다 — 기기 번호를 넘겨받은 뒤에 센다(index.html).
// 네이버·인스타 등 다른 앱은 바깥 브라우저로 여는 공식 방법이 없어 안내 문구만 보인다.
// 2026-11-24 도감(dex.html)도 부른다 — 앱이 없는 견주가 카톡 "코드 스캔"으로 카드 QR을 찍으면 카톡 창에서 열려,
// 강아지를 넣은 뒤 워킹패스를 만들러 가는 순간 바깥 브라우저로 넘어가며 방금 넣은 강아지가 안 보였다. 이제 찍자마자(#d= 그대로) 넘긴다.
// (같은 날 밤부터 새 친구 QR은 링크가 아니라 카톡 코드 스캔으로는 안 열린다 — 카카오톡 대화방에서 "카드 주소" 링크를 열 때를 위해 그대로 둔다)
(function () {
  var here = location.href;   // 12/24 처음 열린 주소 — account.js가 ?invite=를 주소에서 걷어 낸 뒤에도 [다시 열기]가 초대를 들고 가게
  var ua = navigator.userAgent || '';
  var kakao = /KAKAOTALK/i.test(ua);
  var name = kakao ? '카톡' : /NAVER\(inapp/i.test(ua) ? '네이버 앱' : /Instagram/i.test(ua) ? '인스타그램' :
    /FBAN|FBAV/i.test(ua) ? '페이스북' : /Line\//i.test(ua) ? '라인' : '';
  var ios = /iPhone|iPad|iPod/i.test(ua);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function hasRecords() {
    try {
      if (get('petwalk_sample_mode') === '1') return /cardNo|"date"/.test(get('petwalk_sample_backup') || '');
      var S = window.WalsonStore;   // store.js — 이 파일보다 먼저 불러야 한다
      var p = S.profile() || {};
      var w = S.walks();
      return !!(p.cardNo || p.name) || w.length > 0 || !!S.get(S.KEYS.visits) || !!S.activeWalk() || !!S.activeRoute() ||
        S.dex().length > 0;   // 11/24 도감에 넣은 강아지도 잃으면 안 되는 기록
    } catch (e) { return true; }   // 모르면 넘기지 않는다
  }
  function openExternal(url) {
    var target = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url || location.href);
    if (typeof window.WALSON_TEST_OPEN === 'function') return window.WALSON_TEST_OPEN(target);   // 자동 시험용(실제 카톡에선 없음)
    location.href = target;
  }
  var receiving = location.hash.indexOf('#walson-move=') === 0;
  if (receiving) window.WALSON_TRACK_SKIP = true;

  var escaped = false;
  var tried = false;
  try { tried = sessionStorage.getItem('walson_inapp_tried') === '1'; } catch (e) { tried = false; }
  var adminPage = /simulate|spot-editor|checkin-qr|poster/.test(location.pathname);
  if (kakao && !receiving && !tried && !adminPage && !get('petwalk_admin_token') && !hasRecords()) {
    try { sessionStorage.setItem('walson_inapp_tried', '1'); } catch (e) { /* 무시 */ }
    escaped = true;
    window.WALSON_TRACK_SKIP = true;
    openExternal(here);
    // 카톡 창은 그대로 남으니, 무슨 일이 있었는지 알려 준다
    // 12/24 화면 오류(아이폰 카톡 · profile) — <head>에서 넘기면 아이폰은 남은 화면 읽기를 멈춰 body 없이 끝나기도 한다(안내도 없이 빈 화면).
    //   그럴 땐 body를 만들어 안내를 붙이고, [카톡에서 그냥 보기]는 화면을 새로 읽는다(한 번 넘긴 창이라 다시 넘기지 않음)
    var tried2 = function () { try { return sessionStorage.getItem('walson_inapp_tried') === '1'; } catch (e) { return false; } };   // 적어 두지 못했으면 새로 읽어도 또 넘어가서 그대로 둠
    var show = function () {
      var cut = !document.body;
      if (cut) document.documentElement.appendChild(document.createElement('body'));
      var d = document.createElement('div');
      d.id = 'inapp-escape';
      // 12/28 첫 만남 비평 — 카톡 링크로 온 사람의 진짜 첫 화면인데 무슨 앱인지 말이 없었다: 로고 + 한 줄 소개. 열렸는지는 알 수 없으니 '열었어요' 대신 '이어서 열어요'
      var br = ios ? '사파리' : '크롬', pill = 'display:block;width:100%;min-height:52px;padding:10px 16px;border-radius:14px;color:#2c2018;font-family:inherit;font-size:17px;font-weight:800;line-height:1.3;';
      d.style.cssText = 'position:fixed;inset:0;z-index:10000;background:#fbf3e3;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;' +
        'font-family:WalsonSans,-apple-system,"Malgun Gothic",sans-serif;color:#2c2018;text-align:center;word-break:keep-all;';
      d.innerHTML = '<div style="width:100%;max-width:340px;line-height:1.55;">' +
        '<img id="inapp-logo" src="icons/walson-logo.webp?v=2" alt="" width="150" height="122" style="display:block;margin:0 auto 10px;">' +
        '<div style="font-size:17px;font-weight:700;">강아지 산책 앱, 왈슨이에요</div>' +
        '<div style="font-size:24px;font-weight:900;margin:22px 0 6px;line-height:1.35;">' + br + '에서 이어서 열어요</div>' +
        '<div style="font-size:16px;color:#5b4a3a;">' + br + '에서 써야 산책 기록이 안전하게 남아요. ' + br + (ios ? '가' : '이') + ' 열렸으면 이 카톡 창은 닫아도 돼요.</div>' +
        '<button type="button" id="inapp-retry" style="' + pill + 'margin-top:22px;border:0;background:#f2b430;">안 열렸으면 다시 열기</button>' +
        '<button type="button" id="inapp-stay" style="' + pill + 'margin-top:10px;border:1px solid #c9b79a;background:#fffcf5;font-weight:700;">카톡에서 그냥 보기</button>' +
        '</div>';
      var logo = d.querySelector('#inapp-logo'); logo.onerror = function () { logo.remove(); };
      document.body.appendChild(d);
      document.getElementById('inapp-retry').addEventListener('click', function () { openExternal(here); });
      document.getElementById('inapp-stay').addEventListener('click', function () {
        if (cut && tried2()) { location.reload(); return; }
        d.parentNode.removeChild(d);
        window.WALSON_TRACK_SKIP = false;
        if (window.WalsonTrack) WalsonTrack.send('page_view');   // 카톡에 남기로 했으니 여기서부터 센다
      });
    };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }

  window.WalsonInApp = { name: name, kakao: kakao, ios: ios, escaped: escaped, receiving: receiving, openExternal: openExternal, hasRecords: hasRecords };
})();
