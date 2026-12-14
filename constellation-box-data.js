// 달마다 바뀌는 별자리 — 동작마다 그림에서 볼 네모(그림 비율 [x0, y0, x1, y1]) · 견종마다 고친 것('컷/견종')
// face = 견종마다 손으로 찍은 눈·코(그림 비율 — eyes 둘까지, nose) — 없으면 자동
// 고치는 곳: constellation-box-sian.html → [저장소에 저장]. 읽는 곳: dog-constellation.js boxOf·faceOf
window.WALSON_CONST_BOX = {
  v: 1,
  pose: {
    stand: [0.4, 0, 1, 0.58],
    bow: [0.42, 0.05, 1, 0.8]
  },
  breed: {
    'bow/sheltie': [0.05, 0.1, 0.6, 0.8]
  },
  face: {
  }
};
