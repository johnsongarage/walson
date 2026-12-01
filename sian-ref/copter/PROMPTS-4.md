# 꼬리콥터 3×3 프롬프트 — 4판 (2026-12-01, 프로펠러는 앱이 그림)

가르시아 "앱이 그리기로": 그림엔 4~8칸 꼬리를 엉덩이 위에 똑바로 세운 것까지만 — 프로펠러(날개 4개 번짐·그라데이션 원반)는 앱이 꼬리 끝에 얹어요. 원반·날개·고리·막대는 그리지 않게 했어요.
flow에서: ① 그 견종 기본 그림(흰 바탕 PNG) + 프롬프트 + 정사각형. 받으면 시안 미리보기 [받은 그림 넣어 보기] → 효과 [꼬리 4개 날개(앱)]로 확인.

원반·고리를 그려 버리면 같은 작업에:

```
Remove every propeller, disc, ring, blade and stick around the tail in cells 4 to 8. Keep only the dog's own tail pointing straight up from the rump. Keep everything else the same.
```


## 포메 `pom` — 말린 꼬리 · 선 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/pom.png` · 5962자

```
Use the dog in the FIRST attached image as the only character reference (breed: Pomeranian).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 푸들 `poodle` — 말린 꼬리 · 늘어진 귀 · 곱슬 · 작은 몸

저장 `sian-ref/copter/set/poodle.png` · 5969자

```
Use the dog in the FIRST attached image as the only character reference (breed: Toy Poodle).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its curly coat puffs out round like a little cloud. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 말티즈 `maltese` — 말린 꼬리 · 늘어진 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/maltese.png` · 5961자

```
Use the dog in the FIRST attached image as the only character reference (breed: Maltese).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 파란 니트 `knit` — 말린 꼬리 · 늘어진 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/knit.png` · 6004자

```
Use the dog in the FIRST attached image as the only character reference (breed: small white fluffy dog wearing a blue knit sweater).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 치와와 `chihuahua` — 긴 꼬리 · 선 귀 · 짧은 털 · 작은 몸

저장 `sian-ref/copter/set/chihuahua.png` · 5208자

```
Use the dog in the FIRST attached image as the only character reference (breed: Chihuahua).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 닥스훈트 `dachs` — 긴 꼬리 · 늘어진 귀 · 짧은 털 · 긴 몸

저장 `sian-ref/copter/set/dachs.png` · 5360자

```
Use the dog in the FIRST attached image as the only character reference (breed: Dachshund).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump. The fur is dark, so keep both eyes clearly visible with a small white highlight in every cell.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its cheeks and lips ripple in the wind. Its long body sags gently in the middle like a hammock, the short legs paddling fast. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 진돗개 `jindo` — 말린 꼬리 · 선 귀 · 짧은 털 · 큰 몸

저장 `sian-ref/copter/set/jindo.png` · 5231자

```
Use the dog in the FIRST attached image as the only character reference (breed: Korean Jindo).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 시바 `shiba` — 말린 꼬리 · 선 귀 · 짧은 털 · 큰 몸

저장 `sian-ref/copter/set/shiba.png` · 5228자

```
Use the dog in the FIRST attached image as the only character reference (breed: Shiba Inu).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 스피츠 `spitz` — 말린 꼬리 · 선 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/spitz.png` · 5966자

```
Use the dog in the FIRST attached image as the only character reference (breed: Japanese Spitz).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 코카스파니엘 `cocker` — 긴 꼬리 · 늘어진 귀 · 긴 털 · 큰 몸

저장 `sian-ref/copter/set/cocker.png` · 6129자

```
Use the dog in the FIRST attached image as the only character reference (breed: American Cocker Spaniel).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its long fur streams and flutters in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 장모 치와와 `chihuahua_long` — 말린 꼬리 · 선 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/chihuahua_long.png` · 5973자

```
Use the dog in the FIRST attached image as the only character reference (breed: Long-haired Chihuahua).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 비숑 `bichon` — 말린 꼬리 · 늘어진 귀 · 곱슬 · 작은 몸

저장 `sian-ref/copter/set/bichon.png` · 5971자

```
Use the dog in the FIRST attached image as the only character reference (breed: Bichon Frise).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its curly coat puffs out round like a little cloud. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 골든 리트리버 `golden` — 긴 꼬리 · 늘어진 귀 · 긴 털 · 큰 몸

저장 `sian-ref/copter/set/golden.png` · 6122자

```
Use the dog in the FIRST attached image as the only character reference (breed: Golden Retriever).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its long fur streams and flutters in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 슈나우저 `schnauzer` — 짧은 꼬리 · 선 귀 · 뻣뻣 · 작은 몸

저장 `sian-ref/copter/set/schnauzer.png` · 6270자

```
Use the dog in the FIRST attached image as the only character reference (breed: Miniature Schnauzer).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog's tail is very short - keep it exactly that short and never longer (if it is hidden in the reference, use this breed's tiny natural stub). Because it is so small, the whole rump wiggles and twists with it. There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its tiny stub tail, the rump twisting with it, sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its tiny stub tail, the rump twisting with it, is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its tiny stub tail, the rump twisting with it, swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its tiny stub tail points straight up from the rump, the rump twisting with it. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its wiry beard and eyebrows flutter in the wind. It is light and floats easily. The tiny tail works very hard - cheeks puffed, legs paddling extra fast. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 프렌치불독 `frenchie` — 짧은 꼬리 · 선 귀 · 짧은 털 · 작은 몸

저장 `sian-ref/copter/set/frenchie.png` · 5444자

```
Use the dog in the FIRST attached image as the only character reference (breed: French Bulldog).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog's tail is very short - keep it exactly that short and never longer (if it is hidden in the reference, use this breed's tiny natural stub). Because it is so small, the whole rump wiggles and twists with it. There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its tiny stub tail, the rump twisting with it, sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its tiny stub tail, the rump twisting with it, is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its tiny stub tail, the rump twisting with it, swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its tiny stub tail points straight up from the rump, the rump twisting with it. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is light and floats easily. The tiny tail works very hard - cheeks puffed, legs paddling extra fast. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 셔틀랜드 쉽독 `sheltie` — 긴 꼬리 · 선 귀 · 긴 털 · 큰 몸

저장 `sian-ref/copter/set/sheltie.png` · 6121자

```
Use the dog in the FIRST attached image as the only character reference (breed: Shetland Sheepdog).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 베들링턴 테리어 `bedlington` — 긴 꼬리 · 늘어진 귀 · 곱슬 · 큰 몸

저장 `sian-ref/copter/set/bedlington.png` · 6129자

```
Use the dog in the FIRST attached image as the only character reference (breed: Bedlington Terrier).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its curly coat puffs out round like a little cloud. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 말티푸 `maltipoo` — 말린 꼬리 · 늘어진 귀 · 곱슬 · 작은 몸

저장 `sian-ref/copter/set/maltipoo.png` · 5967자

```
Use the dog in the FIRST attached image as the only character reference (breed: Maltipoo).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its curly coat puffs out round like a little cloud. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 그레이하운드 `greyhound` — 긴 꼬리 · 늘어진 귀 · 짧은 털 · 큰 몸

저장 `sian-ref/copter/set/greyhound.png` · 5296자

```
Use the dog in the FIRST attached image as the only character reference (breed: Greyhound).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its cheeks and lips ripple in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 보더콜리 `bordercollie` — 긴 꼬리 · 선 귀 · 긴 털 · 큰 몸

저장 `sian-ref/copter/set/bordercollie.png` · 6212자

```
Use the dog in the FIRST attached image as the only character reference (breed: Border Collie).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump. The fur is dark, so keep both eyes clearly visible with a small white highlight in every cell.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is big and heavy, so it hangs a little lower under its tail with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 비글 `beagle` — 긴 꼬리 · 늘어진 귀 · 짧은 털 · 작은 몸

저장 `sian-ref/copter/set/beagle.png` · 5207자

```
Use the dog in the FIRST attached image as the only character reference (breed: Beagle).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its long tail points straight up from the rump like a furry mast, a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its cheeks and lips ripple in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 웰시코기 `corgi` — 짧은 꼬리 · 선 귀 · 짧은 털 · 긴 몸

저장 `sian-ref/copter/set/corgi.png` · 5505자

```
Use the dog in the FIRST attached image as the only character reference (breed: Pembroke Welsh Corgi).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog's tail is very short - keep it exactly that short and never longer (if it is hidden in the reference, use this breed's tiny natural stub). Because it is so small, the whole rump wiggles and twists with it. There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its tiny stub tail, the rump twisting with it, sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its tiny stub tail, the rump twisting with it, is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its tiny stub tail, the rump twisting with it, swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its tiny stub tail points straight up from the rump, the rump twisting with it. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. Its long body sags gently in the middle like a hammock, the short legs paddling fast. The tiny tail works very hard - cheeks puffed, legs paddling extra fast. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 요크셔테리어 `yorkie` — 짧은 꼬리 · 선 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/yorkie.png` · 6266자

```
Use the dog in the FIRST attached image as the only character reference (breed: Yorkshire Terrier).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog's tail is very short - keep it exactly that short and never longer (if it is hidden in the reference, use this breed's tiny natural stub). Because it is so small, the whole rump wiggles and twists with it. There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its tiny stub tail, the rump twisting with it, sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its tiny stub tail, the rump twisting with it, is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its tiny stub tail, the rump twisting with it, swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its tiny stub tail points straight up from the rump, the rump twisting with it. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is light and floats easily. The tiny tail works very hard - cheeks puffed, legs paddling extra fast. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 시츄 `shihtzu` — 말린 꼬리 · 늘어진 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/set/shihtzu.png` · 5962자

```
Use the dog in the FIRST attached image as the only character reference (breed: Shih Tzu).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its floppy ears flap up and out like little wings. Its long fur streams and flutters in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its floppy ears flap up and out like little wings.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 미니핀 `minpin` — 말린 꼬리 · 선 귀 · 짧은 털 · 작은 몸

저장 `sian-ref/copter/set/minpin.png` · 5246자

```
Use the dog in the FIRST attached image as the only character reference (breed: Miniature Pinscher).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL: This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 the tail points STRAIGHT UP from the top of the rump and spins so fast that it lifts the dog - draw just the dog's own tail standing straight up, its tip a little twisted. Do NOT draw any propeller, rotor, disc, fan, blades, stick, ring or blur - the spinning propeller is added on top of the tail tip later. No second tail lying on the back or hanging behind the rump. The fur is dark, so keep both eyes clearly visible with a small white highlight in every cell.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the tail points straight up from the rump, nothing drawn around it):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump, its fluffy tail points straight up from the rump, uncurled and a little twisted at the tip. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail pointing straight up from the rump. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, lifted by its spinning tail that points straight up from the rump at the left end of the body. The body hangs below it, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is light and floats easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8: the tail still points straight up, nothing drawn around it):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward). A blissful face with happy closed eyes.
Cell 8 - FLAILING: still lifted by the tail pointing straight up, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail is at the left end; in cells 4 to 8 the one tail points straight up from the rump with no propeller, disc, ring or stick drawn; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```
