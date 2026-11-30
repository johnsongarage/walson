# [아지트] 벽지 내 색 — 벽 자리 지도(위 벽 · 아래 판벽) 만들기 (2026-11-30)
#
# 가르시아 "지금 벽지 색상 바꾸려면 새로 그려야 하나? 벽지 톤을 색상 바에서 정할 수 있나? 벽지 무늬를 위아래 다르게 적용할 수 있나?" → "만들어 줘".
# 벽지마다 방 그림을 한 장씩 미리 만들던 방식(azit-hd-app.py paper_room) 대신, 앱이 크림 방(room.webp) 위에서 벽 자리만 고른 색으로 다시 칠한다
# (azit.html wallTint — 캔버스 'color' 섞기로 크림 방의 밝기·발바닥 무늬·판벽 홈은 그대로 두고 색만 바꾼 뒤, 톤만큼 어둡게).
# 여기서는 그 "벽 자리"만 뽑는다 — 창·커튼·선반 나무·문은 빼고(azit-hd-app.py regions와 같은 규칙), 판벽 윗줄(왼쪽 벽 벽지 칸 바닥)에서 위·아래로 나눈다.
#   icons/azit-hd/wall_up.png   — 위 벽(왼쪽 벽지 칸 + 오른쪽 위 벽 + 벽 윗면 띠): 흰색 + 알파
#   icons/azit-hd/wall_down.png — 아래 판벽(두 벽, 판벽 윗줄 몰딩 포함): 흰색 + 알파
#   icons/azit-hd/wall_shade.png — 무늬 없는 벽 밝기(회색, 11/30 "위아래 무늬도 다르게 · 발바닥 넣을지 말지") — 왼쪽 벽지 칸의 발바닥을 지운 크림 방 벽 밝기
#   icons/azit-hd/pattern_paw.png — 발바닥 무늬 한 칸(회색, 받은 분홍 벽지 견본에서) — 줄무늬·물방울·체크는 앱이 그린다
# 방 그림(room.webp)이 바뀌면 이 스크립트를 다시 돌리고 azit.html WALL_V를 올린다.
#
# 쓰는 법: python3 _dev/azit-wall-mask.py   (확인용 겹친 그림: --debug 경로)
import os, sys, types, importlib.util
import numpy as np
from PIL import Image

# scipy가 없는 컴퓨터(11/30 이 PC)에서도 돌게 — azit-hd-app.py가 쓰는 scipy.ndimage 몇 가지를 OpenCV로 대신한다(scipy가 있으면 그대로 씀)
try:
    from scipy import ndimage
except ImportError:
    import cv2
    _CROSS = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)   # scipy 기본 구조(십자, 4방향)

    def _label(m, structure=None):
        n, lab = cv2.connectedComponents(np.asarray(m, np.uint8), connectivity=4)
        return lab, n - 1

    def _sum(inp, labels, index):
        s = np.bincount(np.asarray(labels).ravel(), weights=np.asarray(inp, float).ravel())
        return np.array([s[i] if i < len(s) else 0.0 for i in index])

    def _fill_holes(m):
        m = np.asarray(m, bool)
        lab, _ = _label(~m)
        edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        return m | ((~m) & ~np.isin(lab, edge))

    def _closing(m, iterations=1):
        a = cv2.dilate(np.asarray(m, np.uint8), _CROSS, iterations=iterations)
        return cv2.erode(a, _CROSS, iterations=iterations).astype(bool)

    def _opening(m, iterations=1):
        a = cv2.erode(np.asarray(m, np.uint8), _CROSS, iterations=iterations)
        return cv2.dilate(a, _CROSS, iterations=iterations).astype(bool)

    def _gauss(a, sigma):
        return cv2.GaussianBlur(np.asarray(a, np.float64), (0, 0), sigma, borderType=cv2.BORDER_REFLECT)

    ndimage = types.ModuleType("scipy.ndimage")
    ndimage.label, ndimage.sum, ndimage.binary_fill_holes = _label, _sum, _fill_holes
    ndimage.binary_closing, ndimage.binary_opening, ndimage.gaussian_filter = _closing, _opening, _gauss
    _scipy = types.ModuleType("scipy"); _scipy.ndimage = ndimage
    sys.modules["scipy"], sys.modules["scipy.ndimage"] = _scipy, ndimage

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("azit_hd_app", os.path.join(here, "azit-hd-app.py"))
app = importlib.util.module_from_spec(spec); spec.loader.exec_module(app)

ROOT = os.path.join(here, "..")
OUT = os.path.join(ROOT, "icons", "azit-hd")


def masks():
    img = np.asarray(Image.open(os.path.join(OUT, "room.webp")).convert("RGB")).astype(float) / 255   # 앱이 쓰는 크림 방(창살 없는 창까지 반영된 것)
    wall, floor = app.regions(img)
    paper = app.paper_mask(img, wall)
    H, W = wall.shape
    ys, xs = np.mgrid[0:H, 0:W]
    # 판벽 윗줄 높이 — 왼쪽 벽 벽지 칸의 세로 줄마다 아래 끝이 바닥 줄에서 얼마나 위인지(가운데 값). 오른쪽 벽도 같은 높이(같은 방)
    heights = []
    for x in range(W):
        c = np.nonzero(paper[:, x])[0]
        if len(c) > 20:
            fy = app.CY + app.SL * (app.CXP - x)
            heights.append(fy - c.max())
    rail = float(np.median(heights))
    floor_y = np.where(xs >= app.CXP, app.CY + app.SR * (xs - app.CXP), app.CY + app.SL * (app.CXP - xs))
    down = wall & (ys > floor_y - rail)
    up = wall & ~down
    # 점 하나짜리 구멍·티는 정리(벽 무늬 점이 창 칸 밖에 남는 것 등)
    up = ndimage.binary_opening(up, iterations=1)
    down = ndimage.binary_opening(down, iterations=1)
    return img, up, down, rail, paper


# 무늬 없는 벽 밝기(11/30 가르시아 "위아래 무늬도 다르게, 발바닥 무늬 넣을지 말지도") — 크림 방 벽의 밝기에서 왼쪽 벽지 칸의 발바닥·잔무늬만 지우고
# (그 칸은 넓게 흐린 밝기 = 모서리·위쪽 그늘만 남김) 판벽 홈·몰딩·오른쪽 벽 그늘은 그대로. 위·아래 각자 평평한 곳 밝기를 1로 맞춰 0~1 회색으로.
# 앱은 이 회색 × 고른 색 위에 고른 무늬를 벽 기울기대로 곱해 얹는다(azit.html wallTint).
def shade_map(img, up, down, paper):
    L = img[..., 0] * 0.3 + img[..., 1] * 0.59 + img[..., 2] * 0.11
    def blur_over(m, s):   # m 칸 안의 밝기만 흐리게(칸 밖은 셈에 안 넣음)
        num = ndimage.gaussian_filter(np.where(m, L, 0), s); den = ndimage.gaussian_filter(m.astype(float), s)
        return num / np.maximum(den, 1e-6)
    first = blur_over(paper, 14)
    bg = paper & (L > first * 0.985)          # 발바닥·잔무늬(바탕보다 어두운 점)를 빼고
    smooth = blur_over(bg, 24)                # 바탕만으로 다시 — 발바닥 자국이 얼룩으로 남지 않게
    Lp = np.where(paper, smooth, L)
    out = np.zeros_like(L)
    for m in (up, down):
        ref = np.percentile(Lp[m], 97)
        out[m] = np.clip(Lp[m] / ref, 0, 1)
    return out


# 발바닥 한 칸 — 받은 분홍 벽지 견본(500픽셀마다 반복, azit-hd-app.py와 같은 칸)에서 바탕보다 어두운 발바닥만 남긴 회색(바탕 = 흰색, 발바닥 ≈ 0.85).
# 견본의 반짝이(바탕보다 밝은 점)는 버린다. 200×200(방 그림에선 100픽셀마다 — 예전 벽지 발바닥과 같은 크기)
def paw_tile():
    sw = np.asarray(Image.open(os.path.join(app.PAPER_DIR, "paper_pink.webp")).convert("RGB")).astype(float) / 255
    a0, P = app.PAPER_PERIOD, app.PAPER_PERIOD
    t = sw[a0:a0 + P, a0:a0 + P]
    L = t[..., 0] * 0.3 + t[..., 1] * 0.59 + t[..., 2] * 0.11
    r = np.clip(L / np.median(L), 0, 1)
    motif = r < 0.97
    rp = np.median(r[motif]) if motif.any() else 0.85
    out = np.where(motif, 1 - (1 - r) * (1 - 0.85) / max(1e-3, 1 - rp), 1.0)
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), "L").resize((200, 200), Image.LANCZOS)
    return im


def save_mask(m, path):
    a = (ndimage.gaussian_filter(m.astype(float), 0.6) * 255).clip(0, 255).astype(np.uint8)   # 가장자리만 살짝 부드럽게(줄여 그릴 때 계단 X)
    rgba = np.zeros(m.shape + (4,), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = a
    Image.fromarray(rgba, "RGBA").save(path, "PNG", optimize=True)
    return os.path.getsize(path) // 1024


def main():
    img, up, down, rail, paper = masks()
    print("  판벽 윗줄 높이(픽셀): %.1f" % rail)
    print("  wall_up.png: %dKB" % save_mask(up, os.path.join(OUT, "wall_up.png")))
    print("  wall_down.png: %dKB" % save_mask(down, os.path.join(OUT, "wall_down.png")))
    sh = shade_map(img, up, down, paper)
    p = os.path.join(OUT, "wall_shade.png")
    Image.fromarray((sh * 255).round().astype(np.uint8), "L").save(p, "PNG", optimize=True)
    print("  wall_shade.png: %dKB" % (os.path.getsize(p) // 1024))
    p = os.path.join(OUT, "pattern_paw.png")
    paw_tile().save(p, "PNG", optimize=True)
    print("  pattern_paw.png: %dKB" % (os.path.getsize(p) // 1024))
    if len(sys.argv) > 2 and sys.argv[1] == "--debug":   # 확인용: 위 = 분홍, 아래 = 하늘색으로 겹쳐 본 그림
        dbg = img.copy()
        dbg[up] = dbg[up] * 0.4 + np.array([1.0, 0.45, 0.7]) * 0.6
        dbg[down] = dbg[down] * 0.4 + np.array([0.35, 0.65, 1.0]) * 0.6
        Image.fromarray((dbg * 255).astype(np.uint8)).resize((965, 768), Image.LANCZOS).save(sys.argv[2])
        print("  확인 그림:", sys.argv[2])


if __name__ == "__main__":
    main()
