# 창밖 풍경 한 장 바꾸기(12/01 — 가르시아가 비 오는 창밖을 정면 그림 한 장으로 다시 받음, sian-ref/window-ref/rain_1201.webp)
# 정면 그림을 지금 창유리 자리(azit-window-sky.py co — 오른쪽 벽 기울기 평행사변형)에 맞춰 민다. 유리 밖(창틀·창턱 띠)은 예전 판 그대로.
# 아래 오른쪽 Gemini 반짝 표시는 아래를 잘라 뺀다(땅 띠라 잘려도 티가 안 남).
# 쓰는 법: python _dev/azit-window-one.py rain sian-ref/window-ref/rain_1201.webp → azit.html 창밖 그림 버전(WIN_V) 올리기
import sys
import numpy as np, cv2
from PIL import Image

name, src = sys.argv[1], sys.argv[2]
cut = float(sys.argv[3]) if len(sys.argv) > 3 else 0.91          # 아래 몇 할까지 쓸지(반짝 표시 빼기)
old = np.asarray(Image.open(f'icons/azit-hd/window_{name}.webp').convert('RGBA')).copy()
a = np.asarray(Image.open(src).convert('RGB'))
a = a[:int(a.shape[0] * cut)]
co = np.float32([[8, 29], [221, 114], [221, 356], [8, 267]])      # 유리 네 모서리(왼위·오위·오아래·왼아래)
h, w = a.shape[:2]
k = (co[1, 0] - co[0, 0]) / w
sm = cv2.resize(a, None, fx=k, fy=(co[3, 1] - co[0, 1]) / h, interpolation=cv2.INTER_AREA)
sh, sw = sm.shape[:2]
M = cv2.getAffineTransform(np.float32([[0, 0], [sw, 0], [0, sh]]), np.float32([co[0], co[1], co[3]]))
out = cv2.warpAffine(sm, M, (old.shape[1], old.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
quad = np.zeros(old.shape[:2], np.uint8)
cv2.fillPoly(quad, [np.int32(np.round(co))], 1)
quad = cv2.dilate(quad, np.ones((5, 5), np.uint8))               # 유리 가장자리 몇 줄까지(창틀 안쪽 틈 없게)
inside = (quad > 0) & (old[..., 3] > 0)
old[inside, :3] = out[inside]
Image.fromarray(old).save(f'icons/azit-hd/window_{name}.webp', 'WEBP', quality=92, method=6)
room = Image.open('icons/azit-hd/room.webp').convert('RGB')
im = Image.fromarray(old)
room.paste(im, (1470, 350), im)
room.crop((1300, 200, 1950, 1000)).save(f'sian-ref/window-ref/preview_{name}_1201.png')
print('ok', name)
