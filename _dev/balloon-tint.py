# 풍선 강아지 털 색(12/15 가르시아 "풍선개 털 색 고르기도 넣어줘") — 흰 풍선 그림(dex 앉은 그림 + pose9 아홉 컷)을 색마다 칠해 따로 둠
#   icons/soft/dex/balloon_<색>.webp · icons/soft/balloon_<색>/pose9/<컷>.webp — 색마다 견종 하나처럼(azit-room.js DOGS balloon_<색>)
#   칠하기: 밝기 × 색(몸 밝기 0.92를 그 색 그대로), 아주 밝은 반짝이(0.96 넘음)는 흰빛으로 남기고, 어두운 테두리·눈·코는 거의 그대로
#   회색·은색은 넣지 않음(크롬처럼 보여 유명 작품 느낌 — 12/14 평가)
import os, glob
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLORS = {'pink': '#f4a9c0', 'sky': '#9fcdf0', 'yellow': '#f5d77a', 'mint': '#9edcc4', 'lavender': '#c4b0ec'}
def tint(im, hexc):
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
    rgb, al = a[..., :3], a[..., 3:]
    t = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    L = (rgb * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    sat = rgb.max(-1, keepdims=True) - rgb.min(-1, keepdims=True)
    base = t * np.clip(L / 0.92, 0, 1.0)
    hi = np.clip((L - 0.96) / 0.04, 0, 1) * 0.85
    out = base * (1 - hi) + hi
    keep = np.clip((sat - 0.12) / 0.15, 0, 1) * np.clip((0.6 - L) / 0.3, 0, 1)   # 눈동자·코처럼 진한 색은 원래대로
    out = out * (1 - keep) + rgb * keep
    dark = np.clip((0.35 - L) / 0.2, 0, 1)   # 테두리 — 원래 색 쪽으로
    out = out * (1 - dark) + rgb * dark
    return Image.fromarray((np.dstack([out, al]) * 255).clip(0, 255).astype(np.uint8), 'RGBA')
for name, c in COLORS.items():
    tint(Image.open(os.path.join(ROOT, 'icons/soft/dex/balloon.webp')), c).save(os.path.join(ROOT, 'icons/soft/dex/balloon_' + name + '.webp'), quality=90, method=6)
    od = os.path.join(ROOT, 'icons/soft/balloon_' + name, 'pose9'); os.makedirs(od, exist_ok=True)
    for f in glob.glob(os.path.join(ROOT, 'icons/soft/balloon/pose9/*.webp')):
        tint(Image.open(f), c).save(os.path.join(od, os.path.basename(f)), quality=90, method=6)
    print(name)
