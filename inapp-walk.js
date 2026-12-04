// 카톡 안 브라우저에서 산책을 시작하려는 순간 막고 크롬·사파리로 기록과 함께 넘기기(2026-12-04 가르시아 "그렇게 해봐" —
// 카톡 링크로 와서 써 보다가 설치는 못 하고, 며칠 뒤 산책하러 다시 카톡 링크로 들어온 사람 시나리오).
// 왜: 카톡 안에선 위치 허락을 다시 묻고, 카톡·인스타로 넘어가면 길 기록이 끊긴다. 홈 화면에도 둘 수 없다.
//   inapp.js는 기록이 없을 때만 저절로 넘기므로(잃을 기록이 있으면 안 넘김), 기록이 있는 사람은 여기서 한 번 더 권한다.
// 부르는 곳: go.html(산책 시작 화면) · walk.html?start=1(동네 미션에서 바로 오는 길). 산책이 이미 진행 중이면 막지 않는다.
// 넘기는 길은 backup.js moveLink(기록 담은 주소) → 받는 쪽 index.html이 합친다. 크롬에서 [산책 나가기]를 다시 누르면 된다.
(function () {
  var I = window.WalsonInApp, B = window.WalsonBackup, S = window.WalsonStore;
  if (!I || !I.name || I.receiving || I.escaped) return;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  if (get('petwalk_admin_token') || get('petwalk_sample_mode') === '1') return;
  try { if (sessionStorage.getItem('walson_inapp_walk_stay') === '1') return; } catch (e) { /* 그대로 */ }
  try { if (S && (S.activeWalk() || S.activeRoute())) return; } catch (e) { /* 그대로 */ }

  var browser = I.ios ? '사파리' : '크롬';
  function show() {
    var d = document.createElement('div');
    d.id = 'inapp-walk';
    d.style.cssText = 'position:fixed;inset:0;z-index:10000;background:var(--bg,#f7ede2);display:flex;align-items:center;justify-content:center;padding:24px;' +
      'font-family:Pretendard,-apple-system,"Malgun Gothic",sans-serif;color:var(--ink,#4a3f35);text-align:center;';
    var canMove = I.kakao && B;
    d.innerHTML = '<div style="max-width:340px;line-height:1.6;">' +
      '<div style="font-size:20px;font-weight:900;margin-bottom:8px;">' + (canMove ? browser + '에서 걸어요' : I.name + ' 안에서는 걷기 어려워요') + '</div>' +
      '<div style="font-size:16px;">' + (canMove ? I.name + ' 안에서는 길 기록이 자주 끊겨요. 쓰던 기록은 같이 가져가요.'
        : '오른쪽 위 메뉴 → <b>다른 브라우저로 열기</b>(' + browser + ')로 열어 주세요.') + '</div>' +
      (canMove ? '<button type="button" id="iw-move" style="margin-top:16px;width:100%;padding:14px;border:2px solid var(--line,#b8563a);border-radius:999px;background:var(--hl,#b8563a);color:var(--hl-ink,#fff);font:800 16px inherit;">' + browser + '로 옮기기</button>' : '') +
      '<div id="iw-msg" style="margin-top:8px;font-size:14px;font-weight:800;min-height:1.4em;"></div>' +
      '<button type="button" id="iw-stay" style="margin-top:4px;width:100%;padding:12px;border:1px solid var(--panel-border,#e6d6c1);border-radius:999px;background:var(--panel,#fff);color:var(--ink,#4a3f35);font:800 14px inherit;">그래도 여기서 걸을래요</button>' +
      '</div>';
    document.body.appendChild(d);
    var msg = d.querySelector('#iw-msg');
    var mv = d.querySelector('#iw-move');
    if (mv) mv.addEventListener('click', function () {
      msg.textContent = '기록 담는 중…';
      var base = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') + 'index.html';
      B.moveLink(base).then(function (r) {
        msg.textContent = browser + '에서 열려요. 거기서 [산책 나가기]를 눌러 주세요' + (r.photoDropped ? '(강아지 사진은 커서 빼고 옮겨요)' : '') + '.';
        I.openExternal(r.url);
      }).catch(function (e) { msg.textContent = e.message; });
    });
    d.querySelector('#iw-stay').addEventListener('click', function () {
      try { sessionStorage.setItem('walson_inapp_walk_stay', '1'); } catch (e) { /* 이번만 */ }
      d.parentNode.removeChild(d);
    });
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
