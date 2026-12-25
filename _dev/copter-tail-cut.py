#!/usr/bin/env python3
"""꼬리콥터 A안 — 카툰 9컷에서 꼬리를 떼어 낸다(copter-tail-sian.html 재료).

  python3 _dev/copter-tail-cut.py            # 아래 DOGS 전부

받은 그림(icons/soft/<견종>/copter/<컷>.webp)은 그대로 두고 icons/soft/copter/tail/ 에 새로 만든다.
  <견종>_<컷>.webp : 꼬리를 뗀 몸. 뗀 자리는 엉덩이 선으로 닫는다(크기·자리는 받은 그림과 같다)
  <견종>_tail.webp : 꼬리 한 장. 비행 컷(fly1)의 꼬리를 가운데 선(spine)을 따라 곧게 편 것 — 위가 끝, 아래가 뿌리
  tails.js         : 컷 크기와 꼬리 뿌리 자리(window.COPTER_TAILS)
새 견종 = DOGS에 컷마다 꼬리와 몸이 만나는 두 점(왼쪽, 오른쪽)과 fly1 꼬리 가운데 선을 적는다.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'icons/soft/copter/tail')
ROOT_PAD = 26   # 몸 뒤로 들어가 안 보이는 뿌리 길이
EXT = 24        # 자르는 선을 두 끝 바깥으로 더 긋는 길이(털 틈으로 이어지지 않게)

DOGS = {
  'chihuahua': {
    'cuts': {'wag': ((92, 232), (117, 209)), 'crouch': ((37, 167), (65, 147)),
             'fly1': ((55, 162), (83, 157)), 'fly2': ((52, 162), (81, 157)), 'flail': ((121, 152), (155, 145)), 'land': ((112, 197), (137, 180))},
    'spine': [(70, 160), (63, 130), (61, 100), (63, 65), (68, 32), (70, 3)], 'half': 26},
  'pom': {
    'cuts': {'wag': ((102, 255), (159, 201)), 'crouch': ((68, 208), (117, 170)),
             'fly1': ((79, 228), (127, 181)), 'fly2': ((74, 211), (119, 174)), 'flail': ((117, 205), (170, 175)), 'land': {   # 말린 꼬리가 등을 덮은 컷 — 선을 직접 주고, 덮였던 등은 둘레 털색으로 메운다
                'path': [(122, 200), (130, 191), (147, 178), (170, 166), (192, 162), (220, 159), (251, 161)], 'root': ((126, 196), (172, 166)),
                'patch': [(186, 160), (190, 172), (194, 196), (212, 194), (232, 184), (252, 160)], 'from': (232, 200)}},
    'spine': [(103, 205), (82, 175), (70, 140), (71, 105), (74, 65), (68, 20)], 'half': 74},
  'shiba': {
    'cuts': {'wag': ((115, 237), (157, 192)), 'crouch': ((60, 195), (105, 170)),
             'fly1': ((75, 200), (119, 180)), 'fly2': ((60, 198), (102, 168)), 'flail': ((135, 198), (181, 181)), 'land': ((99, 243), (160, 183))},
    'spine': [(97, 190), (80, 160), (70, 125), (72, 85), (83, 45), (95, 3)], 'half': 48},
}


def smooth(pts, step=1.0):
    """점들을 지나는 부드러운 선(캣멀롬)을 step 간격으로"""
    p = [np.array(q, float) for q in pts]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, 60, endpoint=False):
            a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(p[-2]); out = np.array(out)
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(out, axis=0).T))])
    n = int(s[-1] / step)
    at = np.linspace(0, s[-1], n + 1)
    return np.stack([np.interp(at, s, out[:, 0]), np.interp(at, s, out[:, 1])], 1)


def seam(a, b):
    """꼬리가 붙은 선 — 왼쪽 점에서 오른쪽 점으로, 바깥(위)으로 조금 둥글게"""
    a, b = np.array(a, float), np.array(b, float); d = b - a; n = np.array([d[1], -d[0]]) / np.hypot(*d)
    c = (a + b) / 2 + n * np.hypot(*d) * .22
    t = np.linspace(0, 1, 40)[:, None]
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b, n


def split(im, a, b):
    """(꼬리 부분 True인 표, 몸 그림)"""
    al = np.array(im)[..., 3]; line, n = seam(a, b); d = line[-1] - line[0]; d = d / np.hypot(*d)
    wall = Image.new('L', im.size, 0); g = ImageDraw.Draw(wall)
    ext = [tuple(line[0] - d * EXT)] + [tuple(q) for q in line] + [tuple(line[-1] + d * EXT)]
    g.line(ext, fill=255, width=3)
    free = ((al > 8) & (np.array(wall) == 0)).astype(np.uint8) * 255
    m = Image.fromarray(free).copy()
    # 꼬리 = 붙은 선 바로 바깥에서 이어진 덩어리
    s = (line[20] + n * 9).astype(int)
    assert m.getpixel(tuple(int(v) for v in s)) == 255, ('씨앗이 빈 곳', a, b)
    ImageDraw.floodfill(m, tuple(int(v) for v in s), 128)
    tail = np.array(m) == 128
    assert tail.sum() > 500, ('꼬리를 못 찾음', a, b)
    assert tail.sum() < (al > 8).sum() * .4, ('꼬리가 몸까지 번짐', a, b)
    return tail, line, n


def split_path(im, c):
    """선을 직접 준 컷 — 선 위쪽이 꼬리"""
    line = smooth(c['path']); al = np.array(im)[..., 3]
    m = Image.new('L', im.size, 0); q = [tuple(p) for p in line]
    ImageDraw.Draw(m).polygon([(0, q[0][1])] + q + [(q[-1][0] + 13, q[-1][1] - 11), (q[-1][0] + 13, 0), (0, 0)], fill=255)
    return (np.array(m) > 0) & (al > 0), line


def ink_of(px, line):
    """둘레 선 색 — 붙은 선 두 끝 언저리에서 가장 어두운 색"""
    got = []
    for x, y in (line[0], line[-1]):
        x, y = int(x), int(y); q = px[max(0, y - 8):y + 9, max(0, x - 8):x + 9].reshape(-1, 4); q = q[q[:, 3] > 240][:, :3]
        got.append(q[np.argsort(q.sum(1))[:12]])
    return tuple(int(v) for v in np.median(np.concatenate(got), 0))


def main():
    os.makedirs(OUT, exist_ok=True); info = {}
    for dog, D in DOGS.items():
        rec = info[dog] = {'cuts': {}}
        for cut, c in D['cuts'].items():
            a, b = c['root'] if isinstance(c, dict) else c
            im = Image.open(f'{ROOT}/icons/soft/{dog}/copter/{cut}.webp').convert('RGBA'); px = np.array(im)
            if isinstance(c, dict): tail, line = split_path(im, c)
            else: tail, line, n = split(im, a, b)
            ink = ink_of(px, line); body = px.copy()
            if isinstance(c, dict):
                m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(c['patch'], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.5))
                x, y = c['from']; q = px[y - 6:y + 7, x - 6:x + 7, :3].reshape(-1, 3); col = np.median(q, 0)
                k = (np.array(m) / 255)[..., None] * (px[..., 3:] > 200); body[..., :3] = np.round(body[..., :3] * (1 - k) + col * k)
            # 꼬리를 지운다(몸 쪽 선은 남김)
            body[tail] = 0
            left = Image.fromarray(body)
            k = 4; big = Image.new('RGBA', (im.width * k, im.height * k), (0, 0, 0, 0)); g = ImageDraw.Draw(big)
            w = 5.4 * k; pts = [tuple(q * k) for q in line]
            g.line(pts, fill=ink + (255,), width=int(w), joint='curve')
            for q in (pts[0], pts[-1]): g.ellipse([q[0] - w / 2, q[1] - w / 2, q[0] + w / 2, q[1] + w / 2], fill=ink + (255,))
            left.alpha_composite(big.resize(im.size, Image.LANCZOS))
            left.save(f'{OUT}/{dog}_{cut}.webp', quality=92, method=6)
            mid = (np.array(a) + np.array(b)) / 2
            rec['cuts'][cut] = {'w': im.width, 'h': im.height, 'x': round(float(mid[0]), 1), 'y': round(float(mid[1]), 1)}
            if cut == 'fly1':
                t = px.astype(float); t[~tail] = 0
                sp = smooth(D['spine']); tg = np.gradient(sp, axis=0); tg /= np.hypot(*tg.T)[:, None]
                H = D['half']; L = len(sp)
                def premul(p): p = p.astype(float); p[..., :3] *= p[..., 3:] / 255; return p
                cutp = px.copy(); cutp[~tail] = 0
                src = np.concatenate([premul(cutp), premul(px)[..., 3:]], 2)   # 꼬리만 + 원래 그림의 비침값(뿌리가 몸에 닿는 줄인지 보려고)
                strip = np.zeros((L, 2 * H, 5))
                off = np.arange(-H, H) + .5
                for i in range(L):
                    nx, ny = -tg[i][1], tg[i][0]     # 오른쪽 = 끝을 보고 설 때 오른쪽
                    X = sp[i][0] + nx * off; Y = sp[i][1] + ny * off
                    x0 = np.floor(X).astype(int); y0 = np.floor(Y).astype(int); fx = (X - x0)[:, None]; fy = (Y - y0)[:, None]
                    def S(xx, yy):
                        ok = (xx >= 0) & (xx < im.width) & (yy >= 0) & (yy < im.height); r = np.zeros((len(xx), 5)); r[ok] = src[yy[ok], xx[ok]]; return r
                    strip[i] = (S(x0, y0) * (1 - fx) + S(x0 + 1, y0) * fx) * (1 - fy) + (S(x0, y0 + 1) * (1 - fx) + S(x0 + 1, y0 + 1) * fx) * fy
                strip = np.concatenate([strip[::-1], np.zeros((ROOT_PAD, 2 * H, 5))])        # 위 = 끝
                al = strip[..., 3:4]; out = np.concatenate([np.where(al > 0, strip[..., :3] * 255 / np.maximum(al, 1), 0), al], 2); whole = strip[..., 4]
                # 뿌리: 몸에 닿아 끊긴 세로줄만 아래로 늘려 몸 뒤로 넣는다(털 끝에서 끝난 줄은 그대로)
                for j in range(2 * H):
                    on = np.flatnonzero(out[:, j, 3] > 200)
                    if not len(on): continue
                    r = on[-1]
                    if r >= L - 3 or whole[min(L - 1, r + 5), j] > 200: out[r - 1:, j] = out[max(0, r - 5):r - 1, j].mean(0); out[r - 1:, j, 3] = 255
                Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'{OUT}/{dog}_tail.webp', quality=92, method=6)
                q = px[tail]; q = q[(q[:, 3] > 240) & (q[:, :3].sum(1) > 330)][:, :3]
                rec['tail'] = {'w': 2 * H, 'h': int(out.shape[0]), 'pad': ROOT_PAD, 'col': [int(v) for v in np.median(q, 0)], 'ink': list(ink)}
        print(dog, rec['tail'])
    with open(f'{OUT}/tails.js', 'w') as f:
        f.write('/* _dev/copter-tail-cut.py 가 만든 값 — 손으로 고치지 않는다. x·y = 꼬리 뿌리 자리 */\nwindow.COPTER_TAILS = ' + json.dumps(info, separators=(',', ':')) + ';\n')


main()
