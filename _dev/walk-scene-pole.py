# 왈왈마을 시안 전봇대 배경(12/18 가르시아 "가로등이냐 전봇대냐" → 전봇대, 프롬프트 hq walson/WALK_SCENE_LAYERS.md 'E.')
#   python3 _dev/walk-scene-pole.py   (pip: pillow numpy scipy)
# 받은 그림 sian-ref/walk-scene-props/pole_master_day.webp = 낮 마스터에서 가로등만 전봇대로 바꾼 판.
# 바뀐 곳(전봇대·예전 가로등 자리)만 떼어 낮·저녁·밤 바탕에 붙임 — 저녁·밤 색은 '그 시간 ÷ 낮' 비율을 흐려 곱함.
# → icons/walk-scene/pole/bg_<day|dusk|night>.webp (산책 탭 풍경은 그대로, 시안만 씀)
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
new = np.asarray(Image.open(os.path.join(ROOT, 'sian-ref/walk-scene-props/pole_master_day.webp')).convert('RGB')).astype(np.float32)
def bg(s): return np.asarray(Image.open(os.path.join(ROOT, 'icons/walk-scene/bg_%s.webp' % s)).convert('RGB')).astype(np.float32)
day = bg('day')
d = np.abs(new - day).sum(2) > 60
box = np.zeros_like(d); box[930:1440, 850:] = True
m = ndi.binary_closing(d & box, iterations=6)
m = ndi.binary_fill_holes(m)
m = ndi.binary_dilation(m, iterations=10)
a = np.clip(ndi.gaussian_filter(m.astype(np.float32), 4), 0, 1)[..., None]
out = os.path.join(ROOT, 'icons/walk-scene/pole')
os.makedirs(out, exist_ok=True)
for s in ('day', 'dusk', 'night'):
    b = bg(s)
    if s == 'day': src = new
    else:
        ratio = ndi.gaussian_filter(b, (30, 30, 0)) / np.maximum(ndi.gaussian_filter(day, (30, 30, 0)), 1)
        src = np.clip(new * ratio, 0, 255)
    o = b * (1 - a) + src * a
    Image.fromarray(o.astype(np.uint8)).save(os.path.join(out, 'bg_%s.webp' % s), quality=90)
    print(s)
