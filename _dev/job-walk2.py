# 직업 판 걷기 둘째 장(o_walk2) — 걷기 컷(o_walk)의 아래 다리 띠만 좌우로 뒤집어 앞·뒷다리를 바꾼 그림
# (2026-12-05 가르시아 "걷기 모션 있는 견들 2개로 지그재그로 움직이는 걸 적용해 줘" — 앱은 걸을 때 o_walk ↔ o_walk2를 번갈아)
# 크기·자리는 o_walk와 같아 앱 JOB_CUTS 값도 o_walk와 같게 둔다.
#   python3 _dev/job-walk2.py [다리 띠 비율 0.2]   → icons/dot-dogs/job/<id>/o_walk2.png
import os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDS = ['pom_boss', 'maltipoo_boss', 'bordercollie_chef', 'dachs_chef', 'beagle_house', 'bichon_house', 'frenchie_rider']
BAND = float(sys.argv[1]) if len(sys.argv) > 1 else 0.2

for d in IDS:
    src = os.path.join(ROOT, 'icons/dot-dogs/job', d, 'o_walk.png')
    im = Image.open(src).convert('RGBA')
    w, h = im.size
    bot = im.getbbox()[3] - 1
    top = int(bot - (bot + 1) * BAND)
    band = im.crop((0, top, w, bot + 1))
    bb = band.getbbox()
    leg = band.crop(bb).transpose(Image.FLIP_LEFT_RIGHT)
    out = im.copy()
    out.paste(Image.new('RGBA', (bb[2] - bb[0], bb[3] - bb[1]), (0, 0, 0, 0)), (bb[0], top + bb[1]))
    out.paste(leg, (bb[0], top + bb[1]), leg)
    out.save(os.path.join(ROOT, 'icons/dot-dogs/job', d, 'o_walk2.png'), optimize=True)
    print(d, 'band', top, bot)
