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
    'bowl': (215, 1530, 52),       # 왼쪽 생울타리 앞
    'snowman': (290, 1605, 140),   # 벤치 앞 보도
    'cat': (338, 1424, 92),        # 벤치 위(받은 그림은 오른쪽 담장 위 — 휴대폰에선 잘려서)
    'friend': (606, 1306, 58),     # 길 끝 — 우리 개 머리에 안 가리게 조금 멀리
    'post': (748, 1335, 122),      # 오른쪽 생울타리 앞
    'bike': (858, 1440, 235),
    'xmas': (885, 1585, 190),      # 오른쪽 화단
    'pots': (790, 1662, 150),      # 오른쪽 길가 앞
    'fountain': (746, 1350, 110),  # 공원 입구 오른쪽 잔디
}
SKIP = {'bench'}                 # 풍경에 같은 자리 벤치가 이미 있음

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
json.dump({'W': 1125, 'H': 2000, 'props': boxes}, open(os.path.join(OUT, 'props.json'), 'w'), separators=(',', ':'))
