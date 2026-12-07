# 카툰 소품 각도 앱에서 맞추기(12/07 가르시아 "각도 수정이 지금 프롬프트로는 어렵거든? 앱 내부에서 조절해 보고 어색한 걸 내가 골라 볼게")
# 받은 그림을 세로 방향으로만 바꾼다 — y' = sy·y + k·x (세로선은 수직 그대로). 잰 기울기 a(오른쪽으로 내려가는 모서리)·b(오른쪽으로 올라가는 모서리)를
# 둘 다 0.5(2:1)로: sy = 1/(a+b), k = 0.5 − a·sy. 벽에 납작하게 붙는 판(열쇠걸이·네온)은 두께가 거의 없어 세로로 밀기만(sy 1, k = 0.5 − a).
#   python3 _dev/softcartoon-angle-fix.py  →  icons/soft/fix/<이름>.webp + <이름>_pic.png(점 그림 칸 — 예전 점 그림 폭 그대로) + 화면에 azit.html SOFT_FIX 줄
# 고른 값을 바꾸면 다시 돌리고 찍힌 줄을 azit.html SOFT_FIX에 붙여 넣는다. 어색한 것은 angle-fix-sian.html에서 골라 원래대로(이 기기) → 확정되면 FIX에서 뺌
import json, os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons', 'soft', 'fix')
# 이름: (판, a, b) — b가 None이면 납작한 벽 판(밀기만)
FIX = {
    'hood_chef': ('3l', 0.39, 0.41),
    'keyhook_rail': ('2e', 0.403, None),
    'neon_chihuahua': ('new', 0.4025, None),     # 12/07 강아지 네온 새로 받음(21°, 아래 자름 — _dev/neon-dog-trim.py)
    'shelf_cubby': ('1b', 0.371, 0.48),
    'table_small': ('1b', 0.398, 0.437),
    # cart_bungeoppang — 12/07 붕어빵 가판대 새로 받음(거의 2:1, icons/soft/new 그대로)
}
os.makedirs(OUT, exist_ok=True)
out = {}
for n, (sheet, a, b) in FIX.items():
    sy, k = (1.0, 0.5 - a) if b is None else (1 / (a + b), 0.5 - a / (a + b))
    im = Image.open(os.path.join(ROOT, 'icons', 'soft', sheet, n + '.webp')).convert('RGBA')
    W, H = im.size
    off = -min(0, k * W)
    H2 = int(np.ceil(sy * H + abs(k) * W)) + 2
    # 뒤로 셈: 새 칸 (x, y') ← 원래 (x, (y' − k·x − off)/sy)
    big = im.resize((W, H * 4), Image.BICUBIC)      # 세로로 촘촘히 뽑아 두고 줄마다 골라 씀(늘릴 때 계단 없게)
    src = np.asarray(big).astype(np.float32); dst = np.zeros((H2, W, 4), np.float32)
    yy = np.arange(H2)[:, None]; xx = np.arange(W)[None, :]
    ys = ((yy - k * xx - off) / sy) * 4
    y0 = np.floor(ys).astype(int); fr = (ys - y0)[..., None]
    ok0 = (y0 >= 0) & (y0 < H * 4); ok1 = (y0 + 1 >= 0) & (y0 + 1 < H * 4)
    X = np.broadcast_to(xx, ys.shape)
    p0 = np.where(ok0[..., None], src[np.clip(y0, 0, H * 4 - 1), X], 0)
    p1 = np.where(ok1[..., None], src[np.clip(y0 + 1, 0, H * 4 - 1), X], 0)
    dst = p0 * (1 - fr) + p1 * fr
    res = Image.fromarray(dst.clip(0, 255).astype(np.uint8), 'RGBA')
    bb = res.getbbox(); res = res.crop((0, 0, W, bb[3] + 1))      # 위·옆은 그대로 두고 아래만(자리 셈이 단순하게)
    res.save(os.path.join(OUT, n + '.webp'), 'WEBP', quality=92)
    pw0, h0 = Image.open(os.path.join(ROOT, 'icons', 'azit-room', n + '.png')).size
    pw = pw0                                    # 점 그림 폭 그대로 — 단 받은 그림이 점 그림보다 훨씬 길쭉하면(붕어빵 수레 1.4배) 넓이를 예전 칸만큼으로
    if (H * pw0 / W) / h0 > 1.15: pw = round((pw0 * h0 * sy * W / res.height) ** 0.5 * (res.height / (sy * H)) ** 0.5)
    ph = round(res.height * pw / W)
    res.resize((pw, ph), Image.LANCZOS).save(os.path.join(OUT, n + '_pic.png'))
    ry = (H * pw / W) / h0                      # 예전 점 그림 세로 1점 = 받은 그림 기준 몇 점(점 그림과 받은 그림 가로세로 비가 조금씩 달라서)
    out[n] = [round(sy, 4), round(k, 4), round(off / W, 4), pw, ph, round(ry, 4)]   # 선반 자리 옮기기: y' = sy·ry·y + k·x + off·폭
    print(n, 'sy', round(sy, 3), 'k', round(k, 3), res.size, '점 칸', (pw, ph))
print('var SOFT_FIX_DATA = ' + json.dumps(out).replace('"', "'") + ';')
