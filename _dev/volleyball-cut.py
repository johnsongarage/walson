# 받은 왈슨 배구공 그림(12/15, 흰 바탕 · sian-ref/softcartoon/volleyball.webp) → 앱 그림 셋
#   icons/soft/new/volleyball.webp(원본) · volleyball_pic.png(점 그림 칸 폭 PIC_W) · icons/azit-hd/volleyball.webp
#   흰 바탕은 바깥에서 이어진 흰색만 지움(공 안 크림 칸은 굵은 테두리 안이라 남음) — 갇힌 흰 칸은 없음
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'volleyball.webp')
PIC_W = 18   # 다른 공(15점)보다 조금 크게 — 배구공이라
im = np.array(Image.open(SRC).convert('RGB')).astype(np.int16)
white = (im.min(axis=2) >= 236)
lab, n = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
dist = ndimage.distance_transform_edt(~bg)
a = np.full(bg.shape, 255.0)
a[bg] = 0
ring = (~bg) & (dist <= 2)
wh = (im.min(axis=2).astype(float) - 200) / 55
a[ring] = np.clip(255 * (1 - wh[ring]), 0, 255)
rgba = np.dstack([im.astype(np.uint8), a.astype(np.uint8)])
out = Image.fromarray(rgba, 'RGBA')
box = out.getbbox(); out = out.crop((box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4))
out = out.resize((400, round(out.height * 400 / out.width)), Image.LANCZOS)
NEW = os.path.join(ROOT, 'icons', 'soft', 'new')
out.save(os.path.join(NEW, 'volleyball.webp'), quality=90, method=6)
pic = out.resize((PIC_W, round(out.height * PIC_W / out.width)), Image.LANCZOS)
pic.save(os.path.join(NEW, 'volleyball_pic.png'))
out.save(os.path.join(ROOT, 'icons', 'azit-hd', 'volleyball.webp'), quality=90, method=6)
print('volleyball', out.size, pic.size)
