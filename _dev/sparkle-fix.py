# 그림 AI 반짝이(흰 반투명 네 갈래 별)가 강아지 위에 겹쳐 찍힌 판 고치기 — 12/09 치와와 꼬리콥터 9칸(귀 위)
# 별 = 흰색을 거의 고르게(A) 덮은 네 갈래 별(|x|^P + |y|^P <= R^P). 초록 바탕 위 별 자리에서 A를 재고,
# 별 모양 안 강아지 점은 그만큼 흰색을 빼 원래 색으로, 바탕 점은 바탕 초록으로 되돌린다.
#   python3 _dev/sparkle-fix.py 판.webp 중심x 중심y 갈래길이R   (판을 그 자리에서 고침 — 원본은 받은 그림에서 다시)
import sys
import numpy as np
from PIL import Image

fn, cx, cy, R = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
P = 0.67                      # 갈래가 가는 정도(대각 쪽은 R의 약 35%)
im = np.asarray(Image.open(fn).convert('RGB')).astype(np.float32)
n = int(R * 1.6) + 4
sub = im[cy - n:cy + n + 1, cx - n:cx + n + 1]
ys, xs = np.mgrid[-n:n + 1, -n:n + 1].astype(np.float32)
f = (np.abs(xs) ** P + np.abs(ys) ** P) ** (1 / P) / R          # 1 = 별 가장자리
inside = np.clip((float(sys.argv[5]) if len(sys.argv) > 5 else 1.1) - f, 0, None) / 0.12; inside = np.clip(inside, 0, 1)                         # 가장자리 부드럽게
gr = (sub[..., 1] > 235) & (sub[..., 1] - np.maximum(sub[..., 0], sub[..., 2]) > 120)
smp = ((sub[..., 0] + sub[..., 2]) / 2)[gr & (inside > .99)]
A = np.median(smp) / 255 if smp.size > 30 else 0.30
import os
if os.environ.get('SPARKLE_A'): A = float(os.environ['SPARKLE_A'])   # 바탕에서 잰 값이 틀릴 때 손으로 (12/09 치와와 꼬리콥터 착지 칸 — 옅은 별)   # 별이 통째로 강아지 위면 바탕에서 못 잼 — 지금까지 잰 값(0.30~0.32)으로 (12/09 푸들·닥스 배)
print('별 흰색 비율', round(float(A), 3))
a = (A * inside)[..., None]
out = (sub - 255 * a) / (1 - a)
sub2 = np.where(gr[..., None] & (inside[..., None] > 0), [0, 255, 0], out)
# 별 둘레에 남는 옅은 테두리 선: 바탕 쪽(초록이 확 높은 점)은 바탕 초록으로 (12/09 시바·코기·골든)
edge = (f < 1.6)[..., None] & ((sub2[..., 1] > 200) & (sub2[..., 1] - np.maximum(sub2[..., 0], sub2[..., 2]) > 60))[..., None]
sub2 = np.where(edge, [0, 255, 0], sub2)
im[cy - n:cy + n + 1, cx - n:cx + n + 1] = sub2
Image.fromarray(im.clip(0, 255).astype(np.uint8)).save(fn, quality=92, method=6)
