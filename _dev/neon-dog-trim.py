# 12/07 가르시아 "액자는 아래 부분이 너무 커서 조금 잘라낼 수 있는지" — 받은 강아지 네온(sian-ref/softcartoon/new/neon_dog.webp)의
# 검은 판 아래를 윗변과 나란한 줄로 잘라(판 높이 1275 → 1110점, 강아지 위·아래 여백 비슷하게) 바탕색으로 덮는다. 오른쪽 아래 별 표시도 지움.
# → neon_dog_trim.webp → _dev/softcartoon-single.py가 오려 icons/soft/new/neon_chihuahua.webp → _dev/softcartoon-angle-fix.py가 2:1로 밀기
import os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'new')
im = np.asarray(Image.open(os.path.join(SRC, 'neon_dog.webp')).convert('RGB')).copy()
H, W = im.shape[:2]
bg = im[20:60, 20:60].reshape(-1, 3).mean(0).astype(np.uint8)
yy, xx = np.mgrid[0:H, 0:W]
SLOPE, TOP600, KEEP = 0.4025, 481, 1110          # 윗변: x=600에서 y 481, 오른쪽으로 0.4025씩 올라감
cut = yy > TOP600 - (xx - 600) * SLOPE + KEEP
im[cut] = bg
im[1700:, 1700:] = bg                             # 그림 AI 별 표시
from scipy import ndimage as ndi                  # 바탕(회백 233~246)을 순백으로 — 오리기 스크립트가 236 넘는 흰색만 바탕으로 봐서. 가장자리에 닿은 덩어리만(네온 심지는 그대로)
f = im.astype(np.int16); back = (f.min(2) > 215) & (f.max(2) - f.min(2) < 20)
lab, _ = ndi.label(back); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
im[np.isin(lab, list(edge))] = 255
Image.fromarray(im).save(os.path.join(SRC, 'neon_dog_trim.webp'), 'WEBP', quality=95)
print('ok')
