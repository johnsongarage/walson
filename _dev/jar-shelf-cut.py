# 받은 별자리 유리병 선반(12/16, 초록 바탕 · sian-ref/recv-1216/jar_shelf_v2.webp — 왼쪽 벽용, 판 기울기 약 22°) →
#   12/16 가르시아 "간식 선반은 늘려서 넣어줘": 세로만 STRETCH배 늘려 2:1(26.6°)로 → icons/soft/fix2/jar_shelf.webp · _pic.png(점 그림 칸 폭 PIC_W)
#   병 열두 개의 유리 속 자리(그림 비율 cx·cy·w·h — 위 선반 왼쪽부터)를 찍는다 → azit.html JAR_SLOTS
#   python3 _dev/jar-shelf-cut.py
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'recv-1216', 'jar_shelf_v2.webp')
OUT = os.path.join(ROOT, 'icons', 'soft', 'fix2')
PIC_W, STRETCH = 80, 1.23
im = np.array(Image.open(SRC).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
dom = g - np.maximum(r, b)
a = np.clip(1 - (dom - 25) / 55, 0, 1)
H, W = a.shape
a[int(H * .84):, int(W * .88):] = 0            # 오른쪽 아래 반짝이
im[..., 1] = np.where(dom > 0, np.minimum(g, np.maximum(r, b) + 6), g)
lab, n = ndimage.label(a > .5)
if n > 1:
    sizes = ndimage.sum(a > .5, lab, range(n + 1)); keep = int(np.argmax(sizes[1:]) + 1)
    near = ndimage.binary_dilation(lab == keep, iterations=6); a[~near] = 0
# 유리 속(밝고 푸르스름한 점) — 병 열두 개
f = im
glass = (a > .9) & (f[..., 2] > f[..., 0] + 6) & (f[..., 1] > f[..., 0] + 2) & (f.sum(-1) > 480)
glass = ndimage.binary_opening(glass, iterations=2)
gl, gn = ndimage.label(ndimage.binary_closing(glass, iterations=6))
objs = []
for i in range(1, gn + 1):
    ys, xs = np.nonzero(gl == i)
    if len(ys) < 2500: continue
    objs.append((xs.min(), ys.min(), xs.max(), ys.max()))
rgba = np.dstack([np.clip(im, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)])
out = Image.fromarray(rgba, 'RGBA')
bx = out.getbbox(); x0, y0 = bx[0] - 4, bx[1] - 4
out = out.crop((x0, y0, bx[2] + 4, bx[3] + 4))
w0, h0 = out.size
out = out.resize((round(w0 * .5), round(h0 * STRETCH * .5)), Image.LANCZOS)
w, h = out.size
# 유리 속이 반짝이 줄로 쪼개져 나오기도 해서, 같은 병(세로 줄·같은 선반) 조각은 한 상자로 묶는다
cols = sorted(set(round(((o[0] + o[2]) / 2) / 40) for o in objs))
boxes = {}
xs_all = [((o[0] + o[2]) / 2, (o[1] + o[3]) / 2) for o in objs]
# 두 선반 사이 가르는 줄: 가장 큰 조각들의 가운데 높이를 x에 맞춰 편 값의 중간
k_sl = 0.48 * h0 / w0   # 픽셀 기울기(대략) — 펴서 위·아래만 가른다
flat = [cy - (W - cx) * k_sl * 0 + cx * k_sl for cx, cy in xs_all]
mid = (min(flat) + max(flat)) / 2
for o, (cx, cy), fv in zip(objs, xs_all, flat):
    key = (0 if fv < mid else 1, round(cx / 60))
    bb = boxes.get(key)
    boxes[key] = o if bb is None else (min(bb[0], o[0]), min(bb[1], o[1]), max(bb[2], o[2]), max(bb[3], o[3]))
slots = []
for key in sorted(boxes):
    ax, ay, bx2, by = boxes[key]
    slots.append([round(((ax + bx2) / 2 - x0) / w0, 4), round(((ay + by) / 2 - y0) / h0, 4), round((bx2 - ax) / w0, 4), round((by - ay) / h0, 4)])
print(len(slots)); assert len(slots) == 12
out.save(os.path.join(OUT, 'jar_shelf.webp'), quality=90, method=6)
pic = out.resize((PIC_W, round(h * PIC_W / w)), Image.LANCZOS)
pic.save(os.path.join(OUT, 'jar_shelf_pic.png'))
print('size', out.size, 'pic', pic.size)
print('JAR_SLOTS', json.dumps(slots))
