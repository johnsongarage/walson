# 견주 손(12/19 가르시아가 준 판 sian-ref/owner-legs/hands.webp) → 선 세상 손 넷
# python3 _dev/hands-cut.py → icons/line/hand/<이름>.png + hands.json(쥔 자리: 줄이 나오는 끝 · 손잡이 쥔 가운데)
# side 옆에 내린 손 · swing 앞으로 흔든 손 · front 정면 내린 손 · push 개모차 손잡이(가로대는 손 밖을 지움)
import json, numpy as np
from PIL import Image
from scipy import ndimage
src = np.asarray(Image.open('sian-ref/owner-legs/hands.webp').convert('RGB')).astype(float)
BG = src[20:80, 900:1000].reshape(-1, 3).mean(0); OAT = (239, 230, 212); INK = (58, 42, 28)
ink = np.clip((BG.mean() - src.mean(2)) / (BG.mean() - 90), 0, 1)
P = {   # 칸 · 쥔 자리(원본 좌표)
    'side':  ((420, 80, 730, 725), (512, 712)),
    'swing': ((1210, 820, 1600, 1435), (1243, 1420)),
    'front': ((480, 805, 680, 1440), (553, 1428)),
    'push':  ((1075, 165, 1725, 565), (1290, 470)),
}
meta = {}
for n, (box, at) in P.items():
    x0, y0, x1, y1 = box; a = ink[y0:y1, x0:x1].copy()
    if n == 'push':   # 가로대: 주먹 앞(왼쪽)으로 나온 막대는 지움 — 개모차 그림의 손잡이 위에 얹음, 뒤(오른쪽)는 손잡이가 이어지듯 둠
        a[410 - y0:530 - y0, :1185 - x0] = 0
    wall = ndimage.binary_dilation(a > .22)
    # 팔이 들어오는 가장자리(위 · 개모차 손은 위와 오른쪽)를 막고, 나머지 가장자리에 닿는 칸만 바깥
    # 팔이 들어오는 쪽을 막음 — 팔 선마다 처음 나오는 줄 중 가장 늦은 줄까지(선이 늦게 시작해 위 틈으로 새지 않게)
    if n == 'push':
        band = wall[:, -int(wall.shape[1] * .15):]; rows = np.where(band.any(1))[0]
        cl = max(int(np.where(wall[r])[0].max()) for r in rows) if len(rows) else wall.shape[1] - 1
        firsts = [int(np.where(wall[r])[0].max()) for r in rows]; wall[:, min(firsts) - 3:] = True
    else:
        band = wall[:int(wall.shape[0] * .2)]; cols = np.where(band.any(0))[0]
        firsts = [int(np.where(band[:, c])[0].min()) for c in cols]; wall[:max(firsts) + 3] = True
    lab, _ = ndimage.label(~wall)
    edges = [lab[-1], lab[:, 0]] + ([] if n == 'push' else [lab[:, -1]])
    brd = set(np.unique(np.concatenate(edges))) | {0}
    inside = ~wall & ~np.isin(lab, list(brd))
    o = np.zeros(a.shape + (4,), dtype='uint8'); o[inside] = OAT + (255,)
    al = (a * 255).astype('uint8'); m = al > 8; o[m, :3] = INK; o[m, 3] = np.maximum(o[m, 3], al[m])
    H, W = o.shape[:2]
    if n == 'push':   # 오른쪽 위(팔 끝)로 옅어짐
        yy, xx = np.mgrid[0:H, 0:W]; d = (xx / W) - (yy / H) * .6
        f = np.clip((.95 - d) / .35, 0, 1)
    else:             # 위로 옅어짐
        f = np.clip(np.arange(H) / (H * .32), 0, 1)[:, None] * np.ones((1, W))
    f = f * f * (3 - 2 * f); o[..., 3] = (o[..., 3] * f).astype('uint8')
    Image.fromarray(o, 'RGBA').save('icons/line/hand/%s.png' % n, optimize=True)
    meta[n] = {'w': W, 'h': H, 'ax': at[0] - x0, 'ay': at[1] - y0}
json.dump(meta, open('icons/line/hand/hands.json', 'w')); print(meta)
