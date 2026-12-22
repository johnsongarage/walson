# 12/22 벽 소품 다섯(가르시아가 받은 정면 그림 — 프롬프트 soft-items-plan.html#fun5) → 앱 그림
#   sian-ref/softcartoon/fun5/<이름>.webp(2000점) → 바탕(흰색·네온은 검정)을 빼고
#   · icons/soft/fun5/<이름>.webp(오른쪽 벽용 — 오른쪽으로 2:1 내려감) · <이름>_L.webp(왼쪽 벽용). 뒤집지 않고 따로 밀어 글씨·그림이 바로 읽힘
#   · icons/soft/art/fun_<이름>.webp(크게 보기 카드용 정면 그림, 네온 빼고)
#   우리 개·이름·글씨는 앱이 얹음(azit.html FUN) — 거기 box가 이 스크립트가 찍는 자리(1932점 좌표)와 같아야 함
#   네온 글씨 "산책 갈 개?"는 여기서 관처럼 그려 넣음: python3 _dev/fun5-cut.py <Pretendard-Bold.otf 자리>
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'fun5'); OUT = os.path.join(ROOT, 'icons', 'soft', 'fun5'); ART = os.path.join(ROOT, 'icons', 'soft', 'art')
K = 2000 / 1932.0
PW = {'wanted': 36, 'award': 50, 'magazine': 35, 'throne': 40, 'neon_walk': 56}   # 방 점 폭
SQ = 0.894   # 벽을 따라 잰 길이가 화면 가로에선 2/√5로 줄어 보임(2:1 벽)

def cut_white(rgb):
    near = rgb.min(2) > 232
    lab, n = ndi.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = ndi.binary_dilation(np.isin(lab, list(edge)), iterations=3)      # 테두리 흰 번짐까지
    fg = ~bg
    lab, n = ndi.label(fg); sz = ndi.sum(fg, lab, range(1, n + 1))
    return np.clip(ndi.gaussian_filter((lab == 1 + int(np.argmax(sz))).astype(np.float32), 0.8), 0, 1)

def shear(pm, w, h, left):   # 알파 곱한 그림(크기 그대로 정면)을 w×h로 줄이고 2:1로 밈
    ims = [np.asarray(Image.fromarray(pm[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    a = np.stack(ims, -1); H = h + int(np.ceil(w * .5)) + 1; o = np.zeros((H, w, 4), np.float32)
    for x in range(w):
        d = .5 * ((w - x - .5) if left else (x + .5)); i = int(d); f = d - i
        o[i:i + h, x] += a[:, x] * (1 - f); o[i + 1:i + 1 + h, x] += a[:, x] * f
    return o
def unpm(p):
    a = p[..., 3:4]; c = p[..., :3] / np.maximum(a, 1e-3)
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8), 'RGBA')
def save(name, rgb, al, card):
    ys, xs = np.nonzero(al > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    pm = np.dstack([rgb * al[..., None], al]).astype(np.float32)[y0:y1, x0:x1]
    w = 480 if PW[name.replace('_off', '')] <= 40 else 560
    h = round((y1 - y0) / (x1 - x0) * w / SQ); pw = PW[name.replace('_off', '')]
    for suf, L in (('', False), ('_L', True)):
        im = unpm(shear(pm, w, h, L)); im.save(os.path.join(OUT, name + suf + '.webp'), 'WEBP', quality=90)
    print(name, 'box', [round(v / K) for v in (x0, y0, x1, y1)], im.size, 'PIC_WH', [pw, round(im.height * pw / im.width)])
    if card:
        k = 1000 / max(x1 - x0, y1 - y0); sz = (round((x1 - x0) * k), round((y1 - y0) * k))
        unpm(np.stack([np.asarray(Image.fromarray(pm[..., i]).resize(sz, Image.LANCZOS)) for i in range(4)], -1)).save(os.path.join(ART, 'fun_' + name + '.webp'), 'WEBP', quality=90)

for n in ('wanted', 'award', 'magazine', 'throne'):
    rgb = np.asarray(Image.open(os.path.join(SRC, n + '.webp')).convert('RGB')).astype(np.float32)
    save(n, rgb, cut_white(rgb), True)

# 네온 — 밝기를 투명도로, 그림 AI 별 표시는 지우고, 글씨를 같은 굵기 관처럼 얹음
rgb = np.asarray(Image.open(os.path.join(SRC, 'neon_walk.webp')).convert('RGB')).astype(np.float32).copy()
rgb[int(1750 * K):, int(1700 * K):] = 0
mx = rgb.max(2); al = np.clip((mx - 140) / 50, 0, 1)
col = np.clip(rgb * (255 / np.maximum(mx, 1))[..., None], 0, 255)
ft = ImageFont.truetype(sys.argv[1], 330); t = '산책 갈 개?'
m = Image.new('L', (2000, 2000), 0); g = ImageDraw.Draw(m)
g.text((966 * K, 968 * K), t, font=ft, fill=255, anchor='mm')
tb = m.getbbox(); want = 1080 * K; ft = ImageFont.truetype(sys.argv[1], int(330 * min(want / (tb[2] - tb[0]), 1.2)))
m = Image.new('L', (2000, 2000), 0); ImageDraw.Draw(m).text((966 * K, 968 * K), t, font=ft, fill=255, anchor='mm')
ta = np.asarray(m).astype(np.float32) / 255
d = ndi.distance_transform_edt(ta > .5); core = np.clip((d - 9) / 6, 0, .75)
TC = np.array([255, 84, 20], np.float32); tcol = TC + (np.array([255, 240, 205], np.float32) - TC) * core[..., None]   # 주황 테 + 밝은 속
al2 = np.maximum(al, ta); mixc = np.where((ta > .02)[..., None], tcol, col)
grey = mixc.mean(2, keepdims=True); on = np.clip(grey + (mixc - grey) * 2.1, 0, 255)
def glow(c):   # 관 둘레로 번진 빛
    s = 15; ga = ndi.gaussian_filter(al2, s); gc = np.stack([ndi.gaussian_filter(c[..., i] * al2, s) for i in range(3)], -1) / np.maximum(ga, 1e-3)[..., None]
    g = np.clip(ga * 1.1, 0, .75); g[g < .02] = 0
    a = al2 + g * (1 - al2); return (c * al2[..., None] + gc * (g * (1 - al2))[..., None]) / np.maximum(a, 1e-3)[..., None], a
c, a = glow(on); 
off = mixc * .30 + np.array([168, 158, 166], np.float32) * .70; off *= .55 + .45 * mixc.mean(2, keepdims=True) / 255
save('neon_walk', c, a, False)
# 끈 그림도 켠 그림과 같은 칸으로 — 번짐 자리에 안 보일 만큼 옅은 알파를 남겨 상자를 맞춤
ys, xs = np.nonzero(a > .02); aoff = al2.copy(); 
for y, x in ((ys.min(), xs[ys.argmin()]), (ys.max(), xs[ys.argmax()]), (ys[xs.argmin()], xs.min()), (ys[xs.argmax()], xs.max())): aoff[y, x] = max(aoff[y, x], .021)
save('neon_walk_off', off, aoff, False)
