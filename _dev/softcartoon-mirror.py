# 글씨 있는 바닥 소품을 좌우로 뒤집은 원본(이름_M) — 12/09 가르시아 "방향 바꾸기가 없는 에셋 추가 · 방향 바꿀 때 각도 주의".
# 그림은 통째로 뒤집고, 글씨 판(네 모서리)만 원래 그림에서 원근 변환으로 뒤집힌 판 자리에 다시 얹는다 → 글씨는 거울 X, 판 기울기는 뒤집힌 쪽 그대로.
# 쓰는 법: python3 _dev/softcartoon-mirror.py   (azit.html MIRROR_ART에 이름이 있으면 앱이 뒤집을 때 이 그림을 씀)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = __file__.rsplit('/_dev/', 1)[0]
# 이름: (원본, [판 네 모서리 (왼위, 오른위, 오른아래, 왼아래) 원본 픽셀, ...])
ART = {
  'cart_bungeoppang': ('icons/soft/new/cart_bungeoppang.webp', [
    [(226, 330), (582, 488), (584, 662), (229, 492)],      # 붕어빵 원조 걸이 판(테두리 안쪽)
    [(971, 1167), (1152, 1250), (1120, 1585), (896, 1497), 'light'],  # 단팥·슈크림 입간판 — 판은 뒤집힌 그림 그대로, 밝은 글씨만 옮김(판 모양이 고르지 않아서)
  ]),
}
def coeffs(dst, src):   # PIL PERSPECTIVE: 결과 점(dst) → 원본 점(src)
  A = []; B = []
  for (x, y), (u, v) in zip(dst, src):
    A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
    A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
  return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()
for name, (src, quads) in ART.items():
  im = Image.open(f'{ROOT}/{src}').convert('RGBA'); W, H = im.size
  out = im.transpose(Image.FLIP_LEFT_RIGHT)
  m = lambda p: (W - 1 - p[0], p[1])
  for q in quads:
    only = q[4] if len(q) > 4 else None; q = q[:4]
    tl, tr, br, bl = q
    tgt = [m(tr), m(tl), m(bl), m(br)]   # 뒤집힌 판의 왼위·오른위·오른아래·왼아래 ← 원래 판의 왼위·오른위·오른아래·왼아래
    warped = im.transform((W, H), Image.PERSPECTIVE, coeffs(tgt, q), Image.BICUBIC)
    S = 4; mk = Image.new('L', (W * S, H * S), 0)
    ImageDraw.Draw(mk).polygon([(x * S, y * S) for x, y in tgt], fill=255)
    mk = mk.resize((W, H), Image.LANCZOS)
    a = np.array(warped).astype(float); o = np.array(out).astype(float); k = np.array(mk, float)[..., None] / 255 * (a[..., 3:4] > 0)
    if only == 'light':   # 글씨 점만(밝고 색이 옅은 점) — 뒤집힌 그림의 거울 글씨는 둘레 판 색으로 메우고, 바른 글씨만 얹는다
      def textmask(arr, poly):
        pm = Image.new('L', (W, H), 0); ImageDraw.Draw(pm).polygon(poly, fill=255)
        r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]; lum = (r + g + b) / 3
        t = ((lum > 175) & (arr[..., 3] > 0) & (np.array(pm) > 0)).astype(np.uint8) * 255
        return np.array(Image.fromarray(t).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)), float) / 255
      mt = textmask(o, tgt)[..., None]
      wgt = 1 - (mt > 0.02)
      def box(x, r=7):   # 상자 흐림 세 번 ≈ 가우스
        for _ in range(3):
          for ax in (0, 1):
            c = np.cumsum(np.pad(x, [(r + 1, r) if d == ax else (0, 0) for d in range(x.ndim)], mode='edge'), axis=ax)
            x = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
        return x
      blur = box
      fill = blur(o[..., :3] * wgt) / np.maximum(blur(wgt[..., 0])[..., None], 1e-3)
      o[..., :3] = o[..., :3] * (1 - mt) + fill * mt
      k = textmask(a, tgt)[..., None] * (a[..., 3:4] > 0)
    out = Image.fromarray((o * (1 - k) + a * k).round().clip(0, 255).astype(np.uint8))
  dst = src.replace('.webp', '_M.webp'); out.save(f'{ROOT}/{dst}', quality=90, method=6); print(dst, out.size)
