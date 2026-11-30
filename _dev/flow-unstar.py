# flow(제미나이) 그림의 ✦ 지우기 (2026-11-30 꼬리콥터 푸들 시험 — 9칸 철퍼덕 몸에 두 번 다 겹침, "칸 왼쪽에 두기" 글은 안 먹음).
# ✦는 1024 그림 오른쪽 아래 (904, 904) 둘레 한 자리 — 그 둘레에서 털보다 채도가 낮은 갈색빛 회색 덩어리만 골라 둘레 털로 메운다(cv2.inpaint).
# 초록 바탕 위의 ✦는 dog-sheet.js가 작은 조각으로 버리니 몸에 겹쳤을 때만 쓴다. 메운 자리는 조금 매끈해진다(앱 크기에선 안 보임).
# 쓰는 법: python _dev/flow-unstar.py 받은그림 저장할그림 [비교.png]   (opencv-python 필요)
import sys
import numpy as np
import cv2

src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_COLOR)
H, W = im.shape[:2]
# ✦ 자리: 1024 그림에서 가운데 약 (904, 904) — 크기에 맞춰 비율로
cx, cy, R = int(W * 904 / 1024), int(H * 904 / 1024), int(W * 40 / 1024)
x0, y0, x1, y1 = cx - R, cy - R, cx + R, cy + R
roi = im[y0:y1, x0:x1]
hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV).astype(np.int32)
hh, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
b, g, r = roi[..., 0].astype(np.int32), roi[..., 1].astype(np.int32), roi[..., 2].astype(np.int32)
green = (g > 90) & (g - r > 40) & (g - b > 40)
star = (s < 150) & (v > 90) & (v < 235) & (hh >= 5) & (hh <= 25) & ~green   # 반짝이 = 채도가 털(약 210)의 절반쯤인 갈색빛 회색 · 혀(분홍)·윤곽선(어둠)·바탕(초록)은 빼고
star = star.astype(np.uint8)
# 반짝이 덩어리 하나만(가운데에 가장 가까운 큰 덩어리)
n, lab, stats, cent = cv2.connectedComponentsWithStats(star, 8)
keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= 30 and (cent[i][0] - R) ** 2 + (cent[i][1] - R) ** 2 < 30 ** 2]
mask = np.zeros((H, W), np.uint8)
if keep:
    m = np.isin(lab, keep).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8), 1)            # 가장자리 반쯤 섞인 점까지
    m[green] = 0                                                  # 초록 바탕은 그대로(자르기가 뺀다)
    mask[y0:y1, x0:x1] = m
    out = cv2.inpaint(im, mask, 4, cv2.INPAINT_TELEA)
else:
    out = im.copy()
ok = cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 100]) if dst.endswith('.webp') else cv2.imwrite(dst, out)
print('star px', int((mask > 0).sum()), 'saved', ok)
if len(sys.argv) > 3:
    a = cv2.resize(im[cy - 70:cy + 70, cx - 70:cx + 70], (420, 420), interpolation=cv2.INTER_NEAREST)
    c = cv2.resize(out[cy - 70:cy + 70, cx - 70:cx + 70], (420, 420), interpolation=cv2.INTER_NEAREST)
    cv2.imwrite(sys.argv[3], np.hstack([a, np.full((420, 8, 3), 255, np.uint8), c]))
