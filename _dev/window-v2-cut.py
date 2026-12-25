# 새 창 자르기(12/25 다시 받은 판 — 한 장에 하나, 바탕·유리 모두 초록, 오른벽용)
#   python3 _dev/window-v2-cut.py big [small tall arch]  → icons/soft/kit/open/win_<이름>_{R,L}.webp · _glass.png + open.json
# 받은 판: sian-ref/softcartoon/window-v2/win_<이름>.webp. 왼벽용은 뒤집음. 그다음 azit.html KIT_V를 올린다.
# A·gx·gh·ang 약속은 room-openings-cut.py와 같다(A = 유리 왼쪽 아래, gx = 유리 폭, gh = 유리 높이, ang = 유리 아랫선 기울기).
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'window-v2')
OUT = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open'); JS = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open.json')
GX = {'big': 640, 'small': 300, 'tall': 300, 'arch': 300}   # 앱에 넣는 유리 폭(점)
info = json.load(open(JS))
for nm in sys.argv[1:] or ['big']:
    rgb = np.asarray(Image.open(os.path.join(SRC, f'win_{nm}.webp')).convert('RGB')).astype(float)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    key = np.median(rgb[:60].reshape(-1, 3), 0); M = lambda c: c[1] - max(c[0], c[2])
    green = (g - np.maximum(r, b) > 25)
    lab, n = ndi.label(~green); sz = ndi.sum(~green, lab, range(1, n + 1))
    frame = lab == int(np.argmax(sz)) + 1               # 가장 큰 덩어리 = 창틀(구석 AI 표시는 초록빛이라 빠짐)
    hl, k = ndi.label(ndi.binary_fill_holes(frame) & ~frame)
    hs = ndi.sum(np.ones_like(hl), hl, range(1, k + 1)) if k else []
    glass = np.isin(hl, [i + 1 for i, s in enumerate(hs) if s > 5000])
    frame |= ndi.binary_fill_holes(frame) & ~glass
    # 가장자리 알파 = 초록이 섞인 만큼, 섞인 초록은 빼고 윤곽선 색으로
    al = 1 - np.clip((g - np.maximum(r, b)) / M(key), 0, 1)
    near = ndi.binary_dilation(frame, iterations=3); al = np.where(ndi.binary_erosion(frame, iterations=3), 1, np.where(near, al, 0))
    al = np.where(al < .06, 0, al)
    idx = ndi.distance_transform_edt(~ndi.binary_erosion(frame, iterations=2), return_distances=False, return_indices=True)
    edge = ~ndi.binary_erosion(frame, iterations=2)
    col = np.where(edge[..., None], rgb[idx[0], idx[1]], rgb); col[..., 1] = np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2]))
    # 벽(분홍 도는 크림)보다 누레서 파랑만 조금 올림 — 앱이 그리는 창살 #f4ece0에 맞춤, 윤곽선은 거의 그대로
    col[..., 2] = np.minimum(col[..., 2] + 6 * np.clip((col[..., 2] - 80) / 120, 0, 1), 255)
    ys, xs = np.nonzero(glass); xa, xb = xs.min(), xs.max(); X, Y = [], []
    for x in range(int(xa + (xb - xa) * .1), int(xa + (xb - xa) * .9)):
        c = np.nonzero(glass[:, x])[0]
        if len(c): X.append(x); Y.append(c.max())   # 창살 기둥은 건너뜀
    m, c0 = np.polyfit(X, Y, 1)
    if nm == 'arch': k0 = max(c0_ for c0_ in (y - m * x for x, y in zip(X, Y))); c0 = np.median([y - m * x for x, y in zip(X, Y) if y - m * x > k0 - 12])
    assert m > 0, '오른벽용이 아님(왼쪽이 높아야 함)'
    H = max(m * x + c0 - np.nonzero(glass[:, x])[0].min() for x in range(xa + 8, xb - 7) if glass[:, x].any())   # 유리 아랫선에서 가장 높은 곳까지(아치는 꼭대기)
    ys, xs = np.nonzero(al > 0); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
    s = GX[nm] / (xb - xa); size = (round((x1 - x0) * s), round((y1 - y0) * s))
    A8 = (al[y0:y1, x0:x1] * 255)
    pre = np.dstack([col[y0:y1, x0:x1] * (A8[..., None] / 255), A8]).round().astype(np.uint8)
    im = Image.fromarray(pre, 'RGBA'); q = np.dstack([np.asarray(ch.resize(size, Image.LANCZOS)).astype(float) for ch in im.split()])
    q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:], 1) * 255, 0, 255); im = Image.fromarray(q.round().astype(np.uint8), 'RGBA')
    gm = ndi.binary_dilation(glass, iterations=5)[y0:y1, x0:x1]   # 하늘은 창틀 밑으로 조금 들어가게(틈이 안 비치게)
    gl = Image.fromarray((gm * 255).astype(np.uint8)).resize(size, Image.LANCZOS); gl = Image.merge('RGBA', [gl] * 4)
    e = {'w': size[0], 'h': size[1], 'A': [round((xa - x0) * s), round((m * xa + c0 - y0) * s)], 'gx': GX[nm], 'gh': round(H * s),
         'ang': round(math.degrees(math.atan(m)), 1), 'src': f'window-v2/win_{nm}.webp', 'glass': 1}
    for side in 'RL':
        F = (lambda i: i) if side == 'R' else (lambda i: i.transpose(Image.FLIP_LEFT_RIGHT))
        F(im).save(os.path.join(OUT, f'win_{nm}_{side}.webp'), quality=94, alpha_quality=100, method=6)
        F(gl).save(os.path.join(OUT, f'win_{nm}_{side}_glass.png'), optimize=True)
        d = dict(e)
        if side == 'L': d['A'] = [e['w'] - 1 - e['A'][0], e['A'][1]]; d['mirror'] = 1
        print(f'win_{nm}_{side}', info.get(f'win_{nm}_{side}'), '->', d); info[f'win_{nm}_{side}'] = d
json.dump(info, open(JS, 'w'), ensure_ascii=False, indent=0)
