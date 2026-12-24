# 첫 화면 방 그림(icons/first-star/room_open.webp)에서 아래 선반을 지움 — 실제 처음 방은 선반이 하나(12/24). 한 번만 돌림(git 원본에서).
from PIL import Image
P = 'icons/first-star/room_open.webp'
im = Image.open(P).convert('RGBA'); px = im.load(); X, Y = 480, 60
for x in range(14, 180):
    a = 140 if x <= 48 else round(140 + (x - 48) * .385)
    b = round(211 + (x - 10) * .4) - 8
    m = lambda y: [sum(px[X + x + d, Y + y + e][k] for d in (-1, 0, 1) for e in (-1, 0, 1)) / 9 for k in range(3)]
    p, q = m(a), m(b)
    for y in range(a, b + 1):
        t = (y - a) / (b - a)
        px[X + x, Y + y] = tuple(round(p[k] + (q[k] - p[k]) * t) for k in range(3)) + (255,)
im.save(P, quality=92, method=6, exact=True)
