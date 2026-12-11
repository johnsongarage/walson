# 소프트 카툰 톤 직업 강아지 프롬프트 (2026-12-06 가르시아 "강아지들도 소프트카툰톤으로 · 기본 사진부터 → 그걸로 3x3 · 개사장·개요리사까지")

기본 한 장은 옷 안 입은 맨 강아지·정면(12/06 "옷 안 입은 프롬프트로" — 옷은 ②에서 입힘, 맨 강아지 한 장을 개사장·개요리사가 같이 써도 됨; 12/06 가르시아 "정면이 맞지 않나?" — 캐릭터 기준·얼굴이 잘 보이고, 사진 강아지·타는 소품 얼굴 창과 같은 방향). 3×3은 앉기·신남만 정면, 걷기·일·반응은 오른쪽.
순서: ① 기본 한 장(견종마다) → 마음에 들 때까지 다시 → ② 그 한 장을 첨부해 3×3.
견종: 개사장 = 포메·말티푸, 개요리사 = 보더콜리·닥스 (지금 앱에 있는 넷 — `sian-ref/job/job_*.webp`).
첨부: ①엔 지금 직업 판(`sian-ref/job/job_boss_pom.webp` 등)을 '이 개' 참고로, ②엔 ①에서 고른 기본 한 장.
칸 차례는 지금 판과 같다(o_sit o_walk o_happy / w1 w2 w3 / r_proud r_oops r_tired) — `_dev/job-sheet-cuts.py`가 그대로 자른다.

## ① 기본 한 장

```
Use the dog in the attached image only as a reference for WHO the dog is (breed, coat colors, markings, ear shape, face). Ignore its pixel-art style completely.

Draw ONE new character illustration of this same dog: {BREED}, with NO clothes - no outfit, no collar, no accessories, just the dog and its natural coat.

STYLE - soft cartoon: smooth clean vector-like shapes, NO pixels, NO pixel art. A soft rounded dark-brown outline (not black), medium thickness, even all around. Flat warm colors with one soft shade tone and one gentle highlight - no hard cel bands, no texture, no gradients that look like 3D. Chibi proportions: big rounded head (about 45% of the height), big glossy eyes with one small white highlight, small nose, tiny smile, short chunky legs with round paws. The fur is shown with a few soft tuft shapes on the outline (cheeks, chest, tail), not with many thin hair strokes. Simple enough to still read clearly when shown only 110 pixels tall on a phone - no tiny details, no thin lines.
Mood: cute, warm, a little funny - like a character from a cozy room-decorating game.

POSE: FRONT VIEW - sitting upright on the ground facing the viewer straight on, both eyes, both ears and both front paws visible, symmetrical, calm content face.
Never draw a leash, harness or collar.

One dog only, full body, centered, generous empty margin. No text, no frame, no ground line, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1).
```

| 칸 | {BREED} | {OUTFIT}(②에서) |
|---|---|---|
| 개사장 포메 | a Pomeranian | a neat dark navy business suit jacket over a white shirt collar with a red necktie |
| 개사장 말티푸 | a Maltipoo | a neat dark navy business suit jacket over a white shirt collar with a red necktie |
| 개요리사 보더콜리 | a Border Collie | a white double-breasted chef's jacket with two rows of buttons, a small red neckerchief and a tall white chef's hat |
| 개요리사 닥스 | a Dachshund | a white double-breasted chef's jacket with two rows of buttons, a small red neckerchief and a tall white chef's hat |

## ② 3×3 (①에서 고른 한 장 첨부)

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors. The reference has no clothes; in this sheet the dog wears the outfit below.

Draw a sprite sheet of THIS SAME CHARACTER: 3 columns x 3 rows, nine equal cells, read left to right, top to bottom.
THE OUTFIT: in all nine cells the dog wears {OUTFIT} (the clothes fit a dog's body; the head, face and ears stay the real dog), exactly the same details in every cell. DIRECTION: cells 1 and 3 face the viewer straight on (front view, like the reference); every other cell faces RIGHT (side or three-quarter view, the head may turn a little toward the viewer); never mirror a cell. The character is the same size in every cell. Keep the soft cartoon style of the reference - no pixels, no pixel art.
Props: only small hand-held things named below, held in the front paws or on the ground next to the dog - no furniture, no desk, no counter, no room.

Row 1 - EVERYDAY:
Cell 1 - SIT: front view, sitting upright, calm content face (the same pose as the reference).
Cell 2 - WALK: walking to the right mid-stride, one front paw lifted, cheerful face.
Cell 3 - HAPPY: front view, standing on all four legs, big happy open-mouth smile, ears perked.
Row 2 - THE JOB:
{WORK}
Row 3 - REACTIONS (every face different and funny):
{REACT}

Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no ground line, no shadows, no motion lines, no sparkles.
Before finishing, check every cell: same outfit in all nine, same dog and style as the reference, cells 1 and 3 face front and the rest face right. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient. Never use green, mint or teal on the dog, the clothes or the props.
Square image (1:1).
```

### 개사장 {WORK} · {REACT}
```
Cell 4 - reading a single sheet of paper held up in its front paws, one eyebrow raised, very serious.
Cell 5 - stamping a sheet of paper on the ground with a big red rubber stamp, the stamp paw raised high for a strong hit.
Cell 6 - holding an old-fashioned telephone receiver to its ear, chin up, talking importantly.
```
```
Cell 7 - PROUD: chest out, one front paw raised high like a thumbs-up, a smug confident grin.
Cell 8 - OOPS: sheets of paper flying up all around it, a panicked face with wide eyes.
Cell 9 - TIRED: sitting and nodding off, eyes closed, head drooping forward, the tie loose.
```

### 개요리사 {WORK} · {REACT}
```
Cell 4 - stirring a small cooking pot on the ground with a long wooden spoon held in its front paws.
Cell 5 - tossing a small frying pan held in its front paws, a few carrot slices flying in the air above the pan.
Cell 6 - sniffing the white steam rising from the small pot (steam white and light gray, never green), eyes closed, blissful face.
```
```
Cell 7 - PROUD: a chef kiss gesture: one front paw at its lips, eyes closed, delighted.
Cell 8 - OOPS: covered in white flour from head to chest, a small cloud of flour around it, blinking in surprise.
Cell 9 - TIRED: slumped sitting on the ground, the chef hat tipped over one eye, tongue out panting.
```

## ③ 기본 견종 3×3 — 1판(예전, 걷기 두 칸 · 12/07 ③ 2판 콩콩이로 바꿈) (옷 없음 — ①에서 고른 한 장 + 걸음 안내 그림 `sian-ref/dog-sheet/pose-guide-3x3.png` 첨부)

칸 차례는 앱 기본 3×3(`dog-sheet.js` '3x3')과 같다: sit1 · sit2(갸웃) · sleep / walk1 · walkmid · poop / happy · growl · belly.
앉기만 정면(12/06 가르시아 "정면이 맞지 않나?"), 걷기·똥 자세·으르렁은 오른쪽.

```
Use the dog in the FIRST attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings. No clothes, no collar, no accessories in any cell.

Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells, read left to right, top to bottom. The dog is the same size in every cell. Keep the soft cartoon style of the reference - no pixels, no pixel art. Never mirror a cell.

Row 1:
Cell 1 - SIT: front view, sitting upright facing the viewer, calm content face (the same pose as the reference).
Cell 2 - TILT: sitting, head tilted to one side, curious face, looking at the viewer.
Cell 3 - SLEEP: lying curled up on the ground, eyes closed, peaceful.

Row 2 - side view facing RIGHT. The SECOND attached image is only a POSE GUIDE for this row: three stick-figure dogs from left to right = walk frame A, walk middle frame, potty squat. Thick black lines are the near-side legs, thin gray lines the far-side legs; put the dog's legs there, but never copy the lines, circles or colors of the guide.
Cell 4 - WALK FRAME A, legs open: the near front leg reaches forward and the far front leg is back under the belly; the near back leg stretches backward behind the hips and the far back leg is forward under the belly.
Cell 5 - WALK MIDDLE FRAME, legs gathered: the near front leg and the far back leg stand straight under the body; the other two are lifted, bent and passing forward.
Cells 4 and 5 alternate as the walk: head, face, ears, tail, body, size and position stay identical; only the legs change. Happy face, mouth open in a small smile.
Cell 6 - POTTY: the squatting posture a dog uses to go potty, back rounded, rear end low, back legs tucked forward, tail raised, calm focused face. Do not draw any poop.

Row 3:
Cell 7 - HAPPY: standing, big smile with mouth open, tongue out, tail up, ears perked.
Cell 8 - GROWL: standing, side view facing right, body braced and leaning forward, nose slightly wrinkled, upper lip lifted a little so only a tiny tip of teeth shows, frowning eyes - a small dog acting tough, still cute, never scary.
Cell 9 - BELLY: lying on its side rolled slightly back so the belly shows, front paws bent up in the air, head upright and turned to look at the viewer with a happy face; the belly in a lighter shade of the coat.

All four legs have the dog's own fur color; the far-side legs are only a slightly deeper shade of it. Legs as furry as the reference, with round paws.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no ground line, no shadows, no motion lines, no sparkles, no hearts, no zzz.
Before finishing, check every cell: same dog and style as the reference, no clothes, cell 1 faces front, row 2 faces right. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient. Never use green, mint or teal on the dog.
Square image (1:1).
```

## ③ 6판 — 몸 자세만 3×3 (12/09 가르시아 "3x3을 이걸로 가기로 하지 않았냐" — 시츄 판 구성) — 첨부: ⑬ 정면 한 장 · 지금 쓰는 판

얼굴은 ⑮ 감정 판이 맡으니 3×3은 몸 자세만: 잠 · 엎드림(정면) · 놀자 자세 / 서기 · 킁킁 · 응가 / 두 발 서기(정면) · 으르렁 · 배 보이기 — 옆모습은 모두 오른쪽.
자르기 이름 `pose9`(`_dev/softcartoon-cut.py`): sleep · lie · bow · stand · sniff · poop · beg · growl · belly. 감정 판은 `face9`: base · smile · oops · proud · tilt · sleepy · bark · sulk · yawn.
프롬프트는 ③ 5판 후보 규칙에 칸만 바꿔 끼운 것(12/09 채팅으로 전달 — 시츄 판을 만든 원래 프롬프트는 받으면 여기에).
결과: 포메(`sian-ref/softcartoon/pom_pose9.webp`) 한 번에 통과 — 귀·털 양 아홉 칸 같음. 응가 칸은 쪼그림보다 앉은 모습에 가까움.
비글(`beagle_pose9.webp`) 통과 — 응가 칸도 쪼그림으로 옴.

### ③ 7판 — 앉은 그림 기준으로 다시 (12/10 사용자 말 "앉아 있을 때랑 걸을 때랑 달라 보여" → 가르시아 "1번으로 프롬프트 만들어줘") — 첨부: ⑬ 앉은 그림(`icons/soft/dex/<견종>`) · 지금 몸 자세 판
6판은 ⑬을 따로 받아 붙인 것이라 서기·옆모습 칸이 머리 작고 다리 긴 개가 됨(포메·시바는 색도 옅음). 7판은 ⑬을 유일한 기준(머리 비율·짧은 몸·색·얼굴·작은 웃음)으로, 6판 판은 칸 차례·자세만. 칸 차례·자르기 이름은 6판 그대로.
12/10 고침(가르시아 "동작에 표정이 굳어 있어" — 비글): ⑬의 차분한 얼굴을 모든 칸에 베끼게 해서 표정이 굳음 → 얼굴은 생김새(눈·코·주둥이 길이·무늬)만 ⑬, 표정은 칸마다(엎드림 혀 끝 · 인사 활짝·혀 · 서기 작은 웃음·혀 끝 · 조르기 갸웃·활짝 · 배 눈 감고 활짝 · 킁킁 집중 · 응가 수줍게), 옛 판의 표정은 따라도 됨.
성견 예외(12/10 가르시아 "골든은 어쩔 수 없이 크기 때문에 인정" · "베들링턴도 골든처럼 예외로"): 골든·베들링턴은 앉은 그림이 어른 비율이라 치비 규칙(큰 머리·짧은 다리) 대신 앉은 그림 그대로의 어른 비율 규칙(`P9_ADULT_HEAD`) — 성견 한 줄만 붙였을 땐 골든 판이 짧은 다리 강아지로 나왔다. 허스키·진돗개는 앉은 그림이 치비라 예외에서 뺌.

**12/11 골든 예외 번복**(가르시아 "번복해줘"): 골든은 꼬마 비율(치비 규칙)로 다시 받았다 — 진한 금색·긴 주둥이·깃털 털로 코카와 구분. 성견 예외는 이제 베들링턴·셸티·그레이하운드.
원문과 견종별 복사·첨부 내려받기는 `soft-items-plan.html#pose9` 한 곳(여기 따로 적지 않음 — 고치면 거기만). 포메로 한 판 먼저.

### 꼬리콥터 소프트판 (12/09 가르시아 "다른 부분을 맨아랫줄로") — 첨부: ⑬ 정면 + ③ 6판
`sian-ref/copter/PROMPTS-4.md` 도트판을 소프트 카툰으로 · 견종마다 다른 것(꼬리·귀·털·몸)은 맨 아래 `THIS DOG (견종)` 네 줄에만, 위 공통 부분은 그대로(12/09 채팅으로 전달).
결과: 비글(`beagle_copter.webp`) 통과 — 4~8칸이 공중을 달리는 모양이지만 앱에 들어간 보더콜리 2판과 같은 모양(앱이 띄우고 꼬리 끝에 프로펠러), 꼬리는 곧게 서고 흰 끝이 위. 포메 1번째는 꼬리가 등에 말려 다시 받는 중.
말티즈(`maltese_copter.webp`·`maltese_pose9.webp`) 통과 — 흰 털도 초록 번짐 없이 잘림. 몸 자세 판 배·잠 칸이 칸 경계를 넘어 그려 와서 자르기를 옆 칸으로 7% 넓힘(`_dev/softcartoon-cut.py`, 보더콜리 판 빼고).
비숑(`bichon_copter.webp`·`bichon_pose9.webp`) 통과 — 3:4 세로 판으로 왔지만 칸은 같게 잘림, 꼬리 4~8칸 곧게, 곱슬 솜뭉치 머리 유지.
치와와(`chihuahua_copter.webp`·`chihuahua_pose9.webp`) 통과 — ⑬·몸 자세는 반쯤 접힌 귀, 꼬리콥터 1~8칸은 선 귀(맨 아래 블록 줄을 따름)지만 가르시아 "반가워서 귀가 올라간 거" → 그대로. 9칸 귀 위 반짝이는 `_dev/sparkle-fix.py`로 지움.
시바(`shiba_base.webp`·`shiba_copter.webp`) 꼬리콥터 통과 — 몸 자세 판은 아직. 1~9칸 말린 꼬리가 4~8칸에선 위로 서 있음(끝만 살짝 휨 — 시바 꼬리라 그대로).
코기(`corgi_base.webp`·`corgi_pose9.webp`·`corgi_copter.webp`) 통과 — 꼬리 있는 코기로 그려 옴(꼬리콥터엔 이쪽이 맞음).
골든(`golden_base.webp`·`golden_pose9.webp`·`golden_copter.webp`) — 1판은 머리를 키우자 새끼(짧은 주둥이·옅은 크림·장식 털 없음)라 버림. ⑬에 아래 ADULT 줄을 더해 다시 받아 통과(긴 주둥이·진한 금색·귀·가슴·다리 뒤·꼬리 장식 털). 큰 개(진돗개·래브라도 등)는 ⑬부터 이 줄을 넣는다(덩치는 앱 `SIZE_K` 1.25배가 맡음):
```
This is an ADULT dog, not a puppy: keep the head big and cute, but give it the adult golden's longer, straight muzzle (clearly longer than a puppy's), a rich warm golden color (deeper gold on the ears and back, not pale cream), and long feathered fur hanging from the ears, the chest, the backs of the legs and the tail.
```
골든 꼬리콥터 8칸(당황)은 귀가 뻗쳐 잠깐 다른 개처럼 보임 — 한 칸이라 그대로. 시바·코기·골든 9칸 반짝이는 셋 다 같은 자리라 `_dev/sparkle-fix.py 판 1657 1657 62`(바탕 쪽 옅은 테두리 선도 이제 지움).
진돗개(`jindo_*`)·프렌치불독(`frenchie_*`)·허스키(`husky_*`) 기본·몸 자세·꼬리콥터 통과(12/09). 프렌치불독은 몸 자세에선 짧은 꼬리, 꼬리콥터에선 가늘고 긴 꼬리로 그려 옴 — 프로펠러가 꼬리 끝에 붙으니 그대로. 프렌치불독 ⑬은 털 선 없는 납작한 그림이라 다른 견종보다 조금 매끈함(조각 그림엔 털 선이 있어 넘어감). 9칸 반짝이는 셋 다 같은 자리(1657 1657 62).
시바 몸 자세(`shiba_pose9.webp`)·푸들(`poodle_*`)·슈나우저(`schnauzer_*`)·닥스훈트(`dachshund_*` → 앱 이름 `dachs`, 견종 도트와 같게) 통과(12/09). 푸들·슈나우저 ⑬은 프렌치불독처럼 납작한 그림(조각 판엔 결이 있음). 반짝이가 통째로 강아지 위에 찍힌 판(푸들 꼬리콥터·몸 자세, 닥스 몸 자세 배)은 바탕에서 흰색 비율을 못 재서 0.30으로 두고, 자리도 조금 달라 `1667 1667 66` — 1657로 하면 한쪽에 주황 줄이 남음. 옅은 가는 선은 방 크기에선 안 보임.
그림체 맞추기(12/09 가르시아 "푸들하고 닥스하고 보니까 털 질감 차이가 많이나네"): ⑬을 견종마다 새 대화에서 견본 없이 받아 두 갈래로 갈림 — A 붓 그림(가늘고 끊기는 갈색 선이 털을 따라감·부드러운 그라데이션·털 결 선: 보더콜리·포메·말티즈·비숑·시바·코기·골든·진돗개·닥스)이 기준, B 스티커(굵고 고른 선·납작한 2~3톤: 푸들·슈나우저·프렌치불독·허스키·치와와, 비글은 중간)는 통과된 A ⑬(골든 또는 시바)을 화풍 견본으로 같이 올리고 아래 두 줄을 더해 다시 받는다. 몸 자세·꼬리콥터도 다시 받은 ⑬을 첨부해 다시.
```
Match the drawing style of the attached style sample exactly: the same thin, slightly broken brown outline that follows the fur (not one thick uniform outline), the same soft gradient shading, and the same small fur-strand strokes inside the shapes. Only the breed is different.
Do not make it a flat sticker or a vector icon: no thick dark outline, no flat 2-3 tone fills.
```
다시 받음(12/09): 슈나우저·프렌치불독·푸들 세 견종 기본·몸 자세·꼬리콥터 — 셋 다 붓 그림으로 맞음. 프렌치불독은 짧은 털이라 결이 적고 ⑬은 아직 조금 매끈함, 꼬리콥터 꼬리는 가늘고 길게 꼬임(그대로). 푸들은 붓 그림이 되며 덜 푸들 같아짐(느슨한 물결 털, 몸 자세·꼬리콥터 꼬리가 깃털 — ⑬만 방울 꼬리), 몸 자세 판은 1024px로 옴. 푸들 꼬리콥터 반짝이는 귀 위라 `1669 1665 66`. 치와와·허스키 기본·몸 자세·꼬리콥터도 다시 받아 붓 그림으로 맞음(12/09) — 치와와 판은 1500×2000 세로(칸은 같게 잘림), 반짝이 자리가 달라 기본 `1250 1751 56`·꼬리콥터 착지 칸(몸 위 옅은 별)은 `SPARKLE_A=0.14 … 1248 1751 48`(바탕에서 잰 값이 틀릴 때 손으로 — `_dev/sparkle-fix.py`, 아주 옅게 남지만 방 크기에선 안 보임). 허스키 기본은 바탕 위 별이라 둘레 바탕색으로 채움. 남은 것: 비글(고를 때).
스피츠(`spitz_*`)·베들링턴 테리어(`bedlington_*`) 기본·몸 자세·꼬리콥터 통과(12/09, 붓 그림). 베들링턴 판은 2000×1500 가로(칸은 같게 잘림), 기본 그림은 앉지 않고 선 자세. 반짝이: 스피츠 기본(꼬리 끝)·꼬리콥터 착지 칸 `1666 1666 64`, 베들링턴 기본 `1750 1250 56` — 흰 꼬리 위 옅은 테두리는 방 크기에선 안 보임.
비글(`beagle_*`) 그림체 맞춰 다시 받음(12/09) — 2000×1500 가로, 반짝이는 가로 판이면 늘 `1750 1250 56`(세로 1500×2000은 `1250 1751`, 정사각 도감 판은 구석 `1890 1890`이라 자르기 `unmark`가 지움). 꼬리콥터 착지 칸 귀 위 별은 `SPARKLE_A=0.25 … 1750 1250 52 1.0` — 아주 옅은 선이 남음.
도감용 기본 한 장(12/09 가르시아 "미용한 견종·기본 자세만 있는 견종 … 추후 도감에 쓰이도록"): 몸 자세·꼬리콥터 없이 ⑬만 — `sian-ref/softcartoon/dex/`(푸들 방울 미용 `poodle_pompom`·비숑 각 미용 `bichon_cube`·귀 분홍 염색 `maltese_pinkear`·긴 털 말티즈 리본 `maltese_long`·오스트레일리안 캐틀독 `cattledog`·잉글리시 불독 `bulldog`·비즐라 `vizsla`). `python3 _dev/softcartoon-dex.py`가 이것과 견종 기본 판(`*_base.webp`)을 모두 잘라 `icons/soft/dex/<이름>.webp`(긴 변 800) — 앱엔 아직 안 씀. 이 일곱 장은 굵은 선 스티커 쪽 그림체(B)라 앱 방 강아지로 쓸 땐 견본을 붙여 다시 받는다.
같은 포메 샘플: 기본 `pom_base.webp` · 감정 `pom_face9.webp`(졸림·삐짐 눈꺼풀이 조금 사람 같음, 쓸 만함) · 꼬리콥터 1번째 `pom_copter_v1_bad.webp` 실패(4~8칸이 땅을 달림, 꼬리는 등에 말린 채 — 고침 줄로 다시 받는 중).

## ③ 4판 — 콩콩이 3×3, 한글 · 정면 표정 얼굴 (12/07 가르시아 "정하자 프롬프트 고쳐줘") — 12/09 ③ 6판으로 바뀜

3판에서 바뀐 것: 1칸 앉기 → 정면 당황(앉기는 한 장짜리와 같은 그림이라) · 6칸 응가 자세 → 정면 뿌듯(앱 어디에도 안 썼음) · 2칸 갸웃은 30도로 확실히(3판 결과가 앉기와 거의 같았음) · 모든 칸 머리 위 빈 공간(직업 모자를 앱이 얹음 — hq DECISIONS 12/07 '직업은 모자').
3판 결과(포메, 12/07): 같은 개·그림체·옆모습 털 양 통과, 서기 칸 콩콩이에 알맞음. Gemini 반짝이 표시(오른쪽 아래·발치)는 자를 때 지운다.
첨부 한 장: 사진으로 그린 우리 개 캐릭터(또는 견종 기본 한 장).
칸 차례: oops(정면) · tilt · sleep / stand(옆, 걷기·콩콩이) · sniff(옆, 밥 먹기도) · proud(정면) / happy(정면) · growl(옆) · belly.

```
첨부한 그림의 강아지를 유일한 캐릭터 기준으로 삼아, 이 강아지 한 마리의 동작 판(스프라이트 시트)을 그려 주세요. 주인이 한눈에 "우리 개"라고 알아봐야 합니다.

결과물: 정사각형 그림 딱 한 장. 그 한 장 안에 아홉 동작을 가로 3칸 × 세로 3칸 격자로 담습니다. 그림 9장을 따로 만들지 마세요.

1단계 - 먼저 보기(아무것도 쓰지 말 것): 첨부 그림에서 이 강아지를 이 강아지답게 만드는 특징을 찾으세요. 얼굴형 · 눈(크기, 모양, 간격, 색, 흰자가 보이는지) · 코 색 · 입과 입술(짙은 부분, 보이는 이빨) · 귀(크기, 모양, 섰는지 접혔는지, 털에 얼마나 묻히는지) · 털 색과 모든 반점·얼굴 가면·무늬 · 털 양과 털결 · 체형과 다리 길이 · 꼬리 · 입은 옷.

2단계 - 그리기: 아홉 칸 모두 1단계의 특징을 같은 크기, 같은 색, 같은 자리 그대로 지킵니다.
* 눈의 크기·모양·색, 코 색, 귀 모양, 무늬는 아홉 칸 모두 똑같습니다. 칸마다 바뀌는 것은 아래에 적은 자세와 표정뿐입니다.
* 그림에 없는 것은 더하지 않습니다: 눈 위 밝은 점, 새 무늬, 아이라인, 속눈썹 없음. 흰자는 첨부 그림에 보일 때만(1칸 당황은 예외로 눈을 크게 떠도 됨).
* 목줄·리드줄은 그리지 않습니다. 옷이나 조끼를 입고 있으면 아홉 칸 모두 입은 그대로(가슴 조끼는 가슴 조끼 그대로), 없으면 옷·목걸이·장식 없이. 모자는 어느 칸에도 그리지 않습니다.
* 털은 털결대로: 풍성한 이중모 = 윤곽 둘레에 중간 크기 뾰족한 털 뭉치, 머리털이 가슴으로 한 덩어리로 이어짐(따로 떨어진 갈기 고리 없음) · 곱슬 = 작고 둥근 곱슬 · 거친 털 = 짧고 삐죽한 뭉치 · 긴 생머리 = 길고 매끈하게 흘러내리는 털 · 단모 = 깔끔하고 매끈한 윤곽. 구름처럼 울퉁불퉁한 물결 윤곽, 바늘 같은 가는 털은 그리지 않습니다.
* 옆모습 칸도 정면 칸과 털 양·털결이 같습니다. 풍성한 개가 옆모습에서 날씬한 단모 개가 되면 안 됩니다.

그림체: 첨부 그림과 똑같은 소프트 카툰 - 부드러운 짙은 갈색 윤곽선(같은 굵기), 색 영역마다 두세 톤의 납작한 색, 반짝이는 눈에 작은 흰 하이라이트 하나, 머리는 실제보다 조금 크게. 사진이 아닌 그림: 사실적인 털 표현, 털 한 올 한 올, 사진 같은 명암, 픽셀(도트) 없음. 한 칸이 110픽셀 높이로 작게 보여도 또렷해야 합니다.

칸 차례(왼쪽에서 오른쪽, 위에서 아래):
1줄
1칸 당황(정면): 앉아서 보는 사람을 똑바로 향함. 깜짝 놀라 당황한 얼굴 - 눈을 동그랗고 크게 뜨고, 입은 작은 동그라미나 살짝 벌린 모양, 귀는 뒤로 젖힘, 몸이 살짝 움찔. 땀방울·느낌표 같은 효과는 그리지 않음.
2칸 갸웃: 앉아서 보는 사람을 보며 고개를 한쪽으로 30도쯤 확실히 기울임 - 정수리가 옆으로 눈에 띄게 기울어 다른 칸과 분명히 달라 보여야 함. 궁금한 얼굴.
3칸 잠: 바닥에 동그랗게 웅크려 눈을 감고 편안하게 잠.
2줄
4칸 서기(옆모습, 오른쪽을 봄 - 가장 중요한 칸, 깔끔하고 정성껏): 네 발을 모두 바닥에 딛고 가만히 선 자연스러운 자세. 다리는 몸 아래로 곧게, 걷거나 뛰지 않음. 고개를 들고 앞을 봄, 이 강아지 원래 표정, 꼬리는 원래 들고 다니는 모양대로.
5칸 킁킁(옆모습, 오른쪽을 봄): 네 발로 서서 코를 바닥 가까이 내리고 냄새를 맡음, 집중한 얼굴.
6칸 뿌듯(정면): 앉아서 보는 사람을 향해 가슴을 쭉 펴고 턱을 살짝 듦. 눈을 지그시 감거나 반쯤 감고 입꼬리를 올린 의기양양한 얼굴, 꼬리를 듦.
3줄
7칸 신남(정면): 서서 보는 사람을 향함, 입을 크게 벌려 웃고 혀를 내밀고, 귀를 세우고 꼬리를 듦.
8칸 으르렁(옆모습, 오른쪽을 봄): 몸에 힘을 주고 앞으로 기울임, 코에 주름이 살짝, 윗입술이 조금만 들려 이빨 끝만 살짝, 찡그린 눈 - 센 척하는 작은 개, 여전히 귀엽고 무섭지 않게.
9칸 배 보이기: 옆으로 누워 살짝 뒤로 굴러 배가 보임, 앞발은 구부려 공중에, 머리는 똑바로 들고 보는 사람을 보며 행복한 얼굴, 배는 털 색보다 조금 밝게.

다리: 네 다리 모두 이 강아지 털 색, 먼 쪽 다리는 같은 털 색을 조금만 짙게. 다리도 첨부 그림만큼 털이 있고 발은 둥글게. 실제 개 몸 구조 - 앞다리는 손목에서, 뒷다리는 뒤로 꺾이는 발목(비절)에서 굽음.

모든 칸: 강아지 한 마리만, 모든 칸에서 같은 크기, 칸 가운데. 머리 위에는 머리 높이의 절반쯤 되는 빈 공간을 꼭 남기고(나중에 모자를 얹을 자리), 둘레에도 넉넉한 빈 공간 - 칸 가장자리에 닿지 않게. 어떤 칸도 좌우로 뒤집어 그리지 않음.
없을 것: 격자 선, 글자, 숫자, 효과음 글자, 테두리, 바닥 선, 그림자, 소품, 모자, 움직임 선, 반짝이, 하트, 땀방울, 느낌표, zzz.

마무리 점검 - 아홉 칸을 첨부 그림과 하나씩 대 보고 틀린 칸은 다시 그리기:
* 주인이 "우리 개"라고 할까, "그 견종 개"라고 할까?
* 눈 색, 코 색, 귀, 무늬가 아홉 칸 모두 같은가?
* 옆모습 칸의 털 양·털결이 첨부 그림과 같은가?
* 1·6·7칸은 정면, 4·5·8칸은 오른쪽을 보는가? 2칸 갸웃이 다른 칸과 분명히 달라 보이는가?
* 모든 칸의 머리 위에 빈 공간이 있는가?

배경: 모든 곳이 납작한 순수 크로마 초록 한 가지(#00FF00), 그라데이션·질감 없음. 강아지와 옷에는 초록·민트·청록을 쓰지 않음.
정사각형(1:1) 그림 한 장에 3×3 판 전체.
```

## ③ 3판 — 콩콩이 3×3, 한글 (12/07 가르시아 "단독 강아지 생성 프롬프트를 근거로 3x3 업그레이드 · 한글로")

2판에 단독 캐릭터 프롬프트(사진 → 캐릭터 한 장)의 규칙을 옮겼다: 먼저 보고 특징 고르기 · 칸마다 특징 그대로(눈 크기·모양·색, 코 색, 무늬) · 없는 것 더하지 않기 · 털결 다섯 가지 · 옷은 입은 그대로 · 110px 읽힘.
2판과 달라진 칸: 1칸은 정면 대신 받은 그림 자세 그대로(몸 3/4 오른쪽 · 얼굴 정면) · 4칸(서기)은 웃음 대신 우리 개 원래 얼굴(가장 많이 보이는 칸이라 닮음이 먼저).
첨부 한 장: 사진으로 그린 우리 개 캐릭터(또는 견종 기본 한 장). 칸 차례는 2판과 같다.

```
첨부한 그림의 강아지를 유일한 캐릭터 기준으로 삼아, 이 강아지 한 마리의 동작 판(스프라이트 시트)을 그려 주세요. 주인이 한눈에 "우리 개"라고 알아봐야 합니다.

결과물: 정사각형 그림 딱 한 장. 그 한 장 안에 아홉 동작을 가로 3칸 × 세로 3칸 격자로 담습니다. 그림 9장을 따로 만들지 마세요.

1단계 - 먼저 보기(아무것도 쓰지 말 것): 첨부 그림에서 이 강아지를 이 강아지답게 만드는 특징을 찾으세요. 얼굴형 · 눈(크기, 모양, 간격, 색, 흰자가 보이는지) · 코 색 · 입과 입술(짙은 부분, 보이는 이빨) · 귀(크기, 모양, 섰는지 접혔는지, 털에 얼마나 묻히는지) · 털 색과 모든 반점·얼굴 가면·무늬 · 털 양과 털결 · 체형과 다리 길이 · 꼬리 · 입은 옷.

2단계 - 그리기: 아홉 칸 모두 1단계의 특징을 같은 크기, 같은 색, 같은 자리 그대로 지킵니다.
* 눈의 크기·모양·색, 코 색, 귀 모양, 무늬는 아홉 칸 모두 똑같습니다. 칸마다 바뀌는 것은 아래에 적은 자세와 표정뿐입니다.
* 그림에 없는 것은 더하지 않습니다: 눈 위 밝은 점, 새 무늬, 아이라인, 속눈썹 없음. 흰자는 첨부 그림에 보일 때만.
* 목줄·리드줄은 그리지 않습니다. 옷이나 조끼를 입고 있으면 아홉 칸 모두 입은 그대로(가슴 조끼는 가슴 조끼 그대로), 없으면 옷·목걸이·장식 없이.
* 털은 털결대로: 풍성한 이중모 = 윤곽 둘레에 중간 크기 뾰족한 털 뭉치, 머리털이 가슴으로 한 덩어리로 이어짐(따로 떨어진 갈기 고리 없음) · 곱슬 = 작고 둥근 곱슬 · 거친 털 = 짧고 삐죽한 뭉치 · 긴 생머리 = 길고 매끈하게 흘러내리는 털 · 단모 = 깔끔하고 매끈한 윤곽. 구름처럼 울퉁불퉁한 물결 윤곽, 바늘 같은 가는 털은 그리지 않습니다.
* 옆모습 칸도 앉은 칸과 털 양·털결이 같습니다. 풍성한 개가 옆모습에서 날씬한 단모 개가 되면 안 됩니다.

그림체: 첨부 그림과 똑같은 소프트 카툰 - 부드러운 짙은 갈색 윤곽선(같은 굵기), 색 영역마다 두세 톤의 납작한 색, 반짝이는 눈에 작은 흰 하이라이트 하나, 머리는 실제보다 조금 크게. 사진이 아닌 그림: 사실적인 털 표현, 털 한 올 한 올, 사진 같은 명암, 픽셀(도트) 없음. 한 칸이 110픽셀 높이로 작게 보여도 또렷해야 합니다.

칸 차례(왼쪽에서 오른쪽, 위에서 아래):
1줄
1칸 앉기: 첨부 그림과 같은 자세 - 앉아서 몸은 오른쪽으로 3/4 돌리고 얼굴은 보는 사람을 향함. 표정도 첨부 그림 그대로.
2칸 갸웃: 앉아서 고개를 한쪽으로 기울이고 궁금한 얼굴로 보는 사람을 봄.
3칸 잠: 바닥에 동그랗게 웅크려 눈을 감고 편안하게 잠.
2줄 - 모두 옆모습, 오른쪽을 봄
4칸 서기(가장 중요한 칸, 깔끔하고 정성껏): 네 발을 모두 바닥에 딛고 가만히 선 자연스러운 자세. 다리는 몸 아래로 곧게, 걷거나 뛰지 않음. 고개를 들고 앞을 봄, 얼굴은 1칸과 같은 이 강아지 원래 표정, 꼬리는 원래 들고 다니는 모양대로.
5칸 킁킁: 네 발로 서서 코를 바닥 가까이 내리고 냄새를 맡음, 집중한 얼굴.
6칸 응가 자세: 강아지가 볼일 볼 때 쪼그린 자세 - 등을 둥글게, 엉덩이를 낮게, 뒷다리는 몸 아래 앞으로 접고 앞다리는 곧게, 꼬리를 듦, 차분히 집중한 얼굴. 응가는 그리지 않음.
3줄
7칸 신남: 서서 입을 크게 벌려 웃고 혀를 내밀고, 귀를 세우고 꼬리를 듦.
8칸 으르렁: 옆모습 오른쪽, 몸에 힘을 주고 앞으로 기울임, 코에 주름이 살짝, 윗입술이 조금만 들려 이빨 끝만 살짝, 찡그린 눈 - 센 척하는 작은 개, 여전히 귀엽고 무섭지 않게.
9칸 배 보이기: 옆으로 누워 살짝 뒤로 굴러 배가 보임, 앞발은 구부려 공중에, 머리는 똑바로 들고 보는 사람을 보며 행복한 얼굴, 배는 털 색보다 조금 밝게.

다리: 네 다리 모두 이 강아지 털 색, 먼 쪽 다리는 같은 털 색을 조금만 짙게. 다리도 첨부 그림만큼 털이 있고 발은 둥글게. 실제 개 몸 구조 - 앞다리는 손목에서, 뒷다리는 뒤로 꺾이는 발목(비절)에서 굽음.

모든 칸: 강아지 한 마리만, 모든 칸에서 같은 크기, 칸 가운데, 둘레에 넉넉한 빈 공간 - 칸 가장자리에 닿지 않게. 어떤 칸도 좌우로 뒤집어 그리지 않음.
없을 것: 격자 선, 글자, 숫자, 효과음 글자, 테두리, 바닥 선, 그림자, 소품, 움직임 선, 반짝이, 하트, zzz.

마무리 점검 - 아홉 칸을 첨부 그림과 하나씩 대 보고 틀린 칸은 다시 그리기:
* 주인이 "우리 개"라고 할까, "그 견종 개"라고 할까?
* 눈 크기·색, 코 색, 귀, 무늬가 아홉 칸 모두 같은가?
* 옆모습 칸의 털 양·털결이 첨부 그림과 같은가?
* 1칸은 첨부 그림 자세, 2줄과 8칸은 오른쪽을 보는가?

배경: 모든 곳이 납작한 순수 크로마 초록 한 가지(#00FF00), 그라데이션·질감 없음. 강아지와 옷에는 초록·민트·청록을 쓰지 않음.
정사각형(1:1) 그림 한 장에 3×3 판 전체.
```

## ③ 2판 — 콩콩이 3×3 (12/07 가르시아 "걷는건 콩콩이로 타협" → "정하자")

걷기는 다리 움직임 그림 없이 옆모습 서기 한 장 + 앱이 콩콩 튀게(왼쪽은 좌우 뒤집기). 걷기 두 칸(A·중간)과 걸음 안내 그림은 뺐다 — 다리는 AI가 가장 자주 틀려서(뒷다리 B를 끝내 못 그림).
첨부는 한 장뿐: 사용자 = 사진으로 그린 우리 개 캐릭터(서버 `CHAR` 결과) · 견종 = ①에서 고른 기본 한 장.
칸 차례: sit1 · tilt · sleep / stand(옆, 걷기용) · sniff · poop / happy · growl · belly. (앱 자르기·`MOTION_MAP`은 아직 예전 차례 — 이 판을 서버·앱에 넣을 때 같이 고친다.)

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings. No clothes, no collar, no accessories in any cell.

OUTPUT: ONE single square image only - a sprite sheet with all nine poses arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.

Draw a sprite sheet of THIS SAME DOG: 3 columns x 3 rows, nine equal cells, read left to right, top to bottom. The dog is the same size in every cell. Keep the soft cartoon style of the reference - no pixels, no pixel art. Never mirror a cell.

Row 1:
Cell 1 - SIT: front view, sitting upright facing the viewer, calm content face (the same pose as the reference).
Cell 2 - TILT: sitting, head tilted to one side, curious face, looking at the viewer.
Cell 3 - SLEEP: lying curled up on the ground, eyes closed, peaceful.

Row 2 - side view facing RIGHT:
Cell 4 - STAND: standing still on all four legs, side view facing right, all four paws flat on the ground in a relaxed natural stance (legs straight under the body, not walking, not running), head up looking ahead, happy face with the mouth open in a small smile, tail up. This is the main pose; draw it carefully and cleanly.
Cell 5 - SNIFF: standing on all four legs, side view facing right, nose down close to the ground sniffing, tail up, focused face.
Cell 6 - POTTY: the squatting posture a dog uses to go potty, back rounded, rear end low, back legs tucked forward under the body, front legs straight, tail raised, calm focused face. Do not draw any poop.

Row 3:
Cell 7 - HAPPY: standing, big smile with mouth open, tongue out, tail up, ears perked.
Cell 8 - GROWL: standing, side view facing right, body braced and leaning forward, nose slightly wrinkled, upper lip lifted a little so only a tiny tip of teeth shows, frowning eyes - a small dog acting tough, still cute, never scary.
Cell 9 - BELLY: lying on its side rolled slightly back so the belly shows, front paws bent up in the air, head upright and turned to look at the viewer with a happy face; the belly in a lighter shade of the coat.

All four legs have the dog's own fur color; the far-side legs are only a slightly deeper shade of it. Legs as furry as the reference, with round paws. Real dog anatomy: front legs bend at the wrist, back legs bend at the hock which points backward.
Every cell: one dog only, a generous empty margin, nothing touching the cell edges.
No grid lines, no text, no letters, no numbers, no sound-effect words, no frames, no ground line, no shadows, no motion lines, no sparkles, no hearts, no zzz.
Before finishing, check every cell: same dog and style as the reference, no clothes, cell 1 faces front, row 2 faces right. Redraw any cell that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient. Never use green, mint or teal on the dog.
One square image (1:1) containing the whole 3 x 3 sheet.
```

## ④ 걷기 — 한 장면씩 (12/06 "걷는 걸 무조건 완성하고")

11/28 한 장에 걷기 네 장면을 그리게 하면 뒷다리를 끝내 못 바꿨다(여덟 번). 그래서 **한 번에 한 장면**, 안내는 막대 대신 정답 샘플 강아지 그대로(`walk-guide-sian.html` [장면 넷 따로 내려받기] — 안내 그림 모양).
새 대화 하나에서 장면 1 → 2 → 3 → 4 차례로, 매번 첨부 ① 우리 개 기본 한 장(정면이 아니라 ③의 걷기 칸이나 서 있는 옆모습이 있으면 그것) ② 그 장면 안내 그림.

```
The FIRST attached image is the character: draw THIS SAME DOG, same soft cartoon style, same outline, same colors, same proportions{, wearing OUTFIT}.
The SECOND attached image is only a POSE GUIDE: a simple cartoon dog walking to the right. Dark legs are the near-side legs (closer to the viewer), light gray legs are the far-side legs. Copy ONLY the leg positions and the body height from it - each of the four legs goes exactly where the guide's leg is (forward or back, on the ground or lifted, bent or straight). Do not copy the guide dog's look, colors or shapes.
Side view facing RIGHT, full body, one dog only, the same size as the character in the first image. Happy face, mouth open in a small smile.
The far-side legs have the dog's own fur color, only a slightly deeper shade - never gray or black.
No text, no frame, no ground line, no shadow, no motion lines.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green on the dog.
Square image (1:1).
```

다음 장면부터는 같은 대화에서: `Now the same dog in the pose of this new guide. Keep everything identical to your last image - head, face, ears, tail, body, size and position - only the four legs move to match the guide.` + 새 안내 그림.
받으면 네 장을 `walk-guide-sian.html` 옆에 놓고 돌려 본다(어색하면 그 장면만 다시).

## ⑤ 걷기 4컷 — 가르시아가 받은 걷기 참고 그림(사냥개 옆모습 4장, 다리 파랑·빨강 칠) 한 장씩 (12/06)

첨부 ① 우리 개 소프트 카툰 한 장 ② 그 컷 참고 그림. 같은 대화에서 1 → 4 차례로, 2컷부터는 앞 결과도 같이 첨부(크기·자리 맞춤).
아래 프롬프트 본문은 4컷 모두 같고 `{POSE}` 줄만 다르다 — 채팅에 준 판이 전문.

`{OUTFIT}` = 빈칸(맨 강아지) 또는 `, and the same outfit: 옷 글` .

### FRAME 1 of 4
```
ATTACHMENTS:
- FIRST image = MY DOG. This is the only character. Draw THIS dog.
- SECOND image = a walking-cycle reference sketch of a different, realistic long-legged dog. Some legs are painted blue, red, gray or black, and there are handwritten labels and lines. It is ONLY a timing/pose diagram.

From the SECOND image take ONLY:
- which legs are forward, back, under the body or lifted, and which paws touch the ground,
- how each leg is bent (straight, bent at the wrist, bent at the hock),
- whether the front or the back of the body is a little higher or lower, and the head angle.
Scale that pose down to MY DOG's own short, chubby legs and round body. MY DOG keeps its own proportions - never make the legs longer, the body thinner or the chest deeper like the sketch.

From the SECOND image NEVER take: the blue, red, gray or black leg colors, the line-art style, the dog's body shape, size, fur, ears, face, muzzle or tail, the labels, letters, numbers, arrows or guide lines.

Keep from the FIRST image, exactly: the soft cartoon style (smooth shapes, no pixels), the outline color and thickness, the head size, face, eyes, ears, muzzle, coat colors and markings, fur texture and fluffiness on the body and legs, paw shape, tail shape{OUTFIT}. All four legs are MY DOG's own fur color; the far-side legs are only a slightly deeper shade of that same fur - never blue, red, gray or black.

THIS FRAME - FRAME 1 of 4 (shoulder up):
One front leg stands straight and vertical under the shoulder, carrying the weight, so the shoulder is at its highest point. The other front leg is lifted and bent at the wrist, swinging forward. The near back leg stretches backward behind the hips, toes just pushing off the ground; the far back leg is under the belly. Back line slopes slightly down toward the tail.

Side view facing RIGHT, full body, one dog only, centered, feet on one ground level, generous empty margin. Happy face, mouth open in a small smile.
No text, no labels, no arrows, no frame, no ground line, no shadow, no motion lines.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1).
```

### FRAME 2 of 4
```
ATTACHMENTS:
- FIRST image = MY DOG. This is the only character. Draw THIS dog.
- SECOND image = a walking-cycle reference sketch of a different, realistic long-legged dog. Some legs are painted blue, red, gray or black, and there are handwritten labels and lines. It is ONLY a timing/pose diagram.

From the SECOND image take ONLY:
- which legs are forward, back, under the body or lifted, and which paws touch the ground,
- how each leg is bent (straight, bent at the wrist, bent at the hock),
- whether the front or the back of the body is a little higher or lower, and the head angle.
Scale that pose down to MY DOG's own short, chubby legs and round body. MY DOG keeps its own proportions - never make the legs longer, the body thinner or the chest deeper like the sketch.

From the SECOND image NEVER take: the blue, red, gray or black leg colors, the line-art style, the dog's body shape, size, fur, ears, face, muzzle or tail, the labels, letters, numbers, arrows or guide lines.

Keep from the FIRST image, exactly: the soft cartoon style (smooth shapes, no pixels), the outline color and thickness, the head size, face, eyes, ears, muzzle, coat colors and markings, fur texture and fluffiness on the body and legs, paw shape, tail shape{OUTFIT}. All four legs are MY DOG's own fur color; the far-side legs are only a slightly deeper shade of that same fur - never blue, red, gray or black.

THIS FRAME - FRAME 2 of 4 (pelvis up, chest dropped):
The near back leg is planted straight under the hips, so the hips are at their highest point. The near front leg reaches far forward and touches down in front of the chest, so the chest dips a little lower. The far front leg is back under the body; the far back leg is lifted and swinging forward. Back line slopes slightly down toward the head.

Side view facing RIGHT, full body, one dog only, centered, feet on one ground level, generous empty margin. Happy face, mouth open in a small smile.
No text, no labels, no arrows, no frame, no ground line, no shadow, no motion lines.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1).
```

### FRAME 3 of 4
```
ATTACHMENTS:
- FIRST image = MY DOG. This is the only character. Draw THIS dog.
- SECOND image = a walking-cycle reference sketch of a different, realistic long-legged dog. Some legs are painted blue, red, gray or black, and there are handwritten labels and lines. It is ONLY a timing/pose diagram.

From the SECOND image take ONLY:
- which legs are forward, back, under the body or lifted, and which paws touch the ground,
- how each leg is bent (straight, bent at the wrist, bent at the hock),
- whether the front or the back of the body is a little higher or lower, and the head angle.
Scale that pose down to MY DOG's own short, chubby legs and round body. MY DOG keeps its own proportions - never make the legs longer, the body thinner or the chest deeper like the sketch.

From the SECOND image NEVER take: the blue, red, gray or black leg colors, the line-art style, the dog's body shape, size, fur, ears, face, muzzle or tail, the labels, letters, numbers, arrows or guide lines.

Keep from the FIRST image, exactly: the soft cartoon style (smooth shapes, no pixels), the outline color and thickness, the head size, face, eyes, ears, muzzle, coat colors and markings, fur texture and fluffiness on the body and legs, paw shape, tail shape{OUTFIT}. All four legs are MY DOG's own fur color; the far-side legs are only a slightly deeper shade of that same fur - never blue, red, gray or black.

THIS FRAME - FRAME 3 of 4 (passing pose, pelvis down):
The passing pose: the legs gather under the body. A front leg and a back leg are lifted, bent and passing forward under the belly, while the other front leg and back leg stand on the ground under the body. The hips are a little lower than in frame 2 and the head lifts a little. The legs are close together, not spread.

Side view facing RIGHT, full body, one dog only, centered, feet on one ground level, generous empty margin. Happy face, mouth open in a small smile.
No text, no labels, no arrows, no frame, no ground line, no shadow, no motion lines.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1).
```

### FRAME 4 of 4
```
ATTACHMENTS:
- FIRST image = MY DOG. This is the only character. Draw THIS dog.
- SECOND image = a walking-cycle reference sketch of a different, realistic long-legged dog. Some legs are painted blue, red, gray or black, and there are handwritten labels and lines. It is ONLY a timing/pose diagram.

From the SECOND image take ONLY:
- which legs are forward, back, under the body or lifted, and which paws touch the ground,
- how each leg is bent (straight, bent at the wrist, bent at the hock),
- whether the front or the back of the body is a little higher or lower, and the head angle.
Scale that pose down to MY DOG's own short, chubby legs and round body. MY DOG keeps its own proportions - never make the legs longer, the body thinner or the chest deeper like the sketch.

From the SECOND image NEVER take: the blue, red, gray or black leg colors, the line-art style, the dog's body shape, size, fur, ears, face, muzzle or tail, the labels, letters, numbers, arrows or guide lines.

Keep from the FIRST image, exactly: the soft cartoon style (smooth shapes, no pixels), the outline color and thickness, the head size, face, eyes, ears, muzzle, coat colors and markings, fur texture and fluffiness on the body and legs, paw shape, tail shape{OUTFIT}. All four legs are MY DOG's own fur color; the far-side legs are only a slightly deeper shade of that same fur - never blue, red, gray or black.

THIS FRAME - FRAME 4 of 4 (contact, other side):
The mirror of frame 2 on the other side: the far front leg reaches forward and touches down in front of the chest and the far back leg is planted under the hips; the near front leg is back under the body, and the near back leg is lifted and swinging forward. The shoulders are a little lower and the head follows forward.

Side view facing RIGHT, full body, one dog only, centered, feet on one ground level, generous empty margin. Happy face, mouth open in a small smile.
No text, no labels, no arrows, no frame, no ground line, no shadow, no motion lines.
Background: one flat pure chroma green (#00FF00), no gradient. Never use green, mint or teal on the dog.
Square image (1:1).
```

## ⑥ 소프트 카툰 묘사 규칙 (12/06 — 포메가 시바처럼 나옴 → 털이 너무 풍성 · 입 둘레 없음)

견종을 알아보게 하는 건 윤곽과 색 바뀌는 자리 — 그림체 말보다 먼저 쓴다.
차례: 1) 윤곽(원본 도트 외곽 그대로, 털 양도 원본만큼) 2) 얼굴(주둥이·입 둘레 따로) 3) 색 자리 4) 없는 무늬 금지 5) 그림체.
털 뭉치는 원본 외곽에 있는 자리에만(볼·가슴·꼬리). 견종을 바꿀 땐 1)~3) 줄만 바꾼다.

### 포메 기본 3판 (첨부: `icons/dot-dogs/pom.webp`)

```
Use the attached pixel-art dog as the reference for WHO this dog is. Redraw THIS EXACT Pomeranian as a smooth soft-cartoon illustration. Priority order: 1) silhouette and fur amount, 2) face and muzzle, 3) colors, 4) style.

1) SILHOUETTE AND FUR AMOUNT - match the outer shape of the reference, not a bigger one. Moderately fluffy, NOT a giant puffball: the body is only slightly wider than the head, and the outline stays close to the body. Fur tufts stick out only where the reference has them - a short ruff at the cheeks and chest, and the tail plume. Everywhere else the outline is smooth. Small ears, a little rounded at the tips. Short front legs clearly visible from the elbow down, with small round paws. Tail plume curled up beside the body on the right.
2) FACE AND MUZZLE - the muzzle is its own shape: a short, round, slightly raised cream snout that pokes out a little from the face, outlined softly along its edge, with a small chin under the mouth. The nose sits at the top of this snout; a tiny mouth line sits inside it. A soft cream patch frames the muzzle and reaches up under the eyes, separate from the cream chest. Eyes wide apart, above the muzzle.
3) COLORS - copy where the colors change on the reference: golden orange on the top of the head, the ears, the back, the legs and the outer cheeks; cream on the muzzle, under the eyes and on the chest; pale cream-gold mixed with orange on the tail; cream toes. Same strong light-to-dark contrast. Never salmon or pinkish orange. Add NO markings that are not in the reference - no eyebrow dots, no mask, no extra patches. It must read as a Pomeranian, not a Shiba Inu, fox or generic puppy.
4) STYLE - smooth clean shapes, no pixels. Soft dark-brown outline, broken into a few small tufts only at the ruff and tail. Two or three tones per color area. Big glossy dark eyes with a white highlight, small dark nose, a gentle smile. Cute, cozy-game look. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, symmetrical, calm content face. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

### 포메 기본 4판 (3판 결과: 털·주둥이 해결, 눈썹 점·큰 귀·옅은 주황이 남아 시바 느낌) (첨부: `icons/dot-dogs/pom.webp`)

```
Use the attached pixel-art dog as the reference for WHO this dog is. Redraw THIS EXACT Pomeranian as a smooth soft-cartoon illustration. Priority order: 1) silhouette and fur amount, 2) face and muzzle, 3) colors, 4) style.

1) SILHOUETTE AND FUR AMOUNT - match the outer shape of the reference, not a bigger one. Moderately fluffy, NOT a giant puffball: the body is only slightly wider than the head, and the outline stays close to the body. Fur tufts stick out only where the reference has them - a short ruff at the cheeks and chest, and the tail plume. Everywhere else the outline is smooth. Small ears: short, low, wide-set triangles that barely rise above the head fur, partly hidden in it - never tall, never fox-like. Short front legs clearly visible from the elbow down, with small round paws. Tail plume curled up beside the body on the right.
2) FACE AND MUZZLE - the muzzle is its own shape: a short, round, slightly raised cream snout that pokes out a little from the face, outlined softly along its edge, with a small chin under the mouth. The nose sits at the top of this snout; a tiny mouth line sits inside it. A soft cream patch frames the muzzle and reaches up under the eyes, separate from the cream chest. Eyes wide apart, above the muzzle.
3) COLORS - copy where the colors change on the reference: golden orange on the top of the head, the ears, the back, the legs and the outer cheeks; cream on the muzzle, under the eyes and on the chest; pale cream-gold mixed with orange on the tail; cream toes. Same strong light-to-dark contrast. Never salmon or pinkish orange. Rich deep orange like the reference (#E88A3C), not light peach. The forehead and the area above the eyes are plain orange: NO light eyebrow spots, NO light marks above the eyes, no mask, no extra patches. It must read as a Pomeranian, not a Shiba Inu, fox or generic puppy.
4) STYLE - smooth clean shapes, no pixels. Soft dark-brown outline, broken into a few small tufts only at the ruff and tail. Two or three tones per color area. Big glossy dark eyes with a white highlight, small dark nose, a gentle smile. Cute, cozy-game look. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, symmetrical, calm content face. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

### 골든리트리버 기본 — 1판 통과 (12/06) (첨부: `icons/dot-dogs/golden.webp`)

```
Use the attached pixel-art dog as the reference for WHO this dog is. Redraw THIS EXACT Golden Retriever as a smooth soft-cartoon illustration. Priority order: 1) silhouette and fur amount, 2) face and muzzle, 3) colors, 4) style.

1) SILHOUETTE AND FUR AMOUNT - match the outer shape of the reference, not a bigger or fluffier one. A tall, slim, upright sitting dog: the head is clearly separate from the body on a visible neck, and the body is taller than it is wide. Smooth, close-lying coat; the outline is smooth almost everywhere. Soft wavy feathering only where the reference has it: a light ruff on the front of the chest, the backs of the front legs, and the long tail. Long, straight front legs, visible from the chest down to the paws. The tail is long and feathered, lying on the floor beside the body on the left.
2) FACE AND MUZZLE - a broad, friendly head with a gently rounded top. The ears are the key: soft floppy drop ears that hang down flat against the sides of the head, reaching below the jaw, NOT pointed and NOT standing up. The muzzle is its own shape: medium length, straight, wide and blunt, poking forward from the face with a soft outline along its edge and a little chin under it. The nose sits at the front end of the muzzle; a small mouth line sits inside it. Eyes kind and set apart, above the muzzle.
3) COLORS - copy where the colors change on the reference: warm golden yellow on the head, back and sides; a deeper amber-gold on the ears; pale cream on the top of the face, around the muzzle, on the chest feathering and the front of the legs; mixed gold and cream on the tail feathering; cream paws. Warm and bright, never orange, red or brown. Add NO markings that are not in the reference - no eyebrow dots, no mask, no white blaze, no extra patches. It must read as a Golden Retriever, not a Labrador, a Shiba Inu or a generic puppy.
4) STYLE - smooth clean shapes, no pixels. Soft dark-brown outline, broken into a few small wavy tufts only at the chest, leg feathering and tail. Two or three tones per color area. Big glossy dark eyes with a white highlight, dark nose, a gentle open smile. Cute, cozy-game look. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, symmetrical, calm content face. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

### 화이트 포메 기본 (12/06 "아예 오리지널 화이트 포메로") — 첨부: 포메 3판 결과 그림(털 양·주둥이가 맞은 것). 주황 무늬가 없으니 시바 느낌도 같이 사라진다.

```
Use the attached cartoon dog as the reference for the SHAPE only. Redraw this same Pomeranian as a pure WHITE Pomeranian in the same smooth soft-cartoon style. Keep exactly: the outline and fur amount, the short ruff at the cheeks and chest, the round muzzle shape that pokes out a little with a small chin, the tail plume curled up on the right, the short front legs and round paws, the pose and the size in the frame.

CHANGES:
- EARS: smaller than the reference - short, low, wide-set triangles that barely rise above the head fur, partly hidden in it. Never tall, never fox-like.
- COLOR: the whole dog is white - head, ears, body, legs, tail, muzzle. Shade it softly with a warm light cream-grey (#EDE6DC) and a slightly deeper tone (#D9CFC2) under the chin, inside the ears, between the legs and where the tail overlaps the body, so the white shapes stay readable. The muzzle is a little brighter white than the face. Inside of the ears a faint warm pink.
- NO orange, no cream patches, no eyebrow spots, no mask, no markings of any kind. It must read as a white Pomeranian, not a Samoyed, Spitz, Maltese or polar bear.

STYLE - smooth clean shapes, no pixels. Soft dark-brown outline all around (needed so the white dog stays visible on a light room), broken into a few small tufts only at the ruff and tail. Big glossy black eyes with a white highlight, small black nose, a gentle smile. Cute, cozy-game look. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, symmetrical, calm content face. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

### 포메 기본 5판 (12/06) — 첨부 둘: ① 포메 3판 결과 그림(모양) ② `icons/dot-dogs/pom.webp`(색). 모양은 맞은 그림에서, 색은 원본 도트에서.

```
Two images are attached.
FIRST image (cartoon dog): use it for the SHAPE and STYLE only - keep its outline and fur amount, the short ruff at the cheeks and chest, the round muzzle that pokes out a little with a small chin, the tail plume curled up on the right, the short front legs and round paws, the pose, the line style and the size in the frame.
SECOND image (pixel-art dog): use it for the COLORS only - where each color is and how strong it is.

Redraw this Pomeranian with these fixes:
- EARS: smaller than in the first image - short, low, wide-set triangles that barely rise above the head fur, partly hidden in it. Never tall, never fox-like.
- COLORS from the second image: rich deep orange (#E88A3C) on the top of the head, the ears, the back, the legs and the outer cheeks; cream (#FEE7C5) on the muzzle, under the eyes and on the chest; pale cream-gold mixed with orange on the tail; cream toes. Strong light-to-dark contrast. Not light peach, not salmon, not pinkish.
- The forehead and the area above the eyes are plain orange: NO light eyebrow spots, NO light marks above the eyes, no mask, no extra patches.
It must read as a Pomeranian, not a Shiba Inu, fox or generic puppy.

STYLE - same as the first image: smooth clean shapes, no pixels, soft dark-brown outline broken into a few small tufts only at the ruff and tail, two or three tones per color area, big glossy dark eyes with a white highlight, small dark nose, a gentle smile. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, symmetrical, calm content face. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

### 포메 기본 6판 (12/06 — 5판 귀가 접힘·눈썹 점 그대로·주둥이 사라짐 → 특징을 처음부터 다시)

배운 것: ① 눈썹 점은 첨부한 3판 결과 그림에서 옮아 온 것 — 결과 그림을 모양 참고로 넣지 않는다. ② 'eyebrow·Shiba'처럼 하지 말 것을 이름으로 적으면 오히려 그린다 — 있어야 할 것만 적는다. ③ "귀를 낮게"는 접힌 귀가 된다 — 작고 곧게 선 귀로 적는다. ④ 볼까지 크림이면 시바 얼굴 — 포메 얼굴은 주황, 크림은 턱 아래 목털부터.
포메를 포메로 보이게 하는 건 "동그란 털 고리(사자 갈기) 한가운데 작은 여우 얼굴".
첨부: `icons/dot-dogs/pom.webp` 하나만(있으면 진짜 주황 포메 사진을 더해도 좋음).

```
Draw a cute orange Pomeranian as a smooth soft-cartoon illustration. The attached pixel-art dog shows which dog it is.

THE KEY LOOK: a small, delicate fox-like face peeking out from the middle of a big round ring of fur, like a little lion's mane. The face is small compared with the fur ring around it.

FACE: the face is one solid warm orange from the forehead down to the cheeks. A short, slightly pointed, narrow muzzle that clearly pokes forward, a lighter golden tan only on the muzzle tip and chin. A small black button nose at the tip. Dark round eyes set close to the muzzle. A small happy mouth.
EARS: two small, pointed, upright triangle ears standing straight up at the top of the fur ring, close together, the tips poking just out of the fur. Ears are stiff and erect.
FUR RING: thick fluffy fur all around the face - over the top of the head, both cheeks and under the chin - flowing down into a full chest ruff. The ring and ruff are orange on the outside fading to light cream at the chest. Fur-tuft edges all around the ring.
BODY: small and compact, mostly hidden behind the chest ruff. Tiny front legs with small round cream paws just showing at the bottom.
TAIL: a big plume of fur lying up over the back, fanning out behind the head on the right side, orange at the base fading to cream at the fluffy ends.
COLORS: rich deep orange (#E88A3C) for the face, head, ears and outer fur; light cream (#FEE7C5) only on the chest ruff, the paws and the tail ends; golden tan on the muzzle tip.

STYLE: smooth clean shapes, no pixels. Soft dark-brown outline with small fur tufts around the fur ring, chest ruff and tail. Two or three tones per color area. Glossy eyes with a white highlight. Cute, cozy-game look. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, symmetrical, calm content face. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

### 포메 기본 7판 (12/06 — 큰 도트 포메와 나란히 보니 소프트 카툰이 '흔한 귀여운 강아지 얼굴'로 바꿔 버린 것: 큰 갈색 눈·눈 위 연한 점·입 둘레 없음)

도트 포메에 있는데 카툰에서 사라진 것: 작고 새까만 눈 · 눈 사이·눈 위는 **더 진한** 주황 · 코 아래 짙은 회갈색 입술·입 · 크림은 눈 아래 바깥 볼부터 주둥이를 둥글게 감쌈 · 여러 톤 섞인 털결 · 몸 둘레 전체 들쭉날쭉한 털끝.
방법: 그림을 설명해 새로 그리게 하지 말고, 큰 도트 포메 한 장을 첨부해 "도트만 지우고 그대로 다시 그리기"(옮겨 그리기).

```
Redraw the attached pixel-art Pomeranian as a smooth soft-cartoon illustration. This is a TRACE, not a new design: keep the same dog, the same pose, the same proportions and every feature exactly where it is. Only the pixels go away - replace the square pixel edges with smooth shapes and soft lines.

Keep these exactly as in the picture:
- EYES: small, solid black, round, with one tiny white highlight. Same size and position as in the picture - do not enlarge them, no brown iris.
- FOREHEAD and the area between and above the eyes: a DARKER orange than the rest of the head, just like the picture.
- MUZZLE and MOUTH: the small short cream muzzle with the black nose, and under the nose the dark grey-brown lips and mouth line exactly as in the picture.
- CREAM AREAS: cream starting below the eyes on the outer cheeks, wrapping around the muzzle, and running down the chest in a V to between the front legs. Everything else orange.
- FUR: several tones of orange mixed in streaks like the picture, not one flat color. Jagged little fur tips all along the outline of the head, ears, cheeks, body and tail.
- EARS, LEGS, PAWS, TAIL: same shape, size and colors as in the picture.

STYLE: smooth clean shapes, no pixels, no squares. Dark-brown outline that follows the jagged fur tips. Soft shading, two or three tones per color area. Must still read clearly at only 110 pixels tall.

FRONT VIEW, sitting, facing the viewer. No clothes, no collar.
One dog only, centered, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```

#### 7판 결과 (12/06) — 거의 통과. 남은 둘만 고치는 다듬기 (첨부: 7판 결과 그림 + 큰 도트 포메)
눈 위: 도트는 둘레보다 살짝 밝은 주황(#F8B97C)이 번지는 정도인데 카툰은 크림(#FEDAAF) 점으로 또렷해짐. 입: 도트는 코 밑이 짙은 회갈색(#43322D~#56453D)으로 채워져 있는데 카툰은 크림 위 선만.

```
Edit the FIRST image (cartoon dog). Change only the two things below and keep everything else exactly the same - same dog, pose, colors, outline, fur and size. The SECOND image (pixel-art dog) shows how these two areas should look.

1) ABOVE THE EYES: paint over the two light cream spots above the eyes with orange. As in the second image, the orange above the eyes is only a little lighter than the forehead and blends into it softly with no edge and no outline.
2) MOUTH: as in the second image, under the black nose there is a small filled area of dark grey-brown (#4A3832) - the lips and the slightly open mouth - wider and darker than a thin line, sitting inside the cream muzzle.

Keep the background flat pure chroma green (#00FF00). No text, no logo, no watermark, no sparkles.
```

## ⑦ 진짜 사진 → 소프트 카툰 시험 (12/06, vidIQ 그림 도구 — 모델은 도구가 고른 GPT Image 2.6, 앱의 Gemini 아님)
공개 사진(dog.ceo) 6장: 포메(흑백)·시츄·미니 슈나우저·믹스·웰시코기·토이푸들, 같은 프롬프트(사진 속 무늬·귀·주둥이·털결 그대로 옮기기 먼저, 그림체는 마지막).
결과: 생김새는 잘 잡음(흑백 포메 얼굴 반반·믹스견 주둥이 점박이·코기 이마 흰 줄·푸들 곱슬) — 사진은 정보가 많아서 작은 도트 그림 참고 때보다 특징을 훨씬 잘 따라감.
문제: 그림체가 소프트 카툰이 아니라 사진 같은 그림으로 감(사진을 주면 사진 쪽으로 끌림). → 다음: 그림체 견본(통과한 골든 기본) 한 장을 두 번째 첨부로 "이 그림체 그대로" — 사진 = 누구, 견본 = 어떻게. Gemini(Nano Banana)로 다시 돌려 앱과 같은 조건에서 확인.

## ⑧ 사진 → 소프트 카툰 공통 프롬프트 (12/06 "견종별로 지정해야 하나?" → 아니오, 하나로)
견종별 문장 X: 사진이 특징을 이미 담고 있음(⑦ 시험). 견종 글을 길게 쓰면 사진보다 견종 평균으로 끌려감(검은 포메 → 주황, 믹스견 → 아무 견종, 미용한 개 → 기본 털). 한국은 믹스·미용이 많다.
견종은 한 줄 힌트로만 — 사진에 안 보이는 곳(뒤로 숨은 꼬리, 옆모습이라 안 보이는 반대쪽)만 채우게. 지금 서버 CHAR도 `(breed: …)` 한 줄 그대로.
견종별 문장이 필요한 건 사진 없이 견종만 고른 기본 캐릭터(⑥ — 참고가 작은 도트 그림뿐이라).
첨부 둘: ① 사용자 사진 ② 그림체 견본(통과한 골든 기본 — 서버에 고정 그림으로 둠).

```
Two images are attached.
FIRST image: a photo of the owner's real dog. It decides WHO the dog is.
SECOND image: a finished cartoon dog. It decides only HOW to draw - copy its style exactly, never its breed, colors or shape.

Draw the dog from the FIRST image as one cute soft-cartoon game character in the exact style of the SECOND image. The owner must recognize their own dog at a glance.

From the photo, keep exactly: the coat colors and where each color is (every patch, mask, spot and marking in the photo, and nothing that is not in it); the ear shape and whether the ears stand up or fold; the muzzle length and shape, nose color and lips; the eye color; the coat length and texture (curly, wiry, silky, fluffy, smooth) and the haircut; the body build and leg length; the tail shape.{BREED_HINT}
Never draw a leash, lead or harness; if the photo has one, fill in the fur it covered. Keep any clothes the dog wears.

From the style image, copy: the same simple rounded shapes, the same dark-brown outline thickness, the same flat two-or-three-tone coloring, the same big glossy eyes with a white highlight, the same head-to-body ratio and the same level of detail. Fur is shown with a few clean tufts along the outline only - no individual hairs, no painterly strokes, no realistic shading. Must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW, sitting upright facing the viewer, calm content face, same size in the frame as the style image.
One dog only, centered, generous margin. No people, no other animals, no text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
Square image (1:1).
```
{BREED_HINT} = 사용자가 고른 견종이 있으면 ` If a part of the dog is hidden in the photo, fill it in like a typical ${breed}.` 없으면 빈칸.

## ⑨ 앱 '우리 개 사진 → 캐릭터'(서버 dog-sheet `CHAR`)를 소프트 카툰으로 바꾼 판 (12/06)
지금 서버 CHAR와 같은 틀 — 첨부 한 장(사진), 견종은 `(breed: …)` 한 줄, 자세(몸 오른쪽 3/4)·여백·초록 바탕 그대로. 바뀐 건 그림체 줄과 '털 표현·사진 같은 그림 금지'. 옷 입히기(OUTFIT)는 'same pixel style'을 'same soft-cartoon style'로 같이 바꿔야 한다.

```
Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
Draw ONE soft-cartoon game character of THIS SAME DOG. Its owner must instantly recognize their own dog: keep the face, eyes, nose, ear shape, coat colors, markings, coat texture (curly, fluffy, long, wiry or smooth) and tail shape exactly like the reference. Copy every patch, mask, spot and marking in the photo, and add none that is not in it.
Never draw a leash, lead or harness (a small collar is fine); if the photo has one, leave it out and fill in the fur it covered. Keep any clothes the dog wears.
Pose: sitting, full body, the body turned three-quarters to the right, the face toward the viewer with a gentle happy look.
Style: cute soft-cartoon illustration like a cozy mobile game character - simple rounded shapes, a soft dark-brown outline, flat colors with only two or three tones per color area, glossy eyes with a small white highlight, the head a little bigger than real. The coat texture is shown only by the shape of the outline and a few clean fur tufts: no individual hairs, no painterly brush strokes, no realistic shading, not a photo, no pixels. It must still read clearly when shown only 110 pixels tall.
One dog only, centered, about 80% of the picture height, with an empty margin around it - nothing touching the edges.
No text, no frames, no ground, no shadow, no props, no effects.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
```

### ⑨ 2판 (12/06 — 흰 포메 사진 1장 시험: 그림체·옷(조끼)·자세는 통과. 놓친 것: 표정(사진은 무표정·입 둘레 짙음 → 활짝 웃음), 코 색(분홍갈색 → 검정), 털 부피(동그란 털뭉치 → 매끈한 윤곽, 사모예드·고양이 느낌), 꼬리(큰 털 꼬리 → 작은 방울))
원인: 'gentle happy look'이 개 표정을 덮음 · 'simple rounded shapes'가 털 부피를 깎음 · 코·입·꼬리를 따로 짚지 않음.

```
Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
Draw ONE soft-cartoon game character of THIS SAME DOG. Its owner must instantly recognize their own dog, so copy these from the photo exactly:
- the face and its own expression: the mouth closed or open as in the photo, the dark lips or mouth area if the photo shows one, serious or smiling as in the photo - do not add a smile the dog does not have;
- the nose color (pink, liver, brown or black, as in the photo);
- the eye color, size and spacing;
- the ear shape and whether the ears stand up or fold;
- the coat colors, every patch, mask, spot and marking in the photo, and none that is not in it;
- the fur volume and texture: if the dog is a fluffy ball, keep it a round fluffy ball with many small fur tufts all around the outline; if it is curly, wiry, silky or smooth, show that;
- the tail: its size, fluffiness and how it is carried.
Never draw a leash or lead; if the photo has one, leave it out and fill in the fur it covered. Keep any clothes or vest the dog wears.
Pose: sitting, full body, the body turned three-quarters to the right, the face toward the viewer.
Style: cute soft-cartoon illustration like a cozy mobile game character - a soft dark-brown outline, flat colors with only two or three tones per color area, glossy eyes with a small white highlight, the head a little bigger than real. Show the fur with clean tufts along the outline: no individual hairs, no painterly brush strokes, no realistic shading, not a photo, no pixels. It must still read clearly when shown only 110 pixels tall.
One dog only, centered, about 80% of the picture height, with an empty margin around it - nothing touching the edges.
No text, no frames, no ground, no shadow, no props, no effects.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
```

### ⑨ 3판 = 두 단계 (12/06 — 2판: 털뭉치는 살았는데 짙은 입을 회색 세모 주둥이로 키움·코 아직 검정·눈 작고 아이라인·귀 뾰족·씩 웃음)
배운 것: "사진대로 옮겨라"는 일반 문장은 무엇이 이 개의 특징인지 모델이 고르지 못한다 — 짚어 준 것은 과장하고(짙은 입 → 큰 세모), 안 짚은 것은 견종 평균으로(코 검정·뾰족 귀).
방법: 1단계에서 사진을 글로 읽어 '이 개만의 특징' 목록을 받고(Gemini 글 응답, 그림 안 그림), 2단계 그림 프롬프트에 {FEATURES}로 넣는다. 사람이 손으로 하던 비교를 앱이 자동으로.

1단계 (첨부: 사진, 글로만 답):
```
Look at this photo of a dog. List the 6 to 9 features that make THIS dog look like itself and different from a typical dog of its breed - the things its owner would recognize it by. Use short concrete phrases. For each, say the size relative to the face and the exact color (for example "small rose-brown nose, not black"). Always cover: face shape, eyes (size, shape, spacing, color), nose color, mouth and lips (and any tooth showing), expression, ears (size, shape, standing or folded), fur volume and color areas, tail. Describe only shapes, sizes and colors - never moods like grumpy, sleepy or sad (a drawing model exaggerates mood words). Include clothes it wears. Do not mention the background, a leash, or the photo itself. Answer with the list only, one feature per line.
```

2단계 = ⑨ 2판 프롬프트의 첫 문단 뒤에 넣기:
```
THIS DOG'S OWN FEATURES - the most important part, draw every one of them, each at its real size and color, without enlarging or exaggerating any of them:
{FEATURES}
```

예: 흰 포메 사진에서 손으로 뽑은 1단계 답(이 판대로 2단계를 시험) —
```
- round, flat teddy-bear face inside a big fluffy cream-white fur ball
- big round dark-brown eyes set wide apart, outer corners slightly droopy, no dark eyeliner
- small rose-brown (pinkish brown) nose, not black
- only a tiny dark grey patch on the lips just under the nose, like a small mustache, with one tiny white lower tooth showing (slight underbite)
- deadpan, serious, slightly grumpy expression, mouth closed, no smile
- small rounded ears, half hidden in the fur, with cream tips
- very fluffy chest and body, cream-white all over with a faint warm cream on the head
- a big fluffy tail lying on the floor behind the dog on the right
- wears a pink waffle-knit vest harness
```

### ⑨ 3판 결과 (12/06) — 사진을 거의 그대로 다시 낸 실사 그림. 닮음은 완벽, 그림체는 사라짐.
배운 것: 사진 + "실제 크기·색 그대로"를 같이 주면 모델이 사진을 베낀다. → 2단계 그림엔 사진을 넣지 않는다. 닮음은 1단계 글 목록이, 그림체는 카툰 그림이 맡는다.
앱 흐름안: ① 사진 → 특징 글(그림 없음) ② 특징 글 + 고정 그림체 견본(서버에 둔 카툰 한 장) → 캐릭터. 사진은 ②에 안 감.

#### ⑨ 4판 시험 — 첨부: ⑨ 2판 결과(카툰, 그림체·몸·조끼가 맞은 것) 한 장만, 사진 없이
```
Edit the attached cartoon dog. It is a soft-cartoon game character and must stay one: keep exactly its drawing style, outline, flat colors, pose, body, fur-ball shape, pink vest, tail and size. This is a cartoon drawing, never a photo - no realistic fur, no photo shading.
Change only the face and ears so they match this dog's real features:
- the nose: small and rose-brown (pinkish brown), not black;
- the eyes: big, round, dark brown, set wide apart, outer corners slightly droopy, no eyeliner;
- the mouth: remove the big grey triangle. Only a tiny dark grey patch on the lips right under the nose, like a small mustache, with one tiny white lower tooth peeking out;
- the expression: deadpan, serious, slightly grumpy, mouth closed, no smile;
- the ears: small and rounded, half hidden in the fur, with cream tips - not pointed.
Keep the background flat pure chroma green (#00FF00). No text, no logo, no watermark, no sparkles.
```

#### ⑨ 4판 결과 (12/06) — 거의 다 옴: 분홍갈색 코·작고 둥근 귀·입 밑 짙은 점·무표정·털뭉치·조끼 OK. 넘친 것: 눈이 반쯤 감긴 졸린/심드렁 눈('droopy'+'grumpy'를 과장), 눈 위 연한 점이 또 생김.
배운 것: 기분 낱말(grumpy·droopy·serious)은 과장된다 — 생김새(모양·크기·색)로만 적는다. 1단계 프롬프트에도 이 줄을 더함.

#### 4판 결과 다듬기 (첨부: 4판 결과 한 장)
```
Edit the attached cartoon dog. Keep everything exactly the same - style, outline, colors, body, fur, vest, ears, nose, mouth and size - and change only the eyes and the area above them:
- the eyes are fully open, big and perfectly round, dark brown with a glossy white highlight, the top edge of each eye a round curve with no eyelid line over it;
- the fur above the eyes is the same plain cream-white as the rest of the face, with no lighter or darker marks.
The mouth stays closed and neutral, a flat calm face. Keep the background flat pure chroma green (#00FF00). No text, no logo, no watermark, no sparkles.
```

#### 4판 다듬기 결과 (12/06) — 눈을 떴지만 흰자가 둘러 '놀란 눈'(사진은 흰자 없이 검은 눈동자뿐), 눈 위 연한 점은 그대로.
배운 것: 'big, perfectly round'는 흰자 있는 왕눈이 된다 → 눈은 '흰자 없음·끝까지 짙은 색·중간 크기'로 적는다. 고치기 그림에서 무늬를 없앨 땐 "무늬 없음"보다 "그 자리를 둘레 색으로 칠해라"(자리 짚기)가 먹힌다.

```
Edit the attached cartoon dog. Keep everything exactly the same - style, outline, colors, body, fur, vest, ears, nose, mouth, face and size. Change only two things:
1) EYES: make them medium-sized and slightly oval, solid very dark brown almost black from edge to edge, with NO white of the eye showing around them, and one small white highlight dot in each. Calm, plain look - neither surprised nor sleepy.
2) Paint over the two small light oval spots above the eyes with the same cream-white as the forehead around them, so the forehead is one even color.
Keep the background flat pure chroma green (#00FF00). No text, no logo, no watermark, no sparkles.
```

#### 털결 (12/06 "털이 삐죽삐죽인데 사자같이 나와버림 — 포메 털 질감 하나도 안 살아")
원인: 그림체 줄의 'clean fur tufts along the outline'을 모델이 둥근 구름 물결(스캘럽)로 그림 + 머리 둘레를 따로 테로 둘러 사자 갈기. 포메 털은 가늘고 뾰족한 털끝이 몸에서 사방으로 뻗는 솜털 덩어리이고, 머리 털이 가슴까지 끊김 없이 이어진다.
앱용 털결 낱말표(1단계 특징 읽기·그림체 줄에 같이): 솜털·이중모(포메·스피츠) = 가늘고 뾰족한 털끝이 사방으로, 끝은 살짝 밝게 · 곱슬(푸들·비숑) = 작은 동그란 고리 · 뻣뻣(슈나우저·테리어) = 짧고 거친 들쭉날쭉 · 비단(시츄·요키·말티즈 긴 털) = 길게 흘러내리는 가닥 · 단모(비글·프렌치불독) = 매끈한 외곽선. 둥근 구름 물결은 쓰지 않는다.

```
Edit the attached cartoon dog. Keep the face, eyes, nose, mouth, ears, vest, pose, colors, cartoon style and size exactly the same. Change only how the fur is drawn, so it reads as a Pomeranian's coat:
- Replace every round, bumpy, cloud-like scallop on the outline with many fine, thin, pointed wisps of fur - like a soft dandelion puff or cotton candy - standing straight out from the body in all directions, short near the face and longer on the cheeks, chest and tail.
- The head fur flows down into the chest and body as ONE continuous puff - no separate ring or rim around the head, nothing like a lion's mane.
- The outline gets thinner and breaks up at the wisp tips; the tips are a slightly lighter cream than the inside. Add a few thin soft strand lines inside the fur, following the direction it grows.
- The tail is the same kind of fine, pointed, airy wisps, not a round ball.
Still a clean cute cartoon - not a photo, no realistic hair rendering.
Keep the background flat pure chroma green (#00FF00). No text, no logo, no watermark, no sparkles.
```

#### 털결 고치기 결과 (12/06 "미친 거 아니냐고") — 둥근 덩어리는 그대로 두고 바늘 같은 가는 선만 꽂음(고슴도치·정전기). 실패.
배운 것: ① 고치기 그림을 거듭하면 쌓여서 망가진다 — 털처럼 몸 전체에 걸친 건 고치기로 안 됨. ② 가는 선 털은 초록 바탕 지울 때 테두리가 끊기고 110px에선 안 보인다. 방에서 보이는 건 외곽선의 '중간 크기 뾰족한 털 뭉치' 모양. ③ 털 그리는 법은 글보다 그림 견본이 정확 — 포메 7판(주황 카툰)의 털이 맞았다.
다음: 고치기 사슬을 버리고 새로 한 번에 — 그림체·털 견본(포메 7판) + 특징 글, 사진 없이. = 앱에서 돌릴 모양 그대로.

```
Draw a NEW soft-cartoon dog character. The attached cartoon Pomeranian is the STYLE reference: copy exactly its drawing style, outline, coloring, and above all HOW ITS FUR IS DRAWN - the same medium-sized pointed fur tufts around the outline, the same multi-tone fur, the same level of detail. Do not copy its colors, its face or its pose.

The new dog is a white Pomeranian with these features - draw every one, each at its real size, without exaggerating:
- cream-white all over, a faint warm cream on the head and ear tips
- round flat face; head fur flows down into the chest as one continuous fluffy coat
- medium-sized, slightly oval eyes, solid very dark brown almost black from edge to edge, no white of the eye showing, one small white highlight each
- small rose-brown (pinkish brown) nose
- a small dark grey patch on the lips just under the nose, one tiny white lower tooth showing
- mouth closed, plain calm face, no smile
- small rounded ears half hidden in the fur
- forehead one even cream-white color
- big fluffy tail behind on the right
- wears a pink waffle-knit vest

POSE: sitting, full body, the body turned three-quarters to the right, the face toward the viewer.
One dog only, centered, about 80% of the picture height, generous margin. No text, no logo, no watermark, no shadow, no sparkles.
Background: one flat pure chroma green (#00FF00). Never use green on the dog.
```

#### 견본 + 특징 글, 사진 없이 한 번에 — 결과 (12/06) ✓ 방식 통과
맞음: 소프트 카툰 그림체 · 포메 털(중간 크기 뾰족한 털 뭉치) · 흰 털 · 분홍갈색 코 · 흰자 없는 짙은 눈 · 눈 위 점 없음 · 입 밑 짙은 점 + 작은 이 · 웃지 않는 얼굴 · 분홍 조끼 · 큰 털 꼬리.
아쉬움: 사진보다 털 부피가 적어 날씬함(사진은 머리·가슴이 한 덩어리 털공) · 귀가 크고 뾰족(사진은 작고 둥글게 묻힘) · 조끼가 몸 전체 스웨터로 · 비율 16:9로 나옴(1:1 지정 필요).
→ 이 셋은 특징 글 한 줄씩으로 고칠 것. 앱 흐름 확정안: ① 사진 → 특징 글(Gemini 글 응답) ② 그림체 견본 + 특징 글 → 캐릭터(사진 안 보냄).
남은 시험: ①을 실제 모델에 맡긴 글로도 되는지 · 털결이 다른 개(단모 비글·곱슬 푸들)에서 포메 견본이 털을 덧붙이지 않는지 — 붙이면 털결별 견본 2~3장(솜털·곱슬·단모).

## ⑩ 타협안 — 한 번 부르기 프롬프트 (12/06 "타협을 봐서 프롬프트로") 
서버 구조는 그대로(사진 한 장 → 그림 한 장), `CHAR` 글만 바꿈. 지금까지 배운 것을 한 프롬프트에: 특징을 먼저 속으로 읽게 하기 · 모양·크기·색으로만 · 흰자/눈썹 점/웃음 같은 버릇 막기 · 털결별 그리는 법 · 사진 베끼기 막기('옮겨 그리기 말고 다시 디자인'). 두 단계보다 덜 확실 — 같은 사진 + 털결 다른 사진 2~3장으로 시험.
옷 입히기(OUTFIT)는 'same pixel style' → 'same soft-cartoon style'.

```
Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
Make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance.

STEP 1 - look first (do not write anything): study the photo and pick out what makes THIS dog look like itself and different from a typical dog of its breed. Check each of these and note its shape, size and color:
face shape · eyes (size, shape, spacing, color, whether any white of the eye shows) · nose color · mouth and lips (dark patches, a tooth showing) · ears (size, shape, standing or folded, how much they hide in the fur) · coat colors and every patch, mask or marking · fur volume and texture · body build and leg length · tail · clothes it wears.

STEP 2 - draw: redesign the dog as a simple, cute cartoon that keeps every feature from step 1 at its real size and color.
- Keep the dog's own face: its real expression, mouth closed or open as in the photo. Do not add a smile, do not make the eyes bigger, rounder or more sleepy than in the photo, and do not show white around the eyes unless the photo does.
- Add nothing that is not in the photo: no light spots above the eyes, no extra markings, no eyeliner.
- Never draw a leash or lead; fill in the fur it covered. Keep any clothes or vest exactly as worn (a chest vest stays a chest vest).
- Draw the fur by its texture: a fluffy double coat = medium-sized pointed fur tufts all around the outline, the head fur flowing into the chest as one continuous puff, never a separate mane ring; curly = small round curls; wiry = short rough jagged tufts; long silky = long smooth flowing locks; short coat = a clean smooth outline. Never draw a bumpy cloud-like scalloped outline, and never thin needle-like hairs.

STYLE: a clean soft-cartoon illustration like a cozy mobile game character - a soft dark-brown outline, flat colors with two or three tones per color area, glossy eyes with one small white highlight, the head a little bigger than real. It is a drawing, NOT a photo: no realistic fur rendering, no individual hairs, no photographic shading, no pixels. It must still read clearly at only 110 pixels tall.

Pose: sitting, full body, the body turned three-quarters to the right, the face toward the viewer.
One dog only, centered, about 80% of the picture height, with an empty margin around it - nothing touching the edges.
No text, no frames, no ground, no shadow, no props, no effects.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

## ⑪ 긴 엄격판 — 한 번 부르기 (12/06 "프롬프트를 길게 뽑아서 엄격한 기준으로") — ✓ 흰 포메 사진 첫 시험 "나는 만족" (12/06)
⑩을 부위별 규칙표로 늘림. 쓰는 원칙: 중요한 것을 앞에(모델은 앞쪽을 더 따름) · 하지 말 것은 이름 대신 '있어야 할 모습'으로(이름을 적으면 그림 — 눈썹 점·시바 교훈) · 기분 낱말 없이 모양·크기·색 · 마지막에 스스로 점검 목록.

```
Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
TASK: make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance. Likeness to this one dog comes first, the cartoon style second, cuteness last. Follow every rule below strictly.

PRIORITY ORDER - when two rules pull against each other, the earlier one wins:
1) the dog's own face (eyes, nose, mouth, expression)
2) its coat colors and where each color is
3) its outline: fur volume, ears, body build, tail
4) clothes it wears
5) the cartoon style

STEP 1 - STUDY THE PHOTO FIRST (silently, write nothing). Find what makes THIS dog look like itself and different from a typical dog of its breed. For each part below, note its exact shape, size compared with the face, and color. Ignore the background, the lighting and anything the dog is not wearing.

STEP 2 - DRAW, PART BY PART:
FACE SHAPE: the same width, roundness and flatness as in the photo. A short muzzle stays short, a long one stays long.
EYES: the same size, shape, spacing and color as in the photo. If no white of the eye shows in the photo, the eyes are solid dark color from edge to edge. The eyelids are open exactly as much as in the photo. One small white highlight dot per eye. The eye outline is simple - no lashes, no eyeliner.
AREA ABOVE THE EYES AND FOREHEAD: the same color as the fur around it, unless the photo clearly shows a marking there.
NOSE: the same size and the exact color as in the photo - pink, rose-brown, liver, brown or black.
MOUTH AND LIPS: closed or open exactly as in the photo. Keep dark lips, a dark patch under the nose or a tooth peeking out at their real small size. The expression is the dog's own resting face from the photo; the mouth line curves only as much as in the photo.
EARS: the same size, shape and position: standing, folded, floppy or half hidden in fur, pointed or rounded tips, inner ear color as in the photo.
COAT COLORS: copy every color area, patch, mask, saddle, spot and white blaze in the same place and the same size. Use the real color of each area; a white dog stays white, a cream dog cream, a black dog black. Add no marking that is not in the photo.
FUR VOLUME: the outline is as big and as puffy as the real coat. A fluffy dog stays a round fluffy shape; a sleek dog stays sleek. A trimmed or shaved coat keeps its haircut.
FUR TEXTURE - draw by the coat type in the photo:
- fluffy double coat: medium-sized pointed fur tufts all around the outline, head fur flowing into the chest as one continuous puff;
- curly coat: small round curls along the outline and a few inside;
- wiry coat: short rough jagged tufts, beard and eyebrows only if the photo shows them;
- long silky coat: long smooth flowing locks that fall downward;
- short coat: a clean smooth outline with no tufts.
The outline is never a row of round cloud bumps and never thin needle hairs.
BODY AND LEGS: the same build and leg length - stocky, slim, long-backed or tall as in the photo. Paws the color of the photo's paws.
TAIL: the same length, fluffiness and curl, carried the same way (up over the back, curled, down, or lying on the floor).
CLOTHES: draw any clothes, vest or harness exactly as worn, the same color and the same coverage - a chest vest stays a chest vest, not a full sweater. Never draw a leash or lead; fill in the fur it covered. Add no collar, bow or accessory that is not in the photo.

STYLE:
- A clean soft-cartoon illustration, like a cozy mobile game character. A drawing, never a photo.
- Soft dark-brown outline of even width around the whole dog, slightly thinner at fur tufts.
- Flat colors with two or three tones per color area; soft simple shading only. No individual hairs, no painterly brush strokes, no photographic fur, no gradients like a photo, no pixels.
- The head about 10 to 20 percent bigger than real, everything else true to the dog.
- Few, clear shapes: it must still read clearly when shown only 110 pixels tall.

POSE: sitting, full body, the body turned three-quarters to the right, the face toward the viewer. Both front paws on the ground. The tail visible.
COMPOSITION: one dog only, centered, about 80% of the picture height, an empty margin all around - nothing touching the edges. No text, no frames, no ground line, no shadow, no props, no effects, no sparkles.
BACKGROUND: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green or any similar green on the dog or its clothes.
Square image (1:1).

FINAL CHECK before you finish - compare your drawing with the photo and fix anything that fails:
- Would the owner say "that is my dog", not "that is a dog of that breed"?
- Eyes: same size, color and openness as the photo; white of the eye only if the photo shows it?
- Nose color, mouth and lips the same as the photo?
- Forehead and above the eyes: only markings the photo has?
- Ears, fur volume, tail and clothes the same as the photo?
- Fur drawn by the coat type rule, with no cloud bumps and no needle hairs?
- A clean cartoon, not a photo-like painting?
```

## ⑫ ⑪ 2판 (12/06 털결 다른 사진 셋 시험 뒤) — 치와와·비숑·믹스 강아지

> 12/08 가르시아 "서버에 넣어" — 서버 `CHAR`는 이 판에서 C6 → C8 → C13으로 바뀜(`sian-ref/char-test/PROMPT-BC.md`). 아래는 지난 판.
⑪ 결과에서 셋이 같이 빗나간 것만 고침(색·코·혀·이빨·하네스 색·목줄 빼기는 잘 됨):
- **시선**: 셋 다 몸 따라 오른쪽을 봄 → 사진은 카메라를 봄. 시선 규칙 + 자세 줄 "얼굴은 보는 사람 쪽, 눈은 정면".
- **눈 위 밝은 점**: 치와와·믹스에 또 생김 → 눈 위·이마를 '무엇이 있어야 하는지'로 더 좁힘(흰 줄무늬는 사진 자리·폭 그대로만).
- **귀 각도**: 믹스의 옆으로 벌어진 반쯤 선 귀가 꼿꼿한 뾰족 귀로 → 귀는 견종 기본이 아니라 사진 각도 그대로.
- **나이**: 새끼 강아지가 다 큰 개로 → 나이 규칙(새끼는 큰 머리·짧은 주둥이·굵은 발).
- **미용 실루엣**: 비숑 동그란 공 머리가 늘어진 귀 털로 갈라짐 → 미용 모양 규칙.
- **곱슬 털**: ⑪의 "구름 모양 테두리 금지"가 곱슬 규칙과 부딪혀 비숑이 뾰족 털로 → 금지를 곱슬 말고 다른 털에만.
- **하네스 크기**: 가는 끈 하네스가 몸통 조끼로 → 끈은 끈 폭 그대로.

```
Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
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

## ⑬ 한 장짜리 정면판 (12/07 가르시아 "한장짜리 정면 프롬프트도 고쳐줘") ← 사진 → 캐릭터 한 장, 지금 쓰는 판

가르시아가 쓰던 짧은 단독 캐릭터 프롬프트에서 자세만 바꿈: 몸 3/4 → 정면(두 눈·두 귀·두 앞발·무늬가 다 보이게 — 얼굴 창·얼굴 칩·짤 큰 컷과 같은 방향), 머리 위 모자 자리(hq DECISIONS 12/07 '직업은 모자로'), 키 80% → 75%.
서버 `CHAR`는 12/08부터 C13(C8 옷 규칙 + 프렌치불독 눈 + 부드러운 음영 — 원문 `sian-ref/char-test/PROMPT-BC.md` C13, 펼친 판 `sian-ref/char-test/PROMPT.md`, 서버 VERSION 2026-12-08e). 이 ⑬·⑫는 지난 판 기록.

```
Use the dog in the FIRST attached image as the only character reference${breed ? ` (breed: ${breed})` : ''}.
Make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance.

STEP 1 - look first (do not write anything): study the photo and pick out what makes THIS dog look like itself and different from a typical dog of its breed. Check each of these and note its shape, size and color:
face shape · eyes (size, shape, spacing, color, whether any white of the eye shows) · nose color · mouth and lips (dark patches, a tooth showing) · ears (size, shape, standing or folded, how much they hide in the fur) · coat colors and every patch, mask or marking · fur volume and texture · body build and leg length · tail · clothes it wears.

STEP 2 - draw: redesign the dog as a simple, cute cartoon that keeps every feature from step 1 at its real size and color.

* Keep the dog's own face: its real expression, mouth closed or open as in the photo. Do not add a smile, do not make the eyes bigger, rounder or more sleepy than in the photo, and do not show white around the eyes unless the photo does.
* Add nothing that is not in the photo: no light spots above the eyes, no extra markings, no eyeliner.
* Never draw a leash or lead; fill in the fur it covered. Keep any clothes or vest exactly as worn (a chest vest stays a chest vest). Never draw a hat.
* Draw the fur by its texture: a fluffy double coat = medium-sized pointed fur tufts all around the outline, the head fur flowing into the chest as one continuous puff, never a separate mane ring; curly = small round curls; wiry = short rough jagged tufts; long silky = long smooth flowing locks; short coat = a clean smooth outline. Never draw a bumpy cloud-like scalloped outline, and never thin needle-like hairs.

STYLE: a clean soft-cartoon illustration like a cozy mobile game character - a soft dark-brown outline, flat colors with two or three tones per color area, glossy eyes with one small white highlight, the head a little bigger than real. It is a drawing, NOT a photo: no realistic fur rendering, no individual hairs, no photographic shading, no pixels. It must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW. Sitting upright, full body, the body and the head both facing the viewer straight on - not turned to the side. Both eyes, both ears, the whole muzzle and both front paws are visible, the front paws side by side on the ground. The face is level (not tilted), looking straight at the viewer. Markings that are only on one side of the face or body stay on that same side. The tail shows beside the body or curled over the back as the dog really carries it.
One dog only, centered, about 75% of the picture height. Leave clear empty space above the head, about half the head's height (room for a hat added later), and an empty margin all around - nothing touching the edges.
No text, no frames, no ground, no shadow, no props, no hat, no effects.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```


## ⑭ 갸웃 한 장 (12/07 가르시아 "갸웃을 견종별로 만들어봐 · 갸웃도 현실에서 엄청난 포인트") — 첨부: ⑬ 정면 한 장

3×3 안에서는 두 번(③ 3판·4판) 다 고개가 거의 안 기울어 따로 한 장으로 받는다. Gemini는 "tilt"만 쓰면 무시하므로 눈 두 개를 잇는 선·귀 높이·정수리 위치로 기울기를 적는다. 견종은 첨부 그림만 바꾸면 된다(견종 이름 줄은 선택).

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings, same size in the picture.

Draw this same dog in ONE pose: the classic curious dog HEAD TILT, front view.
- The body stays exactly as in the reference: sitting upright, facing the viewer, both front paws on the ground.
- Only the head turns: the whole head is rolled about 30 degrees toward the RIGHT side of the picture, like a dog hearing a strange sound.
- Check the tilt by geometry: the line through the two eyes is clearly slanted (the eye on the right side of the picture is much lower than the other); the ear on the right side of the picture is clearly lower than the other ear; the top of the head has moved toward the right side of the picture; the nose is not straight above the chest center anymore.
- If the head looks almost level, it is wrong - tilt it more. A small tilt is not enough.
- Face: curious and attentive, eyes wide open looking at the viewer, mouth closed or slightly open, the ears perked up as much as this dog's ears can.
Keep everything that makes this dog itself: the same eyes, nose color, ear shape, markings, fur volume and texture. Add nothing new.

One dog only, centered, the same size as in the reference, clear empty space above the head and an empty margin all around - nothing touching the edges. Keep the bottom-right corner of the picture empty.
The picture must contain no writing of any kind: no words, no labels, no captions, no letters, no numbers. No frames, no ground, no shadow, no props, no hat, no effects, no sparkles, no question marks, no motion lines.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

## ⑬ 웃는 판 (같은 날 "첫번째 강아지를 웃는 상으로") — ⑬ POSE 아래 표정 줄만 바꿔 끼움

⑬ STEP 2 첫 줄("Keep the dog's own face … Do not add a smile …")을 아래로 바꾼다. 닮음이 먼저라 눈·코·입 모양은 사진 그대로 두고 입꼬리만 올린다.

```
* Keep the dog's own face shape, eyes, nose and mouth shape from the photo, but give it a gentle happy expression: the mouth slightly open in a soft smile, the corners of the mouth turned up, a small bit of tongue may show. Do not make the eyes bigger, rounder or more sleepy than in the photo, and do not show white around the eyes unless the photo does.
```


## ⑮ 표정 판 시험 (12/07 가르시아 "실험을 해보자") — 첨부: ⑬ 정면 한 장

정면 앉은 같은 몸에 얼굴만 아홉 가지. 칸 그림을 통째로 갈아 끼워 표정 연기(상황극·짤)·모자 자리 고정(hq DECISIONS 12/07 '직업은 모자로'). 얼굴만 오려 붙이지 않는다(칸마다 몸이 조금씩 어긋남).
칸 차례: base · happy · oops / proud · tilt · tired / bark · sulk · sleepy. 영어로 — 한글 칸 이름은 그림에 글씨로 옮겨 써짐(③ 4판 결과).

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings.

OUTPUT: ONE single square image only - an expression sheet with nine cells arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.

THE BODY IS IDENTICAL IN ALL NINE CELLS: copy the reference pose exactly in every cell - sitting upright, front view, facing the viewer, both front paws side by side on the ground, the same body size, the same position in the cell, the same tail. Only the face and the head change from cell to cell (eyes, eyebrows, mouth, ears, a small head movement). It must look like the same drawing with only the face redrawn.

Keep everything that makes this dog itself in every cell: the same eye color, nose color, ear shape, markings, fur volume and texture. Add nothing new.

The nine expressions, left to right, top to bottom:
Cell 1: the same face as the reference.
Cell 2: very happy - eyes closed in happy arcs, mouth wide open in a big smile, tongue out, ears up.
Cell 3: shocked and panicked - eyes wide open and round, small round open mouth, ears pressed back, body stiff.
Cell 4: proud and smug - chin raised a little, eyes half closed, a confident closed-mouth grin.
Cell 5: curious head tilt - the whole head rolled about 30 degrees toward the right side of the picture: the line through the two eyes is clearly slanted, the ear on the right side of the picture is clearly lower than the other, eyes wide open and attentive, mouth closed. The body does not tilt.
Cell 6: tired and worn out - droopy half-closed eyes, ears drooping down to the sides, mouth slightly open, head hanging a little lower.
Cell 7: barking - mouth wide open as if saying a loud "woof", eyes open and bright, ears forward.
Cell 8: sulking - cheeks a little puffed, mouth pressed into a small pout, eyes looking away to the side, ears flattened.
Cell 9: sleepy - eyes almost closed, a big yawn with the mouth open, ears relaxed.

Every cell: one dog only, centered in its cell, clear empty space above the head (room for a hat added later) and an empty margin all around - nothing touching the cell edges. Keep the bottom-right corner of the whole picture empty.
The picture must contain no writing of any kind: no words, no labels, no captions under the cells, no letters, no numbers. No grid lines, no frames, no ground line, no shadows, no props, no hat, no effects, no sweat drops, no sparkles, no hearts, no zzz, no sound marks, no motion lines.
Before finishing, check: is the body exactly the same in all nine cells? Is cell 5 clearly tilted? Is there no writing anywhere? Redraw anything that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```


### ⑮ 1판 결과 (12/07, `sian-ref/expr/pom_1.webp`)
몸은 아홉 칸이 같음(같은 줄 발 끝 높이 같음 · 몸 너비 같음 — `_dev/expr-sheet-cut.py`로 잘라 겹치면 다리가 한 장처럼). 갸웃 처음으로 성공. 글씨 없음, 제미나이 별 표시는 오른쪽 아래 빈자리.
문제: 당황·지침·삐짐·졸림 넷이 쫑긋 귀 → 늘어진 귀로 바뀜(칸 설명의 "ears pressed back / drooping"을 귀 모양을 바꾸라는 말로 읽음) → 다른 개처럼 보임. 당황 볼 옆 놀람 선 조금. 갈아 끼우기 시안 `expr-swap-sian.html`.

## ⑮ 2판 — 귀 규칙 (12/07 가르시아 "귀 규칙 고친 프롬프트") — 첨부: ⑬ 정면 한 장 · 지금 쓰는 판

1판과 같고 귀만: 칸 설명에서 귀 말을 모두 빼고, 귀는 모든 칸에서 첨부 그림과 같은 모양·같은 세움(선 귀는 서 있고, 늘어진 귀는 늘어진 채)으로 따로 한 덩어리 규칙. 기분은 귀를 살짝 벌리거나 모으는 것까지만. 견종마다 귀가 다르니 "upright"라고 쓰지 않고 "첨부 그림 그대로"로.

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings.

OUTPUT: ONE single square image only - an expression sheet with nine cells arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.

THE BODY IS IDENTICAL IN ALL NINE CELLS: copy the reference pose exactly in every cell - sitting upright, front view, facing the viewer, both front paws side by side on the ground, the same body size, the same position in the cell, the same tail. Only the face changes from cell to cell (eyes, eyebrows, mouth, and in cell 5 the angle of the head). It must look like the same drawing with only the face redrawn.

EARS ARE PART OF THE DOG, NOT PART OF THE EXPRESSION: in all nine cells the ears keep exactly the same shape, size, length and carriage as in the attached image - ears that stand up in the reference stay standing up, ears that hang down in the reference stay hanging down. Never fold, flop, droop or flatten an ear that stands up, and never lift an ear that hangs down. To show a mood, the ears may only lean a little outward or a little inward, keeping their shape. The outline of the head with its ears must stay the same in every cell, so that every cell is clearly the same dog.

Keep everything that makes this dog itself in every cell: the same eye color, nose color, markings, fur volume and texture. Add nothing new.

The nine expressions, left to right, top to bottom:
Cell 1: the same face as the reference.
Cell 2: very happy - eyes closed in happy arcs, mouth wide open in a big smile, tongue out.
Cell 3: shocked and panicked - eyes wide open and round, small round open mouth.
Cell 4: proud and smug - chin raised a little, eyes half closed, a confident closed-mouth grin.
Cell 5: curious head tilt - the whole head, with both ears, rolled about 30 degrees toward the right side of the picture as one rigid piece: the line through the two eyes is clearly slanted, the ear on the right side of the picture sits lower than the other but keeps its shape, eyes wide open and attentive, mouth closed. The body does not tilt.
Cell 6: tired and worn out - droopy half-closed eyes, mouth slightly open, head hanging a little lower.
Cell 7: barking - mouth wide open as if saying a loud "woof", eyes open and bright.
Cell 8: sulking - cheeks a little puffed, mouth pressed into a small pout, eyes looking away to the side.
Cell 9: sleepy - eyes almost closed, a big yawn with the mouth open.

Every cell: one dog only, centered in its cell, clear empty space above the head (room for a hat added later) and an empty margin all around - nothing touching the cell edges. Keep the bottom-right corner of the whole picture empty.
The picture must contain no writing of any kind: no words, no labels, no captions under the cells, no letters, no numbers. No grid lines, no frames, no ground line, no shadows, no props, no hat, no effects, no lines around the face, no sweat drops, no sparkles, no hearts, no zzz, no sound marks, no motion lines.
Before finishing, check: is the body exactly the same in all nine cells? Do the ears have the same shape as the attached image in all nine cells? Is cell 5 clearly tilted? Is there no writing anywhere? Redraw anything that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

### ⑮ 2판 결과 (12/07, `sian-ref/expr/pom_2.webp`)
당황·짖기·삐짐은 귀가 섬(나아짐). 지침·졸림은 여전히 귀가 처짐 — "tired"·"sleepy" 같은 기분 낱말을 보면 귀까지 바꿈. 갸웃은 오른쪽 귀 반쯤 접힘. 칸 사이 옅은 줄이 생김 · 제미나이 별 표시가 9칸 꼬리 위(오른쪽 아래 비우기가 안 지켜짐 — 개가 칸을 꽉 채워서).

## ⑮ 3판 — 귀는 손대지 않음 · 표정은 눈·눈썹·코·입만 (12/07 가르시아 "최대한 귀를 유지 · 감정표현은 눈과 코와 입만 · 귀는 건드리지 말게") — 첨부: ⑬ 정면 한 장 · 지금 쓰는 판

칸 설명에서 기분 낱말(tired·sleepy·shocked …)을 빼고 눈·눈썹·코·입 모양만 적음 — 기분 낱말이 귀를 바꾸는 핑계가 됨. 갸웃도 귀를 따로 적지 않고 "머리 전체를 그대로 돌림". 개를 칸의 70%로 줄여 오른쪽 아래 자리를 비움.

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings.

OUTPUT: ONE single square image only - a sheet with nine cells arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.

THE WHOLE DOG IS COPIED UNCHANGED INTO ALL NINE CELLS: the same body, the same pose (sitting upright, front view, facing the viewer, both front paws side by side on the ground), the same size, the same position in the cell, the same tail, the same head outline and THE SAME EARS. It must look like the same drawing nine times, with only the inside of the face redrawn.

ONLY THESE PARTS MAY CHANGE: the eyes, the eyebrows, the nose and the mouth. Nothing else changes.

THE EARS ARE NEVER TOUCHED: in every cell the ears are a pixel-perfect copy of the ears in the attached image - the same shape, size, angle and position. Do not fold, bend, droop, flatten, lower, raise, turn or move the ears in any cell, whatever the face shows.

The nine faces, left to right, top to bottom (describing only the eyes, eyebrows, nose and mouth):
Cell 1: exactly the face of the attached image.
Cell 2: eyes closed as two upward arcs, mouth wide open in a big smile with the tongue out.
Cell 3: eyes wide open and perfectly round with small pupils, eyebrows raised high, mouth a small round "o".
Cell 4: eyes half closed, eyebrows lowered, mouth closed in a confident one-sided grin.
Cell 5: the whole head turned about 30 degrees toward the right side of the picture as one rigid piece, exactly as drawn in cell 1 but rotated - the line through the two eyes is clearly slanted. Eyes wide open, mouth closed. The body does not move.
Cell 6: eyes half closed with heavy eyelids, eyebrows slanting down at the outer ends, mouth slightly open.
Cell 7: eyes open and bright, mouth wide open in a big round shape.
Cell 8: eyes looking to the side, eyebrows pulled together, mouth pressed into a small pout.
Cell 9: eyes fully closed as two downward arcs, mouth wide open in a big yawn.

Every cell: one dog only, centered in its cell, the dog no taller than about 70% of the cell, with clear empty space above the head (room for a hat added later) and an empty margin all around - nothing touching the cell edges. Leave the bottom-right corner of the whole picture empty green.
The picture must contain no writing of any kind: no words, no labels, no captions, no letters, no numbers. No grid lines, no dividing lines between the cells, no frames, no ground line, no shadows, no props, no hat, no effects, no lines around the face, no sweat drops, no sparkles, no hearts, no zzz, no sound marks, no motion lines.
Before finishing, check each cell against cell 1: are the ears exactly the same as in the attached image? Is the body exactly the same? Is cell 5 clearly tilted? Is there no writing and no line anywhere? Redraw anything that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

## ⑯ 직업 모자 셋 — 사장 · 요리사 · 카페 직원 (12/07 가르시아 "사장 요리사 카페직원 모자") — 첨부: ⑬ 정면 한 장(그림체·크기 견본)

hq DECISIONS 12/07 '역할은 처음엔 모자만'. 모자는 직업마다 한 번 그려 모든 개가 같이 씀 — 앱이 표정 판 머리 위에 얹고(크기는 머리 너비에 맞춰 키움) 당황 튐·지침 삐뚤·졸림 벗어 옆에·갸웃 기울기는 앱이 돌리고 옮김. 그래서 정면 한 방향 한 장씩, 아래 끝이 머리에 얹히는 모양으로. 한 판에 셋(그림 한 장 값).

```
Use the attached image ONLY as a reference for the drawing style and the size: the same soft cartoon style, the same dark brown outline color and thickness, the same soft flat colors with gentle shading. Do not draw the dog.

OUTPUT: ONE single image with three hats side by side in one row, evenly spaced, each on its own: left = boss hat, middle = chef hat, right = cafe staff cap.

All three hats:
- Seen straight from the front, at the same eye level as the dog in the attached image, as if the hat is sitting on that dog's head and the dog faces the viewer. Not tilted, not turned.
- Sized for that dog: the width of the brim or band is about two thirds of the width of the dog's head (between the ears), so each hat fits on top of the head between the ears.
- The bottom edge is a soft, slightly downward curve, as if it rests on a round head. Nothing hangs below the bottom edge.
- Simple and bold, readable when small. Solid shapes, no tiny details.

Left - boss hat: a black felt fedora with a short brim and a pinched crown, a deep pink band around it (#a3466a).
Middle - chef hat: a tall white chef's toque, puffy pleated top, a plain white band at the bottom.
Right - cafe staff cap: a warm brown baseball cap seen from the front, the visor facing the viewer and curving down a little, a small cream-colored coffee bean shape on the front panel (a shape only, no letters).

No dog, no head, no hair, no ears, no person. No text, no letters, no logos with letters, no numbers, no labels under the hats. No frames, no grid lines, no ground, no shadows under the hats, no sparkles, no effects.
Keep the bottom-right corner of the picture empty.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the hats.
Wide image (16:9).
```

## ⑰ 직업 손 소품 셋 — 사장 결재판 · 요리사 프라이팬 · 카페 직원 테이크아웃 컵 (12/07 가르시아 "손 소품도 프롬프트") — 첨부: ⑬ 정면 한 장(그림체·크기 견본)

모자(⑯)와 같이 직업마다 한 번 그려 모든 개가 같이 씀. 개 그림(표정 판)은 앞발이 바닥에 나란히 있어 소품을 쥐는 모양을 앱이 만들 수 없다 → 소품은 개 오른쪽 앞발 옆 바닥에 세워 두고 앞발에 살짝 기대는 자리(앱이 얹음, 뒤집으면 왼쪽). 그래서 소품은 바닥에 서는 모양 · 정면 · 크기는 앉은 개 앞다리 높이쯤.

```
Use the attached image ONLY as a reference for the drawing style and the size: the same soft cartoon style, the same dark brown outline color and thickness, the same soft flat colors with gentle shading. Do not draw the dog.

OUTPUT: ONE single image with three objects side by side in one row, evenly spaced, each on its own: left = boss clipboard, middle = chef frying pan, right = cafe takeout cup.

All three objects:
- Seen from the front, at the same eye level as the dog in the attached image, standing upright on the floor as if placed right next to that dog's front paw.
- Sized for that dog: each object is about as tall as the dog's front leg, from the paw to the chest. Not bigger.
- The bottom of each object is flat and level, so it can stand on the floor.
- Simple and bold, readable when small. Solid shapes, no tiny details.

Left - boss clipboard: a dark brown leather approval folder standing upright, a gold clip at the top, a white sheet with a few grey lines (lines only, no writing) and a small round red stamp mark.
Middle - chef frying pan: a black frying pan standing on its rim with the handle pointing straight up, a fried egg inside facing the viewer.
Right - cafe takeout cup: a white takeout coffee cup with a brown lid and a cream paper sleeve with a small brown coffee bean shape (a shape only, no letters), No steam.

No dog, no paws, no hands, no person. No text, no letters, no logos with letters, no numbers, no labels under the objects. No frames, no grid lines, no ground line, no shadows, no sparkles, no steam, no effects.
Keep the bottom-right corner of the picture empty.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the objects.
Wide image (16:9).
```

## ⑱ 직업 소품 — 입에 무는 판 (12/07 가르시아 "입에 무는 버전") — 첨부: ⑬ 정면 한 장(그림체·크기 견본)

⑰(앞발 옆 바닥)과 같은 셋을 입에 문 모양으로. 개 그림은 그대로 두고 앱이 소품을 입 위에 얹음 — 무는 곳(얇은 손잡이·가장자리)이 입을 가리고 소품 몸은 가슴 앞에 매달림. 입 벌린 표정(신남·짖기·졸림 하품)에선 앱이 소품을 툭 떨어뜨리는 연출로(입을 벌리면 떨어지는 게 자연스러움). 결재판·봉투는 가운데를 물고 아래로, 프라이팬은 손잡이 끝을 물고 팬이 옆으로.

```
Use the attached image ONLY as a reference for the drawing style and the size: the same soft cartoon style, the same dark brown outline color and thickness, the same soft flat colors with gentle shading. Do not draw the dog.

OUTPUT: ONE single image with three objects side by side in one row, evenly spaced, each on its own: left = boss clipboard, middle = chef frying pan, right = cafe paper bag.

Each object is drawn exactly as it would look while being carried in the mouth of the dog in the attached image, with the dog facing the viewer - but draw ONLY the object, no dog. Seen from the front, at the dog's eye level.
- Size: as if carried by that dog - the clipboard and the bag are about as wide as the dog's head, the frying pan about the same.
- The bite spot (the part inside the dog's mouth) is a plain, thin part, about as wide as the dog's mouth, with nothing drawn on it: no teeth, no tooth marks, no drool.
- Simple and bold, readable when small. Solid shapes, no tiny details.

Left - boss clipboard: a dark brown leather approval folder hanging straight down, carried by the middle of its top edge (that top-edge middle is the bite spot), a gold clip at the top, a white sheet with a few grey lines (lines only, no writing) and a small round red stamp mark, the front facing the viewer.
Middle - chef frying pan: a black frying pan carried by the end of its handle (the handle end is the bite spot); the handle points straight out to the right side of the picture and the pan hangs at its end, tilted a little so the fried egg inside faces the viewer.
Right - cafe paper bag: a small brown paper takeout bag with a twisted paper rope handle, hanging straight down, carried by the middle of the handle (the top of the handle is the bite spot), a cream coffee bean shape on the front (a shape only, no letters).

No dog, no mouth, no teeth, no paws, no person. No text, no letters, no logos with letters, no numbers, no labels under the objects. No frames, no grid lines, no ground, no shadows, no sparkles, no steam, no motion lines, no effects.
Keep the bottom-right corner of the picture empty.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the objects.
Wide image (16:9).
```

## ⑲ 카페 직원 — 나비넥타이 · 명찰(빈 판) · 베레모 (12/07 가르시아 "커피집 모자는 머리에 얹어 놓은 느낌 · 나비넥타이랑 명찰, 베레모도") — 첨부: ⑬ 정면 한 장(그림체·크기 견본)

야구 모자는 머리를 감싸 쓰는 모자라 정면 한 장을 얹으면 뚜껑처럼 보임 → 목(나비넥타이)·가슴(명찰)으로 직업을 보여 주거나, 위에 얹는 모자(베레모). 모두 점 하나에 붙이는 작은 그림이라 견종마다 붙일 자리만 한 번 재면 됨. 명찰은 빈 판으로 받아 이름은 앱이 씀(글자 판 규칙과 같게 — 그림 AI 글씨는 깨짐).

```
Use the attached image ONLY as a reference for the drawing style and the size: the same soft cartoon style, the same dark brown outline color and thickness, the same soft flat colors with gentle shading. Do not draw the dog.

OUTPUT: ONE single image with three objects side by side in one row, evenly spaced, each on its own: left = bow tie, middle = name tag, right = beret.

All three objects:
- Seen straight from the front, at the same eye level as the dog in the attached image, as if worn by that dog facing the viewer. Not tilted, not turned (except the beret, see below).
- Simple and bold, readable when small. Solid shapes, no tiny details.

Left - bow tie: a warm brown bow tie with a slightly darker knot in the middle, as worn just under the chin of that dog. Its width is about one third of the width of the dog's head. Flat and symmetrical, no collar, no strap, no ribbon around the neck.

Middle - name tag: a small rounded rectangle name badge, cream white with a brown border, as pinned on that dog's chest. Its width is about half the width of the dog's head, about twice as wide as it is tall. On the left end, a small brown coffee bean shape. The rest of the badge is completely EMPTY and plain - leave it blank for a name to be added later. A tiny gold pin clip showing at the top edge.

Right - beret: a soft brown felt beret with a tiny stem on top, as worn on top of that dog's head between the ears, leaning a little to the right side of the picture. Its width is about two thirds of the width of the dog's head. The bottom edge is a soft, slightly downward curve, as if it rests on a round head. Nothing hangs below the bottom edge.

No dog, no head, no ears, no hair, no neck, no person. No text, no letters, no numbers, no logos with letters, no writing on the name tag, no labels under the objects. No frames, no grid lines, no ground, no shadows, no sparkles, no effects.
Keep the bottom-right corner of the picture empty.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the objects.
Wide image (16:9).
```

### ⑲ 결과 (12/07, `sian-ref/job-props/src/cafe_1.webp` → `cafe_bow`·`cafe_tag`·`cafe_beret`)
나비넥타이·빈 명찰(왼쪽 원두·위 핀)·베레모 셋 다 주문대로, 명찰 아래 바닥 얼룩만(자를 때 빠짐). 표정 시안 [카페 비교]에 얹어 봄: 야구 모자는 여전히 뚜껑 같음 · 베레모는 귀 사이에 자연스러움 · 넥타이+명찰은 모자 없이도 직원처럼 읽힘(포메는 가슴 털 위에 떠 보일 수 있음). 카페를 목·가슴 소품으로 갈지는 '역할은 처음엔 모자만'과 부딪혀 아직 안 정함.

## ⑬ 웃는 판 전체 (12/07 가르시아 "웃는 단독 강아지 만드는 프롬프트") — 첨부: 사진(또는 견종 그림)

⑬에서 STEP 2 첫 줄을 웃는 줄로 바꾸고, 웃음 때문에 귀가 바뀌지 않게 한 줄 · 오른쪽 아래 비우기(제미나이 별 표시 자리)를 더함. 견종 자리는 그림에 맞게 바꾸거나 괄호째 지움.
웃는 판을 표정 판(⑮) 첨부로 쓰면 1칸("첨부 그림과 같은 얼굴")도 웃는 얼굴이 됨.

```
Use the dog in the FIRST attached image as the only character reference (breed: Pomeranian).
Make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance.

STEP 1 - look first (do not write anything): study the photo and pick out what makes THIS dog look like itself and different from a typical dog of its breed. Check each of these and note its shape, size and color:
face shape · eyes (size, shape, spacing, color, whether any white of the eye shows) · nose color · mouth and lips (dark patches, a tooth showing) · ears (size, shape, standing or folded, how much they hide in the fur) · coat colors and every patch, mask or marking · fur volume and texture · body build and leg length · tail · clothes it wears.

STEP 2 - draw: redesign the dog as a simple, cute cartoon that keeps every feature from step 1 at its real size and color.

* Keep the dog's own face shape, eyes, nose and mouth shape from the photo, but give it a gentle happy expression: the mouth slightly open in a soft smile, the corners of the mouth turned up, a small bit of tongue may show. Do not make the eyes bigger, rounder or more sleepy than in the photo, and do not show white around the eyes unless the photo does. Do not change the ears for the smile: they keep exactly the shape and carriage they have in the photo.
* Add nothing that is not in the photo: no light spots above the eyes, no extra markings, no eyeliner.
* Never draw a leash or lead; fill in the fur it covered. Keep any clothes or vest exactly as worn (a chest vest stays a chest vest). Never draw a hat.
* Draw the fur by its texture: a fluffy double coat = medium-sized pointed fur tufts all around the outline, the head fur flowing into the chest as one continuous puff, never a separate mane ring; curly = small round curls; wiry = short rough jagged tufts; long silky = long smooth flowing locks; short coat = a clean smooth outline. Never draw a bumpy cloud-like scalloped outline, and never thin needle-like hairs.

STYLE: a clean soft-cartoon illustration like a cozy mobile game character - a soft dark-brown outline, flat colors with two or three tones per color area, glossy eyes with one small white highlight, the head a little bigger than real. It is a drawing, NOT a photo: no realistic fur rendering, no individual hairs, no photographic shading, no pixels. It must still read clearly at only 110 pixels tall.

POSE: FRONT VIEW. Sitting upright, full body, the body and the head both facing the viewer straight on - not turned to the side. Both eyes, both ears, the whole muzzle and both front paws are visible, the front paws side by side on the ground. The face is level (not tilted), looking straight at the viewer. Markings that are only on one side of the face or body stay on that same side. The tail shows beside the body or curled over the back as the dog really carries it.
One dog only, centered, about 75% of the picture height. Leave clear empty space above the head, about half the head's height (room for a hat added later), and an empty margin all around - nothing touching the edges. Keep the bottom-right corner of the picture empty.
No text, no frames, no ground, no shadow, no props, no hat, no effects.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

### ⑬ 웃는 판 결과 — 다리 긴 개 (12/07, 이탈리안 그레이하운드 도트 그림 첨부)
닮음은 좋음(장미 귀·회색·가슴 흰 줄·흰 발). 걸린 것: 꼬리 빠짐(정면이라 몸 뒤로 숨김) · 눈 위 밝은 점 · **머리가 너무 작음**(그림 90%가 목·다리 — 방 110픽셀이면 머리 20픽셀, 표정·모자가 안 보임) · 색이 거의 한 톤 · 키 75% 넘게 꽉 참.

## ⑬ 2판 — 다리 긴 개 규칙 (12/07 가르시아 "다리 긴 개 규칙 넣은 프롬프트") — 첨부: 사진(또는 견종 그림)

웃는 판 + 게임 캐릭터 비율(앉은 키 머리 3.5개까지, 다리 긴 개는 목·다리 줄이고 머리 키움, 짧은 개는 건드리지 않음) · 꼬리 꼭 보이게 · 눈 위 점 금지 더 세게 · 음영 두세 톤 자리 · 키 75% 넘지 않게.
결과: 꼬리·눈 위 점·음영은 고쳐졌으나 비율은 그대로(머리 4.4개), 이마 흰 줄이 새로 생김 → 3판.

## ⑬ 3판 — 무늬는 있는 곳에만 · 머리 3개 (12/07 가르시아 "2,3 프롬프트 개선해줘") — 첨부: 사진(또는 견종 그림) · 지금 쓰는 판

```
Use the dog in the FIRST attached image as the only character reference (breed: Italian Greyhound).
Make ONE soft-cartoon game character of THIS SAME DOG. Its owner must recognize their own dog at a glance.

STEP 1 - look first (do not write anything): study the image and pick out what makes THIS dog look like itself and different from a typical dog of its breed. Check each of these and note its shape, size and color:
face shape · eyes (size, shape, spacing, color, whether any white of the eye shows) · nose color · mouth and lips · ears (size, shape, standing or folded) · coat colors and EXACTLY where every patch, blaze or marking is - and where there is none · fur volume and texture · body build and leg length · tail (length, shape, how it is carried) · clothes it wears.

STEP 2 - draw: redesign the dog as a simple, cute cartoon that keeps every feature from step 1 at its real color and in the same place.

* Keep the dog's own face shape, eyes, nose and mouth shape, but give it a gentle happy expression: the mouth slightly open in a soft smile, the corners of the mouth turned up, a small bit of tongue may show. Do not make the eyes bigger, rounder or more sleepy than in the reference, and do not show white around the eyes unless the reference does.
* MARKINGS ONLY WHERE THE REFERENCE HAS THEM. If the face in the reference is one solid color, the cartoon face is that same solid color: no white stripe or blaze down the forehead or the nose, no light muzzle, no light spots or patches above the eyes - unless the reference clearly shows them. A white chest stays exactly the shape and size it is in the reference. White paws stay white paws.
* No eyelashes, no eyeliner, no strokes at the corners of the eyes. The eyes are simple round dark eyes with one small white highlight.
* Never draw a leash or lead. Keep any clothes exactly as worn. Never draw a hat.
* Draw the fur by its texture: a fluffy double coat = medium-sized pointed fur tufts around the outline; curly = small round curls; wiry = short rough tufts; long silky = long smooth locks; short coat = a clean smooth outline with no fur tufts anywhere, not even on top of the head. Never a bumpy cloud-like outline, never thin needle-like hairs.

GAME-CHARACTER PROPORTIONS (for every dog):
* The head is clearly bigger than real. When the dog sits upright, its whole height from the top of the head to the paws (ears not counted) is at most 3 head-heights. Measure it before finishing: if the dog is taller than 3 head-heights, make the head bigger and the neck and legs shorter until it fits.
* If the real dog has a long neck and long legs (greyhounds, whippets, Italian greyhounds, borzois, salukis, dobermans, great danes and similar), keep it slender and keep a long-legged look, but the neck is short - the head sits close above the shoulders - and the front legs are only about as long as the head is high. Like a cute game character, not a realistic tall dog.
* If the real dog is already short and compact, do not stretch it - just keep the head a little bigger than real.
* The face must be big enough that the eyes and the mouth read clearly when the whole dog is only 110 pixels tall.

TAIL: the tail must be visible. In this front view, draw it coming out from behind one hip and resting on the floor beside a back paw, or curled up beside the body or over the back so it shows beside the body, with its real length and shape. Never hide the tail completely behind the body.

STYLE: a clean soft-cartoon illustration like a cozy mobile game character - a soft dark-brown outline of medium thickness, flat colors with two or three tones per color area (a lighter tone on top, a darker tone in the shadow areas: under the head, between the legs, the far side of the body), glossy eyes with one small white highlight. It is a drawing, NOT a photo: no realistic fur, no individual hairs, no photographic shading, no pixels.

POSE: FRONT VIEW. Sitting upright, full body, the body and the head both facing the viewer straight on. Both eyes, both ears, the whole muzzle and both front paws are visible, the front paws side by side on the ground. The face is level, looking straight at the viewer. Markings that are only on one side stay on that same side.
One dog only, centered, about 70% of the picture height - not more. Leave clear empty space above the head, about half the head's height (room for a hat added later), and an empty margin all around - nothing touching the edges. Keep the bottom-right corner of the picture empty.
No text, no frames, no ground, no shadow, no props, no hat, no effects.
Before finishing, check: is the dog at most 3 head-heights tall? Is every marking where the reference has it, and nowhere else? Is the tail visible? Redraw anything that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

### ⑬ 3판 결과 (12/07, `sian-ref/expr/check/ig_base_3.webp`)
무늬는 해결(이마 줄·눈 위 점·속눈썹 없음, 꼬리 나옴). **비율은 하나도 안 바뀜**(머리 약 4개, 그림 90%) — 글(머리 몇 개·재 보기)로는 '닮게 그리기'를 못 이김.
제안(Claude, 정하지 않음): 비율은 프롬프트 대신 앱이 키 대신 **머리 크기로 맞추기** — 다리 긴 개는 키가 커지고(상한 1.5배쯤) 얼굴·표정·모자 크기는 모든 개가 같음. 꼭 짧게 하려면 글 대신 비율 견본 그림을 같이 첨부(각도 견본 2:1 격자처럼).
시츄 기본(`check/shih_base.webp`, ⑬ 2·3판 계열)은 한 번에 통과 — 털 많은 작은 개는 잘 됨.

## ⑮ 4판 — 사람 얼굴 막기 · 입 모양 셋 따로 (12/07 요키 3판 결과 "다른 견종하니 표정 보완이 필요") — 첨부: ⑬ 정면 한 장

3판 요키 결과: 귀 규칙은 통함(아홉 칸 귀 그대로). 걸린 것: 뿌듯·지침·삐짐이 사람 얼굴(이 보이는 비웃음·눈꺼풀·입술·흰자 째려보기 — 부위만 적으니 사람 부위로 그림) · 당황·짖기·하품 입이 모두 'o' · 털 많은 개는 눈이 작은 점 · 갸웃 30도에 귀가 옆으로 누움 · 별 표시가 9칸 몸 위.
4판: "개 만화 얼굴, 사람 부위 없음"(눈썹 = 눈 위 털 뭉치, 입 = 주둥이) · 입 벌리는 셋 모양 따로(작은 o · 아래턱 내린 네모 + 혀 · 세로로 긴 하품 + 말린 혀) · 뿌듯·삐짐·지침은 스티커처럼 읽히는 모양 · 갸웃 20도 귀째 한 덩어리 · 개 65%.
결과: 요키(`sian-ref/expr/yorkie_4.webp`) 일곱 칸 통과 — 사람 얼굴 거의 사라짐, 입 셋 구분. 남은 것: 갸웃 귀 여전히 누움 · 삐짐 반쯤 사람(볼터치) · 위 줄이 조금 크게 · 칸마다 작은 반짝이. 시츄(`check/shih_4.webp`) 통과 — 갸웃 처음으로 자연스러움(늘어진 귀). 이탈리안 그레이하운드(`check/ig_4.webp`) 실패 — 기본 한 장 머리가 작으니 2칸부터 머리를 키워 그려 칸마다 비율이 다름 · 단모인데 정수리 털.
제안(Claude): 갸웃은 표정 판에서 빼고 ⑭로 따로 받기(선 귀는 문장으로 못 고침), 빈 5칸엔 혀 날름·윙크 등.

## ⑮ 5판 — 비율 잠금 · 새 털·무늬 금지 · 삐짐 단순 (12/07 가르시아 "2,3 프롬프트 개선해줘") — 첨부: ⑬ 정면 한 장 · 지금 쓰는 판

```
Use the dog in the attached image as the ONLY character reference - same character, same soft cartoon style, same outline color and thickness, same proportions, same coat colors and markings.

OUTPUT: ONE single square image only - a sheet with nine cells arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.

THE WHOLE DOG IS COPIED UNCHANGED INTO ALL NINE CELLS: the same body, the same pose (sitting upright, front view, facing the viewer, both front paws side by side on the ground), the same size, the same position in the cell, the same tail, the same head outline and THE SAME EARS. It must look like the same drawing nine times, with only the inside of the face redrawn.

THE PROPORTIONS ARE LOCKED: in every cell the head is exactly the same size as in the attached image, the neck exactly the same length, the legs exactly the same length, the body exactly the same width. Do not make the head bigger or smaller in any cell, do not shorten or lengthen the neck or legs, do not "improve" the proportions. Cell 1 and cell 9 must have the same head size.

ONLY THESE PARTS MAY CHANGE: the eyes, the fur just above the eyes, and the mouth. Nothing else changes.

THE EARS ARE NEVER TOUCHED: in every cell the ears are an exact copy of the ears in the attached image - the same shape, size, angle and position. Do not fold, bend, droop, flatten, lower, raise, turn or move the ears in any cell.

NOTHING NEW APPEARS: no new fur tufts on top of the head, no new stripes, blazes, spots or patches, no blush on the cheeks. The coat and markings are exactly those of the attached image in every cell. A short-coated dog stays smooth everywhere.

THESE ARE CARTOON DOG FACES, NOT HUMAN FACES: like the expressions of a cute mobile-game dog sticker. Never draw human eyebrows, human eyelids, human lips, human teeth or a human smirk. The "eyebrows" are only small soft tufts of fur above the eyes, in the coat color. The mouth is the dog's own muzzle mouth: a simple dark line or a simple open shape with a pink tongue, no lips. Keep every face simple, bold and readable at 110 pixels tall. If the eyes are small or half hidden in fur, still draw them clearly visible in every cell.

The nine faces, left to right, top to bottom:
Cell 1: exactly the face of the attached image.
Cell 2: eyes closed as two upward arcs (like ^ ^), mouth wide open in a big smile with the pink tongue out.
Cell 3: eyes opened into two big round circles with small pupils, the fur tufts above the eyes raised high, mouth a SMALL round "o" - small, much smaller than in cells 7 and 9.
Cell 4: eyes closed as two gentle upward arcs, nose pointing a little up, mouth closed in a small, simple upward curve - a pleased, cute look, no teeth showing.
Cell 5: the whole head, ears included, turned about 20 degrees toward the right side of the picture as ONE rigid piece, exactly as drawn in cell 1 but rotated - the ears keep their shape and stay attached to the head exactly as in cell 1, the line through the two eyes is slanted. Eyes wide open and round, mouth closed. The body does not move.
Cell 6: eyes drawn as two flat horizontal lines (half closed), mouth slightly open as a small soft oval, a tiny bit of tongue at the corner.
Cell 7: barking - the lower jaw dropped far down so the mouth is a big wide-open rounded square, the pink tongue and the inside of the mouth clearly visible, eyes open and bright.
Cell 8: both eyes round and dark, looking far to the side (the dark eyes simply shifted to one side, no white of the eye, no eyelids), mouth a tiny downward curve like a small upside-down "u". No frown lines, no puffed cheeks.
Cell 9: yawning - eyes squeezed shut as two downward arcs, the mouth stretched open very TALL (taller than wide), the tongue curled up inside.

Every cell: one dog only, centered in its cell, the dog no taller than about 65% of the cell, with clear empty space above the head (room for a hat added later) and an empty margin all around - nothing touching the cell edges. Leave the bottom-right corner of the whole picture empty green.
The picture must contain no writing of any kind: no words, no labels, no captions, no letters, no numbers. No grid lines, no dividing lines between the cells, no frames, no ground line, no shadows, no props, no hat, no effects, no lines around the face, no sweat drops, no sparkles, no hearts, no zzz, no sound marks, no motion lines.
Before finishing, check each cell against cell 1: is the head exactly the same size? Are the neck and legs the same length? Are the ears exactly the same? Is there any new fur tuft or marking? Does any face look human? Are the open mouths of cells 3, 7 and 9 clearly different shapes? Is there no writing and no line anywhere? Redraw anything that fails.
Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use that green on the dog.
Square image (1:1).
```

### ⑮ 5판 결과 (12/07)
- 이탈리안 그레이하운드(`check/ig_5.webp`): 통과 — 아홉 칸 머리·목·다리 같음, 새 털·무늬 없음, 삐짐이 처음으로 개 얼굴(흘김 + 작은 ∩ 입). 갸웃은 접힌 귀 하나 뒤집힘.
- 시츄: **같은 프롬프트로 3번 중 1번 통과**(가르시아 "시츄는 3번 시도해야 제일 좋은 판" · "바꾸지 않았어"). 1번째(`check/shih_5a.webp`)는 화풍을 잃음 — 털 뭉치·음영이 사라진 옅은 선 스티커. 3번째(`check/shih_5c.webp`) 통과(갸웃은 기울이기 대신 고개를 돌림).
- 원인은 확실하지 않음: 처음엔 "NOTHING NEW … stays smooth"·"sticker"·"simple" 문장 탓으로 봤으나 같은 문장으로 통과 판도 나와 **문장보다 들쭉날쭉함**일 수 있음.

## ⑮ 6판 후보 — 화풍 고정 (12/07, 아직 시험 전) — 5판에서 문단 둘만 바꿈

시험 방법: 시츄로 3번 돌려 좋은 판이 몇 번인지 셈(5판은 3번 중 1번). 이탈리안 그레이하운드는 정수리 털이 다시 안 생기는지.

`NOTHING NEW APPEARS` 문단을 이걸로:
```
THE COAT IS COPIED EXACTLY, NOTHING ADDED, NOTHING REMOVED: the fur in every cell is exactly the fur of the attached image - the same fur tufts along the outline (a fluffy dog keeps every fluffy tuft, a short-coated dog stays smooth), the same markings in the same places, the same colors. Do not add new tufts, stripes, spots or blush, and do not remove or smooth away any tuft or marking.
```
그 바로 아래에 더함:
```
THE DRAWING STYLE IS LOCKED: every cell is drawn in exactly the same style as the attached image - the same outline thickness, the same two or three shading tones per color area (light on top, darker in the shadows), the same color strength (do not make the colors paler or flatter), the same amount of fur detail. It must not become a simpler, flatter sticker or icon style.
```
`THESE ARE CARTOON DOG FACES` 첫 문장 → `THESE ARE CARTOON DOG FACES, NOT HUMAN FACES: expressive faces of a cute mobile-game dog character, drawn in the attached image's style.` · `Keep every face simple, bold and readable at 110 pixels tall.` → `Every face must read clearly at 110 pixels tall.`

## ③ 5판 후보 — 동작 판 영어판 (12/07 가르시아 "표정 프롬프트, 동작 프롬프트 줘봐", 아직 결과 전) — 첨부: ⑬ 정면 한 장

③ 4판(한글 — 칸 이름을 그림에 글씨로 써 옴)을 같은 아홉 칸·같은 차례로 영어로 옮김(앱 `JOB_CUTS` 그대로) + 표정 판에서 배운 것: 귀는 첨부 그대로 · 기분 낱말 대신 눈·입 모양 · 개 70% · 오른쪽 아래 비우기.
칸 차례: oops(정면) · tilt · sleep / stand(옆) · sniff(옆) · proud(정면) / happy(정면 서서) · growl(옆) · belly.

```
Use the dog in the attached image as the ONLY character reference. Make a sprite sheet of THIS SAME DOG. Its owner must recognize their own dog at a glance in every cell.

OUTPUT: ONE single square image only - nine poses arranged in a 3 x 3 grid inside that one picture. Never make nine separate images.

STEP 1 - look first (do not write anything): study the attached image and note what makes this dog itself: face shape · eyes (size, shape, spacing, color, whether any white shows) · nose color · mouth and lips · ears (size, shape, standing or folded) · coat colors and every patch, mask or marking · fur volume and texture · body build and leg length · tail · clothes it wears.

STEP 2 - draw: in all nine cells keep every feature from step 1 at the same size, color and place.
* Eye size, shape and color, nose color, markings: identical in all nine cells. Only the pose and the eyes and mouth change.
* THE EARS ARE PART OF THE DOG, NOT PART OF THE POSE: in every cell the ears keep exactly the shape, size and carriage of the attached image - ears that stand up stay standing up, ears that hang stay hanging. Never fold, droop or flatten an ear that stands up. In the side-view cells, draw the same ears seen from the side.
* Add nothing that is not in the attached image: no light spots above the eyes, no new markings, no eyeliner, no eyelashes.
* Never draw a leash. Clothes or a vest stay exactly as worn in all nine cells; if there are none, no clothes, collar or accessories. Never draw a hat.
* Draw the fur by its texture: a fluffy double coat = medium-sized pointed fur tufts around the outline, the head fur flowing into the chest as one puff; curly = small round curls; wiry = short rough tufts; long silky = long smooth locks; short coat = a clean smooth outline. Never a bumpy cloud-like outline, never thin needle-like hairs.
* The side-view cells have the same fur volume and texture as the front-view cells. A fluffy dog must not become a slim short-coated dog from the side.

STYLE: exactly the same soft cartoon as the attached image - the same soft dark-brown outline, flat colors with two or three tones per color area, glossy eyes with one small white highlight, the head a little bigger than real. A drawing, not a photo: no realistic fur, no individual hairs, no photographic shading, no pixels. Each cell must read clearly at only 110 pixels tall.

The nine cells, left to right, top to bottom:
Row 1
Cell 1 (front view): sitting, facing the viewer. Eyes wide open and perfectly round with small pupils, eyebrows raised high, mouth a small round "o", the body pulled back a tiny bit.
Cell 2 (front view): sitting, facing the viewer, the whole head turned about 30 degrees toward the right side of the picture as one rigid piece - the line through the two eyes is clearly slanted, so this cell clearly differs from the others. Eyes wide open, mouth closed.
Cell 3: lying curled up in a round ball on the floor, eyes closed as two downward arcs, chin resting on the paws.
Row 2
Cell 4 (side view, facing right - the most important cell, draw it carefully): standing still on all four paws, legs straight under the body, not walking or running. Head up, looking ahead, the dog's own face, the tail carried as this dog really carries it.
Cell 5 (side view, facing right): standing on all four paws, the nose lowered close to the floor, sniffing, eyes looking down at the floor.
Cell 6 (front view): sitting, facing the viewer, chest pushed out, chin raised a little, eyes half closed, mouth closed in a confident grin, tail up.
Row 3
Cell 7 (front view): standing on all four paws facing the viewer, eyes closed as two upward arcs, mouth wide open in a big smile with the tongue out, tail up.
Cell 8 (side view, facing right): body leaning forward, the nose with a small wrinkle, the upper lip lifted only a little so just the tips of the teeth show, eyes narrowed - a small dog acting tough, still cute and not scary.
Cell 9: lying on its side, rolled a little onto its back so the belly shows, front paws bent in the air, head up looking at the viewer, eyes closed as two upward arcs, mouth open in a smile. The belly a little lighter than the coat.

Legs: all four legs in this dog's coat color, the far legs a little darker in the same color. Legs as furry as in the attached image, round paws. Real dog anatomy - front legs bend at the wrist, back legs bend backward at the hock.

Every cell: one dog only, the same size in all cells, centered in its cell, no taller than about 70% of the cell. Clear empty space above the head, about half the head's height (room for a hat added later), and an empty margin all around - nothing touching the cell edges. Never mirror any cell. Leave the bottom-right corner of the whole picture empty green.
The picture must contain no writing of any kind: no words, no labels, no captions, no letters, no numbers. No grid lines, no dividing lines between the cells, no frames, no ground line, no shadows, no props, no hat, no motion lines, no sparkles, no hearts, no sweat drops, no exclamation marks, no zzz.

Before finishing, check every cell against the attached image and redraw any cell that fails:
* Would the owner say "my dog", not just "a dog of that breed"?
* Are eye color, nose color, ears and markings the same in all nine cells?
* Do the side-view cells have the same fur volume and texture?
* Are cells 1, 6 and 7 front view, and cells 4, 5 and 8 facing right? Is cell 2 clearly tilted?
* Is there empty space above every head? Is there no writing and no line anywhere?

Background: one flat pure chroma green (#00FF00) everywhere, no gradient, no texture. Never use green, mint or teal on the dog or its clothes.
Square image (1:1).
```

## 표정 판 자동 검사 (12/07 가르시아 "시안잡아줘") — `_dev/expr-sheet-check.py` → `sian-ref/expr/check/check.json`, 시안 `expr-check-sian.html`

재는 것: 아홉 칸으로 나뉘는가 · 키·몸 아래 너비·머리 너비 차이 10% 안(갸웃 칸은 키·머리에서 뺌) · 기본 한 장 대비 색 진하기 80% 이상·음영 폭(털 밝기 표준편차) 88% 이상.
오늘 판 여덟 장 중 일곱 장이 사람 판정과 같음: 시츄 5판 1번째(음영 폭 74%)·이탈리안 그레이하운드 4판(머리 너비 28%)·포메 1판(머리 너비 20%)을 다시 그리기로 잡음. 놓친 것: 포메 2판(귀 하나 바뀜 — 숫자 차이가 작음).
못 재는 것: 표정이 맞는가 · 귀 · 사람 얼굴 · 글씨. 재 보고 뺀 것: 윤곽 울퉁불퉁함(털 뭉치) — 칸 크기에 따라 흔들림. 기준 숫자는 판 여덟 장에 맞춘 것이라 견종·판이 쌓이면 다시 맞춘다.


## 12/09 앱에 붙임
- 열여섯 견종 pose9·copter·dex를 `azit.html` 카툰 시험(`?soft=1`)에 붙임 — `SOFT_PH`(컷 높이 표: 서기·조르기·놀자·배·킁킁·으르렁·잠). 컷을 다시 자르면 표 숫자도 다시 잼.
- 포메 copter 다시 받으면 `SOFT_COP`에 pom을 더함.
