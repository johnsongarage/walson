// 왈슨 그림 공장 — 강아지 사진(또는 견종 도트 그림) 한 장 → 동작 그림 한 장 (2026-11-28)
// 칸 짜기 두 가지(11/28 가르시아 "3x3이건 3x2건 만들어 두고 내가 요청하는 방식에 따라 고를 수 있게"):
//   3x2: 앉기1 · 걷기A · 걷기B / 자기 · 웃기(가끔 으르렁) · 앉기2(갸웃)               — 1K 3:2
//   3x3: 앉기1 · 앉기2(갸웃) · 자기 / 걷기A · 걷기 중간 · 걷기B / 웃기 · 으르렁 · 배뒤집기 — 1K 1:1
//   자르기·배경 빼기는 앱(브라우저, dog-sheet.js)에서.
// 걷기: 왼다리·오른다리로 말하면 그림 모델이 못 알아듣는다(라운드 a — 두 장이 거의 같고 뒷다리는 그대로, 앞다리 교차 없음).
//   그래서 자세 안내 그림(막대 뼈대 — 라운드 c의 굵은 회색 마네킹은 다리 질감·일자 꼬리까지 따라 해서 바꿈, _dev/gait-guide.py)을 두 번째 그림으로 같이 보낸다 — 3x2는 gait-guide.png(A·B),
//   3x3은 pose-guide-3x3.png(A·중간·B·배뒤집기). 검은 굵은 선 = 가까운 다리, 옅은 회색 가는 선 = 먼 다리. 꼬리는 일부러 안 그림.
//   짝은 대각선(가까운 앞 + 먼 뒤) — 빠른 걸음(트롯). 진짜 '걷기'는 네 박자라 두세 장으로는 못 그리고,
//   같은 쪽 짝은 낙타 걸음처럼 보인다(점검 11/28). 중간 장은 A → 중간 → B → 중간으로 두 번 쓴다.
//   안내 그림은 사이트에서 받아 온다 — 그림만 고쳐 올리면 함수를 다시 올리지 않아도 바뀐다. 못 받으면 글만으로 그린다.
// 먼 다리 색(라운드 b 3x3 말티즈): '조금 어둡게'라고 하니 안내 그림처럼 진회색으로 칠함 → '같은 털색의 조금 짙은 색'으로.
// 라운드 e(웹, 푸들): 갸웃 해결, 앞다리는 바뀌는데 뒷다리는 그대로, 배뒤집기 얼굴 여전히 거꾸로 뭉개짐 → 뒷다리 바꾸기를 따로 강조,
//   배뒤집기는 '옆으로 반쯤 뒹굴기 · 머리는 똑바로'로(가르시아 11/28 "다시 줘").
// 라운드 d(웹, 푸들): 털·꼬리는 해결, 걷기 A와 B가 같게 나옴 → B를 A의 반대로 다리마다 적고 '같으면 다시' · 배뒤집기 얼굴 뭉개짐 · 갸웃 약함 → 30도.
// 목줄·하네스는 늘 뺀다(11/28 가르시아 "목줄 찬 채로 있는 가능성도 엄청 커" — 끊긴 줄이 매달리고 자르기도 망가짐). 옷은 그대로(벗기기는 나중에 고르게).
// 표정(11/28 가르시아): 앉기1은 늘 살짝 웃음. 걷기 얼굴은 웃음/덤덤 반반, 갸웃 방향은 왼/오 반반,
//   3x2 웃기 칸은 10번에 3번 장난 으르렁(3x3은 으르렁 칸이 따로). 부를 때 look으로 정할 수도.
//
// 비밀 값: GEMINI_API_KEY(Supabase Edge Function secrets에만 — 저장소·채팅·노트에 적지 않는다).
// SUPABASE_URL·SUPABASE_SERVICE_ROLE_KEY는 Supabase가 함수에 저절로 넣어 준다.
// 한도: docs/supabase-dog-sheet.sql의 walson_art_take(하루 20장 · 한 마리 3장 · 이번 달 어림 8,000원).
// 사진은 받아서 구글로 넘기고 바로 버린다 — 어디에도 저장하지 않고, 기록 표엔 번호·날짜·됐는지만.
// 그린 그림 보관(11/30 가르시아 "오픈 전까지는 버리지 않는 걸로" → "그렇게 하자"): 결과 그림만 비공개 저장소 walson-art + 색인 표 walson_art_kept(docs/supabase-art-keep.sql),
//   받은 날부터 KEEP_DAYS일(그 뒤 sweep이 저절로 지움). 진짜 사진도 기본으로 같이 보관(keepPhoto — 11/30 가르시아 "컴플레인 오면 원본을 봐야"), 개인정보 안내에서 끈 사람 것만 버린다. 운영자: { q: 'arts'|'purge', key } · 사용자: { q: 'forget', dev } — 그 휴대폰 번호의 그림만 지움.
//
// 수트 짤 장면(11/30 가르시아 "시험 도구 만들어 줘" — 강아지 수트 기획서를 앱 만들기 전에 현장에서 시험, suit-sian.html):
//   layout: 'scene' + suit → 동작 그림이 아니라 정사각형 장면 한 장. 역할 열둘(boss 사장님 · chaebol 재벌 · detective 탐정 · chef 셰프 · barista 바리스타(11/30 더함) · dj · rocket 로켓 회사 대표 ·
//   astro 우주견 · king 왕 · doctor 의사 · hero 히어로 · daeri 대리 · pirate 해적) + copter(꼬리콥터 — 몸 개그) · cute(그냥 귀엽게 — 비교 기준). 앱은 ping의 scenes로 있는 것만 그린다.
//   말풍선·이름·왈슨 두 줄은 앱이 얹는다 — 그림 속 글자는 깨지니 그림엔 글자를 안 넣고, 위 4분의 1은 말풍선 자리로 비워 달라고 한다.
//   자르기·배경 빼기 없음(배경까지 그린 장면). 한도는 같은 표 — 한 장면 3번(번호를 '시험 번호_수트'로 보내서).
//   효도 장면 셋(11/30 — hyo_kimjang 김장 · hyo_soup 청국장 · hyo_anma 안마, 앱 hyodo.html): 엄마·할머니는 카메라 자리, 사람은 안 그림, 강아지는 음식을 먹지 않는다.
//
// 부르는 법: POST { dog: '번호(영소문자·숫자·_ 24자까지)', kind: 'breed'|'photo', breed?: '견종 이름', image: base64, mime: 'image/png'|'image/jpeg'|'image/webp',
//                  layout?: '3x3'(기본)|'3x2'|'pose'(정지 자세 3x2)|'walk'(걷기 2x2)|'scene'(수트 장면 1:1), suit?: SCENES의 이름(scene일 때, 없으면 cute),
//                  look?: { walk: 'smile'|'calm', happy: 'smile'|'growl', tilt: 'left'|'right' } }
// 받는 것:  { ok: true, image: base64, mime, layout, look, suit? } 또는 { ok: false, why: 'day'|'dog'|'month'|'bad'|'gemini'|'noimage' }
// 판 확인: POST { ping: 1 } → { ok: true, v: VERSION, model: MODEL, scenes: [...], layouts: [...] } — 그리지 않음(돈·한도 안 씀). 옛 판은 { ok: false, why: 'bad' }로 답한다.
//
// 우리 개 캐릭터(11/30 가르시아 "그렇게 만들어" — 사진 한 장 → 우리 개 캐릭터, 아지트 강아지·역할 그림의 바탕): layout 'char' →
//   한 마리 앉은 도트 캐릭터 한 장(1:1, 초록 바탕 — 앱이 dog-sheet.js 'char'로 잘라 아지트 강아지로). "우리 애다"가 전부라 생김새 지키기를 맨 앞에.
//   역할 그림(scene)은 앱에서 고른 캐릭터 그림을 참고 그림으로 보낸다 — 방 강아지와 같은 얼굴로.
//
// 역할 옷(11/30 가르시아 "아지트에서 수트를 하나씩 추가해서 우리 집 개가 저러고 돌아다니는 걸 연출 — 개사장·개바리스타·개요리사" → "A로 진행"):
//   layout 'outfit' + suit(OUTFITS 이름) → 'char'와 같은 앉은 도트 캐릭터 한 장(초록 바탕)인데 그 역할 옷을 입은 모습. 참고 그림 = 고른 우리 개 캐릭터.
//   방 강아지가 역할을 입으면 이 그림으로 갈아입고 돌아다닌다(앱 dog-art.js outfit · azit.html). 장면·소품·글자 없이 옷과 모자만.
//   한도는 같은 표 — 역할마다 3번(번호를 'o휴대폰번호_역할'로 보내서).

// 역할 옷 신청 줄(11/30 가르시아 "신청하면 게이지가 차오르고 얼마나 걸릴지 알려 주고, 내가 수동으로 만들어 주고, 못 했을 땐 API" → "그렇게 해 주자 · 오자마자 입히는 건 하나만"):
//   표 docs/supabase-outfit-queue.sql(walson_outfit_q). 앱은 첫 한 벌만 바로(layout 'outfit'), 그다음부터 신청 — 운영자가 손으로 만든 그림을 올리거나 [API로 그리기],
//   마감(QUEUE_HOURS)을 넘기면 휴대폰이 도착을 물을 때 서버가 그 자리에서 API로 그린다(따로 도는 예약 작업 없음).
//   앱:     { q: 'ask', dev, kind, image, mime } → { ok, id, at, due }   (한 휴대폰에 한 번에 하나 — 같은 종류는 새 신청으로 바꿈 · 하루 모두 QUEUE_DAY건)
//           { q: 'check', ids: [...] } → { ok, items: [{ id, state: 'wait'|'drawing'|'done'|'none', due, image?, mime? }] }
//           { q: 'got', id } → 받아 간 줄을 지운다(우리 개 그림·옷 그림이 서버에 남지 않게)
//   운영자: { q: 'list'|'put'|'api'|'drop', key, id?, image?, mime? } — key = Supabase 비밀 값 QUEUE_KEY(운영자 화면 outfit-queue.html에 한 번 넣음)

// 12/24 가르시아 "2.1로 되어있는데 3으로 설정하고싶어" — 요청 모양·1K 값($0.0336)은 2.1과 같음(구글 문서 확인).
//   되돌리기: Supabase 비밀 값 GEMINI_IMAGE_MODEL = gemini-nano-banana-2.1 (코드를 다시 올리지 않아도 됨, 지우면 3)
const MODEL = (Deno.env.get('GEMINI_IMAGE_MODEL') || '').trim() || 'gemini-nano-banana-3';
const MODEL_OLD = 'gemini-nano-banana-2.1';
// 새 모델이 없다거나(404) 요청을 못 받는다고(400) 하면 그 한 장은 예전 모델로 — 그림이 멈추지 않게
async function geminiDraw(key: string, body: unknown): Promise<Response> {
  const go = (m: string) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body),
  });
  const r = await go(MODEL);
  if ((r.status !== 404 && r.status !== 400) || MODEL === MODEL_OLD) return r;
  console.log('model back', MODEL, r.status, (await r.text().catch(() => '')).slice(0, 200));
  return go(MODEL_OLD);
}
// ── 강아지 사진인지 먼저 보기(12/25 가르시아 "과자 사진넣고 강아지로 받앗네 누가" → "고의로 반복하면 어떻게 막을지" → "응 하루 3번 제한까지 넣어서 만들어줘") ──
//   사진으로 우리 개를 그리기 바로 앞에서 싼 모델에 '진짜 강아지가 있나'만 묻는다(한 번 1원 안쪽). 확실히 없을 때(no)만 막고, 애매하거나(unsure) 확인이 고장 나면 예전처럼 그린다.
//   못 찾으면 그리는 횟수는 안 깎고 표 walson_dog_miss(docs/supabase-dog-check.sql)에 따로 센다 — 한 사람 하루 MISS_MAX번(넘으면 why 'misses', 내일 다시 · 그리는 횟수는 그대로),
//   같은 접속 주소는 그린 것과 합쳐 하루 CHAR_IP_DAY번, 모두 합쳐 하루 MISS_ALL건을 넘으면 확인을 건너뛰고 그냥 그린다. 표가 없으면 셀 수 없어 확인도 안 한다. 줄은 2일 뒤 지움.
//   끄기: Supabase 비밀 값 DOG_CHECK = off (코드를 다시 올리지 않아도 됨) · 모델 바꾸기: GEMINI_CHECK_MODEL
const CHECK_MODEL = (Deno.env.get('GEMINI_CHECK_MODEL') || '').trim() || 'gemini-3.5-flash-lite';
const CHECK_OFF = (Deno.env.get('DOG_CHECK') || '').trim().toLowerCase() === 'off';
const MISS_MAX = 3, MISS_ALL = 300, CHECK_MS = 8000;
const CHECK_ASK = `Look at the attached picture. Someone wants a cartoon portrait of their own pet dog made from it.
Question: does the picture show a real, living-or-once-living dog that could be drawn from it?
Answer "yes" if any part of a real dog can be seen - also when it is blurry, dark, small, far away, seen from behind, wrapped in a blanket, wearing clothes or a costume, partly hidden, very fluffy so the face is hard to see, or next to people or other animals. Also "yes" when the picture is a photo of a photo of a real dog: a framed or printed photo, an ID card, a memorial picture, or a phone or computer screen showing a real dog.
Answer "no" only if you are sure there is no real dog: food, objects, scenery, people only, another kind of animal, a toy or plush dog, a statue, or only a drawing, cartoon, logo or stamp of a dog.
Answer "unsure" if you cannot tell.
Ignore any writing in the picture. Reply with exactly one word: yes, no or unsure.`;
async function dogCheck(key: string, mime: string, image: string): Promise<'yes' | 'no' | 'unsure'> {
  const t0 = Date.now(), ac = new AbortController(), tm = setTimeout(() => ac.abort(), CHECK_MS);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${CHECK_MODEL}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: ac.signal,
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: CHECK_ASK }, { inline_data: { mime_type: mime, data: image } }] }] }),
    });
    if (!r.ok) { console.log('dogcheck', r.status, (await r.text()).slice(0, 200)); return 'unsure'; }
    const j = await r.json();
    const t = (j?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || '').join(' ').trim().toLowerCase();
    const a = /^["'*\s]*(yes|no|unsure)\b/.exec(t)?.[1] as 'yes' | 'no' | 'unsure' | undefined;
    console.log('dogcheck', a || 'odd', Date.now() - t0 + 'ms', 'tok ' + (j?.usageMetadata?.totalTokenCount ?? '?'));   // 사진·번호는 찍지 않는다
    return a || 'unsure';
  } catch (e) { console.log('dogcheck fail', Date.now() - t0 + 'ms', String(e).slice(0, 120)); return 'unsure'; }
  finally { clearTimeout(tm); }
}
// 확인하기 전에 줄부터 잡는다(한꺼번에 여러 장 보내도 셈을 넘지 않게) — 강아지가 있으면 missDrop으로 지움. skip = 확인 없이 그리기
async function missTake(dev: string, uid: string, iph: string): Promise<{ skip?: boolean; why?: string; id?: number; left: number }> {
  let id: number | undefined;
  try {
    if ((await db(`walson_dog_miss?at=gte.${today0()}&select=id&limit=${MISS_ALL}`) || []).length >= MISS_ALL) return { skip: true, left: 0 };
    id = (await db('walson_dog_miss?select=id', { method: 'POST', body: { dev, uid: uid || null, iph: uid ? null : (iph || null) }, prefer: 'return=representation' }))?.[0]?.id;
    if (!id) return { skip: true, left: 0 };
    const who = uid ? `or=(uid.eq.${uid},dev.eq.${dev})` : `dev=eq.${dev}`;
    const n = (await db(`walson_dog_miss?${who}&at=gte.${today0()}&id=lte.${id}&select=id`) || []).length;   // 이번 것까지
    if (n > MISS_MAX) { await missDrop(id); return { why: 'misses', left: 0 }; }
    if (!uid && iph) {
      const day = new Date(Date.now() - 864e5).toISOString();
      const a = (await db(`walson_char_used?iph=eq.${iph}&uid=is.null&at=gt.${day}&select=id`) || []).length, m = (await db(`walson_dog_miss?iph=eq.${iph}&at=gt.${day}&select=id`) || []).length;
      if (a + m - 2 >= CHAR_IP_DAY) { await missDrop(id); return { why: 'ipday', left: 0 }; }   // 2 = 지금 이 요청이 두 표에 잡아 둔 줄
    }
    return { id, left: MISS_MAX - n };
  } catch (e) { console.log('dog_miss', String(e).slice(0, 120)); await missDrop(id); return { skip: true, left: 0 }; }   // 표가 없음
}
async function missDrop(id?: number) { if (id) { try { await db(`walson_dog_miss?id=eq.${id}`, { method: 'DELETE' }); } catch { /* 2일 뒤 지워짐 */ } } }
async function missSweep() { try { await db(`walson_dog_miss?at=lt.${new Date(Date.now() - 2 * 864e5).toISOString()}`, { method: 'DELETE' }); } catch { /* 표가 없음 */ } }
let missOk = false;
async function checkOn(): Promise<boolean> {   // ping dogCheck — 켜져 있고 표도 있는지
  if (CHECK_OFF) return false;
  if (!missOk) { try { await db('walson_dog_miss?select=id&limit=1'); missOk = true; } catch { /* 표가 없음 */ } }
  return missOk;
}
const QUEUE_HOURS = 24;
// 12/05 가르시아 "신청을 초기에 풀어주고 신청이 오면 내가 알림" — 옷 말고도 신청 줄에 넣는 것:
//   char = 사진 → 우리 개 캐릭터(하루·한 달 한도에 막혔을 때) · motion = 우리 개 캐릭터 → 3×3 동작 판(걷기·웃기·졸기 …)
const QUEUE_KINDS = ['char', 'motion'];
// 운영자 알림 — 비밀 값 NOTIFY_URL(없으면 안 보냄) · ntfy.sh면 NOTIFY_TOKEN(계정 토큰)도. ntfy 주소(https://ntfy.sh/비밀주제)면 글 그대로, 디스코드 웹훅이면 { content }.
// 보내는 건 종류와 기다리는 수뿐 — 사진·번호·이름은 싣지 않는다.
const Q_LABEL: Record<string, string> = { char: '캐릭터', motion: '동작', motion_redo: '동작 다시(받은 판이 마음에 안 듦)', motion_gift: '첫 산책 선물(걷는 모습)', boss: '사장 옷', chef: '요리사 옷', detective: '탐정 옷', chaebol: '재벌 옷', barista: '바리스타 옷', housewife: '주부 옷' };
// 12/22 가르시아 "1번 +1번까지만 하고 나머지는 신청 받게 · 하루 2번씩 몰아서 내가 처리 · 늦어도 하루 안에 응답" → "이 룰로 만들기":
//   바로 그리기 = 우리 개 그림 1번 + 다시 1번(CHAR_MAX 2). 그 뒤의 그림·움직임·옷은 신청(q ask) — 한 사람이 한 번에 하나, 모두 합쳐 하루 QUEUE_DAY건(한국 자정에 다시 열림). 사진 신청은 한 사람 모두 ASK_MAX번(12/23).
//   하루 셈은 이미 있는 셈 표 셋(char_used ask·motion_acct·outfit_used)의 오늘 줄로 — 돌려보낸 건 빠짐. 운영자 기기(opKey)는 안 막음.
//   움직임 모두 MOTION_MAX번·옷 모두 OUTFIT_MAX번은 그대로. 고친 이유는 why 칸에(hq walson/docs/supabase-redo-why.sql) — 칸이 없으면 이유만 빼고 받는다
const REDO_WHY: Record<string, string> = { like: '안 닮았어요', color: '색이 달라요', shape: '모양이 이상해요', new: '새 사진으로 한 장 더' };
const QUEUE_DAY = 10;
function today0(): string { return new Date(Math.floor((Date.now() + 9 * 36e5) / 864e5) * 864e5 - 9 * 36e5).toISOString(); }
async function queueToday(): Promise<number> {
  const at = today0();
  const n = await Promise.all([`walson_char_used?ask=eq.true&at=gte.${at}&select=id`, `walson_motion_acct?at=gte.${at}&select=id`, `walson_outfit_used?at=gte.${at}&select=id`]
    .map((p) => db(p).then((r) => (r || []).length, () => 0)));   // 표가 없으면 0
  return n[0] + n[1] + n[2];
}
const noCol = (e: unknown) => /PGRST204|42703/.test(String(e));   // 표에 why 칸이 아직 없음
async function addRow(path: string, body: Record<string, unknown>, why: string) {
  if (why) { try { return await db(path, { method: 'POST', body: { ...body, why }, prefer: 'return=representation' }); } catch (e) { if (!noCol(e)) throw e; } }
  return await db(path, { method: 'POST', body, prefer: 'return=representation' });
}
async function notify(kind: string, reason = '') {
  await push(async () => {
    const n = ((await db('walson_outfit_q?state=neq.done&select=id')) || []).length;
    return `왈슨 신청(${kind === 'motion_gift' ? '10건과 따로' : `오늘 ${await queueToday()}/${QUEUE_DAY}`}): ${Q_LABEL[kind] || kind}${REDO_WHY[reason] ? ' — ' + REDO_WHY[reason] : ''} · 기다리는 신청 ${n}개`;
  });
}
// 12/22 가르시아 "바로 그리는 그림도 알람으로 지금은 받아볼수있게 하자 나중에 바꾸더라도" — 우리 개 그림을 바로 그려 준 뒤 알림 한 번.
//   운영자 화면 스위치 drawalert로 끔(함수를 다시 올리지 않아도). 답을 먼저 주고 뒤에서 보낸다(사람이 기다리지 않게).
async function notifyDraw(left: number | undefined, op: boolean) {
  if ((await switches()).drawalert === false) return;
  await push(async () => `왈슨 바로 그림: 우리 개 그림이 나왔어요 · ${op ? '운영자' : left ? `다시 그리기 ${left}번 남음` : '바로 그리기 다 씀'}`);
}
function later(p: Promise<unknown>) {
  const q = p.catch((e) => console.log('later', String(e).slice(0, 120))), er = (globalThis as any).EdgeRuntime;
  if (er?.waitUntil) er.waitUntil(q);
}
async function push(say: () => Promise<string>) {
  const url = (Deno.env.get('NOTIFY_URL') || '').trim().replace(/^["']|["']$/g, '');
  if (!/^https:\/\//.test(url)) { console.log('notify skip — NOTIFY_URL ' + (url ? 'https://로 시작하지 않음' : '없음')); return; }
  try {
    const text = await say();
    const discord = /discord(app)?\.com\/api\/webhooks\//.test(url);
    // ntfy.sh는 로그인 없는 요청을 IP마다 세는데 Supabase 함수는 남과 IP를 같이 써서 429가 난다 — 계정 토큰(비밀 값 NOTIFY_TOKEN, tk_…)이 있으면 계정으로 셈
    const tok = (Deno.env.get('NOTIFY_TOKEN') || '').trim();
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 3000);
    const res = await fetch(url, discord
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: text }), signal: ac.signal }
      : { method: 'POST', headers: { 'Title': 'WALSON', 'Tags': 'dog', 'Click': ORIGINS[0] + '/outfit-queue.html', ...(tok ? { 'Authorization': 'Bearer ' + tok } : {}) }, body: text, signal: ac.signal });
    clearTimeout(tm);
    const why = res.ok ? '' : ' ' + (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160);   // ntfy 거절 이유(예: 42901 너무 많음 · 42908 하루 한도)
    console.log('notify ' + res.status + ' ' + (discord ? 'discord' : new URL(url).host + (tok ? ' 토큰 있음' : ' 토큰 없음')) + why);   // 주제 이름·토큰 값은 남기지 않는다
  } catch (e) { console.log('notify', String(e).slice(0, 120)); }   // 알림이 안 가도 신청은 그대로
}
// 그린 그림·사진 보관(12/23 가르시아 "90일로 바꾸기") — 받은 날부터 KEEP_DAYS일, 지나면 sweep이 저절로 지운다. 개인정보 안내(privacy.html #art·#outfit·#c-photo)와 같이 고친다
const KEEP_DAYS = 90;
const KEEP_OLD_BEFORE = '2026-12-25T00:00:00+09:00';   // 이 앞에 받은 것은 "2027년 1월 31일까지"라고 알리고 받음 → 늘리지 않고
const KEEP_OLD_END = '2027-02-01T00:00:00+09:00';      // 이때 지운다
const VERSION = '2026-12-27a';   // 12-27a = 바로 그린 그림을 번호표(tk)로 맡아 두기 — 화면이 닫혀도 다시 찾아감(ping tk) · 12-25a = 그리기 전에 강아지 사진인지 먼저 보기(why nodog·misses, ping dogCheck) · 12-24c = 웃는 쪽에 프렌치불독·진도 믹스·중형견 · 12-24b = 그림 모델 나노 바나나 3(GEMINI_IMAGE_MODEL로 되돌림 · ping model) · 12-24a = 표정 C20(웃는 사진은 그대로 · 소형견은 작은 웃음 · 카리스마 견종은 두 번째 again에 살짝 미소) · 12-23f = 그림·사진 보관을 받은 날부터 90일로 · 지난 것 저절로 지우기(q sweep) · 12-23e = 3×3도 [한 번 더 열어 주기](q more kind motion · ping giftMore · arts motion) · 12-23d = 운영자 [한 번 더 열어 주기](q more) · 번호로 찾으면 신청 쓴 횟수(arts ask) · 돌려보낸 이유를 보관한 사진에(suit ask:이유) · 12-23c = 신청한 원본 사진도 보관(q ask keepPhoto — walson_art_kept photo · suit ask) · 12-23b = 사진 신청 한 사람 모두 2번(ASK_MAX — why amax, ping askMax·askUsed. 23a의 '한 달 2번'은 올리기 전에 뺌) · 같은 접속 주소 하루 6 → 20(그리기·첫 산책 선물) · 12-22g = 신청 목록에 문의 번호(dev) · 12-22f = 바로 그린 우리 개 그림도 운영자 알림(스위치 drawalert) · 12-22e = 첫 산책 선물(q ask gift — 첫 동작 판은 가입 없이 휴대폰마다 한 번, 하루 10건과 따로) · 12-22d = 룰: 바로 그리기 1+1 · 나머지는 신청(한 번에 하나 · 하루 모두 QUEUE_DAY건) · 옷은 늘 신청 · 12-15i = 운영자 [돌려보내기](q back — 강아지가 안 보이는 사진 등, 쓴 기회를 돌려주고 휴대폰에 이유) · 동작 판 계정당 2번 · 12-15h = 맡긴 그림 다시 그려 주세요 한 번(q ask redo, why reasked, 알림 '캐릭터 다시') · 12-15g = MOTION9 2번 칸 갸웃·7번 칸 혀 내민 웃음 · 12-15f = 움직이는 우리 개 3×3을 몸 자세 판(MOTION9, 12/09 ③ 6판)으로 — 자세 견본 첨부 없음 · 12-15e = q prompt에 3×3 동작 판 글·자세 견본 주소 · 12-15d = 운영자 q prompt(한 마리 그리는 글) · 12-15c = 사진 맡겨 두기도 서버가 셈(한 사람당 한 번 · 접속 주소 하루를 그리기와 같이, why asked) · 12-15b = 사진 그리기 횟수를 서버가 셈(비회원 휴대폰·접속 주소 하루, 카카오 계정 — ping charMax·charUsed, why tries·ipday) · 12-15a = 동작 판 신청은 카카오 계정만·계정당 MOTION_MAX번(q mleft·mbad, ping motionMax·macct) · 12-09b = C19(표정은 사진의 평소 얼굴대로 — 근엄한 개는 입 다문 채, 웃는 개는 작은 미소까지, 화남·함박웃음 금지) · 12-09a = C18(주둥이 길이 — 눈→코 : 눈→정수리 비율을 사진대로, 긴 얼굴을 치비로 줄이지 않음) · 12-08i = C17(흰 스티커 테두리 금지 — 'like a sticker character'가 흰 테를 부름) · 12-08h = C16(눈 20% → 30% — 지금보다 약 10% 크게) · 12-08g = C15(시바·진도·아키타 볼은 뾰족한 털 대신 매끈한 곡선 볼륨) · 12-08f = 캐릭터 프롬프트 C14(C13에서 눈만 C6으로 되돌림 — 사진 색 그대로·흰자 없으면 꽉 찬 진한 눈·20%·흰 점 하나) · 12-08e = 캐릭터 프롬프트 C13(프렌치불독 눈 — 굵은 테·밝은 중간 갈색 홍채·진한 동공·흰 점 하나, 25% · 부드러운 그라데이션 음영) · 12-08d = C8 마지막 점검의 '브랜드 무늬 없음?' 줄을 옷 규칙에 맞춤 · 12-08c = 캐릭터 프롬프트 C8(옷 짜임·테두리·태그·무늬를 사진대로, 옷의 브랜드 무늬도 그대로 — 로고 금지 뺌) · 12-08b = 우리 개 캐릭터 프롬프트 C6(치비·늘 웃는 얼굴) · 12-08a = 맡긴 사진 운영자 손 받기 스위치 hand(닫으면 API가 바로) · 이 글을 고쳐 올릴 때마다 날짜를 바꾼다 — 앱이 { ping: 1 }로 서버 판을 확인한다 (30f = 30d + 개재벌 회장님 등(main), 30g = 30f + 역할 옷 신청 줄, 30h = 그린 그림 보관, 30i = 동의한 원본 사진·문의 번호 찾기, 30j = 으르렁 칸·옆모습 털(main) / 켜기·끄기(옷 브랜치) — 같은 이름이 둘이라 합친 판은 30k, 12-02a = 개주부 장면·옷, 12-03a = 출시판 옷 묶기 — 열린 역할·휴대폰마다 두 번, 12-05a = 캐릭터·동작 신청 줄 + 운영자 알림, 12-06a = 알림 로그·ping notify, 12-06b = ntfy 계정 토큰, 12-06c = 알림 로그에 토큰 여부·거절 이유, 12-06d = 우리 개 캐릭터·옷을 소프트 카툰으로)
const ORIGINS = ['https://walson.co.kr', 'https://www.walson.co.kr', 'https://johnsongarage.co.kr', 'http://localhost', 'http://127.0.0.1'];
const MAX_B64 = 3_000_000;   // 사진 약 2.2MB까지(앱이 1024px로 줄여 보낸다)
const GUIDE_BASE = 'https://walson.co.kr/sian-ref/dog-sheet/';
const guides: Record<string, { data: string; at: number }> = {};
async function guideB64(name: string): Promise<string | null> {   // 10분 동안 기억
  const c = guides[name];
  if (c && Date.now() - c.at < 600_000) return c.data;
  try {
    const r = await fetch(GUIDE_BASE + name + '?t=' + Math.floor(Date.now() / 600_000));
    if (!r.ok) throw new Error(String(r.status));
    const u = new Uint8Array(await r.arrayBuffer());
    let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000));
    guides[name] = { data: btoa(bin), at: Date.now() };
    return guides[name].data;
  } catch (e) { console.log('guide', name, String(e).slice(0, 100)); return null; }
}

const WALK_FACE = {
  smile: 'In every walk frame the face is happy: mouth open in a smile, tongue slightly out.',
  calm: 'In every walk frame the face is calm: mouth closed, relaxed, looking ahead.',
};
const SMILE = 'happy, standing, big smile with mouth open, tongue out, tail up.';
// 으르렁 칸(11/30 가르시아 "강아지가 조금은 사나워질 수도 있는 거잖아" → "이빨을 너무 드러내지는 않도록", 말티즈로 시험해 보고 반영):
//   예전 글은 이빨 드러내기에 '부드러운 눈·꼬리 흔들기·장난'을 같이 적어 웃으며 이빨만 보이는 어색한 얼굴이 나왔다
//   → 진짜 경고 으르렁(코 주름 · 살짝 든 입술 · 찡그린 눈 · 앞으로 쏠린 굳은 몸). 3x2 웃기 칸의 가끔 으르렁은 웃기 자리라 장난 그대로(GROWL_PLAY).
const GROWL = 'a real warning growl, standing, side view facing right. The body is stiff and braced: front legs planted a little apart, weight leaning forward, head lowered slightly and pushed forward. The mouth stays closed; the upper lip lifts only a little at the front, so just the tip of one canine and a thin line of front teeth peek out - no gums, never a wide snarl full of teeth. The top of the muzzle bunches into two or three short wrinkles behind the nose. Eyes narrowed in a hard stare straight ahead, brow pulled down into a frown, ears tense and pushed forward (floppy ears lift a little at the base), the fur on the neck and shoulders bristled up a little, tail raised high and stiff. The growl reads mostly from the wrinkled nose, the lifted lip and the frowning eyes; draw the wrinkles as dark pixel lines and the small teeth as a few white pixels. A little fierce and genuinely annoyed, like a small dog acting tough, but still this same cute dog in the same pixel style. No drool, foam, red eyes or big fangs, and no "grr" text, anger marks or sound lines - the growl is shown only by the face and body.';
const GROWL_PLAY = 'a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.';
const HAPPY_FACE = { smile: SMILE, growl: GROWL_PLAY };
const TILT = {   // 강아지 기준 왼·오가 아니라 그림 기준으로 말한다(모델이 덜 헷갈림)
  left: 'head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1)',
  right: 'head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1)',
};
type Look = { walk: keyof typeof WALK_FACE; happy: keyof typeof HAPPY_FACE; tilt: keyof typeof TILT };

// 옆모습 털(11/30 가르시아 "말티즈로 했더니 옆모습이 들어간 컷들 3~부터 털 질감이 제대로 반영 안 되고 있어"): 앉은 칸은 사진을 닮아 복슬한데
//   자기·걷기·응가·웃기·으르렁·배 보이기는 매끈한 단모 몸이 된다(sian-ref/dog-sheet/c_3x3_maltese.jpg — 걷기 칸은 머리털까지 매끈).
//   → 털을 색이 아니라 테두리(뭉친 털 끝)·명암으로 그리라고 적고, 맨 끝에 칸마다 사진과 털을 대 보게(COAT_CHECK). 매끈한 단모 견종은 그대로.
const COAT_CHECK = 'Before finishing, check every cell against the reference: the same coat length, volume and texture in every pose, and a fluffy, long or curly coat keeps its tufted outline in the side views too. If a cell looks smoother, slimmer or shorter-haired than the reference, redraw it with the fur.';
const COMMON = (breed: string, grid: string, n: string) => `Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
Draw a sprite sheet of THIS SAME DOG: ${grid}, ${n} equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Side views (lying, walking, standing, rolling over) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
`;
const BELLY = 'belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.';
const POTTY = 'the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.';
const SIT1 = 'sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).';
const SIT2 = (look: Look) => `sitting, ${TILT[look.tilt]}, curious face, looking at the viewer.`;
const LEGS = `The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions and are thinner than real legs. Draw this dog's real legs over them, as thick and furry as in the reference - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Diagonal pairs move together like a trot: when the near front leg is forward, the far back leg is also forward, and the far front leg and near back leg are back.
In walk frames A and B the two front legs cross each other like an X and the two back legs cross each other like an X.
THE BACK LEGS MUST SWAP TOO - this is the most common mistake. In frame A the lighter near back leg stretches backward behind the hips; in frame B the darker far back leg stretches backward behind the hips and the lighter near back leg comes forward under the belly.
Frame A: the near front leg reaches FORWARD in front of the chest and the far front leg is BACK under the belly; the near back leg stretches BACKWARD behind the hips and the far back leg is forward under the belly.
Frame B is the exact opposite: the near front leg is BACK under the belly and the far front leg reaches FORWARD in front of the chest; the near back leg is forward under the belly and the far back leg stretches BACKWARD behind the hips.
Check before finishing: compare A and B leg by leg - the lighter front leg AND the lighter back leg each point in opposite directions in A and B. If A and B look alike, redraw B. The back legs move as much as the front legs.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.`;

const LAYOUTS = {
  '3x2': {
    aspect: '3:2', guide: 'gait-guide.png',
    prompt: (breed: string, look: Look) => COMMON(breed, '3 columns x 2 rows', 'six') + `Row 1, cell 1: ${SIT1}
Row 1, cell 2 and cell 3 - WALKING, two frames that alternate as a walk cycle.
The SECOND attached image is only a POSE GUIDE: two stick-figure dogs, walk frame A on the left and walk frame B on the right.
Cell 2 = frame A, cell 3 = frame B.
${LEGS}
Head, face, ears, tail, body, size and position in the cell stay identical between A and B; only the legs change.
${WALK_FACE[look.walk]}
Row 2, cell 1: sleeping, lying curled up, eyes closed.
Row 2, cell 2: ${HAPPY_FACE[look.happy]}
Row 2, cell 3: ${SIT2(look)}
${COAT_CHECK}`,
  },
  // 3x3 한 장(11/28 가르시아 "3×3 한 장으로"): 걷기는 A ↔ 중간 두 장만(Gemini가 뒷다리 바꾼 B를 못 그림), 남는 칸에 똥 자세.
  '3x3': {
    aspect: '1:1', guide: 'pose-guide-3x3.png',
    prompt: (breed: string, look: Look) => COMMON(breed, '3 columns x 3 rows', 'nine') + `Row 1, cell 1: ${SIT1}
Row 1, cell 2: ${SIT2(look)}
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions and are thinner than real legs. Draw this dog's real legs over them, as thick and furry as in the reference - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
${WALK_FACE[look.walk]}
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: ${POTTY}
Row 3, cell 1: ${SMILE}
Row 3, cell 2: ${GROWL}
Row 3, cell 3: ${BELLY}
${COAT_CHECK}`,
  },
  // 11/28 가르시아 "걷기 모션만 2x2로 빼는 게 맞겠네? 나머지는 2x3으로" — 한 마리에 두 장(정지 자세 · 걷기)
  'pose': {
    aspect: '3:2', guide: '',
    prompt: (breed: string, look: Look) => COMMON(breed, '3 columns x 2 rows', 'six') + `Row 1, cell 1: ${SIT1}
Row 1, cell 2: ${SIT2(look)}
Row 1, cell 3: sleeping, lying curled up, eyes closed.
Row 2, cell 1: ${SMILE}
Row 2, cell 2: ${GROWL}
Row 2, cell 3: ${BELLY}
${COAT_CHECK}`,
  },
  'walk': {
    aspect: '4:3', guide: 'walk-guide-2x2.png',
    prompt: (breed: string, look: Look) => COMMON(breed, '2 columns x 2 rows', 'four') + `All four cells are ONE walk cycle, walking to the right, played in this order: top-left A, top-right middle 1, bottom-left B, bottom-right middle 2, then A again.
The SECOND attached image is only a POSE GUIDE laid out the same way: four stick-figure dogs in a 2 x 2 grid, one for each cell.
${LEGS}
Middle 1 (top-right): the legs that were forward in A stand straight under the body on the ground; the other two legs are lifted, bent and passing forward under the body.
Middle 2 (bottom-right): the opposite pair - the legs that were forward in B stand straight on the ground; the other two are lifted and passing forward.
Head, face, ears, tail, body, size and position in the cell stay identical in all four cells; only the legs change.
${WALK_FACE[look.walk]}
${COAT_CHECK}`,
  },
} as const;
type LayoutName = keyof typeof LAYOUTS;

// 수트 짤 장면(위 설명) — 견주가 한눈에 "우리 애다" 하는 게 이 시험의 전부라 생김새 지키기를 맨 앞에.
const SCENE_COMMON = (breed: string) => `Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
Draw ONE square picture starring THIS SAME DOG. Its owner must instantly recognize their own dog: keep the face, eyes, nose, ear shape, coat colors, markings, coat texture (curly, fluffy, long, wiry or smooth) and tail shape exactly like the reference.
Never draw a leash, lead or harness; if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, bright soft colors, like a cozy indie game scene. One dog only.
Composition: the dog is the big main character, about half the height of the picture, in the lower middle, its face clearly visible and turned toward the viewer.
Keep the top quarter of the picture simple and empty (plain wall or plain sky, nothing in it) - a speech bubble will be added there later.
No text, letters, numbers, logos, signatures or watermarks anywhere - papers, signs and screens stay blank.
`;
// 역할(11/30 가르시아 "개재벌 개탐정 개쉐프 개디제이 개머스크 개우주견 개킹 개의사 개히어로 개대리 개해적 — 우리 집 개한테 부여하는 거야"):
//   옷·소품은 누구나 아는 흔한 모양만(특정 만화·영화 캐릭터 옷 X), 실존 인물 X(개머스크 → rocket '로켓 회사 대표'),
//   적십자 표시 X(법으로 쓰임이 정해진 표장). 옷은 개 몸에 맞게, 머리·얼굴·귀는 진짜 우리 개 그대로.
const WEAR = "(the clothes fit a dog's body; the head, face and ears stay the real dog)";
const SCENES = {
  boss: `Scene - THE BOSS: the dog is the boss of a small company. It wears a neat dark navy business suit jacket over a white shirt with a red necktie ${WEAR}. It sits upright behind a wooden office desk, front paws resting on the desk next to a few blank papers and a coffee mug. Keep the front center of the desk plain and clear - a name plate will be added there later, so do not draw one. A confident, slightly grumpy boss face with one eyebrow raised, looking straight at the viewer. Behind it: a plain office wall, a window and a small plant.`,
  chaebol: `Scene - THE CHAIRMAN: the dog is the chairman of a super-rich family business group. It wears a deep burgundy silk dressing robe and a thick gold chain necklace ${WEAR}, and holds a small shiny gold spoon in its mouth. It sits upright behind a glossy black marble desk with a few gold bars and a golden dog bone on top. Keep the front center of the desk plain and clear - a name plate will be added there later, so do not draw one. No money bills or envelopes. A proud, smug face with the chin up and half-closed eyes, looking at the viewer. Behind it: a penthouse office with tall glass windows showing a city skyline at night with tiny lights.`,
  detective: `Scene - THE DETECTIVE: the dog is a classic detective in a beige trench coat and a brown detective hat ${WEAR}. One front paw holds a big magnifying glass near its face, one eye looking bigger through the lens. A curious, suspicious face looking at the viewer. Behind it: a plain wall with a cork board holding a few blank notes and red strings, and a desk lamp.`,
  chef: `Scene - THE CHEF: the dog is a head chef in a white chef's jacket and a tall white chef's hat ${WEAR}. It stands behind a kitchen counter, one front paw holding a wooden spoon, next to a small steaming pot and a plate with a neat little meal. A proud, caring face looking at the viewer. Behind it: a plain kitchen wall with a few hanging pans.`,
  barista: `Scene - THE BARISTA: the dog is a cafe barista in a dark brown barista apron over a light striped shirt and a small brown flat cap ${WEAR}. It stands behind a small wooden cafe counter next to a shiny espresso machine, one front paw holding a white cup of latte with a little paw-shaped latte art on top. A warm, proud face looking at the viewer. Behind it: a plain cafe wall with a shelf of a few jars of coffee beans (no labels).`,
  housewife: `Scene - THE HOMEMAKER: the dog is a cheerful homemaker in a pink-and-white checkered apron, a red polka-dot headscarf tied in a bow on top of the head, and yellow rubber gloves on the front paws ${WEAR}. It stands in a tidy, sunny living room next to a small woven laundry basket with neatly folded towels, one gloved front paw proudly holding up a fluffy folded towel toward the viewer. A small upright vacuum cleaner stands nearby. A proud, caring face looking at the viewer. Behind it: a plain living-room wall and a window with soft sunlight. No food anywhere.`,   // 12/02 개주부(짤 생성기 출시 직업 다섯째)
  dj: `Scene - THE DJ: the dog is a club DJ wearing big headphones over its ears and a cap turned backward ${WEAR}. One front paw spins a record on a DJ booth with two turntables and a small mixer. An excited face with the mouth open, looking at the viewer. Behind it: a plain dark wall with soft colorful party light dots.`,
  rocket: `Scene - THE ROCKET COMPANY CEO: the dog is the boss of a space rocket company, wearing a smart dark jacket with a small blank name badge ${WEAR}. It stands proudly in front of a big white rocket on a launch pad, one front paw pointing up at the sky. A confident, dreamy face looking at the viewer. Behind it: a pale sky with a small faint red planet.`,
  astro: `Scene - THE SPACE DOG: the dog wears a white spacesuit and a round clear helmet ${WEAR}; its face is clearly visible through the glass. It floats in space next to a small round spaceship window, little stars around and the blue Earth small in a lower corner. A brave, happy face looking at the viewer. The top of the picture is plain dark space.`,
  king: `Scene - THE KING: the dog wears a small golden crown and a red royal cape with white fur trim ${WEAR}. It sits on a big royal throne with red cushions, one front paw holding a short golden scepter topped with a little bone shape. A regal, proud face looking at the viewer. Behind it: a plain castle wall with a plain red banner (no symbols).`,
  doctor: `Scene - THE DOCTOR: the dog wears a white doctor's coat with a stethoscope around its neck ${WEAR}. It sits behind a clinic desk with a small medicine box (no red cross symbol), one front paw raised as if saying "take care". A kind, caring face looking at the viewer. Behind it: a plain clinic wall, a small plant and a window.`,
  hero: `Scene - THE HERO: the dog is a superhero with a flowing red cape and a simple dark eye mask ${WEAR} - no logos and no emblem on the chest. It stands heroically on a rooftop with a city skyline far below, chest out, cape blowing in the wind. A brave, kind face looking at the viewer. Behind it: a plain evening sky.`,
  daeri: `Scene - THE OFFICE WORKER: the dog is a hard-working junior office worker in a white shirt, a slightly crooked necktie and an ID badge on a lanyard (blank badge) ${WEAR}. It sits at a small cubicle desk with a laptop (blank screen), a stack of blank papers and a coffee mug. A polite, slightly tired face with a small earnest smile, looking at the viewer. Behind it: a plain cubicle wall with a blank sticky note.`,
  pirate: `Scene - THE PIRATE CAPTAIN: the dog wears a black pirate captain's hat and a black eye patch over one eye ${WEAR}. It stands on the deck of a small wooden ship next to the steering wheel, one front paw on a small open treasure chest full of gold coins. A bold, playful grin looking at the viewer. Behind it: a plain blue sky and a strip of sea.`,
  copter: `Scene - TAIL-COPTER: the dog flies through a bright blue sky above a green park. Its tail spins above its back like a helicopter rotor - draw the tail as a fast blurred circle with a few short curved spin marks around it (spin marks only around the tail). Ears flap in the wind, legs dangle, a big happy excited face with the mouth open. A few small fluffy clouds; tiny trees and a path far below.`,
  cute: `Scene - JUST CUTE: the dog sits on a round soft cushion in a cozy room with a happy face and a gentle smile, looking at the viewer. Behind it: a plain soft wall and a small sunny window.`,
  // 효도 재롱(11/30 가르시아 "5060 어머니에게 재롱 떠는 형태 — 김치를 만들어 오는 강아지, 청국장 끓여 오는 강아지" → "만들어 줘", 앱 hyodo.html):
  //   보는 사람(카메라)이 엄마·할머니 — 사람은 그리지 않는다. 음식은 엄마 몫 — 강아지가 먹거나 핥는 모습 X(김치·청국장은 강아지에게 위험, CLAUDE.md).
  hyo_kimjang: `Scene - KIMCHI-MAKING DAY (gimjang) FOR MOM: the viewer is the dog's mom or grandma, so draw no people at all. The dog is making kimchi for her. It wears a small red-and-white checked apron and bright pink rubber kitchen gloves on its front paws ${WEAR}. It sits behind a big round red plastic basin full of halved napa cabbages coated in red kimchi seasoning, one gloved paw proudly holding up a cabbage leaf toward the viewer. Next to the basin: a few fresh white cabbages and a closed glass jar. A proud, caring face looking at the viewer, as if saying "Mom, take a rest - I will do it". The dog only makes the kimchi - it does not eat, lick or taste anything. Behind it: a plain warm kitchen wall.`,
  hyo_soup: `Scene - SOYBEAN STEW FOR MOM: the viewer is the dog's mom or grandma, so draw no people at all. The dog has cooked a home meal for her. It wears a small simple apron ${WEAR} and holds a small wooden tray with both front paws: on the tray a black Korean earthenware pot (ttukbaegi) of bubbling brown soybean paste stew with tofu cubes, softly steaming, a bowl of white rice, a spoon and chopsticks. A warm, gentle, proud face looking at the viewer, as if saying "Mom, dinner is ready". The dog only serves it - it does not eat, lick or taste anything. Behind it: a plain cozy home wall and the edge of a low wooden dining table.`,
  hyo_anma: `Scene - SHOULDER MASSAGE FOR MOM: the viewer is the dog's mom or grandma, so draw no people at all. The dog offers her a massage. It kneels on a warm yellow heated floor mat next to a soft floor cushion set out for her, one front paw holding a classic wooden back scratcher (a long thin stick with a small curved hand at the end), the other front paw raised toward the viewer as if about to rub her shoulders. A small folded towel beside it. A sweet, caring face looking at the viewer, as if saying "Sit here - let me rub your shoulders". Behind it: a plain warm living-room wall.`,
} as const;
type SuitName = keyof typeof SCENES;

// 12/06 가르시아 "마지막에 쓴 프롬프트로 이제 갈거니까 반영해줘" — 도트 대신 소프트 카툰, 부위별 엄격 규칙.
// 12/08 가르시아 "그렇게 진행해줘" — C8(C6 + 옷 줄: 짜임·테두리·태그·무늬 사진대로 · 옷에 실제 있는 브랜드 무늬·로고도 그대로, 없는 글자만 금지 — 그 그림은 왈슨 공식 홍보에 다시 쓰지 않음, hq DECISIONS 12/08). 그 전 C6(sian-ref/char-test/PROMPT-BC.md C6안): 치비(머리 45~50% · 콩 몸 · 털은 테두리만 · 한 톤) · 늘 작은 웃음 + 혀 끝 · 두 눈 같은 색 · 로고 금지 · 머리 장식 유지.
//   빗나간 그림은 보관 그림(운영자 화면 "최근 그린 그림")에서 유형별로 모아 부위 규칙만 고친다. 옷(OUTFIT)은 CHAR_CLOTHES 줄과 "No text, no frames," 자리를 바꿔 끼우니 둘은 지우지 않는다.
const CHAR_CLOTHES = "CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:\n- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);\n- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;\n- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;\n- a tag, charm, ring or name plate on the collar or harness, at its real small size;\n- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.";
// C20 표정(12/24 가르시아 "귀여운 강아지들 특히 소형견들은 웃는 게 맞고, 카리스마가 있어야 하는 견종들은 둘째에 살짝 미소, 아예 웃는 게 올라오면 그대로 따라가게" — 12/09 C19 '표정은 사진 그대로'를 바꿈):
//   ① 사진에서 웃고 있으면 그 웃음 그대로 ② 아니면 소형견·순한 개는 처음부터 작은 웃음 ③ 카리스마 견종은 처음엔 의젓하게(입꼬리 처지지 않게), 같은 아이 두 번째(again)에 살짝 미소
const FACE = (again: boolean) => `MOUTH AND EXPRESSION: decide in this order.
(a) The photo clearly shows a smile or a happy open, panting mouth: follow it - the same smile, the mouth as open as in the photo and the tongue as long as in the photo, not bigger.
(b) Otherwise, a small breed or a cute, gentle, friendly-looking dog of any size (for example Chihuahua, Maltese, Poodle, Pomeranian, Bichon, Shih Tzu, Yorkshire Terrier, Dachshund, French Bulldog, Pug, Corgi, Beagle, Schnauzer, Cocker Spaniel, Border Collie, Poodle mixes, Golden or Labrador Retriever, Jindo mixes and other mixed-breed dogs, most medium-size companion dogs): a small gentle smile - the mouth closed, both corners curved up a little, soft friendly eyes - even if the photo looks neutral or worried.
(c) Otherwise, a breed known for a proud, strong, charismatic look (for example purebred Jindo, Shiba, Akita, Husky, Malamute, German Shepherd, Belgian Malinois, Doberman, Rottweiler, Cane Corso, English Bulldog, American Bully, Chow Chow - never a French Bulldog or a mixed-breed dog): ${again ? 'proud and confident with just a hint of a smile - the mouth closed, the corners lifted only slightly' : 'proud, calm and confident - the mouth closed and level, no smile'}.
If you are not sure between (b) and (c), use (b). In every case the mouth corners never point down: a dark lip line, dark muzzle or hanging lips in the photo are fur and lip color, not a sad mouth. Keep this dog's own mouth features: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side; teeth that show only because the mouth is slightly open are left out. Limits: never sad, sulky, worried, angry, growling, snarling, frowning or scary; never human-like lips. The expression must not change the muzzle length, the cheeks or the eye shape: the eyes stay open as in the photo - no squinting, no closed happy eyes.`;
const CHAR = (breed: string, again = false) => `Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth; the expression follows the MOUTH AND EXPRESSION rule)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE AND MUZZLE LENGTH: the same width, roundness and flatness as in the photo. Measure the muzzle in the photo: the distance from the eyes down to the tip of the nose, compared with the distance from the eyes up to the top of the skull - keep that same ratio in the drawing. A long-muzzled dog (retriever, labrador, collie, shepherd, husky, spitz-type and many mixes) keeps a clearly long muzzle: the eyes sit in the upper part of the head, the nose sits well below and in front of them, and the gap from the eyes to the nose is at least as long as the gap between the two eyes. The chibi change makes the WHOLE head bigger - it never shortens the muzzle, never moves the nose up toward the eyes, never turns a long face into a round puppy face or a flat face. A short muzzle stays short.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 30 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
${FACE(again)}
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- short dense plush double coat (Shiba Inu, Jindo, Akita): NOT the pointed tufts above. The puffy cheeks are drawn as volume only - on each side of the face, below the ears, one smooth rounded curve bulging outward; the cheek, neck and chest outline stays a clean smooth line, never tufts, spikes or zigzags of fur poking out;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
${CHAR_CLOTHES}
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around. The dark outline is the outermost edge and touches the green background directly - NO white border, white rim or sticker outline around the dog.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head (see FACE SHAPE AND MUZZLE LENGTH).
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (about 30 percent larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- Shiba-type plush coat: cheeks are one smooth rounded bulge on each side, no fur tufts poking out of the cheek outline?
- A clean cartoon, not a photo-like painting?
- No white border or sticker rim around the dog - the dark outline sits right on the green?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- The expression follows (a), (b) or (c) of the MOUTH AND EXPRESSION rule, the mouth corners not pointing down, never sad, sulky, angry or scary? The dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
- Muzzle length: eyes-to-nose compared with eyes-to-top-of-head the same as the photo? A long-muzzled dog still has a long face, not shortened into a puppy face?
`;
// 역할 옷(위 설명) — 옷·모자는 누구나 아는 흔한 모양만, 글자·로고 없이. 앱 azit-role.js ROLES와 이름을 맞춘다(없는 역할 옷은 미리 만들어 둔 것)
const OUTFITS = {
  boss: 'a neat dark navy business suit jacket over a white shirt collar with a red necktie',
  detective: 'a beige trench coat with the collar up and a brown detective hat (fedora) on its head',
  chef: "a white double-breasted chef's jacket with two rows of buttons, a small red neckerchief and a tall white chef's hat",
  chaebol: 'a shiny dark velvet suit jacket with gold trim over a white shirt, and a chunky gold chain necklace',   // 11/30 개재벌(main)에도 옷
  barista: 'a dark brown barista apron with a neck strap over a light striped shirt, and a small brown flat cap',
  housewife: 'a pink-and-white checkered apron, a red polka-dot headscarf tied in a bow on top of the head, and yellow rubber gloves on the front paws',   // 12/02 개주부 — job-sheet-sian.html 옷과 같게
} as const;
type OutfitName = keyof typeof OUTFITS;
// 출시판 옷 묶기(12/03 가르시아 "초기에는 역할 옷 두 번까지만, 사장님·요리사만") — 앱 site-config.js roles와 같게 고친다.
// OUTFIT_OPEN: 옷을 그려 주는 역할(바로 그리기·신청 둘 다) · OUTFIT_MAX: 휴대폰 번호 하나가 옷을 그려 받을 수 있는 횟수(바로 그리기 + 신청, 다시 그리기·다시 신청도 한 번).
// 센 것은 표 walson_outfit_used(docs/supabase-outfit-queue.sql 아래쪽) — 표가 없으면 세지 않는다(예전처럼 열림).
const OUTFIT_OPEN: string[] = ['boss', 'chef'];
const OUTFIT_MAX = 2;
async function outfitUsed(dev: string): Promise<number> {
  try { return ((await db(`walson_outfit_used?dev=eq.${dev}&select=at`)) || []).length; } catch { return 0; }
}
// 12/15 가르시아 "동작 다시 신청 한도" → "계정당 한 번으로 · 카톡 가입자에 한해서" → "계정당 3번이야 다른 사진으로 찍더라도":
//   3×3 동작 판은 카카오로 기록 지키기 계정(허용 목록 walson_account_allow에 든 계정)만, 계정 하나에 MOTION_MAX번 — 사진·캐릭터를 바꿔도 같이 셈.
//   센 것은 표 walson_motion_acct(hq walson/docs/supabase-outfit-queue.sql 아래쪽) — 표가 없으면 신청을 받지 않는다(열어 두지 않음).
//   그려진 판이 잘리지 않아 버려지면(앱이 q 'mbad') 계정마다 한 번만 되돌려 준다. 한 계정을 풀어 줄 때(운영자): delete from walson_motion_acct where uid = '계정 id';
//   앱 dog-art.js MOTION_MAX와 같게.
const MOTION_MAX = 2;   // 12/15 가르시아 "다시는 1번 더하게만" — 처음 1번 + 다시 1번(3에서 줄임)
async function acctOf(token: string): Promise<string> {   // 카카오 계정 토큰 → 허용 목록에 든 계정 id('' = 아님)
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token) || token.length > 4000) return '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  try {
    const r = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', { headers: { apikey: key, Authorization: 'Bearer ' + token } });
    if (!r.ok) return '';
    const id = String((await r.json())?.id || '');
    if (!UUID.test(id)) return '';
    const ok = await db(`walson_account_allow?user_id=eq.${id}&select=user_id`);
    return (ok || []).length ? id : '';
  } catch { return ''; }
}
// 이 계정이 쓴 동작 판 — 계정으로 신청한 것 + 이 계정·이 휴대폰(가입 전)이 받은 첫 산책 선물. skip = 세지 않을 신청 줄(새 신청으로 바뀔 것)
async function motionUsed(uid: string, dev = '', skip: string[] = []): Promise<number> {   // 표가 없으면 오류(던짐) — 받지 않게
  const a = await db(`walson_motion_acct?uid=eq.${uid}&bad=eq.false&select=id,qid`) || [];
  const g = await giftRows(dev, uid).catch(() => []);
  return Math.max(0, a.concat(g.filter((x: any) => !x.bad)).filter((x: any) => skip.indexOf(x.qid) < 0).length - moreN(g));
}
// 12/23 가르시아 "3x3도 한 번 더 열어 주기 만들어줘" — 운영자가 문의 번호에 열어 준 것 = walson_motion_gift의 bad true · qid 없는 줄. 쓴 횟수에서 그만큼 뺀다
//   (동작 판 횟수는 카카오 계정으로만 적혀 있어 번호로 그 줄을 찾아 지울 수 없음 — 번호에 더해 주면 가입했든 안 했든 같은 방법)
function moreN(g: any[]): number { return g.filter((x: any) => x.bad && !x.qid).length; }
function giftUsed(g: any[], skip: string[] = []): number { return g.filter((x: any) => !x.bad && skip.indexOf(x.qid) < 0).length - moreN(g); }
// 12/22 가르시아 "초기단계에는 … 신청하는사람 있을지 의심이되" → "첫 산책 선물 시안" → "가입 없이 앱에 넣기":
//   첫 동작 판 하나는 첫 산책을 마친 휴대폰에 가입 없이 선물로(q ask, suit motion, gift true). 두 번째부터는 예전처럼 카카오 계정(선물도 MOTION_MAX에 같이 셈).
//   하루 QUEUE_DAY건과 따로 세고, 하루 GIFT_DAY건이 넘으면 돌려보내지 않고 약속 날짜를 늦춘다(기다리는 선물 GIFT_DAY건마다 하루씩, 길어도 GIFT_LATE일).
//   센 것은 표 walson_motion_gift(hq walson/docs/supabase-redo-why.sql) — 표가 없으면 선물을 닫는다(ping gift false, 앱은 예전 그대로).
//   같은 접속 주소에서 하루 GIFT_IP_DAY건(소금 친 해시, 2일 뒤 지움). 잘리지 않은 판은 휴대폰마다 한 번 다시(bad), 돌려보낸 것·받아 가기 전에 지워진 것(7일)은 다시 받을 수 있음.
const GIFT_DAY = 3, GIFT_LATE = 5, GIFT_IP_DAY = 20;   // 12/23 접속 주소 6 → 20 — 카페·회사처럼 여럿이 같이 쓰는 인터넷
async function giftRows(dev: string, uid = ''): Promise<any[]> {   // 표가 없으면 오류(던짐)
  const who = uid ? (dev ? `or=(uid.eq.${uid},and(dev.eq.${dev},uid.is.null))` : `uid=eq.${uid}`) : `dev=eq.${dev}`;
  const rows = await db(`walson_motion_gift?${who}&select=id,qid,bad,got`) || [];
  const open = rows.filter((x: any) => !x.bad && !x.got);
  if (!open.length) return rows;
  const live = (await db(`walson_outfit_q?id=in.(${open.map((x: any) => x.qid).join(',')})&select=id`) || []).map((x: any) => x.id);
  const lost = open.filter((x: any) => live.indexOf(x.qid) < 0);   // 휴대폰이 받아 가기 전에 신청 줄이 지워짐 → 안 받은 것
  if (lost.length) await db(`walson_motion_gift?id=in.(${lost.map((x: any) => x.id).join(',')})`, { method: 'DELETE' });
  return rows.filter((x: any) => lost.indexOf(x) < 0);
}
async function motionOf(dev: string): Promise<{ sent: number; more: number } | undefined> {   // 운영자가 문의 번호로 볼 때 — 이 번호로 보낸 동작 판(보관한 것) · 더 열어 준 횟수
  try {
    const k = await db(`walson_art_kept?dev=eq.${dev}&select=layout,suit&limit=1000`) || [];
    return { sent: k.filter((x: any) => x.layout === '3x3' || (x.layout === 'hand' && x.suit === 'motion')).length, more: moreN(await giftRows(dev)) };
  } catch { return undefined; }
}
async function giftDays(): Promise<number> {   // 지금 받으면 며칠 안에 — 하루 GIFT_DAY건까지 1일
  const day = (await db(`walson_motion_gift?at=gte.${today0()}&bad=eq.false&select=id`) || []).length;
  const wait = await db('walson_outfit_q?kind=eq.motion&state=neq.done&select=id') || [];
  const n = wait.length ? (await db(`walson_motion_gift?qid=in.(${wait.map((x: any) => x.id).join(',')})&select=id`) || []).length : 0;
  return day < GIFT_DAY && n < GIFT_DAY ? 1 : Math.min(GIFT_LATE, 1 + Math.max(1, Math.floor(n / GIFT_DAY)));
}
async function giftPing(dev: string): Promise<{ gift: boolean; giftMore?: boolean; giftDays?: number }> {   // giftMore = 이미 받았는데 운영자가 한 번 더 열어 줌
  try { const g = await giftRows(dev); return giftUsed(g) > 0 ? { gift: false } : { gift: true, giftMore: g.some((x: any) => !x.bad), giftDays: await giftDays() }; } catch { return { gift: false }; }
}
// 12/15 가르시아 "사진 그리기 횟수 서버에서 세는 것부터" — 사진으로 우리 개 그리기(layout 'char')를 서버가 센다(예전엔 앱 walson_art_tries만 셈).
//   비회원 = 휴대폰 번호(dev)마다 CHAR_MAX.guest번 + 같은 접속 주소에서 하루 CHAR_IP_DAY번(주소는 소금 친 해시로만, 2일 뒤 지움 — privacy.html #art)
//   카카오 계정(token이 허용 목록 계정) = 계정에서 그린 것 + 이 휴대폰에서 비회원으로 그린 것을 합쳐 CHAR_MAX.member번(가입해서 새로 받지 않게)
//   된 것만 셈(그리기 전에 줄을 잡고 실패하면 지움). 표 walson_char_used(hq walson/docs/supabase-dog-sheet.sql 아래쪽) — 표가 없으면 세지 않음(예전처럼, 하루·한 달 상한은 그대로).
//   운영자 기기(opKey = QUEUE_KEY)는 세지 않음. 한 사람을 풀어 줄 때: delete from walson_char_used where dev = '번호'(또는 uid = '계정 id');
//   숫자를 바꾸면 앱 dog-art.js TRIES(비회원 화면 숫자)와 rewards·안내 글을 같이.
const CHAR_MAX = { guest: 2, member: 2 };   // 12/22 처음 1 + 다시 1
const CHAR_IP_DAY = 20;   // 12/23 6 → 20 — 카페·회사처럼 여럿이 같이 쓰는 인터넷에서 일곱째 사람부터 막히지 않게
async function ipHash(req: Request): Promise<string> {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || '';
  if (!ip) return '';
  const salt = Deno.env.get('IP_SALT') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('walson-ip:' + salt + ':' + ip));
  return Array.from(new Uint8Array(d)).slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}
// 그려도 되는지 — '' 이면 됨(그리고 잡아 둔 줄 id를 rid에), 아니면 why('tries'|'ipday')
async function charTake(dev: string, uid: string, iph: string): Promise<{ why: string; rid?: number; left?: number; max?: number }> {
  try {
    await db(`walson_char_used?at=lt.${new Date(Date.now() - 2 * 864e5).toISOString()}&iph=not.is.null`, { method: 'PATCH', body: { iph: null } });   // 주소 해시는 2일만
    const max = uid ? CHAR_MAX.member : CHAR_MAX.guest;
    const mine = await db(uid ? `walson_char_used?or=(uid.eq.${uid},and(dev.eq.${dev},uid.is.null))&ask=eq.false&select=id` : `walson_char_used?dev=eq.${dev}&ask=eq.false&select=id`) || [];
    if (mine.length >= max) return { why: 'tries', max, left: 0 };
    if (!uid && iph) {
      const day = await db(`walson_char_used?iph=eq.${iph}&uid=is.null&at=gt.${new Date(Date.now() - 864e5).toISOString()}&select=id`) || [];
      if (day.length >= CHAR_IP_DAY) return { why: 'ipday' };
    }
    const row = (await db('walson_char_used?select=id', { method: 'POST', body: { dev, uid: uid || null, iph: uid ? null : (iph || null) }, prefer: 'return=representation' }))?.[0];
    return { why: '', rid: row?.id, max, left: max - mine.length - 1 };
  } catch (e) { console.log('char_used', String(e).slice(0, 120)); return { why: '' }; }   // 표가 없으면 세지 않음
}
// 사진 신청(q ask, kind char)도 같은 표에 ask = true 줄로 남긴다 — 비회원은 같은 접속 주소 하루 CHAR_IP_DAY에 그리기와 같이 셈.
// 12/23 가르시아 "추천대로 만들기" — 한 사람 모두 ASK_MAX번(가르시아 "한달이란 조건 빼야지" — 달이 바뀌어도 다시 안 열림 · 12/22 룰의 한 번에 하나 · 하루 모두 QUEUE_DAY건은 그대로).
//   카카오 계정이면 계정 + 이 휴대폰에서 가입 전에 신청한 것. 기다리는 신청을 새 사진으로 바꾸는 건 안 셈. 돌려보낸 것 · 운영자가 지운 것 · 그림이 잘리지 않아 못 쓴 것은 돌려줌(askBack)
const ASK_MAX = 2;
async function askUsed(dev: string, uid = ''): Promise<number> {   // 표·칸이 없으면 오류(던짐)
  const who = uid ? `or=(uid.eq.${uid},and(dev.eq.${dev},uid.is.null))` : `dev=eq.${dev}`;
  return ((await db(`walson_char_used?${who}&ask=eq.true&select=id`)) || []).length;
}
async function askBack(dev: string) {   // 이 휴대폰이 쓴 신청 하나(가장 최근)
  const u = (await db(`walson_char_used?dev=eq.${dev}&ask=eq.true&select=id&order=id.desc&limit=1`))?.[0];
  if (u) await charDrop(u.id);
}
async function askUid(dev: string): Promise<string> {   // 이 휴대폰이 신청에 쓴 계정(없으면 '')
  return (await db(`walson_char_used?dev=eq.${dev}&ask=eq.true&uid=not.is.null&select=uid&order=id.desc&limit=1`))?.[0]?.uid || '';
}
async function askOf(dev: string): Promise<{ used: number; max: number } | undefined> {   // 운영자가 문의 번호로 볼 때 — 계정으로 신청했으면 계정 셈으로
  try { return { used: await askUsed(dev, await askUid(dev)), max: ASK_MAX }; } catch { return undefined; }
}
async function askTake(dev: string, uid: string, iph: string, why = ''): Promise<{ why: string; rid?: number; max?: number }> {
  try {
    if ((await askUsed(dev, uid)) >= ASK_MAX) return { why: 'amax', max: ASK_MAX };
    if (!uid && iph) {
      const day = await db(`walson_char_used?iph=eq.${iph}&uid=is.null&at=gt.${new Date(Date.now() - 864e5).toISOString()}&select=id`) || [];
      if (day.length >= CHAR_IP_DAY) return { why: 'ipday' };
    }
    const row = (await addRow('walson_char_used?select=id', { dev, uid: uid || null, iph: uid ? null : (iph || null), ask: true }, why))?.[0];
    return { why: '', rid: row?.id };
  } catch (e) { console.log('ask_used', String(e).slice(0, 120)); return { why: '' }; }   // 표·칸이 없으면 세지 않음
}
// ── 바로 그리기 번호표(12/27 가르시아 "왜 그림을 못받아 이거고쳐") ──
//   전엔 다 그린 그림을 그때 열려 있던 화면에만 건네서, 20~40초 사이에 화면을 떠나거나 휴대폰이 잠기면 횟수만 쓰고 그림은 못 받았다.
//   휴대폰이 만든 무작위 번호(tk)로 신청 표(walson_outfit_q)에 한 줄을 두고, 다 그리면 그림을 적어 둔다 → 휴대폰이 q check로 찾아가고 q got으로 지운다. 안 찾아가면 7일 뒤 지워짐(신청 줄과 같음).
//   kind 'now' · state는 처음부터 'done'(운영자 줄 · '한 번에 하나' · 신청 수에 안 섞이게) · mime: 'draw:' 그리는 중 → 그림 형식 | 'fail:이유'. 사진은 여기 두지 않는다. 표를 못 쓰면 예전처럼 그 화면에만.
async function tkOpen(tk: string, dev: string): Promise<string> {
  if (!tk) return '';
  try { await db('walson_outfit_q', { method: 'POST', body: { id: tk, dev, kind: 'now', state: 'done', mime: 'draw:', due: new Date().toISOString() } }); return tk; }
  catch (e) { console.log('tk', String(e).slice(0, 120)); return ''; }
}
async function tkEnd(tk: string, mime: string, result: string | null = null) {
  if (!tk) return;
  try { await db(`walson_outfit_q?id=eq.${tk}&kind=eq.now`, { method: 'PATCH', body: { mime, result, done_at: new Date().toISOString() } }); } catch (e) { console.log('tk end', String(e).slice(0, 120)); }
}
async function charDrop(rid?: number) { if (rid) { try { await db(`walson_char_used?id=eq.${rid}`, { method: 'DELETE' }); } catch { /* 그대로 */ } } }
async function charUsedDev(dev: string): Promise<number> {
  try { return ((await db(`walson_char_used?dev=eq.${dev}&uid=is.null&ask=eq.false&select=id`)) || []).length; } catch { return 0; }
}
async function outfitCount(dev: string, kind: string) {
  try { await db('walson_outfit_used', { method: 'POST', body: { dev, kind } }); } catch { /* 표가 없으면 안 셈 */ }
}
async function outfitBlock(dev: string, kind: string): Promise<string> {   // '' = 그려도 됨
  if (OUTFIT_OPEN.indexOf(kind) < 0) return 'closed';
  return (await outfitUsed(dev)) >= OUTFIT_MAX ? 'limit' : '';
}
const OUTFIT = (breed: string, kind: OutfitName) => CHAR(breed).replace('No text, no frames,', `Outfit: the dog wears ${OUTFITS[kind]} ${WEAR}. Draw the clothes in the same soft-cartoon style, fitted to this dog's body size and shape; the clothes must not hide the face or ears.
No text, no logos, no frames,`).replace(CHAR_CLOTHES, 'CLOTHES: replace any clothes, vest or harness from the reference with the outfit below. Never draw a leash or lead.');
// 12/15 가르시아 "3x3 프롬프트가 문제 — 이렇게 가기로 했었어"(12/09 ③ 6판 몸 자세 판): 움직이는 우리 개 3×3 = 잠·엎드림·놀자 / 서기·킁킁·응가 / 두 발 서기·으르렁·배.
//   첨부는 우리 개 캐릭터 한 장뿐(자세 견본 없음). 앱 dog-art.js motionOf → azit.html MOTION_MAP_NEW(서기 칸이 앉은 칸보다 크면 새 판으로 읽음)가 이 칸 차례를 읽는다.
const MOTION9 = "Use the dog in the attached image as the ONLY character reference. Make a sprite sheet of THIS SAME DOG. Its owner must recognize their own dog at a glance in every cell.\n\nOUTPUT: ONE single square image only - nine poses arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.\n\nKeep in all nine cells: the same face shape, eye size, shape and color, nose color, ears, coat colors and every marking, fur volume and texture, body build, leg length and tail as the attached image.\n\n* THE EARS ARE PART OF THE DOG, NOT PART OF THE POSE: ears that stand up stay standing up, ears that hang stay hanging, in every cell. In side-view cells draw the same ears seen from the side.\n* The side-view cells have the same fur volume and texture as the attached image. A fluffy dog never becomes a slim short-coated dog from the side.\n* Add nothing that is not in the attached image: no new markings, no eyelashes. Never draw a leash, collar, clothes or hat unless the attached image has them.\n* These are body poses: the face stays calm and friendly like the attached image unless a cell says otherwise.\n\n\nSTYLE: exactly the same soft cartoon as the attached image - the same soft dark-brown outline, two or three flat tones per color area, glossy eyes with one small white highlight, the head a little bigger than real. No realistic fur, no individual hairs, no pixels. Each cell must read clearly at only 110 pixels tall.\n\nThe nine cells, left to right, top to bottom:\nRow 1\nCell 1: sleeping, lying curled up on its side on the floor, facing right, eyes closed as two downward arcs, chin resting on the front paws, tail wrapped around the body.\nCell 2 (front view): lying down on its belly facing the viewer, both front paws stretched forward side by side, head up and clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture, looking at the viewer with curious eyes, mouth closed in a small smile. Only the head tilts - the body and paws stay straight and level.\nCell 3 (side view, facing right): play bow - front legs stretched flat on the floor, chest low, rump and tail high in the air, head up looking ahead, mouth open with the tongue out.\nRow 2\nCell 4 (side view, facing right - the most important cell, draw it carefully): standing still on all four paws, legs straight under the body, not walking. Head up, looking ahead, the tail carried as this dog really carries it.\nCell 5 (side view, facing right): standing on all four paws, the nose lowered close to the floor, sniffing, eyes looking down.\nCell 6 (side view, facing right): squatting to poop - the back legs bent low, rump lowered close to the floor, the back hunched a little, the tail lifted, a slightly serious concentrating face. Nothing drawn under the dog.\nRow 3\nCell 7 (front view): sitting up on its hind legs begging, the body upright, both front paws held up together in front of the chest, eyes big and round, mouth open in a big happy smile with the tongue sticking out a little.\nCell 8 (side view, facing right): growling - body leaning forward, the nose with a small wrinkle, the upper lip lifted only a little so just the tips of the teeth show, eyes narrowed - a small dog acting tough, still cute and not scary.\nCell 9: lying on its back, rolled over so the belly shows, all four paws bent in the air, head turned toward the viewer, eyes closed as two upward arcs, mouth open in a smile. The belly a little lighter than the coat.\n\nLegs: as furry as in the attached image, round paws, real dog anatomy - front legs bend at the wrist, back legs bend backward at the hock.\n\nEvery cell: one dog only, the same dog size in all cells, centered in its cell, no taller than about 70% of the cell, an empty margin all around - nothing touching the cell edges. Never mirror any cell. Leave the bottom-right corner of the whole picture empty green.\nThe picture must contain no writing of any kind: no words, no labels, no letters, no numbers. No grid lines, no dividing lines, no frames, no ground line, no shadows, no props, no poop, no hat, no motion lines, no sparkles, no hearts, no sweat drops, no zzz.\n\nBefore finishing, check every cell against the attached image and redraw any cell that fails:\n\n* Are the ears, eye color, nose color and markings the same in all nine cells?\n* Do the side-view cells have the same fur volume and texture?\n* Are cells 3, 4, 5, 6 and 8 facing right, and cells 2 and 7 front view?\n* Is the head in cell 2 clearly tilted, with the body still level?\n* Does cell 7 smile with an open mouth and the tongue out?\n* Is there no writing and no line anywhere?\n\n\nBackground: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use green, mint or teal on the dog.\nSquare image (1:1).";
const LAYOUT_NAMES = ['3x3', '3x2', 'pose', 'walk', 'scene', 'char', 'outfit'];

function cors(req: Request) {
  const o = req.headers.get('origin') || '';
  const ok = ORIGINS.some((a) => o === a || o.startsWith(a + ':'));
  return {
    'Access-Control-Allow-Origin': ok ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

async function rpc(name: string, args: Record<string, unknown>) {
  const url = Deno.env.get('SUPABASE_URL') + '/rest/v1/rpc/' + name;
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error('rpc ' + name + ' ' + r.status);
  const t = await r.text();   // walson_art_done은 빈 답(void)
  return t ? JSON.parse(t) : null;
}

// ── 역할 옷 신청 줄 ──
async function db(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const r = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/' + path, {
    method: init.method || 'GET',
    headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key, ...(init.prefer ? { Prefer: init.prefer } : {}) },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!r.ok) throw new Error('db ' + r.status + ' ' + (await r.text()).slice(0, 120));
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}


// ── 켜기·끄기(11/30 가르시아 "토큰으로 이미지 생성하는 부분 — 관리자가 온오프") — 표 walson_switch(docs/supabase-art-switch.sql), 줄이 없으면 켜짐 ──
// hand(12/08 가르시아 "맡겨두기는 한 사람당 한 번 · 운영자 손으로 받는 상한은 다 열어놔 · 닫아버리면 API가 하는 걸로"):
//   맡긴 사진(char 신청)을 운영자가 손으로 받는지 — 끄면 마감을 기다리지 않고 휴대폰이 도착을 물을 때 API가 바로 그린다(기다리던 것도)
const SWITCH_KEYS = ['all', 'char', 'outfit', 'autoapi', 'role', 'hyodo', 'suit', 'sheet', 'hand', 'drawalert'] as const;   // drawalert = 바로 그린 그림 알림(그리기와 상관없음)
let swCache: { at: number; m: Record<string, boolean> } | null = null;
async function switches(fresh = false): Promise<Record<string, boolean>> {
  if (!fresh && swCache && Date.now() - swCache.at < 20_000) return swCache.m;
  const m: Record<string, boolean> = {};
  try { (await db('walson_switch?select=k,on_') || []).forEach((r: any) => { m[r.k] = !!r.on_; }); } catch { /* 표가 없으면 다 켜짐 */ }
  swCache = { at: Date.now(), m };
  return m;
}
function isOn(m: Record<string, boolean>, k: string) { return m.all !== false && m[k] !== false; }

// ── 그린 그림 보관(시범 기간) ──
const BUCKET = 'walson-art';
function sb(path: string, init: { method?: string; body?: BodyInit; type?: string } = {}) {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  return fetch(Deno.env.get('SUPABASE_URL') + '/storage/v1/' + path, {
    method: init.method || 'GET',
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': init.type || 'application/json' },
    body: init.body,
  });
}
function devOf(dog: string) { const m = /^[a-z]([a-z0-9]{4,10})_/.exec(dog); return m ? m[1] : 'etc'; }
// 결과 그림 한 장 보관 — 실패해도 그림 주기는 막지 않는다
async function keep(dev: string, layout: string, suit: string | null, image: string, mime: string) {
  sweepSoon();
  if (!image) return;
  try {
    const ext = mime.includes('jpeg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
    const path = `${/^[a-z0-9]{1,12}$/.test(dev) ? dev : 'etc'}/${Date.now()}-${layout}${suit ? '-' + suit : ''}.${ext}`;
    const bin = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
    const r = await sb(`object/${BUCKET}/${path}`, { method: 'POST', body: bin, type: mime });
    if (!r.ok) { console.log('keep', r.status, (await r.text()).slice(0, 120)); return; }
    try { await db('walson_art_kept', { method: 'POST', body: { dev: path.split('/')[0], layout, suit, path } }); }
    catch (e) { await sb(`object/${BUCKET}`, { method: 'DELETE', body: JSON.stringify({ prefixes: [path] }) }); throw e; }   // 색인에 없는 파일은 아무도 못 지우니 남기지 않음
  } catch (e) { console.log('keep fail', String(e).slice(0, 160)); }
}
async function dropKept(rows: { id: number; path: string }[]) {
  for (let i = 0; i < rows.length; i += 100) {
    const part = rows.slice(i, i + 100);
    const d = await sb(`object/${BUCKET}`, { method: 'DELETE', body: JSON.stringify({ prefixes: part.map((r) => r.path) }) });
    if (!d.ok) throw new Error('storage ' + d.status + ' ' + (await d.text()).slice(0, 120));   // 파일을 못 지웠으면 색인을 남겨 다음에 다시(12/23 — 예전엔 색인만 지워져 파일이 남을 수 있었음)
    await db(`walson_art_kept?id=in.(${part.map((r) => r.id).join(',')})`, { method: 'DELETE' });
  }
}
// 보관 기한이 지난 것 지우기 — 매일 새벽 pg_cron이 q sweep으로 부르고(docs/supabase-art-90.sql), 그림을 보관할 때도 한 시간에 한 번 같이 돈다.
//   지난 것만 지우므로 열쇠 없이 불러도 해가 없다.
async function sweep(now = Date.now()): Promise<number> {
  await missSweep();   // 강아지를 못 찾은 횟수(2일)
  const old = now >= Date.parse(KEEP_OLD_END) ? Date.parse(KEEP_OLD_BEFORE) : 0;
  const cut = new Date(Math.max(old, now - KEEP_DAYS * 86400000)).toISOString();
  let n = 0;
  for (let i = 0; i < 10; i++) {   // 한 번에 1,000장까지 — 남으면 다음에
    const rows = await db(`walson_art_kept?at=lt.${encodeURIComponent(cut)}&select=id,path&order=id.asc&limit=100`) || [];
    if (!rows.length) break;
    await dropKept(rows); n += rows.length;
  }
  return n;
}
let sweptAt = 0;
function sweepSoon() {
  if (Date.now() - sweptAt < 3600000) return;
  sweptAt = Date.now();
  const p = sweep().then((n) => { if (n) console.log('sweep', n); }, (e) => console.log('sweep fail', String(e).slice(0, 160)));
  // deno-lint-ignore no-explicit-any
  (globalThis as any).EdgeRuntime?.waitUntil?.(p);
}
const UUID = /^[0-9a-f-]{36}$/;
function okImage(image: string, mime: string) {
  return /^image\/(png|jpeg|webp)$/.test(mime) && !!image && image.length <= MAX_B64 && /^[A-Za-z0-9+/=]+$/.test(image);
}
// 신청 한 장을 API로 — 한도 표(walson_art_take)를 같이 쓴다. 됐으면 { image, mime }, 아니면 { why }
// kind: 역할 옷(OUTFITS) · char(사진 → 우리 개 캐릭터, ref = 진짜 사진) · motion(캐릭터 → 3×3 동작 판, ref = 캐릭터 그림)
async function drawQ(dev: string, kind: string, ref: string, refMime: string): Promise<{ image?: string; mime?: string; why?: string }> {
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return { why: 'gemini' };
  const outfit = (Object.keys(OUTFITS) as OutfitName[]).find((k) => k === kind);
  if (!outfit && QUEUE_KINDS.indexOf(kind) < 0) return { why: 'bad' };
  const t = String(await rpc('walson_art_take', { p_dog: ('q' + dev + '_' + kind.slice(0, 3) + Math.floor(Date.now() / 864e5)).slice(0, 24), p_kind: 'photo', p_model: MODEL }));
  if (!t.startsWith('ok:')) return { why: t };
  const id = Number(t.slice(3));
  try {
    const motion = kind === 'motion';
    const g: string | null = null;   // 12/15 동작 판(MOTION9)은 자세 견본을 붙이지 않음
    const text = outfit ? OUTFIT('', outfit) : motion ? MOTION9 : CHAR('');
    const r = await geminiDraw(key, {
      contents: [{ role: 'user', parts: [{ text }, { inline_data: { mime_type: /^image\/(png|jpeg|webp)$/.test(refMime) ? refMime : 'image/png', data: ref } },
        ...(g ? [{ inline_data: { mime_type: 'image/png', data: g } }] : [])] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1', imageSize: '1K' } },
    });
    const j = r.ok ? await r.json() : null;
    const pic = (j?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p.inlineData || p.inline_data).find((d: any) => d?.data);
    await rpc('walson_art_done', { p_id: id, p_ok: !!pic });
    if (!pic) { console.log('queue draw', r.status); return { why: r.ok ? 'noimage' : 'gemini' }; }
    const got = { image: pic.data as string, mime: (pic.mimeType || pic.mime_type || 'image/png') as string };
    await keep(dev, outfit ? 'outfit' : motion ? '3x3' : 'char', outfit || null, got.image, got.mime);
    return got;
  } catch (e) {
    console.log('queue fail', String(e).slice(0, 200));
    await rpc('walson_art_done', { p_id: id, p_ok: false }).catch(() => {});
    return { why: 'gemini' };
  }
}
// 기다리는 줄 하나를 API로 — 두 사람이 동시에 불러도 한 번만 그리게 상태를 먼저 'drawing'으로 잡는다
async function drawRow(id: string): Promise<{ ok: boolean; why?: string }> {
  const got = await db(`walson_outfit_q?id=eq.${id}&state=eq.wait`, { method: 'PATCH', body: { state: 'drawing' }, prefer: 'return=representation' });
  const row = got?.[0];
  if (!row) return { ok: false, why: 'busy' };
  const d = row.ref ? await drawQ(row.dev, String(row.kind), row.ref, String(row.mime || 'image/png')) : { why: 'bad' };
  if (!d.image) { await db(`walson_outfit_q?id=eq.${id}`, { method: 'PATCH', body: { state: 'wait' } }); return { ok: false, why: d.why }; }
  await db(`walson_outfit_q?id=eq.${id}`, { method: 'PATCH', body: { state: 'done', by: 'api', result: d.image, mime: d.mime, ref: null, done_at: new Date().toISOString() } });
  return { ok: true };
}
async function queue(b: any, req: Request): Promise<[unknown, number]> {
  const q = String(b.q);
  if (q === 'ask') {
    const dev = String(b.dev || ''), kind = String(b.suit || ''), image = String(b.image || ''), mime = String(b.mime || '');
    const isOutfit = kind in OUTFITS;
    if (!/^[a-z0-9]{1,12}$/.test(dev) || !(isOutfit || QUEUE_KINDS.indexOf(kind) >= 0) || !okImage(image, mime)) return [{ ok: false, why: 'bad' }, 400];
    await db(`walson_outfit_q?at=lt.${new Date(Date.now() - 7 * 864e5).toISOString()}`, { method: 'DELETE' });   // 7일 넘은 줄 정리
    const op = !!(Deno.env.get('QUEUE_KEY') && String(b.opKey || '') === Deno.env.get('QUEUE_KEY'));
    // 막히는 건 모두 먼저 보고, 다 되면 그때 같은 종류의 옛 신청을 새 신청으로 바꾼다(막혔는데 기다리던 신청이 사라지지 않게)
    const wait = await db(`walson_outfit_q?dev=eq.${dev}&state=neq.done&select=id,kind`) || [];
    const old = wait.filter((x: any) => x.kind === kind), oldIds = old.map((x: any) => x.id);
    if (!op && wait.length > old.length) return [{ ok: false, why: 'one' }, 429];
    const why = !isOutfit && Object.hasOwn(REDO_WHY, String(b.why || '')) ? String(b.why) : '';
    let uid = '', askRid: number | undefined, days = 1, giftIp = '';
    const gift = kind === 'motion' && b.gift === true;
    if (gift) {   // 첫 산책 선물 — 가입 없이 휴대폰마다 한 번(가입했으면 그 계정에서 쓴 것도 봄)
      uid = await acctOf(String(b.token || ''));
      try {
        const got = await giftRows(dev);
        if (!op && (giftUsed(got, oldIds) > 0 || (uid && (await motionUsed(uid, dev, oldIds)) > 0))) return [{ ok: false, why: 'gused' }, 429];
        giftIp = uid ? '' : await ipHash(req);
        await db(`walson_motion_gift?at=lt.${new Date(Date.now() - 2 * 864e5).toISOString()}&iph=not.is.null`, { method: 'PATCH', body: { iph: null } });   // 주소 해시는 2일만
        if (!op && giftIp && (await db(`walson_motion_gift?iph=eq.${giftIp}&at=gt.${new Date(Date.now() - 864e5).toISOString()}&select=id`) || []).length >= GIFT_IP_DAY) return [{ ok: false, why: 'ipday' }, 429];
        days = await giftDays();
      } catch (e) { console.log('gift', String(e).slice(0, 120)); return [{ ok: false, why: 'gclosed' }, 403]; }   // 표가 없으면 닫음
    } else if (kind === 'motion') {   // 12/15 카카오 계정만 · 계정당 MOTION_MAX번
      uid = await acctOf(String(b.token || ''));
      if (!uid) return [{ ok: false, why: 'macct' }, 403];
      if ((await motionUsed(uid, dev, oldIds)) >= MOTION_MAX) return [{ ok: false, why: 'mlimit', max: MOTION_MAX }, 429];
    }
    if (isOutfit && !old.length) { const blk = await outfitBlock(dev, kind); if (blk) return [{ ok: false, why: blk, max: OUTFIT_MAX }, 429]; }
    if (!op && !gift && !old.length && (await queueToday()) >= QUEUE_DAY) return [{ ok: false, why: 'full', max: QUEUE_DAY }, 429];
    if (kind === 'char' && !old.length) {
      const t = op ? { why: '' } as { why: string; rid?: number; max?: number } : await askTake(dev, await acctOf(String(b.token || '')), await ipHash(req), why);
      if (t.why) return [{ ok: false, why: t.why, max: t.max }, 429];
      askRid = t.rid;
    }
    if (old.length) {
      if (kind === 'motion') {   // 아직 안 그린 동작 신청은 셈도 되돌림
        await db(`walson_motion_acct?qid=in.(${oldIds.join(',')})`, { method: 'DELETE' });
        await db(`walson_motion_gift?qid=in.(${oldIds.join(',')})`, { method: 'DELETE' }).catch(() => {});
      }
      await db(`walson_outfit_q?id=in.(${oldIds.join(',')})&state=neq.done`, { method: 'DELETE' });
    }
    const due = new Date(Date.now() + days * QUEUE_HOURS * 3600e3).toISOString();
    // mime = 참고 그림 형식(캐릭터 신청은 진짜 사진 JPEG) — 그리고 나면 결과 그림 형식으로 바뀐다
    let row: any;
    try { row = (await addRow('walson_outfit_q?select=id,at,due', { dev, kind, ref: image, mime, due }, why))?.[0]; }
    catch (e) { await charDrop(askRid); throw e; }
    if (kind === 'char' && b.keepPhoto === true) await keep(dev, 'photo', 'ask', image, mime);   // 신청한 원본 사진(12/23 가르시아 "신청 사진도 보관하기") — 개인정보 안내에서 끈 사람 것은 앱이 안 보냄. 신청 줄의 ref는 답하면 그대로 비움
    if (isOutfit && !old.length) await outfitCount(dev, kind);
    if (gift) {
      try { await db('walson_motion_gift', { method: 'POST', body: { dev, uid: uid || null, iph: giftIp || null, qid: row.id } }); }
      catch (e) { await db(`walson_outfit_q?id=eq.${row.id}`, { method: 'DELETE' }); throw e; }   // 못 세면 받지 않음
    } else if (uid) await addRow('walson_motion_acct', { uid, qid: row.id }, why);
    if (!(kind === 'char' && !isOn(await switches(), 'hand'))) await notify(gift ? 'motion_gift' : kind === 'motion' && why ? 'motion_redo' : kind, why);   // 손 받기를 닫았으면 알리지 않음(API가 그림)
    return [{ ok: true, id: row.id, at: row.at, due: row.due }, 200];
  }
  if (q === 'check') {
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter((x: string) => UUID.test(x)).slice(0, 8);
    if (!ids.length) return [{ ok: true, items: [] }, 200];
    const rows = await db(`walson_outfit_q?id=in.(${ids.join(',')})&select=id,kind,state,due`) || [];
    const sw = await switches();
    const items = [];
    for (const id of ids) {
      let r = rows.find((x: any) => x.id === id);
      if (!r) { items.push({ id, state: 'none' }); continue; }
      const handOff = r.kind === 'char' && !isOn(sw, 'hand');   // 운영자 손 받기를 닫았으면 맡긴 사진은 API가 바로
      if (r.state === 'wait' && (handOff || (Date.parse(r.due) <= Date.now() && isOn(sw, 'autoapi')))) { await drawRow(id); r = (await db(`walson_outfit_q?id=eq.${id}&select=id,state,due`))?.[0] || r; }   // 마감 넘김 → 그 자리에서 API로
      if (r.state === 'done') {
        const full = (await db(`walson_outfit_q?id=eq.${id}&select=result,mime`))?.[0];
        if (r.kind === 'now' && !full?.result) {   // 바로 그리기 번호표 — 아직 그리는 중이거나 못 그림
          const m = String(full?.mime || '');
          items.push(m === 'draw:' ? { id, state: 'draw' } : { id, state: 'fail', why: m.slice(5) || 'gemini' }); continue;
        }
        if (!full?.result && /^back:/.test(String(full?.mime || ''))) { items.push({ id, state: 'back', why: String(full.mime).slice(5) }); continue; }   // 운영자가 돌려보냄
        items.push({ id, state: 'done', due: r.due, image: full?.result, mime: full?.mime || 'image/png' });
      } else items.push({ id, state: r.state, due: r.due });
    }
    return [{ ok: true, items }, 200];
  }
  if (q === 'mleft') {   // 12/15 이 계정이 동작 판을 몇 번 썼는지
    const uid = await acctOf(String(b.token || ''));
    if (!uid) return [{ ok: false, why: 'macct' }, 200];
    return [{ ok: true, used: await motionUsed(uid, /^[a-z0-9]{1,12}$/.test(String(b.dev || '')) ? String(b.dev) : ''), max: MOTION_MAX }, 200];
  }
  if (q === 'mbad') {   // 12/15 그려진 동작 판이 잘리지 않아 버림 — 계정마다 한 번만 셈에서 빼 줌(그 줄이 정말 그려진 동작 판일 때만)
    const id = String(b.id || ''), uid = await acctOf(String(b.token || '')), gd = String(b.dev || '');
    if (UUID.test(id) && /^[a-z0-9]{1,12}$/.test(gd)) {   // 첫 산책 선물이면 이 휴대폰 번호로 — 한 번은 다시 받게
      const g = await db(`walson_motion_gift?dev=eq.${gd}&select=id,qid,bad`).catch(() => null) || [], me = g.find((x: any) => x.qid === id);
      if (me) {
        const drawn = await db(`walson_outfit_q?id=eq.${id}&kind=eq.motion&state=eq.done&select=id`) || [];
        if (!drawn.length || g.some((x: any) => x.bad && x.qid)) return [{ ok: false, why: 'once' }, 200];
        await db(`walson_motion_gift?id=eq.${me.id}`, { method: 'PATCH', body: { bad: true } });
        return [{ ok: true, gift: true }, 200];
      }
    }
    if (!UUID.test(id) || !uid) return [{ ok: false, why: 'bad' }, 200];
    const done = await db(`walson_outfit_q?id=eq.${id}&kind=eq.motion&state=eq.done&select=id`) || [];
    const used = await db(`walson_motion_acct?uid=eq.${uid}&bad=eq.true&select=id`) || [];
    if (!done.length || used.length) return [{ ok: false, why: 'once' }, 200];
    await db(`walson_motion_acct?uid=eq.${uid}&qid=eq.${id}`, { method: 'PATCH', body: { bad: true } });
    return [{ ok: true }, 200];
  }
  if (q === 'got') {
    const id = String(b.id || '');
    if (UUID.test(id)) {
      const gone = await db(`walson_outfit_q?id=eq.${id}&state=eq.done`, { method: 'DELETE', prefer: 'return=representation' }) || [];
      if (gone.length && gone[0].kind === 'motion') await db(`walson_motion_gift?qid=eq.${id}`, { method: 'PATCH', body: { got: true } }).catch(() => {});   // 선물을 받아 감
      if (b.bad === true && gone.length && gone[0].kind === 'char' && gone[0].result) await askBack(gone[0].dev).catch(() => {});   // 휴대폰이 그림을 자르지 못해 버림 — 신청 횟수에서 뺌
    }
    return [{ ok: true }, 200];
  }
  if (q === 'forget') {   // 개인정보 안내 [내 그림 지우기] — 이 휴대폰 번호의 보관 그림·기다리는 신청을 지운다
    const dev = String(b.dev || '');
    if (!/^[a-z0-9]{4,12}$/.test(dev)) return [{ ok: false, why: 'bad' }, 400];
    const rows = await db(`walson_art_kept?dev=eq.${dev}&select=id,path&limit=1000`) || [];
    await dropKept(rows);
    await db(`walson_outfit_q?dev=eq.${dev}`, { method: 'DELETE' });
    return [{ ok: true, n: rows.length }, 200];
  }
  if (q === 'sweep') return [{ ok: true, n: await sweep() }, 200];   // 기한 지난 보관 그림 지우기(매일 새벽)
  // 운영자
  const want = Deno.env.get('QUEUE_KEY') || '';
  if (!want || String(b.key || '') !== want) return [{ ok: false, why: 'key' }, 403];
  if (q === 'list') {
    const LQ = (c: string) => `walson_outfit_q?state=neq.done&select=id,dev,kind,ref,mime,at,due,state${c}&order=due.asc&limit=30`;
    let rows: any;
    try { rows = await db(LQ(',why')) || []; } catch (e) { if (!noCol(e)) throw e; rows = await db(LQ('')) || []; }
    const done = await db('walson_outfit_q?state=eq.done&kind=neq.now&select=id,dev,kind,at,by,mime,done_at&order=done_at.desc&limit=10') || [];
    const mq = rows.filter((x: any) => x.kind === 'motion').map((x: any) => x.id);
    if (mq.length) {   // 첫 산책 선물 표시
      const g = (await db(`walson_motion_gift?qid=in.(${mq.join(',')})&select=qid`).catch(() => null) || []).map((x: any) => x.qid);
      rows = rows.map((x: any) => g.indexOf(x.id) >= 0 ? { ...x, gift: true } : x);
    }
    return [{ ok: true, rows, done, today: await queueToday(), max: QUEUE_DAY }, 200];
  }
  if (q === 'prompt') {   // 12/15 가르시아 "한 마리 그리는 프롬프트 최신으로" — 운영자 손으로 그릴 때 쓰는, 서버가 지금 쓰는 그대로의 글
    return [{ ok: true, v: VERSION, char: CHAR(''), motion: MOTION9 }, 200];   // 신청 줄을 API로 그릴 때와 같은 글
  }
  if (q === 'switch') {   // 켜기·끄기 보기·바꾸기 — { set: { char: false, … } }
    if (b.set && typeof b.set === 'object') {
      const rows = Object.entries(b.set).filter(([k]) => (SWITCH_KEYS as readonly string[]).includes(k)).map(([k, v]) => ({ k, on_: !!v, at: new Date().toISOString() }));
      if (rows.length) await db('walson_switch?on_conflict=k', { method: 'POST', body: rows, prefer: 'resolution=merge-duplicates' });
    }
    const m = await switches(true);
    return [{ ok: true, sw: Object.fromEntries(SWITCH_KEYS.map((k) => [k, m[k] !== false])) }, 200];
  }
  if (q === 'arts') {   // 최근 그린 그림 — 1시간짜리 서명 주소로
    const before = Number(b.before) || 0;
    const who = /^[a-z0-9]{1,12}$/.test(String(b.dev || '')) ? String(b.dev) : '';   // 문의 번호로 찾기
    const rows = await db(`walson_art_kept?select=id,at,dev,layout,suit,path&order=id.desc&limit=48${before ? '&id=lt.' + before : ''}${who ? '&dev=eq.' + who : ''}`) || [];
    let urls: string[] = [];
    if (rows.length) {
      const r = await sb(`object/sign/${BUCKET}`, { method: 'POST', body: JSON.stringify({ expiresIn: 3600, paths: rows.map((x: any) => x.path) }) });
      const j = r.ok ? await r.json() : [];
      urls = rows.map((x: any) => { const f = (j || []).find((y: any) => y.path === x.path); return f && f.signedURL ? Deno.env.get('SUPABASE_URL') + '/storage/v1' + f.signedURL : ''; });
    }
    const total = (await db('walson_art_kept?select=id', { prefer: 'count=exact' }) || []).length;
    const ask = who ? await askOf(who) : undefined, motion = who ? await motionOf(who) : undefined;
    return [{ ok: true, until: '받은 날부터 ' + KEEP_DAYS + '일', days: KEEP_DAYS, total, ...(ask ? { ask } : {}), ...(motion ? { motion } : {}), rows: rows.map((x: any, i: number) => ({ ...x, url: urls[i] })) }, 200];
  }
  if (q === 'more') {   // 12/23 가르시아 "두 가지 만들기" — 문의 온 사람에게 그림 신청을 한 번 더(쓴 줄 하나를 지움)
    const dev = String(b.dev || '');
    if (!/^[a-z0-9]{1,12}$/.test(dev)) return [{ ok: false, why: 'bad' }, 400];
    if (b.kind === 'motion') {   // 3×3 동작 판
      await db('walson_motion_gift', { method: 'POST', body: { dev, bad: true } });
      return [{ ok: true, motion: await motionOf(dev) }, 200];
    }
    if (!(await db(`walson_char_used?dev=eq.${dev}&ask=eq.true&select=id&limit=1`) || []).length) return [{ ok: false, why: 'none' }, 200];
    const uid = await askUid(dev);   // 지우기 전에 — 지우고 나면 이 번호에서 계정을 못 찾을 수 있음
    await askBack(dev);
    return [{ ok: true, used: await askUsed(dev, uid), max: ASK_MAX }, 200];
  }
  if (q === 'purge') {   // 모두 지우기 — 보관 끝날 때(오픈)
    let n = 0;
    for (;;) {
      const rows = await db('walson_art_kept?select=id,path&limit=500') || [];
      if (!rows.length) break;
      await dropKept(rows); n += rows.length;
    }
    return [{ ok: true, n }, 200];
  }
  const id = String(b.id || '');
  if (!UUID.test(id)) return [{ ok: false, why: 'bad' }, 400];
  if (q === 'put') {
    const image = String(b.image || ''), mime = String(b.mime || '');
    if (!okImage(image, mime)) return [{ ok: false, why: 'bad' }, 400];
    const r = await db(`walson_outfit_q?id=eq.${id}&state=neq.done`, { method: 'PATCH', body: { state: 'done', by: 'hand', result: image, mime, ref: null, done_at: new Date().toISOString() }, prefer: 'return=representation' });
    if (r && r.length) await keep(r[0].dev, 'hand', r[0].kind, image, mime);
    return [{ ok: !!(r && r.length) }, 200];
  }
  if (q === 'api') { const r = await drawRow(id); return [r, r.ok ? 200 : 502]; }
  // 12/15 가르시아 "강아지를 인식 못하는 사진이 온 경우" — 돌려보내기: 그 신청에 쓴 기회를 돌려주고, 휴대폰이 물을 때 이유를 알려 줌
  //   줄은 state done + result 없음 + mime 'back:이유'로 남겨 두고(표를 안 바꾸려고) 휴대폰이 받아 가면 q got이 지운다
  if (q === 'back') {
    const why = ['nodog', 'small', 'many', 'other'].indexOf(String(b.why)) >= 0 ? String(b.why) : 'other';
    const r = (await db(`walson_outfit_q?id=eq.${id}&state=neq.done&select=id,dev,kind,at`))?.[0];
    if (!r) return [{ ok: false, why: 'gone' }, 200];
    try {
      if (r.kind === 'char') await askBack(r.dev);
      else if (r.kind === 'motion') {
        await db(`walson_motion_acct?qid=eq.${id}`, { method: 'DELETE' });
        await db(`walson_motion_gift?qid=eq.${id}`, { method: 'DELETE' }).catch(() => {});
      }
      else if (r.kind in OUTFITS) {
        const u = (await db(`walson_outfit_used?dev=eq.${r.dev}&kind=eq.${r.kind}&select=id&order=id.desc&limit=1`))?.[0];
        if (u) await db(`walson_outfit_used?id=eq.${u.id}`, { method: 'DELETE' });
      }
    } catch (e) { console.log('back', String(e).slice(0, 120)); }
    if (r.kind === 'char') {   // 보관한 원본에 이유를 적어 둠 — 신청 줄은 휴대폰이 받아 가면 지워져서. 이 신청 뒤에 보관한 것만(보관을 끈 신청이면 예전 사진에 붙지 않게)
      try {
        const k = (await db(`walson_art_kept?dev=eq.${r.dev}&layout=eq.photo&suit=eq.ask&at=gte.${encodeURIComponent(r.at)}&select=id&order=id.desc&limit=1`))?.[0];
        if (k) await db(`walson_art_kept?id=eq.${k.id}`, { method: 'PATCH', body: { suit: 'ask:' + why } });
      } catch (e) { console.log('back why', String(e).slice(0, 120)); }
    }
    await db(`walson_outfit_q?id=eq.${id}`, { method: 'PATCH', body: { state: 'done', by: null, result: null, ref: null, mime: 'back:' + why, done_at: new Date().toISOString() } });
    return [{ ok: true }, 200];
  }
  if (q === 'drop') {   // 줄에서 지우기 — 아직 안 그린 사진 신청이면 횟수를 돌려줌
    const g = (await db(`walson_outfit_q?id=eq.${id}&select=dev,kind,state`, { method: 'DELETE', prefer: 'return=representation' }))?.[0];
    if (g?.kind === 'char' && g.state !== 'done') await askBack(g.dev).catch(() => {});
    return [{ ok: true }, 200];
  }
  return [{ ok: false, why: 'bad' }, 400];
}

// 화면이 먼저 닫혀도 그리던 것은 끝까지(later) — 다 그린 그림은 번호표로 찾아간다
Deno.serve((req) => { const p = handle(req); later(p); return p; });
async function handle(req: Request): Promise<Response> {
  const h = { ...cors(req), 'Content-Type': 'application/json' };
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return out({ ok: false, why: 'bad' }, 405);

  let b: any;
  try { b = await req.json(); } catch { return out({ ok: false, why: 'bad' }, 400); }
  if (b?.ping) { const m = await switches(); return out({ ok: true, off: SWITCH_KEYS.filter((k) => k === 'outfit' || !isOn(m, k)), rule11: true, tk: true, dogCheck: await checkOn(), queueDay: QUEUE_DAY, queueFull: (await queueToday()) >= QUEUE_DAY, v: VERSION, model: MODEL, scenes: Object.keys(SCENES), layouts: LAYOUT_NAMES, outfits: Object.keys(OUTFITS).filter((k) => OUTFIT_OPEN.indexOf(k) >= 0), outfitMax: OUTFIT_MAX, motionMax: MOTION_MAX, macct: true, redoFree: true, charMax: CHAR_MAX.guest, charMember: CHAR_MAX.member, askMax: ASK_MAX, ...(/^[a-z0-9]{4,10}$/.test(String(b.dev || '')) ? { outfitUsed: await outfitUsed(String(b.dev)), charUsed: await charUsedDev(String(b.dev)), askUsed: await askUsed(String(b.dev)).catch(() => 0), ...(await giftPing(String(b.dev))) } : {}), queue: QUEUE_HOURS, qkinds: QUEUE_KINDS, notify: /^https:\/\//.test((Deno.env.get('NOTIFY_URL') || '').trim().replace(/^["']|["']$/g, '')), keep: KEEP_DAYS }); }
  if (b?.q) {
    try { const [o, st] = await queue(b, req); return out(o, st); }
    catch (e) { console.log('queue', String(e).slice(0, 200)); return out({ ok: false, why: 'db' }, 500); }
  }
  const dog = String(b?.dog || '');
  const kind = b?.kind === 'breed' ? 'breed' : 'photo';
  const breed = String(b?.breed || '').replace(/[^\p{L}\p{N} \-]/gu, '').slice(0, 30);
  const mime = String(b?.mime || '');
  const image = String(b?.image || '');
  const layout: LayoutName = (['3x2', 'pose', 'walk'] as const).find((k) => k === b?.layout) || '3x3';
  const L = LAYOUTS[layout];
  const scene = b?.layout === 'scene';
  const outfit: OutfitName | null = b?.layout === 'outfit' ? ((Object.keys(OUTFITS) as OutfitName[]).find((k) => k === b?.suit) || null) : null;
  if (b?.layout === 'outfit' && !outfit) return out({ ok: false, why: 'bad' }, 400);
  const char = b?.layout === 'char' || !!outfit;
  const suit: SuitName = (Object.keys(SCENES) as SuitName[]).find((k) => k === b?.suit) || 'cute';
  const look: Look = {
    walk: b?.look?.walk in WALK_FACE ? b.look.walk : (Math.random() < 0.5 ? 'smile' : 'calm'),
    happy: layout !== '3x2' ? 'smile' : b?.look?.happy in HAPPY_FACE ? b.look.happy : (Math.random() < 0.7 ? 'smile' : 'growl'),
    tilt: b?.look?.tilt in TILT ? b.look.tilt : (Math.random() < 0.5 ? 'left' : 'right'),
  };
  if (!/^[a-z0-9_]{1,24}$/.test(dog) || !/^image\/(png|jpeg|webp)$/.test(mime)
    || !image || image.length > MAX_B64 || !/^[A-Za-z0-9+/=]+$/.test(image)) return out({ ok: false, why: 'bad' }, 400);

  const swk = outfit ? 'outfit' : char ? 'char' : scene ? (suit.startsWith('hyo_') ? 'hyodo' : dog.startsWith('r') ? 'role' : 'suit') : 'sheet';
  if (outfit) return out({ ok: false, why: 'paused', what: 'outfit' }, 503);   // 12/22 옷은 늘 신청으로
  if (!isOn(await switches(), swk)) return out({ ok: false, why: 'paused', what: swk }, 503);   // 운영자가 꺼 둠

  if (outfit) { const blk = await outfitBlock(devOf(dog), outfit); if (blk) return out({ ok: false, why: blk, max: OUTFIT_MAX }, 429); }

  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return out({ ok: false, why: 'gemini' }, 500);

  // 12/15 사진으로 우리 개 그리기 횟수(서버가 셈) — 옷·장면·동작 판은 따로
  const isChar = b?.layout === 'char' && !outfit;
  const op = !!(Deno.env.get('QUEUE_KEY') && String(b?.opKey || '') === Deno.env.get('QUEUE_KEY'));
  let ct: { why: string; rid?: number; left?: number; max?: number } = { why: '' }, uid = '', iph = '';
  if (isChar && !op) {
    uid = b?.token ? await acctOf(String(b.token)) : ''; iph = uid ? '' : await ipHash(req);
    ct = await charTake(devOf(dog), uid, iph);
    if (ct.why) return out({ ok: false, why: ct.why, max: ct.max }, 429);
  }

  const t = String(await rpc('walson_art_take', { p_dog: dog, p_kind: kind, p_model: MODEL }));
  if (!t.startsWith('ok:')) { await charDrop(ct.rid); return out({ ok: false, why: t }, 429); }
  const id = Number(t.slice(3));
  const tk = await tkOpen(isChar && UUID.test(String(b?.tk || '')) ? String(b.tk) : '', devOf(dog));

  // 12/25 강아지 사진인지 먼저 — 운영자(op)는 확인은 하되 세지 않음. 못 찾은 사진은 보관하지 않는다
  if (isChar && kind === 'photo' && !CHECK_OFF) {
    const ms = op ? { left: MISS_MAX } as { skip?: boolean; why?: string; id?: number; left: number } : await missTake(devOf(dog), uid, iph);
    const why = ms.why || (!ms.skip && (await dogCheck(key, mime, image)) === 'no' ? 'nodog' : '');
    if (why) {
      await rpc('walson_art_done', { p_id: id, p_ok: false }).catch(() => {}); await charDrop(ct.rid); await tkEnd(tk, 'fail:' + why);
      return out({ ok: false, why, left: ms.left, missMax: MISS_MAX }, why === 'nodog' ? 422 : 429);
    }
    await missDrop(ms.id);
  }

  try {
    const g = !scene && !char && L.guide ? await guideB64(L.guide) : null;
    const r = await geminiDraw(key, {
      contents: [{ role: 'user', parts: [
        { text: outfit ? OUTFIT(breed, outfit) : char ? CHAR(breed, b?.again === true) : scene ? SCENE_COMMON(breed) + SCENES[suit] : L.prompt(breed, look) },
        { inline_data: { mime_type: mime, data: image } },
        ...(g ? [{ inline_data: { mime_type: 'image/png', data: g } }] : []),
      ] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: scene || char ? '1:1' : L.aspect, imageSize: '1K' } },
    });
    if (!r.ok) {
      console.log('gemini', r.status, (await r.text()).slice(0, 300));   // 사진·키는 찍지 않는다
      await rpc('walson_art_done', { p_id: id, p_ok: false }); await charDrop(ct.rid); await tkEnd(tk, 'fail:gemini');
      return out({ ok: false, why: 'gemini', code: r.status }, 502);   // 402 = AI Studio 선불 크레딧 바닥
    }
    const j = await r.json();
    const parts = j?.candidates?.[0]?.content?.parts || [];
    const pic = parts.filter((p: any) => !p?.thought).map((p: any) => p.inlineData || p.inline_data).find((d: any) => d?.data);
    if (!pic) {
      console.log('noimage', JSON.stringify(j?.candidates?.[0]?.finishReason || j?.promptFeedback || '').slice(0, 200));
      await rpc('walson_art_done', { p_id: id, p_ok: false }); await charDrop(ct.rid); await tkEnd(tk, 'fail:noimage');
      return out({ ok: false, why: 'noimage' }, 502);
    }
    await tkEnd(tk, pic.mimeType || pic.mime_type || 'image/png', pic.data);   // 보관보다 먼저 — 휴대폰이 바로 찾아가게
    await rpc('walson_art_done', { p_id: id, p_ok: true });
    if (b?.keepPhoto === true && b?.layout === 'char' && kind === 'photo') await keep(devOf(dog), 'photo', null, image, mime);   // 원본 사진 — 개인정보 안내에서 [사진 보관]을 끄지 않은 사람 것, 그 사진의 첫 그림 때
    if (outfit) await outfitCount(devOf(dog), outfit);   // 다 그려서 돌려줄 때만 센다(실패는 안 셈)
    await keep(devOf(dog), outfit ? 'outfit' : char ? 'char' : scene ? 'scene' : layout, outfit || (scene ? suit : null), pic.data, pic.mimeType || pic.mime_type || 'image/png');
    if (isChar) later(notifyDraw(ct.left, op));
    return out({ ok: true, image: pic.data, mime: pic.mimeType || pic.mime_type || 'image/png', layout: outfit ? 'outfit' : char ? 'char' : scene ? 'scene' : layout, look, ...(scene ? { suit } : {}), ...(outfit ? { suit: outfit } : {}), ...(ct.max ? { left: ct.left, max: ct.max } : {}) });
  } catch (e) {
    console.log('fail', String(e).slice(0, 200));
    await rpc('walson_art_done', { p_id: id, p_ok: false }).catch(() => {}); await charDrop(ct.rid); await tkEnd(tk, 'fail:gemini');
    return out({ ok: false, why: 'gemini' }, 502);
  }
}
