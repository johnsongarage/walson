# 열린 커튼 새 판 자르기 — 12/10 가르시아 "커튼 봉 윗쪽이 잘리는게 매끄럽지가 않아" → 새로 받은 판(초록 바탕, 오른벽용 한 장)
#   python3 _dev/curtain-v2-cut.py   → icons/soft/kit/open/cur_open_R.webp · cur_open_L.webp(뒤집음) + open.json 두 줄
# 그다음 python3 _dev/kit-defringe.py 를 돌리고 azit.html KIT_V 를 올린다.
# A = 봉 끝 윗점(오른벽은 왼쪽 끝), gx = 봉 길이(조각 폭), ang = 봉 윗선 기울기 — room-openings-cut.py 커튼과 같은 약속.
import json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'curtain_open_v2.webp')
OUT = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open')
W = 640   # 앱에 넣는 폭(예전 조각 521) — 받은 판 1447을 줄임

rgb = np.asarray(Image.open(SRC).convert('RGB')).astype(int)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
green = (g > r + 25) & (g > b + 25)
lab, n = ndi.label(~green)
sz = ndi.sum(~green, lab, range(1, n + 1))
keep = lab == (int(np.argmax(sz)) + 1)          # 가장 큰 덩어리 = 커튼(구석 AI 표시는 초록빛이라 빠짐)
solid = ndi.binary_fill_holes(keep)
ys, xs = np.nonzero(solid)
y0, y1, x0, x1 = ys.min() - 3, ys.max() + 4, xs.min() - 3, xs.max() + 4
cell = rgb[y0:y1, x0:x1].copy(); sm = solid[y0:y1, x0:x1]
cell[..., 1] = np.minimum(cell[..., 1], np.maximum(cell[..., 0], cell[..., 2]))   # 초록 번짐 빼기(크림·갈색은 초록이 빨강보다 크지 않음)
al = ndi.gaussian_filter(sm.astype(np.float32), 1.0)
al = np.where(sm, np.maximum(al, 0.5), al * 0.6)
im = Image.fromarray(np.dstack([cell, (al * 255).clip(0, 255)]).astype(np.uint8), 'RGBA')
k = W / im.width
im = im.resize((W, round(im.height * k)), Image.LANCZOS)
a = np.asarray(im)[..., 3] > 128

# 봉 윗선 — 가운데 30~70%(천 없이 봉만 있는 곳) 기둥마다 맨 위 점
ys, xs = np.nonzero(a); xa, xb = xs.min(), xs.max()
X, Y = [], []
for x in range(int(xa + (xb - xa) * .3), int(xa + (xb - xa) * .7) + 1):
  c = np.nonzero(a[:, x])[0]
  if len(c): X.append(x); Y.append(c.min())
m, c0 = np.polyfit(X, Y, 1)
ang = round(math.degrees(math.atan(abs(m))), 1)
assert m > 0, '오른벽용이 아님(왼쪽이 높아야 함)'
xA = int(xa); yA = int(np.nonzero(a[:, xA + 3])[0].min())
info = json.load(open(os.path.join(ROOT, 'icons', 'soft', 'kit', 'open.json')))
for side in ('R', 'L'):
  pic = im if side == 'R' else im.transpose(Image.FLIP_LEFT_RIGHT)
  pic.save(os.path.join(OUT, f'cur_open_{side}.webp'), quality=94, alpha_quality=100, method=6)
  A = [xA, yA] if side == 'R' else [W - 1 - xA, yA]
  e = {'w': W, 'h': im.height, 'A': A, 'gx': int(xb - xa), 'gh': 0, 'ang': ang, 'src': 'curtain_open_v2.webp'}
  if side == 'L': e['mirror'] = 1
  info[f'cur_open_{side}'] = e
  print(f'cur_open_{side}', e)
json.dump(info, open(os.path.join(ROOT, 'icons', 'soft', 'kit', 'open.json'), 'w'), ensure_ascii=False, indent=0)
