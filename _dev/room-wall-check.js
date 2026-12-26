// 집 구경 방 소품이 벽을 뚫거나 바닥 밖으로 나갔는지 재기(12/26) — showrooms-data.js 배치를 바꾸면: node _dev/room-wall-check.js. 2점 넘는 것만 나옴(화분 잎·갓등은 조금 나와도 됨)
const { chromium } = require('playwright'),fs=require('fs'),path=require('path'),http=require('http');const ROOT=path.join(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const HOOK=`window.__azit = { rc:function(id){AZ.SHOWROOMS.forEach(function(s,k){if(s.id===id)goTo(-2-k);});}, ids:function(){return AZ.SHOWROOMS.map(function(s){return s.id;});},
 wl:function(){var out=[];itemsOf(cur,'floor').forEach(function(it){var mir=mirrorOf(cur,it),m=navMask(it.spr,mir),p=posOf(cur,it);if(!m){out.push([it.id,'그림없음']);return;}var q=P(p.i,p.j),x0=q.x-m.w/2,y0=q.y-m.h+1,wi=0,wj=0,fi=0,fj=0,FJ=KIT.FJA;for(var x=2;x<m.w-2;x++){if(m.bot[x]<0)continue;var u=unP(x0+x+.5,y0+m.bot[x]);wi=Math.min(wi,u.i);wj=Math.min(wj,u.j);fi=Math.max(fi,u.i-KIT.FI);fj=Math.max(fj,u.j-FJ);}var r=[-wi,-wj,fi,fj].map(function(v){return Math.round(v);});if(Math.max.apply(0,r)>=2)out.push([it.id+(mir?'(M)':''),Math.round(p.i)+','+Math.round(p.j)].concat(r));});return out;},`;
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}let b=fs.readFileSync(f);if(f.endsWith('azit.html'))b=String(b).replace('window.__azit = {',()=>HOOK);r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(b);}).listen(0,async()=>{
 const b=await chromium.launch();let ids=null;const out={};
 await Promise.all([0,1,2].map(async n=>{const p=await(await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();
 await p.route(/supabase|script\.google|jsdelivr/,x=>x.abort());p.on('pageerror',e=>console.log('ERR',e.message));
 await p.addInitScript("localStorage.petwalk_profile=JSON.stringify({name:'콩이',breed:'푸들'});localStorage.walson_tour_v1='1'");
 await p.goto('http://localhost:'+srv.address().port+'/azit.html');await p.waitForTimeout(4000);
 ids=ids||await p.evaluate(()=>__azit.ids());
 for(let k=n;k<ids.length;k+=3){await p.evaluate(i=>__azit.rc(i),ids[k]);await p.waitForTimeout(3500);out[ids[k]]=await p.evaluate(()=>__azit.wl());}}));
 console.log('[소품, 자리, 왼벽 속, 오른벽 속, 오른앞 밖, 왼앞 밖]');ids.forEach(i=>{console.log('■',i);out[i].forEach(x=>console.log('  ',x.join(' ')));});await b.close();srv.close();});
