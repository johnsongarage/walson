# 집 구경 객실 카드 사진 다듬기(12/26) — _dev/room-cards.js가 찍은 PNG의 바깥을 비우고 icons/room-card/<id>_list·_room.webp로. 어두운 방(BG)은 바깥 색 그대로
import glob, os, sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as ndi
SRC = os.environ.get('OUT', '/tmp/room-cards'); DST = os.path.join(os.path.dirname(__file__), '..', 'icons', 'room-card'); BG = ('hotel4', 'roomaf39g')
def f(p):
    k = os.path.basename(p)[:-4]; im = Image.open(p).convert('RGB')
    if k not in BG:
        x = np.asarray(im).astype(int); near = abs(x - x[2, 2]).max(2) < 9; lab, n = ndi.label(near)
        e = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
        m = ndi.binary_erosion(~np.isin(lab, list(e)), iterations=2); im = Image.fromarray(np.dstack([x, ndi.gaussian_filter(m * 255., .7)]).astype('uint8'), 'RGBA')
    for w, t, q in ((2000, 'room', 80), (1100, 'list', 78)):
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{DST}/{k}_{t}.webp', quality=q, method=4)
    return k, im.size, tuple(np.asarray(im)[2, 2][:3])
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as p: print(list(p.map(f, sorted(glob.glob(SRC + '/*.png')))))
