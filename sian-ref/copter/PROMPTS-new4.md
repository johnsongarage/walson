# 꼬리콥터 — 새 기본 그림 네 마리 (틀 2.7판, 2026-12-01)

flow에 넣는 것: ① **새 기본 그림**(icons/dot-dogs/견종.webp — 12/1에 바꾼 그림, 시안 [① 강아지 그림 받기]로 흰 바탕 PNG) 한 장 + 프롬프트 + 정사각형.
흰 치와와는 이 파일의 "치와와"(짧은 털) 칸을 써요. 진돗개는 새 그림에 말린 꼬리가 보여요.

네 마리 모두 말린·깃털 꼬리라 꼬리가 둘(원래 꼬리 + 기둥)로 나오기 쉬워요. 4~8칸 꼬리 개수부터 보고, 둘이면 같은 작업에 한 줄:

```
In cells 4 to 8 the normal curled tail is still there next to the rotor mast, so the dog has two tails. Remove the curled tail: the tail itself uncurls and straightens into the one short mast that holds the rotor - only one tail. Keep everything else the same.
```

원반이 작으면:

```
The rotor is too small. Redraw cells 4 to 8 with a much bigger rotor - its left edge sticks out past the rump and its right edge reaches past the top of the head, centered on the tip of the tail. Keep everything else the same.
```

## 포메 `pom` — 말린 꼬리 · 선 귀 · 긴 털 · 작은 몸

저장 `sian-ref/copter/c_pom.png` · 7219자

```
Use the dog in the FIRST attached image as the only character reference (breed: Pomeranian).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Side views (standing, crouching, jumping, flying, lying) are exactly as furry as the reference, with the same coat length and volume and the same head fur and ear hair; a fluffy, long or curly dog never turns into a smooth, slim, short-haired dog.
Draw the fur with the outline and the shading, not only the color: on a fluffy, long or curly coat the dark outline is never one smooth line - it breaks into small tufts, curls or hanging strands all around the head, ears, chest, back, belly, legs and tail, and little clusters of lighter and darker shades inside the coat show the locks. A long coat hangs from the back, chest and belly in a fringe over the top of the legs; a fluffy short cut stays round and puffy all over. On a white or cream coat keep those shades very light so the dog still reads as white.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL IS THE PROPELLER. This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 that tail stands up from the rump and turns into the rotor - its normal shape is gone there, never a normal tail plus a propeller. The mast IS the tail: thick and furry in the tail's own fur color, never a thin gray or metal stick, and no second tail next to it. The CENTER of the rotor sits exactly on the tip of that mast, touching it, right above the rump - the rotor never floats free, its middle is never above the head, the neck or the shoulders, and it is BIG - the widest thing in the cell: its left edge sticks out past the rump and its right edge reaches past the top of the head, so it spans the whole dog from end to end like a real helicopter rotor. A small plate-sized disc is wrong. Every one of cells 4 to 8 shows this rotor - never a plain raised tail without it. No propeller, blades, stick, pole or cap on the head, neck, shoulders or the middle of the back - the head and back look normal. No metal, wood or toy parts: the rotor is solid fur in the tail's own color with no see-through gaps and never any green inside it - show the spin with lighter and darker stripes inside the rotor disc only (the tail itself keeps its own plain fur, never banded), no transparency, blur or glow.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the mast holding the rotor is the ONLY tail - nothing hangs, curls or sticks out behind the rump):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump. The tail spins so fast it has become the rotor: the fluffy tail stands straight up from the rump as one thick, short, furry mast, and its fluffy tip has spread into a round, pleated fan of fur spinning flat above the rump like a helicopter rotor - seen from the side as a wide flat oval. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail-rotor on the rump at the left end. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, held up by the tail-rotor on the rump at the left end of the body. The body hangs below the rotor, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its long fur streams and flutters in the wind. It is light and rides the rotor easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8 still have only the one tail-mast with the rotor, no other tail):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward) and the stripes of the rotor have turned. A blissful face with happy closed eyes.
Cell 8 - FLAILING: still hanging from the tail-rotor, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail or tail-rotor is at the left end; the rotor grows only from the rump; count the tails in cells 4 to 8 - exactly ONE, the mast under the rotor; the rotor looks like a soft spinning blur of fur, not a wooden or plastic plate, and it spans the whole dog from past the rump to past the head; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 치와와 `chihuahua` — 긴 꼬리 · 선 귀 · 짧은 털 · 작은 몸

저장 `sian-ref/copter/c_chihuahua.png` · 6390자

```
Use the dog in the FIRST attached image as the only character reference (breed: Chihuahua).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL IS THE PROPELLER. This dog has a long tail (keep its length, thickness and fur from the reference; if it is hidden there, use this breed's natural long tail). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 that tail stands up from the rump and turns into the rotor - its normal shape is gone there, never a normal tail plus a propeller. The mast IS the tail: thick and furry in the tail's own fur color, never a thin gray or metal stick, and no second tail next to it. The CENTER of the rotor sits exactly on the tip of that mast, touching it, right above the rump - the rotor never floats free, its middle is never above the head, the neck or the shoulders, and it is BIG - the widest thing in the cell: its left edge sticks out past the rump and its right edge reaches past the top of the head, so it spans the whole dog from end to end like a real helicopter rotor. A small plate-sized disc is wrong. Every one of cells 4 to 8 shows this rotor - never a plain raised tail without it. No propeller, blades, stick, pole or cap on the head, neck, shoulders or the middle of the back - the head and back look normal. No metal, wood or toy parts: the rotor is solid fur in the tail's own color with no see-through gaps and never any green inside it - show the spin with lighter and darker stripes inside the rotor disc only (the tail itself keeps its own plain fur, never banded), no transparency, blur or glow.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its long tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its long tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its long tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the mast holding the rotor is the ONLY tail - nothing hangs, curls or sticks out behind the rump):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump. The tail spins so fast it has become the rotor: the long tail stands up from the rump and splits into two long fur blades spinning flat above the rump like helicopter blades - seen from the side as a wide thin oval. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail-rotor on the rump at the left end. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, held up by the tail-rotor on the rump at the left end of the body. The body hangs below the rotor, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is light and rides the rotor easily. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8 still have only the one tail-mast with the rotor, no other tail):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward) and the stripes of the rotor have turned. A blissful face with happy closed eyes.
Cell 8 - FLAILING: still hanging from the tail-rotor, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail or tail-rotor is at the left end; the rotor grows only from the rump; count the tails in cells 4 to 8 - exactly ONE, the mast under the rotor; the rotor looks like a soft spinning blur of fur, not a wooden or plastic plate, and it spans the whole dog from past the rump to past the head; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 진돗개 `jindo` — 말린 꼬리 · 선 귀 · 짧은 털 · 큰 몸

저장 `sian-ref/copter/c_jindo.png` · 6480자

```
Use the dog in the FIRST attached image as the only character reference (breed: Korean Jindo).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL IS THE PROPELLER. This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 that tail stands up from the rump and turns into the rotor - its normal shape is gone there, never a normal tail plus a propeller. The mast IS the tail: thick and furry in the tail's own fur color, never a thin gray or metal stick, and no second tail next to it. The CENTER of the rotor sits exactly on the tip of that mast, touching it, right above the rump - the rotor never floats free, its middle is never above the head, the neck or the shoulders, and it is BIG - the widest thing in the cell: its left edge sticks out past the rump and its right edge reaches past the top of the head, so it spans the whole dog from end to end like a real helicopter rotor. A small plate-sized disc is wrong. Every one of cells 4 to 8 shows this rotor - never a plain raised tail without it. No propeller, blades, stick, pole or cap on the head, neck, shoulders or the middle of the back - the head and back look normal. No metal, wood or toy parts: the rotor is solid fur in the tail's own color with no see-through gaps and never any green inside it - show the spin with lighter and darker stripes inside the rotor disc only (the tail itself keeps its own plain fur, never banded), no transparency, blur or glow.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the mast holding the rotor is the ONLY tail - nothing hangs, curls or sticks out behind the rump):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump. The tail spins so fast it has become the rotor: the fluffy tail stands straight up from the rump as one thick, short, furry mast, and its fluffy tip has spread into a round, pleated fan of fur spinning flat above the rump like a helicopter rotor - seen from the side as a wide flat oval. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail-rotor on the rump at the left end. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, held up by the tail-rotor on the rump at the left end of the body. The body hangs below the rotor, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is big and heavy, so it hangs a little lower under the rotor with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8 still have only the one tail-mast with the rotor, no other tail):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward) and the stripes of the rotor have turned. A blissful face with happy closed eyes.
Cell 8 - FLAILING: still hanging from the tail-rotor, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail or tail-rotor is at the left end; the rotor grows only from the rump; count the tails in cells 4 to 8 - exactly ONE, the mast under the rotor; the rotor looks like a soft spinning blur of fur, not a wooden or plastic plate, and it spans the whole dog from past the rump to past the head; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```

## 시바 `shiba` — 말린 꼬리 · 선 귀 · 짧은 털 · 큰 몸

저장 `sian-ref/copter/c_shiba.png` · 6477자

```
Use the dog in the FIRST attached image as the only character reference (breed: Shiba Inu).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells - one short comic action, the "tail-copter", read left to right and top to bottom.
DIRECTION: in all nine cells the body is in side view facing RIGHT - nose toward the right edge of the cell, rump and tail toward the left edge. Never mirror a cell and never show the body from the front. The head may turn a little toward the viewer (three-quarter view) so the face reads, but the body always stays in side view facing right.
Keep the face, eyes, coat colors, markings, ear shape, coat texture and any clothing exactly like the reference in every cell. Legs are as furry as in the reference, with real paws.
Never draw a leash, lead or harness (a small collar is fine); if the reference has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body. The dog is the same size in every cell.
THE TAIL IS THE PROPELLER. This dog has a fluffy tail (keep its fur and color from the reference). There is only ONE tail, on the rump at the LEFT end of the body. In cells 4 to 8 that tail stands up from the rump and turns into the rotor - its normal shape is gone there, never a normal tail plus a propeller. The mast IS the tail: thick and furry in the tail's own fur color, never a thin gray or metal stick, and no second tail next to it. The CENTER of the rotor sits exactly on the tip of that mast, touching it, right above the rump - the rotor never floats free, its middle is never above the head, the neck or the shoulders, and it is BIG - the widest thing in the cell: its left edge sticks out past the rump and its right edge reaches past the top of the head, so it spans the whole dog from end to end like a real helicopter rotor. A small plate-sized disc is wrong. Every one of cells 4 to 8 shows this rotor - never a plain raised tail without it. No propeller, blades, stick, pole or cap on the head, neck, shoulders or the middle of the back - the head and back look normal. No metal, wood or toy parts: the rotor is solid fur in the tail's own color with no see-through gaps and never any green inside it - show the spin with lighter and darker stripes inside the rotor disc only (the tail itself keeps its own plain fur, never banded), no transparency, blur or glow.
Every cell has its own facial expression - the faces carry the joke.
Row 1 - THE TAIL STARTS TO GO AROUND: standing on all four legs on the ground, facing right. Body, legs, head and size stay identical in these three cells - only the tail and the face change. Cells 1 and 2 alternate as a wag; played 1, 2, 3, 1, 2, 3 faster and faster, the tail goes around in a full circle.
Cell 1 - WAG: its fluffy tail sticks out straight back and a little up, toward the upper left. A big happy smile with the tongue out.
Cell 2 - SPIN: its fluffy tail is flipped forward so it lies along the top of the back, its tip pointing toward the head (upper right). Wide shining eyes with big highlights (no stars or sparkles drawn), ears perked, mouth open.
Cell 3 - SPIN: its fluffy tail swings straight down behind the back legs. Eyes squeezed shut with joy, a wide grin.
Row 2 - TAKE-OFF (cells 4 to 8: the mast holding the rotor is the ONLY tail - nothing hangs, curls or sticks out behind the rump):
Cell 4 - WIND-UP: crouched low on bent legs, facing right, ready to jump. The tail spins so fast it has become the rotor: the fluffy tail stands straight up from the rump as one thick, short, furry mast, and its fluffy tip has spread into a round, pleated fan of fur spinning flat above the rump like a helicopter rotor - seen from the side as a wide flat oval. A determined face: eyebrows down, a tight happy grin.
Cell 5 - JUMP: leaping up off the ground, facing right, the body stretched diagonally with the nose up and the legs stretched down, the tail-rotor on the rump at the left end. Mouth wide open in a joyful "wheee!". Empty space under its paws.
Cell 6 - FLYING: in the air, held up by the tail-rotor on the rump at the left end of the body. The body hangs below the rotor, sloping down to the right: rump high, head lower, nose to the right. The front legs paddle like swimming (near front paw reaching forward, far front paw back), the back legs dangle. Its upright ears are blown back flat by the wind. Its cheeks and lips ripple in the wind. It is big and heavy, so it hangs a little lower under the rotor with its long legs dangling - working hard but happy. A huge open-mouth grin.
Row 3 - IN THE AIR, THEN LANDING (cells 7 and 8 still have only the one tail-mast with the rotor, no other tail):
Cell 7 - FLYING, OTHER STROKE: the same as cell 6, still facing right, but the paddling front paws are swapped (near paw back, far paw forward) and the stripes of the rotor have turned. A blissful face with happy closed eyes.
Cell 8 - FLAILING: still hanging from the tail-rotor, facing right, the body tipped further nose-down, all four legs splayed out and kicking. A shocked face: eyes wide open with white around tiny pupils, mouth open in a "whoa!". Its upright ears are blown back flat by the wind.
Cell 9 - LANDED: a belly flop on the ground, facing right - lying flat on its belly with all four legs spread out to the sides, the tail back to its normal shape and resting (no rotor). A proud happy face, tongue out.
Cells 1 to 4 and 9 stand or lie on one ground line; cells 5 to 8 float higher in their cells.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground, no shadows, no clouds, stars, sparkles or props, and no motion lines, speed lines, dust or sweat drops - only the dog.
Before finishing, check every cell: the nose points right and the tail or tail-rotor is at the left end; the rotor grows only from the rump; count the tails in cells 4 to 8 - exactly ONE, the mast under the rotor; the rotor looks like a soft spinning blur of fur, not a wooden or plastic plate, and it spans the whole dog from past the rump to past the head; the coat has the same length, volume and texture as the reference, and a fluffy, long or curly coat keeps its tufted outline in the side views too. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
The whole image is square (1:1).
```
