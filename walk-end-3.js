// 산책 끝 3박자(12/20 가르시아 "줌아웃 켠 3박자 흐름 앱에 넣어줘" — 시안 walk-end-3beat-sian.html 줌 켬).
// 전역 window.WalsonEnd3. walk-end.html이 방금 끝낸 산책으로 부른다(?flow=old면 예전 기록 판 → 선물 → 한마디 → 하늘).
//   ① 다녀왔어요 · 칩 두 줄(어땠어요 · 응가) → [기록 남기기] · [자세히 적기](예전 기록 판 walk-edit.js 그대로)
//   ② 그림이 내려가고 하늘이 저묾 · 적은 한 줄이 별로 뭉쳐 이 달 별자리에 박힘 → 카메라가 물러나 넓은 하늘(둘레 지난달·다음 달 별자리) →
//      오늘 별만 한 번 더 반짝 'O월의 N번째 별' · 우리 개가 별자리 위에 톡 올라와 말풍선(walk-voice.js 말, 12/21)
//   12/22 가르시아 "두 개만 고르면 짧게, 자세히 적으면 풀 연출": [기록 남기기] → brief() 가운데 글귀(읽을 새) → 내려옴 → 별 박힘 → 밑에서 우리 개, 4초쯤. 안 고른 날은 글귀 없이 별부터.
//      자세히 적기 저장 · 첫 산책 · 별자리를 완성한 산책만 ②의 풀 연출
//   ③ 넓은 하늘 아래 판: 요약 한 줄 · 오늘 전봇대에서 맡은 냄새(상징 얼굴 — 이름 없음, 누르지 않음) · 선물 상자는 아지트 문 앞에(상자는 아지트에서 엶) ·
//      (12/21 짤 줄 뺌 · 영화와 선물이 같이 오면 '새 소식 2개' 한 줄) · [자세히 적기] [닫기]. 하늘을 누르면 그 별(sky.html).
// 이 휴대폰 기록만 읽고 쓰고, 어디로도 보내지 않는다(위치도 안 씀).
(function () {
  'use strict';
  if (window.WalsonEnd3) return;
  var CSS = '.e3{position:fixed;inset:0;z-index:3000;background:#f6efe2;font-family:WalsonSans,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#2c2018;overflow:hidden;-webkit-tap-highlight-color:transparent}' +
    '.e3 *{box-sizing:border-box}' +
    '.e3-scene{position:absolute;top:0;bottom:0;left:50%;width:min(100vw,max(calc(100vh*.5625),480px));transform:translateX(-50%);overflow:hidden;background:#f6efe2}' +
    '.e3.wide,.e3.wide .e3-scene{background:linear-gradient(#0b1030,#1b2140 70%)}' +   // 12/21 기록 적는 동안은 오트밀, 하늘로 갈 때만 남색(그림이 늦게 떠도 남색이 안 비침)
    '.e3-art{position:absolute;inset:0;transform:translateY(var(--up,0px));transition:transform 1.15s cubic-bezier(.45,0,.25,1);will-change:transform}' +
    '.e3-art.still{transition:none}' +
    '.e3-art img{position:absolute;top:0;height:100%;pointer-events:none;-webkit-user-drag:none}' +
    '.e3-art .dusk,.e3-art .night{opacity:0;transition:opacity 1.6s ease-in-out}' +
    '.e3-art img.zoomed{-webkit-mask-image:linear-gradient(transparent 0,#000 28%);mask-image:linear-gradient(transparent 0,#000 28%);transition:transform 1.7s cubic-bezier(.45,0,.25,1),filter 1.7s,opacity 1.6s ease-in-out}' +
    '.e3-sky{position:absolute;left:0;right:0;top:0;pointer-events:none}' +
    '.e3-tap{position:absolute;left:0;right:0;top:0;cursor:pointer}' +
    '.e3-sheet{z-index:2;position:absolute;left:0;right:0;bottom:0;padding:70px 18px calc(18px + env(safe-area-inset-bottom));' +
      'background:linear-gradient(rgba(246,239,226,0) 0,rgba(246,239,226,.35) 34px,rgba(246,239,226,.78) 78px,rgba(246,239,226,.96) 118px,#f6efe2 150px);transition:background 1.6s}' +
    '.e3.night-on .e3-sheet{background:linear-gradient(rgba(236,226,208,0) 0,rgba(236,226,208,.22) 34px,rgba(236,226,208,.7) 80px,rgba(236,226,208,.95) 124px,#ece2d0 158px)}' +
    '.e3 h2{margin:0 0 4px;font-size:19px;font-weight:900}' +
    '.e3-meta{font-size:14px;color:#7a6450;font-weight:700;margin-bottom:10px}' +
    '.e3-got{display:flex;flex-wrap:wrap;gap:5px;margin:-2px 0 10px}.e3-got span{padding:3px 9px;border-radius:99px;background:rgba(255,250,241,.85);border:1px solid #e8dcc6;font-size:13px;font-weight:800;color:#6a5440}' +
    '.e3-row{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:8px}' +
    '.e3-row b{width:100%;font-size:14px;color:#5f4a36;font-weight:800}' +
    '.e3-chip{min-height:44px;padding:8px 14px;border-radius:99px;border:1.5px solid #e1d3ba;background:#fffaf1;font:inherit;font-size:15px;font-weight:800;color:#4a3a2a;cursor:pointer}' +
    '.e3-chip[aria-pressed=true]{background:#ffe39a;border-color:#d9ad4f;color:#2c2018}' +
    '.e3-save{width:100%;margin-top:8px;min-height:52px;border:0;border-radius:16px;background:#f2b52f;color:#2c2018;font:inherit;font-size:17px;font-weight:900;cursor:pointer;box-shadow:0 3px 0 #c98f12}' +
    '.e3-save:active{transform:translateY(2px);box-shadow:0 1px 0 #c98f12}' +
    '.e3-more{display:block;min-height:44px;margin:4px auto 0;padding:0 12px;border:0;background:none;font:inherit;font-size:14px;font-weight:800;color:#5f4a36;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    // 12/22 가르시아 "좁은 공간에서는 윗 그림이 거의 안 보여 → 입력칸 줄이기": 낮은 화면에서만 머리 한 줄 · 짧은 제목을 칩 왼쪽에 · 자세히 적기는 맨 위 오른쪽
    '.e3-row .s{display:none}.e3 .e3-links{display:flex;justify-content:space-between;gap:12px}.e3 .e3-links .e3-del{margin-left:auto}.e3 .e3-fold,.e3 .e3-del{margin:0;padding:0;min-height:44px;text-align:left;border:0!important;background:none!important;box-shadow:none!important;font:inherit;font-size:14px;font-weight:800;color:#5f4a36;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '@media (max-height:740px){.e3-sheet{padding-top:48px}.e3-input{position:relative}.e3-head{display:flex;flex-wrap:wrap;align-items:center;gap:2px 5px;padding-right:66px;min-height:28px;margin-bottom:8px}' +
      '.e3 .e3-head h2{margin:0;font-size:17px}.e3-head .e3-meta{margin:0;font-size:13px}.e3-head .e3-got{display:none}' +
      '.e3-row{align-items:center;gap:6px;margin-bottom:6px}.e3-row b{width:auto;min-width:30px}.e3-row .l{display:none}.e3-row .s{display:inline}.e3-chip{padding:8px 11px}' +
      '.e3-input .e3-more{position:absolute;right:0;top:-8px;margin:0;padding:0 0 0 12px}' +
      '.e3:not(.wide) .e3-sheet{background:linear-gradient(rgba(246,239,226,0) 0,rgba(246,239,226,.82) 40px,rgba(246,239,226,.95) 64px,#f6efe2 96px)}.e3.night-on:not(.wide) .e3-sheet{background:linear-gradient(rgba(236,226,208,0) 0,rgba(236,226,208,.82) 40px,rgba(236,226,208,.95) 64px,#ece2d0 96px)}' +
      '.e3:not(.wide) .e3-head .e3-meta,.e3:not(.wide) .e3-input .e3-more,.e3:not(.wide) .e3-fold{color:#5f4a36}}' +
    '.e3-input{transition:opacity .35s}.e3-input.gone{opacity:0;pointer-events:none}' +
    '.e3-pill{position:fixed;z-index:3020;left:50%;padding:9px 16px;border-radius:99px;background:#fffaf1;border:1.5px solid #e1d3ba;font-size:15px;font-weight:900;white-space:nowrap;transform:translate(-50%,0);opacity:0;pointer-events:none;' +
      'line-height:20px;max-height:40px;transition:opacity .3s,max-width .5s ease-in,max-height .5s ease-in,padding .5s ease-in,font-size .4s ease-in,line-height .5s ease-in,background .5s,border-color .5s,color .3s;max-width:340px;overflow:hidden}' +
    '.e3-pill.ball{max-width:14px;max-height:14px;padding:0;width:14px;height:14px;font-size:0;line-height:0;background:#fff6cf;border-color:#fff6cf;color:transparent;box-shadow:0 0 14px 6px rgba(255,236,170,.75)}' +
    // 12/22 가르시아 "사진을 넣으면 실제 별자리에 가서 조그맣게 박히는 연출" — 3D 하늘(sky.html thumbTex)의 사진 카드와 같은 모양
    '.e3-photo{position:fixed;z-index:3021;left:0;top:0;width:104px;height:104px;margin:-52px 0 0 -52px;pointer-events:none;opacity:0;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))}' +
    '.e3-after{position:absolute;left:0;right:0;bottom:0;height:var(--ah,auto);padding:0 18px calc(18px + env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;opacity:0;pointer-events:none;transition:opacity .6s}' +
    '.e3-after::-webkit-scrollbar{display:none}.e3-sp{height:0;flex:none}.e3-after.on .e3-sp{transition:height .42s}.e3-btns{margin-top:14px}' +
    // 12/21 가르시아 "별자리를 너무 가려 — 버튼을 아래로, 글귀는 위아래 가운데": 위에서부터 별자리 자리(.e3-sp) → 한 문장(남는 높이 위아래 가운데) → 소식 줄 → 단추(바닥) → 기록 지키기
    '.e3-after{display:flex;flex-direction:column}.e3-after>*{flex:none}.e3-after .e3-sum{order:1;margin:auto 0!important}.e3-after .e3-slot{order:2}.e3-after .e3-pole,.e3-after .e3-gift{order:3}.e3-after .e3-btns{order:4}.e3-after .e3-keep{order:5}' +   // 12/21 가르시아 "소식이 있으면 살짝 보여서 스크롤 · 버튼을 위로" — 문장 → 단추 → 소식 줄, 넘치면 화면 아래 살짝 걸침
    '' +
    '.e3-after.on{opacity:1;pointer-events:auto}' +
    // 12/22 짧은 연출 — 글귀가 가운데 있는 동안(.read) 별자리는 흐리게, 소식 줄은 숨김 · [닫기]는 처음부터 · 우리 개 자리(.e3-slot)는 글귀 밑
    '.e3-sky{transition:opacity .5s}.e3.read .e3-sky{opacity:.12}.e3.read .e3-gift,.e3.read .e3-keep{opacity:0;pointer-events:none}.e3-slot{height:0}.e3.brief .e3-sumt{text-wrap:balance}' +
    '@media (max-height:600px){.e3.wide .e3-gift{margin:0;padding:6px 12px}.e3.wide .e3-gift i{width:26px;height:26px}.e3.wide .e3-btns{margin-top:10px}.e3.wide .e3-btns button{min-height:46px}}' +
    '.e3-ok{position:absolute;left:18px;right:18px;top:14px;display:flex;align-items:center;gap:8px;color:#f4f0ff;font-size:18px;font-weight:900}.e3-ok small{font-size:14px;font-weight:700;color:#aab3dc}' +
    // 12/21 가르시아 "문장으로 완성된 텍스트가 차오르는 게 먼저": 한 문장만 먼저 보이고(sumonly) 나머지 줄·단추는 넓은 하늘 뒤에
    '.e3-after.sumonly{opacity:1}.e3-after>*{transition:opacity .5s}' +
    // 12/28 가르시아 "별자리가 갑자기 나와서 박히는데 설명이 없다 · 쌓여서 뭐가 되는지도" — 별자리 바로 밑 안내(howLine)
    // 12/28 가르시아 "tip. 이라고 적고 테두리 · 강아지가 말하고 나서 살짝 올라오게" — 자리는 미리 비워 두어 다른 글이 안 밀림
    '.e3-how{align-self:center;max-width:100%;box-sizing:border-box;padding:8px 14px;border:1px solid rgba(243,220,156,.5);border-radius:13px;background:rgba(16,21,54,.5);text-align:center;font-size:14px;line-height:1.5;font-weight:700;color:#e9e4f5;word-break:keep-all;opacity:0;transform:translateY(12px);transition:opacity .45s,transform .45s cubic-bezier(.2,.8,.3,1)}.e3-how.lit{opacity:1;transform:none}.e3-how b{margin-right:5px;color:#f6d77a;font-weight:900}' +
    '.e3-after.sumonly:not(.on)>:not(.e3-sum):not(.e3-how){opacity:0}' +
    '.e3-sum{transition:color 1.2s,text-shadow 1.2s}.e3-sum.typing{text-shadow:0 1px 3px rgba(0,0,0,.5),0 2px 14px rgba(0,0,0,.55)}' +
    // 12/22 가르시아 "글씨 적힐 때 주변을 둥글게 감싸고, 내려오면서 배경은 빼" — 낮·노을·밤 그림 어디서나 읽히게 반투명 남색(흰색은 뒤에 나오는 우리 개 말풍선과 헷갈림)
    '.e3-sum{position:relative}.e3-sum::before{content:"";position:absolute;z-index:-1;inset:-14px -8px;border-radius:26px;background:rgba(16,21,54,.66);opacity:0;transition:opacity .6s;pointer-events:none}.e3-sum.e3-bub::before{opacity:1}' +
    // 12/21 소식 묶음 — 영화·선물 상자가 같이 생긴 날만 한 줄(누르면 두 줄로 펼침)
    '.e3 .e3-news{width:100%;font:inherit;font-size:15px;font-weight:800;text-align:left;cursor:pointer;border-radius:16px!important;border:1.5px solid #e9c25a!important;background:#f6d77a!important;color:#2c2018!important;box-shadow:none!important}' +
    '.e3-news i.n2{position:relative;width:46px;height:34px;background:none}.e3-news i.n2 s{position:absolute;top:0;width:32px;height:32px;background:center/contain no-repeat}' +
    '.e3-news i.n2 s:first-child{left:0;background-image:url(icons/soft/film/projector_on.webp?v=2)}.e3-news i.n2 s+s{left:15px;top:4px;background-image:url(icons/mungmaeul/box_0.webp)}' +
    '.e3-news span small{display:block;font-size:13px;font-weight:700;color:#7a5a1c}.e3 .e3-news b{color:#7a5a1c}' +
    '.e3-talk.mv{transition:top .4s,left .4s}' +
    '.e3-sum{font-size:17px;font-weight:900;text-align:center}.e3-sum small{display:block;margin-top:3px;font-size:14px;color:#8a735c;font-weight:700}' +
    '.e3-btns{display:flex;gap:8px}.e3-btns button{flex:1;min-height:50px;border:0;border-radius:15px;font:inherit;font-size:16px;font-weight:900;cursor:pointer}' +
    '.e3-btns .sub{background:#ece2cf;color:#5a4632}.e3-btns .main{background:#f2b52f;color:#2c2018}' +
    // 12/21 가르시아 "별자리를 보여 주고 강아지가 그림으로 올라와서 한마디 — 말풍선": 별자리 위 줄에 우리 개 몸 그림(톡 올라와 콩콩) + 옆 말풍선
    '.e3-talk{position:fixed;z-index:3021;display:flex;align-items:flex-end;gap:10px;pointer-events:none}' +
    '.e3-dogi{flex:none;display:block;width:var(--dh,80px);height:var(--dh,80px);object-fit:contain;object-position:bottom;opacity:0;transform:translateY(24px) scale(.55);transform-origin:50% 100%;transition:opacity .3s,transform .5s cubic-bezier(.2,1.5,.4,1);filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}' +
    '.e3-talk.on .e3-dogi{opacity:1;transform:none}.e3-talk.hop .e3-dogi{animation:e3hop .9s ease-in-out}' +
    '@keyframes e3hop{0%,100%{transform:none}20%{transform:translateY(-12px)}40%{transform:none}60%{transform:translateY(-7px)}80%{transform:none}}' +
    '.e3-voice{position:relative;margin-bottom:max(6px,calc(var(--dh,80px)*.38));max-width:min(300px,calc(100vw - var(--dh,80px) - 46px));line-height:1.4;padding:9px 14px;border-radius:18px;background:rgba(255,250,240,.96);' +
      'box-shadow:0 2px 10px rgba(10,14,40,.3);font-size:15px;font-weight:800;color:#3a2a1c;word-break:keep-all;opacity:0;transform:scale(.7);transform-origin:0 100%;transition:opacity .3s,transform .4s cubic-bezier(.2,1.4,.4,1)}' +
    '.e3-voice.on{opacity:1;transform:none}' +
    '.e3-voice::before{content:"";position:absolute;left:-7px;bottom:12px;border:7px solid transparent;border-left:0;border-right-color:rgba(255,250,240,.96)}' +
    // 12/21 가르시아 "강아지가 왼쪽에서 말할 때랑 오른쪽에서 말할 때랑 랜덤" — 산책마다 정해 우리 개가 오른쪽(.r)이면 말풍선 꼬리도 오른쪽
    '.e3-talk.r{flex-direction:row-reverse}.e3-talk.r .e3-voice::before{left:auto;right:-7px;border:7px solid transparent;border-right:0;border-left-color:rgba(255,250,240,.96)}' +
    '@media (prefers-reduced-motion:reduce){.e3-dogi,.e3-voice{transition:none!important;animation:none!important}}' +
    '.e3-pole{margin:14px 0 0;padding:10px 12px;border-radius:16px;background:#fffaf1;border:1.5px solid #e8dcc6}' +
    '.e3-pole .t{font-size:14px;font-weight:800;color:#8a735c;margin-bottom:8px;display:flex;justify-content:space-between}.e3-pole .t em{font-style:normal;font-weight:700;color:#b0977c}' +
    '.e3-fs{display:flex;gap:12px}' +
    '.e3-pf{position:relative;flex:none;display:block;width:46px;height:46px;min-height:0;aspect-ratio:1;padding:0;border:0;border-radius:50%;background:#fff3d9 center 18%/150% no-repeat;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #e8dcc6;cursor:default}' +
    '.e3-pf.kung{box-shadow:0 0 0 2px #fff,0 0 0 3.5px #f0a37e}' +
    '.e3-pf.kung::after{content:"킁";position:absolute;right:-6px;top:-6px;padding:1px 5px;border-radius:99px;background:#e0663a;color:#fff;font-size:12px;font-weight:900}' +
    '.e3-gift{display:flex;align-items:center;gap:10px;margin:10px 0;padding:11px 14px;border-radius:16px;background:#fffaf1;border:1.5px solid #e8dcc6;color:#4a3a2a;font-size:15px;font-weight:800;text-decoration:none}' +
    '.e3-gift i{flex:none;width:34px;height:34px;background:url(icons/mungmaeul/box_0.webp) center/contain no-repeat}.e3-gift span{flex:1}.e3-gift b{color:#b0977c}' +
    '.e3-gift.film i{background-image:url(icons/soft/film/projector_on.webp?v=2)}' +
    '.e3-gift.friend i{background-image:url(icons/soft/dex/beagle.webp)}.e3-gift.walk i{background-size:contain}' +   // 12/21 산책 중에 찍어 둔 친구 카드   // 12/21 별자리 완성 — 별빛 프로젝터·이 달 영화
    '.e3-keep{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:14px;font-weight:700;color:#8a735c}.e3-keep a{display:inline-flex;align-items:center;min-height:44px;margin:-12px 0 -12px auto;font-weight:900;color:#2f3a6e}' +
    '.e3 [hidden]{display:none!important}' +   // 12/20 밤 점검 — 위 display:flex·block이 hidden을 덮어 선물 없는 산책에도 '선물 상자는 아지트 문 앞에'가 떴다
    // 넓은 하늘 아래 판 — 남색 유리
    // 12/22 가르시아 사진(작은 아이폰 — 별자리가 안 보임): 낮은 화면에선 이 판이 별자리까지 덮었다 — 짙어지는 자리를 별자리 아래(--cut, plan())부터로
    '.e3.wide .e3-sheet{background:linear-gradient(rgba(14,19,48,0) var(--cut,0px),rgba(14,19,48,.55) calc(var(--cut,0px) + 60px),rgba(14,19,48,.88) calc(var(--cut,0px) + 120px),#0e1330 calc(var(--cut,0px) + 160px))}' +
    '.e3.wide .e3-sum{color:#f4f0ff}.e3.wide .e3-sum small{color:#aab3dc}' +
    // 12/21 가르시아 "2번 진행" — 그날 한 문장(하늘 별 하나 화면의 그 문장)을 산책 끝에서 바로: 별이 박힌 뒤 판 맨 위 큰 글씨가 그날 일기
    '.e3-sum.memo .e3-sumt{display:block;font-size:var(--sf,20px);line-height:1.5;word-break:keep-all;margin:var(--sm,6px) 0}.e3-sum.memo small{margin-top:6px}' +   // 12/21 --sf·--sm은 아래 줄 수에 따라 plan()이 줄임
    '.e3.wide .e3-pole,.e3.wide .e3-gift{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.14);color:#eef0ff}' +
    '.e3.wide .e3-pole .t{color:#c3cae8}.e3.wide .e3-pole .t em,.e3.wide .e3-gift b{color:#8f98c4}' +
    '.e3.wide .e3-gift.film,.e3.wide .e3-gift.walk{background:#f6d77a;border-color:#e9c25a;color:#2c2018}.e3.wide .e3-gift.film b,.e3.wide .e3-gift.walk b{color:#7a5a1c}' +   // 12/21 가르시아 "영화 알림은 노란 걸로"
    '.e3.wide .e3-pf{box-shadow:0 0 0 2px #1b2140,0 0 0 3.5px rgba(255,255,255,.25)}' +
    '.e3.wide .e3-btns .sub{background:rgba(255,255,255,.12);color:#eef0ff}.e3.wide .e3-btns .main{background:#f6d77a;color:#2c2018}' +
    '.e3-after .e3-keep{margin:14px 0 4px}' +   // 12/23 가르시아 "버튼하고 간격 좀 벌려줘"
    '.e3.wide .e3-keep{color:#aab3dc}.e3.wide .e3-keep a{color:#f6d77a}' +
    '.e3-toast{position:fixed;z-index:3030;left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 18px;border-radius:14px;background:rgba(30,30,40,.86);color:#fff;font-size:15px;font-weight:700;opacity:0;transition:opacity .25s;pointer-events:none;text-align:center}' +
    '.e3-toast.on{opacity:1}' +
    // 화면 색 테마(모노 등)가 단추 모서리·테·그림자를 덮어써도 시안 모양 그대로
    '.e3 .e3-chip,.e3 .e3-pf{border-radius:99px!important}.e3 .e3-chip{border:1.5px solid #e1d3ba!important;box-shadow:none!important;background:#fffaf1!important;color:#4a3a2a!important}' +
    '.e3 .e3-chip[aria-pressed=true]{background:#ffe39a!important;border-color:#d9ad4f!important;color:#2c2018!important}' +
    '.e3 .e3-pf{border:0!important;padding:0!important;width:46px!important;height:46px!important;min-width:0!important}' +
    '.e3 .e3-save{border-radius:16px!important;border:0!important;background:#f2b52f!important;color:#2c2018!important}' +
    '.e3 .e3-btns button{border-radius:15px!important;border:0!important;box-shadow:none!important}.e3 .e3-btns .sub{background:#ece2cf!important;color:#5a4632!important}.e3 .e3-btns .main{background:#f2b52f!important;color:#2c2018!important}' +
    '.e3.wide .e3-btns .sub{background:rgba(255,255,255,.12)!important;color:#eef0ff!important}.e3.wide .e3-btns .main{background:#f6d77a!important;color:#2c2018!important}' +
    '.e3 .e3-more{background:none!important;border:0!important;box-shadow:none!important}' +
    // 12/28 [이 산책 지우기] 묻는 판
    '.e3-ask{position:absolute;inset:0;z-index:9;display:flex;align-items:flex-end;background:rgba(44,32,24,.4)}.e3-ask>div{flex:1;padding:22px 18px calc(18px + env(safe-area-inset-bottom));background:#f7efe2;color:#2c2018;border-radius:22px 22px 0 0}' +
    '.e3-ask b{display:block;font-size:18px}.e3-ask p{margin:4px 0 16px;font-size:15px;line-height:1.5;color:#5f4a36}.e3-ask .r{display:flex;gap:8px}.e3 .e3-ask button{flex:1;min-height:52px;border-radius:16px!important;border:1.5px solid #dccbaf!important;background:#fffaf0!important;box-shadow:none!important;color:#2c2018!important;font:inherit;font-size:16px;font-weight:800;cursor:pointer}.e3 .e3-ask .go{background:#a5341f!important;border-color:#a5341f!important;color:#fff!important}' +
    '.e3-input button:focus-visible,.e3-ask button:focus-visible{outline:2px solid #2c2018;outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.e3-art .dusk,.e3-art .night,.e3-pill,.e3-after,.e3-art{transition:none!important}}';

  var MOOD = [['short', '짧게'], ['ok', '적당히'], ['full', '실컷 킁킁']];
  // 12/22 가르시아 "두 가지 넣기" — 걷지 않은 외출(노견·아픈 날). 있었던 일 did에 carry|stroller로 저장, 둘 중 하나만
  var OUT = [['carry', '안고 바람 쐬기'], ['stroller', '개모차 타고']];
  var POO = [['0', '안 했어요'], ['1', '치웠어요'], ['left', '못 치웠어요']];
  // 12/20 가르시아 "전봇대 쪽지 얼굴을 주민들로 맞춰줘" — 왈왈마을 주민 열 마리(walk-lines.js VILLAGE와 같게)
  var FACES = ['golden', 'shiba', 'chihuahua', 'bichon_cube', 'maltese_pinkear', 'poodle_pompom', 'beagle', 'jindo', 'corgi', 'frenchie'];
  var IW = 1125, IH = 2000;
  var BOX = { x: 250, y: 150, w: 600, h: 430 };   // 이 달 별자리 자리(그림 점 — 하늘 안, 지평선 위)
  // 둘레 달 — [dx, dy]: 지난달·두 달 전·석 달 전. 12/21 가르시아 "실제로 9월 10월은 저렇지 않아" — 걸은 달만, 하늘 화면 모양 그대로(돌리기·뒤집기·다음 달 점선 뺌)
  var NEAR = [[-760, 90], [-640, -600], [640, -600]];

  function $(c, root) { return (root || document).querySelector(c); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hm(m) { m = Math.round(m); var h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; }   // 60분부터 '1시간 5분'
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymShift(ym, d) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + d; while (m < 0) { m += 12; y--; } while (m > 11) { m -= 12; y++; } return y + '-' + pad2(m + 1); }
  function hash(s) { var h = 7; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function idOf(w) { return window.WalsonStore && WalsonStore.walkId ? WalsonStore.walkId(w) : String(w.endedAt || w.loggedAt || w.startedAt || w.date); }
  function moodOf(w) { return w.feel === 'short' ? 'short' : w.feel === 'enough' ? (Number(w.sniff) >= 4 ? 'full' : 'ok') : ''; }
  function pooOf(w) { if (w.poop == null || w.poop === '') return (w.poopMarks && w.poopMarks.length) ? '1' : ''; return Number(w.poop) === 0 ? '0' : w.poopLeft ? 'left' : '1'; }
  function outOf(w) { var d = w && Array.isArray(w.did) ? w.did : []; return d.indexOf('carry') >= 0 ? 'carry' : d.indexOf('stroller') >= 0 ? 'stroller' : ''; }
  function todOf(w) {   // 걸은 시간대 — 거리 그림 셋(낮·저녁·밤)
    var t = w.logged !== 'after' && (w.startedAt || w.endedAt) ? new Date(w.startedAt || w.endedAt) : new Date(), h = t.getHours();
    return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
  }
  function keepTipOk() {   // sky.html keepTip과 같은 조건 — 첫 산책 저장 뒤 한 번
    try {
      if (localStorage.getItem('walson_keep_tip') || localStorage.getItem('petwalk_sample_mode') === '1') return null;
      var a = JSON.parse(localStorage.getItem('walson_account') || 'null'); if (a && a.rt) return null;
      var c = window.WALSON_CONFIG || {}, b = c.cloudBackup;
      return !!(b && b.url && b.anonKey) && (c.account === true || (c.account === 'admin' && !!(localStorage.getItem('petwalk_admin_token') || localStorage.getItem('walson_invite'))));
    } catch (e) { return null; }
  }

  function run(walk0, o) {
    o = o || {};
    if (!document.getElementById('e3-css')) { var st = el('style'); st.id = 'e3-css'; st.textContent = CSS; document.head.appendChild(st); }
    var S = window.WalsonStars, endId = idOf(walk0), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tod = todOf(walk0), afterLog = walk0.logged === 'after';
    var root = el('div', 'e3'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '산책 끝');
    root.innerHTML = '<div class="e3-scene"><div class="e3-art still">' +
      '<img class="day" src="icons/walk-scene/pole/bg_day.webp" alt=""><img class="dusk" src="icons/walk-scene/pole/bg_dusk.webp" alt=""><img class="night" src="icons/walk-scene/pole/bg_night.webp" alt="">' +
      '<canvas class="e3-sky"></canvas><div class="e3-tap" role="button" aria-label="별자리 크게 보기"></div></div>' +
      '<div class="e3-sheet"><div class="e3-input"><div class="e3-head"><h2></h2><div class="e3-meta"></div><div class="e3-got"></div></div><div class="e3-rows"></div>' +
      '<button type="button" class="e3-save">기록 남기기</button><button type="button" class="e3-more">자세히 적기</button></div>' +
      '<div class="e3-after"><div class="e3-ok"><span></span><small>저장됐어요 ✓</small></div><div class="e3-sp"></div><div class="e3-how" hidden></div><div class="e3-sum"><span class="e3-sumt"></span><small></small></div>' +
      '<div class="e3-slot"></div><div class="e3-btns"><button type="button" class="main e3-close">닫기</button></div>' +
      '<div class="e3-pole" hidden><div class="t">오늘 전봇대에서 맡은 냄새</div><div class="e3-fs"></div></div>' +   // 12/21 가르시아 "산책 중에 묘사된 걸로 충분해" — 산책 끝 판에선 숨김(얼굴 고르기 코드는 그대로)
      '<a class="e3-gift walk" href="azit.html?gift=walk" hidden><i></i><span></span><b>›</b></a>' +   // 12/22 첫 산책 선물 — 걷는 모습(azit.html giftCard)
      '<a class="e3-gift film" href="film.html" hidden><i></i><span></span><b>›</b></a>' +
      '<a class="e3-gift" href="azit.html" hidden><i></i><span>선물 상자는 아지트 문 앞에 뒀어요</span><b>›</b></a>' +
      '<a class="e3-gift friend" href="dex.html?pending=1" hidden><i></i><span></span><b>›</b></a>' +   // 12/21 가르시아 "QR 찍은 친구 어디서 확인" — 산책 중에 받아 둔 카드, 넣을지 고르러
      '<div class="e3-keep" hidden></div>' +
      '</div></div></div>' +
      '<div class="e3-pill"></div><div class="e3-talk"><img class="e3-dogi" alt=""><div class="e3-voice"><span></span></div></div><div class="e3-toast"></div>';
    document.body.appendChild(root);
    var scene = $('.e3-scene', root), art = $('.e3-art', root), imgs = art.querySelectorAll('img'), dusk = $('.dusk', root), night = $('.night', root);
    var cv = $('.e3-sky', root), ctx = cv.getContext('2d'), tap = $('.e3-tap', root), sheet = $('.e3-sheet', root), input = $('.e3-input', root), after = $('.e3-after', root);
    var pill = $('.e3-pill', root), voice = $('.e3-voice', root), talk = $('.e3-talk', root), dogi = $('.e3-dogi', root), toastEl = $('.e3-toast', root);
    var T = [], PEND = [], FAST = false, running = false;
    // 12/21 화면을 누르면 끝까지 바로(FAST) — 남은 차례를 순서대로 당겨 돌리고, 움직이던 것은 다음 그림에서 끝
    function later(ms, fn) {
      var it = { fn: fn, due: performance.now() + ms };
      it.id = setTimeout(function () { var i = PEND.indexOf(it); if (i >= 0) PEND.splice(i, 1); fn(); }, FAST ? 0 : reduce ? Math.min(ms, 80) : ms);
      PEND.push(it); T.push(it.id);
    }
    function tween(ms, fn, done) { if (reduce) ms = 40; var s = performance.now(); (function f(n) { var k = FAST ? 1 : Math.min(1, (n - s) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(s); }
    function flyTween(msf, fn, done) { var s0 = performance.now(), last = 0; (function f(n) { var k = FAST || reduce ? 1 : Math.min(1, Math.max(last, (n - s0) / msf())); last = k; fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(s0); }
    var filled = false, fillNow = null, flyEnd = null;
    function skipAll() {
      if (FAST || !running) return; FAST = true;
      var list = PEND.slice().sort(function (a, b) { return a.due - b.due; }); PEND.length = 0;
      list.forEach(function (it) { clearTimeout(it.id); it.fn(); });
    }
    // 12/28 산책 비평 13번 — 안 보이는 아래 판([닫기])은 눌리지 않게, 저장된 뒤엔 읽어 주고 초점을 [닫기]로
    after.inert = true; toastEl.setAttribute('role', 'status');
    function afterOn() {
      after.classList.add('on'); after.inert = false; input.inert = true; tap.tabIndex = 0;
      if (window.WalkScreen && WalkScreen.say) WalkScreen.say('저장됐어요. ' + $('.e3-sumt', root).textContent);
      if (!root.contains(document.activeElement) || input.contains(document.activeElement)) $('.e3-close', root).focus({ preventScroll: true });
    }
    tap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap.click(); } });
    function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 1600); }

    // ① 머리 · 칩
    function headMin(w) { $('h2', root).textContent = (afterLog ? '다녀온 산책 적었어요' : '다녀왔어요') + ' · ' + hm(w.durationMin || 0); $('.e3-ok span', root).textContent = $('h2', root).textContent; }   // 자세히 적기에서 시간을 줄이면 다시
    headMin(walk0);
    $('.e3-meta', root).textContent = (o.rest || '').replace(/^ · /, '');
    if (!o.rest) $('.e3-meta', root).hidden = true;
    var gotBox = $('.e3-got', root);
    (o.chips || []).slice(0, 3).forEach(function (t) { var sp = el('span'); sp.textContent = t; gotBox.appendChild(sp); });
    if (!gotBox.children.length) gotBox.hidden = true;
    var p = (window.WalsonStore && WalsonStore.profile && WalsonStore.profile()) || {};
    var others = Array.isArray(p.others) ? p.others.filter(function (x) { return x && x.id && x.name; }) : [];
    var dogs = others.length ? [['main', p.name || '대표 강아지']].concat(others.map(function (x) { return [x.id, x.name]; })) : [];
    var ans = { mood: moodOf(walk0), poo: pooOf(walk0), out: outOf(walk0), dogs: [] };
    if (dogs.length) {
      var ids = dogs.map(function (d) { return d[0]; });
      if (Array.isArray(walk0.dogs) && walk0.dogs.length) ans.dogs = walk0.dogs.filter(function (x) { return ids.indexOf(x) >= 0; });
      else { try { var last = JSON.parse(localStorage.getItem('walson_with_last')); if (Array.isArray(last)) ans.dogs = last.filter(function (x) { return ids.indexOf(x) >= 0; }); } catch (e) { /* 모두 */ } }
      if (!ans.dogs.length) ans.dogs = ids.slice();
    }
    // 12/22 점검 — 가끔 쓰는 답이라 접어 둠. 바로 앞 산책에서 골랐으면 처음부터 펼침
    var outOpen = (function () {
      var at = function (x) { return x.endedAt || x.startedAt || x.loggedAt || Date.parse(x.date) || 0; }, pv = null;
      try { WalsonStore.walks().forEach(function (x) { if (x && idOf(x) !== endId && (!pv || at(x) > at(pv))) pv = x; }); } catch (e) { pv = null; }
      return !!outOf(pv);
    })();
    function rowHtml(k, label, short, list, on) {   // short — 낮은 화면에서 칩 왼쪽에 붙는 짧은 제목
      return '<div class="e3-row" data-k="' + k + '"><b><span class="l">' + label + '</span><span class="s">' + short + '</span></b>' + list.map(function (x) { return '<button type="button" class="e3-chip" data-v="' + x[0] + '" aria-pressed="' + !!on(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
    }
    function paintRows() {
      $('.e3-rows', root).innerHTML = (dogs.length ? rowHtml('dogs', '누구랑 갔어요?', '누구랑', dogs, function (v) { return ans.dogs.indexOf(v) >= 0; }) : '') +
        rowHtml('mood', '오늘 산책 어땠어요?', '산책', MOOD, function (v) { return ans.mood === v; }) +
        rowHtml('poo', '응가', '응가', POO, function (v) { return ans.poo === v; }) +
        (outOpen || ans.out ? rowHtml('out', '걷지 않고 다녀왔다면', '걷지 않고', OUT, function (v) { return ans.out === v; })
          : '') +
        // 12/28 산책 비평 6번 — '걷지 않았어요'가 취소처럼 읽혀 이름을 내용대로, 잘못 켠 산책은 바로 지울 수 있게
        '<div class="e3-links">' + (outOpen || ans.out ? '' : '<button type="button" class="e3-fold" aria-expanded="false">안거나 개모차로 다녀왔다면</button>') + '<button type="button" class="e3-del">이 산책 지우기</button></div>';
    }
    paintRows();
    $('.e3-rows', root).addEventListener('click', function (e) {
      if (e.target.closest('.e3-fold')) { outOpen = true; paintRows(); fit(); var fc = $('[data-k=out] .e3-chip', root); if (fc) fc.focus({ preventScroll: true }); return; }
      if (e.target.closest('.e3-del')) { askDel(); return; }
      var b = e.target.closest('.e3-chip'); if (!b) return;
      var k = b.parentNode.getAttribute('data-k'), v = b.getAttribute('data-v');
      if (k === 'dogs') { var i = ans.dogs.indexOf(v); if (i >= 0) { if (ans.dogs.length > 1) ans.dogs.splice(i, 1); } else ans.dogs.push(v); }
      else ans[k] = ans[k] === v ? '' : v;
      paintRows();
      var again = $('[data-k=' + k + '] [data-v="' + v + '"]', root); if (again) again.focus({ preventScroll: true });
      save();   // 12/28 산책 비평 7번 — [기록 남기기]를 안 누르고 나가도 고른 답은 남게
    });
    function askDel() {
      var q = el('div', 'e3-ask', '<div role="alertdialog" aria-modal="true" aria-label="이 산책 지우기"><b>이 산책을 지울까요?</b><p>별과 적은 것이 같이 사라져요.</p><div class="r"><button type="button" class="no">그대로 두기</button><button type="button" class="go">지우기</button></div></div>');
      function shut() { q.remove(); var d = $('.e3-del', root); if (d) d.focus({ preventScroll: true }); }
      q.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.target.closest('.go')) {
          if (window.WalsonWalkEdit && WalsonWalkEdit.remove && WalsonWalkEdit.remove(fresh())) { leave('index.html'); return; }
          toast('지우지 못했어요. 다시 눌러 주세요.'); shut(); return;
        }
        if (e.target === q || e.target.closest('.no')) shut();
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
      root.appendChild(q); $('.no', q).focus({ preventScroll: true });
    }

    // 답 저장 — 저장 값은 기록 판(walk-edit.js)과 같은 칸: feel·sniff(실컷 enough·5 · 적당히 enough·3 · 아쉬워요 short) · poop(0 안 함 · 1 함) · poopLeft(못 치움) · dogs
    function save() {
      var raw = WalsonStore.walks(), j = -1;
      raw.forEach(function (x, i) { if (idOf(x) === endId) j = i; });
      if (j < 0) return null;
      var t = raw[j];
      if (ans.mood === 'short') { t.feel = 'short'; delete t.sniff; }
      else if (ans.mood) { t.feel = 'enough'; t.sniff = ans.mood === 'full' ? 5 : 3; }
      else { delete t.feel; delete t.sniff; }
      if (ans.poo === '0') { t.poop = 0; delete t.poopLeft; }
      else if (ans.poo) { t.poop = Math.max(1, Number(t.poop) || Number(walk0.poop) || 1); if (ans.poo === 'left') t.poopLeft = 1; else delete t.poopLeft; }
      else { delete t.poop; delete t.poopLeft; }
      var did = (Array.isArray(t.did) ? t.did : []).filter(function (k) { return k !== 'carry' && k !== 'stroller'; });
      if (ans.out) did.unshift(ans.out);
      if (did.length) t.did = did; else delete t.did;
      if (dogs.length) { t.dogs = ans.dogs.slice(); try { localStorage.setItem('walson_with_last', JSON.stringify(ans.dogs)); } catch (e) { /* 다음에 다시 고름 */ } }
      if (!t.weather) try {   // 날씨 칸이 3시간 안에 받은 하늘(기록 판과 같게 — 고치려면 자세히 적기)
        var wx = JSON.parse(localStorage.getItem('walson_wx') || 'null');
        if (wx && wx.kind && Date.now() - wx.at < 3 * 36e5) t.weather = wx.kind;
      } catch (e) { /* 안 골라 둠 */ }
      if (!WalsonStore.saveWalks(raw)) { toast('저장하지 못했어요. 저장 공간을 확인해 주세요.'); return null; }
      return t;
    }
    function fresh() { var w = null; (WalsonStore.walks() || []).forEach(function (x) { if (idOf(x) === endId) w = x; }); return w || walk0; }
    // 그날 한 문장 — sky.html sayOf와 같은 재료(star-memory.js sentence · 별 기억 카드에서 고친 문장이 있으면 그것)
    function memoOf(w) {
      var Mm = window.WalsonMemory; if (!Mm || !Mm.sentence || !M || !w) return '';
      try {
        var my = Mm.mine ? Mm.mine(w) : null; if (my && my.edit) return my.edit;
        var days = {}; (M.walks || []).forEach(function (x) { if (x.date <= w.date) days[x.date] = 1; });
        return Mm.sentence(w, { nth: Object.keys(days).length, monthStars: (M.walks || []).map(function (x) { return x.walk; }), name: (window.WalsonStars && WalsonStars.starName ? WalsonStars.starName() : '우리 개 별자리') }).text || '';
      } catch (e) { return ''; }
    }
    function sumFill(w, got) {   // 별이 뜬 산책: 위 = 그날 한 문장, 아래 = 숫자 한 줄 / 아니면 예전처럼 숫자 한 줄
      var memo = got ? memoOf(w) : '', box = $('.e3-sum', root);
      if (!memo) return false;
      box.classList.add('memo');
      $('.e3-sumt', root).textContent = memo;
      $('.e3-sum small', root).textContent = '';   // 12/21 가르시아 "한 문장이면 됨 — 그 밑 글귀는 없애" (분·킁킁·응가는 한 문장에 · 걸은 날은 'O월의 N번째 별')
      $('.e3-sum small', root).hidden = true;
      return true;
    }
    function summary(w) {
      var m = moodOf(w), pp = pooOf(w), ot = outOf(w), bits = [hm(w.durationMin || 0)];
      if (ot) bits.push(OUT.filter(function (x) { return x[0] === ot; })[0][1]);
      if (m) bits.push(MOOD.filter(function (x) { return x[0] === m; })[0][1]);
      if (pp === '1') bits.push('응가 치웠어요'); else if (pp === 'left') bits.push('응가 못 치웠어요');
      return bits.join(' · ');
    }
    function detail(then) {   // 예전 기록 판 그대로(사진·하늘·있었던 일·한 줄·별로 올리기)
      if (!window.WalsonWalkEdit) { toast('기록 판을 불러오지 못했어요.'); return; }
      WalsonWalkEdit.open(fresh(), { write: { title: '오늘 산책 기록', sub: hm(fresh().durationMin || 0) + (o.rest || ''), chips: o.chips || [], noGift: true },
        onDone: function (kind) { var w = fresh(); headMin(w); ans.mood = moodOf(w); ans.poo = pooOf(w); ans.out = outOf(w); paintRows(); if (then) then(kind, w); },
        onClose: function () { var w = fresh(); ans.mood = moodOf(w); ans.poo = pooOf(w); ans.out = outOf(w); paintRows(); } });
      var we = document.querySelector('.we'); if (we) we.style.zIndex = 3050;
    }

    // 화면 맞추기 · 별 판
    var W = 0, H = 0, sc = 1, ox = 0, SKY_H = 0, UP = 0, raised = true, DPR = Math.min(2, window.devicePixelRatio || 1);
    var nightK = 0, todayK = 0, lineK = 0, landGlow = 0, zoomK = 0, labelK = 0, shineK = 0, SCR = 0, ZS = .5, TGY = 0, TGX = 0, t0 = performance.now();
    function img2scr(x, y) { return [ox + x * sc, y * sc]; }
    function camPt(q) {
      if (!zoomK) return q;
      var c = img2scr(BOX.x + BOX.w / 2, BOX.y + BOX.h / 2), s = 1 - zoomK + zoomK * ZS, Tg = [TGX || W / 2, (TGY || H * .26) - SCR];
      return [q[0] * s + zoomK * (Tg[0] - ZS * c[0]), q[1] * s + zoomK * (Tg[1] - ZS * c[1])];
    }
    function maskSet() {
      var end = SKY_H + (H * .82 - SKY_H) * zoomK, m = 'linear-gradient(#000 0,#000 ' + Math.round(end * .7) + 'px,transparent ' + Math.round(end) + 'px)';
      cv.style.webkitMaskImage = cv.style.maskImage = m;
    }
    function fit() {
      W = scene.clientWidth; H = scene.clientHeight; sc = H / IH; if (IW * sc < W) sc = W / IW; ox = W - IW * sc;   // 12/20 오른쪽에 맞춤 — 오른쪽 끝 전봇대(쪽지 붙은 기둥)가 잘리지 않게
      Array.prototype.forEach.call(imgs, function (im) { im.style.left = ox + 'px'; im.style.width = (IW * sc) + 'px'; im.style.height = (IH * sc) + 'px'; });
      SKY_H = Math.round(IH * .47 * sc);
      cv.style.height = H + 'px'; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); maskSet();
      tap.style.height = Math.round(IH * .4 * sc) + 'px';
      var top = H - sheet.offsetHeight + 70;   // 적을 때는 그림을 올려 걸어온 길(그림 높이 90%)이 칸 바로 위에
      UP = Math.min(0, Math.round(top - IH * (innerHeight <= 740 ? .84 : .9) * sc));   // 낮은 화면은 길바닥 대신 나무·벤치가 보이게
      art.style.setProperty('--up', (raised ? UP : 0) + 'px');
      build();
    }

    // 이 달 별자리 — walk-stars.js 그대로(모양·켜진 점·산책 별), 오늘 별만 박힐 때까지 숨김
    var dogId = S ? S.dogId() : 'pom', ym = (walk0.date || '').slice(0, 7) || ymShift(new Date().toISOString().slice(0, 7), 0);
    var M = null, all = [], P = [], PL = [], E = [], todayIdx = [], firstToday = -1, nth = 0, shadows = [], BG = [];
    function fitShape(pts, cx, cy, s0) {   // 모양 점 → 그림 점(BOX 크기, 가운데 cx·cy)
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      pts.forEach(function (q) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
      var s = s0 || Math.min(BOX.w / Math.max(1, x1 - x0), BOX.h / Math.max(1, y1 - y0));
      return { s: s, f: function (x, y) { return [cx + (x - (x0 + x1) / 2) * s, cy + (y - (y0 + y1) / 2) * s]; } };
    }
    function build() {
      if (!S) return;
      try { M = S.month(null, ym); } catch (e) { M = null; }
      if (!M) return;
      var cx = BOX.x + BOX.w / 2, cy = BOX.y + BOX.h / 2;
      var pts = S.shapePoints(dogId, ym), fz = fitShape(pts, cx, cy), paths = S.shapePaths(dogId, ym);
      P = pts.map(function (q) { var g = fz.f(q.x, q.y); return { x: g[0], y: g[1], eye: q.eye, outline: q.outline }; });
      E = S.shapeEdges(dogId, ym);
      PL = E.map(function (e, i) { var raw = paths && paths[i]; return raw ? raw.map(function (q) { var g = fz.f(q[0], q[1]); return { x: g[0], y: g[1] }; }) : [P[e[0]], P[e[1]]]; });
      all = M.stars.concat(M.over); todayIdx = []; firstToday = -1;
      all.forEach(function (it, i) { if (it.walk && idOf(it.walk) === endId) { todayIdx.push(i); if (firstToday < 0) firstToday = i; } });
      nth = 0; M.walks.forEach(function (x, i) { if (idOf(x.walk) === endId) nth = i + 1; });
      // 둘레 달 — 지난 석 달(켜진 만큼)·다음 달(빈 점선)
      shadows = [];
      NEAR.forEach(function (d, k) {
        var y2 = ymShift(ym, -(k + 1)), mm = null;
        try { mm = S.month(null, y2); } catch (e) { mm = null; }
        if (!mm || !mm.walks || !mm.walks.length) return;   // 안 걸은 달은 하늘에 없음
        var sp = S.shapePoints(dogId, y2), f2 = fitShape(sp, cx + d[0], cy + d[1], fz.s);
        shadows.push({ m: Number(y2.slice(5, 7)) + '월', next: false, lit: mm.lit || 0, q: sp.map(function (pt) { return f2.f(pt.x, pt.y); }), e: S.shapeEdges(dogId, y2), c: [cx + d[0], cy + d[1] + 240] });
      });
      var r = 7; BG = [];
      for (var i = 0; i < 170; i++) { r = (r * 9301 + 49297) % 233280; var a = r / 233280; r = (r * 9301 + 49297) % 233280; var b = r / 233280; r = (r * 9301 + 49297) % 233280; BG.push([-900 + a * 2900, -1100 + b * 2600, r / 233280]); }
    }
    function pos(i) {
      if (i < M.stars.length && i < P.length) return P[i];
      var it = all[i];
      if (it && it.near != null && P[it.near]) { var c = P[it.near], ang = (i * 2.4 + it.near * .9) % 6.283; return { x: c.x + Math.cos(ang) * 40, y: c.y + Math.sin(ang) * 40 }; }
      var a2 = (hash(i + ym) % 628) / 100, d = Math.max(BOX.w, BOX.h) * (.55 + (hash(i) % 20) / 100);
      return { x: BOX.x + BOX.w / 2 + Math.cos(a2) * d, y: BOX.y + BOX.h / 2 + Math.sin(a2) * d * .7 };
    }
    function scr(q) { return camPt(img2scr(q.x != null ? q.x : q[0], q.y != null ? q.y : q[1])); }
    function star(x, y, r, a, tw, c) {
      c = c || [255, 236, 170];
      var g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      g.addColorStop(0, 'rgba(' + c + ',' + (.5 * a * tw) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,252,240,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    function look(it) { var t = S.todOf(it.h == null ? 20 : it.h); return { r: 1.6 + 1.8 * S.starSize(it.min || 0), c: t && t.c ? t.c : [255, 236, 170] }; }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (!M || (nightK <= .01 && todayK <= 0)) return;
      var now = (performance.now() - t0) / 1000, k = zoomK, lit = Math.min(M.stars.length, P.length);
      var LR = labelK > 0 && firstToday >= 0 ? starLabel() : null;   // 오늘 별 이름 자리 — 둘레 달 이름이 겹치면 숨김(12/21)
      if (k > 0) {   // 넓은 하늘 — 바탕 별 · 둘레 달
        BG.forEach(function (b, i) {
          var q = camPt(img2scr(b[0], b[1])); if (q[0] < -4 || q[0] > W + 4 || q[1] < -4 || q[1] > H) return;
          ctx.fillStyle = 'rgba(230,236,255,' + (k * (.18 + .4 * b[2]) * (.75 + .25 * Math.sin(now * .9 + i))) + ')';
          ctx.beginPath(); ctx.arc(q[0], q[1], .5 + b[2] * .9, 0, 7); ctx.fill();
        });
        shadows.forEach(function (sh) {
          var q = sh.q.map(function (z) { return camPt(img2scr(z[0], z[1])); }), a = k * (sh.next ? .32 : .45);
          ctx.strokeStyle = 'rgba(200,210,245,' + a * .55 + ')'; ctx.lineWidth = 1;
          sh.e.forEach(function (e) { if (!q[e[0]] || !q[e[1]] || Math.max(e[0], e[1]) >= sh.lit) return; ctx.beginPath(); ctx.moveTo(q[e[0]][0], q[e[0]][1]); ctx.lineTo(q[e[1]][0], q[e[1]][1]); ctx.stroke(); });
          q.forEach(function (z, i) {
            if (i < sh.lit) { ctx.fillStyle = 'rgba(235,240,255,' + a * 1.3 + ')'; ctx.beginPath(); ctx.arc(z[0], z[1], 1.6, 0, 7); ctx.fill(); }
            else { ctx.strokeStyle = 'rgba(200,210,245,' + a * .7 + ')'; ctx.beginPath(); ctx.arc(z[0], z[1], 1.6, 0, 7); ctx.stroke(); }
          });
          var c = camPt(img2scr(sh.c[0], sh.c[1]));
          var hit = LR && c[0] + 18 > LR.x0 && c[0] - 18 < LR.x1 && Math.abs(c[1] - 4 - LR.y) < 22;
          ctx.font = '700 12px WalsonSans,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(190,200,240,' + a * 1.4 * (hit ? 1 - labelK : 1) + ')'; ctx.fillText(sh.m, c[0], c[1]);
        });
        var c0 = camPt(img2scr(BOX.x + BOX.w / 2, BOX.y - 40));
        ctx.font = '800 13px WalsonSans,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,236,180,' + k * .85 * (LR ? 1 - labelK : 1) + ')'; ctx.fillText(Number(ym.slice(5, 7)) + '월', c0[0], c0[1]);   // 오늘 별 이름('12월의 N번째 별')이 뜨면 달 이름은 겹치니 걷음
      }
      // 아직 안 뜬 자리 — 12/22 가르시아 "처음 온 사람들은 별자리가 휑하니 비어 보여": 넓은 하늘에선 앞으로 켜질 자리를 빈 고리로. 12/23 가르시아 "형상 선을 미리 그려두지 말자" — 고리 사이 점선은 뺌
      if (k > 0 && lit < P.length) {
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(214,224,255,' + (.62 * k) + ')'; ctx.fillStyle = 'rgba(16,22,56,' + k + ')';
        for (var gi = lit; gi < P.length; gi++) { var gq = scr(P[gi]); ctx.beginPath(); ctx.arc(gq[0], gq[1], 2.4, 0, 7); ctx.fill(); ctx.stroke(); }
      }
      for (var i = lit; i < P.length; i++) if (P[i].outline) { var u = scr(P[i]); ctx.fillStyle = 'rgba(200,210,245,' + (.22 * nightK) + ')'; ctx.beginPath(); ctx.arc(u[0], u[1], 1.3, 0, 7); ctx.fill(); }
      // 선 — 두 별이 다 뜨면(오늘 별에 닿는 선은 박힌 뒤 자람)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var la = Math.max(0, nightK - .35) / .65 * .35;
      E.forEach(function (e, ei) {
        var hi = Math.max(e[0], e[1]); if (hi >= lit) return;
        var isT = todayIdx.indexOf(e[0]) >= 0 || todayIdx.indexOf(e[1]) >= 0, prog = isT ? lineK : 1, al = Math.min(1, (isT ? .6 : la) * (1 + 1.6 * shineK));
        if (prog <= 0 || al <= 0) return;
        var pl = PL[ei].map(function (q) { var z = scr(q); return { x: z[0], y: z[1] }; });
        if (todayIdx.indexOf(e[0]) >= 0 && todayIdx.indexOf(e[1]) < 0) pl = pl.slice().reverse();   // 오늘 별 쪽으로 자람
        ctx.strokeStyle = isT ? 'rgba(255,240,190,' + al + ')' : 'rgba(230,236,255,' + al + ')'; ctx.lineWidth = isT ? 1.5 : 1.2;
        S.strokePoly(ctx, pl, prog);
      });
      // 별
      all.forEach(function (it, i) {
        var today = todayIdx.indexOf(i) >= 0, q = scr(pos(i)), L = look(it);
        if (today) { if (todayK <= 0) return; }
        else { var a = Math.max(0, Math.min(1, nightK * 1.6 - i * .04)); if (!a) return; }
        var onShape = i < lit, r = L.r * (onShape ? 1 + .45 * shineK : it.near != null ? .62 : .8) * (onShape && P[i].eye ? 1.15 : 1);
        if (today) {
          if (landGlow > 0 && i === firstToday) { var g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 34); g.addColorStop(0, 'rgba(255,236,170,' + (.5 * landGlow) + ')'); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 34, 0, 7); ctx.fill(); }
          star(q[0], q[1], Math.max(2.6, r), todayK, .9 + .1 * Math.sin(now * 1.3));
        } else {
          var live = S.liveStar ? S.liveStar(it) : true;
          star(q[0], q[1], r, a * (live ? 1 : .75), (.8 + .2 * Math.sin(now * 1.3 + i * 1.7)) * (live ? 1 : .7), L.c);
        }
      });
      if (card && cardK > 0 && cardOut < 1 && firstToday >= 0) {   // 오늘 별에 박힌 사진 — 톡 눌리듯 자리 잡고, 별빛으로 녹아듦
        var pq = scr(pos(firstToday)), oe = ease(cardOut), pz = CARD * (1 + .35 * Math.sin(Math.PI * cardK)) * (1 - .6 * oe), ga = Math.sin(Math.PI * cardOut);
        ctx.save(); ctx.translate(pq[0], pq[1]);
        if (ga > 0) { var pg = ctx.createRadialGradient(0, 0, 0, 0, 0, 34); pg.addColorStop(0, 'rgba(255,240,190,' + .75 * ga + ')'); pg.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); }
        ctx.rotate(-.05); ctx.globalAlpha = 1 - oe; ctx.shadowColor = 'rgba(255,236,170,.75)'; ctx.shadowBlur = 14 * DPR; ctx.drawImage(card, -pz / 2, -pz / 2, pz, pz); ctx.restore();
      }
      if (LR) {   // 오늘 별 이름 — 넓은 하늘에서 한 번
        ctx.font = '800 13px WalsonSans,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        var lx = LR.lx, lt = LR.t;
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(14,18,48,' + (.85 * labelK) + ')'; ctx.strokeText(lt, lx, LR.y);
        ctx.fillStyle = 'rgba(255,240,196,' + labelK + ')'; ctx.fillText(lt, lx, LR.y); ctx.textBaseline = 'alphabetic';
      }
    }
    // 오늘 별 이름 자리 — 12/22 이름표가 별자리 선을 가리던 것: 별 둘레 여덟 자리 가운데 선·별을 가장 덜 덮는 자리(같으면 별자리 바깥쪽). 자리는 카메라가 바뀔 때만 다시 고름
    var labAt = null;
    function starLabel() {
      var tq = scr(pos(firstToday)), key = [Math.round(tq[0]), Math.round(tq[1]), Math.round(ZS * 200), W, firstToday].join();
      if (labAt && labAt.key === key) return labAt;
      var cc = scr({ x: BOX.x + BOX.w / 2, y: BOX.y + BOX.h / 2 }), out = tq[0] >= cc[0] ? 1 : -1;
      var t = Number(ym.slice(5, 7)) + '월의 ' + (nth === 1 ? '첫' : nth + '번째') + ' 별';   // 12/21 달 바뀌는 날 점검 — 1번째 별 → 첫 별
      ctx.font = '800 13px WalsonSans,sans-serif'; var w = ctx.measureText(t).width, dots = [];
      PL.forEach(function (pl) { for (var i = 1; i < pl.length; i++) { var a = scr(pl[i - 1]), b = scr(pl[i]), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (var k = 0; k <= n; k++) dots.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } });
      all.forEach(function (it, i) { var q = scr(pos(i)); if (i !== firstToday) for (var k = 0; k < 4; k++) dots.push(q); });
      // 12/28 산책 비평 17번 — 이름표가 옆 별 것처럼 보이지 않게: 다른 별이 제 별만큼 가까운 자리는 피함
      var others = P.map(scr).concat(all.map(function (it, i) { return scr(pos(i)); })).filter(function (q) { return Math.hypot(q[0] - tq[0], q[1] - tq[1]) > 3; });
      function gap(q, x, y) { return Math.hypot(Math.max(x - q[0], 0, q[0] - x - w), Math.max(y - 7 - q[1], 0, q[1] - y - 7)); }
      var best = null;
      [[out, 0], [out, -1], [out, 1], [0, -1], [0, 1], [-out, 0], [-out, -1], [-out, 1], [0, -1, .75], [0, -1, .25], [0, 1, .75], [0, 1, .25]].forEach(function (d, i) {
        var x = d[0] > 0 ? tq[0] + (d[1] ? 6 : 10) : d[0] < 0 ? tq[0] - (d[1] ? 6 : 10) - w : tq[0] - w * (d[2] || .5), y = tq[1] + d[1] * (d[0] ? 14 : 17);   // 12/28 제 별에 더 바짝(예전 8·14·17·22)
        x = Math.max(8, Math.min(W - 8 - w, x));
        var hit = dots.filter(function (q) { return q[0] > x - 4 && q[0] < x + w + 4 && Math.abs(q[1] - y) < 11; }).length;
        if (Math.abs(tq[1] - y) < 11 && tq[0] > x - 8 && tq[0] < x + w + 8) hit += 20;   // 가장자리에 밀려 제 별을 덮는 자리
        if (y + SCR < 48) hit += 20;                                                      // 맨 위 '저장됐어요' 줄
        var own = gap(tq, x, y); others.forEach(function (q) { var g = gap(q, x, y); hit += g < 5 ? 16 : g < own + 4 ? 5 : 0; });
        var sc0 = hit + i * .1; if (!best || sc0 < best.s) best = { s: sc0, x: x, y: y, hit: hit };
      });
      return (labAt = { key: key, lx: best.x, t: t, y: best.y, hit: best.hit, x0: best.x, x1: best.x + w });
    }
    var alive = true;
    (function loop() { if (!alive) return; draw(); requestAnimationFrame(loop); })();
    function setSkyNow() {
      dusk.style.transition = night.style.transition = 'none';
      dusk.style.opacity = tod === 'dusk' || tod === 'night' ? 1 : 0; night.style.opacity = tod === 'night' ? 1 : 0;
      void dusk.offsetWidth; dusk.style.transition = night.style.transition = '';
      root.classList.toggle('night-on', tod === 'night');
    }
    setSkyNow();
    requestAnimationFrame(function () { fit(); setTimeout(function () { art.classList.remove('still'); }, 50); });
    window.addEventListener('resize', function () { if (!alive) return; fit(); if (zoomK) relayout(); });

    // ② 하늘로 — 12/21 가르시아: 빛 하나가 별자리로 오르는 동안 한 문장이 떠오르며 써짐 → 별이 박히고 문장은 별자리 밑으로 →
    //   넓은 하늘 · 별자리 반짝 → 우리 개 한마디 → 소식 줄·단추. 화면을 누르면 끝까지 바로
    var saved = false, rs = null;
    // 산책 사진 — 빛 대신 사진 카드가 날아가 오늘 별에 작게 박힘(이 휴대폰 사진 저장소에서만 읽음). 여러 장이면 뒤로 한두 장 겹쳐
    var card = null, cardEl = null, cardK = 0, cardOut = 0, landed = false, CARD = 36;
    function cardOf(img, more) {
      var N = 208, c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d'), r = 22, b = 9;
      function rr(x, y, w, h, q) { g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath(); }
      var sz = more ? N - 36 : N - 6, at = (N - sz) / 2, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max((sz - 2 * b) / iw, (sz - 2 * b) / ih);
      if (more) [[.17, 10, -3, .55], [-.13, -8, 6, .75]].slice(0, Math.min(2, more)).forEach(function (m) { g.save(); g.translate(N / 2 + m[1], N / 2 + m[2]); g.rotate(m[0]); g.globalAlpha = m[3]; g.fillStyle = '#fffaf0'; rr(-sz / 2, -sz / 2, sz, sz, r); g.fill(); g.restore(); });
      g.fillStyle = '#fffaf0'; rr(at, at, sz, sz, r); g.fill();
      g.save(); rr(at + b, at + b, sz - 2 * b, sz - 2 * b, r - 6); g.clip(); g.drawImage(img, at + (sz - iw * k) / 2, at + (sz - ih * k) / 2, iw * k, ih * k); g.restore();
      return c;
    }
    function loadCard(w) {
      var WP = window.WalkPhotos, ks = WP && WP.keysOf ? WP.keysOf(w) : []; if (!ks.length) return;
      WP.get(ks[0]).then(function (blob) {
        if (!blob || !alive) return;
        var u = URL.createObjectURL(blob), im = new Image();
        im.onload = function () { URL.revokeObjectURL(u); if (!alive) return; card = cardOf(im, ks.length - 1); cardEl = card; card.className = 'e3-photo'; root.appendChild(card); labAt = null; if (landed) cardIn(); };
        im.onerror = function () { URL.revokeObjectURL(u); };
        im.src = u;
      }, function () { /* 사진 없이 */ });
    }
    function flyAt(x, y, s, p) {   // 날아가는 것 — 사진이 있으면 사진 카드(p 0 → 1에 크기 104 → 36), 없으면 빛
      pill.style.left = x + 'px'; pill.style.top = y + 'px'; pill.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
      if (!cardEl) return;
      pill.style.opacity = 0; cardEl.style.opacity = 1;
      cardEl.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (-.05 + .3 * Math.sin(p * Math.PI)) + 'rad) scale(' + (1 + (CARD / 104 - 1) * p) + ')';
    }
    function cardIn() {   // 날던 카드 → 별자리 그림 속 사진으로. 한 장면도 비지 않게 잠깐 겹쳐서 넘김
      if (!card) return;
      cardK = .001; cardEl.style.transition = 'opacity .12s'; cardEl.style.opacity = 0;
      tween(420, function (k) { cardK = Math.max(.001, k); });
      // 12/22 가르시아 "사진으로 박혔으면 그게 희미하게 별로 바뀌게" — 잠깐 보인 뒤 작아지고 옅어지며 별빛만 남음(사진은 3D 하늘의 그 별에)
      later(900, function () { tween(1100, function (k) { cardOut = k; }); });
    }
    function toSky(wrote) {   // wrote — 자세히 적기에서 저장하고 옴(풀 연출)
      if (saved) return; saved = true; running = true;
      var w = save() || fresh(), t0s = performance.now();
      try { if (o.doneKey) sessionStorage.setItem(o.doneKey, endId); } catch (e) { /* 그대로 */ }
      try { if (!localStorage.getItem('walson_keep_tip')) sessionStorage.setItem('walson_keep_tip_due', '1'); } catch (e) { /* 그대로 */ }
      rs = S && S.lastWalkStar ? S.lastWalkStar() : null;
      loadCard(w); build(); giftLine(); filmLine(); friendLine(); newsLine();
      var got = rs && rs.got && firstToday >= 0;
      // 첫 산책 · 별자리를 완성한 산책은 고른 것과 상관없이 풀 연출
      var firstEver = got && (WalsonStore.walks() || []).length === 1, big = firstEver || (got && rs.milestone === '별자리를 완성했어요');
      howLine(got);
      input.classList.add('gone'); input.inert = true;
      if (!wrote && !big) { brief(w, got); return; }
      root.classList.add('wide');   // 아래 판을 남색으로 — 문장이 저무는 하늘 위에서 차오름
      raised = false; art.style.setProperty('--up', '0px');   // 그림을 내리고 하늘을 당겨 보여 줌 — 그다음 저묾
      // 12/21 가르시아 "표시하고 나면 별자리로 올라가고, 오르는 동시에 글씨가 올라가고 — 글씨 다 되면 내리고 별자리는 완성돼 빛나게, 강아지는 나중에 거듦":
      //   [기록 남기기] 자리에서 빛 하나가 별자리로 천천히 오르는 동안 한 문장이 제자리에서 떠오르며 써짐 → 다 써지는 순간 별이 박힘 →
      //   문장은 별자리 밑 제자리로 내려앉고 넓은 하늘 · 별자리 전체가 한 번 반짝 → 우리 개 한마디 → 소식 줄·단추
      var D = reduce ? 0 : 250;
      var toNight = function () { night.style.opacity = 1; root.classList.add('night-on'); tween(1300, function (k) { nightK = k; }); };
      if (tod === 'day') { later(D, function () { dusk.style.opacity = 1; }); later(D + 700, toNight); }
      else if (tod === 'dusk') later(D, toNight);
      else later(D, function () { tween(1100, function (k) { nightK = k; }); });
      var line = summary(w), small = $('.e3-sum small', root), sumEl = $('.e3-sum', root), st = $('.e3-sumt', root);
      st.textContent = line;
      if (got && sumFill(w, true)) { if (firstEver && !picked(w)) st.textContent = st.textContent.split(',')[0].replace(/날$/, '날이에요.'); }   // 한 문장만 · 안 고른 첫 산책은 짧게
      else if (got) small.textContent = '오늘 별이 하늘에 떴어요 · 걸은 날 ' + (M ? M.days : 0) + '일째';
      else small.textContent = noStar();
      // 마지막 자리(글씨 크기·별자리 밑)를 먼저 잡고, 그 자리에서 화면 가운데쯤으로 떠오르며 써짐
      plan();
      var full = st.textContent, r0 = sumEl.getBoundingClientRect(), slot = after.getBoundingClientRect().top - scene.getBoundingClientRect().top + sumEl.offsetTop - after.scrollTop;
      var rise = Math.round(Math.min(H * .4, slot) - slot);
      sumEl.style.minHeight = r0.height + 'px';
      sumEl.style.transition = 'none'; sumEl.style.transform = 'translateY(0px)';
      sumEl.classList.add('typing', 'e3-bub'); small.style.opacity = 0; st.textContent = '';
      after.classList.add('sumonly');
      void sumEl.offsetWidth;
      sumEl.style.transition = 'transform .9s cubic-bezier(.3,0,.2,1),color 1.2s,text-shadow 1.2s'; sumEl.style.transform = 'translateY(' + rise + 'px)';
      if (FAST) sumEl.style.transition = 'none';
      // 12/21 가르시아 "타이핑 속도가 좀 천천히 · 터치하면 바로 글씨 차게" — 한 글자 70~95ms(긴 문장도 4초 남짓), 처음 누르면 글씨만 바로 다 차고 빛도 곧 도착
      var per = Math.max(70, Math.min(95, 3800 / Math.max(1, full.length))), n = 0, typeMs = 300 + per * full.length;
      fillNow = function () { if (filled) return false; filled = true; if (typeT) { clearTimeout(typeT); typeT = 0; type(); } if (flyEnd) flyEnd(); return true; };
      // 12/22 가르시아 "사진이 날아가는 동안 글씨까지 써져서 정신이 없어 — 글귀 다 나올 무렵부터 사진이 희미하게 나와서 날아가 박히게":
      //   사진이 있으면 글귀(거의 다 써짐) → 글귀 아래에서 사진이 떠오름 → 날아가 박힘 → 그제야 글귀가 내려옴. 없으면 예전처럼 빛이 글씨와 같이
      var withPic = !!(got && window.WalkPhotos && WalkPhotos.keysOf && WalkPhotos.keysOf(w).length), picOn = false;
      if (got) { if (!withPic) later(120, fly); } else later(typeMs + 1100, zoomOut);
      var typeT = 0;
      function type() {
        typeT = 0;
        if (FAST || filled || reduce) n = full.length; else n += 1;
        st.textContent = full.slice(0, n);
        if (withPic && !picOn && n >= full.length - 4) { picOn = true; later(n < full.length ? 0 : 250, picIn); }
        if (n < full.length) { typeT = setTimeout(type, per); T.push(typeT); return; }
        filled = true; if (!withPic) later(450, down);
      }
      later(300, function () { if (!n) type(); });
      function down() {   // 제자리(별자리 밑)로 내려앉음
        sumEl.classList.remove('e3-bub');   // 둥근 배경은 내려오면서 사라짐
        sumEl.style.transition = 'transform .75s cubic-bezier(.45,0,.25,1),color 1.2s,text-shadow 1.2s'; sumEl.style.transform = '';
        if (FAST) sumEl.style.transition = 'none';
        later(780, function () { sumEl.classList.remove('typing'); small.style.opacity = ''; });
      }
      function picIn() {   // 글귀 바로 아래에서 희미하게 떠올라 잠깐 머문 뒤 날아감
        if (!cardEl) { fly(); return; }   // 사진을 못 읽으면 빛으로
        var b = sumEl.getBoundingClientRect(), x0 = innerWidth / 2, y0 = Math.min(b.bottom + 74, innerHeight - 70);
        tween(800, function (k) { var e = ease(k); flyAt(x0, y0 + 14 * (1 - e), 0, 0); cardEl.style.opacity = e; }, function () { later(350, function () { fly(x0, y0); }); });
      }
      function fly(px, py) {   // [기록 남기기] 자리에서 빛 하나가 별자리로 — 글씨가 다 써질 때 맞춰 도착
        var sv = $('.e3-save', root).getBoundingClientRect(), x0 = sv.left + sv.width / 2, y0 = sv.top + sv.height / 2;
        if (!sv.width) { x0 = innerWidth / 2; y0 = innerHeight * .8; }
        if (px != null) { x0 = px; y0 = py; }
        pill.textContent = ''; pill.className = 'e3-pill ball'; pill.style.transition = 'none'; pill.style.left = x0 + 'px'; pill.style.top = y0 + 'px'; pill.style.transform = 'translate(-50%,-50%)';
        void pill.offsetWidth; pill.style.transition = 'opacity .3s'; pill.style.opacity = px != null ? 0 : 1;
        var ms = withPic ? 1300 : Math.max(1400, typeMs + 300), fs = performance.now();
        flyEnd = function () { var el2 = performance.now() - fs; if (ms - el2 > 450) ms = el2 + 450; };   // 눌러서 글씨가 다 차면 빛도 곧 도착
        if (filled && !withPic) flyEnd();
        flyTween(function () { return ms; }, function (k) {
          var cr = cv.getBoundingClientRect(), tq = scr(pos(firstToday)), tx = cr.left + tq[0], ty = cr.top + tq[1];   // 그림이 내려오는 중에도 따라감
          var cx = x0 + (tx - x0) * .25 + 70, cy = y0 - (y0 - ty) * .6;
          var e = ease(k), u = 1 - e, x = u * u * x0 + 2 * u * e * cx + e * e * tx, y = u * u * y0 + 2 * u * e * cy + e * e * ty;
          flyAt(x, y, 1 - .55 * e, e);
        }, function () {
          pill.style.opacity = 0; todayK = 1; landGlow = 1; landed = true; cardIn();
          tween(1200, function (k) { landGlow = 1 - k; });
          later(150, function () { tween(650, function (k) { lineK = ease(k); }); });
          try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* 없음 */ }
          if (withPic) later(250, down);
          later(withPic ? 600 : 550, zoomOut);
        });
      }
    }
    function picked(w) { return !!(moodOf(w) || pooOf(w) || outOf(w) || (Array.isArray(w.did) && w.did.length)); }
    // 짧은 연출 — 가운데 글귀(길이에 맞춰 1.4~2.6초) → 내려옴 → 별 박힘 → 글귀 밑에서 우리 개. 화면을 누르면 끝까지 바로, [닫기]는 처음부터
    function brief(w, got) {
      var sumEl = $('.e3-sum', root), st = $('.e3-sumt', root), small = $('.e3-sum small', root), has = true;
      root.classList.add('wide', 'night-on', 'brief'); raised = false; art.classList.add('still'); art.style.setProperty('--up', '0px');
      dusk.style.transition = night.style.transition = 'none'; dusk.style.opacity = night.style.opacity = 1;
      Array.prototype.forEach.call(imgs, function (im) { im.classList.add('zoomed'); im.style.transition = 'none'; im.style.transform = 'translateY(' + Math.round(H * .62) + 'px)'; im.style.filter = 'brightness(.45)'; });
      nightK = 1; zoomK = 1; maskSet();
      if (got && !picked(w) && !mineOf(w)) { st.textContent = ''; small.hidden = true; has = false; }   // 안 고른 날 — 글귀 없이 별부터
      else if (!got || !sumFill(w, true)) { st.textContent = summary(w); small.textContent = got ? '' : noStar(); small.hidden = got; }
      plan(); afterOn();
      if (!has) { later(150, land); return; }
      var rg = document.createRange(); rg.selectNodeContents(st);
      var r = sumEl.getBoundingClientRect(), sr = scene.getBoundingClientRect(), up = sr.top + H * .42 - (r.top + r.height / 2), k = Math.max(1, Math.min(1.1, (W - 28) / Math.max(1, rg.getBoundingClientRect().width)));
      if (!reduce) { root.classList.add('read'); sumEl.style.transition = 'none'; sumEl.style.transform = 'translateY(' + Math.round(up) + 'px) scale(' + k + ')'; }
      later(Math.max(1400, Math.min(2600, 400 + st.textContent.length * 45)), function () {
        root.classList.remove('read'); sumEl.style.transition = FAST ? 'none' : 'transform .55s cubic-bezier(.45,0,.25,1)'; sumEl.style.transform = '';
        later(480, land);
      });
      function land() {   // 빛이 떨어져 별이 박히고, 그 뒤에 우리 개
        if (!got) { finish(); return; }
        var cr = cv.getBoundingClientRect(), tq = scr(pos(firstToday)), tx = cr.left + tq[0], ty = cr.top + tq[1], x0 = tx + 70, y0 = ty - 110;
        pill.textContent = ''; pill.className = 'e3-pill ball'; pill.style.transition = 'none'; pill.style.left = x0 + 'px'; pill.style.top = y0 + 'px'; pill.style.transform = 'translate(-50%,-50%) scale(.8)'; pill.style.opacity = 0;
        void pill.offsetWidth; pill.style.transition = 'opacity .15s'; pill.style.opacity = 1;
        later(100, function () {
          tween(450, function (q) { var e = q * q; flyAt(x0 + (tx - x0) * e, y0 + (ty - y0) * e, .8, .35 + .65 * e); }, function () {
            pill.style.opacity = 0; todayK = 1; landGlow = 1; landed = true; cardIn();
            tween(900, function (q) { landGlow = 1 - q; }); tween(400, function (q) { lineK = ease(q); labelK = q; }); tween(1000, function (q) { shineK = Math.sin(Math.PI * q); });
            try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* 없음 */ }
            later(350, finish);
          });
        });
      }
      function finish() { showVoice(true); later(500, function () { running = false; }); }
    }
    // 별이 뜬 산책에 한두 줄 — 빈 동그라미가 뭔지(그 달 첫날만)와 며칠 더 걸으면 별자리가 완성되는지. 완성한 달엔 없음.
    // 남은 날로는 못 채우는 달 끝에는 '며칠 더'라 하지 않고 다음 달에 새로 시작한다고 적는다. 완성될 모양은 미리 말하지 않는다(12/23)
    function howLine(got) {
      var box = $('.e3-how', root), m = rs && rs.month;
      // 12/28 가르시아 "tip 횟수 줄여줘" — 그 달 걸은 날 첫날 · 절반(4일) · 하루 전(7일)에만, 같은 날 두 번째 산책엔 없음
      if (!got || !m || m.full || !S.DAYS || !rs.newDay || [1, S.DAYS / 2, S.DAYS - 1].indexOf(m.days) < 0) { box.hidden = true; return; }
      var left = S.DAYS - m.days, nm = S.starName ? S.starName() : '우리 개 별자리', d = new Date(), y = d.getFullYear(), mo = d.getMonth();
      var now = y + '-' + (mo < 9 ? '0' : '') + (mo + 1), rest = m.ym === now ? new Date(y, mo + 1, 0).getDate() - d.getDate() : 0, ls = [];
      if (m.days === 1) ls.push('산책하면 빈 동그라미에 별이 켜져요');
      if (left <= rest && left === m.days) ls.push('벌써 절반이에요');
      if (left <= rest) ls.push((left === 1 ? '하루만' : left + '일') + ' 더 걸으면 ' + nm + '가 완성돼요');
      else { ls.push('한 달에 ' + S.DAYS + '일 걸으면 ' + nm + '가 완성돼요'); if (m.days > 1) ls.push((Number(m.ym.slice(5, 7)) % 12 + 1) + '월에 새 별자리를 시작해요'); }
      box.innerHTML = '<b>tip.</b>' + ls.map(esc).join('<br>'); box.hidden = false;
    }
    function howOn(ms) { later(ms || 0, function () { $('.e3-how', root).classList.add('lit'); }); }   // 우리 개 말이 끝난 뒤
    function mineOf(w) { try { var my = window.WalsonMemory && WalsonMemory.mine ? WalsonMemory.mine(w) : null; return !!(my && my.edit); } catch (e) { return false; } }
    function noStar() { return rs && rs.reason === 'short' ? '1분 넘게 걸으면 별이 떠요' : rs && rs.reason === 'afterCap' ? '다녀와서 적은 산책은 별이 하루 ' + ((window.RewardRules && RewardRules.WALK_REWARDS && RewardRules.WALK_REWARDS.after && RewardRules.WALK_REWARDS.after.starsPerDay) || 1) + '개까지예요' : '기록에 담겼어요'; }
    function zoomOut() {
      root.classList.add('wide');
      if (nightK < 1) { night.style.opacity = 1; tween(900, function (k) { nightK = Math.max(nightK, k); }); }
      Array.prototype.forEach.call(imgs, function (im) { im.classList.add('zoomed'); im.style.transform = 'translateY(' + Math.round(H * .62) + 'px)'; im.style.filter = 'brightness(.45)'; });
      plan();
      tween(1700, function (k) { zoomK = ease(k); maskSet(); }, function () {
        if (firstToday >= 0 && todayK) { landGlow = 1; tween(1400, function (k) { landGlow = 1 - k; }); tween(600, function (k) { labelK = k; }); }
        tween(1500, function (k) { shineK = Math.sin(Math.PI * k); });   // 별자리 전체가 한 번 반짝(12/21)
        later(900, showVoice);   // 우리 개는 반짝임 뒤에 거듦
        later(1900, function () { afterOn(); running = false; });
      });
    }

    // 우리 개 한마디 — walk-voice.js 말(통역 한 줄), 창 없이 오늘 별 아래 말풍선
    // 12/21 가르시아 "데이터 배치·글자 배치 정렬 — 빈 공간을 비워 놨더라도 보여 줄 것만으로 다시": 넓은 하늘에서 별자리를 화면 위 26%에 고정해 두면
    // 키 큰 휴대폰은 말풍선과 아래 판 사이가 비었다 — 별자리 → 말풍선 → 아래 판이 한 줄로 붙게 별자리 자리를 내림(위로는 안 올림 — 위는 하늘·둘레 달)
    // 12/21 가르시아 "별자리 윗공간 하늘이 너무 많이 차지 · 그 밑에 한 문장, 밑에 생긴 줄에 따라 간격 조절":
    // 위에서부터 [우리 개 + 말풍선] → 별자리 → 아래 판(한 문장 · 선물·영화·짤 줄 · 단추). 남는 높이는 별자리가 먼저 쓰고,
    // 모자라면 별자리 → 한 문장 위아래 간격 → 글씨(20→17px) 순서로 줄임. 남으면 우리 개를 키우고 묶음을 가운데보다 살짝 위에
    function plan() {
      var txt = prepVoice(), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      function add(q) { var z = img2scr(q.x != null ? q.x : q[0], q.y != null ? q.y : q[1]); x0 = Math.min(x0, z[0]); x1 = Math.max(x1, z[0]); y0 = Math.min(y0, z[1]); y1 = Math.max(y1, z[1]); }
      P.forEach(add); for (var i = 0; i < all.length; i++) add(pos(i));
      add([BOX.x + BOX.w / 2, BOX.y - 60]);   // 위 'O월' 글자
      if (x1 < x0) { x0 = 0; x1 = W; y0 = 0; y1 = H * .4; }
      var ew = Math.max(40, x1 - x0) + 70, eh = Math.max(40, y1 - y0) + 24;   // 옆 'N번째 별' 글자 자리 · 별빛 여유
      // 12/21 가르시아 "여백이 너무 많아 — 버튼을 위로, 소식이 있으면 살짝 보여서 스크롤": 위에서부터 [우리 개] → 별자리 → 한 문장 → 단추 → 소식 줄.
      //   다 들어가면 묶음 전체를 가운데에, 안 들어가면 단추까지 한 화면 · 소식 줄은 화면 아래 살짝 걸쳐 보이고 밀어 올려 봄(하늘·우리 개도 같이 올라감)
      // 12/22 가르시아 "강아지가 밑에서 말하는 연출" — 우리 개 자리를 별자리 위에서 한 문장 밑(.e3-slot)으로, 맨 위엔 '다녀왔어요 · 저장됐어요' 한 줄
      var top = 40, sumEl = $('.e3-sum', root), memo = sumEl.classList.contains('memo'), sp = $('.e3-sp', root), slot = $('.e3-slot', root), okEl = $('.e3-ok', root), how = $('.e3-how', root);
      after.style.setProperty('--ah', H + 'px');
      var padB = parseFloat(getComputedStyle(after).paddingBottom) || 18, GAP = 22;   // 12/21 가르시아 "글씨가 알림이랑 붙지 않게" — 한 문장 위아래 최소 30px, 모자라면 별자리를 줄여(자르지 않고) 맞춤
      // 12/21 가르시아 "버튼을 아래로 · 글귀는 위아래 가운데": 아래 묶음(소식 줄 · 단추 · 기록 지키기)은 바닥에 붙이고, 별자리가 남는 높이를 먼저 쓰고, 한 문장은 그 사이 가운데
      var rest = Array.prototype.filter.call(after.children, function (x) { return x !== sp && x !== sumEl && x !== okEl && x !== slot && x !== how && !x.hidden && x.offsetHeight > 0; });
      var steps = memo ? [[20, 6], [20, 2], [19, 2], [18, 0], [17, 0]] : [[20, 6]], si = 0, dh = H <= 600 ? 60 : 72, vh = 0, zone = 0, minS = Math.min(200, H * .26);
      function measure() {
        if (memo) { sumEl.style.setProperty('--sf', steps[si][0] + 'px'); sumEl.style.setProperty('--sm', steps[si][1] + 'px'); }
        talk.style.setProperty('--dh', dh + 'px'); vh = txt ? Math.max(dh, voice.offsetHeight + Math.max(6, dh * .38)) : 0;
        var r0 = 1e9, r1 = -1e9; rest.forEach(function (x) { var mt = parseFloat(getComputedStyle(x).marginTop) || 0; r0 = Math.min(r0, x.offsetTop - mt); r1 = Math.max(r1, x.offsetTop + x.offsetHeight); });
        var restH = rest.length ? r1 - r0 : 0;
        slot.style.height = Math.ceil(vh ? vh + 6 : 0) + 'px';
        zone = H - padB - top - (vh ? vh + 6 : 0) - 26 - (sumEl.offsetHeight + GAP * (sumEl.offsetHeight ? 2 : 1)) - how.offsetHeight - restH;
        ZS = Math.min((W - 24) / ew, Math.max(zone, 70) / eh, 1.25);   // 아주 작은 폰에서도 별자리는 70px 아래로 안 줄임(넘치면 밀어 올려 봄)
      }
      measure();
      while (ZS * eh < minS && si < steps.length - 1) { si++; measure(); }
      var left = zone - ZS * eh;
      if (txt && left > 0) { dh = Math.min(100, dh + left * .2); measure(); left = Math.max(0, zone - ZS * eh); }
      // 12/21 가르시아 "글귀가 길어지면 맨 위 강아지 줄을 위로 당겨 공간 확보" — 한 문장이 세 줄 넘으면 위 여백을 줄이고 남는 높이도 위에 안 줌
      var lh = parseFloat(getComputedStyle(sumEl).lineHeight) || 28, longS = sumEl.offsetHeight > lh * 2.6;
      if (longS && top > 34) { top = 34; measure(); while (ZS * eh < minS && si < steps.length - 1) { si++; measure(); } left = Math.max(0, zone - ZS * eh); }
      var gTop = top + Math.max(0, left) * (longS ? 0 : .2), cTop = gTop + 12;   // 남는 높이는 조금만 위에, 나머지는 한 문장 위아래로
      sp.style.height = Math.round(cTop + ZS * eh + 14) + 'px';
      sheet.style.setProperty('--cut', Math.max(0, Math.round(cTop + ZS * eh - (H - sheet.offsetHeight))) + 'px');
      var c = img2scr(BOX.x + BOX.w / 2, BOX.y + BOX.h / 2);
      TGY = cTop - ZS * (y0 - c[1]);
      TGX = W / 2 - ZS * ((x0 + x1) / 2 - c[0]);
    }
    var voiceTxt = null;
    function prepVoice() {
      if (voiceTxt !== null) return voiceTxt;
      var V = window.WalsonVoice, w = fresh(), txt = '';
      // 12/22 가르시아 "강아지 말을 글귀랑 구분해야 할 이유가 있을까" — 없음: 내가 고른 것에 우리 개가 대답하는 꼴이라, 문장이 한 이야기를 건너뛰던 것을 뺌
      try { var v = V && V.lines ? V.lines(w, '') : null; txt = v ? (v.say || v.ack || '') : ''; } catch (e) { txt = ''; }
      if (!txt) { voiceTxt = ''; return ''; }
      txt = txt.replace(/ (\S{1,4})$/, '\u00a0$1');   // 끝 짧은 말('멍!')이 혼자 줄을 넘지 않게
      var src = '';
      try { var a = JSON.parse(localStorage.getItem('walson_dog_art') || 'null'); if (a && a.png && (!Array.isArray(w.dogs) || !w.dogs.length || w.dogs.indexOf('main') >= 0)) src = a.png; } catch (e) { /* 견종 그림 */ }
      if (!src && window.WalsonAzit) try { src = WalsonAzit.dogSrc(WalsonAzit.myDog(WalsonAzit.loadState())); } catch (e) { src = ''; }
      if (src) dogi.src = src; else dogi.hidden = true;
      talk.classList.toggle('r', hash(endId + 'side') % 2 === 1);   // 산책마다 왼쪽·오른쪽 반반(같은 산책은 다시 열어도 같은 쪽)
      $('span', voice).textContent = txt;
      voiceTxt = txt; return txt;
    }
    function showVoice(quick) {   // quick — 짧은 연출: 한 글자씩 없이 풍선째 톡
      if (!prepVoice()) { howOn(600); return; }
      var sl = scene.getBoundingClientRect().left, st = scene.getBoundingClientRect().top;
      var dh = parseFloat(talk.style.getPropertyValue('--dh')) || 78;
      dogi.style.height = dh + 'px'; dogi.style.width = dh + 'px';
      voice.style.width = ''; voice.style.height = ''; $('span', voice).textContent = voiceTxt;
      voice.style.width = (voice.offsetWidth + 1) + 'px'; voice.style.height = voice.offsetHeight + 'px';   // 한 글자씩 나와도 풍선 크기 그대로
      placeTalk();
      talk.classList.add('on');   // 톡 올라옴
      later(520, function () { talk.classList.add('hop'); });   // 콩콩
      var sp = $('span', voice), full = voiceTxt, n = 0;
      sp.textContent = '';
      later(quick ? 120 : 380, function () {
        voice.classList.add('on');
        if (reduce || quick) { sp.textContent = full; howOn(1100); return; }
        (function type() { if (!alive) return; n = FAST ? full.length : n + 1; sp.textContent = full.slice(0, n); if (n < full.length) setTimeout(type, 38); else howOn(700); })();
      });
    }
    function placeTalk() {
      var sl = scene.getBoundingClientRect().left, tw = talk.offsetWidth;
      talk.style.left = (sl + Math.max(10, (W - tw) / 2)) + 'px';
      var sr = $('.e3-slot', root).getBoundingClientRect();
      talk.style.top = (sr.bottom - 6 - talk.offsetHeight) + 'px';
    }
    // 아래 판 높이가 바뀌면(소식 펼침·창 크기) 별자리·우리 개 자리를 다시 — 스르르
    function relayout() {
      var a = [ZS, TGX, TGY]; plan(); var b = [ZS, TGX, TGY];
      tween(420, function (k) { var e = ease(k); ZS = a[0] + (b[0] - a[0]) * e; TGX = a[1] + (b[1] - a[1]) * e; TGY = a[2] + (b[2] - a[2]) * e; });
      if (talk.classList.contains('on')) { talk.classList.add('mv'); placeTalk(); }
    }

    // ③ 전봇대 얼굴(상징 — 이 산책 번호로 고른 견종, 우리 개 견종은 뺌) · 선물 · 짤 · 지키기
    var mine = ''; try { mine = WalsonAzit.liveDog(WalsonAzit.myDog(WalsonAzit.loadState())); } catch (e) { mine = ''; }
    var pool = FACES.filter(function (b) { return b !== mine; }), hs = hash(endId), picks = [];
    while (picks.length < 4 && pool.length) { var ix = hs % pool.length; picks.push(pool.splice(ix, 1)[0]); hs = (hs * 1103515245 + 12345) >>> 0; }
    var V2 = window.WalsonAzit && WalsonAzit.DEX_V ? '?v=' + WalsonAzit.DEX_V : '';
    $('.e3-fs', root).innerHTML = picks.map(function (b) { return '<i class="e3-pf" style="background-image:url(icons/soft/dex/' + b + '.webp' + V2 + ')"></i>'; }).join('');
    // 12/20 가르시아 "킁 버튼은 어떤 의미?" — 상징 얼굴이라 눌러도 남는 게 없어 버튼을 뺌(진짜 개가 서버에 생기면 다시)
    function giftLine() { var G = window.WalsonGift; $('.e3-gift:not(.film):not(.friend):not(.walk)', root).hidden = !(G && G.pending && G.pending() > 0); }   // 하늘로 갈 때 다시 셈 — 이미 연 상자를 '문 앞에 뒀어요'라 하지 않게
    giftLine();
    // 12/22 가르시아 "가입 없이 앱에 넣기" — 첫 산책 선물(우리 개 걷는 모습). 아지트가 서버에 물어 적어 둔 값(walson_gift_open)과 우리 개 그림이 있고, 아직 고르지 않았을 때만
    (function walkLine() {
      var ls = window.localStorage, art = null;
      try {
        if (ls.getItem('walson_gift_open') !== '1' || ls.getItem('walson_walk_gift') || (WalsonStore.sampleOn && WalsonStore.sampleOn())) return;
        if (Object.keys(JSON.parse(ls.getItem('walson_outfit_q') || '{}') || {}).length) return;   // 다른 그림을 기다리는 중
        art = JSON.parse(ls.getItem('walson_dog_art') || 'null');
      } catch (e) { return; }
      if (!art || !/^data:image\//.test(art.png || '')) return;
      var wl = $('.e3-gift.walk', root), nmw = p.name ? String(p.name).slice(0, 8) : '';
      $('i', wl).style.backgroundImage = 'url("' + art.png + '")';
      $('span', wl).textContent = (nmw || '우리 개') + (nmw && /[가-힣]$/.test(nmw) && (nmw.charCodeAt(nmw.length - 1) - 0xAC00) % 28 ? '이' : '') + ' 걷는 모습 선물 받기'; wl.hidden = false;
    })();
    // 12/21 산책 중 [QR 찍기]로 받아 둔 친구 카드 — "넣을지는 산책 끝나고 골라요"의 그 자리
    function friendLine() {
      var n = 0; try { n = window.WalsonDexCard && WalsonDexCard.pendingList ? WalsonDexCard.pendingList().length : WalsonStore.list((WalsonStore.KEYS && WalsonStore.KEYS.dexPending) || 'petwalk_dex_pending').length; } catch (e) { n = 0; }
      var fr = $('.e3-gift.friend', root); if (!n) { fr.hidden = true; return; }
      $('span', fr).textContent = '받아 둔 친구 카드 ' + n + '장 · 넣을지 고르기'; fr.hidden = false;
    }
    // 12/21 별자리를 완성한 산책(걸은 날 8일) — 처음 완성한 달이면 별빛 프로젝터가 아지트에 오고, 그 달 영화를 바로 첫 상영(film.html first=1)
    function filmLine() {
      // 12/21 예고편 — 처음 걸은 달에 걸은 날 3일째 산책이면 '첫 산책 영화 예고편'(장면 3개, film.html trailer=1)
      if (rs && rs.got && rs.newDay && rs.month && rs.month.ym && rs.month.days === 3 && !rs.month.full) {
        var met = ''; try { met = S.metDay ? S.metDay().slice(0, 7) : ''; } catch (e) { met = ''; }
        if (met === rs.month.ym) { var tl = $('.e3-gift.film', root); tl.href = 'film.html?ym=' + rs.month.ym + '&trailer=1'; $('span', tl).textContent = '첫 산책 필름 예고편이 나왔어요 · 지금 보기'; tl.hidden = false; }
        return;
      }
      if (!(rs && rs.got && rs.milestone === '별자리를 완성했어요' && rs.month && rs.month.ym)) return;
      var fm = $('.e3-gift.film', root), jm = [];
      try { jm = window.WalsonAzit && WalsonAzit.jarMonths ? WalsonAzit.jarMonths() : []; } catch (e) { jm = []; }
      fm.href = 'film.html?ym=' + rs.month.ym + '&first=1';
      $('span', fm).textContent = jm.length <= 1 ? '별빛 프로젝터가 왔어요 · 지금 틀어 보기' : Number(rs.month.ym.slice(5, 7)) + '월 산책 필름이 생겼어요 · 지금 보기';
      fm.hidden = false;
    }
    // 12/21 가르시아 "주간 회의록 짤은 빼자" — 산책 끝 판에서 특별판 짤 줄(주간 회의록·불금·인사평가)을 뺌. 짤은 walk-meme.js 그대로
    // 12/21 가르시아 "영화가 생겼고 선물이 문 앞에 와 있다를 묶을 수 있을까 — 누르면 두 가지 소식": 둘 다 있는 날만 '새 소식 2개' 한 줄, 누르면 두 줄로
    function newsLine() {   // 12/21 친구 카드 줄도 — 소식 줄이 둘 이상이면 '새 소식 N개' 한 줄로 묶고, 누르면 펼침
      if ($('.e3-news', root)) return;
      var ls = Array.prototype.filter.call(root.querySelectorAll('.e3-after .e3-gift:not(.e3-news):not(.walk)'), function (x) { return !x.hidden; });
      if (ls.length < 2) return;
      function nm(x) { return x.classList.contains('film') ? (/예고편/.test(x.textContent) ? '필름 예고편' : '산책 필름') : x.classList.contains('friend') ? '친구 카드' : '선물 상자'; }
      var nb = el('button', 'e3-gift e3-news'); nb.type = 'button';
      nb.innerHTML = '<i class="n2"><s></s><s></s></i><span>새 소식 ' + ls.length + '개<small>' + ls.map(nm).join(' · ') + '</small></span><b>›</b>';
      var ss = nb.querySelectorAll('s');
      [0, 1].forEach(function (k) { var bi = getComputedStyle($('i', ls[k])).backgroundImage; if (bi && bi !== 'none') ss[k].style.backgroundImage = bi; });
      ls[0].parentNode.insertBefore(nb, ls[0]); ls.forEach(function (x) { x.hidden = true; });
      nb.addEventListener('click', function (e) {
        e.stopPropagation(); nb.remove();
        ls.forEach(function (x) { x.hidden = false; x.style.opacity = 0; }); void ls[0].offsetWidth;
        ls.forEach(function (x) { x.style.transition = 'opacity .4s'; x.style.opacity = ''; });
        relayout();
      });
    }
    var kk = keepTipOk();
    if (kk !== null) {
      var kp = $('.e3-keep', root);
      kp.innerHTML = '<span>기록은 이 휴대폰에만 있어요</span>' + (kk ? '<a href="profile.html#account-start">카카오로 지키기 ›</a>' : '<a href="profile.html#backup">기록 옮기기 ›</a>');
      kp.hidden = false;
      try { localStorage.setItem('walson_keep_tip', String(Date.now())); sessionStorage.removeItem('walson_keep_tip_due'); } catch (e) { /* 그대로 */ }
    }

    // 단추
    $('.e3-save', root).addEventListener('click', function (e) { e.stopPropagation(); toSky(false); });
    $('.e3-more', root).addEventListener('click', function () { if (!save()) return; detail(function (kind) { if (kind === 'deleted') { leave('index.html'); return; } toSky(true); }); });
    function leave(url) { alive = false; T.forEach(clearTimeout); location.replace(url); }
    $('.e3-close', root).addEventListener('click', function () { leave('index.html'); });
    if (window.WalsonCafe) WalsonCafe.mount($('.e3-btns', root), walk0, leave);   // 1/1 산책 끝 멍카페(시험) — 켜 둔 휴대폰에서만(walk-cafe.js)
    root.addEventListener('click', function (e) { if (running && saved && !e.target.closest('a,button')) { if (!(fillNow && fillNow())) skipAll(); } });   // 처음 누르면 글씨만 바로, 또 누르면 끝까지
    after.addEventListener('scroll', function () { SCR = after.scrollTop; if (talk.classList.contains('on')) { talk.classList.remove('mv'); placeTalk(); } }, { passive: true });
    after.addEventListener('click', function (e) { if (e.target === after || e.target.classList.contains('e3-sp')) tap.click(); });   // 판 빈 곳(하늘) 누르면 그 별
    tap.addEventListener('click', function () { if (!saved || running || !after.classList.contains('on')) return; leave(rs && rs.got ? 'sky.html?new=1' : 'sky.html?w=' + encodeURIComponent(endId)); });
    return { root: root };
  }
  window.WalsonEnd3 = { run: run };
})();
