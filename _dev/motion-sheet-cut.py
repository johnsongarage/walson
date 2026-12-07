# 동작 판 3×3(초록 바탕, PROMPTS.md ③ — 12/07 새 칸 구성) → 칸 아홉 장 + 화풍 검사 (12/07 가르시아 "시안잡아줘")
#   python3 _dev/motion-sheet-cut.py   → sian-ref/motion/<개>/<칸>.webp + pos.json, sian-ref/motion/check.json (motion-sheet-sian.html이 읽음)
# 칸 차례: sleep lie bow / stand sniff poop / beg growl belly
#   잠(웅크림) · 엎드리기(정면) · 놀자(옆) / 서기(옆) · 킁킁(옆) · 응가 자세(옆, 똥은 앱이) / 조르기(정면, 뒷발로) · 으르렁(옆) · 배 보이기
# 자르기는 expr-sheet-cut.py와 같은 길(초록 줄로 칸 경계 · 칸마다 가장 큰 덩어리만 — 떨어진 점·✦ 버림 · 발 끝·몸 아래 가운데 맞춤).
# 판 크기가 달라도(1024·2000) 서기 칸 키가 STAND_H 점이 되게 줄이고 늘림 — 세 견종을 같은 축척으로 견줌.
# 검사: 동작 판은 칸마다 자세가 달라 키·너비 차이는 안 잼 — 칸 수 · 화풍(기본 한 장과 채도·음영 폭) · 조르기 키(서기 칸 대비).
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = 'sian-ref/motion/'
NAMES = ['sleep', 'lie', 'bow', 'stand', 'sniff', 'poop', 'beg', 'growl', 'belly']
# 판 · 기본(화풍 견줄 한 장) · 개 id · 이름 · 사람이 본 판정
SHEETS = [
    (M + 'shih_m6.webp', 'sian-ref/expr/check/shih_base.webp', 'shih', '시츄', '통과'),
    (M + 'yorkie_m6.webp', 'sian-ref/expr/yorkie/base.webp', 'yorkie', '요크셔테리어', '통과(잠 칸 귀 접힘 · 놀자 얼굴 정면)'),
    (M + 'ig_m6.webp', 'sian-ref/expr/check/ig_base_3.webp', 'ig', '이탈리안 그레이하운드', '통과(엎드리기 앞다리 V · 응가 칸 점 · 조르기 키 큼)'),
]
STAND_H = 300
LIMIT = {'sat': 0.80, 'tone': 0.88, 'beg': 1.5}


def fgmask(im):
    a = np.asarray(im.convert('RGBA'))
    rgb = a[..., :3].astype(np.int16)
    if im.mode == 'RGBA' and a[..., 3].min() < 128:
        return rgb, a[..., 3] > 128
    return rgb, ~((rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2])) > 60)


def drop_mark(fg, frac=.9):
    # 오른쪽 아래 ✦ 표시만 지움 — 구석 안에 통째로 들어 있는 떨어진 덩어리만(개 몸이 구석에 걸려도 남게, 12/07 시츄 배 칸 잘림)
    H, W = fg.shape
    lab, n = ndi.label(fg, structure=np.ones((3, 3)))
    for i, sl in enumerate(ndi.find_objects(lab)):
        if sl and sl[0].start >= H * frac and sl[1].start >= W * frac:
            fg[sl][lab[sl] == i + 1] = False
    return fg


def biggest(m):
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    if not n: return m
    sz = ndi.sum(np.ones_like(lab), lab, np.arange(1, n + 1))
    return lab == int(np.argmax(sz)) + 1


def splits(prof, n, total):
    empty = prof < 3
    runs, s = [], None
    for i, e in enumerate(empty):
        if e and s is None: s = i
        if (not e or i == len(empty) - 1) and s is not None:
            end = i if not e else i + 1
            if s > 0 and end < len(empty): runs.append((end - s, (s + end) // 2))
            s = None
    runs.sort(reverse=True)
    if len(runs) < n - 1: return None
    return [0] + sorted(c for _, c in runs[:n - 1]) + [total]


def style(rgb, dog):
    px = rgb[dog].astype(float)
    mx, mn = px.max(1), px.min(1)
    sat = float(np.mean(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)))
    L = px.mean(1)
    return sat, float(L[L >= 90].std()), float(L[(L >= 90) & (L < 215)].std())


def cut(src):
    im = Image.open(os.path.join(ROOT, src)).convert('RGB')
    rgb, fg = fgmask(im)
    H, W = fg.shape
    drop_mark(fg)   # ✦ 표시
    xs_, ys_ = splits(fg.sum(0), 3, W), splits(fg.sum(1), 3, H)
    if not xs_ or not ys_: return None
    green = ~fg
    cells = []
    for k in range(9):
        y0, y1, x0, x1 = ys_[k // 3], ys_[k // 3 + 1], xs_[k % 3], xs_[k % 3 + 1]
        dog = biggest(fg[y0:y1, x0:x1])
        lost = int(fg[y0:y1, x0:x1].sum() - dog.sum())   # 버린 점(떨어진 얼룩·효과선)
        holes = ndi.binary_fill_holes(dog) & ~dog
        hl, hk = ndi.label(holes)
        if hk:
            hs = ndi.sum(np.ones_like(hl), hl, np.arange(1, hk + 1))
            dog |= np.isin(hl, [i + 1 for i, v in enumerate(hs) if v <= 60]) & ~green[y0:y1, x0:x1]
        piece = rgb[y0:y1, x0:x1].copy()
        edge = dog & ~ndi.binary_erosion(dog)
        gp = piece[..., 1]; mx = np.maximum(piece[..., 0], piece[..., 2])
        piece[..., 1] = np.where(dog & (gp > mx + 10), mx + 10, gp)
        a = np.where(dog, 255, 0).astype(np.uint8); a[edge] = 150
        ys, xs = np.where(dog)
        bot, top = ys.max(), ys.min()
        low = dog[int(bot - .35 * (bot - top)):bot + 1]
        lx = np.where(low.any(0))[0]
        sat, tone, coat = style(piece, dog & ~edge)
        cells.append(dict(rgba=np.dstack([piece.clip(0, 255).astype(np.uint8), a]), bot=int(bot), top=int(top),
                          cx=float((lx.min() + lx.max()) / 2), left=int(xs.min()), right=int(xs.max()), lost=lost, sat=sat, tone=tone, coat=coat))
    return cells


out = []
for src, base, dog_id, name, human in SHEETS:
    r = dict(id=dog_id, name=name, human=human, src=src, base=base, checks=[])
    cells = cut(src)
    if not cells:
        r['checks'].append(dict(k='cells', ok=False, txt='아홉 칸으로 안 나뉨')); r['ok'] = False; out.append(r); continue
    r['checks'].append(dict(k='cells', ok=True, txt='아홉 칸'))
    f = STAND_H / (cells[3]['bot'] - cells[3]['top'] + 1)
    up = max(c['bot'] - c['top'] for c in cells) * f; lf = max(c['cx'] - c['left'] for c in cells) * f; rt = max(c['right'] - c['cx'] for c in cells) * f
    pad = 10
    CW, CH = int(lf + rt + 2 * pad), int(up + 2 * pad)
    ax, ay = int(lf + pad), int(up + pad)
    od = os.path.join(ROOT, M, dog_id); os.makedirs(od, exist_ok=True)
    info = {'w': CW, 'h': CH, 'ax': ax, 'ay': ay, 'scale': round(f, 4), 'cells': {}}
    for nm, c in zip(NAMES, cells):
        p = Image.fromarray(c['rgba'], 'RGBA')
        p = p.resize((max(1, round(p.width * f)), max(1, round(p.height * f))), Image.LANCZOS)
        cv = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        cv.paste(p, (int(round(ax - c['cx'] * f)), int(round(ay - c['bot'] * f))), p)
        cv.save(os.path.join(od, nm + '.webp'), quality=92)
        info['cells'][nm] = {'h': round((c['bot'] - c['top'] + 1) * f), 'w': round((c['right'] - c['left'] + 1) * f), 'lost': c['lost'], 'l': round((c['left'] - c['cx']) * f), 'r': round((c['right'] - c['cx']) * f)}
    json.dump(info, open(os.path.join(od, 'pos.json'), 'w'))
    # 화풍: 기본 한 장과 견줌(칸 가운데 값)
    bim = Image.open(os.path.join(ROOT, base))
    brgb, bfg = fgmask(bim)
    if bim.mode != 'RGBA': drop_mark(bfg, .85)
    bd = biggest(bfg); bs, bt, bc = style(brgb, bd & ndi.binary_erosion(bd))
    sat = float(np.median([c['sat'] for c in cells]) / bs)
    tone = float(np.median([c['tone'] for c in cells]) / bt)
    r['checks'].append(dict(k='sat', ok=bool(sat >= LIMIT['sat']), v=round(sat * 100), txt=f'색 진하기 기본의 {sat * 100:.0f}% (기준 {LIMIT["sat"] * 100:.0f}% 이상)'))
    r['checks'].append(dict(k='tone', ok=bool(tone >= LIMIT['tone']), v=round(tone * 100), txt=f'음영 폭 기본의 {tone * 100:.0f}% (기준 {LIMIT["tone"] * 100:.0f}% 이상)'))
    # 참고: 흰 무늬를 뺀 털 밝기 폭 — 정면 기본은 흰 가슴이 넓게 보여 옆모습 칸보다 음영 폭이 크게 잡힘(판정엔 안 씀)
    coat = float(np.median([c['coat'] for c in cells]) / bc)
    r['checks'].append(dict(k='coat', ok=True, v=round(coat * 100), txt=f'(참고) 흰 무늬 뺀 음영 폭 기본의 {coat * 100:.0f}%'))
    # 칸마다 화풍이 튀는 칸(판 가운데 값의 85% 아래)
    ms, mt = np.median([c['sat'] for c in cells]), np.median([c['tone'] for c in cells])
    odd = [NAMES[i] for i, c in enumerate(cells) if c['sat'] < .85 * ms or c['tone'] < .85 * mt]
    r['checks'].append(dict(k='odd', ok=not odd, txt='칸마다 화풍 고름' if not odd else '화풍 튀는 칸: ' + ', '.join(odd)))
    beg = info['cells']['beg']['h'] / info['cells']['stand']['h']
    r['checks'].append(dict(k='beg', ok=bool(beg <= LIMIT['beg']), v=round(beg, 2), txt=f'조르기 키 = 서기의 {beg:.2f}배 (앱 상한 {LIMIT["beg"]}배)'))
    lost = [f'{NAMES[i]} {c["lost"]}점' for i, c in enumerate(cells) if c['lost'] > 30]
    r['checks'].append(dict(k='lost', ok=True, txt='떨어진 점 없음' if not lost else '자르며 버린 점: ' + ', '.join(lost)))
    r['cells'] = info['cells']
    r['ok'] = bool(all(c['ok'] for c in r['checks']))
    out.append(r)
    print(('통과' if r['ok'] else '실패'), name, '|', ' · '.join(c['txt'] for c in r['checks']))
json.dump(dict(limit=LIMIT, names=NAMES, sheets=out), open(os.path.join(ROOT, M, 'check.json'), 'w'), ensure_ascii=False, indent=1)
