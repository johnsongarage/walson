# 도트 해상도 비교 시안 — _dev/dot-density-shots.js가 찍은 PNG를 화면용 webp로 바꾸고 PNG는 지움(2026-12-06)
# 쓰는 법(저장소 맨 위에서): python3 _dev/dot-density-pack.py
import glob, os
from PIL import Image

for p in sorted(glob.glob('sian-ref/dot-density/shots/*.png')):
    Image.open(p).convert('RGB').save(p[:-4] + '.webp', quality=92, method=6)
    os.remove(p)
    print('webp', os.path.basename(p))
