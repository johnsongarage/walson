# [아지트] 바닥 색·재질(2026-11-30 가르시아 "123까지 하고" — Cornerlet 롤러 탭) — 크림 방(icons/azit-hd/room.webp)에서 바닥 자리 지도를 뽑는다.
#
#   floor_top.png   바닥 윗면(나무 마루) — 알파만(흰 점). 바닥 좌표 0 <= i, j <= 100(azit.html P(i,j)) 안 + 배경색이 아닌 점
#   floor_side.png  앞쪽 두 옆면(마루 두께) — 윗면 밖, 벽 바닥 줄 아래, 배경색이 아닌 점
#   floor_shade.png 나무결을 지운 윗면 밝기(타일·카펫용 — 빛 그늘만 남김) — 반 크기(965x768) 회색, 윗면 밖은 투명
#
# 앱(azit.html floorTint)은 나무결 그대로(나무)일 땐 방 그림 밝기 × 고른 색, 타일·카펫일 땐 floor_shade × 고른 색 × 바닥 무늬(P(i,j) 방향)를 얹는다.
# 방 그림(room.webp)을 바꾸면 이 스크립트를 다시 돌리고 azit.html FLOOR_V를 올린다.
# 쓰는 법(pip pillow numpy opencv-python-headless): python3 _dev/azit-floor-mask.py [--check 확인그림.jpg]
import os, sys
import numpy as np
import cv2
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
HD = os.path.join(here, '..', 'icons', 'azit-hd')
CX, CY, SR, SL, HS = 979.0, 736.0, 0.398, 0.4325, 4.5      # 방 그림 픽셀 — azit.html P(i,j) × 4.5
TOP = 100.0                                                 # 윗면 끝(i·j) — 그 바로 앞이 진한 테두리, 밖은 옆면
BG = np.array([211, 195, 176], float)                       # 방 그림 바깥 배경색


def main():
    im = np.array(Image.open(os.path.join(HD, 'room.webp')).convert('RGB')).astype(float)
    H, W = im.shape[:2]
    ys, xs = np.mgrid[0:H, 0:W].astype(float)
    a = (xs - CX) / (2 * HS); b = (ys - CY) / (2 * HS)      # 방 점 → 바닥 좌표(unP)
    j = (b - SR * a) / (SR + SL); i = a + j
    notbg = np.sqrt(((im - BG) ** 2).sum(2)) > 28
    below = (i >= 0.15) & (j >= 0.15)                       # 벽(i<0 또는 j<0) 아래 — 문·벽 바닥 줄은 빠진다
    top = below & (i <= TOP) & (j <= TOP) & notbg
    side = below & ~top & notbg & ((i > TOP) | (j > TOP)) & (i < TOP + 30) & (j < TOP + 30)
    # 떨어진 잡티 떼기(가장 큰 덩어리만)
    def biggest(m, k=1):
        n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
        if n <= 1: return m
        keep = np.argsort(st[1:, cv2.CC_STAT_AREA])[::-1][:k] + 1
        return np.isin(lab, keep)
    top = biggest(top); side = biggest(side, 2)
    def save_mask(m, name):
        out = np.zeros((H, W, 4), np.uint8); out[..., :3] = 255; out[..., 3] = (m * 255).astype(np.uint8)
        Image.fromarray(out, 'RGBA').save(os.path.join(HD, name), optimize=True)
    save_mask(top, 'floor_top.png'); save_mask(side, 'floor_side.png')
    # 나무결을 지운 윗면 밝기 — 윗면 안에서만 크게 흐리게(테두리 밖 배경이 섞이지 않게 나눠서), 97번째 백분위가 1
    L = (0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2]) / 255.0
    m = top.astype(np.float32)
    num = cv2.GaussianBlur((L * m).astype(np.float32), (0, 0), 38); den = cv2.GaussianBlur(m, (0, 0), 38)
    sh = np.where(den > 1e-3, num / np.maximum(den, 1e-3), 0)
    ref = np.percentile(sh[top], 97); sh = np.clip(sh / ref, 0, 1)
    small = cv2.resize(sh.astype(np.float32), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    ma = cv2.resize(m, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    g = (small * 255).astype(np.uint8)
    out = np.dstack([g, g, g, (np.clip(ma * 1.6, 0, 1) * 255).astype(np.uint8)])
    Image.fromarray(out, 'RGBA').save(os.path.join(HD, 'floor_shade.png'), optimize=True)
    for n in ('floor_top.png', 'floor_side.png', 'floor_shade.png'):
        print(n, os.path.getsize(os.path.join(HD, n)) // 1024, 'KB')
    print('shade range', float(sh[top].min()), float(np.median(sh[top])), 'top px', int(top.sum()), 'side px', int(side.sum()))
    if '--check' in sys.argv:   # 확인 그림: 윗면 분홍 · 옆면 초록
        chk = im.copy(); chk[top] = chk[top] * 0.5 + np.array([255, 80, 160]) * 0.5; chk[side] = chk[side] * 0.5 + np.array([60, 200, 90]) * 0.5
        Image.fromarray(chk.astype(np.uint8)).resize((W // 2, H // 2)).save(sys.argv[sys.argv.index('--check') + 1], quality=85)


if __name__ == '__main__':
    main()
