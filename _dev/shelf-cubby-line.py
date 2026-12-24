#!/usr/bin/env python3
"""1단 수납장(shelf_cubby) 다리 사이 바닥 선 지우기 (2026-12-24 가르시아 "선반 아래에 선이 어색하게 그어져 있어 저 선을 지워줘").

그림을 다시 자르면 이것도 다시 돌리고 azit-room.js DEX_V를 올린다. 판·다리는 건드리지 않고 두 다리 사이 빈 칸만 투명하게.
"""
import os
from PIL import Image
import numpy as np
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
X0, X1, W = 177, 354, 529   # 원본에서 두 다리 테두리 사이

def clear(p):
    a = np.array(Image.open(p).convert('RGBA')); k = a.shape[1] / W
    for x in range(round(X0 * k), round(X1 * k)):
        a[int((262 + (x / k - X0) * .54) * k):, x] = 0   # 윗판 아래 테두리와 선 사이
    return Image.fromarray(a)

big = 'icons/soft/fix/shelf_cubby.webp'
im = clear(big); im.save(big, quality=92, method=6, exact=False)
small = 'icons/soft-s/soft/fix/shelf_cubby.webp'
im.resize(Image.open(small).size, Image.LANCZOS).save(small, quality=90, method=6)
pic = 'icons/soft/fix/shelf_cubby_pic.png'
clear(pic).save(pic)
