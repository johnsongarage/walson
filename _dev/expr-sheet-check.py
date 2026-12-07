# 표정 판 자동 검사(12/07 가르시아 "실패는 뒤에서 처리" — 서버가 한 번 그리고 검사, 떨어지면 한 번 더 · 또 떨어지면 운영자 줄)
#   python3 _dev/expr-sheet-check.py   → sian-ref/expr/check/check.json (시안 expr-check-sian.html이 읽음)
# 사람이 볼 것(표정이 맞는지)은 못 봄 — 기계로 잴 수 있는 실패만:
#   칸 = 아홉 칸으로 나뉘는가 · 몸 = 아홉 칸 키·몸 아래 너비·머리 너비가 같은가 ·
#   화풍 = 기본 한 장과 견줘 색 진하기(채도)·밝기 폭(음영 단계)이 줄지 않았는가 (기본 한 장이 있을 때만)
#   — 윤곽 울퉁불퉁함도 재 봤으나 칸 크기에 따라 흔들려 뺌(시츄 통과 판도 기본의 23~45%)
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = 'sian-ref/expr/'
C = E + 'check/'
# 판 · 기본 한 장(없으면 None) · 이름 · 사람이 본 판정(맞추기용 — 검사 숫자가 이걸 따라가는지)
SHEETS = [
    (E + 'pom_1.webp', None, '포메 ⑮1판', '귀가 바뀜(표정은 통과)'),
    (E + 'pom_2.webp', None, '포메 ⑮2판', '귀 일부 바뀜'),
    (E + 'yorkie_4.webp', None, '요키 ⑮4판', '통과(위 줄 조금 큼)'),
    (C + 'shih_4.webp', C + 'shih_base.webp', '시츄 ⑮4판', '통과'),
    (C + 'shih_5a.webp', C + 'shih_base.webp', '시츄 ⑮5판 1번째', '실패 — 화풍 잃음'),
    (C + 'shih_5c.webp', C + 'shih_base.webp', '시츄 ⑮5판 3번째', '통과'),
    (C + 'ig_4.webp', C + 'ig_base_2.webp', '이탈리안 그레이하운드 ⑮4판', '실패 — 칸마다 머리 크기 다름'),
    (C + 'ig_5.webp', C + 'ig_base_3.webp', '이탈리안 그레이하운드 ⑮5판', '통과'),
]
LIMIT = {'height': 0.10, 'lowW': 0.10, 'headW': 0.10, 'sat': 0.80, 'tone': 0.88}


def load(p):
    rgb = np.asarray(Image.open(os.path.join(ROOT, p)).convert('RGB')).astype(np.int16)
    green = (rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2])) > 60
    return rgb, ~green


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


def measure(rgb, dog):
    ys, xs = np.where(dog)
    top, bot = ys.min(), ys.max(); h = bot - top + 1
    low = dog[int(bot - .35 * h):bot + 1]
    lowW = np.ptp(np.where(low.any(0))[0]) + 1
    # 머리 너비: 위 45% 안에서 가장 넓은 줄(귀 포함) — 칸마다 같은 몸이면 같아야 함
    head = dog[top:int(top + .45 * h)]
    headW = max(np.ptp(np.where(r)[0]) + 1 if r.any() else 0 for r in head)
    px = rgb[dog].astype(float)
    mx, mn = px.max(1), px.min(1)
    sat = float(np.mean(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)))
    # 밝기 폭: 윤곽선(어두운 점)을 뺀 털 밝기의 표준편차 — 음영 두세 톤이 사라지고 납작·옅어지면 줄어듦
    L = px.mean(1)
    tone = float(L[L >= 90].std())
    return dict(h=int(h), lowW=int(lowW), headW=int(headW), sat=sat, tone=tone)


def spread(v):
    v = np.array(v, float); return float((v.max() - v.min()) / np.median(v))


out = []
for src, base, name, human in SHEETS:
    rgb, fg = load(src)
    H, W = fg.shape
    drop_mark(fg)
    xs_, ys_ = splits(fg.sum(0), 3, W), splits(fg.sum(1), 3, H)
    r = dict(src=src, base=base, name=name, human=human, checks=[])
    if not xs_ or not ys_:
        r['checks'].append(dict(k='cells', ok=False, txt='아홉 칸으로 안 나뉨')); r['ok'] = False; out.append(r); continue
    cells = []
    for k in range(9):
        y0, y1, x0, x1 = ys_[k // 3], ys_[k // 3 + 1], xs_[k % 3], xs_[k % 3 + 1]
        d = biggest(fg[y0:y1, x0:x1])
        cells.append(measure(rgb[y0:y1, x0:x1], d))
    small = min(c['h'] for c in cells) < 0.25 * min(H, W) / 3
    r['checks'].append(dict(k='cells', ok=bool(not small), txt='아홉 칸' if not small else '칸 안 개가 너무 작음'))
    # 갸웃 칸(5)은 머리가 돌아가니 머리 너비·키에서 뺌
    nt = [c for i, c in enumerate(cells) if i != 4]
    for key, lab in (('height', '키'), ('lowW', '몸 아래 너비'), ('headW', '머리 너비')):
        s = spread([c['h' if key == 'height' else key] for c in (nt if key != 'lowW' else cells)])
        r['checks'].append(dict(k=key, ok=bool(s <= LIMIT[key]), v=round(s * 100, 1), txt=f'{lab} 차이 {s * 100:.1f}% (기준 {LIMIT[key] * 100:.0f}%)'))
    r['cells'] = cells
    if base:
        brgb, bfg = load(base)
        drop_mark(bfg, .85)
        b = measure(brgb, biggest(bfg))
        sat = float(np.median([c['sat'] for c in cells]) / b['sat'])
        tone = float(np.median([c['tone'] for c in cells]) / b['tone'])
        r['checks'].append(dict(k='sat', ok=bool(sat >= LIMIT['sat']), v=round(sat * 100), txt=f'색 진하기 기본의 {sat * 100:.0f}% (기준 {LIMIT["sat"] * 100:.0f}% 이상)'))
        r['checks'].append(dict(k='tone', ok=bool(tone >= LIMIT['tone']), v=round(tone * 100), txt=f'음영 폭 기본의 {tone * 100:.0f}% (기준 {LIMIT["tone"] * 100:.0f}% 이상)'))
    r['ok'] = bool(all(c['ok'] for c in r['checks']))
    out.append(r)
    print(('통과' if r['ok'] else '실패'), name, '|', human, '|', ' · '.join(c['txt'] for c in r['checks'] if 'v' in c))
json.dump(dict(limit=LIMIT, sheets=out), open(os.path.join(ROOT, C, 'check.json'), 'w'), ensure_ascii=False, indent=1)
