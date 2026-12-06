# 소프트 카툰 시험판 그림 손질 — 12/06 가르시아 "1번 시험판부터"(softcartoon-sian.html)
# ① 빈 방(B)·살림 방(A) 오른쪽 아래 그림 AI 표시(반짝이)를 바탕색으로 덮음 → icons/soft/room/
# ② 기본 소품 판(C, 흰 바탕 3×3) → 칸마다 투명 바탕 webp → icons/soft/items/
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon')
ITEMS = ['bed', 'feeder', 'pad', 'basket', 'rug', 'plant', 'lamp', 'shelf', 'frame']


def clean_room(fn, out):
    a = np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGB')).copy()
    H, W = a.shape[:2]
    y0, x0 = int(H * 0.80), int(W * 0.88)          # 반짝이 자리(오른쪽 아래 — 방 밖 바탕)
    ref = np.median(a[y0 - 40:y0 - 5, x0:].reshape(-1, 3), 0)
    a[y0:, x0:] = ref.astype(np.uint8)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    Image.fromarray(a).save(out, quality=88, method=6)


def cut_white(cell):
    f = cell.astype(np.int16)
    white = (f.min(2) > 236) & (f.max(2) - f.min(2) < 14)
    lab, _ = ndi.label(white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    solid = ~bg
    fl, k = ndi.label(ndi.binary_dilation(solid, iterations=4))
    if k > 1:
        sizes = ndi.sum(solid, fl, range(1, k + 1))
        solid &= fl == (1 + int(np.argmax(sizes)))
    al = ndi.gaussian_filter(solid.astype(np.float32), 0.7)   # 가장자리 살짝 부드럽게
    al = np.where(solid, np.maximum(al, 0.5), al * 0.6)
    out = np.dstack([cell, (al * 255).clip(0, 255).astype(np.uint8)])
    ys, xs = np.nonzero(out[..., 3] > 10)
    return Image.fromarray(out, 'RGBA').crop((xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3))


clean_room('room_empty.webp', os.path.join(ROOT, 'icons', 'soft', 'room', 'room_empty.webp'))
clean_room('room_a.webp', os.path.join(ROOT, 'icons', 'soft', 'room', 'room_a.webp'))
rgb = np.asarray(Image.open(os.path.join(SRC, 'items_c.webp')).convert('RGB'))
H, W = rgb.shape[:2]
od = os.path.join(ROOT, 'icons', 'soft', 'items'); os.makedirs(od, exist_ok=True)
for i, n in enumerate(ITEMS):
    r, c = divmod(i, 3)
    im = cut_white(rgb[r * H // 3 + 4:(r + 1) * H // 3 - 4, c * W // 3 + 4:(c + 1) * W // 3 - 4])
    im.save(os.path.join(od, n + '.webp'), quality=90, method=6)
    print(n, im.size)


# ③ 두 칸 이어 붙인 임시 방(12/06 가르시아 "각도에 맞게 방을 하나 더 이어 붙이는" — 시험판 [두 칸]).
#    빈 방을 오른쪽 벽 방향(뒤 모서리 → 오른쪽 모서리 = (612, 275)px)으로 한 칸 밀어 바닥·오른쪽 벽만 덧그린다.
#    진짜는 처음부터 긴 방 한 장으로 받는다 — 이건 느낌 보기용.
def long_room():
    from PIL import ImageDraw
    base = Image.open(os.path.join(ROOT, 'icons', 'soft', 'room', 'room_empty.webp')).convert('RGB')
    W, H = base.size
    dx, dy = 612, 275
    bg = tuple(int(v) for v in np.median(np.asarray(base)[5:40, 5:40].reshape(-1, 3), 0))
    out = Image.new('RGB', (W + dx, H + dy), bg)
    out.paste(base, (0, 0))
    R, F = (1612, 748), (1000, 1030)
    poly = [(R[0], R[1] - 420), (R[0] + dx, R[1] + dy - 420), (R[0] + dx + 110, R[1] + dy - 420), (R[0] + dx + 110, R[1] + dy + 80),
            (F[0] + dx, F[1] + dy + 70), (F[0], F[1] + 70), F, R]
    m = Image.new('L', out.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    shifted = Image.new('RGB', out.size, bg); shifted.paste(base, (dx, dy))
    out.paste(shifted, (0, 0), m)
    out.save(os.path.join(ROOT, 'icons', 'soft', 'room', 'room_long.webp'), quality=88, method=6)
    print('long', out.size)


if __name__ == '__main__':
    long_room()
