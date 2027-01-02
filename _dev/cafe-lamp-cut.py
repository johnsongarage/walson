"""멍카페 스탠드 — icons/soft/plain/lamp_basic_on.webp 가장자리에 남은 흰 물을 걷어 icons/bulmeong/lamp.webp 로(앱에서 쓰는 원본은 그대로)."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(R, 'icons/soft/plain/lamp_basic_on.webp')).convert('RGBA')
a = np.asarray(im).astype(float)
solid = a[..., 3] > 150
pale = (a[..., 0] > 150) & (a[..., 2] > 112)                    # 흰·크림 물. 갓 안쪽은 진한 테두리가 막아 준다
pad = np.pad(~solid, 1, constant_values=True)
reach = nd.binary_propagation(pad, mask=pad | np.pad(pale & (nd.distance_transform_edt(solid) < 7), 1))[1:-1, 1:-1]
keep = nd.binary_opening(~reach, iterations=1)
lab, n = nd.label(keep); keep = lab == 1 + np.argmax(nd.sum(keep, lab, range(1, n + 1)))
# 네 배로 키워 매끈하게 다듬고, 다른 가구처럼 얇은 갈색 선을 두른다
K, P = 4, 6
keep = nd.binary_closing(np.pad(keep, P), iterations=4)
# 갓은 볼록한 모양 — 깎여 들어간 홈을 메운다
from scipy.spatial import Delaunay
wide = keep.sum(1) > keep.shape[1] * .3
end = np.argmax(~wide & (np.arange(len(wide)) > np.argmax(wide) + 20))
ys, xs = np.where(keep[:end])
gy, gx = np.mgrid[:end, :keep.shape[1]]
keep[:end] |= (Delaunay(np.c_[ys, xs]).find_simplex(np.c_[gy.ravel(), gx.ravel()]) >= 0).reshape(gy.shape)
idx = nd.distance_transform_edt(~(nd.binary_erosion(keep, iterations=1) & np.pad(~reach, P)), return_distances=False, return_indices=True)
rgb = np.pad(a[..., :3], ((P, P), (P, P), (0, 0)))[idx[0], idx[1]]   # 가장자리 색은 안쪽 색으로
big = nd.gaussian_filter(np.kron(keep, np.ones((K, K))).astype(float), 1.5 * K) > .5
ring = big & (nd.distance_transform_edt(big) < 2.1 * K)
H, W = big.shape
c = np.asarray(Image.fromarray(rgb.astype('uint8')).resize((W, H), Image.LANCZOS)).copy()
c[ring] = (104, 62, 44)
o = Image.fromarray(np.dstack([c, big * 255]).astype('uint8'), 'RGBA').resize((W // K, H // K), Image.LANCZOS)
o.crop(o.getbbox()).save(os.path.join(R, 'icons/bulmeong/lamp.webp'), quality=92, method=6)
