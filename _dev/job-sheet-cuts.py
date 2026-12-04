# 직업 판 3×3(sian-ref/job/job_직업_견종.webp, 초록 바탕) → 옷 입은 견종 아홉 컷 점 그림 (2026-12-04 가르시아 "3x3 반영 가능한 견종 반영" → "9컷 다")
#
# 칸 이름은 dog-sheet.js 'job'과 같다: o_sit o_walk o_happy / w1 w2 w3 / r_proud r_oops r_tired
# 칸마다 바탕(가장자리 초록)을 지우고 가장 큰 덩어리(강아지)만 남겨 원래 점 격자로 되돌린다(dot-dog-native.py to_native).
# 같은 판 안에선 점 크기가 같으니 칸끼리 크기가 맞는다 — 앱은 앉은 컷(icons/dot-dogs/px/<id>.png) 높이에 맞춰 키운다.
#   python3 _dev/job-sheet-cuts.py   → icons/dot-dogs/job/<id>/<칸>.png (아지트 azit.html JOB_CUTS)
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location('nat', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dot-dog-native.py'))
nat = importlib.util.module_from_spec(spec); spec.loader.exec_module(nat)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEETS = {'pom_boss': 'boss_pom', 'maltipoo_boss': 'boss_maltipoo', 'bordercollie_chef': 'chef_bordercollie', 'dachs_chef': 'chef_dachs',
          'beagle_house': 'housewife_beagle', 'bichon_house': 'housewife_bichon', 'frenchie_rider': 'rider_frenchie'}
NAMES = ['o_sit', 'o_walk', 'o_happy', 'w1', 'w2', 'w3', 'r_proud', 'r_oops', 'r_tired']


def cutout(rgb):
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bgc = np.median(border, 0)
    d = np.sqrt(((rgb - bgc) ** 2).sum(2))
    lab, k = ndi.label(d < 60)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fl, fk = ndi.label(~bg, structure=np.ones((3, 3)))
    sizes = ndi.sum(np.ones_like(fl), fl, np.arange(1, fk + 1))
    big = int(np.argmax(sizes)) + 1
    # 강아지에 붙은 소품(서류·도장 등)은 덩어리가 이어져 남는다. 떨어진 조각 중 큰 것(강아지의 25% 넘음)도 남김
    keep = [i + 1 for i, v in enumerate(sizes) if i + 1 == big or v > sizes[big - 1] * 0.25]
    dog = np.isin(fl, keep)
    tight = (d < 40) & dog   # 다리 사이 갇힌 초록
    tl, tk = ndi.label(tight)
    if tk:
        ts = ndi.sum(np.ones_like(tl), tl, np.arange(1, tk + 1))
        dog &= ~np.isin(tl, [i + 1 for i, v in enumerate(ts) if v > 60])
    holes = ndi.binary_fill_holes(dog) & ~dog
    hl, hk = ndi.label(holes)
    if hk:
        hs = ndi.sum(np.ones_like(hl), hl, np.arange(1, hk + 1))
        dog |= np.isin(hl, [i + 1 for i, v in enumerate(hs) if v <= 60]) & (d >= 40)
    a = np.where(dog, 255, 0).astype(np.uint8)
    return np.dstack([rgb.astype(np.uint8), a])


for did, sh in SHEETS.items():
    rgb = np.asarray(Image.open(os.path.join(ROOT, 'sian-ref', 'job', 'job_' + sh + '.webp')).convert('RGB')).astype(np.int16)
    H, W = rgb.shape[:2]
    out = os.path.join(ROOT, 'icons', 'dot-dogs', 'job', did); os.makedirs(out, exist_ok=True)
    real = {}
    for k, name in enumerate(NAMES):
        r, c = divmod(k, 3)
        cell = rgb[r * H // 3 + 6:(r + 1) * H // 3 - 6, c * W // 3 + 6:(c + 1) * W // 3 - 6]
        a = cutout(cell)
        n, pitch = nat.to_native(a)
        # 가장자리에 남은 초록 바탕 점(형광 초록 — 대파 잎 같은 연두는 빨강이 높아 남음)은 투명으로, 두 번
        for _ in range(2):
            al = n[..., 3] > 0
            edge = al & ~ndi.binary_erosion(al)
            r_, g_, b_ = n[..., 0].astype(int), n[..., 1].astype(int), n[..., 2].astype(int)
            neon = (g_ > 170) & (r_ < 130) & (b_ < 130) & (g_ - np.maximum(r_, b_) > 70)
            n[edge & neon, 3] = 0
        ys, xs = np.where(n[..., 3] > 0); n = n[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        Image.fromarray(n, 'RGBA').save(os.path.join(out, name + '.png'), optimize=True)
        print(did, name, n.shape[1], 'x', n.shape[0], round(pitch, 2))
        real[name] = n.shape[0] * pitch   # 판 위 실제 높이(점 수 × 점 간격 — 컷마다 점 간격이 조금씩 달라서)
    print('  JOB_CUTS', did, {k: round(v / real['o_sit'], 3) for k, v in real.items() if k != 'o_sit'})
