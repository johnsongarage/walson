# 받은 전봇대 그림(12/13, 흰 바탕 · sian-ref/softcartoon/pole.webp) → 오려서 앱 그림 넷
#   icons/soft/new/pole.webp(원본) · pole_pic.png(점 그림 칸 폭 44) · icons/azit-hd/pole.webp · icons/azit-room/pole.png
#   흰 바탕은 바깥에서 이어진 흰색만 지우고, 완금·버팀대 사이에 갇힌 흰 칸은 HOLE_MIN 넘는 큰 덩어리만 지움(애자 흰 몸통은 작아서 남음)
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'pole.webp')
PIC_W, HOLE_MIN = 44, 1500
im = np.array(Image.open(SRC).convert('RGB')).astype(np.int16)
white = (im.min(axis=2) >= 236)
lab, n = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
sizes = ndimage.sum(white, lab, range(n + 1))
for k in range(1, n + 1):
    if k in edge: continue
    if sizes[k] > HOLE_MIN: bg |= lab == k; print('hole', int(sizes[k]))
# 가장자리 부드럽게 — 바탕 둘레 1~2점은 흰 정도만큼 투명
dist = ndimage.distance_transform_edt(~bg)
a = np.full(bg.shape, 255.0)
a[bg] = 0
ring = (~bg) & (dist <= 2)
wh = (im.min(axis=2).astype(float) - 200) / 55
a[ring] = np.clip(255 * (1 - wh[ring]), 0, 255)
rgba = np.dstack([im.astype(np.uint8), a.astype(np.uint8)])
out = Image.fromarray(rgba, 'RGBA')
box = out.getbbox(); out = out.crop((box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4))
out = out.resize((round(out.width * 0.82), round(out.height * 0.82)), Image.LANCZOS)
NEW = os.path.join(ROOT, 'icons', 'soft', 'new')
out.save(os.path.join(NEW, 'pole.webp'), quality=90, method=6)
pic = out.resize((PIC_W, round(out.height * PIC_W / out.width)), Image.LANCZOS)
pic.save(os.path.join(NEW, 'pole_pic.png'))
pic.save(os.path.join(ROOT, 'icons', 'azit-room', 'pole.png'))
out.save(os.path.join(ROOT, 'icons', 'azit-hd', 'pole.webp'), quality=90, method=6)
print('pole', out.size, pic.size)
