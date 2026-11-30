# 견종별 포즈 3×3 — 제미나이 프롬프트 (2026-11-30)

`node _dev/dog-pose-prompts.mjs`로 만든 파일이에요. 프롬프트는 그림 서버(`supabase/functions/dog-sheet/index.ts` 3×3)와 같은 글이고,
웹에서 그릴 때만 맨 끝에 정사각형 한 줄을 더했어요. 서버 글을 고치면 이 파일도 다시 만들어요. 페이지로 보기: `dog-pose-prompt-sian.html`(시안 모음).

## 쓰는 법

1. 제미나이 **새 대화**를 열어요(한 대화에 한 마리 — 앞 강아지가 섞이지 않게).
2. 그림 두 장을 **이 순서로** 올려요: ① 그 견종 그림(칸마다 적힌 `icons/dot-dogs/….webp`) ② 자세 안내 `sian-ref/dog-sheet/pose-guide-3x3.png`.
3. 그 견종 칸의 프롬프트를 통째로 붙여 넣어요.
4. 받은 그림은 칸에 적힌 이름(`sian-ref/dog-sheet/h_3x3_영어이름.png`)으로 저장해요. h는 이번 라운드 글자예요.

## 받으면 볼 것

- 아홉 칸 순서: 1줄 앉기 · 갸웃 · 자기 / 2줄 걷기 A(다리 벌림) · 걷기 중간(다리 모음) · 똥 자세 / 3줄 웃기 · 으르렁 · 배 보이기(머리는 똑바로).
- 걷기 A와 중간의 다리가 확실히 다른지. (뒷다리를 바꾸는 걷기 B는 제미나이가 못 그려서 안 써요.)
- 먼 쪽 다리가 회색·검정이 아니라 같은 털색인지.
- 바탕이 초록 단색이고 칸 선·글자·목줄이 없는지.
- 오른쪽 아래 ✦ 같은 표시가 찍히면 넣을 때 지워요.

## 고쳐 달라기 (같은 대화에 한 줄)

- 먼 다리가 회색: `The far-side legs came out gray. Redraw the same sheet with all four legs in the dog's own fur color - the far-side legs are only a slightly deeper shade of it.`
- 걷기 두 장이 같음: `Row 2, cell 1 and cell 2 look the same. Redraw them like the second attached guide: cell 1 legs wide open with the front legs crossing like an X, cell 2 legs gathered straight under the body. Keep everything else the same.`
- 칸 선·글자: `Remove all grid lines, borders and text. Keep the nine dogs exactly as they are on one flat #00FF00 background.`
- 바탕: `Make the whole background one flat pure #00FF00 green with no gradient or texture. Keep the dogs exactly the same.`
- 목줄·하네스: `Remove the leash and harness and fill in the fur they covered. Keep everything else the same.`
- 다른 개 같음: `This does not look like the dog in the first attached image. Redraw all nine cells keeping its face, coat colors, markings, ears and tail exactly like the reference.`
- 눈(검은 털): `The fur is dark, so draw the eye area with a slightly lighter ring and a clear white highlight so the eyes stay visible in every cell.`

## 다시 그릴 7마리 — 예전 짜임(라운드 c)까지만

### 포메 `pom`

첨부 ① `icons/dot-dogs/pom.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_pom.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Pomeranian).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 말티즈 `maltese`

첨부 ① `icons/dot-dogs/maltese.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_maltese.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Maltese).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 진돗개 `jindo`

첨부 ① `icons/dot-dogs/jindo.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_jindo.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Korean Jindo).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 비숑 `bichon`

첨부 ① `icons/dot-dogs/bichon.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_bichon.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Bichon Frise).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 골든 리트리버 `golden`

첨부 ① `icons/dot-dogs/golden.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_golden.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Golden Retriever).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 말티푸 `maltipoo`

첨부 ① `icons/dot-dogs/maltipoo.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_maltipoo.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Maltipoo).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 시츄 `shihtzu`

첨부 ① `icons/dot-dogs/shihtzu.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_shihtzu.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Shih Tzu).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

## 처음 그릴 17마리

### 파란 니트 `knit`

첨부 ① `icons/dot-dogs/knit.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_knit.png`  
참고 그림이 위아래가 뒤집힌(거꾸로 누운) 모습이라 옆모습을 잘 못 그리면, 그림을 위아래로 돌려서 다시 올려 보기.

```
Use the dog in the FIRST attached image as the only character reference (breed: small white fluffy dog wearing a blue knit sweater).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 치와와 `chihuahua`

첨부 ① `icons/dot-dogs/chihuahua.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_chihuahua.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Chihuahua).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 닥스훈트 `dachs`

첨부 ① `icons/dot-dogs/dachs.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_dachs.png`  
털이 검정이라 눈이 묻히면 고쳐 달라기 "눈"을 한 줄 더.

```
Use the dog in the FIRST attached image as the only character reference (breed: Dachshund).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 시바 `shiba`

첨부 ① `icons/dot-dogs/shiba.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_shiba.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Shiba Inu).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 스피츠 `spitz`

첨부 ① `icons/dot-dogs/spitz.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_spitz.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Japanese Spitz).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 코카스파니엘 `cocker`

첨부 ① `icons/dot-dogs/cocker.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_cocker.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: American Cocker Spaniel).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 장모 치와와 `chihuahua_long`

첨부 ① `icons/dot-dogs/chihuahua_long.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_chihuahua_long.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Long-haired Chihuahua).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 슈나우저 `schnauzer`

첨부 ① `icons/dot-dogs/schnauzer.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_schnauzer.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Miniature Schnauzer).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 프렌치불독 `frenchie`

첨부 ① `icons/dot-dogs/frenchie.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_frenchie.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: French Bulldog).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 셔틀랜드 쉽독 `sheltie`

첨부 ① `icons/dot-dogs/sheltie.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_sheltie.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Shetland Sheepdog).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 베들링턴 테리어 `bedlington`

첨부 ① `icons/dot-dogs/bedlington.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_bedlington.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Bedlington Terrier).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 그레이하운드 `greyhound`

첨부 ① `icons/dot-dogs/greyhound.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_greyhound.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Greyhound).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 보더콜리 `bordercollie`

첨부 ① `icons/dot-dogs/bordercollie.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_bordercollie.png`  
털이 검정이라 눈이 묻히면 고쳐 달라기 "눈"을 한 줄 더.

```
Use the dog in the FIRST attached image as the only character reference (breed: Border Collie).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 비글 `beagle`

첨부 ① `icons/dot-dogs/beagle.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_beagle.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Beagle).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 웰시코기 `corgi`

첨부 ① `icons/dot-dogs/corgi.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_corgi.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Pembroke Welsh Corgi).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 요크셔테리어 `yorkie`

첨부 ① `icons/dot-dogs/yorkie.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_yorkie.png`

```
Use the dog in the FIRST attached image as the only character reference (breed: Yorkshire Terrier).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the LEFT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

### 미니핀 `minpin`

첨부 ① `icons/dot-dogs/minpin.webp` ② `sian-ref/dog-sheet/pose-guide-3x3.png` · 저장 `sian-ref/dog-sheet/h_3x3_minpin.png`  
털이 검정이라 눈이 묻히면 고쳐 달라기 "눈"을 한 줄 더.

```
Use the dog in the FIRST attached image as the only character reference (breed: Miniature Pinscher).
Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells.
Keep the breed, coat colors, markings, ear shape, tail and any clothing exactly the same in every cell.
Keep the coat texture (curly, fluffy, long, wiry or smooth) on the whole body in every cell, legs included - legs are as furry as in the reference, with real paws.
Keep the tail shape of the reference dog in every cell (curled, plumed, fluffy, short...). Never draw a straight stick tail.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered.
Style: cute pixel art with chunky visible pixels and a dark outline, full body, side view facing right unless noted.
Every cell: one dog only, centered, the same size, feet on the same ground line, generous empty margin, nothing touching the cell edges.
No grid lines, no text, no numbers, no frames, no ground shadow, no props, no motion lines or effect marks.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Row 1, cell 1: sitting, facing right, with a gentle slight smile (mouth softly curved, closed or only a little open).
Row 1, cell 2: sitting, head clearly tilted about 30 degrees so the top of the head leans toward the RIGHT side of the picture (the tilt must be obvious, clearly different from cell 1), curious face, looking at the viewer.
Row 1, cell 3: sleeping, lying curled up, eyes closed.
The SECOND attached image is only a POSE GUIDE for row 2: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat.
The guide is a stick figure: thick black lines are the near-side legs, thin light gray lines are the far-side legs, small circles are the joints. Put the dog's legs where those lines are.
The lines only show positions. Draw real furry legs of this dog over them - never copy the lines, circles, colors or the outline body of the guide, and the guide has no tail on purpose.
Row 2, cell 1 - WALK FRAME A, legs open: the near front leg reaches forward in front of the chest and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly. The front legs cross like an X and the back legs cross like an X.
Row 2, cell 2 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body on the ground; the far front leg and the near back leg are lifted, bent and passing forward under the body.
Frames A and middle alternate as the walk: head, face, ears, tail, body, size and position in the cell stay identical between them; only the legs change.
In every walk frame the face is happy: mouth open in a smile, tongue slightly out.
All four legs have the dog's own fur color. The far-side legs are only a slightly deeper shade of that same fur color - never gray or black unless the dog's fur really is. For a white or cream dog the far-side legs are a very light cream. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Row 2, cell 3: the squatting posture a dog uses to go potty, side view facing right, like the third stick figure: back rounded and hunched, rear end low close to the ground, back legs bent and tucked forward under the body, front legs straight, tail raised, calm focused face looking ahead. Do not draw any poop or anything on the ground.
Row 3, cell 1: happy, standing, big smile with mouth open, tongue out, tail up.
Row 3, cell 2: a playful little growl, standing: nose slightly wrinkled, lips lifted to show a few tiny teeth, ears forward, tail still up and wagging. Eyes stay soft and happy. Cute and teasing like play time, never grumpy, scary or aggressive.
Row 3, cell 3: belly-show half roll: lying on its side on the ground line with the body rolled slightly back so the belly shows, front paws loosely bent up in the air, back legs relaxed, tail on the ground. The head stays UPRIGHT (not upside down), lifted a little and turned to look at the viewer with a happy face - two eyes, nose and mouth clearly readable. Show the belly in a lighter shade of the coat.
The whole image is square (1:1).
```

## 끝난 것

- 푸들 `poodle` — g_3x3_poodle.webp(11/28 웹 — 오른쪽 아래 ✦만 지우면 됨)

