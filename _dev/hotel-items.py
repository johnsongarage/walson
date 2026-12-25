# 호텔 세트(12/25 가르시아가 받은 여섯 장 + 색 다른 두 장 — 프롬프트 soft-items-plan.html#hotel, 원본 sian-ref/softcartoon/hotel/)
#   python3 _dev/hotel-items.py
# 흰 바탕을 바깥에서부터 빼고 icons/soft/new/<이름>.webp(원본) · <이름>_pic.png(방 점 그림) · 예전 도트 방용 두 장도 같은 그림.
#   · 켠/끈 짝(천장 조명·램프)은 두 그림을 같은 칸에(켜고 끌 때 안 들썩이게), 켠 쪽 빛 번짐은 흰색을 빼서 투명하게
#   · 액자는 정면 그림 → 왼쪽 벽 기울기(2:1)로 밈 · 천장 조명은 줄을 위로 늘림
#   · hotel_bed_top = 침대에서 이불만(우리 개 위에 다시 그려 이불 속에 들어간 것처럼 — azit.html SEAT_TOP)
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'hotel'); NEW = os.path.join(ROOT, 'icons', 'soft', 'new')
K = 2000 / 1932.0

def load(n): return np.asarray(Image.open(os.path.join(SRC, n + '.webp')).convert('RGB')).astype(np.float32)
def solid(rgb):
    near = (rgb.min(2) > 238) & (rgb.max(2) - rgb.min(2) < 14)
    lab, n = ndi.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ndi.binary_erosion(~np.isin(lab, list(edge)), iterations=2)
    fg = ndi.binary_opening(fg, iterations=2)
    lab, n = ndi.label(fg); sz = ndi.sum(fg, lab, range(1, n + 1))
    return lab == 1 + int(np.argmax(sz))
def rgba(rgb, m):
    a = np.clip(ndi.gaussian_filter(m.astype(np.float32), 0.9), 0, 1)
    idx = ndi.distance_transform_edt(~ndi.binary_erosion(m, iterations=2), return_distances=False, return_indices=True)
    c = np.where(ndi.binary_erosion(m, iterations=2)[..., None], rgb, rgb[idx[0], idx[1]])   # 가장자리 흰 번짐 대신 안쪽 색
    return np.dstack([c, a * 255])
def crop(a, bx): return a[bx[1]:bx[3], bx[0]:bx[2]]
def bbox(m):
    ys, xs = np.nonzero(m); return [xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3]
def resize(a, w, h):   # 알파 곱해서 줄임
    p = a.astype(np.float32).copy(); p[..., :3] *= p[..., 3:4] / 255
    o = np.stack([np.asarray(Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)], -1)
    o[..., :3] = o[..., :3] / np.maximum(o[..., 3:4] / 255, 1e-3)
    return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), 'RGBA')
WH = {}
def save(name, a, pw, big=900):
    h, w = a.shape[:2]; k = min(1, big / max(w, h))
    im = resize(a, round(w * k), round(h * k)); ph = round(h * pw / w); sm = resize(a, pw, ph)
    im.save(os.path.join(NEW, name + '.webp'), 'WEBP', quality=90); sm.save(os.path.join(NEW, name + '_pic.png'))
    sm.save(os.path.join(ROOT, 'icons', 'azit-room', name + '.png')); im.save(os.path.join(ROOT, 'icons', 'azit-hd', name + '.webp'), 'WEBP', quality=90)
    WH[name] = [pw, ph]
def one(src, name, pw):
    r = load(src); m = solid(r); bx = bbox(m); a = crop(rgba(r, m), bx); save(name, a, pw); return bx, a

bx, bed = one('bed', 'hotel_bed', 150)
# 이불만 — 접힌 이불 윗선(1932점 좌표) 아래. 틀(나무·천)은 이불 밑이라 같이 있어도 그대로 겹침
line = [(462, 1240), (460, 1130), (478, 1060), (496, 1000), (530, 958), (600, 905), (690, 866), (790, 806), (880, 755), (1010, 706), (1095, 652), (1140, 636), (1185, 629), (1230, 637), (1300, 668), (1336, 722), (1500, 806), (1932, 1000), (1932, 1932), (462, 1932)]
pm = Image.new('L', (2000, 2000), 0); ImageDraw.Draw(pm).polygon([(x * K, y * K) for x, y in line], fill=255)
mk = ndi.gaussian_filter(np.asarray(pm).astype(np.float32) / 255, 0.8)
top = bed.copy(); top[..., 3] *= crop(mk, bx); save('hotel_bed_top', top, 150)
one('headboard', 'hotel_headboard', 116)
one('bolster', 'hotel_bolster', 54); one('bolster_brown', 'hotel_bolster_brown', 54)

def pair(rgb, xa, dx, name, pw, stretch=0):   # xa = 끈 그림 칸(1932점) · dx = 켠 그림까지 거리(모양·크기가 똑같아 끈 그림의 틀을 그대로 옮겨 씀)
    r = np.full_like(rgb, 254); s0 = slice(round(xa[0] * K), round(xa[1] * K)); r[:, s0] = rgb[:, s0]
    m = solid(r); b = bbox(m); w0, h0 = b[2] - b[0], b[3] - b[1]; g = round(w0 * .3)
    on = np.roll(rgb, -round(dx * K), 1)
    for i, src in enumerate((r, on)):
        c = rgba(src, m)[b[1] - g:b[3] + g, b[0] - g:b[2] + g]
        if i:   # 흰 바탕 위 옅은 노랑 → 투명한 노랑, 칸 끝으로 갈수록 사라지게
            q = src[b[1] - g:b[3] + g, b[0] - g:b[2] + g]; hh, ww = q.shape[:2]; yy, xx = np.mgrid[:hh, :ww]
            cy = g + h0 * (.86 if stretch else .3); d = np.hypot((xx - ww / 2) / (w0 / 2 + g), (yy - cy) / ((w0 / 2 + g) * (.75 if stretch else .9)))
            al = np.clip(1.15 - d, 0, 1) ** 1.6 * .75; k = c[..., 3:4] / 255; al = al[..., None]; A = k + al * (1 - k)
            c = np.dstack([(c[..., :3] * k + np.array([255, 222, 140.]) * al * (1 - k)) / np.maximum(A, 1e-3), A * 255])
        if stretch:   # 줄 — 위쪽 한 줄을 위로 이어 붙임(천장까지)
            row = c[g + 60:g + 61].copy(); row[..., 3] *= (np.abs(np.arange(c.shape[1]) - c.shape[1] / 2) < 30)
            c = np.concatenate([np.repeat(row, stretch, 0), c[g + 60:]], 0)
        save(name + ('_on' if i else ''), c, pw)
ns = load('nightstand')
r = np.full_like(ns, 254); r[:, :round(840 * K)] = ns[:, :round(840 * K)]
m = solid(r); save('hotel_table', crop(rgba(r, m), bbox(m)), 38)
pair(ns, (840, 1290), 482, 'hotel_lamp', 27)
pair(load('pendant'), (150, 966), 814.5, 'hotel_pendant', 54, 700)

for src, name in (('art_paw_blue', 'hotel_art'), ('art_paw_black', 'hotel_art_black')):
    r = load(src); m = solid(r); a = crop(rgba(r, m), bbox(m)); h, w = a.shape[:2]
    a = np.asarray(resize(a, round(w * .894 * .6), round(h * .6))).astype(np.float32)   # 벽을 따라 잰 길이는 화면 가로에서 2/√5
    h, w = a.shape[:2]; o = np.zeros((h + w // 2 + 2, w, 4), np.float32)
    for x in range(w):
        d = .5 * (w - 1 - x); i = int(d); f = d - i; col = a[:, x].copy(); col[:, :3] *= col[:, 3:4] / 255
        o[i:i + h, x] += col * (1 - f); o[i + 1:i + 1 + h, x] += col * f
    o[..., :3] /= np.maximum(o[..., 3:4] / 255, 1e-3); save(name, o, 38)
import json; print(json.dumps(WH, separators=(',', ':')))
