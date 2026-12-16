# 12/16 명화 보상 소품(가르시아 "미리 만들어 둔 개크·개흐를 보상 에셋으로 맛보게 · 나도 저렇게 만들어 보고 싶게 욕심나게") —
#   받은 그림 sian-ref/masterpiece/reward/<이름>_src.webp(오른쪽 아래 그림 AI 반짝이 별은 지움 → <이름>_clean.webp)을
#   받은 카툰 액자(금색 2e/frame_photo · 나무 2e/frame_dog)의 흰 속 칸에 세로줄마다 기울기대로 끼워 굽는다(_dev/softcartoon-frames.py와 같은 길).
#   출력: icons/soft/fix2/<소품>.webp · <소품>_pic.png, 감상용 큰 그림 icons/soft/art/<이름>.webp
#   python3 _dev/masterpiece-frames.py
import os, numpy as np, cv2
from scipy import ndimage
from PIL import Image
from collections import deque
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, 'icons', 'soft')
SRC = os.path.join(ROOT, 'sian-ref', 'masterpiece', 'reward')
JOBS = [  # 소품 그림 이름, 받은 그림, 액자, 점 그림 높이, 가로 맞춤(0 왼쪽 ~ 1 오른쪽 — 강아지가 가운데 오게), 세로 맞춤
  ('art_munch', 'munch', '2e/frame_photo.webp', 51, 0.62, 0.5),
  ('art_gogh', 'gogh', '2e/frame_photo.webp', 51, 0.5, 0.35),
]

def unstar(name):
  # 오른쪽 아래 반짝이(네 갈래 별 — 개크는 어두운 바탕 위 반투명이라 밝기만으론 못 잡음)를
  # 둘레(큰 흐림)보다 밝고 색이 옅은 점으로 찾아 둘레 색으로 메움
  im = cv2.imread(os.path.join(SRC, name + '_src.webp'), cv2.IMREAD_COLOR)
  h, w = im.shape[:2]
  y0, x0 = int(h * .88), int(w * .86)
  roi = im[y0:, x0:].astype(np.float32)
  bg = cv2.medianBlur(im[y0:, x0:], 151).astype(np.float32)
  lum = roi.mean(2) - bg.mean(2)
  sat = roi.max(2) - roi.min(2)
  m = ((lum > 28) & (sat < 60)).astype(np.uint8)
  lab, n = ndimage.label(cv2.dilate(m, np.ones((9, 9), np.uint8)))
  if n:   # 가장 큰 덩어리(별)만
    sz = ndimage.sum(m, lab, range(1, n + 1)); m = ((lab == int(np.argmax(sz)) + 1) & (m > 0)).astype(np.uint8)
  # 빛번짐까지: 별 둘레로 넓히고, 그 안에서 둘레보다 조금이라도 밝은 점
  near = cv2.dilate(m, np.ones((9, 9), np.uint8), iterations=3) > 0
  mm = (m > 0) | (near & (lum > 6))
  mm = cv2.dilate(mm.astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=2)
  full = np.zeros((h, w), np.uint8); full[y0:, x0:] = mm
  out = cv2.inpaint(im, full, 11, cv2.INPAINT_TELEA)
  cv2.imwrite(os.path.join(SRC, name + '_clean.png'), out)
  print(name, 'star px', int((mm > 0).sum()))
  return Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))

def unblend(name, a0=0.53):
  # 12/16 가르시아 "개크 그림 별 지운 자리 더 깔끔하게" — 메우기(inpaint)는 어두운 붓결 위에서 뿌옇게 번져서,
  # 별이 반투명 흰 덧칠(밑 그림 × (1−a) + 흰색 × a)인 걸 거꾸로 풀어 밑 붓결을 되살린다(a 0.53 — 눈으로 맞춤).
  # 밑이 밝아 255에 닿은 점·별 테두리 띠·남은 옅은 점만 둘레로 메움
  im0 = cv2.imread(os.path.join(SRC, name + '_src.webp')); h, w = im0.shape[:2]
  y0, x0 = int(h * .88), int(w * .86)
  roi = im0[y0:, x0:].astype(np.float32); mx = roi.max(2); sat = (mx - roi.min(2)) / (mx + 1)
  bg = cv2.medianBlur(im0[y0:, x0:], 151).astype(np.float32)
  cand = ((sat < 0.3) & (mx > 140) & (roi.mean(2) - bg.mean(2) > 20)).astype(np.uint8)
  n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(cand, np.ones((7, 7), np.uint8)))
  k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
  bx, by, bw, bh = st[k, :4]; cy, cx = y0 + by + bh // 2, x0 + bx + bw // 2
  R = 70; pad = 80
  big = cv2.copyMakeBorder(im0, pad, pad, pad, pad, cv2.BORDER_REFLECT)
  P = big[cy - R + pad:cy + R + pad, cx - R + pad:cx + R + pad].astype(np.float32)
  yy, xx = np.mgrid[:2 * R, :2 * R]; dist = np.hypot(yy - R, xx - R)
  pm = P.max(2); ps = (pm - P.min(2)) / (pm + 1)
  M = ((ps < 0.3) & (pm > 140) & (dist < 48)).astype(np.uint8)
  n, lab, st, _ = cv2.connectedComponentsWithStats(M)
  M = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 40]).astype(np.uint8)
  M = cv2.morphologyEx(M, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
  M = cv2.dilate(M, np.ones((3, 3), np.uint8)); F = cv2.GaussianBlur(M.astype(np.float32), (0, 0), 0.7)
  W = 250.0; A = np.clip(F * a0, 0, 0.9)[..., None]
  Oraw = (P - A * W) / (1 - A); O = np.clip(Oraw, 0, 255).astype(np.uint8)
  clip = (((Oraw.max(2) > 250) | (Oraw.min(2) > 215)) & (M > 0)).astype(np.uint8)
  rim = ((cv2.dilate(M, np.ones((5, 5), np.uint8)) - cv2.erode(M, np.ones((5, 5), np.uint8))) > 0).astype(np.uint8)
  O = cv2.inpaint(O, (cv2.dilate(clip, np.ones((7, 7), np.uint8)) | rim) * 255, 5, cv2.INPAINT_TELEA)
  om = O.max(2).astype(np.float32); os_ = (om - O.min(2)) / (om + 1)
  pale = cv2.dilate(((os_ < 0.38) & (om > 185) & (cv2.dilate(M, np.ones((9, 9), np.uint8)) > 0)).astype(np.uint8), np.ones((9, 9), np.uint8))
  O = cv2.inpaint(O, pale * 255, 12, cv2.INPAINT_NS)
  big[cy - R + pad:cy + R + pad, cx - R + pad:cx + R + pad] = O
  out = big[pad:-pad, pad:-pad]
  cv2.imwrite(os.path.join(SRC, name + '_clean.png'), out)
  print(name, 'star at', cy, cx, 'mask px', int(M.sum()))
  return Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))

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
  m = seen.copy()
  for _ in range(2):
    n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
    m = n & (a[..., 3] > 250) & (mn > 150)
  return m

def cover(img, W, H, ax, ay):
  s = max(W / img.width, H / img.height)
  r = img.resize((max(W, round(img.width * s)), max(H, round(img.height * s))), Image.LANCZOS)
  x = round((r.width - W) * ax); y = round((r.height - H) * ay)
  return r.crop((x, y, x + W, y + H))

os.makedirs(os.path.join(R, 'art'), exist_ok=True)
for name, src, frame, ph, ax, ay in JOBS:
  art = unblend(src) if src == 'munch' else unstar(src)   # 개크는 어두운 붓결이라 거꾸로 풀기
  big = art.copy(); big.thumbnail((900, 1200), Image.LANCZOS)
  big.save(os.path.join(R, 'art', src + '.webp'), quality=88, method=6)
  im = Image.open(os.path.join(R, frame)).convert('RGBA'); a = np.array(im)
  m = window(a)
  top = {}; bot = {}
  for x in range(m.shape[1]):
    ys = np.nonzero(m[:, x])[0]
    if len(ys): top[x] = ys.min(); bot[x] = ys.max()
  xs = sorted(top); x0, x1 = xs[0], xs[-1]; fh = max(bot[x] - top[x] + 1 for x in xs)
  c = np.array(cover(art, x1 - x0 + 1, fh, ax, ay)).astype(float)
  out = a.copy()
  for x in xs:
    span = bot[x] - top[x] + 1
    col = np.array(Image.fromarray(c[:, x - x0:x - x0 + 1].astype(np.uint8)).resize((1, span), Image.BILINEAR)).astype(float)[:, 0]
    yy = np.arange(span); sh = 1 - 0.18 * np.clip(1 - yy / (span * 0.08), 0, 1)
    col = col * sh[:, None]
    mm = m[top[x]:bot[x] + 1, x]; seg = out[top[x]:bot[x] + 1, x]
    seg[mm, :3] = col[mm].clip(0, 255).astype(np.uint8); seg[mm, 3] = 255
  Image.fromarray(out).save(os.path.join(R, 'fix2', name + '.webp'), quality=92, method=6)
  pw = max(1, round(im.width * ph / im.height))
  pic = np.array(Image.fromarray(out).resize((pw, ph), Image.LANCZOS))
  pic[..., 3] = np.where(pic[..., 3] > 110, 255, 0)
  Image.fromarray(pic).save(os.path.join(R, 'fix2', name + '_pic.png'))
  sx = [x for x in xs if x0 + (x1 - x0) * .15 <= x <= x1 - (x1 - x0) * .15]
  k = np.polyfit(sx, [top[x] for x in sx], 1)[0]
  print(name, im.size, 'pic', pw, ph, 'slope %.3f' % k, 'win', x0, x1, fh)
