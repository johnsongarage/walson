// 벡터 지도(시험) — 2026-11-19 가르시아 "지도 내가 커스텀할 수 있는 게 어디까지" → "그렇게 해줘".
// 그림 조각(OpenStreetMap 타일) 대신 길·건물·물·글자를 따로 받아 브라우저가 그리는 지도.
// 그래서 길·건물·공원·글자 색을 하나하나 정할 수 있다(그림 지도는 통째로 필터만 가능).
// 지도 데이터: OpenFreeMap(가입·키·요금 없음, 보증 없음) · 그리는 엔진: MapLibre GL(무료) · Leaflet 위에 얹는 다리: maplibre-gl-leaflet.
// 핀·경로·말풍선은 그대로 Leaflet이 그린다 — 지도 바탕만 바뀐다.
// 데이터를 못 받으면 원래 그림 지도(WalsonMapTiles)로 돌아간다.
(function () {
  var STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

  // 화면 색별 지도 색. 바꾸고 싶으면 여기 값만 고친다.
  var COLORS = {
    // 젤리 블랙 밤 지도 — 낮처럼 파스텔 톤으로(11/19 "밤도 마찬가지로"): 어두운 바탕 위에 공원 짙은 보라, 물 짙은 남색,
    // 큰길 연분홍, 중간 길 라벤더, 골목 회보라. 길은 밝게 남겨서 밤에도 위치를 알아보게(11/19 "밤에도 위치는 알아볼 수 있어야")
    night: {
      background: '#16151b', land: '#1b1a21', park: '#2a2231', wood: '#2f2538', water: '#1c2a3e',
      building: '#2c2a35', buildingLine: '#3a3746',
      roadMajor: '#f0b3cf', roadMid: '#c5b6e2', roadMinor: '#7b7789', path: '#8296bb', casing: '#0f0e13', rail: '#5a566a',
      waterway: '#3a5b84', boundary: '#4a4658',
      text: '#eeeaf2', textRoad: '#f6cfe0', textWater: '#9dbbe3', textPark: '#d3b3dd', halo: '#121116'
    },
    // 12/21 가르시아 "오트밀 산책으로 동네 지도에 적용해줘"(시안 map-color-sian.html) — 강아지 지도: 바탕은 앱 판 오트밀, 공원은 산책 탭 나무 초록·물은 청록으로 진하게,
    // 차도·건물은 흐리게(핀 색 응가 갈색·소변 노랑·친구 파랑과 안 겹치게). 선은 옅게(아래 quiet — 산책로는 점선 없이 골목 비슷한 실선, 경계선 등 숨김), 건물 아래 옅은 그림자(shade).
    // 예전 젤리 낮 색(11/19 파스텔): background #f7f5f8 · park #f3e4f3 · roadMajor #f6cbdd · path #9fb6df …(git 기록)
    day: {
      background: '#f3ecdf', land: '#f1e9da', park: '#b4d59a', wood: '#9cc683', water: '#a8d8d4',
      building: '#e7dcc9', buildingLine: '#d8c9b0', shade: '#d6c5a8',
      roadMajor: '#e0d6c6', roadMid: '#ebe3d5', roadMinor: '#fbf7ef', path: '#edd1c2', casing: '#d9ccb7', rail: '#cfc1aa',
      waterway: '#99cecd', boundary: '#dccdb6',
      text: '#5a4632', textRoad: '#7a6450', textWater: '#3d8a8c', textPark: '#3f7a36', halo: '#f6efe2'
    }
  };

  // 12/21 track 뺌 — liberty의 service_track(단지 안 길·작은 찻길)이 산책로 색으로 칠해졌음(가르시아 "이 갈색선도 빼줘") → 골목 색
  var MAJOR = /motorway|trunk|primary/, MID = /secondary|tertiary/, PATH = /path|pedestrian|footway|steps|cycleway/;

  function paint(l, k, v) { l.paint = l.paint || {}; l.paint[k] = v; }

  // 지도에 원래 들어 있는 가게 이름·정류장(poi)·건물 번호(housenumber)는 숨긴다 — 왈슨 핀만 보이게(11/19 "지도 위에 보여줄 게 너무 많아").
  // 다시 보이게 하려면 여기서 빼면 된다.
  var HIDE_SOURCE_LAYERS = ['poi', 'housenumber', 'aerodrome_label'];

  function hide(l) { l.layout = l.layout || {}; l.layout.visibility = 'none'; }

  function recolor(style, c) {
    style.layers.forEach(function (l) {
      var id = l.id, sl = l['source-layer'] || '';
      if (HIDE_SOURCE_LAYERS.indexOf(sl) >= 0) { hide(l); return; }
      // 도로 번호(14·46 같은 노선 번호 방패) — 줌아웃하면 번호만 잔뜩 보여서 숨긴다(11/19 "도로의 번호는 안 보이게")
      if (l.type === 'symbol' && (/shield/.test(id) || /"ref"|\{ref\}/.test(JSON.stringify((l.layout || {})['text-field'] || '')))) { hide(l); return; }
      // 동네 이름은 '다산동' 같은 큰 이름만 — 'OO통'(행정 통)·작은 마을 이름은 빼기
      if (sl === 'place' && Array.isArray(l.filter) && l.filter[0] === 'match' && Array.isArray(l.filter[2]) && l.filter[3] === false) {
        ['neighbourhood', 'hamlet', 'isolated_dwelling'].forEach(function (k) { if (l.filter[2].indexOf(k) < 0) l.filter[2].push(k); });
      }
      // 3D 건물(입체로 솟은 건물) → 납작한 2D 건물로(11/19 "지도가 3D인데 2D로")
      if (l.type === 'fill-extrusion') {
        l.type = 'fill';
        l.paint = { 'fill-color': c.building, 'fill-outline-color': c.buildingLine };
        return;
      }
      if (l.type === 'background') { paint(l, 'background-color', c.background); return; }
      if (l.type === 'hillshade') { hide(l); return; }
      if (l.type === 'fill' || l.type === 'fill-extrusion') {
        var key = l.type === 'fill' ? 'fill-color' : 'fill-extrusion-color';
        if (sl === 'water') paint(l, key, c.water);
        else if (sl === 'park' || /park|grass|meadow|pitch|garden/.test(id)) paint(l, key, c.park);
        else if (/wood|forest|landcover/.test(id) || sl === 'landcover') paint(l, key, c.wood);
        else if (sl === 'building') { paint(l, key, c.building); if (l.type === 'fill') paint(l, 'fill-outline-color', c.buildingLine); }
        else paint(l, key, c.land);
        if (l.paint && l.paint['fill-pattern']) delete l.paint['fill-pattern'];
        return;
      }
      if (l.type === 'line') {
        // 12/21 가르시아 "점선과 실선 강조하지 말고" — 행정 경계·공원 테두리·철길 눈금·지하 물길·산책로 테두리는 숨기고, 남은 선은 점선 없이
        if (c.lines !== 'raw' && (sl === 'boundary' || id === 'park_outline' || /hatching/.test(id) || (sl === 'waterway' && /tunnel/.test(id)) || (/path_pedestrian/.test(id) && /casing/.test(id)))) { hide(l); return; }
        if (c.lines !== 'raw' && l.paint && l.paint['line-dasharray']) delete l.paint['line-dasharray'];   // c.lines 'raw' = 받은 그대로(시안 비교용)
        var col;
        if (sl === 'waterway') col = c.waterway;
        else if (sl === 'boundary') col = c.boundary;
        else if (sl === 'transportation' || sl === 'aeroway') {
          if (/casing/.test(id)) col = c.casing;
          else if (/rail|transit/.test(id)) col = c.rail;
          else if (MAJOR.test(id)) col = c.roadMajor;
          else if (MID.test(id)) col = c.roadMid;
          else if (PATH.test(id)) col = c.path;
          else col = c.roadMinor;
        } else if (sl === 'building') col = c.buildingLine;
        else if (sl === 'park') col = c.park;
        if (col) paint(l, 'line-color', col);
        return;
      }
      if (l.type === 'symbol' && l.layout && l.layout['text-field']) {
        // 이름은 한국어 이름 먼저(없으면 원래 이름). 도로 번호(ref) 같은 건 그대로 둔다.
        if (JSON.stringify(l.layout['text-field']).indexOf('name') >= 0) {
          l.layout['text-field'] = ['coalesce', ['get', 'name:ko'], ['get', 'name']];
        }
        var t = c.text;
        if (sl === 'transportation_name') t = c.textRoad;
        else if (sl === 'water_name' || sl === 'waterway') t = c.textWater;
        else if (sl === 'park') t = c.textPark;
        paint(l, 'text-color', t);
        paint(l, 'text-halo-color', c.halo);
        paint(l, 'text-halo-width', 1.4);
      }
    });
    // 건물 아래 옅은 그림자(12/21 오트밀 산책) — 건물 칸을 아래로 조금 밀어 한 번 더 깔기
    if (c.shade) {
      var bi = -1;
      style.layers.forEach(function (l, k) { if (bi < 0 && l['source-layer'] === 'building' && l.type === 'fill' && (!l.layout || l.layout.visibility !== 'none')) bi = k; });
      if (bi >= 0) {
        var sh = JSON.parse(JSON.stringify(style.layers[bi]));
        sh.id = 'walson-building-shade'; sh.paint = { 'fill-color': c.shade, 'fill-translate': [0, 2.2], 'fill-translate-anchor': 'viewport' };
        style.layers.splice(bi, 0, sh);
      }
    }
    return style;
  }

  function colorsNow() { return document.documentElement.getAttribute('data-palette') === 'black' ? COLORS.night : COLORS.day; }
  var rawStyle = null;   // 받은 스타일 원본(다시 칠할 때 씀)

  // map: Leaflet 지도. fallback: 실패하면 부를 함수(원래 그림 지도).
  window.WalsonVectorTiles = function (map, fallback) {
    if (!window.L || !L.maplibreGL || !window.maplibregl || !window.fetch) { fallback(map); return; }
    var c = colorsNow();
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; fallback(map); } }, 8000);
    fetch(STYLE_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (style) {
      if (done) return;
      done = true; clearTimeout(timer);
      rawStyle = JSON.stringify(style);
      var layer = L.maplibreGL({
        style: recolor(style, c),
        attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      document.documentElement.classList.add('walson-vector-map');
      window.WalsonVectorLayer = layer;
      revWatch(map, layer);
    }).catch(function () { if (!done) { done = true; clearTimeout(timer); fallback(map); } });
  };
  // 다른 앱에 오래 갔다 오면 지도가 하얗게 비는 것(12/10 가르시아 "지도를 켠 상태에서 다른 앱으로 넘어갔다가 한참 뒤에 들어오면 지도가 안 보이는 현상"):
  // 휴대폰이 숨은 화면의 지도 그림판(WebGL)을 회수해 버린다 — 돌아와 보일 때 그림판을 잃었거나(webglcontextlost·isContextLost) 30초 넘게 숨어 있었으면(12/13 — 2분에서 줄임)
  // 벡터 층을 뺐다 다시 붙여 지도를 새로 만든다(도트 ↔ 기본 바꿀 때와 같은 길 — 지도 데이터는 휴대폰에 남아 있어 빨리 다시 그려짐).
  // 지도 칸이 숨겨져(크기 0) 있으면 미뤄 두고, 지도를 펼칠 때 WalsonVectorTiles.revive()로.
  var REV_AWAY = 30000, revMap = null, revLayer = null, revHidAt = 0, revPending = false;
  function revGL(layer) {
    var ml = layer && layer.getMaplibreMap && layer.getMaplibreMap();
    if (!ml) return null;
    var c = ml.getCanvas && ml.getCanvas();
    if (c && !c.__wLostWatch) { c.__wLostWatch = 1; c.addEventListener('webglcontextlost', function () { revPending = true; }); }
    var gl = ml.painter && ml.painter.context && ml.painter.context.gl;
    return { lost: !!(gl && gl.isContextLost && gl.isContextLost()), canvas: c };
  }
  function revive(force) {
    var map = revMap, layer = revLayer;
    if (!map || !layer || !map.hasLayer(layer)) { revPending = false; return false; }   // 도트로 바꿔 빠져 있으면 다시 붙을 때 새로 만들어짐
    var st = revGL(layer);
    if (!force && !revPending && !(st && st.lost)) return false;
    var box = map.getContainer();
    if (!box || !box.offsetWidth || !box.offsetHeight) { revPending = true; return false; }   // 숨긴 지도 칸 — 펼칠 때
    revPending = false;
    try { map.removeLayer(layer); map.addLayer(layer); revGL(layer); } catch (e) {}
    return true;
  }
  function revWatch(map, layer) {
    revMap = map; revLayer = layer; revGL(layer);
    if (revWatch.on) return; revWatch.on = true;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { revHidAt = Date.now(); return; }
      var away = revHidAt && Date.now() - revHidAt > REV_AWAY; revHidAt = 0;
      if (away) revPending = true;
      setTimeout(function () { revive(false); }, 300);   // 보이자마자는 크기·그림판이 아직 안 돌아왔을 수 있어 조금 뒤에
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { revPending = true; setTimeout(function () { revive(false); }, 300); } });
  }

  // 화면 색을 바꾼 뒤 지도 색도 다시(2026-11-23 지도 위 [설정] → 화면 색). 받은 원본에서 지금 화면 색(밤·낮)으로 다시 칠해 넣으면
  // MapLibre가 달라진 칸만 고친다(지도 데이터는 다시 안 받음). 벡터 지도를 못 받았으면(그림 지도) 할 일 없음 → false.
  // 도트 지도로 바꿔 둔 동안엔 벡터 지도가 빠져 있다가 다시 붙을 때 options.style로 새로 만들어져서, 그 값도 새 색으로 바꿔 둔다.
  window.WalsonVectorTiles.repaint = function () {
    var layer = window.WalsonVectorLayer;
    if (!layer || !rawStyle) return false;
    var c = colorsNow();
    layer.options.style = recolor(JSON.parse(rawStyle), c);
    var ml = layer.getMaplibreMap && layer.getMaplibreMap();
    if (ml) ml.setStyle(recolor(JSON.parse(rawStyle), c));
    return true;
  };
  window.WalsonVectorTiles.revive = function () { return revive(false); };
  // 지도 색 시안(map-color-sian.html)이 같은 칠하기로 색 조합을 바꿔 보게 — 앱 화면은 안 씀
  window.WalsonVectorTiles.recolor = function (style, c) { return recolor(style, c); };
  window.WalsonVectorTiles.STYLE_URL = STYLE_URL;
  window.WalsonVectorTiles.COLORS = COLORS;   // 숨겨 둔 지도 칸을 펼친 뒤 부름(walk.html openMap)
})();
