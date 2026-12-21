# 12/21 가르시아 "별빛 프로젝터 주변에 흰색 테두리 생기는 거 제거" — 받은 그림이 스티커처럼 진한 윤곽선 밖에 흰 띠(3~5점)를 두르고 와서,
# 오린 뒤에도 그 띠가 남아 어두운 방·벽에서 하얀 테로 보였다. 바깥(투명)에서부터 밝은 점만 한 겹씩 벗겨 낸다 — 진한 윤곽선에서 멈추니
# 윤곽선 안 크림색 몸통은 건드리지 않음(벗길 수 있는 깊이는 8점까지). 남은 반투명 가장자리는 이어서 soft-defringe.py가 윤곽선 색으로.
# 쓰는 법: python3 _dev/projector-defringe.py && python3 _dev/soft-defringe.py icons/soft/new/projector.webp icons/soft/film/projector_off.webp
#   그림을 다시 자르면(projector-cut.py) 이것부터 다시 돌리고 azit-room.js DEX_V·film.html 그림 번호를 올린다.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = __file__.rsplit('/_dev/', 1)[0]
FILES = ['icons/soft/new/projector.webp', 'icons/soft/film/projector_off.webp', 'icons/soft/film/projector_on.webp']
SQ = np.ones((3, 3), bool)
for f in FILES:
    p = ROOT + '/' + f
    a = np.array(Image.open(p).convert('RGBA'))
    rgb = a[..., :3].astype(int); al = a[..., 3]
    light = (rgb.min(2) > 200) & (rgb.max(2) - rgb.min(2) < 40)   # 흰·옅은 회색(바탕 띠)
    out = al < 128; peeled = 0
    for _ in range(8):
        edge = nd.binary_dilation(out, SQ) & ~out & light
        if not edge.any(): break
        out |= edge; peeled += int(edge.sum())
    a[out & (al >= 128), 3] = 0
    Image.fromarray(a, 'RGBA').save(p, 'WEBP', quality=92, exact=True)
    print(f, 'peeled', peeled)
