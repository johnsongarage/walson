# 산책 탭 야외 풍경 시안 그림 다듬기(2026-12-14 가르시아가 보낸 그림).
#  - 배경 셋(낮·해 질 녘·밤): 오른쪽 아래 그림 AI 표시(✦)를 둘레 색으로 메워 지우고 webp로.
#  - 강아지 선 그림 셋(늘어진 귀·복슬·선 귀): 선만 있고 몸 안이 비어 있어, 선 틈을 잠깐 메운 뒤
#    바깥(위·오른쪽·등선 끝 위 왼쪽)에서 흘려 채우고 남은 안쪽을 흰 몸으로 칠함. 아래는 몸이 이어져 화면 밖으로 나감.
# 쓰는 법: python3 _dev/walk-scene-art.py 받은그림폴더   (5~7 = 강아지, 8 해 질 녘 · 9 밤 · 10 낮 · 11 흐림)
import sys, json, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
SRC = sys.argv[1]; OUT = 'icons/walk-scene/'

def bg(n, name):
    import os
    if not os.path.exists(f'{SRC}/{n}.webp'): print('없음', n, name); return
    a = np.array(Image.open(f'{SRC}/{n}.webp').convert('RGB'))
    h, w = a.shape[:2]
    m = np.zeros((h, w), np.uint8)
    # ✦ 표시 자리 — 오른쪽 아래 두 곳(그림마다 같은 자리)
    for cx, cy, r in ((945, 1815, 46), (1040, 1915, 52)):
        cv2.circle(m, (cx, cy), r, 255, -1)
    fixed = cv2.inpaint(a, m, 9, cv2.INPAINT_TELEA)
    Image.fromarray(fixed).save(OUT + f'bg_{name}.webp', quality=84, method=6)

def dog(n, name, x0, y1=1800, gap=34):
    a = np.array(Image.open(f'{SRC}/{n}.webp').convert('RGBA'))[:y1, x0:]
    line = a[..., 3] > 40
    closed = nd.binary_dilation(line, iterations=gap)
    h, w = line.shape
    seed = np.zeros_like(line)
    seed[0, :] = True; seed[:, -1] = True
    col = np.where(closed[:, 0])[0]
    seed[: (col[0] if len(col) else h), 0] = True
    seed &= ~closed
    lab, _ = nd.label(~closed)
    outside = np.isin(lab, np.unique(lab[seed])) & (lab > 0)
    # 메운 만큼 바깥을 다시 넓히되 선은 넘지 않게 — 털 사이 오목한 틈까지 바깥으로
    for _ in range(gap + 6):
        outside = nd.binary_dilation(outside) & ~line
    inside = ~outside
    inside = nd.binary_fill_holes(inside | line)
    out = np.zeros_like(a)
    out[inside] = (255, 255, 255, 255)
    al = a[..., 3:4].astype(float) / 255
    out[..., :3] = (a[..., :3] * al + out[..., :3] * (1 - al)).astype(np.uint8)
    out[..., 3] = np.maximum(out[..., 3], a[..., 3])
    ys, xs = np.where(out[..., 3] > 0)
    out = out[ys.min():, xs.min():xs.max() + 1]
    # 코끝 = 위쪽 절반에서 가장 오른쪽 진한 점 — 킁킁 선을 거기 붙임
    dk = (a[ys.min():, xs.min():xs.max() + 1, 3] > 200)
    hh = dk.shape[0] // 2
    yy, xx = np.where(dk[:hh])
    i = xx.argmax()
    Image.fromarray(out).resize((out.shape[1] // 2, out.shape[0] // 2), Image.LANCZOS).save(OUT + f'dog_{name}.webp', quality=88, method=6)
    return {'nose': [round(xx[i] / out.shape[1], 3), round(yy[i] / out.shape[0], 3)], 'ar': round(out.shape[1] / out.shape[0], 3)}

bg(10, 'day'); bg(8, 'dusk'); bg(9, 'night'); bg(11, 'cloudy')
meta = {'drop': dog(5, 'drop', 285), 'fluff': dog(6, 'fluff', 285), 'prick': dog(7, 'prick', 310)}
print(json.dumps(meta))
