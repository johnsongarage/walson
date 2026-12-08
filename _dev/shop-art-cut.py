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
        ('bell', 'cups_bell_2.webp', (1000, 300, 2000, 1500), True),
        ('menu', 'shop_mid.webp', (100, 70, 630, 680), True),
        ('rope', 'shop_mid.webp', (720, 80, 1260, 680), True),    # 줄 서기 줄 — 뒤집어 i 방향(줄 선 손님과 나란히)
        ('beans', 'shop_mid.webp', (1400, 150, 1900, 620), False),
        ('register', 'shop_small.webp', (0, C, C, 2 * C), False),
        ('callbell', 'shop_small.webp', (C, C, 2 * C, 2 * C), False),
        ('counter', 'shop_counter.webp', (0, 0, 2000, 2000), False)]
BIG = {'counter': 640}   # 카운터는 방에서 크게 보여 긴 쪽을 더 크게
# 메뉴판(12/08 가르시아 "줄 지우고 뒤집어서 써") — 칠판 안 그림·가짜 글씨 줄·네모를 지우고(칠판 초록 둘레 색으로 메움) 오른쪽 벽용으로 뒤집음.
#   글씨는 앱이(azit.html SH_BOARD — 여기서 찍는 칠판 네 모서리를 그대로 옮겨 적음)
MAXD = 192
os.makedirs(OUT, exist_ok=True)
for name, src, box, flip in JOBS:
    im = Image.open(os.path.join(SRC, src)).convert('RGB').crop(tuple(int(round(v)) for v in box))
    a = np.asarray(im).astype(np.int16)
    if name == 'menu':
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        green = (g - r > 12) & (g - b > -4) & (g < 170)
        l3, k3 = ndi.label(green); sz3 = ndi.sum(np.ones_like(l3), l3, np.arange(1, k3 + 1))
        green = l3 == int(np.argmax(sz3)) + 1
        board = ndi.binary_fill_holes(green)
        board = ndi.binary_erosion(board, iterations=3)   # 테두리 그늘 선은 남김
        fill = np.zeros(a.shape, float); wsum = ndi.gaussian_filter(green.astype(float), 14)
        for ch in range(3): fill[..., ch] = ndi.gaussian_filter(a[..., ch] * green, 14) / np.maximum(wsum, 1e-3)
        hole = board & ~ndi.binary_erosion(green, iterations=1) | (board & ~green)
        hole = ndi.binary_dilation(hole, iterations=3) & board
        a = a.copy(); a[hole] = np.clip(fill[hole], 0, 255).astype(np.int16)
        im = Image.fromarray(a.astype(np.uint8))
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
    k = BIG.get(name, MAXD) / max(out.size)
    out = out.resize((max(1, round(out.width * k)), max(1, round(out.height * k))), Image.LANCZOS)
    out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    print(name, out.size)
    if name == 'menu':   # 칠판 네 모서리(뒤집고 줄인 그림 점) — 왼위·오른위·오른아래·왼아래
        bm = Image.fromarray((board[y0:y1, x0:x1] * 255).astype(np.uint8))
        if flip: bm = bm.transpose(Image.FLIP_LEFT_RIGHT)
        bm = np.asarray(bm.resize(out.size, Image.NEAREST)) > 127
        xs2 = np.where(bm.any(0))[0]; xl, xr = xs2.min() + 1, xs2.max() - 1
        cl, cr = np.where(bm[:, xl])[0], np.where(bm[:, xr])[0]
        print('  board', [[int(xl), int(cl.min())], [int(xr), int(cr.min())], [int(xr), int(cr.max())], [int(xl), int(cl.max())]])
