# 도트 그림을 Scale2x(EPX)로 촘촘하게 — 도트 해상도 비교 시안용(2026-12-06 가르시아 "도트에 대한 반감 · 좀 더 고해상도 도트")
#
# 왜: 강아지·소품 원본이 모두 도트 그림이라 매끈한 원본이 없다. 새로 그려 받기 전에, 지금 그림을
# 계단만 다듬어 2배(점 하나 → 네 점, 대각선이 매끄러워짐)·4배로 촘촘하게 하면 어떻게 보이는지 본다.
# Scale2x는 색을 새로 만들지 않는다(이웃 점 색만 옮김) — 도트 느낌은 남고 계단만 줄어든다.
#
# 쓰는 법(저장소 맨 위에서): python3 _dev/dot-upscale.py 그림.png [그림.png …] --out 폴더 [--times 1|2]
import os, sys
import numpy as np
from PIL import Image


def scale2x(a):
    """a: (h, w, 4) uint8 → (2h, 2w, 4). 투명 점은 색을 (0,0,0,0)으로 맞춰 비교"""
    a = a.copy(); a[a[..., 3] == 0] = 0
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode='edge')
    P = p[1:-1, 1:-1]; A = p[:-2, 1:-1]; D = p[2:, 1:-1]; C = p[1:-1, :-2]; B = p[1:-1, 2:]
    eq = lambda x, y: np.all(x == y, axis=-1)
    e0 = np.where((eq(C, A) & ~eq(C, D) & ~eq(A, B))[..., None], A, P)
    e1 = np.where((eq(A, B) & ~eq(A, C) & ~eq(B, D))[..., None], B, P)
    e2 = np.where((eq(D, C) & ~eq(D, B) & ~eq(C, A))[..., None], C, P)
    e3 = np.where((eq(B, D) & ~eq(B, A) & ~eq(D, C))[..., None], D, P)
    h, w = a.shape[:2]
    out = np.zeros((h * 2, w * 2, 4), np.uint8)
    out[0::2, 0::2] = e0; out[0::2, 1::2] = e1; out[1::2, 0::2] = e2; out[1::2, 1::2] = e3
    return out


def main():
    args = sys.argv[1:]
    out = args[args.index('--out') + 1]; times = int(args[args.index('--times') + 1]) if '--times' in args else 1
    files = [x for i, x in enumerate(args) if not x.startswith('--') and (i == 0 or args[i - 1] not in ('--out', '--times'))]
    os.makedirs(out, exist_ok=True)
    for f in files:
        a = np.asarray(Image.open(f).convert('RGBA'))
        for _ in range(times): a = scale2x(a)
        Image.fromarray(a, 'RGBA').save(os.path.join(out, os.path.basename(f)), optimize=True)
        print('촘촘하게', os.path.basename(f), a.shape[1], 'x', a.shape[0])


if __name__ == '__main__':
    main()
