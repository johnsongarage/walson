"""벽난로 불멍 시안(bulmeong-sian.html)에서 크게 보일 앉은 뒷모습을 받은 원본 판에서 다시 오린다.
sian-ref/gaemeong/<판>.webp 오른쪽 아래 칸 → icons/bulmeong/<이름>.webp (개멍에 쓰는 작은 컷은 그대로 둔다)"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'icons/bulmeong')
os.makedirs(OUT, exist_ok=True)
for sheet, name in [('beagle_sheet', 'beagle'), ('corgi_sheet', 'corgi'), ('maltese_sheet', 'maltese'), ('beagle_act2_sheet', 'beagle_flat')]:
    im = Image.open(os.path.join(ROOT, 'sian-ref/gaemeong', sheet + '.webp')).convert('RGB')
    W, H = im.size
    a = np.asarray(im.crop((W * 2 // 3, H // 2, W, H))).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    over = g - np.maximum(r, b)                       # 초록이 얼마나 튀는지
    alpha = np.clip(1 - (over - 12) / 150, 0, 1)
    rgb = a.copy()
    rgb[..., 1] = np.minimum(g, np.maximum(r, b) + 4)  # 가장자리 초록 물 빼기
    lab, n = ndimage.label(alpha > 0.35)
    big = 1 + int(np.argmax(ndimage.sum(alpha > 0.35, lab, range(1, n + 1))))
    keep = ndimage.binary_dilation(lab == big, iterations=3)
    alpha = np.where(keep, alpha, 0)
    out = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype('uint8'), 'RGBA')
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    out.save(os.path.join(OUT, name + '.webp'), quality=88, method=6)
    print(name, out.size)
