# 멍카페 가게 그림(12/08, soft-items-plan.html#shop) → 앱이 쓰는 작은 투명 그림 icons/soft/shop/<이름>.webp
#   python3 _dev/shop-art-cut.py
# 흰 바탕 중 판 가장자리와 이어진 것만 지움(컵 거품·유리처럼 안쪽 흰 곳은 남김), 덩어리만 남겨 잘라 긴 쪽 192점으로.
# 문 위 종은 받은 그림이 오른쪽으로 내려가는 막대라 왼쪽 벽(문 자리)에 맞게 좌우를 뒤집는다.
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'shop')
OUT = os.path.join(ROOT, 'icons', 'soft', 'shop')
C = 2000 / 3
# (이름, 받은 판, 자를 칸(x0, y0, x1, y1 — 원본 점), 뒤집기)
JOBS = [('pie', 'shop_small.webp', (0, 0, C, C), False),
        ('puccino', 'shop_small.webp', (C, 0, 2 * C, C), False),
        ('latte', 'shop_small.webp', (2 * C, 0, 2000, C), False),
        ('laptop', 'shop_small.webp', (0, 2 * C, C, 2000), False),
        ('americano', 'americano.webp', (0, 0, 2000, 2000), False),
        ('bell', 'cups_bell_2.webp', (1000, 300, 2000, 1500), True)]
MAXD = 192
os.makedirs(OUT, exist_ok=True)
for name, src, box, flip in JOBS:
    im = Image.open(os.path.join(SRC, src)).convert('RGB').crop(tuple(int(round(v)) for v in box))
    a = np.asarray(im).astype(np.int16)
    white = a.min(2) > 232
    lab, n = ndi.label(white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ~bg
    l2, k2 = ndi.label(fg, structure=np.ones((3, 3)))
    sz = ndi.sum(np.ones_like(l2), l2, np.arange(1, k2 + 1))
    big = max(sz)
    fg = np.isin(l2, [i + 1 for i, s in enumerate(sz) if s > big * 0.02])   # 작은 티끌은 버림(고구마처럼 떨어진 큰 조각은 남김)
    alpha = np.where(fg, 255, 0).astype(np.uint8)
    # 가장자리 한 줄 — 밝을수록 옅게(흰 테 번짐 줄이기)
    ring = fg & ~ndi.binary_erosion(fg)
    lum = a.min(2)
    alpha[ring] = np.clip((255 - lum[ring]) * 3, 60, 255).astype(np.uint8)
    rgba = np.dstack([a.astype(np.uint8), alpha])
    ys, xs = np.where(fg)
    pad = 4
    y0, y1, x0, x1 = max(0, ys.min() - pad), min(fg.shape[0], ys.max() + pad + 1), max(0, xs.min() - pad), min(fg.shape[1], xs.max() + pad + 1)
    out = Image.fromarray(rgba[y0:y1, x0:x1], 'RGBA')
    if flip: out = out.transpose(Image.FLIP_LEFT_RIGHT)
    k = MAXD / max(out.size)
    out = out.resize((max(1, round(out.width * k)), max(1, round(out.height * k))), Image.LANCZOS)
    out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    print(name, out.size)
