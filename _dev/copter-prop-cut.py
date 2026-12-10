# 꼬리콥터 프로펠러 그림(12/10 가르시아가 받음 — 털 날개 셋·돌 때 원반, 흰색·옅은 회색만, 초록 바탕) → 앱 조각.
# 초록 바탕을 빼고(가장자리 초록 번짐도 지움) 오른쪽 아래 그림 AI 표시는 버린 뒤 그림만 남겨 자른다. 색은 앱이 견종 꼬리 털 색을 곱해 칠함(azit.html PROP).
# 쓰는 법: python3 _dev/copter-prop-cut.py   (sian-ref/softcartoon/prop_blade.webp·prop_disc.webp → icons/soft/copter/)
import numpy as np
from PIL import Image
ROOT = __file__.rsplit('/_dev/', 1)[0]
SIZE = 320
for n in ('blade', 'disc'):
  a = np.array(Image.open(f'{ROOT}/sian-ref/softcartoon/prop_{n}.webp').convert('RGB')).astype(float)
  r, g, b = a[..., 0], a[..., 1], a[..., 2]
  gr = g - np.maximum(r, b)                                   # 초록이 얼마나 센지
  al = np.clip(1 - (gr - 30) / 120, 0, 1)                      # 초록이면 투명
  h, w = al.shape; al[int(h * 0.85):, int(w * 0.85):] = 0       # 그림 AI 표시(오른쪽 아래 별)
  spill = np.clip(gr, 0, None)[..., None] * (al[..., None] < 1)   # 가장자리 초록 번짐 → 초록을 빨강·파랑 수준으로
  a[..., 1] = np.minimum(a[..., 1], np.maximum(r, b) + 8)
  ys, xs = np.where(al > 0.05); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
  im = Image.fromarray(np.dstack([a, al * 255]).round().clip(0, 255).astype(np.uint8)[y0:y1, x0:x1])
  # 정사각으로 — 가운데(허브)가 그림 가운데에 오도록 허브 기준으로 맞춤: 날개 셋 그림은 위아래가 치우쳐 있어 원본 가운데(허브 자리)를 씀
  cy, cx = (h / 2 if n == 'disc' else 1030 / 1932 * h) - y0, w / 2 - x0
  R = max(cx, im.width - cx, cy, im.height - cy)
  sq = Image.new('RGBA', (int(2 * R), int(2 * R)), (0, 0, 0, 0)); sq.paste(im, (int(R - cx), int(R - cy)))
  sq = sq.resize((SIZE, SIZE), Image.LANCZOS)
  sq.save(f'{ROOT}/icons/soft/copter/prop_{n}.webp', quality=92, alpha_quality=100, method=6)
  print(n, sq.size)
