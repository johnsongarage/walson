# [아지트] 다시 받기 3차 넣기 — 평평하게 받은 그림을 방 기울기대로 눕힌다 (2026-11-30)
#
# 가르시아 11/30 "새 에셋들 만들어 봤어"(Gemini 그림 묶음). 3차 방법(hq notes/petwalk-azit-assets.md "다시 받기 3차"):
# 각도는 그림 도구에 맡기지 않고, 바닥 깔개는 위에서 똑바로 내려다본 그림·벽 소품은 정면 그림으로 받아 여기서 정확히 눕힌다.
#   벽: 정면 → 벽 바닥 줄 기울기만큼 세로로 민다(x는 그대로). 오른쪽 벽용(face R)은 오른쪽으로 내려가게(+SR), 왼쪽 벽용(face L)은 올라가게(−SL).
#       다른 벽에 걸면 앱이 뒤집는다(azit.html hdFlip) — 지금 그림과 같은 face로 만든다. 두께가 있는 판(네온·액자·걸이 판)은 벽에서 나오는 쪽으로 옆면을 덧그린다.
#   바닥: 위에서 본 직사각형 → 그림 아래쪽(세로)은 방 i 방향(오른쪽 아래, 기울기 SR), 그림 오른쪽(가로)은 −j 방향(오른쪽 위, 기울기 SL)으로 아핀.
#       러그·매트의 긴 쪽이 지금처럼 오른쪽 아래로 눕는다.
# 크기: 지금 점 그림 가로 폭을 그대로(자리·누르는 곳이 크게 안 바뀌게). 받은 원본은 sian-ref/azit-redo-1130(그대로 보관).
# 결과: icons/azit-hd/<이름>.webp(방 한 점 = 4.5픽셀) · icons/azit-room/<이름>.png(점 그림 — 자리·누르기·크기 기준) · sian-ref/azit-hd/items/<이름>.webp
# 쓰는 법: python _dev/azit-redo-1130.py
import importlib.util, os, sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(here, "..")
SRC = os.path.join(ROOT, "sian-ref", "azit-redo-1130")
ROOM1X = os.path.join(ROOT, "icons", "azit-room")
HD_OUT = os.path.join(ROOT, "icons", "azit-hd")
HD_KEEP = os.path.join(ROOT, "sian-ref", "azit-hd", "items")
S = 4.5
SR, SL = 0.398, 0.4325   # 방 바닥 줄 기울기(azit.html P(i,j))


def load_mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(here, file))
    m = importlib.util.module_from_spec(spec)
    keep = sys.argv; sys.argv = [sys.argv[0]]
    spec.loader.exec_module(m)
    sys.argv = keep
    return m


role = load_mod("role", "azit-role-items.py")   # cut 흐름(흰 바탕 빼기)·잡티 떼기·bbox

# 이름: (벽 face 또는 'floor', 두께(방 점), 점 그림 가로 폭 — 바꾸기 전 그림 폭 그대로)
ITEMS = {
    "postcard_paw":   ("L", 0, 17),     # 종이 — 두께 없음
    "neon_chihuahua": ("R", 1.6, 32),
    "frame_dog":      ("R", 1.4, 23),
    "keyhook_rail":   ("R", 0, 30),     # 키링이 매달려 있어 통째로 밀어내면 이상 — 두께 없이
    "picnic_mat":     ("floor", 0, 100),
    "rug_pattern":    ("floor", 0, 158),
}


def cut(name):
    rgb = np.asarray(Image.open(os.path.join(SRC, name + ".webp")).convert("RGB"))
    h, w = rgb.shape[:2]
    c, a, _ = role.hq.redo.cut(rgb, (0, 0, w, h), pad=0)
    full = np.zeros(c.shape[:2] + (4,), np.uint8); full[..., :3] = c; full[..., 3] = a * 255
    full = role.keep_main(full)
    if name.startswith("frame_"):   # 걸이 끈 삼각형 안 흰 바탕(끈과 틀에 막혀 바탕 빼기에서 남음)을 비운다 — 틀 윗줄 위의 흰 점만
        rows = np.nonzero((full[..., 3] > 0).mean(1) > 0.3)[0]
        top = rows[0] if len(rows) else 0
        white = (full[..., :3].min(-1) > 225) & (full[..., 3] > 0)
        white[top:] = False
        full[white, 3] = 0
    x0, y0, x1, y1 = role.bbox(full)
    return Image.fromarray(full[y0:y1, x0:x1])


def affine(im, a, b, c, d, tx, ty, W, H):
    """출력(X, Y) = (a·u + b·v + tx, c·u + d·v + ty)로 보내기 — u·v는 입력 픽셀. PIL은 거꾸로(출력 → 입력)를 받는다"""
    det = a * d - b * c
    ia, ib, ic, id_ = d / det, -b / det, -c / det, a / det
    coef = (ia, ib, -(ia * tx + ib * ty), ic, id_, -(ic * tx + id_ * ty))
    # 미리 곱한 알파로 늘려야 가장자리가 검게 번지지 않는다
    return im.convert("RGBa").transform((int(np.ceil(W)), int(np.ceil(H))), Image.AFFINE, coef, Image.BICUBIC).convert("RGBA")


def wall(im, face, thick, width_dot):
    m = SR if face == "R" else -SR if face == "L_SR" else -SL   # L_SR = 글자 판 _L(지금 _L 원본처럼 오른쪽 벽 비탈을 뒤집은 것)
    face = "L" if face == "L_SR" else face
    k = width_dot * S / im.width                      # 원본 → 고해상도 배율
    w, h = im.width * k, im.height * k
    t = thick * S
    nx, ny = (-1.0, SL) if face == "R" else (1.0, SR)  # 벽에서 나오는 쪽(오른쪽 벽 → 왼쪽 아래, 왼쪽 벽 → 오른쪽 아래)
    nn = (nx * nx + ny * ny) ** 0.5; dx, dy = nx / nn * t, ny / nn * t
    pad = int(np.ceil(max(abs(dx), abs(dy)))) + 2
    W, H = w + pad * 2, h + abs(m) * w + pad * 2
    front = affine(im, k, 0, m * k, k, pad, pad + max(0.0, -m * w), W, H)   # 앞면(벽 기울기대로 민 것)
    if t <= 0:
        return front
    # 앞면은 벽에서 t만큼 나와 있다 — 벽에 붙은 뒤판 자리(앞면을 −(dx, dy)만큼)부터 앞면까지 어둡게 한 겹씩 = 옆면
    side = np.asarray(front).astype(np.float64).copy(); side[..., :3] *= 0.55
    sideim = Image.fromarray(np.clip(side, 0, 255).astype(np.uint8))
    out = Image.new("RGBA", front.size, (0, 0, 0, 0))
    steps = max(1, int(np.ceil(t)))
    for s_ in range(steps, 0, -1):
        f = s_ / steps
        layer = Image.new("RGBA", front.size, (0, 0, 0, 0))
        layer.paste(sideim, (int(round(-dx * f)), int(round(-dy * f))), sideim)
        out.alpha_composite(layer)
    out.alpha_composite(front)
    return out


def floor(im, width_dot):
    r = im.width / im.height                          # 그림 가로(−j 방향) : 세로(i 방향)
    V = width_dot / (2 * (1 + r)); U = r * V            # 방 점 단위 길이(가로 폭 = 2U + 2V)
    a, b = 2 * U * S / im.width, 2 * V * S / im.height   # 가로 1픽셀 → (2U·S/w, −2SL·U·S/w), 세로 1픽셀 → (2V·S/h, 2SR·V·S/h)
    c, d = -2 * SL * U * S / im.width, 2 * SR * V * S / im.height
    ty = 2 * SL * U * S + 1
    W = 2 * (U + V) * S + 2; H = (2 * SL * U + 2 * SR * V) * S + 3
    return affine(im, a, b, c, d, 1, ty, W, H)


def trim(im):
    a = np.asarray(im)[..., 3]
    ys, xs = np.nonzero(a > 8)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def dot_of_hd(hd):
    """점 그림 — 고해상도를 방 점 크기로 줄인 것(자리·누르는 곳·크기 기준). 반투명 가장자리는 반 넘게 찬 점만"""
    w, h = max(1, round(hd.width / S)), max(1, round(hd.height / S))
    small = np.asarray(hd.convert("RGBa").resize((w, h), Image.LANCZOS).convert("RGBA")).copy()
    small[..., 3] = np.where(small[..., 3] >= 128, 255, 0)
    return Image.fromarray(small), (w, h)


def main():
    os.makedirs(HD_KEEP, exist_ok=True)
    for name, (kind, thick, ow) in ITEMS.items():
        im = cut(name)
        hd = trim(floor(im, ow) if kind == "floor" else wall(im, kind, thick, ow - thick * 0.9))
        dot, (w, h) = dot_of_hd(hd)
        hd = hd.resize((round(w * S), round(h * S)), Image.LANCZOS)   # 점 그림 칸 × 4.5에 딱 맞게(앱이 같은 칸에 그린다)
        dot.save(os.path.join(ROOM1X, name + ".png"), optimize=True)
        for d in (HD_OUT, HD_KEEP):
            hd.save(os.path.join(d, name + ".webp"), "WEBP", quality=92, method=6)
        print(f"{name}: 점 {w}x{h} · 고해상도 {hd.width}x{hd.height}")


# ── 같은 날 두 번째 묶음(가르시아가 이어서 보낸 그림 다섯) — 노즈워크 매트 · 글자 판 둘(빈 판으로 받음) · 주방 후드 ──
# 글자 판은 평평한 빈 판에 글씨를 먼저 쓰고(Pretendard ExtraBold, azit-remake.py write_on) 그다음 벽 기울기로 민다 — 왼쪽 벽용 _L은
# 빈 판을 좌우로 뒤집어 같은 글씨를 쓰고 반대로 민다(거울 글씨 X, CLAUDE.md 글자 판 규칙). 받은 그림은 sian-ref/azit-redo-1130 · 후드는 sian-ref/azit-role.
SRC_ROLE = os.path.join(ROOT, "sian-ref", "azit-role")
LETTER2 = {
    # 이름: (글씨, 점 그림 가로 폭, 글씨 자리 dx·dy, 판에 들어가는 비율)
    "bubble_interior": (dict(lines=["인테리어", "맛집"], dx=-0.03, dy=-0.03, both=True, wmax=0.66, hmax=0.55), 50),
    "sign_meetup":     (dict(lines=["산책길", "조우!"], dx=-0.03, dy=0.0, both=True, wmax=0.74, hmax=0.62), 30),
}


def save(name, hd):
    dot, (w, h) = dot_of_hd(hd)
    hd = hd.resize((round(w * S), round(h * S)), Image.LANCZOS)
    dot.save(os.path.join(ROOM1X, name + ".png"), optimize=True)
    for d in (HD_OUT, HD_KEEP):
        hd.save(os.path.join(d, name + ".webp"), "WEBP", quality=92, method=6)
    print(f"{name}: 점 {w}x{h} · 고해상도 {hd.width}x{hd.height}")


def main_more(font):
    global SRC
    remake = load_mod("remake", "azit-remake.py")
    os.makedirs(HD_KEEP, exist_ok=True)
    save("nosework_mat", trim(floor(cut("nosework_mat"), 59)))
    for name, (spec, ow) in LETTER2.items():
        im = cut(name)
        k = ow * S / im.width
        flat = im.convert("RGBa").resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert("RGBA")
        for side, src, sp in (("", flat, spec), ("_L", flat.transpose(Image.FLIP_LEFT_RIGHT), remake.spec_mirror(spec))):
            written, size, m = remake.write_on(src, sp, font)
            save(name + side, trim(wall(written, "R" if side == "" else "L_SR", 0, ow)))
            print(f"  글씨 {size}px")
    # 주방 후드(정면 → 벽 기울기)는 같은 날 받은 입체 그림으로 바꿈 — 지금은 _dev/azit-role-items.py chef가 만든다(정면 원본은 hood_chef_v1.webp)


if __name__ == "__main__":
    f = next((a for a in sys.argv[1:] if a.endswith((".ttf", ".otf"))), None)
    if f: main_more(f)   # python _dev/azit-redo-1130.py Pretendard-ExtraBold.ttf = 두 번째 묶음
    else: main()
