// 휴대폰이 녹화한 mp4를 보통 mp4로 다시 묶기 — 전역 window.WalsonMp4.fix(blob) → Promise(blob). (2026-12-26 가르시아 "카카오톡으로 공유하려고 하니까 0초라고 나오면서 재생이 안 된다")
// 브라우저 녹화(MediaRecorder)는 토막 mp4(moof 여러 개)라 파일 머리(moov)에 길이가 0으로 적힌다 — 재생기는 틀지만 카톡처럼 머리만 읽는 앱은 0초로 본다.
// 그림은 다시 만들지 않는다(화질·크기 그대로): 토막 표(trun)를 모아 길이·장면 표를 머리에 적고, 머리를 앞에 둔다. 토막 mp4가 아니거나 못 읽으면 받은 그대로 돌려준다.
(function () {
  'use strict';
  var KIDS = { moov: 1, trak: 1, mdia: 1, minf: 1, stbl: 1, mvex: 1, moof: 1, traf: 1, edts: 1 };
  function boxes(v, o, e) {   // 칸 읽기 — { t, o(시작), b(알맹이 시작), e(끝), k(안쪽 칸) }
    var out = [];
    while (o + 8 <= e) {
      var n = v.getUint32(o), t = String.fromCharCode(v.getUint8(o + 4), v.getUint8(o + 5), v.getUint8(o + 6), v.getUint8(o + 7)), h = 8;
      if (n === 1) { n = v.getUint32(o + 8) * 4294967296 + v.getUint32(o + 12); h = 16; } else if (n === 0) n = e - o;
      if (n < h || o + n > e) throw new Error('mp4 box');
      out.push({ t: t, o: o, b: o + h, e: o + n, k: KIDS[t] ? boxes(v, o + h, o + n) : null }); o += n;
    }
    return out;
  }
  function all(l, t) { return l.filter(function (x) { return x.t === t; }); }
  function one(l, path) { return path.split('.').reduce(function (x, t) { return x && all(x.k || x, t)[0]; }, l); }
  function u64(v, o) { return v.getUint32(o) * 4294967296 + v.getUint32(o + 4); }
  function box(t, parts) {   // parts = 숫자(32비트) · Uint8Array
    var n = 8; parts.forEach(function (p) { n += typeof p === 'number' ? 4 : p.length; });
    var a = new Uint8Array(n), v = new DataView(a.buffer), o = 8; v.setUint32(0, n);
    for (var i = 0; i < 4; i++) a[4 + i] = t.charCodeAt(i);
    parts.forEach(function (p) { if (typeof p === 'number') { v.setUint32(o, p >>> 0); o += 4; } else { a.set(p, o); o += p.length; } });
    return a;
  }
  function runs(l) {   // 같은 값이 이어지면 [몇 개, 값]
    var out = [], n = 0; l.forEach(function (x, i) { n++; if (l[i + 1] !== x) { out.push(n, x); n = 0; } }); return out;
  }
  function rebuild(buf) {
    var v = new DataView(buf), top = boxes(v, 0, buf.byteLength), moov = one(top, 'moov'), moofs = all(top, 'moof');
    if (!moov || !moofs.length) return null;
    function raw(x) { return new Uint8Array(buf, x.o, x.e - x.o); }
    var defs = {}; all((one(moov, 'mvex') || { k: [] }).k, 'trex').forEach(function (x) { defs[v.getUint32(x.b + 4)] = { dur: v.getUint32(x.b + 12), size: v.getUint32(x.b + 16), flags: v.getUint32(x.b + 20) }; });
    var tracks = all(moov.k, 'trak').map(function (tr) {
      var tk = one(tr, 'tkhd'), md = one(tr, 'mdia.mdhd');
      return { box: tr, id: v.getUint32(tk.b + (v.getUint8(tk.b) ? 20 : 12)), scale: v.getUint32(md.b + (v.getUint8(md.b) ? 20 : 12)), s: [], chunks: [], end: 0, base: null };
    }), pieces = [], size = 0;
    moofs.forEach(function (mf) {
      var last = null;
      all(mf.k, 'traf').forEach(function (tf) {
        var h = one(tf, 'tfhd'), fl = v.getUint32(h.b) & 0xffffff, id = v.getUint32(h.b + 4), o = h.b + 8, T = tracks.filter(function (x) { return x.id === id; })[0], d = defs[id] || { dur: 0, size: 0, flags: 0 };
        if (!T) throw new Error('mp4 track');
        var from = fl & 0x20000 || last === null ? mf.o : last, dur = d.dur, sz = d.size, sf = d.flags;
        if (fl & 1) { from = u64(v, o); o += 8; } if (fl & 2) o += 4;
        if (fl & 8) { dur = v.getUint32(o); o += 4; } if (fl & 16) { sz = v.getUint32(o); o += 4; } if (fl & 32) sf = v.getUint32(o);
        var td = one(tf, 'tfdt');
        if (td) {   // 토막 사이에 빈 시간이 있으면 앞 장면을 그만큼 길게
          var at = v.getUint8(td.b) ? u64(v, td.b + 4) : v.getUint32(td.b + 4); if (T.base === null) T.base = at; at -= T.base;
          var L = T.s[T.s.length - 1]; if (L && at !== T.end) { L.dur = Math.max(1, L.dur + at - T.end); T.end = at; }
        }
        var p = from;
        all(tf.k, 'trun').forEach(function (r) {
          var rf = v.getUint32(r.b) & 0xffffff, ver = v.getUint8(r.b), n = v.getUint32(r.b + 4), q = r.b + 8, first = null, got = 0;
          if (rf & 1) { p = from + v.getInt32(q); q += 4; } if (rf & 4) { first = v.getUint32(q); q += 4; }
          for (var i = 0; i < n; i++) {
            var s = { dur: dur, size: sz, key: 0, cto: 0 }, f = sf;
            if (rf & 0x100) { s.dur = v.getUint32(q); q += 4; } if (rf & 0x200) { s.size = v.getUint32(q); q += 4; }
            if (rf & 0x400) { f = v.getUint32(q); q += 4; } if (rf & 0x800) { s.cto = ver ? v.getInt32(q) : v.getUint32(q); q += 4; }
            if (!i && first !== null) f = first; s.key = !(f & 0x10000);
            T.s.push(s); T.end += s.dur; got += s.size;
          }
          if (p + got > buf.byteLength) throw new Error('mp4 data');
          if (n) { T.chunks.push({ n: n, at: size }); pieces.push(new Uint8Array(buf, p, got)); size += got; } p += got;
        });
        last = p;
      });
    });
    tracks = tracks.filter(function (x) { return x.s.length; }); if (!tracks.length) return null;
    var mv = one(moov, 'mvhd'), ms = v.getUint32(mv.b + (v.getUint8(mv.b) ? 20 : 12)), total = 0;
    tracks.forEach(function (T) { T.sec = T.s.reduce(function (a, s) { return a + s.dur; }, 0); T.show = Math.max(1, Math.round(T.sec / T.scale * ms)); total = Math.max(total, T.show); });
    function head(shift) {
      var big = v.getUint8(mv.b), tail = new Uint8Array(buf, mv.b + (big ? 32 : 20), 80);
      return box('moov', [box('mvhd', [0, 0, 0, ms, total, tail])].concat(tracks.map(function (T) {
        var tk = one(T.box, 'tkhd'), tb = v.getUint8(tk.b), md = one(T.box, 'mdia.mdhd'), mb = v.getUint8(md.b), mi = one(T.box, 'mdia.minf'), st = one(mi, 'stbl');
        var stsc = [], prev = -1; T.chunks.forEach(function (c, i) { if (c.n !== prev) { stsc.push(i + 1, c.n, 1); prev = c.n; } });
        var stts = runs(T.s.map(function (s) { return s.dur; })), keys = [], cto = T.s.map(function (s) { return s.cto; }), el = one(T.box, 'edts.elst'), start = null;
        T.s.forEach(function (s, i) { if (s.key) keys.push(i + 1); });
        if (el) for (var i = 0, w = v.getUint8(el.b) ? 20 : 12; i < v.getUint32(el.b + 4); i++) { var m = w === 20 ? u64(v, el.b + 16 + i * w) : v.getUint32(el.b + 12 + i * w); if (m < 0xffffffff) start = m; }
        var tables = [raw(one(st, 'stsd')), box('stts', [0, stts.length / 2].concat(stts))];
        if (keys.length && keys.length < T.s.length) tables.push(box('stss', [0, keys.length].concat(keys)));
        if (cto.some(function (x) { return x; })) { var cr = runs(cto); tables.push(box('ctts', [cto.some(function (x) { return x < 0; }) ? 0x1000000 : 0, cr.length / 2].concat(cr))); }
        tables.push(box('stsc', [0, stsc.length / 3].concat(stsc)), box('stsz', [0, 0, T.s.length].concat(T.s.map(function (s) { return s.size; }))),
          box('stco', [0, T.chunks.length].concat(T.chunks.map(function (c) { return c.at + shift; }))));
        return box('trak', [box('tkhd', [v.getUint32(tk.b) & 0xffffff, 0, 0, T.id, 0, T.show, new Uint8Array(buf, tk.b + (tb ? 36 : 24), 60)])]
          .concat(start ? [box('edts', [box('elst', [0, 1, T.show, start, 0x10000])])] : [])
          .concat([box('mdia', [box('mdhd', [0, 0, 0, T.scale, T.sec, new Uint8Array(buf, md.b + (mb ? 32 : 20), 4)]), raw(one(T.box, 'mdia.hdlr')),
            box('minf', mi.k.filter(function (x) { return x.t !== 'stbl'; }).map(raw).concat([box('stbl', tables)]))])]));
      })));
    }
    var ft = box('ftyp', [0x69736f6d, 0x200, 0x69736f6d, 0x69736f32, 0x61766331, 0x6d703431]);   // isom · iso2 · avc1 · mp41
    var h = head(ft.length + head(0).length + 8), md = new Uint8Array(8); new DataView(md.buffer).setUint32(0, size + 8); md.set([109, 100, 97, 116], 4);
    return [ft, h, md].concat(pieces);
  }
  window.WalsonMp4 = {
    fix: function (blob) {
      if (!/mp4/.test(blob.type)) return Promise.resolve(blob);
      return new Response(blob).arrayBuffer().then(function (b) { var p = rebuild(b); return p ? new Blob(p, { type: blob.type }) : blob; }).catch(function () { return blob; });
    }
  };
})();
