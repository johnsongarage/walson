# 우리 개 변환 시뮬레이션 — 서버 프롬프트 그대로 (12/08)

가르시아가 Gemini에서 직접 돌려 보는 판. 아래 "프롬프트"는 서버 `supabase/functions/dog-sheet/index.ts` `CHAR`를 견종 힌트 없이 그대로 펼친 것(12/06 ⑫ 2판). 서버를 고치면 이 파일도 다시 뽑는다.

## 서버와 똑같이 돌리는 법
- 모델: Gemini 이미지 모델(서버 `gemini-nano-banana-2.1`, 나노바나나). Gemini 앱보다 **AI Studio**가 서버와 가까움(앱은 자기 말을 덧붙일 수 있음).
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
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Likeness to this one dog comes first, the cartoon style second, cuteness last. Follow every rule below strictly. Copy THIS dog, not the typical look of its breed: where this dog differs from its breed, follow the photo.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, gaze, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: age, haircut, fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, angle and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
AGE: a puppy stays a puppy - a big head, a short round muzzle, large paws, short legs and a soft round body. An adult stays an adult.
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same size, shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. Keep a dark rim around the eyes if the photo has one. One small white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
GAZE: the eyes look straight out at the viewer, the pupils centered in the eyes, exactly as a dog looking into the camera.
AREA ABOVE THE EYES AND FOREHEAD: one even color, the same as the fur right next to it. The only lighter or darker area allowed here is a marking the photo clearly shows - a white stripe or blaze keeps the photo's exact position and width. Everything else above the eyes is plain fur color.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose, a tongue tip or teeth peeking out at their real small size and on the same side. A mouth that is even on both sides in the photo stays even on both sides. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo.
EARS: copy each ear's real angle, not the breed's usual ear: fully upright, sticking out sideways, half up with folded tips, folded, floppy, or hidden in the fur. The same size and tip shape, inner ear color as in the photo. Ears hidden inside a rounded haircut stay hidden - the head and the ears are one shape.
COAT COLORS: copy every color area, patch, mask, saddle, spot and white blaze in the same place and the same size. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
HAIRCUT AND FUR VOLUME: the outline follows the dog's real silhouette and haircut. A round pom-pom head stays one big round ball wider than the neck; a trimmed body or trimmed legs stay as slim as cut. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek.
FUR TEXTURE - draw by the coat type in the photo:
- fluffy double coat: medium-sized pointed fur tufts all around the outline, head fur flowing into the chest as one continuous puff;
- curly or cotton coat (poodle, bichon, doodle): the outline is made of many small soft round curls, with a few curl marks inside; no pointed tufts;
- wiry coat: short rough jagged tufts, beard and eyebrows only if the photo shows them;
- long silky coat: long smooth flowing locks that fall downward;
- short coat or puppy fuzz: a clean smooth outline, at most a few small soft tufts at the cheeks and chest.
Only the curly coat has round bumps on its outline. No coat has thin needle hairs.
BODY AND LEGS: the same build and leg length - stocky, slim, long-backed or tall as in the photo. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor). If the photo does not show the tail, draw a short simple tail in the body's color.
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color, the same width and the same coverage - thin harness straps stay thin straps, a chest vest stays a chest vest, never a full body suit. Never draw a leash or lead; fill in the fur it covered. Add no collar, bow or accessory that is not in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- Soft dark-brown outline of even width around the whole dog, slightly thinner at fur tufts.
- Flat colors with two or three tones per color area; soft simple shading only. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- The head about 10 to 20 percent bigger than real, everything else true to the dog.
- Few, clear shapes: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the head turned to face the viewer so both eyes and the whole mouth show, the eyes looking straight at the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Same age look as the photo (puppy or adult)?
- Eyes: same size, color and openness as the photo, looking straight at the viewer; white of the eye only if the photo shows it?
- Above the eyes: plain fur color, except a marking the photo clearly has?
- Nose color, mouth, teeth, tongue and lips the same as the photo?
- Each ear at the same angle as in the photo?
- Haircut silhouette, fur volume, tail and clothes (strap width, coverage) the same as the photo?
- Fur drawn by the coat type rule: round curls only for a curly coat, no needle hairs?
- A clean cartoon, not a photo-like painting?

```
