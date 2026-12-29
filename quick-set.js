// 설정 판 — [동네]·[산책] 지도와 [기록] 머리의 톱니가 같이 쓴다(2026-11-23).
// 가르시아 "테마 변경을 좀 쉽게… 프로필 변경에선 너무 찾기 힘들어… 지도에 설정 버튼 달아봐 거기서 하게 해" →
// "산책 지도에도 달아줘" + "모아줘"(지도 위에 따로 있던 [도트]·[이름] 버튼도 이 판으로 모음).
//
// 판에 있는 것
//   - 화면 색: 색 세트 다섯 + [내 색](11/30 — 바탕 · 포인트 · 글씨 세 가지를 직접). 프로필 "화면 색"과 같은 설정(이 기기에 저장).
//     견본은 세 칸 묶음(바탕 · 포인트 · 글씨), 고르는 칸은 theme-pick.js(프로필과 같이 씀 — 이 파일보다 먼저 불러온다), 색 값은 theme.js 한 곳.
//   - 지도 모양 [기본]·[도트]과 길·장소 이름 [끄기]·[켜기](도트 지도일 때만 — 기본 지도엔 이름이 원래 있다). 고른 것은 pixel-map.js가 기억하고 두 화면이 같이 쓴다.
//   - (app: true일 때 — 2026-11-23 탭 정리, 가르시아 "복잡한 거 다 접어 버리고 싶어") 앱 링크:
//     강아지 정보·프로필 · 기록 옮기기 · 홈 화면에 추가(둘 수 있을 때만, install.js) · 새 소식 받기(카톡 채널 — site-config.js에 주소가 있을 때만) ·
//     산책 유형 테스트 · 샘플 끄기(샘플을 보는 중에만) · 왈슨 소개·개인정보 안내,
//     그리고 접힌 '시연용' — 12/24부터 운영자 기기만(시연 모드(가짜 위치) + 화면마다 넘긴 demo 항목).
//     [오늘] 맨 아래 링크 줄과 [기록] 데모 기록 지우기를 여기로 모았다.
//     샘플(11/23 밤 가르시아 "sample 링크로 다 몰아서 버튼 하나만"): 켜기는 주소 sample/(→ index.html?sample=on)로만(12/23), 끄기는 index.html?sample=off.
//     시연 모드(11/23 밤 가르시아 "시연 모드도 옮겨" — 산책 중 메뉴에서 옮김): 켜기 = 가짜 위치로 바로 새 산책(walk.html?start=1&demo=1),
//     끄기 = 이 창의 시연 표시(demo-geo.js의 sessionStorage)를 지운다.
// 색은 모두 화면 색 변수라 블랙에서도 그대로 보인다(theme-black.css에 더할 것 없음).
// 겹침 순서: 판은 10001 — 시연 모드 "가짜 위치" 배지(demo-geo.js 9999)보다 위, 미션 도착 알림(mission-alert.js 12000)보다 아래.
//
// 쓰는 법(theme.js·theme-pick.js 다음에 불러온다. app 링크를 쓰면 site-config.js·install.js도 먼저):
//   var qs = WalsonQuickSet.attach(톱니 버튼, {
//     side: 'left' | 'below',      // 판을 버튼 왼쪽(오른쪽 버튼 줄)에 / 버튼 아래(위쪽 띠)에
//     map: { get(), set(v), labels(), setLabels(on) },   // 지도 모양·이름 — 없으면 지도 칸을 안 보인다. setLabels는 Promise를 돌려줘도 됨
//     onPalette(prev, next),       // 화면 색을 바꾼 뒤(벡터 지도 다시 칠하기 등)
//     more: { href, label },       // 판 맨 아래 다른 설정으로 가는 링크(예: 프로필) — 없으면 안 보임. app이면 쓰지 않는다
//     app: true,                   // 위 앱 링크·시연용 칸(산책 중 화면처럼 다른 화면으로 나가면 안 되는 곳엔 안 씀)
//     tab: '산책 탭', walk: true, slot, extra,   // 12/24 이 탭 설정 칸의 이름 · [산책] 전용 두 줄 · 그 칸에 넣을 요소 · [더 보기] 맨 아래 요소([아지트] 운영자)
//     demo: [{ label, onClick, id }],  // 시연용 칸에 더할 것(예: [기록] 데모 기록 지우기)
//     toggles: { title, items: [{ label, get(), set(on) }] }   // 켜기·끄기 줄 묶음(12/10 [동네] '지도에 더 보기' — 화장실·병원)
//     picks: [{ label, value(), open(), on }]   // 누르면 고르는 창을 여는 줄(12/22 [산책] '하루 목표') — 판은 닫힘. on = 값이 바뀌면 window에 오는 이벤트 이름
//     notes: [{ title, text, href }]   // 접힌 안내 칸(2026-11-27 — [아지트] "어디로 가나요"를 화면에서 빼고 여기로). href = 더 보기 링크
//   });
//   qs.close()  // 지도를 닫을 때 등
// 휴대폰 뒤로 가기로 열린 판만 닫기(12/28 동네 비평) — 브라우저의 '닫기 신호'(CloseWatcher, 안드로이드 크롬·삼성 인터넷)를 쓴다.
// 주소 기록(history)에 칸을 끼우지 않아 다른 화면의 뒤로 가기와 안 섞인다. 없는 브라우저(아이폰 등)는 예전 그대로.
// 쓰는 법: var b = WalsonBack(닫는 함수) … 다른 길로 닫았으면 b.done()
window.WalsonBack = function (close) {
  var w = null;
  try { if (window.CloseWatcher) { w = new CloseWatcher(); w.onclose = function () { w = null; close(); }; } } catch (e) { w = null; }
  return { done: function () { if (w) { w.onclose = null; w.destroy(); w = null; } } };
};
(function () {
  var CSS =
    '.quick-set{position:fixed;z-index:10001;width:min(296px,calc(100vw - 32px));padding:10px 12px 12px;background:var(--panel);color:var(--ink);overflow-y:auto;overscroll-behavior:contain;' +
      'border:1.5px solid var(--panel-border);border-radius:16px;box-shadow:0 8px 24px rgba(var(--shadow-rgb),0.22);font-family:WalsonSans,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;text-align:left;}' +
    '.quick-set:focus{outline:none;}.quick-set[hidden],.qs-back[hidden]{display:none;}.qs-back{position:fixed;inset:0;z-index:10000;}' +
    '.qs-head{display:flex;align-items:center;justify-content:space-between;margin:0 0 2px;}' +
    '.qs-head b{font-size:15px;font-weight:800;}' +
    '.qs-close{width:30px;height:30px;margin-right:-6px;border:none;border-radius:50%;background:transparent;color:var(--ink-soft);font:inherit;font-size:22px;line-height:1;cursor:pointer;}' +
    '.qs-label{margin:4px 0 7px;font-size:14px;font-weight:800;color:var(--ink);}' +
    '.qs-label small{font-size:13px;font-weight:700;color:var(--ink-soft);margin-left:4px;}' +
    '.qs-sec{margin-top:10px;padding-top:8px;border-top:1px dashed var(--panel-border);}' +
    '.qs-sec[hidden],.qs-row[hidden]{display:none;}' +
    '.qs-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;}' +
    '.qs-row>span{font-size:14px;font-weight:800;}' +
    /* 12/28 모양은 그대로, 눌리는 넓이만 44px */
    '.qs-close,.qs-seg button{position:relative;}.qs-close::after{content:"";position:absolute;inset:-7px;}.qs-seg button::after{content:"";position:absolute;inset:-7px 0;}' +
    '.qs-seg{display:inline-flex;gap:2px;padding:2px;border:1.5px solid var(--panel-border);border-radius:999px;}' +
    '.qs-seg button{font:inherit;font-size:13px;font-weight:800;min-width:48px;padding:7px 11px;border:none;border-radius:999px;background:transparent;color:var(--ink-soft);cursor:pointer;}' +
    '.qs-seg button[aria-pressed="true"]{background:var(--hl);color:var(--hl-ink);}' +
    '.qs-open{font:inherit;font-size:14px;font-weight:800;min-height:36px;padding:7px 13px;border:1.5px solid var(--panel-border);border-radius:999px;background:transparent;color:var(--ink);cursor:pointer;}' +
    '.qs-open::after{content:" ›";color:var(--ink-soft);}' +
    '.qs-more{display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding:9px 2px 0;border-top:1px dashed var(--panel-border);' +
      'font-size:14px;font-weight:800;color:var(--ink);text-decoration:none;}' +
    '.qs-more::after{content:"›";font-size:18px;line-height:1;color:var(--ink-soft);}' +
    // 앱 링크·시연용(app: true)
    '.qs-links{margin-top:10px;border-top:1px dashed var(--panel-border);}' +
    '.qs-links a{display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:0 2px;border-bottom:1px solid var(--panel-border);' +
      'font-size:14px;font-weight:800;color:var(--ink);text-decoration:none;}' +
    '.qs-links a[hidden]{display:none;}' +
    '.qs-links a::after{content:"›";font-size:18px;line-height:1;color:var(--ink-soft);}' +
    '.qs-foot{margin:8px 2px 0;font-size:13px;line-height:1.6;font-weight:700;color:var(--ink-soft);}' +
    '.qs-foot a{display:inline-block;white-space:nowrap;color:var(--ink-soft);padding:12px 4px;margin:-6px 0;}' +
    '.qs-tab{margin-top:4px;padding-top:8px;border-top:1px dashed var(--panel-border);}.qs-tab[hidden]{display:none;}.qs-tab>.qs-label+.qs-sec{margin-top:0;padding-top:0;border-top:0;}' +
    '.quick-set .qs-fold>summary{min-height:44px;display:flex;align-items:center;justify-content:space-between;list-style:none;font-size:14px;color:var(--ink);}.qs-fold>summary::-webkit-details-marker{display:none;}.qs-fold>summary::after{content:"▾";color:var(--ink-soft);}.qs-fold[open]>summary::after{content:"▴";}.qs-fold>.qs-links{margin-top:0;}' +
    '.qs-demo{margin-top:8px;}' +
    '.qs-demo>summary{cursor:pointer;font-size:13px;font-weight:800;color:var(--ink-soft);padding:4px 2px;}' +
    '.qs-dl{display:block;width:100%;margin-top:6px;padding:9px 10px;border:1px dashed var(--ink-soft);border-radius:999px;background:transparent;color:var(--ink-soft);' +
      'font:inherit;font-size:14px;font-weight:800;text-align:center;text-decoration:none;cursor:pointer;box-sizing:border-box;}' +
    '.qs-dl[hidden]{display:none;}' +
    '.qs-note{margin:5px 4px 0;font-size:13px;font-weight:700;color:var(--ink-soft);text-align:center;word-break:keep-all;}';
  var cssDone = false;
  function addCss() {
    if (cssDone) return; cssDone = true;
    var st = document.createElement('style'); st.id = 'walson-quick-set'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // [끄기][켜기] 같은 두 칸 고르기
  function seg(name, items, onPick) {
    var box = el('div', 'qs-seg'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', name);
    items.forEach(function (it) {
      var b = el('button', '', it[1]); b.type = 'button'; b.setAttribute('data-v', it[0]);
      b.addEventListener('click', function () { onPick(it[0]); });
      box.appendChild(b);
    });
    box.paint = function (v) {
      Array.prototype.forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === String(v) ? 'true' : 'false'); });
    };
    return box;
  }

  window.WalsonQuickSet = {
    attach: function (btn, opt) {
      opt = opt || {};
      var T = window.WalsonTheme, map = opt.map || null;
      var hasPal = !!(T && T.palettes && T.setPalette && window.WalsonThemePick);
      if (!btn || (!hasPal && !map)) { if (btn) btn.hidden = true; return { close: function () {} }; }
      addCss();
      var box = el('div', 'quick-set'); box.hidden = true;
      function addNotes() {   // 접힌 안내 칸(notes) — 화면에 늘 보이던 긴 안내를 옮겨 두는 곳
        (opt.notes || []).forEach(function (n) {
          if (!n || !n.title) return;
          var d = el('details', 'qs-demo'); d.appendChild(el('summary', '', n.title));
          var np = el('p', 'qs-note', n.text || ''); np.style.textAlign = 'left'; np.style.lineHeight = '1.6'; d.appendChild(np);
          if (n.href) { var a = el('a', 'qs-dl', '더 보기'); a.href = n.href; d.appendChild(a); }
          box.appendChild(d);
        });
      }
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '설정'); box.tabIndex = -1; if (opt.app) box.setAttribute('aria-modal', 'true');
      if (btn.id) { box.id = btn.id + '-panel'; btn.setAttribute('aria-controls', box.id); }
      btn.setAttribute('aria-expanded', 'false');
      var head = el('div', 'qs-head'); head.appendChild(el('b', '', '설정'));
      var x = el('button', 'qs-close', '×'); x.type = 'button'; x.setAttribute('aria-label', '설정 닫기'); head.appendChild(x);
      box.appendChild(head);
      // 12/24 가르시아 "같은 톱니로 만들어줘" — 세 탭([산책]·[동네]·[아지트])이 같은 판·같은 차례: 로그인 · 이 탭 설정(tab) · 우리 개 정보·화면 색·기록 옮기기·공지·문의 · 더 보기(접음).
      //   탭마다 다른 것은 '이 탭 설정' 한 칸뿐. app이 아니면(산책 중 지도) 예전처럼 화면 색 · 지도만
      if (opt.app && window.WalsonAccountRow) box.appendChild(WalsonAccountRow(btn));   // 로그인·로그아웃(account-row.js)
      var tabBox = box;
      if (opt.app) { tabBox = el('div', 'qs-tab'); if (opt.tab) tabBox.appendChild(el('p', 'qs-label', opt.tab)); box.appendChild(tabBox); }

      // 화면 색 — 색 세트마다 바탕 · 포인트 · 글씨 세 칸 묶음 + [내 색](theme-pick.js, 프로필과 같이). 누르면 바로 바뀌고 "✓ … 저장됐어요" 한 줄
      var picker = null;
      // 심플 비교판(12/14): 화면 색은 왈슨 모노 하나 — 고르는 칸·기록 속 낮 하늘 줄을 뺌
      var simple = false;
      try { simple = (window.WalsonSimple && WalsonSimple.on()) || sessionStorage.getItem('walson_simple') === '1'; } catch (e) { simple = false; }
      function addPalette() {
        if (hasPal && !simple) {
          var lab = el('p', 'qs-label', '화면 색'); lab.appendChild(el('small', '', '바탕 · 포인트 · 글씨'));
          box.appendChild(lab);
          var pbox = el('div', 'qs-pick'); box.appendChild(pbox);
          picker = WalsonThemePick.mount(pbox, { small: true, onChange: opt.onPalette });
          if (!picker) { lab.hidden = true; pbox.hidden = true; }
        }
      }
      if (!opt.app) addPalette();

      // 지도 모양·이름
      var styleSeg = null, labelSeg = null, labelRow = null;
      if (map) {
        var sec = el('div', 'qs-sec');
        var r1 = el('div', 'qs-row'); r1.appendChild(el('span', '', '지도 모양'));
        styleSeg = seg('지도 모양', [['basic', '기본'], ['pixel', '도트']], function (v) { map.set(v); paint(); });
        r1.appendChild(styleSeg); sec.appendChild(r1);
        labelRow = el('div', 'qs-row'); labelRow.appendChild(el('span', '', '길·장소 이름'));
        labelSeg = seg('길·장소 이름', [['false', '끄기'], ['true', '켜기']], function (v) {
          var p = map.setLabels(v === 'true');
          paint();
          if (p && p.then) p.then(paint, paint);   // 이름 데이터를 못 받으면 꺼진 모양으로 돌아온다
        });
        labelRow.appendChild(labelSeg); sec.appendChild(labelRow);
        tabBox.appendChild(sec);
      }

      if (opt.picks && opt.picks.length) {
        var psec = el('div', 'qs-sec');
        opt.picks.forEach(function (t) {
          var row = el('div', 'qs-row'), b = el('button', 'qs-open', t.value()); b.type = 'button';
          row.appendChild(el('span', '', t.label));
          b.addEventListener('click', function () { open(false); t.open(b); });
          if (t.on) window.addEventListener(t.on, function () { b.textContent = t.value(); });
          row.appendChild(b); psec.appendChild(row);
        });
        tabBox.appendChild(psec);
      }

      // 켜기·끄기 줄 묶음(12/10 — [동네] 지도에 더 보기: 화장실·병원, 기본 꺼짐)
      if (opt.toggles && opt.toggles.items && opt.toggles.items.length) {
        var tsec = el('div', 'qs-sec');
        if (opt.toggles.title) tsec.appendChild(el('p', 'qs-label', opt.toggles.title));
        opt.toggles.items.forEach(function (t) {
          var row = el('div', 'qs-row'); row.appendChild(el('span', '', t.label));
          var sg = seg(t.label, [['0', '끄기'], ['1', '켜기']], function (v) { nt.textContent = t.set(v === '1') || ''; sg.paint(v); }), nt = el('p', 'qs-note');   // set이 글을 돌려주면 그 줄 아래 한 줄(12/28 — '이 근처엔 아직 없어요')
          nt.setAttribute('role', 'status'); nt.style.margin = '0 4px'; nt.style.textAlign = 'right';
          sg.paint(t.get() ? '1' : '0');
          row.appendChild(sg); tsec.appendChild(row); tsec.appendChild(nt);
        });
        tabBox.appendChild(tsec);
      }

      if (opt.app) {
        // 기록 속 낮 하늘(12/02 가르시아 "이거를 설정에서 온오프하게") — 별 하나를 열 때 낮 산책의 뒤 하늘. 켜기 = 낮처럼 진짜 하늘색(기본, day-sky.js PAINT),
        // 끄기 = 밤하늘 위에 그날 색만 비치게. 이 휴대폰에만(walson_day_paint)
        if (opt.walk) {   // [산책] 탭 전용
        var DP = 'walson_day_paint', dpSec = el('div', 'qs-sec'), dpRow = el('div', 'qs-row');
        dpRow.appendChild(el('span', '', '기록 속 낮 하늘'));
        var dpSeg = seg('기록 속 낮 하늘', [['on', '낮처럼'], ['off', '밤하늘에']], function (v) { try { localStorage.setItem(DP, v); } catch (e) { /* 이번만 */ } dpSeg.paint(v); });
        var dpNow = 'on'; try { dpNow = localStorage.getItem(DP) === 'off' ? 'off' : 'on'; } catch (e) { dpNow = 'on'; }
        dpSeg.paint(dpNow);
        dpRow.appendChild(dpSeg); dpSec.appendChild(dpRow); if (!simple) tabBox.appendChild(dpSec);
        // 산책 중 화면(12/08 가르시아 "검정 어두운 톤 산책 모드를 선택 옵션으로") — 기본은 화면 색, 밤 화면은 고른 사람만(walk.html walson_walk_night)
        var WN = 'walson_walk_night', wnRow = el('div', 'qs-row');
        wnRow.appendChild(el('span', '', '산책 중 화면'));
        var wnSeg = seg('산책 중 화면', [['0', '화면 색'], ['1', '밤 화면']], function (v) { try { localStorage.setItem(WN, v); } catch (e) { /* 이번만 */ } wnSeg.paint(v); });
        var wnNow = '0'; try { wnNow = localStorage.getItem(WN) === '1' ? '1' : '0'; } catch (e) { wnNow = '0'; }
        wnSeg.paint(wnNow);
        wnRow.appendChild(wnSeg); dpSec.appendChild(wnRow);
        }
        if (opt.slot) tabBox.appendChild(opt.slot);
        if (!opt.tab) tabBox.hidden = true;
        // 공통 — 세 탭이 똑같다. 자주 쓰는 것만 줄로, 가끔 쓰는 것은 [더 보기]에 접음
        var links = el('div', 'qs-links'), more = el('details', 'qs-demo qs-fold'), mlinks = el('div', 'qs-links');
        var link = function (href, label, to) { var a = el('a', '', label); a.href = href; (to || links).appendChild(a); return a; };
        var com = el('div', 'qs-sec'); box.appendChild(com);
        var keep = box; box = com; addPalette(); box = keep;
        link('my-card.html#dog-edit', '우리 개 정보');   // 12/09 프로필 고치기는 [워킹패스] 아래로
        link('profile.html#backup', '기록 옮기기');
        var inst = link('#', '홈 화면에 추가'); inst.hidden = true;
        var I = window.WalsonInstall;
        if (I && I.whenReady) {
          I.whenReady(function () { inst.hidden = false; }, 15000);
          inst.addEventListener('click', function (e) { e.preventDefault(); open(false); I.open(); });
        }
        var ch = window.WALSON_CONFIG && WALSON_CONFIG.kakaoChannel;
        link('notice.html', '공지사항');   // 12/23 공지 게시판
        if (ch && window.WalsonCare) link('#', '문의하기').addEventListener('click', function (e) { e.preventDefault(); open(false); WalsonCare.contact(); });   // 12/23 care.js
        // 12/23 가르시아 "산책탭 샘플 둘러보기 첫화면 다시보기는 빼줘" — 두 줄 뺌. 켜는 길은 주소 sample/ 하나.
        // 샘플을 보는 중일 때만 끄는 줄이 보인다(탭 위 띠와 같은 곳으로)
        var sOn = false;
        try { sOn = localStorage.getItem('petwalk_sample_mode') === '1'; } catch (e) { sOn = false; }
        if (sOn) link('index.html?sample=off', '샘플 끄기 · 내 기록으로').id = 'qs-sample';
        box.appendChild(links);
        more.appendChild(el('summary', '', '더 보기'));
        link('location-guide.html', '정확한 위치 켜는 법', mlinks);   // 12/21 핀 자리가 엉뚱하게 찍힐 때
        if (ch) { var ca = link(ch, '새 소식 받기 · 카톡 채널', mlinks); ca.target = '_blank'; ca.rel = 'noopener'; }
        if (window.WalsonDrawer && WalsonDrawer.on()) link('walk-type.html', '산책 유형 테스트', mlinks);   // 12/09 서랍(drawer.html)
        link('about.html', '왈슨 소개', mlinks); link('news.html', '새로 생긴 것', mlinks); link('rewards.html', '보상 받는 법', mlinks);
        more.appendChild(mlinks); box.appendChild(more);
        btn.addEventListener('click', function () { more.open = false; });
        addNotes();
        var foot = el('p', 'qs-foot');
        foot.innerHTML = '<a href="privacy.html">개인정보 안내</a> · <a href="terms.html">이용약관</a>';   // 늘 보이게 — 접지 않는다
        box.appendChild(foot);
        // 시연용(접어 둠) — 공원에서 보여 주거나 시험할 때만 쓰는 것
        var demo = el('details', 'qs-demo'), sum = el('summary', '', '시연용');
        demo.appendChild(sum);
        // 시연 모드(가짜 위치) — demo-geo.js가 이 창(탭)에만 켜 둔다(창을 닫으면 꺼짐). 시연 산책은 통계·키링 조건에서 빠진다
        var DEMO_KEY = 'petwalk_demo_geo', DEMO_GO = 'walk.html?start=1&demo=1';
        var dOn = false;
        try { dOn = sessionStorage.getItem(DEMO_KEY) === '1'; } catch (e) { dOn = false; }
        var dm = el('a', 'qs-dl', ''); dm.id = 'qs-demo-geo';
        var dNote = el('p', 'qs-note', '');
        var paintDemo = function () {
          dm.textContent = dOn ? '시연 모드 끄기 · 진짜 위치로' : '시연 모드로 산책 · 가짜 위치';
          dm.href = dOn ? '#' : DEMO_GO;
          dNote.textContent = dOn ? '지금 이 창은 가짜 위치로 걸어요' : '누르면 가짜 위치로 바로 걸어요 · 창을 닫으면 꺼져요';
        };
        dm.addEventListener('click', function (e) {
          if (!dOn) return;   // 켜기는 링크 그대로(산책 화면이 켜고 바로 시작)
          e.preventDefault();
          try { sessionStorage.removeItem(DEMO_KEY); } catch (err) { /* 무시 */ }
          dOn = false; paintDemo();
          dNote.textContent = '껐어요 · 이제 진짜 위치로 걸어요';
        });
        paintDemo();
        demo.appendChild(dm); demo.appendChild(dNote);
        (opt.demo || []).forEach(function (d) {
          if (!d || !d.label) return;
          var b = el('button', 'qs-dl', d.label); b.type = 'button';
          if (d.id) b.id = d.id;
          b.addEventListener('click', function () { open(false); if (d.onClick) d.onClick(); });
          demo.appendChild(b);
        });
        // 12/24 가르시아 "두 줄 숨기기" — 운영자 기기(GitHub 토큰)에서만. 주소 ?demo=1도 demo-geo.js가 같은 조건으로 막는다
        var opDev = false; try { opDev = !!localStorage.getItem('petwalk_admin_token'); } catch (e) { opDev = false; }
        if (opDev) more.appendChild(demo);
        if (opt.extra) more.appendChild(opt.extra);   // [아지트] 운영자 칸
      } else if (opt.more && opt.more.href) {
        addNotes();
        var mo = el('a', 'qs-more', opt.more.label || '다른 설정'); mo.href = opt.more.href;
        box.appendChild(mo);
      }

      // 판 밖을 누르면 닫히기만 — 뒤의 방·지도가 같이 눌리지 않게 투명한 막(12/24)
      var back = null;
      if (opt.app) { back = el('div', 'qs-back'); back.hidden = true; back.addEventListener('click', function () { open(false); }); document.body.appendChild(back); }
      document.body.appendChild(box);
      function paint() {
        if (picker) picker.paint();
        if (map) {
          var st = map.get();
          styleSeg.paint(st);
          labelRow.hidden = st !== 'pixel';
          labelSeg.paint(String(!!map.labels()));
        }
      }
      // 판 자리 — 오른쪽 버튼 줄이면 버튼 왼쪽에, 위쪽 띠면 버튼 아래에. 화면 밖으로 안 나가게
      function place() {
        var r = btn.getBoundingClientRect(), W = document.documentElement.clientWidth || window.innerWidth, top;
        box.style.left = 'auto';
        if (opt.side === 'below') { top = Math.round(r.bottom + 8); box.style.right = Math.max(8, Math.round(W - r.right)) + 'px'; }
        else { top = Math.round(r.top); box.style.right = Math.max(8, Math.round(W - r.left + 10)) + 'px'; box.style.maxWidth = Math.max(200, Math.round(r.left - 18)) + 'px'; }   // 12/23 좁은 폰에서 왼쪽으로 넘치지 않게
        var over = 8 - box.getBoundingClientRect().left; if (over > 0) box.style.right = Math.max(8, parseFloat(box.style.right) - over) + 'px';   // 좁은 폰에서 왼쪽으로 넘치면 그만큼 오른쪽으로
        top = Math.max(8, top);
        box.style.top = top + 'px';
        box.style.maxHeight = Math.max(180, window.innerHeight - top - 12) + 'px';   // 낮은 화면에선 판 안에서 스크롤
      }
      var wb = null;   // 휴대폰 뒤로 가기(12/28)
      function open(on) {
        if (on && !wb && opt.app) wb = window.WalsonBack(function () { wb = null; open(false); });
        else if (!on && wb) { wb.done(); wb = null; }
        var home = !on && !box.hidden && (box.contains(document.activeElement) || document.activeElement === document.body);   // 닫으면(판 밖을 누르면 초점이 이미 body로 빠져 있음) 초점은 누른 버튼으로
        box.hidden = !on; if (back) back.hidden = !on;
        btn.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (home) btn.focus({ preventScroll: true });
        if (on) { if (picker) picker.quiet(); paint(); place(); box.focus({ preventScroll: true }); }   // 12/26 초점을 판 안으로 — 예전엔 뒤 화면에 남아 키보드·화면 읽기가 판을 건너뛰었다
      }
      btn.addEventListener('click', function () { open(box.hidden); });
      x.addEventListener('click', function () { open(false); btn.focus(); });
      // 판 밖(지도 등)을 누르면 닫는다
      document.addEventListener('pointerdown', function (e) {
        if (!box.hidden && e.target !== back && !box.contains(e.target) && !btn.contains(e.target)) open(false);
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); open(false); btn.focus(); } });
      if (opt.app) box.addEventListener('keydown', function (e) {   // 뒤를 가린 판이면 Tab은 판 안에서만 돈다(산책 중 지도는 뒤도 쓰니 그대로)
        if (e.key !== 'Tab') return;
        var f = Array.prototype.filter.call(box.querySelectorAll('a[href],button,input,select,textarea,summary'), function (n) { return !n.disabled && n.getClientRects().length; }), a = document.activeElement;
        if (!f.length) return;
        if (e.shiftKey && (a === box || a === f[0])) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      });
      window.addEventListener('resize', function () { if (!box.hidden) place(); });
      return { close: function () { open(false); }, open: function () { open(true); }, el: box };
    }
  };
})();
