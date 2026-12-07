# 12/07 크림 유모차(icons/soft/new/stroller.webp) 얼굴 창 — 탄 강아지가 보이는 곳(흰색)만 그린 가리개
# 바구니 앞 테두리 안쪽 선(입구 앞쪽 곡선)보다 위 · 왼쪽 테두리 안 · 오른쪽 경첩 앞까지. 지붕·뒤 테두리는 강아지 뒤라 가리지 않음.
#   python3 _dev/stroller-win.py  →  icons/soft/new/stroller_win_pic.png (점 그림 칸 40×55의 4배)
import os
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = Image.open(os.path.join(ROOT, 'icons', 'soft', 'new', 'stroller.webp'))
W, H = src.size                     # 1055×1453 (자른 그림 좌표)
POLY = [(120, 250), (750, 250), (700, 590), (690, 620), (560, 695), (500, 720), (420, 735), (300, 720), (220, 690), (170, 640), (160, 600), (140, 590)]
m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).polygon(POLY, fill=255)
out = Image.new('RGBA', (160, 220), (255, 255, 255, 0))
out.putalpha(m.resize((160, 220), Image.LANCZOS))
out.save(os.path.join(ROOT, 'icons', 'soft', 'new', 'stroller_win_pic.png'))
print('ok', [(round(x * 40 / W, 1), round(y * 55 / H, 1)) for x, y in POLY])
