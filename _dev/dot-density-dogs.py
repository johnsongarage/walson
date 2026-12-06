# 도트 해상도 비교 시안 — 강아지만 앱과 같은 길로 그려 화면 배율별로 늘어놓기(2026-12-06)
# 앱(azit.html dogBitmap): 키 = DOG_VIS(44점) × Z(방 한 점의 기기 픽셀). 점 그림이 그보다 작으면 정수 배로 점째 키운 뒤 한 번 곱게 줄이고,
# 크면 곱게 줄인다. 변형: now = icons/dot-dogs/px · px2·px4 = _dev/dot-upscale.py(Scale2x 한·두 번).
# Z: 2 = 방 전체가 한눈에(넓은 방 크기) · 3 = 휴대폰 기본·가로 전체 화면 · 5 = [+] 확대 · 8 = 크게 확대·큰 PC 화면
# 쓰는 법(저장소 맨 위에서): python3 _dev/dot-density-dogs.py
import math, os
from PIL import Image

DOG_VIS = 44
DOGS = ['pom', 'poodle', 'beagle', 'shiba']
SRC = {'now': 'icons/dot-dogs/px', 'px2': 'sian-ref/dot-density/px2', 'px4': 'sian-ref/dot-density/px4'}
OUT = 'sian-ref/dot-density/dogs'
os.makedirs(OUT, exist_ok=True)


def smooth(im, w, h):   # 앱 smallCopy — 반씩 줄여 가다 마지막에 곱게
    while im.width / 2 >= w * 1.5:
        im = im.resize((round(im.width / 2), round(im.height / 2)), Image.BICUBIC)
    return im.resize((w, h), Image.BICUBIC)


def bitmap(im, z):
    hh = round(DOG_VIS * z); wd = round(im.width * hh / im.height)
    if hh >= im.height:
        n = math.ceil(hh / im.height - 1e-6)
        big = im.resize((im.width * n, im.height * n), Image.NEAREST)
        return big if big.size == (wd, hh) else smooth(big, wd, hh)
    return smooth(im, wd, hh)


for v, d in SRC.items():
    for z in [2, 3, 5, 8]:
        tiles = [bitmap(Image.open(os.path.join(d, n + '.png')).convert('RGBA'), z) for n in DOGS]
        gap = 4 * z
        W = sum(t.width for t in tiles) + gap * (len(tiles) + 1); H = max(t.height for t in tiles) + gap * 2
        sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = gap
        for t in tiles:
            sheet.alpha_composite(t, (x, H - gap - t.height)); x += t.width + gap
        sheet.save(f'{OUT}/{v}-z{z}.png', optimize=True)
    print('그림', v)
