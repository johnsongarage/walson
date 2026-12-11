# 우리 개 변환 — 귀여움 B·C안 (12/08)

1차 11장 소견(가르시아 "너무 생생하고 리얼해서 귀여움·캐릭터성이 사라져 보이는 거 아닐까"): 닮음은 좋은데 실제 비율(머리가 키의 1/3)·잔털 뭉치·세 톤 그늘·가는 선이 '사진 같은 그림'으로 보이게 함. 방 크기(44점)에선 얼굴이 작아 표정이 안 읽힘.

| 안 | 머리/키 | 다리 | 털 | 선 | 그늘 | 눈 |
|---|---|---|---|---|---|---|
| A (지금 서버) | 실제 +10~20% | 실제 | 뭉치 많음 | 가늘게 | 2~3톤 | 실제 크기 |
| **B** 게임 캐릭터 | 약 40% | 실제의 2/3 | 뭉치 절반·크게 | 또렷하게 굵게 | 2톤 | +10% |
| **C** 치비 | 약 50% | 짧고 뭉툭·콩 몸 | 테두리에만 몇 개 | 굵고 둥글게 | 1톤(+머리 아래 그늘 하나) | +20% |

**세 안 모두 같은 것**: 얼굴(눈 모양·색·흰자·시선)·코·입·털색과 무늬 자리·귀 각도·미용 모양·옷·포즈·초록 바탕 규칙 — PROMPT.md(A)와 글자 그대로.

## 돌리는 법
- PROMPT.md와 같음: AI Studio, 사진 한 장 먼저 → 프롬프트 붙여넣기, 1:1 1K, 한 번씩.
- 사진: 1차의 **#2 큐브컷 · #4 곰돌이컷 · #7 비글 강아지 · #11 불독 · 사모예드 하나**(1·10번이 서로 똑같이 나와서 — 틀로 그리는지 봄). 다섯 × B·C = 열 장.
- 보는 법: 크게 한 번 + 방 크기(키 88px쯤으로 줄여 크림 바탕, `round1-room-size.png`처럼) 한 번. 매길 것은 PROMPT.md 1~6 + **7. 귀여운가**.
- 결과를 올려 주면 A·B·C를 한 판에 나란히 붙여 드림 → 고른 안으로 서버 `CHAR`를 바꿈(그때 PROMPT.md·`sian-ref/job-soft/PROMPTS.md`도 같이).

## B안 — 게임 캐릭터 비율 (이 아래를 그대로)

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Likeness to this one dog comes first, cute game-character proportions second. The face, colors, markings, ears and haircut are copied exactly; only the proportions and the fur detail are simplified to make it cuter. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face (muzzle length, eye shape, grey hairs if any) inside the character proportions below.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. Draw the eyes about 10 percent larger than real, keeping their shape and color. One small white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle, spot and white blaze in the same place and the same size. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with simpler, smoother curves.
FUR TEXTURE - draw by the coat type in the photo:
- fluffy double coat: half as many fur tufts as real, each one bigger and softer, only on the outline, head fur flowing into the chest as one continuous puff;
- curly or cotton coat (poodle, bichon, doodle): the outline is made of many small soft round curls, with at most two or three curl marks inside; no pointed tufts;
- wiry coat: short rough jagged tufts, beard and eyebrows only if the photo shows them;
- long silky coat: long smooth flowing locks that fall downward;
- short coat or puppy fuzz: a clean smooth outline, at most a few small soft tufts at the cheeks and chest.
Only the curly coat has round bumps on its outline. No coat has thin needle hairs.
BODY AND LEGS: the same build type as the photo (stocky, slim, long-backed or tall), made compact: legs about two thirds of their real length, a slightly rounder body. A long-backed dog stays clearly longer than tall. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short simple tail in the body's color.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Add no collar, bow or accessory that is not in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A clear dark-brown outline, thicker than a thin ink line, the same width all around.
- Flat colors with two tones per color area (base and one soft shade); no third tone. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS: the head (with ears and head fur) is about 40 percent of the sitting dog's total height. Short legs, compact round body.
- Few, clear shapes; no inner fur lines except markings and a few tufts: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about 40% of the total height, legs about two thirds of real, half the fur tufts, two tones per color?
- Still clearly THIS dog after the simplifying (same face, markings, ears, haircut)?

```

## C안 — 치비 (이 아래를 그대로)

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face (muzzle length, eye shape, grey hairs if any) inside the chibi proportions below.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle, spot and white blaze in the same place and the same size. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: a few big soft round-pointed bumps around the head and chest;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short simple tail in the body's color.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Add no collar, bow or accessory that is not in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus at most one soft shade under the head; no other shading. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 50 percent of the sitting dog's total height. The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose and mouth: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs, fur only on the outline, one tone per color?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C2안 — 2차 결과 보고 C를 세게 (12/08)

2차(셰퍼드 B·C, 불독, 블루힐러)에서 본 것: 머리를 키운 C가 낫지만 ① 몸 안 털 선이 그대로 ② 다리 길이·몸 모양은 거의 안 바뀜 ③ 블루힐러 작은 얼룩이 44점에서 잡음, 수염 선 ④ 눈 둘레 갈색 테·흰자·눈썹 선. C2는 C에 다섯 줄만 더함 — 몸 안 털 선 금지(따로 한 칸) · 앞다리 = 머리 높이 1/3 · 큰 개는 짧아도 굵은 다리·큰 발 · 얼룩은 큰 무리 여덟 개까지·수염 없음 · 눈 테·눈썹 금지 · 그늘은 턱 아래 하나. 방 크기는 그림이 아니라 앱이 프로필 크기로 맞춤(소형 0.9 · 중형 1 · 대형 1.25배 — `azit.html` `SIZE_K`, 시험 `azit.html?dogk=1.25`).

시험: 셰퍼드(같은 사진) · 블루힐러 · 불독 · 말티즈나 푸들 하나 — 2차와 나란히 봄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face (muzzle length, eye shape, grey hairs if any) inside the chibi proportions below.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: a few big soft round-pointed bumps around the head and chest;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth and the line between a leg and the body.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short simple tail in the body's color.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Add no collar, bow or accessory that is not in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 50 percent of the sitting dog's total height. The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose and mouth: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C3안 — 테스트3·4 보고 세 줄 더함 (12/08)

C2 결과(비숑 사각컷·푸들·핑크 치와와 두 번·장모 말티즈·뜨개 옷·명품 비옷 포메) 좋음 — 남은 것 셋만: ① 무표정인데 웃는 입을 지어냄(치와와 두 번) ② 사진의 머리핀이 빠짐 ③ 옷의 브랜드 로고 무늬를 그대로 그림(포메). C3 = C2 + 입 그대로·머리 장식 그리기·로고 금지(마지막 확인 한 줄도).

시험: 셰퍼드(2차 사진) · 블루힐러 · 검은 개 · 치와와(19번, 웃는 입·핀 확인). 괜찮으면 이 판으로 서버 `CHAR`를 바꿈.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face (muzzle length, eye shape, grey hairs if any) inside the chibi proportions below.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo. A neutral or closed mouth in the photo stays neutral - never add a smile, an open mouth or a tongue that the photo does not show.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: a few big soft round-pointed bumps around the head and chest;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth and the line between a leg and the body.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short simple tail in the body's color.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO LOGOS: draw no logos, letters, numbers, brand names or brand monogram patterns anywhere. If the clothes have a logo or a monogram print, draw the same garment with a simple plain pattern (small dots, checks or plain fabric) in the same colors.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 50 percent of the sitting dog's total height. The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose and mouth: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Mouth exactly as in the photo, no smile added? Hair bows and clips from the photo kept? No logos, letters or brand patterns?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C4안 — 허스키·털 민 포메 보고 (12/08)

C3에서 새로 나온 것: ① 허스키 눈 색이 좌우 바뀜(사진 왼쪽 갈색·오른쪽 파랑 → 그림은 반대) ② 어른 허스키가 아기 강아지로 — 아몬드 눈·주둥이 길이가 사라짐, 웃는 입도 또 ③ 몸을 민 포메(서서 찍은 흐린 사진)가 목 길고 마른 고양이 같은 몸 + 긴 꼬리 — 치비 비율보다 '민 몸은 가늘게'가 이김. C4 = C3 + 짝눈 좌우 그대로 · 민 몸도 짧고 둥근 콩·목 숨김 · 안 보이는 꼬리는 짧은 털 꼬리 · 어른은 어른 얼굴(주둥이 길이·아몬드 눈).

시험: 같은 허스키·같은 포메(둘 다 다시) + 셰퍼드 · 블루힐러 · 검은 개.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLORS PER SIDE: if the two eyes have different colors (for example one blue, one brown), keep each color on the same side as in the photo as the viewer sees it - the eye on the left of the photo stays on the left of the drawing. Never swap or mirror them.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo. A neutral or closed mouth in the photo stays neutral - never add a smile, an open mouth or a tongue that the photo does not show.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: a few big soft round-pointed bumps around the head and chest;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth and the line between a leg and the body.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO LOGOS: draw no logos, letters, numbers, brand names or brand monogram patterns anywhere. If the clothes have a logo or a monogram print, draw the same garment with a simple plain pattern (small dots, checks or plain fabric) in the same colors.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 50 percent of the sitting dog's total height. The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose and mouth: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Different-colored eyes on the same sides as in the photo? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- Mouth exactly as in the photo, no smile added? Hair bows and clips from the photo kept? No logos, letters or brand patterns?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C5안 — C4 다섯 장 보고 (12/08)

C4 결과: 검은 포메 아기 ○(손 빼고 둥글게, 검은데도 눈코 읽힘) · 털 민 포메 ○(짧은 콩 몸·짧은 꼬리 — C3의 고양이 몸 고쳐짐) · 블루힐러 △(얼룩이 큰 무리로 줄었지만 고개를 옆으로 돌림) · 허스키 △(어른 얼굴은 살았는데 **두 눈 다 파란데 그림자 진 눈을 갈색으로** — 가르시아 "눈 색이 다른 게 아니라 그림자") · 셰퍼드 △(다 큰 개답지만 치비 비율이 아님 — 머리가 키의 30%쯤, 작은 개들과 그림체가 갈림). C5 = C4에서 짝눈 줄을 '그림자는 색이 아님, 밝은 쪽 눈 색으로'로 바꾸고 · 머리 45~50%는 큰 개도 똑같이(큰 건 앱이 키로) · 옆모습 금지 · (같은 날) 북실한 털 줄을 '사진 털 모양 그대로, 곧은 털은 끝이 살짝 뾰족한 뭉치 — 둥근 구름은 사진에 곱슬이 보일 때만'으로(포메가 비숑 같은 구름으로 나와서; 미용 규칙은 넣지 않음 — 가르시아 "그 개의 특색을 따라가게").

시험: 허스키 · 셰퍼드 · 블루힐러(셋 다 같은 사진) — 나머지는 C4로 충분.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR AND SHADOW: decide the eye color from the eye that is best lit. An eye that only looks darker because it is in shadow, turned away or reflecting light has the SAME color as the other eye. Draw two different eye colors only when both eyes are clearly lit and clearly different (true odd eyes are rare).
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo. A neutral or closed mouth in the photo stays neutral - never add a smile, an open mouth or a tongue that the photo does not show.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth and the line between a leg and the body.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO LOGOS: draw no logos, letters, numbers, brand names or brand monogram patterns anywhere. If the clothes have a logo or a monogram print, draw the same garment with a simple plain pattern (small dots, checks or plain fabric) in the same colors.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose and mouth: it must still read clearly when shown only 110 pixels tall.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Both eyes the same color unless both are clearly lit and clearly different (shadow is not a color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- Mouth exactly as in the photo, no smile added? Hair bows and clips from the photo kept? No logos, letters or brand patterns?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C6안 — C5 다섯 장 보고 (12/08)

C5 결과: 포메 털이 끝이 뾰족한 뭉치로 ○ · 곱슬 개는 곱슬로 따로 ○ · 셰퍼드 치비 비율로 ○ · 44점에서 다섯 다 얼굴 읽힘 / 허스키 그림자 진 눈을 또 갈색으로 × · 베들링턴 고개를 돌려 눈 하나만 · 셰퍼드 그림이 정사각 아님(앱 화면 결과라 API는 1:1일 가능성 큼). 표정(가르시아 "최초 한 컷만 만든다고 가정하면 웃는 사진이 맞지 않겠냐" → "C6 만들어줘"): 처음 받는 한 장이 방·산책 끝 한마디·공유·역할 옷 바탕을 다 하니 **모든 개를 입 살짝 벌린 작은 웃음 + 혀 끝 조금**으로 — 12/06부터 C5까지의 '표정은 사진대로'(무표정이면 무표정)를 바꿈. 그 개의 입 특징(짙은 입술·코 밑 짙은 점·삐져나온 이)은 웃음 위에 그대로. 눈은 **늘 두 눈 같은 색**(밝은 쪽 눈 색) — 오드아이는 드물고 그늘진 사진은 흔해서 지원을 뺌. 자세 줄에 '고개를 기울이거나 돌리지 않음'.

시험: 허스키(같은 사진 — 두 눈 파랑·웃음) · 베들링턴(같은 사진 — 고개) · 무표정이 특징인 개 하나(입 특징이 웃음 위에 남는지) · 이빨 보이는 개 하나(부정교합).

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth and the line between a leg and the body.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO LOGOS: draw no logos, letters, numbers, brand names or brand monogram patterns anywhere. If the clothes have a logo or a monogram print, draw the same garment with a simple plain pattern (small dots, checks or plain fabric) in the same colors.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose and mouth: it must still read clearly when shown only 110 pixels tall.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No logos, letters or brand patterns?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C7안 — 옷 줄 고침 (12/08 가르시아 "옷 줄 고쳐서 C7 만들어줘") — 아직 시험 전, 서버는 C6

C6 프렌치불독(골지 니트·노란 테두리·태그) 결과가 회색 맨투맨으로 밋밋해짐 → C6에서 옷만 바꿈: 옷 종류·짜임(골지 줄 4~8개·누빔·후드)·테두리·단추·지퍼·목 태그·무늬(크고 단순하게)를 사진대로. "몸 안엔 선 없음"·"안쪽 선 금지" 규칙에서 옷 선은 뺌(천이지 털이 아님), 대신 110px에서 보이게 굵은 선·색 띠로만. 마지막 점검에 옷 줄 따로. 나머지는 C6 글자 그대로.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts) in the same colors, made bigger and simpler: a few clear stripes or big dots, never a busy tiny print. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO LOGOS: draw no logos, letters, numbers, brand names or brand monogram patterns anywhere. If the clothes have a logo or a monogram print, draw the same garment with a simple plain pattern (small dots, checks or plain fabric) in the same colors.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No logos, letters or brand patterns?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```

## C8안 — 서버에 넣음 (12/08 가르시아 "응 그렇게 진행해줘")

C7 시험: 포메 구찌 후드 — C6은 GG 무늬·로고 메달을 그대로 그렸고(로고 금지 줄을 어김) C7은 후드·지퍼 주머니·테두리는 살렸지만 무늬가 땡땡이로(로고 금지 줄의 바꿔 그리기). 가르시아 "로고가 정말 문제야?" → 유저가 자기 개 옷을 그린 그림을 자기 계정에 올리는 건 위험 낮음, 왈슨 공식 홍보에 다시 쓰는 것만 피함(hq DECISIONS 12/08) → C8 = C7에서 로고 금지 줄을 "사진 옷에 없는 글자·로고만 금지"로, 무늬 줄에 브랜드 무늬·로고 패치도 사진대로(단순하게). 서버 VERSION 2026-12-08c.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Flat colors, one tone per color area plus ONE soft shade only under the chin; no other shading anywhere. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline, one tone per color?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```

## C9안 — 눈·음영 (12/08 가르시아 "응 C9 만들어줘") — 시험 전, 서버는 C8

C8 포메(구찌 후드): 옷은 좋은데 C6보다 납작·멍함. C6가 살아 보인 건 규칙을 어긴 세 곳 — 귀(사진엔 안 보임, 지어냄)·털 둘레 그라데이션(한 톤 규칙 어김)·큰 갈색 눈+반짝이. 귀는 사진대로 숨김 유지, C8에서 눈(30~40% 크게·눈동자 색·짙은 테두리·또렷한 흰 반짝이, 작은 까만 점 눈 금지)과 음영(색마다 그림자 톤 하나를 부드러운 그라데이션으로 아래쪽·다리 뒤, 머리 위·등은 살짝 밝게, 흰 개도 회색·크림 그림자, 털 한 올·사진 질감 금지)만 바꿈.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, there is no white around the iris - the dark iris fills the eye opening, but it still shows its iris color, pupil and highlight. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes clearly larger than real - about 30 to 40 percent - keeping their shape and color: a dark outline around each eye, the iris color visible inside it (brown, amber, blue...) with a darker pupil, and one clear round white highlight in the upper part of each eye, big enough to see at small size. Never tiny black dot eyes, never flat solid black eyes; never anime eyes with several sparkles. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (drawn clearly larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Eyes clearly larger with iris color, pupil and a clear white highlight - not small black dots?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?

```


## C10안 (12/08 — 눈 절제, 서버는 아직 C8)

C9를 비숑·구찌 포메로 시험(가르시아): 부드러운 음영은 살림. 눈은 너무 크고 홍채·동공·반짝이가 사진처럼 또렷해 얼굴에서 혼자 튐 — "눈 크기만 C8보다 5% 늘리고, 눈동자를 절제". 바뀐 곳은 EYES 줄(25% · 어두운 눈에 홍채 색은 은은하게 · 동공 경계·진한 테 없음 · 작고 부드러운 반짝이 하나 · 눈이 그림에서 가장 또렷한 곳이 되지 않게)과 마지막 점검 눈 두 줄뿐, 나머지는 C9 그대로.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, there is no white around the iris - the eye is one dark, softly rounded shape. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 25 percent larger than real, keeping their shape and color. Paint them in the same soft cartoon style as the rest of the face, not sharper or more detailed than the fur: a dark eye with only a gentle hint of its iris color (a slightly warmer, lighter tone toward the bottom - brown, amber, blue...), no hard ring between iris and pupil, no visible pupil edge, and one small soft white highlight. The eyes must not be the most detailed or highest-contrast part of the picture. Never realistic glossy eyes, never anime eyes, never several sparkles, never tiny dot eyes. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (about 25 percent larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Eyes soft and simple like the rest of the drawing - a dark eye, a gentle hint of iris color, one small soft highlight - not glossy, not sharper than the fur?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```


## C11안 (12/08 — C8 눈 + C9 음영, 서버는 아직 C8)

가르시아: "눈은 이전으로 되돌리자 — 크기만 5~10% 늘리면 된다고 생각했어. 지금 눈은 전체 톤과 맞지 않아." C9·C10의 눈 묘사(홍채·동공·반짝이)를 버리고 C8 눈 줄 그대로, 크기만 20% → 25~30%. 음영은 C9 부드러운 그라데이션. C8과 다른 곳: EYES 크기 · STYLE 음영 줄 · 마지막 점검 눈·음영 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 25 to 30 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (about 25 to 30 percent larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```


## C12안 (12/08 — C6 프렌치불독 눈을 글로 고정 + C9 음영, 서버는 아직 C8)

가르시아가 원하는 눈은 C6 프렌치불독 컷(어두운 테 안에 갈색 홍채 한 톤·더 진한 동공·흰 점 하나, 나머지 그림처럼 납작). C6과 C8의 눈 줄은 글자가 같아서 그 눈은 운으로 나왔고, '흰자가 안 보이면 가장자리까지 진한 색' 문장이 까만 점 눈 쪽으로 끌었음 — 그 문장을 빼고 그 눈을 그대로 적음. C11과 다른 곳은 EYES 줄뿐.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 25 to 30 percent larger than real, keeping their shape and color, in simple flat cartoon style: a dark outline around each eye; inside it the iris in the dog's own eye color (brown, amber, blue...) as one flat tone, a darker round pupil in the middle, and one white highlight dot in the upper part. The eye is drawn as flat and simple as the rest of the picture - no glossy reflections, no detailed iris texture, never anime eyes, never sparkly, never tiny black dot eyes. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (about 25 to 30 percent larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```


## C13안 (12/08 — 프렌치불독 눈을 네 단계로, 서버는 아직 C8)

C12 말티즈: 눈이 홍채 거의 검정·동공 안 보임·크고 반들한 강아지 눈 — 원하는 프렌치불독 눈과 다름. 프렌치불독 눈을 뜯어 보면 ① 몸 테와 같은 굵은 갈색 테 ② 테보다 확실히 밝은 중간 갈색 홍채 한 톤 ③ 홍채 반만 한 진한 동공 ④ 왼쪽 위 작은 흰 점 하나. 사진 눈이 거의 검정이어도 동공이 보이게 홍채를 한두 단계 밝게(사진 색보다 이 짜임이 먼저). 크기 25%. C12와 다른 곳은 EYES 줄과 마지막 점검 눈 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and openness as in the photo. Keep a dark rim around the eyes if the photo has one. No white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 25 percent larger than real, in simple flat cartoon style, every eye built the same way: (1) a thick dark-brown outline around the eye, the same color as the body outline; (2) inside it the iris as one flat MEDIUM tone of the dog's eye color - a warm mid brown for brown eyes, amber or blue as the photo shows - clearly lighter than the outline. Even when the real eyes look almost black, draw the iris a step or two lighter so the pupil can be seen; never a near-black iris; (3) a round dark pupil in the middle, about half the iris width, clearly darker than the iris; (4) one small round white highlight dot at the upper left of the pupil. Flat colors only inside the eye - no glossy reflections, no gradient, no iris texture, no second highlight. Never anime eyes, never big shiny puppy eyes, never solid black eyes, never tiny dot eyes. No lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape and openness as the photo, about 25 percent larger, looking straight at the viewer; thick dark outline, a flat MEDIUM-brown (or amber, blue) iris clearly lighter than the outline, a darker round pupil, one small white dot - not near-black, not glossy?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```

## C14안 — 서버에 넣음 (12/08 가르시아 "프롬프트 눈 버전을 c6으로 되돌려줘" — C13에서 눈 두 줄만 C6으로, 나머지(옷·음영)는 C13 그대로)

C12 말티즈: 눈이 홍채 거의 검정·동공 안 보임·크고 반들한 강아지 눈 — 원하는 프렌치불독 눈과 다름. 프렌치불독 눈을 뜯어 보면 ① 몸 테와 같은 굵은 갈색 테 ② 테보다 확실히 밝은 중간 갈색 홍채 한 톤 ③ 홍채 반만 한 진한 동공 ④ 왼쪽 위 작은 흰 점 하나. 사진 눈이 거의 검정이어도 동공이 보이게 홍채를 한두 단계 밝게(사진 색보다 이 짜임이 먼저). 크기 25%. C12와 다른 곳은 EYES 줄과 마지막 점검 눈 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay slimmer than the head. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. Keep the silhouette type, drawn with a few big smooth curves.
FUR TEXTURE - simple, by the coat type in the photo, and only on the outline (no fur lines inside the body):
- fluffy double coat: the outline follows the fur shape the photo shows - straight fluffy fur sticks out as a few soft POINTED tufts (like a soft star or flame edge), never round cloud bumps. Round scalloped curls only when the photo clearly shows curly fur;
- curly or cotton coat (poodle, bichon, doodle): the outline is a chain of soft round curls; no pointed tufts;
- wiry coat: a few short jagged bumps; beard and eyebrows only if the photo shows them, as one simple shape each;
- long silky coat: two or three big smooth locks falling downward;
- short coat or puppy fuzz: a clean smooth outline.
Only the curly coat has round curls on its outline. No coat has thin needle hairs, and no whiskers.
INSIDE THE BODY: the chest, belly, legs and back are smooth filled shapes - NO fur strokes, NO tuft lines, NO hair texture inside the outline. The only lines inside are color-area borders, eyes, nose, mouth, the line between a leg and the body, and the clothes details from the CLOTHES rule (knit ribs, quilting, seams, trims) - those are fabric, not fur, and they stay.
BODY AND LEGS: a small round bean-shaped body with short stubby legs and round paws. The front legs are about one third of the head's height. Big dogs (shepherds, retrievers, huskies, big mixes): the legs stay short but THICK, the paws BIG, the chest broad - a sturdy chibi, not a puppy. A shaved or closely trimmed body is still drawn as the same short round bean in the skin or short-fur color - never thin, long-necked, long-legged or cat-like; the neck stays short and hidden under the head. Keep the build type only as a hint: a long-backed dog has a slightly longer bean, a tall slim dog a slightly taller one. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short fluffy stub tail in the body's color - never a long thin tail.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```

## C15안 — 서버에 넣음 (12/08 가르시아 "시바견들은 볼끝이 볼륨만 — 털이 삐져나온 형태가 아니라 곡선으로" — C14 + 털결 줄 하나·확인 줄 하나)

C12 말티즈: 눈이 홍채 거의 검정·동공 안 보임·크고 반들한 강아지 눈 — 원하는 프렌치불독 눈과 다름. 프렌치불독 눈을 뜯어 보면 ① 몸 테와 같은 굵은 갈색 테 ② 테보다 확실히 밝은 중간 갈색 홍채 한 톤 ③ 홍채 반만 한 진한 동공 ④ 왼쪽 위 작은 흰 점 하나. 사진 눈이 거의 검정이어도 동공이 보이게 홍채를 한두 단계 밝게(사진 색보다 이 짜임이 먼저). 크기 25%. C12와 다른 곳은 EYES 줄과 마지막 점검 눈 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 20 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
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
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
- Very few, big shapes; no inner lines except markings, eyes, nose, mouth and the clothes details: it must still read clearly when shown only 110 pixels tall - so clothes details are a few bold simple lines and color bands, never fine texture.

POSE: never in side profile; sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer, not tilted and not turned away, so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same shape, color and openness as the photo (only a little larger), looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, dark lips, mouth patch and teeth the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- Shiba-type plush coat: cheeks are one smooth rounded bulge on each side, no fur tufts poking out of the cheek outline?
- A clean cartoon, not a photo-like painting?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```

## C16안 — 서버에 넣음 (12/08 가르시아 "눈만 10퍼센트 키워줘" — C15에서 눈 20% → 30%(지금 크기 × 1.1쯤), 확인 줄도)

C12 말티즈: 눈이 홍채 거의 검정·동공 안 보임·크고 반들한 강아지 눈 — 원하는 프렌치불독 눈과 다름. 프렌치불독 눈을 뜯어 보면 ① 몸 테와 같은 굵은 갈색 테 ② 테보다 확실히 밝은 중간 갈색 홍채 한 톤 ③ 홍채 반만 한 진한 동공 ④ 왼쪽 위 작은 흰 점 하나. 사진 눈이 거의 검정이어도 동공이 보이게 홍채를 한두 단계 밝게(사진 색보다 이 짜임이 먼저). 크기 25%. C12와 다른 곳은 EYES 줄과 마지막 점검 눈 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 30 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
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
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around, like a sticker character.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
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
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```

## C17안 — 서버에 넣음 (12/08 가르시아 시바 "테두리가 흰색이 들어갔네" — STYLE의 "like a sticker character"가 흰 스티커 테를 부름 → 그 말을 빼고 흰 테 금지 + 확인 줄)

C12 말티즈: 눈이 홍채 거의 검정·동공 안 보임·크고 반들한 강아지 눈 — 원하는 프렌치불독 눈과 다름. 프렌치불독 눈을 뜯어 보면 ① 몸 테와 같은 굵은 갈색 테 ② 테보다 확실히 밝은 중간 갈색 홍채 한 톤 ③ 홍채 반만 한 진한 동공 ④ 왼쪽 위 작은 흰 점 하나. 사진 눈이 거의 검정이어도 동공이 보이게 홍채를 한두 단계 밝게(사진 색보다 이 짜임이 먼저). 크기 25%. C12와 다른 곳은 EYES 줄과 마지막 점검 눈 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 30 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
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
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thick, rounded dark-brown outline, the same width all around. The dark outline is the outermost edge and touches the green background directly - NO white border, white rim or sticker outline around the dog.
- Soft cartoon shading for a round, solid look: each color area has its base color plus ONE darker shade tone, blended softly (a smooth gradient, not a hard cut) on the underside of the head, under the chin, the belly side, the back of the legs and where the body turns away from the light; a slightly lighter tone on the top of the head and the upper back. White fur gets a soft cool-grey or cream shade the same way, so a white dog does not look flat. The shading follows big shapes only - never individual hairs, never painterly brush strokes, never photographic fur, no pixels. At 110 pixels tall it must still read as a few clear rounded shapes.
- PROPORTIONS (chibi): the head (with ears and head fur) is about 45 to 50 percent of the sitting dog's total height - for EVERY dog, big or small, adult or puppy. A German shepherd, retriever or husky gets the same big head and short legs as a small dog; never draw a big dog with realistic proportions (the app shows big dogs bigger on screen by itself). The muzzle keeps its real length compared with the head.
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
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
```

## C18안 — 서버에 넣음 (12/09 가르시아 골든 "닮긴 했어, 근데 걸리는 점은 얼굴의 길이야 — 눈하고 코 사이가 긴 강아지들 표현이 안 돼")

C17까지는 "긴 주둥이는 길게" 한 줄뿐이라 치비(머리 45~50%·눈 30% 크게)에 밀려 주둥이가 줄고 코가 눈 쪽으로 올라와 강아지 얼굴이 됨 → FACE SHAPE를 재는 말로: 사진의 눈→코 끝 길이 : 눈→정수리 길이 비율을 그대로 · 긴 주둥이 개는 눈이 머리 위쪽, 코는 눈 아래 앞, 눈→코 간격이 두 눈 사이보다 짧지 않게 · 치비는 머리 전체를 키울 뿐 주둥이를 줄이지 않음 + 마지막 확인 줄.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth)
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
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth gently open in a small soft smile with a little pink tongue tip showing, whatever the expression in the photo. Keep this dog's own mouth features on top of the smile: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. The smile is small and even on both sides - never a wide grin, never a laughing open jaw, never a long tongue hanging out. The eyes stay open and calm - no squinting, no closed happy eyes.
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
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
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
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
- Muzzle length: eyes-to-nose compared with eyes-to-top-of-head the same as the photo? A long-muzzled dog still has a long face, not shortened into a puppy face?
```

## C19안 — 서버에 넣음 (12/09 가르시아 "사납고 근엄한 개더라도 귀엽게 표현되는데 이렇게 가는 게 맞나?" → 표정은 사진대로 → "그렇게 가줘")

C18까지 "모든 개는 같은 웃는 얼굴" — 근엄한 개(시바·진도·불독 등)의 그 개다운 얼굴이 사라지고, 앱 성격 근엄개와도 안 맞음. 귀여움은 치비 비율로, 표정은 사진의 평소 얼굴대로: 입 다문 근엄한 개는 다문 채 차분하게 · 웃는 개는 작은 미소까지 · 함박웃음·화남·으르렁·찡그림은 금지. 우선순위 1번에 표정. 기본 에셋(견종 기본 그림)은 예전 웃는 줄로 — PROMPT.md 맨 아래.

```
Use the dog in the FIRST attached image as the only character reference.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth, and its own expression)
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
MOUTH AND EXPRESSION: keep THIS dog's own resting expression from the photo - its character shows in its face, so do not give every dog the same smiling face. A dog with a closed mouth and a serious, dignified or grumpy-looking face keeps the mouth closed and that calm, serious look. A dog panting or smiling in the photo gets at most a small soft smile with a little pink tongue tip. The cuteness comes from the chibi proportions, not from a forced smile. Keep this dog's own mouth features: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. Limits: never a wide grin, never a laughing open jaw, never a long tongue hanging out; never angry, growling, snarling, frowning or scary - a serious dog looks dignified and calm, never mean. The eyes stay open as in the photo - no squinting, no closed happy eyes.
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
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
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
- The dog's own resting expression kept (a serious dog stays serious and calm with the mouth closed, a smiling dog at most a small smile), never angry or scary? The dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
- Muzzle length: eyes-to-nose compared with eyes-to-top-of-head the same as the photo? A long-muzzled dog still has a long face, not shortened into a puppy face?
```


## C20안 — 시험 전, 서버는 C19 (12/11 가르시아 "작업은 서버프롬프트를 다듬는거야 — 많은 견종이 들어와도 한 프롬프트로 커버" )

12/11 추가 2: 베들링턴이 또 어른 비율(머리 1/3) — 원인은 비율이 우선순위 맨 끝 "5) 화풍"에 묶여 얼굴 닮음(1번)에 져서. → 비율을 우선순위 밖 "절대 고정 틀"로 빼고, 잴 수 있는 기준(정수리~턱 = 턱~발끝, 앞다리 = 머리 높이 1/3, 목 안 보임) + 확인 줄.

12/11 추가: 베들링턴 귀 끝에 사진에 없는 술(태슬) → EARS 끝 처리 + "NO BREED EXTRAS"(견종 이름은 힌트일 뿐, 사진에 없는 견종 특징 금지) · 긴 얼굴이 몸·다리까지 늘림 → 긴 얼굴은 머리만 길게, 머리 45~50% 유지.

12/10~11 견종 기본 그림(골든·요크·보더콜리·치와와·장모치와와·말티푸·시바)은 "golden_base를 고쳐서 이 견종으로"로 뽑아 톤이 맞았다 — 글만으로는 선 두께·채색이 그림마다 흔들렸다. 그 배운 점을 서버 프롬프트로:
- 두 번째 그림 = 화풍 견본(golden_base). "어떻게 그리나"만 견본에서, "누구인가"(얼굴·주둥이·귀·털색·무늬·털)는 사진에서만. 견본 개를 베끼는 쪽으로 끌려가는지가 첫 시험 포인트.
- STYLE 선: "굵은 진갈색" → "얇고 고른 따뜻한 갈색"(지금 견종 그림 기준).
- 긴 얼굴(베들링턴 등): 이마-주둥이 단차 없는 달걀·서양배 머리도 그대로 — 견본에서 주둥이 길이를 가져오지 말 것.
- 확인 줄 하나 추가(견본 화풍 O, 견본 개 X).
- 서버에 넣을 때: dog-sheet CHAR 요청에 두 번째 inline_data로 golden_base 그림을 붙인다(코드 g 자리 이미 있음).
- 시험법(제미나이 앱): 첫 그림 = 견종 실사진, 둘째 그림 = icons/soft/dex/golden.webp 원본(sian-ref/softcartoon/golden_base), 이 글 그대로. 견종 이름 줄은 (breed: …) 없이 먼저.

```
Two images are attached.
- The FIRST image is a photo of the dog to draw. It is the ONLY reference for WHO this dog is: its face, muzzle length, eyes, ears, coat colors, markings, haircut, body and tail.
- The SECOND image is a style sample (a drawing of a different dog). It is the ONLY reference for HOW to draw: the thin even warm-brown line, the flat soft colors with gentle shading, the eye drawing style (solid dark eye with one white dot), the small nose and mouth drawing style, and the chibi proportions - big head, small bean body, short stubby legs.
Copy NOTHING about the dog itself from the second image: not its breed, head shape, muzzle length, ears, coat color, markings, coat length, fur shape or tail. Wherever the photo's dog differs from the sample dog, follow the photo. The sample is a puppy of one breed; your dog can be any breed or mix, puppy or adult.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Make it a cute chibi character, but likeness to this one dog still comes first: the face, coat colors, markings, ears and haircut are copied exactly; only the body proportions and the fur detail become chibi. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, lips and teeth, and its own expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style, taken from the second image
The chibi BODY PROPORTIONS are NOT part of this list and never give way to any rule above: every dog - long-faced, long-legged, tall, slim, big or adult - is drawn on the same chibi frame as the second image. Likeness lives inside that frame: the face, colors, ears and coat are copied from the photo, but the head size, body length and leg length always come from the chibi frame.
CHIBI FRAME (measure it before you finish): from the top of the head (with ears and head fur) down to the bottom of the chin is about the same height as from the chin down to the bottom of the paws. The front legs below the chest are short - about one third of the head's height. The body is a short round bean, about as long as the head is wide. The neck is hidden under the head. Never realistic dog proportions, never a long neck, never long thin legs.

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult keeps an adult face inside the chibi proportions below: the muzzle keeps its real length compared with the head, the eyes keep their real shape (almond eyes stay almond), and an adult must not look like a puppy.
FACE SHAPE AND MUZZLE LENGTH: the same width, roundness and flatness as in the photo. Measure the muzzle in the photo: the distance from the eyes down to the tip of the nose, compared with the distance from the eyes up to the top of the skull - keep that same ratio in the drawing. A long-muzzled dog (retriever, labrador, collie, shepherd, husky, spitz-type and many mixes) keeps a clearly long muzzle: the eyes sit in the upper part of the head, the nose sits well below and in front of them, and the gap from the eyes to the nose is at least as long as the gap between the two eyes. The chibi change makes the WHOLE head bigger - it never shortens the muzzle, never moves the nose up toward the eyes, never turns a long face into a round puppy face or a flat face. A long face makes the HEAD taller - it never makes the body slimmer, the neck longer or the legs longer: the head still fills 45 to 50 percent of the height and the body stays the short bean. A short muzzle stays short. A long narrow head (Bedlington, borzoi, collie, greyhound, whippet and similar) keeps its long narrow shape - longer than it is wide, egg- or pear-shaped, even when there is no step between the forehead and the muzzle. Never take the muzzle length or head shape from the second image.
EYES: the same shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. No colored ring or white around the iris unless the photo clearly shows it; no eyebrow lines above the eyes. Draw the eyes about 30 percent larger than real, keeping their shape and color - never anime eyes, never sparkly. One white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
EYE COLOR: both eyes are ALWAYS the same color - the color of the best-lit eye. Never draw two different eye colors, even if one eye looks darker, browner or different in the photo: that is shadow or reflection, not a color.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND EXPRESSION: keep THIS dog's own resting expression from the photo - its character shows in its face, so do not give every dog the same smiling face. A dog with a closed mouth and a serious, dignified or grumpy-looking face keeps the mouth closed and that calm, serious look. A dog panting or smiling in the photo gets at most a small soft smile with a little pink tongue tip. The cuteness comes from the chibi proportions, not from a forced smile. Keep this dog's own mouth features: dark lips, a dark patch under the nose, teeth that stick out (underbite) at their real small size and on the same side. Limits: never a wide grin, never a laughing open jaw, never a long tongue hanging out; never angry, growling, snarling, frowning or scary - a serious dog looks dignified and calm, never mean. The eyes stay open as in the photo - no squinting, no closed happy eyes.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. The ear tips end exactly as in the photo: add no tassel, pom-pom, fringe, feathering, shaved band or color change at the tip that the photo does not clearly show, even if the breed usually has one. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle and white blaze in the same place and the same size. Speckled, ticked, roan, merle or spotted coats: group the small spots into a few big soft patches (at most about eight on the whole dog) in the same colors and roughly the same places - never dozens of tiny dots. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
NO BREED EXTRAS: the breed name is only a hint. Never add a breed's typical grooming or feature that this photo does not show - ear tassels, a topknot, a beard or mustache, eyebrows, a skirt, leg feathering, a mane, a docked or curled tail. What is not in the photo is not in the drawing.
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
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, a sweater that covers the legs still covers the legs, never a full body suit that the photo does not show. Keep the garment's own look so the owner recognizes THIS piece of clothing, never a plain generic shirt:
- the same garment type (knit sweater, hoodie, padded vest, raincoat, harness, dress, T-shirt);
- its fabric: a ribbed or cable knit keeps its ribs as a few evenly spaced simple lines along the knit direction (about four to eight lines on the body), a padded vest keeps its puffy quilted sections, a hoodie keeps its hood;
- every trim and band in its real color and place: neckband, cuffs, hem, edge piping, zipper, buttons;
- a tag, charm, ring or name plate on the collar or harness, at its real small size;
- a printed pattern (stripes, checks, dots, hearts, or a brand monogram or logo print) in the same colors and the same layout, made bigger and simpler so it still reads: a few clear stripes, big dots or a clear repeat of the same motif, never a busy tiny print. A brand monogram, logo patch or emblem the clothes really have is drawn as seen, simplified - it is part of what makes this garment recognizable. Never draw a leash or lead; fill in the fur it covered. Hair bows, clips, ribbons and hats the photo shows are drawn in the same color, size and place. Add no collar, bow or accessory that is not in the photo.
NO ADDED TEXT: draw no letters, numbers, logos or names that are not on the dog's own clothes in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- A thin, even warm-brown outline, the same width all around, exactly like the line in the second image - never thick, never black, never sketchy. The dark outline is the outermost edge and touches the green background directly - NO white border, white rim or sticker outline around the dog.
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
- Each ear at the same angle as in the photo, the tips ending exactly as in the photo (no tassel or fringe the photo lacks)? No breed feature added that the photo does not show?
- Haircut silhouette, fur volume and tail the same as the photo?
- Clothes: the same garment type, coverage, colors, knit ribs or quilting, trims, tag and simplified pattern - recognizably the same piece of clothing, not a plain shirt?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- Shiba-type plush coat: cheeks are one smooth rounded bulge on each side, no fur tufts poking out of the cheek outline?
- A clean cartoon, not a photo-like painting?
- No white border or sticker rim around the dog - the dark outline sits right on the green?
- CHIBI FRAME measured: top of head to chin about the same as chin to paws? Front legs about one third of the head's height? No long neck, no long legs - even for a long-faced, tall or slim breed? Same head-to-body ratio as the second image?
- Head about half the total height, bean body, stubby legs (thick for big dogs), fur only on the outline?
- Soft gradient shading gives the head and body a round 3D volume - not flat, not photographic?
- Both eyes exactly the same color (the best-lit eye's color)? Head 45-50% of height even for a big dog? Both eyes and the nose facing the viewer? A shaved body still a short round bean, not thin or cat-like? An adult still looks adult?
- The dog's own resting expression kept (a serious dog stays serious and calm with the mouth closed, a smiling dog at most a small smile), never angry or scary? The dog's own lips and teeth kept? Hair bows and clips from the photo kept? No letters or logos that are not on the dog's own clothes?
- Inside the body: NO fur strokes at all? Spots grouped into a few big patches? No whiskers?
- Drawn in the second image's style (thin warm-brown line, soft flat coloring, same chibi ratio), but NOTHING of the sample dog copied - not its face shape, muzzle, ears, colors or coat?
- Still clearly THIS dog after the chibi change (same face, markings, ears, haircut), not a generic chibi dog?
- Muzzle length: eyes-to-nose compared with eyes-to-top-of-head the same as the photo? A long-muzzled dog still has a long face, not shortened into a puppy face?
```
