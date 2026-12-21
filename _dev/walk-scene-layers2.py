# 산책 풍경 숑숑 층 2판(12/15 가르시아 — 층별로 받은 그림, 프롬프트는 hq walson/WALK_SCENE_LAYERS.md)
#   python3 _dev/walk-scene-layers2.py   (pip: opencv-python-headless scipy pillow numpy)
# 받은 그림 sian-ref/walk-scene-v2/: 마스터 넷(day·cloudy·dusk·night — 같은 선) + 낮 층 일곱(자홍 바탕 — sky·cloud·far·ground·bld·tree·fg)
# 하는 일:
#   ① 오른쪽 아래 그림 AI 반짝이 별 지움(마스터·땅·하늘은 흰빛을 빼 원래 색으로, 자홍 층은 그 칸을 비움)
#   ② 자홍 바탕 오리기 + 가장자리 자홍 빼기
#   ③ 층에 빠진 것(먼 공원 나무 줄·길가 작은 덤불·담 위 덤불)은 낮 마스터에서 떼어 mid 층으로
#   ④ 흐림·해 질 녘·밤은 낮 층 모양(알파)을 그 마스터에 대어 자름 — 보이는 자리는 마스터 그대로, 가려진 자리는 낮 층 색을 그 시간 색으로 바꿔 채움
#      하늘은 마스터의 하늘 자리 + 가려진 곳은 메움(구름도 하늘에 같이 — 구름 층은 낮만)
#   ⑤ 조각 자리(건물·먼 도시 세로 조각, 나무·덤불·화단·구름 덩어리)를 lay.json에
# 나온 것: icons/walk-scene/lay/<층>_<시간>.webp(층 상자만큼 잘라) + lay.json, icons/walk-scene/bg_<시간>.webp(별 지운 마스터 — 층을 못 받을 때 쓰는 한 장)
# 그림을 다시 받으면 이 스크립트를 다시 돌리고 walk-sky-home.js LAY_V·SV를 올림. 그다음 _dev/walk-scene-pole-lay.py(가로등 → 전봇대)도 다시 돌림.
import os, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref/walk-scene-v2')
OUT = os.path.join(ROOT, 'icons/walk-scene/lay')
BG = os.path.join(ROOT, 'icons/walk-scene')
TIMES = ['day', 'cloudy', 'dusk', 'night']
# 12/16 시간대 × 날씨: 새벽·비 오는 밤·눈 낮·눈 밤 마스터(프롬프트 hq walson/WALK_SCENE_TIMES.md)를 받아 SRC에 두면 같이 자름 → walk-sky-home.js SCENE_IMGS에 1
TIMES += [t for t in ['dawn', 'night_rain', 'snow', 'night_snow'] if os.path.exists(os.path.join(ROOT, 'sian-ref/walk-scene-v2', t + '.webp'))]
ORDER = ['cloud', 'far', 'ground', 'bld', 'mid', 'tree', 'fg']   # 하늘 위로 그리는 차례(뒤 → 앞)
SPK = (1041, 1915, 40)          # 반짝이 별 가운데·갈래 길이(1125×2000 기준)
MAG = np.array([254., 2., 254.])

def load(n):
    return np.asarray(Image.open(os.path.join(SRC, n + '.webp')).convert('RGB')).astype(np.float32)

def star_shape(H, W):
    cx, cy, R = SPK
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    f = (np.abs(xs - cx) ** .67 + np.abs(ys - cy) ** .67) ** (1 / .67) / R
    return np.clip((1.12 - f) / .14, 0, 1)

def desparkle(im):   # 흰 반투명 별 빼기 — 별 둘레 띠 색과 별 가운데 색으로 흰빛 비율을 잼
    H, W = im.shape[:2]; s = star_shape(H, W)
    cx, cy, R = SPK
    ys, xs = np.mgrid[0:H, 0:W]
    d = np.hypot(xs - cx, ys - cy)
    ring = (d > R * 1.3) & (d < R * 1.8)
    core = s > .99
    b = np.median(im[ring], 0); c = np.median(im[core], 0)
    A = float(np.clip(((c - b) / np.maximum(255 - b, 1)).mean(), 0, .9))
    a = (A * s)[..., None]
    out = (im - 255 * a) / (1 - a)
    return np.clip(out, 0, 255), A

def key(im, clear_star=True):   # 자홍 바탕 → 알파 + 가장자리 자홍 빼기
    d = np.sqrt(((im - MAG) ** 2).sum(2))
    a = np.clip((d - 45) / 110, 0, 1)
    if clear_star: a = a * (1 - (star_shape(*im.shape[:2]) > 0))
    am = np.maximum(a, 1e-3)[..., None]
    col = (im - (1 - am) * MAG) / am
    col = np.clip(col, 0, 255)
    a[a < .04] = 0
    return col, a

# ── ① ② ─────────────────────────────────────────────
M = {}
for t in TIMES:
    M[t], A = desparkle(load(t)); print('별 흰빛', t, round(A, 3))
H, W = M['day'].shape[:2]
sky_day, A = desparkle(load('sky')); print('별 흰빛 sky', round(A, 3))
ground_raw = load('ground')
ground_raw, A = desparkle(ground_raw); print('별 흰빛 ground', round(A, 3))
LC, LA = {}, {}
for n in ['cloud', 'far', 'ground', 'bld', 'tree', 'fg']:
    LC[n], LA[n] = key(ground_raw if n == 'ground' else load(n), clear_star=(n != 'ground'))
LA['far'] = ndi.minimum_filter(LA['far'], 3)
_c = LC['far']; _m = np.clip(np.minimum(_c[..., 0], _c[..., 2]) - _c[..., 1] - 4, 0, None)   # 남은 자홍 기운 빼기(먼 빌딩은 회청색이라 빨강·파랑이 초록보다 크게 높을 일이 없음)
LC['far'] = np.dstack([_c[..., 0] - _m, _c[..., 1], _c[..., 2] - _m])   # 먼 도시 가장자리 1점 — 자홍이 옅게 남아 보라 테가 생겨서
# 땅 층 바닥 아래쪽은 늘 꽉 참(별 자리 포함)
LA['ground'][1500:] = np.maximum(LA['ground'][1500:], (LA['ground'][1500:] > .5) * 1.0)

def comp(over, names):
    out = over.copy()
    for n in names:
        if n not in LA: continue
        a = LA[n][..., None]; out = out * (1 - a) + LC[n] * a
    return out

# ── ③ mid: 낮 마스터에서 층에 없는 초록(덤불·먼 나무)만 ─────────
C = comp(sky_day, [n for n in ORDER if n != 'mid'])
diff = np.abs(C - M['day']).sum(2)
hsv = cv2.cvtColor(M['day'].astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
green = (hsv[..., 0] > 25) & (hsv[..., 0] < 95) & (hsv[..., 1] > 40)
band = np.zeros((H, W), bool); band[1150:1520] = True
cand = (diff > 70) & band
# 초록 덩어리 + 그 윤곽선(초록 둘레 4점 안 어두운 선)
gm = cand & green
gm = ndi.binary_closing(gm, iterations=2)
lab, n = ndi.label(gm); sz = ndi.sum(gm, lab, range(1, n + 1))
gm = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 150])
edge = cand & ndi.binary_dilation(gm, iterations=5) & (M['day'].mean(2) < 150)
mid = ndi.binary_fill_holes(gm | edge)
mid = ndi.binary_opening(mid, iterations=1)
LA['mid'] = ndi.gaussian_filter(mid.astype(np.float32), .8)
LA['mid'][LA['mid'] < .05] = 0
LC['mid'] = M['day'].copy()

# ── ④ 시간마다 층 ────────────────────────────────
def vis_maps():   # 낮 합성에서 층마다 보이는 정도
    V, cover = {}, np.zeros((H, W), np.float32)
    for n in reversed(ORDER):   # 가리는 쪽은 4점 넓혀 셈 — 받은 층 윤곽이 마스터 선과 1~3점 어긋나서(넓히지 않으면 뒤 층에 앞 층 선이 유령처럼 남음)
        V[n] = LA[n] * (1 - cover)
        cover = np.clip(cover + ndi.grey_dilation(LA[n], size=9) * (1 - cover), 0, 1)
    V['sky'] = 1 - cover
    return V
V = vis_maps()

def fit_map(src, dst, w):   # 낮 색 → 그 시간 색 (2차 다항식, 보이는 점으로)
    m = w > .95
    if m.sum() < 500: return lambda x: x
    s = src[m]; d = dst[m]
    if len(s) > 60000:
        idx = np.random.default_rng(0).choice(len(s), 60000, replace=False); s, d = s[idx], d[idx]
    F = lambda x: np.concatenate([x / 255, (x / 255) ** 2, np.ones((len(x), 1))], 1)
    K, *_ = np.linalg.lstsq(F(s), d, rcond=None)
    return lambda x: np.clip(F(x.reshape(-1, 3)) @ K, 0, 255).reshape(x.shape)

def local_map(src, dst, w, sig=14):   # 가려진 자리 색 — 둘레 보이는 점의 '그 시간 ÷ 낮' 비율을 번져 곱함(창 불빛처럼 자리마다 다른 빛도 따라감)
    m = (w > .9).astype(np.float32)
    lo = np.maximum(src, 12)
    r = np.where(m[..., None] > 0, dst / lo, 0)
    num = np.stack([ndi.gaussian_filter(r[..., i] * m, sig) for i in range(3)], -1)
    den = ndi.gaussian_filter(m, sig)[..., None]
    g = fit_map(src, dst, w)(src)                 # 둘레에 보이는 점이 없으면 전체 맞춤으로
    k = np.clip(den / .05, 0, 1)
    loc = np.clip(lo * num / np.maximum(den, 1e-4), 0, 255)
    return loc * k + g * (1 - k)

def far_map(t):   # 먼 도시 둘레(하늘 + 먼 빌딩)에서 낮 마스터 색 → 그 시간 마스터 색
    b = BOX['far']; m = np.zeros((H, W), np.float32); m[b[1]:b[3], b[0]:b[2]] = 1
    return fit_map(M['day'], M[t], m)

def fill_sky(im, known):   # 가려진 하늘 메우기 — 1/4로 줄여 메운 뒤 키워 부드럽게
    k = 4
    sm = cv2.resize(im, (W // k, H // k), interpolation=cv2.INTER_AREA).astype(np.uint8)
    hole = cv2.resize((~known).astype(np.uint8), (W // k, H // k), interpolation=cv2.INTER_NEAREST)
    hole = cv2.dilate(hole, np.ones((3, 3), np.uint8))
    f = cv2.inpaint(sm, hole, 12, cv2.INPAINT_TELEA)
    f = cv2.GaussianBlur(f, (0, 0), 2.5)
    big = cv2.resize(f, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    w = ndi.gaussian_filter(known.astype(np.float32), 3)[..., None]
    return im * w + big * (1 - w)

os.makedirs(OUT, exist_ok=True)
BOX, cloudT = {}, []
for n in ORDER:
    ys, xs = np.nonzero(LA[n] > 0)
    BOX[n] = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

def save(arr, a, name, box=None):
    rgba = np.dstack([np.clip(arr, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8) if a is not None else np.clip(arr, 0, 255).astype(np.uint8)
    im = Image.fromarray(rgba)
    if box: im = im.crop(box)
    im.save(os.path.join(OUT, name + '.webp'), quality=88, method=6)

def vis_w(n):   # 그 층이 낮 그림에서 다 보이는 정도 — 가장자리(앞 층 윤곽) 2점은 안 믿음
    r = V[n] / np.maximum(LA[n], 1e-3)
    w = np.clip((r - .85) / .15, 0, 1)
    return ndi.minimum_filter(w, 5)

for t in TIMES:
    mt = M[t]
    Image.fromarray(np.clip(mt, 0, 255).astype(np.uint8)).save(os.path.join(BG, 'bg_' + t + '.webp'), quality=90, method=6)
    # 하늘: 마스터의 하늘 자리 + 가려진 곳 메움(낮은 구름 자리도 메워 구름 층을 따로 — 다른 시간은 구름이 하늘에 그대로)
    known = (V['sky'] + (0 if t == 'day' else V['cloud'])) > .97
    if t == 'day': known &= ~ndi.binary_dilation(LA['cloud'] > .02, iterations=6)
    known = ndi.binary_erosion(known, iterations=5)
    save(fill_sky(mt, known), None, 'sky_' + t)
    for n in ORDER:
        if n == 'cloud':
            if t != 'day': continue
            cloudT.append(t)
        if n == 'far':   # 먼 도시는 받은 층 그대로(마스터의 먼 빌딩은 모양이 달라 덧대면 뿌옇게 번짐 — 12/15 가르시아 "먼저 생기는 건물 일부가 뿌옇게")
            col = LC[n] if t == 'day' else far_map(t)(LC[n])   # 다른 시간은 '낮 마스터 → 그 마스터' 색 바꿈을 그대로 씌움
            save(col, LA[n], n + '_' + t, BOX[n]); continue
        w = vis_w(n)
        col = mt * w[..., None] + local_map(LC[n], mt, w * (LA[n] > .97)) * (1 - w[..., None])
        save(col, LA[n], n + '_' + t, BOX[n])

# ── ⑤ 조각 자리 ──────────────────────────────────
def comps(a, grow=3, minarea=300):
    m = ndi.binary_dilation(a > .3, iterations=grow)
    lab, n = ndi.label(m); out = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        if sl is None: continue
        if ((lab[sl] == i + 1) & (a[sl] > .3)).sum() < minarea: continue
        out.append([int(sl[1].start), int(sl[0].start), int(sl[1].stop), int(sl[0].stop)])
    return sorted(out)

def strips(a, step=None):   # 덩어리째 — 빈 기둥에서만 자름(왼쪽 건물들 · 오른쪽 건물들 · 먼 도시 하나). 12/15 가르시아 "건물이 쪼개져서 올라와": 일정한 폭·지붕 높이로 자르면 한 건물이 세로로 갈라져 따로 솟음 · [x0, x1, 위 y, 아래 y]
    m = a > .3
    has = m.any(0)
    top = np.where(has, m.argmax(0), -1)
    cuts, segs, x0 = [], [], None
    for x in range(W + 1):
        on = x < W and has[x]
        if on and x0 is None: x0 = x; continue
        if x0 is None: continue
        if not on:
            segs.append([x0, x]); x0 = x if on else None
    # 아주 좁은 조각(지붕 모서리·안테나)은 옆 조각에 붙임
    out = []
    for sg in segs:
        if out and (sg[1] - sg[0] < 28 or out[-1][1] - out[-1][0] < 28) and out[-1][1] == sg[0]: out[-1][1] = sg[1]
        else: out.append(sg)
    res = []
    for x0, x1 in out:
        r = np.nonzero(m[:, x0:x1].any(1))[0]; res.append([int(x0), int(x1), int(r.min()), int(r.max()) + 1])
    return res

D = {'v': 2, 'W': W, 'H': H, 'box': BOX, 'cloudT': cloudT,
     'far': strips(LA['far']), 'strips': strips(LA['bld']),
     'clouds': comps(LA['cloud'], 4), 'mids': comps(LA['mid'], 4, 120),
     'crowns': comps(LA['tree'], 2), 'beds': comps(LA['fg'], 3),
     'lamp': [898, 1076], 'road': [640, 1295]}
json.dump(D, open(os.path.join(OUT, 'lay.json'), 'w'), separators=(',', ':'))
print({k: (len(v) if isinstance(v, list) else v) for k, v in D.items() if k not in ('box',)}, D['box'])
