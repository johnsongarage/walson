/* 불멍 같이 보기 — 링크(?room=글자)를 연 사람끼리 잇는 줄 하나(2027-01-01 가르시아 "두 대 시험판 만들기").
   Supabase Realtime의 방송(broadcast)만 쓴다: 서버에 아무것도 저장하지 않고, 지금 열어 둔 화면끼리만 주고받는다.
   이름·글·위치·기기 정보는 보내지 않는다 — 개 종류, 앉은 자리, 한 행동뿐. 받은 값은 쓰는 쪽(bulmeong-sian.html)에서 다시 거른다. */
window.BulRoom = function (code, onMsg, onState) {
  'use strict';
  var c = (window.WALSON_CONFIG && window.WALSON_CONFIG.cloudBackup) || {}, topic = 'realtime:bulmeong-' + code, ws = null, ref = 0, ok = false, tries = 0, beat = 0, retry = 0;
  function raw(t, ev, p) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t, event: ev, ref: String(++ref), join_ref: '1', payload: p })); }
  function lost() { clearInterval(beat); ws = null; if (ok) { ok = false; onState(false); } clearTimeout(retry); retry = setTimeout(open, Math.min(8000, 600 * Math.pow(1.7, tries++))); }
  function open() {
    if (ws) return; var w; try { w = new WebSocket(c.url.replace('https', 'wss') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.anonKey) + '&vsn=1.0.0'); } catch (e) { lost(); return; }
    ws = w; var alive = true;
    w.onopen = function () {
      raw(topic, 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { enabled: false }, postgres_changes: [], private: false } });
      clearInterval(beat); beat = setInterval(function () { if (!alive) { w.close(); return; } alive = false; raw('phoenix', 'heartbeat', {}); }, 20000);
    };
    w.onmessage = function (m) {
      var d; try { d = JSON.parse(m.data); } catch (e) { return; } alive = true; if (d.topic !== topic) return;
      if (d.event === 'phx_reply' && !ok) { if (d.payload && d.payload.status === 'ok') { ok = true; tries = 0; onState(true); } else w.close(); }
      else if (d.event === 'broadcast' && d.payload && d.payload.payload) onMsg(d.payload.event, d.payload.payload);
      else if (d.event === 'phx_error' || d.event === 'phx_close') w.close();
    };
    w.onclose = function () { if (ws === w) lost(); };
  }
  open();
  return { send: function (ev, p) { if (ok) raw(topic, 'broadcast', { type: 'broadcast', event: ev, payload: p }); }, wake: function () { if (!ws) { clearTimeout(retry); tries = 0; open(); } }, ok: function () { return ok; } };
};
