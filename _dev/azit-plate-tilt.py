# 입주 선물 문패를 왼쪽 벽 기울기대로 민다(12/04 밤 가르시아 "명패가 방 벽 각도대로 기울게").
# 평평한 원본(sian-ref/azit-asset/nameplate_flat.png 점 그림 · nameplate_flat_hd.webp 고해상도) → 오른쪽이 올라간 판(왼쪽 벽용, face 'L').
# 오른쪽 벽에 걸면 앱이 좌우로 뒤집어 그 벽 기울기가 된다. 글씨는 앱(azit.html namedPlate)이 같은 기울기로 쓴다.
# 다시 돌리기: python3 _dev/azit-plate-tilt.py
import math
from PIL import Image
SL = 0.4325
def tilt(src, dst):
    im = Image.open(src).convert('RGBA'); w, h = im.size
    dy = math.ceil(SL * w); out = Image.new('RGBA', (w, h + dy), (0, 0, 0, 0))
    ip, op = im.load(), out.load()
    for x in range(w):
        sh = round(SL * (w - 1 - x))   # 왼쪽이 아래 · 오른쪽이 위(왼쪽 벽 바닥 줄과 같게)
        for y in range(h):
            op[x, y + sh] = ip[x, y]
    out.save(dst) if dst.endswith('.png') else out.save(dst, 'WEBP', lossless=True)
    print(dst, out.size)
tilt('sian-ref/azit-asset/nameplate_flat.png', 'icons/azit-room/nameplate.png')
tilt('sian-ref/azit-asset/nameplate_flat_hd.webp', 'icons/azit-hd/nameplate.webp')
