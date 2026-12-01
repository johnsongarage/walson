# [아지트] 새 소품 넣기 — 선반 셋 · 레코드 플레이어 · 망원경 · 지붕 개집 · 거울 (2026-12-01)
#
# 가르시아 11/30 "선반 위치를 조절하게 · 선반 에셋 3가지 정도 늘리고 · 주크박스·망원경·지붕 있는 개집·거울도 배치"
# → 프롬프트(sian-ref/azit-more/prompts.md)로 받은 그림 묶음(12/01 "새로 에셋 만들었다"). 받은 그대로 sian-ref/azit-more에 보관.
#   바닥 소품(수납장·사다리·레코드·망원경·개집)은 받은 입체 그림 그대로 줄이고(azit-role-items.py와 같은 자르기),
#   구름 벽 선반은 오른쪽 벽에 건 모습으로 받아 그대로(face R — 왼쪽 벽엔 앱이 뒤집음),
#   거울은 정면으로 받아 벽 기울기로 민다(azit-redo-1130.py wall, face R).
#   지붕 개집은 입구 가리개(house_roof_win — 입구 안 어두운 곳만 흰색)도 만든다: 개모차·사장님 책상처럼 강아지가 들어가 얼굴만 입구에.
# 크기(가로 점): 수납장 56 · 사다리 34(키 64쯤) · 구름 선반 40 · 레코드 24 · 망원경 30 · 개집 50 · 거울 20
# 선반 자리(azit-room.js ITEMS slots)는 이 스크립트가 찍는 윗면 줄을 보고 적는다.
# 쓰는 법: python _dev/azit-more-items.py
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


role = load_mod("role", "azit-role-items.py")
redo = load_mod("redo", "azit-redo-1130.py")
role.SRC = os.path.join(here, "..", "sian-ref", "azit-more")
redo.SRC = role.SRC


def crop(full):
    x0, y0, x1, y1 = role.bbox(full)
    return full[y0:y1, x0:x1]


def open_holes(full):
    """틀에 둘러싸여 바탕 빼기에서 남은 흰 칸(사다리 칸 사이 — 12/01 가르시아 "사다리는 배경이 흰색이야")을 투명하게"""
    rgb = full[..., :3].astype(int); a = full[..., 3] > 0
    white = a & (rgb.min(-1) > 222) & (rgb.max(-1) - rgb.min(-1) < 18)
    lab, n = ndimage.label(white)
    out = full.copy()
    for k in range(1, n + 1):
        part = lab == k
        if part.sum() > 200:                                    # 나무결의 작은 밝은 점은 그대로
            out[ndimage.binary_dilation(part, iterations=2) & (rgb.min(-1) > 200)] = 0
    return out


def floor_item(name, width, holes=False):
    f = crop(role.cut_full(name + ".webp"))
    if holes:
        f = crop(open_holes(f))
    d = role.dot_of(f, width / f.shape[1])
    role.write(name, d, role.hd_of(f, d.shape[1], d.shape[0]))
    return f, d


def main():
    floor_item("shelf_cubby", 56)
    floor_item("shelf_ladder", 34, holes=True)
    floor_item("shelf_cloud", 40)          # 오른쪽 벽에 건 모습 그대로
    floor_item("telescope", 30)
    house, dh = floor_item("house_roof", 50)
    # 레코드 플레이어 둘 — 몸통 칸을 맞춰 같은 비율로(도는 그림은 음표가 위로 떠 칸이 크다)
    off = crop(role.cut_full("record_player.webp"))
    rgb = np.asarray(Image.open(os.path.join(role.SRC, "record_player_on.webp")).convert("RGB"))
    c, a, _ = role.hq.redo.cut(rgb, (0, 0, rgb.shape[1], rgb.shape[0]), pad=0)
    on = np.zeros(c.shape[:2] + (4,), np.uint8); on[..., :3] = c; on[..., 3] = a * 255
    on = role.keep_main(on, min_frac=0.0005)   # 음표는 작은 조각이라 남긴다
    lab, n = ndimage.label(on[..., 3] > 0)
    big = 1 + int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))))
    ys, xs = np.nonzero(lab == big)
    bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1   # 도는 그림 몸통 칸
    on = crop(on)
    # 몸통 칸 크기를 꺼진 그림에 맞춘다(배율), 음표 몫만큼 위·왼쪽 여백
    k = off.shape[1] / (bx1 - bx0)
    on_im = Image.fromarray(on)
    on_im = on_im.convert("RGBa").resize((round(on.shape[1] * k), round(on.shape[0] * k)), Image.LANCZOS).convert("RGBA")
    on = np.asarray(on_im).copy()
    # 도는 그림 안 몸통 왼쪽 위(줄인 뒤)
    lab2, n2 = ndimage.label(on[..., 3] > 8)
    big2 = 1 + int(np.argmax(ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))))
    ys3, xs3 = np.nonzero(lab2 == big2)
    px, py = xs3.min(), ys3.min()
    W, H = max(off.shape[1] + px, on.shape[1]), max(off.shape[0] + py, on.shape[0])
    can_off = np.zeros((H, W, 4), np.uint8); can_off[py:py + off.shape[0], px:px + off.shape[1]] = off
    can_on = np.zeros((H, W, 4), np.uint8); can_on[:on.shape[0], :on.shape[1]] = on
    f = 24 / off.shape[1]
    d_off, d_on = role.dot_of(can_off, f), role.dot_of(can_on, f)
    Wd, Hd = max(d_off.shape[1], d_on.shape[1]), max(d_off.shape[0], d_on.shape[0])
    def pad(d):
        o = np.zeros((Hd, Wd, 4), np.uint8); o[Hd - d.shape[0]:, Wd - d.shape[1]:] = d   # 오른쪽 아래(몸통)에 맞춤
        return o
    role.write("record_player", pad(d_off), role.hd_of(can_off, Wd, Hd))
    role.write("record_player_on", pad(d_on), role.hd_of(can_on, Wd, Hd))
    # 거울 — 정면 → 오른쪽 벽 기울기, 금테 두께 1점
    mir = redo.cut("mirror_wall")
    hd = redo.trim(redo.wall(mir, "R", 1.0, 20 - 0.9))
    dot, (w, h) = redo.dot_of_hd(hd)
    hd = hd.resize((round(w * redo.S), round(h * redo.S)), Image.LANCZOS)
    role.write("mirror_wall", np.asarray(dot), hd)
    # 지붕 개집 입구 가리개 — 입구 안 어두운 곳(고해상도 원본 크기)만 흰색
    hdh = np.asarray(Image.open(os.path.join(role.HD_OUT, "house_roof.webp")).convert("RGBA")).astype(float) / 255
    dark = (hdh[..., 3] > 0.5) & (hdh[..., :3].max(-1) < 0.28)
    lab, n = ndimage.label(dark)
    door = lab == 1 + int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))))
    door = ndimage.binary_fill_holes(door)
    m = np.zeros(door.shape + (4,), np.uint8); m[..., :3] = 255; m[..., 3] = door * 255
    Image.fromarray(m).save(os.path.join(role.ROOM1X, "house_roof_win.png"), optimize=True)
    ys, xs = np.nonzero(door)
    print("  house_roof_win 입구(점):", round(xs.min() / redo.S, 1), round(ys.min() / redo.S, 1), round(xs.max() / redo.S, 1), round(ys.max() / redo.S, 1))




def shelf_wall():
    """12/01 기본 나무 벽 선반(가르시아가 받은 그림 — 방 그림에 붙어 있던 선반 둘을 옮기는 선반으로). 오른쪽 벽에 건 모습.
    받은 판은 긴 쪽 기울기 0.51·깊이 쪽 0.53으로 방(오른쪽 벽 0.398 · 깊이 0.4325)보다 가팔라 두 방향을 방에 맞게 편다(아핀).
    아래에 따라온 흐린 얼룩(그림자)은 뗀다. 크기는 예전 붙박이 선반과 같은 가로 75점"""
    from PIL import Image as _I
    f = crop(role.cut_full("shelf_wall.webp")).astype(np.float64)
    rgb, a = f[..., :3] / 255, f[..., 3] / 255
    chroma = rgb.max(-1) - rgb.min(-1)
    a[(chroma < 0.16) & (rgb.max(-1) > 0.55)] = 0          # 흐린 얼룩(나무는 채도가 높다)
    keep = role.keep_main(np.dstack([f[..., :3], a * 255]).astype(np.uint8), min_frac=0.02)
    keep = crop(keep)
    v1, v2 = np.array([1.0, 0.51]), np.array([-1.0, 0.53])   # 받은 판: 긴 쪽 · 깊이 쪽
    t1, t2 = np.array([1.0, redo.SR]), np.array([-1.0, redo.SL])
    M = np.column_stack([t1, t2]) @ np.linalg.inv(np.column_stack([v1, v2]))
    h, w = keep.shape[:2]
    corners = np.array([[0, 0], [w, 0], [0, h], [w, h]], float) @ M.T
    mn = corners.min(0); W, H = corners.max(0) - mn
    im = redo.affine(_I.fromarray(keep), M[0, 0], M[0, 1], M[1, 0], M[1, 1], -mn[0], -mn[1], W, H)
    im = redo.trim(im)
    k = 75 * redo.S / im.width
    hd = im.convert("RGBa").resize((round(im.width * k), round(im.height * k)), _I.LANCZOS).convert("RGBA")
    dot, (dw, dh) = redo.dot_of_hd(hd)
    hd = hd.resize((round(dw * redo.S), round(dh * redo.S)), _I.LANCZOS)
    role.write("shelf_wall", np.asarray(dot), hd)


if __name__ == "__main__" and "shelf_wall" in sys.argv[1:]:
    shelf_wall()


if __name__ == "__main__" and "shelf_wall" not in sys.argv[1:]:
    main()
