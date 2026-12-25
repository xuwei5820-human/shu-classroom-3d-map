/* 行政大樓前的坡道、門前廣場和下層店面。
   依 2017 年 11 月校內街景、2018 年使用者環景重建，走線對照 OpenStreetMap（坡道標 10%，郵局在坡道下方），
   廣場寬度用衛星影像肉眼核對，沒有描圖。出山洞後左邊是往上的坡道，右邊隔著紅磚矮牆是下層平路。
   座標沿用大樓東南面：u 從南角往東北，w 往室內為正，山洞口在 u=-52。
   高度是估計：實際上下兩層約差 7 公尺，下層路也會往下走；模型的地面是平的，折衷取 baseHeight。
   東端紅磚附屬樓和電梯塔的樣子照 2017 年照片，使用者 2026-12-23 確認還在；樓梯的段數是推估。
   擋土牆 u -24～0 朝下層路的那一面是深灰面磚，照 2024 年 9 月街景；郵局門面和公告欄在 postoffice.js。 */
import {postOffice} from './postoffice.js';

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

 /* 右側紅磚矮牆，越往上越高；上半段加鋼管欄杆 */
 const o=plus(r,-.3),nil=()=>0;
 for(const[a,b,d,out]of[[-43,-34,.45],[-34,-24,.6],[-24,-13,.8,'charP'],[-13,0,1,null]]){run('brick',span(a,b),o,r,nil,plus(h,d),'brick',out);run('ash',span(a,b),plus(r,-.36),plus(r,.06),plus(h,d),plus(h,d+.08))}
 /* 深灰面磚牆的紅褐色收邊，只在外側；坡道這邊看到的磚牆和壓頂不變 */
 for(const[a,b,d]of[[-24,-13,.8],[-13,-10.6,1]])run('cope',[a,b],plus(r,-.42),plus(r,-.32),plus(h,d-.14),plus(h,d+.06));
 postOffice(k,S,o,plus(h,1));
 const rail=(a,b,d,step)=>{for(let i=1;i<=3;i++)run('steel',span(a,b),plus(r,-.18),plus(r,-.12),plus(h,d+step*i-.05),plus(h,d+step*i));for(const[u]of[...bays(a,b,2.4),[b-.08]])S.box('steel',u,u+.08,h(u)+d,h(u)+d+step*3,r(u)-.2,r(u)-.1,true)};
 rail(-13,0,1.08,.2);

 /* 下層店面：深色飾帶和格柵，玻璃退在裡面。招牌只放使用者 2026-12-25 確認還在的摩斯和 7-ELEVEN；順序照 2024 年 9 月街景，位置和樣子是推估 */
 const V=span(0,30),T=4.2;run('char',V,o,r,()=>T,plus(h,.35));run('ash',V,plus(r,-.36),plus(r,.06),plus(h,.35),plus(h,.42));rail(0,30,.42,.3);
 run('g_brown',V,plus(r,.9),plus(r,1),()=>.35,()=>T-.5);run('slate',V,plus(r,.8),plus(r,1),nil,()=>.35);run('slate',V,plus(r,.8),plus(r,1),()=>T-.5,()=>T);
 for(let i=1;i<V.length;i++){const a=V[i-1],b=V[i];S.quad('dark',[[a,T,o(a)],[b,T,o(b)],[b,T,r(b)+.9],[a,T,r(a)+.9]],[0,-1,0]);if(i%2)S.box('char',a,a+.35,0,T,o(a),r(a)+.1,true);for(let u=a+1.2;u<b-.3;u+=1.2)S.box('steel',u,u+.07,.35,T-.5,r(u)+.8,r(u)+.9)}
 for(let u=1;u<30;u+=1.5)S.box('slate',u,u+.1,T-.3,h(u)-.1,r(u)-.42,r(u)-.3);
 for(const[t,u,L,c,ink]of[['摩斯漢堡',13,3.4,'postR','#f0e9df'],['7-ELEVEN',22,4.2,'white','#3a6b50']]){const w=o(u+L/2);S.box(c,u-L/2,u+L/2,4.75,5.7,w-.24,w-.14);if(c==='white')S.box('postG',u-L/2,u+L/2,4.75,4.87,w-.26,w-.24);
  k.sign(S,t,{u,v:5.26,w:w-.27,s:t.length>4?.56:.62,gap:t.length>4?.47:.76,color:ink,font:SANS})}
 run('hedge',span(15,29.5),plus(r,-1.7),plus(r,-.8),nil,()=>.8);
 S.quad('char',[[0,0,o(0)],[0,0,r(0)+1.4],[0,T,r(0)+1.4],[0,T,o(0)]],[1,0,0]);S.quad('char',[[30,0,o(30)],[30,0,-8.6],[30,P+.4,-8.6],[30,P+.4,o(30)]],[1,0,0]);
 for(const v of[.3,.6,.9])S.box('steel',29.92,30,P+.37+v,P+.42+v,r(30),-8.6);

 /* 左側：矮磚緣和樹籬，靠大樓處是斜草坪 */
 run('brick',[-51,...span(-44,-8.5)],plus(l,0),plus(l,.35),nil,plus(h,.42),'ash');run('hedge',[-51,...span(-44,-8.5)],plus(l,.45),plus(l,1.6),nil,plus(h,.95));
 const y=u=>lawn(P,u);S.quad('lawn',[[-8.5,y(-8.5),-.4],[0,y(0),-.1],[0,y(0),20],[-8.5,y(-8.5),20]],[0,1,0]);
 run('brick',[-8.5,-4,0],l,plus(l,.35),h,plus(y,.12),'ash');S.box('brick',-8.85,-8.5,2,y(-8.5)+.12,-.6,9,true);run('hedge',[-8,-4,-.4],plus(l,.5),plus(l,1.5),y,plus(y,.6));

 /* 東端：三層紅磚附屬樓、玻璃電梯塔 */
 {const A=S.plan(30,36.6,-8.6,-2.2),[back,right,front,left]=k.faces(A),H=P+1.5,f=H/3;for(const w of[back,right,left])w.rect('brick',0,w.L,0,H,0);
  for(let i=0;i<3;i++)front.row('brick',0,front.L,i*f,(i+1)*f,[1.2,3.3,5.4].map(u=>[u-.72,u+.72]),i*f+.75,i*f+1.95,{g:'g_grey',fr:'pale',rev:'shade'});k.roof('brick',A,H,.35);
  const E=S.plan(36.6,39.4,-9,-6.2),Z=P+6.4;k.lift(E,Z,'brickO',Z/5);k.eave('brickO',E,Z,.5,.35,.1);S.box('brick',36.6,40.4,0,P+.9,-6.2,-2.2,true)}
 /* 廣場往東通到樓梯，折一次下到言論廣場 */
 flat('tileP',30,43.4,-2.2,0,P);S.box('tileW',40.4,43.4,0,P-.02,-2.2,0,true);S.box('tileW',40.4,43.4,P,P+1,-2.3,-2.1,true);
 {const M=3.1,n=18,m=17,G=.28,a=40.75,b=43.4,c=47.8,w1=4.2,w2=6.4;
  for(let i=0;i<n;i++){const v=P-(P-M)*(i+1)/n,t=v+(P-M)/n,p=w1*i/n,q=w1*(i+1)/n;S.quad('ash',[[a,v,p],[b,v,p],[b,t,p],[a,t,p]],[0,0,-1]);flat('pale',a,b,p,q,v)}
  flat('pale',a,b,w1,w2,M);
  for(let i=0;i<m;i++){const v=M-(M-G)*(i+1)/m,t=v+(M-G)/m,p=b+(c-b)*i/m,q=b+(c-b)*(i+1)/m;S.quad('ash',[[p,v,w1],[p,v,w2],[p,t,w2],[p,t,w1]],[1,0,0]);flat('pale',p,q,w1,w2,v)}
  for(const d of[1,-1]){S.quad('tileW',[[b,0,-2.2],[b,0,0],[b,P+1,0],[b,P+1,-2.2]],[d,0,0]);S.quad('tileW',[[b,0,0],[b,0,w1],[b,M+1,w1],[b,P+1,0]],[d,0,0]);S.quad('tileW',[[a,0,w2],[b,0,w2],[b,M+1,w2],[a,M+1,w2]],[0,0,d]);
   for(const w of[w1,w2])S.quad('tileW',[[b,0,w],[c,0,w],[c,G+1,w],[b,M+1,w]],[0,0,d])}}
 /* 五球燈 */
 const ball=(x,Y,z,R)=>{const N=6,A=[-1.571,-.5,.5,1.571],V=(i,j)=>[x+R*Math.cos(A[j])*Math.sin(i*6.2832/N),Y+R*Math.sin(A[j]),z+R*Math.cos(A[j])*Math.cos(i*6.2832/N)];
  for(let i=0;i<N;i++)for(let j=0;j<3;j++){const p=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)],q=j===0?p.slice(1):j===2?p.slice(0,3):p,m=q.reduce((s,v)=>s.map((e,t)=>e+v[t]/q.length),[0,0,0]);k.p.face('globe',q,[m[0]-x,m[1]-Y,m[2]-z])}};
 for(const[u,w,v]of[[-33,.9,h(-33)],[-7.6,1.9,y(-7.6)],[17.4,-3.4,P],[29.2,-3.4,P]]){const[x,,z]=S.at(u,0,w);k.p.cylinder('dark',x,z,.07,v,v+3.2,6);
  for(const[p,q,t]of[[0,0,.35],[.45,0,0],[-.45,0,0],[0,.45,0],[0,-.45,0]])ball(x+p,v+3.1+t,z+q,.26)}
 return[[-6.6,3.2,.8,'#5d7340'],[-4.6,2.4,.6,'#a8963a'],[-3,3.4,.75,'#a8963a'],[-1.4,2.2,.7,'#4a5e38'],[-5.4,6,.9,'#55683f'],[-2.4,7,.9,'#4f6a3a'],[-1.6,11,1,'#55683f'],[-4.4,14,1.1,'#5d7340']].map(([u,w,s,c])=>{const[x,,z]=S.at(u,0,w);return[x,y(u)+.3*s,z,s,c]})}
