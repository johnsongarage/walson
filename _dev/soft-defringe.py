# 카툰 소품 둘레 흰 테 지우기 — 12/20 가르시아 "소품들이 이렇게 주변에 하얗게 나오는데 지난번처럼 테두리 작업을 해서 흰 게 안 보이게"
# (커튼은 12/09 kit-defringe.py). 흰 바탕에서 오려 낸 가장자리의 반투명 점(알파 1~253)이 흰 바탕색을 그대로 들고 있어서,
# 획득 연출처럼 크게 보이거나 어두운 바탕 위에선 윤곽선 밖에 하얀 테로 보였다.
# 바깥(투명) 쪽에 붙은 얇은 띠의 반투명 점만, 색을 가까운 불투명 점 색(윤곽선)으로 바꾼다 — 알파·모양은 그대로, 원래보다 어두워지는 점만 바꿈.
# 켠 그림(_on — 김·빛 효과)은 건드리지 않음. 소품 그림을 다시 자르면 이것도 다시 돌리고 azit-room.js DEX_V를 올린다.
# 쓰는 법: python3 _dev/soft-defringe.py [파일 …]   (없으면 소품 폴더 전부)
import glob, sys, numpy as np
from PIL import Image
ROOT = __file__.rsplit('/_dev/', 1)[0]
DIRS = ['1a', '1b', '1c', '1c2', '2a', '2b', '2c', '2d', '2e', '2f', '2l', '2m', '2s', '2s2', '3l', '3m', '3r', '3s', 'c2', 'fix', 'fix2', 'new', 'items', 'app']
def grow(m, r):
  o = m.copy()
  for _ in range(r):
    n = o.copy()
    for dy in (-1, 0, 1):
      for dx in (-1, 0, 1):
        n |= np.roll(np.roll(o, dy, 0), dx, 1)
    o = n
  return o
def lum(c): return c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11
def fix(p):
  im = Image.open(p); a = np.array(im.convert('RGBA')).astype(np.float32)
  a = np.pad(a, ((1, 1), (1, 1), (0, 0)))   # roll이 반대편으로 넘어가지 않게
  rgb, al = a[..., :3], a[..., 3]
  solid = al >= 254
  speck = solid & grow(al < 8, 2) & (lum(rgb) > 185)   # 윤곽선 밖에 붙은 불투명 흰 점(오려 낸 바탕 찌꺼기)
  core = solid & ~speck
  band = (al > 0) & ~core & grow(al < 8, 3) & grow(core, 5)
  if not band.any(): return 0
  # 둘레 5점 안 불투명 점 중 가장 진한 색(윤곽선) — 평균을 내면 안쪽 밝은 면 색이 섞여 다시 옅어짐
  L = np.where(core, lum(rgb), 1e9); best = np.full(al.shape, 1e9, np.float32); out = rgb.copy()
  for dy in range(-5, 6):
    for dx in range(-5, 6):
      if dy * dy + dx * dx > 25: continue
      Ls = np.roll(np.roll(L, dy, 0), dx, 1); m = Ls < best
      best[m] = Ls[m]; out[m] = np.roll(np.roll(rgb, dy, 0), dx, 1)[m]
  done = best < 1e9
  ch = band & done & (lum(out) < lum(rgb) - 3) & (~speck | (lum(out) < lum(rgb) - 40))
  if not ch.any(): return 0
  rgb[ch] = out[ch]; a[..., :3] = rgb
  a = a[1:-1, 1:-1]
  Image.fromarray(a.round().clip(0, 255).astype(np.uint8)).save(p, quality=96, alpha_quality=100, method=6)
  return int(ch.sum())
files = sys.argv[1:] or sorted(f for d in DIRS for f in glob.glob(f'{ROOT}/icons/soft/{d}/*.webp'))
tot = 0
for p in files:
  if p.rsplit('/', 1)[1].rsplit('.', 1)[0].endswith('_on'): continue
  n = fix(p); tot += n > 0
  if n: print(p.split('/icons/soft/')[-1], n)
print('고친 그림', tot)
