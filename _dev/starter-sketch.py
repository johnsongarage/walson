# 처음 강아지 스케치(12/24 가르시아 "처음엔 덜갖춰진 아바타를준다는 의미였어" → "스케치로 앱에 넣어" · "견종에 맞는 스케치가 들어가지?")
#   견종 카툰 그림에서 색을 빼고 선만 남김 → icons/soft/dex/sketch_<견종>.webp(앉은) · icons/soft/sketch_<견종>/pose9 · walk6(동작)
#   견종 그림을 새로 자르면 다시 돌린다: python3 _dev/starter-sketch.py [견종 …]
import glob, os, sys
from multiprocessing import Pool
from PIL import Image, ImageFilter, ImageChops
import numpy as np
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BREEDS = 'pom poodle maltese chihuahua dachs jindo shiba spitz cocker chihuahua_long bichon golden schnauzer frenchie sheltie bedlington maltipoo greyhound bordercollie beagle corgi yorkie shihtzu minpin husky'.split()
def sketch(im):
    a = np.asarray(im).astype(float); al = a[..., 3] / 255
    g = (a[..., :3] * al[..., None] + 255 * (1 - al[..., None])) @ [.3, .59, .11]
    bl = np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.GaussianBlur(max(im.size) / 60))).astype(float)
    line = np.maximum(np.clip((bl - g - 5) / 38, 0, 1), np.clip((60 - g) / 34, 0, 1) * al)   # 둘레보다 어두운 곳 · 눈과 코(어두운 털은 회색으로 안 채워지게 아주 어두운 곳만)
    A = im.split()[3]; w = max(3, int(max(im.size) / 110) | 1)
    line = np.maximum(line, np.asarray(ImageChops.subtract(A, A.filter(ImageFilter.MinFilter(w)))).astype(float) / 255 * .95)
    out = np.array([255, 253, 247.]) * (1 - line[..., None]) + np.array([74, 64, 58.]) * line[..., None]
    return Image.fromarray(np.dstack([out, a[..., 3]]).astype('uint8'), 'RGBA')
def job(p):
    src, dst = p; os.makedirs(os.path.dirname(dst), exist_ok=True)
    sketch(Image.open(src).convert('RGBA')).save(dst, quality=78, method=5)
if __name__ == '__main__':
    J = []
    for b in sys.argv[1:] or BREEDS:
        J.append(('icons/soft/dex/%s.webp' % b, 'icons/soft/dex/sketch_%s.webp' % b))
        for d in ('pose9', 'walk6'):
            J += [(f, 'icons/soft/sketch_%s/%s/%s' % (b, d, os.path.basename(f))) for f in sorted(glob.glob('icons/soft/%s/%s/*.webp' % (b, d)))]
        J += [(f, 'icons/soft/copter/tail/sketch_' + os.path.basename(f)) for f in ['icons/soft/copter/tail/%s_%s.webp' % (b, n) for n in 'wag crouch fly1 fly2 flail land tail'.split()] if os.path.exists(f)]   # 꼬리콥터(12/28 — 멍카페 피버)
    with Pool(4) as p: p.map(job, J, 8)
    print(len(J), '장')
