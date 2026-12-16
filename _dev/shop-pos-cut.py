# 받은 멍카페 포스기(12/16, 초록 바탕 · sian-ref/recv-1216/pos.webp — 화면은 사장 쪽, 등이 손님 쪽, 카드 단말기는 오른쪽)
#   → icons/soft/shop/pos.webp(카운터 위 SH_TOP pos). 화면 둘레 초록 빛 번짐은 초록 기운이 조금만 있어도 지움(물건 색은 크림·회색이라 초록 기운 없음)
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = np.array(Image.open(os.path.join(ROOT, 'sian-ref', 'recv-1216', 'pos.webp')).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
dom = g - np.maximum(r, b)
a = np.clip(1 - (dom - 8) / 30, 0, 1)
H, W = a.shape
a[int(H * .88):, int(W * .88):] = 0
im[..., 1] = np.where(dom > 0, np.maximum(r, b), g)
lab, n = ndimage.label(a > .5)
sizes = ndimage.sum(a > .5, lab, range(n + 1)); keep = int(np.argmax(sizes[1:]) + 1)
a[~ndimage.binary_dilation(lab == keep, iterations=4)] = 0
out = Image.fromarray(np.dstack([np.clip(im, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)]), 'RGBA')
bx = out.getbbox(); out = out.crop((bx[0] - 3, bx[1] - 3, bx[2] + 3, bx[3] + 3))
out = out.resize((round(out.width * .4), round(out.height * .4)), Image.LANCZOS)
out.save(os.path.join(ROOT, 'icons', 'soft', 'shop', 'pos.webp'), quality=90, method=6)
print('pos', out.size)
