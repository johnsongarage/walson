# 소프트 카툰 시험(azit.html ?soft=1)에 쓸 그림 — 앱 모양에 맞춰 손봐야 하는 것만 icons/soft/app에(12/06)
# 문패: 받은 정면 판(icons/soft/new/nameplate.webp)을 600폭으로 줄이고 왼쪽 벽 기울기대로 민다(_dev/azit-plate-tilt.py와 같은 셈)
# 다시 돌리기: python3 _dev/softcartoon-app.py
import math, os
from PIL import Image
SL = 0.4325
os.makedirs('icons/soft/app', exist_ok=True)
im = Image.open('icons/soft/new/nameplate.webp').convert('RGBA')
w = 600; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
h = im.height; dy = math.ceil(SL * w); out = Image.new('RGBA', (w, h + dy), (0, 0, 0, 0))
ip, op = im.load(), out.load()
for x in range(w):
    sh = round(SL * (w - 1 - x))
    for y in range(h): op[x, y + sh] = ip[x, y]
out.save('icons/soft/app/nameplate.webp', 'WEBP', quality=92)
print(out.size)

# 구름 벽 선반(12/06 가르시아 "구름 벽걸이도 각도에 맞게") — 받은 그림 나무판이 약 0.41 기울기(예전 방 벽)라 2:1 조각 방 벽(0.5)과 어긋났다.
# 판 위 가장자리 기울기를 재어 그림 전체를 0.5가 되게 민다(왼쪽 끝 축, 오른쪽이 내려감 — 그림이 R 벽용). 구름만 따로 밀면 판 뒤로 숨거나 틈이 생겨서 같이
import numpy as np
from scipy import ndimage as ndi
SLOPE = 0.5
im = Image.open('icons/soft/1b/shelf_cloud.webp').convert('RGBA'); a = np.asarray(im)
H, W = a.shape[:2]; r, b, al = a[..., 0].astype(int), a[..., 2].astype(int), a[..., 3]
wood = (al > 0) & (r - b > 28)
lab, k = ndi.label(wood); wood = lab == (np.argmax(ndi.sum(wood, lab, range(1, k + 1))) + 1)
ys, xs = np.nonzero(wood)
cols = np.arange(xs.min(), xs.max() + 1); tops = np.array([ys[xs == c].min() for c in cols])
s0 = np.polyfit(cols, tops, 1)[0]; ds = SLOPE - s0
out = np.zeros((H + int(abs(ds) * W) + 2, W, 4), np.uint8)
for x in range(W):
    d = int(round(ds * x)); out[d:d + H, x] = a[:, x]
out = Image.fromarray(out, 'RGBA'); out = out.crop(out.getbbox()); out.save('icons/soft/app/shelf_cloud.webp', 'WEBP', quality=92)
print('shelf_cloud board slope', round(s0, 3), '->', SLOPE, out.size)
