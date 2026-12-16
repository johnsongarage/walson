#!/usr/bin/env python3
# 12/16 받은 작은 그림 판(초록 바탕)을 한 장씩 오려 icons/ui/<이름>.webp로
#   판마다 그림 덩어리를 크게 부풀려 묶고(눈송이·김·반짝이도 같은 칸으로), 위 줄부터 왼쪽부터 차례로 이름을 붙인다.
#   오른쪽 아래 그림 AI 반짝이 표시는 먼저 지운다. 다시 받으면 이 파일을 그대로 다시 돌리고 앱의 ?v= 를 올린다.
#   python3 _dev/ui-icons-cut.py
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'recv-1216')
OUT = os.path.join(ROOT, 'icons', 'ui')
SHEETS = [   # (판, 이름 차례, 긴 변 픽셀)
    ('tok_icons.webp', ['poop', 'nopoop', 'sniff', 'short', 'park', 'newroad', 'friend', 'run', 'slow', 'rest'], 160),
    ('news_icons.webp', ['cafe', 'notebook', 'pin', 'map', 'moon', 'dog'], 160),
    ('wx_icons.webp', ['sun', 'suncloud', 'cloudy', 'rain', 'snow', 'pee', 'note'], 160),
    ('gift_box.webp', ['gift_closed', 'gift_open'], 256),
    ('bonus_cards.webp', ['jerky', 'sweetpotato', 'mungpuccino', 'petals', 'bubbles'], 256),
]


def unmark(rgb):
    rgb = rgb.copy(); H, W = rgb.shape[:2]
    c = rgb[int(H * .84):, int(W * .86):].astype(np.int16)
    m = c[..., 1] > np.maximum(c[..., 0], c[..., 2]) + 6
    c[m] = (0, 255, 0)
    rgb[int(H * .84):, int(W * .86):] = c.astype(np.uint8)
    return rgb


def key(rgb):
    f = rgb.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    dom = g - np.maximum(r, b)
    a = np.clip(1 - (dom - 25) / 55, 0, 1)
    g2 = np.where(a < 1, np.minimum(g, np.maximum(r, b) + 8), g)   # 가장자리 초록 번짐 빼기
    return np.dstack([r, g2, b, a * 255]).clip(0, 255).astype(np.uint8)


os.makedirs(OUT, exist_ok=True)
for fn, names, side in SHEETS:
    rgb = unmark(np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGB')))
    rgba = key(rgb)
    solid = rgba[..., 3] > 40
    lab, n = ndi.label(ndi.binary_dilation(solid, iterations=45))
    groups = []
    for i in range(1, n + 1):
        m = (lab == i) & solid
        if m.sum() < 400: continue   # 부스러기
        ys, xs = np.nonzero(m)
        groups.append((ys.mean(), xs.mean(), i))
    # 줄 나누기: 세로 가운데가 200픽셀 넘게 벌어지면 새 줄
    groups.sort()
    rows, cur = [], [groups[0]]
    for gr in groups[1:]:
        if gr[0] - cur[-1][0] > 200: rows.append(cur); cur = [gr]
        else: cur.append(gr)
    rows.append(cur)
    order = [g for row in rows for g in sorted(row, key=lambda t: t[1])]
    assert len(order) == len(names), (fn, len(order), len(names))
    for (cy, cx, i), name in zip(order, names):
        m = lab == i
        ys, xs = np.nonzero(m & (rgba[..., 3] > 8))
        pad = 6
        y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + pad + 1, max(0, xs.min() - pad), xs.max() + pad + 1
        cut = rgba[y0:y1, x0:x1].copy()
        cut[..., 3] = np.where(m[y0:y1, x0:x1], cut[..., 3], 0)
        im = Image.fromarray(cut, 'RGBA')
        k = side / max(im.size)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        im.save(os.path.join(OUT, name + '.webp'), quality=92, method=6)
        print(name, im.size)
