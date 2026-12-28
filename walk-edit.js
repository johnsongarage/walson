// 산책 기록 고치기 판(2026-12-02 가르시아 "walk-history.html을 없애고 별자리 화면에서 기록 보기로 합치고 싶다 · 편집 화면도 별자리 감성에 맞게" → "권하는 대로").
// 하늘 화면(sky.html) 별 하나 · 기록 보기 위에 아래에서 올라오는 남색 판. 예전 그날 창(walk-history.html)의 [기록 고치기]를 옮겨 온 것 —
// 답(충분했나요·응가·킁킁·하늘·있었던 일)·사진 더하기·빼기·별에 적을 한 줄·다녀와서 적은 산책의 걸은 시간, [별로 올리기](walk-stars.js rescue), [이 산책 지우기].
// 쓰는 법: WalsonWalkEdit.open(산책, { onDone: function (kind, date) {} }) — kind = 'saved' | 'deleted' | 'rescued'
// 산책 끝 모양(12/02 가르시아 "기록 고치기 화면이 산책 끝난 뒤 작성할 화면이야" → "하늘로 바로"): open(산책, { write: { title, sub, chips } }) —
//   제목·[저장하기], 위에 받은 것 칩·선물 도착(walk-gift.js), 응가에 답하면 응가 캐릭터·남의 응가 줄, 받아 둔 친구 카드 줄. [이 산책 지우기]는 없음
// 모두 이 휴대폰 안에서만(기록·사진·별 기억), 밖으로 보내지 않는다.
(function () {
  'use strict';
  // 12/15 어디서 걸었어요(가르시아 "산책 끝에 어디서 걸었어요 질문" — 선물 상자 공원 테마 w.where, azit-room.js walkThemes). 안 골라도 됨
  var WHERE = [['town', '동네'], ['park', '공원'], ['far', '그 밖']];
  var WX = [['clear', '맑음'], ['partly', '구름 조금'], ['cloudy', '흐림'], ['rain', '비'], ['snow', '눈']];
  var DID = [['new', '새 길로 갔어요'], ['friend', '친구를 만났어요'], ['run', '신나게 뛰었어요'], ['slow', '느긋하게 걸었어요'], ['rest', '쉬었다 왔어요'],
    ['carry', '안고 바람 쐤어요'], ['stroller', '개모차 탔어요']];   // 12/22 걷지 않은 외출(walk-end-3.js OUT) — 둘 중 하나만
  function didTog(did, v) {
    var i = did.indexOf(v); if (i >= 0) { did.splice(i, 1); return; }
    if (v === 'carry' || v === 'stroller') ['carry', 'stroller'].forEach(function (k) { var j = did.indexOf(k); if (j >= 0) did.splice(j, 1); });
    did.push(v);
  }
  // 12/16 가르시아 "9개로" — 톡톡 판은 칩 아홉: '느긋하게 걸었어요'·'쉬었다 왔어요'는 '짧게 다녀왔어요'와 겹쳐 뺌(이미 고른 기록이면 보임, 기록 고치기 판엔 그대로)
  var TOK_DID = ['new', 'friend', 'run'];
  var css = document.createElement('style');
  css.textContent =   // 12/28 산책 화면 비평 3번 — 남색 유리 판(낮 풍경이 비쳐 글씨 명암 2.4~4.2)을 산책 톤 오트밀 수첩으로(12/19 '기록 편집은 어디서 열든 산책 톤 수첩 하나')
    '.we{position:fixed;inset:0;z-index:4000;display:flex;align-items:flex-end;justify-content:center;background:rgba(44,32,24,.3)}' +
    '.we[hidden],.we [hidden]{display:none!important}' +
    '.we-sheet{width:100%;max-width:520px;max-height:90vh;overflow-y:auto;background:#f7efe2;color:#3a2a1c;border-radius:22px 22px 0 0;' +
    'border-top:1px solid #e0d2ba;padding:12px max(16px,env(safe-area-inset-left,0px)) calc(20px + env(safe-area-inset-bottom,0px));font-family:WalsonSans,system-ui,sans-serif;' +
    'transform:translateY(0);transition:transform .28s cubic-bezier(.2,.8,.2,1)}' +
    '.we.in .we-sheet{transform:translateY(100%)}' +
    '.we-grip{width:40px;height:4px;border-radius:2px;background:#d3c3a8;margin:0 auto 8px}' +
    '.we-head{display:flex;align-items:center;justify-content:space-between}' +
    '.we-head h3{margin:0;font-family:Hahmlet,WalsonSans,serif;font-size:19px;font-weight:800;color:#2c2018}' +
    '.we-x{width:44px;height:44px;margin-right:-8px;border:0;background:none;color:#5f4a36;cursor:pointer;display:grid;place-items:center}' +
    '.we-x svg{width:20px;height:20px}' +
    '.we-q{margin:16px 0 0}.we-q>b{display:block;font-size:15px;font-weight:800;margin-bottom:8px;color:#3a2a1c}' +
    '.we-q small{font-weight:600;color:#6b5540;margin-left:6px;font-size:14px}' +
    '.we-ch{display:flex;flex-wrap:wrap;gap:6px}' +
    '.we-ch button{min-height:42px;padding:8px 13px;border-radius:999px;border:1px solid #dccbaf;background:#fffaf0;color:#3a2a1c;font:inherit;font-size:15px;font-weight:700;cursor:pointer}' +
    '.we-tok{gap:7px}.we-tok button{min-height:46px;padding:9px 15px;font-size:16px}.we-tok button.lead{font-weight:800}' +
    '.we-tok button{display:inline-flex;align-items:center;gap:6px;padding-left:10px}.we-ti{width:24px;height:24px;object-fit:contain;flex:none;opacity:1;transition:opacity .15s,transform .15s}.we-tok button[aria-pressed="true"] .we-ti{opacity:1;transform:scale(1.12)}' +
    '.we-lead{font-size:14px;color:#6b5540;margin:16px 0 8px;font-weight:600}' +
    '.we-ch.sm{margin-top:8px}.we-ch.sm button{min-height:34px;padding:5px 11px;font-size:14px;font-weight:600}' +
    '.we-ch button[aria-pressed="true"]{background:#ffe09a;border-color:#c98f12;color:#2c2018}' +
    '.we-ph{display:flex;flex-wrap:wrap;gap:8px}' +
    '.we-ph figure{position:relative;margin:0;width:72px;height:72px;border-radius:12px;overflow:hidden;background:#fffaf0}' +
    '.we-ph img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.we-ph figure button{position:absolute;right:3px;top:3px;width:26px;height:26px;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:16px;line-height:1;cursor:pointer}' +
    '.we-ph label{width:72px;height:72px;border-radius:12px;border:1.5px dashed #a5834f;display:grid;place-items:center;font-size:28px;color:#7a5a1c;cursor:pointer}' +
    '.we input[type=text],.we input[type=number]{width:100%;min-height:46px;padding:11px 13px;border-radius:12px;border:1px solid #dccbaf;background:#fffaf0;color:#3a2a1c;font:inherit;font-size:16px;box-sizing:border-box}' +
    '.we input::placeholder{color:#7a6450}' +
    '.we input[type=number]{width:110px}' +
    '.we-more{display:block;min-height:44px;margin:12px 0 0;padding:12px 0;border:0;background:none;color:#7a5a1c;font:inherit;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.we #we-min+.lockq{margin-top:8px}' +
    '.we .lockq.bad{color:#a5341f;font-weight:700}' +
    '.we .lockq{font-size:14px;color:#6b5540;margin:0;word-break:keep-all}' +
    '.we-ph label.on{font-size:13px;font-weight:700;pointer-events:none}' +
    '.we-save{display:block;width:100%;height:54px;margin-top:20px;border:0;border-radius:16px;background:#f2b52f;color:#2c2018;font:inherit;font-size:17px;font-weight:800;cursor:pointer;' +
      'position:sticky;bottom:0;z-index:2;box-shadow:0 -10px 14px #f7efe2,0 18px 0 #f7efe2,0 50px 0 #f7efe2}' +   // 12/15 판이 길어도 [저장하기]는 늘 아래에 보이게(작은 폰에선 내려야 보였음)
    '.we-rescue{display:block;width:100%;min-height:48px;margin-top:12px;border:1px solid #d2aa5c;border-radius:14px;background:#fbe9bd;color:#2c2018;font:inherit;font-size:16px;font-weight:800;cursor:pointer}' +
    '.we-rescue,.we-links,.we-del,.we-confirm{position:relative;z-index:3}' +   // [저장하기] 아래를 가리는 바탕이 이 줄들은 안 덮게
    '.we-rescue:disabled{opacity:.55;cursor:default}' +
    '.we-del{display:block;margin:16px auto 0;padding:10px 14px;border:0;background:none;color:#6b5540;font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}' +
    '.we-confirm{margin-top:14px;padding:14px;border-radius:14px;background:#fffaf0;border:1px solid #dccbaf;font-size:15px;line-height:1.5;word-break:keep-all}' +
    '.we-confirm .row{display:flex;gap:8px;margin-top:10px}.we-confirm button{flex:1;height:44px;border-radius:12px;border:1px solid #dccbaf;background:none;color:#3a2a1c;font:inherit;font-weight:800;cursor:pointer}' +
    '.we-confirm button.go{background:#b4567a;border-color:transparent;color:#fff}' +
    '.we-top{margin-top:2px}.we-top p{margin:2px 0 0;font-size:15px;color:#6b5540}' +
    '.we-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.we-chips span{padding:6px 11px;border-radius:999px;background:#fbe9bd;border:1px solid #d2aa5c;color:#2c2018;font-size:14px;font-weight:700}' +
    '.we-gift:not([hidden]){display:block;margin-top:10px}' +
    '.we .wg-row{margin:0;background:#fffaf0;border:1px solid #d2aa5c;box-shadow:none;color:#2c2018;border-radius:14px}.we .wg-row .wg-ic{background:#ffd38a;color:#2b2140}' +
    '.we-links{margin-top:12px;display:flex;flex-direction:column;gap:8px}.we-links button{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;padding:10px 14px;border-radius:14px;border:1px solid #dccbaf;background:#fffaf0;color:#3a2a1c;font:inherit;font-size:15px;font-weight:700;text-align:left;cursor:pointer}' +
    '.we-links button::after{content:"›";font-size:20px;color:#7a5a1c}' +
    '.we button:focus-visible,.we input:focus-visible,.we label:focus-within{outline:2px solid #3a2a1c;outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.we-sheet{transition:none}}';
  document.head.appendChild(css);

  var box = null, ed = null, opts = {}, resume = null;
  // 누구랑 갔어요?(2026-12-03 가르시아 "여러 마리 — 대표견 말고 다른 견만 데리고 나간 경우") — 프로필에 같이 사는 아이가 있을 때만.
  // 기록엔 dogs: ['main' | 같이 사는 아이 id …], 칸이 없는 예전 기록은 대표 강아지. 산책 끝엔 지난번에 고른 아이들(없으면 모두)로 미리 골라 둔다
  var LAST_WITH = 'walson_with_last';
  function dogList() {
    var p = (window.WalsonStore && WalsonStore.profile && WalsonStore.profile()) || {};
    var others = Array.isArray(p.others) ? p.others.filter(function (o) { return o && o.id && o.name; }) : [];
    if (!others.length) return [];
    return [['main', p.name || '대표 강아지']].concat(others.map(function (o) { return [o.id, o.name]; }));
  }
  function startDogs(w, list) {
    var ids = list.map(function (d) { return d[0]; });
    if (Array.isArray(w.dogs) && w.dogs.length) return w.dogs.filter(function (x) { return ids.indexOf(x) >= 0; });
    if (!opts.write) return ['main'];
    try { var last = JSON.parse(localStorage.getItem(LAST_WITH)); if (Array.isArray(last)) { last = last.filter(function (x) { return ids.indexOf(x) >= 0; }); if (last.length) return last; } } catch (e) { /* 처음 */ }
    return ids;
  }
  // 적던 것 잠깐 두기(12/03 가르시아 "선물을 고르거나 응가 작성하고 뒤로 돌아오면 산책 작성하던 게 날아간다"):
  // 고를 때마다 이 탭(sessionStorage)에 적어 두고, 같은 산책 판을 다시 열면 그대로 채운다 — 저장·닫기·지우기 하면 지움.
  // 휴대폰이 사진 고르는 동안 화면을 새로 불러도 남는다. 밖으로 보내지 않는다.
  var DRAFT = 'walson_we_draft';
  function draftPut() {
    if (!ed) return;
    try { sessionStorage.setItem(DRAFT, JSON.stringify({ key: ed.key, a: ed.a, line: ed.line, min: ed.min, keys: ed.keys, added: ed.added, drop: ed.drop })); } catch (e) { /* 그대로 */ }
  }
  function draftGet(key) { try { var d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); return d && d.key === key ? d : null; } catch (e) { return null; } }
  function draftDrop() { try { sessionStorage.removeItem(DRAFT); } catch (e) { /* 그대로 */ } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chips(f, list, on) { return '<div class="we-ch" data-f="' + f + '">' + list.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + on(o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function keyOf(w) { return [w.date, w.startedAt || '', w.endedAt || '', w.loggedAt || '', w.durationMin].join('|'); }
  function rawIndex(raw) { for (var j = raw.length - 1; j >= 0; j--) if (raw[j] && keyOf(raw[j]) === ed.key) return j; return -1; }
  function $(id) { return document.getElementById(id); }
  function toast(t) { if (opts.toast) opts.toast(t); else alert(t); }

  function build() {
    box = document.createElement('div'); box.className = 'we'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'we-title');
    box.innerHTML = '<section class="we-sheet"><div class="we-grip" aria-hidden="true"></div>' +
      '<div class="we-head"><h3 id="we-title">기록 고치기</h3><button type="button" class="we-x" id="we-x" aria-label="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="we-top" id="we-top"></div><div id="we-body"></div>' +
      '<button type="button" class="we-save" id="we-save">저장</button>' +
      '<button type="button" class="we-rescue" id="we-rescue" hidden></button><div class="we-links" id="we-links"></div>' +
      '<button type="button" class="we-del" id="we-del">이 산책 지우기</button><div id="we-confirm"></div></section>';
    document.body.appendChild(box);
    $('we-x').addEventListener('click', function () { close(false); });
    box.addEventListener('click', function (e) {
      if (e.target === box) { close(false); return; }
      if (e.target.closest('#we-fixmin') && ed) { keepInputs(); ed.minOpen = true; paint(); var mi = $('we-min'); if (mi) { mi.scrollIntoView({ block: 'center' }); mi.focus(); } return; }
      if (e.target.closest('#we-more') && ed) {
        keepInputs(); ed.more = true;
        try { localStorage.setItem(MORE_KEY, '1'); } catch (er) { /* 이번만 펼침 */ }
        paint(); var ln = $('we-line'); if (ln) ln.scrollIntoView({ block: 'nearest' });
        return;
      }
      var b = e.target.closest('.we-ch button'); if (!b || !ed) return;
      keepInputs();
      var f = b.parentNode.getAttribute('data-f'), v = b.getAttribute('data-v'), a = ed.a;
      if (f === 'did') didTog(a.did, v);
      else if (f === 'dogs') { var j = a.dogs.indexOf(v); if (j >= 0) a.dogs.splice(j, 1); else a.dogs.push(v); }
      else if (f === 'sniff') a.sniff = String(a.sniff) === v ? 0 : +v;
      else if (f === 'tok') {
        if (v === 'poop') a.poop = a.poop === '1' ? '2' : a.poop === '2' ? undefined : '1';
        else if (v === 'nopoop') a.poop = a.poop === '0' ? undefined : '0';
        else if (v === 'full') { if (a.feel === 'enough' && Number(a.sniff) >= 4) { a.feel = undefined; a.sniff = 0; } else { a.feel = 'enough'; a.sniff = 5; } }
        else if (v === 'short') { if (a.feel === 'short') a.feel = undefined; else { a.feel = 'short'; a.sniff = 0; } }
        else if (v === 'park') a.where = a.where === 'park' ? undefined : 'park';
        else if (v === 'wx') { var ks = WX.map(function (x) { return x[0]; }), wi = ks.indexOf(a.weather); a.weather = wi < 0 ? ks[0] : wi === ks.length - 1 ? undefined : ks[wi + 1]; }
        else if (v.indexOf('did:') === 0) didTog(a.did, v.slice(4));
      }
      else if (f === 'mood') {   // 실컷 = enough·5 · 적당히 = enough·3 · 아쉬워요 = short(킁킁 안 적음) — 저장 값은 예전 그대로
        if (moodOf(a) === v) { a.feel = undefined; a.sniff = 0; }
        else if (v === 'short') { a.feel = 'short'; a.sniff = 0; }
        else { a.feel = 'enough'; a.sniff = v === 'full' ? 5 : 3; }
      }
      else a[f] = a[f] === v ? undefined : v;   // 같은 걸 또 누르면 비움
      paint(); draftPut();
    });
    $('we-save').addEventListener('click', function () { save(false); });
    $('we-del').addEventListener('click', askDelete);
    $('we-rescue').addEventListener('click', rescue);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ed) close(false); });
    box.addEventListener('input', function () { if (ed) { keepInputs(); draftPut(); } });   // 한 줄·걸은 시간 칠 때마다
    window.addEventListener('pagehide', function () { if (ed) { keepInputs(); draftPut(); } });
    // 다른 화면(응가 캐릭터·선물 → 아지트·친구 카드)에 갔다가 뒤로 돌아오면 휴대폰이 떠나기 전 화면을 그대로 꺼내는데(bfcache), 그땐 판이 닫혀 있었다 — 다시 연다
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted || !resume || ed) return;
      var r = resume, w = (WalsonStore.walks() || []).filter(function (x) { return keyOf(x) === r.key; })[0];
      resume = null; if (w) open(w, r.o);
    });
  }
  function keepInputs() { if ($('we-line')) ed.line = $('we-line').value; if ($('we-min')) ed.min = $('we-min').value; }
  // 12/22 가르시아 "5시간 걸었냐고 물어봐서 그렇다고 답했어 — 다시 수정할 수 있나" — 켜고 걸은 산책도 시간을 줄일 수 있게(처음 잰 분까지만, 거리는 그대로).
  //   처음 분은 w.origMin에 남겨 선물·백업이 같은 산책으로 알아봄
  var LONG_MIN = 180;   // 이보다 길면 산책 끝 판에서도 맨 위에 바로 펼침
  function minCap(w) { return w.logged === 'after' ? 600 : Math.max(1, Math.round(Number(w.origMin) || Number(w.durationMin) || 1)); }
  function minBox(w) {
    var after = w.logged === 'after', cap = minCap(w);
    return '<div class="we-q"><b>걸은 시간</b><input type="number" id="we-min" min="1" max="' + cap + '" inputmode="numeric" aria-label="걸은 시간(분)" value="' + esc(ed.min) + '"> 분' +
      (after ? '' : '<p class="lockq">잰 시간은 ' + cap + '분이에요. 실제로 더 짧았으면 줄여 주세요(늘릴 수는 없어요).</p>') + '</div>';
  }
  function paint() {
    var a = ed.a, w = ed.w, after = w.logged === 'after', P = window.WalkPhotos;
    var dl = dogList();
    var who = dl.length ? '<div class="we-q"><b>누구랑 갔어요?</b>' + chips('dogs', dl, function (v) { return a.dogs.indexOf(v) >= 0; }) + '</div>' : '';
    // 12/16 가르시아 "칩으로 하는 게 맞지" — 기록 고치기 판도 산책 끝과 같은 톡톡 칩(예전 질문 판 — 충분했나요·응가·킁킁 1~5·어디서·하늘·있었던 일 — 은 뺌, 저장 값은 그대로)
    paintLight(who, a, w, after, P);
  }
  // 산책 끝에 처음 적는 판은 가볍게(12/02 가르시아 "질문 공세가 쏟아지고 글씨가 너무 많아 피로" — 12/10 "응 맞춰서 배포해줘"):
  // 어땠어요(충분했나요 + 킁킁을 한 번에) · 응가 치웠나요 · 하늘 · 사진, [더 적기]를 누르면 있었던 일·한 줄
  var MOOD = [['short', '짧게'], ['ok', '적당히'], ['full', '실컷 킁킁']];
  var MORE_KEY = 'walson_note_more';
  function moodOf(a) {
    if (a.feel === 'short') return 'short';
    if (a.feel === 'enough') return Number(a.sniff) >= 4 ? 'full' : 'ok';
    return '';
  }
  function moreOn() {
    if (ed.more) return true;
    try { if (localStorage.getItem(MORE_KEY) === '1') return true; } catch (e) { /* 그냥 접어 둠 */ }
    return !!(ed.line && String(ed.line).trim());   // 12/15 있었던 일은 톡톡 판으로 나와서 한 줄만 봄
  }
  // 12/16 받은 카툰 아이콘(icons/ui — _dev/ui-icons-cut.py) — 톡톡 칩 글 왼쪽에 작게
  var TOK_ICON = { poop: 'poop', nopoop: 'nopoop', full: 'sniff', short: 'short', park: 'park', 'did:new': 'newroad', 'did:friend': 'friend', 'did:run': 'run', 'did:slow': 'slow', 'did:rest': 'rest' };
  var WX_ICON = { clear: 'sun', partly: 'suncloud', cloudy: 'cloudy', rain: 'rain', snow: 'snow' };
  function tokIcon(k, a) {
    var n = k === 'wx' ? (WX_ICON[a.weather] || 'suncloud') : TOK_ICON[k];
    return n ? '<img class="we-ti" src="icons/ui/' + n + '.webp?v=1" alt="" aria-hidden="true">' : '';
  }
  function paintLight(who, a, w, after, P) {
    // 12/15 톡톡 판(가르시아 "산책 후 입력 한 번에 개편" → 시안 walk-input-sian.html A → "이모지 없이 텍스트로") — 질문 없이 있었던 것만 누름.
    //   저장 값은 그대로: 응가 poop(누를 때마다 1번 → 2번 이상 → 끔) · 응가 안 함 poop 0 · 실컷 킁킁 feel enough·sniff 5 · 짧게 feel short ·
    //   공원 where park · 하늘 weather(누를 때마다 바뀜, 날씨 칸이 미리 고름) · 있었던 일 did. 안 누른 건 모름(문장 재료에서 빠짐)
    var more = !opts.write || moreOn(), wn = (WX.filter(function (x) { return x[0] === a.weather; })[0] || [0, ''])[1];
    var tk = [
      ['poop', a.poop === '2' ? '응가 2번 이상' : a.poop === '1' ? '응가 1번' : '응가 했어요', a.poop === '1' || a.poop === '2', 'lead'],
      ['nopoop', '응가 안 했어요', a.poop === '0'],
      ['full', '냄새 실컷 맡았어요', a.feel === 'enough' && Number(a.sniff) >= 4],
      ['short', '짧게 다녀왔어요', a.feel === 'short'],
      ['park', '공원에 갔어요', a.where === 'park'],
      ['wx', wn ? '하늘 ' + wn : '하늘은?', !!wn]
    ].concat(DID.filter(function (d) { return TOK_DID.indexOf(d[0]) >= 0 || (!opts.write && (d[0] === 'carry' || d[0] === 'stroller')) || a.did.indexOf(d[0]) >= 0; }).map(function (d) { return ['did:' + d[0], d[1], a.did.indexOf(d[0]) >= 0]; }));
    // 12/22 가르시아 "사진 맨 위로 올려 줘" — 맨 아래라 작은 폰에선 [저장하기]에 가려 안 보였음
    $('we-body').innerHTML =
      '<div class="we-q"><b>사진<small>' + ed.keys.length + '/' + (P ? P.MAX : 10) + '</small></b><div class="we-ph" id="we-ph"></div></div>' +
      (opts.write && !after && minCap(w) > LONG_MIN ? minBox(w) : '') + who +
      '<p class="we-lead">있었던 것만 톡</p><div class="we-ch we-tok" data-f="tok">' + tk.map(function (t) { return '<button type="button" data-v="' + t[0] + '" aria-pressed="' + t[2] + '"' + (t[3] ? ' class="' + t[3] + '"' : '') + '>' + tokIcon(t[0], a) + t[1] + '</button>'; }).join('') + '</div>' +
      (after || !opts.write || (ed.minOpen && minCap(w) <= LONG_MIN) ? minBox(w) : '') +
      (more ? '<div class="we-q"><b>별에 적을 한 줄</b><input type="text" id="we-line" maxlength="40" value="' + esc(ed.line) + '" placeholder="오늘 산책을 한 줄로"></div>'
        : '<button type="button" class="we-more" id="we-more">한 줄 적기</button>') +
      (opts.write && !after && !ed.minOpen && minCap(w) > 1 && minCap(w) <= LONG_MIN ? '<button type="button" class="we-more" id="we-fixmin">걸은 시간 줄이기 · ' + (Number(ed.min) || w.durationMin) + '분</button>' : '');
    photos(); afterPaint(w);
  }
  function afterPaint(w) {
    // 별로 올리기 — 다녀와서 적은 산책 중 그날 사진이 있는 것만, 한 달 몇 번(walk-stars.js)
    var S = window.WalsonStars, rb = $('we-rescue');
    if (S && S.rescueState) {
      var wp = Object.assign({}, w, { photoKeys: ed.keys.slice(), photoKey: ed.keys[0] });   // 이 판에서 막 넣은 사진도 셈(12/02 — 사진을 넣어도 버튼이 안 떴다)
      var st = S.rescueState(wp), max = S.rescueMax ? S.rescueMax() : 5, left = S.rescueLeft ? S.rescueLeft(String(w.date).slice(0, 7)) : 0;
      if (st === 'ok') { rb.hidden = false; rb.disabled = false; rb.textContent = '✦ 별로 올리기 (이번 달 ' + (max - left) + '/' + max + ')'; }
      else if (st === 'used' && w.logged === 'after' && wp.photoKey) { rb.hidden = false; rb.disabled = true; rb.textContent = '이번 달 별로 올리기는 다 썼어요 (' + max + '/' + max + ')'; }
      else rb.hidden = true;
    } else rb.hidden = true;
    links();
  }
  // 산책 끝 모양일 때 아래 줄 — 답을 먼저 저장하고 넘어간다(돌아오면 하늘 기록 판이 다시 열림)
  function links() {
    var el = $('we-links'), wr = opts.write; el.innerHTML = ''; if (!wr) return;
    var a = ed.a, t = ed.w.endedAt || ed.w.loggedAt || ed.w.startedAt || ed.w.date || '';
    function row(text, url) { var b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', function () { go(url); }); el.appendChild(b); }
    var drw = !!(window.WalsonDrawer && WalsonDrawer.on());   // 12/09 응가 캐릭터는 서랍(drawer.html) — 서랍 보기에서만
    if (drw && (a.poop === '1' || a.poop === '2')) row(ed.w.poopToon ? '응가 캐릭터 다시 만들기' : '응가 캐릭터로 가족에게 보내기', 'poop-toon.html?walk=' + encodeURIComponent(String(t)));
    if (drw && a.poop !== undefined) row('남의 응가도 치웠다면', 'poop-toon.html?mode=catch&walk=' + encodeURIComponent(String(t)));
    var pend = 0; try { pend = WalsonStore.list((WalsonStore.KEYS && WalsonStore.KEYS.dexPending) || 'petwalk_dex_pending').length; } catch (e) { /* 없음 */ }
    if (pend) row('받아 둔 친구 카드 ' + pend + '장 · 넣을지 고르기', 'dex.html?pending=1');
  }
  function leave() { if (!ed) return false; ed.going = true; resume = { key: ed.key, o: opts }; var k = save(true); if (k) resume.key = k; return k; }
  function go(url) { if (leave()) location.href = url; }   // 다른 화면으로 — 적던 답 저장, 닫힘 알림(onClose)은 안 부름, 뒤로 오면 다시 열림
  function top() {
    var el = $('we-top'), wr = opts.write; el.innerHTML = ''; if (!wr) return;
    if (wr.sub) { var p = document.createElement('p'); p.textContent = wr.sub; el.appendChild(p); }
    if (wr.chips && wr.chips.length) { var c = document.createElement('div'); c.className = 'we-chips'; wr.chips.forEach(function (t) { var sp = document.createElement('span'); sp.textContent = t; c.appendChild(sp); }); el.appendChild(c); }
    if (window.WalsonGift && !wr.noGift) {   // 12/22 가르시아 "선물 줄 빼기" — 산책 끝(walk-end-3.js)에선 적는 도중 선물로 안 빠지게, 여는 곳은 아지트 한 곳
      var g = document.createElement('div'); g.className = 'we-gift'; el.appendChild(g); WalsonGift.mount(g);
      // 선물이 왔으면 기록 판을 먼저 띄우고 그 위에 고르기 창(12/02 가르시아 "같은 톤 · 고르게") — [아지트에 놓기]로 떠나면 적던 답부터 저장
      WalsonGift.tone = '';   // 12/28 기록 판이 오트밀이 되어 선물 창도 밝은 톤
      WalsonGift.beforeGo = function () { leave(); return true; };
      // 12/15 저절로 띄우지 않음(가르시아 "1~6번 고쳐줘" — 답하는 중에 카드가 덮었다): 저장하면 하늘로 가기 전에 산책 끝 화면이 띄움, 지금 보고 싶으면 [선물 도착 ›]
    }
  }
  function photos() {
    var el = $('we-ph'), P = window.WalkPhotos; if (!el) return;
    el.innerHTML = '';
    ed.keys.forEach(function (k) {
      var f = document.createElement('figure'), im = document.createElement('img'), x = document.createElement('button');
      im.alt = ''; x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', '이 사진 빼기');
      if (P) P.get(k).then(function (b) { if (b) { var u = URL.createObjectURL(b); ed.urls.push(u); im.src = u; } }, function () {});
      x.addEventListener('click', function () { keepInputs(); ed.keys = ed.keys.filter(function (z) { return z !== k; }); if (ed.added.indexOf(k) < 0) ed.drop.push(k); paint(); draftPut(); });
      f.appendChild(im); f.appendChild(x); el.appendChild(f);
    });
    if (P && ed.keys.length < P.MAX) {
      var lb = document.createElement('label'), inp = document.createElement('input');
      lb.textContent = '+'; lb.setAttribute('aria-label', '사진 더하기'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.hidden = true;
      inp.addEventListener('change', function () {
        keepInputs();
        var E = ed;   // 12/22 사진을 줄이는 중에 [저장하기]를 누르면 사진이 빠지던 것 — 다 담은 뒤 이어서 저장(save의 busy)
        var files = Array.prototype.slice.call(inp.files || [], 0, P.MAX - ed.keys.length);
        if (!files.length) return;
        E.busy = true; lb.classList.add('on'); lb.firstChild.nodeValue = '담는 중';
        var done = function () { E.busy = false; if (ed !== E) return; if (E.want) { E.want = false; saveOn(); if (save() === false) paint(); } else paint(); };
        files.reduce(function (pr, file) { return pr.then(function () { return P.shrink(file, 1080).then(function (blob) { var k = P.newKey(); return P.put(k, blob).then(function () { if (ed !== E) { P.remove(k).catch(function () {}); return; } E.keys.push(k); E.added.push(k); draftPut(); }); }); }); }, Promise.resolve())
          .then(done, function () { if (ed === E) { E.want = false; saveOn(); toast('사진을 넣지 못했어요. 다른 사진으로 해 주세요.'); } done(); });
      });
      lb.appendChild(inp); el.appendChild(lb);
    }
  }
  function saveOn() { $('we-save').disabled = false; $('we-save').textContent = opts.write ? '저장하기' : '저장'; }
  function save(quiet) {
    if (!ed) return false; keepInputs();
    if (ed.busy && quiet !== true) { ed.want = true; $('we-save').disabled = true; $('we-save').textContent = '사진 담는 중…'; return false; }
    var raw = WalsonStore.walks(), j = rawIndex(raw), a = ed.a;
    if (j < 0) { toast('이 산책을 찾지 못했어요. 화면을 새로 열어 주세요.'); return false; }
    var t = raw[j], date = t.date;
    if (a.feel) t.feel = a.feel; else delete t.feel;
    if (a.poop !== undefined) t.poop = Number(a.poop); else delete t.poop;
    if (a.sniff) t.sniff = Number(a.sniff); else delete t.sniff;
    if (a.weather) t.weather = a.weather; else delete t.weather;
    if (a.where) t.where = a.where; else delete t.where;
    if (a.did.length) t.did = a.did.slice(); else delete t.did;
    if (dogList().length) {
      if (a.dogs.length) t.dogs = a.dogs.slice(); else delete t.dogs;   // 아무도 안 고르면 예전처럼 대표 강아지
      if (opts.write && a.dogs.length) try { localStorage.setItem(LAST_WITH, JSON.stringify(a.dogs)); } catch (e) { /* 다음에 다시 고름 */ }
    }
    var mn = Math.round(Number(ed.min)), cap = minCap(t), was = Math.round(Number(t.durationMin) || 0);
    if (mn !== was) {
      if (mn >= 1 && mn <= cap) { if (!t.origMin) t.origMin = was; t.durationMin = mn; }
      else if (quiet !== true) {
        var why = mn > cap ? '걸은 시간은 ' + cap + '분까지만 적을 수 있어요.' : '걸은 시간을 1분 이상으로 적어 주세요.', mi = $('we-min'), nt = mi && mi.parentNode.querySelector('.lockq');
        if (nt) { nt.textContent = why; nt.classList.add('bad'); } else toast(why);   // 칸 바로 밑에 — 알림은 판에 가려질 수 있음
        if (mi) { mi.scrollIntoView({ block: 'center' }); mi.focus(); } return false;
      }
    }
    if (window.WalkPhotos) WalkPhotos.setKeys(t, ed.keys);
    if (!opts.write) t.edited = Date.now();   // 산책 끝에 처음 적는 건 고친 게 아님
    if (window.WalsonMemory && WalsonMemory.setLine) WalsonMemory.setLine(t, ed.line);
    if (!WalsonStore.saveWalks(raw)) { toast('저장하지 못했어요. 저장 공간을 확인해 주세요.'); return false; }
    if (window.WalkPhotos) ed.drop.forEach(function (k) { WalkPhotos.remove(k).catch(function () {}); });
    draftDrop();
    var cb = opts.onDone, w2 = t; close(true);
    if (cb && quiet !== true) cb('saved', date, w2);
    return keyOf(t);
  }
  function rescue() {
    if (!ed) return;
    var S = window.WalsonStars, cb = opts.onDone, k = save(true);   // 고친 것 먼저 저장(판은 닫힘)
    var w = k ? (WalsonStore.walks() || []).filter(function (x) { return keyOf(x) === k; })[0] : null;
    if (!w || !S || !S.rescue(w)) { toast('별로 올리지 못했어요.'); return; }
    if (window.WalsonTrack) WalsonTrack.send('star_rescue');
    if (cb) cb('rescued', w.date, w);
  }
  function askDelete() {
    $('we-confirm').innerHTML = '<div class="we-confirm">이 산책을 지울까요? 이 산책의 별과 사진도 같이 사라져요. 받은 소품은 남아요.' +
      '<div class="row"><button type="button" id="we-no">그대로 두기</button><button type="button" class="go" id="we-yes">지우기</button></div></div>';
    $('we-no').addEventListener('click', function () { $('we-confirm').innerHTML = ''; });
    $('we-yes').addEventListener('click', del);
  }
  function wipe(raw, j) {   // 기록 하나 지우기 — 이 판과 산책 끝 화면(walk-end-3.js)이 같이 씀. 지운 기록을 돌려주고, 저장하지 못하면 null
    var gone = raw.splice(j, 1)[0];
    // 12/22 지운 산책 표시 — 같은 카카오 계정을 쓰는 다른 곳과 합칠 때 되살아나지 않게(열쇠는 backup.js ARRAY_MERGE petwalk_walks와 같은 글자)
    try { var gl = JSON.parse(localStorage.getItem('walson_walk_gone') || '[]') || []; gl.push([gone.date, gone.origMin || gone.durationMin, gone.distanceKm || 0, gone.loggedAt || gone.endedAt || gone.startedAt || gone.photoKey || ''].join('|')); localStorage.setItem('walson_walk_gone', JSON.stringify(gl.slice(-300))); } catch (e) { /* 표시만 못 남김 */ }
    if (!WalsonStore.saveWalks(raw)) return null;
    if (window.WalkPhotos) WalkPhotos.keysOf(gone).forEach(function (k) { WalkPhotos.remove(k).catch(function () {}); });
    return gone;
  }
  function removeWalk(w) {   // 12/28 산책 끝 화면의 [이 산책 지우기]
    var raw = WalsonStore.walks(), k = keyOf(w), j = -1;
    raw.forEach(function (x, i) { if (x && keyOf(x) === k) j = i; });
    return j >= 0 && !!wipe(raw, j);
  }
  function del() {
    if (!ed) return;
    var raw = WalsonStore.walks(), j = rawIndex(raw);
    if (j < 0) { toast('이 산책을 찾지 못했어요. 화면을 새로 열어 주세요.'); return; }
    var added = ed.added, gone = wipe(raw, j);
    if (!gone) { toast('지우지 못했어요. 저장 공간을 확인해 주세요.'); return; }
    if (window.WalkPhotos) added.forEach(function (k) { WalkPhotos.remove(k).catch(function () {}); });
    ed.added = []; draftDrop(); var cb = opts.onDone, date = gone.date; close(true);
    if (cb) cb('deleted', date, null);
  }
  function close(saved) {
    if (!ed) return;
    var P = window.WalkPhotos;
    if (!saved && P) ed.added.forEach(function (k) { P.remove(k).catch(function () {}); });   // 저장 안 하고 닫으면 새로 넣은 사진은 버림
    if (!saved) draftDrop();
    ed.urls.forEach(function (u) { URL.revokeObjectURL(u); });
    var going = ed.going;
    ed = null; box.hidden = true; $('we-confirm').innerHTML = '';
    if (opts.onClose && !going) opts.onClose();
  }
  function open(w, o) {
    if (!w) return;
    try { if (localStorage.getItem('petwalk_sample_mode') === '1') { (o && o.toast ? o.toast : alert)('샘플을 보는 중엔 고칠 수 없어요.'); return; } } catch (e) { /* 그대로 */ }
    if (!box) build();
    opts = o || {};
    var my = window.WalsonMemory && WalsonMemory.mine ? WalsonMemory.mine(w) : null;
    ed = { w: w, key: keyOf(w), keys: window.WalkPhotos ? WalkPhotos.keysOf(w).slice() : [], added: [], drop: [], urls: [], line: my && my.line || '', min: Number(w.durationMin) || '',
      a: { feel: w.feel, poop: w.poop == null || w.poop === '' ? undefined : String(w.poop), sniff: Number(w.sniff) || 0, weather: w.weather, where: w.where, did: Array.isArray(w.did) ? w.did.slice() : [], dogs: startDogs(w, dogList()) } };
    var d = draftGet(ed.key);   // 저장 전에 화면을 떠났다 온 것 — 적던 그대로
    if (d) {
      ed.a = Object.assign(ed.a, d.a || {}); if (!Array.isArray(ed.a.did)) ed.a.did = []; if (!Array.isArray(ed.a.dogs)) ed.a.dogs = [];
      if (typeof d.line === 'string') ed.line = d.line; if (d.min !== undefined) ed.min = d.min;
      if (Array.isArray(d.keys)) ed.keys = d.keys.slice(); if (Array.isArray(d.added)) ed.added = d.added.slice(); if (Array.isArray(d.drop)) ed.drop = d.drop.slice();
    }
    var wr = opts.write;
    if (wr && !d && !ed.a.weather) try {   // 12/12 날씨 칸(walk-weather.js)이 3시간 안에 받은 하늘을 미리 골라 둠 — 바꾸거나 빼도 됨
      var wx = JSON.parse(localStorage.getItem('walson_wx') || 'null');
      if (wx && wx.kind && Date.now() - wx.at < 3 * 36e5) ed.a.weather = wx.kind;
    } catch (e) { /* 안 골라 둠 */ }
    $('we-title').textContent = wr ? (wr.title || '오늘 산책 기록') : '기록 고치기';
    $('we-save').textContent = wr ? '저장하기' : '저장';
    $('we-del').hidden = !!wr;
    top(); paint(); box.hidden = false;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) { box.classList.add('in'); requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.remove('in'); }); }); }
    setTimeout(function () { var x = $('we-x'); if (x) x.focus(); }, 50);
  }
  window.WalsonWalkEdit = { open: open, remove: removeWalk, isOpen: function () { return !!ed; } };
})();
