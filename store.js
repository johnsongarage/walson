// 이 휴대폰 저장소 한 곳(2026-11-17 리팩토링 — 예약 작업 "서버·네이티브 대비", PLATFORM_PLAN.md). 전역 window.WalsonStore.
// - 키 이름과 저장 형식(JSON)은 예전 그대로다. 예전 기록이 그대로 읽혀야 하니 형식을 바꾸지 말 것.
// - 화면·스크립트는 localStorage를 직접 만지지 말고 여기를 거친다. 핵심 기록(산책·진행 중 산책·주민증·방문·핀·도감)부터 옮겼다.
//   아직 직접 만지는 곳은 PLATFORM_PLAN.md 7절에 적어 둔다.
// - 나중에 서버(로그인 뒤 백업)나 네이티브(Capacitor Preferences 등)로 갈 때 이 파일만 바꾸면 되게 한다.
// - 사진은 IndexedDB에 따로 있다: walk-photos.js → window.WalkPhotos(데이터베이스 'petwalk-photos', 저장소 'photos').
// 12/22 5분 체험(trial-sian.html)이 이 휴대폰 기록을 통째로 보관(walson_trial_backup)해 두고 예시 기록으로 바꿔 쓴다 —
// 체험 창(같은 탭 sessionStorage walson_trial_on) 밖에서 앱을 열었는데 보관본이 남아 있으면 = 체험 중 창을 닫은 것 → 원래 기록으로 되돌림
(function () {
  try {
    var b = localStorage.getItem('walson_trial_backup');
    if (!b || sessionStorage.getItem('walson_trial_on') === '1' || /trial-sian\.html$/.test(location.pathname)) return;
    var snap = JSON.parse(b), keep = {};
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^walson_trial(?!_backup)/.test(k)) keep[k] = localStorage.getItem(k); }
    localStorage.clear();
    Object.keys(snap).forEach(function (k) { localStorage.setItem(k, snap[k]); });
    Object.keys(keep).forEach(function (k) { localStorage.setItem(k, keep[k]); });
  } catch (e) { /* 못 되돌리면 보관본은 그대로 — 체험 화면을 다시 열면 되돌림 */ }
})();
(function () {
  // ── 키 목록(무엇·위치에서 나온 정보인지). '위치'는 좌표·경로·장소+시각이 들어 있다는 뜻 ──
  var K = {
    // 핵심 기록
    walks: 'petwalk_walks',               // [산책 기록] date·distanceKm·durationMin·route·stampRoute·rewardEligible·gapMin·startedAt·endedAt·mode·noRoute·logged·loggedAt·feel·sniff·poop·photoKey·poopToon·demo — 위치(경로)
    activeRoute: 'petwalk_active_route',  // 길 기록 중인 산책 {v:1,startedAt,samples:[[lat,lng,t,s]],liveKm,visited,gapMs,savedAt} — 위치(원래 궤적, 가장 민감)
    activeWalk: 'petwalk_active_walk',    // 시간만 재는 중인 산책 {startedAt}
    lastWalk: 'petwalk_last_walk',        // 마지막 산책 요약 {distanceKm,totalDistanceKm,durationMin} — 지금 읽는 곳 없음
    profile: 'petwalk_profile',           // 주민증 {name,size,signal,photo,cardNo,cardIssued,tag, photoOrig·photoFrame(프로필 사진 원본·맞춤 2026-11-18)}
    rewardCard: 'petwalk_reward_card',    // 주민증 특기·특이 사항 {skill,passive}
    keyring: 'petwalk_keyring',           // 키링 받음 {givenAt}
    visits: 'petwalk_visits',             // 가게 방문 도장 [{s:스팟번호,d:날짜}] — 위치(장소+날짜, QR로 찍음)
    pins: 'petwalk_pins',                 // 산책 중 메모 핀 [{id,lat,lng,memo}] — 위치
    dex: 'petwalk_dex',                   // 강아지 도감 [{i,n,s,g,c,first,last,days}]
    dexPending: 'petwalk_dex_pending',    // 받아 둔 카드(11/24) — 앱 안에서 찍고 아직 넣을지 고르지 않은 것 [{p,i,n,k,d}] — dex-card.js
    dexMe: 'petwalk_dex_me',              // 내 도감 번호(8글자)
    azit: 'petwalk_azit',                 // 산책 아지트 내 방(2026-11-23, azit-room.js) {dog,dogAuto,theme,acc,hidden,pos,seen,mood,moodDay,dogPhoto,photoDog(워킹패스 사진 도트 — 서버 백업엔 빼고)} — 위치 없음(방 안 칸 자리뿐)
    receipts: 'walson_receipts',          // 영수증 꾸미기 {영수증키:{note,custom,photo,pos,px,zoom,stickers}}
    walkType: 'petwalk_walk_type',        // 산책 유형 테스트 결과 {type,at}
    // 설정
    walkLocation: 'petwalk_walk_location',   // 산책에 위치를 쓸지 'on'|'off'
    dayGoal: 'petwalk_day_goal',             // 하루 산책 목표 분 | 'off'(목표 없이) — 없으면 크기에 맞춰(12/22, reward-rules.js)
    keepScreen: 'petwalk_keep_screen',       // 산책 중 화면 켜 두기 '1'(11/17부터 기본 켜짐이라 안 씀 — 아래 keepScreenOff)
    keepScreenOff: 'petwalk_keep_screen_off', // 산책 중 화면 켜 두기를 끈 사람 '1'(2026-11-17 가르시아 "앱을 켜고 산책하게" — 기본 켜짐) — 12/03 스위치를 빼서 안 읽음
    infraFilter: 'petwalk_infra_filter',     // 동네 지도 시설 거르기
    infraShown: 'petwalk_infra_shown',
    receiptFmt: 'walson_receipt_fmt',        // 'story'|'feed'
    toonName: 'petwalk_toon_name',           // 응가 캐릭터 이름(주민증이 없을 때)
    toonEyes: 'petwalk_toon_eyes',           // 응가 캐릭터 눈매
    dogSize: 'petwalk_dog_size',             // 예전 크기 값(샘플이 씀)
    // 한 번 보면 안 띄우는 안내·표시
    locationExplained: 'petwalk_location_explained',
    cameraExplained: 'petwalk_camera_explained',
    toonRecent: 'petwalk_toon_recent',
    importedAt: 'petwalk_imported_at',       // 기록을 불러온 날(키링 중복 막기)
    movedAt: 'petwalk_moved_at',
    // 샘플 보기
    sampleMode: 'petwalk_sample_mode',
    sampleBackup: 'petwalk_sample_backup',   // 샘플을 켜 둔 동안 진짜 기록 보관 — 위치(진짜 산책·핀 사본)
    sampleAutoDone: 'petwalk_sample_auto_done',
    // 통계(track.js)
    device: 'walson_device', trackConsent: 'walson_track_consent', fromFirst: 'walson_from_first', fromLast: 'walson_from_last',
    // 운영자·시험
    adminToken: 'petwalk_admin_token',       // 운영자 GitHub 토큰 — 내보내기·서버로 보내지 않는다
    spotDraft: 'petwalk_spot_draft',
    mockServer: 'petwalk_mock_server', mockDb: 'petwalk_mock_db',
    demoSpeed: 'petwalk_demo_speed', demoPath: 'petwalk_demo_path', demoStart: 'petwalk_demo_start'   // 시연 모드(시작점은 위치일 수 있음)
  };

  var lastError = null;   // 마지막 쓰기 실패의 브라우저 오류(알림에 덧붙이던 글을 그대로 보여 주려고)
  function ls() { try { return window.localStorage; } catch (e) { lastError = e; return null; } }
  // 글자 그대로 읽기·쓰기. 쓰기는 저장 공간이 꽉 찼거나 막혔으면 false(오류는 WalsonStore.lastError())
  function get(key) { var s = ls(); if (!s) return null; try { return s.getItem(key); } catch (e) { return null; } }
  function set(key, value) { var s = ls(); if (!s) return false; try { s.setItem(key, value); lastError = null; return true; } catch (e) { lastError = e; return false; } }
  function remove(key) { var s = ls(); if (!s) return; try { s.removeItem(key); } catch (e) { /* 지우지 못해도 그대로 */ } }
  // JSON. 없거나 깨졌거나 null이면 fallback
  function json(key, fallback) {
    var raw = get(key);
    if (raw == null) return fallback;
    try { var v = JSON.parse(raw); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function setJSON(key, value) { return set(key, JSON.stringify(value)); }
  function list(key) { var v = json(key, null); return Array.isArray(v) ? v : []; }
  // 12/31 가르시아 "살짝 버벅이는 현상 … 원인 분석" → "두 가지 고치기": 아지트를 여는 12초 동안 산책 기록(길 좌표까지 수백 kB)을 70번 넘게 통째로 다시 풀었다.
  //   walksSeen() = 읽기만 할 때 — 저장된 글자가 그대로면 지난번에 푼 목록을 그대로 준다(바뀌면 그때 다시 품).
  //   돌려받은 목록·산책은 고치지 말 것(다른 곳이 같은 것을 본다) — 고쳐서 저장할 거면 예전처럼 walks()
  var seenRaw = null, seenList = [];
  function walksSeen() {
    var raw = get(K.walks);
    if (raw !== seenRaw) { var v = null; try { v = raw == null ? null : JSON.parse(raw); } catch (e) { v = null; } seenRaw = raw; seenList = Array.isArray(v) ? v : []; }
    return seenList;
  }
  function object(key) { var v = json(key, null); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; }
  function flag(key) { return get(key) === '1'; }
  function setFlag(key, on) { if (on) return set(key, '1'); remove(key); return true; }

  // 산책 하나를 가리키는 열쇠(같은 산책을 다른 화면에서 찾을 때) — 끝난 시각 → 적은 시각 → 시작 시각 → 날짜
  // 거리를 보여 줘도 되는 산책이면 km, 아니면 0(12/08 가르시아 "2번으로 가자" — 시간이 뼈대, 거리는 덤):
  //  위치로 잰 산책이고(시간만 재기·다녀와서 적음·길 없음 빼고) 끊긴 시간(gapMin)이 산책 시간의 ROUTE_GAP_MAX 아래일 때만.
  //  화면을 끄고 걸은 산책은 길이 조각나 거리가 실제보다 짧으니 숨긴다. 거리 합계(누적·한 달)는 화면에서 뺐다
  var ROUTE_GAP_MAX = 0.2;
  function kmShown(w) {
    if (!w || w.mode === 'time' || w.noRoute || w.logged === 'after') return 0;
    var km = Number(w.distanceKm) || 0, min = Number(w.durationMin) || 0;
    if (km < 0.05 || !min) return 0;
    if (w.gapKm == null && (Number(w.gapMin) || 0) > ROUTE_GAP_MAX * min) return 0;   // 12/11부터 끊긴 사이도 거리에 넣어서(gapKm) 그 전 산책만 가림
    return km;
  }
  function walkId(w) { return w ? String(w.endedAt || w.loggedAt || w.startedAt || w.date || '') : ''; }

  window.WalsonStore = {
    KEYS: K,
    // 핀·자리가 어디 있는지 말하는 꼬리(12/25 가르시아 "핀 꽂을 때 '이 휴대폰에만' 안내 고쳐줘") — 핀·걸은 길 이어 보기(loc-sync.js)를 켠 사람은
    //   서버에도 있으니 '이 휴대폰에만'이 틀린 말이라 '나만 봐요'로. 안 켰으면 예전 그대로
    locShared: function () { var s = object('walson_loc_sync'); return !!(s && s.on); },
    locTail: function (tail) { return this.locShared() ? '나만 봐요' : '이 휴대폰에만' + (tail || ''); },
    lastError: function () { return lastError; },
    get: get, set: set, remove: remove, json: json, setJSON: setJSON, list: list, object: object, flag: flag, setFlag: setFlag,
    // 산책 기록
    walks: function () { return list(K.walks); },
    walksSeen: walksSeen,   // 읽기만(12/31) — 고치지 말 것
    saveWalks: function (arr) { return setJSON(K.walks, arr); },
    walkId: walkId,
    kmShown: kmShown, ROUTE_GAP_MAX: ROUTE_GAP_MAX,
    lastWalk: function () { return object(K.lastWalk); },
    saveLastWalk: function (o) { return setJSON(K.lastWalk, o); },
    // 진행 중 산책
    activeRoute: function () { return object(K.activeRoute); },
    saveActiveRoute: function (o) { return setJSON(K.activeRoute, o); },
    clearActiveRoute: function () { remove(K.activeRoute); },
    activeWalk: function () { return object(K.activeWalk); },
    saveActiveWalk: function (o) { return setJSON(K.activeWalk, o); },
    clearActiveWalk: function () { remove(K.activeWalk); },
    // 주민증
    profile: function () { return object(K.profile); },
    saveProfile: function (p) { return setJSON(K.profile, p); },
    rewardCard: function () { return object(K.rewardCard); },
    saveRewardCard: function (o) { return setJSON(K.rewardCard, o); },
    keyring: function () { return object(K.keyring); },
    saveKeyring: function (o) { return setJSON(K.keyring, o); },
    // 가게 방문·핀·도감
    visits: function () { return list(K.visits); },
    saveVisits: function (arr) { return setJSON(K.visits, arr); },
    pins: function () { return list(K.pins); },
    // 지운 핀·고친 핀을 표시해 둔다(12/24) — 다른 곳과 이어 볼 때(loc-sync.js) 지운 핀이 되살아나거나 고친 글이 옛것으로 돌아가지 않게. 표시엔 핀 번호만(좌표 없음)
    savePins: function (arr) {
      var was = {}, now = {};
      list(K.pins).forEach(function (p) { if (p && p.id) was[p.id] = p; });
      arr = (arr || []).map(function (p) {
        if (!p || !p.id) return p;
        now[p.id] = 1;
        return was[p.id] && JSON.stringify(was[p.id]) !== JSON.stringify(p) ? Object.assign({}, p, { edited: Date.now() }) : p;
      });
      var ok = setJSON(K.pins, arr), gone = Object.keys(was).filter(function (id) { return !now[id]; });
      if (ok && gone.length && get('petwalk_sample_mode') !== '1') setJSON('walson_pin_gone', list('walson_pin_gone').concat(gone).slice(-300));
      return ok;
    },
    dex: function () { return list(K.dex); },
    saveDex: function (arr) { return setJSON(K.dex, arr); },
    // 샘플 보기
    sampleOn: function () { return flag(K.sampleMode); }
  };
})();
