# 12/09 카툰 액자 다섯 — 받은 카툰 액자(속 칸이 흰 판)의 속 칸을 찾아
#  · 그림이 정해진 액자(젤리 핑크 = 풍경, 금색 = 푸들, 강아지 초상 = 비숑)는 속 칸에 그림을 세로줄마다 기울기대로 끼워 굽고
#  · 앱이 채우는 액자(우리 개 사진 액자·단짝 액자)는 속 칸을 비운다(앱이 사진·강아지를 밑에 그림)
# 점 그림 칸(_pic.png)도 같은 비로 만들고 속 칸은 알파 1(앱 hdFilled·filledFrame이 그 자리를 찾음).
# 출력: icons/soft/fix2/<이름>.webp · <이름>_pic.png, 속 칸 윗선 기울기(앱 WALL_ART)를 찍음
import numpy as np
from PIL import Image
from collections import deque
R = 'icons/soft/'
JOBS = [  # 이름, 받은 그림, 채울 것(None = 앱이), 점 그림 높이
  ('frame_jelly_pink', R + '1b/frame_jelly_pink.webp', ('land',), 33),
  ('frame_gold', R + '2e/frame_photo.webp', ('dog', R + 'dex/poodle.webp', (120, 178, 170)), 34),
  ('frame_dog', R + '2e/frame_dog.webp', ('dog', R + 'dex/bichon.webp', (244, 214, 200)), 41),
  ('frame_photo', R + '2m/frame_photo.webp', None, 34),
  ('frame_pal', R + '2e/frame_pal.webp', None, 41),
]

def window(a):
  h, w = a.shape[:2]
  rgb = a[..., :3].astype(int); mx = rgb.max(2); mn = rgb.min(2)
  ok = (a[..., 3] > 250) & (mn > 200) & (mx - mn < 40)
  seen = np.zeros((h, w), bool); q = deque([(h // 2, w // 2)])
  if not ok[h // 2, w // 2]: raise SystemExit('가운데가 흰 칸이 아님')
  seen[h // 2, w // 2] = True
  while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
      yy, xx = y + dy, x + dx
      if 0 <= yy < h and 0 <= xx < w and not seen[yy, xx] and ok[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
  # 조금 넓혀 테두리 안쪽 번짐까지
  m = seen.copy()
  for _ in range(2):
    n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
    m = n & (a[..., 3] > 250) & (mn > 150)
  return m

def cols(m):
  top = {}; bot = {}
  for x in range(m.shape[1]):
    ys = np.nonzero(m[:, x])[0]
    if len(ys): top[x] = ys.min(); bot[x] = ys.max()
  return top, bot

def content(kind, W, H):
  if kind[0] == 'land':   # 풍경(예전 그림과 같은 하늘·구름·나무·풀밭) — 부드러운 면으로 그림
    from PIL import ImageDraw, ImageFilter
    S = 3; w, h = W * S, H * S; im = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):
      t = y / h; d.line([(0, y), (w, y)], fill=(int(150 + 80 * t), int(205 + 35 * t), int(240 + 10 * t)))
    for cx, cy, r in ((.28, .2, .09), (.7, .14, .07)):
      for dx, dy, rr in ((-1.1, .2, .8), (0, 0, 1), (1.1, .25, .75)):
        x, y, R = (cx + dx * r) * w, cy * h + dy * r * w, rr * r * w
        d.ellipse([x - R, y - R * .7, x + R, y + R * .7], fill=(255, 255, 255))
    import math
    d.polygon([(0, h)] + [(x, h * (.55 - .06 * math.sin(x / w * 5.2 + .4))) for x in range(0, w + 1, 4)] + [(w, h)], fill=(126, 178, 120))
    for i in range(9):
      x = (i + .3) / 8.6 * w; y = h * (.6 + .03 * math.sin(i * 1.7)); R = w * .075
      d.rectangle([x - R * .12, y, x + R * .12, y + R * 1.1], fill=(120, 86, 60))
      d.ellipse([x - R, y - R * 1.3, x + R, y + R * .5], fill=(64, 128, 74))
      d.ellipse([x - R * .7, y - R * 1.15, x + R * .2, y - R * .3], fill=(92, 156, 92))
    d.polygon([(0, h)] + [(x, h * (.74 - .04 * math.sin(x / w * 3.1 + 1))) for x in range(0, w + 1, 4)] + [(w, h)], fill=(150, 205, 110))
    return im.filter(ImageFilter.GaussianBlur(1.2)).resize((W, H), Image.LANCZOS)
  bg = Image.new('RGB', (W, H), kind[2])
  d = Image.open(kind[1]).convert('RGBA'); s = min(W * .92 / d.width, H * .84 / d.height)
  d = d.resize((max(1, int(d.width * s)), max(1, int(d.height * s))), Image.LANCZOS)
  bg.paste(d, ((W - d.width) // 2, H - d.height), d)
  return bg

for name, src, fill, ph in JOBS:
  im = Image.open(src).convert('RGBA'); a = np.array(im)
  m = window(a); top, bot = cols(m); xs = sorted(top)
  x0, x1 = xs[0], xs[-1]; fh = max(bot[x] - top[x] + 1 for x in xs)
  out = a.copy()
  if fill:
    c = np.array(content(fill, x1 - x0 + 1, fh)).astype(float)
    for x in xs:
      span = bot[x] - top[x] + 1
      col = np.array(Image.fromarray(c[:, x - x0:x - x0 + 1].astype(np.uint8)).resize((1, span), Image.BILINEAR)).astype(float)[:, 0]
      # 위·왼쪽 안쪽 그늘 살짝
      yy = np.arange(span); sh = 1 - 0.18 * np.clip(1 - yy / (span * 0.08), 0, 1)
      col = col * sh[:, None]
      mm = m[top[x]:bot[x] + 1, x]
      seg = out[top[x]:bot[x] + 1, x]
      seg[mm, :3] = col[mm].clip(0, 255).astype(np.uint8); seg[mm, 3] = 255
  else:
    out[m, 3] = 0
  Image.fromarray(out).save('icons/soft/fix2/' + name + '.webp', quality=92, method=6)
  # 점 그림 칸
  pw = max(1, round(im.width * ph / im.height))
  pic = np.array(Image.fromarray(out).resize((pw, ph), Image.LANCZOS))
  pic[..., 3] = np.where(pic[..., 3] > 110, 255, 0)
  if not fill:
    mk = np.array(Image.fromarray((m * 255).astype(np.uint8)).resize((pw, ph), Image.BILINEAR)) > 60
    pic[mk, 3] = 1; pic[mk, :3] = 255
  Image.fromarray(pic).save('icons/soft/fix2/' + name + '_pic.png')
  # 기울기 — 속 칸 윗선(가운데 70%)
  sx = [x for x in xs if x0 + (x1 - x0) * .15 <= x <= x1 - (x1 - x0) * .15]
  k = np.polyfit(sx, [top[x] for x in sx], 1)[0]
  print(name, im.size, 'pic', pw, ph, 'slope %.3f' % k, 'win', x0, x1, fh)
