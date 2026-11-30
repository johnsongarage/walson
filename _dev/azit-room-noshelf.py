# [아지트] 방 그림에서 붙박이 선반 둘 지우기 (2026-12-01)
#
# 가르시아 11/30 "선반의 위치를 조절하게" → 12/01 기본 나무 벽 선반 그림을 받아 선반을 옮기는 소품으로(azit-room.js shelf_up·shelf_low).
# 방 그림 넷(icons/azit-hd room·room_lilac·room_pink·room_night)과 받은 크림 방 원본(sian-ref/azit-hd/room.webp)에서
# 선반 나무·벽에 진 그림자(azit-hd-app.py SHELF_QUADS)를 벽으로 메운다 — 오른쪽 벽은 네 장 모두 무늬 없는 단색이라 세로줄마다
# 선반 칸 바로 위·아래 벽 색을 이어 칠한다(벽 위·아래 밝기 차이 그대로). 지우기 전 그림은 sian-ref/azit-hd/with-shelves에 보관.
# 미리보기 -1x도 다시. 그다음 python _dev/azit-wall-mask.py(벽 자리 지도) → azit.html ROOM_V·WALL_V를 올린다.
# 쓰는 법: python _dev/azit-room-noshelf.py
import os, shutil
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(here, "..")
HD = os.path.join(ROOT, "icons", "azit-hd")
KEEP = os.path.join(ROOT, "sian-ref", "azit-hd", "with-shelves")
S = 4.5
QUADS = [[(985, 268), (1072, 266), (1322, 370), (1322, 470), (985, 376)],    # azit-hd-app.py SHELF_QUADS
         [(985, 396), (1072, 392), (1322, 494), (1322, 592), (985, 502)]]
PAD = 10   # 칸 둘레 몇 픽셀 더(테두리선·그림자 끝)


def quad_mask(h, w, q):
    from PIL import ImageDraw
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).polygon(q, fill=255)
    return np.asarray(m) > 0


def fill(arr):
    """두 선반 칸을 한 덩어리로 — 세로줄마다 위 선반 위 벽 ~ 아래 선반 아래 벽 사이를 위·아래 벽 색으로 잇는다(그 사이 벽도 같이 — 단색이라 같다)"""
    from scipy import ndimage
    h, w = arr.shape[:2]
    m = np.zeros((h, w), bool)
    for q in QUADS:
        m |= quad_mask(h, w, q)
    m = ndimage.binary_dilation(m, iterations=PAD)
    m[:, :984] = False                                  # 두 벽 모서리 선(x 979)과 왼쪽 벽은 그대로
    out = arr.copy()
    cols = np.nonzero(m.any(0))[0]
    top, bot, A, B = [], [], [], []
    for x in cols:
        ys = np.nonzero(m[:, x])[0]
        y0, y1 = ys.min() - 1, ys.max() + 1
        top.append(y0); bot.append(y1)
        A.append(np.median(arr[max(0, y0 - 14):y0 - 4, x], 0)); B.append(np.median(arr[y1 + 4:y1 + 14, x], 0))   # 테두리선을 피해 조금 떨어진 벽
    A, B = np.array(A), np.array(B)
    A = ndimage.median_filter(A, size=(21, 1)); B = ndimage.median_filter(B, size=(21, 1))   # 옆으로 고르게(벽은 단색)
    A = ndimage.uniform_filter1d(A, 9, axis=0); B = ndimage.uniform_filter1d(B, 9, axis=0)
    for k, x in enumerate(cols):
        y0, y1 = top[k], bot[k]
        t = (np.arange(y0 + 1, y1) - y0) / (y1 - y0)
        out[y0 + 1:y1, x] = A[k][None] * (1 - t[:, None]) + B[k][None] * t[:, None]
    return out


def main():
    os.makedirs(KEEP, exist_ok=True)
    jobs = [(os.path.join(HD, n + ".webp"), n) for n in ("room", "room_lilac", "room_pink", "room_night")]
    jobs.append((os.path.join(ROOT, "sian-ref", "azit-hd", "room.webp"), "src_room"))
    for path, name in jobs:
        keep = os.path.join(KEEP, name + ".webp")
        if not os.path.exists(keep):
            shutil.copyfile(path, keep)                     # 한 번만(다시 돌려도 원래 그림에서)
        arr = np.asarray(Image.open(keep).convert("RGB")).astype(np.float64)
        out = Image.fromarray(np.clip(fill(arr), 0, 255).round().astype(np.uint8))
        out.save(path, "WEBP", quality=88, method=6)
        if name != "src_room":
            one = out.resize((round(out.width / S), round(out.height / S)), Image.LANCZOS)
            one.save(os.path.join(HD, name + "-1x.webp"), "WEBP", quality=85, method=6)
        print("  " + name)


if __name__ == "__main__":
    main()
