# [아지트] 배변판을 방 바닥 각도에 맞추기 (2026-12-01 가르시아 "배변판 각도가 바닥이랑 안 맞는 거 수정해 줘")
#
# 받은 배변판(sian-ref/azit-hd/items/pee_pad.webp)은 위 두 테두리가 0.515(왼쪽 · 방 j 방향) · 0.50(오른쪽 · 방 i 방향)으로
# 방 바닥 줄(0.4325 · 0.398)보다 가팔라 바닥에서 들떠 보였다(약 27°, 방 21.7°/23.4°). 세로로만 누르면 한쪽만 맞아서
# 두 방향을 각각 방 줄로 보내는 아핀으로 편다(azit-redo-1130.py affine). 두께(옆면)는 같이 조금 납작해진다.
# 결과: icons/azit-hd/pee_pad.webp · icons/azit-room/pee_pad.png(점 그림 — 자리·누르기). 원본은 그대로.
# 쓰는 법: python _dev/azit-peepad-fit.py → azit.html REDO_V7에 pee_pad(캐시)
import importlib.util, os, sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("redo", os.path.join(here, "azit-redo-1130.py"))
redo = importlib.util.module_from_spec(spec); keep = sys.argv; sys.argv = [sys.argv[0]]; spec.loader.exec_module(redo); sys.argv = keep
ROOT = os.path.join(here, "..")


def slopes(a):
    H, W = a.shape
    top = np.array([np.nonzero(a[:, x])[0].min() if a[:, x].any() else H for x in range(W)])
    xt = int(np.argmin(top))
    L = np.polyfit(np.arange(10, xt - 10), top[10:xt - 10], 1)[0]
    R = np.polyfit(np.arange(xt + 10, W - 15), top[xt + 10:W - 15], 1)[0]
    return L, R


def main():
    src = Image.open(os.path.join(ROOT, "sian-ref", "azit-hd", "items", "pee_pad.webp")).convert("RGBA")
    L, R = slopes(np.asarray(src)[..., 3] > 128)
    v1, v2 = np.array([1.0, L]), np.array([1.0, R])                  # 받은 그림: 위왼쪽 테두리(오른쪽 위로) · 위오른쪽 테두리(오른쪽 아래로)
    t1, t2 = np.array([1.0, -redo.SL]), np.array([1.0, redo.SR])     # 방 바닥 줄
    M = np.column_stack([t1, t2]) @ np.linalg.inv(np.column_stack([v1, v2]))
    w, h = src.size
    c = np.array([[0, 0], [w, 0], [0, h], [w, h]], float) @ M.T
    mn = c.min(0); W, H = c.max(0) - mn
    im = redo.trim(redo.affine(src, M[0, 0], M[0, 1], M[1, 0], M[1, 1], -mn[0], -mn[1], W + 2, H + 2))
    k = 68 * redo.S / im.width                                        # 점 그림 가로 68점 그대로
    hd = im.convert("RGBa").resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert("RGBA")
    dot, (dw, dh) = redo.dot_of_hd(hd)
    hd = hd.resize((round(dw * redo.S), round(dh * redo.S)), Image.LANCZOS)
    dot.save(os.path.join(ROOT, "icons", "azit-room", "pee_pad.png"), optimize=True)
    hd.save(os.path.join(ROOT, "icons", "azit-hd", "pee_pad.webp"), "WEBP", quality=92, method=6)
    L2, R2 = slopes(np.asarray(hd)[..., 3] > 128)
    print(f"pee_pad: 점 {dw}x{dh} · 고해상도 {hd.width}x{hd.height} · 테두리 {np.degrees(np.arctan(-L2)):.1f}° / {np.degrees(np.arctan(R2)):.1f}° (방 23.4° / 21.7°)")


if __name__ == "__main__":
    main()
