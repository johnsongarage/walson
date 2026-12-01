# 매끈한 방 원본(12/01 가르시아 — 도트 계단 테두리가 매끈한 소품과 안 어울려 3번 "방 원본을 매끈한 그림으로 새로")을
# 지금 방(room.webp 1930×1536)의 자리에 맞춘다: SIFT 맞춤점 → 원근 변환(RANSAC) → 방 밖 바탕은 지금 방 그대로(워터마크·바탕색 차이 지움).
# 쓰는 법: python3 _dev/azit-room-smooth.py 받은그림 → icons/azit-hd/room_smooth.webp · room_smooth-1x.webp
import sys, cv2, numpy as np
from PIL import Image
src = sys.argv[1]
old = cv2.imread('icons/azit-hd/room.webp'); new = cv2.imread(src)
prep = lambda im: cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), 3)
s = cv2.SIFT_create(8000)
k1, d1 = s.detectAndCompute(prep(old), None); k2, d2 = s.detectAndCompute(prep(new), None)
good = [a for a, b in cv2.BFMatcher().knnMatch(d2, d1, k=2) if a.distance < 0.75 * b.distance]
H, inl = cv2.findHomography(np.float32([k2[a.queryIdx].pt for a in good]), np.float32([k1[a.trainIdx].pt for a in good]), cv2.RANSAC, 6.0)
print('맞춤점', len(good), '쓴 것', int(inl.sum()))
h, w = old.shape[:2]
warp = cv2.warpPerspective(new, H, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
# 방 밖 = 지금 방 바탕(네 귀퉁이에서 바탕색으로 이어진 곳) — 두 그림 모두 바탕인 곳만, 테두리는 새 그림
def bgmask(im):
    bg = im[3, 3].astype(int); m = (np.abs(im.astype(int) - bg).sum(2) < 30).astype(np.uint8)
    ff = np.zeros((h + 2, w + 2), np.uint8); out = np.zeros((h, w), np.uint8)
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if m[p[1], p[0]]:
            t = m.copy(); cv2.floodFill(t, ff, p, 2); out |= (t == 2)
    return out
outside = bgmask(old) & cv2.erode(bgmask(warp), np.ones((5, 5), np.uint8))
# 워터마크(오른쪽 아래 별)는 새 그림 바탕 판정에서 빠지므로 지금 방 바탕 판정만으로 덮는다
wm = np.zeros((h, w), np.uint8); wm[int(h * 0.85):, int(w * 0.85):] = 1
outside = outside | (bgmask(old) & wm & cv2.erode(bgmask(old), np.ones((15, 15), np.uint8)))
a = cv2.GaussianBlur(outside.astype(np.float32), (0, 0), 1.2)[..., None]
res = (warp * (1 - a) + old * a).astype(np.uint8)
rgb = Image.fromarray(cv2.cvtColor(res, cv2.COLOR_BGR2RGB))
rgb.save('icons/azit-hd/room_smooth.webp', quality=92, method=6)
rgb.resize((w // 2, h // 2), Image.LANCZOS).save('icons/azit-hd/room_smooth-1x.webp', quality=90, method=6)
print('저장 room_smooth.webp')
