# 한 장씩 받은 소프트 카툰 그림 자르기(흰 바탕 · 초록 바탕) + 도트 검사 — 판(3×3)은 softcartoon-check.py
# 12/06 문패(정면 평평)·텐트(새 소품)·포메 시험 그림
#
#   python3 _dev/softcartoon-single.py
#
# 결과는 icons/soft/new/<이름>.webp(투명 바탕), 점수는 화면에 — DOT_MAX(2.0) 넘으면 도트 남음.
import os
import numpy as np
from PIL import Image
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from softcartoon_clean import clean
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon')
OUT = os.path.join(ROOT, 'icons', 'soft', 'new')
# [원본, 이름, 바탕]
ONE = [('nameplate_flat.webp', 'nameplate', 'white+'),      # white+ = 둘러싸인 흰 자리(끈 안쪽)도 바탕
       ('new/tent.webp', 'tent', 'white'),
       ('new/dog_pom_green.webp', 'dog_pom', 'green'),
       ('new/special/dog_hiphop_fixed.png', 'dachs_hiphop', 'green'),
       ('new/special/dog_balloon_fixed.png', 'dog_balloon', 'green'),   # 12/15 풍선개(견종 안 고른 사람 — 가르시아가 준 그림, 매듭 하나 · 반짝이는 sparkle-fix.py 1891 1891 48로 먼저 지움) — 흰 풍선, 앱이 털 색을 곱함   # 12/14 힙합개(가르시아가 준 그림 — 꼬리 반짝이는 sparkle-fix.py 1666 1666 66 1.18로 먼저 지움) → icons/soft/dex/dachs_hiphop.webp(높이 800)
       ('new/breeds/dog_husky_green.webp', 'dog_husky', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_poodle_green.webp', 'dog_poodle', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_chihuahua_green.webp', 'dog_chihuahua', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_bedlington_green.webp', 'dog_bedlington', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_schnauzer_green.webp', 'dog_schnauzer', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_bichon_green.webp', 'dog_bichon', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_dachs_green.webp', 'dog_dachs', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/breeds/dog_cocker_green.webp', 'dog_cocker', 'green'),   # 12/08 카툰 견종(도트 대체)
       ('new/desk_boss.webp', 'desk_boss', 'white-flip'),   # 12/06 사장님 책상 — 의자가 왼쪽 뒤로 와서 뒤집어 예전처럼 오른쪽 뒤
       ('new/shelf_wall.webp', 'shelf_wall', 'white'),
       ('new/kitchen_chef.webp', 'kitchen_chef', 'white'),       # 12/07 주방 세트 다시 받음(긴 쪽 24° · 옆 28° — 아래 SHEAR로 2:1) · 켠 그림은 _dev/kitchen-on-comp.py
       ('new/kitchen_chef_on.webp', 'kitchen_chef_on', 'white'),
       # neon_chihuahua — 12/07 칵테일 네온은 _dev/neon-cocktail.py가 만듦(켠·끈 두 장, 여기서 다시 자르면 덮어씀)
       ('new/stall_bungeoppang.webp', 'cart_bungeoppang', 'white'),
       ('new/mirror_wall.webp', 'mirror_wall', 'grey'),        # 12/07 거울 다시 받음(2:1 — 회색 바탕)
       ('new/shelf_ladder.webp', 'shelf_ladder', 'white'),
       ('new/stroller_cream.webp', 'stroller', 'white+'),
       ('new/sofa_vintage.webp', 'sofa_bed', 'white+'),
       # 12/09 공원 소품 2단계(공원 1·3·5곳) — 벤치·가로등(끈·켠 두 장, 반으로 나눠 받은 판)·나무
       ('new/park_bench.webp', 'park_bench', 'white+'),
       ('new/park_lamp.webp', 'park_lamp', 'white'),
       ('new/park_lamp_on.webp', 'park_lamp_on', 'white'),
       ('new/park_tree.webp', 'park_tree', 'white')]   # 12/07 빈티지 소파(가르시아 "그대로 쓰게") — 강아지 소파 자리에, 앞 테가 약 20°라도 그대로   # 12/07 크림 유모차(가르시아 "그대로 써") — 바퀴 틀이 2:1, 바구니는 조금 정면 쪽(그대로) · 얼굴 창은 _dev/stroller-win.py   # 12/07 사다리 선반 다시 받음(2:1)  # 12/07 붕어빵 가판대 새로 받음(거의 2:1 — 그대로)      # 12/06 나무 벽 선반 다시 받음(약 23°) — 아래 STRETCH로 세로를 늘려 2:1
# 세로로 늘리기(12/06 가르시아 "늘려서 넣어줘") — 그림 AI가 각도 견본을 줘도 22~23°로 그려 와서, 판 모서리가 2:1(26.6°)이 되게 세로만 늘림.
# 비스듬히 밀지 않아 받침 세로선은 수직 그대로, 대신 판 두께가 그만큼 두꺼워짐. 값 = tan 26.57° ÷ tan(잰 각도)
STRETCH = {'shelf_wall': 1.166, 'park_bench': 1.07}   # 12/09 공원 벤치 앉는 판·등판 약 25° → 2:1(가르시아 "벤치 각도가 26.6인데 안 맞아")
# 세로로 밀기(12/07 가르시아 "가스레인지 방향을 바꾸면 벽과 각도가 안 맞아") — y' = y + k·x. 주방 세트는 긴 쪽 약 24.4°·옆 약 29° → k 0.05로 둘 다 2:1.
# 켠 그림도 같은 값이어야 켜고 끌 때 안 들썩인다
SHEAR = {'kitchen_chef': 0.05, 'kitchen_chef_on': 0.05}
# 앱의 점 그림 칸(azit.html SOFT_PIC) — 늘린 그림은 예전 점 그림(75×38)과 가로세로 비가 달라 같은 칸에 넣으면 도로 납작해진다.
# 카툰 시험에선 이 크기로 줄인 그림을 점 그림 자리에 쓴다(방 자리·누르기·선반 올리는 자리도 이 칸 기준 — azit.html SOFT_SLOTS)
PIC_W = {'park_bench': 72, 'park_tree': 60, 'sofa_bed': 72, 'stroller': 40, 'mirror_wall': 22, 'shelf_ladder': 34, 'cart_bungeoppang': 68, 'shelf_wall': 75, 'kitchen_chef': 92, 'kitchen_chef_on': 92}


def dot_score(cell, k=6):           # softcartoon-check.py와 같은 셈(그 파일은 불러오면 판 전체를 다시 잘라서 따로 둠)
    def runs(B, axis):
        X = B if axis == 1 else B.T
        out = np.zeros(X.shape, np.int32)
        for y in range(X.shape[0]):
            d = np.diff(np.concatenate([[0], X[y].astype(np.int8), [0]]))
            for a, b in zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]):
                out[y, a:b] = b - a
        return out if axis == 1 else out.T
    dark = cell.astype(np.int16).max(2) < 120
    B = dark & ~ndi.binary_erosion(dark)
    cor = B & (runs(B, 1) >= k) & (runs(B, 0) >= k)
    return round(1000 * ndi.label(cor, np.ones((3, 3)))[1] / max(1, int(B.sum())), 1)


def cut(rgb, bg):
    f = rgb.astype(np.int16)
    if bg == 'green':     # 초록 화면 — 초록이 빨강·파랑보다 크게 앞서면 바탕
        back = (f[..., 1] - np.maximum(f[..., 0], f[..., 2]) > 60)
    elif bg == 'grey':    # 12/07 거울 — 옅은 회색 바탕(그늘 포함)
        back = (f.min(2) > 165) & (f.max(2) - f.min(2) < 18)
    else:
        back = (f.min(2) > 236) & (f.max(2) - f.min(2) < 14)
    lab, nb = ndi.label(back)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    if bg == 'white+':
        sz = ndi.sum(back, lab, range(1, nb + 1))
        edge |= set((1 + np.nonzero(sz > back.size * 0.003)[0]).tolist())
    solid = ~np.isin(lab, list(edge))
    fl, k = ndi.label(ndi.binary_dilation(solid, iterations=4))
    if k > 1:             # 가장 큰 덩어리만 — 구석 반짝이 표시(워터마크) 같은 것 버림
        sizes = ndi.sum(solid, fl, range(1, k + 1))
        solid &= np.isin(fl, 1 + np.nonzero(sizes >= 0.02 * sizes.max())[0])
    if bg == 'green':     # 가장자리 초록 번짐 빼기
        sp = np.minimum(f[..., 1], np.maximum(f[..., 0], f[..., 2]) + 8)
        rgb = rgb.copy(); rgb[..., 1] = np.where(solid, sp, rgb[..., 1]).astype(np.uint8)
    al = ndi.gaussian_filter(solid.astype(np.float32), 0.7)
    al = np.where(solid, np.maximum(al, 0.5), al * 0.6)
    out = np.dstack([rgb, (al * 255).clip(0, 255).astype(np.uint8)])
    ys, xs = np.nonzero(out[..., 3] > 10)
    return Image.fromarray(out, 'RGBA').crop((xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3))


os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[1:]          # python3 _dev/softcartoon-single.py shelf_wall — 그 그림만 다시
for fn, name, bg in ONE:
    if ONLY and name not in ONLY: continue
    src = Image.open(os.path.join(SRC, fn)).convert('RGB')
    if name in STRETCH: src = src.resize((src.width, round(src.height * STRETCH[name])), Image.LANCZOS)
    if name in SHEAR:
        k = SHEAR[name]; ex = int(np.ceil(abs(k) * src.width))
        src = src.transform((src.width, src.height + ex), Image.AFFINE, (1, 0, 0, -k, 1, -(ex if k < 0 else 0)), Image.BICUBIC, fillcolor=(255, 255, 255))
    rgb = np.asarray(src)
    im = cut(rgb, bg.replace('-flip', ''))
    if bg.endswith('-flip'): im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = clean(im, name, OUT)       # 12/06 흰 테·속 구멍 다듬기(_dev/softcartoon_clean.py)
    im.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    if name in PIC_W:
        w = PIC_W[name]; pim = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        pim.save(os.path.join(OUT, name + '_pic.png')); print(' 점 그림 칸', pim.size)
    if name == 'mirror_wall':      # 12/07 가르시아 "거울에 반사되는게 없게" — 유리 속 비친 방을 맨 유리로(점 그림도 다시)
        import importlib.util
        sp = importlib.util.spec_from_file_location('mirror_plain', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mirror-plain.py'))
        mp = importlib.util.module_from_spec(sp); sp.loader.exec_module(mp); mp.run(); im = Image.open(os.path.join(OUT, name + '.webp'))
    s = dot_score(np.asarray(im.convert('RGB')))
    print(name, im.size, s, '도트 남음' if s > 2.0 else '')
