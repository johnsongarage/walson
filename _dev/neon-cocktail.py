# 12/07 가르시아 (python3 _dev/neon-cocktail.py [frenchie|chihuahua] — 지금 앱은 frenchie)
# 12/07 가르시아 "강아지 네온사인만 떼고 온오프 하면서 켜졌다 꺼지는 형태로" → "선글라스 낀 강아지가 칵테일 한잔 권하는 느낌" —
# 검정 바탕으로 받은 네온(sian-ref/softcartoon/new/neon_cocktail_black.webp, 정면)을 오려 켠 그림·끈 그림 두 장을 같은 칸으로 만든다.
#  · 유리관만: 밝기(가장 큰 채널) 140~190을 투명 → 불투명으로(바깥 번짐·투명 클립·잔 옆 갈고리 선·그림 AI 별 표시는 빠짐)
#  · 선글라스: 받은 그림은 알이 비어 있어 테 안쪽 구멍을 짙은 알로 채움
#  · 켠 그림 = 관 + 관 색으로 번진 빛(앱 벽 위에서 은은하게) · 끈 그림 = 관 색을 빼 옅은 유리 + 번짐 없음
#  · 벽 각도: 정면 그림을 오른쪽 벽용으로(오른쪽이 2:1로 내려가게, y' = y + 0.5x) — 왼쪽 벽에선 앱이 뒤집음(face R)
# → icons/soft/new/neon_chihuahua.webp(켠) · neon_chihuahua_off.webp(끈) · 점 칸 _pic.png 둘
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons', 'soft', 'new')
PIC_W = 34                      # 방 점 폭(예전 네온 32 — 기울이면 조금 넓어짐)
import sys
# 받은 판마다 — 지울 곳(y0, y1, x0, x1), 알 자리(원본 좌표), 알 색
# 12/07 프렌치불독(가르시아가 다시 받음 — 선글라스 알이 어둡고 벽에 붙인 테이프 셋) · 치와와(처음 판 — 알이 비어 있음)
VARIANTS = {
    'frenchie': dict(src='neon_frenchie_black.webp', erase=[(1800, 2000, 1800, 2000)], tape=[(585, 1004), (916, 1418), (1071, 611)],
                     lens=[(818, 859), (1232, 859)], lens_rgb=(44, 18, 24), pink_body=True),
    'chihuahua': dict(src='neon_cocktail_black.webp', erase=[(1800, 2000, 1800, 2000), (1370, 1530, 870, 935)], tape=[],
                      lens=[(int(775 * 1.035), int(870 * 1.035)), (int(1060 * 1.035), int(740 * 1.035))], lens_rgb=(46, 24, 36)),
}
V = VARIANTS[sys.argv[1] if len(sys.argv) > 1 else 'frenchie']
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'new', V['src'])

rgb = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W = rgb.shape[:2]
mx = rgb.max(2)
al = np.clip((mx - 140) / 50, 0, 1)
for y0, y1, x0, x1 in V['erase']: al[y0:y1, x0:x1] = 0   # 별 표시 · (치와와) 잔 옆 갈고리 선
for ty, tx in V['tape']:                                # 벽에 붙인 투명 테이프 — 회색(색이 거의 없는) 점만 지움
    blk = rgb[ty - 50:ty + 50, tx - 50:tx + 50]
    grey = (blk.max(2) - blk.min(2)) < 40
    al[ty - 50:ty + 50, tx - 50:tx + 50][grey] = 0
lab, n = ndi.label(al > 0.3)                            # 부스러기 빼기
sz = ndi.sum(np.ones_like(al), lab, range(1, n + 1))
al[~np.isin(lab, 1 + np.nonzero(sz > 300)[0])] = 0
col = np.clip(rgb * (255 / np.maximum(mx, 1))[..., None], 0, 255)   # 관 색(밝기 끌어올림)
# 크림 벽 위에선 옅은 분홍 선 그림처럼 보여서(12/07 방에서 봄) 관 색을 진하게 — 회색 축에서 1.9배 멀리
SAT = 1.9
grey = col.mean(2, keepdims=True)
col_on = np.clip(grey + (col - grey) * SAT, 0, 255)

# 12/07 가르시아 "켜졌을 때 몸통 색을 일관된 핑크톤으로, 코 주변도 · 안경과 칵테일 컵은 그대로" —
# 받은 그림은 몸통이 옅은 분홍·코와 입 둘레가 진한 분홍으로 달라서, 안경(빨강)·잔(초록)·체리(빨강)만 남기고 나머지 관을 한 분홍으로
PINK = np.array(V.get('pink', (255, 108, 172)), np.float32)
if V.get('pink_body'):
    hsv = np.asarray(Image.open(SRC).convert('HSV')).astype(np.float32)
    hue = hsv[..., 0] * 360 / 255; sat = hsv[..., 1] / 255
    tubeish = al > 0.2
    red = tubeish & ((hue >= 345) | (hue < 25)) & (sat > 0.45)
    lab, n = ndi.label(ndi.binary_closing(red, iterations=2))
    sz = ndi.sum(np.ones_like(al), lab, range(1, n + 1))
    red = np.isin(lab, 1 + np.nonzero(sz > 1500)[0])          # 몸통 가장자리의 붉은 점은 빼고 안경·체리만
    green = tubeish & (hue >= 90) & (hue < 200)
    keep = ndi.binary_dilation(red | green, iterations=4)
    body = (al > 0) & ~keep
    # 관 가운데는 하얗게 — 관 폭 안에서 가장자리로부터 거리(관 굵기마다 그 자리 최대로 나눔)
    d = ndi.distance_transform_edt(al > 0.5)
    core = np.clip(d / np.maximum(ndi.maximum_filter(d, 31), 1), 0, 1) ** 2
    pk = PINK + (255 - PINK) * (0.55 * core)[..., None]
    col_on[body] = pk[body]
    col[body] = PINK * 0.9                                   # 끈 그림 유리에 비치는 색도 같은 분홍으로
    print('분홍으로 칠한 관', int(body.sum()), '안경·체리', int(red.sum()), '잔', int(green.sum()))

# 선글라스 알 — 테 안쪽 구멍 중 두 알 자리(표시 좌표 ×1.035)를 품은 것
tube = al > 0.5
holes, hn = ndi.label(~tube)
lens = np.zeros_like(tube)
for cx, cy in V['lens']:
    k = holes[cy, cx]
    if k: lens |= holes == k
lens = ndi.binary_dilation(lens, iterations=3) & ~ndi.binary_erosion(tube, iterations=1)
print('알 넓이', int(lens.sum()))
LENS = np.array(V['lens_rgb'], np.float32)

def comp(tube_rgb, glow):
    out = np.zeros((H, W, 4), np.float32)
    if glow:      # 관 색으로 번진 빛 — 알파를 흐려 낮게
        g = np.clip(ndi.gaussian_filter(al, 14) * 1.1, 0, 0.8)
        gc = np.stack([ndi.gaussian_filter(col_on[..., i] * al, 14) for i in range(3)], -1) / np.maximum(ndi.gaussian_filter(al, 14), 1e-3)[..., None]
        out[..., :3] = gc; out[..., 3] = g
    la = lens * 0.92                                     # 알
    out[..., :3] = out[..., :3] * (1 - la[..., None]) + LENS * la[..., None]; out[..., 3] = la + out[..., 3] * (1 - la)
    a2 = al                                              # 관
    out[..., :3] = (out[..., :3] * out[..., 3:4] * (1 - a2[..., None]) + tube_rgb * a2[..., None]) / np.maximum(a2 + out[..., 3] * (1 - a2), 1e-3)[..., None]
    out[..., 3] = a2 + out[..., 3] * (1 - a2)
    return out

GLASS = np.array([168, 158, 166], np.float32)   # 꺼진 유리 — 밝은 벽에선 옅은 회분홍, 어두운 벽에서 덜 튀게
off_rgb = (col * 0.30 + GLASS * 0.70) * (0.55 + 0.45 * (col.mean(2, keepdims=True) / 255))   # 꺼진 유리 — 관 색이 조금만 비침
on = comp(col_on, True); off = comp(off_rgb, False)

def shear(im):                  # 오른쪽 벽용: 세로선은 그대로, 오른쪽으로 갈수록 0.5씩 내려감
    h, w = im.shape[:2]; H2 = h + int(np.ceil(0.5 * w)) + 2
    dst = np.zeros((H2, w, 4), np.float32)
    for x in range(w):
        o = 0.5 * x; i0 = int(np.floor(o)); f = o - i0
        dst[i0:i0 + h, x] += im[:, x] * (1 - f); dst[i0 + 1:i0 + 1 + h, x] += im[:, x] * f
    return dst

def pm(im):                     # 알파 곱한 색으로(밀 때 가장자리 섞임이 맞게) — 끝나면 되돌림
    o = im.copy(); o[..., :3] *= o[..., 3:4]; return o
on_s, off_s = shear(pm(on)), shear(pm(off))
ys, xs = np.nonzero(on_s[..., 3] > 0.02)
box = (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3)
for name, im in (('neon_chihuahua', on_s), ('neon_chihuahua_off', off_s)):
    im = im[box[1]:box[3], box[0]:box[2]].copy()
    im[..., :3] /= np.maximum(im[..., 3:4], 1e-4)
    o = np.dstack([np.clip(im[..., :3], 0, 255), np.clip(im[..., 3] * 255, 0, 255)]).astype(np.uint8)
    img = Image.fromarray(o, 'RGBA')
    img = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)   # 2000점 원본 → 반(다른 카툰 소품과 비슷한 크기)
    img.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=92)
    ph = round(img.height * PIC_W / img.width)
    img.resize((PIC_W, ph), Image.LANCZOS).save(os.path.join(OUT, name + '_pic.png'))
    print(name, img.size, '점 칸', (PIC_W, ph))
