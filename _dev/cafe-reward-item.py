# 멍카페 10단계 보상 소품 '멍카페 바 카운터'(12/11 가르시아 "10단계는 깨기 어렵게 · 보상도 배치 소품으로")
#   python3 _dev/cafe-reward-item.py
# 가게 바 카운터 그림(icons/soft/shop/counter.webp — 이미 오려 둔 2:1 그림)을 아지트 소품 그림으로:
#   icons/soft/new/cafe_bar.webp(원본) · cafe_bar_pic.png(점 그림 칸) · 예전 도트 방용 icons/azit-room/cafe_bar.png · icons/azit-hd/cafe_bar.webp
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = 120   # 점 그림 폭(방 점) — 모델하우스 카운터(house_counter 122)와 비슷하게
im = Image.open(os.path.join(ROOT, 'icons', 'soft', 'shop', 'counter.webp')).convert('RGBA')
im = im.crop(im.getbbox())
im.save(os.path.join(ROOT, 'icons', 'soft', 'new', 'cafe_bar.webp'), quality=90, method=6)
im.save(os.path.join(ROOT, 'icons', 'azit-hd', 'cafe_bar.webp'), quality=90, method=6)
pim = im.resize((W, max(1, round(im.height * W / im.width))), Image.LANCZOS)
pim.save(os.path.join(ROOT, 'icons', 'soft', 'new', 'cafe_bar_pic.png'))
pim.save(os.path.join(ROOT, 'icons', 'azit-room', 'cafe_bar.png'))
print(im.size, '→', pim.size)
