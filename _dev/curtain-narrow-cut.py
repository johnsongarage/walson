# 좁은 창 커튼 자르기(12/25 — 묶지 않고 곧은 두 폭, 초록 바탕, 오른벽용) → icons/soft/kit/open/cur_nar_{R,L}.webp + open.json
#   python3 _dev/curtain-narrow-cut.py   그다음 azit.html KIT_V를 올린다. 받은 판: sian-ref/softcartoon/window-v2/curtain_narrow.webp
# 앱(azit.html kitCurFit)은 봉 기울기선에서 y1~y2 사이(곧은 천)만 늘이고 줄여 창 높이에 맞춘다 — 위 주름·아랫단은 그대로.
import json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open.json'); OUT = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open'); W = 480
rgb = np.asarray(Image.open(os.path.join(ROOT, 'sian-ref', 'softcartoon', 'window-v2', 'curtain_narrow.webp')).convert('RGB')).astype(float)
g = rgb[..., 1]; o = np.maximum(rgb[..., 0], rgb[..., 2]); key = np.median((g - o)[:60])
lab, n = ndi.label(g - o <= 25); sz = ndi.sum(lab > 0, lab, range(1, n + 1)); mine = lab == int(np.argmax(sz)) + 1
mine = ndi.binary_fill_holes(mine) & (g - o <= 25)
core = ndi.binary_erosion(mine, iterations=2)
al = np.where(ndi.binary_erosion(mine, iterations=3), 1, np.where(ndi.binary_dilation(mine, iterations=3), 1 - np.clip((g - o) / key, 0, 1), 0)); al[al < .06] = 0
idx = ndi.distance_transform_edt(~core, return_distances=False, return_indices=True)
col = np.where(core[..., None], rgb, rgb[idx[0], idx[1]]); col[..., 1] = np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2]))
ys, xs = np.nonzero(al > .5); xa, xb = xs.min(), xs.max(); x0, x1, y0, y1 = xa - 3, xb + 4, ys.min() - 3, ys.max() + 4
X = np.arange(int(xa + (xb - xa) * .42), int(xa + (xb - xa) * .58)); Y = [np.nonzero(mine[:, x])[0].min() for x in X]
m, c0 = np.polyfit(X, Y, 1); assert m > 0, '오른벽용이 아님'
s = W / (x1 - x0); size = (W, round((y1 - y0) * s)); A8 = al[y0:y1, x0:x1] * 255
pre = np.dstack([col[y0:y1, x0:x1] * (A8[..., None] / 255), A8]).round().astype(np.uint8)
q = np.dstack([np.asarray(c.resize(size, Image.LANCZOS)).astype(float) for c in Image.fromarray(pre, 'RGBA').split()])
q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:], 1) * 255, 0, 255); im = Image.fromarray(q.round().astype(np.uint8), 'RGBA')
u = (xb - xa) * s; info = json.load(open(JS))
bot = np.median([np.nonzero(mine[:, x])[0].max() - (m * x + c0) for x in range(int(xa + (xb - xa) * .14), int(xa + (xb - xa) * .32))]) * s
e = {'w': W, 'h': size[1], 'A': [round((xa - x0) * s), round((m * xa + c0 - y0) * s)], 'gx': round(u), 'gh': 0, 'ang': round(math.degrees(math.atan(m)), 1),
     'src': 'window-v2/curtain_narrow.webp', 'y1': round(u * .22), 'y2': round(bot - u * .12), 'len': round(bot)}
for side in 'RL':
    (im if side == 'R' else im.transpose(Image.FLIP_LEFT_RIGHT)).save(os.path.join(OUT, f'cur_nar_{side}.webp'), quality=94, alpha_quality=100, method=6)
    d = dict(e)
    if side == 'L': d['A'] = [W - 1 - e['A'][0], e['A'][1]]; d['mirror'] = 1
    info[f'cur_nar_{side}'] = d; print(side, d)
json.dump(info, open(JS, 'w'), ensure_ascii=False, indent=0)
