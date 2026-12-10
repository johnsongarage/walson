# 모노 테마(2026-12-09 가르시아 "앱 전체를 모노 톤으로 — 테마로 하나 추가 · 미니멀리즘 · 버튼 r값 줄이고 · 두꺼운 글꼴 말고 · 모든 페이지 싹다")
# — 화면마다 <style>에 박힌 것을 모노일 때만 덮어쓰는 theme-mono.css를 만든다.
#
# 화면 색(theme.js)은 CSS 변수만 바꾸니, 화면에 직접 박힌 것은 여기서 덮는다(theme-black.py와 같은 길):
#   - 색: 색이 있는 색(노랑·분홍·남색 …)을 같은 밝기의 회색으로(밝기를 지키니 글씨 대비도 그대로)
#   - 모서리: 둥근 값을 줄임(동그라미 50%는 그대로 — 사진·점) — 8px 아래 그대로, 그 위는 4~6px
#   - 굵기: 600 넘는 것은 모두 500(Medium)까지 — 위계는 크기로
#   - 선: 2px 넘는 테두리는 1px(뉴브루탈 두꺼운 선 → 가는 선)
#   - 그림자: 흐림 없이 아래로 떨어진 그림자(로고 같은 버튼)는 뺌, 흐린 그림자는 색만 회색으로
#   - 글꼴: 화면마다 정한 글꼴은 theme.js 모노 규칙이 한꺼번에 덮는다(여기선 안 함)
# 의미가 있는 색(인사 신호 pet-signs.css)은 건드리지 않는다. 캔버스·WebGL·사진 그림은 CSS가 아니라 그대로.
#
# 쓰는 법: 화면 <style>을 고쳤거나 새 화면을 만들면 저장소 맨 위에서
#   python3 _dev/theme-mono.py      (pip tinycss2)
# 를 돌려 theme-mono.css를 다시 만들고, 모노로 그 화면을 열어 본다. "손으로 고친 것" 아래는 그대로 남는다.
import os, re, sys, importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('tb', os.path.join(ROOT, '_dev', 'theme-black.py'))
tb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tb)
tinycss2 = tb.tinycss2

OUT = os.path.join(ROOT, 'theme-mono.css')
MARK = '/* ===== 손으로 고친 것 — 아래는 다시 만들어도 그대로 남는다 ===== */'
P = 'html[data-palette="mono"]'
COLOR_RE = tb.COLOR_RE

def gray_of(r, g, b):
    # 같은 밝기(상대 휘도)의 회색 — 글씨·바탕 대비가 색 테마와 같게 남는다
    y = tb.lum((r, g, b))
    v = 12.92 * y if y <= 0.0031308 else 1.055 * (y ** (1 / 2.4)) - 0.055
    return int(round(max(0, min(1, v)) * 255))

# 왈슨 모노(12/10 — 기본 테마): 회색 대신 같은 밝기의 따뜻한 색(진갈색 → 크림 → 흰색 길 위)으로. theme-wmono.css를 만들 때만
WARM = False
RAMP = ['#000000', '#2c2018', '#6b5a46', '#a8957a', '#e7dbc3', '#f6eedb', '#ffffff']
def _lin(v):
    v /= 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
def _srgb(v):
    v = 12.92 * v if v <= 0.0031308 else 1.055 * (v ** (1 / 2.4)) - 0.055
    return int(round(max(0, min(1, v)) * 255))
RAMP_L = [[_lin(int(h[i:i + 2], 16)) for i in (1, 3, 5)] for h in RAMP]
RAMP_Y = [0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] for c in RAMP_L]
def warm_of(r, g, b):
    # 같은 상대 휘도 — 선형 빛에서 섞으면 휘도도 그대로 선형이라 대비가 모노와 같다
    y = tb.lum((r, g, b))
    for i in range(len(RAMP) - 1):
        if RAMP_Y[i] <= y <= RAMP_Y[i + 1]:
            t = (y - RAMP_Y[i]) / ((RAMP_Y[i + 1] - RAMP_Y[i]) or 1)
            return tuple(_srgb(RAMP_L[i][k] + (RAMP_L[i + 1][k] - RAMP_L[i][k]) * t) for k in range(3))
    return (255, 255, 255)

def night_of(r, g, b):
    # 어두운 남색·밤하늘 색(파랑이 빨강보다 뚜렷이 많고 어두움) — 왈슨 모노에서도 그대로 둔다
    return b > r + 12 and b >= g and tb.lum((r, g, b)) < 0.08

def to_gray(c):
    r, g, b, a = tb.parse(c)
    if max(r, g, b) - min(r, g, b) < 10: return None   # 이미 회색
    if WARM and night_of(r, g, b): return c   # 12/10 가르시아 "갈색이 배경에 깔려 글씨·이모티콘과 겹쳐" — 밤 남색 판(하늘·산책 끝 기록 판)은 갈색으로 바꾸지 않고 남색 그대로
    if WARM: rr, gg, bb = warm_of(r, g, b)
    else: rr = gg = bb = gray_of(r, g, b)
    if a < 1: return 'rgba(%d, %d, %d, %.2f)' % (rr, gg, bb, a)
    return '#%02x%02x%02x' % (rr, gg, bb)

def map_colors(val):
    plain = tb.strip_var(val)
    if not COLOR_RE.search(plain): return None
    changed = False
    def rep(m):
        nonlocal changed
        try: new = to_gray(m.group(0))
        except Exception: new = None
        if new is None: return m.group(0)
        changed = True
        return new
    parts = re.split(r'(var\([^()]*(?:\([^()]*\))*[^()]*\))', val)   # var(…) 안 기본값은 그대로
    out = ''.join(p if p.startswith('var(') else COLOR_RE.sub(rep, p) for p in parts)
    return out if changed else None

def split_top(val):
    out, depth, cur = [], 0, ''
    for ch in val:
        if ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur)
    return [s.strip() for s in out]

LEN = re.compile(r'^-?[\d.]+(px|em|rem)?$')
def map_shadow(val):
    if re.fullmatch(r'\s*var\([^()]*\)\s*', val): return None   # 값 전체가 변수면 모름
    v = val.replace('!important', '').strip()
    if v in ('none', 'inherit', 'initial', 'unset'): return None
    keep, changed = [], False
    for layer in split_top(v):
        toks = re.sub(r'(rgba?\([^)]*\)|var\([^)]*\))', lambda m: m.group(0).replace(' ', ''), layer).split()
        lens = [t for t in toks if LEN.match(t)]
        inset = 'inset' in toks
        nums = [float(re.sub(r'[a-z]+$', '', t)) for t in lens]
        # 흐림 0 · 위아래로 떨어진 단단한 그림자(로고 같은 주 버튼) → 뺌
        if not inset and len(nums) >= 2 and (len(nums) < 3 or nums[2] == 0) and nums[1] > 0 and (len(nums) < 4 or nums[3] == 0):
            changed = True
            continue
        g = map_colors(layer)
        if g: changed = True
        keep.append(g or layer)
    if not changed: return None
    return ', '.join(keep) if keep else 'none'

def map_radius(val):
    v = val.replace('!important', '').strip()
    if '%' in v or 'var(' in v or 'calc(' in v: return None
    toks = v.split()
    out, changed = [], False
    for t in toks:
        if t == '/': out.append(t); continue
        m = re.match(r'^([\d.]+)(px|em|rem)$', t)
        if not m: out.append(t); continue
        px = float(m.group(1)) * (16 if m.group(2) != 'px' else 1)
        if px < 8: out.append(t); continue
        new = 4 if px < 14 else 6
        out.append('%dpx' % new); changed = True
    return ' '.join(out) if changed else None

def map_weight(val):
    v = val.replace('!important', '').strip()
    table = {'900': '500', '800': '500', '700': '500', 'bold': '500', 'bolder': '500', '600': '500'}
    return table.get(v)

WIDTH = re.compile(r'(?<![\w.-])([2-9](?:\.\d+)?)px(?=\s+(?:solid|dashed|dotted|double))')
def map_border(prop, val):
    out = map_colors(val) or val
    if prop in ('border', 'border-top', 'border-right', 'border-bottom', 'border-left', 'outline'):
        out = WIDTH.sub('1px', out)
    elif prop in ('border-width', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'outline-width'):
        out = re.sub(r'(?<![\w.])[2-9](?:\.\d+)?px', '1px', out)
    return out if out != val else None

def map_value(prop, val):
    if 'url(' in val: return None
    if prop.startswith('--'):
        if prop in tb.THEME_VARS: return None
        return map_colors(val) if COLOR_RE.fullmatch(val.strip()) else None
    if prop in ('box-shadow', 'text-shadow'): return map_shadow(val)
    if prop.startswith('border') and 'radius' in prop: return map_radius(val)
    if prop == 'font-weight': return map_weight(val)
    if prop == 'font' : return None
    if (prop.startswith('border') and 'radius' not in prop and 'image' not in prop) or prop.startswith('outline'): return map_border(prop, val)
    if prop in ('background', 'background-color', 'background-image', 'color', 'fill', 'stroke', 'caret-color',
                '-webkit-text-fill-color', 'text-decoration-color', 'accent-color') or prop.startswith('border') or prop.startswith('outline'):
        return map_colors(val)
    return None

def scope(sel, page):
    pre = (P + '[data-wm]' if WARM else P) + ('[data-page="%s"]' % page if page else '')
    out = []
    for s in sel.split(','):
        s = s.strip()
        if s in (':root', 'html'): out.append(pre)
        elif s.startswith(':root'): out.append(pre + s[5:])
        elif s.startswith('html'): out.append(pre + s[4:])
        else: out.append(pre + ' ' + s)
    return ', '.join(out)

def covers(short, prop):
    # 묶음 속성이 덮는 낱 속성 — border는 모서리(border-radius)·border-image를 덮지 않는다
    if not prop.startswith(short + '-'): return False
    if short == 'border': return 'radius' not in prop and 'image' not in prop
    return short in ('background', 'outline', 'font', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-width', 'border-color', 'border-style')

def last_only(decls):
    # 같은 화면에서 같은 선택자·같은 속성을 뒤에서 다시 적었으면 앞의 것은 버린다(12/10 가르시아 "기어·선물 박스가 안 고쳐져" —
    # 아지트 .shell·.setbtn·.sheet는 12/09에 뒤에서 테두리를 없앴는데, 앞의 굵은 테를 !important로 옮겨 적어 모노에서 테가 되살아났다).
    # 묶음 속성(border·background·outline …)을 뒤에서 다시 적으면 앞의 낱 속성(border-top …)도 버린다.
    out = []
    for d in decls:
        media, sel, prop, val = d
        out = [e for e in out if not (e[0] == media and e[1] == sel and (e[2] == prop or covers(prop, e[2])))]
        out.append(d)
    return out

def collect(css, page):
    global WARM
    blocks = {}
    rows = []
    for media, sel, prop, val in tb.walk(tinycss2.parse_stylesheet(css, skip_comments=True, skip_whitespace=True)):
        for one in sel.split(','):
            rows.append((media, one.strip(), prop, val))
    for media, sel, prop, val in last_only(rows):
        if sel.startswith('@') or 'from' == sel or 'to' == sel or re.match(r'^[\d.]+%', sel): continue   # 움직임 단계
        if media and media.startswith('@keyframes'): continue
        if WARM:
            WARM = False; gray = map_value(prop, val); WARM = True
            new = map_value(prop, val)
            if new is None or new == gray: continue   # 색이 없는 것(모서리·굵기·선 굵기)은 theme-mono.css 그대로
        else:
            new = map_value(prop, val)
        if new is None: continue
        key = (media, scope(sel, page))
        blocks.setdefault(key, []).append('%s: %s !important' % (prop, new) if not prop.startswith('--') else '%s: %s' % (prop, new))
    return blocks

def main():
    global WARM
    pages = sorted(f for f in os.listdir(ROOT) if f.endswith('.html') and 'theme.js?v=' in open(os.path.join(ROOT, f), encoding='utf-8').read())
    out = ['/* 모노 테마(theme.js "mono")일 때만 — 화면마다 박힌 색·둥근 모서리·굵기·그림자를 모노·미니멀로 덮어쓴다.',
           '   위쪽은 _dev/theme-mono.py가 만든다(손대지 말고 다시 만들기). 손으로 고칠 것은 맨 아래 표시 밑에.',
           '   글꼴·버튼 같은 모든 화면 공통 규칙은 theme.js 모노 블록(M). */', '']
    count = 0
    for f in pages + ['walk-screen.css']:
        text = open(os.path.join(ROOT, f), encoding='utf-8').read()
        page = f[:-5] if f.endswith('.html') else None
        css = '\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', text, flags=re.S)) if f.endswith('.html') else text
        blocks = collect(css, page)
        if not blocks: continue
        out.append('/* ' + f + ' */')
        for (media, sel), decls in blocks.items():
            rule = '%s { %s; }' % (sel, '; '.join(decls))
            out.append('%s { %s }' % (media, rule) if media else rule)
            count += len(decls)
        out.append('')
    manual = ''
    if os.path.exists(OUT):
        old = open(OUT, encoding='utf-8').read()
        if MARK in old: manual = old.split(MARK, 1)[1]
    open(OUT, 'w', encoding='utf-8').write('\n'.join(out) + '\n' + MARK + (manual if manual else '\n'))
    print('theme-mono.css:', count, 'declarations from', len(pages), 'pages')
    # 왈슨 모노(data-wm) — 회색으로 바꾼 색만 따뜻한 같은 밝기로. 왈슨 모노를 고른 기기만 theme-mono.css 뒤에 받는다
    WARM = True
    out = ['/* 왈슨 모노(theme.js "wmono" — 모노 모양 + 크림·노랑·진갈색, 12/10 기본 테마)일 때만 — theme-mono.css가 회색으로 바꾼 색을',
           '   같은 밝기의 따뜻한 색(진갈색 → 크림)으로. _dev/theme-mono.py가 같이 만든다(손대지 말고 다시 만들기). */', '']
    count = 0
    for f in pages + ['walk-screen.css']:
        text = open(os.path.join(ROOT, f), encoding='utf-8').read()
        page = f[:-5] if f.endswith('.html') else None
        css = '\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', text, flags=re.S)) if f.endswith('.html') else text
        blocks = collect(css, page)
        if not blocks: continue
        out.append('/* ' + f + ' */')
        for (media, sel), decls in blocks.items():
            rule = '%s { %s; }' % (sel, '; '.join(decls))
            out.append('%s { %s }' % (media, rule) if media else rule)
            count += len(decls)
        out.append('')
    open(os.path.join(ROOT, 'theme-wmono.css'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    WARM = False
    print('theme-wmono.css:', count, 'declarations')

if __name__ == '__main__':
    main()
