# 모델하우스 새 창·문(12/10 가르시아 "추가한 에셋들 가지고 분위기에 맞게 한 번 더 구성") — 받은 판 둘을 조각으로
#   python3 _dev/house-openings-cut.py
# 자르기·재기는 room-openings-cut.py와 같은 규칙(그 파일의 함수만 빌려 씀 — 그 파일을 다시 돌리면 커튼 흰 테 지움을 또 해야 해서 따로)
#   windows_wide.webp — 넓은 창 셋(나무 창 · 검은 두 칸 창 · 크림 둥근 창) — 오른벽용, 왼벽용은 뒤집음
#   doors_more.webp   — 문 셋(아치 나무 문 · 초록 판문 · 유리 칸 문) — 오른벽용, 왼벽용은 뒤집음
# 기존 open.json에 새 조각만 더한다.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'room-openings-cut.py'), encoding='utf-8').read()
exec(src[:src.index('\ninfo = {}')])
from PIL import Image
import numpy as np

NEW = {'windows_wide.webp': ['win_wood', 'win_duo', 'win_dome'],
       'doors_more.webp': ['door_arch', 'door_panel', 'door_pane']}
path = os.path.join(ROOT, 'icons', 'soft', 'kit', 'open.json')
info = json.load(open(path))
for fn, names in NEW.items():
    rgb = np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGB'))
    lab, objs = comps(rgb)
    assert len(objs) == len(names), (fn, len(objs))
    for (l, o), base in zip(objs, names):
        rgba, glass, solid = cut(rgb, lab, l, o, base)
        side, A, gx, gh, ang = measure(base, glass, solid)
        name = base + '_' + side
        Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=92, method=6)
        e = {'w': rgba.shape[1], 'h': rgba.shape[0], 'A': A, 'gx': gx, 'gh': gh, 'ang': ang, 'src': fn}
        if glass.any():
            g8 = (glass * 255).astype(np.uint8); Image.fromarray(np.dstack([g8, g8, g8, g8]), 'RGBA').save(os.path.join(OUT, name + '_glass.png'))
            e['glass'] = 1
        info[name] = e; print(name, e)
        other = base + '_' + ('R' if side == 'L' else 'L')
        Image.open(os.path.join(OUT, name + '.webp')).transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(OUT, other + '.webp'), quality=92, method=6)
        if e.get('glass'):
            Image.open(os.path.join(OUT, name + '_glass.png')).transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(OUT, other + '_glass.png'))
        e2 = dict(e); e2['A'] = [e['w'] - 1 - A[0], A[1]]; e2['mirror'] = 1; info[other] = e2
json.dump(info, open(path, 'w'), ensure_ascii=False, indent=0)
