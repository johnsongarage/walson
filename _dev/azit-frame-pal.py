# [아지트] 단짝 액자 = 다시 받은 강아지 초상화(3차)의 속 그림을 비운 것 (2026-11-30 가르시아 "이거잖아")
#
# 평평한 초상화 원본(sian-ref/azit-redo-1130/frame_dog.webp)에서 속 그림 칸(가로세로 반듯한 네모)을 찾아 투명하게 비우고,
# 초상화와 똑같이(azit-redo-1130.py wall — 오른쪽 벽용, 두께 1.4) 벽 기울기로 민다.
# 점 그림은 속 칸을 알파 1로 표시한다 — 앱이 그 칸에 단짝 강아지를 끼운다(azit.html filledFrame·hdFilled).
# 쓰는 법: python _dev/azit-frame-pal.py
import importlib.util, os, sys, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("redo", os.path.join(here, "azit-redo-1130.py"))
redo = importlib.util.module_from_spec(spec); keep = sys.argv; sys.argv = [sys.argv[0]]; spec.loader.exec_module(redo); sys.argv = keep


def wood(px):
    h, s, v = colorsys.rgb_to_hsv(*(px[:3] / 255))
    return 0.03 <= h <= 0.12 and s >= 0.35 and 0.35 <= v <= 0.85


def main():
    im = redo.cut("frame_dog")
    a = np.asarray(im).copy()
    H, W = a.shape[:2]
    cx, ry = W // 2, int(H * 0.30)          # 속 칸 위쪽(하늘) 줄
    x0 = cx;  x1 = cx
    while not wood(a[ry, x0 - 1]): x0 -= 1
    while not wood(a[ry, x1 + 1]): x1 += 1
    y0 = ry
    while not wood(a[y0 - 1, cx]): y0 -= 1
    y1 = ry                                 # 아래 = 속 칸 가로줄이 거의 다 나무가 되는 줄(강아지 털이 옆 가장자리에 닿아 한 점으로 보면 멈춤)
    while np.mean([wood(a[y1 + 1, x]) for x in range(x0, x1 + 1, 3)]) < 0.6: y1 += 1
    print("속 칸(원본 픽셀)", x0, y0, x1, y1, "/", W, H)
    a[y0:y1 + 1, x0:x1 + 1, 3] = 0
    flat = Image.fromarray(a)
    ow = 23                                 # 초상화와 같은 폭
    hd = redo.trim(redo.wall(flat, "R", 1.4, ow - 1.4 * 0.9))
    dot, (w, h) = redo.dot_of_hd(hd)
    hd = hd.resize((round(w * redo.S), round(h * redo.S)), Image.LANCZOS)
    # 속 칸 = 테두리 안쪽 구멍(고해상도 알파가 비고 둘레가 막힌 곳) → 점 그림 칸 반 넘게 빈 곳을 알파 1로
    ha = np.asarray(hd)[..., 3] >= 128
    hole = ndimage.binary_fill_holes(ha) & ~ha
    lab, n = ndimage.label(hole)            # 가장 큰 구멍만(걸이 끈 삼각형 속은 빼고)
    hole = lab == (1 + int(np.argmax(ndimage.sum(hole, lab, range(1, n + 1)))))
    small = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).resize((w, h), Image.BOX)) >= 128
    d = np.asarray(dot).copy()
    d[small] = [251, 240, 220, 1]
    print("점 그림 속 칸", int(small.sum()), "점")
    Image.fromarray(d).save(os.path.join(redo.ROOM1X, "frame_pal.png"), optimize=True)
    for o in (redo.HD_OUT, redo.HD_KEEP):
        hd.save(os.path.join(o, "frame_pal.webp"), "WEBP", quality=92, method=6)
    print(f"frame_pal: 점 {w}x{h} · 고해상도 {hd.width}x{hd.height}")


if __name__ == "__main__":
    main()
