# 12/11 가르시아 "털색 칠하기 — 눈까지 덮히는 문제" 시험: python3 _dev/fur-recolor.py 그림 비교판.png [눈 둘레 점]
# 털색 바꾸기 시험 — 눈·코·입·혀·귀 속·테두리·흰 털은 지키고 '털'만 색을 돌림
import sys, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
targets = [(30, 0.10, 0.92), (0, 0.0, 0.25), (28, 0.55, 0.62), (210, 0.06, 0.70)]   # 크림 · 검정 · 갈색 · 회색 (색상°, 채도, 밝기 목표)
im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float) / 255
rgb, al = a[..., :3], a[..., 3]
mx, mn = rgb.max(2), rgb.min(2); L = (mx + mn) / 2; S = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
hsv = np.asarray(im.convert('RGB').convert('HSV')).astype(float); H = hsv[..., 0] * 360 / 255
body = al > 0.5
dark = body & (L < 0.28)
# 눈·코 = 진한 덩어리 중 '굵은' 것(테두리 선은 가늘어서 침식하면 사라짐) → 넉넉히 키워 홍채·반짝이까지
core = ndimage.binary_erosion(dark, iterations=3)
lab, n = ndimage.label(core); keep = np.zeros_like(core)
for i, sl in enumerate(ndimage.find_objects(lab)):
    m = lab[sl] == i + 1; area = m.sum(); h, w = m.shape
    big = h > 0.18 * core.shape[0] or w > 0.18 * core.shape[1]   # 테두리선처럼 길게 이어진 덩어리는 눈·코가 아님
    if area > 30 and not big and max(h, w) / max(1, min(h, w)) < 3 and area / (h * w) > 0.35: keep[sl] |= m
eyes = ndimage.binary_dilation(keep, iterations=int(sys.argv[3]) if len(sys.argv) > 3 else 7)
pink = body & (((H > 320) | (H < 12)) & (S > 0.25))          # 혀·귀 속
white = body & (S < 0.12) & (L > 0.8)                         # 흰 털·반짝이는 그대로
fur = body & ~dark & ~eyes & ~pink & ~white
# 원래 털 밝기 기준 — 털 평균에 대한 상대 밝기를 지켜 그늘을 남김
Lf = L[fur]; base = np.median(Lf)
outs = [Image.open(src).convert('RGBA')]
for h, s, l in targets:
    rel = np.clip(L / base, 0, 2)
    nl = np.clip(l * rel ** 0.9, 0, 1)
    new = np.zeros_like(rgb)
    for y, x in zip(*np.nonzero(fur)):
        new[y, x] = colorsys.hls_to_rgb(h / 360, nl[y, x], s)
    o = rgb.copy(); o[fur] = new[fur]
    # 털과 맞닿은 테두리 가장자리 부드럽게
    outs.append(Image.fromarray(np.dstack([o, al]).__mul__(255).astype(np.uint8)))
# 눈 보호 범위 표시판
dbg = rgb.copy(); dbg[eyes] = dbg[eyes] * 0.4 + np.array([1, 0, 0.6]) * 0.6
outs.insert(1, Image.fromarray(np.dstack([dbg, al]).__mul__(255).astype(np.uint8)))
W, Hh = im.size; k = 300 / Hh
sheet = Image.new('RGB', (int(W * k) * len(outs), 300), (246, 238, 219))
for i, o in enumerate(outs):
    o = o.resize((int(W * k), 300), Image.LANCZOS); sheet.paste(o, (i * int(W * k), 0), o)
sheet.save(out)
