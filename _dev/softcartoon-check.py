# 받은 소프트 카툰 소품 판(흰 바탕 3×3) 자르기 + 도트 남음 검사
# 12/06 가르시아 "화분은 도트가 남아있어 검사해보고 이런 경우에는 제외해주고 새로 에셋을 만들어야 할 것 같으니 따로 관리해줘"
#
#   python3 _dev/softcartoon-check.py            # 아래 SHEETS 모두
#
# 칸마다 icons/soft/<판>/<이름>.webp(투명 바탕)로 자르고, 도트 점수를 icons/soft/check.json에 적는다.
# 도트 점수 = 짙은 선(외곽선·안쪽 선)의 가장자리에서 가로·세로 모두 6점 넘게 곧게 뻗은 'ㄱ자 계단' 개수 ÷ 가장자리 1000점.
# 매끈한 그림은 0~1, 도트가 남은 그림은 몇 배로 뛴다(1A 화분 9.0). DOT_MAX 넘으면 도트 남음 → 전환표 '새로 만들기'로.
# 새 판을 받으면 SHEETS에 한 줄(원본은 sian-ref/softcartoon).
import json, os
import numpy as np
from PIL import Image
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from softcartoon_clean import clean
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon')
OUT = os.path.join(ROOT, 'icons', 'soft')
DOT_MAX = 2.0
SHEETS = [
    ('1a', 'sheet_1a.webp', ['feeder_wood_2bowl', 'water_bowl_blue', 'ball_yellow', 'toy_bone', 'carrot_plush',
                            'toy_rope_blue', 'toy_chicken', 'plant_pot', 'plant_cactus']),
    ('c2', 'items_c2.webp', ['cushion_cafe_beige', 'feeder_wood_2bowl', 'pee_pad', 'basket_blue_carrot', 'rug_pattern',
                            'plant_pot', 'lamp_stand', 'shelf_wall', 'frame_jelly_pink']),
    ('1b', 'sheet_1b.webp', ['shelf_wall', 'shelf_cloud', 'shelf_cubby', 'table_small', 'mirror_wall', 'frame_jelly_pink',
                            'frame_gold', 'cushion_yellow', 'pee_pad']),
    ('1c', 'sheet_1c.webp', ['lamp_stand', 'lamp_stand_on', 'cake_lit', 'cake_out', 'cart', 'cloche', 'rug_pattern',
                            'nameplate', 'acc_ribbon']),
    ('1c2', 'sheet_1c2.webp', ['lamp_stand', 'lamp_stand_on', 'cake_lit', 'cake_out', 'cart', 'cloche', 'rug_pattern',
                              'nameplate', 'acc_ribbon']),
    ('2a', 'sheet_2a.webp', ['cushion_blue', 'cushion_pink', 'cushion_cafe_beige', 'cushion_cafe_mint', 'donut_cushion', 'sofa_bed',
                            'picnic_mat', 'nosework_mat', 'shelf_ladder']),
    ('2b', 'sheet_2b.webp', ['feeder_blue_2bowl', 'food_box', 'treat_jar', 'cafe_cup', 'ball_tennis', 'ball_watermelon',
                            'ball_pastel', 'ball_spiky_pink_1', 'basket_blue_carrot']),
    ('2c', 'sheet_2c.webp', ['basket_wicker_carrot', 'grooming_basket', 'pet_stairs', 'raincoat_rack', 'telescope', 'balloons',
                            'flag_stand', 'cone_barricade', 'banner_flag_blue']),
    ('2d', 'sheet_2d.webp', ['parasol_set', 'cart_bungeoppang', 'plant_daisy', 'plant_cherry_blossom', 'plant_hanging',
                            'record_player', 'record_player_on', 'trophy', 'trophy_poop']),
    ('2e', 'sheet_2e.webp', ['frame_photo', 'frame_dog', 'frame_pal', 'postcard_paw', 'board_postcard', 'bag_dispenser',
                            'keyhook_rail', 'leash_hook', 'garland_R']),
    ('2f', 'sheet_2f.webp', ['bubble_interior', 'panel_guestbook', 'bubble_poop', 'bubble_chihuahua', 'sign_meetup',
                            'scroll_dogslife', 'stamp_regular', 'acc_cap', 'acc_crown']),
    # 같은 축척(크기 비슷한 것끼리) 판 — soft-items-plan.html #size
    ('2s', 'sheet_2s.webp', ['ball_tennis', 'ball_watermelon', 'ball_pastel', 'ball_spiky_pink_1', 'cafe_cup', 'treat_jar',
                            'acc_ribbon', 'acc_cap', 'acc_crown']),
    ('2s2', 'sheet_2s2.webp', ['plant_daisy', 'record_player', 'record_player_on', 'trophy', 'trophy_poop', 'water_bowl_blue',
                              'ball_yellow', 'toy_bone', 'carrot_plush']),
    ('2m', 'sheet_2m.webp', ['frame_photo', 'frame_pal', 'sign_meetup', 'plant_pot', 'pee_pad']),
    ('2l', 'sheet_2l.webp', ['cart_bungeoppang', 'parasol_set', 'donut_cushion', 'shelf_ladder', 'rug_pattern']),
    ('3l', 'sheet_3l.webp', ['desk_boss', 'kitchen_chef', 'kitchen_chef_on', 'hood_chef', 'house_roof', 'stroller', 'coffee_machine', 'coffee_machine_on', 'coffee_machine_cup']),   # 12/06 역할 소품 큰 것
    ('3s', 'sheet_3s.webp', ['coffee_cup', 'bubble_visited', 'plaque_early']),   # 12/06 작은 것 — 명패는 금색 액자(frame_gold) 대신 원조 멍주민 명패
    ('3r', 'sheet_3r.webp', [None, None, None, None, None, None, None, 'stroller']),   # 12/06 다시 받기 — 위 두 줄은 예전 판을 다시 그려 와서 버림, 책상은 한 장으로 다시(softcartoon-single.py)
    ('3m', 'sheet_3m.webp', ['kimchi_jar', 'kimchi_jar_open', 'kimchi_plate', 'laundry_basket', 'vacuum', 'vacuum_on', 'neon_chihuahua', 'sign_snack', 'board_refuse']),
]
# 지금 그림과 벽 방향이 반대로 온 칸은 좌우로 뒤집어 넣는다(글씨 없는 것만)
FLIP = {('2m', 'frame_pal'), ('3s', 'plaque_early')}   # 3S 명패는 오른쪽 벽 기울기로 옴 — 빈 판이라 뒤집어 왼쪽 벽용(말풍선은 예전 그림과 같은 쪽)
# 칸 사이에 격자선을 그어 온 판 — 이 판만 선을 지움(다른 판에 걸면 회색 소품이 한 줄로 잘림)
GRID = {'2l'}


def unline(rgb):
    """칸 사이에 그어 온 짙은 격자선(2L)을 흰색으로 지움 — 한 줄의 55% 넘게 어두우면 선"""
    rgb = rgb.copy()
    dark = rgb.astype(np.int16).max(2) < 200
    for axis in (0, 1):
        frac = dark.mean(axis=1 - axis)
        for i in np.nonzero(frac > 0.55)[0]:
            sl = slice(max(0, i - 3), i + 4)
            if axis == 0: rgb[sl, :] = 255
            else: rgb[:, sl] = 255
    return rgb


def cut_white(cell):
    f = cell.astype(np.int16)
    white = (f.min(2) > 236) & (f.max(2) - f.min(2) < 14)
    lab, _ = ndi.label(white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    solid = ~np.isin(lab, list(edge))
    fl, k = ndi.label(ndi.binary_dilation(solid, iterations=4))
    if k > 1:   # 부스러기만 버림 — 흰빛 받침(케이크 유리 받침)·가는 바퀴·단짝 액자 둘·음표는 따로 떨어져 있어도 남김
        sizes = ndi.sum(solid, fl, range(1, k + 1))
        solid &= np.isin(fl, 1 + np.nonzero(sizes >= 0.02 * sizes.max())[0])
    al = ndi.gaussian_filter(solid.astype(np.float32), 0.7)
    al = np.where(solid, np.maximum(al, 0.5), al * 0.6)
    out = np.dstack([cell, (al * 255).clip(0, 255).astype(np.uint8)])
    ys, xs = np.nonzero(out[..., 3] > 10)
    return Image.fromarray(out, 'RGBA').crop((xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3))


def runs(B, axis):
    X = B if axis == 1 else B.T
    out = np.zeros(X.shape, np.int32)
    for y in range(X.shape[0]):
        d = np.diff(np.concatenate([[0], X[y].astype(np.int8), [0]]))
        for a, b in zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]):
            out[y, a:b] = b - a
    return out if axis == 1 else out.T


def dot_score(cell, k=6):
    dark = cell.astype(np.int16).max(2) < 120          # 짙은 갈색 선 자리
    B = dark & ~ndi.binary_erosion(dark)
    cor = B & (runs(B, 1) >= k) & (runs(B, 0) >= k)
    n = ndi.label(cor, np.ones((3, 3)))[1]
    return round(1000 * n / max(1, int(B.sum())), 1)


res = {'dotMax': DOT_MAX, 'sheets': []}
for sid, fn, names in SHEETS:
    rgb = np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGB'))
    if sid in GRID: rgb = unline(rgb)
    H, W = rgb.shape[:2]
    od = os.path.join(OUT, sid); os.makedirs(od, exist_ok=True)
    cells = []
    for i, n in enumerate(names):
        if not n: continue           # 안 쓰는 칸
        r, c = divmod(i, 3)
        cell = rgb[r * H // 3 + 4:(r + 1) * H // 3 - 4, c * W // 3 + 4:(c + 1) * W // 3 - 4]
        im = cut_white(cell)
        if (sid, n) in FLIP: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        im = clean(im, n, od)           # 12/06 흰 테·속 구멍·조명 빛 다듬기(_dev/softcartoon_clean.py)
        im.save(os.path.join(od, n + '.webp'), quality=90, method=6)
        s = dot_score(cell)
        cells.append({'name': n, 'dot': s, 'bad': s > DOT_MAX})
        print(sid, n, s, '도트 남음' if s > DOT_MAX else '')
    res['sheets'].append({'id': sid, 'src': 'sian-ref/softcartoon/' + fn, 'cells': cells})
with open(os.path.join(OUT, 'check.json'), 'w') as f:
    json.dump(res, f, ensure_ascii=False, indent=1)
