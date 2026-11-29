# 첫 별 시안(first-star-sian.html, 2026-11-29) — [아지트] 크림 방에서 창유리를 구멍으로 뚫고 방 둘레 배경을 지운 그림.
# 왜: 처음 켜는 흐름 끝(가르시아 "아지트 넘어가기 장면")에서 밤하늘(3D)이 아지트 창밖 풍경이 되게 —
#     창유리 자리로 실제 3D 하늘(방금 내려온 분홍 별)이 보이고, 방은 밤하늘에 떠 있는 작은 방처럼.
# 창유리 모양 = 밤 창유리 덮개(icons/azit-hd/window_night.webp, 원본 자리 1470,350 — sian-ref/window/README.md)의 투명도를
#   볼록 껍질로 메우고(덮개 안 작은 빈 곳까지) 4픽셀 안쪽으로 줄인다(창틀은 남게).
# 방 둘레 = 네 귀퉁이에서 배경색(베이지)과 비슷한 곳을 채워 투명으로 + 가장자리 한두 겹 더.
# 쓰는 법: python _dev/first-star-room.py → sian-ref/first-star/room_open.webp(반 크기 965×768, 투명)
#          + 창유리 자리(원본 픽셀 — 시안 WIN에 적는 값)를 출력한다.
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WX, WY = 1470, 350          # 밤 창유리 덮개가 놓이는 원본 자리
BG = np.array([211, 194, 176])   # 방 둘레 베이지(귀퉁이 색)


def hull(points):
    """볼록 껍질(monotone chain) — 시계 반대 방향 꼭짓점."""
    pts = sorted(set(points))
    if len(pts) < 3:
        return pts

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def main():
    room = Image.open(os.path.join(ROOT, 'icons/azit-hd/room.webp')).convert('RGBA')
    win = Image.open(os.path.join(ROOT, 'icons/azit-hd/window_night.webp')).convert('RGBA')
    W, H = room.size

    # 창유리 구멍
    a = np.array(win.getchannel('A')) > 128
    pts = []
    for y in range(a.shape[0]):
        xs = np.nonzero(a[y])[0]
        if len(xs):
            pts += [(WX + int(xs[0]), WY + y), (WX + int(xs[-1]), WY + y)]
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon(hull(pts), fill=255)
    mask = mask.filter(ImageFilter.MinFilter(9))   # 4픽셀 안쪽으로 — 창틀을 남김
    hole = np.array(mask) > 0

    # 방 둘레 배경
    fill = room.convert('RGB')
    for c in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
        ImageDraw.floodfill(fill, c, (255, 0, 255), thresh=40)
    f = np.array(fill)
    bg = (f[..., 0] == 255) & (f[..., 1] == 0) & (f[..., 2] == 255)
    near = np.abs(np.array(room.convert('RGB')).astype(int) - BG).sum(-1) < 70
    for _ in range(2):   # 가장자리에 남은 배경색 한두 겹
        d = bg.copy()
        d[1:] |= bg[:-1]; d[:-1] |= bg[1:]; d[:, 1:] |= bg[:, :-1]; d[:, :-1] |= bg[:, 1:]
        bg |= d & near

    out = np.array(room)
    out[..., 3] = np.where(hole | bg, 0, 255).astype(np.uint8)
    img = Image.fromarray(out, 'RGBA').resize((W // 2, H // 2), Image.LANCZOS)
    dst = os.path.join(ROOT, 'sian-ref', 'first-star')
    os.makedirs(dst, exist_ok=True)
    path = os.path.join(dst, 'room_open.webp')
    img.save(path, 'WEBP', quality=90, method=6)

    # 창유리 자리(원본 픽셀) — 가운데와 안쪽 네모(시안이 처음 크기를 정할 때 씀)
    ys, xs = np.nonzero(hole)
    x0, x1 = int(xs.min()) + 8, int(xs.max()) - 8
    cols = hole[:, x0:x1 + 1]
    tops = [int(np.nonzero(cols[:, i])[0].min()) for i in range(cols.shape[1])]
    bots = [int(np.nonzero(cols[:, i])[0].max()) for i in range(cols.shape[1])]
    print('saved', path, img.size, os.path.getsize(path) // 1024, 'KB')
    print('hole bbox', int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()), 'centroid', round(xs.mean()), round(ys.mean()))
    print('inner rect', x0, max(tops), x1, min(bots))


if __name__ == '__main__':
    main()
