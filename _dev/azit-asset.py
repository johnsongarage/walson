# [아지트] 새 소품 한 번에 넣기 — 받은 그림 한 장 → 왈슨 도트(방 한 점 = 원본 4.5픽셀) 점 그림 + 고해상도판
# (2026-12-01 가르시아 "다음 에셋 만들 때 이 느낌을 낼 수 있게 통일 · 유연하게 대응할 수 있도록").
#
# 무엇을 받아도(도트·매끈한 그림, 흰·초록·회색 바탕, 투명 PNG) 같은 길로:
#   1) 바탕 빼기 — 투명이면 그대로, 아니면 네 귀퉁이 색과 비슷하고 가장자리에서 이어진 곳만(물건 안의 같은 색은 남김)
#   2) 떨어진 잡티 떼기 · 물건 칸으로 자르기
#   3) (바닥 소품 --kind floor) 위 테두리 기울기를 재서 방 바닥 줄(왼 0.4325 · 오른 0.398)로 편다 — 그림 AI가 각도를 조금씩 다르게 그려도
#   4) 가로 --width 점으로 왈슨 도트 한 가지 규칙(_dev/azit-pixelize.py pixel_small — 또렷하게 · 색 48개 · 한 점 진한 테두리)
#   5) 점 그림 icons/azit-room/이름.png · 고해상도판 icons/azit-hd/이름.webp(점 그림을 점째 4.5배 — 둘이 늘 같은 그림) · 받은 원본은 sian-ref/azit-asset/
# 매끈하게 남겨야 하는 그림(드문 경우)은 --smooth: 4)를 건너뛰고 곱게 줄인다.
#
# 쓰는 법: python3 _dev/azit-asset.py 받은그림 이름 --width 40 [--kind floor|wall|item] [--holes] [--smooth] [--preview]
#   --kind  floor = 바닥에 놓는 것(기울기 맞춤) · wall = 벽에 거는 것(정면 그대로 — 벽 기울기는 앱이 민다) · item = 작은 소품(그대로, 기본)
#   --holes 틀 안에 갇힌 흰 칸(사다리 칸 사이·손잡이 구멍)도 뚫기
#   --preview 앱 파일은 건드리지 않고 미리보기만(scratch: sian-ref/azit-asset/preview_이름.png)
# 끝나면 앱에 넣을 줄(azit.html HD_NAMES · azit-room.js 소품 줄)을 찍어 준다. 크기 고르기는 asset-style-sian.html 표를 본다.
import os, sys, shutil, argparse, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(here, '..')
S = 4.5; SL, SR = 0.4325, 0.398


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(here, file))
    m = importlib.util.module_from_spec(spec); keep = sys.argv; sys.argv = [sys.argv[0]]
    spec.loader.exec_module(m); sys.argv = keep
    return m


px = load('px', 'azit-pixelize.py')


def cut_bg(im):
    """→ RGBA. 투명 그림은 그대로, 아니면 귀퉁이 색과 비슷하고 가장자리에서 이어진 바탕만 뺀다"""
    if im.mode in ('RGBA', 'LA') or 'transparency' in im.info:
        a = np.asarray(im.convert('RGBA'))
        if (a[..., 3] < 250).mean() > 0.02: return a.copy()
    rgb = np.asarray(im.convert('RGB')).astype(int); h, w = rgb.shape[:2]
    corners = np.array([rgb[2, 2], rgb[2, w - 3], rgb[h - 3, 2], rgb[h - 3, w - 3]])
    bg = np.median(corners, 0)
    near = np.abs(rgb - bg).sum(-1) < 60
    # 흐린 바닥 그림자(밝고 채도 낮음)도 바탕 쪽으로 — 흰 바탕일 때만
    if bg.min() > 200:
        f = rgb / 255.0; near |= ((f.max(-1) - f.min(-1)) < 0.10) & (f.max(-1) > 0.80)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(edge))
    bgm = ndimage.binary_dilation(bgm, iterations=1) & near   # 가장자리 한 줄 번짐
    a = np.where(bgm, 0, 255).astype(np.uint8)
    return np.dstack([rgb.astype(np.uint8), a])


def open_holes(full):
    rgb = full[..., :3].astype(int); a = full[..., 3] > 0
    white = a & (rgb.min(-1) > 222) & (rgb.max(-1) - rgb.min(-1) < 18)
    lab, n = ndimage.label(white); out = full.copy()
    for k in range(1, n + 1):
        part = lab == k
        if part.sum() > 200: out[ndimage.binary_dilation(part, iterations=2) & (rgb.min(-1) > 200)] = 0
    return out


def keep_main(full, frac=0.02):
    lab, n = ndimage.label(full[..., 3] > 0)
    if n < 2: return full
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); big = sizes.max(); out = full.copy()
    for i, s in enumerate(sizes, 1):
        if s < big * frac: out[lab == i] = 0
    return out


def crop(full):
    ys, xs = np.nonzero(full[..., 3] > 0)
    return full[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def slopes(a):
    H, W = a.shape
    top = np.array([np.nonzero(a[:, x])[0].min() if a[:, x].any() else H for x in range(W)])
    xt = int(np.argmin(top)); m = max(10, W // 30)
    if xt - m <= m + 2 or W - m <= xt + m + 2: return None
    L = -np.polyfit(np.arange(m, xt - m), top[m:xt - m], 1)[0]
    R = np.polyfit(np.arange(xt + m, W - m), top[xt + m:W - m], 1)[0]
    return L, R


def floor_fit(full):
    """위 테두리 두 줄을 방 바닥 줄 기울기로 펴는 아핀 — 기울기를 못 재거나 너무 다르면 그대로"""
    s = slopes(full[..., 3] > 128)
    if not s or not (0.2 < s[0] < 0.75 and 0.2 < s[1] < 0.75):
        print('  기울기를 못 재서 그대로 둠'); return full
    L, R = s
    M = np.column_stack([[-1.0, SL], [1.0, SR]]) @ np.linalg.inv(np.column_stack([[-1.0, L], [1.0, R]]))
    src = Image.fromarray(full); w, h = src.size
    c = np.array([[0, 0], [w, 0], [0, h], [w, h]], float) @ M.T; mn = c.min(0); W, H = (c.max(0) - mn).astype(int) + 2
    Mi = np.linalg.inv(M); off = -Mi @ mn
    out = src.transform((W, H), Image.AFFINE, (Mi[0, 0], Mi[0, 1], off[0], Mi[1, 0], Mi[1, 1], off[1]), Image.BICUBIC)
    print(f'  기울기 {L:.3f}/{R:.3f} → 방 {SL}/{SR}')
    return crop(np.asarray(out).copy())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('name'); ap.add_argument('--width', type=int, required=True)
    ap.add_argument('--kind', default='item', choices=['floor', 'wall', 'item'])
    ap.add_argument('--holes', action='store_true'); ap.add_argument('--smooth', action='store_true'); ap.add_argument('--preview', action='store_true')
    o = ap.parse_args()
    keep_dir = os.path.join(ROOT, 'sian-ref', 'azit-asset'); os.makedirs(keep_dir, exist_ok=True)
    im = Image.open(o.src)
    full = cut_bg(im)
    if o.holes: full = open_holes(full)
    full = crop(keep_main(full))
    if o.kind == 'floor': full = floor_fit(full)
    w = o.width; h = max(1, round(full.shape[0] * w / full.shape[1]))
    if o.smooth:
        dot = Image.fromarray(full).convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
        hd = Image.fromarray(full).convert('RGBa').resize((round(w * S), round(h * S)), Image.LANCZOS).convert('RGBA')
        a = np.asarray(dot).copy(); a[..., 3] = np.where(a[..., 3] >= 128, 255, 0); dot = Image.fromarray(a)
    else:
        dot = px.pixel_small(Image.fromarray(full), w, h)
        hd = dot.resize((round(w * S), round(h * S)), Image.NEAREST)
    if o.preview:
        p = os.path.join(keep_dir, 'preview_' + o.name + '.png'); hd.save(p); print('미리보기', p, f'({w}×{h}점)'); return
    ext = os.path.splitext(o.src)[1].lower() or '.png'
    shutil.copy(o.src, os.path.join(keep_dir, o.name + ext))
    dot.save(os.path.join(ROOT, 'icons', 'azit-room', o.name + '.png'), optimize=True)
    hd.save(os.path.join(ROOT, 'icons', 'azit-hd', o.name + '.webp'), lossless=True, method=6)
    print(f'{o.name}: 점 그림 {w}×{h}점 · 고해상도 {hd.width}×{hd.height} · 원본 보관 sian-ref/azit-asset/')
    print('앱에 넣을 줄:')
    print(f"  azit.html HD_NAMES 에  '{o.name}',")
    if not o.smooth: print(f"  azit.html GRID_V 에  '{o.name}',   // 점 격자 그림 — 휴대폰에서 점째 또렷하게")
    print(f"  azit-room.js 소품 목록에  {{ id: '{o.name}', spr: '{o.name}', i: 0, j: 0, name: '이름', need: {{ walks: 0 }} }},   // 자리·조건은 고쳐서")


if __name__ == '__main__':
    main()
