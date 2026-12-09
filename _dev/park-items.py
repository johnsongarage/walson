# 공원 소품 2단계(12/09 — 공원 1·3·5곳: 벤치·가로등·나무) 마무리
#   python3 _dev/softcartoon-single.py park_bench park_lamp park_lamp_on park_tree   # 먼저 자르기
#   python3 _dev/park-items.py
# 1) 가로등 끈 그림을 켠 그림(빛 번짐 때문에 넓음) 크기 칸 가운데·아래 맞춤으로 — 켜고 끌 때 안 들썩이게(두 장이 같은 칸)
# 2) 점 그림 칸(_pic.png — 자리·누르기·크기 기준) 가로등 둘은 같은 크기
# 3) 예전 도트 방(?soft=0)용: 점 그림 icons/azit-room/<이름>.png · 원본 icons/azit-hd/<이름>.webp 도 같은 그림
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEW = os.path.join(ROOT, 'icons', 'soft', 'new')
LAMP_W = 34      # 가로등 점 그림 칸 너비(켠 그림 빛 번짐 포함) — 키 약 110점 ≈ 앉은 강아지(44점)의 2.5배
off = Image.open(os.path.join(NEW, 'park_lamp.webp')).convert('RGBA')
on = Image.open(os.path.join(NEW, 'park_lamp_on.webp')).convert('RGBA')
W, H = max(off.width, on.width), max(off.height, on.height)
for name, im in (('park_lamp', off), ('park_lamp_on', on)):
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c.paste(im, ((W - im.width) // 2, H - im.height)); c.save(os.path.join(NEW, name + '.webp'), quality=90, method=6)
    p = c.resize((LAMP_W, round(H * LAMP_W / W)), Image.LANCZOS); p.save(os.path.join(NEW, name + '_pic.png')); print(name, c.size, p.size)
for name in ('park_bench', 'park_lamp', 'park_lamp_on', 'park_tree'):
    Image.open(os.path.join(NEW, name + '_pic.png')).save(os.path.join(ROOT, 'icons', 'azit-room', name + '.png'))
    Image.open(os.path.join(NEW, name + '.webp')).save(os.path.join(ROOT, 'icons', 'azit-hd', name + '.webp'), quality=90, method=6)
    print(name, Image.open(os.path.join(NEW, name + '_pic.png')).size)
