# [아지트] 방 문 바꾸기(12/01 가르시아 "문까지 넣었다" — 받은 문 sian-ref/azit-door/door_1201.webp, 초록 바탕)
# 방 그림 넷(크림·라일락·분홍·밤)에 그려진 왼쪽 벽 아치 문 자리에 새 문을 덮는다. 초록 바탕을 빼고,
# 문의 세 점(왼쪽 기둥 아래 · 오른쪽 기둥 아래 · 아치 꼭대기)을 예전 문의 같은 세 점(방 고해상도 픽셀)으로 보내는 아핀.
# 밤 방은 방 그림이 문까지 어둡게 칠해져 있어서, 예전 문 자리의 밝기 비율만큼 새 문도 어둡게.
# 원래 방 그림은 sian-ref/azit-hd/with-old-door/에 한 번만 남기고 늘 거기서 다시 만든다(다시 돌려도 같음).
# 주의: _dev/azit-room-noshelf.py를 다시 돌리면(그 스크립트는 with-shelves에서 다시 만듦) 문이 예전 것으로 돌아간다 — 그 뒤에 이 스크립트를 다시.
# 같은 날 그림체 도트 통일(CLAUDE.md)로 한 번 도트로 바꿨다가, 가르시아 "문 도트 말고 원래 그림으로 해 줘" — 문은 받은 그림 그대로(도트 통일의 예외).
# 도트로 다시 하려면 python _dev/azit-door.py --pixel
# 방 그림을 바꾸는 다른 스크립트(azit-room-softline.py 등) 뒤에 돌린다 — with-old-door를 지우고 돌리면 지금 방 그림을 새 바탕으로 삼는다.
# 쓰는 법: python _dev/azit-door.py → python _dev/azit-wall-mask.py(벽 자리 지도) → azit.html ROOM_V 올리기
import os, shutil
import numpy as np, cv2
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(here, "..")
HD = os.path.join(ROOT, "icons", "azit-hd")
KEEP = os.path.join(ROOT, "sian-ref", "azit-hd", "with-old-door")
SRC = os.path.join(ROOT, "sian-ref", "azit-door", "door_1201.webp")
S = 4.5
import sys as _sys
PIXEL = '--pixel' in _sys.argv[1:]
OLD = np.float32([[167, 1075], [375, 995], [290, 709]])   # 예전 문: 왼쪽 기둥 아래 · 오른쪽 기둥 아래 · 아치 꼭대기(크림 방에서 잰 값)


def door_rgba():
    a = np.asarray(Image.open(SRC).convert("RGB")).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g > 150) & (g - np.maximum(r, b) > 60)
    al = (~green).astype(np.uint8) * 255
    al[int(a.shape[0] * 0.9):, int(a.shape[1] * 0.85):] = 0       # 오른쪽 아래 반짝 표시
    k, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8), 8)
    big = 1 + int(np.argmax(st[1:, 4]))
    al = np.where(lab == big, 255, 0).astype(np.uint8)
    al = cv2.erode(al, np.ones((3, 3), np.uint8))                 # 초록 번짐 테두리 한 줄
    rgb = a.astype(np.uint8).copy()
    edge = (al > 0) & (g - np.maximum(r, b) > 10)                 # 남은 초록 기운은 빼기
    rgb[edge, 1] = np.maximum(r, b)[edge]
    return np.dstack([rgb, al])


def anchors(al):
    m = al > 128
    ys, xs = np.nonzero(m)
    xl, xr, yt = xs.min(), xs.max(), ys.min()
    yl = np.nonzero(m[:, xl + 8])[0].max()                        # 왼쪽 기둥 맨 아래
    yr = np.nonzero(m[:, xr - 8])[0].max()                        # 오른쪽 기둥 맨 아래
    xt = int(np.median(np.nonzero(m[yt + 3])[0]))                 # 아치 꼭대기
    return np.float32([[xl, yl], [xr, yr], [xt, yt]])


def pixel_door(w):
    """방 자리로 민 문(방 크기 RGBA) → 그 칸만 점 크기 도트로 → 점째 키워 같은 자리에"""
    import importlib.util, sys
    spec = importlib.util.spec_from_file_location("px", os.path.join(here, "azit-pixelize.py"))
    px = importlib.util.module_from_spec(spec); keep = sys.argv; sys.argv = [sys.argv[0]]; spec.loader.exec_module(px); sys.argv = keep
    ys, xs = np.nonzero(w[..., 3] > 0)
    x0, y0 = int(np.floor(xs.min() / S) * S), int(np.floor(ys.min() / S) * S)
    x1, y1 = int(np.ceil((xs.max() + 1) / S) * S), int(np.ceil((ys.max() + 1) / S) * S)
    x0, y0 = int(round(round(x0 / S) * S)), int(round(round(y0 / S) * S))
    dw, dh = round((x1 - x0) / S), round((y1 - y0) / S)
    crop = Image.fromarray(w[y0:y0 + round(dh * S), x0:x0 + round(dw * S)].astype(np.uint8), 'RGBA')
    dot = px.pixel_small(crop, dw, dh)
    big = np.asarray(dot.resize((round(dw * S), round(dh * S)), Image.NEAREST)).astype(np.float64)
    out = np.zeros_like(w); out[y0:y0 + big.shape[0], x0:x0 + big.shape[1]] = big
    return out


def main():
    d = door_rgba()
    M = cv2.getAffineTransform(anchors(d[..., 3]), OLD)
    os.makedirs(KEEP, exist_ok=True)
    jobs = [(os.path.join(HD, n + ".webp"), n) for n in ("room", "room_lilac", "room_pink", "room_night")]
    jobs.append((os.path.join(ROOT, "sian-ref", "azit-hd", "room.webp"), "src_room"))
    base = None
    for path, name in jobs:
        keep = os.path.join(KEEP, name + ".webp")
        if not os.path.exists(keep):
            shutil.copyfile(path, keep)
        room = np.asarray(Image.open(keep).convert("RGB")).astype(np.float64)
        H, W = room.shape[:2]
        w = cv2.warpAffine(d, M, (W, H), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0)).astype(np.float64)
        if PIXEL: w = pixel_door(w)
        al = w[..., 3:4] / 255
        rgb = w[..., :3]
        if name == "room":
            base = room
        if name == "room_night" and base is not None:            # 밤 방 — 예전 문 자리가 크림 방보다 어두운 만큼
            m = al[..., 0] > 0.9
            rgb = rgb * (room[m].mean(0) / np.maximum(1, base[m].mean(0)))
        out = room * (1 - al) + rgb * al
        img = Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8))
        img.save(path, "WEBP", quality=88, method=6)
        if name != "src_room":
            one = img.resize((round(img.width / S), round(img.height / S)), Image.LANCZOS)
            one.save(os.path.join(HD, name + "-1x.webp"), "WEBP", quality=85, method=6)
        print("  " + name)


if __name__ == "__main__":
    main()
