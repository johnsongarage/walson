# 관절 인형 시안용 — 견종 도트(앞을 보고 앉은 그림)를 머리·몸통·오른 앞다리로 자르고 얼굴 둘(감은 눈·놀란 눈)을 만든다
# (2026-12-02 가르시아 "새로 찍는 것보다 앱에서 기존 그림으로 · 관절 꺾기 좋게" → "해 봐" — 시안 rig-sian.html)
# 쓰기: python3 _dev/rig-cut.py  → sian-ref/rig/shiba_*.png  (자리 숫자는 시바 도트 522×800 기준, 손으로 잰 것)
from PIL import Image, ImageDraw
import numpy as np

SRC = 'icons/dot-dogs/shiba.webp'
OUT = 'sian-ref/rig/shiba_'
im = Image.open(SRC).convert('RGBA')
W, H = im.size
a = np.array(im)

def poly_mask(pts):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.array(m) > 0

# 머리: 목 선(y 335) 위 — 몸통과 35점 겹치게(고개를 돌려도 틈이 안 보이게)
HEAD_CUT, BODY_TOP = 335, 300
head = a.copy(); head[HEAD_CUT:, :, 3] = 0
# 오른 앞다리(보는 사람 기준 오른쪽) 아랫마디 — 몸통엔 그대로 두고 복사만(책상 앞판이 몸 아래를 가려서 원래 다리는 안 보임)
LEG = [(436, 452), (500, 440), (503, 775), (428, 775), (424, 700), (430, 520)]
lm = poly_mask(LEG) & (a[:, :, 3] > 0)
leg = a.copy(); leg[~lm] = 0
body = a.copy(); body[:BODY_TOP, :, 3] = 0
bi = Image.fromarray(body)
bi.save(OUT + 'body.png')
Image.fromarray(head).save(OUT + 'head.png')
Image.fromarray(leg).save(OUT + 'leg.png')

# 얼굴 둘: 눈 자리를 눈 아래 털빛으로 지우고 새 눈
EYES = [(310, 161), (396, 161)]
def face(kind):
    h = Image.fromarray(head.copy()); d = ImageDraw.Draw(h); px = h.load()
    for cx, cy in EYES:
        c = px[cx, cy + 22]
        d.rectangle([cx - 20, cy - 14, cx + 20, cy + 14], fill=c)
        if kind == 'closed':   # 행복하게 감은 눈 ∩
            d.arc([cx - 16, cy - 8, cx + 16, cy + 16], 200, 340, fill=(58, 30, 20, 255), width=7)
        else:                  # 놀란 눈 — 흰자 + 작은 눈동자
            d.ellipse([cx - 16, cy - 15, cx + 16, cy + 15], fill=(255, 250, 240, 255), outline=(58, 30, 20, 255), width=5)
            d.rectangle([cx - 4, cy - 4, cx + 4, cy + 4], fill=(30, 18, 12, 255))
    h.save(OUT + 'head_' + kind + '.png')
face('closed'); face('wide')
print('ok', W, H)
