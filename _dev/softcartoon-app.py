# 소프트 카툰 시험(azit.html ?soft=1)에 쓸 그림 — 앱 모양에 맞춰 손봐야 하는 것만 icons/soft/app에(12/06)
# 문패: 받은 정면 판(icons/soft/new/nameplate.webp)을 600폭으로 줄이고 왼쪽 벽 기울기대로 민다(_dev/azit-plate-tilt.py와 같은 셈)
# 다시 돌리기: python3 _dev/softcartoon-app.py
import math, os
from PIL import Image
SL = 0.4325
os.makedirs('icons/soft/app', exist_ok=True)
im = Image.open('icons/soft/new/nameplate.webp').convert('RGBA')
w = 600; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
h = im.height; dy = math.ceil(SL * w); out = Image.new('RGBA', (w, h + dy), (0, 0, 0, 0))
ip, op = im.load(), out.load()
for x in range(w):
    sh = round(SL * (w - 1 - x))
    for y in range(h): op[x, y + sh] = ip[x, y]
out.save('icons/soft/app/nameplate.webp', 'WEBP', quality=92)
print(out.size)
