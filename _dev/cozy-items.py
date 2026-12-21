# 포근한 밤 소품(12/21 가르시아 — azit-cozy-sian.html 프롬프트로 받은 열두 장, 원본 sian-ref/softcartoon/cozy/)
#   python3 _dev/cozy-items.py            # 전부
#   python3 _dev/cozy-items.py cozy_tree  # 그것만
# 1) 흰 바탕 오리기(softcartoon-single.py cut·clean과 같은 규칙) → icons/soft/new/<이름>.webp
# 2) 켠/끈 짝(한 장에 왼쪽 끈 · 오른쪽 켠)은 가운데 빈 세로줄로 나눠 따로 오리고, 두 장을 모양이 가장 많이 겹치는 자리로 맞춰
#    같은 크기 칸에(켜고 끌 때 안 들썩이게) → <이름>.webp · <이름>_on.webp
# 3) 벽에 거는 리스는 정면 그림 → 왼쪽 벽 기울기(2:1, 오른쪽이 높게)로 세로로 밈
# 4) 점 그림 칸 <이름>_pic.png — 폭(방 점) = PIC_W(앉은 강아지 키 약 44점 · 바닥 한 칸 폭 38점)
# 5) 예전 도트 방(?soft=0)용 icons/azit-room/<이름>.png · icons/azit-hd/<이름>.webp 도 같은 그림(park-items.py와 같게)
import os, sys, importlib.util
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'cozy')
NEW = os.path.join(ROOT, 'icons', 'soft', 'new')

argv = sys.argv; sys.argv = [argv[0], '__none__']   # softcartoon-single.py를 불러도 자르기 차례가 돌지 않게
sp = importlib.util.spec_from_file_location('sc_single', os.path.join(HERE, 'softcartoon-single.py'))
sc = importlib.util.module_from_spec(sp); sp.loader.exec_module(sc)
sp = importlib.util.spec_from_file_location('sc_pairs', os.path.join(HERE, 'softcartoon-pairs.py'))
sys.argv = [argv[0], '__none__']
src_pairs = open(os.path.join(HERE, 'softcartoon-pairs.py'), encoding='utf-8').read()
ns = {'__file__': os.path.join(HERE, 'softcartoon-pairs.py')}; exec(src_pairs.split('\nfor ')[0].split('\nif __name__')[0], ns)   # shift()만 빌림(아래 실행부는 안 돌림)
shift = ns['shift']
sys.argv = argv

# [원본, 이름, 바탕, 짝(켠/끈), 점 그림 폭]
JOBS = [('fireplace', 'cozy_fireplace', 'white', True, 88),
        ('tent', 'cozy_tent', 'white', True, 80),
        ('tree', 'cozy_tree', 'white', True, 64),
        ('garland', 'cozy_garland', 'white+', True, 80),
        ('lantern', 'cozy_lantern', 'white', True, 14),
        ('bookshelf', 'cozy_bookshelf', 'white', False, 54),
        ('basket', 'cozy_basket', 'white+', False, 44),
        ('gifts', 'cozy_gifts', 'white', False, 28),
        ('cocoa', 'cozy_cocoa', 'white', False, 42),
        ('blanket', 'cozy_blanket', 'white', False, 48),
        ('rug', 'cozy_rug', 'white', False, 150),
        ('wreath', 'cozy_wreath', 'white+', False, 30)]
WALL_L = {'cozy_wreath'}   # 정면 그림 → 왼쪽 벽 기울기로 밈
MASK_OFF = {'cozy_garland', 'cozy_lantern'}
# 바닥 그림을 방 바닥(2:1) 기울기로 — 그림 속 두 변 방향(긴 변·짧은 변)을 가로는 그대로 두고 세로만 x/2로 맞춤
FLOOR_FIX = {'cozy_rug': ((1120, 677), (580, -332)), 'cozy_blanket': ((600, 330), (600, -330))}   # 담요: 윗면·바닥 변 평균 기울기 0.55 → 0.5
ONLY = sys.argv[1:]


def halves(rgb):
    """한 장에 둘 — 가운데 근처에서 그림이 하나도 없는 세로줄로 나눔"""
    ink = (rgb.astype(np.int16).min(2) < 230).sum(0)
    w = rgb.shape[1]; lo, hi = int(w * 0.35), int(w * 0.65)
    xs = [x for x in range(lo, hi) if ink[x] == 0]
    x = xs[len(xs) // 2] if xs else w // 2
    return rgb[:, :x], rgb[:, x:]


def wall_shear(im, side):
    """정면 그림을 벽 기울기로 — 왼쪽 벽은 오른쪽으로 갈수록 위로(y' = y − x/2)"""
    k = -0.5 if side == 'L' else 0.5
    ex = int(np.ceil(abs(k) * im.width))
    return im.transform((im.width, im.height + ex), Image.AFFINE, (1, 0, 0, -k, 1, -(ex if k < 0 else 0)), Image.BICUBIC)


# 바깥과 이어진 밝은 회백색(켠 그림 빛 번짐·바닥 그림자·전구 사이 흰 칸)을 흰 바탕 빼기로 옅게 — 안쪽 책장·천 같은 흰 면은 그대로
SOFTEN = {'cozy_garland', 'cozy_garland_on', 'cozy_lantern_on', 'cozy_tree_on', 'cozy_tent_on', 'cozy_bookshelf', 'cozy_fireplace_on'}
def floor_fix(im, a, b):
    A = np.array([[a[0], b[0]], [a[1], b[1]]], float)
    B = np.array([[a[0], b[0]], [a[0] / 2, -b[0] / 2]], float)
    M = B @ np.linalg.inv(A)                     # 그림 → 2:1
    w, h = im.size
    cs = M @ np.array([[0, w, 0, w], [0, 0, h, h]], float)
    x0, y0 = cs.min(1); W, H = np.ceil(cs.max(1) - cs.min(1)).astype(int)
    Mi = np.linalg.inv(M)                        # 결과 점 → 그림 점
    t = Mi @ np.array([x0, y0])
    out = im.transform((W, H), Image.AFFINE, (Mi[0, 0], Mi[0, 1], t[0], Mi[1, 0], Mi[1, 1], t[1]), Image.BICUBIC)
    return out.crop(out.getbbox())


def soften(im):
    from scipy import ndimage as ndi
    a = np.array(im.convert('RGBA')).astype(np.float32); f = a[..., :3]; al = a[..., 3] / 255
    mn = f.min(2); sat = f.max(2) - mn
    bright = (mn > 196) & (sat < 60) & (al > 0)
    lab, n = ndi.label(bright)
    out = ndi.binary_dilation(al < 0.5, iterations=2)
    touch = set(np.unique(lab[out & bright]).tolist()) - {0}
    m = np.isin(lab, list(touch))
    k = np.clip((250 - mn) / 54, 0, 1)
    kk = np.where(m, k, 1)
    rgb = np.where(m[..., None], np.clip((f - 255 * (1 - kk[..., None])) / np.maximum(kk[..., None], 1e-3), 0, 255), f)
    a[..., :3] = rgb; a[..., 3] = al * kk * 255
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')


# 바닥 그림자 판(옅은 회갈색, 바깥과 이어진 것)을 통째로 지움 — 방이 그림자를 따로 그림(12/21 책장 밑 회색 판)
SHADOW_OFF = {'cozy_bookshelf'}
def shadow_off(im):
    from scipy import ndimage as ndi
    a = np.array(im.convert('RGBA')); f = a[..., :3].astype(np.int16)
    mn = f.min(2); sat = f.max(2) - mn
    gray = (mn > 165) & (sat < 45) & (a[..., 3] > 0)
    lab, n = ndi.label(gray)
    out = ndi.binary_dilation(a[..., 3] < 128, iterations=2)
    m = np.isin(lab, list(set(np.unique(lab[out & gray]).tolist()) - {0}))
    m = ndi.binary_dilation(m, iterations=1) & (mn > 140)    # 가장자리 한 줄까지
    a[..., 3] = np.where(m, 0, a[..., 3])
    out = Image.fromarray(a, 'RGBA')
    return out.crop(out.getbbox())


def save(im, name, pw):
    if name in SHADOW_OFF: im = shadow_off(im)
    if name in SOFTEN: im = soften(im)
    im.save(os.path.join(NEW, name + '.webp'), quality=90, method=6)
    p = im.resize((pw, max(1, round(im.height * pw / im.width))), Image.LANCZOS)
    p.save(os.path.join(NEW, name + '_pic.png'))
    p.save(os.path.join(ROOT, 'icons', 'azit-room', name + '.png'))
    im.save(os.path.join(ROOT, 'icons', 'azit-hd', name + '.webp'), quality=90, method=6)
    print(name, im.size, '→ 점 그림', p.size)


for fn, name, bg, pair, pw in JOBS:
    if ONLY and name not in ONLY: continue
    rgb = np.asarray(Image.open(os.path.join(SRC, fn + '.webp')).convert('RGB'))
    if not pair:
        im = sc.clean(sc.cut(rgb, bg), name, NEW)
        if name in WALL_L: im = wall_shear(im, 'L')
        if name in FLOOR_FIX: im = floor_fix(im, *FLOOR_FIX[name])
        save(im, name, pw); continue
    a, b = halves(rgb)
    off = sc.clean(sc.cut(a, bg), name, NEW)
    on = sc.clean(sc.cut(b, bg), name + '_on', NEW)
    dx, dy = shift(off, on)      # 켠 그림을 이만큼 옮기면 끈 그림과 가장 많이 겹침
    x0, y0 = min(0, dx), min(0, dy)
    W = max(off.width, on.width + dx) - x0; H = max(off.height, on.height + dy) - y0
    c1 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c1.paste(off, (-x0, -y0))
    c2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c2.paste(on, (dx - x0, dy - y0))
    if name in MASK_OFF:   # 켠 그림의 빛 번짐·흰 칸을 끈 그림 모양으로 잘라 냄(빛은 앱이 그림)
        from scipy import ndimage as ndi
        m = ndi.binary_dilation(np.asarray(c1.split()[3]) > 40, iterations=2)
        arr = np.array(c2); arr[..., 3] = np.where(m, arr[..., 3], 0); c2 = Image.fromarray(arr, 'RGBA')
    save(c1, name, pw); save(c2, name + '_on', pw)
