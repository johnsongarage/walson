# 별자리 그림(12/12 가르시아 별자리 다듬기 ③ "한눈에 개로 읽히게") — 견종 도트 머리(icons/dot-dogs/px)에서 옛 성도 같은 선 그림을 뽑는다.
# 별 자리(walk-stars.js DOGS)가 같은 그림·같은 좌표에서 나왔으니(_dev/constellation-points.py) 그림 점 좌표 그대로 겹친다.
# 나온 것: icons/walk-home/fig/<견종>.png — 흰 선(윤곽 굵게 · 눈·코·입·귀 결 가늘고 옅게), 투명 바탕, 그림 점 1 = S픽셀. 목 아래 잘린 곳은 옅어지게.
# 쓰는 법(pip pillow numpy opencv-python-headless): python3 _dev/constellation-figure.py
import importlib.util, numpy as np, cv2
from PIL import Image
spec = importlib.util.spec_from_file_location('cp', '_dev/constellation-points.py'); cp = importlib.util.module_from_spec(spec); spec.loader.exec_module(cp)
S = 6
for name in cp.ORDER:
    if name == 'knit': continue
    filled, y0, y1 = cp.mask_of(name)
    rgba = np.asarray(Image.open(f"{cp.PX}/{name}.png").convert("RGBA")).astype(np.float32)
    h, w = filled.shape
    big_m = cv2.resize(filled.astype(np.float32) * 255, (w * S, h * S), interpolation=cv2.INTER_NEAREST)
    big_m = cv2.GaussianBlur(big_m, (0, 0), S * 0.9)
    mask = (big_m > 127).astype(np.uint8) * 255
    edge = cv2.morphologyEx(mask, cv2.MORPH_GRADIENT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4, 4))).astype(np.float32) / 255
    rgb = cv2.resize(rgba[..., :3], (w * S, h * S), interpolation=cv2.INTER_NEAREST)
    rgb = cv2.GaussianBlur(rgb, (0, 0), S * 0.8)
    lum = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]).astype(np.uint8)
    inner = cv2.Canny(lum, 26, 60)
    inner = cv2.bitwise_and(inner, cv2.erode(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))))
    # 잔 부스러기 선은 뺀다(짧은 조각)
    k, lab, st, _ = cv2.connectedComponentsWithStats((inner > 0).astype(np.uint8), 8)
    keep = np.zeros_like(inner)
    for i in range(1, k):
        if st[i, 4] >= S * 4: keep[lab == i] = 255
    inner = keep.astype(np.float32) / 255
    a = np.maximum(edge, inner * 0.55)
    a = np.maximum(a, cv2.GaussianBlur(a, (0, 0), 1.2) * 0.8)
    yy = (np.arange(h * S) / S)[:, None]
    fade = np.clip((y1 - yy) / max(4, (y1 - y0) * 0.22), 0, 1)
    a = a * fade
    out = np.zeros((h * S, w * S, 4), np.uint8); out[..., :3] = 255; out[..., 3] = np.clip(a * 255, 0, 255).astype(np.uint8)
    ys, xs = np.nonzero(out[..., 3] > 4)
    out = out[:y1 * S]
    Image.fromarray(out).save(f"icons/walk-home/fig/{name}.png", optimize=True)
    print(name, out.shape[1], out.shape[0])
