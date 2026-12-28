# 앱 글꼴 줄이기 — Pretendard 가변 글꼴 하나(굵기 전부)를 자주 쓰는 글자만 남긴 파일 + 드문 글자 조각들로 나눈다.
# 왜: 굵기마다 한글 전체(0.8MB)를 받아 첫 화면에서만 4.6MB였다. 이제 0.5MB 한 번, 드문 글자는 화면에 나올 때만.
# 쓰는 법(저장소 맨 위에서): npm pack pretendard@1.3.9 로 푼 폴더를 주고, pip install fonttools brotli
#   python3 _dev/font-pretendard.py <package 폴더>   → vendor/pretendard/ (다시 뽑으면 아래 V와 화면들의 pretendard.css?v= 를 올린다)
# 글자를 새로 써도 다시 뽑을 필요는 없다 — 자주 쓰는 파일에 없으면 조각에서 저절로 온다.
import sys, glob, os
from concurrent.futures import ProcessPoolExecutor
from fontTools.ttLib import TTFont
from fontTools import subset
V, OUT = '1', 'vendor/pretendard/'
SRC = os.path.join(sys.argv[1], 'dist/web/variable/woff2/PretendardVariable.woff2') if len(sys.argv) > 1 else ''

def runs(cs):
    out, cs = [], sorted(cs)
    for c in cs:
        if out and c == out[-1][1] + 1: out[-1][1] = c
        else: out.append([c, c])
    return ','.join('U+%x' % a if a == b else 'U+%x-%x' % (a, b) for a, b in out)

def make(job):
    name, cs = job
    o = subset.Options(); o.flavor = 'woff2'
    f = subset.load_font(SRC, o); s = subset.Subsetter(o); s.populate(unicodes=cs); s.subset(f)
    for r in f['name'].names:   # OFL — 고친 글꼴은 원래 이름(Pretendard)을 달지 않는다. 화면(CSS)에서 부르는 이름만 그대로
        if r.nameID in (1, 3, 4, 6, 16, 25): f['name'].setName('WalsonSans' if r.nameID in (6, 25) else 'Walson Sans', r.nameID, r.platformID, r.platEncID, r.langID)
    subset.save_font(f, OUT + name + '.woff2', o)
    return name, os.path.getsize(OUT + name + '.woff2'), len(cs)

if __name__ == '__main__':
    cm = set(TTFont(SRC).getBestCmap())
    ks = {ord(bytes([a, b]).decode('euc-kr')) for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}   # 표준 한글 2,350자
    used = set()
    for p in sum((glob.glob('*.' + e) for e in ('html', 'js', 'css', 'json')), []): used |= set(map(ord, open(p, encoding='utf-8', errors='ignore').read()))
    core = cm & (ks | used | set(range(0x20, 0x250)) | set(range(0x2000, 0x2070)) | set(range(0x3131, 0x3164)))
    rest = cm - core; hang = sorted(c for c in rest if 0xAC00 <= c <= 0xD7A3); N = 10; k = -(-len(hang) // N)
    jobs = [('core', core), ('etc', rest - set(hang))] + [('h%d' % i, set(hang[i * k:(i + 1) * k])) for i in range(N)]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(make, jobs): print(*r)
    css = '/* Pretendard(길형진, SIL OFL 1.1 — LICENSE.txt)를 줄인 것. _dev/font-pretendard.py가 만든다 — 손으로 고치지 않는다 */\n'
    for n, cs in jobs: css += "@font-face{font-family:'Pretendard';font-weight:45 930;font-display:swap;src:url(%s.woff2?v=%s) format('woff2');unicode-range:%s}\n" % (n, V, runs(cs))
    open(OUT + 'pretendard.css', 'w', encoding='utf-8').write(css)
