# icons/walk-home/fig2/*.png → 같은 이름 .webp (빛 번짐 알파 그대로), png는 지움
import glob, os
from PIL import Image
for p in sorted(glob.glob(os.path.join(os.path.dirname(__file__), '..', 'icons/walk-home/fig2/*.png'))):
    Image.open(p).save(p[:-4] + '.webp', 'WEBP', quality=82, method=6)
    os.remove(p)
