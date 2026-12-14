// 달마다 바뀌는 별자리 — 동작마다 그림에서 볼 네모(그림 비율 [x0, y0, x1, y1]) · 견종마다 고친 것('컷/견종')
// face = 견종마다 손으로 찍은 눈·코(그림 비율 — eyes 둘까지, nose) — 없으면 자동
// 고치는 곳: constellation-box-sian.html → [저장소에 저장]. 읽는 곳: dog-constellation.js boxOf·faceOf
window.WALSON_CONST_BOX = {
  v: 3,
  pose: {
    "bow": [0.42, 0.05, 1, 0.8],
    "stand": [0.4, 0, 1, 0.58]
  },
  breed: {
    "bow/sheltie": [0.05, 0.1, 0.6, 0.8],
    "stand/beagle": [0.388, 0, 1, 0.671],
    "stand/bichon": [0.246, 0, 1, 0.659],
    "stand/chihuahua": [0.219, 0, 1, 0.651],
    "stand/chihuahua_long": [0.315, 0, 1, 0.651],
    "stand/cocker": [0.335, 0, 1, 0.628],
    "stand/corgi": [0.576, 0, 1, 0.507],
    "stand/frenchie": [0.407, 0, 1, 0.553],
    "stand/greyhound": [0.498, 0, 1, 0.467],
    "stand/maltipoo": [0.268, 0, 1, 0.615],
    "stand/poodle": [0.274, 0, 1, 0.603],
    "stand/schnauzer": [0.22, 0, 1, 0.663],
    "stand/sheltie": [0.4, 0, 1, 0.58],
    "stand/shiba": [0.4, 0, 1, 0.58],
    "stand/yorkie": [0.367, 0, 1, 0.58]
  },
  face: {
    "beg/husky": {"eyes":[[0.565,0.278],[0.79,0.268]],"nose":[0.71,0.352]},
    "beg/schnauzer": {"eyes":[[0.289,0.214],[0.563,0.218]],"nose":[0.403,0.317]},
    "bow/husky": {"eyes":[[0.728,0.497],[0.857,0.484]],"nose":[0.868,0.578]},
    "bow/schnauzer": {"eyes":[[0.704,0.366],[0.844,0.346]],"nose":[0.857,0.47]},
    "dex/husky": {"eyes":[[0.597,0.337],[0.81,0.334]],"nose":[0.732,0.449]},
    "dex/schnauzer": {"eyes":[[0.22,0.25],[0.466,0.244]],"nose":[0.317,0.356]},
    "lie/husky": {"eyes":[[0.577,0.337],[0.734,0.334]],"nose":[0.655,0.455]},
    "lie/schnauzer": {"eyes":[[0.335,0.27],[0.552,0.27]],"nose":[0.446,0.417]},
    "stand/husky": {"eyes":[[0.798,0.271],[0.925,0.26]],"nose":[0.949,0.341]},
    "stand/schnauzer": {"eyes":[[0.523,0.247],[0.776,0.24]],"nose":[0.686,0.352]}
  }
};
