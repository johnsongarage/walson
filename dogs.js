// 우리 집 강아지들(2026-12-03 가르시아 "3마리까지 동반해서 키우는 사람 … 워킹패스도 만들 수 있게" → "추천안대로 만들어").
// 대표 강아지 = 프로필(petwalk_profile) 그 자체(id 'main'), 같이 사는 아이 = profile.others[{id, name, 견종·사진·성향… cardNo}] 둘까지.
// 아이마다 워킹패스 — 등급·꾸준함은 그 아이가 같이 간 산책만(산책 기록 dogs에 id가 있는 것). dogs가 없는 예전 산책은 대표 강아지 몫.
// 별자리·아지트·친구에게 가는 방 모습은 대표 강아지 그대로(여기서 다루지 않는다).
(function () {
  var KEY = 'walson_pass_dog';   // [워킹패스]에서 마지막으로 본 아이(이 휴대폰)
  // 같이 사는 아이에게 두는 칸 — 프로필 화면이 이 칸만 읽고 쓴다(대표 강아지의 cardColor·cardIssued 같은 값은 각자)
  var FIELDS = ['name', 'size', 'signal', 'tag', 'sex', 'neutered', 'breed', 'photo', 'photoOrig', 'photoFrame', 'cardNo', 'cardIssued', 'cardColor', 'rewardCard'];

  function others(p) { return p && Array.isArray(p.others) ? p.others.filter(function (o) { return o && o.id && o.name; }).slice(0, 2) : []; }
  function list(p) {
    if (!p || !p.name) return [];
    return [{ id: 'main', name: p.name }].concat(others(p).map(function (o) { return { id: o.id, name: o.name }; }));
  }
  function has(p, id) { return id === 'main' || others(p).some(function (o) { return o.id === id; }); }
  function fromUrl() { var m = /[?&]dog=([a-z0-9]+)/i.exec(location.search); return m ? m[1] : null; }
  // 지금 보는 아이 — 주소 ?dog= > 마지막으로 본 아이 > 대표. 없어진 아이면 대표
  function current(p) {
    var id = fromUrl();
    if (!id) { try { id = localStorage.getItem(KEY); } catch (e) { id = null; } }
    return id && has(p, id) ? id : 'main';
  }
  function setCurrent(id) { try { if (id === 'main') localStorage.removeItem(KEY); else localStorage.setItem(KEY, id); } catch (e) { /* 이번만 */ } }
  // 그 아이의 워킹패스용 프로필 — 대표면 프로필 그대로, 같이 사는 아이면 그 아이 칸만 담은 새 객체(dogId 표시)
  function profileOf(p, id) {
    if (!p || id === 'main' || !id) return p;
    var o = others(p).filter(function (x) { return x.id === id; })[0];
    if (!o) return p;
    var v = { dogId: id };
    FIELDS.forEach(function (k) { if (o[k] !== undefined) v[k] = o[k]; });
    return v;
  }
  function joined(w, id) {
    var d = w && Array.isArray(w.dogs) && w.dogs.length ? w.dogs : null;
    return id === 'main' ? !d || d.indexOf('main') >= 0 : !!d && d.indexOf(id) >= 0;
  }
  function walksOf(walks, id) { return (walks || []).filter(function (w) { return joined(w, id || 'main'); }); }
  // 같이 사는 아이 프로필(profileOf로 만든 것)을 저장 — 프로필 안 others 그 아이 칸에 FIELDS만 다시 쓴다
  function saveDog(v) {
    var p = WalsonStore.profile(), id = v && v.dogId;
    if (!p || !id || !Array.isArray(p.others)) return false;
    var o = p.others.filter(function (x) { return x && x.id === id; })[0];
    if (!o) return false;
    FIELDS.forEach(function (k) { if (v[k] === undefined) delete o[k]; else o[k] = v[k]; });
    return WalsonStore.saveProfile(p);
  }
  // 카드 번호 — start.html makeCardNo와 같은 꼴(카드 꾸밈용, 서버가 없어 다른 사람과 겹칠 수 있다)
  function makeCardNo() { return 'WALSON-' + new Date().getFullYear() + '-' + (Math.floor(Math.random() * 9000) + 1000); }

  window.WalsonDogs = { list: list, others: others, has: has, current: current, setCurrent: setCurrent, fromUrl: fromUrl,
    profileOf: profileOf, walksOf: walksOf, joined: joined, saveDog: saveDog, makeCardNo: makeCardNo, FIELDS: FIELDS };
})();
