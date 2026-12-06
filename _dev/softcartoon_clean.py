# 소프트 카툰 누끼 다듬기(12/06 가르시아 "누끼가 제대로 안 따진 에셋들 있어")
#
# softcartoon-check.py(판)·softcartoon-single.py(한 장)가 자른 그림에 마지막으로 한 번 —
#   1) 흰 테 지우기: 가장자리 띠의 색을 안쪽 색(대개 갈색 외곽선)으로 바꾸고, 흰 바탕과 섞인 만큼만 투명하게(흰 바탕 빼기).
#      예전엔 흐린 가장자리에 흰색이 섞인 채 남아 어두운 방·밤 화면에서 옅은 흰 테가 보였다.
#   2) 속 구멍 뚫기: 판 가장자리와 이어진 흰 바탕만 빼서 손잡이·사다리 칸·의자 사이처럼 둘러싸인 흰 바탕이 남았다 —
#      HOLES에 적은 소품만(거울·유리병·배변판·흰 가구처럼 진짜 흰 면이 있는 소품은 적지 않는다).
#   3) 켠 조명 빛: GLOW에 적은 소품은 외곽선 밖 옅은 빛을 흰 바탕 빼기로 부드럽게(뚝 잘린 흰 덩어리 대신).
# 같은 그림에 두 번 돌리면 안 된다 — 자르는 스크립트 안에서만 부른다.
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

# 둘러싸인 흰 바탕을 뚫을 소품 — 값: 'all' 또는 'lower'(그림 아래 절반에 있는 것만 — 흰 수납장 윗면은 진짜 흰색)
HOLES = {'shelf_ladder': 'all', 'parasol_set': 'all', 'balloons': 'all', 'trophy': 'all', 'leash_hook': 'all',
         'vacuum': 'all', 'vacuum_on': 'all', 'plant_hanging': 'all', 'cone_barricade': 'all', 'coffee_cup': 'all',
         'keyhook_rail': 'all', 'cart_bungeoppang': 'all', 'plant_pot': 'all', 'acc_crown': 'all', 'shelf_cubby': 'lower',
         'stroller': 'all', 'desk_boss': 'all', 'telescope': 'all', 'raincoat_rack': 'all', 'kitchen_chef': 'all',
         'kitchen_chef_on': 'all', 'hood_chef': 'all', 'record_player': 'all', 'record_player_on': 'all'}
GLOW = {'lamp_stand_on': 'lamp_stand'}    # 켠 그림: 끈 그림 — 끈 그림을 먼저 자른 같은 폴더에서 읽는다
WHITE_MIN, WHITE_CHROMA, HOLE_PX = 246, 10, 25


def _defringe(a, skip=None):
    rgb = a[..., :3].astype(np.float32); al = a[..., 3].astype(np.float32) / 255
    solid = al > 0.02
    dist = ndi.distance_transform_edt(solid)
    inner = dist >= 3
    if not inner.any(): return a
    _, (iy, ix) = ndi.distance_transform_edt(~inner, return_indices=True)
    F = rgb[iy, ix]                                   # 가장 가까운 안쪽 색
    band = solid & ~inner
    room = 255 - F                                    # 안쪽 색이 흰색에서 떨어진 정도
    est = np.where(room > 24, (255 - rgb) / np.maximum(room, 1), 1).max(-1).clip(0, 1)   # 흰 바탕과 섞인 비율 → 진짜 불투명도
    ok = band & (room.max(-1) > 24)                   # 안쪽도 흰빛이면(크림 소품 가장자리) 셈할 수 없어 그대로
    if skip is not None: ok &= ~skip                  # 조명 빛은 따로(_glow)
    out = a.copy()
    out[..., :3] = np.where(ok[..., None], F, rgb).clip(0, 255).astype(np.uint8)
    out[..., 3] = np.where(ok, np.minimum(al, est) * 255, a[..., 3]).clip(0, 255).astype(np.uint8)
    # 다 투명한 곳의 색도 바깥 외곽선 색으로 — webp로 줄일 때 흰 바탕 색이 가장자리로 번져 점 테가 생겨서
    out[..., :3] = np.where((~solid)[..., None], F, out[..., :3]).clip(0, 255).astype(np.uint8)
    return out


def _holes(a, mode):
    rgb = a[..., :3].astype(int)
    wh = (a[..., 3] > 200) & (rgb.min(-1) > WHITE_MIN) & (rgb.max(-1) - rgb.min(-1) < WHITE_CHROMA)
    lab, k = ndi.label(wh)
    if not k: return a
    sz = ndi.sum(wh, lab, range(1, k + 1))
    cy = ndi.center_of_mass(wh, lab, range(1, k + 1))
    H = a.shape[0]
    pick = [i + 1 for i in range(k) if sz[i] >= HOLE_PX and (mode != 'lower' or cy[i][0] > H * 0.5)]
    if not pick: return a
    m = ndi.binary_dilation(np.isin(lab, pick), iterations=2)   # 구멍 모서리 흰 점까지
    out = a.copy(); out[..., 3] = np.where(m, 0, out[..., 3])
    # 한 번 더 — 뚫린 곳(투명)에 닿은 흰 조각은 작아도 바탕(의자 사이 쐐기 같은 것). 그림 속 반짝이는 투명에 안 닿아 남는다
    wh2 = wh & (out[..., 3] > 200)
    lab2, k2 = ndi.label(wh2)
    if k2:
        near = ndi.binary_dilation(out[..., 3] < 30, iterations=2)
        touch = np.unique(lab2[near & wh2]); touch = touch[touch > 0]
        if mode == 'lower': touch = [t for t in touch if ndi.center_of_mass(wh2, lab2, t)[0] > H * 0.5]
        if len(touch):
            m2 = ndi.binary_dilation(np.isin(lab2, touch), iterations=1)
            out[..., 3] = np.where(m2, 0, out[..., 3])
    return out


def _base(a):
    """그림 맨 아래(받침) 가운데 x와 맨 아래 y — 켠·끈 그림을 받침으로 맞춘다"""
    al = a[..., 3] > 128
    ys = np.nonzero(al.any(1))[0]; y1 = ys.max()
    xs = np.nonzero(al[max(0, y1 - 12):y1 + 1].any(0))[0]
    return (xs.min() + xs.max()) / 2, y1


def _glow(a, off):
    """켠 그림에서 끈 그림 모양(받침으로 맞춤) 바깥 = 빛. 빛은 따뜻한 노란빛을 흰 바탕 위에 얹은 것으로 보고 흰 바탕을 뺀다"""
    rgb = a[..., :3].astype(int); al = a[..., 3]
    o = np.asarray(off.convert('RGBA'))
    ox, oy = _base(o); ax, ay = _base(a)
    dx, dy = int(round(ax - ox)), int(ay - oy)
    om = ndi.binary_fill_holes(o[..., 3] > 128)
    body = np.zeros(al.shape, bool)
    H, W = body.shape; h, w = om.shape
    y0, x0 = max(0, dy), max(0, dx); y1, x1 = min(H, dy + h), min(W, dx + w)
    if y1 > y0 and x1 > x0: body[y0:y1, x0:x1] = om[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
    body = ndi.binary_dilation(body, iterations=2)
    glow = (al > 0) & ~body
    LIGHT = np.array([255, 226, 150])                  # 파랑 채널이 흰색과 가장 크게 갈라짐
    soft = ((255 - rgb[..., 2]) / (255 - LIGHT[2]) * 255).clip(0, 255)
    out = a.copy()
    out[..., :3] = np.where(glow[..., None], LIGHT, out[..., :3]).astype(np.uint8)
    out[..., 3] = np.where(glow, np.minimum(al, soft), al).astype(np.uint8)
    return out, glow


# 12/06 가르시아 "하네스 파랑 파랑 파랑인데 색상 빨강 노랑으로" — 같은 파랑 셋을 조각(외곽선으로 나뉜 파란 덩어리)마다 묶음으로 나눠 색을 돌린다.
# 묶음은 조각 가운데 자리(그림 크기 비율)에 가장 가까운 표의 점으로. 값: [(색상°, 채도 배율, [(x, y) …]), …] — 표에 없는 묶음(왼쪽 하네스)은 그대로 파랑
RECOLOR = {'leash_hook': {
    'size': (356, 541),
    'groups': [(2, 1.7, [(156, 232), (201, 231), (153, 272), (234, 304), (175, 304), (196, 317), (223, 325), (203, 341), (224, 212), (222, 400)]),   # 가운데 하네스 + 뒤로 늘어진 줄 → 빨강
               (46, 1.6, [(283, 280), (323, 263), (323, 353), (325, 428)])],                                                                          # 오른쪽 줄 → 노랑
    'keep': [(116, 275), (68, 279), (40, 346), (155, 356), (81, 371), (117, 368), (122, 391)]}}                                                      # 왼쪽 하네스 — 파랑 그대로


def _recolor(a, spec):
    import colorsys
    rgb = a[..., :3].astype(int); H, W = rgb.shape[:2]
    sx, sy = W / spec['size'][0], H / spec['size'][1]
    blue = (a[..., 3] > 0) & (rgb[..., 2] - rgb[..., 0] > 12) & (rgb[..., 2] >= rgb[..., 1])
    core = blue & (rgb[..., 2] - rgb[..., 0] > 25)
    lab, k = ndi.label(core)
    if not k: return a
    cm = ndi.center_of_mass(core, lab, range(1, k + 1))
    pts = [(x * sx, y * sy, gi) for gi, g in enumerate(spec['groups']) for (x, y) in g[2]] + [(x * sx, y * sy, -1) for (x, y) in spec['keep']]
    gid = np.full(k + 1, -1)
    for i, (cy, cx) in enumerate(cm):
        gid[i + 1] = min(pts, key=lambda p: (p[0] - cx) ** 2 + (p[1] - cy) ** 2)[2]
    # 가장자리 옅은 파랑도 가장 가까운 덩어리 묶음으로
    _, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
    g = np.where(blue, gid[lab[iy, ix]], -1)
    out = a.copy(); f = rgb / 255.0
    mx, mn = f.max(-1), f.min(-1); v = mx; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    for gi, (hue, sat, _) in enumerate(spec['groups']):
        m = g == gi
        if not m.any(): continue
        hh = np.full(m.sum(), hue / 360.0); ss = np.clip(s[m] * sat, 0, 1); vv = v[m]
        i6 = np.floor(hh * 6).astype(int) % 6; fr = hh * 6 - np.floor(hh * 6)
        p_, q_, t_ = vv * (1 - ss), vv * (1 - fr * ss), vv * (1 - (1 - fr) * ss)
        R = np.choose(i6, [vv, q_, p_, p_, t_, vv]); G = np.choose(i6, [t_, vv, vv, q_, p_, p_]); B = np.choose(i6, [p_, p_, t_, vv, vv, q_])
        out[..., :3][m] = (np.stack([R, G, B], -1) * 255).clip(0, 255).astype(np.uint8)
    return out


def clean(im, name, outdir=None):
    """자른 그림(RGBA PIL)을 받아 다듬은 그림을 돌려준다. 켠 조명(GLOW)은 outdir에 먼저 저장된 끈 그림을 쓴다."""
    a = np.asarray(im.convert('RGBA')).copy()
    if name in HOLES: a = _holes(a, HOLES[name])
    skip = None
    if name in GLOW and outdir:
        import os
        f = os.path.join(outdir, GLOW[name] + '.webp')
        if os.path.exists(f): a, skip = _glow(a, Image.open(f))
    a = _defringe(a, skip)
    if name in RECOLOR: a = _recolor(a, RECOLOR[name])
    return Image.fromarray(a, 'RGBA')
