# 개모차 선 그림(12/19 가르시아가 준 판 sian-ref/owner-legs/pram.webp) → 선 세상 개모차
# python3 _dev/pram-cut.py — 몸통(뒤 층) · 바구니 앞벽(앞 층 — 강아지 몸을 가림) · 바퀴 둘(앱이 굴림) + meta.json
import json, numpy as np
from PIL import Image
from scipy import ndimage
src = np.asarray(Image.open('sian-ref/owner-legs/pram.webp').convert('RGB')).astype(float)
BG = np.array([237, 231, 212]); OAT = (239, 230, 212); INK = (58, 42, 28)
lum = src.mean(2); bgl = BG.mean()
ink = np.clip((bgl - lum) / (bgl - 90), 0, 1)              # 선 진하기
def layer(box, fill=True, keep=None):
    x0, y0, x1, y1 = box
    a = ink[y0:y1, x0:x1]
    o = np.zeros(a.shape + (4,), dtype='uint8')
    if fill:   # 바깥에서 닿지 않는 칸 = 안쪽 → 오트밀로 채움(뒤를 가림)
        wall = a > .3
        lab, _ = ndimage.label(~wall)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
        inside = ~wall & ~np.isin(lab, list(border))
        o[inside] = OAT + (255,)
    al = (a * 255).astype('uint8'); m = al > 8
    o[m, :3] = INK; o[m, 3] = np.maximum(o[m, 3], al[m])
    if keep is not None: o[~keep(np.arange(y0, y1)[:, None], np.arange(x0, x1)[None, :])] = 0
    return Image.fromarray(o, 'RGBA')
BOX = (150, 160, 990, 975)                                   # 개모차 몸통
layer(BOX).save('icons/line/pram/body.png')
RIM = 505                                                    # 바구니 앞 테 위선(원본 y) — 이 아래가 앞 층
layer(BOX, keep=lambda y, x: (y >= RIM) & (x < 880) & (y < 770)).save('icons/line/pram/front.png')
W = [('wheel_s', 1270, 810, 155), ('wheel_b', 1660, 780, 185)]
for n, cx, cy, r in W:
    im = layer((cx - r, cy - r, cx + r, cy + r))
    yy, xx = np.mgrid[-r:r, -r:r]; a = np.asarray(im).copy(); a[(xx * xx + yy * yy) > (r - 2) ** 2, 3] = 0
    Image.fromarray(a, 'RGBA').save('icons/line/pram/%s.png' % n)
meta = {'box': BOX, 'rim': RIM, 'grip': [930, 185], 'axle_f': [245, 940], 'axle_b': [750, 938], 'r_f': 155, 'r_b': 185, 'dogs': [330, 450], 'ground': 1030, 'wr_f': 74, 'wr_b': 88}
json.dump(meta, open('icons/line/pram/meta.json', 'w')); print(meta)
