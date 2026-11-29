# 창밖 풍경 시트(2x3, 초록 바탕)에서 창유리만 잘라 지금 방 창 자리(window_night 모양)에 맞춘다 — 11/29. 밤은 이어서 별을 지움(대화 기록 참고)
import numpy as np, cv2
from PIL import Image
S='C:/Users/NEWJOH~1/AppData/Local/Temp/claude/6fe0d93410669282/c9f8f7d9-e734-48ab-8259-69a9c5bd2701/scratchpad'
a=np.asarray(Image.open('sian-ref/window-ref/sheet1.webp').convert('RGB'))
cells=[(0,11,1,0),(668,11,0,0),(1334,11,0,0),(0,1013,0,1),(666,1013,-1,0)]
names=['day','night','rain','snow','sunset']
cn=np.float32([[165,166],[501,327],[501,793],[165,631]])
ins=4; cn=cn+np.float32([[ins,ins],[-ins,ins],[-ins,-ins],[ins,-ins]])
wn=np.asarray(Image.open('icons/azit-hd/window_night.webp'))
alpha=wn[...,3]
m=(alpha>0).astype(np.uint8); inv=(1-m).copy(); ff=np.zeros((412,232),np.uint8)
cv2.floodFill(inv,ff,(0,0),2)
alpha=np.where(inv==2,0,255).astype(np.uint8)   # 구멍 메우기
co=np.float32([[8,29],[221,114],[221,356],[8,267]])
k=(co[1,0]-co[0,0])/(cn[1,0]-cn[0,0])
room=Image.open('icons/azit-hd/room.webp').convert('RGB')
prev=[]
for (x,y,dx,dy),nm in zip(cells,names):
    seg=a[y+dy:y+dy+990,x+dx:x+dx+672]
    sm=cv2.resize(seg,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    src=cn*k
    M=cv2.getAffineTransform(np.float32([src[0],src[1],src[3]]),np.float32([co[0],co[1],co[3]]))
    out=cv2.warpAffine(sm,M,(230,410),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    rgba=np.dstack([out,alpha])
    Image.fromarray(rgba).save(f'sian-ref/window-ref/window_{nm}.png')
    rm=room.copy(); rm.paste(Image.fromarray(rgba),(1470,350),Image.fromarray(alpha))
    prev.append(rm.crop((1300,200,1950,1000)).resize((325,400),Image.LANCZOS))
W=Image.new('RGB',(325*5+40,400),'white')
for i,p in enumerate(prev): W.paste(p,(i*(325+10),0))
W.save('sian-ref/window-ref/preview_5.png'); print('ok',k)
