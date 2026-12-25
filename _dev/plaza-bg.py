#!/usr/bin/env python3
"""왈왈광장 세로 배경 — icons/film-bg(가로 1500×1000)를 9:16 화면에 맞게 다시 짠다(2026-12-25).

저장소 맨 위에서: python3 _dev/plaza-bg.py   → icons/plaza/bg-{park,ground,snow,path,room}.webp

강아지 25마리가 설 자리가 필요해서: 하늘은 위를 조금 자르고, 바닥(잔디·모래·눈·흙길)은 아래로 넓혀 새로 칠한다.
가로는 1620(가운데 1080이 세로 화면, 양옆 270씩은 넓은 화면·카메라 움직임 여유).
room(왈왈유치원 낮잠 방)은 그림이 없어 같은 색·선 굵기로 새로 그렸다 — 창밖은 공원 그림.
"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'icons', 'film-bg')
OUT = os.path.join(ROOT, 'icons', 'plaza')
W, H = 1620, 1920


def noise(w, h, cell, seed, flat=1):
    """부드러운 얼룩(-1~1) — 물감 번진 느낌. flat이 크면 옆으로 누운 붓자국"""
    r = np.random.default_rng(seed)
    g = r.random((max(2, int(h * flat) // cell + 2), max(2, w // cell + 2))).astype('float32')
    im = Image.fromarray((g * 255).astype('uint8')).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(cell / 5 / flat))
    a = np.asarray(im).astype('float32') / 255
    return (a - a.mean()) / (a.std() + 1e-6) * 0.5


def base(name, scale, shift, x0):
    """원본을 scale배로 키워 위에서 shift만큼 올리고 x0(원본 x)부터 자른다"""
    im = Image.open(os.path.join(SRC, name + '.webp')).convert('RGB')
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    c = Image.new('RGB', (W, H))
    c.paste(im, (-round(x0 * scale), -shift))
    return c


def ground(im, cut, dark, seed, blend=60, amp=4, pick=None):
    """cut 줄 아래를 원본 바닥 색에서 dark만큼 짙어지게 칠하고 옆으로 누운 붓자국을 얹는다. 경계는 blend만큼 섞는다"""
    a = np.asarray(im).astype('float32').copy()
    h = H - cut
    top = np.median(a[(pick or cut) - 14:(pick or cut), 330:1290].reshape(-1, 3), axis=0)   # 이어 칠할 색 = 바로 위 바닥 색
    t = np.linspace(0, 1, h)[:, None, None] ** 0.8
    g = np.repeat(top * (1 - t) + (top + np.array(dark, 'float32')) * t, W, 1)
    n1, n2 = noise(W, h, 520, seed, 4), noise(W, h, 260, seed + 1, 6)
    g = g + n1[:, :, None] * amp * 1.5 + n2[:, :, None] * amp * 0.8
    m = np.clip(np.linspace(0, h / blend, h), 0, 1)[:, None, None]
    a[cut:] = a[cut:] * (1 - m) + g * m
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))


def persp(y, cut):
    return 0.35 + 1.15 * (y - cut) / (H - cut)


def tufts(im, cut, n, seed, cols, lw=2.4, flowers=0):
    """풀포기 — 원본의 짧은 선 풀과 같은 모양. 가까울수록 크게"""
    S = 2
    lay = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); r = random.Random(seed)
    for _ in range(n):
        y = cut + 20 + (H - cut - 20) * (r.random() ** 0.8); x = r.uniform(0, W); k = persp(y, cut); c = r.choice(cols)
        for j in range(r.choice([3, 4, 5])):
            bx = x + (j - 2) * 9 * k + r.uniform(-3, 3); hgt = r.uniform(14, 30) * k; lean = (j - 2) * 5 * k + r.uniform(-4, 4)
            pts = [(bx * S, y * S), ((bx + lean * .4) * S, (y - hgt * .6) * S), ((bx + lean) * S, (y - hgt) * S)]
            d.line(pts, fill=c, width=max(2, round(lw * k * S)), joint='curve')
    for _ in range(flowers):
        y = cut + 40 + (H - cut - 40) * r.random(); x = r.uniform(0, W); k = persp(y, cut); c = r.choice([(255, 252, 244, 255), (247, 216, 110, 255), (240, 158, 150, 255)])
        R = 6.5 * k
        for q in range(5):
            an = q * math.tau / 5; px, py = x + math.cos(an) * R, y + math.sin(an) * R * .8
            d.ellipse([(px - R * .72) * S, (py - R * .62) * S, (px + R * .72) * S, (py + R * .62) * S], fill=c, outline=(120, 96, 62, 190), width=max(1, round(1.1 * k * S)))
        d.ellipse([(x - R * .45) * S, (y - R * .4) * S, (x + R * .45) * S, (y + R * .4) * S], fill=(222, 160, 62, 255))
    lay = lay.resize((W, H), Image.LANCZOS)
    im = im.convert('RGBA'); im.alpha_composite(lay); return im.convert('RGB')


def marks(im, cut, n, seed, col, dots=0, dotcol=(170, 130, 86, 120)):
    """모래·흙·눈 위 짧은 가로 줄과 잔돌"""
    S = 2
    lay = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); r = random.Random(seed)
    for _ in range(n):
        y = r.uniform(cut + 16, H); x = r.uniform(0, W); k = persp(y, cut); L = r.uniform(20, 60) * k
        d.line([(x * S, y * S), ((x + L * .5) * S, (y + r.uniform(-3, 3) * k) * S), ((x + L) * S, (y + r.uniform(-4, 4) * k) * S)], fill=col, width=max(2, round(2 * k * S)), joint='curve')
    for _ in range(dots):
        y = r.uniform(cut + 16, H); x = r.uniform(0, W); k = persp(y, cut); a, b = r.uniform(5, 13) * k, r.uniform(3, 6) * k
        d.ellipse([(x - a) * S, (y - b) * S, (x + a) * S, (y + b) * S], fill=dotcol)
    lay = lay.resize((W, H), Image.LANCZOS)
    im = im.convert('RGBA'); im.alpha_composite(lay); return im.convert('RGB')


def save(im, name, q=80):
    f = os.path.join(OUT, 'bg-' + name + '.webp'); im.save(f, 'WEBP', quality=q, method=6); print(name, im.size, os.path.getsize(f) // 1024, 'KB')


def park():
    # 잔디 시작(원본 655) → 화면 620 근처, 흙길(원본 832~) 앞에서 끊고 잔디로 넓힌다
    im = base('park', 1.3, 231, 127)
    im = ground(im, 806, (-22, -14, -20), 3, blend=46, amp=4)
    im = tufts(im, 830, 120, 5, [(118, 152, 78, 210), (134, 168, 88, 200), (196, 216, 134, 200)], flowers=26)
    return im


def path():
    # 산책길(3안 마지막 — 다 같이 걷는 행렬): 공원 + 넓은 흙길 + 앞쪽 잔디 띠
    im = base('park', 1.3, 231, 127)
    im = ground(im, 890, (-8, -12, -16), 9, blend=40, amp=3, pick=912)
    im = marks(im, 900, 70, 11, (186, 150, 104, 150), dots=40)
    # 앞 잔디 띠(물결 경계)
    S = 2; edge = 1660
    lay = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    pts = [(x, edge + math.sin(x / 130) * 7 + math.sin(x / 47) * 4) for x in range(-10, W + 20, 10)]
    d.polygon([(x * S, y * S) for x, y in pts] + [((W + 20) * S, H * S), (-10 * S, H * S)], fill=(158, 192, 104, 255))
    d.line([(x * S, y * S) for x, y in pts], fill=(112, 134, 70, 255), width=6)
    lay = lay.resize((W, H), Image.LANCZOS); im = im.convert('RGBA'); im.alpha_composite(lay); im = im.convert('RGB')
    a = np.asarray(im).astype('float32').copy(); n = noise(W, H - edge - 14, 150, 21)
    a[edge + 14:] += n[:, :, None] * 7; im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    return tufts(im, 1655, 60, 23, [(112, 146, 74, 220), (134, 168, 88, 210), (196, 216, 134, 210)], lw=2.6, flowers=8)


def sand():
    im = base('ground', 1.25, 222, 118)
    im = ground(im, 800, (-9, -13, -18), 13, blend=80, amp=3)
    return marks(im, 815, 90, 15, (196, 158, 104, 150), dots=46)


def snow():
    im = base('winter', 1.25, 200, 130)
    im = ground(im, 872, (-18, -10, -3), 17, blend=60, amp=3, pick=930)
    return marks(im, 850, 60, 19, (170, 194, 214, 150), dots=40, dotcol=(196, 214, 230, 130))


def room():
    """왈왈유치원 낮잠 방 — 크림색 벽 · 창 둘 · 마루. 창밖은 공원 그림"""
    S = 2; ink = (122, 92, 62, 255); fl = 700
    im = Image.new('RGBA', (W * S, H * S), (246, 234, 212, 255)); d = ImageDraw.Draw(im)

    def rr(x0, y0, x1, y1, rad, fill, out=ink, w=5):
        d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], rad * S, fill=fill, outline=out, width=w * S // 2)

    # 벽 — 옅은 세로 줄무늬
    for x in range(0, W, 90):
        d.rectangle([x * S, 0, (x + 45) * S, fl * S], fill=(248, 238, 219, 255))
    # 허리 판벽
    d.rectangle([0, 556 * S, W * S, fl * S], fill=(222, 232, 206, 255))
    for x in range(-10, W, 74):
        d.line([(x * S, 572 * S), (x * S, 680 * S)], fill=(196, 210, 176, 255), width=4 * S // 2)
    d.rectangle([0, 546 * S, W * S, 562 * S], fill=(250, 246, 234, 255)); d.line([(0, 546 * S), (W * S, 546 * S)], fill=ink, width=4); d.line([(0, 562 * S), (W * S, 562 * S)], fill=ink, width=4)
    # 걸레받이
    d.rectangle([0, 676 * S, W * S, fl * S], fill=(250, 246, 234, 255)); d.line([(0, 676 * S), (W * S, 676 * S)], fill=ink, width=4)
    # 창 — 왼쪽·오른쪽(가운데는 말풍선 자리)
    view = Image.open(os.path.join(SRC, 'park.webp')).convert('RGB')
    for x0, sx in ((292, 560), (1010, 900)):
        ww, wh = 318, 300; y0 = 196
        v = view.crop((sx, 250, sx + 424, 650)).resize((ww * S, wh * S), Image.LANCZOS)
        v = Image.blend(v, Image.new('RGB', v.size, (255, 252, 238)), .2)
        rr(x0 - 16, y0 - 16, x0 + ww + 16, y0 + wh + 16, 14, (255, 251, 240, 255))
        im.paste(v, (x0 * S, y0 * S))
        d.rectangle([x0 * S, y0 * S, (x0 + ww) * S, (y0 + wh) * S], outline=ink, width=4)
        d.rectangle([(x0 + ww / 2 - 6) * S, y0 * S, (x0 + ww / 2 + 6) * S, (y0 + wh) * S], fill=(255, 251, 240, 255), outline=ink, width=3)
        d.rectangle([x0 * S, (y0 + wh / 2 - 6) * S, (x0 + ww) * S, (y0 + wh / 2 + 6) * S], fill=(255, 251, 240, 255), outline=ink, width=3)
        rr(x0 - 28, y0 + wh + 12, x0 + ww + 28, y0 + wh + 32, 6, (250, 244, 228, 255))
        # 커튼(양쪽으로 묶음)
        for side in (-1, 1):
            cx = x0 - 26 if side < 0 else x0 + ww + 26
            pts = [(cx, y0 - 34), (cx - side * 92, y0 - 34), (cx - side * 78, y0 + 70), (cx - side * 34, y0 + 176), (cx - side * 30, y0 + 200), (cx - side * 48, y0 + wh + 34), (cx + side * 6, y0 + wh + 34)]
            d.polygon([(a * S, b * S) for a, b in pts], fill=(244, 201, 176, 255)); d.line([(a * S, b * S) for a, b in pts + [pts[0]]], fill=ink, width=5, joint='curve')
            for q in (.3, .6):
                d.line([((cx - side * 92 * q) * S, (y0 - 30) * S), ((cx - side * 34 * q) * S, (y0 + 178) * S)], fill=(222, 170, 142, 255), width=4)
            d.rounded_rectangle([min(cx - side * 40, cx + side * 4) * S, (y0 + 178) * S, max(cx - side * 40, cx + side * 4) * S, (y0 + 198) * S], 8 * S, fill=(214, 120, 104, 255), outline=ink, width=4)
        d.line([((x0 - 44) * S, (y0 - 36) * S), ((x0 + ww + 44) * S, (y0 - 36) * S)], fill=(150, 112, 74, 255), width=9 * S)
        for ex in (x0 - 46, x0 + ww + 46):
            d.ellipse([(ex - 10) * S, (y0 - 46) * S, (ex + 10) * S, (y0 - 26) * S], fill=(186, 142, 96, 255), outline=ink, width=4)
    # 마루 — 한 점(가운데 위)으로 모이는 널
    vx, vy = W / 2, 210
    a = np.asarray(im.convert('RGB')).astype('float32').copy()
    yy, xx = np.mgrid[fl * S:H * S, 0:W * S].astype('float32') / S
    t = (yy - fl) / (H - fl)
    u = (xx - vx) / (yy - vy)              # 널 번호가 되는 값
    pw = 0.118; idx = np.floor(u / pw).astype('int32')
    rng = np.random.default_rng(4); tone = rng.uniform(-9, 9, 400)[(idx + 200) % 400]
    col = np.stack([238 - 14 * t + tone, 207 - 20 * t + tone, 158 - 26 * t + tone * .9], -1)
    col += (noise(W * S, (H - fl) * S, 420, 6) * 7)[:, :, None]
    a[fl * S:] = col
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGBA'); d = ImageDraw.Draw(im)
    for i in range(-24, 25):
        x1 = vx + i * pw * (fl - vy); x2 = vx + i * pw * (H - vy)
        d.line([(x1 * S, fl * S), (x2 * S, H * S)], fill=(196, 154, 104, 255), width=4)
    r = random.Random(8)
    for i in range(-24, 24):                # 널 이음매
        for _ in range(3):
            y = fl + (H - fl) * r.random() ** 1.3
            xa, xb = vx + i * pw * (y - vy), vx + (i + 1) * pw * (y - vy)
            d.line([(xa * S, y * S), (xb * S, y * S)], fill=(196, 154, 104, 255), width=4)
    d.line([(0, fl * S), (W * S, fl * S)], fill=ink, width=6)
    # 창빛 — 마루에 떨어지는 네모 둘
    li = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(li)
    for x0 in (330, 1050):
        for q in (0, 1):
            xa = x0 + q * 150; ld.polygon([(xa * S, 760 * S), ((xa + 130) * S, 760 * S), ((xa + 130 - 70 + (xa - vx) * .28) * S, 1090 * S), ((xa - 110 + (xa - vx) * .28) * S, 1090 * S)], fill=(255, 246, 206, 92))
    im.alpha_composite(li.filter(ImageFilter.GaussianBlur(9 * S)))
    # 둥근 깔개
    d = ImageDraw.Draw(im); cx, cy, rx, ry = W / 2, 1330, 520, 330
    for k, c in ((1.0, (226, 178, 160, 255)), (.93, (246, 226, 206, 255)), (.8, (232, 196, 178, 255)), (.76, (249, 234, 218, 255))):
        d.ellipse([(cx - rx * k) * S, (cy - ry * k) * S, (cx + rx * k) * S, (cy + ry * k) * S], fill=c, outline=ink if k == 1.0 else None, width=5)
    im = im.resize((W, H), Image.LANCZOS).convert('RGB')
    return im


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n, f, q in (('park', park, 80), ('ground', sand, 80), ('snow', snow, 80), ('path', path, 80), ('room', room, 80)):
        save(f(), n, q)
