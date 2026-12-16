# 산책 풍경 동네 소품(12/16 가르시아 "1단 · 걸은 날 누적 · 소품 프롬프트" — 숑숑 2단, 프롬프트는 hq walson/WALK_SCENE_LAYERS.md 'D.')
#   python3 _dev/walk-scene-props.py   (pip: pillow numpy scipy)
# 받은 그림 sian-ref/walk-scene-props/<이름>.webp: 낮 마스터와 같은 판(1125×2000) 위 제자리에 소품 하나, 나머지는 자홍.
# 하는 일: 자홍 오리기(가장자리 자홍 빼기) · 오른쪽 아래 AI 반짝이 별 자리 비움 · 소품 상자만큼 잘라
#   icons/walk-scene/prop/<이름>.webp + props.json { W, H, props: { 이름: [x0, y0, x1, y1] } }(그림 점) — 흐림·저녁·밤 색은 화면이 filter로 씌움.
# 몇 일째 무엇이 놓이는지는 reward-rules.js TOWN_PROPS 한 곳. 그림을 다시 받으면 다시 돌리고 walk-sky-home.js PROP_V를 올림.
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref/walk-scene-props')
OUT = os.path.join(ROOT, 'icons/walk-scene/prop')
MAG = np.array([254., 2., 254.])
SPK = (1041, 1915, 70)   # 반짝이 별 자리(넉넉히)
# 화면에 놓을 자리(아래 가운데 x, 바닥 y, 높이 — 그림 점). 없으면 받은 자리 그대로. 그림은 그대로, props.json 상자만 바뀜.
#   휴대폰에선 풍경의 가로 170~950 · 세로 1670 위만 보이고(아래는 버튼 판) 가운데 아래(가로 400~720 · 세로 1300~)는 우리 개 자리 — 그 밖에 둠
AT = {
    'bowl': (365, 1504, 52),       # 벤치 앞 보도(12/16 가르시아 "물그릇 위치 다시" — 생울타리 끝에 걸쳐 떠 보였음)
    'cat': (338, 1424, 92),        # 벤치 위(받은 그림은 오른쪽 담장 위 — 휴대폰에선 잘려서)
    'friend': (606, 1306, 58),     # 길 끝 — 우리 개 머리에 안 가리게 조금 멀리
    'post': (748, 1335, 122),      # 오른쪽 생울타리 앞
    'bike': (902, 1425, 150),      # 12/16 "자전거 크기 줄여" 190→150      # 가로등 기둥에 기대 세움(같은 날 "자전거 위치도" — 길 옆 한가운데에 너무 크게)
    # 'pots': (905, 1560, 110) — 뺌,      # 오른쪽 잔디 화단(같은 날 "화분 위치" — 보도 위에 떠 보였음)
    'fountain': (805, 1352, 92),   # 우체통·자전거 사이(12/16 "분수대랑 우체통 겹치는 거")  # 공원 입구 오른쪽 잔디
}
SKIP = {'bench', 'snowman', 'xmas', 'flags', 'pots'}   # 벤치는 풍경에 이미 있음 · 눈사람·트리는 12/16 가르시아 "날씨에 영향 받아" — 대신 길가 나무에 전구(아래 lights) · 가랜드는 같은 날 "길을 막고 있어" · 화분은 받은 그림 왼쪽이 잘려서

os.makedirs(OUT, exist_ok=True)
boxes = {}
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.webp'): continue
    n = f[:-5]
    if n in SKIP: continue
    im = np.asarray(Image.open(os.path.join(SRC, f)).convert('RGB')).astype(np.float32)
    H, W = im.shape[:2]
    # 알파 = 자홍 기운(빨강·파랑이 초록보다 높은 만큼)의 반대 — 가는 선·바퀴살에 자홍 테가 남지 않게. 소품 둘레 AI 빛번짐은 살짝 깎음(.2)
    mg = np.clip(np.minimum(im[..., 0], im[..., 2]) - im[..., 1] - 25, 0, None) / 225
    a = np.clip((1 - mg - .2) / .8, 0, 1)
    ys, xs = np.mgrid[0:H, 0:W]
    a[np.hypot(xs - SPK[0], ys - SPK[1]) < SPK[2]] = 0
    # 가장 큰 덩어리와 그 둘레만(바탕 얼룩 점 빼기)
    lab, k = ndi.label(ndi.binary_dilation(a > .3, iterations=6))
    if k:
        sz = ndi.sum(np.ones_like(a), lab, range(1, k + 1)); keep = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > sz.max() * .02])
        a = a * keep
    am = np.maximum(a, 1e-3)[..., None]
    col = np.clip((im - (1 - am) * MAG) / am, 0, 255)
    m = np.clip(np.minimum(col[..., 0], col[..., 2]) - col[..., 1], 0, None) * (a < .98)   # 가장자리에 남은 자홍 기운
    col = np.dstack([col[..., 0] - m, col[..., 1], col[..., 2] - m])
    a[a < .04] = 0
    yy, xx = np.nonzero(a > 0)
    x0, y0, x1, y1 = int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1
    rgba = np.dstack([col, a * 255]).astype(np.uint8)[y0:y1, x0:x1]
    Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, n + '.webp'), quality=90, method=6)
    cx, by, h = AT.get(n, ((x0 + x1) / 2, y1, y1 - y0))
    w = (x1 - x0) * h / (y1 - y0)
    boxes[n] = [round(cx - w / 2), round(by - h), round(cx + w / 2), round(by)]
    print(n, boxes[n])
# 나무 전구(12/16 가르시아 "거리에 있는 나무에 불빛 전구조명을 덧씌우는 게 나아 · 빤짝거리게 저녁과 밤에") — 12월 계절 소품 'lights'.
#   나무 층(lay/tree_day.webp) 잎 덩어리마다 축 늘어진 줄 몇 가닥을 걸고, 줄 위 일정 간격 점 중 잎 안쪽인 것만 전구 자리. 점은 풍경 그림 점(1125×2000)
LAY = json.load(open(os.path.join(ROOT, 'icons/walk-scene/lay/lay.json')))
tb = LAY['box']['tree']
tr = np.asarray(Image.open(os.path.join(ROOT, 'icons/walk-scene/lay/tree_day.webp')).convert('RGBA')).astype(np.float32)
leaf = ndi.binary_opening(tr[..., 3] > 200, iterations=12)   # 줄기·가로등 기둥처럼 가는 건 빠짐
leaf[330:, 290:430] = False                                    # 벤치
leaf = ndi.binary_erosion(leaf, iterations=8)
lights = []
for b in LAY['crowns']:
    x0, y0, x1, y1 = max(0, b[0] - tb[0]), max(0, b[1] - tb[1]), b[2] - tb[0], b[3] - tb[1]
    sub = leaf[y0:y1, x0:x1]
    rows = np.nonzero(sub.any(1))[0]
    if not len(rows): continue
    top, bot = rows.min(), rows.max()
    for f in (.3, .52, .74):
        yc = top + (bot - top) * f
        cols = np.nonzero(sub[int(yc)])[0]
        if len(cols) < 20: continue
        L, R = cols.min(), cols.max(); sag = (R - L) * .12; tilt = (R - L) * .06 * (1 if f != .52 else -1)
        step = 15
        for t in np.linspace(0, 1, max(3, int((R - L) / step))):
            x = L + (R - L) * t; y = yc - tilt * (t - .5) - sag * (1 - (2 * t - 1) ** 2) + sag * .5
            xi, yi = int(round(x)), int(round(y))
            if 0 <= yi < sub.shape[0] and 0 <= xi < sub.shape[1] and sub[yi, xi]:
                gx, gy = xi + x0 + tb[0], yi + y0 + tb[1]
                if not (gx > 870 and gy < 1115):   # 가로등 머리 피함
                    lights.append([gx, gy])
print('lights', len(lights))
json.dump({'W': 1125, 'H': 2000, 'props': boxes, 'lights': lights}, open(os.path.join(OUT, 'props.json'), 'w'), separators=(',', ':'))
