# 기본 밥그릇(feeder_wood_2bowl) 기울기 맞추기 — 12/05 가르시아 "처음에 나오는 강아지 밥그릇 각도가 틀어져 있어"
# 받은 그림은 등판 윗선이 왼쪽 벽 판벽 선(기울기 0.43)보다 눕혀져 있어(0.18쯤) 벽에서 비틀려 보였다.
# 오른쪽이 올라가게 세로로 K만큼 기울인다(왼쪽 끝이 그림 너비 × K만큼 내려감 — 바닥에 닿는 아래 끝은 그림 아래 그대로).
# 원본은 sian-ref/azit-hd/feeder-orig(고해상도 hd.webp · 점 그림 dot.png · 물들일 자리 지도 dye.png) — 다시 돌려도 같은 결과.
# 그림을 바꾸면 azit.html picV·hdV의 feeder_wood_2bowl 번호와 DYE_MASK_V를 올린다.
import math, os
from PIL import Image

K = 0.18
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'sian-ref/azit-hd/feeder-orig')


DOT_ADD = math.ceil(K * (40 - 1))   # 점 그림(40점 폭)이 늘어나는 높이 — 고해상도판은 그 4.5배로 맞춰 두 그림 비율을 같게


def tilt(src, dst, resample, **save):
    im = Image.open(src).convert('RGBA')
    w, h = im.size
    add = DOT_ADD if w == 40 else round(DOT_ADD * 4.5)
    out = im.transform((w, h + add), Image.AFFINE, (1, 0, 0, K, 1, -add), resample=resample)
    out.save(dst, **save)
    print(dst, im.size, '→', out.size)


tilt(os.path.join(SRC, 'hd.webp'), os.path.join(ROOT, 'icons/azit-hd/feeder_wood_2bowl.webp'), Image.BICUBIC, quality=92, method=6)
tilt(os.path.join(SRC, 'dot.png'), os.path.join(ROOT, 'icons/azit-room/feeder_wood_2bowl.png'), Image.NEAREST)
tilt(os.path.join(SRC, 'dye.png'), os.path.join(ROOT, 'icons/azit-hd/dye/feeder_wood_2bowl.png'), Image.NEAREST)
