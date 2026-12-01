// 왈슨 상호작용 자리(타기·앉기 — 개모차·사장님 책상·지붕 개집 …) — 운영자 화면이 다시 쓰는 파일.
// 2026-12-01 가르시아 "강아지가 옆으로 바라보는 에셋이 나올 거야 … 작업할 때 변경 사항 바로 적용해서 반영할 수 있게 · 상호작용 시 기억하고 있어야겠지".
// 에셋 상호작용 시안(asset-interact-sian.html)에서 얼굴을 끌어 자리를 잡고 [저장소에 저장]하면 이 파일이 바뀌고(main 커밋), azit.html이 읽는다.
// rides: { 소품 id: { cx 얼굴 가운데 x · crown 정수리 y · chin 턱 y · fw 얼굴 너비 한도(점) · over true면 얼굴이 소품 위(덮기) } } — 없는 칸은 azit.html RIDES 기본값.
// faces: { 강아지 id(옆모습은 '견종@side'): [얼굴 가운데 x, 정수리 y, 턱 y](그림 비율) } — 없으면 azit.html RIDE_FACE.
window.WALSON_RIDES = {
  "rides": {},
  "faces": {}
};
