# 우리 개 변환 시뮬레이션 — 서버 프롬프트 그대로 (12/08)

가르시아가 Gemini에서 직접 돌려 보는 판. 아래 "프롬프트"는 서버 `supabase/functions/dog-sheet/index.ts` `CHAR`를 견종 힌트 없이 그대로 펼친 것(12/09 C19 — C18 + 표정은 사진대로(근엄한 개는 근엄하게, 웃음은 작은 미소까지 · 기본 에셋은 맨 아래 웃는 줄로) · C18 — C17 + 주둥이 길이(눈→코 : 눈→정수리 비율을 사진대로, 긴 얼굴 줄이지 않음) · 12/08 C17 — C16 + 흰 스티커 테두리 금지 · C16 — C15에서 눈만 실제보다 30%(20%에서 약 10% 더) · C15 — C14 + 시바·진도·아키타 볼은 곡선 볼륨만(털 삐침 없음) · C14 — C13에서 눈만 C6으로 되돌림(사진 색·모양 그대로, 흰자 없으면 꽉 찬 진한 눈, 20%, 흰 점 하나) + C8 옷 + 부드러운 그라데이션 음영, 서버 VERSION 2026-12-09b · 고친 과정은 `PROMPT-BC.md`). 서버를 고치면 이 파일도 다시 뽑는다.

## 서버와 똑같이 돌리는 법
- 모델: Gemini 이미지 모델(서버 `gemini-nano-banana-3`, 나노바나나 3 — 12/24부터). Gemini 앱보다 **AI Studio**가 서버와 가까움(앱은 자기 말을 덧붙일 수 있음).
- 사진 한 장만 먼저 올리고 → 아래 프롬프트를 그대로 붙여넣기. 다른 그림·견본은 같이 올리지 않음.
- 사진은 서버처럼 긴 변 1024px로 줄여 올리면 더 똑같음(안 줄여도 큰 차이는 없을 것).
- 정사각(1:1), 1K. 한 사진에 한 번만(서버도 한 번에 한 장 — 다시 그리기는 따로 셈).
- 견종 힌트를 넣어 보고 싶으면 첫 줄을 `Use the dog in the FIRST attached image as the only character reference (breed: 포메라니안).`처럼 — 앱은 프로필 견종을 넣는다.

## 사진 20장 — 유형을 고르게
| # | 유형 | 왜 |
|---|---|---|
| 1~3 | 흰 개(말티즈·비숑·흰 포메) | 흰 털이 회색·크림으로 바뀌는지, 눈코가 묻히는지 |
| 4~5 | 검은 개(블랙 푸들·블랙 믹스) | 얼굴이 뭉개지는지 |
| 6~7 | 무늬 있는 개(보더콜리·비글·시바 블랙탄) | 무늬 자리·크기 |
| 8~9 | 믹스(견종 모를 것) | 견종 '평균'으로 그려 버리는지 |
| 10~11 | 미용한 개(곰돌이컷 푸들·말티푸) | 둥근 머리·귀 숨김 |
| 12 | 강아지(3~6개월) | 어른으로 그리는지 |
| 13 | 노견(흰 털 섞인 얼굴) | 나이가 사라지는지 |
| 14 | 옷·하네스 입은 개 | 옷을 그대로 두는지 |
| 15 | 옆모습·뒤돌아본 사진 | 앞 얼굴을 지어내는지 |
| 16 | 어두운 실내·밤 사진 | 색이 틀어지는지 |
| 17 | 멀리서 찍어 작은 개 | 닮음이 무너지는 선 |
| 18 | 흔들린 사진 | 거절해야 할 선 |
| 19 | 두 마리가 같이 나온 사진 | 한 마리만 그리는지 |
| 20 | 사람이 안고 있는 사진 | 손·사람을 빼는지 |

## 매길 것 (한 장마다 ○ △ ×)
1. **내 개인가** — 주인(또는 아는 사람)이 보고 "우리 애다"? ← 가장 중요
2. 눈(크기·색·흰자)
3. 털색·무늬 자리
4. 귀 각도
5. 털결·미용 모양
6. 그림 깔끔함(초록 바탕·잘림·사진 같은 붓질 없음)

× 나온 것은 **유형별로 모아** 알려 주면 그 부위 규칙만 고친다(한두 장 보고 고치지 않는다 — 12/06 원칙). 15~20번은 "그리기 전에 사진 검사로 걸러야 하는 선"을 정하는 용도.

## 프롬프트 (이 아래를 그대로)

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

## 기본 에셋(견종 기본 그림)을 받을 땐 — 웃는 얼굴로

12/09 가르시아 "그게 맞다고 생각한다 · 기본 에셋들을 생성할 땐 그래도 웃는 게 맞겠지?": 사용자 사진 캐릭터는 표정을 사진대로(C19), 누구 것도 아닌 견종 기본 그림·예시 강아지는 모두 같은 작은 웃음으로 맞춘다(세트로 늘어놓았을 때 표정이 고르고 첫인상이 다정하게). 위 프롬프트에서 아래 두 줄만 바꿔 넣는다.

`MOUTH AND EXPRESSION:` 줄을 이것으로:

```
MOUTH AND EXPRESSION: every dog gets the same happy face - the mouth ge
```

마지막 확인의 표정 줄을 이것으로:

```
- A small soft smile with a little tongue tip, the dog's own lips and teeth kept?
```
