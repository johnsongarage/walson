# 첫 화면 채워진 방 그림 손질(12/28 검토 의견 "미세 글씨 소품은 단순화 · 강아지를 더 크게") — 액자 글씨 '집사의 삶' → 발바닥, 방 안 작은 강아지는 지움(앞에 크게 따로 놓음).
# 저장소 맨 위에서 python3 _dev/first-room.py : icons/first-star/ex_full.webp → ex_full2.webp
from PIL import Image, ImageDraw, ImageFilter
a = Image.open('icons/first-star/ex_full.webp').convert('RGBA')
S = 4
# 1) 액자 — 안쪽을 종이색으로 덮고 벽 기울기대로 발바닥
c = a.crop((268, 110, 352, 226)).resize((84*S, 116*S), 3); d = ImageDraw.Draw(c)
K = -.43
def P(x, y): return ((x-268)*S, (y-110)*S)
paper = '#fcf5e4'
q = [(277, 153), (344, 124), (344, 178), (277, 208)]
d.polygon([P(*p) for p in q], fill=paper)
def oval(cx, cy, rx, ry):
    import math
    d.polygon([P(cx+rx*math.cos(t/20*math.pi), cy+ry*math.sin(t/20*math.pi)+K*rx*math.cos(t/20*math.pi)) for t in range(40)], fill='#b98a62')
cx, cy = 311, 170
oval(cx, cy+4, 11, 9)
for dx, dy, r in ((-14, -5, 4.2), (-5.5, -13, 4.8), (5.5, -13, 4.8), (14, -5, 4.2)): oval(cx+dx, cy+dy+K*dx+1, r, r*1.35)
c = c.resize((84, 116), 1); a.paste(c, (268, 110))
# 2) 방 안 작은 강아지 — 바닥 무늬 방향으로 옮긴 조각으로 덮음
box = (486, 452, 572, 548); dx, dy = 72, -26
src = a.crop((box[0]+dx, box[1]+dy, box[2]+dx, box[3]+dy))
m = Image.new('L', src.size, 0); ImageDraw.Draw(m).polygon([(x-box[0], y-box[1]) for x, y in ((499, 461), (527, 464), (554, 460), (561, 500), (566, 541), (496, 541), (492, 500), (493, 470))], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.6))
a.paste(src, box[:2], m)
a.save('icons/first-star/ex_full2.webp', quality=90, method=6)
