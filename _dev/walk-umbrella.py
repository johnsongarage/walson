# 비 오는 날 우리 개 우산(12/16 가르시아 "비가 오는데 강아지가 앞에서 비 맞고 있는 것도 그렇네" → 투명 비닐 우산 한 장).
#   python3 _dev/walk-umbrella.py   (pip: pillow numpy scipy)
# 받은 그림 sian-ref/walk-scene-rain/umbrella.webp(자홍 바탕) → icons/walk-scene/umbrella.webp
# 자홍 오리기 + 오른쪽 아래 AI 반짝이 별 지움 + 비닐 면(밝고 무른 곳)은 반투명으로 — 우산 밑 우리 개 얼굴이 비쳐 보이게.
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = np.asarray(Image.open(os.path.join(ROOT, 'sian-ref/walk-scene-rain/umbrella.webp')).convert('RGB')).astype(np.float32)
H, W = im.shape[:2]
MAG = np.array([254., 2., 254.])
mg = np.clip(np.minimum(im[..., 0], im[..., 2]) - im[..., 1] - 20, 0, None) / 230
a = np.clip((1 - mg - .15) / .85, 0, 1)
ys, xs = np.mgrid[0:H, 0:W]
a[(xs > W * .88) & (ys > H * .88)] = 0
lab, k = ndi.label(ndi.binary_dilation(a > .3, iterations=4))
if k:
    sz = ndi.sum(np.ones_like(a), lab, range(1, k + 1)); a = a * np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > sz.max() * .02])
# 우산 안쪽(닫힌 모양 채우기)에서 자홍이 비치는 곳 = 비닐 면 → 그 자홍 정도만큼 투명하게
inside = ndi.binary_fill_holes(ndi.binary_closing(a > .5, iterations=6))
film = inside & (mg > .02)
a = np.where(film, np.clip(1 - mg * 1.25, .28, 1) * .85, a)
am = np.maximum(a, 1e-3)[..., None]
col = np.clip((im - (1 - am) * MAG) / am, 0, 255)
m = np.clip(np.minimum(col[..., 0], col[..., 2]) - col[..., 1], 0, None)
col = np.dstack([col[..., 0] - m * .9, col[..., 1], col[..., 2] - m * .9])
a[a < .04] = 0
yy, xx = np.nonzero(a > 0)
x0, y0, x1, y1 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
out = Image.fromarray(np.dstack([col, a * 255]).astype(np.uint8)[y0:y1, x0:x1], 'RGBA')
out.thumbnail((520, 520), Image.LANCZOS)
out.save(os.path.join(ROOT, 'icons/walk-scene/umbrella.webp'), quality=90, method=6)
print(out.size, 'box', (x0, y0, x1, y1))
