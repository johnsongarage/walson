# 직업 모자·손 소품 판(초록 바탕, PROMPTS.md ⑯⑰⑱) → 하나씩 잘라 투명 webp (12/07 표정 갈아 끼우기 시안)
#   python3 _dev/job-props-cut.py   → sian-ref/job-props/<이름>.webp
# 판마다 셋이 한 줄 — 초록이 아닌 큰 덩어리 셋을 왼쪽부터. 바닥 판의 바닥 줄(가로로 긴 얇은 선)은 버림.
# 모자 판은 그려 온 머리(살구색)를 지움: 살구색 + 살구색에만 닿은 테두리 선(모자 색에 닿은 선은 남김).
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEETS = [('floor_2', ['floor_boss', 'floor_chef', 'floor_cafe'], 'floor'),
          ('hats_1', ['hat_boss', 'hat_chef', 'hat_cafe'], 'hat'),
          ('mouth_1', ['mouth_boss', 'mouth_chef', 'mouth_cafe'], 'mouth'),
          ('cafe_1', ['cafe_bow', 'cafe_tag', 'cafe_beret'], 'wear')]   # ⑲ 나비넥타이·빈 명찰·베레모
out = os.path.join(ROOT, 'sian-ref', 'job-props')
for src, names, kind in SHEETS:
    rgb = np.asarray(Image.open(os.path.join(out, 'src', src + '.webp')).convert('RGB')).astype(np.int16)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = (g - np.maximum(r, b)) > 60
    fg = ~green
    H, W = fg.shape
    fg[int(H * .85):, int(W * .85):] = False   # 제미나이 별 표시 자리
    lab, n = ndi.label(fg, structure=np.ones((3, 3)))
    objs = ndi.find_objects(lab)
    keep = []
    for i, sl in enumerate(objs):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        area = (lab[sl] == i + 1).sum()
        if area < 3000: continue
        if h < 30 and w > 150: continue      # 바닥 줄
        keep.append((sl[1].start, i + 1))
    keep.sort()
    assert len(keep) == 3, (src, len(keep))
    for name, (_, li) in zip(names, keep):
        m = lab == li
        if kind == 'wear':   # 명찰 핀처럼 따로 떨어진 작은 조각이 바로 위에 붙어 있으면 같이
            ys, xs = np.where(m)
            for j, sl in enumerate(objs):
                if j + 1 == li or sl is None: continue
                if sl[1].start >= xs.min() and sl[1].stop <= xs.max() and sl[0].stop >= ys.min() - 20 and sl[0].stop <= ys.min() + 40:
                    m |= lab == j + 1
        if kind == 'hat':
            tan = m & (r > 200) & (g > 140) & (g < 200) & (b > 80) & (b < 150)
            line = m & (r < 140) & (r - b > 20)
            hatc = m & ~tan & ~line
            if tan.sum() > 500:
                m &= ~(ndi.binary_dilation(tan, iterations=8) & ~ndi.binary_dilation(hatc, iterations=3))
                l2, k2 = ndi.label(m, structure=np.ones((3, 3)))
                sz = ndi.sum(np.ones_like(l2), l2, np.arange(1, k2 + 1))
                m = l2 == (int(np.argmax(sz)) + 1)
                # 머리 테두리 선 남은 것: 모자 색 맨 아래 줄 밑은 모두 버림
                hy = np.where((m & ~tan & ~line).any(1))[0].max()
                m[hy + 3:] = False
                for c in np.where(m.any(0))[0]:   # 밑이 열린 곳(요리사 모자 띠)에 테두리 선
                    yb = np.where(m[:, c])[0].max()
                    if rgb[yb, c].sum() > 300: rgb[max(0, yb - 4):yb + 1, c] = (70, 45, 36)
        if kind == 'floor':
            # 바닥 줄이 소품 밑에 붙어 옴: 아래에서부터 소품 폭보다 넓게 가로로 뻗은 줄을 지우고, 새 밑변에 테두리 선
            ys, xs = np.where(m); bw = xs.max() - xs.min() + 1
            y = ys.max()
            while y > ys.min() and m[y].sum() > bw * 0.9: m[y] = False; y -= 1
            l2, k2 = ndi.label(m, structure=np.ones((3, 3)))
            sz = ndi.sum(np.ones_like(l2), l2, np.arange(1, k2 + 1))
            m = l2 == (int(np.argmax(sz)) + 1)
            cols = np.where(m.any(0))[0]
            for c in cols:
                yb = np.where(m[:, c])[0].max()
                rgb[max(0, yb - 4):yb + 1, c] = (70, 45, 36)
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        piece = rgb[y0:y1, x0:x1].copy()
        mm = m[y0:y1, x0:x1]
        mx = np.maximum(piece[..., 0], piece[..., 2])
        piece[..., 1] = np.where(mm & (piece[..., 1] > mx + 10), mx + 10, piece[..., 1])
        a = np.where(mm, 255, 0).astype(np.uint8)
        a[mm & ~ndi.binary_erosion(mm)] = 150
        Image.fromarray(np.dstack([piece.clip(0, 255).astype(np.uint8), a]), 'RGBA').save(os.path.join(out, name + '.webp'), quality=92)
        print(name, x1 - x0, 'x', y1 - y0)
