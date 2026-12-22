# 12/07 가르시아 (python3 _dev/neon-cocktail.py [frenchie|chihuahua] — 지금 앱은 frenchie)
# 12/07 가르시아 "강아지 네온사인만 떼고 온오프 하면서 켜졌다 꺼지는 형태로" → "선글라스 낀 강아지가 칵테일 한잔 권하는 느낌" —
# 검정 바탕으로 받은 네온(sian-ref/softcartoon/new/neon_cocktail_black.webp, 정면)을 오려 켠 그림·끈 그림 두 장을 같은 칸으로 만든다.
#  · 유리관만: 밝기(가장 큰 채널) 140~190을 투명 → 불투명으로(바깥 번짐·투명 클립·잔 옆 갈고리 선·그림 AI 별 표시는 빠짐)
#  · 선글라스: 받은 그림은 알이 비어 있어 테 안쪽 구멍을 짙은 알로 채움
#  · 켠 그림 = 관 + 관 색으로 번진 빛(앱 벽 위에서 은은하게) · 끈 그림 = 관 색을 빼 옅은 유리 + 번짐 없음
#  · 벽 각도: 정면 그림을 오른쪽 벽용으로(오른쪽이 2:1로 내려가게, y' = y + 0.5x) — 왼쪽 벽에선 앱이 뒤집음(face R)
# → icons/soft/fun5/neon_chihuahua.webp(켠) · neon_chihuahua_off.webp(끈) — 12/22부터 입체(neon3d.py)
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons', 'soft', 'new')
import sys
# 받은 판마다 — 지울 곳(y0, y1, x0, x1), 알 자리(원본 좌표), 알 색
# 12/07 프렌치불독(가르시아가 다시 받음 — 선글라스 알이 어둡고 벽에 붙인 테이프 셋) · 치와와(처음 판 — 알이 비어 있음)
VARIANTS = {
    'frenchie': dict(src='neon_frenchie_black.webp', erase=[(1800, 2000, 1800, 2000)], tape=[(585, 1004), (916, 1418), (1071, 611)],
                     lens=[(818, 859), (1232, 859)], lens_rgb=(44, 18, 24), pink_body=True, body=[(740, 1200), (1320, 1200), (1440, 1420), (1485, 1640), (800, 1660), (700, 1400)]),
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
# 12/22 가르시아 "강아지 네온에도 입체감" — 벽으로 밀기·받침 판·관 두께는 neon3d.py(산책 네온과 같은 길), 출력은 icons/soft/fun5
import neon3d
al = np.clip(ndi.gaussian_filter(ndi.grey_dilation(al, size=(7, 7)), 1.0), 0, 1)
src = np.where((al > 0)[..., None], col_on, 0); base = np.zeros_like(rgb); base[:] = (255, 74, 158)
idx = ndi.distance_transform_edt(~(mx > 170), return_distances=False, return_indices=True); near = ndi.gaussian_filter(rgb, (3, 3, 0))[idx[0], idx[1]]
if V.get('pink_body'):
    rd = ndi.binary_dilation(red, iterations=9); gr = ndi.binary_dilation(green, iterations=9) & ~rd
    base[gr] = (40, 214, 150); base[rd] = (255, 48, 34)
solid = al > .5
if V.get('body'):   # 몸통 아래 열린 데 — 잔에서 등까지 판을 이음
    from PIL import ImageDraw
    pm = Image.new('L', (W, H), 0); ImageDraw.Draw(pm).polygon(V['body'], fill=255); solid = solid | (np.asarray(pm) > 0)
solid = ndi.binary_fill_holes(ndi.binary_dilation(solid, iterations=30))
neon3d.build('neon_chihuahua', al, base, solid, 40, 460, (False,), lens)
