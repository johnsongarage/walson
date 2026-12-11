# 걷기 6컷 판(초록 바탕, 3×2, 오른쪽 보기) → icons/soft/<견종>/walk6/0..5.webp
# 12/11 가르시아 "닥스훈트 봐바" → "그렇게 해봐" — 선 그림 + 견본 걷기 판으로 받은 6컷을 아지트 방 걷기에 시험(azit.html?walk6=1)
# 쓰는 법: python3 _dev/walk6-cut.py 판.webp 견종  → 컷마다 높이를 찍음(azit.html WALK6에 그 값)
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, bid = sys.argv[1], sys.argv[2]
H_OUT = 460   # 컷 높이(가운데 컷 기준) — pose9 서기 칸과 비슷하게
a = np.asarray(Image.open(src).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
green = (g > 140) & (g - np.maximum(r, b) > 50)
fg = ndimage.binary_opening(~green, iterations=1)
lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=3))
sizes = ndimage.sum(fg, lab, range(1, n + 1)); objs = ndimage.find_objects(lab)
big = [i for i, s in enumerate(sizes) if s > 0.25 * max(sizes)]
mid = a.shape[0] / 2
cuts = sorted([(objs[i][0].start, objs[i][1].start, objs[i][0].stop, objs[i][1].stop, i + 1) for i in big], key=lambda c: (c[0] > mid * 0.9, c[1]))
assert len(cuts) == 6, len(cuts)
rgb = a.copy(); sp = g > np.maximum(r, b); rgb[..., 1] = np.where(sp, np.maximum(r, b), g)   # 초록 번짐 빼기
alpha = ndimage.gaussian_filter(np.where(green, 0, 255).astype(float), 0.7)
rgba = np.dstack([rgb, alpha]).clip(0, 255).astype(np.uint8)
hs = [c[2] - c[0] for c in cuts]; ref = sorted(hs)[2]; k = H_OUT / ref
out = 'icons/soft/%s/walk6' % bid; os.makedirs(out, exist_ok=True)
res = []
for j, (y0, x0, y1, x1, i) in enumerate(cuts):
    p = 6; c = rgba[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p].copy()
    m = ndimage.binary_dilation(lab[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p] == i, iterations=3)
    c[..., 3] = (c[..., 3] * m).astype(np.uint8)
    im = Image.fromarray(c); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save('%s/%d.webp' % (out, j), quality=88, method=6); res.append(round((y1 - y0) / ref, 3))
print(bid, 'heights (가운데 컷=1):', res)
