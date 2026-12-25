# 창 넷·좁은 창 커튼 다시 받기(12/25) — 그림 AI에 첨부할 밑그림(각도·비율)과 화풍 견본
#   python3 _dev/window-v2-guide.py → sian-ref/softcartoon/window-v2/guide_*.png · style_*.png
# 오른벽용(왼쪽이 높음). 각도는 방과 같은 2:1. 유리 비율은 지금 조각(open.json)과 같게 — 받은 뒤 자리 숫자를 안 바꾸려고.
# 바탕·유리 모두 초록(#00B140): 예전 자홍 유리는 창틀에 분홍으로 번졌다. 프롬프트는 같은 폴더 hq walson/WINDOW_V2_PROMPTS.md
import math, os
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'window-v2'); KIT = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open')
G = (0, 177, 64); LINE = (112, 82, 66); S = 2048; Q5 = math.sqrt(5)
FRONT, TOP, SIDE, INNER, SILL = (246, 238, 220), (252, 247, 234), (222, 208, 182), (232, 220, 196), (240, 230, 208)

def ring(w, h, m, arch, n=48):   # 유리(m=0)·창틀 바깥(m>0) 테두리 점: 왼쪽 아래 → 왼쪽 위 → 오른쪽 위 → 오른쪽 아래
    if not arch: return [(-m, -m), (-m, h + m), (w + m, h + m), (w + m, -m)]
    r = w / 2; c = h - r
    return [(-m, -m)] + [(r - (r + m) * math.cos(math.pi * i / n), c + (r + m) * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(w + m, -m)]

def window(name, w, h, m, arch=False, bars=False):
    D = .1; a, b = ring(w, h, 0, arch), ring(w, h, m, arch); f = []
    # 창틀 두께: 윗면·오른쪽 옆면(뒤 d=0 → 앞 d=D). 아치는 띠를 잘게
    back = [(u, v, 0) for u, v in b]; f.append((SIDE, back))
    if arch:
        hull = []
        for i in range(1, len(b) - 1):
            (u1, v1), (u2, v2) = b[i], b[i + 1]
            hull.append([(u1, v1, 0), (u2, v2, 0), (u2, v2, D), (u1, v1, D)])
        f += [('arch', q) for q in hull]
    else:
        f.append((TOP, [(-m, h + m, 0), (w + m, h + m, 0), (w + m, h + m, D), (-m, h + m, D)]))
        f.append((SIDE, [(w + m, h + m, 0), (w + m, -m, 0), (w + m, -m, D), (w + m, h + m, D)]))
    f.append((FRONT, [(u, v, D) for u, v in b]))
    # 유리 구멍 안: 왼쪽 안쪽 면·아래 안쪽 면이 보임 → 유리(뒤, d=.03)를 앞 구멍 안으로 자름
    f.append((INNER, [(u, v, D) for u, v in a]))
    f.append(('glass', a))
    if bars: f.append(('bars', a))
    s = .06; e = .18   # 창턱
    L, R, t, bt = -m - s, w + m + s * .4, -m * .55, -m * .55 - .1
    f += [(TOP, [(L, t, D * .9), (R, t, D * .9), (R, t, e), (L, t, e)]), (SIDE, [(R, t, 0), (R, bt, 0), (R, bt, e), (R, t, e)]), (SILL, [(L, t, e), (R, t, e), (R, bt, e), (L, bt, e)])]
    render(name, f, D, w, h)

def render(name, faces, D, w, h):
    def p(u, v, d): return (2 * (u - d) / Q5, (u + d) / Q5 - v)
    allp = [p(*q) for c, f in faces if c not in ('glass', 'bars') for q in f]
    x0, x1 = min(a for a, _ in allp), max(a for a, _ in allp); y0, y1 = min(b for _, b in allp), max(b for _, b in allp)
    k = S * .82 / max(x1 - x0, y1 - y0); ox, oy = (S - k * (x0 + x1)) / 2, (S - k * (y0 + y1)) / 2
    P = lambda q: (ox + k * p(*q)[0], oy + k * p(*q)[1])
    im = Image.new('RGB', (S, S), G); d = ImageDraw.Draw(im); W = 9
    def poly(col, q, line=True):
        q = [P(t) for t in q]; d.polygon(q, fill=col)
        if line: d.line(q + [q[0], q[1]], fill=LINE, width=W, joint='curve')
    for col, f in faces:
        if col == 'arch': poly(TOP if f[1][0] < w * .8 else SIDE, f, False); d.line([P(f[0]), P(f[1])], fill=LINE, width=W)
        elif col == 'glass':
            m1 = Image.new('L', (S, S), 0); ImageDraw.Draw(m1).polygon([P((u, v, D)) for u, v in f], fill=255)
            lay = im.copy(); l = ImageDraw.Draw(lay)
            q = [P((u, v, .02)) for u, v in f]; l.polygon(q, fill=G); l.line(q + [q[0], q[1]], fill=LINE, width=W, joint='curve')
            for u, v in (f[0],): l.line([P((u, v, .02)), P((u, v, D))], fill=LINE, width=W)
            im.paste(lay, (0, 0), m1); d = ImageDraw.Draw(im)
            q = [P((u, v, D)) for u, v in f]; d.line(q + [q[0], q[1]], fill=LINE, width=W, joint='curve')
        elif col == 'bars':
            t = .03; m1 = Image.new('L', (S, S), 0); ImageDraw.Draw(m1).polygon([P((u, v, .05)) for u, v in f], fill=255)
            lay = im.copy(); l = ImageDraw.Draw(lay)
            for q in ([(-.1, h * .62 - t, .05), (w + .1, h * .62 - t, .05), (w + .1, h * .62 + t, .05), (-.1, h * .62 + t, .05)],
                      [(w / 2 - t, -.1, .05), (w / 2 + t, -.1, .05), (w / 2 + t, h + .1, .05), (w / 2 - t, h + .1, .05)]):
                q = [P(x) for x in q]; l.polygon(q, fill=FRONT); l.line(q + [q[0], q[1]], fill=LINE, width=W)
            im.paste(lay, (0, 0), m1); d = ImageDraw.Draw(im)
        else: poly(col, f)
    im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, name + '.png'), optimize=True)

window('guide_1_big', 1.62, .81, .1)
window('guide_2_small', .6, .78, .08)
window('guide_3_tall', .6, 1.59, .08)
window('guide_4_arch', .6, .95, .08, True, True)

# 좁은 창 커튼 — 봉 1.22칸, 묶지 않고 곧게 2칸 길이(가운데 주름이 곧아야 앱이 길이를 줄여 작은·아치 창에도 씀)
def curtain():
    p = lambda u, h: (2 * u / Q5, u / Q5 - h)
    r, H = 1.22, 2.0; k = S * .82 / (r / Q5 + H + .12); ox = (S - k * 2 * r / Q5) / 2; oy = S * .09 + k * .06
    P = lambda u, h: (ox + k * p(u, h)[0], oy + k * p(u, h)[1])
    im = Image.new('RGB', (S, S), G); d = ImageDraw.Draw(im); wood = (206, 150, 108)
    d.line([P(0, 0), P(r, 0)], fill=LINE, width=52); d.line([P(0, 0), P(r, 0)], fill=wood, width=34)
    for u in (0, r):
        x, y = P(u, 0); d.ellipse([x - 48, y - 48, x + 48, y + 48], fill=wood, outline=LINE, width=9)
    for a in (.09, r - .09 - .3):
        b = a + .3; n = 4; top = [P(a + (b - a) * i / 24, .05 + .012 * abs(math.sin(i / 24 * n * math.pi))) for i in range(25)]
        bot = [P(a + (b - a) * i / 24, -H - .025 * abs(math.sin(i / 24 * n * math.pi))) for i in range(24, -1, -1)]
        q = top + bot; d.polygon(q, fill=FRONT); d.line(q + [q[0], q[1]], fill=LINE, width=9, joint='curve')
        for i in range(1, n): d.line([P(a + (b - a) * i / n, -.03), P(a + (b - a) * i / n, -H + .02)], fill=(196, 172, 140), width=8)
    im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'guide_5_curtain.png'), optimize=True)
curtain()

for src, name in (('win_dome_R', 'style_window'), ('cur_open_R', 'style_curtain')):   # 화풍 견본 — 앱에 있는 좋은 조각을 초록 위에
    a = Image.open(os.path.join(KIT, src + '.webp')).convert('RGBA'); im = Image.new('RGBA', (1024, 1024), G + (255,))
    im.alpha_composite(a, ((1024 - a.width) // 2, (1024 - a.height) // 2)); im.convert('RGB').save(os.path.join(OUT, name + '.png'), optimize=True)
