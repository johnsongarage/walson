# 12/10 가르시아 "아직 흰색이 남아있는 에셋들이 있다 제거해줘" — 받은 그림을 오릴 때 바깥 흰 바탕만 빠지고
# 소품 사이에 갇힌 흰 칸(벤치 다리 무늬·나무 가지 사이·몬스테라 줄기 사이와 잎 틈·액자·족자 걸이 줄 안 삼각형)이 남았던 것을
# 그 그림만 골라 지운다. 다시 오리는 스크립트(park-items.py·house-items.py·softcartoon-frames.py·softcartoon-cut.py)를 돌리면 이것도 다시 돌린다.
#   python3 _dev/soft-holes.py
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# (카툰 그림, 점 그림들, 같이 고칠 예전 방 원본, 바깥과 이어진 흰 틈도 지울지[, 이 높이 비율 위 칸만 — 액자 속 흰 강아지는 남김])
TARGETS = [
    ('icons/soft/new/park_bench.webp', ['icons/soft/new/park_bench_pic.png', 'icons/azit-room/park_bench.png'], 'icons/azit-hd/park_bench.webp', False),
    ('icons/soft/new/park_tree.webp', ['icons/soft/new/park_tree_pic.png', 'icons/azit-room/park_tree.png'], 'icons/azit-hd/park_tree.webp', False),
    ('icons/soft/new/house_plant.webp', ['icons/soft/new/house_plant_pic.png', 'icons/azit-room/house_plant.png'], 'icons/azit-hd/house_plant.webp', True),
    ('icons/soft/2m/plant_pot.webp', [], None, True),
    ('icons/soft/fix2/frame_dog.webp', ['icons/soft/fix2/frame_dog_pic.png'], None, False, 0.25),
    ('icons/soft/fix2/frame_gold.webp', ['icons/soft/fix2/frame_gold_pic.png'], None, False),
    ('icons/soft/fix2/art_munch.webp', ['icons/soft/fix2/art_munch_pic.png'], None, False, 0.25),   # 12/16 명화 소품(_dev/masterpiece-frames.py)
    ('icons/soft/fix2/art_gogh.webp', ['icons/soft/fix2/art_gogh_pic.png'], None, False, 0.25),
    ('icons/soft/fix2/scroll_dogslife.webp', ['icons/soft/fix2/scroll_dogslife_pic.png'], None, False),
    ('icons/soft/fix2/scroll_dogslife_L.webp', ['icons/soft/fix2/scroll_dogslife_L_pic.png'], None, False),
]


def clean(im, edge, top=1.0):
    a = np.array(im.convert('RGBA')).astype(int)
    al, rgb = a[..., 3], a[..., :3]
    lo, hi = rgb.min(-1), rgb.max(-1)
    light = (al > 0) & (lo > 200) & (hi - lo < 34)      # 흰 바탕과 그 둘레 옅은 회색(그림의 크림·노랑은 빠짐)
    pure = (al > 150) & (lo > 232) & (hi - lo < 16)
    out = al < 40
    near_out = ndimage.binary_dilation(out, iterations=2)
    lab, n = ndimage.label(light)
    kill = np.zeros(al.shape, bool)
    for i in range(1, n + 1):
        m = lab == i
        if (m & pure).sum() < 12:
            continue
        if np.where(m)[0].max() > top * al.shape[0]:
            continue
        if not edge and (m & near_out).any():
            continue
        kill |= m
    # 지운 칸 둘레 2점 안의 옅은 점(흰 테)도 지움
    ring = ndimage.binary_dilation(kill, iterations=2) & (al > 0) & (lo > 185) & (hi - lo < 40)
    kill |= ring
    a[..., 3][kill] = 0
    return Image.fromarray(a.astype(np.uint8), 'RGBA'), kill


for t in TARGETS:
    hd, pics, old, edge = t[:4]
    p = os.path.join(ROOT, hd)
    im, k = clean(Image.open(p), edge, t[4] if len(t) > 4 else 1.0)
    im.save(p, quality=90, method=6)
    if old:
        im.save(os.path.join(ROOT, old), quality=90, method=6)
    km = Image.fromarray((k * 255).astype(np.uint8))
    for q in pics:
        qp = os.path.join(ROOT, q)
        pc = Image.open(qp).convert('RGBA')
        # 점 그림은 카툰 그림을 줄인 것 — 지운 자리만 같은 비율로 비움(나머지 점은 그대로)
        small = np.array(km.resize(pc.size, Image.BOX))
        arr = np.array(pc)
        arr[..., 3] = np.where(small > 140, 0, arr[..., 3])
        Image.fromarray(arr, 'RGBA').save(qp)
    print(hd, 'cleared', int(k.sum()))
