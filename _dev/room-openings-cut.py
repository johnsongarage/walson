# 방 조각 창·문·커튼 판 자르기 — 12/06 가르시아가 받아 온 판 셋
#   python3 _dev/room-openings-cut.py
# 받은 판(sian-ref/softcartoon):
#   windows_plain.webp — 창살 없는 창(작은 창·큰 창·긴 창 왼벽/오른벽, 아치 창은 창살이 그려져 옴)
#   doors_windows.webp — 문 왼벽/오른벽·열린 문, 창살 있는 창(장식용), 둥근 창
#   curtains.webp      — 열린 커튼·닫힌 커튼(판 순서가 프롬프트와 달라 벽 방향·크기는 그림에서 잼), 천 견본
#
# 조각마다 icons/soft/kit/open/<이름>.webp(투명 바탕, 유리 자홍색은 투명)와
# 유리 자리 <이름>_glass.png(흰색 = 유리 — 앱이 그 자리에 별 하늘·창밖을 그려 넣음),
# icons/soft/kit/open.json(벽에 붙일 기준점)을 쓴다.
#   A    = 벽 쪽 기준점(그림 점) — 왼벽은 오른쪽 아래, 오른벽은 왼쪽 아래 (유리 / 문틀 / 커튼 봉 끝)
#   gx   = 기준 폭(가로 점 수) — 유리 폭 / 문틀 폭 / 봉 길이
#   ang  = 그림 속 벽 기울기(도) — 앱이 방 각도와 다르면 기울여 맞춘다
# 받은 판에 없는 쪽(열린 문 왼벽 등)은 반대쪽을 뒤집어 만든다(mirror — 빛 방향만 반대).
# 새 판을 받으면 PIECES에 한 줄(판 위 순서는 윗줄부터 왼쪽→오른쪽).
import json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon')
OUT = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open')
os.makedirs(OUT, exist_ok=True)

# 판 → 조각 이름(차례대로). 이름의 L/R은 그림에서 잰 벽 방향으로 붙인다(None = 안 씀).
PIECES = {
    'windows_plain.webp': ['win_small', 'win_small', None, 'win_big', 'win_big', None,
                           'win_tall', 'win_tall', None, 'win_arch', 'win_arch'],
    'doors_windows.webp': ['door', 'door', 'door_open', 'deco_small', 'deco_small', 'deco_big',
                           'deco_big2', 'deco_round', None],
    # 열린 커튼(앞 둘)은 12/10부터 새 판 curtain_open_v2.webp → _dev/curtain-v2-cut.py — 여기선 닫힌 커튼만
    'curtains.webp':      [None, None, None, 'cur_closed', 'cur_closed', 'cur_closed', 'cur_closed', None],
}
PANEL = ('door', 'cur')          # 뒤에 흰 벽판을 같이 그려 온 조각 — 흰 판·그 테두리 선을 지움


def comps(rgb):
    f = rgb.astype(int)
    solid = ~((f.min(2) > 236) & (f.max(2) - f.min(2) < 14))
    lab, _ = ndi.label(ndi.binary_dilation(solid, iterations=3))
    objs = [(i + 1, o) for i, o in enumerate(ndi.find_objects(lab)) if (o[0].stop - o[0].start) * (o[1].stop - o[1].start) > 20000]
    objs.sort(key=lambda t: (t[1][0].start + t[1][0].stop) / 2)      # 줄 나누기: 세로 가운데가 200점 넘게 떨어지면 다음 줄
    rows, last = [], None
    for t in objs:
        c = (t[1][0].start + t[1][0].stop) / 2
        if last is None or c - last > 200: rows.append([])
        rows[-1].append(t); last = c
    return lab, [t for r in rows for t in sorted(r, key=lambda t: t[1][1].start)]


def is_mag(c):
    c = c.astype(int)
    return (c[..., 0] > 170) & (c[..., 2] > 170) & (c[..., 1] < 110) & (np.abs(c[..., 0] - c[..., 2]) < 70)


def cut(rgb, lab, l, o, base):
    y0, y1, x0, x1 = max(0, o[0].start - 6), o[0].stop + 6, max(0, o[1].start - 6), o[1].stop + 6
    cell = rgb[y0:y1, x0:x1]
    f = cell.astype(int)
    white = (f.min(2) > 236) & (f.max(2) - f.min(2) < 14)
    mine = ndi.binary_fill_holes(lab[y0:y1, x0:x1] == l)
    # 겉모양: 바깥선에 틈이 있어도 흰 반짝이가 뚫리지 않게 — 닫고 구멍 메운 실루엣
    solid = ndi.binary_fill_holes(ndi.binary_closing(~white & mine, iterations=3)) & mine
    wl, _ = ndi.label(white & solid)
    if base.startswith(PANEL):
        # 흰 판 안쪽(큰 흰 덩어리)을 빼고, 남은 가는 테두리 선은 열어서(opening) 지운다
        sizes = ndi.sum(white & solid, wl, range(1, wl.max() + 1))
        big = np.isin(wl, [i + 1 for i, s in enumerate(sizes) if s > 2500])
        solid &= ~big
        solid = ndi.binary_opening(solid, np.ones((7, 7)))
        fl, k = ndi.label(solid)
        if k > 1:
            sz = ndi.sum(solid, fl, range(1, k + 1))
            solid = np.isin(fl, [i + 1 for i, s in enumerate(sz) if s > 0.02 * sz.max()])
    glass = is_mag(cell) & solid
    if glass.any():
        glass = ndi.binary_dilation(glass, iterations=2) & solid     # 자홍 번진 가장자리까지
        fc = cell.astype(int)
        tint = (fc[..., 0] - fc[..., 1] > 40) & (fc[..., 2] - fc[..., 1] > 40)   # 유리 둘레 분홍 번짐도 유리로
        glass |= ndi.binary_dilation(glass, iterations=4) & tint & solid
        gl, k = ndi.label(glass)
        if k > 1:                                                     # 창살 칸마다 — 작은 잡티만 버림
            sz = ndi.sum(glass, gl, range(1, k + 1))
            glass = np.isin(gl, [i + 1 for i, s in enumerate(sz) if s > 400])
    al = ndi.gaussian_filter(solid.astype(np.float32), 0.7)
    al = np.where(solid, np.maximum(al, 0.5), al * 0.6)
    al[glass] = 0
    rgba = np.dstack([cell, (al * 255).clip(0, 255).astype(np.uint8)])
    ys, xs = np.nonzero(rgba[..., 3] > 10)
    bx0, by0, bx1, by1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
    return rgba[by0:by1, bx0:bx1], glass[by0:by1, bx0:bx1], (rgba[by0:by1, bx0:bx1, 3] > 128)


def profile(mask, top):
    """가운데 60% 기둥마다 맨 위(또는 맨 아래) 점 → 직선 맞춤(기울기, 절편)."""
    ys, xs = np.nonzero(mask)
    xa, xb = xs.min(), xs.max()
    X, Y = [], []
    for x in range(int(xa + (xb - xa) * .2), int(xa + (xb - xa) * .8) + 1):
        c = np.nonzero(mask[:, x])[0]
        if len(c): X.append(x); Y.append(c.min() if top else c.max())
    m, b = np.polyfit(X, Y, 1)
    return m, b, xa, xb


def measure(base, glass, solid):
    if base.startswith('cur'):
        m, b, xa, xb = profile(solid, True)              # 봉 윗선
        side = 'L' if m < 0 else 'R'                     # 오른쪽으로 갈수록 올라가면 왼벽
        x = xb if side == 'L' else xa
        y = np.nonzero(solid[:, x - 3 if side == 'L' else x + 3])[0]
        return side, [int(x), int(y.min())], int(xb - xa), 0, round(math.degrees(math.atan(abs(m))), 1)
    if base.startswith('door') and base != 'door_open':
        m, b, xa, xb = profile(solid, True)              # 문틀 윗선
        side = 'L' if m < 0 else 'R'
        x = xb if side == 'L' else xa
        y = np.nonzero(solid[:, x - 2 if side == 'L' else x + 2])[0].max()
        gh = (np.nonzero(solid[:, (xa + xb) // 2])[0]); gh = int(gh.max() - gh.min())
        return side, [int(x), int(y)], int(xb - xa), gh, round(math.degrees(math.atan(abs(m))), 1)
    m, b, xa, xb = profile(glass, False)                 # 유리 아랫선(아치도 곧음)
    side = 'L' if m < 0 else 'R'
    x = xb if side == 'L' else xa
    gy = np.nonzero(glass.any(1))[0]; gh = int(gy.max() - gy.min() - (xb - xa) * abs(m))   # 세로 = 전체 높이 − 기울기 몫
    return side, [int(x), int(round(m * x + b))], int(xb - xa), gh, round(math.degrees(math.atan(abs(m))), 1)


info = {}
for fn, names in PIECES.items():
    rgb = np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGB'))
    lab, objs = comps(rgb)
    for (l, o), base in zip(objs, names):
        if not base: continue
        rgba, glass, solid = cut(rgb, lab, l, o, base)
        side, A, gx, gh, ang = measure(base, glass, solid)
        name = base + '_' + side
        if base == 'cur_closed':                         # 판 순서가 뒤섞여 와서 — 같은 쪽 둘 중 좁은 것 small, 넓은 것 big
            name = 'cur_closed_small_' + side if name + '_seen' not in info else 'cur_closed_big_' + side
            prev = info.get('cur_closed_small_' + side)
            if prev and prev['gx'] > gx:                 # 먼저 온 게 더 넓으면 이름을 바꿔 줌
                os.replace(os.path.join(OUT, 'cur_closed_small_' + side + '.webp'), os.path.join(OUT, 'cur_closed_big_' + side + '.webp'))
                info['cur_closed_big_' + side] = info.pop('cur_closed_small_' + side); name = 'cur_closed_small_' + side
            info['cur_closed_' + side + '_seen'] = 1
        if name in info:
            print('겹침 — 건너뜀', fn, name); continue
        Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=92, method=6)
        e = {'w': rgba.shape[1], 'h': rgba.shape[0], 'A': A, 'gx': gx, 'gh': gh, 'ang': ang, 'src': fn}
        if glass.any():
            g8 = (glass * 255).astype(np.uint8); Image.fromarray(np.dstack([g8, g8, g8, g8]), 'RGBA').save(os.path.join(OUT, name + '_glass.png'))
            e['glass'] = 1
        info[name] = e
        print(name, e)

info = {k: v for k, v in info.items() if not k.endswith('_seen')}
# 빠진 쪽은 뒤집어서
for name in list(info):
    base, side = name.rsplit('_', 1)
    other = base + '_' + ('R' if side == 'L' else 'L')
    if other in info: continue
    e = dict(info[name]); w = e['w']
    im = Image.open(os.path.join(OUT, name + '.webp')).transpose(Image.FLIP_LEFT_RIGHT)
    im.save(os.path.join(OUT, other + '.webp'), quality=92, method=6)
    if e.get('glass'):
        Image.open(os.path.join(OUT, name + '_glass.png')).transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(OUT, other + '_glass.png'))
    e['A'] = [w - 1 - e['A'][0], e['A'][1]]; e['mirror'] = 1
    info[other] = e
    print(other, '(뒤집음)')

old = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open.json')
if os.path.exists(old):   # 다른 스크립트가 넣은 조각(열린 커튼 — curtain-v2-cut.py)은 그대로 둠
    for k, v in json.load(open(old)).items():
        if k not in info and k.startswith('cur_open_'): info[k] = v
json.dump(info, open(old, 'w'), ensure_ascii=False, indent=0)
