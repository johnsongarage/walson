#!/usr/bin/env python3
"""사진으로 그린 우리 개의 꼬리콥터 판을 자른다 — 손으로 찍는 점 없음(copter-my-sian.html 재료).

  python3 _dev/copter-my-cut.py sian-ref/mydog-tail/sheet.jpg my sian-ref/mydog-tail

판: 초록 바탕, 꼬리 없는 몸 여섯(살랑·웅크림·눈 감고 날기 / 웃으며 날기·깜짝·철퍼덕) + 아래 줄에 곧은 꼬리 한 장.
꼬리 자리 = 엉덩이 윗선이 가장 높은 곳에서 조금 뒤(왼쪽). 귀가 위를 덮어도 되게 칸마다 맨 아래 덩어리의 윗선만 본다.
나온 값은 <이름>.js(window.COPTER_TAILS에 한 마리 더함) — 움직임은 copter-tail.js 그대로.
"""
import json, sys
import numpy as np
from PIL import Image

NAMES = ['wag', 'crouch', 'fly2', 'fly1', 'flail', 'land']
PAD, SCALE = 26, .85


def key(im):
    """초록 바탕을 비침값으로 — 둘레에 묻은 초록도 뺀다"""
    p = np.array(im.convert('RGB')).astype(float); o = np.maximum(p[..., 0], p[..., 2]); g = p[..., 1] - o
    al = np.clip(1 - (g - 25) / 130, 0, 1); p[..., 1] = np.minimum(p[..., 1], o + 4)
    return np.dstack([p, al * 255]).clip(0, 255).astype(np.uint8)


def parts(al):
    """이어진 덩어리 상자들(큰 것부터) — 4배 줄인 표에서"""
    m = al[::4, ::4] > 120; seen = np.zeros_like(m); out = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; pts = []
        while st:
            a, b = st.pop(); pts.append((a, b))
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= c < m.shape[0] and 0 <= d < m.shape[1] and m[c, d] and not seen[c, d]: seen[c, d] = True; st.append((c, d))
        q = np.array(pts); out.append((len(pts), *(q.min(0) * 4), *(q.max(0) * 4 + 4)))
    return sorted(out, reverse=True)


def root(al):
    """꼬리 자리 — 맨 아래 덩어리의 윗선을 왼쪽부터 따라가다 귀·목에 닿기 전 가장 높은 곳, 거기서 조금 뒤"""
    m = al > 120; h, w = m.shape; top = []
    for x in range(w):
        ys = np.flatnonzero(m[:, x])
        if not len(ys): top.append(h); continue
        cut = np.flatnonzero(np.diff(ys) > 6); top.append(ys[cut[-1] + 1] if len(cut) and ys[-1] - ys[cut[-1] + 1] > h * .12 else ys[0])
    top = np.array(top, float); end = w // 2
    for x in range(4, w // 2):
        if top[x - 4] - top[x] > h * .12 and x > w * .06: end = x - 4; break     # 귀·머리로 뛰는 곳
    lo = int(w * .03); pk = lo + int(np.argmin(top[lo:end])); x = pk
    while x > lo and top[x] - top[pk] < h * .035: x -= 1       # 등에서 엉덩이로 막 꺾이는 곳
    return float(x), float(top[x])


def main(sheet, name, out):
    px = key(Image.open(sheet)); al = px[..., 3]; ps = parts(al)[:7]; assert len(ps) == 7, '조각이 일곱이 아님'
    ps.sort(key=lambda p: p[3]); tail = ps[-1]
    ps = sorted(ps[:3], key=lambda p: p[2]) + sorted(ps[3:6], key=lambda p: p[2]); rec = {'dir': out + '/', 'hang': .3, 'cuts': {}}   # hang = 하늘에서 숙이는 각(머리가 커서 견종 0.76보다 작게)
    for n, (_, y0, x0, y1, x1) in zip(NAMES, ps):
        c = px[max(0, y0 - 6):y1 + 6, max(0, x0 - 6):x1 + 6]; bx = Image.fromarray(c).getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); c = c[bx[1]:bx[3], bx[0]:bx[2]]
        x, y = root(c[..., 3]); im = Image.fromarray(c); im = im.resize((round(im.width * SCALE), round(im.height * SCALE)), Image.LANCZOS)
        im.save(f'{out}/{name}_{n}.webp', quality=90, method=4); rec['cuts'][n] = {'w': im.width, 'h': im.height, 'x': round(x * SCALE, 1), 'y': round(y * SCALE, 1)}
    # 꼬리 — 줄마다 가운데로 옮겨 곧게, 아래 끝의 닫힌 선은 잘라 내고 뿌리를 몸 뒤로 늘림
    _, y0, x0, y1, x1 = tail; t = px[y0 - 6:y1 + 6, x0 - 6:x1 + 6]; t = np.array(Image.fromarray(t).resize((round(t.shape[1] * SCALE), round(t.shape[0] * SCALE)), Image.LANCZOS))
    rows = [np.flatnonzero(r[:, 3] > 120) for r in t]; on = [i for i, r in enumerate(rows) if len(r)]
    ink = np.median(sorted(t[t[..., 3] > 240][:, :3].tolist(), key=sum)[:200], 0); bot = on[-1]
    mid = lambda i: t[i, int(rows[i].mean())][:3].astype(int).sum()
    fur = mid(on[len(on) // 2])
    while mid(bot) < fur * .8 or on[-1] - bot < 4: bot -= 1
    bot -= 3; H = max(len(range(r[0], r[-1] + 1)) for r in rows if len(r)) // 2 + 4; ys = np.array(on); cen = np.poly1d(np.polyfit(ys, [(rows[i][0] + rows[i][-1]) / 2 for i in on], 4))
    st = np.zeros((bot - on[0] + 1 + PAD, 2 * H, 4), np.uint8); xs = np.arange(-H, H)
    for k, i in enumerate(range(on[0], bot + 1)):
        X = cen(i) + xs; a = np.interp(X, np.arange(t.shape[1]), t[i, :, 3].astype(float), 0, 0); st[k, :, 3] = a
        for c in range(3): st[k, :, c] = np.clip(np.interp(X, np.arange(t.shape[1]), t[i, :, c].astype(float) * t[i, :, 3]) / np.maximum(a, 1), 0, 255)
    st[-PAD - 1:] = st[-PAD - 5:-PAD - 1].mean(0)
    Image.fromarray(st).save(f'{out}/{name}_tail.webp', quality=90, method=4); q = st[st[..., 3] > 240][:, :3].astype(int); q = q[q.sum(1) > 330]
    rec['tail'] = {'w': 2 * H, 'h': st.shape[0], 'pad': PAD, 'col': [int(v) for v in np.median(q, 0)], 'ink': [int(v) for v in ink]}
    sys.path.insert(0, __file__.rsplit('/', 1)[0]); m = __import__('importlib').import_module('copter-tail-cut'); m.OUT = out; m.tilt(name, rec['cuts'])
    open(f'{out}/{name}.js', 'w').write('/* _dev/copter-my-cut.py 가 만든 값 */\n(window.COPTER_TAILS = window.COPTER_TAILS || {})[' + json.dumps(name) + '] = ' + json.dumps(rec, separators=(',', ':')) + ';\n'); print(json.dumps(rec))


if __name__ == '__main__': main(*sys.argv[1:4])
