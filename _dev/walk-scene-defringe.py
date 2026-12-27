#!/usr/bin/env python3
# 산책 탭 거리 층(icons/walk-scene/lay) 가장자리에 남은 자홍 테 지우기 (12/27 가르시아 "나무 주변보라선 제거")
#   자홍 바탕에서 오릴 때 테두리 1~4점에 자홍이 섞여 나무·건물·화단 둘레에 보라선으로 보였다.
#   투명한 곳에서 4점 안의 얇은 보라 점만 원래 색으로 — 보라 꽃처럼 뭉친 곳은 둔다. 모양(알파)은 그대로.
#   walk-scene-layers2.py·walk-scene-pole-lay.py를 다시 돌리면 이것도 다시, walk-sky-home.js LAY_V를 올린다.
import glob, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
for f in sys.argv[1:] or sorted(glob.glob('icons/walk-scene/lay/*.webp')):
    im = Image.open(f)
    if im.mode != 'RGBA': continue
    a = np.asarray(im).astype(int); c, al = a[..., :3].copy(), a[..., 3]
    clear = al < 20
    if clear.mean() < .01: continue
    ex = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]            # 자홍 기운
    edge = nd.distance_transform_edt(al >= 128) <= 4.5
    inner = (al >= 250) & ~edge
    ok = int(np.clip(np.percentile(ex[inner], 90), 2, 30)) if inner.any() else 4   # 새벽처럼 그림 전체가 보랏빛이면 그만큼은 그대로
    solid = (ex > 25) & (al >= 128)
    thick = nd.binary_dilation(nd.binary_opening(solid, np.ones((6, 6))), np.ones((3, 3)))   # 꽃처럼 뭉친 보라는 남김
    m = np.where(edge & ~clear & ~thick, np.clip(ex - ok, 0, None), 0)
    if (m > 12).sum() < 60: continue
    c[..., 0] -= m; c[..., 2] -= m
    for k in (0, 2): c[..., k] = np.where(m > 12, np.minimum(c[..., k], c[..., 1] + ok + 10), c[..., k])   # 푸른 기·붉은 기도 조금만
    if '/cloud_' in f:   # 구름은 검은 선이 없으니 테두리를 안쪽 흰색으로
        e = al < 250; e |= nd.distance_transform_edt(~e) <= 4; q = nd.distance_transform_edt(e, return_distances=False, return_indices=True); c[e] = c[q[0], q[1]][e]
    i = nd.distance_transform_edt(clear, return_distances=False, return_indices=True)   # 투명한 칸 색도 둘레 색으로 — 저장할 때 자홍이 다시 번지지 않게
    c[clear] = c[i[0], i[1]][clear]
    out = np.dstack([c, al]).clip(0, 255).astype('uint8')
    Image.fromarray(out).save(f, 'WEBP', quality=82, method=6, exact=True, alpha_quality=100)
    print(f.split('/')[-1], 'ok', ok, '고친 점', int((m > 12).sum()))
