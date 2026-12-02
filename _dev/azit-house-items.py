# [아지트] 개주부 소품 — 빨래 바구니 · 청소기(+켠 그림) (2026-12-02 가르시아 "개주부부터" → job-props-sian.html 프롬프트로 받은 세 장)
#
# 받은 원본은 sian-ref/azit-asset/ (laundry_basket · vacuum · vacuum_on). 도트 규칙은 _dev/azit-asset.py와 같은 한 길(pixel_small)이고
# 다른 점은 둘:
#   1) 청소기 두 장은 같은 칸으로 같이 자른다 — 켠 그림엔 떨림 선·먼지 구름이 둘레에 더 있어서 따로 자르면 크기가 달라진다.
#      두 장을 겹친 칸(합집합)으로 자르고, 끈 그림 키가 56점이 되는 같은 비율로 줄인다.
#      AI가 "Same image exactly"로 그려 두 장 자리가 같다고 본다(받은 원본 2000×2000 같은 자리).
#   2) 빨래 바구니 가리개(laundry_basket_win — 흰 곳 = 바구니 안쪽 입구): 타고 내리는 동안 강아지가 바구니 안으로 들어가 보이게.
#      앉아 있을 땐 RIDES over(턱 선 위만 보임 — 얼굴이 바구니 위로 쏙)라 가리개는 들어가고 나올 때만 쓴다.
# 쓰는 법: python3 _dev/azit-house-items.py 바구니원본 청소기원본 청소기켠원본
import os, sys, shutil, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(here, '..')


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(here, file))
    m = importlib.util.module_from_spec(spec); keep = sys.argv; sys.argv = [sys.argv[0]]
    spec.loader.exec_module(m); sys.argv = keep
    return m


A = load('asset', 'azit-asset.py'); S = A.S
KEEP = os.path.join(ROOT, 'sian-ref', 'azit-asset'); ROOM = os.path.join(ROOT, 'icons', 'azit-room'); HD = os.path.join(ROOT, 'icons', 'azit-hd')


def save(name, dot):
    dot.save(os.path.join(ROOM, name + '.png'), optimize=True)
    dot.resize((round(dot.width * S), round(dot.height * S)), Image.NEAREST).save(os.path.join(HD, name + '.webp'), lossless=True, method=6)
    print(f'  {name}: {dot.width}×{dot.height}점')


def cut_white(im):
    """흰 바탕만 뺀다 — azit-asset cut_bg는 옅은 회색(바닥 그림자)도 빼서 켠 그림의 먼지 구름이 사라졌다"""
    rgb = np.asarray(im.convert('RGB')).astype(int)
    near = (rgb.min(-1) > 236) & (rgb.max(-1) - rgb.min(-1) < 14)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = ndimage.binary_dilation(np.isin(lab, list(edge)), iterations=1) & (rgb.min(-1) > 225)
    return np.dstack([rgb.astype(np.uint8), np.where(bgm, 0, 255).astype(np.uint8)])


def vacuum(off_src, on_src):
    off = A.keep_main(cut_white(Image.open(off_src)))
    on = cut_white(Image.open(on_src))
    on = A.keep_main(on, 0.002)   # 켠 그림 먼지 알갱이·떨림 선은 작아도 남긴다(잡티만 뗌)
    a = (off[..., 3] > 0) | (on[..., 3] > 0)
    ys, xs = np.nonzero(a); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    oys, oxs = np.nonzero(off[..., 3] > 0)
    f = 56 / (oys.max() + 1 - oys.min())   # 끈 그림 키 56점(개모차 55점만큼 — 강아지 옆에서 48점은 작아 보였다 — 24점 가로로 맞추니 손잡이까지 38점이라 작았다, 켠 그림 먼지·떨림이 점으로 안 남음)
    w = round((x1 - x0) * f); h = round((y1 - y0) * f)
    for name, im in (('vacuum', off), ('vacuum_on', on)):
        save(name, A.px.pixel_small(Image.fromarray(im[y0:y1, x0:x1]), w, h))


def basket(src):
    full = A.crop(A.keep_main(A.cut_bg(Image.open(src))))
    full = A.floor_fit(full)
    w = 40; h = max(1, round(full.shape[0] * w / full.shape[1]))   # 40점 — 48점이면 키가 46점으로 강아지(44점)만 해서
    dot = A.px.pixel_small(Image.fromarray(full), w, h)
    save('laundry_basket', dot)
    # 가리개 — 바구니 안쪽 입구: 위 테두리(분홍 천) 안쪽에 둘러싸인 곳. 점 그림에서 바깥 투명과 이어지지 않은 '안쪽'을 찾는다:
    # 분홍 천 테두리를 벽으로 보고, 천보다 위·안쪽에 있는 바닥색(황토)·수건 칸 = 입구
    d = np.asarray(dot).astype(int); a = d[..., 3] > 0
    r, g, b = d[..., 0], d[..., 1], d[..., 2]
    pink = a & (r > 200) & (r - g > 15) & (b > g - 10) & (b - g > -5)   # 분홍 천
    inside = a & ~pink & (np.arange(d.shape[0])[:, None] < d.shape[0] * 0.62)   # 바구니 아랫단(엮은 면)은 빼고 위쪽 안만
    lab, n = ndimage.label(inside)
    # 가장 큰 덩어리 = 안쪽 바닥(황토 + 수건)
    k = 1 + int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))))
    hole = ndimage.binary_fill_holes(lab == k)
    m = np.zeros(hole.shape + (4,), np.uint8); m[..., :3] = 255; m[..., 3] = hole * 255
    Image.fromarray(m).save(os.path.join(ROOM, 'laundry_basket_win.png'), optimize=True)
    ys, xs = np.nonzero(hole)
    print(f'  laundry_basket_win 입구(점): x {xs.min()}~{xs.max()} · y {ys.min()}~{ys.max()}')
    # 앞 테두리 윗선(가운데 기둥) — RIDES rim·chin 고르기용
    col = d.shape[1] // 2; cy = np.nonzero(pink[:, col])[0]
    print(f'  가운데 x {col}: 분홍 천 y {list(cy)}')


def main():
    bsrc, vsrc, vosrc = sys.argv[1:4]
    os.makedirs(KEEP, exist_ok=True)
    for src, name in ((bsrc, 'laundry_basket'), (vsrc, 'vacuum'), (vosrc, 'vacuum_on')):
        shutil.copy(src, os.path.join(KEEP, name + os.path.splitext(src)[1].lower()))
    basket(os.path.join(KEEP, 'laundry_basket' + os.path.splitext(bsrc)[1].lower()))
    vacuum(os.path.join(KEEP, 'vacuum' + os.path.splitext(vsrc)[1].lower()), os.path.join(KEEP, 'vacuum_on' + os.path.splitext(vosrc)[1].lower()))


if __name__ == '__main__':
    main()
