# [아지트] 역할 소품 — 개사장님 책상 · 커피 머신 (2026-11-30)
#
# 가르시아 "저 책상을 실제로 프롬프트로 만들어서 아지트에 넣을 거니까 줘 봐 사이드 버전으로" → Claude 프롬프트(아지트 소품 프롬프트 페이지와 같은 틀 —
# 같은 화풍 · 아이소 각도 · 흰 바탕 · 바닥 줄 22도, 명패는 빈 판) → Gemini로 받은 그림 넷(sian-ref/azit-role — 받은 그대로 보관):
#   desk_boss(책상 + 사장님 의자 — 이걸 씀) · desk_boss_plain(책상만 — 보관만) · coffee_machine(커피 머신) · coffee_machine_on(커피를 내리는 중 —
#   우리 개가 가서 놀 때 잠깐 바꿔 그린다, 스탠드 조명의 켜진 그림처럼 같은 칸에 겹친다).
# 하는 일(azit-remake.py · azit-redo-items.py와 같은 자르기):
#   1) 흰 바탕 빼기(가장자리에 닿은 흰 점·옅은 그림자만 — 책상 위 흰 종이·김은 그림이라 남는다) → 바닥 그림자 벗기기 → 떨어진 잡티 떼기
#   2) 방 그림(점 하나 = 한 픽셀 — 자리·누르기·크기의 기준) → icons/azit-room/<이름>.png
#      크기: 책상 가로 80점(의자까지 — 소파 72점보다 조금 크게, 책상 앞면이 강아지 키 44점쯤), 커피 머신 세로 54점(강아지 키보다 조금 크게)
#   3) 고해상도판(방 그림 칸 × 4.5 안에, 반투명 가장자리 그대로 곱게) → icons/azit-hd/<이름>.webp + sian-ref/azit-hd/items/<이름>.webp
#   커피 머신 둘은 두 그림 덩어리를 합친 한 칸으로 같이 자르고 같은 비율로 줄인다(켜진 그림이 그대로 겹치게).
# 쓰는 법(pip pillow numpy opencv-python-headless scipy): python3 _dev/azit-role-items.py
import importlib.util, os, sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(here, "..")
SRC = os.path.join(ROOT, "sian-ref", "azit-role")
ROOM1X = os.path.join(ROOT, "icons", "azit-room")
HD_OUT = os.path.join(ROOT, "icons", "azit-hd")
HD_KEEP = os.path.join(ROOT, "sian-ref", "azit-hd", "items")
S = 4.5   # 방 한 점 = 원본 4.5픽셀


def load_mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(here, file))
    m = importlib.util.module_from_spec(spec)
    keep = sys.argv; sys.argv = [sys.argv[0]]
    spec.loader.exec_module(m)
    sys.argv = keep
    return m


hq = load_mod("hq", "azit-hq-items.py")       # peel_shadow · crop_alpha · redo(cut · quantize · outline)
azfit = load_mod("azfit", "azit-fit.py")      # downscale(점 그림으로 줄이기)


def cut_full(fname):
    """받은 그림 한 장(물건 하나) → 투명 바탕 RGBA(물건 칸으로 자름)"""
    rgb = np.asarray(Image.open(os.path.join(SRC, fname)).convert("RGB"))
    h, w = rgb.shape[:2]
    c, a, _ = hq.redo.cut(rgb, (0, 0, w, h), pad=0)
    full = np.zeros(c.shape[:2] + (4,), np.uint8); full[..., :3] = c; full[..., 3] = a * 255
    # 받은 넷은 바닥 그림자 없이 왔다 — 그림자 벗기기(자르며 칸이 바뀐다)는 건너뛰고 받은 그림 크기 그대로 둔다(커피 머신 둘을 같은 자리로 맞추려고)
    return keep_main(full)


def keep_main(full, min_frac=0.02):
    """떨어진 잡티(가장 큰 덩어리의 2%보다 작은 조각)를 뗀다 — 투명 바탕 그대로"""
    import cv2
    a = (full[..., 3] > 0).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    out = full.copy()
    if k > 2:
        big = st[1:, 4].max()
        for i in range(1, k):
            if st[i, 4] < big * min_frac:
                out[lab == i] = 0
    return out


def bbox(full):
    ys, xs = np.nonzero(full[..., 3] > 0)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def dot_of(full, f):
    """점 그림(방 한 점 = 한 픽셀) — 색을 줄인 뒤 점마다 많이 나온 색으로, 한 점 진한 테두리"""
    q = hq.redo.quantize(full[..., :3], (full[..., 3] > 0).astype(np.uint8))
    d = azfit.downscale(q, f)
    return hq.redo.outline(d)


def hd_of(full, w1, h1):
    """고해상도판 — 방 그림 칸 × 4.5 안에(가로·세로 중 빡빡한 쪽), 반투명 가장자리 그대로 곱게"""
    im = Image.fromarray(full)
    k = min(w1 * S / im.width, h1 * S / im.height)
    return im.convert("RGBa").resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert("RGBA")


def write(name, dot, hd):
    Image.fromarray(dot).save(os.path.join(ROOM1X, name + ".png"), optimize=True)
    os.makedirs(HD_KEEP, exist_ok=True)
    for d in (HD_OUT, HD_KEEP):
        hd.save(os.path.join(d, name + ".webp"), "WEBP", quality=92, method=6)
    print(f"  {name}: 방 그림 {dot.shape[1]}×{dot.shape[0]}점 · 고해상도 {hd.width}×{hd.height}")


def main():
    # 책상(+ 사장님 의자) — 가로 80점
    desk = cut_full("desk_boss.webp")
    x0, y0, x1, y1 = bbox(desk); desk = desk[y0:y1, x0:x1]
    dd = dot_of(desk, 80 / desk.shape[1])
    write("desk_boss", dd, hd_of(desk, dd.shape[1], dd.shape[0]))

    # 커피 머신 둘 — 합친 한 칸으로 같이 자르고 같은 비율(세로 54점)
    off, on = cut_full("coffee_machine.webp"), cut_full("coffee_machine_on.webp")
    assert off.shape == on.shape, "커피 머신 두 그림 크기가 달라요"
    b1, b2 = bbox(off), bbox(on)
    x0, y0, x1, y1 = min(b1[0], b2[0]), min(b1[1], b2[1]), max(b1[2], b2[2]), max(b1[3], b2[3])
    off, on = off[y0:y1, x0:x1], on[y0:y1, x0:x1]
    f = 54 / off.shape[0]
    d_off, d_on = dot_of(off, f), dot_of(on, f)
    # 줄이며 칸을 덩어리에 맞춰 자르니 두 점 그림 크기가 한두 점 다를 수 있다 — 아래 가운데에 맞춰 같은 크기로
    W, H = max(d_off.shape[1], d_on.shape[1]), max(d_off.shape[0], d_on.shape[0])
    def pad(d):
        o = np.zeros((H, W, 4), np.uint8); oy, ox = H - d.shape[0], (W - d.shape[1]) // 2
        o[oy:oy + d.shape[0], ox:ox + d.shape[1]] = d
        return o
    d_off, d_on = pad(d_off), pad(d_on)
    write("coffee_machine", d_off, hd_of(off, W, H))
    write("coffee_machine_on", d_on, hd_of(on, W, H))


def main_chef():
    """11/30 개요리사 — 주방 세트 · 김치 항아리(닫힘·연 것) · 김치 접시(가르시아 "새 에셋들 만들어 봤어", 프롬프트 sian-ref/azit-role/prompts.md)"""
    # 주방 세트 — 가로 92점(책상 80점보다 조금 길게, 앞면 높이가 강아지 키쯤)
    k = cut_full("kitchen_chef.webp")
    x0, y0, x1, y1 = bbox(k); k = k[y0:y1, x0:x1]
    dk = dot_of(k, 92 / k.shape[1])
    write("kitchen_chef", dk, hd_of(k, dk.shape[1], dk.shape[0]))
    # 김치 항아리 둘 — 커피 머신처럼 합친 한 칸으로 같이 자르고 같은 비율(세로 40점 — 커피 머신 54점보다 낮게). 연 그림은 뚜껑이 옆에 기대 칸이 넓다
    off, on = cut_full("kimchi_jar.webp"), cut_full("kimchi_jar_open.webp")
    assert off.shape == on.shape, "김치 항아리 두 그림 크기가 달라요"
    b1, b2 = bbox(off), bbox(on)
    x0, y0, x1, y1 = min(b1[0], b2[0]), min(b1[1], b2[1]), max(b1[2], b2[2]), max(b1[3], b2[3])
    off, on = off[y0:y1, x0:x1], on[y0:y1, x0:x1]
    f = 40 / off.shape[0]
    d_off, d_on = dot_of(off, f), dot_of(on, f)
    W, H = max(d_off.shape[1], d_on.shape[1]), max(d_off.shape[0], d_on.shape[0])
    def pad(d):
        o = np.zeros((H, W, 4), np.uint8); oy, ox = H - d.shape[0], (W - d.shape[1]) // 2
        o[oy:oy + d.shape[0], ox:ox + d.shape[1]] = d
        return o
    write("kimchi_jar", pad(d_off), hd_of(off, W, H))
    write("kimchi_jar_open", pad(d_on), hd_of(on, W, H))
    # 김치 접시 — 가로 26점(밥그릇쯤)
    pl = cut_full("kimchi_plate.webp")
    x0, y0, x1, y1 = bbox(pl); pl = pl[y0:y1, x0:x1]
    dp = dot_of(pl, 26 / pl.shape[1])
    write("kimchi_plate", dp, hd_of(pl, dp.shape[1], dp.shape[0]))
    # 주방 후드 — 같은 날 가르시아 "이걸로 후드를 교체한다": 정면 그림(hood_chef_v1, 앱에서 벽 기울기로 밀었던 것) 대신 받은 입체 그림 그대로(앞면이 왼쪽 아래 = 오른쪽 벽용, face R).
    # 가로 40점(주방 세트 화구 위를 덮게)
    hd_ = cut_full("hood_chef.webp")
    x0, y0, x1, y1 = bbox(hd_); hd_ = hd_[y0:y1, x0:x1]
    dh = dot_of(hd_, 40 / hd_.shape[1])
    write("hood_chef", dh, hd_of(hd_, dh.shape[1], dh.shape[0]))


def main_chef_on():
    """12/01 주방 끓는 그림(가르시아가 받은 kitchen_chef_on — 같은 자리에 후드까지 그려 옴): 냄비·뚜껑·불꽃만 원래 주방 그림에 옮겨 얹고,
    김은 후드에 겹쳐 그려져 떼어 낼 수 없어 동글동글 세 덩이를 따로 그린다. 자르는 칸은 원래 주방과 같게(앱에서 같은 자리에 바꿔 그림)"""
    base = np.asarray(Image.open(os.path.join(SRC, "kitchen_chef.webp")).convert("RGB")).astype(np.int32)
    new = np.asarray(Image.open(os.path.join(SRC, "kitchen_chef_on.webp")).convert("RGB")).astype(np.int32)
    from scipy import ndimage
    diff = np.abs(base - new).sum(-1) > 60
    box = np.zeros(diff.shape, bool); box[718:1010, 1300:1700] = True      # 냄비 둘레(후드 아래)
    m = ndimage.binary_dilation(ndimage.binary_closing(diff & box, iterations=4), iterations=3) & box
    comp = base.copy(); comp[m] = new[m]
    k = cut_full("kitchen_chef.webp")
    x0, y0, x1, y1 = bbox(k)
    rgb = comp.astype(np.uint8)
    c, a, _ = hq.redo.cut(rgb, (0, 0, rgb.shape[1], rgb.shape[0]), pad=0)
    full = np.zeros(c.shape[:2] + (4,), np.uint8); full[..., :3] = c; full[..., 3] = a * 255
    full = keep_main(full)
    # 김 세 덩이 — 뚜껑 위로(크게 → 작게), 흰 속 + 옅은 회색 테두리
    im = Image.fromarray(full); from PIL import ImageDraw
    steam = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(steam)
    for cx, cy, r in ((1545, 668, 34), (1580, 596, 28), (1552, 534, 22)):
        for dx, dy, rr in ((0, 0, r), (-r * 0.7, r * 0.25, r * 0.7), (r * 0.7, r * 0.2, r * 0.75)):
            g.ellipse((cx + dx - rr - 5, cy + dy - rr - 5, cx + dx + rr + 5, cy + dy + rr + 5), fill=(205, 200, 212, 235))
        for dx, dy, rr in ((0, 0, r), (-r * 0.7, r * 0.25, r * 0.7), (r * 0.7, r * 0.2, r * 0.75)):
            g.ellipse((cx + dx - rr, cy + dy - rr, cx + dx + rr, cy + dy + rr), fill=(252, 251, 253, 240))
    im.alpha_composite(steam)
    full = np.asarray(im)[y0:y1, x0:x1].copy()
    kk = k[y0:y1, x0:x1]
    dk = dot_of(kk, 92 / kk.shape[1])
    don = dot_of(full, 92 / full.shape[1])
    H, W = dk.shape[:2]
    if don.shape[:2] != (H, W):   # 줄이며 칸이 한두 점 다를 수 있다 — 아래 가운데에 맞춤
        o = np.zeros((H, W, 4), np.uint8); hh, ww = min(H, don.shape[0]), min(W, don.shape[1])
        o[H - hh:, (W - ww) // 2:(W - ww) // 2 + ww] = don[don.shape[0] - hh:, :ww]; don = o
    write("kitchen_chef_on", don, hd_of(full, W, H))


if __name__ == "__main__":
    if "chef_on" in sys.argv[1:]: main_chef_on()   # python _dev/azit-role-items.py chef_on = 주방 끓는 그림만(12/01)
    elif "chef" in sys.argv[1:]: main_chef()   # python _dev/azit-role-items.py chef = 개요리사 소품만
    else: main()
