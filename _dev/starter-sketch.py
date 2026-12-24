# 처음 강아지 후보(12/24 비교 시안 starter-dog-sian.html) — 견종 그림에서 색을 빼고 선만 남긴 스케치 · 그림자. python3 _dev/starter-sketch.py
from PIL import Image, ImageFilter, ImageChops
import numpy as np
D = 'sian-ref/starter-dog/'
def sketch(im):
    a = np.asarray(im).astype(float); al = a[..., 3] / 255
    g = (a[..., :3] * al[..., None] + 255 * (1 - al[..., None])) @ [.3, .59, .11]
    bl = np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.GaussianBlur(max(im.size) / 60))).astype(float)
    line = np.maximum(np.clip((bl - g - 5) / 38, 0, 1), np.clip((70 - g) / 40, 0, 1) * al)   # 둘레보다 어두운 곳 · 눈과 코
    A = im.split()[3]; w = max(3, int(max(im.size) / 110) | 1)
    line = np.maximum(line, np.asarray(ImageChops.subtract(A, A.filter(ImageFilter.MinFilter(w)))).astype(float) / 255 * .95)
    line *= .82 + .18 * np.random.RandomState(3).rand(*g.shape)
    out = np.array([255, 253, 247.]) * (1 - line[..., None]) + np.array([74, 64, 58.]) * line[..., None]
    return Image.fromarray(np.dstack([out, a[..., 3]]).astype('uint8'), 'RGBA')
for n in ('golden', 'jindo', 'maltipoo'):
    im = Image.open('icons/soft/dex/%s.webp' % n).convert('RGBA'); im.thumbnail((400, 400), Image.LANCZOS)
    sketch(im).save(D + 'sketch-%s.webp' % n, quality=88)
    if n == 'golden':
        s = Image.new('RGBA', im.size, (92, 84, 98, 0)); s.putalpha(im.split()[3].point(lambda v: int(v * .8))); s.save(D + 'shadow.webp', quality=88)
sketch(Image.open('icons/first-star/ex_char.webp').convert('RGBA')).save(D + 'sketch-ex.webp', quality=88)   # 완성 순간 — 받은 그림의 스케치에 색이 칠해짐
