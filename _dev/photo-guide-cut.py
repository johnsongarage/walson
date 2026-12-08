# 사진 찍는 법 그림 여덟 장 → icons/photo-guide/<이름>.webp (600×800, 3:4)
# 사용: python3 _dev/photo-guide-cut.py   (원본 sian-ref/photo-guide/src/<이름>.webp)
# - 오른쪽 아래 ✦ 표시 지우기(둘레 중앙값으로 메움)
# - big: 더 꽉 차게 잘라 '화면 가득' 칸이 '눈높이' 칸과 달라 보이게
# - dark: 받은 밤 그림이 너무 또렷해서 어둡게 + 옆 잔상 + 번짐 + 잡티(12/08 — 그림 AI는 흔들림을 매번 다르게 그려서 여기서)
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

SRC, OUT = 'sian-ref/photo-guide/src/', 'icons/photo-guide/'
NAMES = ['big', 'eye', 'whole', 'light', 'small', 'two', 'dark', 'back']
# ✦ 자리(원본 비율 x0, y0, x1, y1)
MARK = {'dark': (.77, .77, .9, .9)}
MARK_DEF = (.76, .82, .9, .94)
CROP = {'big': (130, 140, 790, 1020), 'dark': (128, 0, 896, 1024)}

def drop_mark(a, box):
    H, W, _ = a.shape
    x0, y0, x1, y1 = int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)
    sub = a[y0:y1, x0:x1].astype(float)
    med = np.stack([ndi.median_filter(sub[..., c], size=95) for c in range(3)], -1)
    diff = (sub - med).sum(-1)                     # ✦는 둘레보다 밝다
    lab, n = ndi.label(diff > 12)
    if not n: return a
    # ✦ = 자리 가운데에 가장 가까운 덩어리 하나만(바닥 빛 자리·무늬는 건드리지 않게)
    cy, cx = (y1 - y0) / 2, (x1 - x0) / 2
    best, bd = 0, 1e9
    for i, c in enumerate(ndi.center_of_mass(diff > 12, lab, range(1, n + 1))):
        area = (lab == i + 1).sum()
        if area < 40 or area > 6000: continue
        d = (c[0] - cy) ** 2 + (c[1] - cx) ** 2
        if d < bd: best, bd = i + 1, d
    if not best: return a
    m = ndi.binary_dilation(lab == best, iterations=8)
    # 둘레에서 안으로 한 겹씩 메운 뒤 고르게(매끈한 바탕용)
    known = ~m
    while not known.all():
        w = known.astype(float); den = ndi.uniform_filter(w, 3)
        new = ~known & (den > .01)
        for c in range(3):
            sub[..., c][new] = (ndi.uniform_filter(sub[..., c] * w, 3) / np.maximum(den, 1e-6))[new]
        known |= new
    for _ in range(60):
        for c in range(3):
            sub[..., c][m] = ndi.uniform_filter(sub[..., c], 5)[m]
    a[y0:y1, x0:x1] = sub.clip(0, 255).astype(np.uint8)
    return a

def darken(im):
    a = np.asarray(im).astype(float)
    g = a.mean(-1, keepdims=True)
    a = (a * .55 + g * .45) * .42 + np.array([4, 6, 16])          # 어둡고 푸르게, 색 빠짐
    ghost = np.roll(a, 34, axis=1) * .9
    a = a * .62 + ghost * .38                                      # 옆으로 겹친 잔상
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
    a = np.asarray(im).astype(float) + np.random.default_rng(7).normal(0, 7, a.shape)   # 어두운 사진 잡티
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

for n in NAMES:
    im = Image.open(SRC + n + '.webp').convert('RGB')
    a = drop_mark(np.asarray(im).copy(), MARK.get(n, MARK_DEF))
    im = Image.fromarray(a)
    W, H = im.size
    box = CROP.get(n)
    if not box:   # 3:4 가운데
        h = min(H, W * 4 // 3); w = h * 3 // 4
        box = ((W - w) // 2, (H - h) // 2, (W - w) // 2 + w, (H - h) // 2 + h)
    im = im.crop(box).resize((600, 800), Image.LANCZOS)
    if n == 'dark': im = darken(im)
    im.save(OUT + n + '.webp', quality=82, method=6)
    print(n, box)
