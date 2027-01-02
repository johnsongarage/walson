"""엎드린 비글 뒷모습 — sian-ref/gaemeong/beagle_lie_sheet.webp(세 칸) 셋째 칸(턱을 바닥에)을 오려 424×520 판 아래 가운데에 놓는다.
→ icons/bulmeong/beagle_lie.webp(멍카페) · icons/gaemeong/beagle_lie.webp(산책, 162×200)"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(ROOT, 'sian-ref/gaemeong/beagle_lie_sheet.webp')).convert('RGB')
W, H = im.size
a = np.asarray(im).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
alpha = np.clip(1 - (g - np.maximum(r, b) - 12) / 150, 0, 1)
rgb = a.copy()
rgb[..., 1] = np.minimum(g, np.maximum(r, b) + 4)
lab, n = ndimage.label(alpha > .35)
size = ndimage.sum(alpha > .35, lab, range(1, n + 1))
dogs = sorted(np.argsort(size)[-3:] + 1, key=lambda k: ndimage.center_of_mass(lab == k)[1])
alpha = np.where(ndimage.binary_dilation(lab == dogs[2], iterations=3), alpha, 0)
ys, xs = np.where(alpha > .08)
mid = 1637 / 2000 * W                                  # 등줄기 가운데(꼬리가 옆으로 나와 상자 가운데와 다르다)
k = .529 * 2000 / W                                    # 머리 크기를 앉은 그림·옛 엎드린 그림과 맞춤
out = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype('uint8'), 'RGBA')
w0, h0 = 424 / k, 520 / k
bot = ys.max() + 2
out = out.transform((424 * 2, 520 * 2), Image.AFFINE, (w0 / 848, 0, mid - w0 / 2, 0, h0 / 1040, bot - h0), Image.BICUBIC).resize((424, 520), Image.LANCZOS)
out.save(os.path.join(ROOT, 'icons/bulmeong/beagle_lie.webp'), quality=92, method=6)
out.resize((162, 200), Image.LANCZOS).save(os.path.join(ROOT, 'icons/gaemeong/beagle_lie.webp'), quality=92, method=6)
print(W, H, out.getbbox(), xs.min(), xs.max())
