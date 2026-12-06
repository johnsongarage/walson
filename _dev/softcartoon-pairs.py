# 켜짐 짝(켠 그림·끈 그림)을 같은 크기 칸으로 — softcartoon-check.py가 칸마다 꼭 맞게 잘라서, 김·불꽃·바람 줄이 붙은 켠 그림은
# 칸이 커져 앱에서 켜는 순간 소품이 줄어 보인다. 받은 판에서 칸 안 자리(바닥 기준)를 재어 짝의 합친 상자로 다시 붙인다(12/06).
# 겹치는 자리는 그림 모양(알파)이 가장 많이 겹치는 곳으로 찾는다 — 받은 판에서 칸마다 물건 자리가 조금씩 달라서.
# 다시 돌리기: python3 _dev/softcartoon-check.py 다음에 python3 _dev/softcartoon-pairs.py
import os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS = {
    '3l': (['desk_boss', 'kitchen_chef', 'kitchen_chef_on', 'hood_chef', 'house_roof', 'stroller', 'coffee_machine', 'coffee_machine_on', 'coffee_machine_cup'],
           [['kitchen_chef', 'kitchen_chef_on'], ['coffee_machine', 'coffee_machine_on', 'coffee_machine_cup']]),
    '3m': (['kimchi_jar', 'kimchi_jar_open', 'kimchi_plate', 'laundry_basket', 'vacuum', 'vacuum_on', 'neon_chihuahua', 'sign_snack', 'board_refuse'],
           [['kimchi_jar', 'kimchi_jar_open'], ['vacuum', 'vacuum_on']]),
}
def shift(a, b):
    """b를 얼마나 옮기면 a와 가장 많이 겹치나(알파 모양, 4분의 1로 줄여 찾고 원래 크기로 다듬기)"""
    def mask(im, k): return np.asarray(im.resize((max(1, im.width // k), max(1, im.height // k))).split()[3]) > 128
    best = (0, 0); 
    for k, rng, c0 in ((4, 30, (0, 0)), (1, 6, None)):
        ma, mb = mask(a, k), mask(b, k)
        cx, cy = (0, 0) if c0 is not None else (best[0], best[1])
        top = (-1, 0, 0)
        for dy in range(cy - rng, cy + rng + 1):
            for dx in range(cx - rng, cx + rng + 1):
                H = max(ma.shape[0], mb.shape[0] + dy) - min(0, dy); W = max(ma.shape[1], mb.shape[1] + dx) - min(0, dx)
                oy, ox = -min(0, dy), -min(0, dx)
                A = np.zeros((H, W), bool); B = np.zeros((H, W), bool)
                A[oy:oy + ma.shape[0], ox:ox + ma.shape[1]] = ma; B[oy + dy:oy + dy + mb.shape[0], ox + dx:ox + dx + mb.shape[1]] = mb
                v = (A & B).sum()
                if v > top[0]: top = (v, dx, dy)
        best = (top[1] * (k if c0 is not None else 1), top[2] * (k if c0 is not None else 1)) if c0 is not None else (top[1], top[2])
    return best
for sid, (cells, pairs) in GROUPS.items():
    for grp in pairs:
        ims = {n: Image.open(os.path.join(ROOT, 'icons', 'soft', sid, n + '.webp')).convert('RGBA') for n in grp}
        base = ims[grp[0]]; at = {grp[0]: (0, 0)}
        for n in grp[1:]: at[n] = shift(base, ims[n])
        ux0 = min(at[n][0] for n in grp); uy0 = min(at[n][1] for n in grp)
        ux1 = max(at[n][0] + ims[n].width for n in grp); uy1 = max(at[n][1] + ims[n].height for n in grp)
        for n in grp:
            out = Image.new('RGBA', (ux1 - ux0, uy1 - uy0), (0, 0, 0, 0)); out.paste(ims[n], (at[n][0] - ux0, at[n][1] - uy0), ims[n])
            out.save(os.path.join(ROOT, 'icons', 'soft', sid, n + '.webp'), 'WEBP', quality=92)
            print(sid, n, ims[n].size, at[n], '->', out.size)

# 12/06 가르시아 "전등 켜면 크기가 작아진다" — 켠 스탠드는 빛까지 그림이라 더 커서, 앱이 같은 자리에 맞춰 넣으면 몸통이 줄었다.
# 받침(맨 아래 가운데)으로 맞춰 끈 그림 너비로 자르고(양옆 빛은 끝으로 갈수록 옅게), 위로 번진 빛만큼 끈 그림 위를 비운다 → 두 장 같은 크기.
def base_of(im):
    a = np.asarray(im.split()[3]) > 128
    ys = np.nonzero(a.any(1))[0]; y1 = ys.max()
    xs = np.nonzero(a[max(0, y1 - 12):y1 + 1].any(0))[0]
    return (xs.min() + xs.max()) / 2, y1
LAMPS = [('1c2', 'lamp_stand', 'lamp_stand_on')]
for sid, off_n, on_n in LAMPS:
    d = os.path.join(ROOT, 'icons', 'soft', sid)
    off = Image.open(os.path.join(d, off_n + '.webp')).convert('RGBA'); on = Image.open(os.path.join(d, on_n + '.webp')).convert('RGBA')
    if off.size == on.size: continue      # 이미 맞춤
    (ox, oy), (nx, ny) = base_of(off), base_of(on)
    top = max(0, int(ny - oy))            # 켠 그림이 위로 더 큰 만큼
    W, H = off.width, off.height + top
    o2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o2.paste(off, (0, top), off)
    n2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); n2.paste(on, (int(round(ox - nx)), int(round(top + oy - ny))), on)
    a = np.asarray(n2).copy(); f = 14                      # 양옆 빛을 옅게
    ramp = np.minimum(np.arange(W), np.arange(W)[::-1]).clip(0, f) / f
    a[..., 3] = (a[..., 3] * ramp[None, :]).astype(np.uint8)
    n2 = Image.fromarray(a, 'RGBA')
    o2.save(os.path.join(d, off_n + '.webp'), 'WEBP', quality=92); n2.save(os.path.join(d, on_n + '.webp'), 'WEBP', quality=92)
    print(sid, 'lamp', off.size, on.size, '->', (W, H))
