# 12/22 벽 소품 다섯(가르시아가 받은 정면 그림 — 프롬프트 soft-items-plan.html#fun5) → 앱 그림
#   sian-ref/softcartoon/fun5/<이름>.webp(2000점) → 바탕(흰색·네온은 검정)을 빼고
#   · icons/soft/fun5/<이름>.webp(오른쪽 벽용 — 오른쪽으로 2:1 내려감) · <이름>_L.webp(왼쪽 벽용). 뒤집지 않고 따로 밀어 글씨·그림이 바로 읽힘
#   · icons/soft/art/fun_<이름>.webp(크게 보기 카드용 정면 그림, 네온 빼고)
#   우리 개·이름·글씨는 앱이 얹음(azit.html FUN) — 거기 box가 이 스크립트가 찍는 자리(1932점 좌표)와 같아야 함
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'fun5'); OUT = os.path.join(ROOT, 'icons', 'soft', 'fun5'); ART = os.path.join(ROOT, 'icons', 'soft', 'art')
K = 2000 / 1932.0
PW = {'wanted': 36, 'award': 50, 'magazine': 35, 'throne': 40, 'neon_walk': 56}   # 방 점 폭
SQ = 0.894   # 벽을 따라 잰 길이가 화면 가로에선 2/√5로 줄어 보임(2:1 벽)

def cut_white(rgb):
    near = rgb.min(2) > 232
    lab, n = ndi.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = ndi.binary_dilation(np.isin(lab, list(edge)), iterations=3)      # 테두리 흰 번짐까지
    fg = ~bg
    lab, n = ndi.label(fg); sz = ndi.sum(fg, lab, range(1, n + 1))
    return np.clip(ndi.gaussian_filter((lab == 1 + int(np.argmax(sz))).astype(np.float32), 0.8), 0, 1)

def shear(pm, w, h, left):   # 알파 곱한 그림(크기 그대로 정면)을 w×h로 줄이고 2:1로 밈
    ims = [np.asarray(Image.fromarray(pm[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    a = np.stack(ims, -1); H = h + int(np.ceil(w * .5)) + 1; o = np.zeros((H, w, 4), np.float32)
    for x in range(w):
        d = .5 * ((w - x - .5) if left else (x + .5)); i = int(d); f = d - i
        o[i:i + h, x] += a[:, x] * (1 - f); o[i + 1:i + 1 + h, x] += a[:, x] * f
    return o
def unpm(p):
    a = p[..., 3:4]; c = p[..., :3] / np.maximum(a, 1e-3)
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8), 'RGBA')
def save(name, rgb, al, card):
    ys, xs = np.nonzero(al > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    pm = np.dstack([rgb * al[..., None], al]).astype(np.float32)[y0:y1, x0:x1]
    w = 480 if PW[name.replace('_off', '')] <= 40 else 560
    h = round((y1 - y0) / (x1 - x0) * w / SQ); pw = PW[name.replace('_off', '')]
    for suf, L in (('', False), ('_L', True)):
        im = unpm(shear(pm, w, h, L)); im.save(os.path.join(OUT, name + suf + '.webp'), 'WEBP', quality=90)
    print(name, 'box', [round(v / K) for v in (x0, y0, x1, y1)], im.size, 'PIC_WH', [pw, round(im.height * pw / im.width)])
    if card:
        k = 1000 / max(x1 - x0, y1 - y0); sz = (round((x1 - x0) * k), round((y1 - y0) * k))
        unpm(np.stack([np.asarray(Image.fromarray(pm[..., i]).resize(sz, Image.LANCZOS)) for i in range(4)], -1)).save(os.path.join(ART, 'fun_' + name + '.webp'), 'WEBP', quality=90)

for n in ('wanted', 'award', 'magazine', 'throne'):
    rgb = np.asarray(Image.open(os.path.join(SRC, n + '.webp')).convert('RGB')).astype(np.float32)
    save(n, rgb, cut_white(rgb), True)

# 네온(12/22 가르시아 "입체감을 · 산책 갈 개는 빼주고") — 글씨 없이, 둥근 유리관처럼 명암을 주고 벽에서 띄움:
#   벽 그림자 → 벽에 붙은 투명 받침(두께가 보이는 뼈다귀 판) → 관 옆면 → 관(왼쪽 위 반사광·오른쪽 아래 그늘) → 켠 것만 둘레 빛
rgb = np.asarray(Image.open(os.path.join(SRC, 'neon_walk.webp')).convert('RGB')).astype(np.float32).copy()
rgb[int(1750 * K):, int(1700 * K):] = 0
mx = rgb.max(2); al = np.clip((mx - 140) / 50, 0, 1)
lab, n = ndi.label(al > .3); sz = ndi.sum(np.ones_like(al), lab, range(1, n + 1)); al[~np.isin(lab, 1 + np.nonzero(sz > 400)[0])] = 0
grow = 5; al = ndi.grey_dilation(al, size=(2 * grow + 1,) * 2); al = np.clip(ndi.gaussian_filter(al, 1.2), 0, 1)   # 관을 조금 굵게(방에서 작게 보임)
# 관마다 한 색 — 분홍 뼈다귀 · 노란 발바닥 · 하늘 목줄
idx = ndi.distance_transform_edt(~(mx > 170), return_distances=False, return_indices=True); near = ndi.gaussian_filter(rgb, (3, 3, 0))[idx[0], idx[1]]
r, gg, b = near[..., 0], near[..., 1], near[..., 2]
base = np.zeros(rgb.shape, np.float32); base[:] = (255, 74, 158)
base[(b < gg - 20) & (r > 150)] = (255, 190, 26); base[b > r + 25] = (32, 178, 245)
d = ndi.distance_transform_edt(al > .5); R = np.maximum(ndi.maximum_filter(d, 61), 1); hgt = np.sqrt(np.clip(1 - (1 - np.clip(d / R, 0, 1)) ** 2, 0, 1)) * R   # 둥근 관 높이
gy, gx = np.gradient(ndi.gaussian_filter(hgt, 2.0)); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); lit = (gx * .55 + gy * .65 + .75) * nz / 1.13   # 빛은 왼쪽 위
core = np.clip(d / R, 0, 1) ** 2
def tube(on):
    if on: c = base * (.74 + .4 * np.clip(lit, 0, 1))[..., None]; c = c + (255 - c) * (.85 * core)[..., None]
    else:
        c = (base * .28 + np.array([196, 188, 192], np.float32) * .72) * (.5 + .62 * np.clip(lit, 0, 1))[..., None]
    sp = np.clip((lit - .93) / .07, 0, 1) * (d > 2); return np.clip(c + (255 - c) * (sp * .85)[..., None], 0, 255)
solid = ndi.binary_fill_holes(ndi.binary_dilation(al > .5, iterations=30))                          # 받침 = 관 둘레를 넉넉히 두른 투명 판
plate = np.clip(ndi.gaussian_filter(solid.astype(np.float32), 6) * 6 - 2.5, 0, 1)
ys, xs = np.nonzero(plate > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
w = 520; h = round((y1 - y0) / (x1 - x0) * w / SQ); M = 40; pw = PW['neon_walk']
def layer(c, a, L):   # 색·알파 → 벽으로 민 뒤 여백 M
    o = shear(np.dstack([c * a[..., None], a]).astype(np.float32)[y0:y1, x0:x1], w, h, L); return np.pad(o, ((M, M), (M, M), (0, 0)))
def over(dst, src): return src + dst * (1 - src[..., 3:4])
def mv(p, dx, dy): return ndi.shift(p, (dy, dx, 0), order=1)
def flat(c, a): return np.dstack([np.broadcast_to(np.array(c, np.float32), a.shape + (3,)) * a[..., None], a])
for on in (True, False):
    for L in (False, True):
        s1 = 1 if L else -1                                  # 벽에서 앞으로 = 화면에서 (±2, 1) 쪽
        P = layer(np.zeros_like(rgb), plate, L)[..., 3]; T = layer(tube(on), al, L); G = T[..., 3]
        o = flat((70, 44, 34), np.clip(ndi.gaussian_filter(ndi.shift(P, (13, 5)), 6) * .30, 0, 1))       # 판 그림자
        e = P * 0
        for k in range(7): e = np.maximum(e, ndi.shift(P, (k * .5, s1 * k), order=1))
        o = over(o, flat((176, 158, 176) if on else (186, 172, 170), np.clip(e, 0, 1) * .95))               # 판 옆면(두께)
        F = ndi.shift(P, (3, s1 * 6), order=1); face = flat((74, 48, 84) if on else (112, 94, 112), F)
        rim = np.clip(F - ndi.shift(ndi.minimum_filter(F, 5), (1.5, 1.5)), 0, 1); face = over(face, flat((214, 190, 216), rim * .55)); o = over(o, face)
        o = over(o, flat((24, 10, 28), np.clip(ndi.gaussian_filter(ndi.shift(G, (10, s1 * 6 + 5)), 3) * .55, 0, 1) * F))   # 관 그림자(판 위에)
        if on:
            ga = ndi.gaussian_filter(T, (13, 13, 0)); o = over(o, np.clip(ga * 1.5, 0, 255) * np.array([1, 1, 1, .55], np.float32) * np.clip(1.0, 0, 1)); o[..., 3] = np.clip(o[..., 3], 0, 1)
        side = T.copy(); side[..., :3] *= .55
        for k in range(6, 13): o = over(o, mv(side, s1 * k, k * .5))                                          # 관 옆면 — 판에서 떠 있음
        o = over(o, mv(T, s1 * 13, 6.5))
        if L is False and on: a = o[..., 3]
        im = unpm(o); m = 14; im = im.crop((m, m, im.width - m, im.height - m))
        im.save(os.path.join(OUT, 'neon_walk' + ('' if on else '_off') + ('_L' if L else '') + '.webp'), 'WEBP', quality=90)
print('neon_walk', im.size, 'PIC_WH', [pw, round(im.height * pw / im.width)])
