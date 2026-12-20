# 엎은 물그릇 그림(2026-12-20 가르시아 "시바 혼자 옆에 밥그릇 뒤집어진거" → "물그릇도 좋고")
# 앱 파란 물그릇(icons/soft/1a/water_bowl_blue.webp) 색으로 그린 엎은 그릇 + 쏟은 물. → bowl_flip.png
import math, os
from PIL import Image, ImageDraw
S = 2; W, H = 640 * S, 380 * S
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
OL = (74, 58, 66, 255); lw = 7 * S
def blob(cx, cy, rx, ry, seed):
    pts = []
    for i in range(48):
        t = 2 * math.pi * i / 48; k = 1 + 0.10 * math.sin(3 * t + seed) + 0.06 * math.sin(5 * t + seed * 2)
        pts.append((cx + rx * k * math.cos(t), cy + ry * k * math.sin(t)))
    return pts
P = blob(330 * S, 300 * S, 290 * S, 62 * S, 1.3)
d.polygon(P, fill=(179, 213, 240, 235)); d.line(P + [P[0]], fill=(99, 129, 182, 255), width=4 * S, joint='curve')
d.ellipse([(470 * S, 268 * S), (560 * S, 292 * S)], fill=(222, 240, 253, 255))
for (x, y, r) in [(585 * S, 255 * S, 10 * S), (610 * S, 285 * S, 7 * S), (70 * S, 262 * S, 8 * S)]:
    d.ellipse([(x - r, y - r * 0.6), (x + r, y + r * 0.6)], fill=(179, 213, 240, 255), outline=(99, 129, 182, 255), width=3 * S)
cx = 300 * S; by = 285 * S; ty = 165 * S; brx = 215 * S; bry = 58 * S; trx = 150 * S; tr_y = 42 * S
semi = lambda c, y0, rx, ry, flip: [(c - rx + 2 * rx * i / 60, y0 + ry * math.sqrt(max(0, 1 - (-1 + 2 * i / 60) ** 2))) for i in range(61)][::(-1 if flip else 1)]
bottom = semi(cx, by, brx, bry, False)
topfront = semi(cx, ty, trx, tr_y, True)
d.polygon([(cx - brx, by)] + bottom[1:] + [(cx + trx, ty)] + topfront[1:], fill=(120, 159, 212, 255))
d.polygon(bottom + [(x, y - 22 * S) for (x, y) in bottom[::-1]], fill=(99, 129, 182, 255))
d.line([(cx - 110 * S, ty + 40 * S), (cx - 150 * S, by - 10 * S)], fill=(179, 213, 240, 255), width=12 * S)
d.ellipse([(cx - trx, ty - tr_y), (cx + trx, ty + tr_y)], fill=(108, 145, 200, 255), outline=OL, width=lw)
d.ellipse([(cx - trx * 0.66, ty - tr_y * 0.66), (cx + trx * 0.66, ty + tr_y * 0.66)], fill=(90, 122, 176, 255), outline=(74, 58, 66, 160), width=3 * S)
d.ellipse([(cx - trx * 0.4, ty - tr_y * 0.55), (cx - trx * 0.05, ty - tr_y * 0.2)], fill=(150, 185, 225, 255))
d.line([(cx - brx, by), (cx - trx, ty)], fill=OL, width=lw); d.line([(cx + brx, by), (cx + trx, ty)], fill=OL, width=lw)
d.line(bottom, fill=OL, width=lw, joint='curve')
im = im.rotate(7, resample=Image.BICUBIC, expand=True)
im = im.resize((im.width // S, im.height // S), Image.LANCZOS); im = im.crop(im.getbbox())
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bowl_flip.png'))
