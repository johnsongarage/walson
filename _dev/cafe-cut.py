"""멍카페 그림 다섯 장(sian-ref/bulmeong) → icons/bulmeong. 초록 바탕을 걷고 칸마다 잘라 낸다. 프롬프트 ㉑~㉕는 hq."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, OUT = os.path.join(R, 'sian-ref/bulmeong'), os.path.join(R, 'icons/bulmeong')


def key(name):
    a = np.asarray(Image.open(os.path.join(SRC, name + '.webp')).convert('RGB')).astype(float)
    ex = a[..., 1] - np.maximum(a[..., 0], a[..., 2])            # 초록이 얼마나 튀나 — 바탕은 255
    al = np.clip(1 - (ex - 12) / 190, 0, 1)
    rgb = (a - (1 - al[..., None]) * np.array([0, 255, 0])) / np.maximum(al[..., None], .05)
    rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) + 2)
    al[al < .06] = 0
    edge = al < .97                                              # 가장자리 색은 안쪽 색으로
    idx = nd.distance_transform_edt(edge, return_distances=False, return_indices=True)
    near = rgb[idx[0], idx[1]]
    rgb = np.where(edge[..., None], near * .6 + np.clip(rgb, 0, 255) * .4, rgb)
    return np.dstack([np.clip(rgb, 0, 255), al * 255])


def cell(a, c, r, cols, rows):
    """그 칸에 중심이 있는 가장 큰 덩어리와 거기 딸린 것만(생성기 표시 ✦ 는 버린다)."""
    H, W = a.shape[:2]
    lab, n = nd.label(a[..., 3] > 20)
    o = np.zeros_like(a)
    x0, x1, y0, y1 = W * c / cols, W * (c + 1) / cols, H * r / rows, H * (r + 1) / rows
    size = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
    cm = nd.center_of_mass(np.ones_like(lab), lab, range(1, n + 1))
    for i in range(n):
        cy, cx = cm[i]
        star = cx > 1860 and cy > 1195 and size[i] < 6000
        if size[i] > 30 and x0 <= cx < x1 and y0 <= cy < y1 and not star:
            o[lab == i + 1] = a[lab == i + 1]
    return o


def save(a, name, h=None, box=None, q=90):
    im = Image.fromarray(a.round().astype('uint8'), 'RGBA')
    ys, xs = np.where(a[..., 3] > 20)
    b = box or (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    im = im.crop(tuple(int(v) for v in b))
    if h:
        k = h / im.height
        im = im.resize((round(im.width * k), h), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)
    print(name, im.size, [int(v) for v in b])


a = key('back6')
for i, k in enumerate(['golden', 'shiba', 'pom', 'poodle', 'husky', 'frenchie']):
    save(cell(a, i % 3, i // 3, 3, 2), k)
a = key('props')
for i, k in enumerate(['cup', 'cup0', 'logs', 'yams', 'basket', 'pendant']):
    save(cell(a, i % 3, i // 3, 3, 2), k, {'cup': 200, 'cup0': 187}.get(k, 300))
# 고양이 네 칸 · 바리스타 여섯 칸 — 칸 크기를 똑같이 두어 바닥선이 맞게 한 장으로 붙인다
a = key('cat')
LINE = [467, 467, 1172, 1172]
sheet = np.zeros((680, 4 * 840, 4))
for i in range(4):
    c = cell(a, i % 2, i // 2, 2, 2)
    ys, xs = np.where(c[..., 3] > 20)
    cx = {0: 490, 1: 1455, 2: 560, 3: 1500}[i]
    x0, y0 = cx - 420, LINE[i] - 480
    part = np.zeros((680, 840, 4))
    sub = c[max(0, y0):y0 + 680, max(0, x0):x0 + 840]
    part[max(0, -y0):max(0, -y0) + sub.shape[0], max(0, -x0):max(0, -x0) + sub.shape[1]] = sub
    sheet[:, i * 840:(i + 1) * 840] = part
Image.fromarray(sheet.round().astype('uint8'), 'RGBA').resize((4 * 420, 340), Image.LANCZOS).save(os.path.join(OUT, 'cat.webp'), quality=90, method=6)
a = key('barista')
sheet = np.zeros((580, 6 * 560, 4))
for i in range(6):
    c = cell(a, i % 3, i // 3, 3, 2)
    ln = 571 if i < 3 else 1198                                   # 그림에 그어진 가는 계산대 선을 지운다
    band = slice(ln - 8, ln + 9)
    m = c[band, :, 3] > 40
    thin = m & ~nd.binary_opening(np.pad(c[ln - 40:ln + 41, :, 3] > 40, 0), np.ones((11, 1)))[32:49]
    c[band][thin] = 0
    cx = [350, 1003, 1665, 345, 1010, 1665][i]
    x0, y0 = cx - 280, ln - 490
    sub = c[y0:y0 + 580, x0:x0 + 560]
    sheet[:sub.shape[0], i * 560:i * 560 + sub.shape[1]] = sub
Image.fromarray(sheet.round().astype('uint8'), 'RGBA').resize((6 * 280, 290), Image.LANCZOS).save(os.path.join(OUT, 'barista.webp'), quality=90, method=6)
# 방 — 오른쪽 아래 생성기 표시를 왼쪽 널로 덮는다
im = Image.open(os.path.join(SRC, 'room.webp')).convert('RGB')
r = np.asarray(im).astype(float)
yy, xx = np.mgrid[:r.shape[0], :r.shape[1]]
m = ((abs(xx - 782) < 42) & (abs(yy - 1925) < 42)).astype(float)
m = np.clip(nd.gaussian_filter(m, 5) * 1.4, 0, 1)[..., None]
src = np.roll(r, 95, 0)
r = r * (1 - m) + src * m
Image.fromarray(r.round().astype('uint8')).save(os.path.join(OUT, 'room.webp'), quality=88, method=6)
# 불 앞 확대용 방(같은 그림을 1.46배로 받은 것) — 가장자리만 투명하게 풀어 방 위에 겹친다. 방에서의 자리는 bulmeong-sian.html roomPic
n = np.asarray(Image.open(os.path.join(SRC, 'room_near.webp')).convert('RGB'))
H, W = n.shape[:2]
yy, xx = np.mgrid[:H, :W]
d = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy)) / 50
Image.fromarray(np.dstack([n, np.clip(d, 0, 1) * 255]).astype('uint8'), 'RGBA').save(os.path.join(OUT, 'room_near.webp'), quality=86, method=6)
# 장작·고구마 아홉 칸(프롬프트 ㉘) — 반쪽 네 장은 같은 자리로 잘라 서로 바꿔 끼울 수 있게
a = key('fire')
a[1830:, 1830:] = 0                                              # 생성기 표시 ✦
for i, k in enumerate(['log', 'ember', 'pile', 'foil', 'h_raw', 'h_good', 'h_crust', 'h_coal', 'bite']):
    c, r = i % 3, i // 3
    x0, y0 = round(c * 2000 / 3), round(r * 2000 / 3)
    save(cell(a, c, r, 3, 3), k, {'bite': 90}.get(k, 220), (x0 + 60, y0 + 150, x0 + 612, y0 + 525) if k[:2] == 'h_' else None)
# 의자·소파(프롬프트 ㉖) — 오른쪽 앞다리에 겹친 생성기 표시 ✦ 는 왼쪽 앞다리로 바꿔 넣는다
a = key('sofa')
print('sofa src', a.shape)
a[1192:, 1800:] = 0
leg = a[1192:1250, 1330:1402].copy()
a[1192:1250, 1853:1925] = leg
for k, c in (('chair', 0), ('sofa', 1)):
    save(cell(a, c, 0, 2, 1), k, 460 if k == 'chair' else 560)
# 불꽃 여섯 장면(프롬프트 ㉙) — 검은 바탕은 밝기로 투명하게. 한 칸 400, 바닥선과 가운데는 칸마다 같다
f = np.asarray(Image.open(os.path.join(SRC, 'flame.webp')).convert('RGB')).astype(float)
yy, xx = np.mgrid[:f.shape[0], :f.shape[1]]
f[(xx > 1866) & (yy > 1196) & (f.max(2) - f.min(2) < 90)] = 0
al = np.clip((f.max(2) - 14) / 190, 0, 1)
rgb = np.clip(f / np.maximum(al, .05)[..., None], 0, 255)
rgb = np.where(al[..., None] >= 1, f, rgb)
f = np.dstack([rgb, al * 255])
sheet = Image.new('RGBA', (2400, 400))
for i in range(6):
    x0, y0 = i % 3 * f.shape[1] / 3, i // 3 * f.shape[0] / 2
    im = Image.fromarray(f.round().astype('uint8'), 'RGBA').crop((round(x0), round(y0), round(x0) + 666, round(y0) + 666))
    sheet.paste(im.resize((400, 400), Image.LANCZOS), (i * 400, 0))
sheet.save(os.path.join(OUT, 'flame.webp'), quality=90, method=6)
