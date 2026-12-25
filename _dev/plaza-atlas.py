#!/usr/bin/env python3
"""왈왈광장 컷 묶음 — 견종 25마리의 몸 자세 9컷 + 걷기 6컷 + 앉은 정면 1컷을 견종마다 한 장으로(2026-12-25).

저장소 맨 위에서:
  python3 _dev/plaza-atlas.py                      # 앱용(기본 키 200점) → icons/plaza/<견종>.webp, plaza-data.js
  python3 _dev/plaza-atlas.py --unit 440 --out 폴더  # 영상용 큰 판(저장소에 넣지 않음 — _dev/plaza-video.mjs가 부른다)

컷 비율은 아지트(azit.html)와 같다: 앉은 정면 그림 = 키 1, 서기 = WALK_H(0.97), 나머지 = SOFT_PH 비율, 걷기 = WALK6 비율.
표는 azit.html에서 그대로 읽는다 — 아지트에서 고치면 여기도 다시 굽기만 하면 된다.
모든 컷은 발바닥(그림 아래 끝)이 바닥, 오른쪽을 보게 맞춘다(왼쪽을 보던 요크셔 응가 · 셸티 놀자는 뒤집는다).
"""
import argparse, json, os, re
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WALK_H = 0.97
POSES = ['stand', 'beg', 'bow', 'belly', 'sniff', 'growl', 'sleep', 'lie', 'poop']   # azit.html SOFT_PN 차례
FLIP = {('yorkie', 'poop'), ('sheltie', 'bow'), ('spitz', 'sleep'), ('chihuahua', 'sleep'), ('chihuahua_long', 'sleep')}

# 견종 이름 · 몸 크기(산책 연출 walk-lines.js PASS_DOGS 키를 무리로 섞었을 때 보기 좋게 누른 값) · 광장 차례(처음 나오는 차례)
BREEDS = [
    ('beagle', '비글', 58), ('corgi', '웰시코기', 54), ('maltese', '말티즈', 48), ('shiba', '시바', 60), ('golden', '골든 리트리버', 72),
    ('pom', '포메', 48), ('dachs', '닥스훈트', 50), ('bichon', '비숑', 50), ('bordercollie', '보더콜리', 66), ('chihuahua', '치와와', 44),
    ('jindo', '진돗개', 66), ('poodle', '푸들', 52), ('frenchie', '프렌치불독', 54), ('shihtzu', '시츄', 48), ('husky', '허스키', 72),
    ('yorkie', '요크셔테리어', 45), ('schnauzer', '슈나우저', 54), ('spitz', '스피츠', 56), ('cocker', '코카스파니엘', 58), ('minpin', '미니핀', 47),
    ('sheltie', '셰틀랜드 쉽독', 61), ('maltipoo', '말티푸', 50), ('greyhound', '그레이하운드', 74), ('chihuahua_long', '장모 치와와', 46), ('bedlington', '베들링턴', 62),
]
# 견종 차례에는 안 들어가는 한 장 — 색칠 전 스케치 강아지(처음 온 사람의 우리 개). 광장의 '우리 개 자리'에 앉는다
EXTRA = [('sketch', '우리 개', 60, 'sketch_golden', 'golden')]


def table(src, name):
    m = re.search(r'var ' + name + r' = \{(.*?)\};', src, re.S)
    return {k: [float(x) for x in v.split(',')] for k, v in re.findall(r'(\w+): \[([^\]]*)\]', m.group(1))}


def mend_minpin_sleep(im):
    """원본에서 오른쪽 귀 끝이 그림 밖으로 잘려 있다 — 귀 끝만 이어 그린다(원본 파일은 그대로)."""
    k, ext, w, h = 4, 30, im.width, im.height
    big = Image.new('RGBA', (ext * k, h * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)

    def tip(y0, y1, x, y, col):   # 위·아래 두 점에서 끝점으로 둥글게 모이는 조각
        q = lambda a, c, b, t: tuple((1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i] for i in (0, 1))
        up = [q((-1, y0), (x * 0.62, y0 + (y - y0) * 0.35), (x, y), t / 14) for t in range(15)]
        dn = [q((x, y), (x * 0.72, y + (y1 - y) * 0.42), (-1, y1), t / 14) for t in range(15)]
        d.polygon([(px * k, py * k) for px, py in up + dn], fill=col)
    edge, body = im.getpixel((w - 2, 141)), im.getpixel((w - 2, 160))
    tip(138, 184, 25, 150, edge[:3] + (255,))
    tip(146, 173.5, 12, 153, body[:3] + (255,))
    out = Image.new('RGBA', (w + ext, h), (0, 0, 0, 0))
    out.paste(im, (0, 0))
    out.paste(big.resize((ext, h), Image.LANCZOS), (w, 0))
    return out.crop((0, 0, w + 27, h))


MEND = {'minpin/pose9/sleep.webp': mend_minpin_sleep}


def load(path, h, flip):
    im = Image.open(path).convert('RGBA')
    fix = MEND.get('/'.join(path.replace(os.sep, '/').split('/')[-3:]))
    if fix:
        im = fix(im)
    w = max(1, round(im.width * h / im.height))
    # 미리 곱한 알파로 줄여야 가장자리에 검은·흰 테가 안 생긴다
    im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--unit', type=int, default=200, help='앉은 키(키 1)의 점 수')
    ap.add_argument('--out', default=ROOT, help='만들 곳(기본: 저장소)')
    ap.add_argument('--quality', type=int, default=62)
    a = ap.parse_args()
    src = open(os.path.join(ROOT, 'azit.html'), encoding='utf-8').read()
    PH, W6 = table(src, 'SOFT_PH'), table(src, 'WALK6')
    out = os.path.join(a.out, 'icons', 'plaza')
    os.makedirs(out, exist_ok=True)
    meta, total = {}, 0
    for bid, name, tall, art, ph in [(b, n, t, b, b) for b, n, t in BREEDS] + EXTRA:
        base = os.path.join(ROOT, 'icons', 'soft', art)
        cuts = [('sit', load(os.path.join(ROOT, 'icons', 'soft', 'dex', art + '.webp'), a.unit, False))]
        for i, p in enumerate(POSES):
            h = round(a.unit * WALK_H * PH[ph][i] / PH[ph][0])
            cuts.append((p, load(os.path.join(base, 'pose9', p + '.webp'), h, (bid, p) in FLIP)))
        for j in range(6):
            cuts.append(('w%d' % j, load(os.path.join(base, 'walk6', '%d.webp' % j), round(a.unit * WALK_H * W6[ph][j]), False)))
        # 키 큰 컷부터 줄 세우기(한 줄 = 가로 최대) — 컷 사이 3점 띄움(줄여 그릴 때 옆 컷이 번지지 않게)
        gap, maxw = 3, a.unit * 6
        order = sorted(cuts, key=lambda c: -c[1].height)
        x = y = rowh = 0
        W = 0
        pos = {}
        for n, im in order:
            if x and x + im.width > maxw:
                x, y, rowh = 0, y + rowh + gap, 0
            pos[n] = (x, y, im.width, im.height)
            x += im.width + gap
            W, rowh = max(W, x - gap), max(rowh, im.height)
        sheet = Image.new('RGBA', (W, y + rowh), (0, 0, 0, 0))
        for n, im in cuts:
            sheet.paste(im, pos[n][:2])
        f = os.path.join(out, bid + '.webp')
        sheet.save(f, 'WEBP', quality=a.quality, alpha_quality=75, method=6)
        total += os.path.getsize(f)
        meta[bid] = {'name': name, 'size': round((tall / 58) ** 0.62, 3), 'cuts': {n: list(pos[n]) for n, _ in cuts}}
    with open(os.path.join(a.out, 'plaza-data.js'), 'w', encoding='utf-8') as fp:
        fp.write('// 왈왈광장 강아지 컷 자리표 — _dev/plaza-atlas.py가 만든다(손으로 고치지 말 것).\n'
                 '// unit = 앉은 키 1의 점 수, cuts = 컷 이름 → [x, y, 가로, 세로]. 모든 컷은 오른쪽을 보고, 아래 끝이 발바닥.\n'
                 'window.PLAZA_DATA = {\n  unit: %d,\n  order: %s,\n  breeds: {\n' % (a.unit, json.dumps([b[0] for b in BREEDS])))
        fp.write(',\n'.join('    %s: %s' % (k, json.dumps(v, ensure_ascii=False, separators=(',', ':'))) for k, v in meta.items()))
        fp.write('\n  }\n};\n')
    print('견종 %d · 컷 %d · %.0fKB' % (len(meta), sum(len(m['cuts']) for m in meta.values()), total / 1024))


if __name__ == '__main__':
    main()
