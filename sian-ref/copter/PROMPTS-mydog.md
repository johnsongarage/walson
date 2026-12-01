# 우리 개 꼬리콥터 — 사진 → 2D 캐릭터 → 9컷 프롬프트 (2026-12-01)

가르시아 "색만 입혀도 튄다 — 닮음은 프롬프트로" → "공장에 돌리지 말고 실제로 돌아가는 프롬프트를 쓰면 돼, 개헬리콥터를 시작부터 끝까지 내가 수동으로 해 볼게".
견종판(PROMPTS-4.md 포메)과 같은 틀 — 견종 이름·견종 꼬리·귀 설명을 빼고 "참고 그림의 그 개"로 바꾼 것. 프로펠러는 그대로 앱이 그린다(그림엔 꼬리만 세움).

## 순서(수동) — 사진 → 2D 캐릭터(중간) → 꼬리콥터

12/01 밤 가르시아 "랜덤으로 고른 실제 강아지를 2D 캐릭터로 먼저 만들고, 그걸로 개짤을 만들기 쉽게 중간 과정을": 사진에서 바로 9컷을 그리면 생김새 잡기와 동작 그리기를 한 번에 해야 해서 칸마다 흔들린다 →
① 사진 → **캐릭터 기준 그림** 한 장(옆모습 서기 + 앉은 정면, 같은 개 둘) — 여기서 "우리 애 맞다"를 먼저 맞춘다. 맞을 때까지 이 단계만 다시.
② 그 기준 그림 → 꼬리콥터 9컷(아래 "② 꼬리콥터" 프롬프트). 옆모습이 이미 있어서 9컷(전부 옆모습)이 덜 흔들린다. 다른 동작 시트를 만들 때도 같은 기준 그림을 쓴다.

1. 그림 AI(Gemini 등)에 우리 개 사진 한 장 + "① 캐릭터 기준 그림" 프롬프트 + 가로 3:2.
2. 닮았는지 보고(얼굴·귀·무늬·털 길이·꼬리), 아니면 같은 대화에서 "고치기"의 덜 닮았을 때 한 줄.
3. 새 대화에 ①에서 받은 그림 한 장 + "② 꼬리콥터" 프롬프트 + 정사각형(1:1).
4. 받은 그림을 `tail-copter-sian.html` → [받은 그림 넣어 보기]에 넣으면 9컷으로 잘라 돌려 봐요. 효과 [꼬리 4개 날개(앱)]로 프로펠러까지.
5. 원반·고리를 그려 버리면 같은 대화에서 아래 "고치기" 한 줄.

## ① 캐릭터 기준 그림 — 사진 → 2D 캐릭터

사진 고르는 법: 개 한 마리 · 전신(다리·꼬리까지) · 얼굴이 또렷 · 털색이 실제와 비슷하게 찍힌 것(어둡거나 노란 조명 X). 옆모습이 보이면 더 좋아요.

```
The FIRST attached image is a real PHOTO of one specific pet dog. Turn THIS dog into a pixel-art game character. Its owner must instantly recognize their own dog, so looking exactly like THIS dog matters more than anything else: keep the face shape, eye shape and color, nose, muzzle length, ear shape and position, head fur, body build, leg length, coat length, coat texture (curly, fluffy, long, wiry or smooth), coat colors, every marking and the tail shape exactly like the photo.
From the photo take only the dog: ignore the background, people, other animals, furniture and toys. Use the dog's true coat colors, not the color cast of the room light, the camera flash or the shadows. If part of the dog is hidden or cut off in the photo, complete it so it fits the rest of this dog (same coat, same colors) without inventing new markings.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered. Keep any clothes the dog wears.
Draw a character reference sheet of THIS ONE DOG, two views side by side, the same dog at the same size and the same pixel scale:
LEFT - SIDE VIEW: standing on all four legs in a full side view facing RIGHT (nose toward the right edge, rump and tail toward the left), all four legs and the whole tail clearly visible, the tail in its natural relaxed position, the head in profile turned only slightly toward the viewer.
RIGHT - FRONT VIEW: sitting, full body, facing the viewer straight on - the face is a true front view, symmetrical: both eyes the same size, the nose in the exact middle, both ears seen from the front, looking straight out of the picture with a gentle happy look. The chest and both front legs face the viewer too.
The markings sit on the same body parts in both views (face, chest, legs, back, tail), and the coat length and volume are the same in both views.
Style: cute pixel art with chunky visible pixels and a dark outline, like a cozy indie game character.
Each dog has a generous empty margin; the two dogs do not touch each other or the edges.
No text, no labels, no arrows, no grid lines, no frames, no ground, no shadows, no props, no effects.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is landscape 3:2.
```

## ② 꼬리콥터 — 캐릭터 기준 그림 → 9컷

참고 그림 = ①에서 받은 기준 그림(또는 [아지트]에서 만든 우리 개 캐릭터 그림).

```
Use the dog in the FIRST attached image as the only character reference (if it shows the same dog twice - a side view and a sitting view - use the side view for the body, legs and tail and both views for the face and markings). It is one specific real pet, so looking exactly like THIS dog matters more than anything else: same face shape, eye shape and color, nose, muzzle length, ear shape and position, head fur, body build, leg length, coat length, coat colors and every marking, in every cell.
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right. If the reference shows the dog from the front, work out its side view from it without changing the dog: the markings stay on the same body parts (chest, legs, face, back) where the reference shows them.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog, and a smooth short-haired dog never turns fluffy.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: keep the dog's own tail exactly like the reference - its length, thickness, fur, curl and color. There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted (a short or docked tail is a short stub pointing up). Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its tail points straight up from the rump, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. The wind blows its ears back (upright ears fold back flat, floppy ears flap up and back). Long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". The wind blows its ears back.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: it is clearly the same dog as the reference (face, ears, markings, coat length); the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## (다른 길) 실제 사진에서 바로 9컷 — ①을 건너뛸 때

참고 그림 = 우리 개 **실제 사진** 한 장. 위 프롬프트와 같은 틀에 "사진에서 개만 가져오기"(배경·사람·조명 색 빼기, 가려진 곳은 지어내지 말고 이어 그리기)만 더했어요.
사진 고르는 법: 개 한 마리 · 전신(다리·꼬리까지) · 얼굴이 또렷 · 털색이 실제와 비슷하게 찍힌 것(어둡거나 노란 조명 X). 옆모습이 보이면 더 좋아요.

```
The FIRST attached image is a real PHOTO of one specific pet dog. Turn THIS dog into a pixel-art game character and use it as the only character reference. Its owner must instantly recognize their own dog, so looking exactly like THIS dog matters more than anything else: same face shape, eye shape and color, nose, muzzle length, ear shape and position, head fur, body build, leg length, coat length, coat colors and every marking, in every cell.
From the photo take only the dog: ignore the background, people, other animals, furniture and toys. Use the dog's true coat colors, not the color cast of the room light, the camera flash or the shadows. If part of the dog is hidden or cut off in the photo, complete it so it fits the rest of this dog (same coat, same colors) without inventing new markings.
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right. If the photo shows the dog from the front, work out its side view from it without changing the dog: the markings stay on the same body parts (chest, legs, face, back) where the reference shows them.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog, and a smooth short-haired dog never turns fluffy.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: keep the dog's own tail exactly like the reference - its length, thickness, fur, curl and color. There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted (a short or docked tail is a short stub pointing up). Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its tail points straight up from the rump, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. The wind blows its ears back (upright ears fold back flat, floppy ears flap up and back). Long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". The wind blows its ears back.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: it is clearly the same dog as the one in the photo (face, ears, markings, coat length); the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 고치기(같은 대화에서)

① 기준 그림에서 앉은 쪽 얼굴이 옆으로 돌아가 있을 때(12/01 첫 시험 — 치와와가 3/4 얼굴로 나옴):

```
Redraw only the RIGHT dog: make its face a true front view, looking straight at the viewer - symmetrical, both eyes the same size, the nose in the exact middle, both ears seen from the front. Keep the left dog, the markings, the colors, the pixel style and the green background exactly the same.
```

원반·고리를 그렸을 때:

```
Remove every propeller, disc, ring, blade and stick around the tail in cells 4 to 8. Keep only the dog's own tail pointing straight up from the rump. Keep everything else the same.
```

덜 닮았을 때(어느 부분인지 바꿔 넣기 — 예: ears, markings on the face, coat length):

```
Make every cell look more like the dog in the first image: fix the ears and the face markings to match it exactly. Keep the poses, the pixel style and the green background the same.
```
