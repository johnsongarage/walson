#!/usr/bin/env python3
"""소품 원본 작은 판 만들기 (2026-12-21 가르시아 "두 벌 방식으로 진행해줘").

아지트 소품 원본(icons/soft/<판>/, icons/azit-hd/)은 화면이 쓰는 크기보다 2~5배 커서
휴대폰이 그릴 때마다 줄이느라 오래 멈췄다. 원본은 그대로 두고, 방 한 점에 PX 픽셀짜리
작은 판을 icons/soft-s/<같은 길>에 만든다. 앱(azit.html hdLoad)은 작은 판을 먼저 쓰고,
화면이 작은 판보다 크게 그려야 할 때(전체 화면 끝까지 확대 등)만 큰 원본을 받아 바꿔 끼운다.

  python3 _dev/soft-small.py         # 다 만들고 soft-small-data.js를 다시 씀

원본을 새로 넣거나 바꾸면 다시 돌리고 azit.html SMALL_V를 올린다.
"""
import json, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PX = 8          # 방 한 점 = 작은 판 몇 픽셀
MIN_GAIN = 1.3  # 원본이 이만큼 이상 클 때만 만든다
SKIP = re.compile(r'(_pic|_win)$|^desk_boss')   # 점 그림 칸·얼굴 가리개 · 책상(이름표 자리가 원본 픽셀 단위)

def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()

azit = read('azit.html')
PIC_WH = json.loads(re.search(r'var PIC_WH = (\{.*?\});', azit).group(1))
fixd = re.search(r"var SOFT_FIX_DATA = (\{.*?\});", azit).group(1).replace("'", '"')
for k, v in json.loads(fixd).items():
    PIC_WH.setdefault(k, [v[3], v[4]])
scale_js = read('item-scale-data.js')
SC = json.loads(re.search(r'window\.WALSON_ITEM_SCALE = (\{.*\});?\s*$', scale_js, re.S).group(1)).get('soft', {})
STAR = SC.get('*', 1)
room = read('azit-room.js')
dirs = set(re.findall(r"'[a-z0-9_]+':'([a-z0-9]+)'", re.search(r'var SOFT_SRC = (\{.*?\});', room).group(1)))
dirs |= {'new', 'fix', 'fix2', 'app'}
SRC = ['soft/' + d for d in sorted(dirs)] + ['azit-hd']

def dims(n):
    for m in (n, re.sub(r'_M$', '', n), re.sub(r'_(on|off|L|M|cup|open)$', '', n)):
        if m in PIC_WH:
            return PIC_WH[m], m
        for p in ('icons/soft/new/%s_pic.png' % m, 'icons/azit-room/%s.png' % m):
            if os.path.exists(os.path.join(ROOT, p)):
                with Image.open(os.path.join(ROOT, p)) as im:
                    return list(im.size), m
    return None, None

out, made, kept = {}, 0, 0
for d in SRC:
    src_dir = os.path.join(ROOT, 'icons', d)
    if not os.path.isdir(src_dir):
        continue
    for fn in sorted(os.listdir(src_dir)):
        if not fn.endswith('.webp'):
            continue
        n = fn[:-5]
        if SKIP.search(n):
            continue
        wh, base = dims(n)
        if not wh:
            continue
        k = max(1.0, SC.get(base, 1) * STAR, SC.get(base, 1))   # 관리자 크기 막대로 키운 소품은 그만큼 크게
        with Image.open(os.path.join(src_dir, fn)) as im:
            W, H = im.size
            r = min(wh[0] * PX * k / W, wh[1] * PX * k / H)   # 한 점 PX픽셀 — 그림 비율대로 칸 안에
            if r * MIN_GAIN > 1:
                kept += 1
                continue
            w2, h2 = max(1, round(W * r)), max(1, round(H * r))
            im2 = im.convert('RGBA').resize((w2, h2), Image.LANCZOS)
            dst = os.path.join(ROOT, 'icons', 'soft-s', d, fn)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            im2.save(dst, 'WEBP', quality=90, method=6)
            out[d + '/' + n] = [w2, h2]
            made += 1

with open(os.path.join(ROOT, 'soft-small-data.js'), 'w', encoding='utf-8') as f:
    f.write('// 아지트 소품 작은 판 목록 — _dev/soft-small.py가 만듦(손으로 고치지 않음). { "판/이름": [폭, 높이] }\n')
    f.write('window.WALSON_SOFT_SMALL = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('작은 판', made, '· 원본이 이미 작아 건너뜀', kept)
