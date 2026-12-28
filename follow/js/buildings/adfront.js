/* 行政大樓前的坡道、門前廣場和下層店面。
   依 2017 年 11 月校內街景、2018 年使用者環景重建，走線對照 OpenStreetMap（坡道標 10%，郵局在坡道下方），
   廣場寬度用衛星影像肉眼核對，沒有描圖。出山洞後左邊是往上的坡道，右邊隔著紅磚矮牆是下層平路。
   座標沿用大樓東南面：u 從南角往東北，w 往室內為正，山洞口在 u=-52。
   高度是估計：實際上下兩層約差 7 公尺，下層路也會往下走；模型的地面是平的，折衷取 baseHeight。
   東端紅磚附屬樓和電梯塔的樣子照 2017 年照片，使用者 2026-12-23 確認還在；樓梯的段數是推估。
   擋土牆 u<0 朝下層路的那一面是深灰面磚。郵局門面、公告欄和那段階梯狀的牆在 postoffice.js，7-ELEVEN 那排店面在 seven.js，
   東端紅磚附屬樓和圖書館入口在 annex.js。 */
import {postOffice} from './postoffice.js';
import {sevenEleven} from './seven.js';
import {annex} from './annex.js';

const SANS='700 190px "Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';

const at=(T,u)=>{if(u<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(u<=T[i][0]){const[a,p]=T[i-1],[b,q]=T[i];return p+(q-p)*(u-a)/(b-a)}return T.at(-1)[1]};
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const LOW=.72,RISE=[[-46,0],[-13,.6],[9,.965],[14,1]],
 /* 坡道左右兩邊，右邊是矮牆 */
 LEFT=[[-46,-2.6],[-30,-1],[-19,-.3],[-8.5,-.6],[0,0]],RIGHT=[[-46,-8.2],[-38,-8.8],[-13,-9.1],[-3,-9.2],[12,-11.4],[30,-12.4]];
const ramp=(P,u)=>LOW+(P-LOW)*at(RISE,u),lawn=(P,u)=>P-1.25+1.1*(u+8.5)/8.5;

const frame=poly=>{const S=poly[3],E=poly[2],L=Math.hypot(E[0]-S[0],E[1]-S[1]),x=(E[0]-S[0])/L,z=(E[1]-S[1])/L;
 return{uw:(X,Z)=>{const a=X-S[0],b=Z-S[1];return[a*x+b*z,a*z-b*x]},xz:(u,w)=>[S[0]+x*u+z*w,S[1]+z*u-x*w]}};

/* 坡道左側和大樓背後的山坡：讓地形接上高台。給 site.js 用。
   樹避開山洞口往「行政大樓」四個字的視線 */
export function adMound({poly,y0:P}){const{uw,xz}=frame(poly);
 return{height(X,Z){const[u,w]=uw(X,Z);if(u<-46||u>40||w<-6.5||w>42)return 0;
   const front=u<-9?ramp(P,u)-.15:w<15?ramp(P,u)-.5:P-.3,k=u<-20?0:u>-4?1:(u+20)/16,
    up=(1-k)*3*smooth((w-3)/10),out=1-smooth((w-(14+7*k))/(22-3*k));
   return(front+up)*out*smooth((w+6.5)/5)*Math.min(1,(u+46)/4)*Math.max(0,Math.min(1,w<15?(22-u)/8:(40-u)/6))},
  trees:[[-41,4,2.2],[-37,7,2.8],[-33,6,2.2],[-29,10,3],[-26,9,2.5],[-21,13,3],[-14,17,2.8],[-8,24,3],[1,25,2.8],[8,27,3.1],[15,25,2.8],[22,27,3],[29,25,2.7]].map(([u,w,s])=>[...xz(u,w),s])}}

/* k 是另外一個 Kit：選樓層時大樓會剖開，坡道要留著。S 是大樓東南面。回傳草坪上矮灌木的位置 */
export function adFront(k,poly,bays){
 const P=k.y0,[NW,NE,S,SW]=k.faces(poly),h=u=>ramp(P,u),l=u=>at(LEFT,u),r=u=>at(RIGHT,u),
  U=[[-46,-13,13],[-13,9,9],[9,14,2],[14,30,6]].flatMap(([a,b,n])=>Array.from({length:n},(_,i)=>a+(b-a)*i/n)).concat(30),
  span=(a,b)=>[a,...U.filter(u=>u>a+.3&&u<b-.3),b],
  /* 沿著坡道走的長條：外側面、內側面和頂面。out 是外側面另外的顏色，null 是不畫 */
  run=(c,V,wa,wb,lo,hi,cap=c,out=c)=>{for(let i=1;i<V.length;i++){const p=V[i-1],q=V[i];
   for(const[w,n,f]of[[wa,1,out],[wb,-1,c]])if(f)S.quad(f,[[p,lo(p),w(p)],[q,lo(q),w(q)],[q,hi(q),w(q)],[p,hi(p),w(p)]],[0,0,n]);
   S.quad(cap,[[p,hi(p),wa(p)],[q,hi(q),wa(q)],[q,hi(q),wb(q)],[p,hi(p),wb(p)]],[0,1,0])}
   for(const[u,n]of[[V[0],-1],[V.at(-1),1]])S.quad(c,[[u,lo(u),wa(u)],[u,lo(u),wb(u)],[u,hi(u),wb(u)],[u,hi(u),wa(u)]],[n,0,0])},
  plus=(f,d)=>u=>f(u)+d,flat=(c,u0,u1,w0,w1,y,n=1)=>S.quad(c,[[u0,y,w0],[u1,y,w0],[u1,y,w1],[u0,y,w1]],[0,n,0]);
 for(const w of[NW,SW])w.rect('conc',0,w.L,0,P,0);NE.rect('tileW',0,NE.L,0,P,0);
 /* 南角的鋪面比 1 樓低，牆腳、柱腳和花台往下接到鋪面 */
 S.rect('white',0,14,P-1.6,P,0);S.box('white',0,.45,P-1.6,P,-.6,0);for(const u of[1,2,3])S.box('white',u*S.L/9-.45,u*S.L/9+.45,P-1.2,P,-.6,0);S.box('brick',.4,14,P-1.3,P,-2.9,-1.3,true);

 /* 鋪面：深灰格線，格子裡是粉紅和米白方磚相間 */
 for(let i=1;i<U.length;i++){const a=U[i-1],b=U[i],W=(l(a)+l(b)-r(a)-r(b))/2,g=.34/(b-a),s=.34/W,
   cell=(c,p0,p1,q0,q1)=>{const V=(p,q)=>{const m=t=>t(a)+(t(b)-t(a))*p;return[a+(b-a)*p,m(h),m(r)+(m(l)-m(r))*q]};S.quad(c,[V(p0,q0),V(p1,q0),V(p1,q1),V(p0,q1)],[0,1,0])};
  cell('tileD',0,g,0,1);cell('tileD',g,1,1-s,1);
  for(let j=0;j<4;j++){const q=j*(1-s)/4;cell('tileD',g,1,q,q+s);for(const x of[0,1])for(const y of[0,1]){const e=(1-g)/2,d=((1-s)/4-s)/2;cell(x+y&1?'tileP':'tileQ',g+e*x,g+e*(x+1),q+s+d*y,q+s+d*(y+1))}}}
 /* 山洞口到兩條路的分岔，紅磚鋪面 */
 S.quad('paver',[[-52.6,.74,-8.2],[-46,.74,-10.6],[-46,.74,-2.6],[-52.6,.74,-2.9]],[0,1,0]);

 /* 右側矮牆。朝坡道是紅磚，u -43～-9.8 外側是公告欄那面深灰牆，牆頂一段一段降，畫在 postoffice.js；-9.8～0 外側是郵局 */
 const o=plus(r,-.3),nil=()=>0,top=u=>h(u)+1-.015*u;
 run('brick',span(-9.8,0),o,r,nil,top,'brick',null);run('ash',span(-9.8,0),plus(r,-.36),plus(r,.06),top,plus(top,.08));
 postOffice(k,poly,S,r,top);
 const rail=(a,b,d,step)=>{for(let i=1;i<=3;i++)run('steel',span(a,b),plus(r,-.18),plus(r,-.12),plus(h,d+step*i-.05),plus(h,d+step*i));for(const[u]of[...bays(a,b,2.4),[b-.08]])S.box('steel',u,u+.08,h(u)+d,h(u)+d+step*3,r(u)-.2,r(u)-.1,true)};

 /* 下層店面：牆、雨庇、欄杆和 7-ELEVEN 在 seven.js。摩斯的招牌照使用者 2026-12-25 確認的留著，位置是推估 */
 {const u=13,L=3.4,w=o(u+L/2);S.box('postR',u-L/2,u+L/2,4.75,5.7,w-.24,w-.14);k.sign(S,'摩斯漢堡',{u,v:5.26,w:w-.27,s:.62,gap:.76,color:'#f0e9df',font:SANS})}

 /* 左側：矮磚緣和樹籬，靠大樓處是斜草坪 */
 run('brick',[-51,...span(-44,-8.5)],plus(l,0),plus(l,.35),nil,plus(h,.42),'ash');run('hedge',[-51,...span(-44,-8.5)],plus(l,.45),plus(l,1.6),nil,plus(h,.95));
 const y=u=>lawn(P,u);S.quad('lawn',[[-8.5,y(-8.5),-.4],[0,y(0),-.1],[0,y(0),20],[-8.5,y(-8.5),20]],[0,1,0]);
 run('brick',[-8.5,-4,0],l,plus(l,.35),h,plus(y,.12),'ash');S.box('brick',-8.85,-8.5,2,y(-8.5)+.12,-.6,9,true);run('hedge',[-8,-4,-.4],plus(l,.5),plus(l,1.5),y,plus(y,.6));

 /* 東端的紅磚附屬樓、電梯塔、往下的樓梯在 annex.js */
 sevenEleven(k,poly,{S,o,r,h,P});annex(k,poly,{S,P});
 /* 五球燈 */
 const ball=(x,Y,z,R)=>{const N=6,A=[-1.571,-.5,.5,1.571],V=(i,j)=>[x+R*Math.cos(A[j])*Math.sin(i*6.2832/N),Y+R*Math.sin(A[j]),z+R*Math.cos(A[j])*Math.cos(i*6.2832/N)];
  for(let i=0;i<N;i++)for(let j=0;j<3;j++){const p=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)],q=j===0?p.slice(1):j===2?p.slice(0,3):p,m=q.reduce((s,v)=>s.map((e,t)=>e+v[t]/q.length),[0,0,0]);k.p.face('globe',q,[m[0]-x,m[1]-Y,m[2]-z])}};
 for(const[u,w,v]of[[-33,.9,h(-33)],[-7.6,1.9,y(-7.6)],[17.4,-3.4,P],[29.2,-3.4,P]]){const[x,,z]=S.at(u,0,w);k.p.cylinder('dark',x,z,.07,v,v+3.2,6);
  for(const[p,q,t]of[[0,0,.35],[.45,0,0],[-.45,0,0],[0,.45,0],[0,-.45,0]])ball(x+p,v+3.1+t,z+q,.26)}
 return[[-6.6,3.2,.8,'#5d7340'],[-4.6,2.4,.6,'#a8963a'],[-3,3.4,.75,'#a8963a'],[-1.4,2.2,.7,'#4a5e38'],[-5.4,6,.9,'#55683f'],[-2.4,7,.9,'#4f6a3a'],[-1.6,11,1,'#55683f'],[-4.4,14,1.1,'#5d7340']].map(([u,w,s,c])=>{const[x,,z]=S.at(u,0,w);return[x,y(u)+.3*s,z,s,c]})}
