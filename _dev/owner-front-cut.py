# 견주 다리 앞모습(12/19 가르시아가 준 판 sian-ref/owner-legs/front_<차림>.webp) → 선 세상 정면 컷 다리
# python3 _dev/owner-front-cut.py jeans padding skirt → icons/line/owner/front_<차림>.png + front.json (차림마다 가운데 x·땅 y)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
OAT = (239, 230, 212); INK = (58, 42, 28); meta = {}
for name in sys.argv[1:]:
    src = np.asarray(Image.open('sian-ref/owner-legs/front_%s.webp' % name).convert('RGB')).astype(float)
    BG = src[40:120, 40:120].reshape(-1, 3).mean(0)
    ink = np.clip((BG.mean() - src.mean(2)) / (BG.mean() - 90), 0, 1)
    ink[int(src.shape[0] * .9):, int(src.shape[1] * .85):] = 0          # 오른쪽 아래 그림 AI 별 지움
    ys, xs = np.where(ink > .5)
    x0, x1 = xs.min() - 20, xs.max() + 20; y0 = max(0, ys.min() - 4); y1 = ys.max() + 8
    a = ink[y0:y1, x0:x1].copy(); wall = a > .3
    tx = np.where(wall[:40].any(0))[0]; wall[12, tx.min():tx.max() + 1] = True   # 위를 막아 안쪽을 채울 수 있게
    lab, _ = ndimage.label(~wall)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    inside = ~wall & ~np.isin(lab, list(border))
    o = np.zeros(a.shape + (4,), dtype='uint8'); o[inside] = OAT + (255,)
    al = (a * 255).astype('uint8'); m = al > 8; o[m, :3] = INK; o[m, 3] = np.maximum(o[m, 3], al[m])
    o[:14] = 0
    H = o.shape[0]; F = int(H * .3); f = np.clip(np.arange(H) / F, 0, 1); f = f * f * (3 - 2 * f)
    o[..., 3] = (o[..., 3] * f[:, None]).astype('uint8')
    gy = int(np.where((a > .5).any(1))[0].max())
    im = Image.fromarray(o, 'RGBA'); sc = 420 / H
    im.resize((round(im.width * sc), 420), Image.LANCZOS).save('icons/line/owner/front_%s.png' % name, optimize=True)
    meta[name] = {'w': round(im.width * sc), 'h': 420, 'cx': round(im.width * sc / 2, 1), 'ground': round(gy * sc, 1)}
json.dump(meta, open('icons/line/owner/front.json', 'w')); print(meta)
