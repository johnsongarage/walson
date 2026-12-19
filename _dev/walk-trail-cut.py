# 산책 발자국 줄 코·발바닥 — 자홍 바탕 판(sian-ref/walk-trail/sheet1.webp 발바닥 · sheet2.webp 옆얼굴 킁킁 = nose)을 오려 icons/walk-trail/nose·paw.webp
# 12/19 가르시아 "코랑 발바닥 받아 줄게". 오른쪽 아래 그림 AI 반짝이는 판 반쪽 밖이라 잘림.
import sys
from PIL import Image
import numpy as np
src = sys.argv[1] if len(sys.argv) > 1 else 'sian-ref/walk-trail/sheet2.webp'
ONLY = sys.argv[2:]   # 예: nose — 그 그림만 다시 오림 (12/19 둘째 판: 코 대신 옆얼굴 킁킁)
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(float); H, W, _ = a.shape
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mag = np.clip(((r + b) / 2 - g - 60) / 80, 0, 1)   # 자홍일수록 1
alpha = 1 - mag
# 자홍 번짐 덜기: 반쯤 투명한 가장자리 색에서 자홍을 빼 진갈색 쪽으로
ink = np.array([58, 42, 28], float)
rgb = np.where(mag[..., None] > .05, ink * mag[..., None] + a * (1 - mag[..., None]), a)
rgb = np.where(mag[..., None] > .05, (a - np.array([255, 0, 255]) * mag[..., None]) / np.maximum(1 - mag[..., None], .05), a)
rgb = np.clip(rgb, 0, 255)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
for name, x0, x1 in (('nose', 0, W // 2), ('paw', W // 2, int(W * .92)), ('flop', 0, int(W * .9))):   # flop = sian-ref/walk-trail/flop.webp 한 마리 판(12/19 드러눕기)
    if ONLY and name not in ONLY: continue
    part = out[int(H * .2):int(H * .8), x0:x1]
    ys, xs = np.where(part[..., 3] > 40)
    c = part[ys.min() - 6:ys.max() + 7, xs.min() - 6:xs.max() + 7]
    t = Image.fromarray(c, 'RGBA'); t.thumbnail((200, 200), Image.LANCZOS)
    t.save(f'icons/walk-trail/{name}.webp', lossless=False, quality=92); print(name, t.size)
