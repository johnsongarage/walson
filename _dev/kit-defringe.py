# 커튼 조각 둘레 흰 테 지우기 — 12/09 가르시아 "모바일에서 커텐 윗쪽 노이즈 정리".
# 받은 판에서 오려 낸 가장자리(알파 1~250) 점이 흰 바탕색을 그대로 들고 있어, 진한 벽지 위에선 윤곽선 밖에 하얀 톱니로 보였다.
# 반투명 점의 색을 가까운 불투명 점 색(윤곽선)으로 번지게 바꾼다 — 알파·모양은 그대로. room-openings-cut.py로 다시 자르면 이것도 다시 돌린다.
# 쓰는 법: python3 _dev/kit-defringe.py   (icons/soft/kit/open/cur_*.webp)
import glob, numpy as np
from PIL import Image
ROOT = __file__.rsplit('/_dev/', 1)[0]
for p in sorted(glob.glob(f'{ROOT}/icons/soft/kit/open/cur_*.webp')):
  a = np.array(Image.open(p).convert('RGBA')).astype(np.float32)
  rgb, al = a[..., :3], a[..., 3]
  solid = al >= 254
  col = np.where(solid[..., None], rgb, 0); wt = solid.astype(np.float32)
  out = rgb.copy(); done = solid.copy()
  for _ in range(6):   # 한 점씩 바깥으로 — 이미 정한 점의 색 평균
    s = np.zeros_like(col); n = np.zeros_like(wt)
    for dy in (-1, 0, 1):
      for dx in (-1, 0, 1):
        if dy or dx:
          s += np.roll(np.roll(col, dy, 0), dx, 1); n += np.roll(np.roll(wt, dy, 0), dx, 1)
    new = (~done) & (n > 0) & (al > 0)
    out[new] = s[new] / n[new][:, None]
    col[new] = out[new]; wt[new] = 1; done |= new
  a[..., :3] = out
  Image.fromarray(a.round().clip(0, 255).astype(np.uint8)).save(p, quality=96, alpha_quality=100, method=6)
  print(p.rsplit('/', 1)[1], int((~solid & (al > 0)).sum()), '점')
