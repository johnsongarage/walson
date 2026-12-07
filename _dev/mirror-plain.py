# 벽 거울 유리를 비침 없는 맨 유리로 — 12/07 가르시아 "거울에 반사되는게 없게 해줘"
# 받은 그림(icons/soft/new/mirror_wall.webp) 유리 안에 방(벽·걸레받이·마루)이 비쳐 그려져 있어서,
# 액자 안쪽 진한 선 넷을 찾아 그 안을 옅은 회청빛 유리 + 비스듬한 빛줄기 둘로 다시 칠한다. 점 그림(_pic.png)도 다시 줄임.
#
#   python3 _dev/mirror-plain.py          (softcartoon-single.py가 mirror_wall을 다시 자르면 그 뒤에 저절로 부름)
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons', 'soft', 'new')
PIC_W = 22


def plain_glass(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32)
    H, W = a.shape[:2]
    dark = (a[..., :3].max(2) < 140) & (a[..., 3] > 200)

    def fit(pts):            # 점들에 맞는 곧은 선(가운데값에서 먼 점은 버리고 다시)
        p = np.array(pts, np.float32)
        m = np.polyfit(p[:, 0], p[:, 1], 1)
        r = np.abs(np.polyval(m, p[:, 0]) - p[:, 1])
        return np.polyfit(p[r < 3, 0], p[r < 3, 1], 1)

    def runs(col):           # 진한 칸이 이어진 덩어리 [(처음, 끝)]
        d = np.diff(np.concatenate([[0], col.astype(np.int8), [0]]))
        return list(zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0] - 1))

    left, right, top, bot = [], [], [], []
    for y in range(int(H * .2), int(H * .75), 5):
        r = runs(dark[y, :W // 3]); left += [(y, r[-1][1])] if r else []          # 왼쪽 액자 안쪽 선의 오른끝
        r = runs(dark[y, W * 2 // 3:]); right += [(y, W * 2 // 3 + r[0][0])] if r else []
    for x in range(int(W * .25), int(W * .75), 5):
        r = runs(dark[:H // 3, x]); top += [(x, r[1][1])] if len(r) > 1 else []       # 위: 바깥 선 다음 안쪽 선의 아래끝
        r = runs(dark[H * 2 // 3:, x]); bot += [(x, H * 2 // 3 + r[0][0])] if r else []
    L, R, T, B = fit(left), fit(right), fit(top), fit(bot)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    m = 1.5      # 안쪽 선에서 조금 떨어져 칠함(선은 그대로)
    inside = ((xx > np.polyval(L, yy) + m) & (xx < np.polyval(R, yy) - m) &
              (yy > np.polyval(T, xx) + m) & (yy < np.polyval(B, xx) - m))

    # 맨 유리: 위가 조금 밝은 회청빛, 액자 쪽으로 살짝 그늘, 왼아래→오른위로 비스듬한 빛줄기 둘
    t = (yy - np.polyval(T, xx)) / max(1, (np.polyval(B, W / 2) - np.polyval(T, W / 2)))
    base = np.stack([226 - 18 * t, 234 - 14 * t, 238 - 10 * t], -1)
    s = xx * 0.9 + yy          # 비스듬한 좌표(빛줄기 방향)
    s0 = s[inside].min(); s1 = s[inside].max(); u = (s - s0) / max(1, s1 - s0)
    band = np.exp(-((u - .30) / .055) ** 2) * .55 + np.exp(-((u - .42) / .02) ** 2) * .45
    glass = base + (255 - base) * band[..., None]
    dl = np.minimum.reduce([xx - np.polyval(L, yy), np.polyval(R, yy) - xx, yy - np.polyval(T, xx), np.polyval(B, xx) - yy])
    glass *= (1 - 0.07 * np.clip(1 - dl / 10, 0, 1))[..., None]
    out = a.copy()
    out[..., :3] = np.where(inside[..., None], glass, a[..., :3])
    return Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA')


def run():
    p = os.path.join(OUT, 'mirror_wall.webp')
    im = plain_glass(Image.open(p))
    im.save(p, quality=90, method=6)
    pim = im.resize((PIC_W, round(im.height * PIC_W / im.width)), Image.LANCZOS)
    pim.save(os.path.join(OUT, 'mirror_wall_pic.png'))
    print('mirror_wall 맨 유리', im.size, pim.size)


if __name__ == '__main__':
    run()
