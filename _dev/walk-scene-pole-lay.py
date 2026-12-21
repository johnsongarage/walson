# 산책 탭 거리(숑숑 층)의 가로등을 전봇대로(12/21 가르시아 "산책 탭 가로등도 전봇대로 바꿔줘")
#   python3 _dev/walk-scene-pole-lay.py   (pip: pillow numpy scipy) — walk-scene-layers2.py를 다시 돌렸으면 이것도 다시 돌림
# 받은 그림 sian-ref/walk-scene-props/pole_master_day.webp(12/18 — 낮 마스터에서 가로등만 전봇대로 바꾼 판)를 씀.
#   ① 나무 층(tree_<시간>)에서 가로등을 지움 — 자리는 낮 나무 층의 가로등 색(초록·갈색이 아닌 것)으로 찾아 모든 시간에 같이
#   ② 전봇대만 떼어 pole_<시간>.webp(저녁·밤 등은 전봇대 둘레 '그 시간 마스터 ÷ 낮 마스터' 가운값을 곱함)
#   ③ lay.json에 box.pole·pole(조각 자리)·lamp(전봇대 작은 가로등 머리)
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAYD = os.path.join(ROOT, 'icons/walk-scene/lay')
J = json.load(open(os.path.join(LAYD, 'lay.json')))
W, H = J['W'], J['H']
TIMES = sorted(set(f[5:-5] for f in os.listdir(LAYD) if f.startswith('tree_') and f.endswith('.webp')))

def rgb(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
def layer(k, t):   # 층 그림을 전체 칸(W×H) RGBA로
    b = J['box'][k]; out = np.zeros((H, W, 4), np.float32)
    out[b[1]:b[3], b[0]:b[2]] = np.asarray(Image.open(os.path.join(LAYD, '%s_%s.webp' % (k, t))).convert('RGBA')).astype(np.float32)
    return out

# ① 가로등 자리(낮 나무 층에서) — 기둥·팔·머리, 오른쪽 나무 줄기 너머
tb = J['box']['tree']
td = layer('tree', 'day'); r, g, b_, a = [td[..., i] for i in range(4)]
zone = np.zeros((H, W), bool); zone[1050:1430, 878:1000] = True
green = (g > r + 12) & (g > b_ + 12)
brown = r > b_ + 22
lamp = zone & (a > 8) & ~green & ~brown
lamp = ndi.binary_opening(lamp, iterations=1)
lab, n = ndi.label(ndi.binary_dilation(lamp, iterations=3))
if n:   # 가장 큰 덩어리(가로등)만 — 잎 사이 어두운 점은 남김
    sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = np.argmax(sz) + 1
    lamp = lamp & (lab == keep)
lamp = ndi.binary_dilation(lamp, iterations=2) & (a > 0) & zone & ~(green & ~ndi.binary_dilation(lamp, iterations=1))

for t in TIMES:
    L = layer('tree', t)
    L[..., 3][lamp] = 0
    crop = L[tb[1]:tb[3], tb[0]:tb[2]]
    Image.fromarray(np.clip(crop, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(LAYD, 'tree_%s.webp' % t), quality=88, method=6)

# ② 전봇대 — 낮 마스터와 달라진 곳 중, 가로등을 지운 층들을 겹친 그림과도 다른 곳
new = rgb(os.path.join(ROOT, 'sian-ref/walk-scene-props/pole_master_day.webp'))
day = rgb(os.path.join(ROOT, 'icons/walk-scene/bg_day.webp'))
box = np.zeros((H, W), bool); box[930:1440, 850:] = True
d = (np.abs(new - day).sum(2) > 60) & box
d = ndi.binary_closing(d, iterations=4)
# 가로등만 있던 곳(이제 배경이 드러난 곳)은 빼기 — 낮 마스터에선 가로등, 새 그림에선 전봇대가 아닌 곳
olddark = lamp & (np.abs(new - day).sum(2) > 60)
bgish = olddark & (new.mean(2) > 150) & (np.abs(new[..., 0] - new[..., 2]) > 25)   # 드러난 하늘·건물(따뜻하거나 푸른 밝은 색) — 회색 전봇대는 남김
d = d & ~bgish
d = ndi.binary_fill_holes(ndi.binary_closing(d, iterations=3))
lab, n = ndi.label(d)
sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
d = np.isin(lab, [i + 1 for i in range(n) if sz[i] > 400])
alpha = np.clip(ndi.gaussian_filter(ndi.binary_dilation(d, iterations=2).astype(np.float32), 1.2) * 1.3, 0, 1)
ys, xs = np.where(alpha > .02)
pb = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
for t in TIMES:
    bt = rgb(os.path.join(ROOT, 'icons/walk-scene/bg_%s.webp' % t))
    # 그 시간 색 = 낮 × (전봇대 둘레의 '그 시간 ÷ 낮' 가운값 — 한 색). 흐린 비율 지도는 눈 덮인 나무 옆에서 기둥 가장자리가 물듦
    ring = ndi.binary_dilation(d, iterations=25) & ~ndi.binary_dilation(d, iterations=6) & ~ndi.binary_dilation(lamp, iterations=6)
    k = np.median(bt[ring] / np.maximum(day[ring], 1), 0)
    src = new if t == 'day' else np.clip(new * k, 0, 255)
    o = np.dstack([src, alpha * 255])[pb[1]:pb[3], pb[0]:pb[2]]
    Image.fromarray(o.astype(np.uint8), 'RGBA').save(os.path.join(LAYD, 'pole_%s.webp' % t), quality=88, method=6)

J['box']['pole'] = pb
J['pole'] = pb
J['lamp'] = [896, 1066]
json.dump(J, open(os.path.join(LAYD, 'lay.json'), 'w'), separators=(',', ':'))
print('pole box', pb, 'times', TIMES, 'lamp px', int(lamp.sum()))
