import {archHole} from '../scene/batch.js';
import {bays,inset} from '../scene/massing.js';
import {plantBushes} from '../scene/site.js';

/* 舍我樓以外 11 棟的外觀。依官網各棟配圖和維基共享照片肉眼核對後重建。
   尺寸從畫面比例估計；照片沒拍到的面沿用同棟的窗型，標「推估」。
   每面牆的 u 由觀看者的左邊往右，v 是高度，w 往室內為正（負值是往外凸）。 */

/* 水平長窗：柱子把整條窗分成數格 */
const ribbon=(F,k,v,h,{u0=0,u1=F.L,bay=4.2,pier=.35,a=.9,c=3.1,...o}={})=>F.row(k,u0,u1,v,v+h,bays(u0,u1,bay).map(([s,e])=>[s+pier/2,e-pier/2]),v+a,v+c,o);
/* 一格一窗 */
const punched=(F,k,v,h,{u0=0,u1=F.L,bay=3.4,wide=1.8,a=1,c=2.8,...o}={})=>F.row(k,u0,u1,v,v+h,bays(u0,u1,bay).map(([s,e])=>[(s+e-wide)/2,(s+e+wide)/2]),v+a,v+c,o);
/* 拱窗的玻璃：弧頂用多邊形，直向窗框 */
const archPane=(F,{p,d},g,fr,cols,rows)=>{const u0=p[0][0],u1=p[1][0],v0=p[0][1],s=p[2][1];F.quad(g,p.map(q=>[q[0],q[1],d]),[0,0,1]);
 for(let i=1;i<cols;i++){const u=u0+(u1-u0)*i/cols,r=(u1-u0)/2;F.rect(fr,u-.04,u+.04,v0,s+Math.sqrt(Math.max(0,r*r-(u-u0-r)**2)),d-.05)}
 for(let i=0;i<=rows;i++){const v=v0+(s-v0)*i/rows;F.rect(fr,u0,u1,v-.04,v+.04,d-.05)}};

export const HALLS={
 /* 新聞大廈：鮭魚色牆、藍綠長窗、每格一道直柱；上方兩層內縮、斜簷；旁邊有玻璃電梯塔 */
 J(k){const{b}=k,F=k.vol(b.poly,1,3),S=F[7],H=k.y(4);
  for(let f=1;f<=3;f++)for(const w of F)w.L>9?ribbon(w,'salmon',k.y(f),k.h,{bay:4.16,cols:3,rows:2,a:.85,c:3.2}):w.rect('salmon',0,w.L,k.y(f),k.y(f+1),0);
  for(let i=0;i<=10;i++){const u=Math.min(Math.max(S.L*i/10,.2),S.L-.2);S.box('salmonD',u-.2,u+.2,0,H+.7,-.3,0)}
  k.roof('salmon',b.poly,H,.7);
  const up=S.plan(20.5,40,3,24),U=k.vol(up,4,5),T=k.top;
  for(let f=4;f<=5;f++)for(const w of U)ribbon(w,'salmon',k.y(f),k.h,{bay:3.9,pier:.7,cols:3,rows:2,a:1,c:2.8});
  for(const w of U)for(const[s]of[...bays(0,w.L,3.9),[w.L]]){const u=Math.min(Math.max(s,.25),w.L-.25);w.box('pale',u-.22,u+.22,H,T,-.25,0)}
  k.eave('salmonD',up,T,1.4,.45,1);S.box('white',31,35,T+.4,T+2.8,8,12,true);k.acs(S,9,6,H,6);
  /* 直書樓名的灰色面板 */
  S.box('shade',14.2,17,0,4,-.45,0);k.sign(S,'新聞大廈',{u:15.6,v:2.1,w:-.5,s:.62,gap:.85,down:true});
  const L=S.plan(42.9,47.9,3.5,8.5);k.lift(L,15.4,'white');
  for(const[y,o,t]of[[11.6,.9,.35],[15.4,1.2,.5]]){k.eave('white',L,y,o,t,.1);k.flat('white',L,y,-1)}},

 /* 世界大廈：四面同色長窗，臨路面右側是整片實牆直書樓名，屋頂有白色大招牌 */
 W(k){const{b}=k,F=k.vol(b.poly,1,5),S=F[7],T=k.top,m=20.3;
  for(let f=1;f<=5;f++)for(const w of F){const o={bay:2.05,pier:.16,cols:2,rows:1,a:1.15,c:3.15,g:'g_grey'};
   if(w===S)ribbon(w,'salmon',k.y(f),k.h,{...o,u1:m});else w.L>8?ribbon(w,'salmon',k.y(f),k.h,{...o,u0:1.2,u1:w.L-1.2}):0;
   if(w!==S)for(const[p,q]of w.L>8?[[0,1.2],[w.L-1.2,w.L]]:[[0,w.L]])w.rect('salmon',p,q,k.y(f),k.y(f+1),0)}
  k.roof('salmon',b.poly,T,.5);S.box('salmon',m,S.L,0,T+1,-.3,1.4,true);
  k.sign(S,'世界大廈',{u:(m+S.L)/2,v:10.9,w:-.36,s:1.25,gap:2.7,down:true,color:'#6d2a22'});
  S.box('white',1,19.6,T+1.3,T+6.2,.5,.9,true);for(let u=1.6;u<19.6;u+=3.3)S.box('steel',u,u+.15,T,T+1.3,.6,.8,true);
  k.sign(S,'世新大學',{u:10.3,v:T+3.75,w:.42,s:3.4,gap:4.1,color:'#a3201f'});k.acs(S,15,3,T,6)},

 /* 行政大樓：白色挑簷、深直柱夾通高玻璃；端牆有玻璃長窗和直書樓名 */
 AD(k){const{b}=k,F=k.vol(b.poly,1,3),[NW,NE,SE,SW]=F,T=k.top;
  SW.row('white',0,SW.L,0,3,[[13.2,18.2]],.05,2.9,{d:1.6,cols:3,g:'g_dark',rev:'shade'});SW.row('white',0,SW.L,3,T,[[13.9,18]],3.2,12.5,{cols:5,rows:7,g:'g_deep'});
  k.sign(SW,'行政大樓',{u:11.3,v:7.6,s:1.05,gap:2.2,down:true,color:'#a8211f'});
  for(const w of[SE,NW]){punched(w,'white',0,3.4,{bay:3.1,wide:2.4,a:.3,c:3,d:1.3,rev:'shade',g:'g_dark'});w.row('white',0,w.L,3.4,T,bays(.5,w.L-.5,3.1).map(([s,e])=>[s+.4,e-.4]),3.7,12.5,{d:.95,cols:2,rows:6,g:'g_deep'})}
  for(let f=1;f<=3;f++)punched(NE,'white',k.y(f),k.h,{bay:4.6,wide:2,a:1.2,c:3.2});
  k.eave('white',b.poly,T,1.7,1.1);SE.box('white',32,39.5,3,3.4,-5,0);for(const u of[32.3,38.9])SE.box('white',u,u+.35,0,3,-4.8,-4.45,true);k.acs(SE,14,8,T+1.1,5);k.tank(SE,30,11,T+1.1)},

 /* 通識大樓：白牆，陽台和藍綠窗一格隔一格 */
 G(k){const{b}=k,F=k.vol(b.poly,1,7),[NW,NE,SE,SW]=F,T=k.top,deep={d:1.5,g:'g_dark',rev:'shade',fr:'steel'};
  for(let f=1;f<=7;f++){const v=k.y(f),g=f===1;
   for(const w of[SE,NW])w.row('whiteP',0,w.L,v,v+k.h,bays(.4,w.L-.4,3.76).map(([s,e],i)=>g?[s+.2,e-.2,{g:'g_dark',cols:3}]:i%2?[s+.3,e-.3,{cols:3}]:[s+.15,e-.15,deep]),v+(g?.35:1.05),v+3.1);
   SW.row('whiteP',0,SW.L,v,v+k.h,[[7.6,11.9]],v+1.05,v+3,{cols:3});punched(NE,'whiteP',v,k.h,{bay:4.3,wide:2.2,a:1.05,c:3})}
  k.roof('whiteP',b.poly,T,1.1);k.sign(SW,'通識大樓',{u:4.2,v:16.4,s:1.9,gap:4.1,down:true,color:'#55585a',font:'700 200px "Noto Serif TC","DFKai-SB",serif'});
  SE.box('brick',1,SE.L-9,0,.9,-2.2,-1.2,true);k.tank(SE,8,6,T);k.tank(SE,11,6,T);k.acs(SE,20,5,T,7);SE.box('whiteP',28,34,T,T+3,3,9,true)},

 /* 圖書館：白色小磚、厚挑簷、頂樓拱窗，外掛折返樓梯。拱窗和樓梯放在西南面是推估 */
 L(k){const{b}=k,F=k.vol(b.poly,1,6),SW=F[3],T=k.top;
  const pair=(w,v,o)=>w.row('tileW',0,w.L,v,v+k.h,bays(0,w.L,6.1).flatMap(([s,e])=>{const m=(s+e)/2;return[[m-1.7,m-.3],[m+.3,m+1.7]]}),v+1.05,v+2.75,{cols:2,...o});
  for(let f=1;f<=6;f++)for(const w of F){if(f<6){pair(w,k.y(f));continue}
   const hs=bays(1,w.L-1,2.3).filter((_,i)=>i%6!==5).map(([s,e])=>archHole((s+e)/2-.7,(s+e)/2+.7,k.y(6)+.7,k.y(6)+2.1,.3,8));w.panel('tileW',0,w.L,k.y(6),T,hs);for(const h of hs)archPane(w,h,'g_dark','brown',2,2)}
  k.eave('tileW',b.poly,T,1.3,1.5);k.sign(SW,'圖書館',{u:5,v:T+.75,w:-1.37,s:1.25,gap:1.75,color:'#97231f'});
  const a=10,c=21,o=-3.4,q='tileW';
  for(let f=1;f<=5;f++){const v=k.y(f),n=k.y(f+1),up=f%2,[s,e]=up?[a,c]:[c,a],P=(d0,d1,w)=>[[s,v+d0,w],[e,n+d0,w],[e,n+d1,w],[s,v+d1,w]];
   SW.quad(q,P(-.3,1.15,o),[0,0,1]);SW.quad(q,P(-.3,1.15,o+.2),[0,0,-1]);SW.quad(q,[[s,v+1.15,o],[e,n+1.15,o],[e,n+1.15,o+.2],[s,v+1.15,o+.2]],[0,1,0]);
   SW.quad('shade',[[s,v-.3,o],[e,n-.3,o],[e,n-.3,0],[s,v-.3,0]],[0,-1,0]);SW.quad('deck',[[s,v,o],[e,n,o],[e,n,0],[s,v,0]],[0,1,0]);
   const[x,y]=up?[c,c+3]:[a-3,a];SW.box(q,x,y,n-.3,n+1.15,o,o+.2,true);SW.box('deck',x,y,n-.3,n,o+.2,0);SW.box(q,up?y-.2:x,up?y:x+.2,n-.3,n+1.15,o+.2,0)}
  for(const u of[a-2.9,c+2.6])SW.box(q,u,u+.3,0,k.y(6),o+.05,o+.35,true);
  const A=k.vol(b.low,1,b.lowN);for(let f=1;f<=b.lowN;f++)for(const w of A)punched(w,'tileW',k.y(f),k.h,{bay:3.7,wide:2.2,cols:3});k.roof('tileW',b.low,k.y(b.lowN+1),.9);
  k.tank(SW,30,8,T+1.5);k.tank(SW,30,11,T+1.5);k.acs(SW,12,14,T+1.5,6)},

 /* 大禮堂：白牆、深色直長窗、紅色直條，屋頂有白色大箱體。凸出的一樓門廳是推估 */
 A(k){const p=k.b.poly,q=[p[0],p[1],p[2],p[3]],F=k.vol(q,1,6),[N,E,S,W]=F,T=k.top,g=3;
  for(const w of[W,S,N]){const B=bays(g,w.L-g,4.3);
   w.row('white',0,w.L,0,4.4,B.map(([s,e])=>[s+.5,e-.5]),.3,3.5,{d:.8,cols:3,g:'g_dark',rev:'shade'});
   w.row('white',g,w.L-g,4.4,T,B.map(([s,e])=>[(s+e)/2-.8,(s+e)/2+.8]),5.3,24.6,{d:.4,cols:3,rows:15,g:'g_dark'});
   for(const u of[...B.map(([s])=>s),w.L-g])w.box('red',u-.38,u+.38,4.4,T-.5,-.5,0);
   for(let f=2;f<=6;f++)for(const u of[0,w.L-g])w.row('white',u,u+g,k.y(f),k.y(f+1),[[u+.9,u+2.1]],k.y(f)+1.4,k.y(f)+2.8,{g:'g_dark'})}
  for(let f=1;f<=6;f++)punched(E,'white',k.y(f),k.h,{bay:5,wide:2.2,a:1.3,c:3.1,g:'g_dark'});
  k.eave('pale',q,T,1.1,1.3,.8);
  const X=k.faces(W.plan(W.L*.15,W.L*.85,5,27));for(const w of X){w.rect('white',0,w.L,T+1.3,T+6.3,0);for(const[s]of bays(0,w.L,5.4))w.rect('shade',s,s+.1,T+1.3,T+6.3,-.02);w.rect('shade',0,w.L,T+6.1,T+6.3,-.03)}
  k.flat('pale',W.plan(W.L*.15,W.L*.85,5,27),T+6.3);
  const L=[p[6],[30.4,p[7][1]],[29.6,p[4][1]],p[5]],V=k.vol(L,1,1);for(const w of V)w.L>9?w.row('white',0,w.L,0,4.4,bays(.4,w.L-.4,3.6).map(([s,e])=>[s+.3,e-.3]),.1,3.4,{d:1.2,cols:3,g:'g_dark',rev:'shade'}):w.rect('white',0,w.L,0,4.4,0);k.eave('white',L,4.4,.8,.6)},

 /* 傳播大廈：淺灰石板、咖啡色窗框、三層高拱窗、頂樓一排拱窗。
    正面和門廊朝東：OSM 的輪廓、階梯和「傳播學院大門」都在東側。操場那面沒有照片，窗型是推估 */
 C(k){const{b}=k,F=k.vol(b.poly,1,6),E=F[5],L=E.L,T=k.top,Y=k.y(6),o={g:'g_brown',fr:'brown'},m=(L-6)/2;
  for(const w of F){const n=w.L<9?1:Math.round(w.L/2.6),hs=bays(.3,w.L-.3,(w.L-.6)/n).map(([s,e])=>archHole((s+e)/2-.75,(s+e)/2+.75,Y+.8,Y+2,.25,8));
   w.panel('stone',0,w.L,Y,T,hs);for(const h of hs)archPane(w,h,'g_brown','brown',2,2);w.box('stone',0,w.L,Y-.35,Y+.15,-.35,0);
   if(w!==E)for(let f=1;f<=5;f++)punched(w,'stone',k.y(f),k.h,{...o,bay:w.L<9?w.L:3.7,wide:1.9,a:1,c:2.8,rows:2})}
  for(const u0 of[0,L-m]){const X=u=>u0?L-u:u,R=[];
   for(let f=1;f<=5;f++)for(const u of f<3?[1.5,4.6,7.3]:[1.5,7.3])R.push([X(u)-.7,X(u)+.7,k.y(f)+1,k.y(f)+2.8]);
   const A=archHole(X(4.6)-1.35,X(4.6)+1.35,k.y(3)+.1,15.6,.35,12);
   E.panel('stone',u0,u0+m,0,Y,[...R.map(([a,c,p,q])=>({p:[[a,p],[c,p],[c,q],[a,q]],d:.25})),A]);for(const r of R)E.win(...r,{...o,d:.25,rows:2});archPane(E,A,'g_dark','brown',4,8)}
  for(let f=1;f<=5;f++)E.row('stone',m,L-m,k.y(f),k.y(f+1),[[L/2-2.2,L/2+2.2]],k.y(f)+1,k.y(f)+2.9,{...o,cols:4,rows:2});
  for(const u of[m,L-m])E.box('stone',u-.4,u+.4,0,Y,-.55,0);
  k.eave('stone',b.poly,T,.5,.7);
  /* 門廊：寬 8、深 4 公尺，依 OSM 輪廓 */
  const c=L/2;for(const u of[c-4,c+3])E.box('porch',u,u+1,0,3.9,-4.4,-3.4,true);E.box('porch',c-4.4,c+4.4,3.8,4.4,-4.8,0);E.box('porch',c-4.9,c+4.9,4.4,5.2,-5.3,0);
  E.box('brown',c-2.9,c+2.9,3.95,5.05,-5.45,-5.3);k.sign(E,'傳播大廈',{u:c,v:4.5,w:-5.5,s:.75,gap:1.25,color:'#c9a45a'});k.tank(E,5,8,T+.7);k.tank(E,8,8,T+.7);k.acs(E,12,14,T+.7,5)},

 /* 管理學院：灰板夾連續綠玻璃、每層遮陽棧道、一二樓挑高柱列、東端圓弧玻璃塔 */
 M(k){const{b}=k,F=k.vol(b.poly,1,7),[N,E,S,W]=F,T=k.top,L=S.L;
  S.rect('g_deep',0,L,0,7.4,3);for(const[u]of bays(0,L,2.4))S.rect('frame',u,u+.09,0,7.4,2.95);S.box('grey',0,L,3.6,4.2,2.6,3);S.quad('pale',[[0,7.4,0],[L,7.4,0],[L,7.4,3],[0,7.4,3]],[0,-1,0]);S.quad('deck',[[0,.03,0],[L,.03,0],[L,.03,3],[0,.03,3]],[0,1,0]);S.rect('grey',0,L,7.4,8,0);
  for(const u of[0,L])S.quad('grey',[[u,0,0],[u,0,3],[u,7.4,3],[u,7.4,0]],[u?-1:1,0,0]);
  for(let i=0;i<=8;i++){const[x,,z]=S.at(.8+(L-1.6)*i/8,0,.75);k.p.cylinder('pale',x,z,.6,0,7.4,14)}
  const walk=(v,rail)=>{S.box('steel',0,L+.3,v,v+.08,-1.4,-.95);S.box('steel',0,L+.3,v,v+.06,-.7,-.3);for(const[u]of[...bays(0,L,2.87),[L]])S.box('steel',u,u+.1,v-.22,v+.02,-1.45,0);if(rail)for(const q of[.5,.95])S.rect('steel',0,L+.3,v+q,v+q+.05,-1.4)};
  for(let f=3;f<=7;f++){const v=k.y(f);S.row('grey',0,L,v,v+4,[[.25,L]],v+1.4,v+3.95,{d:.1,cols:24});walk(v+1.3,true)}walk(T+.5);
  for(const[u]of bays(0,L,7.2))S.rect('steel',u+3.6,u+3.66,8,T+.5,-1.42);
  for(let f=1;f<=7;f++){const v=k.y(f);ribbon(N,'grey',v,4,{bay:5.7,cols:4,a:1.2,c:3.4});E.row('grey',0,E.L,v,v+4,f===1?[[8.2,10.2]]:[[4,5.4],[9.3,10.3],[19.3,20.4]],v+(f===1?.8:1.3),v+3.2,{cols:1,rows:2,g:'g_dark'});punched(W,'grey',v,4,{bay:7,wide:1.6,a:1.3,c:3,g:'g_dark'})}
  k.roof('grey',b.poly,T,1);E.box('grey',0,3.2,0,T+1.8,-.6,.6,true);E.box('grey',6.6,9.4,0,T+1.3,-.35,.4,true);
  /* 圓弧玻璃塔 */
  const arc=[[10.7,0]];for(let i=0;i<=14;i++){const t=Math.PI*i/14;arc.push([14.6-3.9*Math.cos(t),-1-3.2*Math.sin(t)])}arc.push([18.5,0]);
  for(let i=1;i<arc.length;i++){const[u0,w0]=arc[i-1],[u1,w1]=arc[i],mu=(u0+u1)/2-14.6,mw=-((w0+w1)/2+1),n=i===1?[-1,0,0]:i===arc.length-1?[1,0,0]:[mu,0,mw],q=(p,v0,v1,o)=>E.quad(p,[[u0,v0,w0],[u1,v0,w1],[u1,v1,w1],[u0,v1,w0]].map(([u,v,w])=>[14.6+(u-14.6)*o,v,w<-1?-1+(w+1)*o:w]),n);
   q('g_teal',0,T+.6,1);for(let f=1;f<=7;f++){q('frame',k.y(f+1)-.06,k.y(f+1)+.06,1.012);q('frame',k.y(f)+1.1,k.y(f)+1.18,1.012)}q('frame',T+.3,T+.6,1.015)}
  E.box('grey',7.7,10.6,3.3,3.55,-1.8,0);
  E.quad('deck',arc.map(([u,w])=>[u,T+.6,w]),[0,1,0]);
  S.box('grey',20,34,T,T+3,8,15,true);k.acs(S,38,9,T,8)},

 /* 全媒體大樓：米色牆、深褐外框把窗串成直向群組；東面掛大幅帆布。掛在東面是推估 */
 OM(k){const{b}=k,F=k.vol(b.poly,1,8),[N,E,S,W]=F,T=k.top;
  for(let f=1;f<=8;f++){const v=k.y(f);
   E.row('beige',0,E.L,v,v+k.h,[[7.9,11.4]],v+1,v+3.2,{d:1.2,g:'g_dark',rev:'shade',fr:'umber'});E.box('beige',7.7,11.7,v-.1,v+.95,-.8,0);
   for(const w of[N,S,W])w.row('beige',0,w.L,v,v+k.h,bays(.6,w.L-.6,4.8).map(([s,e])=>[s+.8,e-.8]),v+.8,v+3,{g:'g_dark',fr:'umber',cols:3,d:.3})}
  const box=(w,a,c,p,q)=>{for(const e of[[a,a+.35,p,q],[c-.35,c,p,q],[a+.35,c-.35,p,p+.35],[a+.35,c-.35,q-.35,q]])w.box('umber',...e,-.5,0)};
  for(const w of[N,S,W])bays(.6,w.L-.6,4.8).forEach(([s,e],i)=>{for(const[p,q]of i%2?[[1,3],[4,6],[7,8]]:[[1,2],[3,5],[6,8]])box(w,s+.35,e-.35,k.y(p)+.45,k.y(q)+3.35)});
  k.roof('beige',b.poly,T,1.2);for(const w of F)w.box('umber',0,w.L,T+1.2,T+1.55,-.35,.2);box(E,.3,7.4,T-3.4,T+1);
  E.box('navy',.5,7.1,4.4,T-3.7,-.4,0);for(const[c,p,q]of[['navy',4.65,10],['sea',10,16],['sky',16,T-3.95]])E.rect(c,.75,6.85,p,q,-.42);k.tank(N,5,5,T);k.acs(N,8,6,T,3)},

 /* 智能攝製基地：下半白牆、上半咖啡色金屬斜屋面，操場側有深藍門洞 */
 V(k){const{b}=k,F=k.vol(b.poly,1,1),[N,E,S,W]=F,H=5.2,out=inset(b.poly,-.6),rim=inset(b.poly,4.6);
  const door=(w,us)=>w.row('whiteP',0,w.L,0,H,us.map(u=>[u,u+3.2]),.05,3.7,{d:.9,cols:2,g:'g_dark',rev:'navy',fr:'navy'});door(N,[28,45]);door(S,[18,40]);door(E,[9]);door(W,[9]);
  N.box('dark',0,7,0,H+.3,-.6,0);for(let u=.4;u<7;u+=.7)N.rect('steel',u,u+.08,.3,H,-.63);
  k.ring('shade',b.poly,out,H-.1,H-.1,[0,-1]);k.ring('brownM',out,out,H-.1,H+.3,[1,0]);k.ring('brownM',out,rim,H+.3,k.top,[1,.8]);k.flat('brownM',rim,k.top);
  for(const w of k.faces(rim))w.box('shade',0,w.L,k.top,k.top+.15,-.1,.15)},

 /* 校本部宿舍：紅磚夾淺色直窗、每層深色樓板線。右棟（女生宿舍）蓋在高處，正面有加蓋樓梯、電梯塔和綠色玻璃走廊。
    電梯塔位置取自 OSM；樓梯兩段加中間平台、各處高度依街景和官網照片比例估計；平台旁的諮商中心門窗是推估 */
 K(k){const{b}=k,T=k.top,G=k.y0,skin=(F,n,v0)=>{for(const w of F){for(let f=0;f<n;f++)punched(w,'brick',v0+f*k.h,k.h,{bay:3.1,wide:1.45,a:.35,c:3.3,d:.35,cols:2,rows:3,rev:'pale',fr:'pale',g:'g_dark'});for(let f=0;f<=n;f++)if(f||v0)w.box('dark',0,w.L,v0+f*k.h-.14,v0+f*k.h+.1,-.5,0)}};
  const F=k.vol(b.poly,1,b.n),N=F[0],A=k.faces(b.low),H2=b.lowN*k.h;skin(F,b.n,G);skin(A,b.lowN,0);
  k.roof('brick',b.poly,T,1);k.tank(N,8,5,T);k.acs(N,13,4,T,4);k.roof('brick',b.low,H2,1);k.tank(A[0],8,5,H2);k.acs(A[0],13,4,H2,4);
  /* 高出馬路的基座，平台那一層有門窗 */
  for(const w of F)if(w!==N)w.rect('conc',0,w.L,0,G,0);const M=G/2;N.rect('conc',0,N.L,0,M,0);N.row('conc',0,N.L,M,G,[[12.8,14.4],[15.2,17],[18,19.8],[20.8,22.6]],M+.1,M+2.4,{g:'g_dark',fr:'pale',rev:'shade'});
  /* 電梯塔和塔旁的矮屋 */
  const E=N.plan(2.6,5.8,-6.2,-2.9),H=G+4.4;k.lift(E,H,'brick',H/5);
  const q=inset(E,-.6),m=inset(E,1.55);k.ring('roofred',q,q,H,H+.22,[1,0]);k.flat('roofred',q,H,-1);k.ring('roofred',q,m,H+.22,H+1.1,[1,1]);
  N.box('brick',-.8,2.6,0,2.7,-5.8,-3.2,true);N.rect('g_deep',-.2,2,.9,2.2,-5.83);
  /* 綠色玻璃天橋，接到沿著正面的走廊 */
  const g=24,pane=(u0,u1,w)=>{N.rect('g_teal',u0,u1,G,G+2.3,w);for(const[u]of[...bays(u0,u1,1.7),[u1-.1]])N.rect('green',u,u+.1,G,G+2.3,w-.03);N.rect('green',u0,u1,G+.95,G+1.05,w-.03)};
  N.box('dark',2.9,g,G-.35,G,-1.3,0);N.box('green',2.7,g+.2,G+2.3,G+2.55,-1.5,0);N.box('dark',2.9,5.5,G-.35,G,-2.9,-1.3);N.box('green',2.7,5.7,G+2.3,G+2.55,-2.9,-1.5);pane(5.5,g,-1.28);
  for(const[u,n]of[[2.9,-1],[5.5,1]])N.quad('g_teal',[[u,G,-2.9],[u,G,-1.28],[u,G+2.3,-1.28],[u,G+2.3,-2.9]],[n,0,0]);
  /* 加蓋樓梯：[起點, 終點, 起點高, 終點高] */
  const a=-3.8,c=-1.6,R=2.75,run=[[6.6,12.4,0,M],[12.4,17.2,M,M],[17.2,23.4,M,G],[23.4,27,G,G]];
  for(const[u0,u1,v0,v1]of run){const s=(v0a,v0b,v1a,v1b,p,w,n)=>N.quad(p,[[u0,v0a,w],[u1,v1a,w],[u1,v1b,w],[u0,v0b,w]],[0,0,n]),top=(p,d,w0,w1,n)=>N.quad(p,[[u0,v0+d,w0],[u1,v1+d,w0],[u1,v1+d,w1],[u0,v0+d,w1]],[0,n,0]);
   const n=Math.round((v1-v0)/.17);if(n)for(let i=0;i<n;i++){const x=u0+(u1-u0)*i/n,y=u0+(u1-u0)*(i+1)/n,v=v0+(v1-v0)*i/n,z=v+(v1-v0)/n;N.quad('ash',[[x,v,a],[x,v,c],[x,z,c],[x,z,a]],[-1,0,0]);N.quad('pale',[[x,z,a],[y,z,a],[y,z,c],[x,z,c]],[0,1,0])}else top('pale',.02,a,c,1);
   for(const[w,o]of[[a,1],[c,-1]]){s(v0-.32,v0+.2,v1-.32,v1+.2,'pale',w-.02*o,o);s(v0+1,v0+1.08,v1+1,v1+1.08,'umber',w-.02*o,o)}top('shade',-.32,a,c,-1);
   for(let x=u0;x<u1;x+=.4){const v=v0+(v1-v0)*(x-u0)/(u1-u0);N.rect('umber',x,x+.05,v+.1,v+1,a-.02)}
   for(const[x]of bays(u0,u1,2.4)){const v=v0+(v1-v0)*(x-u0)/(u1-u0);for(const w of[a,c-.14])N.box('ash',x,x+.14,Math.max(0,v-1),v+R,w,w+.14,true)}
   top('umber',R+.16,a-.45,c+.2,1);top('shade',R,a-.45,c+.2,-1);for(const[w,o]of[[a-.45,1],[c+.2,-1]])s(v0+R-.05,v0+R+.18,v1+R-.05,v1+R+.18,'umber',w,o)}
  N.box('conc',23.4,27,G-.32,G+.02,c,0);
  N.box('white',13.2,15.4,M+1,M+1.9,a-.1,a-.05);
  /* 樓梯下的植栽和路邊樹籬 */
  let seed=31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,L=[],put=(u,v,w,r,t)=>{const[x,,z]=N.at(u,0,w);L.push([x,v,z,r,t])};
  for(let u=8;u<36;u+=.95)put(u,.35,-5.4,.55,'#5a7040');
  for(let u=10;u<37;u+=1.5){const h=u<12.4?2:u<17?3:u<23?4.6:5.6;for(let v=.7;v<h;v+=1.5)put(u+rnd()*.6,v,u<27?-3.1+rnd()*.5:-1.4-rnd(),.9+rnd()*.25,rnd()<.5?'#4c6138':'#55683f')}
  plantBushes(k.root,L,rnd)}
};
