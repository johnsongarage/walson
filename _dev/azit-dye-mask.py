# [아지트] 소품 색 바꾸기 — 물들일 자리 지도(2026-11-30 가르시아 "사료·물 색상 바꾸면 사료랑 물은 그대로 유지가 되어야 해, 이런 거 처리해 줘")
#
#   icons/azit-hd/dye/<그림 이름>.png — 흰 점(알파 255) = 색을 바꿀 자리, 빈 곳 = 원래 색 그대로
#
# 담긴 것·올려 둔 것·딸린 것은 빼고 몸통만 칠한다:
#   밥그릇(나무 받침) — 그릇 둘(사료·물·쇠 테두리) 빼고 · 물그릇 — 물 빼고 · 사료통 — 파란 계량컵 빼고
#   당근 라탄 바구니 — 당근·잎·달걀 빼고 · 미용 바구니 — 빗 손잡이·발톱깎이 손잡이 빼고 · 피크닉 매트 — 사과·과자·포크 빼고
#   우비 옷걸이 — 나무 옷걸이 빼고(우비만) · 라바콘 바리케이드 — 나무 다리 빼고 · 강아지 소파 — 분홍 베개 빼고
#   노즈워크 매트 — 파란 판만(색색 천은 그대로) · 헬륨 풍선 다발 — 풍선만, 다발을 한 색으로(azit.html DYE_SET)
# 앱(azit.html dyeImage)은 지도가 있는 그림이면 그 안에서만 가장 많은 색을 재고 돌린다(점 그림은 지도를 줄여서).
# 그림(icons/azit-hd)을 바꾸면 이 스크립트를 다시 돌리고 azit.html DYE_MASK_V를 올린다. 새 소품을 넣으면 RECIPES와 azit.html DYE_MASK에 한 줄씩.
# 쓰는 법(pip pillow numpy opencv-python-headless scipy): python3 _dev/azit-dye-mask.py [--check 확인그림.jpg]
import os, sys
import numpy as np
import cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

here = os.path.dirname(os.path.abspath(__file__))
HD = os.path.join(here, '..', 'icons', 'azit-hd')
OUT = os.path.join(HD, 'dye')


def hsl(a):
    r, g, b = a[..., 0] / 255., a[..., 1] / 255., a[..., 2] / 255.
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); l = (mx + mn) / 2; d = mx - mn
    s = np.where(d > 1e-6, d / np.maximum(1e-9, 1 - np.abs(2 * l - 1)), 0)
    h = np.where(mx == r, ((g - b) / np.maximum(d, 1e-9)) % 6, np.where(mx == g, (b - r) / np.maximum(d, 1e-9) + 2, (r - g) / np.maximum(d, 1e-9) + 4)) * 60
    return np.where(d > 1e-6, h % 360, 0), s, l


class Pic:
    def __init__(self, n):
        self.a = np.array(Image.open(os.path.join(HD, n + '.webp')).convert('RGBA')).astype(float)
        self.A = self.a[..., 3] >= 128
        self.H, self.S, self.L = hsl(self.a)
        self.h, self.w = self.A.shape
        self.Y, self.X = np.mgrid[0:self.h, 0:self.w]

    def hue(self, a, b):   # 색상 a~b(360을 넘어가도 됨)
        a %= 360; b %= 360
        return (self.H >= a) & (self.H <= b) if a <= b else (self.H >= a) | (self.H <= b)

    def ell(self, cx, cy, rx, ry):
        return ((self.X - cx) / rx) ** 2 + ((self.Y - cy) / ry) ** 2 <= 1

    def box(self, x0, y0, x1, y1):
        return (self.X >= x0) & (self.X < x1) & (self.Y >= y0) & (self.Y < y1)

    def poly(self, pts):
        m = np.zeros((self.h, self.w), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m > 0


def dil(m, r):
    return cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0 if r > 0 else m


def close(m, r):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, k) > 0


def big(m, area):   # 작은 잡티 떼기
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    keep = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] >= area]
    return np.isin(lab, keep)


def hull(m, area):   # 덩어리마다 볼록 껍질로 메움(둥근 그릇 테 안쪽까지)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    out = np.zeros(m.shape, np.uint8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < area: continue
        ys, xs = np.nonzero(lab == k)
        cv2.fillPoly(out, [cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32))], 1)
    return out > 0


fill = ndi.binary_fill_holes


def edge(core, p, r=2, lmax=0.33):   # 담긴 것 + 둘레의 어두운 윤곽만(옆의 밝은 몸통 점은 안 가져감 — 바꾼 색 위에 원래 색 테가 남지 않게)
    return core | (dil(core, r) & (p.L < lmax))


# ── 그림마다: 물들일 자리(True) ──
def feeder_wood_2bowl(p):   # 나무 받침만 — 쇠 테두리(은색)·물(하늘색) 덩어리를 볼록 껍질로 메워 그릇 둘(사료 포함)을 뺀다
    rim = ((p.S < 0.35) & (p.L > 0.55)) | (p.hue(185, 235) & (p.L > 0.45))
    bowls = edge(hull(rim & p.A, 150), p, 3)
    return p.A & ~bowls


def water_bowl_blue(p):   # 그릇만 — 가운데에서 이어진 밝은 물 덩어리를 뺀다
    lab, _ = ndi.label((p.L > 0.62) & p.A)
    water = fill(lab == lab[30, 48]) if lab[30, 48] else np.zeros_like(p.A)
    return p.A & ~(water | (dil(water, 1) & (p.L > 0.45)))   # 물 가장자리 섞인 점까지(어두운 안쪽 테는 그릇 쪽)


def food_box(p):   # 뚜껑·통 — 파란 계량컵만 뺀다
    scoop = p.hue(190, 250) & (p.S > 0.3) & p.box(38, 8, 92, 50) & p.A
    return p.A & ~edge(fill(close(big(scoop, 20), 2)), p, 1)


def basket_wicker_carrot(p):   # 라탄 바구니만 — 당근(진한 주황)·잎(초록)·달걀(보라·연두)을 뺀다
    carrot = p.hue(10, 36) & (p.S > 0.66) & (p.L > 0.34) & (p.L < 0.82)
    green = p.hue(70, 175) & (p.S > 0.18) & (p.L > 0.18)
    egg = p.hue(225, 330) & (p.S > 0.18) & (p.L > 0.4)
    keep = (carrot | green | egg) & (p.Y < 118) & p.A
    keep = edge(big(fill(close(keep, 2)), 40), p, 2, 0.3)
    return p.A & ~keep


def grooming_basket(p):   # 바구니만 — 빗 손잡이(살구)·발톱깎이 손잡이(분홍)를 뺀다(은색 빗·쇠는 원래 안 바뀜)
    handle = p.hue(318, 9) & (p.S > 0.28) & (p.L > 0.45) & p.A
    return p.A & ~edge(big(close(handle, 1), 15), p, 2, 0.3)


def picnic_mat(p):   # 매트만 — 사과(분홍빛 빨강)·잎·과자(노란 주황)·포크를 뺀다
    apple = p.hue(340, 359) & (p.S > 0.35) & (p.L < 0.8) & p.ell(357, 116, 32, 32)   # 사과 옆 연분홍 칸(밝음)은 빼고
    leaf = p.hue(60, 180) & (p.S > 0.2) & p.ell(363, 92, 18, 14)
    cookie = p.hue(19, 60) & (p.S > 0.4) & p.ell(318, 143, 28, 17)
    fork = p.poly([(97, 92), (106, 90), (113, 118), (122, 130), (118, 142), (106, 140), (102, 122)]) & p.A
    keep = edge(fill(close(big(apple, 30), 2)), p, 3, 0.32) | edge(big(leaf, 5), p, 2) | fill(close(big(cookie, 15), 1)) | fork
    return p.A & ~keep


def raincoat_rack(p):   # 우비만 — 나무 옷걸이(덜 진한 갈색)를 뺀다
    wood = p.hue(0, 27) & (p.S < 0.62) & (p.L > 0.12) & p.A
    coat = p.hue(22, 70) & (p.S >= 0.62) & p.A
    region = fill(close(big(coat, 60), 2)) & ~big(wood, 40)
    return region & p.A


def cone_barricade(p):   # 판·고깔만 — 나무 다리(덜 진한 갈색)를 뺀다
    leg = p.hue(0, 40) & (p.S < 0.6) & (p.L < 0.5) & (p.L > 0.08) & p.A
    return p.A & ~edge(big(close(leg, 1), 60), p, 1, 0.3)


def sofa_bed(p):   # 금색 테·방석만 — 분홍 베개와 진한 나무(받침·안쪽 판)는 그대로(나무를 돌리면 청록·보라로 탁해져서)
    pillow = p.hue(318, 8) & (p.S > 0.4) & (p.L > 0.55) & p.box(140, 18, 240, 95) & p.A
    wood = p.hue(330, 30) & (p.S < 0.52) & (p.L < 0.46) & p.A
    return p.A & ~edge(fill(close(big(pillow, 60), 2)), p, 3, 0.36) & ~big(wood, 30)


def nosework_mat(p):   # 파란 판만 — 색색 천은 그대로
    base = p.hue(190, 260) & (p.S > 0.15) & p.A
    return dil(big(base, 30), 1) & p.A & ~(~p.hue(190, 260) & (p.S > 0.3) & (p.L > 0.3))


def balloons(p):   # 풍선만(아래 줄은 그대로) — 다발 전체를 고른 색 하나로(azit.html DYE_SET)
    body = (p.S > 0.42) & (p.L > 0.28) & p.A
    return dil(fill(close(big(body, 40), 2)), 1) & p.A & (p.Y < 156)


RECIPES = [feeder_wood_2bowl, water_bowl_blue, food_box, basket_wicker_carrot, grooming_basket, picnic_mat,
           raincoat_rack, cone_barricade, sofa_bed, nosework_mat, balloons]
SET = ['balloons']   # 색상을 돌리지 않고 고른 색 하나로


# ── 확인 그림(azit.html dyeImage와 같은 셈) ──
DYE_HUE = {'pink': 335, 'yellow': 48, 'blue': 222, 'gray': -1}


def hsl_rgb(h, s, l):
    a = s * np.minimum(l, 1 - l)
    def f(n):
        k = (n + h / 30) % 12
        return np.round(255 * (l - a * np.maximum(-1, np.minimum(np.minimum(k - 3, 9 - k), 1))))
    return np.stack([f(0), f(8), f(4)], -1)


def dom_hue(p, m):
    w = min(120, p.w); h = max(1, round(w * p.h / p.w))
    a = np.array(Image.fromarray(p.a.astype(np.uint8), 'RGBA').resize((w, h), Image.BILINEAR)).astype(float)
    mm = np.array(Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)) >= 128
    H, S, L = hsl(a)
    ok = (a[..., 3] >= 160) & mm & ~((S < 0.22) | (L < 0.14) | (L > 0.93))
    bins = np.zeros(36); np.add.at(bins, (np.floor(H[ok] / 10) % 36).astype(int), S[ok])
    v = np.roll(bins, 1) * 0.5 + bins + np.roll(bins, -1) * 0.5
    return int(np.argmax(v)) * 10 + 5 if S[ok].sum() > 1 else -1


def dye(p, m, T, setmode):
    out = p.a.copy(); H, S, L = p.H, p.S, p.L
    ok = (p.a[..., 3] > 0) & m & (S >= 0.1)
    if setmode:
        rgb = hsl_rgb(H, S * 0.1, L) if T < 0 else hsl_rgb(np.full_like(H, T), S, L)
    else:
        h0 = dom_hue(p, m)
        ad = np.abs(((H - h0 + 540) % 360) - 180); ok &= ad <= 48
        w = np.where(ad <= 30, 1, (48 - ad) / 18); shift = ((T - h0 + 540) % 360) - 180
        rgb = hsl_rgb(H, S * (1 - 0.9 * w), L) if T < 0 else hsl_rgb((H + w * shift + 360) % 360, S, L)
    out[ok, :3] = rgb[ok]
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def main():
    os.makedirs(OUT, exist_ok=True)
    rows = []
    for f in RECIPES:
        n = f.__name__; p = Pic(n); m = f(p) & p.A
        o = np.zeros((p.h, p.w, 4), np.uint8); o[..., :3] = 255; o[..., 3] = m * 255
        Image.fromarray(o, 'RGBA').save(os.path.join(OUT, n + '.png'), optimize=True)
        print('%-22s %4d B  물들일 자리 %d%%' % (n, os.path.getsize(os.path.join(OUT, n + '.png')), round(100 * m.sum() / max(1, p.A.sum()))))
        rows.append((n, p, m))
    if '--check' in sys.argv:   # 원래 · 그대로 둘 자리(빨강) · 분홍 · 노랑 · 파랑 · 회색
        CW = 230; cells = []
        for n, p, m in rows:
            im = Image.fromarray(p.a.astype(np.uint8), 'RGBA')
            ov = p.a.copy(); keep = p.A & ~m; ov[keep, :3] = ov[keep, :3] * 0.35 + np.array([255, 0, 60]) * 0.65
            cells.append((n, [im, Image.fromarray(ov.astype(np.uint8), 'RGBA')] + [dye(p, m, DYE_HUE[k], n in SET) for k in ('pink', 'yellow', 'blue', 'gray')]))
        hh = [max(150, int(c[1][0].size[1] * min(1.4, 210 / max(c[1][0].size))) + 22) for c in cells]
        sheet = Image.new('RGB', (CW * 6, sum(hh)), (240, 232, 220)); dr = ImageDraw.Draw(sheet); y = 0
        for (n, ims), h in zip(cells, hh):
            sc = min(1.4, 210 / max(ims[0].size))
            for c, im in enumerate(ims):
                r = im.resize((max(1, int(im.size[0] * sc)), max(1, int(im.size[1] * sc))), Image.LANCZOS); sheet.paste(r, (c * CW + 8, y + 18), r)
            dr.text((6, y + 3), n, fill=(60, 40, 30)); y += h
            dr.line([(0, y - 1), (CW * 6, y - 1)], fill=(200, 190, 175))
        out = sys.argv[sys.argv.index('--check') + 1]; sheet.save(out, quality=88); print(out, sheet.size)


if __name__ == '__main__':
    main()
