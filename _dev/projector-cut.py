# 12/14 산책 영화 별빛 빔프로젝터 — 받은 한 장(왼쪽 끈 · 오른쪽 켠, 흰 바탕)을 같은 칸 두 장으로
#   python3 _dev/projector-cut.py
# 결과 icons/soft/film/projector_off.webp · projector_on.webp + 렌즈 자리(그림 비율)를 화면에 — walk-film-sian.html PJ_LENS에 넣음.
# 켠 그림 둘레 빛 번짐은 자르고(앱이 빛을 그림) 소품 모양만 남김.
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'projector.webp')
OUT = os.path.join(ROOT, 'icons', 'soft', 'film')
im = Image.open(SRC).convert('RGB'); a = np.asarray(im).astype(int); H, W = a.shape[:2]
def mask_of(x0, x1):
    s = a[:, x0:x1]; ink = s.min(2) < 222                     # 흰 바탕·옅은 빛 번짐이 아닌 곳
    lab, n = ndi.label(ink); sz = ndi.sum(ink, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 400])
    keep = ndi.binary_fill_holes(ndi.binary_closing(keep, iterations=3))
    return ndi.binary_dilation(keep, iterations=1)
halves = [(0, W // 2), (W // 2, W)]
ms = [mask_of(*h) for h in halves]
def box(m): ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
bs = [box(m) for m in ms]
# 두 장을 겹쳐 맞춤 — 오른쪽 아래(나무판 쪽 몸통)가 같게: 아래 끝·오른쪽 끝 기준
dx = bs[0][2] - bs[1][2]; dy = bs[0][3] - bs[1][3]
x0 = min(bs[0][0], bs[1][0] + dx); y0 = min(bs[0][1], bs[1][1] + dy); x1 = max(bs[0][2], bs[1][2] + dx); y1 = max(bs[0][3], bs[1][3] + dy)
pad = 4
for k, name in enumerate(['projector_off', 'projector_on']):
    hx = halves[k][0]; ox, oy = (0, 0) if k == 0 else (dx, dy)
    rgba = np.zeros((y1 - y0 + 2 * pad, x1 - x0 + 2 * pad, 4), np.uint8)
    src = a[:, hx:halves[k][1]]; m = ms[k]
    ys, xs = np.nonzero(m)
    ty, tx = ys + oy - y0 + pad, xs + ox - x0 + pad
    rgba[ty, tx, :3] = src[ys, xs]; rgba[ty, tx, 3] = 255
    Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=92)
    print(name, rgba.shape[1], 'x', rgba.shape[0])
# 렌즈 자리: 끈 그림 왼쪽 끝 8% 안 모양의 가운데
m = ms[0]; bx0, by0, bx1, by1 = bs[0]; band = m[:, bx0:bx0 + int((bx1 - bx0) * 0.08)]
ys = np.nonzero(band.any(1))[0]
cw, ch = x1 - x0 + 2 * pad, y1 - y0 + 2 * pad
print('lens', round((bx0 - x0 + pad) / cw, 3), round(((ys.min() + ys.max()) / 2 - y0 + pad) / ch, 3))
