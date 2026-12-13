# 발바닥 별자리 도안 만들기 (12/13 가르시아 "왈슨 발바닥 별자리 렌더링 개선 지시서" · 나노바나나 완성형 sian-ref/constellation/paw_nb3.webp)
# 받은 그림의 노란 윤곽 별로 패드 곡선을 맞춘 뒤(발가락 = 타원, 큰 패드 = 닫힌 Catmull-Rom),
# 윤곽 별은 곡선 위 같은 간격, 속 별은 패드 안 Poisson 원반(고정 씨앗), 선은 패드마다 Delaunay 후 바깥 삼각형 버림.
# 결과는 paw-constellation-data.js 한 장(좌표 -1~1, 위가 +) — 다시 돌려도 같은 도안.
import json, math, random
from PIL import Image
import numpy as np

SRC = 'sian-ref/constellation/paw_nb3.webp'
im = np.asarray(Image.open(SRC).convert('RGB')).astype(float)
H, W, _ = im.shape
R, G, B = im[..., 0], im[..., 1], im[..., 2]
lum = (R + G + B) / 3

# 1) 노란 윤곽 별 찾기
cand = np.argwhere((lum > 215) & (R - B > 25))
order = sorted(cand.tolist(), key=lambda p: -lum[p[0], p[1]])
ys = []
for y, x in order:
    if any((y - py) ** 2 + (x - px) ** 2 < 34 ** 2 for py, px in ys): continue
    w = lum[max(0, y - 6):y + 7, max(0, x - 6):x + 7]
    if (w > 180).sum() < 25: continue
    ys.append((y, x))
P = np.array([[x / W * 2 - 1, 1 - y / H * 2] for y, x in ys])  # -1~1, 위 +

# 2) 다섯 패드로 나누기 — 그림에서 본 대략의 가운데
SEEDS = {'toeL': (-0.62, 0.08), 'toeIL': (-0.27, 0.42), 'toeIR': (0.27, 0.42), 'toeR': (0.62, 0.08), 'main': (0.0, -0.38)}
groups = {k: [] for k in SEEDS}
for p in P:
    k = min(SEEDS, key=lambda k: (p[0] - SEEDS[k][0]) ** 2 + (p[1] - SEEDS[k][1]) ** 2)
    groups[k].append(p)

def ellipse_fit(pts):
    pts = np.array(pts); c = pts.mean(0); q = pts - c
    ev, evec = np.linalg.eigh(np.cov(q.T)); a = evec[:, 1]
    ang = math.atan2(a[1], a[0])
    u = q @ a; v = q @ evec[:, 0]
    # 윤곽 별이 곡선 위에 있으니 반지름은 투영 평균의 √2배(고르게 퍼진 점 기준)
    ra = math.sqrt(2 * (u ** 2).mean()); rb = math.sqrt(2 * (v ** 2).mean())
    return dict(cx=c[0], cy=c[1], ra=ra, rb=rb, ang=ang)

def ell_pt(e, t):
    c, s = math.cos(e['ang']), math.sin(e['ang'])
    u, v = e['ra'] * math.cos(t), e['rb'] * math.sin(t)
    return (e['cx'] + u * c - v * s, e['cy'] + u * s + v * c)

def catmull(ctrl, n=400):
    out = []; m = len(ctrl)
    for i in range(m):
        p0, p1, p2, p3 = (np.array(ctrl[(i + k) % m]) for k in (-1, 0, 1, 2))
        for j in range(n // m):
            t = j / (n // m); t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return [tuple(p) for p in out]

def resample(poly, n, start=None):
    L = [0]
    for i in range(1, len(poly) + 1):
        a, b = poly[i - 1], poly[i % len(poly)]
        L.append(L[-1] + math.dist(a, b))
    tot = L[-1]; out = []
    off = 0
    if start is not None:   # 맨 위 점에서 시작
        i0 = max(range(len(poly)), key=lambda i: poly[i][1]); off = L[i0]
    for k in range(n):
        s = (off + tot * k / n) % tot
        i = next(i for i in range(len(L) - 1) if L[i + 1] >= s)
        a, b = poly[i], poly[(i + 1) % len(poly)]; f = (s - L[i]) / max(1e-9, L[i + 1] - L[i])
        out.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
    return out

def inside(poly, x, y):
    c = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i - 1], poly[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c

def edge_d(poly, x, y):
    return min(math.dist((x, y), p) for p in poly)

# Bowyer-Watson Delaunay
def delaunay(pts):
    big = [(-10, -10), (10, -10), (0, 10)]
    P = list(pts) + big; n = len(pts)
    tris = [(n, n + 1, n + 2)]
    def circ(t):
        (ax, ay), (bx, by), (cx, cy) = (P[i] for i in t)
        d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
        ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
        uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
        return ux, uy, (ax - ux) ** 2 + (ay - uy) ** 2
    for i in range(n):
        x, y = P[i]; bad = []
        for t in tris:
            ux, uy, r2 = circ(t)
            if (x - ux) ** 2 + (y - uy) ** 2 < r2: bad.append(t)
        edges = {}
        for t in bad:
            for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                k = tuple(sorted(e)); edges[k] = edges.get(k, 0) + 1
        tris = [t for t in tris if t not in bad] + [(a, b, i) for (a, b), c in edges.items() if c == 1]
    return [t for t in tris if max(t) < n]

PADS = []
SPEC = {   # 윤곽 별 수 · 속 별 최소 간격
    'toeIL': (12, 0.13), 'toeIR': (12, 0.13), 'toeL': (11, 0.125), 'toeR': (11, 0.125), 'main': (20, 0.16)}
rng = random.Random(20261213)
for key in ('main', 'toeL', 'toeIL', 'toeIR', 'toeR'):
    g = groups[key]
    if key == 'main':
        # 큰 패드는 받은 그림 윤곽 별 자리를 손으로 옮긴 조절점(그림 1932px 기준, 시계 반대 차례) — 자동으로 따면 어깨·아래 물결이 뭉개짐
        # v2(12/13 피드백 "실제 강아지 발바닥처럼 부드러운 곡선과 자연스러운 돌출부"): 위는 둥근 돔·어깨, 아래는 양쪽 볼록 + 가운데 얕게 들어감
        MAIN = [(965, 905), (1135, 958), (1268, 1118), (1392, 1268), (1452, 1408), (1430, 1540), (1342, 1624), (1192, 1642),
                (1062, 1608), (965, 1586), (868, 1608), (738, 1642), (588, 1624), (500, 1540), (478, 1408), (538, 1268), (662, 1118), (795, 958)]
        ctrl = [np.array([x / 1932 * 2 - 1, 1 - y / 1932 * 2]) for x, y in MAIN]
        curve = catmull([tuple(p) for p in ctrl]); shape = {'type': 'catmull', 'ctrl': [[round(a, 4), round(b, 4)] for a, b in ctrl]}
    else:
        e = ellipse_fit(g)
        # v2(12/13 피드백 "조금 더 둥글고 통통하게 · 길쭉한 계란형 줄이기"): 긴 축 0.93배·짧은 축 1.08배 — 넓이는 거의 그대로
        e['ra'] *= 0.93; e['rb'] *= 1.08
        curve = [ell_pt(e, 2 * math.pi * i / 400) for i in range(400)]
        shape = {'type': 'ellipse', **{k: round(v, 4) for k, v in e.items()}}
    n_out, dmin = SPEC[key]
    outline = resample(curve, n_out, start=True)
    # 속 별 — Poisson 원반(가장자리에서 0.7·dmin 안쪽, 서로 dmin 이상)
    xs = [p[0] for p in curve]; ys2 = [p[1] for p in curve]
    inner = []
    for _ in range(6000):
        x = rng.uniform(min(xs), max(xs)); y = rng.uniform(min(ys2), max(ys2))
        if not inside(curve, x, y) or edge_d(curve, x, y) < dmin * 0.7: continue
        if any(math.dist((x, y), q) < dmin for q in inner): continue
        inner.append((x, y))
    # v2: 속 별을 이웃 평균 쪽으로 네 번 끌어당겨 간격을 고르게(가장자리에서 0.75·dmin 안쪽 유지)
    for _ in range(4):
        pts = outline + inner; tr = delaunay(pts); nb = {i: set() for i in range(len(pts))}
        for t in tr:
            for i in t:
                nb[i].update(j for j in t if j != i)
        new = []
        for k, (x, y) in enumerate(inner):
            ids = nb[n_out + k]
            if not ids: new.append((x, y)); continue
            mx = sum(pts[j][0] for j in ids) / len(ids); my = sum(pts[j][1] for j in ids) / len(ids)
            nx, ny = x + (mx - x) * 0.5, y + (my - y) * 0.5
            new.append((nx, ny) if inside(curve, nx, ny) and edge_d(curve, nx, ny) >= dmin * 0.75 else (x, y))
        inner = new
    pts = outline + inner
    tris = delaunay(pts)
    keep = []
    for t in tris:
        a, b, cc = (pts[i] for i in t)
        gx, gy = (a[0] + b[0] + cc[0]) / 3, (a[1] + b[1] + cc[1]) / 3
        if not inside(curve, gx, gy): continue
        # 세 변 가운데도 패드 안이어야(오목한 곳 건너뛰기 막기)
        if any(not inside(curve, (pts[i][0] + pts[j][0]) / 2, (pts[i][1] + pts[j][1]) / 2) and not (abs(i - j) in (1, n_out - 1) and max(i, j) < n_out)
               for i, j in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))): continue
        # v2: 가장 작은 각이 20°보다 작은 삼각형(바늘 같은 것)은 버림
        def ang(p, q, r):
            v1 = (q[0] - p[0], q[1] - p[1]); v2 = (r[0] - p[0], r[1] - p[1])
            c = (v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2) + 1e-12)
            return math.degrees(math.acos(max(-1, min(1, c))))
        if min(ang(a, b, cc), ang(b, cc, a), ang(cc, a, b)) < 20: continue
        keep.append(t)
    edges = set()
    for t in keep:
        for i, j in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if i < n_out and j < n_out and abs(i - j) not in (1, n_out - 1): continue  # 윤곽끼리 가로지르는 줄은 버림
            edges.add(tuple(sorted((i, j))))
    inner_edges = sorted(e for e in edges if not (e[0] < n_out and e[1] < n_out))
    # v2: 선이 하나도 안 남은 속 별이 없게 — 가장 가까운 두 별과 이음(패드 안 선만)
    for k in range(len(inner)):
        i = n_out + k
        if sum(1 for e in inner_edges if i in e) >= 2: continue
        near = sorted(range(len(pts)), key=lambda j: math.dist(pts[i], pts[j]))[1:4]
        for j in near:
            mx, my = (pts[i][0] + pts[j][0]) / 2, (pts[i][1] + pts[j][1]) / 2
            e = tuple(sorted((i, j)))
            if inside(curve, mx, my) and e not in inner_edges: inner_edges.append(e)
    inner_edges.sort()
    # 고르기: 속 별은 패드 가운데에서 멀수록 나중에 — 채우는 차례는 화면이 정함
    PADS.append({'id': key, 'shape': shape,
                 'outline': [[round(a, 4), round(b, 4)] for a, b in outline],
                 'inner': [[round(a, 4), round(b, 4)] for a, b in inner],
                 'edges': [list(e) for e in inner_edges]})
    print(key, len(g), 'out', n_out, 'in', len(inner), 'edges', len(inner_edges))

# 패드 사이 가장 좁은 틈(-1~1 단위) — 너무 붙으면 다섯 패드가 안 갈라져 보임
curves = {}
for pad in PADS:
    curves[pad['id']] = pad['outline']
ids = list(curves)
for i in range(len(ids)):
    for j in range(i + 1, len(ids)):
        d = min(math.dist(a, b) for a in curves[ids[i]] for b in curves[ids[j]])
        if d < 0.12: print('틈', ids[i], ids[j], round(d, 3))
js = ('// 발바닥 별자리 도안 — _dev/paw-constellation.py가 만듦(손으로 고치지 않음). 좌표 -1~1, 위가 +.\n'
      '// 패드마다 shape(곡선 정의) · outline(곡선 위 윤곽 별, 차례대로 이으면 윤곽선) · inner(속 별) · edges(별 번호 짝 — outline 번호 먼저, 이어서 inner)\n'
      'window.WALSON_PAW = ' + json.dumps({'v': 2, 'src': SRC, 'pads': PADS}, ensure_ascii=False) + ';\n')
open('paw-constellation-data.js', 'w').write(js)
