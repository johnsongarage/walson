# [아지트] 벽지 경계선 매끈하게(12/01 가르시아 "아지트 벽지 새로 받은 시안으로 경계선에 도트 없이 그리게 수정해 줘")
# 받은 매끈한 방(icons/azit-hd/room_smooth.webp — _dev/azit-room-smooth.py로 지금 방 자리에 맞춘 것)을 크림 방 바탕으로 삼고,
# 벽지 셋(라일락·분홍·밤)을 그 위에 다시 입힌다(azit-hd-app.py paper_room) — 방 테두리·벽 모서리·판벽 선이 도트 계단 없이 매끈.
# 예전 도트 테두리 방 넷은 sian-ref/azit-hd/dotline/에 남김.
# 이어서 돌릴 것: python3 _dev/azit-door.py(받은 문 그대로) → azit-wall-mask.py → azit-floor-mask.py → azit-curtain.py → azit.html ROOM_V·WALL_V·FLOOR_V 올리기
import os, importlib.util
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("hdapp", os.path.join(here, "azit-hd-app.py"))
hd = importlib.util.module_from_spec(spec); spec.loader.exec_module(hd)
OUT = hd.OUT
hd.BG_TOL = 6   # 오른쪽 벽 끝 두께 면(바탕색과 10쯤 차이)이 바탕으로 빠지지 않게
img = np.asarray(Image.open(os.path.join(OUT, "room_smooth.webp")).convert("RGB")).astype(float) / 255
# 방 바깥 테두리 띠(바깥쪽 4픽셀): 매끈한 방의 바깥 선은 바탕과 섞인 부드러운 점이라 칠하면 보풀처럼 일어난다 — 받은 그림 그대로 둔다
from scipy import ndimage
H, W = img.shape[:2]
near = np.abs(img * 255 - np.array(hd.BG)).sum(-1) < 6
lab, _ = ndimage.label(near)
edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
lab2, n2 = ndimage.label(~np.isin(lab, edge[edge > 0]))
sz = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
room = ndimage.binary_fill_holes(lab2 == 1 + int(np.argmax(sz)))
band = room & ~ndimage.binary_erosion(room, iterations=4)
band |= ~room
# 바닥 아래 그림자(바탕색에 가까운 옅은 그늘)도 칠하지 않는다 — 밤 방 바닥이 그림자까지 번졌다
ys, xs = np.mgrid[0:H, 0:W]
floor_y = np.where(xs >= hd.CXP, hd.CY + hd.SR * (xs - hd.CXP), hd.CY + hd.SL * (hd.CXP - xs))
band |= (ys > floor_y) & (np.abs(img * 255 - np.array(hd.BG)).sum(-1) < 24)
for name in ("jelly", "lilac", "night", "pink"):
    arr = img if name == "jelly" else hd.paper_room(img, name)
    if name != "jelly":
        arr = arr.copy(); arr[band] = img[band]
    fn = "room" if name == "jelly" else "room_" + name
    im = hd.save_webp(arr, os.path.join(OUT, fn + ".webp"))
    one = im.resize((round(im.width / hd.S), round(im.height / hd.S)), Image.LANCZOS)
    one.save(os.path.join(OUT, fn + "-1x.webp"), "WEBP", quality=85, method=6)
    print(f"  {fn}: {im.width}×{im.height} · {os.path.getsize(os.path.join(OUT, fn + '.webp')) // 1024}KB")
