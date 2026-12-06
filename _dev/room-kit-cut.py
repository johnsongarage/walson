# 방 조각 세트(C안) → 짜 맞추기용 바탕 — 12/06 가르시아 "c안으로 햇어"
#   python3 _dev/room-kit-cut.py
# 받은 판: sian-ref/softcartoon/room_kit_c.webp (흰 바탕 3×3 — 왼벽·오른벽·모서리 / 바닥 셋 / 벽 끝 둘·바닥 두 칸)
#
# 벽 조각은 길이 방향으로 모양이 같으니 가운데 세로 한 줄(윗단·벽면·걸레받이)만 떼어 '벽 줄'로 쓴다 —
# 그 줄을 옆으로 늘어놓고 기울이면 길이·각도 상관없이 이음매 없는 벽이 된다(문·창문은 그 위에 얹음).
# 바닥 조각은 윗면 마름모를 정사각으로 펴서 무늬 한 장으로 — 앱이 칸마다 깔고 각도대로 눕힌다.
# 나머지(바닥 앞 띠·벽 끝·두 칸)는 쓰지 않고, 바닥 두께·벽 끝 단면은 아래 색으로 코드가 그린다.
# → icons/soft/kit/ wall_l.png · wall_r.png · floor.png · kit.json(색·받은 각도)
import json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'room_kit_c.webp')
OUT = os.path.join(ROOT, 'icons', 'soft', 'kit')
os.makedirs(OUT, exist_ok=True)

rgb = np.asarray(Image.open(SRC).convert('RGB'))
f = rgb.astype(int)
solid = ~((f.min(2) > 236) & (f.max(2) - f.min(2) < 14))
lab, _ = ndi.label(ndi.binary_dilation(solid, iterations=3))
objs = [(i + 1, o) for i, o in enumerate(ndi.find_objects(lab)) if (o[0].stop - o[0].start) * (o[1].stop - o[1].start) > 20000]
objs.sort(key=lambda t: (round(t[1][0].start / 500), t[1][1].start))   # 위 줄부터 왼쪽→오른쪽
piece = [(lab == l) & solid for l, _ in objs]


def corners(m):
    ys, xs = np.nonzero(m)
    at = lambda v: np.array([xs[np.argmin(v)], ys[np.argmin(v)]], float)
    return at(ys * 10000 + xs), at(xs * 10000 + ys), at(-xs * 10000 + ys)   # 위·왼·오른 꼭짓점


def wall_strip(m, name):
    ys, xs = np.nonzero(m)
    x0, x1 = xs.min(), xs.max()
    cx = (x0 + x1) // 2
    top = lambda x: np.nonzero(m[:, x])[0].min()
    slope = (top(cx + 60) - top(cx - 60)) / 120.0
    cols = []
    for dx in range(-6, 7):                 # 이웃 줄을 기울기만큼 맞춰 평균 — 잡티를 고르게
        x = cx + dx
        col = np.nonzero(m[:, x])[0]
        a, b = col.min(), col.max() + 1
        cols.append((rgb[a:b, x].astype(float), b - a))
    h = min(c[1] for c in cols)
    prof = np.mean([c[0][:h] for c in cols], 0).astype(np.uint8)
    img = np.repeat(prof[:, None, :], 8, 1)
    Image.fromarray(img).save(os.path.join(OUT, name + '.png'))
    ang = math.degrees(math.atan(abs(slope)))
    end = rgb[int(top(x0 + 12)) + 40: int(top(x0 + 12)) + 140, x0 + 8: x0 + 18].reshape(-1, 3).mean(0)
    return h, ang, [int(v) for v in end]


hl, angl, endl = wall_strip(piece[0], 'wall_l')
hr, angr, endr = wall_strip(piece[1], 'wall_r')

# 바닥: 윗면 마름모(위 T · 왼 L · 오른 R) → 정사각 S
T, L, R = corners(piece[3])
S = 512
mg = 0.04                                   # 가장자리 외곽선은 빼고
u, v = (R - T), (L - T)
o = T + mg * u + mg * v
k = (1 - 2 * mg) / S
im = Image.fromarray(rgb).transform((S, S), Image.AFFINE, (u[0] * k, v[0] * k, o[0], u[1] * k, v[1] * k, o[1]), Image.BICUBIC)
im.save(os.path.join(OUT, 'floor.png'))
ang_f = math.degrees(math.atan2(R[1] - T[1], R[0] - T[0]))
Bt = L + R - T                              # 윗면 아래 꼭짓점 → 그 아래가 두께 면
md = (L + Bt) / 2                           # 왼쪽 앞 변 가운데 바로 아래 = 두께 면
side = rgb[int(md[1]) + 9: int(md[1]) + 17, int(md[0]) - 6: int(md[0]) + 6].reshape(-1, 3).mean(0)
thick = float(np.nonzero(piece[3][:, int(Bt[0]) + 2])[0].max() - Bt[1]) / float(np.hypot(*u))

dark = rgb[solid & (f.sum(2) < 420)]
line = np.median(dark, 0) if len(dark) else np.array([150, 110, 95])
kit = {'angle': round((angl + angr + ang_f) / 3, 1), 'wallL': {'h': int(hl), 'end': endl}, 'wallR': {'h': int(hr), 'end': endr},
       'floorSide': [int(c) for c in side], 'floorThick': round(thick, 3), 'line': [int(c) for c in line]}
json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w'), ensure_ascii=False, indent=1)
print(kit, 'angles', angl, angr, ang_f)
