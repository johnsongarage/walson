# 산책 첫 화면 층 나누기(12/15 가르시아 "첫인상 고도화" — 배경이 먼 것부터 숑숑숑 만들어지는 연출·대기 움직임)
#   python3 _dev/walk-scene-layers.py   (pip: opencv-python-headless scipy pillow numpy)
# 풍경 그림 네 벌(icons/walk-scene/bg_*.webp — 같은 선, 하늘·빛만 다름)을 층으로:
#   sky_<t>  하늘판 — 솟은 것(건물·나무·가로등) 자리를 그 줄 하늘색으로 메우고, 나무 머리·앞 화단 자리는 둘레 색으로 메움
#   bld_<t>  건물 층 — 땅 선 위 솟은 것(나무 머리는 둘레 색으로 메움, 줄기·가로등은 남음) · 세로 조각으로 솟음
#   tree_<t> 나무 머리 층 — 초록 덩어리 하나씩 톡 · 바람에 살랑
#   fg_<t>   앞 화단 층 — 길가 덤불·꽃밭 · 바람에 살랑
# 자리·조각은 icons/walk-scene/lay/lay.json(그림 점 1125×2000 기준). 그림을 다시 받으면 이 스크립트를 다시 돌리고 walk-sky-home.js LAY_V를 올림.
import os, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'icons/walk-scene/v1')   # 12/15 옛 판 — 지금 층은 _dev/walk-scene-layers2.py, 이 판 결과·바탕은 icons/walk-scene/v1(첫 흐름 시안용)
OUT = SRC
GROUND = 1300
TIMES = ['day', 'cloudy', 'dusk', 'night']

day = np.asarray(Image.open(os.path.join(SRC, 'bg_day.webp')).convert('RGB'))
H, W = day.shape[:2]

# ① 솟은 것 지도 — 낮 하늘색과 다른 점(walk-rise-mask.py와 같은 셈)
im = day.astype(float); sky = np.zeros((H, W), bool); ref = np.median(im[:40].reshape(-1, 3), 0)
for y in range(GROUND):
    d = np.abs(im[y] - ref).sum(1); ok = d < 26
    if ok.sum() > W * 0.05: ref = 0.7 * ref + 0.3 * np.median(im[y][ok], 0)
    sky[y] = ok
rise = ~sky; rise[GROUND:] = False
rise = ndi.binary_opening(rise, iterations=1); rise = ndi.binary_closing(rise, iterations=4)
lab, n = ndi.label(~rise); top = set(np.unique(lab[0])) | set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
rise |= ~np.isin(lab, list(top)) & (lab > 0)
rise = ndi.binary_dilation(rise, iterations=4); rise[GROUND:] = False
lab, n = ndi.label(rise); sz = ndi.sum(rise, lab, range(1, n + 1)); rise = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 300])
# 가는 안테나·전깃줄 끝 같은 작은 것도 건물 층에(하늘판에 떠 남지 않게) — 열기 전 하늘과 다른 점 중 40점 넘는 덩어리
thin = ~sky; thin[GROUND:] = False
lab2, n2 = ndi.label(thin); sz2 = ndi.sum(thin, lab2, range(1, n2 + 1)); thin = np.isin(lab2, [i + 1 for i, v in enumerate(sz2) if v > 40])
rise |= ndi.binary_dilation(thin, iterations=2); rise[GROUND:] = False

# ② 초록 덩어리(나무 머리 · 화단)
hsv = cv2.cvtColor(day, cv2.COLOR_RGB2HSV); h, s, v = [hsv[..., i].astype(int) for i in range(3)]
green = (h >= 28) & (h <= 95) & (s > 45) & (v > 40)
green = ndi.binary_opening(green, iterations=2)
lab, n = ndi.label(green); objs = ndi.find_objects(lab)
crowns, fgs = [], []
for i, sl in enumerate(objs):
    ys, xs = sl; area = int((lab[sl] == i + 1).sum()); cy = (ys.start + ys.stop) / 2
    if area < 2500: continue
    if ys.stop <= GROUND + 140 and ys.start < GROUND - 60 and (ys.stop - ys.start) > 60: crowns.append(i + 1)
    elif ys.start > GROUND - 40: fgs.append(i + 1)
def comp_mask(ids, grow, close):
    m = np.isin(lab, ids)
    if close: m = ndi.binary_closing(m, iterations=close)
    m = ndi.binary_fill_holes(m)
    return ndi.binary_dilation(m, iterations=grow)
crown = comp_mask(crowns, 3, 3)
# 가로등 기둥은 나무 머리 앞에 서 있으니 나무 층에서 빼 둠(건물 층에 남아 늘 앞에 보이게)
LAMP = [940, 1040, 980, GROUND]   # x0, y0, x1, y1 — 오른쪽 가로등 기둥
lp = np.zeros((H, W), bool); lp[LAMP[1]:LAMP[3], LAMP[0]:LAMP[2]] = (v[LAMP[1]:LAMP[3], LAMP[0]:LAMP[2]] < 120)
lp = ndi.binary_dilation(lp, iterations=2); crown &= ~lp
fg = comp_mask(fgs, 4, 8)
# 꽃밭의 꽃(분홍·노랑)도 화단에
flower = ((h < 12) | (h > 150) | ((h > 18) & (h < 32))) & (s > 50) & (v > 120)
flower &= ndi.binary_dilation(fg, iterations=30); flower[:GROUND] = False
fg |= ndi.binary_dilation(flower, iterations=4)

def boxes(mask, minarea, pad=6):
    lb, k = ndi.label(mask); out = []
    for j, sl in enumerate(ndi.find_objects(lb)):
        if (lb[sl] == j + 1).sum() < minarea: continue
        ys, xs = sl
        out.append([max(0, xs.start - pad), max(0, ys.start - pad), min(W, xs.stop + pad), min(H, ys.stop + pad)])
    return out, lb
crown_boxes, _ = boxes(crown, 2500)
def split(b):
    x0, y0, x1, y1 = b
    if x1 - x0 < 240: return [b]
    col = crown[y0:y1, x0:x1].sum(0).astype(float); col = np.convolve(col, np.ones(15) / 15, 'same')
    best = None
    for x in range(90, x1 - x0 - 90):
        if col[x] <= col[x - 1] and col[x] <= col[x + 1] and col[x] < .45 * col.max() and (best is None or col[x] < col[best]): best = x
    if best is None: return [b]
    return split([x0, y0, x0 + best, y1]) + split([x0 + best, y0, x1, y1])
crown_boxes = [c for b in crown_boxes for c in split(b)]
fg_boxes, _ = boxes(fg, 4000)

def crop_box(mask):
    ys, xs = np.nonzero(mask); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

def pushpull(img, hole):
    # 빈 곳을 둘레 색으로 부드럽게(텔레아는 줄무늬가 남아서 — 작게 줄여 평균 → 다시 키워 채움)
    f = img.astype(np.float32); w = (~hole).astype(np.float32)
    levels = [(f * w[..., None], w)]
    while min(levels[-1][1].shape) > 4:
        a, b = levels[-1]
        a2 = cv2.resize(a, (max(1, a.shape[1] // 2), max(1, a.shape[0] // 2)), interpolation=cv2.INTER_AREA)
        b2 = cv2.resize(b, (max(1, b.shape[1] // 2), max(1, b.shape[0] // 2)), interpolation=cv2.INTER_AREA)
        levels.append((a2, b2))
    a, b = levels[-1]; col = a / np.maximum(b, 1e-6)[..., None]
    for a, b in reversed(levels[:-1]):
        up = cv2.resize(col, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LINEAR)
        mine = a / np.maximum(b, 1e-6)[..., None]; k = np.clip(b * 1.0, 0, 1)[..., None]
        col = mine * k + up * (1 - k)
    out = f.copy(); out[hole] = col[hole]
    return np.clip(out, 0, 255).astype(np.uint8)

def sky_fill(img, mask):
    # 줄마다 하늘다운 점을 양옆에서 이어 메움(walk-rise-sian.html build와 같은 생각)
    P = img.astype(float).copy(); skyC = None
    for y in range(GROUND):
        row = P[y]; mk = mask[y]
        cand = row[~mk][::2]
        if skyC is not None: cand = cand[np.abs(cand - skyC).sum(1) <= 36]
        if len(cand) > 12: skyC = np.median(cand, 0)
        if skyC is None: continue
        near = (~mk) & (np.abs(row - skyC).sum(1) <= 60)
        x = 0; lastL = -1
        while x < W:
            if not mk[x]:
                if near[x]: lastL = x
                x += 1; continue
            a0 = x
            while x < W and mk[x]: x += 1
            R = -1
            for xr in range(x, min(W, x + 40)):
                if near[xr]: R = xr; break
            L = lastL if lastL >= 0 and a0 - lastL < 40 else -1
            lv = row[L] if L >= 0 else (row[R] if R >= 0 else skyC)
            rv = row[R] if R >= 0 else lv
            for xx in range(a0, x):
                f = 0 if L < 0 or R < 0 else (xx - L) / (R - L)
                row[xx] = lv + (rv - lv) * f
    return np.clip(P, 0, 255).astype(np.uint8)

def save(rgb, alpha, box, name, q=86):
    x0, y0, x1, y1 = box
    a = np.zeros((H, W), np.uint8) if alpha is None else alpha
    if alpha is None: a[:] = 255
    rgba = np.dstack([rgb, a])[y0:y1, x0:x1]
    Image.fromarray(rgba, 'RGBA' if alpha is not None else 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=q, method=6)

def soft(mask, r=1.2):
    return np.clip(cv2.GaussianBlur(mask.astype(np.float32), (0, 0), r) * 255, 0, 255).astype(np.uint8)

bld_box = crop_box(rise); tree_box = crop_box(crown); fg_box = crop_box(fg)
for t in TIMES:
    img = np.asarray(Image.open(os.path.join(SRC, 'bg_' + t + '.webp')).convert('RGB'))
    # 나무 머리·화단 자리를 둘레 색으로(건물 층·하늘판 둘 다 그 위에서 시작)
    base = pushpull(img, ndi.binary_dilation(crown | fg, iterations=2))
    # 하늘판 — 솟은 것 자리를 위 하늘에서 부드럽게 끌어내림(줄마다 메우면 가로 줄무늬가 남아서). 땅은 빌려 오지 않음
    hole = ndi.binary_dilation(rise, iterations=3); hole[GROUND:] = False
    known = ~hole; known[GROUND:] = False
    plate = base.copy(); filled = pushpull(base, ~known); plate[hole] = filled[hole]
    save(plate, None, [0, 0, W, H], 'sky_' + t + '.webp', 84)
    save(base, soft(rise), bld_box, 'bld_' + t + '.webp')
    save(img, soft(crown), tree_box, 'tree_' + t + '.webp')
    save(img, soft(fg), fg_box, 'fg_' + t + '.webp')
    print(t, 'ok')

# 세로 조각(건물 층) — 열마다 솟은 높이, 낮은 골짜기에서 나눔
hgt = np.array([GROUND - (np.argmax(rise[:, x]) if rise[:, x].any() else GROUND) for x in range(W)])
sm = np.convolve(hgt, np.ones(9) / 9, 'same'); cuts = [0]
for x in range(20, W - 20):
    if sm[x] < sm[x - 1] and sm[x] <= sm[x + 1] and sm[x] < 0.8 * max(sm[max(0, x - 60):x].max(), sm[x:x + 60].max()) and x - cuts[-1] > 40: cuts.append(x)
cuts.append(W); strips = []
for a, b in zip(cuts, cuts[1:]):
    if b - a > 150: m = (a + b) // 2; strips += [[a, m], [m, b]]
    else: strips.append([a, b])
out = []
for a, b in strips:
    cols = rise[:, a:b]
    if not cols.any(): continue
    ys = np.nonzero(cols.any(1))[0]; out.append([int(a), int(b), int(ys.min())])
json.dump({'W': W, 'H': H, 'ground': GROUND, 'bld': bld_box, 'tree': tree_box, 'fg': fg_box,
           'strips': out, 'crowns': crown_boxes, 'beds': fg_boxes}, open(os.path.join(OUT, 'lay.json'), 'w'))
print('strips', len(out), 'crowns', len(crown_boxes), crown_boxes, 'beds', fg_boxes, 'boxes', bld_box, tree_box, fg_box)
