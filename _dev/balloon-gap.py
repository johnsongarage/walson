# 풍선 강아지 앞다리 사이 검은 조각 지우기(12/24 가르시아 "검은 조각 지우기") — 초록 바탕을 오려 낼 때 갇혀 남은 칸(거의 검은 초록).
#   그 칸은 투명하게, 둘레 테두리는 갈색 그대로 두고 섞인 점만 그만큼 비치게. 앉은 그림을 새로 자르면 다시 돌림(두 번 돌려도 그대로).
#   풍선 색(_dev/balloon-tint.py)은 고친 흰 풍선에서 칠하니 그 뒤엔 안 돌려도 됨
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sorted(glob.glob(ROOT + '/icons/soft/dex/balloon*.webp')) + [ROOT + '/icons/soft/new/dog_balloon.webp'] + sorted(glob.glob(ROOT + '/icons/soft/balloon*/pose9/*.webp'))
for f in files:
    a = np.array(Image.open(f).convert('RGBA')); c = a.astype(int); r, g, b, A = c[..., 0], c[..., 1], c[..., 2], c[..., 3]
    lab, n = nd.label((A > 200) & (g <= 30) & (g >= r + 4) & (b <= 14))
    big = [i for i in range(1, n + 1) if (lab == i).sum() > 60]
    if not big: continue
    core = np.isin(lab, big); near = nd.binary_dilation(core, iterations=max(4, a.shape[1] // 110))
    ring = near & (r >= 68) & (r <= 95) & (r > g + 12)
    line = np.median(c[ring][:, :3], 0)
    mix = near & (r < line[0] - 4)
    al = np.clip((r - 8) / (line[0] - 8), 0, 1); al[core] = 0
    a[mix, :3] = line; a[mix, 3] = (al[mix] * A[mix]).round()
    Image.fromarray(a, 'RGBA').save(f, quality=92, method=6)
    print(os.path.relpath(f, ROOT), int(core.sum()), line)
