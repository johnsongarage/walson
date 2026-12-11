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
