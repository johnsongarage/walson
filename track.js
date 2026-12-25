// 사용 통계(2026-11-15 가르시아 "그렇게 해") — 운영자의 구글 시트(Apps Script)로 익명 이벤트를 보낸다. 전역 window.WalsonTrack.
// 목적: 방문 → 주민증(등록) → 산책(활동) → 다시 옴(재사용)을 세고, 어느 홍보 통로가 통했는지 보기.
//
// 보내는 것: 무작위 기기 번호(이 휴대폰에서 만든 것, 이름·전화번호와 연결 안 됨), 시각, 이벤트 이름, 화면 이름,
//           유입 코드(?from=), 홈 화면 앱인지, 샘플 모드·운영자 기기 표시, 이벤트별 작은 값(아래 ALLOWED).
// 보내지 않는 것: 위치·좌표·경로, 발도장 장소 이름, 강아지 이름·사진, 견주 정보, 메모.
// (가게 체크인 QR을 직접 찍은 경우에만 그 가게의 스팟 번호를 보낸다 — GPS가 아니라 손님이 찍은 QR)
// 받는 곳: site-config.js의 trackUrl(운영자가 배포한 Apps Script). 비어 있으면 아무것도 보내지 않는다.
// 고지·거부 방식(2026-11-15 가르시아 결정): 처음부터 보내되, 개인정보 안내 화면에서 "보내지 않기"를 고른 사람과
//   브라우저의 "추적하지 마세요(GPC)" 신호를 켠 사람은 보내지 않는다. 동의는 나중에 가입 단계에서 한꺼번에 받는다.
//   (처음엔 동의제였으나 동의해도 사용자에게 이점이 없어 대부분 거부할 것이라 바꿈 — 개인정보 안내에 변경 이력)
(function () {
  var ID_KEY = 'walson_device';
  var CONSENT_KEY = 'walson_track_consent';   // 'no' = 보내지 않기를 고름, 'yes' = 보내기를 고름(GPC보다 우선), 없음 = 기본(보냄)
  var FIRST_FROM_KEY = 'walson_from_first';
  var LAST_FROM_KEY = 'walson_from_last';

  // 12/06 가르시아 "중요한 지표만" → "그렇게 진행해줘 log는 비우고 시작": 시트에 가는 것은 아래 일곱 가지뿐.
  //   open       열었음 — 기기당 하루 한 번(화면마다 세지 않음). kind new = 이 휴대폰 처음 · back = 전에 쓴 적 있음
  //   start_done 시작 마침 — 우리 개 이름·견종을 처음 받음(첫 별 화면·아지트 첫 만남·워킹패스 만들기 중 먼저), 기기당 한 번
  //   art        사진 그리기 — r: ok(그려짐)·full(한도에 막힘)·fail(그 밖 실패)·ask(사진 맡김)·motion(움직임 신청)·more(한 장 더 그리기 시험 — 12/20~12/22, 지금은 안 보냄)
  //   walk_done  산책 마침 — mode time·gps(잰 산책)·after(다녀와서 적음), 걸은 시간 5분 구간, 남긴 핀 수(pins — 타이머 산책, 12/15), 대표 강아지 크기(size — 12/15)
  //   share      공유 — what(무엇을)·how(save 저장·share 보냄)
  //   friend     친구 넣음 — first 1이면 처음 넣은 친구
  //   store_visit 가게 카운터 QR(제휴 가게 월간 숫자 — 찍은 가게 번호만)
  //   game       멍카페 한 판(12/10 가르시아 "통계 지표부터") — act start·end·quit · mode rush·reg · lv 단계 · ok 통과(end만)
  //   rooms      집 구경(12/26 객실 카드 1단계 — 2단계로 갈지 보려고) — act open 열어 봄 · room3 방 셋을 봄 · wish 찜 · visit 놀러 감. 화면을 연 동안 일마다 한 번, 방·소품 이름은 안 보냄
  // 예전 이름으로 부르는 곳(page_view·walk_complete·card_saved·share_click·dex_add …)은 translate가 위 이름으로 바꾸고, 그 밖의 것은 버린다.
  var ALLOWED = {
    open: ['kind'],
    start_done: ['how'],
    art: ['r'],
    walk_done: ['mode', 'min_bucket', 'pins', 'size'],   // pins = 산책 중 남긴 핀 수(응가·소변·친구·그냥 — 12/15, 자리는 안 보냄) · size = 대표 강아지 크기(12/15)
    share: ['what', 'how'],
    friend: ['first'],
    store_visit: ['shop'],
    game: ['act', 'mode', 'lv', 'ok'],
    rooms: ['act']
  };
  var OPEN_DAY = 'walson_open_day', START_KEY = 'walson_start_sent', hadDevice = false;
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function translate(event, props) {
    props = props || {};
    if (event === 'page_view' || event === 'open') {
      if (get(OPEN_DAY) === today()) return null;
      return ['open', { kind: hadDevice || get(OPEN_DAY) ? 'back' : 'new' }, function () { set(OPEN_DAY, today()); }];
    }
    if (event === 'first_star' && props.act !== 'named') return null;
    if (event === 'first_star' || event === 'card_made' || event === 'start_done') {
      if (get(START_KEY)) return null;
      return ['start_done', { how: event === 'card_made' ? 'card' : event === 'first_star' ? 'first_star' : (props.how || 'azit') }, function () { set(START_KEY, '1'); }];
    }
    // 12/15 가르시아 "크기 통계 지금 넣어줘" — 크기별 보통 산책 시간을 나중에 보여 주려고 대표 강아지 크기(small·medium·large, 모르면 none)만 붙인다.
    //   같이 사는 아이와 함께 간 산책도 대표 강아지 크기 하나. 이름·견종은 보내지 않는다
    if (event === 'walk_complete') { var w2 = {}; for (var k in props) w2[k] = props[k]; w2.size = dogSize(); return ['walk_done', w2]; }
    if (event === 'card_saved') return ['share', { what: props.what, how: props.how || 'save' }];
    if (event === 'share_click') return ['share', { what: props.what, how: 'share' }];
    if (event === 'azit_meme') return props.act === 'save' || props.act === 'share' ? ['share', { what: 'meme', how: props.act }] : null;
    if (event === 'dex_add') return ['friend', { first: props.first }];
    return ALLOWED[event] ? [event, props] : null;
  }

  function dogSize() {
    var S = { small: 1, medium: 1, large: 1 }, v = null;
    try { v = (window.WalsonStore && WalsonStore.profile && (WalsonStore.profile() || {}).size) || null; } catch (e) { /* 아래로 */ }
    if (!S[v]) v = get('petwalk_dog_size');
    return S[v] ? v : 'none';
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장 못 해도 진행 */ } }
  hadDevice = !!get(ID_KEY);   // 이 휴대폰에 예전 번호가 있으면 '전에 쓴 적 있음'(log를 비운 뒤에도 기존 사용자를 새 기기로 세지 않게)

  function deviceId() {
    var id = get(ID_KEY);
    if (!id) {
      var rnd = (window.crypto && crypto.getRandomValues) ? Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(8)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('')
        : Math.random().toString(16).slice(2, 18);
      id = 'w' + rnd;
      set(ID_KEY, id);
    }
    return id;
  }

  // 유입 코드: ?from=poster 또는 ?utm_source=instagram. 처음 온 경로는 따로 기억한다.
  (function readFrom() {
    var m = location.search.match(/[?&](?:from|utm_source)=([^&#]+)/);
    if (!m) return;
    var code = decodeURIComponent(m[1]).replace(/[^0-9A-Za-z_\-가-힣]/g, '').slice(0, 30);
    if (!code) return;
    if (!get(FIRST_FROM_KEY)) set(FIRST_FROM_KEY, code);
    set(LAST_FROM_KEY, code);
  })();

  function consent() { return get(CONSENT_KEY); }
  function gpc() { return navigator.globalPrivacyControl === true; }
  function isOff() { var c = consent(); return c === 'no' || (c !== 'yes' && gpc()); }
  function endpoint() { return (window.WALSON_CONFIG && WALSON_CONFIG.trackUrl) || ''; }
  function pageName() {
    var p = location.pathname.split('/').pop() || 'index.html';
    return p.replace(/\.html$/, '') || 'index';
  }
  function standalone() {
    return !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone);
  }

  // 내 컴퓨터에서 띄워 본 화면(localhost·파일로 열기)은 보내지 않는다 — 개발 중 클릭이 시트에 섞이지 않게
  function isLocal() {
    var h = location.hostname;
    return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '';
  }

  function send(event, props) {
    var url = endpoint();
    // 카톡 창에서 바깥 브라우저로 넘기는 중이거나(inapp.js) 옮기기 주소로 막 열린 경우엔 보내지 않는다 — 한 사람이 두 기기로 세어지지 않게
    if (!url || isOff() || isLocal() || window.WALSON_TRACK_SKIP) return;
    var tr = translate(event, props);
    if (!tr) return;
    event = tr[0]; props = tr[1];
    if (tr[2]) tr[2]();   // 하루 한 번·한 번만 표시는 실제로 보낼 때만
    var extra = {};
    (ALLOWED[event] || []).forEach(function (k) {
      if (props && props[k] != null) extra[k] = String(props[k]).slice(0, 20);
    });
    var body = JSON.stringify({
      d: deviceId(), t: new Date().toISOString(), e: event, p: pageName(),
      f: get(LAST_FROM_KEY) || '', ff: get(FIRST_FROM_KEY) || '',
      app: standalone() ? 1 : 0,
      s: get('petwalk_sample_mode') === '1' ? 1 : 0,     // 샘플 모드 — 대시보드에서 뺀다
      a: get('petwalk_admin_token') ? 1 : 0,             // 운영자 기기 — 대시보드에서 뺀다(토큰 값은 보내지 않음)
      x: extra
    });
    deliver(url, body);
  }
  function deliver(url, body) {
    // text/plain으로 보내야 Apps Script가 추가 확인(preflight) 없이 받는다. 응답은 기다리지 않는다.
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) { /* 아래로 */ }
    try { fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: body }); } catch (e) { /* 통계는 실패해도 앱은 그대로 */ }
  }

  // 걸은 분을 구간으로만(정확한 값 대신) — 12/15 가르시아 "5분 단위로 바꿔줘": 크기별 보통 산책 시간을 내려고 5분 칸('0-5' '5-10' … '115-120'), 두 시간 넘으면 '120+'.
  //   12/15 전 기록은 예전 칸('<10' '10-30' '30-60' '60+')이라 시트에서 섞어 셈하지 않는다
  function minBucket(min) {
    min = Math.max(0, Math.floor(Number(min) || 0));
    if (min >= 120) return '120+';
    var a = Math.floor(min / 5) * 5; return a + '-' + (a + 5);
  }

  function setConsent(v) { set(CONSENT_KEY, v); }
  // 예전 동의제 때 모아 두던 것은 버린다
  try { sessionStorage.removeItem('walson_track_queue'); } catch (e) { /* 무시 */ }

  window.WalsonTrack = {
    send: send, minBucket: minBucket,
    consent: consent, isOff: isOff, gpc: gpc,
    setConsent: setConsent,
    enabled: function () { return !!endpoint(); }
  };

  // 미리 열어 둔 화면(탭 막대를 누르는 순간 — tabbar.js)은 실제로 보일 때 센다
  if (document.prerendering) document.addEventListener('prerenderingchange', function () { send('page_view'); }, { once: true });
  else send('page_view');
})();
