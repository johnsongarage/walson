# 첫 화면 견종 장면 그림자 룰렛(12/24) — 카툰 앉은 그림(icons/soft/dex)의 모양만 한 줄로 이어 붙임 → icons/first-star/shadows.webp
# 저장소 맨 위에서: python3 _dev/first-shadows.py  (차례·수를 바꾸면 first-star.html SHN도, 그림을 바꾸면 ?v=도)
from PIL import Image
IDS = 'beagle pom corgi poodle dachs bichon husky chihuahua shiba yorkie golden maltipoo'.split()
W, H = 260, 260
out = Image.new('RGBA', (W * len(IDS), H), (52, 38, 32, 0))
for i, k in enumerate(IDS):
    im = Image.open(f'icons/soft/dex/{k}.webp').convert('RGBA')
    a = im.getchannel('A'); w = round(im.width * H / im.height)
    print(k, im.size, a.getbbox())
    a = a.resize((w, H), Image.LANCZOS)
    x0 = max(0, (w - W) // 2); a = a.crop((x0, 0, x0 + min(w, W), H))
    cell = Image.new('RGBA', a.size, (52, 38, 32, 255)); cell.putalpha(a)
    out.paste(cell, (W * i + (W - a.width) // 2, 0))
out.save('icons/first-star/shadows.webp', quality=60, alpha_quality=70, method=6)
print(len(IDS), out.size)
