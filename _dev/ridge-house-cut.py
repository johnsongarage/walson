# 받은 능선 위 집(12/16, 초록 바탕 · sian-ref/recv-1216/ridge_house.webp) → icons/night/azhome.webp
#   3D 하늘(sky.html 능선 블록 home)이 그 자리의 그림판(512 정사각)에 그려 씀 — 못 읽으면 예전처럼 앱이 그린 집
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = np.array(Image.open(os.path.join(ROOT, 'sian-ref', 'recv-1216', 'ridge_house.webp')).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
dom = g - np.maximum(r, b)
a = np.clip(1 - (dom - 25) / 55, 0, 1)
H, W = a.shape
a[int(H * .86):, int(W * .86):] = 0            # 오른쪽 아래 반짝이
im[..., 1] = np.where(dom > 0, np.maximum(r, b) + np.minimum(dom, 6), g)
lab, n = ndimage.label(a > .5)
sizes = ndimage.sum(a > .5, lab, range(n + 1)); keep = int(np.argmax(sizes[1:]) + 1)
a[~ndimage.binary_dilation(lab == keep, iterations=6)] = 0
out = Image.fromarray(np.dstack([np.clip(im, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)]), 'RGBA')
bx = out.getbbox(); out = out.crop(bx)
k = 400 / max(out.size); out = out.resize((round(out.width * k), round(out.height * k)), Image.LANCZOS)
out.save(os.path.join(ROOT, 'icons', 'night', 'azhome.webp'), quality=90, method=6)
print('azhome', out.size)
