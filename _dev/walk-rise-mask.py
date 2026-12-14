# 12/14 가르시아 "산책 탭을 건물이 송송송 올라오게" 시안 — 산책 풍경 그림(네 벌이 같은 선)에서 하늘 위로 솟은 것(건물·나무·가로등)만 떼는 지도
#   python3 _dev/walk-rise-mask.py
# 낮 그림(하늘이 고른 하늘색)에서 하늘과 다른 점 = 솟은 것. 땅 선 GROUND 아래는 그대로 둠.
# 결과 sian-ref/walk-rise/mask.png(흰 = 솟은 것) + strips.json(세로 조각 — 건물 사이 낮은 곳에서 나눔)
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = np.asarray(Image.open(os.path.join(ROOT, 'icons/walk-scene/bg_day.webp')).convert('RGB')).astype(float)
H, W = im.shape[:2]
GROUND = 1300   # 건물 밑동(길 위) — 나무 밑동·길은 그대로
sky = np.zeros((H, W), bool)
# 하늘색: 줄마다 위쪽 하늘에서 이어 내려오는 색(가로로 거의 같음) — 줄 가운데값 대신 맨 위에서 아래로 더듬어 감
ref = np.median(im[:40].reshape(-1, 3), 0)
for y in range(GROUND):
    row = im[y]
    d = np.abs(row - ref).sum(1)
    ok = d < 26
    if ok.sum() > W * 0.05: ref = 0.7 * ref + 0.3 * np.median(row[ok], 0)
    sky[y] = ok
obj = ~sky; obj[GROUND:] = False
obj = ndi.binary_opening(obj, iterations=1)
obj = ndi.binary_closing(obj, iterations=4)
# 하늘과 이어지지 않은 구멍(창문 등)은 메움
lab, n = ndi.label(~obj); top = set(np.unique(lab[0])) | set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
obj |= ~np.isin(lab, list(top)) & (lab > 0)
obj[GROUND:] = False
obj = ndi.binary_dilation(obj, iterations=4); obj[GROUND:] = False   # 둘레 선이 빈 거리에 남지 않게
# 아주 작은 점 버림
lab, n = ndi.label(obj); sz = ndi.sum(obj, lab, range(1, n + 1)); obj = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 300])
Image.fromarray((obj * 255).astype(np.uint8)).save(os.path.join(ROOT, 'sian-ref/walk-rise/mask.png'))
# 세로 조각 — 열마다 솟은 높이, 낮은 골짜기에서 나눔(너무 넓으면 반으로)
hgt = np.array([GROUND - (np.argmax(obj[:, x]) if obj[:, x].any() else GROUND) for x in range(W)])
sm = np.convolve(hgt, np.ones(9) / 9, 'same')
cuts = [0]
for x in range(20, W - 20):
    if sm[x] < sm[x - 1] and sm[x] <= sm[x + 1] and sm[x] < 0.8 * max(sm[max(0, x - 60):x].max(), sm[x:x + 60].max()) and x - cuts[-1] > 40: cuts.append(x)
cuts.append(W)
strips = []
for a, b in zip(cuts, cuts[1:]):
    if b - a > 150: m = (a + b) // 2; strips += [[a, m], [m, b]]
    else: strips.append([a, b])
out = []
for a, b in strips:
    cols = obj[:, a:b]
    if not cols.any(): continue
    ys = np.nonzero(cols.any(1))[0]
    out.append({'x0': int(a), 'x1': int(b), 'top': int(ys.min()), 'h': int(GROUND - ys.min())})
json.dump({'W': W, 'H': H, 'ground': GROUND, 'strips': out}, open(os.path.join(ROOT, 'sian-ref/walk-rise/strips.json'), 'w'))
print(W, H, GROUND, len(out), [(s['x0'], s['x1'], s['h']) for s in out])
