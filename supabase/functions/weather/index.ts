// 왈슨 날씨 — [산책] 탭 하늘의 날씨 칸(12/12 가르시아 "A로가" — Open-Meteo는 상업용 유료라 공공데이터로).
// 기상청 단기예보(초단기예보 getUltraSrtFcst — 기온·하늘·비/눈·습도·바람) + 에어코리아 대기오염통계(시군구별 실시간 평균 getCtprvnMesureSidoLIst — PM10·PM2.5).
// 두 API 모두 공공데이터포털(data.go.kr) — 무료, 상업적 이용 가능, 출처 표시(앱 날씨 칸 말풍선에 '기상청·에어코리아').
// 휴대폰에서 바로 못 불러서(키가 드러나고 CORS 없음) 이 함수가 대신 받아 넘긴다.
// 받는 것: 앱이 고른 시·군·구 이름과 그 대표 좌표(소수 둘째 자리, wx-places.js) — 저장·로그 안 함. 같은 칸·같은 시도는 이 함수 안 메모리에 잠깐(기상청 15분·에어코리아 30분) 둬서 호출 수를 아낀다.
// 비밀 값: DATA_GO_KR_KEY(공공데이터포털 '일반 인증키(Decoding)' — Supabase Edge Function secrets에만, 저장소·채팅·노트에 적지 않는다).
//   한 키로 두 서비스를 쓰려면 data.go.kr에서 '기상청_단기예보 ((구)_동네예보) 조회서비스'와 '한국환경공단_에어코리아_대기오염통계 현황'을 각각 활용 신청.
// 부르는 법: POST { ping: 1 } → { ok, v, key } · POST { lat, lon, pv, n } → { ok: true, t, feel, kind, label, pm, at } | { ok: false, why: 'nokey'|'bad'|'kma' }
//   pm은 미세먼지·초미세먼지 중 나쁜 쪽 등급 글('좋음'|'보통'|'나쁨'|'매우 나쁨'), 못 받으면 null — 날씨만 보여 준다.
const VERSION = '2026-12-12';
const ORIGINS = ['https://walson.co.kr', 'https://www.walson.co.kr', 'https://johnsongarage.co.kr', 'http://localhost', 'http://127.0.0.1'];
const SIDO = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];

function cors(req: Request) {
  const o = req.headers.get('origin') || '';
  const ok = ORIGINS.some((a) => o === a || o.startsWith(a + ':'));
  return { 'Access-Control-Allow-Origin': ok ? o : ORIGINS[0], 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' };
}
function key() { return (Deno.env.get('DATA_GO_KR_KEY') || '').trim().replace(/^["']|["']$/g, ''); }

// 위경도 → 기상청 격자(람베르트 정각 원추, 기상청 안내 공식)
function grid(lat: number, lon: number) {
  const RE = 6371.00877 / 5.0, D = Math.PI / 180, s1 = 30 * D, s2 = 60 * D, olon = 126 * D, olat = 38 * D;
  let sn = Math.tan(Math.PI * 0.25 + s2 * 0.5) / Math.tan(Math.PI * 0.25 + s1 * 0.5); sn = Math.log(Math.cos(s1) / Math.cos(s2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + s1 * 0.5); sf = Math.pow(sf, sn) * Math.cos(s1) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5); ro = RE * sf / Math.pow(ro, sn);
  let ra = Math.tan(Math.PI * 0.25 + lat * D * 0.5); ra = RE * sf / Math.pow(ra, sn);
  let th = lon * D - olon; if (th > Math.PI) th -= 2 * Math.PI; if (th < -Math.PI) th += 2 * Math.PI; th *= sn;
  return { nx: Math.floor(ra * Math.sin(th) + 43 + 0.5), ny: Math.floor(ro - ra * Math.cos(th) + 136 + 0.5) };
}
function kst(ms: number) { const d = new Date(ms + 9 * 36e5); const p = (n: number) => String(n).padStart(2, '0'); return { date: d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()), hh: p(d.getUTCHours()), mi: d.getUTCMinutes() }; }

const memo = new Map<string, { at: number; v: any }>();
async function cached(k: string, ttl: number, fn: () => Promise<any>) {
  const m = memo.get(k); if (m && Date.now() - m.at < ttl) return m.v;
  const v = await fn(); memo.set(k, { at: Date.now(), v }); if (memo.size > 400) memo.delete(memo.keys().next().value!); return v;
}
async function getJson(u: string) {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 7000);
  try { const r = await fetch(u, { signal: ac.signal }); const s = await r.text(); return JSON.parse(s); } finally { clearTimeout(t); }
}

// 초단기예보 — 매시 30분 발표(45분쯤부터 받을 수 있음), 앞으로 6시간 중 가장 가까운 시각
async function kma(nx: number, ny: number) {
  return cached('k' + nx + ',' + ny, 15 * 6e4, async () => {
    let ms = Date.now(); if (kst(ms).mi < 45) ms -= 36e5;
    const b = kst(ms);
    const u = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtFcst?serviceKey=' + encodeURIComponent(key()) +
      '&pageNo=1&numOfRows=60&dataType=JSON&base_date=' + b.date + '&base_time=' + b.hh + '30&nx=' + nx + '&ny=' + ny;
    const j = await getJson(u);
    const items: any[] = j?.response?.body?.items?.item || [];
    if (!items.length) throw new Error('kma ' + (j?.response?.header?.resultCode || '?'));
    const first = items.map((i) => i.fcstDate + i.fcstTime).sort()[0];
    const v: Record<string, number> = {};
    items.filter((i) => i.fcstDate + i.fcstTime === first).forEach((i) => { v[i.category] = Number(i.fcstValue); });
    return v;
  });
}
// 시군구별 실시간 평균 — 시도 하나에 시군구 줄 모두
async function air(sido: string) {
  return cached('a' + sido, 30 * 6e4, async () => {
    const u = 'https://apis.data.go.kr/B552584/ArpltnStatsSvc/getCtprvnMesureSidoLIst?serviceKey=' + encodeURIComponent(key()) +
      '&returnType=json&numOfRows=100&pageNo=1&searchCondition=HOUR&sidoName=' + encodeURIComponent(sido);
    const j = await getJson(u);
    return (j?.response?.body?.items || []) as any[];
  });
}
function grade(pm10: number, pm25: number) {
  const g10 = isNaN(pm10) ? -1 : pm10 <= 30 ? 0 : pm10 <= 80 ? 1 : pm10 <= 150 ? 2 : 3;
  const g25 = isNaN(pm25) ? -1 : pm25 <= 15 ? 0 : pm25 <= 35 ? 1 : pm25 <= 75 ? 2 : 3;
  const g = Math.max(g10, g25); return g < 0 ? null : ['좋음', '보통', '나쁨', '매우 나쁨'][g];
}
// 체감 온도 — 겨울은 기상청 바람냉각 공식, 그 밖엔 기온 그대로
function feel(t: number, wsd: number) {
  const v = (wsd || 0) * 3.6;
  if (t <= 10 && v >= 4.8) { const p = Math.pow(v, 0.16); return 13.12 + 0.6215 * t - 11.37 * p + 0.3965 * t * p; }
  return t;
}

Deno.serve(async (req) => {
  const h = { ...cors(req), 'Content-Type': 'application/json' };
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return out({ ok: false, why: 'bad' }, 405);
  let b: any; try { b = await req.json(); } catch { return out({ ok: false, why: 'bad' }, 400); }
  if (b?.ping) return out({ ok: true, v: VERSION, key: !!key() });
  if (!key()) return out({ ok: false, why: 'nokey' });
  const lat = Math.round(Number(b?.lat) * 100) / 100, lon = Math.round(Number(b?.lon) * 100) / 100;
  if (!(lat > 32.5 && lat < 39 && lon > 124 && lon < 132.5)) return out({ ok: false, why: 'bad' }, 400);
  const pv = SIDO.indexOf(String(b?.pv)) >= 0 ? String(b.pv) : '', n = String(b?.n || '').slice(0, 12);
  const g = grid(lat, lon);
  let w: Record<string, number>;
  try { w = await kma(g.nx, g.ny); } catch (e) { console.log('kma', String(e).slice(0, 120)); return out({ ok: false, why: 'kma' }); }
  let pm: string | null = null;
  if (pv) try {
    const rows = await air(pv);
    const r = rows.find((x) => x.cityName === n) || rows.find((x) => n && (n.startsWith(x.cityName) || String(x.cityName).startsWith(n.replace(/[시군구]$/, ''))));
    if (r) pm = grade(parseFloat(r.pm10Value), parseFloat(r.pm25Value));
  } catch (e) { console.log('air', String(e).slice(0, 120)); }
  const t = w.T1H, pty = w.PTY | 0, sky = w.SKY | 0;
  if (!isFinite(t)) return out({ ok: false, why: 'kma' });
  const kind = pty === 3 || pty === 7 ? 'snow' : pty ? 'rain' : sky === 1 ? 'clear' : sky === 3 ? 'partly' : 'cloudy';
  const label = pty === 2 || pty === 6 ? '비/눈' : pty === 5 ? '빗방울' : pty === 7 ? '눈날림' : ({ clear: '맑음', partly: '구름 많음', cloudy: '흐림', rain: '비', snow: '눈' } as Record<string, string>)[kind];
  return out({ ok: true, t: Math.round(t), feel: Math.round(feel(t, w.WSD)), kind, label, pm, at: Date.now() });
});
