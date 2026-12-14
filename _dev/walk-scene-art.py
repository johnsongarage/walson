# 산책 탭 야외 풍경 시안 그림 다듬기(2026-12-14 가르시아가 보낸 그림).
#  - 배경(낮·해 질 녘·밤·흐림): 오른쪽 아래 그림 AI 표시(✦)가 있는 아래 띠를 잘라 내고 webp로.
#  - 강아지 선 그림 셋(늘어진 귀·복슬·선 귀): 선만 있고 몸 안이 비어 있어, 선 틈을 잠깐 메운 뒤
#    바깥(위·오른쪽·등선 끝 위 왼쪽)에서 흘려 채우고 남은 안쪽을 흰 몸으로 칠함. 아래는 몸이 이어져 화면 밖으로 나감.
# 쓰는 법: python3 _dev/walk-scene-art.py 받은그림폴더
#   견종별: python3 _dev/walk-scene-art.py 폴더 --breeds  (폴더 안 파일 이름 = 견종 id, 예: beagle.png → dog_beagle.webp + dogs.json)   (12~14 = 강아지 — 첫 판 5~7은 안 씀, 8 해 질 녘 · 9 밤 · 10 낮 · 11 흐림)
import sys, json, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
SRC = sys.argv[1]; OUT = 'icons/walk-scene/'

def bg(n, name):
    import os
    if not os.path.exists(f'{SRC}/{n}.webp'): print('없음', n, name); return
    a = np.array(Image.open(f'{SRC}/{n}.webp').convert('RGB'))
    # 오른쪽 아래 그림 AI 표시(✦, y 1750 아래)가 있는 띠를 잘라 냄 — 메우면 보도블록 줄이 번져서.
    # 잘린 만큼 바로 위 보도블록(1450~1750)을 세로로 늘려 원래 높이(2000)로 — 가까운 블록이 더 커 보여 원근과 맞음
    h = a.shape[0]
    low = Image.fromarray(a[1450:1750]).resize((a.shape[1], h - 1450), Image.LANCZOS)
    fixed = np.concatenate([a[:1450], np.array(low)])
    Image.fromarray(fixed).save(OUT + f'bg_{name}.webp', quality=84, method=6)

def dog(n, name, x0=None, y1=1800, gap=34, holes=()):
    src = n if isinstance(n, str) else f'{SRC}/{n}.webp'
    a = np.array(Image.open(src).convert('RGBA'))
    if a[..., 3].min() == 255:  # 흰 바탕으로 온 그림 — 진한 선만 남김
        a[..., 3] = np.clip((255 - a[..., :3].mean(-1) - 25) * 3, 0, 255).astype(np.uint8)
    y1 = min(y1, a.shape[0])
    if x0 is None:  # 등선 끝(가장 왼쪽 선)에서 자름 — 등선이 왼쪽 끝으로 나가는 그림이면 0
        x0 = max(0, int(np.where((a[..., 3] > 40).any(0))[0].min()) - 2)
    a = a[:y1, x0:]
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
    # 턱 밑처럼 선에 둘러싸였지만 몸 밖인 빈자리 — 받은 그림 좌표(점)로 짚어 비움
    lab2, _ = nd.label(inside & ~line)
    for hx, hy in holes:
        k = lab2[hy, hx - x0]
        if k: inside[lab2 == k] = False
    out = np.zeros_like(a)
    out[inside] = (255, 255, 255, 255)
    al = a[..., 3:4].astype(float) / 255
    out[..., :3] = (a[..., :3] * al + out[..., :3] * (1 - al)).astype(np.uint8)
    out[..., 3] = np.maximum(out[..., 3], a[..., 3])
    # 몸과 떨어진 조각(그림 AI 표시 ✦ 등)은 버림 — 가장 큰 덩어리만
    lab3, k3 = nd.label(out[..., 3] > 0)
    if k3 > 1:
        big = 1 + int(np.argmax(nd.sum(np.ones_like(lab3), lab3, range(1, k3 + 1))))
        out[lab3 != big] = 0
    ys, xs = np.where(out[..., 3] > 0)
    out = out[ys.min():, xs.min():xs.max() + 1]
    # 코끝 = 위쪽 절반에서 가장 오른쪽 진한 점 — 킁킁 선을 거기 붙임
    dk = (a[ys.min():, xs.min():xs.max() + 1, 3] > 200)
    hh = dk.shape[0] // 2
    yy, xx = np.where(dk[:hh])
    i = xx.argmax()
    Image.fromarray(out).resize((out.shape[1] // 2, out.shape[0] // 2), Image.LANCZOS).save(OUT + f'dog_{name}.webp', quality=88, method=6)
    return {'nose': [round(xx[i] / out.shape[1], 3), round(yy[i] / out.shape[0], 3)], 'ar': round(out.shape[1] / out.shape[0], 3)}

if len(sys.argv) > 2 and sys.argv[2] == '--breeds':
    # 견종별 그림(받은 폴더의 <견종 id>.png|webp) → dog_<id>.webp, 코끝 자리는 dogs.json에 모음
    import glob, os
    jp = OUT + 'dogs.json'
    meta = json.load(open(jp)) if os.path.exists(jp) else {}
    for f in sorted(glob.glob(SRC + '/*.png') + glob.glob(SRC + '/*.webp')):
        bid = os.path.splitext(os.path.basename(f))[0]
        meta[bid] = dog(f, bid)
        print(bid, meta[bid])
    json.dump(meta, open(jp, 'w'), ensure_ascii=False, indent=1)
    sys.exit()

bg(10, 'day'); bg(8, 'dusk'); bg(9, 'night'); bg(11, 'cloudy')
# 12/14 둘째 판 — 뒤에서 본 모습(얼굴 대신 귀·주둥이 끝으로 유추): 12 선 귀 · 13 복슬 · 14 늘어진 귀
meta = {'drop': dog(14, 'drop', 290, holes=[(1560, 1040)]), 'fluff': dog(13, 'fluff', 290, holes=[(1560, 1082)]), 'prick': dog(12, 'prick', 295)}
print(json.dumps(meta))
