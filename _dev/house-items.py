# 대표 모델하우스 '정원 있는 집' 2단계 그림 넣기(12/10 가르시아 — soft-items-plan.html#house 프롬프트로 받은 열 장)
#   python3 _dev/house-items.py
# 원본은 sian-ref/softcartoon/house/ — 큰 것 여섯(한 장씩) · 보통 판 · 작은 것 판 A·B(3×3) · 잔디 무늬
# 1) 흰 바탕을 오려(softcartoon-single.py cut·clean과 같은 규칙) icons/soft/new/<이름>.webp
# 2) 점 그림 칸 <이름>_pic.png — 폭 = 실제 크기(앉은 강아지 키 1 = 바닥 한 칸 = 화면 38점 폭)로 정함(PIC_W)
# 3) 예전 도트 방(?soft=0)용 점 그림 icons/azit-room/<이름>.png · 원본 icons/azit-hd/<이름>.webp 도 같은 그림(park-items.py와 같게)
# 4) 잔디 — 받은 판은 같은 무늬가 1000점마다 2×2로 반복(오른쪽 아래 구석엔 워터마크) → 왼쪽 위 한 칸만 떼어 이음매 없는 무늬 icons/soft/kit/grass.png
import os, sys, importlib.util
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'house')
NEW = os.path.join(ROOT, 'icons', 'soft', 'new')

# softcartoon-single.py의 cut·clean·dot_score를 빌려 씀(불러올 때 그 파일의 자르기 차례가 돌지 않게 argv를 비켜 둠)
argv = sys.argv; sys.argv = [argv[0], '__none__']
sp = importlib.util.spec_from_file_location('sc_single', os.path.join(HERE, 'softcartoon-single.py'))
sc = importlib.util.module_from_spec(sp); sp.loader.exec_module(sc)
sys.argv = argv

# 점 그림 폭(방 점) — 바닥 물건은 38 × (길이 + 깊이), 서 있는 것은 폭 기준
PIC_W = {
    'house_sofa': 118, 'house_rug': 150, 'house_plant': 52, 'house_counter': 122, 'house_fridge': 50, 'house_table': 92,
    # 보통 판
    'house_coffee_table': 66, 'house_sideboard': 62, 'house_cabinet': 56, 'house_chair': 30, 'house_bench': 50,
    'house_aircon': 48, 'house_bush': 34, 'house_fence': 50,
    # 작은 것 판 A(조리대·식탁 위 · 현관)
    'house_kettle': 15, 'house_pot': 17, 'house_plates': 15, 'house_board': 18, 'house_vase': 14, 'house_fruit': 17,
    'house_doormat': 50, 'house_shoes': 18, 'house_bag': 20,
    # 작은 것 판 B(벽 · 정원)
    'house_clock': 14, 'house_calendar': 16, 'house_robot': 22, 'house_lavender': 26, 'house_flowers': 22,
    'house_tap': 22, 'house_umbrella': 16, 'house_blanket': 26, 'house_stones': 46,
    # 12/10 더 받은 넷(후드·스피커·의자·ㄱ자 싱크대 — 가르시아 "소파 양옆 우퍼 · 오른쪽 모서리에 싱크대")
    'house_hood': 56, 'house_speaker': 32, 'house_chair2': 30, 'house_lcounter': 168,
    # 12/10 개 침대 넷(2×2 판)·스탠드 에어컨(가르시아 "추가한 에셋들가지고 분위기에 맞게 한번더 구성")
    'house_bed_round': 46, 'house_bed_square': 46, 'house_bed_flat': 42, 'house_bed_fluffy': 42, 'house_aircon_stand': 24,
}
ONE = [('sofa', 'house_sofa'), ('rug', 'house_rug'), ('plant', 'house_plant'), ('counter', 'house_counter'),
       ('fridge', 'house_fridge'), ('table', 'house_table'),
       ('hood', 'house_hood'), ('speaker', 'house_speaker'), ('chair2', 'house_chair2'), ('lcounter', 'house_lcounter'), ('aircon_stand', 'house_aircon_stand')]
BOARDS = [('board_mid', ['house_coffee_table', 'house_sideboard', 'house_cabinet', 'house_chair', 'house_bench', 'house_aircon',
                         'house_bush', 'house_fence', None]),
          ('board_small_a', ['house_kettle', 'house_pot', 'house_plates', 'house_board', 'house_vase', 'house_fruit',
                             'house_doormat', 'house_shoes', 'house_bag']),
          ('board_small_b', ['house_clock', 'house_calendar', 'house_robot', 'house_lavender', 'house_flowers', 'house_tap',
                             'house_umbrella', 'house_blanket', 'house_stones']),
          ('beds', ['house_bed_round', 'house_bed_square', 'house_bed_flat', 'house_bed_fluffy'], 2)]
ONLY = sys.argv[1:]


# 12/10 가르시아 "누끼작업이 덜된 것들 확인하고 수정해줘" — 오린 뒤 한 번 더:
#   HOLES = 다리·등받이·손잡이 사이에 갇힌 흰 바탕(가장자리에 안 닿아서 cut이 못 뺌 — 흰 칸이 크든 작든 뺌, 그 둘레 옅은 번짐 한 겹도)
#   RIM = 잎·꽃 둘레에 남은 흰 테(가장자리 두 점 안의 옅은 회백색을 투명하게)
HOLES = {'house_chair', 'house_chair2', 'house_bench', 'house_coffee_table', 'house_blanket', 'house_bag', 'house_table', 'house_fence', 'house_fruit', 'house_umbrella'}   # 찻주전자(반짝이)·달력(종이 귀퉁이)은 흰 칸이 그림이라 뺌
RIM = {'house_flowers', 'house_lavender', 'house_vase', 'house_plant', 'house_fruit', 'house_bush', 'house_stones', 'house_tap', 'house_bag', 'house_blanket', 'house_fence'}
def tidy(im, name):
    from scipy import ndimage as ndi
    a = np.array(im.convert('RGBA')); f = a[..., :3].astype(int); al = a[..., 3].astype(int)
    mn, sat = f.min(2), f.max(2) - f.min(2)
    if name in HOLES:
        w = (mn > 232) & (sat < 16) & (al > 0)
        lab, n = ndi.label(w)
        if n:
            sz = ndi.sum(w, lab, range(1, n + 1))
            hole = np.isin(lab, 1 + np.nonzero(sz >= 25)[0])
            soft = ndi.binary_dilation(hole, iterations=2) & (mn > 200) & (sat < 30)
            al[hole | soft] = 0
    if name == 'house_calendar':   # 거는 고리 안 흰 칸만(맨 위 12%)
        w = (mn > 232) & (sat < 16) & (al > 0); w[int(w.shape[0] * 0.12):] = False
        al[ndi.binary_dilation(w, iterations=2) & (mn > 200) & (sat < 30)] = 0
    if name in RIM:
        for _ in range(2):
            near = ndi.binary_dilation(al < 128, iterations=2) & (al >= 128)
            al[near & (mn > 205) & (sat < 35)] = 0
    a[..., 3] = np.clip(al, 0, 255).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def finish(rgb, name, bg='white+'):
    im = tidy(sc.cut(rgb, bg), name)
    im = sc.clean(im, name, NEW)
    im.save(os.path.join(NEW, name + '.webp'), quality=90, method=6)
    w = PIC_W[name]; pim = im.resize((w, max(1, round(im.height * w / im.width))), Image.LANCZOS)
    pim.save(os.path.join(NEW, name + '_pic.png'))
    pim.save(os.path.join(ROOT, 'icons', 'azit-room', name + '.png'))
    im.save(os.path.join(ROOT, 'icons', 'azit-hd', name + '.webp'), quality=90, method=6)
    print(name, im.size, '→', pim.size, sc.dot_score(np.asarray(im.convert('RGB'))))


for fn, name in ONE:
    if ONLY and name not in ONLY: continue
    finish(np.asarray(Image.open(os.path.join(SRC, fn + '.webp')).convert('RGB')), name)

for fn, names, *gn in BOARDS:
    N = gn[0] if gn else 3   # 판 칸 수(3×3, 침대 판은 2×2)
    if ONLY and not any(n in ONLY for n in names if n): continue
    src = np.asarray(Image.open(os.path.join(SRC, fn + '.webp')).convert('RGB'))
    H, W = src.shape[:2]
    for k, name in enumerate(names):
        if not name or (ONLY and name not in ONLY): continue
        r, c = divmod(k, N)
        cell = src[r * H // N:(r + 1) * H // N, c * W // N:(c + 1) * W // N]
        # 칸 가장자리 한 줄은 흰색으로(옆 칸 그림이 걸쳐 오면 바탕으로 안 잡혀서)
        cell = cell.copy(); cell[:6] = 255; cell[-6:] = 255; cell[:, :6] = 255; cell[:, -6:] = 255
        # 들꽃·라벤더 같은 것은 잎 사이 흰 틈이 있어 'white'(가장자리에 닿은 흰색만 바탕)로
        finish(cell, name, 'white' if name in ('house_flowers', 'house_lavender', 'house_stones') else 'white+')

if not ONLY or 'grass' in ONLY:
    g = Image.open(os.path.join(SRC, 'grass.webp')).convert('RGB').crop((0, 0, 1000, 1000)).resize((512, 512), Image.LANCZOS)
    g.save(os.path.join(ROOT, 'icons', 'soft', 'kit', 'grass.png'), optimize=True)
    print('grass', g.size)
