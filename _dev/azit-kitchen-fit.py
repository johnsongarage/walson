# [아지트] 주방 세트를 방 바닥 각도에 맞추고 수도꼭지 살리기 (2026-12-01 가르시아 "각도가 방에 안 맞고 수도꼭지 끝부분이 짤렸어 다시 생성해서 반영해 줘")
#
# 받은 주방(sian-ref/azit-role/kitchen_chef.webp)은 조리대 두 모서리가 약 19°(왼쪽 짧은 쪽 · 방 j 방향) · 26°(긴 앞쪽 · 방 i 방향)라
# 방 바닥 줄(23.4° · 21.7°)과 어긋나 보였다 → 두 방향을 각각 방 줄로 보내는 아핀(azit-peepad-fit.py와 같은 셈 — 세로줄은 세로 그대로).
# 수도꼭지: 예전 자르기(azit-role-items.py cut_full)가 은색 꼭지 위쪽을 흰 바탕으로 지웠다 → 바탕은 그림 가장자리에서 흰색만 채워 찾는다
# (dot-dog-green.py와 같은 방법 — 꼭지 아치 밑 갇힌 흰 칸은 큰 덩어리라 바탕으로).
# 끓는 그림(kitchen_chef_on)도 같은 셈으로 같이 만든다(냄비 자리 옮겨 얹기 · 김 세 덩이는 azit-role-items.py main_chef_on 그대로).
# 결과: icons/azit-hd/kitchen_chef(_on).webp · icons/azit-room/kitchen_chef(_on).png · sian-ref/azit-hd/items. 원본은 그대로.
# 쓰는 법: python _dev/azit-kitchen-fit.py → azit.html REDO_V7에 kitchen_chef · kitchen_chef_on(캐시)
import importlib.util, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("redo", os.path.join(here, "azit-redo-1130.py"))
redo = importlib.util.module_from_spec(spec); keep = sys.argv; sys.argv = [sys.argv[0]]; spec.loader.exec_module(redo); sys.argv = keep
ROOT = os.path.join(here, "..")
SRC = os.path.join(ROOT, "sian-ref", "azit-role")
WIDTH = 92   # 점 그림 가로(예전 그대로)


def alpha_of(rgb):
    """바탕 = 가장자리에서 이어진 흰 칸 + 안에 갇힌 큰 흰 칸(꼭지 아치 밑). 물건 = 가장 큰 덩어리(작은 잡티는 바탕)"""
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bgc = np.median(border, 0)
    dist = np.sqrt(((rgb - bgc) ** 2).sum(2))
    lab, _ = ndi.label(dist < 30)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    tl, tk = ndi.label((dist < 10) & ~bg)
    if tk:
        ts = ndi.sum(np.ones_like(tl), tl, np.arange(1, tk + 1))
        bg |= np.isin(tl, [i + 1 for i, v in enumerate(ts) if v > 1500])
    fl, fk = ndi.label(~bg, structure=np.ones((3, 3)))
    sizes = ndi.sum(np.ones_like(fl), fl, np.arange(1, fk + 1))
    big = sizes.max()
    return np.isin(fl, [i + 1 for i, v in enumerate(sizes) if v > big * 0.02])


def edges(rgb):
    """조리대 크림색 두 모서리 기울기 — 왼쪽 위(짧은 쪽, 오른쪽 위로) · 앞 아래(긴 쪽, 오른쪽 아래로)"""
    cream = (abs(rgb[..., 0] - 240) < 16) & (abs(rgb[..., 1] - 228) < 16) & (abs(rgb[..., 2] - 205) < 20)
    xs1 = np.arange(420, 700); top = np.array([np.nonzero(cream[:, x])[0].min() for x in xs1])
    xs2 = np.arange(400, 1150); bot = np.array([np.nonzero(cream[:, x])[0].max() for x in xs2])
    return np.polyfit(xs1, top, 1)[0], np.polyfit(xs2, bot, 1)[0]


def on_rgb(base, new):
    """냄비·뚜껑·불꽃만 끓는 그림에서 옮겨 얹기(azit-role-items.py main_chef_on과 같게)"""
    diff = np.abs(base - new).sum(-1) > 60
    box = np.zeros(diff.shape, bool); box[718:1010, 1300:1700] = True
    m = ndi.binary_dilation(ndi.binary_closing(diff & box, iterations=4), iterations=3) & box
    comp = base.copy(); comp[m] = new[m]
    return comp


def steam(size):
    st = Image.new("RGBA", size, (0, 0, 0, 0)); g = ImageDraw.Draw(st)
    for cx, cy, r in ((1545, 668, 34), (1580, 596, 28), (1552, 534, 22)):
        for pad, fill in ((5, (205, 200, 212, 235)), (0, (252, 251, 253, 240))):
            for dx, dy, rr in ((0, 0, r), (-r * 0.7, r * 0.25, r * 0.7), (r * 0.7, r * 0.2, r * 0.75)):
                g.ellipse((cx + dx - rr - pad, cy + dy - rr - pad, cx + dx + rr + pad, cy + dy + rr + pad), fill=fill)
    return st


def main():
    base = np.asarray(Image.open(os.path.join(SRC, "kitchen_chef.webp")).convert("RGB")).astype(np.int32)
    new = np.asarray(Image.open(os.path.join(SRC, "kitchen_chef_on.webp")).convert("RGB")).astype(np.int32)
    comp = on_rgb(base, new)
    ims = []
    for rgb in (base, comp):
        a = alpha_of(rgb)
        ims.append(Image.fromarray(np.dstack([rgb.astype(np.uint8), np.where(a, 255, 0).astype(np.uint8)]), "RGBA"))
    ims[1].alpha_composite(steam(ims[1].size))
    L, R = edges(base)
    M = np.column_stack([[1.0, -redo.SL], [1.0, redo.SR]]) @ np.linalg.inv(np.column_stack([[1.0, L], [1.0, R]]))
    w, h = ims[0].size
    c = np.array([[0, 0], [w, 0], [0, h], [w, h]], float) @ M.T
    mn = c.min(0); W, H = c.max(0) - mn
    outs = [redo.affine(im, M[0, 0], M[0, 1], M[1, 0], M[1, 1], -mn[0], -mn[1], W + 2, H + 2) for im in ims]
    # 두 그림 같은 칸으로 자르기(앱이 같은 자리에 바꿔 그린다)
    al = np.maximum(np.asarray(outs[0])[..., 3], np.asarray(outs[1])[..., 3])
    ys, xs = np.nonzero(al > 8); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    outs = [o.crop(box) for o in outs]
    k = WIDTH * redo.S / outs[0].width
    for name, im in zip(("kitchen_chef", "kitchen_chef_on"), outs):
        hd = im.convert("RGBa").resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert("RGBA")
        dot, (dw, dh) = redo.dot_of_hd(hd)
        hd = hd.resize((round(dw * redo.S), round(dh * redo.S)), Image.LANCZOS)
        dot.save(os.path.join(ROOT, "icons", "azit-room", name + ".png"), optimize=True)
        for d in (os.path.join(ROOT, "icons", "azit-hd"), os.path.join(ROOT, "sian-ref", "azit-hd", "items")):
            hd.save(os.path.join(d, name + ".webp"), "WEBP", quality=92, method=6)
        print(f"{name}: 점 {dw}x{dh} · 고해상도 {hd.width}x{hd.height}")
    L2, R2 = edges_check = (M @ [1, L], M @ [1, R])
    print(f"받은 모서리 {np.degrees(np.arctan(-L)):.1f}° / {np.degrees(np.arctan(R)):.1f}° → 방 {np.degrees(np.arctan(redo.SL)):.1f}° / {np.degrees(np.arctan(redo.SR)):.1f}°")


if __name__ == "__main__":
    main()
