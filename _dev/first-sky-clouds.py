# 첫 화면 하늘(?sky=) 구름 — 노을 산책길 하늘 그림(sky_dusk.webp)의 구름만 투명 바탕으로 떼어 icons/first-star/cloud1~3.webp(흰색 · 색은 화면에서)
import numpy as np
from PIL import Image, ImageFilter
im = np.asarray(Image.open('icons/walk-scene/v1/sky_dusk.webp').convert('RGB')).astype(float)
for n, (x0, y0, x1, y1) in enumerate([(700, 310, 1125, 560), (0, 520, 480, 760), (700, 780, 1125, 990)], 1):
    p = im[y0:y1, x0:x1]; h, w = p.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]; edge = (xx < 14) | (xx > w - 15) | (yy < 14) | (yy > h - 15)
    A = np.stack([np.ones_like(xx), xx / w, yy / h, (xx / w) ** 2, (yy / h) ** 2, xx * yy / w / h], -1).astype(float)
    m = np.ones((h, w), bool)
    for _ in range(6):   # 바탕 하늘(부드러운 면)을 맞추고 구름은 빼며 다시
        bg = np.stack([A @ np.linalg.lstsq(A[m], p[m][:, c], rcond=None)[0] for c in range(3)], -1)
        d = np.sqrt(((p - bg) ** 2).sum(-1)); m = d < 9
    a = np.clip((d - 7) / 34, 0, 1)
    fx = np.minimum(1, np.minimum(xx, w - 1 - xx) / 36.); fy = np.minimum(1, np.minimum(yy, h - 1 - yy) / 30.)
    a = a * fx * fy
    o = np.full((h, w, 4), 255, np.uint8); o[..., 3] = (a * 255).astype(np.uint8)
    i = Image.fromarray(o); i.putalpha(i.getchannel('A').filter(ImageFilter.GaussianBlur(1.2)))
    i.save('icons/first-star/cloud%d.webp' % n, quality=88); 
    q = Image.fromarray(np.clip(p * 1.12 + 14, 0, 255).astype(np.uint8)).convert('RGBA'); q.putalpha(i.getchannel('A')); q.save('icons/first-star/cloud%dd.webp' % n, quality=88)   # 노을빛 그대로
    print(n, i.size, round(a.mean(), 3))
