# 12/07 가르시아 "강아지 네온사인만 떼고 온오프 하면서 켜졌다 꺼지는 형태로" → "선글라스 낀 강아지가 칵테일 한잔 권하는 느낌" —
# 검정 바탕으로 받은 네온(sian-ref/softcartoon/new/neon_cocktail_black.webp, 정면)을 오려 켠 그림·끈 그림 두 장을 같은 칸으로 만든다.
#  · 유리관만: 밝기(가장 큰 채널) 140~190을 투명 → 불투명으로(바깥 번짐·투명 클립·잔 옆 갈고리 선·그림 AI 별 표시는 빠짐)
#  · 선글라스: 받은 그림은 알이 비어 있어 테 안쪽 구멍을 짙은 알로 채움
#  · 켠 그림 = 관 + 관 색으로 번진 빛(앱 벽 위에서 은은하게) · 끈 그림 = 관 색을 빼 옅은 유리 + 번짐 없음
#  · 벽 각도: 정면 그림을 오른쪽 벽용으로(오른쪽이 2:1로 내려가게, y' = y + 0.5x) — 왼쪽 벽에선 앱이 뒤집음(face R)
# → icons/soft/new/neon_chihuahua.webp(켠) · neon_chihuahua_off.webp(끈) · 점 칸 _pic.png 둘
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'sian-ref', 'softcartoon', 'new', 'neon_cocktail_black.webp')
OUT = os.path.join(ROOT, 'icons', 'soft', 'new')
PIC_W = 34                      # 방 점 폭(예전 네온 32 — 기울이면 조금 넓어짐)

rgb = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W = rgb.shape[:2]
mx = rgb.max(2)
al = np.clip((mx - 140) / 50, 0, 1)
al[1800:, 1800:] = 0                                    # 별 표시
al[1370:1530, 870:935] = 0                              # 잔 옆 갈고리 선(무엇인지 안 읽혀서)
lab, n = ndi.label(al > 0.3)                            # 부스러기 빼기
sz = ndi.sum(np.ones_like(al), lab, range(1, n + 1))
al[~np.isin(lab, 1 + np.nonzero(sz > 300)[0])] = 0
col = np.clip(rgb * (255 / np.maximum(mx, 1))[..., None], 0, 255)   # 관 색(밝기 끌어올림)
# 크림 벽 위에선 옅은 분홍 선 그림처럼 보여서(12/07 방에서 봄) 관 색을 진하게 — 회색 축에서 1.9배 멀리
SAT = 1.9
grey = col.mean(2, keepdims=True)
col_on = np.clip(grey + (col - grey) * SAT, 0, 255)

# 선글라스 알 — 테 안쪽 구멍 중 두 알 자리(표시 좌표 ×1.035)를 품은 것
tube = al > 0.5
holes, hn = ndi.label(~tube)
lens = np.zeros_like(tube)
for cx, cy in ((775, 870), (1060, 740)):
    k = holes[int(cy * 1.035), int(cx * 1.035)]
    if k: lens |= holes == k
lens = ndi.binary_dilation(lens, iterations=3) & ~ndi.binary_erosion(tube, iterations=1)
print('알 넓이', int(lens.sum()))
LENS = np.array([46, 24, 36], np.float32)

def comp(tube_rgb, glow):
    out = np.zeros((H, W, 4), np.float32)
    if glow:      # 관 색으로 번진 빛 — 알파를 흐려 낮게
        g = np.clip(ndi.gaussian_filter(al, 14) * 1.1, 0, 0.8)
        gc = np.stack([ndi.gaussian_filter(col_on[..., i] * al, 14) for i in range(3)], -1) / np.maximum(ndi.gaussian_filter(al, 14), 1e-3)[..., None]
        out[..., :3] = gc; out[..., 3] = g
    la = lens * 0.92                                     # 알
    out[..., :3] = out[..., :3] * (1 - la[..., None]) + LENS * la[..., None]; out[..., 3] = la + out[..., 3] * (1 - la)
    a2 = al                                              # 관
    out[..., :3] = (out[..., :3] * out[..., 3:4] * (1 - a2[..., None]) + tube_rgb * a2[..., None]) / np.maximum(a2 + out[..., 3] * (1 - a2), 1e-3)[..., None]
    out[..., 3] = a2 + out[..., 3] * (1 - a2)
    return out

GLASS = np.array([168, 158, 166], np.float32)   # 꺼진 유리 — 밝은 벽에선 옅은 회분홍, 어두운 벽에서 덜 튀게
off_rgb = (col * 0.30 + GLASS * 0.70) * (0.55 + 0.45 * (col.mean(2, keepdims=True) / 255))   # 꺼진 유리 — 관 색이 조금만 비침
on = comp(col_on, True); off = comp(off_rgb, False)

def shear(im):                  # 오른쪽 벽용: 세로선은 그대로, 오른쪽으로 갈수록 0.5씩 내려감
    h, w = im.shape[:2]; H2 = h + int(np.ceil(0.5 * w)) + 2
    dst = np.zeros((H2, w, 4), np.float32)
    for x in range(w):
        o = 0.5 * x; i0 = int(np.floor(o)); f = o - i0
        dst[i0:i0 + h, x] += im[:, x] * (1 - f); dst[i0 + 1:i0 + 1 + h, x] += im[:, x] * f
    return dst

def pm(im):                     # 알파 곱한 색으로(밀 때 가장자리 섞임이 맞게) — 끝나면 되돌림
    o = im.copy(); o[..., :3] *= o[..., 3:4]; return o
on_s, off_s = shear(pm(on)), shear(pm(off))
ys, xs = np.nonzero(on_s[..., 3] > 0.02)
box = (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3)
for name, im in (('neon_chihuahua', on_s), ('neon_chihuahua_off', off_s)):
    im = im[box[1]:box[3], box[0]:box[2]].copy()
    im[..., :3] /= np.maximum(im[..., 3:4], 1e-4)
    o = np.dstack([np.clip(im[..., :3], 0, 255), np.clip(im[..., 3] * 255, 0, 255)]).astype(np.uint8)
    img = Image.fromarray(o, 'RGBA')
    img = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)   # 2000점 원본 → 반(다른 카툰 소품과 비슷한 크기)
    img.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=92)
    ph = round(img.height * PIC_W / img.width)
    img.resize((PIC_W, ph), Image.LANCZOS).save(os.path.join(OUT, name + '_pic.png'))
    print(name, img.size, '점 칸', (PIC_W, ph))
