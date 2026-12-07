# 표정 판 3×3(초록 바탕, PROMPTS.md ⑮) → 칸 아홉 장, 몸 자리를 맞춰 같은 크기 판에 (12/07 가르시아 "시안줘봐")
#   python3 _dev/expr-sheet-cut.py sian-ref/expr/pom_1.webp pom   → sian-ref/expr/pom/<칸>.webp + pos.json
#   python3 _dev/expr-sheet-cut.py sian-ref/expr/yorkie_4.webp yorkie 1.95   ← 셋째 = 키우기 배율(작게 온 판을 포메 판과 비슷한 크기로)
# 칸 차례: base happy oops / proud tilt tired / bark sulk sleepy
# 칸 경계는 초록 줄(세로·가로로 개가 없는 곳)에서 찾고, 칸마다 가장 큰 덩어리만(제미나이 별 표시·떨어진 반짝이 버림).
# 맞추기: 발 끝(맨 아래)과 몸 아래쪽(아래 35%) 가운데를 모든 칸에서 같은 점에 — 칸 통째로 갈아 끼워도 몸이 안 튐.
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

NAMES = ['base', 'happy', 'oops', 'proud', 'tilt', 'tired', 'bark', 'sulk', 'sleepy']
src, name = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = Image.open(os.path.join(ROOT, src)).convert('RGB')
if len(sys.argv) > 3:
    f = float(sys.argv[3]); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
rgb = np.asarray(im).astype(np.int16)
H, W = rgb.shape[:2]
r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
green = (g_ - np.maximum(r_, b_)) > 60
fg = ~green


def splits(prof, n, total):
    # 개가 없는 줄(prof==0)의 긴 구간 가운데를 경계로, n-1개
    empty = prof < 3
    runs, s = [], None
    for i, e in enumerate(empty):
        if e and s is None: s = i
        if (not e or i == len(empty) - 1) and s is not None:
            end = i if not e else i + 1
            if s > 0 and end < len(empty): runs.append((end - s, (s + end) // 2))
            s = None
    runs.sort(reverse=True)
    cuts = sorted(c for _, c in runs[:n - 1])
    return [0] + cuts + [total]


cells = []
xs_ = splits(fg.sum(0), 3, W)
ys_ = splits(fg.sum(1), 3, H)
for k in range(9):
    r, c = divmod(k, 3)
    y0, y1, x0, x1 = ys_[r], ys_[r + 1], xs_[c], xs_[c + 1]
    m = fg[y0:y1, x0:x1]
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    sizes = ndi.sum(np.ones_like(lab), lab, np.arange(1, n + 1))
    dog = lab == (int(np.argmax(sizes)) + 1)
    # 다리 사이 갇힌 초록 구멍은 투명으로 두고, 그 밖의 작은 구멍(눈 반짝이 등)만 메움
    holes = ndi.binary_fill_holes(dog) & ~dog
    hl, hk = ndi.label(holes)
    if hk:
        hs = ndi.sum(np.ones_like(hl), hl, np.arange(1, hk + 1))
        dog |= np.isin(hl, [i + 1 for i, v in enumerate(hs) if v <= 60]) & ~green[y0:y1, x0:x1]
    piece = rgb[y0:y1, x0:x1].copy()
    # 가장자리 초록 번짐: 초록을 빨강·파랑 큰 쪽까지 눌러 줌, 가장자리 한 줄은 반투명
    edge = dog & ~ndi.binary_erosion(dog)
    gp = piece[..., 1]; mx = np.maximum(piece[..., 0], piece[..., 2])
    spill = dog & (gp > mx + 10)
    piece[..., 1] = np.where(spill, mx + 10, gp)
    a = np.where(dog, 255, 0).astype(np.uint8)
    a[edge] = 150
    ys, xs = np.where(dog)
    bot = ys.max(); top = ys.min()
    low = dog[int(bot - .35 * (bot - top)):bot + 1]
    lx = np.where(low.any(0))[0]
    cells.append(dict(rgba=np.dstack([piece.clip(0, 255).astype(np.uint8), a]), bot=int(bot), cx=float((lx.min() + lx.max()) / 2),
                      top=int(top), left=int(xs.min()), right=int(xs.max())))

# 모든 칸을 같은 판에: 기준점(발 끝·몸 가운데)에서 위·아래·좌·우로 가장 먼 것 + 여백
up = max(c['bot'] - c['top'] for c in cells); lf = max(c['cx'] - c['left'] for c in cells); rt = max(c['right'] - c['cx'] for c in cells)
pad = 12
CW, CH = int(lf + rt + 2 * pad), int(up + 2 * pad)
ax, ay = int(lf + pad), int(up + pad)   # 판 안 기준점
out = os.path.join(ROOT, 'sian-ref', 'expr', name); os.makedirs(out, exist_ok=True)
info = {'w': CW, 'h': CH, 'ax': ax, 'ay': ay, 'cells': {}}
for nm, c in zip(NAMES, cells):
    canvas = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    canvas.paste(Image.fromarray(c['rgba'], 'RGBA'), (int(round(ax - c['cx'])), int(ay - c['bot'])), Image.fromarray(c['rgba'], 'RGBA'))
    canvas.save(os.path.join(out, nm + '.webp'), quality=92)
    info['cells'][nm] = {'top': int(ay - (c['bot'] - c['top']))}
    print(nm, 'bot', c['bot'], 'cx', round(c['cx']), 'h', c['bot'] - c['top'])
json.dump(info, open(os.path.join(out, 'pos.json'), 'w'))
print('판', CW, 'x', CH, '기준점', ax, ay, '칸 경계 x', xs_, 'y', ys_)
