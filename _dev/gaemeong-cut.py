#!/usr/bin/env python3
"""개멍 자세 판(초록 바탕 3x2) → 견종마다 한 장 + gaemeong-data.js (2026-12-28).

저장소 맨 위에서:  python3 _dev/gaemeong-cut.py
판: sian-ref/gaemeong/<견종>_sheet.webp — 칸 차례 brace(버티기) look(돌아보기) pull(끌기) / pee(다리 들기) kick(뒷발차기) sitback(뒤통수 앉기)
크기는 왈왈광장 컷(plaza-data.js, 앉은 키 200점)에 맞춘다 — 돌아보기 칸의 어깨~발 높이를 광장 서기 컷과 같게.
모든 컷은 발바닥이 아래 끝, 오른쪽을 본다. 칸마다 가장 큰 덩어리만 남긴다(구석의 생성기 표시·떨어진 점 버림).
"""
import glob, json, os, re
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = ['brace', 'look', 'pull', 'pee', 'kick', 'sitback']
UNIT = 200
PAD = 2


def key(im):
    """초록 바탕을 투명으로 — 가장자리는 초록기만큼 반투명, 남은 초록 물은 뺀다."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(r, b)
    d = g - mx
    alpha = np.clip(1 - (d - 25) / 70, 0, 1)          # 초록이 25 넘게 앞서면 흐려지기 시작, 95면 완전 투명
    g2 = np.where(d > 8, mx + 8, g)
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    return out


def biggest(rgba):
    m = rgba[..., 3] > 40
    lab, n = ndi.label(m)
    if n == 0:
        return None
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = lab == (int(np.argmax(sizes)) + 1)
    keep = ndi.binary_dilation(keep, iterations=3)      # 반투명 가장자리까지
    rgba = rgba.copy()
    rgba[~keep, 3] = 0
    ys, xs = np.where(rgba[..., 3] > 8)
    return Image.fromarray(rgba).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def plaza_stand_h(breed):
    src = open(os.path.join(ROOT, 'plaza-data.js'), encoding='utf-8').read()
    m = re.search(r'^\s*' + re.escape(breed) + r': (\{.*\}),?\s*$', src, re.M)
    return json.loads(m.group(1))['cuts']['stand'][3]


def body_h(im):
    """꼬리·귀를 뺀 몸 높이 — 가운데 절반 너비에서 가장 높은 곳부터 발끝까지."""
    a = np.asarray(im)[..., 3] > 40
    w = a.shape[1]
    mid = a[:, w // 4: w * 3 // 4]
    ys = np.where(mid.any(axis=1))[0]
    return a.shape[0] - ys.min()


out = {'unit': UNIT, 'breeds': {}}
for path in sorted(glob.glob(os.path.join(ROOT, 'sian-ref/gaemeong/*_sheet.webp'))):
    breed = os.path.basename(path)[:-len('_sheet.webp')]
    if breed in ('hand', 'props', 'passers'):   # 자홍 바탕 판은 아래에서 따로
        continue
    sheet = Image.open(path)
    W, H = sheet.size
    rgba = key(sheet)
    cells = []
    for i in range(6):
        cx, cy = i % 3, i // 3
        cells.append(biggest(rgba[cy * H // 2:(cy + 1) * H // 2, cx * W // 3:(cx + 1) * W // 3]))
    # 광장 서기 컷과 같은 축척 — 원본 서기 그림(icons/soft/<견종>/pose9/stand.webp)의 몸 높이와 돌아보기 칸의 몸 높이를 맞춘다
    ref = Image.open(os.path.join(ROOT, 'icons/soft', breed, 'pose9/stand.webp')).convert('RGBA')
    k = (plaza_stand_h(breed) / ref.height) * body_h(ref) / body_h(cells[1])
    cuts, x, hmax, tiles = {}, 0, 0, []
    for name, c in zip(NAMES, cells):
        w, h = max(1, round(c.width * k)), max(1, round(c.height * k))
        p = np.asarray(c).astype(np.float32)
        p[..., :3] *= p[..., 3:4] / 255                 # 미리 곱한 알파로 줄여야 테가 안 생김
        t = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'))
        tiles.append((x, Image.fromarray(t)))
        cuts[name] = [x, 0, w, h]
        x += w + PAD
        hmax = max(hmax, h)
    atlas = Image.new('RGBA', (x - PAD, hmax), (0, 0, 0, 0))
    for (tx, t) in tiles:
        atlas.paste(t, (tx, 0))
    atlas.save(os.path.join(ROOT, 'icons/gaemeong', breed + '.webp'), quality=90, method=6)
    out['breeds'][breed] = {'cuts': cuts}
    print(breed, 'k=%.3f' % k, atlas.size, cuts)

with open(os.path.join(ROOT, 'gaemeong-data.js'), 'w', encoding='utf-8') as f:
    f.write('// 개멍 자세 컷 자리 — _dev/gaemeong-cut.py가 만든다(손으로 고치지 않음). 크기는 plaza-data.js와 같은 축척.\n')
    f.write('window.GAEMEONG_DATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')


# ── 자홍 바탕 판(지나가는 것들 · 길가 물건 · 내 손) → 한 장씩 icons/gaemeong/<이름>.webp, 동네 길 바탕 ──
def key_magenta(im):
    """자홍(#FF00FF) 바탕을 투명으로 — 가장자리는 섞인 만큼 반투명, 섞인 자홍은 덜어 낸다."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = np.minimum(r, b) - g
    alpha = np.clip(1 - (d - 30) / 80, 0, 1)
    al = np.maximum(alpha, 0.02)[..., None]
    rgb = np.clip((a - (1 - al) * np.array([255, 0, 255], np.float32)) / al, 0, 255)
    return np.dstack([rgb, alpha * 255]).astype(np.uint8)


def group(rgba, gap=14):
    """가까이 붙은 덩어리들을 한 물건으로 — 가장 큰 무리만(구석의 생성기 표시 버림)."""
    m = rgba[..., 3] > 40
    lab, n = ndi.label(ndi.binary_dilation(m, iterations=gap))
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = lab == (int(np.argmax(sizes)) + 1)
    rgba = rgba.copy()
    rgba[~keep, 3] = 0
    ys, xs = np.where(rgba[..., 3] > 8)
    return Image.fromarray(rgba).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


SHEETS = [
    ('passers_sheet', 3, 2, ['bike', 'kid', 'jogger', 'delivery', 'pigeon', 'pigeon_fly']),
    ('props_sheet', 3, 2, ['cart', 'hydrant', 'trash', 'tree', 'pots', 'sign']),
    ('hand_sheet', 2, 1, ['hand_hold', 'hand_pull']),
]
sizes = {}
for sheet, nx, ny, names in SHEETS:
    path = os.path.join(ROOT, 'sian-ref/gaemeong', sheet + '.webp')
    if not os.path.exists(path):
        continue
    im = Image.open(path)
    W, H = im.size
    rgba = key_magenta(im)
    for i, name in enumerate(names):
        cx, cy = i % nx, i // nx
        c = group(rgba[cy * H // ny:(cy + 1) * H // ny, cx * W // nx:(cx + 1) * W // nx])
        c.save(os.path.join(ROOT, 'icons/gaemeong', name + '.webp'), quality=90, method=6)
        sizes[name] = list(c.size)
print(sizes)

# 동네 길 바탕 — 오른쪽 아래 생성기 표시만 옆 풀밭으로 덮는다(그림은 그대로)
bgp = os.path.join(ROOT, 'sian-ref/gaemeong/street_bg.webp')
if os.path.exists(bgp):
    bg = Image.open(bgp).convert('RGB')
    x0, y0, x1, y1 = 1860, 730, 1985, 857
    patch = bg.crop((x0 - 420, y0, x1 - 420, y1))
    mask = Image.new('L', patch.size, 0)
    mask.paste(255, (10, 28, patch.width - 4, patch.height))
    from PIL import ImageFilter
    bg.paste(patch, (x0, y0), mask.filter(ImageFilter.GaussianBlur(5)))
    bg.save(os.path.join(ROOT, 'icons/gaemeong/bg-street.webp'), quality=90, method=6)
    print('bg', bg.size)
