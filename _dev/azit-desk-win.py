# [아지트] 사장님 책상 앉기 가리개(2026-11-30 가르시아 "사장님 책상에 상호작용하면 강아지 의자 위에 얼굴만 올라오게")
#
# 개모차 창(stroller_win)처럼 흰 곳에만 강아지가 보인다: 책상 윗면(나무·명패·서류·컵)보다 위 — 의자 등판 앞과 그 둘레 빈 곳.
# 세로줄마다 위에서부터 처음 만나는 책상 점(의자 아닌 불투명 점) 바로 위까지 흰색. 원본(icons/azit-hd/desk_boss.webp) 크기로 만들어
# 앱이 점 그림 크기로 곱게 줄여 쓴다(azit.html RIDES.desk_boss).
#
# 쓰는 법: python _dev/azit-desk-win.py → icons/azit-room/desk_boss_win.png
import os
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
# 12/01 저녁 — 도트로 바꾼 책상(icons/azit-hd)은 의자 색이 점으로 뭉쳐 의자·책상 구분이 깨진다(가리개가 줄무늬로 나와 얼굴이 조각남) →
# 같은 크기·자리의 매끈한 원본(sian-ref/azit-hd/smooth-orig, _dev/azit-pixelize.py가 남김)이 있으면 그걸로 잰다
src = os.path.join(root, "sian-ref/azit-hd/smooth-orig/desk_boss.webp")
if not os.path.exists(src): src = os.path.join(root, "icons/azit-hd/desk_boss.webp")
im = np.asarray(Image.open(src).convert("RGBA")).astype(np.float64) / 255
rgb, a = im[..., :3], im[..., 3]
chroma = rgb.max(-1) - rgb.min(-1)
chair = (a > 0.5) & (chroma < 0.12) & (rgb.max(-1) < 0.5)   # 검은 가죽 의자(등판·팔걸이·바퀴)
desk = (a > 0.5) & ~chair
H, W = a.shape
m = np.zeros((H, W), np.uint8)
tops = []
for x in range(W):
    ys = np.nonzero(desk[:, x])[0]
    tops.append(ys.min() if len(ys) else H)
# 12/01 가르시아 "책상에 앉으면 세로 줄무늬" — 의자 가장자리에 의자로 안 잡힌 점 하나가 있으면 그 한 줄만 윗면이 높아져
# 앉은 강아지 얼굴에 1점짜리 세로 틈이 생겼다(x=315). 양옆 둘씩과 견줘 가운데값보다 높은(작은 y) 윗면은 가운데값으로
tops = np.array(tops)
for x in range(W):
    med = int(np.median(tops[max(0, x - 2):x + 3]))
    top = max(tops[x], med)
    m[:max(0, top - 2), x] = 255   # 책상 테두리선은 남긴다
out = np.zeros((H, W, 4), np.uint8); out[..., :3] = 255; out[..., 3] = m
# 12/01 가르시아 "의자랑 개랑 겹치고 몸통이 의자를 뚫고 나와서 어색해 — 개 얼굴만 의자에 나오게, 유모차처럼":
# 보이는 곳을 의자 등판 너비(맨 위 30줄에서 잰 의자 가로, 양옆 3픽셀 여유) 안으로 좁힌다 — 그 밖(팔걸이·책상 위 빈 곳)으로는 몸이 안 삐져나온다
top_cols = np.nonzero(chair[:30].any(0))[0]
x0, x1 = (max(0, top_cols.min() - 3), min(W, top_cols.max() + 4)) if len(top_cols) else (0, W)
m[:, :x0] = 0; m[:, x1:] = 0
out[..., 3] = m
print("chair columns", x0, x1, "→ 점", round(x0 / 4.5, 1), round(x1 / 4.5, 1))
Image.fromarray(out, "RGBA").save(os.path.join(root, "icons/azit-room/desk_boss_win.png"), optimize=True)
print("desk_boss_win", W, H)
