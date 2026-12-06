# 도트 해상도 비교 시안 — 매끈한 원본이 있는 소품으로 '점 크기'만 바꿔 보기(2026-12-06)
# 같은 원본(sian-ref/azit-hd/smooth-orig)을 같은 도트 규칙(azit-pixelize.py pixel_small — 색 48개·바깥 테두리 한 점)으로:
#   d1 = 지금 규칙(점 하나 = 방 한 점 = 원본 4.5픽셀) · d2 = 점 2배 촘촘(점 하나 = 방 반 점) · d3 = 점 3배 · smooth = 원본 그대로
# 화면 배율 Z(방 한 점의 기기 픽셀) 3·5로 앱과 같은 길(점째 정수 배 → 한 번 곱게 줄이기)로 그려 한 줄씩.
# 쓰는 법(저장소 맨 위에서): python3 _dev/dot-density-items.py
import importlib.util, math, os
from PIL import Image

spec = importlib.util.spec_from_file_location('pz', '_dev/azit-pixelize.py'); pz = importlib.util.module_from_spec(spec); spec.loader.exec_module(pz)
ITEMS = ['stroller', 'desk_boss', 'coffee_machine', 'telescope', 'lamp_stand', 'toy_chicken']
OUT = 'sian-ref/dot-density/items'; os.makedirs(OUT, exist_ok=True)
HS = 4.5


def smooth(im, w, h):
    while im.width / 2 >= w * 1.5: im = im.resize((round(im.width / 2), round(im.height / 2)), Image.BICUBIC)
    return im.resize((w, h), Image.BICUBIC)


def shown(src, k, z):   # k = 점 촘촘함(방 한 점에 점 k개), 0이면 매끈
    W, H = src.size; tw, th = round(W / HS * z), round(H / HS * z)
    if not k: return smooth(src, tw, th)
    g = pz.pixel_small(src, max(1, round(W / HS * k)), max(1, round(H / HS * k)))
    n = math.ceil(tw / g.width - 1e-6)
    big = g.resize((g.width * n, g.height * n), Image.NEAREST)
    return big if big.size == (tw, th) else smooth(big, tw, th)


for name, k in [('d1', 1), ('d2', 2), ('d3', 3), ('smooth', 0)]:
    for z in [3, 5]:
        tiles = [shown(Image.open(f'sian-ref/azit-hd/smooth-orig/{n}.webp').convert('RGBA'), k, z) for n in ITEMS]
        gap = 4 * z; W = sum(t.width for t in tiles) + gap * (len(tiles) + 1); H = max(t.height for t in tiles) + gap * 2
        sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = gap
        for t in tiles: sheet.alpha_composite(t, (x, H - gap - t.height)); x += t.width + gap
        sheet.save(f'{OUT}/{name}-z{z}.png', optimize=True)
    print('소품', name)
