#!/usr/bin/env python3
"""강아지 소리 자르기 (2026-12-29) — 가르시아가 구해 온 Pixabay 소리 24개(16 + 저녁에 5 + 밤에 3) → sounds/dog/<이름>.mp3

저장소 맨 위에서:  python3 _dev/dog-sound-cut.py <원본 mp3가 있는 폴더> [이름 …]
원본은 저장소에 두지 않는다(통째로 다시 나눠 주는 꼴이 됨) — 파일 이름 끝의 번호가 Pixabay 번호라 다시 받을 수 있다.
한 줄: 이름, 원본 이름의 한 토막, 시작초, 끝초, 맞출 꼭대기 크기(dB). 쓰는 쪽은 dog-sound.js.
"""
import glob, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUTS = [
    # 이어 도는 것(걷기·숨)
    ('walk',   'dogs-walking-96801',            4.0, 10.1,  -6),   # 걷는 발소리
    ('pant',   'dog-pant-352686',               0.1,  7.6,  -6),   # 헥헥
    ('breath', 'dog-breathing-70540',           0.3,  8.3, -12),   # 엎드려 쉬는 숨
    # 한 번 나는 것
    ('shake',  'dog-shake-41072',               0.72, 1.92, -3),   # 부르르 털기
    ('lick',   'dog-licking-feet-66411',        6.0, 10.0,  -8),   # 발 핥기
    ('drink',  'dog-drinking-20232',            1.4,  7.4,  -6),   # 물 마시기
    ('growl1', 'dog-growl-61002',               5.7,  9.9,  -4),   # 으르렁(길게)
    ('growl2', 'dog-growls-71962',             19.7, 22.75, -4),   # 으르렁(짧게)
    ('snarl',  'dog-barking-and-growling-03',   0.15, 2.1,  -3),   # 으르렁대다 짖기
    ('bark1',  'dog-bark-type-08-293287',       0.02, 0.62, -3),   # 컹(한 번)
    ('bark2',  'small-dog-352852',              0.06, 0.88, -3),   # 작은 개 왈왈
    ('yap1',   'friendly-small-dog-bark-1',     0.02, 0.9,  -4),   # 반가운 짖음
    ('yap2',   'friendly-small-dog-bark-2',     0.0,  0.98, -4),   # 반가운 짖음 둘
    ('far',    'dog-barking-distantly-478366',  0.0,  1.15, -8),   # 멀리서 짖는 소리
    ('whine1', 'dog-whining-07-367323',         0.25, 2.05, -6),   # 낑낑(세 번)
    ('whine2', 'dog-whining-07-367323',         3.0,  4.8,  -6),   # 낑낑(두 번)
    ('cry',    'dog-crying-05-367321',          0.85, 3.9,  -5),   # 크게 우는 소리
    # 12/29 저녁에 더 받은 다섯 — 둘레 소리(이어 돈다)와 킁킁
    ('wind',   'wind-in-trees-117477',         12.0,  52.0, -10),  # 나뭇잎 스치는 바람 — 늘 깔린다
    ('owl',    'owl-hooting-48028',             0.35,  5.3, -8),   # 부엉이 두 번 — 밤에 가끔
    ('sniff1', 'sniffing-dog-102739',           1.55,  1.93, -5, 'highpass=f=150'),   # 킁킁(두 번) — 콧바람이 마이크에 부딪힌 낮은 소리가 거의 다라 그 아래는 덜어 낸다
    ('sniff2', 'sniffing-dog-102739',           1.93,  2.32, -5, 'highpass=f=150'),   # 킁킁(두 번) 둘
    # 12/29 밤에 더 받은 셋 — 사람 하품 둘 · 재채기. 개 소리처럼 들리게 높이를 올리고(빨리 돌림) 길이는 조금 늘린다. 끝의 숫자 = 길이가 줄어드는 배수
    # 새 — 띄엄띄엄(12/29 밤 "새는 띄엄띄엄 우는 녹음으로 바꿔줘"): 이어 도는 새소리 둘(day · chirp)을 빼고, 같은 녹음에서 앞뒤가 조용한 한 마디씩만 잘라 시안이 몇 초에 한 번 낸다
    ('bird1',  'birds-19624',                   16.38,  17.94, -8, 'highpass=f=1200'),
    ('bird2',  'birds-19624',                   31.94,  33.90, -8, 'highpass=f=1200'),
    ('bird3',  'birds-19624',                   78.22,  79.80, -8, 'highpass=f=1200'),
    ('bird4',  'birds-19624',                  100.50, 102.78, -8, 'highpass=f=1200'),
    ('bird5',  'birds-19624',                  151.50, 154.14, -8, 'highpass=f=1200'),
    ('bird6',  'birds-19624',                   66.84,  70.14, -8, 'highpass=f=1200'),
    ('yawn1',  'a-yawn-7011',                   2.0,   2.85, -6, 'aresample=44100,asetrate=44100*1.5,aresample=44100,atempo=0.7,highpass=f=150', 1.5 * 0.7),    # 하품 — 올라갔다 내려오는 높은 소리(1.5배 높게)
    ('yawn2',  'male-yawn-effect-376879',       0.2,   1.5,  -6, 'aresample=44100,asetrate=44100*1.9,aresample=44100,atempo=0.8,highpass=f=150', 1.9 * 0.8),    # 하품 둘 — 내려가는 소리(1.9배 높게)
    # 1/2 만지기 시안(touch-sian.html) — 가르시아가 더 받은 Pixabay 셋. 쓰는 소리는 붓질 녹음, 코 고는 숨은 한 번씩 잘라 배가 부풀 때 낸다
    ('stroke', 'slowpaintstrokes_1-2-91568',    0.1,    3.66, -8, 'highpass=f=180,lowpass=f=6500'),
    ('snore1', 'sleeping-dog-2-19073',         16.3,   17.65, -8, 'highpass=f=110'),
    ('snore2', 'sleeping-dog-2-19073',         19.55,  20.95, -8, 'highpass=f=110'),
    ('snore3', 'sleeping-dog-2-19073',         23.1,   24.55, -8, 'highpass=f=110'),
    ('snore4', 'sleeping-dog-2-19073',         26.35,  27.85, -8, 'highpass=f=110'),
    ('snort',  'dog-snoring-82371',             4.66,   5.62, -8, 'highpass=f=110'),   # 드르렁 — 몇 번에 한 번
]
src, only = sys.argv[1], sys.argv[2:]   # 뒤에 이름을 적으면 그것만 자른다
os.makedirs(os.path.join(ROOT, 'sounds/dog'), exist_ok=True)
for name, key, a, b, peak, *more in CUTS:
    if only and name not in only: continue
    m = [f for f in glob.glob(os.path.join(src, '*.mp3')) if key in f]
    assert len(m) == 1, (key, m)
    d = b - a
    base = ['ffmpeg', '-hide_banner', '-nostdin', '-ss', str(a), '-t', str(d), '-i', m[0], '-ac', '1', '-ar', '44100']
    dd = d / (more[1] if len(more) > 1 else 1)   # 다듬은 뒤의 길이
    fade = (more[0] if more else 'highpass=f=70') + ',afade=t=in:d=0.03,afade=t=out:st=%.3f:d=0.1' % (dd - 0.1)
    out = subprocess.run(base + ['-af', fade + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    mx = float(re.search(r'max_volume: ([-0-9.]+) dB', out).group(1))
    dst = os.path.join(ROOT, 'sounds/dog', name + '.mp3')
    subprocess.run(base + ['-y', '-loglevel', 'error', '-af', fade + ',volume=%.2fdB' % (peak - mx), '-c:a', 'libmp3lame', '-b:a', '72k', dst], check=True)
    print('%-7s %5.2fs  %+5.1fdB  %6d' % (name, d, peak - mx, os.path.getsize(dst)))
