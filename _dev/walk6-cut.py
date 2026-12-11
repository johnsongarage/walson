# 걷기 6컷 판(초록 바탕, 3×2, 오른쪽 보기) → icons/soft/<견종>/walk6/0..5.webp
# 12/11 가르시아 "닥스훈트 봐바" → "그렇게 해봐" — 선 그림 + 견본 걷기 판으로 받은 6컷을 아지트 방 걷기에 시험(azit.html?walk6=1)
# 쓰는 법: python3 _dev/walk6-cut.py 판.webp 견종 [컷 수 — 기본 6, 3×3 판이면 9]  → 컷마다 높이를 찍음(azit.html WALK6에 그 값)
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, bid = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 6
H_OUT = 460   # 컷 높이(가운데 컷 기준) — pose9 서기 칸과 비슷하게
im0 = Image.open(src).convert('RGBA'); a4 = np.asarray(im0).astype(int)
a = a4[..., :3]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
if a4[0, 0, 3] == 0: green = a4[..., 3] < 40   # 바탕이 투명한 판 — 알파로
else: green = (g > 140) & (g - np.maximum(r, b) > 50)
fg = ndimage.binary_opening(~green, iterations=1)
lab, n = ndimage.label(ndimage.binary_closing(fg, iterations=3))
sizes = ndimage.sum(fg, lab, range(1, n + 1)); objs = ndimage.find_objects(lab)
big = [i for i, s in enumerate(sizes) if s > 0.25 * max(sizes)]
cuts = [(objs[i][0].start, objs[i][1].start, objs[i][0].stop, objs[i][1].stop, i + 1) for i in big]
assert len(cuts) == N, len(cuts)
rows = round(N ** 0.5) if N == 9 else 2   # 3×3 판이면 세 줄, 6컷이면 두 줄 — 몸 가운데 높이로 줄을 가름
cy = sorted(((c[0] + c[2]) / 2, k) for k, c in enumerate(cuts)); per = N // rows
row = {k: r // per for r, (_, k) in enumerate(cy)}
cuts = [c for _, c in sorted(((row[k], c[1]), c) for k, c in enumerate(cuts))]
rgb = a.copy(); sp = g > np.maximum(r, b); rgb[..., 1] = np.where(sp, np.maximum(r, b), g)   # 초록 번짐 빼기
alpha = a4[..., 3].astype(float) if a4[0, 0, 3] == 0 else ndimage.gaussian_filter(np.where(green, 0, 255).astype(float), 0.7)
rgba = np.dstack([rgb, alpha]).clip(0, 255).astype(np.uint8)
hs = [c[2] - c[0] for c in cuts]; ref = sorted(hs)[len(hs) // 2]; k = H_OUT / ref
out = 'icons/soft/%s/walk6' % bid; os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))   # 컷 수가 바뀌어도 옛 컷이 남지 않게
res = []
for j, (y0, x0, y1, x1, i) in enumerate(cuts):
    p = 6; c = rgba[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p].copy()
    m = ndimage.binary_dilation(lab[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p] == i, iterations=3)
    c[..., 3] = (c[..., 3] * m).astype(np.uint8)
    im = Image.fromarray(c); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save('%s/%d.webp' % (out, j), quality=88, method=6); res.append(round((y1 - y0) / ref, 3))
print(bid, 'heights (가운데 컷=1):', res)
