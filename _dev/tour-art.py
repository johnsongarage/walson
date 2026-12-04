# 첫 아지트 소개 입주식 그림(12/04 가르시아가 받아 온 셰프 카트·덮개·케이크) → icons/tour/*.webp
# 흰 바탕을 가장자리에서부터 지우고(케이크 크림 같은 안쪽 흰색은 남김), 그림만 잘라 줄인다.
# 카트는 바퀴·선반 틈 안쪽 흰 바탕도 지운다(카트엔 원래 흰 면이 없음). 촛불 켠·끈 케이크는 같은 칸으로 자른다(바꿔 끼울 때 안 튀게).
# 다시 돌리기: python3 _dev/tour-art.py  (원본 sian-ref/azit-asset/tour/)
from PIL import Image
from collections import deque
import os
SRC, OUT = 'sian-ref/azit-asset/tour', 'icons/tour'
os.makedirs(OUT, exist_ok=True)

def whiteish(p, lo=232, sp=20):
    return min(p[:3]) >= lo and max(p[:3]) - min(p[:3]) <= sp

def cut(name, inner=False):
    im = Image.open(f'{SRC}/{name}.webp').convert('RGBA'); w, h = im.size; px = im.load()
    seen = bytearray(w * h); q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft(); i = y * w + x
        if seen[i]: continue
        seen[i] = 1
        if not whiteish(px[x, y]): continue
        px[x, y] = (255, 255, 255, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    if inner:
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if p[3] and whiteish(p, 244, 12): px[x, y] = (255, 255, 255, 0)
    # 지운 자리 둘레 흰 테 한 줄 걷기
    a = im.split()[3]
    return im

def save(im, name, box, width):
    c = im.crop(box); r = width / c.width
    c = c.resize((width, round(c.height * r)), Image.LANCZOS)
    c.save(f'{OUT}/{name}.webp', 'WEBP', quality=92, method=6); print(name, c.size)

cart = cut('cart_empty', inner=True); save(cart, 'cart', cart.getbbox(), 640)
cl = cut('cloche'); save(cl, 'cloche', cl.getbbox(), 400)
lit, out = cut('cake_lit'), cut('cake_out')
b1, b2 = lit.getbbox(), out.getbbox()
box = (min(b1[0], b2[0]), min(b1[1], b2[1]), max(b1[2], b2[2]), max(b1[3], b2[3]))
save(lit, 'cake_lit', box, 360); save(out, 'cake_out', box, 360)
print('cake box', box)
