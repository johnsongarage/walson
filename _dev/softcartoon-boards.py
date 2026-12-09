# 12/09 카툰 글씨 판 여덟 — 받은 빈 판(오른쪽 벽용)을 icons/soft/fix2에 그대로 + 왼쪽 벽·반대쪽용 _L(뒤집은 빈 판, 글씨는 앱이 다시 씀)
# 점 그림 칸(_pic.png·_L_pic.png)은 예전 점 그림 넓이 그대로 받은 그림 비로. 판 앞면(글씨 칸)을 재어 앱 SIGN_TEXT 줄을 찍는다.
import numpy as np
from PIL import Image
from collections import deque
R = 'icons/soft/'
JOBS = [  # 이름, 받은 그림, 예전 점 그림 w h, 앞면 가운데(비율), 글씨 칸 가로 쓰는 범위(앞면 폭 비율)
  ('bubble_visited', R + '3s/bubble_visited.webp', 52, 48, (.5, .45), (.05, .95)),
  ('bubble_interior', R + '2f/bubble_interior.webp', 50, 42, (.45, .45), (.2, .8)),
  ('panel_guestbook', R + '2f/panel_guestbook.webp', 58, 69, (.5, .5), (.08, .92)),
  ('bubble_poop', R + '2f/bubble_poop.webp', 66, 62, (.55, .5), (.17, .97)),
  ('bubble_chihuahua', R + '2f/bubble_chihuahua.webp', 91, 88, (.45, .5), (.1, .74)),
  ('sign_meetup', R + '2m/sign_meetup.webp', 30, 41, (.5, .25), (.05, .95)),
  ('scroll_dogslife', R + '2f/scroll_dogslife.webp', 39, 70, (.5, .45), (.1, .9)),
  ('stamp_regular', R + '2f/stamp_regular.webp', 37, 45, (.6, .6), (.12, .95)),
]
def face(a, seed):
  h, w = a.shape[:2]; sy, sx = int(seed[1] * h), int(seed[0] * w)
  c0 = a[sy, sx, :3].astype(int); rgb = a[..., :3].astype(int)
  ok = (a[..., 3] > 200) & (np.abs(rgb - c0).sum(2) < 90)
  seen = np.zeros((h, w), bool); seen[sy, sx] = True; q = deque([(sy, sx)])
  while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
      yy, xx = y + dy, x + dx
      if 0 <= yy < h and 0 <= xx < w and not seen[yy, xx] and ok[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
  return seen
for name, src, ow, oh, seed, span in JOBS:
  im = Image.open(src).convert('RGBA'); a = np.array(im); H, W = a.shape[:2]
  m = face(a, seed); xs = np.nonzero(m.any(0))[0]; fx0, fx1 = xs.min(), xs.max()
  x0 = fx0 + (fx1 - fx0) * span[0]; x1 = fx0 + (fx1 - fx0) * span[1]
  cx = [x for x in range(int(x0), int(x1) + 1) if m[:, x].any()]
  top = np.array([np.nonzero(m[:, x])[0].min() for x in cx]); bot = np.array([np.nonzero(m[:, x])[0].max() for x in cx])
  # 글씨 칸 = 세로줄마다 앞면 안쪽(위·아래 12% 비움)에 들어가는 평행사변형 — 기울기는 위·아래 선 평균
  sl = (np.polyfit(cx, top, 1)[0] + np.polyfit(cx, bot, 1)[0]) / 2
  t0 = top - sl * (np.array(cx) - x0); b0 = bot - sl * (np.array(cx) - x0)
  hh = np.percentile(b0, 10) - np.percentile(t0, 90)
  t = np.percentile(t0, 90) + hh * .1; b = np.percentile(b0, 10) - hh * .1
  print("    %s: { x0: %.3f, x1: %.3f, t: %.3f, b: %.3f, sl: %.3f }," % (name, x0 / W, x1 / W, t / H, b / H, sl))
  im.save('icons/soft/fix2/' + name + '.webp', quality=92, method=6)
  L = im.transpose(Image.FLIP_LEFT_RIGHT); L.save('icons/soft/fix2/' + name + '_L.webp', quality=92, method=6)
  s = (ow * oh / (W * H)) ** .5; pw, ph = max(1, round(W * s)), max(1, round(H * s))
  for nm, src_im in ((name, im), (name + '_L', L)):
    p = np.array(src_im.resize((pw, ph), Image.LANCZOS)); p[..., 3] = np.where(p[..., 3] > 110, 255, 0)
    Image.fromarray(p).save('icons/soft/fix2/' + nm + '_pic.png')
  print('      pic', pw, ph, '(예전', ow, oh, ')')
