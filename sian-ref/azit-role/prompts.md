# 아지트 역할 소품 프롬프트

2026-11-30에 새 소품 멈춤을 풀었다. 개사장님 책상과 같은 틀로 쓴다: 같은 화풍 문장, 흰 바탕, 방 바닥 각도 22도, 글자 없음.
받은 그림은 이 폴더에 영어 이름 그대로 넣는다. 처리는 `_dev/azit-role-items.py`(개사장님 책상·커피 머신과 같은 자르기)로 하고, 역할을 입히면 생기는 소품(`need`)으로 넣는다.

**함께 올릴 그림:** `style-ref.png`(지난번 화풍 견본 — 소파 등 9개)

**받은 그림이 이상할 때:** 흰 바탕이 아니거나 바닥 그림자가 생기면 "흰 바탕, 바닥 그림자 없이 다시"를 한 줄 더 보낸다.

---

## 개재벌 ① 회장님 의자 — `chair_chaebol`

방에서 하는 일: 우리 개가 가서 앉아 쉬면 "펜트하우스 휴식 중."

```
Draw in exactly the same art style as the attached reference image: a cozy, high-resolution pixel-art game asset with crisp dark-brown outlines, soft shading and a warm, slightly muted palette, seen from the same isometric 3/4 top-down angle.
Draw ONE object only: a chairman's huge armchair — a tall wingback armchair in deep burgundy velvet with a thick gold frame, gold studs along the edges, a plump seat cushion and short golden lion-claw feet.
It stands on the floor, seen from above at that isometric angle, turned like the sofa in the reference: its front faces the lower left and its side faces the lower right. Its edges follow the room's floor lines at about 22 degrees (2 up for every 5 across), flatter than a standard isometric view.
Proportions: about 3:4 (taller than wide).
Pure white background (#FFFFFF). No floor, no cast shadow, no other objects, no dog, no text or letters, no watermark or logo. Keep the whole object in frame with a margin on every side. Square image.
```

## 개재벌 ② 회장님 금고 — `safe_chaebol`

방에서 하는 일: 우리 개가 가서 들여다보면 "금고 비밀번호가… 간식 번호였나."

```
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
