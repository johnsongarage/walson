# [아지트] 12/01 받은 그림 셋 넣기 — 1단 수납장(shelf_cubby 다시) · 작은 테이블(table_small) · 커피잔(coffee_cup)
#
# 가르시아 12/01 "1단 수납으로 해야겠네" · "작은 테이블도 하나" → 기준 틀 프롬프트(sian-ref/azit-more/prompts.md)로 받은 그림 + 커피잔 → "추가해 줘".
# 원본은 sian-ref/azit-more(예전 2단 수납장은 shelf_cubby_2tier.webp로 남김).
#  - 1단 수납장은 흰 나무라 흰 바탕 빼기(azit-role-items cut)가 판까지 지운다 → 순백(251 이상)만 바탕으로 본다(뒤로 뚫린 칸도 순백이라 같이 빠짐).
#  - 테이블은 바닥에 흐린 그림자가 따라와서 밝고 채도 낮은 곳을 뗀다.
#  - 둘 다 위판 두 테두리 기울기를 재서 방 바닥 줄(0.4325 · 0.398)로 펴는 아핀(azit-peepad-fit.py와 같은 셈).
#  - 커피잔은 손잡이 구멍을 뚫고 잔 위로 뜬 김은 뗀다(선반에 올리는 작은 소품).
# 크기(가로 점): 수납장 56(예전과 같게) · 테이블 50 · 커피잔 13
# 쓰는 법: python _dev/azit-items-1201b.py → 찍히는 윗면 줄을 보고 azit-room.js slots
import importlib.util, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__))


def load_mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(here, file))
    m = importlib.util.module_from_spec(spec)
    keep = sys.argv; sys.argv = [sys.argv[0]]
    spec.loader.exec_module(m)
    sys.argv = keep
    return m


more = load_mod("more", "azit-more-items.py")
role, redo = more.role, more.redo
SRC = os.path.join(here, "..", "sian-ref", "azit-more")


def raw(name):
    return np.asarray(Image.open(os.path.join(SRC, name + ".webp")).convert("RGB")).astype(np.uint8)


def slopes(a):
    """위 테두리 두 줄 기울기(왼쪽 = 꼭대기에서 왼쪽 아래 · 오른쪽 = 오른쪽 아래)"""
    H, W = a.shape
    top = np.array([np.nonzero(a[:, x])[0].min() if a[:, x].any() else H for x in range(W)])
    xt = int(np.argmin(top))
    m = max(10, W // 30)
    L = -np.polyfit(np.arange(m, xt - m), top[m:xt - m], 1)[0]
    R = np.polyfit(np.arange(xt + m, W - m), top[xt + m:W - m], 1)[0]
    return L, R


def to_room(full, width):
    """받은 RGBA → 방 기울기로 펴고 가로 width점 → (점 그림, 고해상도)"""
    L, R = slopes(full[..., 3] > 128)
    v1, v2 = np.array([-1.0, L]), np.array([1.0, R])                 # 꼭대기에서 왼쪽 아래 · 오른쪽 아래
    t1, t2 = np.array([-1.0, redo.SL]), np.array([1.0, redo.SR])
    M = np.column_stack([t1, t2]) @ np.linalg.inv(np.column_stack([v1, v2]))
    src = Image.fromarray(full)
    w, h = src.size
    c = np.array([[0, 0], [w, 0], [0, h], [w, h]], float) @ M.T
    mn = c.min(0); W, H = c.max(0) - mn
    im = redo.trim(redo.affine(src, M[0, 0], M[0, 1], M[1, 0], M[1, 1], -mn[0], -mn[1], W + 2, H + 2))
    k = width * redo.S / im.width
    hd = im.convert("RGBa").resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert("RGBA")
    dot, (dw, dh) = redo.dot_of_hd(hd)
    hd = hd.resize((round(dw * redo.S), round(dh * redo.S)), Image.LANCZOS)
    L2, R2 = slopes(np.asarray(hd)[..., 3] > 128)
    print(f"  받은 기울기 {L:.3f}/{R:.3f} → {L2:.3f}/{R2:.3f}(방 {redo.SL}/{redo.SR}) · 점 {dw}x{dh}")
    return np.asarray(dot), hd


def top_rows(dot):
    """점 그림 열마다 맨 위 줄(선반 자리 재기)"""
    a = dot[..., 3] > 0
    return [int(np.nonzero(a[:, x])[0].min()) if a[:, x].any() else -1 for x in range(a.shape[1])]


def cubby():
    rgb = raw("shelf_cubby")
    a = (rgb.min(-1) < 251).astype(np.uint8) * 255
    full = np.dstack([rgb, a])
    full = more.crop(role.keep_main(full, min_frac=0.02))
    dot, hd = to_room(full, 56)
    role.write("shelf_cubby", dot, hd)
    print("  shelf_cubby 윗면:", top_rows(dot))
    return dot


def table():
    rgb = raw("table_small").astype(float) / 255
    chroma = rgb.max(-1) - rgb.min(-1)
    bg = (rgb.min(-1) > 0.86) | ((chroma < 0.13) & (rgb.max(-1) > 0.72))   # 흰 바탕 · 흐린 그림자
    a = (~bg).astype(np.uint8) * 255
    a = ndimage.binary_opening(a > 0, iterations=2).astype(np.uint8) * 255
    full = np.dstack([(rgb * 255).astype(np.uint8), a])
    full = more.crop(role.keep_main(full, min_frac=0.02))
    dot, hd = to_room(full, 50)
    role.write("table_small", dot, hd)
    print("  table_small 윗면:", top_rows(dot))
    return dot


def cup():
    f = more.crop(role.cut_full("coffee_cup.webp"))
    f = more.open_holes(f)                                   # 손잡이 구멍
    al = f[..., 3] > 0
    # 김 — 잔 테두리(진한 선) 맨 위 줄보다 위는 뗀다
    dark = al & (f[..., :3].max(-1) < 90)
    rim = np.nonzero(dark.any(1))[0].min()
    f[:rim] = 0
    f = more.crop(role.keep_main(f, min_frac=0.02))
    d = role.dot_of(f, 13 / f.shape[1])
    role.write("coffee_cup", d, role.hd_of(f, d.shape[1], d.shape[0]))
    print("  coffee_cup 점", d.shape[1], "x", d.shape[0])


if __name__ == "__main__":
    what = sys.argv[1:] or ["cubby", "table", "cup"]
    for w in what:
        print(w); globals()[w]()
