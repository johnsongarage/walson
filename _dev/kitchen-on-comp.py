# 카툰 주방 세트 켠 그림 만들기(12/07) — 받은 짝 판(kitchen_chef_pair.webp)의 켠 그림은 김에 오른쪽 외곽선이 녹고, 다시 받은 켠 그림
# (kitchen_chef_on_ref.webp)은 모양·크기가 끈 그림과 달라 켜고 끌 때 들썩였다. 그래서 끈 그림(짝 판 왼쪽 절반) 그대로에
# 다시 받은 그림의 파란 불꽃만 오려 화구 자리에 얹는다(작은 냄비 불꽃은 어두운 상판 위에만 — 냄비 몸통을 덮지 않게). 김은 그리지 않음(상황극 fx steam이 그림)
#   python3 _dev/kitchen-on-comp.py  →  sian-ref/softcartoon/new/kitchen_chef.webp · kitchen_chef_on.webp (그다음 _dev/softcartoon-single.py kitchen_chef kitchen_chef_on)
import os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sian-ref', 'softcartoon', 'new')
on = Image.open(os.path.join(D, 'kitchen_chef_on_ref.webp')).convert('RGB')
off = Image.open(os.path.join(D, 'kitchen_chef_pair.webp')).convert('RGB').crop((0, 0, 1000, 989))
# 12/07 가르시아 "가스레인지 위 주걱은 빼줘, 후드에도 달려 있거든" — 오른쪽 위 국자 걸이를 흰 바탕으로 지움(큰 냄비·손잡이 자리는 남김)
oa = np.asarray(off).copy(); yy, xx = np.mgrid[:oa.shape[0], :oa.shape[1]]
# 냄비 뚜껑 윗선 위쪽만(f) + 뚜껑에 닿는 첫 국자 오목한 데(타원) — 뚜껑 윤곽은 그대로
f = np.where(xx < 656, 305 + 0.29 * (xx - 600), np.where(xx < 700, 321 + (xx - 656) * 0.9, 386))
bowl = ((xx - 667) / 32.0) ** 2 + ((yy - 291) / 34.0) ** 2 <= 1
oa[(xx >= 615) & (yy <= 386) & ((yy < f) | bowl)] = 255
off = Image.fromarray(oa)
off.save(os.path.join(D, 'kitchen_chef.webp'), quality=95)
o = np.asarray(off).astype(float)


def flame(box, scale, cx, bottom, dark_only=False):     # box = 켠 그림의 불꽃 자리, 끈 그림의 화구 가운데 x·불꽃 아래 y에 맞춤
    c = on.crop(box); w = round(c.width * scale); h = round(c.height * scale)
    c = np.asarray(c.resize((w, h), Image.LANCZOS)).astype(float)
    al = np.clip((c[..., 2] - np.maximum(c[..., 0], c[..., 1]) * 0.8 - 20) / 50, 0, 1)   # 파란 만큼만
    x0 = round(cx - w / 2); y0 = round(bottom - h)
    reg = o[y0:y0 + h, x0:x0 + w]
    if dark_only: al = al * (reg.mean(2) < 110)
    o[y0:y0 + h, x0:x0 + w] = reg * (1 - al[..., None]) + c * al[..., None]


flame((1100, 915, 1335, 985), 0.43, 591, 470)               # 큰 냄비
flame((1440, 1100, 1600, 1140), 0.55, 712, 527, True)       # 작은 냄비
Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(os.path.join(D, 'kitchen_chef_on.webp'), quality=95)
print('ok')
