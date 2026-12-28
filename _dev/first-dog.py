# 첫 화면 방에 앉은 말티즈(12/28 검토 의견 "스티커처럼 얹힌 느낌") — icons/soft/dex/maltese.webp의 바깥 선을 방 가구처럼 얇고 옅은 갈색으로, 방 불빛처럼 살짝 따뜻하게 → icons/first-star/ex_dog.webp
# 저장소 맨 위에서 python3 _dev/first-dog.py
from PIL import Image, ImageFilter, ImageChops
a = Image.open('icons/soft/dex/maltese.webp').convert('RGBA'); al = a.getchannel('A')
thin = al.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1))        # 바깥을 3px 깎음
edge = ImageChops.subtract(al, al.filter(ImageFilter.MinFilter(25))).filter(ImageFilter.GaussianBlur(1.5))   # 가장자리 12px 띠
rgb = a.convert('RGB'); dark = rgb.convert('L').point(lambda v: 255 if v < 95 else max(0, 255 - (v - 95) * 4))
soft = ImageChops.multiply(edge, dark).point(lambda v: int(v * .62))
rgb = Image.composite(Image.new('RGB', a.size, '#a08268'), rgb, soft)
rgb = Image.blend(rgb, ImageChops.multiply(rgb, Image.new('RGB', a.size, '#fff3e4')), .4)   # 따뜻하게
g = Image.linear_gradient('L').resize(a.size).point(lambda v: int(max(0, v - 120) * .32))       # 아래로 갈수록 조금 그늘
rgb = Image.composite(ImageChops.multiply(rgb, Image.new('RGB', a.size, '#d9b99a')), rgb, g)
rgb.putalpha(thin); rgb.resize((424, 500), Image.LANCZOS).save('icons/first-star/ex_dog.webp', quality=90, method=6)
