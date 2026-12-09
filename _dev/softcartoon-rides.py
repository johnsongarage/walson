# 12/09 카툰 타는 소품 셋 — 사장님 책상(icons/soft/new) · 지붕 개집(3l) · 빨래 바구니(3m)
# 그림은 icons/soft/fix2로, 점 그림 칸(_pic.png)과 얼굴 창(_win_pic.png — 흰 곳만 보임, 칸의 4배)을 만든다.
#  책상 = 의자 등판 너비 × 책상 윗면 뒤 모서리 위 · 개집 = 입구 안 어두운 곳 · 바구니 = 안쪽 입구(타고 내릴 때만)
# 찍힌 점 값(cx·정수리·턱·rim·seat)을 azit.html RIDES(SOFT)에 옮긴다
import numpy as np
from PIL import Image, ImageDraw
from collections import deque
R = 'icons/soft/'
def save(name, im, pw, ph, mask):
  im.save('icons/soft/fix2/' + name + '.webp', quality=92, method=6)
  p = np.array(im.resize((pw, ph), Image.LANCZOS)); p[..., 3] = np.where(p[..., 3] > 110, 255, 0)
  Image.fromarray(p).save('icons/soft/fix2/' + name + '_pic.png')
  w = Image.new('RGBA', (pw * 4, ph * 4), (255, 255, 255, 0)); w.putalpha(mask.resize((pw * 4, ph * 4), Image.LANCZOS))
  w.save('icons/soft/fix2/' + name + '_win_pic.png')

# 책상 — 1316×1132, 칸 80×69. 의자 등판 x 794~1107, 책상 뒤 모서리 y = 88 + 0.4·(x − 285)(원본 픽셀, 600폭 판에서 잰 값 ×2.193)
im = Image.open(R + 'new/desk_boss.webp').convert('RGBA'); W, H = im.size; pw, ph = 80, 69
edge = lambda x: (40 + 0.4 * (x / 2.193 - 130)) * 2.193
m = Image.new('L', (W, H), 0); x0, x1 = 785, 1110
ImageDraw.Draw(m).polygon([(x0, 0), (x1, 0), (x1, edge(x1) + 4), (x0, edge(x0) + 4)], fill=255)
save('desk_boss', im, pw, ph, m)
cx = (x0 + x1) / 2
print('desk_boss cx %.1f chin(모서리) %.1f fw %.1f' % (cx * pw / W, edge(cx) * ph / H, (x1 - x0) * pw / W))

# 개집 — 입구 안 어두운 곳
im = Image.open(R + '3l/house_roof.webp').convert('RGBA'); W, H = im.size; pw, ph = 51, 51
a = np.array(im); lum = a[..., :3].mean(2); ok = (lum < 70) & (a[..., 3] > 200)
sy, sx = int(H * .7), int(W * .3); assert ok[sy, sx]
seen = np.zeros((H, W), bool); seen[sy, sx] = True; q = deque([(sy, sx)])
while q:
  y, x = q.popleft()
  for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
    yy, xx = y + dy, x + dx
    if 0 <= yy < H and 0 <= xx < W and not seen[yy, xx] and ok[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
ys, xs = np.nonzero(seen)
save('house_roof', im, pw, ph, Image.fromarray((seen * 255).astype(np.uint8)))
print('house_roof 입구 x %.1f~%.1f y %.1f~%.1f' % (xs.min() * pw / W, xs.max() * pw / W, ys.min() * ph / H, ys.max() * ph / H))

# 빨래 바구니 — 안쪽 입구 타원(600폭 판 40,70 ~ 560,320)
im = Image.open(R + '3m/laundry_basket.webp').convert('RGBA'); W, H = im.size; pw, ph = 40, 38
k = W / 600; m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).ellipse([40 * k, 60 * k, 560 * k, 330 * k], fill=255)
save('laundry_basket', im, pw, ph, m)
print('laundry 입구 앞 y %.1f cx %.1f' % (330 * k * ph / H, 300 * k * pw / W))
