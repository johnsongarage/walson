# 첫 화면 집 밑 잔디 마당 그림(12/28 가르시아 "잔디 마당으로 넣기") → icons/first-star/yard.svg
# 저장소 맨 위에서 python3 _dev/first-yard.py. 좌표는 ex_full.webp(800×664)와 같고, 놓는 자리는 first-star.html .ex .yd (viewBox를 바꾸면 거기 %도). 그림을 바꾸면 ?v=를 올린다.
import random
random.seed(11)
K = .484            # 집 바닥 모서리 기울기(그림에서 잰 값)
CX, HY = 400, 468   # 집 바닥 양옆 모서리 높이
M, CY = 100, 494    # 마당이 집보다 옆으로 나온 만큼 · 마당은 26 앞으로
L = '#5b4636'
def dia(w, cy):
    h = w * K
    return f'{CX-w:.0f},{cy} {CX},{cy+h:.0f} {CX+w:.0f},{cy} {CX},{cy-h:.0f}'
def front(side, t, q):   # side 0 왼쪽·1 오른쪽, t 0 옆 모서리·1 앞 모서리, q 0 집 쪽·1 마당 끝
    w = 400 + M * q; cy = HY + (CY - HY) * q; x = w * (1 - t)
    return CX + (x if side else -x), cy + w * K * t
W = 400 + M; B = CY + W * K; o = []
o.append(f'<polygon points="{dia(W+8, CY+34)}" fill="#3b271a" opacity=".34" filter="url(#b)"/>')
o.append(f'<path d="M{CX-W} {CY}L{CX} {B:.0f}L{CX+W} {CY}v18L{CX} {B+20:.0f}L{CX-W} {CY+18}z" fill="#b99a78" stroke="{L}" stroke-width="3.5" stroke-linejoin="round"/>')
o.append(f'<path d="M{CX} {B:.0f}L{CX+W} {CY}v18L{CX} {B+20:.0f}z" fill="#9c7d5f" opacity=".7"/>')
o.append(f'<polygon points="{dia(W, CY)}" fill="#86b85c" stroke="{L}" stroke-width="3.5" stroke-linejoin="round"/>')
o.append(f'<polygon points="{dia(W-9, CY)}" fill="#9bc96c"/>')
for s, t, q, r in ((0, .5, .55, 34), (0, .86, .6, 30), (1, .3, .6, 36), (1, .66, .55, 32)):   # 밝은 잔디 얼룩
    x, y = front(s, t, q); o.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r}" ry="{r*.3:.0f}" fill="#aed681" opacity=".8"/>')
o.append(f'<polygon points="{dia(412, HY+10)}" fill="#4c7034" opacity=".4"/>')
for q, t, r in ((.24, .60, 16), (.54, .575, 19), (.84, .55, 17)):   # 디딤돌
    x, y = front(0, t, q); o.append(f'<ellipse cx="{x:.0f}" cy="{y+4:.0f}" rx="{r}" ry="{r*.5:.1f}" fill="#6f7f58"/><ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r}" ry="{r*.5:.1f}" fill="#e9e0d0" stroke="{L}" stroke-width="2.2"/>')
for i in range(44):   # 풀
    s = i % 2; t = random.uniform(.06, .97); q = random.uniform(.3, .92)
    if s == 0 and .52 < t < .74: continue
    x, y = front(s, t, q); c = '#5f9440' if i % 3 else '#cbe79d'
    o.append(f'<path d="M{x-7:.0f} {y-7:.0f}q5 1 6 8q-1-9 2-14q2 7 1 14q2-7 6-8" fill="none" stroke="{c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')
for s, t, q, c in ((0, .27, .62, '#f5a3a8'), (0, .33, .85, '#fff3d8'), (0, .39, .55, '#ffd66e'), (0, .85, .8, '#f5a3a8'), (0, .91, .55, '#fff3d8'), (1, .38, .7, '#f5a3a8'), (1, .45, .9, '#ffd66e'), (1, .5, .6, '#fff3d8'), (1, .77, .85, '#f5a3a8'), (1, .83, .62, '#ffd66e')):
    x, y = front(s, t, q)
    o.append(f'<path d="M{x:.0f} {y:.0f}v-14" stroke="#5f9440" stroke-width="2.8" stroke-linecap="round"/><circle cx="{x:.0f}" cy="{y-19:.0f}" r="7.5" fill="{c}" stroke="{L}" stroke-width="2"/><circle cx="{x:.0f}" cy="{y-19:.0f}" r="2.3" fill="{L}" opacity=".55"/>')
def bush(x, y, k):
    p = 'M-38 0C-50-10-44-28-30-28C-30-46-6-52 2-40C14-50 34-42 32-26C48-26 50-6 38 0Q0 9-38 0z'
    return f'<g transform="translate({x:.0f} {y:.0f}) scale({k})"><path d="{p}" fill="#79ab54" stroke="{L}" stroke-width="3.2" stroke-linejoin="round"/><path d="M-28-24C-26-40-8-44 0-34C12-43 26-37 27-25C12-31 4-22-4-25C-14-29-20-20-28-24z" fill="#a3cf75"/><path d="M-22-9q5 4 10 0M6-12q5 4 10 0M-6-3q4 3 8 0" fill="none" stroke="#4f8036" stroke-width="2.4" stroke-linecap="round"/></g>'
for s, t, q, k in ((0, .03, .5, 1.05), (0, .13, .6, .7), (1, .03, .5, 1.05), (1, .14, .62, .8), (1, .22, .5, .55)):   # 옆 모서리 덤불
    x, y = front(s, t, q); o.append(bush(x, y + 6, k))
open('icons/first-star/yard.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 400 1020 400" width="1020" height="400"><defs><filter id="b" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="11"/></filter></defs>' + ''.join(o) + '</svg>\n')
