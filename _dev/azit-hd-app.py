# [아지트] 고해상도 — 앱에 쓰는 그림 재료 만들기 (2026-11-26)
#
# 가르시아 "고해상도 시안을 적용해줘" → "실제 [아지트]에 적용"(hq DECISIONS 11/26). 시안(azit-hd-sian.html)과 같은 방 그림·소품 원본을
# 앱 주소(icons/azit-hd)로 옮기고, 원본이 없는 것은 크림 방에서 만든다:
#   1) 방: 받은 크림 방(sian-ref/azit-hd/room.webp, 원본 x 400부터 1930×1536 — 방 한 점 = 4.5픽셀) → room.webp(크림 발바닥 = jelly)
#   2) 벽지 셋(라일락·밤 블랙 핑크·분홍): 11/27 받은 평평한 견본(sian-ref/azit-hd/paper)을 크림 방 왼쪽 벽에 기울기대로 입히고(paper_room),
#      다른 벽·판벽은 견본 바탕색으로 — 창·커튼·선반 나무·문은 그대로. 밤은 바닥도 보랏빛 어두운 나무로. 견본이 없으면 예전처럼 색만 바꿈(theme_room)
#   3) 방마다 1x 미리보기(방 한 점 = 1픽셀) — 큰 그림을 받는 동안 흐리게 먼저 보인다
#   4) 밤 창: 창유리(하늘·구름·나무)만 밤하늘로 바꾼 덧그림 window_night.webp(+ 자리 WIN_BOX, 방 한 점 단위)
#   5) 소품 원본 33개: sian-ref/azit-hd/items 그대로 복사(받은 시트 18 + 11/25 기본 방 12 + 트로피·가랜드 + 켜진 조명)
#      트로피·가랜드는 앱 방 그림(1x)도 시안용(items-1x)으로 — 트로피는 붙박이 선반 위, 가랜드는 창 위
#   6) 우리 개 사진 액자·단짝 액자: 금색 액자·강아지 초상화 원본에서 속 그림 칸을 투명하게(azit-hq-items.py canvas_of와 같은 색 규칙)
#
# 쓰는 법(pip pillow numpy opencv-python-headless): python3 _dev/azit-hd-app.py
import os, sys, shutil, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(here, "..")
HD_SRC = os.path.join(ROOT, "sian-ref", "azit-hd")
OUT = os.path.join(ROOT, "icons", "azit-hd")
ROOM1X = os.path.join(ROOT, "icons", "azit-room")
S = 4.5   # 방 한 점 = 원본 4.5픽셀

# ── 방 그림 좌표(room.webp 픽셀) ──
CXP, CY = 979, 736                      # 두 벽 모서리 바닥(원본 1379 − 400)
SR, SL = 0.398, 0.4325                  # 오른쪽·왼쪽 벽 바닥 줄 기울기
BG = (212, 195, 176)                    # 방 바깥 바탕
BG_TOL = 6                              # 바탕과 이만큼 가까우면 바탕(예전 도트 방은 14) — 12/01 매끈한 방은 오른쪽 벽 끝 두께 면이 바탕색과 10쯤 차이라 6
WIN_PARTS = [[(1372, 280), (1796, 452), (1796, 480), (1372, 306)],   # 커튼 봉(양 끝 손잡이까지)
             [(1394, 292), (1481, 328), (1481, 717), (1394, 692)],   # 왼쪽 커튼
             [(1474, 326), (1694, 416), (1694, 764), (1474, 694)],   # 창틀·유리·창턱
             [(1689, 436), (1775, 472), (1775, 822), (1689, 804)]]   # 오른쪽 커튼(아래 벽에 진 커튼 그림자는 벽과 같이 칠함)
SHELF_QUADS = [[(985, 268), (1072, 266), (1322, 370), (1322, 470), (985, 376)],   # 붙박이 선반 둘(나무만 뺀다 — 벽에 진 그림자는 같이 칠함)
               [(985, 396), (1072, 392), (1322, 494), (1322, 592), (985, 502)]]
DOOR = [(158, 1082), (158, 790), (198, 734), (270, 710), (346, 734), (378, 790), (378, 1002)]   # 왼쪽 벽 문
GLASS_BOX = (1470, 350, 1700, 760)      # 창유리를 찾는 칸(창틀 안)


def poly_mask(h, w, pts):
    ys, xs = np.mgrid[0:h, 0:w]
    ok = np.ones((h, w), bool)
    n = len(pts)
    for k in range(n):   # 볼록 다각형(시계 방향) — 모든 변의 같은 쪽
        x1, y1 = pts[k]; x2, y2 = pts[(k + 1) % n]
        ok &= (x2 - x1) * (ys - y1) - (y2 - y1) * (xs - x1) >= 0
    return ok


def hls(img):
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    mx, mn = img.max(-1), img.min(-1)
    L = (mx + mn) / 2; d = mx - mn
    Sx = np.where(d == 0, 0, d / np.where(L < 0.5, mx + mn + 1e-9, 2 - mx - mn + 1e-9))
    h = np.zeros_like(L); m = d > 1e-6
    rr = (mx == r) & m; gg = (mx == g) & m & ~rr; bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / d[rr]) % 6; h[gg] = (b - r)[gg] / d[gg] + 2; h[bb] = (r - g)[bb] / d[bb] + 4
    return h * 60, L, Sx


def rgb_of(h, l, s):
    def f(n):
        k = (n + h / 30) % 12
        a = s * np.minimum(l, 1 - l)
        return l - a * np.maximum(-1, np.minimum(np.minimum(k - 3, 9 - k), 1))
    return np.stack([f(0), f(8), f(4)], -1)


def regions(img):
    """벽(칠할 곳) · 바닥 · 그 밖 — 방 그림 좌표로"""
    H, W = img.shape[:2]
    ys, xs = np.mgrid[0:H, 0:W]
    floor_y = np.where(xs >= CXP, CY + SR * (xs - CXP), CY + SL * (CXP - xs))
    near = np.abs(img * 255 - np.array(BG)).sum(-1) < BG_TOL  # 판벽 속 칸도 바탕과 거의 같은 색이라 — 그림 가장자리에 닿은 덩어리만 바탕
    lab, _ = ndimage.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    # 바탕의 잔티(바탕색과 조금 다른 점)는 방이 아니다 — 방은 가장 큰 덩어리 하나(구멍은 메움)
    lab2, n2 = ndimage.label(~bg)
    if n2 > 1:
        sz = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
        bg = ~ndimage.binary_fill_holes(lab2 == 1 + int(np.argmax(sz)))
    wall = (ys < floor_y - 2) & ~bg
    floor = (ys >= floor_y - 2) & ~bg
    _, L, _ = hls(img)
    chroma = img.max(-1) - img.min(-1)                       # 나무·문은 색이 진하고(채도 대신 — 밝은 크림도 채도는 높게 나와서) 테두리는 어둡다
    woody = (chroma > 0.25) | (L < 0.36)                     # 벽에 진 그림자(채도 0.18쯤)는 벽으로
    keep = np.zeros((H, W), bool)
    # 창·커튼(11/29 가르시아 "커튼 아래 색깔 다르게 나오는 문제랑 커튼 주변 색깔 뜨는 것") — 예전엔 칸(WIN_PARTS) 안의 밝은 벽만 골라 칠해서
    # 커튼 가장자리·창턱 아래의 그늘진 크림 벽이 남아 다른 벽지에서 크림 테두리·띠로 떴다(커튼 천과 벽 크림은 색이 겹쳐 색으로는 못 가름).
    # 이제 칸 안에서 진한 테두리선·나무로 둘러싸인 덩어리(봉·커튼·창틀·유리·창턱)만 남기고 그 밖은 다 벽으로 칠한다
    winU = np.zeros((H, W), bool)
    for q in WIN_PARTS:
        winU |= poly_mask(H, W, q)
    line = winU & ((L < 0.42) | (chroma > 0.25))
    body = ndimage.binary_fill_holes(ndimage.binary_closing(line, iterations=3)) & winU
    lab, n = ndimage.label(body)
    if n:
        sz = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        body = np.isin(lab, 1 + np.nonzero(sz > 400)[0])   # 잔티(벽 무늬 점)는 버림
    keep |= body
    keep |= (poly_mask(H, W, SHELF_QUADS[0]) | poly_mask(H, W, SHELF_QUADS[1]) | poly_mask(H, W, DOOR)) & woody   # 선반·문 나무(벽에 진 그림자는 칠함)
    return wall & ~keep, floor


def theme_room(img, name):
    wall, floor = regions(img)
    h, L, Sx = hls(img)
    out = img.copy()
    Lw, Sw = L[wall], Sx[wall]
    if name == "lilac":
        out[wall] = rgb_of(np.full_like(Lw, 272), np.clip(Lw - 0.01, 0, 1), np.clip(0.22 + Sw * 0.75, 0, 0.62))
    elif name == "pink":
        out[wall] = rgb_of(np.full_like(Lw, 350), np.clip(Lw - 0.03, 0, 1), np.clip(0.42 + Sw * 0.8, 0, 0.9))
    elif name == "night":
        out[wall] = rgb_of(np.full_like(Lw, 305), np.clip(0.10 + (Lw - 0.5) * 0.48, 0.04, 0.36), np.full_like(Lw, 0.24))
        Lf, Sf = L[floor], Sx[floor]
        out[floor] = rgb_of(np.full_like(Lf, 282), 0.07 + Lf * 0.27, np.clip(0.14 + Sf * 0.08, 0, 1))
    return out


# ── 벽지 원본(11/27 가르시아가 받은 평평한 견본 셋 — sian-ref/azit-hd/paper, 받은 그대로 보관) ──
# 견본은 500픽셀마다 반복(자기 상관으로 잰 값) — 오른쪽 아래 Gemini 표시를 피해 가운데 한 칸(500~1000)을 무늬 한 장으로 쓴다.
# 크림 방 왼쪽 벽 벽지 칸(paper_mask)에 세로 줄째 벽 기울기만큼 내려 입히고(발바닥은 서 있는 그대로), 크림 방의 밝고 어두움(모서리·위쪽 그늘)은 곱해서 남긴다.
# 벽지 칸 밖의 벽(오른쪽 벽·판벽·벽 윗면)은 견본 바탕색 × 크림 방의 밝기 비율 — 판벽 선·그림자가 그대로 보인다. 밤은 바닥도 어둡게(예전과 같음).
PAPER_DIR = os.path.join(HD_SRC, "paper")
PAPER_PERIOD, PAPER_SCALE = 500, 0.2      # 견본 무늬 한 장 · 방에 입힐 크기(발바닥 폭 약 110 → 22픽셀, 크림 벽지 발바닥과 같게)


def paper_mask(img, wall):
    """크림 방 왼쪽 벽의 벽지 칸 — 밝은 크림·옅은 발바닥 색의 가장 큰 덩어리를 세로 줄마다 위·아래 끝까지 채움(판벽·윗면 띠·문은 빠짐)"""
    H, W = wall.shape
    ys, xs = np.mgrid[0:H, 0:W]
    px = img * 255
    paperish = (px.min(-1) > 150) & (px[..., 0] - px[..., 2] < 75) & (px[..., 0] > 215)
    door = poly_mask(H, W, DOOR)
    cand = wall & (xs < CXP - 3) & paperish & ~door
    lab, n = ndimage.label(ndimage.binary_opening(cand, iterations=2))
    sz = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    big = lab == 1 + int(np.argmax(sz))
    out = np.zeros_like(big)
    for x in range(W):
        c = np.nonzero(big[:, x])[0]
        if len(c) > 20:
            out[c.min():c.max() + 1, x] = True
    return out & wall & ~door


def paper_room(img, name):
    src = os.path.join(PAPER_DIR, "paper_" + name + ".webp")
    if not os.path.exists(src):
        return None
    sw = Image.open(src).convert("RGB")
    a0 = PAPER_PERIOD
    tile_px = round(PAPER_PERIOD * PAPER_SCALE)
    tile = np.asarray(sw.crop((a0, a0, a0 + PAPER_PERIOD, a0 + PAPER_PERIOD)).resize((tile_px, tile_px), Image.LANCZOS)).astype(float) / 255
    bgc = np.median(np.asarray(sw).reshape(-1, 3), 0) / 255           # 견본 바탕색
    wall, floor = regions(img)
    paper = paper_mask(img, wall)
    _, L, _ = hls(img)
    out = img.copy()
    # 벽지 칸: 세로 줄 u = 모서리에서 왼쪽으로 떨어진 거리, 줄 v = 벽 바닥 줄과 나란히(왼쪽으로 갈수록 내려감)
    ys, xs = np.nonzero(paper)
    u = (CXP - xs).astype(float)
    v = ys - SL * u
    shade_src = np.where(paper, L, 0)
    num = ndimage.gaussian_filter(shade_src, 14); den = ndimage.gaussian_filter(paper.astype(float), 14)
    smooth = num / np.maximum(den, 1e-6)
    ref = np.median(smooth[paper])
    shade = np.clip(smooth[ys, xs] / ref, 0.82, 1.06)
    for ch in range(3):
        val = ndimage.map_coordinates(tile[..., ch], [v % tile_px, u % tile_px], order=1, mode="grid-wrap")
        out[ys, xs, ch] = np.clip(val * shade, 0, 1)
    # 그 밖의 벽: 바탕색 × 밝기 비율(크림 벽 바탕 밝기 기준)
    rest = wall & ~paper
    lref = np.median(L[paper])
    ratio = np.clip(L[rest] / lref, 0.25, 1.12)[:, None]
    out[rest] = np.clip(bgc[None, :] * ratio + (ratio - 1).clip(0) * 0.6, 0, 1)
    if name == "night":
        h, Lf_all, Sx = hls(img)
        Lf, Sf = Lf_all[floor], Sx[floor]
        out[floor] = rgb_of(np.full_like(Lf, 282), 0.07 + Lf * 0.27, np.clip(0.14 + Sf * 0.08, 0, 1))
    return out


def night_window(img):
    """창유리(하늘·구름·나무·풀)만 밤으로 — 밤하늘 남색 + 어두운 숲 + 달·별. 유리 밖은 투명"""
    x0, y0, x1, y1 = GLASS_BOX
    c = img[y0:y1, x0:x1].copy()
    h, L, Sx = hls(c)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    sky = ((b > r + 0.08) & (b >= g - 0.02)) | ((L > 0.86) & (Sx < 0.5) & (b >= r - 0.01))   # 하늘·구름
    green = (g > r + 0.03) & (g >= b - 0.08) & ~sky                                          # 나무·풀
    glass = ndimage.binary_fill_holes(ndimage.binary_closing(sky | green, iterations=2))      # 구름 가장자리까지 유리 칸 전체(창틀은 빠짐)
    sky = glass & ~green
    out = np.zeros(c.shape[:2] + (4,), float)
    hh = c.shape[0]
    t = (np.arange(hh)[:, None] / hh) * np.ones(c.shape[:2])
    nav = np.stack([0.10 + 0.10 * t, 0.12 + 0.12 * t, 0.30 + 0.16 * t], -1)              # 위가 짙은 밤하늘
    cloud = np.clip((L - 0.82) / 0.18, 0, 1)[..., None] * 0.12                             # 구름은 살짝 밝게
    out[..., :3] = np.where(sky[..., None], nav + cloud, 0)
    tree = rgb_of(np.full_like(L, 200), 0.06 + L * 0.18, np.full_like(L, 0.35))
    out[..., :3] = np.where(green[..., None], tree, out[..., :3])
    out[..., 3] = glass
    rng = np.random.default_rng(7)                                                         # 별(하늘에만, 늘 같은 자리)
    for _ in range(26):
        yy, xx = rng.integers(0, hh // 2), rng.integers(0, c.shape[1])
        if sky[yy, xx]:
            out[max(0, yy - 1):yy + 2, max(0, xx - 1):xx + 2, :3] = [1.0, 0.95, 0.8]
    mx_, my_ = int(c.shape[1] * 0.70), int(hh * 0.18)                                      # 달(오른쪽 창 위쪽)
    yy, xx = np.mgrid[0:hh, 0:c.shape[1]]
    moon = ((xx - mx_) ** 2 + (yy - my_) ** 2 <= 15 ** 2) & ~(((xx - mx_ - 7) ** 2 + (yy - my_ + 4) ** 2) <= 13 ** 2) & sky
    out[moon, :3] = [1.0, 0.93, 0.66]
    return out, (x0 / S, y0 / S, (x1 - x0) / S, (y1 - y0) / S)


def save_webp(arr, path, q=88, alpha=False):
    a = (np.clip(arr, 0, 1) * 255).astype(np.uint8)
    im = Image.fromarray(a, "RGBA" if alpha else "RGB")
    im.save(path, "WEBP", quality=q, method=6)
    return im


def hollow_frames():
    """금색 액자 → 우리 개 사진 액자 · 강아지 초상화 → 단짝 액자: 속 그림 칸 투명(azit-hq-items.py의 canvas_of)"""
    spec = importlib.util.spec_from_file_location("hq", os.path.join(here, "azit-hq-items.py"))
    hq = importlib.util.module_from_spec(spec)
    keep = sys.argv; sys.argv = [sys.argv[0]]; spec.loader.exec_module(hq); sys.argv = keep
    for src, dst in (("frame_gold", "frame_photo"), ("frame_dog", "frame_pal")):
        im = np.asarray(Image.open(os.path.join(HD_SRC, "items", src + ".webp")).convert("RGBA")).copy()
        m = hq.canvas_of(im, src)
        im[m, 3] = 0
        Image.fromarray(im).save(os.path.join(OUT, dst + ".webp"), "WEBP", quality=92, method=6)
        print(f"  {dst}: 속 칸 {int(m.sum())}픽셀 투명")


def main():
    os.makedirs(OUT, exist_ok=True)
    img = np.asarray(Image.open(os.path.join(HD_SRC, "room.webp")).convert("RGB")).astype(float) / 255
    for name in ("jelly", "lilac", "night", "pink"):
        arr = img if name == "jelly" else paper_room(img, name)
        if arr is None:   # 벽지 원본이 없으면 예전처럼 크림 방 색만 바꿈
            arr = theme_room(img, name)
        fn = "room" if name == "jelly" else "room_" + name
        im = save_webp(arr, os.path.join(OUT, fn + ".webp"))
        one = im.resize((round(im.width / S), round(im.height / S)), Image.LANCZOS)
        one.save(os.path.join(OUT, fn + "-1x.webp"), "WEBP", quality=85, method=6)
        print(f"  {fn}: {im.width}×{im.height} · {os.path.getsize(os.path.join(OUT, fn + '.webp')) // 1024}KB")
    win, box = night_window(img)
    save_webp(win, os.path.join(OUT, "window_night.webp"), q=90, alpha=True)
    print("  window_night: 자리(방 점) x %.2f y %.2f w %.2f h %.2f" % box)
    for f in sorted(os.listdir(os.path.join(HD_SRC, "items"))):
        if f.endswith(".webp"):
            shutil.copyfile(os.path.join(HD_SRC, "items", f), os.path.join(OUT, f))
    for f in ("trophy.png", "garland_R.png"):
        shutil.copyfile(os.path.join(HD_SRC, "items-1x", f), os.path.join(ROOM1X, f))
    print("  소품", len([f for f in os.listdir(os.path.join(HD_SRC, "items")) if f.endswith('.webp')]), "개 복사 · 트로피·가랜드 방 그림(1x)")
    hollow_frames()


if __name__ == "__main__":
    main()
