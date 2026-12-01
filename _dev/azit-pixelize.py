# 매끈한 소품을 방과 같은 도트로(2026-12-01 가르시아 "1번이야" — 도트로 통일: 방은 도트 그대로, 매끈한 소품만 방 점 크기에 맞춰 도트로).
# 방 한 점 = 원본 4.5픽셀이라, 원본을 점 격자(가로 w/4.5)로 줄여 색을 추리고(팔레트), 바깥 둘레에 진한 테두리 한 점을 둘러
# 다시 원본 크기로 점째(NEAREST) 키운다. 원본은 sian-ref/azit-hd/smooth-orig/에 남긴다(되돌리기용).
# 쓰는 법: python3 _dev/azit-pixelize.py 이름... [--out 폴더]  (기본: icons/azit-hd/ 덮어쓰기 전 원본 보관)
import sys, os, shutil
import numpy as np
from PIL import Image, ImageFilter
HS = 4.5
args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = 'icons/azit-hd'
if '--out' in sys.argv: out = sys.argv[sys.argv.index('--out') + 1]; args = [a for a in args if a != out]
os.makedirs('sian-ref/azit-hd/smooth-orig', exist_ok=True); os.makedirs(out, exist_ok=True)

def pixelize(im, colors=48):
    im = im.convert('RGBA'); W, H = im.size
    im = im.filter(ImageFilter.UnsharpMask(radius=3, percent=180, threshold=2))   # 줄이기 전에 또렷하게 — 손잡이·눈금 같은 잔 데가 덜 뭉개짐
    w, h = max(1, round(W / HS)), max(1, round(H / HS))
    a = np.asarray(im).astype(np.float32)
    # 알파를 곱해 줄여야 둘레가 검게 번지지 않는다
    pre = a.copy(); pre[..., :3] *= a[..., 3:4] / 255
    small = np.asarray(Image.fromarray(pre.astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)).astype(np.float32)
    al = small[..., 3]; rgb = np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0)
    solid = al > 110
    # 색 추리기(투명 아닌 점만)
    px = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB')
    q = px.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    rgb = np.asarray(q).astype(np.float32)
    # 바깥 둘레 한 점 = 안쪽 이웃 색을 아주 진하게(도트 소품들처럼 검정에 가까운 갈색)
    pad = np.pad(solid, 1)
    nb = pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]
    inner_edge = solid & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    res = np.zeros((h, w, 4), np.uint8)
    res[..., :3] = rgb.astype(np.uint8); res[..., 3] = np.where(solid, 255, 0)
    dark = (rgb * 0.28 + np.array([18, 10, 8])).clip(0, 255).astype(np.uint8)
    res[inner_edge, :3] = dark[inner_edge]
    big = Image.fromarray(res, 'RGBA').resize((W, H), Image.NEAREST)
    return big

for n in args:
    src = os.path.join('icons/azit-hd', n + '.webp')
    keep = os.path.join('sian-ref/azit-hd/smooth-orig', n + '.webp')
    if not os.path.exists(keep): shutil.copy(src, keep)
    pixelize(Image.open(keep)).save(os.path.join(out, n + '.webp'), lossless=True, method=6)
    print('도트로', n)
