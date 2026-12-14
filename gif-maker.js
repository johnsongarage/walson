// 움직이는 그림(GIF) 만들기 — 짤 저장(2026-12-01 가르시아 "짤 생성기라는 타이틀이 있어야" → "짤 저장부터").
// 전역 window.WalsonGif. 밖으로 보내는 것 없이 이 휴대폰 안에서만 만든다(라이브러리·서버 없음).
//   WalsonGif.encode(frames, { delay: [센티초…] | 숫자 }) → Uint8Array(GIF89a)
//   frames = 같은 크기 ImageData 목록. 색은 전체 프레임에서 고른 255색 하나(도트 그림이라 섞지 않음 — 디더링 X),
//   둘째 프레임부터는 앞 프레임과 같은 점을 투명(0번)으로 비워서 파일을 줄인다(방은 그대로고 강아지만 움직이니까).
//   WalsonGif.blob(bytes) → Blob('image/gif')
(function () {
  // ── 색 고르기: 15비트(5·5·5) 칸 히스토그램을 미디언 컷으로 255색 ──
  function palette(frames) {
    var hist = new Uint32Array(32768), sum = new Float64Array(32768 * 3), step = Math.max(1, Math.floor(frames.length / 12));
    for (var f = 0; f < frames.length; f += step) {
      var d = frames[f].data;
      for (var i = 0; i < d.length; i += 4) {
        var h = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
        hist[h]++; sum[h * 3] += d[i]; sum[h * 3 + 1] += d[i + 1]; sum[h * 3 + 2] += d[i + 2];   // 칸 안 진짜 색 평균(5비트로 깎지 않게)
      }
    }
    var cols = [];
    for (var c = 0; c < 32768; c++) if (hist[c]) cols.push(c);
    function chan(c, k) { return k === 0 ? c >> 10 : k === 1 ? (c >> 5) & 31 : c & 31; }
    var boxes = [cols];
    while (boxes.length < 255) {
      var bi = -1, bestR = 0, bestK = 0;   // 가장 넓은(점 수 × 폭) 상자를 가른다
      for (var b = 0; b < boxes.length; b++) {
        var bx = boxes[b]; if (bx.length < 2) continue;
        for (var k = 0; k < 3; k++) {
          var mn = 31, mx = 0;
          for (var j = 0; j < bx.length; j++) { var v = chan(bx[j], k); if (v < mn) mn = v; if (v > mx) mx = v; }
          var r = (mx - mn) * Math.log(1 + bx.length);
          if (r > bestR) { bestR = r; bi = b; bestK = k; }
        }
      }
      if (bi < 0) break;
      var box = boxes[bi], kk = bestK;
      box.sort(function (a, b2) { return chan(a, kk) - chan(b2, kk); });
      var tot = 0, half = 0, cut = 1;
      for (j = 0; j < box.length; j++) tot += hist[box[j]];
      for (j = 0; j < box.length - 1; j++) { half += hist[box[j]]; if (half >= tot / 2) { cut = j + 1; break; } }
      boxes.splice(bi, 1, box.slice(0, cut), box.slice(cut));
    }
    var pal = [[0, 0, 0]];   // 0번 = 투명 자리
    boxes.forEach(function (bx) {
      var s = [0, 0, 0], n = 0;
      bx.forEach(function (c) { s[0] += sum[c * 3]; s[1] += sum[c * 3 + 1]; s[2] += sum[c * 3 + 2]; n += hist[c]; });
      pal.push([Math.round(s[0] / n), Math.round(s[1] / n), Math.round(s[2] / n)]);
    });
    while (pal.length < 256) pal.push([0, 0, 0]);
    return { pal: pal, used: boxes.length + 1 };
  }
  function mapper(P) {   // 15비트 색 → 가장 가까운 팔레트 번호(1번부터), 한 번 잰 건 기억
    var memo = new Int16Array(32768).fill(-1);
    return function (r, g, b) {
      var c = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3), m = memo[c];
      if (m >= 0) return m;
      var best = 1, bd = 1e9;
      for (var i = 1; i < P.used; i++) {
        var p = P.pal[i], dr = p[0] - r, dg = p[1] - g, db = p[2] - b, dd = dr * dr * 3 + dg * dg * 4 + db * db * 2;
        if (dd < bd) { bd = dd; best = i; }
      }
      memo[c] = best; return best;
    };
  }
  // ── 바이트 쓰기 ──
  function Out() { this.a = new Uint8Array(1 << 20); this.n = 0; }
  Out.prototype.byte = function (b) {
    if (this.n >= this.a.length) { var x = new Uint8Array(this.a.length * 2); x.set(this.a); this.a = x; }
    this.a[this.n++] = b;
  };
  Out.prototype.word = function (w) { this.byte(w & 255); this.byte((w >> 8) & 255); };
  Out.prototype.str = function (s) { for (var i = 0; i < s.length; i++) this.byte(s.charCodeAt(i)); };
  // ── LZW(최소 코드 8비트) ──
  function lzw(out, idx) {
    var MIN = 8, CLEAR = 256, EOI = 257;
    out.byte(MIN);
    var buf = new Uint8Array(255), bn = 0, acc = 0, bits = 0;
    function flushBlock() { if (!bn) return; out.byte(bn); for (var i = 0; i < bn; i++) out.byte(buf[i]); bn = 0; }
    function put(code, size) {
      acc |= code << bits; bits += size;
      while (bits >= 8) { buf[bn++] = acc & 255; acc >>>= 8; bits -= 8; if (bn === 255) flushBlock(); }
    }
    var dict = new Map(), next = 258, size = 9;
    put(CLEAR, size);
    var prefix = idx[0];
    for (var i = 1; i < idx.length; i++) {
      var k = idx[i], key = prefix * 256 + k, hit = dict.get(key);
      if (hit !== undefined) { prefix = hit; continue; }
      put(prefix, size);
      if (next < 4096) { dict.set(key, next++); if (next > (1 << size) && size < 12) size++; }
      else { put(CLEAR, size); dict.clear(); next = 258; size = 9; }
      prefix = k;
    }
    put(prefix, size);
    if (next >= (1 << size) && size < 12) size++;   // 읽는 쪽은 마지막 코드에서 한 칸 늘린다
    put(EOI, size);
    if (bits > 0) { buf[bn++] = acc & 255; if (bn === 255) flushBlock(); }
    flushBlock(); out.byte(0);
  }
  // 한 장씩 넣는 길(12/14 멍카페 고화질 짤 — 80장을 다 들고 있지 않게): 색은 미리 그린 몇 장(sample)에서 고름
  function stream(W, H, sample) {
    var P = palette(sample), near = mapper(P), out = new Out(), prev = null, N = W * H;
    out.str('GIF89a'); out.word(W); out.word(H);
    out.byte(0xF7); out.byte(0); out.byte(0);   // 전체 팔레트 256색
    for (var i = 0; i < 256; i++) { out.byte(P.pal[i][0]); out.byte(P.pal[i][1]); out.byte(P.pal[i][2]); }
    out.byte(0x21); out.byte(0xFF); out.byte(11); out.str('NETSCAPE2.0'); out.byte(3); out.byte(1); out.word(0); out.byte(0);   // 계속 반복
    return {
      add: function (frame, dl) {
        var d = frame.data, idx = new Uint8Array(N);
        for (var p = 0, q = 0; p < N; p++, q += 4) idx[p] = near(d[q], d[q + 1], d[q + 2]);
        var px = idx;
        if (prev) { px = new Uint8Array(N); for (p = 0; p < N; p++) px[p] = idx[p] === prev[p] ? 0 : idx[p]; }
        out.byte(0x21); out.byte(0xF9); out.byte(4); out.byte((1 << 2) | (prev ? 1 : 0)); out.word(dl || 8); out.byte(0); out.byte(0);   // 남겨 두기 · 0번 투명
        out.byte(0x2C); out.word(0); out.word(0); out.word(W); out.word(H); out.byte(0);
        lzw(out, px);
        prev = idx;
      },
      end: function () { out.byte(0x3B); return out.a.slice(0, out.n); }
    };
  }
  function encode(frames, opt) {
    opt = opt || {};
    var s = stream(frames[0].width, frames[0].height, frames);
    for (var f = 0; f < frames.length; f++) s.add(frames[f], Array.isArray(opt.delay) ? opt.delay[f] : (opt.delay || 8));
    return s.end();
  }
  // 따로 도는 일꾼(Web Worker)으로 묶기(12/15 가르시아 "게임 끝나고 엄청 버벅여 — 짤 만드는 게 미리 돌아가서"):
  //   색 고르기·색 맞추기·LZW를 화면 밖 일꾼이 하고, 화면 쪽은 장면을 그려 점만 넘긴다(넘긴 점 판은 옮겨서 복사 없음).
  //   async(W, H, sample) → { add(ImageData, 지연) → Promise(일꾼이 받아 끝냄), end() → Promise<Uint8Array> } — 일꾼을 못 만들면 null
  var WSRC = null;
  function workerSrc() {
    if (WSRC) return WSRC;
    WSRC = 'var palette=' + palette + ';var mapper=' + mapper + ';var Out=' + Out + ';Out.prototype.byte=' + Out.prototype.byte +
      ';Out.prototype.word=' + Out.prototype.word + ';Out.prototype.str=' + Out.prototype.str + ';var lzw=' + lzw + ';var stream=' + stream + ';' +
      'var s=null;onmessage=function(e){var m=e.data;try{' +
      'if(m.t==="start"){s=stream(m.W,m.H,m.sample.map(function(b){return{data:new Uint8ClampedArray(b)};}));postMessage({t:"ok"});}' +
      'else if(m.t==="add"){s.add({data:new Uint8ClampedArray(m.buf)},m.dl);postMessage({t:"ok"});}' +
      'else if(m.t==="end"){var a=s.end();postMessage({t:"done",a:a},[a.buffer]);}' +
      '}catch(err){postMessage({t:"err",m:String(err)});}};';
    return WSRC;
  }
  function async(W, H, sample) {
    var w, url;
    try { url = URL.createObjectURL(new Blob([workerSrc()], { type: 'text/javascript' })); w = new Worker(url); } catch (e) { if (url) URL.revokeObjectURL(url); return null; }
    var waits = [], dead = null;
    function kill(err) { dead = err || new Error('gif worker'); try { w.terminate(); } catch (e) { /* 이미 끝남 */ } URL.revokeObjectURL(url); while (waits.length) waits.shift().no(dead); }
    w.onmessage = function (e) { var m = e.data, q; if (m.t === 'err') return kill(new Error(m.m)); q = waits.shift(); if (!q) return; if (m.t === 'done') { q.ok(m.a); kill(new Error('done')); } else q.ok(); };
    w.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); kill(new Error('gif worker')); };
    function post(msg, tr) { return new Promise(function (ok, no) { if (dead) return no(dead); waits.push({ ok: ok, no: no }); try { w.postMessage(msg, tr || []); } catch (e) { kill(e); } }); }
    var bufs = sample.map(function (f) { return f.data.buffer; });
    var ready = post({ t: 'start', W: W, H: H, sample: bufs }, bufs);
    return {
      ready: ready,
      add: function (frame, dl) { return post({ t: 'add', buf: frame.data.buffer, dl: dl }, [frame.data.buffer]); },
      end: function () { return post({ t: 'end' }); },
      stop: function () { kill(new Error('stop')); }
    };
  }
  window.WalsonGif = { encode: encode, stream: stream, async: async, blob: function (b) { return new Blob([b], { type: 'image/gif' }); } };
})();
