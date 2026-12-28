# 공유 주소 페이지 — 공유 종류마다 카톡 미리보기 그림을 다르게(12/16 가르시아 "공유 이미지 다양화 · 으르렁거리는 거 넣어").
# 공유 창 글에 이 주소를 넣으면 카톡이 이 페이지의 og 그림을 띄우고, 누르면 앱으로(?from=share-종류 — 통계 유입 칸).
#   s/room/      아지트 방 사진        → og/walson-og-azit.png(비포·애프터) → 앱 첫 화면
#   s/visit/     방 구경 링크(12/17)  → og/walson-og-azit.png → 아지트에서 그 방 구경(#see=글자를 그대로 넘김)
#   s/cafe/      멍카페 짤·카드        → og/walson-og-cafe.jpg              → 멍카페
#   s/grr/<견종>/ 꼬리콥터 짤(우리 견종) → og/grr/<견종>.png(_dev/share-og.mjs) → 앱 첫 화면
#   s/star/<견종>/ 별 카드·한 달 카드(우리 견종) → og/star/<견종>.jpg(밤하늘 + 앉은 견종) → 앱 첫 화면
# 저장소 맨 위에서: python3 _dev/share-pages.py — 그림을 다시 찍으면 V를 올린다(카톡이 예전 그림을 오래 기억함).
import os, json
BASE = 'https://walson.co.kr'
V = 1
T = '''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- _dev/share-pages.py가 만든 공유 주소 — 손으로 고치지 말고 스크립트를 고쳐 다시 만든다. -->
<title>{title}</title>
<meta name="robots" content="noindex">
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="왈슨">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1600">
<meta property="og:image:height" content="800">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}icons/icon-192.png?v=4">
<style>
  body {{ margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
         background: #fff6e2; color: #4a3b2c; font-family: Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; }}
  a {{ color: inherit; font-size: 15px; font-weight: 800; }}
</style>
<script>var q = location.search.slice(1); location.replace('{up}{go}' + (q ? '&' + q : '') + location.hash);</script>
</head>
<body>
  <a href="{up}{go}">왈슨 열기</a>
</body>
</html>
'''
def page(path, title, desc, img, go, v=None):
    up = '../' * (path.count('/') + 1)
    os.makedirs(path, exist_ok=True)
    open(path + '/index.html', 'w', encoding='utf-8').write(T.format(
        title=title, desc=desc, url=f'{BASE}/{path}/', img=f'{BASE}/{img}?v={v or V}', up=up, go=go))
page('s/room', '우리 강아지 아지트 — 왈슨', '산책만 했는데 풀옵션이 됐다. 산책할수록 채워지는 우리 강아지 방.',
     'og/walson-og-azit.png', '?from=share-room')
page('s/visit', '친구 강아지 방에 놀러 오세요 — 왈슨', '산책할수록 채워지는 강아지 방. 우리 개를 데리고 구경 가요.',
     'og/walson-og-azit.png', 'azit.html?from=share-visit')
page('s/dog', '우리 강아지 좀 보세요 — 왈슨', '산책할 때마다 별이 뜨고 방이 채워지는 우리 강아지. 놀러 와서 인사해 주세요.',
     'og/walson-og-azit.png', 'show.html?from=share-dog')   # 12/17 우리 개 자랑 링크(dog-show.js) — #번호는 그대로 넘김
page('s/cafe', '멍카페 — 왈슨', '우리 강아지가 바리스타! 30초 동안 몰려드는 손님 주문을 받아요.',
     'og/walson-og-cafe.jpg', 'cafe/?from=share-cafe')
GRR_V = 3   # 다시 찍은 판 — 12/21 포메·치와와 오른쪽으로(og.html FIT) → 같은 날 문구 '이런 표정 짓죠?'로 모두
dogs = sorted(f[:-4] for f in os.listdir('og/grr') if f.endswith('.png'))
for d in dogs:
    page('s/grr/' + d, '산책 안 가면 이런 표정 짓죠? — 왈슨', '우리 강아지와 산책하면 별이 뜨고, 아지트가 채워져요.',
         f'og/grr/{d}.png', '?from=share-grr', GRR_V)
for d in sorted(f[:-4] for f in os.listdir('og/star') if f.endswith('.jpg')):
    page('s/star/' + d, '산책 한 번에 별이 하나씩 — 왈슨', '우리 강아지와 걸은 날마다 하늘에 별이 떠요. 한 달이면 별자리가 돼요.',
         f'og/star/{d}.jpg', '?from=share-star')
# 홍보용 주소(12/21 가르시아 "카톡 링크 그림을 여러 버전으로 골라 홍보할 수 있게") — 그림만 다르고 누르면 앱 첫 화면(?from=promo-이름).
# 고르는 화면은 promo.html(그 목록 PROMO와 같이 고친다).
PROMO = [
  ('photo', '우리 강아지, 캐릭터 됐어요! · 왈슨', '사진 한 장으로 내 집 마련 끝. 산책할 때마다 방이 채워져요. 강아지 산책 앱 · 무료 베타', 'og/walson-og-photo.jpg', 3),   # 12/23 — 누르면 사진 고르기부터(index.html·azit.html promo-photo)
  ('full', '산책만 했는데 풀옵션이 됐다 · 왈슨', '빈 방에서 풀옵션까지, 산책으로 키우는 우리 개 아지트. 밤하늘엔 우리 개 별자리도 떠요.', 'og/walson-og-azit.png'),
  ('grr', '산책 안 가면 이런 표정 짓죠? · 왈슨', '우리 강아지와 산책하면 별이 뜨고, 아지트가 채워져요.', 'og/walson-og.png', 9),
  ('bark', '산책 가자고 짖는 중이에요 · 왈슨', '우리 강아지와 산책하면 별이 뜨고, 아지트가 채워져요.', 'og/walson-og-bark.png', 2),   # 12/21 포메를 작게 — 2
  ('star', '산책 한 번에 별이 하나씩 · 왈슨', '우리 강아지와 걸은 날마다 하늘에 별이 떠요. 한 달이면 별자리가 돼요.', 'og/walson-og-hyodo.png'),
]
for k, t, d, img, *v in PROMO:
    page('s/p/' + k, t, d, img, '?from=promo-' + k, v[0] if v else None)
# 첫 30명 모집(2026-12-25 가르시아 "그렇게 해봐") — 그림·글은 photo와 같고 유입 코드만 다르게(통계 '유입별'에서 나란히 비교). promo-photo로 시작해야 사진 안내 길(index.html·azit.html)을 같이 탄다
for k in ('friend', 'town', 'insta'):
    _, t, d, img, v = PROMO[0]
    page('s/p/' + k, t, d, img, '?from=promo-photo-' + k, v)
print(len(dogs), 'grr + star pages,', len(PROMO), 'promo pages')
