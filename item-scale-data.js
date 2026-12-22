// 왈슨 아지트 소품 크기 비율 — 관리자 모드 꾸미기에서 소품을 고르고 [크기] 막대로 맞춘 뒤 [모두에게 저장]하면 이 파일이 바뀐다(main 커밋), azit.html이 읽는다.
// 2026-12-06 가르시아 "아지트 소품의 비율을 관리자 모드로 들어가면 스크롤 바로 수치 조절 할 수 있게".
// soft: 소프트 카툰 시험(azit.html?soft=1) · base: 지금 그림 — 그림체마다 따로. { 소품 그림 이름(spr): 배율 } — 없는 소품은 1.
window.WALSON_ITEM_SCALE = {
  "soft": {
    "*": 0.8,
    "@dog": 0.8,
    "cozy_blanket": 1.5,
    "cozy_bookshelf": 1.2,
    "cozy_cocoa": 1.55,
    "cozy_gifts": 1.3,
    "cozy_rug": 1.6,
    "cozy_tent": 1.7,
    "cozy_tree": 1.3,
    "house_robot": 2,
    "lamp_stand": 1.35,
    "scroll_dogslife": 1.3
  },
  "base": {}
};
