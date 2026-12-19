# 견주 다리 걷기 영상 → 선 세상 다리 컷(12/19 가르시아가 준 청바지 걷기 영상)
# python3 _dev/owner-legs-cut.py sian-ref/owner-legs/jeans.mp4 jeans [첫 프레임=24] [프레임 수=25]
# 영상: 왼쪽으로 제자리 걷기 · 크림 바탕. 한 걸음 주기를 잘라 바탕을 빼고 윤곽 + 진한 선만 짙은 갈색으로,
# 다리 안은 오트밀로 채워(뒤를 가림) 위쪽은 옅어지게 → icons/line/owner/<이름>/0..N-1.webp + meta.json
import sys, os, json, subprocess, tempfile, glob
import numpy as np
from PIL import Image, ImageFilter
src, name = sys.argv[1], sys.argv[2]
first = int(sys.argv[3]) if len(sys.argv) > 3 else 24
n = int(sys.argv[4]) if len(sys.argv) > 4 else 25
out = os.path.join('icons/line/owner', name); os.makedirs(out, exist_ok=True)
tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', "select='between(n\\,%d\\,%d)'" % (first, first + n - 1), '-vsync', '0', tmp + '/h_%03d.png'], check=True)
fs = sorted(glob.glob(tmp + '/h_*.png'))[:n]
BG = np.array([235, 230, 213]); OAT = (239, 230, 212); INK = (58, 42, 28)
frames, boxes = [], []
for f in fs:
    a = np.asarray(Image.open(f).convert('RGB')).astype(int)
    m = np.abs(a - BG).sum(2) > 45
    m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))) > 127
    ys, xs = np.where(m); boxes.append((xs.min(), xs.max(), ys.max()))
    frames.append((a, m))
X0 = max(0, min(b[0] for b in boxes) - 12); X1 = max(b[1] for b in boxes) + 12; Y1 = max(b[2] for b in boxes) + 6
# 엉덩이 가운데 = 맨 위 줄 다리 폭 가운데의 평균, 땅 = 신발 바닥(가장 아래 진한 줄)
hips, grounds = [], []
for a, m in frames:
    top = np.where(m[2:12].any(0))[0]; hips.append((top.min() + top.max()) / 2)
    dk = np.where((a.mean(2) < 70) & m)[0]; grounds.append(dk.max())
hip = float(np.mean(hips)) - X0; ground = float(np.median(grounds))
# 디딘 발이 한 프레임에 미는 거리(원본 픽셀) — 앱이 걸은 거리로 컷을 골라 발이 미끄러지지 않게
def sole_left(a):
    dk = (a.mean(2) < 70); yb = int(ground)
    row = np.where(dk[yb - 6:yb + 1].any(0))[0]; return row
st = []
for i in range(n - 1):
    r0, r1 = sole_left(frames[i][0]), sole_left(frames[i + 1][0])
    if len(r0) and len(r1): st.append(r1.max() - r0.max())
step = float(np.median([s for s in st if 5 < s < 40] or [18]))
H = Y1; FADE = int(H * .34)
for k, (a, m) in enumerate(frames):
    a = a[:H, X0:X1]; m = m[:H, X0:X1]
    lum = a.mean(2)
    e = np.zeros_like(m)
    for dy, dx in [(0, 3), (0, -3), (3, 0), (-3, 0)]: e |= m & ~np.roll(np.roll(m, dy, 0), dx, 1)
    e[:4] = False; e[-4:] = False; e[:, :4] = False; e[:, -4:] = False   # np.roll이 반대쪽 끝과 맞붙어 생기는 가짜 테두리 지움
    line = e | (m & (lum < 70))
    o = np.zeros(m.shape + (4,), dtype='uint8')
    o[m] = OAT + (255,); o[line] = INK + (255,)
    fade = np.clip(np.arange(H) / FADE, 0, 1); fade = (fade * fade * (3 - 2 * fade))[:, None]   # 위로 부드럽게 옅어짐
    o[..., 3] = (o[..., 3] * fade).astype('uint8')
    im = Image.fromarray(o, 'RGBA'); sc = 360 / H
    im.resize((round(im.width * sc), 360), Image.LANCZOS).save(os.path.join(out, '%d.webp' % k), quality=80)
# 멈춰 선 컷 — 발 높이에서 두 다리 폭이 가장 좁은 컷의 다음 컷(두 발이 다 땅에 닿음)
wid = [np.where(m[int(ground * .7):].any(0))[0] for a, m in frames]
stand = (int(np.argmin([x.max() - x.min() for x in wid])) + 1) % n
meta = {'stand': stand, 'n': n, 'h': 360, 'w': round((X1 - X0) * 360 / H), 'hip': round(hip * 360 / H, 1), 'ground': round(ground * 360 / H, 1), 'step': round(step * 360 / H, 2)}
json.dump(meta, open(os.path.join(out, 'meta.json'), 'w')); print(meta)
