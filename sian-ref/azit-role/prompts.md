# 아지트 역할 소품 프롬프트

2026-11-30에 새 소품 멈춤을 풀었다. 개사장님 책상과 같은 틀로 쓴다: 같은 화풍 문장, 흰 바탕, 방 바닥 각도 22도, 글자 없음.
받은 그림은 이 폴더에 영어 이름 그대로 넣는다. 처리는 `_dev/azit-role-items.py`(개사장님 책상·커피 머신과 같은 자르기)로 하고, 역할을 입히면 생기는 소품(`need`)으로 넣는다.

**함께 올릴 그림:** `style-ref.png`(지난번 화풍 견본 — 소파 등 9개)

**겹침 방지(2026-11-30 가르시아 "샘플로 요청한 이미지가 겹쳐서 보이는 현상"):** 그림 도구는 그림을 붙이면 새로 그리지 않고 붙인 그림 위에 고쳐 그리려 해서,
견본·샘플이 흐릿하게 비쳐 겹쳐 나온다. 그래서 이렇게 한다.
- 새 소품은 **새 대화**에서 그리고, 그림은 **화풍 견본 한 장만**(물건 하나짜리 — 받아 둔 커피 머신 등) 붙인다. 소품 9개 모음 견본은 쓰지 않는다(모음 속 소파 등이 비친다).
- 샘플(다른 게임 화면 등)은 붙이지 않는다. 생김새는 프롬프트 글로 적어 둔다.
- 모든 새 소품 프롬프트 맨 앞에 아래 문장을 붙인다(아래 프롬프트들엔 이미 들어 있다).
  `Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.`
- 그래도 비치면: 같은 대화에서 "Start over on a blank canvas. Remove every trace of the reference image."를 보내고, 안 되면 새 대화로.
- 끓는 그림·뚜껑 연 그림처럼 "Same image exactly — change only…"는 받은 그림을 고치는 것이라 그대로 같은 대화에서 보낸다.

**받은 그림이 이상할 때:** 흰 바탕이 아니거나 바닥 그림자가 생기면 "흰 바탕, 바닥 그림자 없이 다시"를 한 줄 더 보낸다.

---

## 개재벌 ① 회장님 의자 — `chair_chaebol`

방에서 하는 일: 우리 개가 가서 앉아 쉬면 "펜트하우스 휴식 중."

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a chairman's huge armchair — a tall wingback armchair in deep burgundy velvet with a thick gold frame, gold studs along the edges, a plump seat cushion and short golden lion-claw feet.
It stands on the floor, seen from above at that isometric angle, turned like the sofa in the reference: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 3:4 (taller than wide).
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 개재벌 ② 회장님 금고 — `safe_chaebol`

방에서 하는 일: 우리 개가 가서 들여다보면 "금고 비밀번호가… 간식 번호였나."

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a big old-fashioned steel safe — a heavy dark green-black cube with rounded corners, a round gold combination dial and a gold handle on its front door, closed. On its top: a small neat stack of three gold bars and one golden dog bone.
It stands on the floor, seen from above at that isometric angle, turned like the sofa in the reference: its front door faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 1:1.
No money bills, no envelopes, no numbers on the dial.
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 개요리사 작은 주방 — `kitchen_chef` + 끓는 그림 `kitchen_chef_on`

방에서 하는 일: 우리 개가 가서 놀면 그동안만 끓는 그림으로 바뀐다(커피 머신과 같은 방식). 말은 "오늘의 메뉴 준비 중!"이고, 음식은 집사 몫이라 강아지가 먹는 모습은 넣지 않는다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a small cozy kitchen counter — a low wooden cabinet with two doors and a light wooden countertop. On the left of the top: a small two-burner stove with one red pot with a lid, burners off. On the right: a wooden cutting board with a carrot and a small cabbage, and a ladle and a whisk hanging from a little rail on the side.
It stands on the floor, seen from above at that isometric angle, turned like the sofa in the reference: its long front side faces the lower left and its short side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 4:3.
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

끓는 그림은 위 그림을 받은 같은 대화에서 이어서 보낸다.

```
Same image exactly — same object, same size, same position, same angle, same white background. Change only this: the pot is now boiling, with soft white steam rising from under the lid and a small blue flame under it. Nothing else changes.
```

## 김치 항아리(김장독) — `kimchi_jar` + 뚜껑 연 그림 `kimchi_jar_open`

2026-11-30 가르시아 "요리사도 넣을 거고 김치도 넣으려고 해"에 따라 추가했다. 효도 카드의 김장 날(`role-card.js` `hyo_kimjang`)과 같은 결이다.

방에서 하는 일: 우리 개가 가서 놀면 그동안 뚜껑이 열린 그림으로 바뀐다(커피 머신·작은 주방과 같은 방식). 말은 "엄마 김치 담그는 중!"이다.
다 담그면 커피잔처럼 김치통 하나가 남게 할 수도 있다. 김치(마늘·고춧가루)는 강아지에게 위험하니 강아지가 먹는 모습은 넣지 않는다.
어느 역할에 붙일지(개요리사 · 효도 · 누구나)는 정하지 않았다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a traditional Korean kimchi jar (onggi) — a round, wide-bellied earthenware jar in glossy dark reddish-brown with a slightly lighter rim, a few simple pale wave lines on its belly, and a matching round earthenware lid with a small knob, closed. It sits on a small low square wooden stand. Next to the stand, on the same stand top, one small whole napa cabbage.
It stands on the floor, seen from above at that isometric angle, turned like the sofa in the reference: the stand's front faces the lower left and its side faces the lower right. The stand's edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 1:1 (as wide as tall), a little shorter than the coffee machine.
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

뚜껑을 연 그림은 위 그림을 받은 같은 대화에서 이어서 보낸다.

```
Same image exactly — same object, same size, same position, same angle, same white background. Change only this: the lid is now off and leaning against the side of the jar, and the jar is full of bright red napa-cabbage kimchi heaped slightly above the rim, with a few pale green cabbage edges showing. Nothing else changes.
```

## 접시에 담은 김치 — `kimchi_plate`

2026-11-30 가르시아 "김치를 접시에 담은 거 만들어 줘"에 따라 추가했다. 항아리 대신, 또는 항아리에서 다 담근 뒤 남는 한 접시(커피잔처럼)로 쓴다.
보는 것만 하고, 강아지가 먹는 모습은 넣지 않는다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a small round white ceramic plate with a thin pale blue rim, holding a neat heap of bright red napa-cabbage kimchi — cut pieces stacked in a little mound, glossy red seasoning, a few pale green cabbage edges and a sprinkle of sesame seeds on top. Beside the plate on its right, a pair of simple wooden chopsticks lying parallel.
It lies flat on the floor, seen from above at that isometric angle; the plate looks like a flattened oval and the chopsticks point toward the upper right, along the room's floor lines at about 22 degrees (2 up for every 5 across).
Proportions: about 3:2 (wider than tall). Small object — about the size of a dog bowl.
Pure white background (#FFFFFF). No floor, no table, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 주방 세트 — 가르시아 샘플 그림으로 (`kitchen_chef` 대신)

2026-11-30 가르시아가 샘플을 보냈다(다른 게임 화면 캡처). 샘플은 어떤 구성인지 보여 주는 참고로만 쓰고, 그림은 우리 화풍으로 새로 그린다.
그 게임 그림을 그대로 베끼지 않는다. 샘플의 노란 선택 테두리·벽·창문·바닥은 빼고, 벽에 거는 후드도 빼서 바닥에 서는 주방 한 덩어리로 받는다.
샘플 구성: 진한 나무 하부장 + 밝은 상판, 왼쪽 개수대와 수도꼭지, 가운데 주전자와 채소 바구니, 오른쪽 흰 4구 쿡탑.
**붙이는 그림:** 화풍 견본 한 장만(받아 둔 커피 머신 그림). 샘플은 붙이지 않는다 — 처음엔 붙였다가 겹쳐 나와서(같은 날) 생김새를 글로 옮겼다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a compact kitchen counter set as one long straight piece of furniture — dark walnut-brown lower cabinets with small brass handles and a light cream stone countertop. On the left: a small stainless sink with a curved faucet. In the middle: a white kettle and a small woven basket of vegetables (a carrot, a green onion, a red apple). On the right: a white four-burner cooktop, burners off, with one red pot with a lid on a back burner. A little rail on the right side with a ladle and a whisk.
It stands on the floor: its long front side faces the lower left and its short side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 2:1 (long and low), front height about the height of a medium dog.
Pure white background (#FFFFFF). No floor, no wall, no range hood, no window, no cast shadow, no other objects, no dog, no people, no text, letters or brand logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

끓는 그림(`kitchen_chef_on`)은 받아 둔 주방 그림(`sian-ref/azit-role/kitchen_chef.webp`)을 붙여 고쳐 그리게 한다. 겹침 방지와 반대로 이번엔 붙인 그림 위에 고치는 게 맞다.
새 대화에서 화풍 견본 없이 이 그림 한 장만 붙인다. 넣을 땐 냄비 둘레(김 포함)만 잘라 원래 그림 위에 얹으므로, 다른 곳이 조금 달라져도 괜찮다(2026-11-30).

```
Edit the attached image. Keep everything exactly as it is — same kitchen counter, same size, same position, same angle, same pixel-art style, same white background. Change only the red pot on the back-right burner: it is now boiling — its lid is lifted slightly and tilted, soft white steam puffs rise from under the lid (2–3 small rounded clouds going straight up, staying close above the pot, not wider than the pot), and a small blue gas flame shows under the pot. Nothing else changes: the other burners stay off, no extra objects, no text.
```

## 주방 후드(벽 소품) — `hood_chef`

2026-11-30 가르시아 "후드도 벽 소품으로 프롬프트 만들어 줘"에 따라 추가했다. 주방 세트 위 벽에 거는 것이다.
벽 소품은 3차부터 정면으로 받고, 넣을 때 앱이 벽 기울기대로 민다(hq `notes/petwalk-azit-assets.md` "다시 받기 3차"). 튀어나온 두께(옆면)도 넣을 때 덧그린다.
글자가 없으니 오른쪽·왼쪽 벽 둘 다 한 장으로 된다. 주방 세트를 받은 같은 대화에서 보내면 색이 맞는다.

```
Create a brand-new image from scratch on a blank white canvas. Do not edit, trace, overlay or blend the attached image — nothing from it (its object, outlines, colors in place, background) may appear in the result. Use it only to copy the art style.
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette.
Draw ONE object only: a wall-mounted kitchen range hood, seen perfectly straight from the front (flat front view, no perspective, no visible sides or top) — a trapezoid chimney hood in dark charcoal-gray metal with a slim lighter trim along its bottom edge, a narrow vertical chimney duct rising from its top, two tiny round knobs and one small warm light on the bottom edge.
Its back is flat as if fixed to a wall.
Proportions: about 4:3 including the duct (the hood part is wider than tall).
Pure white background (#FFFFFF). No wall, no cast shadow, no other objects, no dog, no text, letters or brand logos, no watermark. Keep the whole object in frame with a margin on every side. Square image.
```

## 단짝 액자(벽 소품) — `frame_pal`: 새로 받지 않음

2026-11-30 가르시아 "이거잖아": 단짝 액자는 다시 받은 강아지 초상화(`sian-ref/azit-redo-1130/frame_dog.webp`)의 속 그림을 비운 것이라 따로 받지 않는다.
`python _dev/azit-frame-pal.py`로 만든다(속 칸 투명 + 점 그림 알파 1 칸 = 앱이 단짝 강아지를 끼우는 자리).
