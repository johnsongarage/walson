# 12/30 귀엽게 다시 그린 소품 · 모던/시크 소품(가르시아가 받은 그림 — 프롬프트 soft-items-plan.html#cute · #chic)
#   원본 sian-ref/softcartoon/cute · chic (2000점, 흰 바탕) → icons/soft/cute · chic /<이름>.webp
#   python3 _dev/cute-items.py [이름 …]
# · 켠/끈 짝은 같은 칸(켜고 끌 때 안 들썩이게) · 켠 빛 번짐은 흰색을 빼서 투명하게
# · 정면 그림(액자·상장·초상화·천)은 벽 기울기 2:1로 밈. 액자 속 자홍 칸엔 그림을 끼움
# 끝에 방 점 크기(azit.html PIC_WH)를 찍음
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon'); OUT = os.path.join(ROOT, 'icons', 'soft')
K = 2000 / 1932.0; SQ = .894   # 좌표는 1932점 기준 · SQ = 벽을 따라 잰 길이가 화면 가로에서 줄어 보이는 비
ONLY = sys.argv[1:]; WH = {}

def load(n): return np.asarray(Image.open(os.path.join(SRC, n + '.webp')).convert('RGB')).astype(np.float32)
def part(rgb, bx):   # 한 장에 여러 그림 — 그 칸만 남기고 흰색
    r = np.full_like(rgb, 254); x0, y0, x1, y1 = [round(v * K) for v in bx]; r[y0:y1, x0:x1] = rgb[y0:y1, x0:x1]; return r
def edge_of(near):
    lab, n = ndi.label(near)
    e = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(e))
def solid(rgb, holes=False, glow=False):
    mn, mx = rgb.min(2), rgb.max(2)
    if glow: near = (rgb[..., 0] > 240) & (rgb[..., 1] > 222) & (mn > 120)   # 노란 빛 번짐까지 바탕으로(윤곽선이 막아 줌)
    else: near = (mn > 238) & (mx - mn < 14)
    bg = edge_of(near)
    if holes:   # 파이프·끈 사이에 갇힌 흰 칸
        lab, n = ndi.label((mn > 249) & (mx - mn < 6)); sz = ndi.sum(np.ones_like(mn), lab, range(1, n + 1))
        bg |= ndi.binary_dilation(np.isin(lab, 1 + np.nonzero(sz > 900)[0]), iterations=2) & (mn > 225)
    if holes == 2:   # 작은 틈(옷걸이 안쪽 · 받침다리 사이)과 바탕에 남은 흰 티끌까지
        lab, n = ndi.label(near & (mx - mn < 9)); ix = range(1, n + 1); sz = ndi.sum(np.ones_like(mn), lab, ix); av = ndi.mean(mn, lab, ix)
        bg |= np.isin(lab, 1 + np.nonzero((sz > 120) & (av > 247))[0]); bg |= ndi.binary_dilation(bg, iterations=5) & (mn > 228) & (mx - mn < 12)
    fg = ndi.binary_erosion(~bg, iterations=2); fg = ndi.binary_opening(fg, iterations=1)
    lab, n = ndi.label(fg); sz = ndi.sum(fg, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sz > max(3000, .02 * sz.max()))[0])
def rgba(rgb, m):
    a = np.clip(ndi.gaussian_filter(m.astype(np.float32), .9), 0, 1)
    core = ndi.binary_erosion(m, iterations=2)
    idx = ndi.distance_transform_edt(~core, return_distances=False, return_indices=True)
    return np.dstack([np.where(core[..., None], rgb, rgb[idx[0], idx[1]]), a * 255])
def bbox(m, g=2):
    ys, xs = np.nonzero(m); return max(0, xs.min() - g), max(0, ys.min() - g), xs.max() + g + 1, ys.max() + g + 1
def resize(a, w, h):
    p = a.astype(np.float32).copy(); p[..., :3] *= p[..., 3:4] / 255
    o = np.stack([np.asarray(Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)], -1)
    o[..., :3] = o[..., :3] / np.maximum(o[..., 3:4] / 255, 1e-3); return np.clip(o, 0, 255)
def save(path, a, pw, big=760):
    h, w = a.shape[:2]; k = min(1, big / max(w, h)); im = Image.fromarray(resize(a, round(w * k), round(h * k)).astype(np.uint8), 'RGBA')
    p = os.path.join(OUT, path + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, 'WEBP', quality=90)
    WH[path.split('/')[1]] = [pw, round(h * pw / w)]
def want(n): return not ONLY or n in ONLY
def floor(src, path, pw, bx=None, **kw):
    if not want(path.split('/')[1]): return
    r = load(src); r = part(r, bx) if bx else r; m = solid(r, **kw); b = bbox(m); save(path, rgba(r, m)[b[1]:b[3], b[0]:b[2]], pw)
GLOW = np.array([255, 220, 130.])
def add_glow(src, c, m, reach):   # 흰 바탕 위 옅은 노랑 → 투명한 노랑
    al = np.clip((254 - src[..., 2]) / (254 - GLOW[2]), 0, 1); al = ndi.gaussian_filter(np.where(m, 0, al), 3)
    al = np.where(al < .03, 0, al) * np.clip(1 - ndi.distance_transform_edt(~m) / reach, 0, 1)
    k = c[..., 3:4] / 255; al = al[..., None]; A = k + al * (1 - k)
    return np.dstack([(c[..., :3] * k + GLOW * al * (1 - k)) / np.maximum(A, 1e-3), A * 255])
def pair(src, path, pw, bx, dx, g=70):   # bx = 끈 그림 칸 · dx = 켠 그림까지 거리(끈 그림의 틀을 그대로 옮겨 씀)
    if not want(path.split('/')[1]): return
    s = load(src); m = solid(part(s, bx)); b = bbox(m, round(g * K)); b = (*b[:3], bbox(m)[3]); on = np.roll(s, -round(dx * K), 1)
    f = lambda a: a[b[1]:b[3], b[0]:b[2]]
    save(path, f(rgba(s, m)), pw); save(path + '_on', f(add_glow(on, rgba(on, m), m, g * K)), pw)
def shear(a, left):   # 정면 → 벽(왼쪽 벽 = 오른쪽 끝이 높게)
    h, w = a.shape[:2]; p = a.astype(np.float32).copy(); p[..., :3] *= p[..., 3:4] / 255; o = np.zeros((h + w // 2 + 2, w, 4), np.float32)
    for x in range(w):
        d = .5 * ((w - x - .5) if left else (x + .5)); i = int(d); f = d - i
        o[i:i + h, x] += p[:, x] * (1 - f); o[i + 1:i + 1 + h, x] += p[:, x] * f
    o[..., :3] /= np.maximum(o[..., 3:4] / 255, 1e-3); return o
def wall(src, path, pw, bx=None, sides=('', '_L'), card=None, fill=None, **kw):
    n = path.split('/')[1]
    if not want(n): return
    r = load(src); r = part(r, bx) if bx else r; m = solid(r, **kw); b = bbox(m)
    if fill:
        mg = (r[..., 0] > 200) & (r[..., 1] < 120) & (r[..., 2] > 200); wb = bbox(mg, 3); w, h = wb[2] - wb[0], wb[3] - wb[1]; r = r.copy(); r[wb[1]:wb[3], wb[0]:wb[2]] = fill(w, h)
    a = rgba(r, m)[b[1]:b[3], b[0]:b[2]]; print(n, 'box', [round(v / K) for v in b])
    h, w = a.shape[:2]; k = 480 / w; a2 = resize(a, 480, round(h * k / SQ))
    for s in sides: save(path + s, shear(a2, s == '_L' or sides == ('',)), pw)
    if card:
        k = 1000 / max(w, h); Image.fromarray(resize(a, round(w * k), round(h * k)).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'art', card + '.webp'), 'WEBP', quality=90)
def cover(im, ax=.5, ay=.5):
    def f(w, h):
        s = max(w / im.width, h / im.height); r = im.resize((max(w, round(im.width * s)), max(h, round(im.height * s))), Image.LANCZOS)
        x, y = round((r.width - w) * ax), round((r.height - h) * ay); return np.asarray(r.crop((x, y, x + w, y + h)).convert('RGB')).astype(np.float32)
    return f
def puppy(w, h):
    bg = Image.new('RGB', (w, h), (186, 214, 200)); d = Image.open(os.path.join(OUT, 'dex', 'poodle.webp')).convert('RGBA'); s = min(w * .9 / d.width, h * .8 / d.height)
    d = d.resize((round(d.width * s), round(d.height * s)), Image.LANCZOS); bg.paste(d, ((w - d.width) // 2, h - d.height), d); return np.asarray(bg).astype(np.float32)

floor('cute/sofa', 'cute/sofa_bed', 76)
floor('cute/cushions', 'cute/cushion_pink', 48, (990, 600, 1900, 1330))
def butter(a):   # 분홍 꽃 방석 → 버터 노랑(가르시아 "조개는 좀 너무 간 게 아닌가" — 조개 방석은 안 쓰고 같은 꽃 방석 색만 바꿈). 가운데 크림은 그대로
    c = a[..., :3] / 255; mx, mn = c.max(2), c.min(2); pink = np.clip((c[..., 0] - c[..., 1] - .05) / .06, 0, 1)[..., None]
    v = c.mean(2, keepdims=True); y = np.clip(v * np.array([1.17, 1.03, .72]) + np.array([.03, .015, 0]), 0, 1)
    a = a.copy(); a[..., :3] = (c * (1 - pink) + y * pink) * 255; return a
if want('cushion_yellow'):
    r = part(load('cute/cushions'), (990, 600, 1900, 1330)); m = solid(r); b = bbox(m); save('cute/cushion_yellow', butter(rgba(r, m)[b[1]:b[3], b[0]:b[2]]), 48)
floor('cute/signs', 'cute/sign_snack', 42, (150, 500, 950, 1500))
floor('cute/signs', 'cute/board_refuse', 42, (980, 560, 1800, 1560))
floor('cute/parasol', 'cute/parasol_set', 66)
floor('cute/pole', 'cute/pole', 60, glow=True)
pair('cute/tulip', 'cute/lamp_stand', 30, (200, 290, 940, 1660), 826)
floor('cute/speaker', 'cute/house_speaker', 34)
# 작은 것 넷 — 똥 트로피는 안 씀(가르시아 "똥트로피는 확실히 이전게 낫다 귀여운것만이 답은 아니다")
floor('cute/small4', 'cute/trophy', 24, (290, 270, 860, 920), holes=2)
floor('cute/small4', 'cute/plant_cherry_blossom', 28, (320, 1030, 830, 1690), holes=2)
floor('cute/small4', 'cute/house_fruit', 20, (1080, 1080, 1640, 1690), holes=2)
M = os.path.join(ROOT, 'sian-ref', 'masterpiece', 'reward')
wall('cute/frames', 'cute/frame_gold', 27, (60, 560, 668, 1370), ('',), fill=puppy)
wall('cute/frames', 'cute/art_gogh', 32, (668, 560, 1264, 1370), ('',), fill=cover(Image.open(os.path.join(M, 'gogh_clean.png')), .5, .35))
wall('cute/frames', 'cute/art_munch', 32, (1264, 560, 1870, 1370), ('',), fill=cover(Image.open(os.path.join(M, 'munch_clean.png')), .62, .5))
wall('cute/throne', 'cute/throne', 42, card='fun_throne')
wall('cute/award_poster', 'cute/award', 46, (120, 600, 1050, 1360), card='fun_award')
# 천 포스터 — 받은 그림은 나무 봉과 끈 때문에 다시 족자로 보여서, 천만 오려 마스킹 테이프 둘로 붙인 포스터로
if want('scroll_dogslife'):
    r = load('cute/award_poster'); x0, y0, x1, y1 = [round(v * K) for v in (1186, 550, 1702, 1230)]; c = r[y0:y1, x0:x1]; h, w = c.shape[:2]
    from PIL import ImageDraw, ImageFilter
    P = 60; im = Image.new('RGBA', (w + 2 * P, h + 2 * P), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([P - 6, P - 6, P + w + 5, P + h + 5], 10, fill=(150, 108, 84, 255)); im.paste(Image.fromarray(c.astype(np.uint8)), (P, P))
    ImageDraw.Draw(im).rectangle([P + 26, P + 26, P + w - 27, P + h - 27], outline=(236, 170, 166, 255), width=7)
    for cx, rot, col in ((P + 26, 38, (246, 217, 138)), (P + w - 26, -38, (178, 211, 226))):
        t = Image.new('RGBA', (170, 170), (0, 0, 0, 0)); td = ImageDraw.Draw(t); td.rectangle([20, 60, 150, 110], fill=col + (235,), outline=(150, 108, 84, 255), width=5)
        t = t.rotate(rot, Image.BICUBIC); im.alpha_composite(t, (max(0, cx - 85), max(0, P + 22 - 85)))
    a = np.asarray(im).astype(np.float32); m = a[..., 3] > 20; b = bbox(m, 0); a = a[b[1]:b[3], b[0]:b[2]]; h, w = a.shape[:2]; a2 = resize(a, 480, round(h * 480 / w / SQ))
    for q in ('', '_L'): save('cute/scroll_dogslife' + q, shear(a2, q == '_L'), 34)
floor('chic/sofa', 'chic/chic_sofa', 112)
floor('chic/cabinet', 'chic/chic_cabinet', 74)
pair('chic/arch_lamp', 'chic/chic_lamp', 60, (90, 120, 935, 1810), 892, 60)
# 의자(팔걸이 가죽 의자)·기둥 스피커는 안 씀 — 사무실 의자·난로처럼 보임
def warm(a): v = a[..., :3].mean(2, keepdims=True); a = a.copy(); a[..., :3] = np.clip(a[..., :3] * .35 + v * .65 * np.array([1.02, 1., .97]), 0, 255); return a   # 푸른 은색 → 다른 시크 소품과 같은 따뜻한 회색
if want('chic_table'):
    r = part(load('chic/chair_table'), (1050, 700, 1790, 1530)); m = solid(r); b = bbox(m); save('chic/chic_table', warm(rgba(r, m)[b[1]:b[3], b[0]:b[2]]), 42)
from PIL import ImageOps   # 팻말은 글씨 없는 판이라 반대쪽은 뒤집은 것(글씨는 앱이)
for n in ('sign_snack', 'board_refuse'):
    if want(n): ImageOps.mirror(Image.open(os.path.join(OUT, 'cute', n + '.webp'))).save(os.path.join(OUT, 'cute', n + '_L.webp'), 'WEBP', quality=90)
# ── 무난한 가구(12/30, 프롬프트 #plain) → icons/soft/plain ──
from PIL import ImageDraw
def top(src, path, pw, bx, polys, squash=1, **kw):   # 우리 개 위에 다시 그릴 것(이불·옷) — azit.html SEAT_TOP. 본그림과 같은 칸
    if not want(path.split('/')[1]): return
    r = load(src); r = part(r, bx) if bx else r; m = solid(r, **kw); b = bbox(m); a = rgba(r, m)[b[1]:b[3], b[0]:b[2]]
    def out(p, v): h, w = v.shape[:2]; save(p, resize(v, w, round(h * squash)) if squash != 1 else v, pw)
    out(path, a)
    if polys:
        g = Image.new('L', (2000, 2000), 0); d = ImageDraw.Draw(g)
        for q in polys: d.polygon([(x * K, y * K) for x, y in q], fill=255)
        v = a.copy(); v[..., 3] *= ndi.gaussian_filter(np.asarray(g).astype(np.float32) / 255, 1.2)[b[1]:b[3], b[0]:b[2]]; out(path + '_top', v)
floor('plain/armchair', 'plain/plain_armchair', 66)
floor('plain/drawers', 'plain/plain_drawers', 46)
floor('plain/beanbag', 'plain/plain_beanbag', 80)
floor('plain/mirror', 'plain/plain_mirror', 44, holes=2)
floor('plain/vanity', 'plain/plain_vanity', 66, (200, 300, 1150, 1660), holes=2)
floor('plain/vanity', 'plain/plain_stool', 34, (1200, 1000, 1720, 1640), holes=2)
# 받은 침대는 2도쯤 가팔라서(28.4도) 세로를 눌러 2:1로
top('plain/bed', 'plain/plain_bed', 120, None, [[(505, 965), (560, 895), (680, 830), (800, 780), (890, 720), (1000, 670), (1100, 645), (1170, 670), (1235, 700), (1265, 745), (1400, 800), (1560, 885), (1690, 985), (1725, 1090), (1700, 1160), (1560, 1240), (1290, 1370), (1150, 1445), (1010, 1400), (870, 1345), (720, 1265), (640, 1215), (610, 1230), (540, 1190), (475, 1140), (470, 1090)]], .93)
top('plain/rack', 'plain/plain_rack', 76, None, [[(395, 370), (530, 340), (640, 340), (740, 400), (800, 430), (870, 470), (925, 600), (870, 670), (880, 860), (780, 945), (620, 940), (610, 905), (500, 905), (490, 940), (400, 930)], [(1000, 1200), (1030, 860), (1060, 770), (1160, 700), (1200, 655), (1270, 680), (1330, 730), (1400, 740), (1455, 780), (1500, 830), (1545, 1110), (1530, 1195), (1450, 1210), (1450, 1600), (1410, 1600), (1405, 1240), (1250, 1290), (1240, 1315), (1160, 1310), (1150, 1245), (1070, 1240), (1060, 1215)]], holes=2)
import json; print(json.dumps(WH))
