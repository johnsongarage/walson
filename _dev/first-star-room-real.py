# first-star-room-real.js가 찍은 방의 바깥 바탕을 투명하게 + 딱 맞게 자르고 반 크기로 → icons/first-star/room_real.webp
import sys
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
m = im.copy(); KEY = (255, 0, 255)
for xy in ((1, 1), (W - 2, 1), (1, H - 2), (W - 2, H - 2)): ImageDraw.floodfill(m, xy, KEY, thresh=30)
a = Image.new('L', (W, H), 255); a.putdata([0 if q == KEY else 255 for q in m.getdata()])
a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))   # 바탕색이 밴 가장자리 한 점을 깎음
im.putalpha(a); box = a.point(lambda v: 255 if v > 20 else 0).getbbox(); im = im.crop(box)
im = im.resize((round(im.width / 2), round(im.height / 2)), Image.LANCZOS)
im.save('icons/first-star/room_real.webp', quality=88, method=6); print('자른 자리', box, '크기', im.size)
