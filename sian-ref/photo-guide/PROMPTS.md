# 사진 찍는 법 그림 여덟 장 — 프롬프트

12/08 가르시아 "이모티콘 형태 8컷" → "1로 갈거야": 휴대폰 틀·모서리 꺾쇠·셔터는 앱이 그린다(`photo-guide.js` `pic`).
그림 AI는 **휴대폰 화면 속 장면만** 세로 3:4로. 첨부: 치와와 참고 그림 한 장(같은 강아지로).
받으면 `icons/photo-guide/<이름>.webp`(가로 600 정도) + `photo-guide.js` `IMG`에 `이름: 1`.

## 공통 (맨 위에 그대로)

```
The attached picture is the puppy character reference. Draw the SAME puppy: light-tan chihuahua-like puppy, big upright ears with pink inner lining, light marks above the eyes, big shiny brown eyes with white highlights, small pink blush on the cheeks, cream chest and paws, soft rounded body, the same thick soft dark-brown outline and flat soft-shaded emoticon style. Cartoon dog face, not a human face.

This picture is what a phone camera sees: a photo of the puppy, filling the whole image edge to edge. Draw ONLY the photo itself - the whole picture is the scene, with no phone, no screen border, no frame, no camera buttons, no corner brackets, no rounded corners.

SCENE: [장면]

Simple soft backgrounds with few details, pastel colors, emoticon sticker style. No text, no letters, no numbers, no check marks, no X marks, no arrows, no hands holding a phone, no logos, no watermark.
Portrait image, 3:4 (width 3, height 4). Leave the bottom 15% of the picture as plain ground or floor with nothing important on it (a shutter button is placed there later).
```

## 장면 여덟

### 1 big — 혼자, 화면 가득 (이렇게)
```
the puppy alone, sitting on soft green grass under a pale blue sky, close to the camera. The puppy is big in the picture: from the tips of its ears to its front paws it fills about 80% of the picture height, centered. It looks at the camera with a happy open-mouth smile.
```

### 2 eye — 눈높이에서, 카메라 보는 얼굴 (이렇게)
```
the puppy sitting on the grass, seen from exactly its own eye level - the camera is low, at the height of the puppy's eyes, so the far grass horizon line runs straight across the picture at the puppy's eye height and we look straight into its face, not down on it. The puppy looks directly into the lens, ears up, a happy open-mouth smile. Its whole body is in the picture, about 70% of the picture height.
```

### 3 whole — 발·꼬리까지 몸 전체 (이렇게)
```
the puppy standing on all four legs on the grass, body turned slightly so we see its front and side, head turned to look at the camera. The WHOLE puppy is inside the picture with a little space around it: the tips of the ears, all four paws and the whole raised curly tail are all clearly visible, nothing cut off at any edge. About 65% of the picture height.
```

### 4 light — 밝은 낮, 창가나 밖 (이렇게)
```
the puppy sitting on a wooden floor right beside a big bright window on a sunny day. Warm daylight pours in through the window and falls on the puppy, so its fur is bright and every detail of its face is clear, with a soft light patch on the floor. The puppy looks at the camera with a calm happy smile. About 70% of the picture height.
```

### 5 small — 멀리서 작게 (피해요)
```
a wide park scene photographed from far away: a big green lawn, a path and a few round trees under a pale blue sky. The same puppy is very small and far away in the middle of the lawn - only about 12% of the picture height - sitting and looking toward the camera. Most of the picture is empty grass and sky.
```

### 6 two — 다른 개·사람과 같이 (피해요)
```
the puppy sitting on the grass next to another dog of a different breed - a fluffy white round puppy in the same emoticon style - the two side by side, close together, both about the same size, both looking at the camera. Behind them the lower legs of a person in jeans and sneakers are standing (only from the knees down). Busy, crowded picture.
```

### 7 dark — 어두운 밤 · 흔들림 (피해요)
```
the puppy at night outside on a dark path, only a dim streetlight far away, deep navy-blue darkness everywhere. The puppy is dark and hard to see, its face mostly in shadow. The whole picture is motion-blurred, as if the camera shook: the puppy appears doubled with a faint ghost copy slightly to the side, and the outlines are smeared. Low light, grainy.
```

### 8 back — 뒤돌아본 · 옆모습만 (피해요)
```
the puppy seen from behind, walking away from the camera on the grass, head turned to the side so only its profile shows - we see its back, its raised curly tail, the backs of its ears and one side of its face in profile, but not its eyes looking at us and not its front face.
```

## 받은 그림 기록
- 12/08 1번(휴대폰까지 그린 판) — 톤은 좋음, 휴대폰이 판마다 바뀔까 봐 화면 속만 받기로 바꿈. 화면 속 판으로 다시.
- 12/08 화면 속 판 아홉 장 받음 → 여덟 칸에 넣음(원본 `src/`, `python3 _dev/photo-guide-cut.py` — ✦ 지우기·3:4 자르기).
  - 1 big: 비스듬히 앉은 판 두 장 중 하나를 더 꽉 차게 잘라 씀(눈높이 칸과 크기가 같아서).
  - 3 whole: 처음엔 앉은 그림만 와서 다시 받음 — 장면에 `standing, not sitting` 넣으면 좋음.
  - 7 dark: 첫 판은 배경이 실사 + 리드줄 + 정사각. 둘째 판(카툰 배경 추가 문장)은 너무 또렷해서 스크립트가 어둡게·잔상·번짐·잡티를 얹음.
