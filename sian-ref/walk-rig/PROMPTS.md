# 걷기 부품 판 프롬프트 (2026-12-07 가르시아 "1번부터 해줘, 프롬프트랑 안내 그림 만들어줘")

옆모습 강아지 한 장을 잘라 걸리면(시안 `walk-rig-sian.html`) 다리 벌린 자세·자르기·잘린 자리 다듬기가 숙제라서,
처음부터 **다리 없는 몸 하나 + 다리 넷 따로**로 받는다. 다리 윗부분은 몸 뒤에 숨을 만큼 길게 — 흔들어도 틈이 안 생김.

올릴 것: ① 우리 개 그림(소프트 카툰 캐릭터 한 장 — 이 개가 누구인지) ② 안내 그림 `parts_guide.png`
(시안 ③에서 [안내 그림 내려받기] — 몸 흰색, 가까운 다리 진한 회색·먼 다리 옅은 회색, 줄무늬 = 몸 뒤로 숨는 윗부분, 글자 없음).
받은 판은 시안에서 조립해 걸려 본다(다음 단계). 프롬프트를 고치면 시안 `PROMPT`도 같이.

```
Use the dog in the FIRST attached image as the only character reference: same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings.
The SECOND attached image is a LAYOUT GUIDE only. Copy its arrangement and the size of each part, NOT its look - ignore its white and gray fills, stripes, dashed lines and green frame.

Draw a PARTS SHEET of this same dog for a 2D cut-out walking animation. Side view, the dog faces RIGHT.

TOP: the BODY WITHOUT ANY LEGS - head, ears, torso and tail, side view facing right, at the same height as if it were standing on its legs. The underside is a closed, finished soft fur hem: one smooth complete outline along the chest and belly, with a few short fluffy tufts hanging a little below the belly line. No leg stumps, no holes, no cut marks.

BOTTOM ROW: the FOUR LEGS, each one separate, not touching each other or the body, in this order from left to right: near hind leg, far hind leg, near front leg, far front leg.
- Each leg stands straight and vertical, the paw flat at the bottom with the toes pointing right.
- Same scale as the body: the legs must fit this body exactly when attached under it (look at the guide for their length).
- Draw each leg LONGER at the top than it looks on the dog: continue the thigh or shoulder fur upward by about one third of the leg length and close it with a soft rounded top and a full outline. This top part will be hidden behind the body.
- Hind legs have the thigh shape, front legs are straighter and slimmer.
- The two far legs (2nd and 4th) have the same shape as the near ones but are one shade darker, because they are on the far side.

STYLE - soft cartoon, exactly like the reference: smooth clean vector-like shapes, NO pixels, NO pixel art, soft rounded dark-brown outline (not black) of even thickness, flat warm colors with one soft shade tone and one gentle highlight.
Nothing else on the sheet: no text, no labels, no numbers, no arrows, no ground line, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1), generous empty margin around and between the parts.
```

## 받은 판 1 (12/07, `parts_v1_src.webp`)
- 몸: 다리 없이 잘 옴 — 엉덩이 허벅지 덩어리·가슴 아래 털뭉치를 몸에 같이 그림(오히려 다리 이음매를 덮어 좋음).
- 다리: 몸에 비해 너무 길게(몸 키만큼) 옴 → 시안이 몸 키 × 0.55로 줄여 붙임(④ [다리 크기]). 발가락은 앞을 봄(오른쪽 아님) — 44점에선 티 안 남.
- 오른쪽 아래 그림 AI 반짝이 표시가 있음 — 바탕 빼기에서 떨어져 나가 조각으로 안 잡힘.
- 조립: 가장 큰 조각 = 몸, 다음 넷 = 왼쪽부터 다리, 다리는 모두 몸 뒤에(먼 다리 → 가까운 다리 → 몸). 다리 자리 x는 몸 상자 비율 `PL.xs`.


## 긴 다리 판 (12/07 — 보더콜리·리트리버·푸들, 안내 그림 `parts_guide_long.png`)
- 무릎이 굽어야 해서 다리마다 두 조각(위 = 허벅지·위팔, 아래 = 아랫다리~발) — 네 칸 × 두 줄, 몸까지 아홉 조각.
- 위 조각은 위로 절반 더 그려 몸 뒤에 숨기고, 아래 조각 위 끝은 둥글고 조금 넓게(위 조각 아래로 들어감).
- 짧은 판에서 배운 것 반영: 다리 길이는 몸통 키쯤(강아지 전체 키만큼 길게 그리지 않음) · 발은 옆에서 본 모양, 발가락 오른쪽.
- 조립(무릎 굽히기)은 시안 ④에 있음(12/11) — 판을 올리면 조각 아홉을 위 줄·아래 줄로 나눠 알아서 바꿈. 축 자리는 위 조각 위에서 33%(숨는 윗부분 아래)·무릎은 위 조각 아래 끝 10% 위 = 아래 조각 위 10%(`LK`). 받은 판이 이 비율과 다르면 `LK`만 고친다. 가짜 판으로만 시험함 — 진짜 판은 아직.

```
Use the dog in the FIRST attached image as the only character reference: same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings.
The SECOND attached image is a LAYOUT GUIDE only. Copy its arrangement and the size of each part, NOT its look - ignore its white and gray fills, stripes, dotted circles, dashed lines and green frame.

Draw a PARTS SHEET of this same long-legged dog for a 2D cut-out walking animation with bending knees. Side view, the dog faces RIGHT.

TOP: the BODY WITHOUT ANY LEGS - head, ears, neck, torso and tail, side view facing right, at the same height as if it were standing on its long legs. The underside is a closed, finished edge: one smooth complete outline along the chest and belly (a few short fur tufts are fine). No leg stumps, no holes, no cut marks.

BELOW: each of the FOUR LEGS in TWO separate pieces, so the knee can bend. Four columns, from left to right: near hind leg, far hind leg, near front leg, far front leg. In each column the UPPER piece is on the middle row and the LOWER piece of the same leg is on the bottom row, right under it. No piece touches another piece or the body.
- UPPER piece = the thigh (hind legs, wide and muscular) or the upper arm (front legs, slimmer). It is drawn LONGER at the top than it looks on the dog: continue the fur upward by about half of its length and close it with a soft rounded top - this top part will be hidden behind the body. Its bottom end at the knee is softly rounded.
- LOWER piece = the lower leg down to the paw. Its top end at the knee is softly rounded and a little wider, because it will be tucked under the bottom of the upper piece. Hind lower pieces have the natural backward-angled hock shape; front lower pieces are straight.
- The paw is seen from the SIDE, flat at the bottom, toes pointing RIGHT (not facing the viewer).
- Same scale as the body: with upper and lower joined, the visible leg below the belly is about as long as the guide shows - for a long-legged dog roughly as tall as the torso. Never draw a leg as long as the whole dog.
- The two far legs (2nd and 4th columns) have the same shapes as the near ones but are one shade darker, because they are on the far side.

STYLE - soft cartoon, exactly like the reference: smooth clean vector-like shapes, NO pixels, NO pixel art, soft rounded dark-brown outline (not black) of even thickness, flat warm colors with one soft shade tone and one gentle highlight.
Nothing else on the sheet: no text, no labels, no numbers, no arrows, no ground line, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1), generous empty margin around and between the parts.
```

## 한 장 자르기용 옆모습 (12/11 — 시안 ⑤ 개선, 가르시아 "좀더 개선을 하려면 필요한 이미지 프롬프트")
시안 ⑤에서 3/4 그림을 잘라 보니 ① 다리끼리 앞뒤로 겹친 자리 ② 엉덩이 털과 이어진 뒷다리 ③ 발까지 같이 기우는 게 문제 → 처음부터 자르기 좋은 정측면으로 받는다.
올릴 것: 우리 개(그 견종) 카툰 그림 한 장 — 화풍·털색 참고만. 받은 그림은 ⑤의 `LONGS`에 뼈대 세 점(엉덩이·무릎·발)을 찍어 넣는다.

```
Use the dog in the attached image as the only character reference: same character, same soft cartoon style, same outline color and thickness, same coat colors and markings, same face.

Draw this dog standing in a PURE SIDE VIEW (exact 90-degree profile, not three-quarter), facing RIGHT, for a 2D cut-out walking animation.

POSE - neutral standing, like a dog-show stack:
- All four legs straight and vertical, all four paws flat on ONE horizontal ground line.
- The two far-side legs are drawn slightly behind and shifted a little to the LEFT of the near legs, so there is a clear gap of background between every leg. No leg overlaps or touches another leg.
- Near legs in front, far legs one shade darker.
- The belly line is clearly visible above the legs; the thighs and shoulders meet the body with a clean outline, no long fur hanging over the joints.
- Knees (stifle), hocks, elbows and wrists are visible as gentle bends in the outline.
- The tail hangs or curves up away from the hind legs, never touching them. The head and ears do not overlap the front legs.
- Paws seen from the side, toes pointing RIGHT.

STYLE - soft cartoon, exactly like the reference: smooth clean vector-like shapes, NO pixels, NO pixel art, soft rounded dark-brown outline (not black) of even thickness, flat warm colors with one soft shade tone and one gentle highlight.
Nothing else: no text, no ground line, no shadow, no sparkles, no props, no collar.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1), the dog centered with generous empty margin.
```

## 동작 판 — 견본 스프라이트 + 우리 개 한 장 (12/11)

말로 관절을 설명하면 못 그리고, 견본 판을 같이 올리면 그린다. 다만 견본 개의 체형·꼬리·선 굵기까지 따라 하므로(그레이하운드 달리기 1차 `greyhound_run6_try1.webp` — 꼬리가 견본처럼 위로 섬, 머리가 작아져 치비 비율이 빠짐, 선이 가늘어짐, 한 마리 240점이라 작음) 두 그림의 역할을 갈라 적는다.

올리는 차례: ① 우리 개 그림(생김새) → ② 견본 스프라이트(동작만). 견본은 가능하면 체형이 우리 개와 비슷한 것으로.

```
Image 1 is the CHARACTER. Image 2 is a MOTION REFERENCE only.

Redraw the character from Image 1 running, as a 3x2 sprite sheet (6 frames, left to right, top to bottom), copying ONLY the leg positions and body angle of each frame in Image 2.

From Image 1, keep exactly: head size and chibi proportions (big head, same eye size), muzzle length, ear shape, body thickness, leg thickness, tail length and how the tail is carried, every color and white marking, thick dark-brown outline weight, soft cartoon shading.
Do NOT copy from Image 2: its body shape, chest, tail shape or tail height, ear shape, colors, line style. Image 2 is a different dog; ignore its look.

Tail: [greyhound: long thin tail streaming low behind, slight upward curl only at the tip].
All 6 frames face LEFT, pure side view, same scale, same head size in every frame, whole body inside its cell with margin.
Solid flat green background (#00FF00), no shadow, no ground line, no text, no sparkles.
Large output: each dog about 600 px wide.
```

꼬리 줄은 견종마다 바꾼다(시바: 등 위로 말린 꼬리 / 골든: 깃털 꼬리 수평 / 코기: 짧은 꼬리 …).

### 걷기 — 정면 앉은 그림에서 옆 걷기로 (12/11 치와와 1차 `chihuahua_walk6_try1.webp`)

"체형 유지" 한 줄로는 안 됨 — 견본 시바의 긴 몸·긴 다리·작은 머리를 그대로 따라감(머리 비율 약 50% → 30%), 바탕도 견본처럼 검정.
원인: 우리 개 그림이 정면이라 AI가 옆모습 몸을 모름 → 빈칸을 견본 몸으로 채움. 그래서 두 번에 나눠 받는다.

1단계 — 옆으로 선 한 장(생김새 고정):
```
Image 1 is my dog character. Draw this exact same character standing still in a pure side view facing RIGHT, all four paws on the ground.
Keep the chibi proportions of Image 1 exactly: the head is about half of the total height, big round eyes the same size, short stubby legs (legs about a quarter of the total height), short round body (body length about the same as the head width), same fur colors and markings, same tail plume, same thick dark-brown outline and soft cartoon shading.
Solid flat green background (#00FF00), no shadow, no text, no sparkles. Dog about 900 px tall.
```

2단계 — 걷기 6컷(1단계 그림 + 견본 판):
```
Image 1 is the CHARACTER (side view). Image 2 is a MOTION REFERENCE only.
Make a 3x2 sprite sheet (6 frames, left to right, top to bottom) of the character from Image 1 walking, copying ONLY the leg positions of each frame in Image 2 (which leg is forward, which paw is lifted).
Every frame must look like Image 1 with only the legs moved: same head size (about half the total height), same big eyes, same short stubby legs, same short round body, same tail shape and height, same colors, same outline weight. Overlay each frame on Image 1 and only the legs should differ.
Do NOT copy from Image 2: its body length, leg length, head size, tail, colors, or background. Image 2 is a different, taller dog.
Short legs take short steps: keep the steps small so the paws stay under the body.
All 6 frames face RIGHT, same scale, head at the same height in every frame (only a tiny bob), whole body inside its cell with margin.
Solid flat green background (#00FF00), no shadow, no ground line, no text, no sparkles. Each dog about 600 px wide.
```

### 걷기 범용 — 체형 묶음 다섯 (12/11)

셸티를 치비용 2단계 문장(short stubby legs · head half)으로 받았더니 다리가 짧아짐 → 체형 문장을 묶음별로 갈아 끼운다.
1번 그림 = 그 견종 옆으로 선 한 장(판에서 잘라 한 칸만), 2번 그림 = 같은 묶음에서 이미 잘 나온 걷기 판.

| 묶음 | 견종 | 2번 그림(동작 견본) |
|---|---|---|
| A 치비 작은 개 | 치와와·포메·스피츠·미니핀·프렌치불독·시바·진돗개·비글·허스키·슈나우저·코카·푸들·요크셔·골든(앱 그림이 강아지 비율) | `icons/soft/beagle/walk6` 또는 시바 판 |
| B 털이 다리를 덮는 개 | 말티즈·시츄·비숑·요크셔(장모) | A 판 |
| C 긴 몸 짧은 다리 | 닥스훈트·코기 | `icons/soft/dachs/walk6` |
| D 어른 비율 장모 | 셸티·보더콜리 | `icons/soft/sheltie/walk6` |
| E 다리 긴 마른 개 | 그레이하운드·베들링턴·휘핏 | `greyhound_walk6_src.webp` |

공통 틀 — `{BODY}`·`{STEP}` 두 줄만 묶음 것으로:
```
Image 1 is the CHARACTER (side view, standing). Image 2 is a MOTION REFERENCE only.
Make a 3x2 sprite sheet (6 frames, left to right, top to bottom) of the character from Image 1 walking, copying ONLY the leg positions of each frame in Image 2 (which leg is forward, which paw is lifted).
Every frame must look like Image 1 with only the legs moved. Keep Image 1's own proportions exactly: {BODY} Same tail shape and how it is carried, same colors and markings, same outline weight. Overlay each frame on Image 1 and only the legs should differ.
Do NOT copy from Image 2: its body, leg length, head size, tail, colors, or background. Image 2 is a different dog.
{STEP}
All 6 frames face RIGHT, same scale, head at the same height in every frame (only a tiny bob), whole body inside its cell with margin.
Solid flat green background (#00FF00), no shadow, no ground line, no text, no sparkles. Each dog about 600 px wide.
```

A 치비 작은 개
- BODY: `the head is about half of the total height, same big eyes, short legs (about a quarter of the total height), short round body.`
- STEP: `Short legs take short quick steps: the paws stay under the body.`

B 털이 다리를 덮는 개
- BODY: `the head is about half of the total height, same big eyes, the long fur hangs over the legs like a skirt so only the lower legs and paws show.`
- STEP: `Small steps: only the paws and lower legs move under the fur; the fur outline sways slightly but keeps its shape.`

C 긴 몸 짧은 다리
- BODY: `long low body (body length about twice the height at the shoulder), very short legs, the belly stays close to the ground, same head size.`
- STEP: `Very short steps: the paws barely leave the ground and stay under the body; the long back stays level, no bending.`

D 어른 비율 장모
- BODY: `same head size, same body length, same LEG LENGTH (legs about as long as the chest is deep — do not shorten them), same feathered fur on the legs, chest and tail.`
- STEP: `Natural walking stride for this leg length: the paws reach a little in front of the chest and behind the hips.`

E 다리 긴 마른 개
- BODY: `same small narrow head, deep chest, thin waist, gently arched back, long thin legs (longer than the chest is deep).`
- STEP: `Long easy stride: the legs swing well forward and back from the shoulder and hip, the back stays smooth, the thin tail hangs low.`
