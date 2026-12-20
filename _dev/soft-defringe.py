# 카툰 그림 둘레 테 지우기 — 12/20 가르시아 "소품들이 이렇게 주변에 하얗게 나오는데 지난번처럼 테두리 작업을 해서 흰 게 안 보이게"
#   → 같은 날 "견종 강아지 그림도 흰 테 지워줘" (커튼은 12/09 kit-defringe.py).
# 오려 낸 가장자리의 반투명 점(알파 1~253)이 바탕색(소품은 흰 바탕, 강아지는 초록 바탕)을 그대로 들고 있어서,
# 획득 연출처럼 크게 보이거나 어두운 바탕 위에선 윤곽선 밖에 하얀(강아지는 연두빛) 테로 보였다.
# 바깥(투명) 쪽에 붙은 얇은 띠의 반투명 점과 윤곽선 밖에 붙은 불투명 찌꺼기 점의 색을, 둘레 5점 안 가장 진한 불투명 점 색(윤곽선)으로 바꾼다
#   — 알파·모양은 그대로, 원래보다 어두워지는 점만(초록 찌꺼기는 어두워지지 않아도) 바꿈.
#   찌꺼기로 보는 불투명 점: 소품 = 투명 2점 안의 밝은 점(흰 바탕) · 강아지 = 투명 2점 안의 초록빛 점(흰 털을 건드리지 않게)
# 켠 그림(_on — 김·빛 효과)·꼬리콥터 착지 컷(land — 흙먼지)·프로펠러(copter/)·풍선 강아지는 건드리지 않음.
# 그림을 다시 자르거나 새로 넣으면 그 파일에 이것을 다시 돌리고 azit-room.js DEX_V를 올린다(강아지 움직임 그림은 azit.html 그림 판 번호도).
# 쓰는 법: python3 _dev/soft-defringe.py            소품 폴더 전부
#         python3 _dev/soft-defringe.py --dogs     견종 강아지 폴더 전부(icons/soft/dex·<견종>/…)
#         python3 _dev/soft-defringe.py 파일 …      (경로에 /dex/·견종 폴더가 있으면 강아지 규칙)
import glob, os, sys, numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy import ndimage as nd
ROOT = __file__.rsplit('/_dev/', 1)[0]
DIRS = ['1a', '1b', '1c', '1c2', '2a', '2b', '2c', '2d', '2e', '2f', '2l', '2m', '2s', '2s2', '3l', '3m', '3r', '3s', 'c2', 'fix', 'fix2', 'new', 'items', 'app']
DOGS = ['dex', 'beagle', 'bedlington', 'bichon', 'bordercollie', 'chihuahua', 'chihuahua_long', 'cocker', 'corgi', 'dachs', 'frenchie', 'golden', 'greyhound',
        'husky', 'jindo', 'maltese', 'maltipoo', 'minpin', 'pom', 'poodle', 'schnauzer', 'sheltie', 'shiba', 'shihtzu', 'spitz', 'yorkie']
SQ = np.ones((3, 3), bool)
DISK = np.add.outer(np.arange(-5, 6) ** 2, np.arange(-5, 6) ** 2) <= 25
def grow(m, r): return nd.binary_dilation(m, SQ, iterations=r)
def lum(c): return c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11
def greenish(c): return (c[..., 1] > c[..., 0] + 5) & (c[..., 1] > c[..., 2] + 12)   # 초록 바탕 찌꺼기(옅은 연두까지 — 강아지 털엔 이런 색이 없음)
def isdog(p): return '/dex/' in p or any('/' + d + '/' in p for d in DOGS[1:])
def fix(p):
  dog = isdog(p)
  a = np.array(Image.open(p).convert('RGBA')).astype(np.float32)
  rgb, al = a[..., :3], a[..., 3]
  solid = al >= 254
  near = grow(al < 8, 2)
  speck = solid & near & (greenish(rgb) if dog else (lum(rgb) > 185))   # 윤곽선 밖에 붙은 불투명 찌꺼기 점
  core = solid & ~speck
  band = (al > 0) & ~core & grow(al < 8, 3) & grow(core, 5)
  if not band.any(): return 0
  # 둘레 5점 안 불투명 점 중 가장 진한 색 — 밝기와 색을 한 수로 묶어 가장 작은 것을 고름(평균을 내면 안쪽 밝은 면 색이 섞여 다시 옅어짐)
  q = rgb.round().astype(np.int64)
  key = (lum(rgb).round().astype(np.int64) << 24) | (q[..., 0] << 16) | (q[..., 1] << 8) | q[..., 2]
  key = np.where(core, key, np.int64(1) << 40)
  mn = nd.minimum_filter(key, footprint=DISK, mode='constant', cval=np.int64(1) << 40)
  done = mn < (np.int64(1) << 40)
  out = np.stack([(mn >> 16) & 255, (mn >> 8) & 255, mn & 255], -1).astype(np.float32)
  darker = lum(out) < lum(rgb) - 3
  ch = band & done & ((darker & (~speck | (lum(out) < lum(rgb) - 40))) | (greenish(rgb) & dog))
  if not ch.any(): return 0
  rgb[ch] = out[ch]; a[..., :3] = rgb
  Image.fromarray(a.round().clip(0, 255).astype(np.uint8)).save(p, quality=96, alpha_quality=100, method=6)
  return int(ch.sum())
def skip(p):
  n = os.path.basename(p).rsplit('.', 1)[0]
  return n.endswith('_on') or n == 'land' or '/copter/prop' in p or '/balloon' in p
def one(p):
  try: return p, fix(p)
  except Exception as e: return p, -1
if __name__ == '__main__':
  args = sys.argv[1:]
  if args == ['--dogs']: files = sorted(f for d in DOGS for f in glob.glob(f'{ROOT}/icons/soft/{d}/**/*.webp', recursive=True))
  elif args: files = args
  else: files = sorted(f for d in DIRS for f in glob.glob(f'{ROOT}/icons/soft/{d}/*.webp'))
  files = [f for f in files if not skip(f)]
  tot = 0
  with Pool() as pool:
    for p, n in pool.imap_unordered(one, files):
      if n: print(p.split('/icons/soft/')[-1], n); tot += n > 0
  print('고친 그림', tot, '/', len(files))
