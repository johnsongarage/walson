# 받은 원조 멍주민 명패(12/16, 초록 바탕 · sian-ref/recv-1216/plaque_early.webp — 오른쪽 벽 빈 판) →
#   icons/soft/fix2/plaque_early.webp(오른쪽 벽) · plaque_early_L.webp(뒤집은 왼쪽 벽용) · _pic.png(점 그림 칸 폭 PIC_W)
#   글씨는 앱이 판 기울기대로 씀(azit.html SIGN_TEXT plaque_early — 앞면 값은 이 스크립트가 잰 것을 찍음)
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'recv-1216', 'plaque_early.webp')
OUT = os.path.join(ROOT, 'icons', 'soft', 'fix2')
PIC_W = 30
im = np.array(Image.open(SRC).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
dom = g - np.maximum(r, b)
a = np.clip(1 - (dom - 25) / 55, 0, 1)
H, W = a.shape
a[int(H * .88):, int(W * .88):] = 0            # 오른쪽 아래 반짝이
spill = dom > 0
im[..., 1] = np.where(spill, np.minimum(g, np.maximum(r, b) + 6), g)
lab, n = ndimage.label(a > .5)
if n > 1:
    sizes = ndimage.sum(a > .5, lab, range(n + 1)); keep = int(np.argmax(sizes[1:]) + 1)
    near = ndimage.binary_dilation(lab == keep, iterations=6); a[~near] = 0
rgba = np.dstack([np.clip(im, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)])
out = Image.fromarray(rgba, 'RGBA')
bx = out.getbbox(); out = out.crop((bx[0] - 4, bx[1] - 4, bx[2] + 4, bx[3] + 4))
out = out.resize((round(out.width * .5), round(out.height * .5)), Image.LANCZOS)
# 앞면(진남색 칸) 재기 — 남색 점 영역의 왼쪽·오른쪽 끝과 그 열의 위·아래
A = np.array(out).astype(int)
navy = (A[..., 3] > 200) & (A[..., 2] > A[..., 0] + 15) & (A[..., 2] < 140)
ys, xs = np.nonzero(navy)
x0, x1 = xs.min(), xs.max()
def col(x):
    c = np.nonzero(navy[:, x])[0]; return c.min(), c.max()
L0 = col(x0 + 3); R0 = col(x1 - 3)
sl = (R0[1] - L0[1]) / (x1 - x0 - 6)         # 아랫변 기울기(윗변은 둥근 지붕이라)
top = L0[0] + sl * 0; bot = L0[1]
# 글씨 칸은 아치 아래 사각 부분 — 왼쪽 끝 위에서 조금 내려 시작
w, h = out.size
t = (L0[0] + 0.12 * (bot - L0[0])) / h; b = (bot - 0.08 * (bot - L0[0])) / h
print("plaque_early: { x0: %.3f, x1: %.3f, t: %.3f, b: %.3f, sl: %.3f }" % ((x0 + 4) / w, (x1 - 4) / w, t, b, sl))
out.save(os.path.join(OUT, 'plaque_early.webp'), quality=90, method=6)
out.transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(OUT, 'plaque_early_L.webp'), quality=90, method=6)
pic = out.resize((PIC_W, round(out.height * PIC_W / out.width)), Image.LANCZOS)
pic.save(os.path.join(OUT, 'plaque_early_pic.png')); pic.transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(OUT, 'plaque_early_L_pic.png'))
print('size', out.size, pic.size)
