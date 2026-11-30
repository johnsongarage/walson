# [아지트] 커튼 색 고르기 — 덧그림 만들기 (2026-11-30 가르시아 "아지트 수정 모드에서 커튼 고를 수 있게 해 줘")
#
# 커튼은 방 그림(room*.webp)에 붙어 있고 벽지 넷 모두 같은 크림 커튼이다(azit-hd-app.py — 창·커튼은 그대로).
# 그래서 크림 방(room.webp)에서 커튼 천만 떼어 색을 바꾼 덧그림 한 장씩(curtain_<색>.webp, 투명 바탕)을 만들고
# 앱이 방 그림 위 같은 자리(CUR_BOX, 방 그림 픽셀)에 얹는다 — 벽지·창밖과 따로 고른다. 크림 = 덧그림 없음(원래 그림).
# 새 그림이 아니라 있는 커튼의 색만 바꾼 것(11/30 새 그림 멈춤과 어긋나지 않게).
#
# 쓰는 법: python _dev/azit-curtain.py → icons/azit-hd/curtain_*.webp, 맨 끝에 CUR_BOX를 찍는다(azit.html CUR_BOX와 같아야 함)
import os, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("hdapp", os.path.join(here, "azit-hd-app.py"))
hd = importlib.util.module_from_spec(spec); spec.loader.exec_module(hd)

# 색 — (색상 각도, 채도, 밝기 조정). 크림 천의 밝고 어두움(주름)은 그대로 두고 색만 입힌다
COLORS = {
    "pink":  (345, 0.62, -0.04),
    "lilac": (272, 0.42, -0.04),
    "sky":   (205, 0.55, -0.05),
    "mint":  (158, 0.38, -0.05),
    "navy":  (248, 0.26, -0.40),   # 밤 — 어두운 남색(블랙 핑크 방에 어울리게)
}
# 왼쪽·오른쪽 커튼 칸(봉은 뺌 — 나무). 오른쪽은 봉 앞 주름 머리까지 위로 22픽셀 늘림(azit-hd-app.py 칸은 그 위가 벽 그늘 칠하기용이라)
CURTAINS = [hd.WIN_PARTS[1], [(1689, 414), (1775, 450), (1775, 822), (1689, 804)]]


def cloth_mask(img):
    H, W = img.shape[:2]
    _, L, _ = hd.hls(img)
    chroma = img.max(-1) - img.min(-1)
    # 커튼 칸마다 — 천(밝은 크림·주름 그늘)이 테두리선·나무 봉·창틀·하늘에 막혀 이어진 덩어리. 칸 가운데를 지나는 큰 덩어리만(칸 귀퉁이에 걸친 벽은 빠짐)
    soft = (L >= 0.42) & (chroma <= 0.25)
    dark = L < 0.42
    cloth = np.zeros((H, W), bool)
    for q in CURTAINS:
        quad = hd.poly_mask(H, W, q)
        zone = ndimage.binary_dilation(quad, iterations=3)
        inner = ndimage.binary_erosion(quad, iterations=14)
        lab, n = ndimage.label(zone & soft)
        main = np.zeros((H, W), bool)
        for k in range(1, n + 1):
            part = lab == k
            if part.sum() > 1500 and (part & inner).sum() > 0.5 * part.sum():
                main |= part
        # 봉 앞 주름 머리(봉 선에 끊겨 작은 덩어리) — 칸 안에 있고 큰 천에 바짝 붙은 것만
        touch = ndimage.binary_dilation(main, iterations=8)
        for k in range(1, n + 1):
            part = lab == k
            if not (part & main).any() and part.sum() > 60 and (part & quad).sum() > 0.9 * part.sum() and (part & touch).any():
                main |= part
        # 단 아래(벽에 진 커튼 그림자가 천과 이어져 있음) — 세로줄마다 가장 아래 테두리선(단) 밑은 뺀다
        for x in np.nonzero(main.any(0))[0]:
            col = np.nonzero(dark[:, x] & zone[:, x])[0]
            if len(col): main[col.max() + 1:, x] = False
            else: main[:, x] = False
        cloth |= main
    cloth = ndimage.binary_closing(cloth, iterations=2) & soft | cloth   # 주름 사이 낱점
    hull = ndimage.binary_fill_holes(ndimage.binary_closing(cloth, iterations=3))
    fold = hull & ~cloth & ~ndimage.binary_erosion(~cloth, iterations=1) | (hull & ~cloth & dark)   # 천 속 주름선 — 천과 같은 색으로 진하게
    fold &= ~ndimage.binary_dilation(~hull, iterations=2)                                          # 바깥 테두리선은 그대로
    near = ndimage.binary_dilation(cloth, iterations=2)
    edge = near & ~soft & ~fold & (L >= 0.2) & (chroma <= 0.3)    # 천과 테두리 사이 섞인 점 — 조금만 물들인다(나무·하늘은 빼고)
    cloth = cloth | fold
    return cloth, edge


def main():
    img = np.asarray(Image.open(os.path.join(hd.OUT, "room.webp")).convert("RGB"), dtype=np.float64) / 255
    cloth, edge = cloth_mask(img)
    ys, xs = np.nonzero(cloth | edge)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    h, L, Sx = hd.hls(img)
    # 크림(원래 색 그대로) — 크림 커튼에 무늬를 얹을 때 쓰는 판(11/30 "커튼에 무늬도")
    out = np.zeros((img.shape[0], img.shape[1], 4))
    out[cloth, :3] = img[cloth]; out[cloth, 3] = 1
    crop = (np.clip(out[y0:y1, x0:x1], 0, 1) * 255).round().astype(np.uint8)
    Image.fromarray(crop, "RGBA").save(os.path.join(hd.OUT, "curtain_cream.webp"), "WEBP", quality=90, method=6)
    for name, (hue, sat, dl) in COLORS.items():
        out = np.zeros((img.shape[0], img.shape[1], 4))
        Lc = L[cloth]
        Ln = np.clip(Lc + dl * (0.6 + 0.4 * Lc), 0.05, 0.97) if dl < -0.2 else np.clip(Lc + dl, 0, 1)
        out[cloth, :3] = hd.rgb_of(np.full_like(Lc, hue), Ln, np.full_like(Lc, sat))
        out[cloth, 3] = 1
        Le = L[edge]
        tint = hd.rgb_of(np.full_like(Le, hue), np.clip(Le + dl * 0.6, 0, 1), np.full_like(Le, sat * 0.6))
        out[edge, :3] = tint; out[edge, 3] = 0.55
        crop = (np.clip(out[y0:y1, x0:x1], 0, 1) * 255).round().astype(np.uint8)
        Image.fromarray(crop, "RGBA").save(os.path.join(hd.OUT, "curtain_" + name + ".webp"), "WEBP", quality=90, method=6)
        print("curtain_" + name, crop.shape)
    print("CUR_BOX (방 그림 픽셀) =", [int(x0), int(y0), int(x1 - x0), int(y1 - y0)])


if __name__ == "__main__":
    main()
