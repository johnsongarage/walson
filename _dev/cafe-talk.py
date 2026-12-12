#!/usr/bin/env python3
"""멍카페 시작 연출 혼잣말 표 ↔ cafe-talk.js 변환(12/12 가르시아 "멘트들을 파일로 만들어 두고 쉽게 변환할 수 있도록").

  python3 _dev/cafe-talk.py export 표.tsv   # cafe-talk.js → 표(TSV — 구글 시트·엑셀에 붙여 넣고 고침)
  python3 _dev/cafe-talk.py import 표.tsv   # 표 → cafe-talk.js 다시 씀(그다음 azit.html의 cafe-talk.js ?v= 번호를 올림)

표 칸: 모드 · 성격 · 첫마디 · 둘째마디
  모드 = 러시(피크타임 러시 시작) · 단골(단골 모드 시작) · 명찰(창 왼쪽 위 이름 카드 — 첫마디 = 작은 윗줄, 둘째마디 = 큰 줄, {name} = 우리 개 이름)
  한 줄이 한 판 — 시작할 때 그 모드 줄 중 아무거나 하나를 골라 첫마디 → 둘째마디 차례로 말함. 성격은 이름표일 뿐(비워도 됨).
  줄을 더하면 그만큼 다양해짐. 첫 줄(머리 줄)은 그대로 둠. 칸 안에 탭·줄바꿈은 넣지 않는다.
"""
import csv, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ROOT, 'cafe-talk.js')
HEAD = ['모드', '성격', '첫마디', '둘째마디']
MODE = {'러시': 'rush', '단골': 'reg'}

def read_js():
    s = open(JS, encoding='utf-8').read()
    m = re.search(r'window\.WALSON_CAFE_TALK = (\{.*\});', s, re.S)
    return json.loads(m.group(1))

def write_js(d):
    def rows(a):
        return ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in a)
    out = (
        '/* 멍카페 시작 연출(cafe-intro.js) 혼잣말·명찰 글 — 고치는 곳은 이 파일 한 곳(12/12 가르시아 "인트로 멘트를 파일로 만들어 두고 쉽게 변환할 수 있도록").\n'
        '   rush = 피크타임 러시 시작 · reg = 단골 모드 시작 — 한 줄이 한 판(who 성격 이름표 · a 첫마디 큰소리 · b 둘째마디 허둥지둥), 시작할 때 그 모드 줄 중 아무거나.\n'
        '   card = 창 왼쪽 위 이름 카드(top 작은 윗줄 · name 큰 줄, {name} = 우리 개 이름).\n'
        '   표로 고치기: python3 _dev/cafe-talk.py export 표.tsv → 시트에서 고침 → python3 _dev/cafe-talk.py import 표.tsv (이 파일을 다시 씀) → azit.html cafe-talk.js ?v= 올림.\n'
        '   손으로 고쳐도 됨 — 그땐 JSON 모양(큰따옴표·쉼표)을 지킨다. 없거나 깨지면 cafe-intro.js·cafe-regular.js 안의 예전 줄로. */\n'
        'window.WALSON_CAFE_TALK = {\n'
        '  "card": ' + json.dumps(d['card'], ensure_ascii=False) + ',\n'
        '  "rush": [\n' + rows(d['rush']) + '\n  ],\n'
        '  "reg": [\n' + rows(d['reg']) + '\n  ]\n'
        '};\n')
    open(JS, 'w', encoding='utf-8').write(out)

def export(path):
    d = read_js()
    with open(path, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(HEAD)
        w.writerow(['명찰', '', d['card']['top'], d['card']['name']])
        for k, ko in (('rush', '러시'), ('reg', '단골')):
            for r in d[k]:
                w.writerow([ko, r.get('who', ''), r['a'], r['b']])
    print('표', path, '—', len(d['rush']), '러시 ·', len(d['reg']), '단골')

def imp(path):
    d = {'card': None, 'rush': [], 'reg': []}
    with open(path, encoding='utf-8-sig', newline='') as f:
        for n, row in enumerate(csv.reader(f, delimiter='\t'), 1):
            row = [c.strip() for c in row] + [''] * 4
            if n == 1 and row[0] == '모드':
                continue
            if not any(row[:4]):
                continue
            mode, who, a, b = row[:4]
            if mode == '명찰':
                if not b or '{name}' not in b:
                    sys.exit(f'{n}번째 줄: 명찰 둘째마디에 {{name}}이 있어야 해요')
                d['card'] = {'top': a, 'name': b}
                continue
            if mode not in MODE:
                sys.exit(f'{n}번째 줄: 모드는 러시·단골·명찰 중 하나 — "{mode}"')
            if not a or not b:
                sys.exit(f'{n}번째 줄: 첫마디·둘째마디 둘 다 있어야 해요')
            r = {'who': who, 'a': a, 'b': b} if who else {'a': a, 'b': b}
            d[MODE[mode]].append(r)
    if not d['card']:
        d['card'] = read_js()['card']
    for k in ('rush', 'reg'):
        if not d[k]:
            sys.exit(f'{k} 줄이 하나도 없어요')
    write_js(d)
    print('cafe-talk.js 다시 씀 —', len(d['rush']), '러시 ·', len(d['reg']), '단골')

if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('export', 'import'):
        sys.exit(__doc__)
    (export if sys.argv[1] == 'export' else imp)(sys.argv[2])
