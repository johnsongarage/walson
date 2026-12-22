# 주소 옮기기 — johnsongarage.co.kr/walson → walson.co.kr (2026-12-22 가르시아 "이전 준비 지금 시작해").
# 저장소 맨 위에서: python3 _dev/move-domain.py — 여러 번 돌려도 같은 결과. main에 새로 들어온 옛 주소를 잡으려고 합치기 직전에 한 번 더 돌린다.
# 손으로 고친 곳은 건드리지 않는다(KEEP): 옛 주소를 일부러 남긴 파일(옛 QR 읽기·옛 주소 넘김·서버 허용 목록·토큰 주의).
import subprocess
KEEP = {'_dev/move-domain.py', 'shop-visits.js', 'site-config.js', 'spot-github.js',
        'supabase/functions/dog-sheet/index.ts', 'supabase/functions/weather/index.ts'}
PAIRS = [('johnsongarage.co.kr/walson', 'walson.co.kr'), ("'johnsongarage.co.kr'", "'walson.co.kr'")]
files = subprocess.run(['git', 'grep', '-lI', 'johnsongarage.co.kr'], capture_output=True, text=True).stdout.split('\n')
n = 0
for f in filter(None, files):
    if f in KEEP: continue
    s = t = open(f, encoding='utf-8', newline='').read()
    for a, b in PAIRS: t = t.replace(a, b)
    if t != s:
        open(f, 'w', encoding='utf-8', newline='').write(t); n += 1
print(n, '개 파일을 새 주소로')
