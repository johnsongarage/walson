# 소프트 카툰 판(초록 바탕 3×3) → 컷마다 투명 바탕 webp (도트로 줄이지 않음 — 매끈한 그림 그대로)
# 12/06 가르시아 "소프트카툰 전환테스트" — 시안 softcartoon-sian.html
# 쓰는 법: python3 _dev/softcartoon-cut.py [견종 … | 견종/칸 …]  (SHEETS에 한 줄 더하면 그 판도, 견종을 주면 그 견종만, minpin/sleep처럼 주면 그 칸만)
#   다시 자른 그림은 _dev/soft-defringe.py(둘레 테) → _dev/starter-sketch.py(스케치 강아지)도 돌리고 azit-room.js DEX_V를 올린다
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {
    'copter': ['wag', 'spin1', 'spin2', 'crouch', 'jump', 'fly1', 'fly2', 'flail', 'land'],   # dog-sheet.js copter
    '3x3': ['sit1', 'sit2', 'sleep', 'walk1', 'walkmid', 'poop', 'happy', 'growl', 'belly'],   # dog-sheet.js 3x3
    # 12/09 가르시아 "3x3을 이걸로" — 몸 자세만(얼굴은 감정 판): 잠 · 엎드림 · 놀자 / 서기 · 킁킁 · 응가 / 두 발 서기 · 으르렁 · 배 (PROMPTS.md ③ 6판)
    'pose9': ['sleep', 'lie', 'bow', 'stand', 'sniff', 'poop', 'beg', 'growl', 'belly'],
    # 12/09 감정 판(⑮ 5판+그림체 고정): 기본 · 웃음 · 놀람 / 뿌듯 · 갸웃 · 졸림 / 짖기 · 삐짐 · 하품 — 정면 앉은 몸 그대로 얼굴만
    'face9': ['base', 'smile', 'oops', 'proud', 'tilt', 'sleepy', 'bark', 'sulk', 'yawn'],
}
# 12/06 2판: 꼬리콥터를 3×3 판과 같은 털색으로 다시 받음(칸 아래 영어 이름표·발밑 선 — 이름표는 큰 덩어리만 남겨 빠지고, 선은 ground()가 지움)
SHEETS = [('bordercollie', '3x3', 'bordercollie_3x3.webp'),   # 12/11 보더콜리 새 판(pose9·copter — 아래 끝) · 옛 3x3 판·copter_v2는 보관만
          ('bordercollie', 'pose9', 'bordercollie_pose9.webp'), ('bordercollie', 'copter', 'bordercollie_copter.webp'),
          ('pom', 'pose9', 'pom_pose9.webp'), ('pom', 'face9', 'pom_face9.webp'), ('pom', 'copter', 'pom_copter.webp'),   # 12/09 포메 꼬리콥터 다시 받음
          ('beagle', 'pose9', 'beagle_pose9.webp'), ('beagle', 'copter', 'beagle_copter.webp'),
          ('maltese', 'pose9', 'maltese_pose9.webp'), ('maltese', 'copter', 'maltese_copter.webp'),
          ('bichon', 'pose9', 'bichon_pose9.webp'), ('bichon', 'copter', 'bichon_copter.webp'),
          ('chihuahua', 'pose9', 'chihuahua_pose9.webp'), ('chihuahua', 'copter', 'chihuahua_copter.webp'),
          ('shiba', 'copter', 'shiba_copter.webp'),
          ('corgi', 'pose9', 'corgi_pose9.webp'), ('corgi', 'copter', 'corgi_copter.webp'),
          ('golden', 'pose9', 'golden_pose9.webp'), ('golden', 'copter', 'golden_copter.webp'),
          ('jindo', 'pose9', 'jindo_pose9.webp'), ('jindo', 'copter', 'jindo_copter.webp'),
          ('frenchie', 'pose9', 'frenchie_pose9.webp'), ('frenchie', 'copter', 'frenchie_copter.webp'),
          ('husky', 'pose9', 'husky_pose9.webp'), ('husky', 'copter', 'husky_copter.webp'),
          ('shiba', 'pose9', 'shiba_pose9.webp'),
          ('poodle', 'pose9', 'poodle_pose9.webp'), ('poodle', 'copter', 'poodle_copter.webp'),
          ('schnauzer', 'pose9', 'schnauzer_pose9.webp'), ('schnauzer', 'copter', 'schnauzer_copter.webp'),
          ('dachs', 'pose9', 'dachshund_pose9.webp'), ('dachs', 'copter', 'dachshund_copter.webp'),
          ('spitz', 'pose9', 'spitz_pose9.webp'), ('spitz', 'copter', 'spitz_copter.webp'),
          ('bedlington', 'pose9', 'bedlington_pose9.webp'), ('bedlington', 'copter', 'bedlington_copter.webp'),
          ('sheltie', 'pose9', 'sheltie_pose9.webp'), ('greyhound', 'pose9', 'greyhound_pose9.webp'), ('greyhound', 'copter', 'greyhound_copter.webp'),   # 12/10 그레이하운드 꼬리콥터 받음
          ('shihtzu', 'pose9', 'shihtzu_pose9.webp'), ('minpin', 'pose9', 'minpin_pose9.webp'), ('yorkie', 'pose9', 'yorkie_pose9.webp'),
          ('balloon', 'pose9', 'balloon_pose9.webp'),   # 12/15 풍선개 몸 자세 판(가르시아가 받은 것 — 반짝이는 sparkle-fix.py 1891 1891 48로 먼저 지움, 받은 그대로는 balloon_pose9_raw.webp)
          ('sheltie', 'copter', 'sheltie_copter.webp'), ('shihtzu', 'copter', 'shihtzu_copter.webp'), ('minpin', 'copter', 'minpin_copter.webp'), ('yorkie', 'copter', 'yorkie_copter.webp'),
          ('cocker', 'pose9', 'cocker_pose9.webp'), ('cocker', 'copter', 'cocker_copter.webp'),
          ('chihuahua_long', 'pose9', 'chihuahua_long_pose9.webp'), ('chihuahua_long', 'copter', 'chihuahua_long_copter.webp'),
          ('maltipoo', 'pose9', 'maltipoo_pose9.webp'), ('maltipoo', 'copter', 'maltipoo_copter.webp')]   # 12/11 말티푸 첫 카툰 판(반짝이 자리 세 판 다 같음 — sparkle-fix 1666 1666 65, 강아지 위는 SPARKLE_A=0.3)   # 12/11 장모 치와와 첫 카툰 판(세 판 다 sparkle-fix 1250 1750 50)   # 12/11 코카 몸 자세·꼬리콥터(꼬리콥터 착지 칸 반짝이 sparkle-fix 1890 1890 48)   # 12/11 셸티·시츄(4:3)·미니핀·요크셔 꼬리콥터 받음(셸티·요크셔 착지 칸 반짝이 sparkle-fix 1888 1895 48 · SPARKLE_A=0.5 1890 1893 50 1.2)   # 12/10 시츄(판이 4:3)·미니핀·요크셔   # 12/10 셸티·그레이하운드(성견 비율) — 꼬리콥터 판은 아직 없음, 걷기·뛰기 판 <견종>_walk9는 보관만   # 반짝이가 통째로 강아지 위인 판(푸들 둘·닥스 몸 자세)은 sparkle-fix.py 1667 1667 66   # 12/09 시바·코기·골든 꼬리콥터 9칸 반짝이도 sparkle-fix.py(1657 1657 62)   # 꼬리콥터 9칸 귀 위 반짝이는 _dev/sparkle-fix.py로 먼저 지움(1665 1667 70)


FLIP = {('yorkie', 'poop')}   # 12/10 요크셔 응가 칸이 왼쪽을 봄
MARGIN = 0.07   # 옆 칸으로 넓혀 자르는 만큼(칸 폭의 비율)
WIDE = {('minpin', 'sleep'): 0.12, ('maltese', 'belly'): 0.12}   # 12/25 더 넓게 자를 칸 — 미니핀 자는 컷은 오른쪽 귀 끝이 칸 밖으로 62점 나가 있어 7%(46점)로는 잘렸다 · 말티즈 배 컷은 왼쪽 꼬리 끝


PICK = sys.argv[1:]
def picked(dog, name=None):   # 이름을 안 주면 모두 · 견종 = 그 견종 모든 칸 · 견종/칸 = 그 칸만
    return not PICK or dog in PICK or any(p == dog + '/' + name if name else p.startswith(dog + '/') for p in PICK)


def ground(out):
    # 발밑 가로선: 아래쪽에서 불투명 칸이 가장 긴 줄 ± 4줄 — 발 바로 위 줄에 불투명한 열(발)만 남긴다
    a = out[..., 3] > 128
    H = a.shape[0]
    rows = a.sum(1)
    lo = int(H * 0.6)
    y = lo + int(np.argmax(rows[lo:]))
    ys = np.nonzero(a.any(1))[0]
    if rows[y] < a.shape[1] * 0.25 or y < ys.max() - 12:
        return out
    feet = a[max(0, y - 10):max(1, y - 5)].any(0)
    feet = ndi.binary_dilation(feet, iterations=3)
    for yy in range(max(0, y - 4), min(H, y + 5)):
        out[yy, ~feet, 3] = 0
    return out


def key(cell):
    f = cell.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    # 초록 우세 정도: g가 r·b 중 큰 것보다 얼마나 큰가
    dom = g - np.maximum(r, b)
    a = np.clip(1 - (dom - 25) / 55, 0, 1)          # 25 아래면 불투명, 80 넘으면 투명 — 털 끝은 반투명
    # 바탕과 이어진 초록만 빼기(그림 속 초록은 남김)
    green = dom > 25
    lab, _ = ndi.label(green)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # 다리 사이처럼 갇힌 바탕도 — 강아지 그림엔 형광 초록이 없어서 진한 초록 덩어리는 다 바탕
    bg |= ndi.binary_dilation(dom > 45, iterations=1)
    bg = ndi.binary_dilation(bg, iterations=1)
    a = np.where(bg, a, 1.0)
    # 그림자(진한 초록 타원)도 바탕으로
    # 초록 번짐 빼기: g를 max(r,b)로 눌러 둠(반투명 가장자리)
    g2 = np.where(a < 1, np.minimum(g, np.maximum(r, b) + 8), g)
    out = np.dstack([r, g2, b, a * 255]).clip(0, 255).astype(np.uint8)
    # 가장 큰 덩어리와 가까운 것만(옆 칸 부스러기 빼기)
    solid = a > 0.5
    fl, k = ndi.label(ndi.binary_dilation(solid, iterations=6))
    if k > 1:
        sizes = ndi.sum(solid, fl, range(1, k + 1))
        keep = fl == (1 + int(np.argmax(sizes)))
        out[..., 3] = np.where(keep, out[..., 3], 0)
    return out


def trim(im, pad=4):
    a = np.asarray(im)[..., 3]
    ys, xs = np.nonzero(a > 8)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 1), min(im.height, ys.max() + pad + 1)))


def unmark(rgb):
    # 그림 AI 표시(오른쪽 아래 옅은 초록 반짝이) 지우기 — 그 구석에서 초록 기운이 있는 점만 바탕 초록으로(강아지 털·선엔 초록 기운이 없음)
    rgb = rgb.copy(); H, W = rgb.shape[:2]
    c = rgb[int(H * .86):, int(W * .86):].astype(np.int16)
    m = c[..., 1] > np.maximum(c[..., 0], c[..., 2]) + 6
    c[m] = (0, 255, 0)
    rgb[int(H * .86):, int(W * .86):] = c.astype(np.uint8)
    return rgb


info = {}
for dog, kind, fn in SHEETS:
    if not picked(dog): continue
    rgb = np.asarray(Image.open(os.path.join(ROOT, 'sian-ref', 'softcartoon', fn)).convert('RGB'))
    old = (dog, kind) == ('bordercollie', '3x3')
    if not old: rgb = unmark(rgb)   # 예전 판은 이미 앱에 들어간 그대로 둠
    H, W = rgb.shape[:2]
    out = os.path.join(ROOT, 'icons', 'soft', dog, kind); os.makedirs(out, exist_ok=True)
    for i, name in enumerate(NAMES[kind]):
        if not picked(dog, name): continue
        r, c = divmod(i, 3)
        if old:
            cell = rgb[r * H // 3 + 2:(r + 1) * H // 3 - 2, c * W // 3 + 2:(c + 1) * W // 3 - 2]
        else:   # 12/09 칸 경계를 넘어 그려 온 꼬리·머리(말티즈 배·잠)가 잘리지 않게 옆 칸으로 7% 넓혀 자름 — 옆 칸 부스러기는 key()가 가장 큰 덩어리만 남겨 뺌
            m = int(W / 3 * WIDE.get((dog, name), MARGIN))
            y0, y1 = max(0, r * H // 3 - m), min(H, (r + 1) * H // 3 + m)
            x0, x1 = max(0, c * W // 3 - m), min(W, (c + 1) * W // 3 + m)
            cell = rgb[y0:y1, x0:x1]
        im = trim(Image.fromarray(ground(key(cell)), 'RGBA'))
        if (dog, name) in FLIP: im = im.transpose(Image.FLIP_LEFT_RIGHT)   # 왼쪽을 보고 그려 온 옆모습 칸 — 앱은 옆모습이 오른쪽을 본다고 보고 그림
        im.save(os.path.join(out, name + '.webp'), quality=90, method=6)
        info.setdefault(dog + '/' + kind, {})[name] = [im.width, im.height]
# 12/11 시바 — 몸 자세 판 서기 칸이 머리가 작은 어른 비율이라, 앉은 그림과 비율이 맞는 꼬리콥터 살랑(wag) 칸을 서기 칸으로 씀
STAND_FROM_COPTER = {'shiba'}
import shutil
for dog in STAND_FROM_COPTER:
    if not picked(dog, 'stand'): continue
    shutil.copy(os.path.join(ROOT, 'icons', 'soft', dog, 'copter', 'wag.webp'), os.path.join(ROOT, 'icons', 'soft', dog, 'pose9', 'stand.webp'))
print(json.dumps(info))
