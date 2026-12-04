# 아지트 소품 프롬프트

## 셰프 카트 (2026-12-04 — 첫 아지트 입주식에서 개요리사가 밀고 들어오는 카트, 가르시아가 에셋으로 따로 만들어 옴)

용도: 입주식(`first-tour-sian.html`)에서 개요리사가 밀고 와 은색 덮개를 열면 뼈다귀가 나오고, 장면이 끝나면 사라진다. 방에 놓는 소품이 아니라 연출용 그림이라 칸 수·자리 규칙은 필요 없다.
**두 장 필요:** ① 덮개 닫힌 카트 ② 덮개를 열고(뒤로 젖혀) 속이 **빈** 카트 — 뼈다귀는 앱이 따로 얹는다. 같은 대화에서 같은 그림으로 이어 받는다. 시안의 임시 CSS 카트는 이 그림이 오면 바꾼다.
붙이는 그림: `sian-ref/azit-style/style-ref.png`(도트 소품 여덟). 받은 뒤 넣기: `python3 _dev/azit-asset.py 그림 이름 --width 44 --kind item`.

**기본 판(2판, 왈슨 도트):**
```
Create a brand-new image from scratch on a blank white canvas. The attached image is a style reference only — do not edit, trace or blend it, and nothing from it may appear directly in the result.
- Image 1 (style reference): match EXACTLY this chunky cozy pixel-art style — every pixel is a clear square block, a 1-block dark-brown outline around the object, simple 2–3 step block shading, warm slightly muted palette, no anti-aliasing, no smooth gradients, no painterly or vector look.
Pixel grid: the object is about 44 × 46 big pixel blocks — the same block size as the items in Image 1. Keep small details readable at that size; drop details smaller than one block.
Draw ONE object only: a small chef's serving cart (room-service trolley) for a tiny dog — a two-tier silver cart with four little wheels and a push handle at the back, and on the top tray a round silver cloche dome with a small knob, CLOSED. The lower shelf is EMPTY. Cozy, slightly comical, a cream chef-hat-white napkin hanging from the handle.
Seen from above at an isometric 3/4 angle: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Pure white background (#FFFFFF), including gaps inside the object (between the legs and the shelves). No floor, no wall, no cast shadow, no other objects, no food, no dog, no people, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```
**② 덮개 연 판**: 같은 대화에서 위 프롬프트의 "CLOSED" 자리를 아래로 바꾼다 —
`the cloche dome is OPEN: tilted back on its hinge like a lid, with the top tray completely EMPTY and nothing inside.`

**고화질 판(1판 문장, 도트 소품보다 매끈한 고해상도로 받고 싶을 때):** 위 프롬프트에서 화풍 문장만 `a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette`로 바꾸고 Pixel grid 줄은 빼고 `Proportions: about 1:1` 로. 단, 12/01 결정(아지트는 도트 하나)대로 앱에 넣을 땐 `azit-asset.py`가 도트로 맞춘다 — 고화질 그대로 쓰려면 소품 원본 규칙(`_dev/azit-hd-app.py`, `HD_NAMES`)으로 넣는다.

---

## 원조 멍주민 명패 (2026-12-04 — 초창기 강아지 전용, 벽에 거는 소품)

가르시아 12/04 "초창기 유저에게만 · 12월 31일 전까지 · 귀엽고 참신한 것" → "원조 멍주민". 2026-12-31까지 왈슨을 쓴 휴대폰만 받는다(`azit-room.js` `plaque_early` `need.early`, 원조 뼈다귀와 같은 조건). 지금은 금색 액자 그림을 빌려 씀 — 받으면 `spr`만 바꾼다.
크기는 벽 액자와 비슷한 가로 약 30점. 넣기: `python3 _dev/azit-asset.py 그림 plaque_early --width 30 --kind wall`. 글자가 들어가는 판이라 다른 벽용 `plaque_early_L` 원본도 따로(글씨가 거울처럼 뒤집히지 않게 — CLAUDE.md 글자 판 규칙, `_dev/azit-remake.py`).
카트 프롬프트와 같은 틀에서 크기·물건·각도 줄만 바꾼다:
```
Pixel grid: the object is about 30 × 18 big pixel blocks — the same block size as the items in Image 1. Keep small details readable at that size; drop details smaller than one block.
Draw ONE object only: a small cute wooden name plaque for a dog's house, hanging on the wall from a short rope loop. Rounded rectangle board, warm honey wood with a darker edge, a tiny paw print in the top-left corner and a small bone shape in the bottom-right corner. Leave the center of the board EMPTY (plain wood, no letters) — the text is added later.
Angle: hanging flat on the LEFT wall of the room, seen from the room's front corner like the other wall frames in Image 1 (the board's right side is slightly nearer the viewer).
```
글자 "원조 멍주민"은 그림 AI에 쓰게 하지 않고 받은 빈 판에 앱 쪽에서 써 넣는다(글자 판 규칙). 흰 바탕·금지 목록은 카트와 그대로.

---

## 개껌 (2026-12-04 — 입주식 선물, 첫 산책 뒤 정식 소품 · 던질 수 있는 장난감)

가르시아 12/04 "뼈다귀 말고 개껌으로 · 원조 뼈다귀는 나중에 특별한 방법으로" — 기존 `bone`(toy_bone)은 원조 뼈다귀로 남기고, 개껌은 새 소품(`azit-room.js` `ITEMS` 맨 뒤에 붙임 · `azit.html` `BALLS`에 추가). 크기는 `toy_bone`과 비슷한 작은 바닥 소품(가로 약 18점). 붙이는 그림은 `sian-ref/azit-style/style-ref.png`, 넣기는 `python3 _dev/azit-asset.py 그림 이름 --width 18 --kind item`.
카트 프롬프트와 같은 틀에서 `Draw ONE object only:` 줄과 크기만 바꾼다:
```
Pixel grid: the object is about 18 × 8 big pixel blocks — the same block size as the items in Image 1. Keep small details readable at that size; drop details smaller than one block.
Draw ONE object only: a single dog chew — a rolled rawhide chew stick with a knot at each end, light tan with a slightly darker twisted band across the middle.
```
(각도는 카트와 같은 바닥 소품 문장. 흰 바탕·금지 목록도 그대로.)

---

## 입주식 케이크 · 우리 집 문패 — 고화질 판 (2026-12-04 가르시아 "케이크·문패 에셋 프롬프트 고화질로")

둘 다 입주식(`azit.html` `azitTour` 입주식)에 쓰는 그림. 지금은 케이크 = CSS 임시, 문패 = 임시 나무 판(`sian-ref/azit-asset/nameplate_temp.png`).
고화질로 받아 소품 원본 규칙(`_dev/azit-hd-app.py` → `icons/azit-hd`, `azit.html` `HD_NAMES`)으로 넣는다 — 도트로 맞추려면 `_dev/azit-asset.py`.
글자(우리 개 이름·"○○네 집")는 그림 AI에 쓰게 하지 않는다 — 빈 자리로 받고 앱이 써 넣는다(`namedPlate`). 붙이는 그림: `sian-ref/azit-style/style-ref.png`.

**케이크 — ① 촛불 켠 판 → 같은 대화에서 ② 촛불 끈 판:**
```
Create a brand-new image from scratch on a blank white canvas. The attached image is a style reference only — do not edit, trace or blend it, and nothing from it may appear directly in the result.
Style: a cozy, high-resolution pixel-art game asset in the same world as Image 1 — crisp dark-brown outlines, soft 2–3 step shading, warm slightly muted palette. Clean and sharp, no blur, no painterly or 3D-render look.
Draw ONE object only: a small round celebration cake for a dog's housewarming, on a little white plate. Two layers: cream frosting with a soft drip edge, a ring of tiny strawberry halves and small bone-shaped cookies on top. ONE thin candle in the center with a small warm flame (LIT). Next to the candle, a tiny blank white paper flag on a toothpick — the flag is EMPTY, no letters.
Seen from above at an isometric 3/4 angle: its front faces the lower left and its side faces the lower right, edges following the room's floor lines at about 22 degrees (2 up for every 5 across).
Pure white background (#FFFFFF). No table, no floor, no cast shadow, no dog, no people, no text, letters, numbers or logos, no watermark. Whole object in frame with a margin on every side. Square image, at least 1024 × 1024.
```
② 같은 대화에서: `Same cake, same angle and size, pixel-for-pixel the same — only the candle is BLOWN OUT: no flame, a thin wisp of grey smoke curling up from the wick.`

**우리 집 문패 (오른쪽 벽에 거는 판, 앱 가로 약 34점):**
```
Create a brand-new image from scratch on a blank white canvas. The attached image is a style reference only — do not edit, trace or blend it, and nothing from it may appear directly in the result.
Style: a cozy, high-resolution pixel-art game asset in the same world as Image 1 — crisp dark-brown outlines, soft 2–3 step shading, warm slightly muted palette. Clean and sharp, no blur, no painterly or 3D-render look.
Draw ONE object only: a cute wooden house nameplate for a dog's home, hanging from a short twisted rope on a small brass nail. A wide rounded-rectangle board of warm honey wood with a darker carved border, a tiny roof shape on top, a small paw print in the left corner and a tiny bone in the right corner. The CENTER of the board is a wide, plain, light wood area left completely EMPTY — no letters — text is added later.
Angle: hanging flat on the RIGHT wall of the room, seen from the room's front corner (the board's left side is slightly nearer the viewer; its top and bottom edges rise to the right at about 22 degrees).
Pure white background (#FFFFFF). No wall, no cast shadow, no other objects, no text, letters, numbers or logos, no watermark. Whole object in frame with a margin on every side. Landscape image about 3:2, at least 1536 × 1024.
```

---

## 강아지 아지트 이모티콘 (2026-12-04 가르시아 "강아지 아지트 이모티콘 만드는 에셋 프롬프트")

용도: 카톡 이모티콘·짤·앱 안 말풍선용 표정 한 판(4×4 = 16컷). 붙이는 그림: 1. 그 견종 도트 강아지 한 장(`icons/dot-dogs/px/견종.png` — 크게 키운 것) 2. `sian-ref/azit-style/style-ref.png`.
글자는 넣지 않는다(그림 AI 한글이 깨짐) — 문구는 받은 뒤 얹는다. 초록 바탕으로 받아 `_dev/dot-dog-green.py`처럼 바탕을 뺀다. 견종마다 새 대화.
```
Create a brand-new sticker sheet from scratch. The attached images are references only — do not edit or trace them.
- Image 1 (character): this exact dog — same breed, coat colors, markings, ear shape and proportions. Keep it recognizably the same dog in every panel.
- Image 2 (style): the cozy pixel-art world of the dog's room — crisp dark-brown outline, soft shading, warm slightly muted palette.
Style: high-resolution cute pixel-art emoticon stickers, chunky clear pixels, a 1-pixel dark outline, big expressive eyes, slightly chibi (big head, small body). Clean and sharp, no blur, no painterly or 3D look.
Layout: a 4 × 4 grid of 16 equal square panels, the dog centered in each with a margin, no borders or lines between panels. Flat solid green background (#00FF00) in every panel, nothing else in the background.
Panels, left to right, top to bottom:
1 waving hello with one paw  2 big happy smile, eyes closed  3 heart eyes with small floating hearts  4 crying with big tears
5 angry puffed cheeks with a small steam puff  6 shocked, jaw dropped, fur standing up  7 sleeping curled up with a small "zz" bubble (no letters, just three tiny bubbles)  8 thumbs-up paw
9 tilting head, confused, small question-mark-shaped curl of fur (not a letter)  10 bowing politely (thank you)  11 holding a leash in its mouth, eager for a walk  12 proud chest out with a tiny sparkle
13 eating from a bowl, happy  14 lying flat on the floor, exhausted  15 peeking from the bottom edge, only eyes and ears showing  16 spinning tail like a propeller, flying slightly off the ground
No text, letters, numbers or logos anywhere, no watermark. Square image, at least 2048 × 2048.
```

---

## 셰프 카트 3판 — 받은 카트 그림 기준, 세 장 따로 (2026-12-04 가르시아 "요리사가 끌고 올 카트 프롬프트")

받은 그림(`sian-ref/azit-asset/chef_cart_ref.webp` — 은색 2단 카트 + 케이크)을 붙여 같은 화풍으로 **세 장 따로** 받는다:
① 빈 카트(윗판 비움) ② 은색 덮개만 ③ 케이크만 — 앱이 카트 위에 케이크를 얹고 그 위에 덮개를 씌웠다가, 덮개를 위로 끌면 덮개만 올라간다.
같은 대화에서 ① → ② → ③ 차례로. 받은 그림은 기울기가 방(약 22°)보다 가파르니 각도 줄을 꼭 넣는다.

① 빈 카트:
```
Use the attached image as the reference for style and for the cart's design. Redraw the SAME cart — same stainless-steel two-tier serving cart, same handles, same slatted lower shelf, same four caster wheels, same crisp high-resolution pixel-art style and colors.
Changes: remove the cake and its stand completely — the top tray is EMPTY and clean. Make the cart slightly more compact and cute (a little chunkier, fits a tiny dog chef).
Angle: isometric 3/4 view, front faces the lower left, side faces the lower right, edges rising at about 22 degrees (2 up for every 5 across) — flatter than the reference.
Pure white background (#FFFFFF), including the gaps between the legs and shelves. No floor, no cast shadow, no food, no dog, no people, no text or logos, no watermark. Whole cart in frame with a margin. Square image, at least 1024 × 1024.
```
② 덮개만:
```
Now draw ONLY a round silver cloche dome (restaurant food cover) that fits on that cart's top tray — polished stainless steel matching the cart, a small round knob on top, a soft highlight. Same style, same angle, same scale as the cart. Nothing under it, no tray, no cart. Pure white background (#FFFFFF), no shadow, no text. Square image.
```
③ 케이크만:
```
Now draw ONLY the cake from the reference image — same layered dog cake with paw prints, frosting and cookies on its silver stand — but with NO candle and NO number on top (the candle is added later). Same style, same angle, same scale so it sits under the cloche. Pure white background (#FFFFFF), no shadow, no text. Square image.
```

---
## 기준 프롬프트 2판 — 왈슨 도트로 통일 (2026-12-01 저녁)

가르시아 12/01 "매끈함과 도트가 뒤섞여" → "1번이야(도트 통일)" → "다음 에셋 만들 때 이 느낌을 낼 수 있게 통일 · 유연하게 대응하도록".
1판은 화풍 견본이 매끈한 커피 머신이라 매끈한 소품이 섞여 들어왔다 → 2판은 **화풍 견본 = 도트 소품 모음 한 장**(`sian-ref/azit-style/style-ref.png`)과 **점 격자 크기**를 못 박는다.
프롬프트 만들기·받은 그림 미리 보기는 `asset-style-sian.html`, 받은 그림 넣기는 `python3 _dev/azit-asset.py 그림 이름 --width 점 --kind floor|wall|item`(무엇이 와도 왈슨 도트로 맞춰 넣음).

같은 날 "매끈한 원본도 받아 둘까" → 가르시아 "비용이 너무 들긴 하겠네, 도트로 가는 걸로 일단 결정" — 한 장만, 처음부터 도트로.

**붙이는 그림(순서 그대로):** 1. `sian-ref/azit-style/style-ref.png`(도트 소품 여덟) 2. (있으면) 실물 사진 한 장.
**지킬 것:** 소품마다 새 대화 · `[ ]`만 바꿔 끼운다 · 각도 문장은 아래 1판 셋 그대로 · 사진이 비쳐 나오면 "Start over on a blank canvas. Remove every trace of both attached images."

```
Create a brand-new image from scratch on a blank white canvas. Attached images are references only — do not edit, trace or blend them, and nothing from them may appear directly in the result.
- Image 1 (style reference): match EXACTLY this chunky cozy pixel-art style — every pixel is a clear square block, a 1-block dark-brown outline around the object, simple 2–3 step block shading, warm slightly muted palette, no anti-aliasing, no smooth gradients, no painterly or vector look.
- Image 2 (real photo, if attached): copy ONLY the object's shape, parts, proportions, material and main colors. Ignore its angle, lighting, background and any brand names or text.
Pixel grid: the object is about [가로] × [세로] big pixel blocks — the same block size as the items in Image 1. Keep small details readable at that size; drop details smaller than one block.
Draw ONE object only: [물건 이름 + 꼭 들어갈 부분 + 비워 둘 곳(선반 위·칸 안은 EMPTY)].
[각도 — 아래 1판 셋 중 하나]
Pure white background (#FFFFFF), including gaps inside the object (between legs, rungs, shelves). No floor, no wall, no cast shadow, no other objects, no dog, no people, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

크기(가로 점)는 `asset-style-sian.html` 표 — 방석 34 · 밥그릇 24 · 바구니 30 · 화분 30 · 액자 22 · 소파 56 · 작은 탁자 50 · 책상 80 · 커피 잔 13 쯤.

---

## 기준 프롬프트 1판 (2026-12-01 낮 — 각도 문장은 2판도 이걸 씀)

가르시아 12/01 "화풍을 잡는 문장, 샘플 사진, 만들고 싶은 에셋의 실물 사진을 첨부해서 그려 내도록" → "기본으로 넣어 줘, 맨 위에".
`[ ]`만 바꿔 끼운다. 화풍 문장·흰 바탕·금지 목록은 고치지 않는다(소품마다 달라지면 결과가 들쭉날쭉해진다).

**붙이는 그림 두 장(순서 그대로):**
1. 화풍 견본 한 장 — 바닥 소품·벽 선반은 커피 머신(`sian-ref/azit-role/coffee_machine.webp`), 벽 소품은 강아지 초상화(`sian-ref/azit-redo-1130/frame_dog.webp`).
2. 만들고 싶은 물건의 실물 사진 한 장 — 물건 하나만 크게 나온 것. 상표·글자가 크게 찍힌 사진은 피한다.

**지킬 것:**
- 소품마다 **새 대화**(앞 그림을 닮아 간다).
- 사진 각도는 따라가기 쉽다 — 각도 문장은 늘 "Ignore the photo's angle"로 시작. 그래도 각도는 받은 뒤 앱 쪽에서 방 기울기로 편다.
- 선반 위·칸 안처럼 소품을 올릴 곳은 EMPTY, 칸 수는 글로 못 박는다(2단 수납장은 칸 안 소품이 가운데 판을 뚫어 보였다).
- 다리·사다리 칸 사이도 흰 바탕(사다리 칸 사이가 흰 판으로 막혀 왔다).
- 사진이 비쳐 나오면 같은 대화에 "Start over on a blank canvas. Remove every trace of both attached images."

```
Create a brand-new image from scratch on a blank white canvas. Two images are attached, each for ONE purpose only — do not edit, trace, overlay or blend either of them, and nothing from them may appear directly in the result.
- Image 1 (style reference): copy ONLY its art style — a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
- Image 2 (real photo): copy ONLY the object's shape, parts, proportions, material and main colors. Ignore its camera angle, lighting, shadows, background, floor, and any brand names, logos or text.
Draw ONE object only: [물건 이름 + 꼭 들어갈 부분 + 비워 둘 곳(선반 위·칸 안은 EMPTY)].
[각도 — 아래 셋 중 하나]
Proportions: [가로:세로], [크기 — 강아지 키·밥그릇 등에 빗대어].
Pure white background (#FFFFFF), including any gaps inside the object (between legs, rungs, shelves). No floor, no wall, no cast shadow, no other objects, no dog, no people, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

**각도 문장(`[각도]` 자리에 하나):**

바닥 소품
```
Ignore the photo's angle. It stands on the floor, seen from above at an isometric 3/4 angle: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
```

벽 소품(넣을 때 앱이 벽 기울기로 민다)
```
Ignore the photo's angle. Seen perfectly straight from the front (flat front view, no perspective, no visible sides). Its back is flat as if fixed to a wall.
```

벽 선반(윗면이 보여야 소품을 올린다 — 왼쪽 벽엔 앱이 뒤집어 건다)
```
Ignore the photo's angle. Mounted on the RIGHT-hand wall of an isometric room (the wall is not drawn): its long front edge runs down to the lower right at about 22 degrees, and its flat top surface is clearly visible.
```

사진 없이 그릴 때는 2번 그림 줄을 빼고 첫 줄을 "One image is attached (style reference) …"로 — 아래 11/30 프롬프트들이 그 모양이다.

---

## 11/30 새 소품 — 선반 셋 · 레코드 플레이어 · 망원경 · 지붕 개집 · 거울

가르시아 11/30 "깃발은 패스 · 선반 위치를 조절하게 · 선반 에셋 3가지 정도 늘리고 · 주크박스·망원경·지붕 있는 개집·거울도 배치"(다른 게임 화면을 참고로 보냄).
참고 화면은 붙이지 않고 생김새를 글로 적었다(그 게임 그림을 베끼지 않음 — 생김새는 우리 식으로 바꿈).
받은 그림은 이 폴더에 아래 영어 이름 그대로 넣는다.

**붙이는 그림:** 화풍 견본 한 장만 — 바닥 소품은 받아 둔 커피 머신(`sian-ref/azit-role/coffee_machine.webp`), 벽 소품은 강아지 초상화(`sian-ref/azit-redo-1130/frame_dog.webp`).
소품마다 **새 대화**에서 보낸다(겹침 방지 — `sian-ref/azit-role/prompts.md` 맨 위).
**바닥 소품**은 방 각도(22도)로 받고, **벽 소품**은 정면으로 받는다(넣을 때 벽 기울기로 민다). 단 **벽 선반 둘**(기본·구름)은 윗면이 보여야 소품을 올리니 오른쪽 벽에 건 모습을 방 각도로 받는다(왼쪽 벽엔 앱이 뒤집어 건다).

---

## 선반 ⓪ 기본 나무 벽 선반(벽) — `shelf_wall`

방 그림에 붙어 있던 선반 둘을 옮길 수 있는 소품으로 바꾸는 것(같은 날 가르시아 "방 그림에서 잘라 쓰지 말고 새로 프롬프트로 — 퀄리티").
선반 둘 다 이 그림 하나로 쓴다. 받으면 방 그림에서 선반을 지우고 처음 자리에 둘을 건다. 붙이는 그림은 커피 머신(방 각도 견본) — 구름 선반도 같다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
Draw ONE object only: a simple long wall shelf — one thick plank of warm light-oak wood with visible wood grain, held up by two small curved wooden brackets underneath near each end. The shelf is EMPTY.
It is mounted on the RIGHT-hand wall of an isometric room (the wall is not drawn), seen from above at the same isometric 3/4 angle: the plank's long front edge runs from upper left down to lower right at about 22 degrees (2 down for every 5 across), its flat top surface is clearly visible, and the brackets hang under it against the wall. Its back edge is straight, as if touching the wall.
Proportions: about 5:1 (long and thin, including the brackets).
Pure white background (#FFFFFF). No wall, no cast shadow, no other objects, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

## 선반 ① 2단 수납장(바닥) — `shelf_cubby`

위판과 가운데 칸에 작은 소품(화분·인형·컵)을 올린다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a low two-tier open shelf in soft mint-green painted wood with rounded corners — a flat empty top board and one open shelf space in the middle, short round feet. Both the top board and the middle shelf are completely EMPTY (nothing on them).
It stands on the floor: its long open front faces the lower left and its short side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 3:2 (wider than tall), about as tall as a small dog.
Pure white background (#FFFFFF). No floor, no wall, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 선반 ② 구름 벽 선반(벽) — `shelf_cloud`

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
Draw ONE object only: a wall shelf shaped like a fluffy cloud — a flat cloud-shaped back board in pale sky-blue with one straight light-wood ledge across its bottom. The ledge is EMPTY.
It is mounted on the RIGHT-hand wall of an isometric room (the wall is not drawn), seen from above at the same isometric 3/4 angle: the cloud board lies flat against the wall, slanting down to the lower right at about 22 degrees (2 down for every 5 across), and the ledge sticks out from the wall with its flat top surface clearly visible.
Proportions: about 2:1 (wide and short).
Pure white background (#FFFFFF). No wall, no cast shadow, no other objects, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

## 선반 ③ 사다리 선반(바닥, 벽에 기댐) — `shelf_ladder`

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a tall wooden ladder shelf in warm honey-colored wood — two side rails leaning back slightly, with three flat shelf boards, the lowest one the deepest and the top one the narrowest. All three boards are EMPTY (nothing on them).
It stands on the floor with its back against a wall (the wall is not drawn): its open front faces the lower left and its side faces the lower right. Its floor edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 1:2 (narrow and tall).
Pure white background (#FFFFFF). No floor, no wall, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

---

## 레코드 플레이어(바닥·선반) — `record_player`

참고 화면의 "주크박스" 자리 물건(작은 가방형 턴테이블). 작아서 선반에도 올린다. 방에서 하는 일: 우리 개가 가서 들으면 음표가 뜬다.
돌아가는 그림(`record_player_on`)은 같은 대화에서 이어서 보낸다(받은 그림을 고치는 것이라 같은 대화가 맞다).

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a small retro suitcase record player in dusty sky-blue with cream trim and a little handle, its lid open and standing up at the back. On the turntable: a black vinyl record with a pink center label (blank label, no writing) and a silver tone arm resting beside the record.
It stands on the floor: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 1:1. Small object — about the size of a dog bowl.
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no music notes, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

```
Same image exactly — same object, same size, same position, same angle, same white background. Change only this: the tone arm is now lowered onto the record, and three small pink and blue music notes float up from the record. Nothing else changes.
```

## 망원경(바닥) — `telescope`

방에서 하는 일: 우리 개가 가서 들여다보면 "오늘 밤 별 보러 가자!"(밤하늘로 이어지는 소품).
창(오른쪽 벽)을 내다보는 쪽으로 — 시계로 접안렌즈 6시 반~7시, 렌즈 12시~1시(가파르게 위로 조금 오른쪽, 11/30 가르시아 "지금의 창문을 바라보는 쪽으로" → "6시 반에서 7시 사이에서 12시에서 1시 사이로"). 창 쪽 오른쪽 벽 앞에 둔다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a small cute telescope on a short wooden tripod — a navy-blue tube with a few tiny gold stars painted on it, a gold eyepiece and gold rings.
Its aim, described like a clock face over the picture: the tube is a straight line from about the 6:30–7 o'clock direction to about the 12–1 o'clock direction. The small gold eyepiece is at the lower end (toward 6:30–7 o'clock — low and slightly to the left, at a height where a small dog could look into it), and the big front lens is at the upper end (toward 12–1 o'clock — high and slightly to the right), so the telescope points steeply up and a little to the right, toward a window high on the right-hand back wall.
It stands on the floor: the three tripod legs spread evenly on the floor under the middle of the tube.
Proportions: about 1:1, about as tall as a small dog.
Pure white background (#FFFFFF). No floor, no sky, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 지붕 있는 개집(바닥) — `house_roof`

우리 개가 들어가 쉬는 집(지금 강아지 집처럼). 입구 안쪽은 어둡게 — 넣을 때 강아지가 입구에 들어간 것처럼 가린다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a small cozy pet house — soft cream-pink rounded walls, a pointed roof with dusty-rose shingles, and a big round arched doorway on its front with a dark empty inside (no pet, no cushion visible). A small round window on the side.
It stands on the floor: its front with the doorway faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 1:1, big enough for a small dog to lie inside.
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no name plate, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 거울(벽) — `mirror_wall`

방에서 하는 일: 우리 개가 가서 보면 "누구냐, 이 잘생긴 개는?"

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
Draw ONE object only: an oval wall mirror with a thin carved antique-gold frame and a small bow on top, seen perfectly straight from the front (flat front view, no perspective). The glass is plain pale blue-gray with two soft diagonal white shine streaks — no reflection of anything.
Its back is flat as if fixed to a wall.
Proportions: about 3:4 (taller than wide).
Pure white background (#FFFFFF). No wall, no cast shadow, no other objects, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

## 작은 테이블(바닥) — `table_small`

12/01 가르시아 "작은 테이블도 하나 만들어야 해". 위판에 작은 소품(화분·컵·레코드)을 올리는 바닥 선반으로 쓴다 — 윗면이 넓게 보여야 한다.
같은 날 기준 틀로 바꿈(가르시아 "작은 테이블이랑 1단 수납장도 이 틀로"). **붙이는 그림:** ① 커피 머신(화풍 견본) ② 낮은 사각 사이드 테이블 실물 사진 한 장. 새 대화.

```
Create a brand-new image from scratch on a blank white canvas. Two images are attached, each for ONE purpose only — do not edit, trace, overlay or blend either of them, and nothing from them may appear directly in the result.
- Image 1 (style reference): copy ONLY its art style — a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
- Image 2 (real photo): copy ONLY the object's shape, parts, proportions, material and main colors. Ignore its camera angle, lighting, shadows, background, floor, and any brand names, logos or text.
Draw ONE object only: a small low square side table in warm light-oak wood (follow the photo's shape and leg style; if the photo's wood is dark or painted, still draw it in warm light oak) — a thick flat tabletop and short legs. The tabletop is completely EMPTY (nothing on it) and its flat top surface is clearly visible.
Ignore the photo's angle. It stands on the floor, seen from above at an isometric 3/4 angle: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 4:3 (wider than tall), about as tall as a small dog's back.
Pure white background (#FFFFFF), including any gaps inside the object (between legs, rungs, shelves). No floor, no wall, no cast shadow, no other objects, no dog, no people, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```


## 1단 수납장(바닥) — `shelf_cubby` 다시

12/01 가르시아 "1단 수납으로 해야겠네 — 가운데 선반을 뚫고 있어서": 2단은 칸 안 소품이 가운데 판 위로 비쳐 보인다(앱은 소품을 선반 앞에 그린다).
칸을 하나로 — 안쪽 바닥 판 하나, 칸 높이를 넉넉히. 받으면 같은 이름(shelf_cubby)으로 바꾼다. 같은 날 기준 틀로 바꿈. **붙이는 그림:** ① 커피 머신(화풍 견본) ② 칸 하나짜리 낮은 오픈 수납장(큐브 선반) 실물 사진 한 장. 새 대화.

```
Create a brand-new image from scratch on a blank white canvas. Two images are attached, each for ONE purpose only — do not edit, trace, overlay or blend either of them, and nothing from them may appear directly in the result.
- Image 1 (style reference): copy ONLY its art style — a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
- Image 2 (real photo): copy ONLY the object's shape, parts, proportions, material and main colors. Ignore its camera angle, lighting, shadows, background, floor, and any brand names, logos or text.
Draw ONE object only: a low open cubby shelf (follow the photo's shape, but draw it in soft mint-green painted wood with rounded corners) — a flat top board and exactly ONE single open compartment underneath: no middle shelf, no dividers, no drawers, no doors. The compartment is wide and tall, and its inside floor is a flat board clearly visible through the open front. Short round feet. Both the top board and the inside of the compartment are completely EMPTY.
Ignore the photo's angle. It stands on the floor, seen from above at an isometric 3/4 angle: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 3:2 (wider than tall), about as tall as a small dog.
Pure white background (#FFFFFF), including any gaps inside the object (between legs, rungs, shelves). No floor, no wall, no cast shadow, no other objects, no dog, no people, no text, letters or logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```
