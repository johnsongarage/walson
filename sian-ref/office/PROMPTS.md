# 개 직원 — 책상에서 일하는 장면 프롬프트

2026-12-02 가르시아 "앞으로 개들이 일하는 상황이 많이 생길 거야, 이거 프롬프트로 만들어 줘. 직원들이 여러 명 배치될 거야."
화풍 견본: `ref-shiba-desk.png`(시바가 책상에서 서류 보는 도트 그림 — 받은 그림).

> **12/02 각도 바꿈** — 아지트 안에 넣을 그림은 맨 아래 "아지트 각도로 다시"(H·G2)를 쓴다. 아래 A~G의 정면 각도는 짤·역할 사진처럼 방 밖에서 쓰는 한 장에만.

## 어떻게 나눴나

직원이 여러 명이면 한 장에 여러 마리를 그리게 하면 안 된다 — 그림 AI는 개가 늘수록 얼굴·크기·화풍이 마리마다 달라진다.
그래서 **조각으로 받아 앱이 줄 세운다.** 모든 조각은 같은 카메라(정면, 살짝 위에서) · 같은 점 크기 · 같은 책상 높이 선.

| 판 | 무엇 | 몇 장 | 쓰는 곳 |
|---|---|---|---|
| A | 책상 한 벌(의자 + 책상, 사람·개 없음) | 한 번 | 직원 자리마다 같은 책상을 되풀이 |
| B | 직원 개 3×3(책상 뒤 윗몸 — 일하는 모습 9가지) | 견종(또는 우리 개)마다 한 장 | 책상 뒤에 끼움 |
| C | 책상 위 일거리 3×3(서류·노트북·햄버거 …) | 한 번 | 직원마다 다르게 올림 |
| D | 사무실 바탕(빈 방) | 한 번 | 맨 뒤 |
| E | 한 장 완성(지금 그림처럼 한 마리 한 책상) | 필요할 때 | 짤·역할 사진 한 장 |

앱에서 겹치는 차례: D 바탕 → (자리마다) A 의자 등판 → **A 책상 윗면** → B 개 → **A 책상 앞판** → C 일거리. 뒤 줄은 작게·위로.

### 앞발 두 개를 책상 위에(12/02 가르시아 "앞발 두 개를 책상 위로 올리는 포인트를 가져가고 싶어")

이 장면의 웃음 포인트라 모든 칸에서 지킨다 — **두 앞발은 늘 책상 윗면에 납작하게.** 물건은 들어 올리지 않고 책상 위(앞발 사이·밑)에 두거나 입·어깨로.

- 책상은 두 판으로 가른다: **윗면**(얇은 비스듬한 띠, 이미지 높이 54~62%)과 **앞판**(62% 아래).
- 개(B)는 윗면 **뒤에** 그리지 않고 **위에** 얹힌다 — 그리는 차례가 윗면 → 개 → 앞판이라, 앞발이 윗면 위에 올라가고 몸통 잘린 곳(62% 선)은 앞판 윗변에 딱 붙어 숨는다.
- 그래서 B 프롬프트는 "앞발을 54~62% 띠 안에, 발끝이 62% 선에 닿게"로 자리를 못 박는다. 칸마다 앞발 자리가 같아야 책상 하나에 어느 개를 끼워도 발이 책상 위에 놓인다.
- 발끝이 앞판 밖으로 살짝 걸치는 모습(견본 그림)까지 원하면, 받은 뒤 앱에서 앞발 부분만 오려 앞판 뒤에 한 번 더 그린다(앞발 덧그림) — 처음엔 하지 않고 띠 안에 두는 걸로 시작.

## 공통으로 지킬 것

- 붙이는 그림 첫째는 늘 화풍 견본 `ref-shiba-desk.png`. B는 둘째로 개 그림(우리 개 캐릭터 그림 또는 견종 도트).
- 판마다 **새 대화**(앞 그림을 닮아 간다). `[ ]`만 바꿔 끼우고 나머지 문장은 고치지 않는다.
- 바탕은 초록(#00FF00) — 직업 판(`job-sheet-sian.html`)과 같은 자르기 길. 초록·민트를 그림 안에 쓰지 않는다.
- 사진이 비쳐 나오면 같은 대화에 "Start over on a blank canvas. Remove every trace of the attached images."

### 화풍 문단(A~E 맨 위에 그대로)

```
Create a brand-new image from scratch. Attached images are references only — do not edit, trace or blend them.
STYLE (copy from the first attached image): chunky cozy pixel art — every pixel is a clear square block, a 1-block dark outline, simple 2–3 step block shading, warm slightly muted colors, no anti-aliasing, no smooth gradients, no painterly or vector look.
CAMERA: straight front view, camera slightly above, so the desk top is visible as a thin slanted surface — exactly the angle of the desk in the first image. Never a side view, never isometric.
SCALE: the whole square image is about 100 pixel blocks wide (the same block size as the first image).
```

---

## A. 책상 한 벌

```
[화풍 문단]
Draw ONE empty office workstation: a simple light-brown wooden desk seen from the front (the front panel fills the lower part, the top surface is a thin strip) and a dark-gray office chair behind it — only the chair's backrest shows above the desk, centered.
The desk is about 80 blocks wide. The desk top surface is a thin slanted strip between 54% and 62% of the image height; its front edge (where the front panel starts) is a straight horizontal line at exactly 62%. The chair backrest is about 34 blocks wide.
The desk top is completely EMPTY — no papers, no food, no computer, no objects at all.
No dog, no people, no text, no logos.
Background: one flat pure chroma green (#00FF00) everywhere, including the gap between the chair and the desk. Never use green, mint or teal anywhere on the furniture. Square image (1:1).
```

받으면 세 장으로 가른다(앱 쪽): 의자 등판 · 책상 윗면(54~62% 띠) · 책상 앞판(62% 아래). 62% 선 = 책상 앞 모서리 = 개 몸이 잘리는 선.

## B. 직원 개 3×3 — 책상 뒤 윗몸

`[견종 영어]` · 직원 옷은 `[옷]`(없으면 그 줄을 지운다). 9칸 일 목록은 아래 표에서 고르거나 바꾼다.

```
[화풍 문단]
Use the dog in the SECOND attached image as the only character reference (breed: [견종 영어]). Keep its face, eyes, coat colors, markings, ear shape and coat texture exactly.
Draw a sprite sheet of THIS SAME DOG working at an office desk: 3 columns x 3 rows, nine equal cells, read left to right and top to bottom.
In every cell the dog sits upright facing the viewer behind an invisible desk, seen from the chest up: draw ONLY the head, shoulders, chest and the two front legs reaching forward.
SIGNATURE POSE — in EVERY cell BOTH front paws rest flat ON TOP of the invisible desk, side by side about shoulder-width apart, like a human office worker with hands on the desk. The paws lie inside a band between 54% and 62% of the cell height, toes touching the 62% line. The paws are never lifted into the air.
The invisible desk front edge is a straight horizontal line at 62% of the cell height in every cell; nothing is drawn below that line — the chest simply ends there in a straight cut.
The dog is the same size and in the same spot in every cell (head centered, about 34 blocks wide at the shoulders).
[The dog wears [옷] on its body; the head, face and ears stay the real dog.]
Work things lie on the invisible desk top inside the same band, between or under the paws, or are held by the mouth or tucked at the shoulder — never held up in the paws. No desk, no chair, no other furniture.
Cell 1 - [일 1]
Cell 2 - [일 2]
Cell 3 - [일 3]
Cell 4 - [일 4]
Cell 5 - [일 5]
Cell 6 - [일 6]
Cell 7 - [일 7]
Cell 8 - [일 8]
Cell 9 - [일 9]
Every cell: one dog only, nothing touching the cell edges except the straight cut at the desk line.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no shadows, no motion lines, no sparkles.
Before finishing, check every cell: same dog, same size; BOTH front paws flat on the desk band, never in the air; cut straight at the 62% line. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere. Never use green, mint or teal on the dog, clothes or held things. Square image (1:1).
```

**기본 9칸(사무실 직원):**

| 칸 | 한국어 | 영어(그대로 붙임) |
|---|---|---|
| 1 | 서류 보기(견본 그림) | both paws pressing a spreadsheet paper flat on the desk, reading it with a calm focused face |
| 2 | 타자 | both paws on a small keyboard lying on the desk, typing fast, tongue slightly out in concentration |
| 3 | 전화 | a phone tucked between ear and shoulder, head tilted, both paws flat on the desk, very professional |
| 4 | 햄버거 | a burger lying on the desk between the paws, leaning down to take a big bite, cheeks puffed, eyes closed happily |
| 5 | 커피 | an iced coffee cup standing on the desk next to one paw, leaning in to sip through the straw, eyes half closed |
| 6 | 졸기 | asleep, chin resting on the two crossed paws on the desk, a little drool |
| 7 | 깜짝 | eyes wide and ears straight up, leaning back in shock, both paws still pressed flat on the desk |
| 8 | 뿌듯 | chin up, eyes closed proudly, paws neatly crossed on the desk like a boss |
| 9 | 퇴근 | a tiny backpack strap on one shoulder, both paws pushing on the desk as if about to stand up, sly grin |

다른 직업은 같은 틀에 줄만 바꾼다(예: 판사 — 망치 두드리기·서류 넘기기, 개발자 — 모니터 노려보기·에러에 깜짝).
직업 판 3×3(`job-sheet-sian.html`)은 온몸·오른쪽 보기라 이 판과 섞지 않는다 — 책상 장면은 이 판으로.

## C. 책상 위 일거리 3×3

```
[화풍 문단]
Draw a sprite sheet of small desk items: 3 columns x 3 rows, nine equal cells, each cell ONE item standing on an invisible desk top, seen from the same front-slightly-above angle.
Each item is small — sized for a desk about 80 blocks wide (a burger is about 12 blocks wide).
Cell 1 - an open binder with a printed spreadsheet (tiny red and blue marks, no readable text)
Cell 2 - a stack of four hardcover books
Cell 3 - two burgers side by side
Cell 4 - a red soda can (no logo, no letters)
Cell 5 - a small black flip phone lying flat
Cell 6 - a laptop, screen facing the viewer, screen glowing pale blue
Cell 7 - a steaming coffee mug
Cell 8 - a messy pile of papers
Cell 9 - a small potted plant (terracotta pot, brown-red leaves — no green)
No dog, no desk, no text, no letters, no logos, no shadows.
Background: one flat pure chroma green (#00FF00) everywhere. Never use green, mint or teal on any item. Square image (1:1).
```

## D. 사무실 바탕

```
[화풍 문단]
Draw an empty small office room seen from the front: a back wall with a big window (blue sky), a whiteboard with blank scribbles, a wall clock, and a plain floor. Leave the floor area in the lower 60% open and empty — no desks, no chairs, no furniture on the floor.
No dog, no people, no text, no letters, no logos. Fill the whole image edge to edge. Square image (1:1).
```

## E. 한 장 완성(지금 그림처럼)

```
[화풍 문단]
Use the dog in the SECOND attached image as the only character reference (breed: [견종 영어]). Keep its face, coat colors and markings exactly.
Draw ONE scene: the dog sits at an office desk like a human employee, seen from the front, chest up above the desk. SIGNATURE POSE: BOTH front paws rest flat on the desk top, side by side, never lifted. [일 — 위 B 표의 영어 한 줄].
Behind it a dark-gray office chair backrest. On the desk: [책상 위 물건 2~4개].
[The dog wears [옷].]
Plain white background (#FFFFFF), no room. No text, no letters, no logos, no watermark. Square image (1:1).
```

---

## 채운 판 — B · 시바(12/02 가르시아 "시바로 B 판 프롬프트 채워 줘")

붙이는 그림: 1. `ref-shiba-desk.png` 2. `icons/dot-dogs/shiba.webp`. 옷 없음. 받으면 `sian-ref/office/staff_shiba.webp`.

```
Create a brand-new image from scratch. Attached images are references only — do not edit, trace or blend them.
STYLE (copy from the first attached image): chunky cozy pixel art — every pixel is a clear square block, a 1-block dark outline, simple 2–3 step block shading, warm slightly muted colors, no anti-aliasing, no smooth gradients, no painterly or vector look.
CAMERA: straight front view, camera slightly above, so the desk top is visible as a thin slanted surface — exactly the angle of the desk in the first image. Never a side view, never isometric.
SCALE: the whole square image is about 100 pixel blocks wide (the same block size as the first image).
Use the dog in the SECOND attached image as the only character reference (breed: Shiba Inu). Keep its face, eyes, coat colors, markings, ear shape and coat texture exactly: red-orange short coat, cream-white cheeks, muzzle, eyebrow dots, throat and chest (urajiro), small upright triangle ears, dark almond eyes, black nose.
Draw a sprite sheet of THIS SAME DOG working at an office desk: 3 columns x 3 rows, nine equal cells, read left to right and top to bottom.
In every cell the dog sits upright facing the viewer behind an invisible desk, seen from the chest up: draw ONLY the head, shoulders, chest and the two front legs reaching forward.
SIGNATURE POSE — in EVERY cell BOTH front paws rest flat ON TOP of the invisible desk, side by side about shoulder-width apart, like a human office worker with hands on the desk. The paws lie inside a band between 54% and 62% of the cell height, toes touching the 62% line. The paws are never lifted into the air.
The invisible desk front edge is a straight horizontal line at 62% of the cell height in every cell; nothing is drawn below that line — the chest simply ends there in a straight cut.
The dog is the same size and in the same spot in every cell (head centered, about 34 blocks wide at the shoulders).
Work things lie on the invisible desk top inside the same band, between or under the paws, or are held by the mouth or tucked at the shoulder — never held up in the paws. No desk, no chair, no other furniture.
Cell 1 - both paws pressing a spreadsheet paper flat on the desk, reading it with a calm focused face
Cell 2 - both paws on a small keyboard lying on the desk, typing fast, tongue slightly out in concentration
Cell 3 - a phone tucked between ear and shoulder, head tilted, both paws flat on the desk, very professional
Cell 4 - a burger lying on the desk between the paws, leaning down to take a big bite, cheeks puffed, eyes closed happily
Cell 5 - an iced coffee cup standing on the desk next to one paw, leaning in to sip through the straw, eyes half closed
Cell 6 - asleep, chin resting on the two paws on the desk, a little drool
Cell 7 - eyes wide and ears straight up, leaning back in shock, both paws still pressed flat on the desk
Cell 8 - chin up, eyes closed proudly, paws neatly crossed on the desk like a boss
Cell 9 - a tiny backpack strap on one shoulder, both paws pushing on the desk as if about to stand up, sly grin
Every cell: one dog only, nothing touching the cell edges except the straight cut at the desk line.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no shadows, no motion lines, no sparkles.
Before finishing, check every cell: same dog, same size; BOTH front paws flat on the desk band, never in the air; cut straight at the 62% line. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere. Never use green, mint or teal on the dog or the work things. Square image (1:1).
```

---

## F. 사장 따라 하다 의자째 뒤로 넘어가기(12/02 가르시아 — 받은 쇼츠 "주인보다 더 편하게 누웠다가!" `ref-chair-recline-shorts.jpg` → "개가 사장 따라 하다가 의자가 뒤로 넘어가는 것도 구현해야 한다")

**흐름(4컷 + 시치미):** 사장님 의자에 앉음 → 사장처럼 뒤로 기댐(앞발 머리 뒤) → 쇼츠처럼 배 드러내고 쭉 누움(눈 감고 행복) → 의자가 스르륵 젖혀지다 넘어감(눈 번쩍) → 바닥에 의자째 벌러덩(네 발 하늘로) → 빼꼼 → 의자 세우고 시치미.

**나눔:** 넘어가는 움직임(젖혀짐·흔들·쿵)은 앱이 그림을 의자 뒷바퀴를 축으로 돌려서 — 그림 AI는 표정·자세만. 떨어지는 중간을 AI에 여러 장 그리게 하면 의자·개 크기가 장마다 달라진다.
그래서 칸 1~4·8·9는 **의자 바퀴 자리를 같은 곳에** 못 박는다(앱이 그 점을 축으로 돌림).

**보는 방향:** 옆(오른쪽 보기 — 직업 판과 같은 방향). 정면이면 뒤로 넘어가는 게 화면 안쪽이라 안 읽힌다 — 옆에서 봐야 의자가 왼쪽 뒤로 넘어가는 게 보인다.

붙이는 그림: 1. `ref-shiba-desk.png`(화풍) 2. 개 그림. 받으면 `sian-ref/office/chair_견종.webp`.

```
Create a brand-new image from scratch. Attached images are references only — do not edit, trace or blend them.
STYLE (copy from the first attached image): chunky cozy pixel art — every pixel is a clear square block, a 1-block dark outline, simple 2–3 step block shading, warm slightly muted colors, no anti-aliasing, no smooth gradients, no painterly or vector look.
SCALE: the whole square image is about 100 pixel blocks wide (the same block size as the first image).
Use the dog in the SECOND attached image as the only character reference (breed: [견종 영어]). Keep its face, eyes, coat colors, markings, ear shape and coat texture exactly.
Draw a sprite sheet of THIS SAME DOG and ONE black high-back office chair with five wheels and a reclining backrest: 3 columns x 3 rows, nine equal cells, read left to right and top to bottom.
VIEW: side view in every cell — the chair seat faces RIGHT, the backrest is on the LEFT, so when the chair tips over backward it falls toward the LEFT. Never mirror a cell.
The chair is exactly the same size and design in every cell. In cells 1, 2, 3, 4, 8 and 9 the chair's wheel base sits at the same spot: centered, its bottom at 88% of the cell height.
Cell 1 - sitting upright in the chair like a strict boss, front paws on the armrests, serious face
Cell 2 - leaning back with both front paws behind its head, smug half-closed eyes, backrest slightly reclined
Cell 3 - fully reclined, lying on its back across the reclined chair like a human napping, belly up, front paws dangling, mouth open, eyes closed in bliss
Cell 4 - the same reclined pose but eyes suddenly wide open in panic, front paws flailing forward, the whole chair tilted back about 25 degrees on its back wheels
Cell 5 - mid-fall: the chair tipped back about 60 degrees toward the left, ears flying up, mouth open in an "oops" face
Cell 6 - crashed: the chair lying flat on its back on the floor (backrest on the floor at the left, wheels pointing right), the dog still in the seat on its back with all four legs up in the air, dazed swirly eyes
Cell 7 - only the head and two front paws peeking up from behind the fallen chair, embarrassed face
Cell 8 - standing on the floor next to the upright chair, pushing it back up with both front paws, ears down
Cell 9 - sitting upright in the chair again, nose up and eyes closed, pretending nothing happened
Every cell: one dog and one chair only, nothing touching the cell edges. No desk, no other furniture, no floor line.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no shadows, no motion lines, no sparkles, no dizzy stars.
Before finishing, check every cell: same dog, same chair size and design; side view with the backrest on the left; in cells 1–4, 8, 9 the wheels are at the same spot. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, including the gaps in the chair. Never use green, mint or teal on the dog or the chair. Square image (1:1).
```

**앱이 할 것(그림을 받은 뒤):** 칸 2 → 칸 3으로 넘기며 뒤로 기댐 · 칸 3을 뒷바퀴 축으로 천천히 0→12° 젖힘(흔들흔들 두 번) · 칸 4로 바꾸며 25°에서 멈칫 · 칸 5로 휙 · 칸 6 쿵(먼지·화면 살짝 흔들림 — 앱이 그림) · 칸 7 빼꼼 · 칸 8 세우기 · 칸 9 시치미. 별·어지러움 선은 앱이 그린다.
**쓰는 곳(제안):** [아지트] 사장님 책상에 앉은 동안 가끔(또는 세 번 톡톡톡 — 꼬리콥터와 같은 손짓) · 개 직원 사무실의 사장 자리 · 짤.

---

## G. 개사장 의자 낮잠 2×2(12/02 가르시아 "개사장은 의자에 앉은 사진이 없다는 게 함정 — 의자에 기대앉아 팔을 기댄 사진이 필요 · 의자가 뒤로 꺾이며 자다가 넘어가는 건 안 보여도, 책상 뒤로 강아지가 안 보이게 하면 충분한 연출")

정면 · 의자 포함 · 네 칸 모두 **의자와 앉은 자리가 같은 곳**(앱이 의자째 젖히고 책상 뒤로 떨어뜨림 — 넘어지는 모습은 안 그림).
자르기 `dog-sheet.js` `'chair'`(lean · nap · wide · smug). 시안 `boss-nap-sian.html`. 받으면 `sian-ref/office/chair_견종.webp`.
붙이는 그림: 1. `ref-shiba-desk.png`(화풍) 2. 개 그림(시바면 `icons/dot-dogs/shiba.webp`).

```
Create a brand-new image from scratch. Attached images are references only — do not edit, trace or blend them.
STYLE (copy from the first attached image): chunky cozy pixel art — every pixel is a clear square block, a 1-block dark outline, simple 2–3 step block shading, warm slightly muted colors, no anti-aliasing, no smooth gradients, no painterly or vector look.
Use the dog in the SECOND attached image as the only character reference (breed: Shiba Inu). Keep its face, eyes, coat colors, markings, ear shape and coat texture exactly: red-orange short coat, cream-white cheeks, muzzle, eyebrow dots, throat and chest (urajiro), small upright triangle ears, dark almond eyes, black nose.
Draw a sprite sheet: 2 columns x 2 rows, four equal cells. In every cell THIS SAME DOG sits in ONE big black leather executive office chair, seen straight from the front: tall padded backrest behind the dog rising above its head, two padded armrests on both sides.
POSE in every cell: the dog sits deep in the chair like a human boss, leaning back against the backrest, BOTH front legs resting along the armrests with the paws hanging over the armrest ends. Hind legs are hidden by the seat.
The chair is exactly the same size, design and position in every cell (centered, backrest top at 12% of the cell height, seat at 72%). Draw the chair down to the seat only — no chair legs, no wheels, nothing below the seat.
Cell 1 (top left) - LEAN: relaxed and smug, half-closed eyes, a tiny satisfied smile, like a boss after a big meal.
Cell 2 (top right) - NAP: fast asleep in the same pose, head tilted to one side against the backrest, eyes shut, mouth slightly open, a little drool.
Cell 3 (bottom left) - WIDE: suddenly wide awake in panic, eyes huge, ears straight up, paws gripping the armrests.
Cell 4 (bottom right) - SMUG: sitting up straight, nose in the air, eyes closed, pretending nothing happened.
The dog is the same size and in the same spot in every cell; only the face, head tilt and ears change.
No desk, no other furniture, no floor, no text, no letters, no "Zzz", no sound-effect words, no grid lines, no frames, no shadows, no motion lines, no sparkles.
Before finishing, check every cell: same chair in the same place, both front legs along the armrests, nothing drawn below the seat. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, including gaps between the dog and the chair. Never use green, mint or teal on the dog or the chair. Square image (1:1).
```

**앱이 할 것:** LEAN으로 앉아 있다 → NAP으로 바꾸며 의자째 뒤로 젖혀짐(정면이라 세로로 납작해지며 조금씩 가라앉음, "Zzz"는 앱이 그림) → 흔들 → WIDE로 멈칫 → 책상 뒤로 휙 사라짐 → "꽈당"·먼지·책상 흔들림(넘어진 모습은 안 보임) → 머리만 빼꼼 → SMUG로 다시 앉아 시치미.

---

## 아지트 각도로 다시(12/02 가르시아 "책상을 거의 정면으로 보고 있어 — 실제로 아지트에서는 각도가 사이드인 걸 고려해 줘")

받은 B 판(정면, `staff_shiba_front.webp`로 보관)을 아지트 사장님 책상(`desk_boss`, 비스듬한 3/4 각도)에 끼워 보니,
책상 윗면 뒤 모서리가 오른쪽 아래로 기울어(2:1, 약 27°) 가로로 잘린 개는 **앞발이 책상에 먹힌다** — 이 장면의 웃음 포인트가 사라짐.
개 그림만 받아 앱이 책상과 맞추는 방식은 각도가 있으면 발 자리를 못 맞춘다. 그래서 **책상·의자·개를 한 칸에 같이 그리게** 바꾼다
(앞발이 책상 윗면 위에 제대로 놓임). 여러 직원 = 이 칸을 방 바닥 칸에 여러 개 놓기(뒤 줄부터 그림). 정면 판은 방 밖 짤·역할 사진(E)용으로 둔다.

붙이는 그림(차례 그대로): 1. `ref-shiba-desk.png`(화풍) 2. 개 그림(시바면 `icons/dot-dogs/shiba.webp`) 3. `ref-azit-angle.png`(아지트 사장님 책상 — 각도 견본).
화풍 문단의 CAMERA 줄은 아래로 바꾼다:

```
CAMERA (copy from the THIRD attached image): the exact same three-quarter top-down angle as the desk in the third image — the desk's long front side faces the lower left, the desk top is a parallelogram whose long edges slope down to the right at about 27° (2 blocks across for 1 block down), the chair sits behind the desk at the upper right. Never a straight front view, never a side view.
```

### H. 직원 자리 3×3 — 시바(받으면 `sian-ref/office/staff_shiba.webp`)

```
Create a brand-new image from scratch. Attached images are references only — do not edit, trace or blend them.
STYLE (copy from the first attached image): chunky cozy pixel art — every pixel is a clear square block, a 1-block dark outline, simple 2–3 step block shading, warm slightly muted colors, no anti-aliasing, no smooth gradients, no painterly or vector look.
CAMERA (copy from the THIRD attached image): the exact same three-quarter top-down angle as the desk in the third image — the desk's long front side faces the lower left, the desk top is a parallelogram whose long edges slope down to the right at about 27° (2 blocks across for 1 block down), the chair sits behind the desk at the upper right. Never a straight front view, never a side view.
Use the dog in the SECOND attached image as the only character reference (breed: Shiba Inu). Keep its face, eyes, coat colors, markings, ear shape and coat texture exactly: red-orange short coat, cream-white cheeks, muzzle, eyebrow dots, throat and chest (urajiro), small upright triangle ears, dark almond eyes, black nose.
Draw a sprite sheet: 3 columns x 3 rows, nine equal cells. Every cell shows ONE employee workstation from that angle: a small plain light-brown wooden office desk (about 60% of the cell wide, simpler and smaller than the desk in the third image, no drawers, nothing on it except the work thing named below) and a dark-gray office chair behind it at the upper right.
THIS SAME DOG sits in the chair behind the desk, body turned to face the lower left across the desk, face toward the viewer.
SIGNATURE POSE — in EVERY cell BOTH front paws rest flat ON the desk top near its back edge, side by side, following the slant of the desk (the left paw a little higher than the right paw), like a human office worker with hands on the desk. The paws are never lifted into the air. The desk hides the dog below the chest.
The desk and chair are exactly the same size, design and position in every cell; the dog is the same size in every cell.
Cell 1 - both paws pressing a spreadsheet paper flat on the desk, reading it with a calm focused face
Cell 2 - both paws on a small keyboard lying on the desk, typing fast, tongue slightly out in concentration
Cell 3 - a phone tucked between ear and shoulder, head tilted, both paws flat on the desk, very professional
Cell 4 - a burger lying on the desk between the paws, leaning down to take a big bite, cheeks puffed, eyes closed happily
Cell 5 - an iced coffee cup standing on the desk next to one paw, leaning in to sip through the straw, eyes half closed
Cell 6 - asleep, chin resting on the two paws on the desk, a little drool
Cell 7 - eyes wide and ears straight up, leaning back in shock, both paws still pressed flat on the desk
Cell 8 - chin up, eyes closed proudly, paws neatly crossed on the desk like a boss
Cell 9 - a tiny backpack strap on one shoulder, both paws pushing on the desk as if about to stand up, sly grin
Every cell: one dog, one desk, one chair; nothing touching the cell edges. No floor, no rug, no wall.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no shadows on the ground, no motion lines, no sparkles.
Before finishing, check every cell: same angle as the third image (desk front faces the lower left, not the viewer); BOTH front paws flat on the desk top, never in the air; same desk and chair in the same spot. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, including the gaps between the desk, chair and dog. Never use green, mint or teal on the dog, furniture or work things. Square image (1:1).
```

### G2. 개사장 의자 낮잠 2×2 — 시바(받으면 `sian-ref/office/chair_shiba.webp`, G 대신)

사장님 책상은 아지트에 이미 있는 그림이라 **그 책상 그대로** 그리게 한다(세 번째 그림). 네 칸 모두 책상·의자가 같은 곳이라 앱은 칸만 바꿔 끼우고,
낮잠 → 책상 뒤로 사라짐 → 꽈당은 앱이(개만 책상 윗면 아래로 내려가 가려짐 · 책상 흔들림 · 먼지).

```
Create a brand-new image from scratch. Attached images are references only — do not edit, trace or blend them.
STYLE (copy from the first attached image): chunky cozy pixel art — every pixel is a clear square block, a 1-block dark outline, simple 2–3 step block shading, warm slightly muted colors, no anti-aliasing, no smooth gradients, no painterly or vector look.
CAMERA (copy from the THIRD attached image): the exact same three-quarter top-down angle as the desk in the third image — the desk's long front side faces the lower left, the desk top is a parallelogram whose long edges slope down to the right at about 27° (2 blocks across for 1 block down), the chair sits behind the desk at the upper right. Never a straight front view, never a side view.
Use the dog in the SECOND attached image as the only character reference (breed: Shiba Inu). Keep its face, eyes, coat colors, markings, ear shape and coat texture exactly: red-orange short coat, cream-white cheeks, muzzle, eyebrow dots, throat and chest (urajiro), small upright triangle ears, dark almond eyes, black nose.
Draw a sprite sheet: 2 columns x 2 rows, four equal cells. Every cell shows the SAME executive desk and black leather chair as in the third image (same design, same angle, same size and position in every cell; desk top empty except a small gold name plate with no letters).
THIS SAME DOG sits deep in the black chair behind the desk like a human boss, leaning back against the tall backrest, body turned to face the lower left, BOTH front legs resting along the chair's armrests. The desk hides the dog below the chest.
Cell 1 (top left) - LEAN: relaxed and smug, half-closed eyes, a tiny satisfied smile, like a boss after a big meal.
Cell 2 (top right) - NAP: fast asleep, head tilted back and to one side against the backrest, eyes shut, mouth slightly open, a little drool.
Cell 3 (bottom left) - WIDE: suddenly wide awake in panic, eyes huge, ears straight up, paws gripping the armrests.
Cell 4 (bottom right) - SMUG: sitting up straight, nose in the air, eyes closed, pretending nothing happened.
The dog is the same size and in the same spot in every cell; only the face, head tilt and ears change.
No floor, no rug, no wall, no text, no letters, no "Zzz", no sound-effect words, no grid lines, no frames, no motion lines, no sparkles.
Before finishing, check every cell: same desk and chair at the same angle and place as the third image; both front legs along the armrests. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere. Never use green, mint or teal on the dog or the furniture. Square image (1:1).
```

---

## I. 가르시아 판 — 사장님 책상째 9포즈(12/02 가르시아가 직접 받은 판, 프렌치불독·정장 → `boss_frenchie_src.webp`)

붙인 그림: 강아지 에셋 + 책상 그림. 흰 바탕이지만 책상·개 둘레가 진한 테두리라 가장자리부터 흰색을 지우면 깔끔히 빠진다.
받은 판은 책상 바퀴(왼쪽 아래)에 맞춰 줄 세워 `boss_frenchie.webp`(3×3, 칸 560×660, 책상 왼쪽 x20 · 바퀴 y640)로 — 아홉 책상이 거의 1점 안으로 겹쳐 **칸만 바꿔 끼우면 사장님만 바뀐다**(시안 `boss-work-sian.html`).
H 판보다 이쪽이 잘 나왔다 — 앞으로 책상 장면은 이 틀로. 칸마다 명패·컵이 있다 없다 하는 건 다음엔 "the desk items (nameplate, papers, mug) stay identical in every cell unless the action replaces them"을 더해 막는다.
이 책상은 앱 `desk_boss`보다 짧고 깊다 — 방에 넣으려면 같은 대화에서 빈 의자판(개 없음) 한 장을 더 받아 `desk_boss`를 바꾸는 게 맞다(빈 책상 ↔ 앉은 책상이 튀지 않게).

```
Create a brand-new image from scratch on a solid pure white background (#FFFFFF). Attached images are references only — do not edit, trace or blend them.
STYLE: chunky cozy pixel art — every pixel is a clear square block, a 1-block dark brown outline around every object and character, simple 2–3 step block shading, warm slightly muted palette, no anti-aliasing, no smooth gradients, no painterly or vector look.
LAYOUT: a 3 columns x 3 rows sprite sheet of nine equal isometric scenes, read left to right and top to bottom, with generous white margin around each scene and no grid lines, frames, text, letters, numbers, or sound-effect words.
CAMERA & FURNITURE: every cell uses the exact same isometric 3/4 view of a warm wood executive desk with a golden-brown nameplate plaque on the front edge, white papers on top, and a blue ceramic coffee mug, with a dark charcoal padded executive office chair behind the desk.
CHARACTER: in all 9 cells, the SAME [BREED_AND_APPEARANCE, e.g., cream-colored Maltipoo with fluffy curly fur, dark round eyes, black nose, and floppy ears] sits upright in the office chair behind the desk, wearing [BOSS_OUTFIT, e.g., a dark charcoal business suit with a white dress shirt and red silk tie]. Keep the dog's breed, coat color, markings, ear shape, face, and boss outfit consistent across all 9 cells.
Actions in the 9 cells (left to right, top to bottom):
1. Top-left: typing on a gray keyboard on the desk with a focused expression.
2. Top-center: wearing round glasses and holding an open book with both front paws.
3. Top-right: stretching both front paws high up with a big happy open-mouth yawn/cheer.
4. Middle-left: curled up fast asleep on top of the desk and keyboard.
5. Middle-center: sitting tall with a serious boss expression and both front paws resting neatly on the desk.
6. Middle-right: holding a vintage cream rotary telephone handset to one ear with a front paw while talking.
7. Bottom-left: waving one front paw cheerfully toward a small desk webcam/ring-light in front of the desk.
8. Bottom-center: happily eating a big roasted drumstick on a white plate sitting on the desk.
9. Bottom-right: leaning over the desk reading a wide-open newspaper or report.
Pure white background (#FFFFFF) everywhere, no floor, no walls, no cast shadows, no sparkles. Square image (1:1).
```

### 빈 책상 판(12/02 가르시아가 같은 대화에서 받은 — 같은 아홉 칸에서 개만 지움 → `boss_empty_src.webp` → `boss_empty.webp`)

앉은 판과 같은 자리로 거의 1점 안에 겹친다(가운데 칸 비교: 다른 곳은 개뿐). 1·3·4·5·7 칸은 깨끗, 2·6·8·9는 물건 든 앞발이 둥둥 남아 안 씀.
쓰는 곳: 가운데 칸(명패만) = 방에 놓는 빈 사장님 책상 · 앉은 칸 ↔ 같은 칸 빈 책상 = 앉기·사라지기.
**꽈당 낮잠은 새 그림 없이 된다**(`boss-work-sian.html` [꽈당 낮잠]): 엎드려 잠(4) + Zzz → 같은 칸 빈 책상(키보드만 남음 — 책상 뒤로 미끄러짐) → 꽈당·흔들림·먼지 → 결재 대기(5)로 시치미. G·G2 판은 받지 않아도 된다.
