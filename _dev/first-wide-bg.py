# 첫 화면 PC용 넓은 산책길 — 세로 그림(bg_*.webp 1125×2000)을 길 끝(소실점)을 중심으로 키운 것을 뒤에 이어 붙임.
# 소실점으로 모이는 선(길·화단·건물 지붕)은 키워도 같은 선 위에 있어 자연스럽게 이어진다. → icons/first-star/wide_<때>.webp
import sys, json, numpy as np
from PIL import Image, ImageFilter
VX, VY, W, H = 640, 1262, 4400, 2000
CX = (W - 1125) // 2
def smooth(a): a = np.clip(a, 0, 1); return a * a * (3 - 2 * a)
D = json.load(open('icons/walk-scene/v1/lay.json')); P = 'icons/walk-scene/v1/%s_%s.webp'
def scene(t):   # 하늘을 뺀 풍경(건물·나무·화단·바닥)만 투명 바탕으로
    a = np.zeros((2000, 1125)); a[1300:] = 1
    a[1262:1300] = np.linspace(0, 1, 38)[:, None]
    for k in ('bld', 'tree', 'fg'):
        b = D[k]; q = np.asarray(Image.open(P % (k, t)).convert('RGBA').resize((b[2] - b[0], b[3] - b[1])))[..., 3] / 255.
        a[b[1]:b[3], b[0]:b[2]] = np.maximum(a[b[1]:b[3], b[0]:b[2]], q)
    im = Image.open(P % ('bg', t)).convert('RGBA'); im.putalpha(Image.fromarray((a * 255).astype(np.uint8))); return im
def ring(im, s, blur):
    n = im.resize((round(1125 * s), round(2000 * s)), Image.LANCZOS)
    o = Image.new('RGBA', (W, H)); o.paste(n, (round(CX + VX - VX * s), round(VY - VY * s)))
    if blur: o = o.filter(ImageFilter.GaussianBlur(blur))
    o = np.asarray(o).astype(float); return o[..., :3], o[..., 3:] / 255
def run(t):
    sk = np.asarray(Image.open(P % ('sky', t)).convert('RGB')).astype(float); x = np.arange(W)
    row = np.median(sk, axis=1); row[1150:] = row[1150]
    row = np.stack([np.convolve(np.pad(row[:, c], 20, 'edge'), np.ones(41) / 41, 'valid') for c in range(3)], -1)
    out = np.repeat(row[:, None], W, 1)
    q = np.zeros_like(out); q[:, CX:CX + 1125] = sk; m = smooth(np.minimum(x - CX, CX + 1125 - x) / 260.)[None, :, None] * smooth((1190 - np.arange(H)) / 120.)[:, None, None]
    out = out * (1 - m) + q * m   # 가운데는 원래 하늘(구름), 양옆은 같은 높이의 하늘색
    im = scene(t)
    for s, b, f in ((6.6, 5, 0), (3.55, 2.5, 150), (1.9, 1, 120), (1, 0, 80)):
        c, a = ring(im, s, b); l, r = CX + VX - VX * s, CX + VX + (1125 - VX) * s
        m = smooth(np.minimum(x - l - 4, r - 4 - x) / f)[None, :, None] if f else 1
        a = np.clip((a - .4) / .6, 0, 1)   # 가장자리에 묻은 원래 하늘빛을 깎음
        z = np.repeat(row[:, None], W, 1)   # 이 고리만의 한 장(하늘 + 풍경)을 만들고 가장자리에서 바깥 고리와 겹쳐 넘김
        if s == 1:
            k = np.zeros_like(out); k[:, CX:CX + 1125] = sk; e = smooth(np.minimum(x - CX, CX + 1125 - x) / 260.)[None, :, None] * (np.arange(H) < 1190)[:, None, None]
            z = z * (1 - e) + k * e
        out = out * (1 - m) + (z * (1 - a) + c * a) * m
    m = smooth((np.arange(H) - 40) / 260.)[:, None, None]; out = row[0] * (1 - m) + out * m   # 맨 위는 고른 하늘
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((2640, 1200), Image.LANCZOS).save('icons/first-star/wide_%s.webp' % t, quality=82, method=6)
for t in sys.argv[1:] or ('day', 'dusk', 'night'): run(t)
