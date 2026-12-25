# 창 넷 · 좁은 창 커튼 다시 받기 (2026-12-25)

기본 큰 창(격자 창도 같은 그림)·작은 창·긴 창·아치 창과, 좁은 창용 커튼. 까닭: 예전 판은 한 장에 11개라 그림이 작고(작은 창은 유리 폭 62점),
유리를 자홍으로 받아 창틀에 분홍이 번졌다. 그래서 한 장에 하나 · 유리와 바탕 모두 초록 · 각도와 비율은 밑그림으로.

- 한 번에 하나씩, 새 대화에서. 첨부 순서: 밑그림(guide) 먼저, 화풍 견본(style) 다음. 정사각형, 가장 큰 크기로.
- 받은 그림은 이 폴더에 `win_big.webp` · `win_small.webp` · `win_tall.webp` · `win_arch.webp` · `curtain_narrow.webp`로.
- 밑그림·견본 다시 만들기: `python3 _dev/window-v2-guide.py`

## A. 창 넷 — guide_1~4 중 하나 + style_window.png (프롬프트는 같음)

```
Two images are attached.
Image 1 is the LAYOUT GUIDE: a window frame with a sill on a green background.
Image 2 is the STYLE REFERENCE: a finished window from the same game.

Redraw the window from Image 1 as a finished game asset, in the art style of Image 2.

KEEP EXACTLY FROM IMAGE 1:
- the outline, proportions, position and size of the window in the frame
- the isometric angle: long edges drop 1 unit for every 2 units to the right, and all vertical edges are perfectly vertical
- the same visible faces, the same sill, and the same number of glass panes. If Image 1 has no bars across the opening, add none.

TAKE FROM IMAGE 2 ONLY THE STYLE:
- warm cream painted wood (about #F6EEDC), with beige shading (about #DED0B6) on the right side faces and the inner faces
- clean, even, dark brown outlines (about #705242), thin on inner edges, slightly thicker on the outer silhouette
- soft cartoon shading with two or three smooth tones, a faint highlight along the top edges, slightly softened corners
Do not copy the shape of the window in Image 2.

GREEN:
- The background is one flat solid green, #00B140, edge to edge.
- Every glass opening is an empty hole filled with the same flat #00B140. No glass, reflection, sky or scenery.
- No green tint, glow or reflected light on the frame. The frame contains only cream, beige and brown.

Draw one window only. No wall, floor, curtain, cast shadow, text, logo or border.
Square image, highest available resolution, crisp edges.
```

## B. 좁은 창 커튼 — guide_5_curtain.png + style_curtain.png

가운데 주름이 곧아야 앱이 길이를 줄여 긴 창·아치 창·작은 창에 같이 쓴다 — 그래서 묶지 않는다.

```
Two images are attached.
Image 1 is the LAYOUT GUIDE: a curtain rod with two long, narrow curtain panels on a green background.
Image 2 is the STYLE REFERENCE: a finished curtain from the same game.

Redraw the curtain from Image 1 as a finished game asset, in the art style of Image 2.

KEEP EXACTLY FROM IMAGE 1:
- the position, length and angle of the rod: it drops 1 unit for every 2 units to the right
- the position, width and length of both panels, and the empty gap between them
- both panels hang straight down, open and untied. The fold lines are vertical and parallel, and each panel keeps the same width from just below the rod to just above the hem.

TAKE FROM IMAGE 2 ONLY THE STYLE:
- cream cotton fabric (about #FBF0E2) with soft beige fold shading (about #E9D9BE)
- small gathered ruffles where the fabric wraps over the rod, and a softly scalloped hem that follows the same slope as the rod
- a light brown wooden rod with a round ball at each end
- clean, even, dark brown outlines (about #5E4032) with thinner lines for the folds
Do not copy the tied-back shape, the ties or the short length of the curtains in Image 2.

GREEN:
- The background, including the gap between the panels, is one flat solid green, #00B140, edge to edge.
- No green tint or reflected light on the fabric or the rod.

Draw one curtain set only. No window, wall, floor, tie, tassel, pattern, cast shadow, text, logo or border.
Square image, highest available resolution, crisp edges.
```

## 받은 뒤 보는 것

- 유리 칸이 초록 한 색인지 · 창틀에 초록이나 분홍 기가 없는지
- 밑그림과 겹쳤을 때 창틀이 어긋나지 않는지(특히 기울기)
- 커튼: 두 폭의 가운데 주름이 곧은지, 끈이 생기지 않았는지
