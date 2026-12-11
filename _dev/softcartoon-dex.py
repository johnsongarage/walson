# 도감용 기본 한 장(⑬) 자르기 — 12/09 가르시아 "미용한 견종·기본 자세만 있는 견종 … 추후 도감에 쓰이도록"
# 견종 기본 판 sian-ref/softcartoon/<견종>_base.webp 과 도감 전용 sian-ref/softcartoon/dex/<이름>.webp 을
# 초록 빼고 잘라 icons/soft/dex/<이름>.webp 한 장씩. 자르는 규칙(key·trim·unmark)은 softcartoon-cut.py와 같게.
#   python3 _dev/softcartoon-dex.py [이름 …]   (이름을 주면 그것만 — 다 하면 몇 분 걸림)
import os, glob, json
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, '_dev', 'softcartoon-cut.py'), encoding='utf-8').read()
exec(src.split('\ninfo = {}')[0].replace('ROOT =', '_ROOT ='))   # 함수만 빌려 옴
SD = os.path.join(ROOT, 'sian-ref', 'softcartoon')
# 같은 이름이 둘 다 있으면 견종 기본 판(_base)이 이긴다(12/11 시츄 — 도감 폴더의 예전 선 그림이 새 앉은 그림을 덮지 않게)
files = {os.path.basename(f)[:-5]: f for f in glob.glob(os.path.join(SD, 'dex', '*.webp'))}
files.update({os.path.basename(f)[:-len('_base.webp')]: f for f in glob.glob(os.path.join(SD, '*_base.webp'))})
files = {('dachs' if k == 'dachshund' else k): v for k, v in files.items()}
out = os.path.join(ROOT, 'icons', 'soft', 'dex'); os.makedirs(out, exist_ok=True)
info = {}
import sys
for name, f in sorted(files.items()):
    if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
    rgb = unmark(np.asarray(Image.open(f).convert('RGB')))
    im = trim(Image.fromarray(key(rgb), 'RGBA'))
    if max(im.size) > 800: im.thumbnail((800, 800), Image.LANCZOS)
    im.save(os.path.join(out, name + '.webp'), quality=90, method=6)
    info[name] = [im.width, im.height]
print(json.dumps(info))
