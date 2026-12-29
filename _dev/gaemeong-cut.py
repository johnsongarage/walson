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
    if breed in ('hand', 'props', 'passers', 'plants', 'town', 'far', 'owner') or re.match(r'legs\d$', breed) or re.search(r'_(back|act\d?|mood|run)$', breed):   # 자홍 바탕 판 · 뒷모습·몸짓·기분 판은 아래에서 따로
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
    ('plants_sheet', 3, 2, ['zelkova', 'ginkgo', 'sapling', 'shrub', 'pampas', 'cosmos']),   # 12/29 길가 나무·풀
    ('town_sheet', 3, 2, ['house', 'shop', 'pavilion', 'bowl', 'leaves', 'fence']),            # 12/29 길가 동네 것들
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

# 물그릇(12/29 "물그릇의 크기를 줄여서라도 고개 숙이고 먹는 장면") — 받침 다리를 떼고 수도꼭지 기둥(tap)과 그릇(basin)으로 나눈다.
#   화면에서는 기둥 → 개 → 그릇 순으로 겹쳐, 고개 숙인 개의 코끝이 그릇 앞벽 뒤로 들어가 보인다
bw = os.path.join(ROOT, 'icons/gaemeong/bowl.webp')
if os.path.exists(bw):
    b = Image.open(bw).convert('RGBA')
    if b.size == (358, 343):
        b.crop((140, 0, 218, 150)).save(os.path.join(ROOT, 'icons/gaemeong/tap.webp'), quality=90, method=6)
        b.crop((0, 146, 358, 300)).save(os.path.join(ROOT, 'icons/gaemeong/basin.webp'), quality=90, method=6)
        print('tap (78, 150) basin (358, 154)')
    os.remove(bw)

# 내 손잡이 — 빨강을 민트로(12/29 "지금은 목줄이 빨간색인데 민트로 해줘 덜 정치적이여보여야해"). 빨간 덩어리 가운데 가장 큰 것(손잡이 고리)만, 손 테두리의 붉은 선은 그대로
def mint_handle(path):
    import colorsys
    from PIL import ImageFilter
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    d = np.maximum(mx - mn, 1e-6)
    r, g_, b_ = a[..., 0], a[..., 1], a[..., 2]
    hue = np.where(mx == r, ((g_ - b_) / d) % 6, np.where(mx == g_, (b_ - r) / d + 2, (r - g_) / d + 4)) * 60
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    red = (a[..., 3] > 0.3) & (sat > 0.42) & ((hue < 14) | (hue > 345))
    core = ndi.binary_erosion(red, iterations=5)
    lab, n = ndi.label(core)
    if n == 0:
        return
    big = lab == (int(np.argmax(ndi.sum(core, lab, range(1, n + 1)))) + 1)
    m = ndi.binary_dilation(big, iterations=8) & (red | ndi.binary_dilation(big, iterations=6))
    v = mx
    hsv = np.stack([np.full_like(v, 163 / 360), np.clip(sat * 0.78, 0, 1), np.clip(v * 1.06 + 0.02, 0, 1)], -1)
    i = np.floor(hsv[..., 0] * 6).astype(int) % 6
    f = hsv[..., 0] * 6 - np.floor(hsv[..., 0] * 6)
    pq, q, t = hsv[..., 2] * (1 - hsv[..., 1]), hsv[..., 2] * (1 - f * hsv[..., 1]), hsv[..., 2] * (1 - (1 - f) * hsv[..., 1])
    vv = hsv[..., 2]
    rgb = np.select([(i == k)[..., None] for k in range(6)], [np.stack(c, -1) for c in ((vv, t, pq), (q, vv, pq), (pq, vv, t), (pq, q, vv), (t, pq, vv), (vv, pq, q))])
    w = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[..., None] / 255
    a[..., :3] = a[..., :3] * (1 - w) + rgb * w
    Image.fromarray((a * 255).round().astype(np.uint8), 'RGBA').save(path, quality=92, method=6)
    print('mint', os.path.basename(path), int(m.sum()))


for hn in ('hand_hold', 'hand_pull'):
    hp_ = os.path.join(ROOT, 'icons/gaemeong', hn + '.webp')
    if os.path.exists(hp_):
        mint_handle(hp_)

# 벤치(12/29 "벤치도 방향이 어색해") — 길 왼쪽에 길과 나란히 놓여 길 쪽을 보는 벤치를 끝에서 본 한 장. 오른쪽은 뒤집어 쓴다
bs = os.path.join(ROOT, 'sian-ref/gaemeong/bench_ref.webp')
if os.path.exists(bs):
    b = group(key_magenta(Image.open(bs)))
    b = b.resize((round(b.width * 720 / b.height), 720), Image.LANCZOS)
    b.save(os.path.join(ROOT, 'icons/gaemeong/bench.webp'), quality=90, method=6)
    print('bench', b.size)

# 다른 견주(12/29) — 손 판: 내 왼손 흔들기 둘 · 쓰레기통 · 옆에 선 사람의 손 셋
ownp = os.path.join(ROOT, 'sian-ref/gaemeong/owner_sheet.webp')
if os.path.exists(ownp):
    im = Image.open(ownp)
    W, H = im.size
    rgba = key_magenta(im)
    rgba[int(H * 0.889):, int(W * 0.9275):, 3] = 0   # 생성기 표시
    rgba[int(H * 0.909):, :W // 3, 3] = 0            # 줄 쥔 손 — 고리 아래로 늘어진 줄은 자른다(줄은 코드가 개까지 긋는다)
    rgba[int(H * 0.909):, 2 * W // 3:, 3] = 0
    for i, name in enumerate(['wave0', 'wave1', 'bin', 'ohand_navy', None, 'ohand_gray']):   # 다섯째 칸(옆 사람이 흔드는 손)은 안 쓴다
        if not name:
            continue
        cx, cy = i % 3, i // 3
        c = group(rgba[cy * H // 2:(cy + 1) * H // 2, cx * W // 3:(cx + 1) * W // 3])
        c.save(os.path.join(ROOT, 'icons/gaemeong', name + '.webp'), quality=90, method=6)
        print(name, c.size)

# 다른 견주 다리 — 한 사람이 한 줄(서기 · 왼발 · 오른발) → legs<N>.webp 세 칸 띠. 허리 가운데를 맞추고, 허리 위는 흐려 지운다
ln = 0
for sheet in ('legs1_sheet', 'legs2_sheet', 'legs3_sheet'):
    path = os.path.join(ROOT, 'sian-ref/gaemeong', sheet + '.webp')
    if not os.path.exists(path):
        continue
    im = Image.open(path)
    W, H = im.size
    rgba = key_magenta(im)
    rgba[int(H * 0.889):, int(W * 0.9275):, 3] = 0
    for row in range(2):
        fr = [group(rgba[row * H // 2:(row + 1) * H // 2, c * W // 3:(c + 1) * W // 3]) for c in range(3)]
        mid = []
        for f in fr:
            xs = np.where(np.asarray(f)[:12, :, 3] > 60)[1]
            mid.append((xs.min() + xs.max()) / 2)
        half = int(max(max(m, f.width - m) for m, f in zip(mid, fr))) + 2
        hh = max(f.height for f in fr)
        strip = Image.new('RGBA', (half * 2 * 3, hh), (0, 0, 0, 0))
        for i, (f, m) in enumerate(zip(fr, mid)):
            strip.paste(f, (i * half * 2 + half - int(round(m)), hh - f.height))
        a = np.asarray(strip).copy()
        a[..., 3] = (a[..., 3] * np.clip(np.arange(hh) / (0.2 * hh), 0, 1)[:, None]).astype(np.uint8)
        Image.fromarray(a).save(os.path.join(ROOT, 'icons/gaemeong', 'legs%d.webp' % ln), quality=90, method=6)
        print('legs%d' % ln, strip.size)
        ln += 1

# 먼 풍경 띠(12/29) — 하늘은 비워 받았다(하늘빛은 코드가 때에 맞춰 칠한다). 오른쪽 아래 생성기 표시는 잘라 낸다
farp = os.path.join(ROOT, 'sian-ref/gaemeong/far_sheet.webp')
if os.path.exists(farp):
    fr = key_magenta(Image.open(farp))
    fr = fr[:, :1850]
    ys = np.where((fr[..., 3] > 8).any(axis=1))[0]
    far = Image.fromarray(fr).crop((0, max(0, ys.min() - 2), fr.shape[1], fr.shape[0]))
    far.save(os.path.join(ROOT, 'icons/gaemeong/far.webp'), quality=88, method=6)
    print('far', far.size)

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


# ── 뒷모습 판(초록 3x2, 12/29) — sian-ref/gaemeong/<견종>_back_sheet.webp → icons/gaemeong/<견종>_back.webp ──
# 칸 차례: bw0 bw1 bw2(뒤에서 본 걷기) / bw3(걷다 고개 돌림) lookback(돌아보기) bpull(앞으로 끌기)
# 크기: 걷기 세 칸의 키(머리 끝~발)를 광장 서기 컷 키와 같게.
BACK = ['bw0', 'bw1', 'bw2', 'bw3', 'lookback', 'bpull']
BACK_NECK = {'bw0': [0, 0.78], 'bw1': [0, 0.78], 'bw2': [0, 0.78], 'bw3': [-0.03, 0.76], 'lookback': [0.05, 0.69], 'bpull': [0, 0.8]}
out['back'] = {}
for path in sorted(glob.glob(os.path.join(ROOT, 'sian-ref/gaemeong/*_back_sheet.webp'))):
    breed = os.path.basename(path)[:-len('_back_sheet.webp')]
    sheet = Image.open(path)
    W, H = sheet.size
    rgba = key(sheet)
    cells = [biggest(rgba[(i // 3) * H // 2:(i // 3 + 1) * H // 2, (i % 3) * W // 3:(i % 3 + 1) * W // 3]) for i in range(6)]
    k = plaza_stand_h(breed) / float(np.median([body_h(c) for c in cells[:3]]))
    cuts, x, hmax, tiles = {}, 0, 0, []
    for name, c in zip(BACK, cells):
        w, h = max(1, round(c.width * k)), max(1, round(c.height * k))
        p = np.asarray(c).astype(np.float32)
        p[..., :3] *= p[..., 3:4] / 255
        tiles.append((x, Image.fromarray(np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')))))
        cuts[name] = [x, 0, w, h]
        x += w + PAD
        hmax = max(hmax, h)
    atlas = Image.new('RGBA', (x - PAD, hmax), (0, 0, 0, 0))
    for (tx, t) in tiles:
        atlas.paste(t, (tx, 0))
    atlas.save(os.path.join(ROOT, 'icons/gaemeong', breed + '_back.webp'), quality=90, method=6)
    out['back'][breed] = {'cuts': cuts}
    print(breed, 'back k=%.3f' % k, atlas.size, cuts)


# ── 몸짓 판 둘(초록 3x2, 12/29) — <견종>_act_sheet.webp + <견종>_act2_sheet.webp → icons/gaemeong/<견종>_act.webp ──
# act:  shake0 shake1(부르르 털기 — 번갈아) scratch(귀 긁기) / yawn(하품) airsniff(허공 킁킁) alert(귀 쫑긋 얼어붙기)
# act2: tilt(갸웃·정면) pant(헥헥·정면) sneeze(재채기) / dig(땅 파기) rollrub(등 비비기) flat(납작 엎드리기·뒤)
# 크기: 서 있는 옆모습 칸의 등 높이를 원본 서기 그림의 등 높이와 같게.
ACT = ['shake0', 'shake1', 'scratch', 'yawn', 'airsniff', 'alert']
ACT2 = ['tilt', 'pant', 'sneeze', 'dig', 'rollrub', 'flat']
ACT3 = ['shakeL', 'shakeC', 'shakeR', 'sniffa', 'sniffb', 'drink']   # 12/29 셋째 판: 털기 앞모습(고개 왼쪽·가운데·오른쪽) / 옆모습 킁킁 둘 · 물 마시기
ACT4 = ['liep0', 'liep1', 'liep2', 'pant0', 'pant1', 'pant2']         # 12/29 넷째 판: 엎드려 헥헥 셋(혀 조금 · 길게 · 눈 감고) / 서서 헥헥 셋
ACT_NECK = {'liep0': [-0.17, 0.45], 'liep1': [-0.17, 0.45], 'liep2': [-0.17, 0.45], 'pant0': [-0.2, 0.55], 'pant1': [-0.2, 0.55], 'pant2': [-0.2, 0.55],
            'shakeL': [0, 0.5], 'shakeC': [0, 0.5], 'shakeR': [0, 0.5], 'sniffa': [0.1, 0.78], 'sniffb': [0.1, 0.78], 'drink': [0.1, 0.78],
            'shake0': [0.06, 0.63], 'shake1': [0.06, 0.63], 'scratch': [0.0, 0.47], 'yawn': [0.04, 0.6], 'airsniff': [0.16, 0.7], 'alert': [0.16, 0.7],
            'tilt': [0.05, 0.5], 'pant': [0.04, 0.5], 'sneeze': [0.12, 0.72], 'dig': [0.1, 0.5], 'rollrub': [0.2, 0.45], 'flat': [0.0, 0.68]}


def back_h(im):
    """옆모습(오른쪽 봄)의 등 높이 — 꼬리·머리를 뺀 등 가운데에서 발끝까지."""
    a = np.asarray(im)[..., 3] > 40
    h, w = a.shape
    top = np.where(a.any(axis=0), a.argmax(axis=0), h)
    return h - float(np.median(top[int(w * 0.32):int(w * 0.48)]))


def cells_of(path):
    sheet = Image.open(path)
    W, H = sheet.size
    rgba = key(sheet)
    return [biggest(rgba[(i // 3) * H // 2:(i // 3 + 1) * H // 2, (i % 3) * W // 3:(i % 3 + 1) * W // 3]) for i in range(6)]


def same_feet(cells):
    """제자리에서 번갈아 보일 컷들 — 발 자리가 안 움직이게 같은 크기 판에 발 가운데를 맞춰 놓는다."""
    feet = []
    for c in cells:
        a = np.asarray(c)[..., 3] > 40
        xs = np.where(a[int(a.shape[0] * 0.92):].any(axis=0))[0]
        feet.append((xs.min() + xs.max()) / 2)
    L = max(feet)
    Rr = max(c.width - f for c, f in zip(cells, feet))
    Hh = max(c.height for c in cells)
    out_ = []
    for c, f in zip(cells, feet):
        im = Image.new('RGBA', (int(round(L + Rr)), Hh), (0, 0, 0, 0))
        im.paste(c, (int(round(L - f)), Hh - c.height))
        out_.append(im)
    return out_


def pack(named, dst):
    """(이름, 그림, 배율) 목록 → 한 줄 아틀라스. 컷 자리 dict를 돌려준다."""
    cuts, x, hmax, tiles = {}, 0, 0, []
    for name, c, k in named:
        w, h = max(1, round(c.width * k)), max(1, round(c.height * k))
        p = np.asarray(c).astype(np.float32)
        p[..., :3] *= p[..., 3:4] / 255
        tiles.append((x, Image.fromarray(np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')))))
        cuts[name] = [x, 0, w, h]
        x += w + PAD
        hmax = max(hmax, h)
    atlas = Image.new('RGBA', (x - PAD, hmax), (0, 0, 0, 0))
    for (tx, t) in tiles:
        atlas.paste(t, (tx, 0))
    atlas.save(dst, quality=90, method=6)
    return cuts


out['act'] = {}
for path in sorted(glob.glob(os.path.join(ROOT, 'sian-ref/gaemeong/*_act_sheet.webp'))):
    breed = os.path.basename(path)[:-len('_act_sheet.webp')]
    ref = Image.open(os.path.join(ROOT, 'icons/soft', breed, 'pose9/stand.webp')).convert('RGBA')
    want = plaza_stand_h(breed) / ref.height * back_h(ref)                      # 광장 축척에서 등 높이(점)
    a = cells_of(path)
    k1 = want / float(np.median([back_h(a[i]) for i in (0, 1, 4, 5)]))
    named = [(n, c, k1) for n, c in zip(ACT, a)]
    p2 = path.replace('_act_sheet', '_act2_sheet')
    if os.path.exists(p2):
        b = cells_of(p2)
        k2 = want / back_h(b[2])                                                 # 재채기 칸(서 있는 옆모습)
        named += [(n, c, k2) for n, c in zip(ACT2, b)]
    p3 = path.replace('_act_sheet', '_act3_sheet')
    if os.path.exists(p3):
        c3 = cells_of(p3)
        k3 = want / float(np.median([back_h(x) for x in c3[3:]]))                # 아랫줄(옆모습)의 등 높이
        named += [(n, c, k3) for n, c in zip(ACT3, same_feet(c3[:3]) + same_feet(c3[3:]))]
    p4 = path.replace('_act_sheet', '_act4_sheet')
    if os.path.exists(p4) and os.path.exists(p2):
        c4 = cells_of(p4)
        lie_h = json.loads(re.search(r'^\s*' + re.escape(breed) + r': (\{.*\}),?\s*$', open(os.path.join(ROOT, 'plaza-data.js'), encoding='utf-8').read(), re.M).group(1))['cuts']['lie'][3]
        kl = lie_h / float(np.median([x.height for x in c4[:3]]))               # 엎드린 줄 — 광장 엎드리기 컷과 같은 키
        kp = b[1].height * k2 / float(np.median([x.height for x in c4[3:]]))    # 서 있는 줄 — 둘째 판 헥헥 칸과 같은 키
        named += [(n, c, k) for n, c, k in zip(ACT4, same_feet(c4[:3]) + same_feet(c4[3:]), [kl] * 3 + [kp] * 3)]
    cuts = pack(named, os.path.join(ROOT, 'icons/gaemeong', breed + '_act.webp'))
    out['act'][breed] = {'cuts': cuts}
    print(breed, 'act k=%.3f' % k1, cuts)

# ── 기분별 뒷모습 걸음(초록 3x2, 12/29) — <견종>_mood_sheet.webp → icons/gaemeong/<견종>_mood.webp ──
# 윗줄 hw0 hw1 hw2(신난 걸음 — 꼬리 높이) / 아랫줄 tw0 tw1 tw2(지친 걸음 — 꼬리·고개 내림). 크기는 뒷모습 판과 같은 식(신난 줄의 키 = 광장 서기 키).
MOOD = ['hw0', 'hw1', 'hw2', 'tw0', 'tw1', 'tw2']
MOOD_NECK = {'hw0': [0, 0.78], 'hw1': [0, 0.78], 'hw2': [0, 0.78], 'tw0': [0, 0.8], 'tw1': [0, 0.8], 'tw2': [0, 0.8]}
out['mood'] = {}
for path in sorted(glob.glob(os.path.join(ROOT, 'sian-ref/gaemeong/*_mood_sheet.webp'))):
    breed = os.path.basename(path)[:-len('_mood_sheet.webp')]
    c = cells_of(path)
    k = plaza_stand_h(breed) / float(np.median([body_h(x) for x in c[:3]]))
    cuts = pack([(n, x, k) for n, x in zip(MOOD, c)], os.path.join(ROOT, 'icons/gaemeong', breed + '_mood.webp'))
    out['mood'][breed] = {'cuts': cuts}
    print(breed, 'mood k=%.3f' % k, cuts)


# ── 뒷모습 달리기(초록 3x2, 12/29 밤) — <견종>_run_sheet.webp → icons/gaemeong/<견종>_run.webp ──
# 윗줄 spot(뭔가 발견 — 굳음) crouch(뛰쳐나가기 직전 웅크림) brake(미끄러지며 멈춤) / 아랫줄 run0(등 모음) run1(뒷다리 차기) run2(공중). 배율은 뒷모습 판과 같다.
RUN = ['spot', 'crouch', 'brake', 'run0', 'run1', 'run2']
RUN_NECK = {'spot': [0.14, 0.76], 'crouch': [0.1, 0.8], 'brake': [0.1, 0.72], 'run0': [0.12, 0.8], 'run1': [0.05, 0.78], 'run2': [0.1, 0.78]}   # [컷 가운데에서 가로, 발바닥에서 위로]
out['run'] = {}
for path in sorted(glob.glob(os.path.join(ROOT, 'sian-ref/gaemeong/*_run_sheet.webp'))):
    breed = os.path.basename(path)[:-len('_run_sheet.webp')]
    k = plaza_stand_h(breed) / float(np.median([body_h(x) for x in cells_of(path.replace('_run_sheet', '_back_sheet'))[:3]]))
    cuts = pack([(n, x, k) for n, x in zip(RUN, cells_of(path))], os.path.join(ROOT, 'icons/gaemeong', breed + '_run.webp'))
    out['run'][breed] = {'cuts': cuts}
    print(breed, 'run k=%.3f' % k, cuts)


# ── 목줄 거는 자리(목덜미) — 견종·컷마다 그림에서 찾는다 ──
# 값: [가로(컷 가운데에서, 보는 쪽이 +, 컷 너비 대비), 세로(발바닥에서 위로, 컷 키 대비)]
FRONT = {'sit': 0.47, 'beg': 0.56, 'lie': 0.40}          # 정면 컷 — 턱 바로 아래 가운데
FIXED = {'sitback': None, 'belly': (0.12, 0.50), 'sleep': (0.10, 0.55)}


def nape(im):
    """옆모습(오른쪽 봄): 머리 꼭대기에서 뒤로 내려와 등이 시작되는 곳."""
    a = np.asarray(im)[..., 3] > 60
    h, w = a.shape
    top = np.where(a.any(axis=0), a.argmax(axis=0), h).astype(float)
    top = ndi.uniform_filter1d(top, max(3, w // 40))
    xs = np.arange(w)
    right = xs >= w * 0.5
    hx = int(xs[right][np.argmin(top[right])])                 # 머리(오른쪽 절반에서 가장 높은 곳)
    back = float(np.median(top[int(w * 0.28):int(w * 0.5)]))   # 등 높이
    if back <= top[hx] + h * 0.04:                             # 머리가 등보다 안 높다(킁킁) — 어깨 위
        x = int(w * 0.6)
    else:
        lim = top[hx] + (back - top[hx]) * 0.72
        x = hx
        while x > int(w * 0.3) and top[x] < lim:
            x -= 1
    y = top[x] + h * 0.05
    return [round((x - w / 2) / w, 3), round((h - y) / h, 3)]


def back_nape(im):
    """뒤통수 앉기: 머리 아래 목이 잘록한 곳 가운데."""
    a = np.asarray(im)[..., 3] > 60
    h, w = a.shape
    rows = a.sum(axis=1).astype(float)
    seg = rows[int(h * 0.2):int(h * 0.6)]
    y = int(h * 0.2) + int(np.argmin(ndi.uniform_filter1d(seg, max(3, h // 30))))
    xs = np.where(a[y])[0]
    return [round(((xs.min() + xs.max()) / 2 - w / 2) / w, 3), round((h - y - h * 0.03) / h, 3)]


def neck_of(name, im):
    if name in FRONT:
        return [0, FRONT[name]]
    if name == 'sitback':
        return back_nape(im)
    if name in FIXED:
        return list(FIXED[name])
    return nape(im)


src = open(os.path.join(ROOT, 'plaza-data.js'), encoding='utf-8').read()
necks = {}
for m in re.finditer(r'^\s*(\w+): (\{"name".*\}),?\s*$', src, re.M):
    breed, cuts = m.group(1), json.loads(m.group(2))['cuts']
    pl = Image.open(os.path.join(ROOT, 'icons/plaza', breed + '.webp')).convert('RGBA')
    necks[breed] = {n: neck_of(n, pl.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))) for n, r in cuts.items()}
    if breed in out['breeds']:
        gmim = Image.open(os.path.join(ROOT, 'icons/gaemeong', breed + '.webp')).convert('RGBA')
        for n, r in out['breeds'][breed]['cuts'].items():
            necks[breed][n] = neck_of(n, gmim.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])))
for breed in out['back']:
    necks[breed].update(BACK_NECK)
for breed in out['act']:
    necks[breed].update({n: v for n, v in ACT_NECK.items() if n in out['act'][breed]['cuts']})
for breed in out['mood']:
    necks[breed].update(MOOD_NECK)
for breed in out['run']:
    necks[breed].update(RUN_NECK)


# ── 뒤에서 본 컷의 몸 가운데 — 꼬리가 한쪽으로 나가면 컷 가운데와 몸 가운데가 어긋난다. 그 차이(컷 너비 대비)를 적어 두고 그릴 때 몸 가운데를 발 자리에 맞춘다 ──
def spine_x(im):
    a = np.asarray(im)[..., 3] > 60
    h, w = a.shape
    mids = []
    for y in range(int(h * 0.12), int(h * 0.95)):
        lab, n = ndi.label(a[y])
        if n == 0:
            continue
        sizes = ndi.sum(a[y], lab, range(1, n + 1))
        xs = np.where(lab == int(np.argmax(sizes)) + 1)[0]
        mids.append((xs.min() + xs.max()) / 2)
    return round((float(np.median(mids)) - w / 2) / w, 3)


out['cx'] = {}
for key_, sfx, names in (('back', '_back', ['bw0', 'bw1', 'bw2', 'bw3', 'bpull']), ('mood', '_mood', MOOD), ('act', '_act', ['flat'])):
    for breed, e in out[key_].items():
        im = Image.open(os.path.join(ROOT, 'icons/gaemeong', breed + sfx + '.webp')).convert('RGBA')
        for n in names:
            if n in e['cuts']:
                r = e['cuts'][n]
                dx = spine_x(im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])))
                out['cx'].setdefault(breed, {})[n] = dx
                necks[breed][n] = [round(necks[breed][n][0] + dx, 3), necks[breed][n][1]]
for breed, e in out['run'].items():   # 달리기 판 — 목덜미는 컷 가운데 기준으로 적어 둔 값 그대로, 몸 가운데만 잰다
    im = Image.open(os.path.join(ROOT, 'icons/gaemeong', breed + '_run.webp')).convert('RGBA')
    for n, r in e['cuts'].items():
        out['cx'].setdefault(breed, {})[n] = spine_x(im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])))
print('cx', out['cx'])
# ── 손으로 찍은 목줄 자리 — 12/29 밤 가르시아가 목줄 자리 잡기 시안(gaemeong-neck-sian.html)에서 컷마다 찍어 준 값. 위에서 짐작해 낸 값을 덮어쓴다(컷 가운데 기준 — 몸 가운데 보정이 끝난 뒤에 넣어야 찍은 그대로 간다) ──
NECK_FIX = {
    'beagle': {'stand': [0.054, 0.709], 'beg': [-0.049, 0.604], 'bow': [0.003, 0.548], 'belly': [0.266, 0.543], 'sniff': [0.27, 0.583], 'growl': [0.08, 0.727], 'sit': [0.096, 0.561], 'run2': [0.142, 0.747], 'run1': [0.099, 0.774], 'run0': [0.163, 0.829], 'brake': [0.019, 0.638], 'crouch': [0.067, 0.808], 'spot': [0.119, 0.723], 'tw2': [0.002, 0.833], 'tw1': [-0.006, 0.839], 'tw0': [0.066, 0.835], 'hw2': [-0.074, 0.741], 'hw1': [-0.005, 0.75], 'hw0': [0.088, 0.756], 'pant2': [-0.187, 0.523], 'pant1': [-0.198, 0.506], 'pant0': [-0.194, 0.528], 'liep2': [-0.193, 0.397], 'liep1': [-0.185, 0.372], 'liep0': [-0.174, 0.372], 'drink': [0.187, 0.669], 'sniffb': [0.191, 0.618], 'sniffa': [0.27, 0.739], 'shakeR': [0.052, 0.446], 'shakeC': [0.003, 0.457], 'shakeL': [-0.04, 0.417], 'rollrub': [0.247, 0.299], 'dig': [0.153, 0.534], 'sneeze': [0.176, 0.474], 'pant': [0.113, 0.479], 'tilt': [0.21, 0.504], 'alert': [0.114, 0.681], 'airsniff': [0.061, 0.669], 'yawn': [0.01, 0.611], 'scratch': [0.243, 0.512], 'shake1': [0.174, 0.559], 'shake0': [0.181, 0.5], 'bw3': [-0.025, 0.729]},
}
for breed, fx in NECK_FIX.items():
    lost = [n for n in fx if n not in necks[breed]]
    assert not lost, (breed, lost)
    necks[breed].update(fx)

out['neck'] = necks
with open(os.path.join(ROOT, 'gaemeong-data.js'), 'w', encoding='utf-8') as f:
    f.write('// 개멍 자세 컷 자리 · 목줄 거는 자리 — _dev/gaemeong-cut.py가 만든다(손으로 고치지 않음). 크기는 plaza-data.js와 같은 축척.\n')
    f.write('// neck: 견종 → 컷 → [가로(컷 가운데에서 보는 쪽 +, 너비 대비), 세로(발바닥에서 위로, 키 대비)]\n')
    f.write('window.GAEMEONG_DATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('neck', len(necks), 'breeds')
