# 판벽 위 검은 계단 선을 그 자리 판벽 색보다 조금 진한 색으로(2026-12-01 가르시아 "벽지의 도트가 도드라져" → "1번이야" — 도트 통일, 방은 도트 그대로 두고 검은 선만 낮춤).
# 위 벽·아래 판벽 지도(wall_up·wall_down)가 만나는 띠 안의 아주 어두운 점만 골라, 둘레 색으로 메운 뒤 0.78배로 어둡게 칠한다 — 벽지 셋도 같은 자리라 같이.
# 원본은 sian-ref/azit-hd/hardline/에 남긴다(되돌리기). 방 그림이 바뀌면 다시 돌리고 azit.html ROOM_V·WALL_V를 올린다.
import os, shutil
import numpy as np, cv2
from PIL import Image
D = 'icons/azit-hd/'; KEEP = 'sian-ref/azit-hd/hardline/'
os.makedirs(KEEP, exist_ok=True)
def keep(f):
    k = KEEP + f
    if not os.path.exists(k): shutil.copy(D + f, k)
    return k
up = np.asarray(Image.open(D + 'wall_up.png'))[..., 3] > 128
dn = np.asarray(Image.open(D + 'wall_down.png'))[..., 3] > 128
k = np.ones((15, 15), np.uint8)
band = (cv2.dilate(up.astype(np.uint8), k) > 0) & (cv2.dilate(dn.astype(np.uint8), k) > 0)
def soften(arr, sel):
    m = cv2.dilate(sel.astype(np.uint8), np.ones((3, 3), np.uint8))
    fill = cv2.inpaint(arr, m, 5, cv2.INPAINT_TELEA)
    out = arr.copy(); out[sel] = (fill[sel].astype(np.float32) * 0.78).astype(np.uint8)
    return out
base = np.asarray(Image.open(keep('room.webp')).convert('RGB'))
sel = band & (base.astype(int).sum(2) < 200)   # 크림 방에서 고른 선 자리 — 벽지 셋도 같은 자리
print('선 점', int(sel.sum()))
for n in ['room', 'room_lilac', 'room_pink', 'room_night']:
    a = np.asarray(Image.open(keep(n + '.webp')).convert('RGB'))
    out = Image.fromarray(soften(a, sel))
    out.save(D + n + '.webp', quality=92, method=6)
    keep(n + '-1x.webp'); out.resize((429, 341), Image.LANCZOS).save(D + n + '-1x.webp', quality=90, method=6)
    print('고침', n)
sh = np.asarray(Image.open(keep('wall_shade.png')).convert('L'))
sh3 = soften(np.dstack([sh] * 3), sel)[..., 0]
Image.fromarray(sh3, 'L').save(D + 'wall_shade.png', optimize=True)
print('고침 wall_shade')
