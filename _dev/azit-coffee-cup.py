# [아지트] 커피 머신 — 다 내린 커피잔(2026-11-30 가르시아 "커피 머신에도 상호작용 넣어 줘 커피가 하나 생성되면 좋겠어")
#
# 내리는 중 그림(coffee_machine_on)의 받침 위 커피잔만 떼어 꺼진 머신(coffee_machine)에 얹은 그림 → coffee_machine_cup.
# 잔 안으로 떨어지던 커피 줄기·김은 커피 색으로 덮는다(다 내린 뒤라). 새 그림 아님 — 받은 두 그림을 합친 것.
# 쓰는 법: python _dev/azit-coffee-cup.py → icons/azit-hd/coffee_machine_cup.webp · icons/azit-room/coffee_machine_cup.png
import os
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
HD, DOT = os.path.join(root, "icons/azit-hd"), os.path.join(root, "icons/azit-room")
BOX = (60, 150, 106, 188)   # 원본(210×243)에서 잔·받침 칸


def cup_mask(on):
    rgb, a = on[..., :3] / 255, on[..., 3] / 255
    chroma = rgb.max(-1) - rgb.min(-1)
    m = np.zeros(a.shape, bool)
    x0, y0, x1, y1 = BOX
    sub = (a[y0:y1, x0:x1] > 0.5) & (chroma[y0:y1, x0:x1] > 0.1) & (rgb[y0:y1, x0:x1, 0] > rgb[y0:y1, x0:x1, 2])   # 잔은 따뜻한 색, 받침 철망은 회색
    lab, n = ndimage.label(sub)
    if n:
        big = np.argmax(ndimage.sum(sub, lab, range(1, n + 1))) + 1
        sub = ndimage.binary_fill_holes(ndimage.binary_closing(lab == big, iterations=2))
    m[y0:y1, x0:x1] = sub
    return ndimage.binary_dilation(m, iterations=1)   # 테두리선까지


def main():
    off = np.asarray(Image.open(os.path.join(HD, "coffee_machine.webp")).convert("RGBA")).astype(np.float64)
    on = np.asarray(Image.open(os.path.join(HD, "coffee_machine_on.webp")).convert("RGBA")).astype(np.float64)
    m = cup_mask(on)
    m[:155, 78:88] &= ~((on[:155, 78:88, :3].mean(-1) < 140))   # 잔 뒤 테두리 위로 남은 커피 줄기 끝
    out = off.copy(); out[m] = on[m]
    # 잔 속 커피 면(줄기·김이 지나던 곳) — 커피 면 타원 안을 가장 흔한 커피 색으로, 밝기 결은 조금 남긴다
    yy, xx = np.mgrid[0:out.shape[0], 0:out.shape[1]]
    surf = (((xx - 82.5) / 12.5) ** 2 + ((yy - 159.5) / 5) ** 2 <= 1) & m
    L = out[..., :3].mean(-1)
    coffee = np.median(out[surf][:, :3][(L[surf] > 50) & (L[surf] < 120)], axis=0)
    k = 0.25
    out[surf, :3] = coffee * (1 - k) + out[surf, :3] * k
    hd = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")
    hd.save(os.path.join(HD, "coffee_machine_cup.webp"), "WEBP", quality=92, method=6)
    # 방 그림(점) — 꺼진 머신 점 그림에 잔 자리만 원본을 줄여 얹는다
    doff = np.asarray(Image.open(os.path.join(DOT, "coffee_machine.png")).convert("RGBA")).copy()
    H, W = doff.shape[:2]
    small = np.asarray(hd.resize((W, H), Image.LANCZOS)).astype(np.float64)
    ms = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((W, H), Image.BOX)) > 110
    doff[ms, :3] = small[ms, :3].round(); doff[ms, 3] = 255
    Image.fromarray(doff, "RGBA").save(os.path.join(DOT, "coffee_machine_cup.png"), optimize=True)
    print("coffee_machine_cup", hd.size, (W, H), "잔", int(m.sum()), "점")


if __name__ == "__main__":
    main()
