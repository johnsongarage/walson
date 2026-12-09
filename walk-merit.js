// 켜고 걸으면 더 — 새 길 · 공원 들르기 (12/09 가르시아 "새 길이랑 공원 들르기부터" → "그대로 진행해줘", 기획 hq notes/petwalk-walk-merit.md 1단계)
// 길 기록 산책(walk.html)을 끝낸 뒤 산책 끝 화면(walk-end.html)이 한 번 부른다 — 기록 판을 적는 동안 뒤에서 돌아서 기다리지 않는다.
// 시간만 재기·다녀와서 적은 산책은 판정하지 않는다(위치를 켠 산책만 '더'). 별·선물 수는 그대로(시간이 뼈대, 12/08).
//
// 새 길: 이 휴대폰 지난 산책 길(route — 화면을 켜 둔 동안 걸은 길)을 약 50m 칸으로 나눠, 이번 길에서 처음 들어간 칸이
//   이어서 NEW_ROAD_M(200m) 넘으면 기록 newRoadM(그 길이, m). 길이 남은 산책이 PRIOR_MIN(3)번 쌓이기 전엔 판정 안 함.
// 공원: 지도 그림 조각(OpenFreeMap 벡터 타일 — [동네]·산책 지도가 이미 받는 그것)의 공원 안에 걸은 길이 PARK_MIN(3)분 넘게 있으면
//   기록 parks [{ n: 이름(없으면 ''), min: 분, at: [위도, 경도] }] — 위치라서 위치 맡기기 칸(cloud-backup.js LOC_FIELDS)에 있다.
//   공원 안 분은 걸은 길 중 공원 안 비율 × 화면을 켜 둔 시간(산책 분 − 끊긴 분)으로 어림. 조각을 못 받으면 공원만 건너뛴다.
// 이 휴대폰 안에서만 계산하고 어디로도 보내지 않는다(지도 조각을 받는 것은 지도를 볼 때와 같음). 판정한 산책엔 merit: 1.
(function () {
  var NEW_ROAD_M = 200, PRIOR_MIN = 3, PARK_MIN = 3;
  var CELL = 0.00045;            // 위도 약 50m
  var STEP_M = 20;               // 길 점 사이를 이 간격으로 채워서 본다
  var ZOOM = 14, MAX_TILES = 12;
  var TILEJSON = 'https://tiles.openfreemap.org/planet';

  function rad(d) { return d * Math.PI / 180; }
  function distM(a, b) {
    var R = 6371000, dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function okPt(p) { return Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]); }

  // 저장된 길(route + routeBreaks)을 조각으로 — 끊긴 사이는 잇지 않는다
  function partsOf(w) {
    var r = Array.isArray(w && w.route) ? w.route : [], br = Array.isArray(w.routeBreaks) ? w.routeBreaks : [], out = [], cur = [];
    for (var i = 0; i < r.length; i++) {
      if (br.indexOf(i) >= 0 && cur.length) { out.push(cur); cur = []; }
      if (okPt(r[i])) cur.push(r[i]);
    }
    if (cur.length) out.push(cur);
    return out.filter(function (p) { return p.length > 1; });
  }
  // 조각마다 STEP_M 간격 점 — [점, 앞 점에서 온 거리(m)]
  function stepsOf(part) {
    var out = [[part[0], 0]];
    for (var i = 1; i < part.length; i++) {
      var a = part[i - 1], b = part[i], d = distM(a, b), n = Math.max(1, Math.ceil(d / STEP_M));
      if (d > 1500) continue;   // 이상하게 먼 점은 건너뜀
      for (var k = 1; k <= n; k++) out.push([[a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], d / n]);
    }
    return out;
  }
  function hasRoute(w) { return partsOf(w).length > 0; }

  // ── 새 길 ──
  function cellOf(p) {
    var i = Math.floor(p[0] / CELL), k = Math.cos(rad(i * CELL));
    return [i, Math.floor(p[1] * k / CELL)];
  }
  function key(c) { return c[0] + ',' + c[1]; }
  function newRoad(all, w) {
    var prior = all.filter(function (o) {
      return o && o !== w && o.mode !== 'time' && (!o.demo || w.demo) && (Number(o.endedAt) || 0) < (Number(w.endedAt) || Infinity) && hasRoute(o);
    });
    if (prior.length < PRIOR_MIN) return 0;
    var seen = {};
    prior.forEach(function (o) { partsOf(o).forEach(function (pt) { stepsOf(pt).forEach(function (s) { seen[key(cellOf(s[0]))] = 1; }); }); });
    // 둘레 8칸까지 본 칸이면 아는 길(위치가 조금 흔들려도 같은 길로)
    function known(c) {
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (seen[(c[0] + a) + ',' + (c[1] + b)]) return true;
      return false;
    }
    var best = 0, mine = {};
    partsOf(w).forEach(function (pt) {
      var run = 0, prev = '', add = false;
      stepsOf(pt).forEach(function (s) {
        var c = cellOf(s[0]), kk = key(c);
        if (known(c)) { run = 0; prev = ''; return; }
        if (kk !== prev) { add = !mine[kk]; mine[kk] = 1; }   // 같은 산책에서 갔다 되돌아온 길은 두 번 세지 않음
        if (add) run += s[1];
        prev = kk;
        if (run > best) best = run;
      });
    });
    return best >= NEW_ROAD_M ? Math.round(best / 10) * 10 : 0;
  }

  // ── 지도 조각(Mapbox Vector Tile) 읽기 — 필요한 것(층 이름·속성·도형)만 ──
  function Pbf(buf) { this.b = buf; this.p = 0; }
  Pbf.prototype.varint = function () {
    var b = this.b, r = 0, m = 1, c;
    do { c = b[this.p++]; r += (c & 0x7f) * m; m *= 128; } while (c >= 0x80 && this.p < b.length);
    return r;
  };
  Pbf.prototype.skip = function (t) {
    if (t === 0) this.varint(); else if (t === 1) this.p += 8; else if (t === 2) { var n = this.varint(); this.p += n; } else if (t === 5) this.p += 4;
    else throw new Error('pbf');
  };
  Pbf.prototype.sub = function () { var n = this.varint(), s = new Pbf(this.b.subarray(this.p, this.p + n)); this.p += n; return s; };
  Pbf.prototype.str = function () { var n = this.varint(), s = this.b.subarray(this.p, this.p + n); this.p += n; return utf8(s); };
  Pbf.prototype.packed = function () { var s = this.sub(), out = []; while (s.p < s.b.length) out.push(s.varint()); return out; };
  function utf8(s) {
    try { return new TextDecoder('utf-8').decode(s); } catch (e) { var t = ''; for (var i = 0; i < s.length; i++) t += String.fromCharCode(s[i]); try { return decodeURIComponent(escape(t)); } catch (e2) { return t; } }
  }
  function zz(n) { return (n % 2) ? -(n + 1) / 2 : n / 2; }
  function readValue(p) {
    var v = null;
    while (p.p < p.b.length) {
      var t = p.varint(), f = t >> 3, w = t & 7;
      if (f === 1) v = p.str();
      else if (f === 4 || f === 5) v = p.varint();
      else if (f === 6) v = zz(p.varint());
      else if (f === 7) v = !!p.varint();
      else p.skip(w);
    }
    return v;
  }
  // 층 이름 → [{ type, props, rings: [[x,y]...] }]
  function readTile(buf, want) {
    var t = new Pbf(buf), out = {};
    while (t.p < t.b.length) {
      var tag = t.varint();
      if ((tag >> 3) !== 3 || (tag & 7) !== 2) { t.skip(tag & 7); continue; }
      var l = t.sub(), name = '', keys = [], vals = [], feats = [], extent = 4096;
      while (l.p < l.b.length) {
        var lt = l.varint(), lf = lt >> 3;
        if (lf === 1) name = l.str();
        else if (lf === 2) feats.push(l.sub());
        else if (lf === 3) keys.push(l.str());
        else if (lf === 4) vals.push(readValue(l.sub()));
        else if (lf === 5) extent = l.varint();
        else l.skip(lt & 7);
      }
      if (want.indexOf(name) < 0) continue;
      out[name] = feats.map(function (f) {
        var tags = [], type = 0, geom = [];
        while (f.p < f.b.length) {
          var ft = f.varint(), ff = ft >> 3;
          if (ff === 2) tags = f.packed(); else if (ff === 3) type = f.varint(); else if (ff === 4) geom = f.packed(); else f.skip(ft & 7);
        }
        var props = {};
        for (var i = 0; i + 1 < tags.length; i += 2) props[keys[tags[i]]] = vals[tags[i + 1]];
        return { type: type, props: props, rings: geomOf(geom), extent: extent };
      });
    }
    return out;
  }
  function geomOf(g) {
    var rings = [], cur = null, x = 0, y = 0, i = 0;
    while (i < g.length) {
      var c = g[i++], id = c & 7, n = c >> 3;
      if (id === 7) { if (cur && cur.length) cur.push(cur[0].slice()); continue; }
      for (var k = 0; k < n && i + 1 < g.length; k++) {
        x += zz(g[i++]); y += zz(g[i++]);
        if (id === 1) { cur = []; rings.push(cur); }
        if (cur) cur.push([x, y]);
      }
    }
    return rings;
  }
  // 짝홀 규칙 — 여러 고리(구멍·여러 덩어리)를 한 번에
  function inside(rings, x, y) {
    var c = false;
    rings.forEach(function (r) {
      for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
        var a = r[i], b = r[j];
        if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) c = !c;
      }
    });
    return c;
  }
  function tileXY(p, z) {
    var n = Math.pow(2, z), s = Math.sin(rad(p[0]));
    return [(p[1] + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
  }

  var tplP = null;
  function template() {
    if (!tplP) tplP = fetch(TILEJSON).then(function (r) { if (!r.ok) throw new Error('tilejson'); return r.json(); })
      .then(function (j) { var t = j && j.tiles && j.tiles[0]; if (!t) throw new Error('tilejson'); return t; })
      .catch(function (e) { tplP = null; throw e; });
    return tplP;
  }
  function getTile(tpl, z, x, y) {
    return fetch(tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y))
      .then(function (r) { if (!r.ok) throw new Error('tile'); return r.arrayBuffer(); })
      .then(function (ab) { return readTile(new Uint8Array(ab), ['park', 'landcover', 'poi']); });
  }
  function parkName(p) { return String(p['name:ko'] || p.name || p['name:latin'] || '').trim(); }
  function isPark(layer, f) {
    if (f.type !== 3) return false;
    if (layer === 'park') return true;
    if (layer === 'landcover') return /^(park|garden)$/.test(String(f.props.subclass || ''));
    return false;
  }

  // 공원 판정 — 조각을 받아 그 산책의 공원 목록(분 PARK_MIN 넘는 것)을 돌려준다. 받기 실패면 reject
  function parks(w, tilesFn) {
    var parts = partsOf(w), steps = [];
    parts.forEach(function (pt) { steps = steps.concat(stepsOf(pt)); });
    if (!steps.length) return Promise.resolve([]);
    var need = {};
    steps.forEach(function (s) { var t = tileXY(s[0], ZOOM); need[Math.floor(t[0]) + '/' + Math.floor(t[1])] = 1; });
    var ids = Object.keys(need);
    if (ids.length > MAX_TILES) return Promise.resolve([]);   // 아주 먼 길 — 건너뜀
    return Promise.all(ids.map(function (id) { var a = id.split('/'); return tilesFn(ZOOM, +a[0], +a[1]).then(function (t) { return [id, t]; }); }))
      .then(function (list) {
        var byId = {}; list.forEach(function (x) { byId[x[0]] = x[1]; });
        var total = 0, acc = {};
        steps.forEach(function (s) {
          total += s[1];
          var t = tileXY(s[0], ZOOM), tx = Math.floor(t[0]), ty = Math.floor(t[1]), tile = byId[tx + '/' + ty];
          if (!tile || !s[1]) return;
          var hit = null;
          ['park', 'landcover'].some(function (ln) {
            return (tile[ln] || []).some(function (f) {
              if (!isPark(ln, f)) return false;
              var x = (t[0] - tx) * f.extent, y = (t[1] - ty) * f.extent;
              if (!inside(f.rings, x, y)) return false;
              var nm = parkName(f.props);
              if (!nm) {   // 이름 없는 공원 칸 — 그 안의 공원 이름 점(park 층 점·poi 공원)에서
                ['park', 'poi'].some(function (pl) {
                  return (tile[pl] || []).some(function (q) {
                    if (q.type !== 1 || (pl === 'poi' && !/park|garden/.test(String(q.props['class'] || '') + String(q.props.subclass || '')))) return false;
                    var qn = parkName(q.props), pt = q.rings[0] && q.rings[0][0];
                    if (qn && pt && inside(f.rings, pt[0], pt[1])) { nm = qn; return true; }
                    return false;
                  });
                });
              }
              hit = nm; return true;
            });
          });
          if (hit === null) return;
          var a = acc[hit] || (acc[hit] = { m: 0, la: 0, ln: 0, k: 0 });
          a.m += s[1]; a.la += s[0][0]; a.ln += s[0][1]; a.k++;
        });
        var walkMin = Math.max(0, (Number(w.durationMin) || 0) - (Number(w.gapMin) || 0));
        if (!total || !walkMin) return [];
        return Object.keys(acc).map(function (n) {
          var a = acc[n];
          return { n: n, min: Math.round(walkMin * a.m / total), at: [Math.round(a.la / a.k * 1e4) / 1e4, Math.round(a.ln / a.k * 1e4) / 1e4] };
        }).filter(function (p) { return p.min >= PARK_MIN; })
          .sort(function (a, b) { return b.min - a.min; }).slice(0, 3);
      });
  }

  function walkKey(w) { return (w.startedAt || '') + '|' + (w.endedAt || '') + '|' + w.date; }
  function canJudge(w) { return !!w && !w.merit && w.mode !== 'time' && w.logged !== 'after' && hasRoute(w); }

  // 산책 하나를 판정해 저장한다(walk-end.html). 늦게 끝나도 그사이 기록 판이 저장한 답을 덮지 않게 다시 읽어 그 칸만 고친다
  function judge(w, opts) {
    opts = opts || {};
    if (!canJudge(w) || !window.WalsonStore) return Promise.resolve(null);
    var all = WalsonStore.walks() || [], k = walkKey(w);
    var self = all.filter(function (o) { return walkKey(o) === k; })[0] || w;
    var res = { newRoadM: newRoad(all, self), parks: null };
    var tf = opts.tiles || function (z, x, y) { return template().then(function (t) { return getTile(t, z, x, y); }); };
    return parks(self, tf).then(function (p) { res.parks = p; }, function () { /* 조각을 못 받음 — 공원만 건너뜀 */ })
      .then(function () {
        var raw = WalsonStore.walks() || [], j = -1;
        raw.forEach(function (o, i) { if (walkKey(o) === k) j = i; });
        if (j < 0) return null;
        var o = raw[j];
        o.merit = 1;
        if (res.newRoadM) o.newRoadM = res.newRoadM; else delete o.newRoadM;
        if (res.parks && res.parks.length) o.parks = res.parks;
        WalsonStore.saveWalks(raw);
        return res;
      });
  }

  window.WalsonWalkMerit = { judge: judge, canJudge: canJudge, newRoad: newRoad, parks: parks, readTile: readTile, NEW_ROAD_M: NEW_ROAD_M, PARK_MIN: PARK_MIN, PRIOR_MIN: PRIOR_MIN };
})();
