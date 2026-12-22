# 12/22 네온 입체(가르시아 "네온사인은 입체감을" → "강아지 네온에도") — fun5-cut.py(산책 네온)·neon-cocktail.py(강아지 네온)가 같이 씀.
#   벽 그림자 → 벽에 붙은 받침 판(두께) → 관 그림자 → 켠 것만 둘레 빛 → 관 옆면(판에서 떠 있음) → 둥근 관(왼쪽 위 반사광·오른쪽 아래 그늘)
import os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'icons', 'soft', 'fun5')
SQ = 0.894   # 벽을 따라 잰 길이가 화면 가로에선 2/√5로 줄어 보임(2:1 벽)

def shear(pm, w, h, left):
    a = np.stack([np.asarray(Image.fromarray(pm[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)], -1)
    H = h + int(np.ceil(w * .5)) + 1; o = np.zeros((H, w, 4), np.float32)
    for x in range(w):
        t = .5 * ((w - x - .5) if left else (x + .5)); i = int(t); f = t - i
        o[i:i + h, x] += a[:, x] * (1 - f); o[i + 1:i + 1 + h, x] += a[:, x] * f
    return o
def unpm(p):
    a = p[..., 3:4]; c = p[..., :3] / np.maximum(a, 1e-3)
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8), 'RGBA')
def over(dst, src): return src + dst * (1 - src[..., 3:4])
def mv(p, dx, dy): return ndi.shift(p, (dy, dx, 0), order=1)
def flat(c, a): return np.dstack([np.broadcast_to(np.array(c, np.float32), a.shape + (3,)) * a[..., None], a])

# al = 관 투명도, base = 관 색(명암 없는), solid = 받침 판 자리(참·거짓), lens = 판 위에 얹는 짙은 알(선글라스, 없으면 None)
def build(name, al, base, solid, pw, w=520, sides=(False, True), lens=None):
    d = ndi.distance_transform_edt(al > .5); R = np.maximum(ndi.maximum_filter(d, 61), 1); q = np.clip(d / R, 0, 1)
    hgt = np.sqrt(np.clip(1 - (1 - q) ** 2, 0, 1)) * R   # 둥근 관 높이
    gy, gx = np.gradient(ndi.gaussian_filter(hgt, 2.0)); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); lit = (gx * .55 + gy * .65 + .75) * nz / 1.13; core = q ** 2
    def tube(on):
        if on: c = base * (.74 + .4 * np.clip(lit, 0, 1))[..., None]; c = c + (255 - c) * (.85 * core)[..., None]
        else: c = (base * .28 + np.array([196, 188, 192], np.float32) * .72) * (.5 + .62 * np.clip(lit, 0, 1))[..., None]
        sp = np.clip((lit - .93) / .07, 0, 1) * (d > 2); return np.clip(c + (255 - c) * (sp * .85)[..., None], 0, 255)
    plate = np.clip(ndi.gaussian_filter(solid.astype(np.float32), 6) * 6 - 2.5, 0, 1)
    ys, xs = np.nonzero(plate > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; h = round((y1 - y0) / (x1 - x0) * w / SQ); M = 40
    def layer(c, a, L): return np.pad(shear(np.dstack([c * a[..., None], a]).astype(np.float32)[y0:y1, x0:x1], w, h, L), ((M, M), (M, M), (0, 0)))
    for L in sides:
        s1 = 1 if L else -1                                  # 벽에서 앞으로 = 화면에서 (±2, 1) 쪽
        P = layer(np.zeros_like(base), plate, L)[..., 3]; Z = layer(np.zeros_like(base) + np.array([20, 10, 16], np.float32), lens.astype(np.float32), L) if lens is not None else None
        for on in (True, False):
            T = layer(tube(on), al, L); G = T[..., 3]
            o = flat((70, 44, 34), np.clip(ndi.gaussian_filter(ndi.shift(P, (13, 5)), 6) * .30, 0, 1))
            e = P * 0
            for k in range(7): e = np.maximum(e, ndi.shift(P, (k * .5, s1 * k), order=1))
            o = over(o, flat((176, 158, 176) if on else (186, 172, 170), np.clip(e, 0, 1) * .95))
            F = ndi.shift(P, (3, s1 * 6), order=1); face = flat((74, 48, 84) if on else (112, 94, 112), F)
            rim = np.clip(F - ndi.shift(ndi.minimum_filter(F, 5), (1.5, 1.5)), 0, 1); o = over(o, over(face, flat((214, 190, 216), rim * .55)))
            o = over(o, flat((24, 10, 28), np.clip(ndi.gaussian_filter(ndi.shift(G, (10, s1 * 6 + 5)), 3) * .55, 0, 1) * F))
            if on: o = over(o, np.clip(ndi.gaussian_filter(T, (13, 13, 0)) * 1.5, 0, 255) * np.array([1, 1, 1, .55], np.float32)); o[..., 3] = np.clip(o[..., 3], 0, 1)
            if Z is not None: o = over(o, mv(Z, s1 * 11, 5.5) * .96)
            side = T.copy(); side[..., :3] *= np.array([.74, .48, .6], np.float32)
            for k in range(6, 13): o = over(o, mv(side, s1 * k, k * .5))
            o = over(o, mv(T, s1 * 13, 6.5)); im = unpm(o); m = 14; im = im.crop((m, m, im.width - m, im.height - m))
            im.save(os.path.join(OUT, name + ('' if on else '_off') + ('_L' if L else '') + '.webp'), 'WEBP', quality=90)
    print(name, im.size, 'PIC_WH', [pw, round(im.height * pw / im.width)])
