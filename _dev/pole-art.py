# 전봇대 소품(12/13 가르시아 "에셋으로 전봇대 추가해줘. 뜬금없는 재미야") — 그림 AI 없이 코드로 그린 소프트 카툰
#   python3 _dev/pole-art.py
# 결과: icons/soft/new/pole.webp(원본) · pole_pic.png(점 그림 칸 — 자리·누르기·크기 기준)
#       icons/azit-hd/pole.webp · icons/azit-room/pole.png(예전 길이 같은 이름을 찾을 때)
# 그림: 콘크리트 기둥 · 발판 볼트 · 2:1 각도 완금(가로대)과 애자 넷 · 변압기 · '강아지 찾아요' 전단(글씨 대신 줄) · 완금 끝 참새 · 발밑 풀
import os, math
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 2                       # 두 배로 그려 줄여 곱게
W, H = 640, 1840            # 원본 크기(가로등 499×1609와 같은 축척 — 점 하나 약 14.6픽셀)
PIC_W = 44                  # 점 그림 칸 너비 → 키 약 126점(앉은 강아지 44점의 약 2.9배)
LINE = (74, 48, 40, 255)    # 진갈색 테(소프트 카툰 소품과 같은 색)
LW = 9

im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
g = ImageDraw.Draw(im)
def P(pts): return [(x * S, y * S) for x, y in pts]
def poly(pts, fill, line=True, w=LW): g.polygon(P(pts), fill=fill, outline=LINE if line else None, width=(w * S) if line else 0)
def ell(cx, cy, rx, ry, fill, line=True, w=LW): g.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=fill, outline=LINE if line else None, width=(w * S) if line else 0)
def ln(pts, w=LW, fill=LINE): g.line(P(pts), fill=fill, width=w * S, joint='curve')
def arc_pts(cx, cy, rx, ry, a0, a1, n=24): return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]

CX = 300
GROUND = 1772
TOP = 250
RB, RT = 44, 33             # 기둥 아래·위 반지름(살짝 가늘어짐)
CON, CON_D, CON_L = (205, 199, 188, 255), (171, 164, 152, 255), (229, 224, 214, 255)

# 발밑 풀(기둥 뒤쪽 먼저)
GR, GR_D = (138, 184, 112, 255), (104, 152, 86, 255)
for dx, h, s in ((-96, 50, -1), (-80, 74, 1), (-62, 44, 1), (74, 64, 1), (92, 46, -1), (106, 30, 1)):
    x0 = CX + dx
    poly([(x0 - 13, GROUND + 14), (x0 + s * 8, GROUND + 14 - h), (x0 + 13, GROUND + 14)], GR if h > 45 else GR_D, w=6)

# 받침 콘크리트(아래 타원 → 몸 → 위 타원)
BR = RB + 24
ell(CX, GROUND, BR, BR / 2, CON_D)
g.rectangle([(CX - BR) * S, (GROUND - 34) * S, (CX + BR) * S, GROUND * S], fill=CON_D)
ln([(CX - BR, GROUND - 34), (CX - BR, GROUND)]); ln([(CX + BR, GROUND - 34), (CX + BR, GROUND)])
ell(CX, GROUND - 34, BR, BR / 2, CON)

# 기둥 몸
bot = GROUND - 44
body = [(CX - RT, TOP), (CX + RT, TOP), (CX + RB, bot)] + arc_pts(CX, bot, RB, RB / 2, 0, 180) + [(CX - RB, bot)]
poly(body, CON, line=False)
shade = [(CX + RT * 0.35, TOP), (CX + RT, TOP), (CX + RB, bot)] + arc_pts(CX, bot, RB, RB / 2, 0, 70, 10) + [(CX + RB * 0.35, bot + RB * 0.45)]
poly(shade, CON_D, line=False)
hl = [(CX - RT * 0.62, TOP + 30), (CX - RT * 0.38, TOP + 30), (CX - RB * 0.38, bot - 40), (CX - RB * 0.62, bot - 40)]
poly(hl, CON_L, line=False)
ln([(CX - RT, TOP), (CX - RB, bot)]); ln([(CX + RT, TOP), (CX + RB, bot)])
ln(arc_pts(CX, bot, RB, RB / 2, 0, 180))
# 콘크리트 이음 줄(옅게)
for yy in (980, 1420):
    t = (yy - TOP) / (bot - TOP); r = RT + (RB - RT) * t
    ln(arc_pts(CX, yy, r, r / 2, 15, 165, 16), w=4, fill=(150, 142, 130, 255))
ell(CX, TOP, RT, RT / 2, CON_L)     # 꼭대기
ell(CX, TOP - 6, RT * 0.55, RT * 0.27, CON_D, w=6)

# 발판 볼트(양옆 번갈아)
BOLT, BOLT_D = (120, 118, 116, 255), (90, 88, 86, 255)
for k, yy in enumerate(range(1330, 560, -112)):
    t = (yy - TOP) / (bot - TOP); r = RT + (RB - RT) * t
    if k % 2 == 0: x0, x1 = CX - r - 34, CX - r + 6
    else: x0, x1 = CX + r - 6, CX + r + 34
    g.rounded_rectangle([x0 * S, (yy - 7) * S, x1 * S, (yy + 7) * S], radius=6 * S, fill=BOLT, outline=LINE, width=6 * S)
    tip = x0 if k % 2 == 0 else x1
    ell(tip, yy, 7, 11, BOLT_D, w=5)

# '강아지 찾아요' 전단(글씨 대신 줄 — 그림 속 가짜 글자를 넣지 않는다)
PAPER = (252, 247, 232, 255)
fy, fh, fw = 1060, 190, 150
fl = [(CX - fw / 2 - 4, fy), (CX + fw / 2 + 6, fy + 8), (CX + fw / 2 + 2, fy + fh + 8), (CX - fw / 2 - 8, fy + fh)]
poly(fl, PAPER, w=7)
ell(CX, fy + 64, 24, 20, (214, 160, 120, 255), w=5)                       # 강아지 얼굴
ell(CX - 20, fy + 50, 9, 14, (170, 116, 82, 255), w=4); ell(CX + 20, fy + 52, 9, 14, (170, 116, 82, 255), w=4)
ell(CX - 8, fy + 62, 3, 3, LINE, line=False); ell(CX + 8, fy + 63, 3, 3, LINE, line=False); ell(CX, fy + 72, 4, 3, LINE, line=False)
for k, yy in enumerate((fy + 112, fy + 134, fy + 156)):
    ln([(CX - fw / 2 + 18, yy + k), (CX + fw / 2 - 16 - (30 if k == 2 else 0), yy + k + 3)], w=5, fill=(176, 160, 140, 255))
for tx, ty, a in ((CX - fw / 2 + 2, fy + 2, -20), (CX + fw / 2 + 2, fy + 10, 20)):   # 테이프
    dx, dy = 22 * math.cos(math.radians(a)), 22 * math.sin(math.radians(a))
    poly([(tx - dx, ty - dy - 8), (tx + dx, ty + dy - 8), (tx + dx, ty + dy + 8), (tx - dx, ty - dy + 8)], (246, 214, 120, 200), line=False)

# 변압기(기둥 오른쪽 앞, 받침쇠로 매달림)
TX, TY, TR, TH = CX + 98, 560, 52, 150
TM, TM_D, TM_L = (156, 168, 176, 255), (122, 134, 142, 255), (186, 197, 204, 255)
ln([(CX + RT, TY + 30), (TX - TR + 6, TY + 30)], w=14); ln([(CX + RT, TY + TH - 30), (TX - TR + 6, TY + TH - 30)], w=14)
ell(TX, TY + TH, TR, TR / 2, TM_D)
g.rectangle([(TX - TR) * S, TY * S, (TX + TR) * S, (TY + TH) * S], fill=TM)
g.rectangle([(TX + TR * 0.35) * S, TY * S, (TX + TR) * S, (TY + TH) * S], fill=TM_D)
g.rectangle([(TX - TR * 0.62) * S, (TY + 14) * S, (TX - TR * 0.4) * S, (TY + TH - 14) * S], fill=TM_L)
ln([(TX - TR, TY), (TX - TR, TY + TH)]); ln([(TX + TR, TY), (TX + TR, TY + TH)])
ln(arc_pts(TX, TY + TH, TR, TR / 2, 0, 180))
for yy in (TY + 50, TY + 100): ln(arc_pts(TX, yy, TR, TR / 2, 10, 170, 14), w=4, fill=(110, 120, 128, 255))
ell(TX, TY, TR, TR / 2, TM_L)
BUSH = [(TX - 22, TY - 4), (TX + 20, TY - 2)]
for bx, by in BUSH:
    g.rounded_rectangle([(bx - 8) * S, (by - 30) * S, (bx + 8) * S, by * S], radius=6 * S, fill=(230, 236, 230, 255), outline=LINE, width=5 * S)

# 완금(가로대) — 2:1 각도(오른쪽 위로), 기둥 앞
BY = 400
half = 236
A = (CX - half, BY + half / 2); B = (CX + half, BY - half / 2)
T = 34; dep = (-30, -15)
ST, ST_D, ST_L = (128, 134, 140, 255), (100, 106, 112, 255), (164, 170, 176, 255)
ln([(CX - RT + 6, BY + 70), (CX - 120, BY + 60 + 4)], w=12)                  # 받침대
ln([(CX + RT - 6, BY + 70), (CX + 110, BY - 55 + 30)], w=12)
poly([A, B, (B[0] + dep[0], B[1] + dep[1]), (A[0] + dep[0], A[1] + dep[1])], ST_L, w=7)
poly([A, B, (B[0], B[1] + T), (A[0], A[1] + T)], ST, w=7)
poly([(B[0] - 70, B[1] + 35), B, (B[0], B[1] + T), (B[0] - 70, B[1] + 35 + T)], ST_D, line=False)
ln([A, B, (B[0], B[1] + T), (A[0], A[1] + T), A], w=7)

# 애자 넷(완금 위)
def on_bar(t): return (A[0] + (B[0] - A[0]) * t + dep[0] / 2, A[1] + (B[1] - A[1]) * t + dep[1] / 2)
INS, INS_D = (232, 240, 232, 255), (190, 206, 196, 255)
ins_tops = []
for t in (0.1, 0.32, 0.68, 0.9):
    x, y = on_bar(t)
    g.rectangle([(x - 5) * S, (y - 22) * S, (x + 5) * S, y * S], fill=(110, 110, 110, 255))
    for k in range(2):
        cy = y - 26 - k * 20
        ell(x, cy, 21 - k * 3, 9, INS_D if k == 0 else INS, w=5)
    ell(x, y - 26 - 2 * 20 + 4, 9, 8, INS, w=5)
    ins_tops.append((x, y - 26 - 2 * 20 + 4))

# 전선 — 바깥 애자 둘에서 변압기 단자로 늘어짐(허공에서 끊기지 않게)
def sag(p0, p1, d, n=30):
    pts = []
    for k in range(n + 1):
        t = k / n
        pts.append((p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t + d * 4 * t * (1 - t)))
    return pts
ln(sag(ins_tops[2], (BUSH[0][0], BUSH[0][1] - 30), 40), w=5)
ln(sag(ins_tops[3], (BUSH[1][0], BUSH[1][1] - 30), 30), w=5)
ln(sag(ins_tops[0], ins_tops[1], 26), w=5)

# 참새(완금 왼쪽 끝)
bx, by = on_bar(0.0)
bx += 26; by -= 6
BODY, BELLY = (184, 132, 88, 255), (244, 226, 196, 255)
poly([(bx + 26, by - 30), (bx + 54, by - 44), (bx + 46, by - 22)], (150, 104, 70, 255), w=5)      # 꼬리
ell(bx, by - 34, 34, 28, BODY, w=6)
ell(bx - 6, by - 26, 20, 16, BELLY, line=False)
ell(bx - 18, by - 58, 22, 20, BODY, w=6)                                                       # 머리
ell(bx - 24, by - 61, 4, 4, LINE, line=False)
poly([(bx - 38, by - 58), (bx - 52, by - 54), (bx - 38, by - 50)], (240, 170, 70, 255), w=4)   # 부리
ell(bx - 12, by - 64, 6, 4, (205, 158, 112, 255), line=False)
ln([(bx - 4, by - 8), (bx - 6, by + 2)], w=4); ln([(bx + 8, by - 8), (bx + 8, by + 2)], w=4)

out = im.resize((W, H), Image.LANCZOS)
box = out.getbbox(); out = out.crop((box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4))
NEW = os.path.join(ROOT, 'icons', 'soft', 'new')
out.save(os.path.join(NEW, 'pole.webp'), quality=90, method=6)
pic = out.resize((PIC_W, round(out.height * PIC_W / out.width)), Image.LANCZOS)
pic.save(os.path.join(NEW, 'pole_pic.png'))
pic.save(os.path.join(ROOT, 'icons', 'azit-room', 'pole.png'))
out.save(os.path.join(ROOT, 'icons', 'azit-hd', 'pole.webp'), quality=90, method=6)
print('pole', out.size, pic.size)
