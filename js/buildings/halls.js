import {archHole} from '../scene/batch.js';
import {bays,inset} from '../scene/massing.js';
import {plantBushes} from '../scene/site.js';
import {adFront} from './adfront.js';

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

/* 上緣是淺弧形的窗洞 */
const segHole=(a,c,v,s,h,d)=>{const p=[[a,v],[c,v]];for(let i=0;i<=8;i++){const t=i/4-1;p.push([(a+c)/2-(c-a)/2*t,s+h*(1-t*t)])}return{p,d}};
/* 一塊長方形量體的正面和左右側面 */
const wing=(k,F,u0,u1,w0,w1)=>{const[,right,front,left]=k.faces(F.plan(u0,u1,w0,w1));return{front,right,left}};

export const HALLS={
 /* 新聞大廈：依 2025 年 4 月街景，三層連續藍綠玻璃夾棕粉色樓板帶，每格上方有短托座；左段一樓玻璃較高，中間是直書樓名的牆。
    上方兩層內縮、斜簷。東端是透空的樓梯塔，中間一道淺綠板，兩側平台錯開半層（2017 年街景）。
    蓋在一整面粉紅擋土牆上，一樓比木柵路高約 7.5 公尺；高度和樓梯位置是估計 */
 J(k){const{b}=k,F=k.vol(b.poly,1,3),S=F[7],H=k.y(4),A=14.4,B=18.2;
  /* 一段長窗：每格一窄三寬，上下兩排 */
  const strip=(w,f,u0,u1,{tall,arm=true}={})=>{const v=k.y(f),a=v+(tall?.1:.75),c=v+3.3,n=tall?3:2;w.rect('terra',u0,u1,v,a,0);w.box('terra',u0,u1,c,v+k.h+(f<3?.75:0),-.24,0);
   for(const[s,e]of bays(u0,u1,4.16)){const x=[0,.13,.42,.71,1].map(t=>s+(e-s)*t);for(let i=0;i<4;i++){for(let j=0;j<n;j++)w.rect('g_sky',x[i],x[i+1],a+(c-a)*j/n,a+(c-a)*(j+1)/n,.08);w.rect('frame',x[i],x[i]+.08,a,c,.03)}
    if(arm)w.box('terraD',s-.2+(s?0:.2),s+.2,c+.1,c+.85,-.6,-.2)}
   for(let j=0;j<=n;j++)w.rect('frame',u0,u1,a+(c-a-.08)*j/n,a+(c-a-.08)*j/n+.08,.03)};
  for(let f=1;f<=3;f++)for(const w of F){if(w===S){if(f===1){strip(S,1,0,A,{tall:true});strip(S,1,B,S.L)}else strip(S,f,0,S.L)}else if(w===F[6])strip(w,f,0,w.L);else w.L>9?ribbon(w,'terra',k.y(f),k.h,{bay:4.16,cols:3,rows:2,a:.85,c:3.2,g:'g_sky'}):w.rect('terra',0,w.L,k.y(f),k.y(f+1),0)}
  k.roof('terra',b.poly,H,.45);S.box('steel',0,S.L,H+.95,H+1.01,-.03,.03,true);
  const up=S.plan(20.5,40,3,24),U=k.vol(up,4,5),T=k.top;
  for(let f=4;f<=5;f++)for(const w of U)ribbon(w,'terra',k.y(f),k.h,{bay:3.9,pier:.7,cols:3,rows:2,a:1,c:2.8,g:'g_sky'});
  for(const w of U)for(const[s]of[...bays(0,w.L,3.9),[w.L]]){const u=Math.min(Math.max(s,.25),w.L-.25);w.box('pale',u-.22,u+.22,H,T,-.25,0)}
  k.eave('terraD',up,T,1.4,.45,1);k.hut(S,31,35,8,12,T+.4,2.4,'white');k.acs(S,3,8,H,7);k.acs(S,3,12,H,5);
  /* 直書樓名的牆 */
  S.box('plaque',A,B,k.y0-.3,k.y(1)+3.3,-.35,0);S.box('terra',A,B,k.y(1)+3.3,k.y(2)+.75,-.24,0);k.sign(S,'新聞大廈',{u:(A+B)/2,v:k.y0+1.75,w:-.4,s:.6,gap:.82,down:true});
  /* 樓梯塔：R 是朝前校門的那一面 */
  {const p=S.plan(42.9,47.9,3.5,8.5),[,R,N]=k.faces(p),y=k.y0,h=y+15.4,m=1.7,n=3.3;
   for(const w of k.faces(p))w.rect('rockpink',0,w.L,0,y,0);
   R.box('mint',m,n,y,h,-.08,1.6,true);for(let v=y+1.15;v<h;v+=1.15)R.rect('slate',m,n,v-.03,v+.03,-.1);R.box('shade',m,n,y,h,1.6,4.8);
   for(const u of[0,4.75])for(const w of[0,4.75])R.box('pale',u,u+.25,y,h+2.2,w,w+.25,true);
   for(const[u0,u1,o]of[[0,m,0],[n,5,1.8]])for(let v=y+o;v<h-1;v+=k.h){R.box('conc',u0,u1,v-.28,v,0,5,true);for(const q of[0,4.9])R.box('mint',u0,u1,v+.1,v+.8,q,q+.1,true);R.box('white',u0,u1,v+1,v+1.06,0,.06,true);
    const s=u0?4.9:0;R.box('mint',s,s+.1,v+.1,v+.8,0,5,true)}
   k.eave('white',p,h,.9,.35,.1);k.flat('shade',p,h-.02,-1);k.eave('white',p,h+2.2,1.2,.45,.1);k.flat('shade',p,h+2.18,-1);for(const w of k.faces(inset(p,1)))w.rect('pale',0,w.L,h+.35,h+2.2,0);for(const u of[1.6,3.2])for(const w of[R,N])w.box('white',u,u+.2,h+.35,h+2.2,-.7,-.5,true)}
  /* 擋土牆：五層往內收，每層頂上一道灰綠色壓條、中間一道較淺的線；其他三面是直牆 */
  {const y=k.y0,p=inset(b.poly,-2.4),n=5,h=y/n,u0=-2.6,u1=S.L+7.5;k.ring('rockpink',p,p,0,y,[1,0]);k.flat('deck',p,y-.02);
   for(let i=0;i<n;i++){const w=-6.4+i*.75,e=u1-(i*.5);S.quad('rockpink',[[u0,h*i,w],[e,h*i,w],[e,h*(i+1),w+.3],[u0,h*(i+1),w+.3]],[0,0,1]);S.box('mosaicG',u0,e+.1,h*(i+1)-.22,h*(i+1),w+.12,w+.8);S.quad('sage',[[u0,h*(i+.42),w+.1],[e,h*(i+.42),w+.1],[e,h*(i+.58),w+.15],[u0,h*(i+.58),w+.15]],[0,0,1]);for(const[u,d]of[[u0,-1],[e,1]])S.quad('rockpink',[[u,h*i,w],[u,h*i,3],[u,h*(i+1),3],[u,h*(i+1),w+.3]],[d,0,0])}
   S.quad('deck',[[u0,y-.03,-3.2],[u1-2,y-.03,-3.2],[u1-2,y-.03,3],[u0,y-.03,3]],[0,1,0]);for(const v of[.55,1.05])S.box('white',u0,u1-2.2,y+v,y+v+.05,-3,-2.95,true);
   const m=40,a=u1-2,t=.3,r=y/m;for(let i=0;i<m;i++){const v=y-r*(i+1),x=a+t*i;S.quad('ash',[[x,v,-.4],[x,v,2],[x,v+r,2],[x,v+r,-.4]],[1,0,0]);S.quad('pale',[[x,v,-.4],[x+t,v,-.4],[x+t,v,2],[x,v,2]],[0,1,0])}
   for(const w of[-.4,2])for(const d of[1,-1])S.quad('rockpink',[[a,0,w],[a+t*m,0,w],[a+t*m,.3,w],[a,y+.3,w]],[0,0,d]);for(const w of[-.35,1.95])S.quad('steel',[[a,y+.95,w],[a+t*m,.95,w],[a+t*m,1.01,w],[a,y+1.01,w]],[0,0,1])}},

 /* 世界大廈：四面同色長窗，臨路面右側是整片實牆直書樓名，屋頂有白色大招牌 */
 W(k){const{b}=k,F=k.vol(b.poly,1,5),S=F[7],T=k.top,m=20.3;
  for(let f=1;f<=5;f++)for(const w of F){const o={bay:2.05,pier:.16,cols:2,rows:1,a:1.15,c:3.15,g:'g_teal'};
   if(w===S)ribbon(w,'salmon',k.y(f),k.h,{...o,u1:m});else w.L>8?ribbon(w,'salmon',k.y(f),k.h,{...o,u0:1.2,u1:w.L-1.2}):0;
   if(w!==S)for(const[p,q]of w.L>8?[[0,1.2],[w.L-1.2,w.L]]:[[0,w.L]])w.rect('salmon',p,q,k.y(f),k.y(f+1),0)}
  k.roof('salmon',b.poly,T,.5);S.box('salmon',m,S.L,0,T+1,-.3,1.4,true);
  k.sign(S,'世界大廈',{u:(m+S.L)/2,v:10.9,w:-.36,s:1.25,gap:2.7,down:true,color:'#6d2a22'});
  S.box('white',1,19.6,T+1.3,T+6.2,.5,.9,true);for(let u=1.6;u<19.6;u+=3.3)S.box('steel',u,u+.15,T,T+1.3,.6,.8,true);
  k.sign(S,'世新大學',{u:10.3,v:T+3.75,w:.42,s:3.4,gap:4.1,color:'#a3201f'});k.acs(S,15,3,T,6)},

 /* 行政大樓：依 2017、2018 年街景。白色大挑簷，底面往外往上斜；粗柱之間上面是整面格子玻璃、下面是兩排窗；門口是懸挑雨庇，前面有磚砌花台。
    西南端左邊三分之一往外凸、貼橫向白板，中間白牆直書樓名。屋頂的太陽能板對照衛星影像。格數、深度是估計；西北面和東北面是推估。
    整棟蓋在高台上，1 樓比下層路高一層多。這裡先當作在平地畫，最後一起抬高；坡道和下層店面在 adfront.js */
 AD(k){const Y0=k.y0;k.y0=0;const{b}=k,F=k.vol(b.poly,1,3),[NW,NE,SE,SW]=F,L=SE.L,bay=L/9,top=11.9,ed=14,mid=4.3,pane={cols:5,rows:7,g:'g_sky',d:.3},low={cols:5,rows:2,g:'g_deep',d:.3};
  for(const w of[SE,NW]){const B=bays(0,w.L,bay),cut=(i,j)=>B.slice(i,j).map(([s,e])=>[s+.55,e-.55]);
   w.row('white',0,w.L,mid,top,cut(0,9),4.7,11.5,pane);
   if(w===SE){w.row('white',0,4*bay,0,mid,cut(0,4),1,3.6,low);w.row('white',4*bay,6*bay,0,mid,cut(4,6),.1,3.3,{d:2.6,cols:4,g:'g_dark',rev:'pale'});w.row('white',6*bay,L,0,mid,cut(6,9),1,3.6,low)}else w.row('white',0,w.L,0,mid,cut(0,9),1,3.6,low);
   for(const u of[...B.map(([s])=>s),w.L])w.box('white',Math.max(0,u-.45),Math.min(w.L,u+.45),0,top+.5,-.6,0)}
  for(let f=1;f<=3;f++)punched(NE,'white',k.y(f),k.h,{bay:4.6,wide:2,a:1.1,c:2.9});
  {const n=6.2,{front:A,right:R,left:Z}=wing(k,SW,0,n,-1.8,0);for(const w of[A,R,Z]){w.rect('white',0,w.L,0,13.3,0);for(let v=.8;v<13.2;v+=.8)w.rect('shade',0,w.L,v,v+.04,-.01)}
   SW.row('white',n,SW.L,0,mid,[[13.1,16.9]],1,3.6,{...low,cols:4});SW.row('white',n,SW.L,mid,top,[[13.1,16.9]],4.9,11.3,{...pane,rows:8});SW.box('white',SW.L-.9,SW.L,0,top+.5,-.6,0);
   k.sign(SW,'行政大樓',{u:10.6,v:7.4,s:.95,gap:1.75,down:true,color:'#a8211f'})}
  k.eave('white',b.poly,ed,2.6,.7,ed-top);
  /* 雨庇和花台 */
  {const c0=4*bay-.3,c1=6*bay+1.2,bush=[];SE.box('white',c0,c1,3.5,4.7,-6.2,0);k.sign(SE,'行政大樓',{u:c1-3.2,v:4.15,w:-6.25,s:.72,gap:1.05,color:'#5b4a63'});SE.box('ash',c0,c1,0,.3,-3.4,-.6);
   for(const[s,e]of[[.4,c0-.8],[c1+.8,L-.4]]){SE.box('brick',s,e,0,.8,-2.9,-1.3,true);SE.box('ash',s-.05,e+.05,.8,.92,-2.95,-1.25);SE.quad('hedge',[[s+.2,.95,-2.7],[e-.2,.95,-2.7],[e-.2,.95,-1.5],[s+.2,.95,-1.5]],[0,1,0]);
    for(let u=s+1;u<e-.6;u+=2.2){const[x,,z]=SE.at(u,0,-2.1);bush.push([x,Y0+.95,z,.46,'#4f6a3a'])}}
   k.y0=Y0;k.base=new k.constructor(b,k.root);bush.push(...adFront(k.base,b.poly,bays));
   let seed=17;plantBushes(k.root,bush,()=>(seed=(seed*16807)%2147483647)/2147483647)}
  const R=ed+.7;k.pv(SE,1,L-1,.6,7.4,R,3);k.pv(SE,14,L-1,12,17.5,R,2);k.hut(SE,20,26.5,8.3,11.6,R,2.1,'pale','creamR');k.acs(SE,2,9.5,R,7);k.acs(SE,2,13,R,6);k.tank(SE,5,16,R);
  for(const q of Object.values(k.p.m))for(let i=1;i<q.p.length;i+=3)q.p[i]+=Y0;for(const s of k.signs){s.position.y+=Y0;s.userData.y1+=Y0}},

 /* 通識大樓：蓋在一層樓高的紅磚平台上（baseHeight）。白色金屬板牆，陽台和藍綠窗一格隔一格，灰色平簷。
    東南面依 2017、2022 年街景：八格，最左邊是窗，樓名直書在窗間的牆上；東角的陽台轉到東北面，依 2026 年 9～10 月新聞照片。
    西南面幾乎是整片白牆，只有一端有窗（2019 年空拍影片）；西北面是推估 */
 G(k){const{b}=k,P=k.y0,F=k.vol(b.poly,1,7),[NW,NE,SE,SW]=F,T=k.top,q='panelW',deep={d:1.6,g:'g_dark',rev:q,fr:'steel'};
  for(let f=1;f<=7;f++){const v=k.y(f),g=f===1,a=v+(g?.35:1.05),c=v+3.1;
   NW.row(q,0,NW.L,v,v+k.h,bays(.4,NW.L-.4,3.76).map(([s,e],i)=>g?[s+.2,e-.2,{g:'g_dark',cols:3}]:i%2?[s+.3,e-.3,{cols:3}]:[s+.15,e-.15,deep]),a,c);
   SE.row(q,0,SE.L,v,v+k.h,Array.from({length:8},(_,i)=>{const s=i*4.6,e=i<7?s+4.6:SE.L-.3;return g?[s+.3,e-.3,{g:'g_dark',cols:3}]:i%2?[s+.3,e-.3,deep]:[s+.4,e-.4,{cols:3}]}),a,c);
   NE.row(q,0,NE.L,v,v+k.h,[[.5,4.3,deep],[4.8,8.4,{cols:3}],[8.8,NE.L-.4,{cols:3}]],a,c);
   SW.row(q,0,SW.L,v,v+k.h,[[7.6,11.9]],v+1.05,v+3,{cols:3});
   /* 板縫、陽台扶手 */
   if(!g)for(let i=0;i<8;i++){const s=i*4.6;for(const t of[1.55,3.05])SE.rect('seam',s+t,s+t+.05,v,v+1.05,-.015);if(i%2)SE.box('steel',s+.3,Math.min(s+4.3,SE.L-.3),v+1.05,v+1.12,-.04,.03,true)}
   if(!g){NE.box('steel',.5,4.3,v+1.05,v+1.12,-.04,.03,true);for(const u of[1.75,3,6,7.2,10])NE.rect('seam',u,u+.05,v,v+1.05,-.015)}
   for(const w of F)w.rect('seam',0,w.L,v-.03,v+.03,-.012)}
  /* 從 1 樓到屋簷的白色柱子，柱腳是灰色 */
  for(let i=1;i<8;i++){const u=i*4.6;SE.box(q,u-.28,u+.28,P,T,-.16,0);SE.box('slate',u-.36,u+.36,P,P+.8,-.24,0)}SE.box(q,SE.L-.5,SE.L+.16,P,T,-.16,0);NE.box(q,-.16,.5,P,T,-.16,0);NE.box(q,4.3,4.8,P,T,-.12,0);
  const R=T+1;k.eave('shade',b.poly,T,.7,1,.25);k.sign(SE,'通識大樓',{u:2.3,v:(k.y(7)+k.y(4))/2+.28,s:1.2,gap:3.6,down:true,color:'#55585a',font:'700 200px "Noto Serif TC","DFKai-SB",serif'});
  k.pv(SE,1,SE.L-1,.5,5.6,R,3);k.pv(SE,1,SE.L-1,7,12,R,3);k.tank(SW,2.4,2.4,R);
  /* 平台：選樓層時不剖開。前緣在直播間上方，靠銅像那端往內縮。欄杆是三根橫管 */
  const t=k.base=new k.constructor(b,k.root),[nw,ne,S,sw]=t.faces(b.poly),L=S.L,V=[[-.4,0],[-.4,-8],[30,-8],[34.5,-4.8],[L+1.6,-4.8],[L+1.6,1.6]],at=([u,w],y)=>{const p=S.at(u,y,w);return[p[0],p[2]]};
  for(const w of[nw,ne,sw])w.rect('conc',0,w.L,0,P,0);
  t.flat('paveG',[...V,[0,1.6],[0,0]].map(p=>at(p,0)),P);
  for(let i=1;i<V.length;i++){const[A,B]=[at(V[i-1],0),at(V[i],0)],w=t.faces([B,A,B])[0],n=Math.max(1,Math.round(w.L/2.4));w.rect('terrace',0,w.L,0,P+.12,0);w.box('ash',-.05,w.L+.05,P+.12,P+.24,-.08,.3,true);
   for(const v of[.5,.8,1.1])w.box('steel',0,w.L,P+v-.03,P+v+.03,.08,.14,true);for(let j=0;j<=n;j++){const u=(w.L-.08)*j/n;w.box('steel',u,u+.08,P+.24,P+1.13,.07,.15,true)}}
  /* 平台上的灰色方花台，和銅像左邊的紅磚花台 */
  for(const u of[3,12,21])S.box('slate',u,u+2.2,P,P+.55,-7.3,-6.5,true);S.box('terrace',31,L-1.2,0,.75,-7.6,-5.2,true);S.box('ash',30.95,L-1.15,.75,.83,-7.65,-5.15,true);
  const bush=[];for(const u of[3.5,4.6,12.5,13.6,21.5,22.6]){const[x,,z]=S.at(u,0,-6.9);bush.push([x,P+.55,z,.5,'#5a7440'])}
  for(let u=31.5;u<L-1.4;u+=.85)for(const w of[-6.8,-5.9]){const[x,,z]=S.at(u,0,w);bush.push([x,w<-6.5?.9:1.7,z,w<-6.5?.8:1.05,u%2<1?'#48663a':'#3f5a35'])}
  let seed=29;plantBushes(k.root,bush,()=>(seed=(seed*16807)%2147483647)/2147483647)},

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
  /* 屋頂：靠東北的一半和東南邊一條是太陽能板，西半邊是水塔和設備 */
  {const R=T+1.5;k.pv(SW,3,29,18.5,35.5,R,7);k.pv(SW,31.5,35.5,2,34,R,2);k.hut(SW,20,27,11,16,R,2.2,'pale','creamR');for(const[u,w]of[[4,5],[7,5],[4,9],[13,4]])k.tank(SW,u,w,R);k.acs(SW,11,8,R,5)}
  /* 入口的紅磚電梯塔，在行政大樓和通識大樓之間，金字直書「圖書館」。2017 年街景用兩個站位定位，誤差約 5 公尺 */
  const E=[[-189.6,-14.9],[-186.4,-16.7],[-184.6,-13.5],[-187.8,-11.7]],Z=k.faces(E)[2],h=17.5;k.lift(E,h,'brickO',3.4);k.eave('brickO',E,h,.5,.35,.1);k.sign(Z,'圖書館',{u:Z.L/2,v:h-5.2,w:-.05,s:1.5,gap:2.7,down:true,color:'#c39a48'})},

 /* 大禮堂：白牆、深色直長窗、紅色直條、灰色厚簷，屋頂有淺灰藍的金屬大箱體。
    格數和高度依使用者 2026 年 12 月從學校廣場拍的正面照反推：十一格，最北一格寬 1.5 倍；簷底約 30.5 公尺，箱頂約 39.8 公尺（以輪廓長度當比例尺，誤差約 1 公尺）。
    樓層仍用 4.4 公尺，6 樓以上是通風層。
    正門在北面，依 2025 年 1 月街景：門開在二樓高的平台上，兩側有樓梯，上面是大挑簷。
    東西兩面也各有高起的入口；東面的窗依街景，和西面左右相反，只有第三格不同。南面是推估 */
 A(k){const p=k.b.poly,q=[p[0],p[1],p[2],p[3]],F=k.vol(q,1,6),[N,E,S,W]=F,g=3,T=30.5,P=4.6,SP=4.53,LO=27.4,HI=29.5,
   /* 四排小方窗、簷下通風口 */
   sq=(w,s,e,m,v=P)=>{w.rect('white',s,e,v,8.2,0);for(let j=0;j<4;j++){const y=8.2+j*SP,c=9.1+j*SP;w.row('white',s,e,y,j<3?y+SP:LO-.4,[[m-.82,m+.82]],c,c+1.4,{rows:2,g:'g_dark'})}},
   vent=(w,s,e)=>w.row('white',s,e,LO-.4,T,[[s+.5,e-.5]],LO,HI,{d:.5,cols:Math.round((e-s)/.55),g:'g_dark',fr:'white',t:.2}),
   band=(w,s,e,vs)=>{for(const v of vs)w.rect('ash',s+.38,e-.38,P+v-.25,P+v+.25,-.03)},
   /* 直長窗：上段有一截百葉 */
   slot=(w,s,e,a,v=P)=>{const m=(s+e)/2;w.row('white',s,e,v,LO-.4,[[m-.78,m+.78]],a,25.9,{d:.3,cols:2,rows:Math.round((25.9-a)/.95),g:'g_dark'});w.rect('ash',m-.78,m+.78,25.9,26.9,-.02);w.rect('ash',m-.7,m+.7,22.6,24.3,.2);for(let y=22.8;y<24.2;y+=.28)w.rect('slate',m-.7,m+.7,y,y+.09,.18)};
  {const w=S,B=bays(g,w.L-g,4.3);
   w.row('white',0,w.L,0,P,B.map(([s,e])=>[s+.5,e-.5]),.3,3.5,{d:.8,cols:3,g:'g_dark',rev:'shade'});for(const[s,e]of B){slot(w,s,e,6);vent(w,s,e)}
   for(const u of[...B.map(([s])=>s),w.L-g])w.box('redA',u-.38,u+.38,P,T-.3,-.5,0);
   for(const u of[0,w.L-g]){sq(w,u,u+g,u+g/2);vent(w,u,u+g)}}
  /* 東、西兩面的柱線：西面由北往南，東面由南往北 */
  const b=W.L/11.523,cw=[0,...Array.from({length:11},(_,i)=>(i+1.523)*b)],ce=cw.map(u=>W.L-u).reverse(),dk={g:'g_dark',d:.6,rev:'shade'};
  for(const[w,C,kind]of[[W,cw,'oIxIIIxIIoo'],[E,ce,'ooxIxIIIxIo']]){
   const under=w===W?[3,7]:[3,8];
   if(w===W){w.row('ochreL',0,w.L,0,P,[[.6,4.2],[4.5,8],[8.4,11.4],[cw[7]+1,cw[7]+3],[cw[7]+3.3,cw[7]+5.1]],P-1,P-.3,{d:.2,cols:3,g:'g_dark',fr:'steel'})}else w.rect('cream',0,w.L,0,P,0);
   w.box('conc',0,w.L,P-.1,P+.15,-.25,0);
   [...kind].forEach((t,i)=>{const s=C[i],e=C[i+1],in_=i>=under[0]&&i<under[1];
    if(t==='o')sq(w,s,e,(s+e)/2);else if(t==='x')w.rect('white',s,e,P,LO-.4,0);else slot(w,s,e,in_?11.4:6);
    if(t==='x'||t==='o'&&e-s>7)band(w,s,e,e-s>7?[21.9,11.4]:[16,9.6].filter(v=>!in_||v>7));if(t==='o'&&w===W&&i===9)band(w,s,e,[21.3,12.7,3.1]);
    vent(w,s,e)});
   for(const u of C)w.box('redA',Math.max(0,u-.38),Math.min(w.L,u+.38),P,T-.3,-.5,0)}
  /* 入口平台：實牆、上面細欄杆、樓梯。D 是往外的深度，run 是兩端哪邊有樓梯 */
  const porch=(w,x0,x1,D,run=[1,1],c='podium')=>{w.rect(c,x0,x1,0,P,D);w.box('conc',x0,x1,P,P+.2,D-.1,D+.2,true);for(const v of[.6,1.05])w.box('steel',x0,x1,P+v,P+v+.06,D,D+.06,true);for(const[u]of[...bays(x0,x1,2),[x1-.06]])w.box('steel',u,u+.06,P+.2,P+1.05,D,D+.06,true);w.quad('deck',[[x0,P,D],[x1,P,D],[x1,P,0],[x0,P,0]],[0,1,0]);
   const n=26,r=P/n,t=.3,w0=Math.min(D+3.4,-2.6);
   [[x0,-1],[x1,1]].forEach(([u,o],i)=>{if(!run[i]){w.quad(c,[[u,0,D],[u,0,0],[u,P,0],[u,P,D]],[o,0,0]);return}
    if(w0>D+.3)w.quad(c,[[u,0,D],[u,0,w0-.2],[u,P+.5,w0-.2],[u,P+.5,D]],[o,0,0]);
    for(let i=0;i<n;i++){const v=P-r*(i+1),p=u+o*t*i,e=u+o*t*(i+1);w.quad('ash',[[p,v,w0],[p,v,-.6],[p,v+r,-.6],[p,v+r,w0]],[o,0,0]);w.quad('pale',[[p,v+0,w0],[e,v,w0],[e,v,-.6],[p,v,-.6]],[0,1,0])}
    const e=u+o*t*n;for(const q of[w0-.2,w0])w.quad(c,[[u,0,q],[e,0,q],[e,.5,q],[u,P+.5,q]],[0,0,q===w0?-1:1]);w.quad('conc',[[u,P+.5,w0-.2],[e,.5,w0-.2],[e,.5,w0],[u,P+.5,w0]],[0,1,0]);w.quad(c,[[e,0,w0-.2],[e,0,w0],[e,.5,w0],[e,.5,w0-.2]],[o,0,0])})};
  /* 東面入口（從試院路看得到，2025 年 1 月街景）和西面正門（一樓凸出的部分就是平台，下面有店面） */
  {const door=(w,L)=>{for(let i=1;i<L.length;i++){const s=L[i-1],e=L[i];w.rect('g_teal',s+.7,e-.7,P+.1,9.4,-.05);for(const v of[P+2.6,P+3.7])w.rect('frame',s+.7,e-.7,v,v+.08,-.09);for(const u of[s+.7,(s+e)/2,e-.78])w.rect('frame',u,u+.08,P+.1,9.4,-.09);w.box('white',s-.1,s+.1,P,9.8,-2.4,0)}const u=L.at(-1);w.box('white',u-.1,u+.1,P,9.8,-2.4,0)};
   door(E,ce.slice(4,9));E.box('white',ce[3]-.4,ce[8]+.4,9.8,11.2,-4,0);porch(E,ce[3]-.4,ce[8]+.4,-4.2,[0,0]);
   const a=cw[3],c=cw[7];door(W,cw.slice(4,8));W.box('pale',a-.3,c+.3,9.8,11.2,-4.2,0);k.sign(W,'大禮堂',{u:(cw[5]+cw[6])/2,v:10.5,w:-4.26,s:1,gap:1.5,color:'#6b4038'});porch(W,a,c,-6,[0,1],'white');
   W.rect('slate',a,c,0,1,-6.03);W.box('redA',cw[4]+.5,cw[6]+.5,.05,3.3,-6.15,-6);W.rect('brown',cw[4]+.8,cw[6]+.2,.1,2.7,-6.2);for(let u=cw[4]+.8;u<cw[6]+.2;u+=.5)W.rect('umber',u,u+.06,.1,2.7,-6.23);
   /* 樓梯側牆的公布欄；北側是灰色牆板，紅磚收邊 */
   W.box('steel',c+.4,c+4.6,1.4,2.7,-2.98,-2.8);W.rect('cream',c+.55,c+4.45,1.52,2.58,-3);W.box('greyT',cw[1]+3.6,a-.7,0,4.2,-6.2,-5.9,true);W.box('brickO',a-.7,a,0,4.7,-6.35,-5.6,true);
   /* 南側黃色店面：平頂、一窗一門、綠色雨棚 */
   {const s=c+6.2,e=cw[10]-1.2,D=-3.2;W.rect('ochreL',s,e,0,3.5,D);for(const[u,n]of[[s,-1],[e,1]])W.quad('ochreL',[[u,0,D],[u,0,0],[u,3.5,0],[u,3.5,D]],[n,0,0]);W.box('ash',s-.3,e+.3,3.5,3.8,D-.4,0);
    W.rect('g_grey',s+1.2,s+5.4,1.1,2.8,D-.04);for(let i=0;i<=4;i++)W.rect('steel',s+1.2+i*1.03,s+1.28+i*1.03,1.1,2.8,D-.07);W.rect('g_grey',e-3.4,e-1.2,.1,2.5,D-.04);for(const u of[e-3.4,e-2.34,e-1.28])W.rect('steel',u,u+.08,.1,2.5,D-.07);W.quad('tin',[[e-3.8,3,D],[e-.8,3,D],[e-.8,2.6,D-1.1],[e-3.8,2.6,D-1.1]],[0,1,-1])}}
  k.eave('conc',q,T,1.7,2.1,.95);
  /* 簷口的混凝土托座，對齊紅柱 */
  const cap=(w,U)=>{for(const u of U){w.box('ash',u-.2,u+.2,T+.55,T+1.75,-1.95,-1.7);w.box('ash',u-.14,u+.14,T-.75,T+.55,-1.72,-1.3)}};
  cap(W,cw.map(u=>Math.min(W.L-.4,Math.max(.4,u))));cap(E,ce.map(u=>Math.min(W.L-.4,Math.max(.4,u))));
  {const a=7.5,c=N.L-a,C=10.8,B=bays(a,c,5.3),cut=o=>B.map(([s,e])=>[s+o,e-o]);
   /* 兩側小方窗 */
   for(const[s,m]of[[0,a/2+.3],[c,N.L-a/2-.3]])sq(N,s,s+a,m,0);
   /* 中間三格：門、氣窗、直長窗 */
   N.rect('white',a,c,0,P,0);N.row('white',a,c,P,7.6,cut(.5),P+.05,7.3,{...dk,cols:4,fr:'white',t:.14});N.row('white',a,c,7.6,C,cut(.5),8.8,10.6,{...dk,cols:4,rows:2,fr:'pale'});
   N.row('white',a,c,C,LO-.4,B.map(([s,e])=>[(s+e)/2-.8,(s+e)/2+.8]),14.2,25.9,{d:.4,cols:2,rows:11,g:'g_dark'});
   for(const[s,e]of[[0,a],...B,[c,N.L]])vent(N,s,e);
   for(const[u,w]of[[.5,.5],[N.L-.5,.5],...[...B.map(([s])=>s),c].map(u=>[u,.38])])N.box('redA',u-w,u+w,w===.5?0:P,T-.3,-.45,0);cap(N,[.4,a,...B.slice(1).map(([s])=>s),c,N.L-.4]);
   /* 挑簷 */
   N.box('pale',a-1.2,c+1.2,C,C+2.3,-5,0);
   porch(N,a-2,c+2,-7)}
  /* 屋頂的金屬箱體，兩端是機房和冷卻水塔，箱頂兩大片太陽能板 */
  k.b.crown=39.8;const Z=T+2.1,a=cw[2],c=cw[9]+1.6,BX=39.8,X=k.faces(W.plan(a,c,5,27));for(const w of X){w.rect('tinB',0,w.L,Z-.2,BX,0);for(const[s]of bays(0,w.L,1.2))w.rect('tinD',s,s+.07,Z-.2,BX,-.02);for(const[s]of bays(0,w.L,w.L/3))w.rect('shade',s,s+.16,Z-.2,BX,-.04);w.rect('shade',0,w.L,BX-.25,BX,-.05)}
  k.flat('pale',W.plan(a,c,5,27),BX);
  for(const[p,q]of[[6,15.3],[16.7,26]])k.pv(W,a+(c-a)*.3,c-.8,p,q,BX,5);k.hut(W,a+1.5,a+8,12,20,BX,2.4,'pale','creamR');k.hut(W,-.6,8,1.2,7,Z,1.3,'pale');k.hut(W,cw[9]+2.6,cw[11]-1.5,1.4,7,Z,1.6,'pale');k.acs(W,cw[10]+.6,.4,Z+.1,2);for(const w of[12,16,20])k.tank(W,c+4,w,Z,1.4)},

 /* 傳播大廈：淺灰石板、咖啡色窗框、三層高拱窗、頂樓一排拱窗。正面和門廊朝東。
    西面和北側入口依 2017、2025 年街景：分三段，中段內凹、南段往外凸也高一點；五樓淺弧窗、六樓雙拱窗；屋頂有高起的白色機房。
    南端另有矮一截、約四層高的量體，OSM 沒有畫，東西向長度和南面窗型是推估 */
 C(k){const{b}=k,F=k.vol(b.poly,1,6),E=F[5],S=F[6],W=F[7],L=E.L,T=k.top,Y=k.y(6),o={g:'g_brown',fr:'brown'},m=(L-6)/2;
  for(const w of F){if(w===W)continue;const n=w.L<9?1:Math.round(w.L/2.6),hs=bays(.3,w.L-.3,(w.L-.6)/n).map(([s,e])=>archHole((s+e)/2-.75,(s+e)/2+.75,Y+.8,Y+2,.25,8));
   const st=w===F[0]?'tileW':'stone';w.panel(st,0,w.L,Y,T,hs);for(const h of hs)archPane(w,h,'g_brown','brown',2,2);w.box(st,0,w.L,Y-.35,Y+.15,-.35,0);
   if(w!==E)for(let f=w===F[0]?2:1;f<=5;f++)punched(w,st,k.y(f),k.h,{...o,bay:w.L<9?w.L:3.7,wide:w===F[0]?2.8:1.9,a:1,c:3.3,rows:2,cols:w===F[0]?3:2})}
  {const A=F[0];A.row('tileW',0,A.L,0,k.y(2),[[.7,A.L-.7]],.1,3.8,{...o,d:.5,cols:6,rows:3,g:'g_dark',rev:'shade'});A.box('tileW',-.3,A.L+.8,4,4.6,-2.4,0)}
  /* 西面三段：A 北段、B 內凹的中段、C 外凸的南段。a、c 是分界 */
  const a=12,c=24.2,IN=.8,OUT=-1.1,q='tileW';
  {const A=wing(k,W,0,a,0,3),B=wing(k,W,a,c,IN,3),C=wing(k,W,c,W.L,OUT,3),big=[3.7,9],one=[14.2-a,18.5-a],two=[29.1-c,30.9-c],pick=(u,r,x)=>u.map(v=>[v-r,v+r,x]);
   for(let f=1;f<=5;f++){const v=k.y(f),e=v+k.h,lo=v+.95,hi=v+3.35,O={...o,rows:2,d:.25};
    if(f>1&&f<5)A.front.row(q,0,a,v,e,pick(big,1.45),lo,hi,{...O,cols:4});
    B.front.row(q,0,c-a,v,e,pick(one,1.35),lo,hi,{...O,cols:4});C.front.row(q,0,C.front.L,v,e,pick(two,.65),lo,hi,O);
    C.left.row(q,2.1,4.1,v,e,[[2.7,3.6]],lo,hi,{...O,cols:1})}
   const holes=(w,v0,v1,hs,g,x,y)=>{w.panel(q,0,w.L,v0,v1,hs);for(const h of hs)archPane(w,h,g,'brown',x,y)};
   holes(A.front,0,k.y(2),big.map(u=>archHole(u-1.75,u+1.75,.35,2.05,.35,14)),'g_dark',5,2);
   {const v=k.y(5),h=big.map(u=>segHole(u-1.45,u+1.45,v+.95,v+2.6,.75,.25));A.front.panel(q,0,a,v,Y,h);for(const{p,d}of h){A.front.quad('g_brown',p.map(z=>[z[0],z[1],d]),[0,0,1]);for(let i=0;i<=4;i++){const u=p[0][0]+2.82*i/4,t=(i-2)/2;A.front.rect('brown',u,u+.08,v+.95,v+2.6+.75*(1-t*t),d-.05)}for(const y of[.95,2.5])A.front.rect('brown',p[0][0],p[1][0],v+y,v+y+.08,d-.05)}}
   holes(A.front,Y,T,big.flatMap(u=>[u-.85,u+.85]).map(u=>archHole(u-.66,u+.66,Y+.75,Y+2,.28,8)),'g_brown',2,2);holes(B.front,Y,T,one.map(u=>archHole(u-1.3,u+1.3,Y+.6,Y+1.6,.28,12)),'g_brown',4,2);holes(C.front,Y,T,two.map(u=>archHole(u-.6,u+.6,Y+.75,Y+2.2,.28,8)),'g_brown',2,2);C.left.rect(q,2.1,4.1,Y,T,0);
   A.right.rect(q,0,IN,0,T,0);C.right.rect(q,0,-OUT,0,T,0);
   /* 線腳：中段兩排窗外有拱形框，各段有腰線和壓頂 */
   for(const u of one){const s=Y+1.6,r=1.55;for(const x of[u-r-.12,u+r])B.front.box('mold',x,x+.12,k.y(2)+.3,s,-.1,0);B.front.box('mold',u-r-.12,u+r+.12,k.y(2)+.2,k.y(2)+.32,-.1,0);
    for(let i=0;i<10;i++){const t=Math.PI*i/10,z=Math.PI*(i+1)/10,P=(t,r)=>[u+r*Math.cos(t),s+r*Math.sin(t),-.1];B.front.quad('mold',[P(t,r),P(z,r),P(z,r+.12),P(t,r+.12)],[0,0,1])}}
   const line=(w,v)=>w.box('mold',-.05,w.L+.05,v,v+.14,-.14,0);line(A.front,k.y(2)-.1);for(const v of[Y-.1,T+.15,T+1])line(A.front,v);for(const v of[T+.15,T+1])line(B.front,v);for(const v of[Y-.1,T+1,T+1.9])line(C.front,v);
   B.front.box('maroon',20.9-a,23.5-a,k.y(2)+.4,Y+2.5,-.14,0)}
  for(const u0 of[0,L-m]){const X=u=>u0?L-u:u,R=[];
   for(let f=1;f<=5;f++)for(const u of f<3?[1.5,4.6,7.3]:[1.5,7.3])R.push([X(u)-.7,X(u)+.7,k.y(f)+1,k.y(f)+3.3]);
   const A=archHole(X(4.6)-1.35,X(4.6)+1.35,k.y(3)+.1,k.y(5)+1.4,.35,12);
   E.panel('stone',u0,u0+m,0,Y,[...R.map(([a,c,p,q])=>({p:[[a,p],[c,p],[c,q],[a,q]],d:.25})),A]);for(const r of R)E.win(...r,{...o,d:.25,rows:2});archPane(E,A,'g_dark','brown',4,8)}
  for(let f=1;f<=5;f++)E.row('stone',m,L-m,k.y(f),k.y(f+1),[[L/2-2.2,L/2+2.2]],k.y(f)+1,k.y(f)+3.3,{...o,cols:4,rows:2});
  for(const u of[m,L-m])E.box('stone',u-.4,u+.4,0,Y,-.55,0);
  /* 屋頂：女兒牆跟著三段轉折 */
  {const p=(u,w)=>{const[x,,z]=W.at(u,0,w);return[x,z]};k.roof(q,[...b.poly,p(W.L,OUT),p(c,OUT),p(c,IN),p(a,IN),p(a,0)],T,1.1);k.roof(q,W.plan(c,W.L,OUT,9),T,2);
   k.hut(W,19.5,30.5,3.6,11,T,6.6,'pale');k.acs(W,24.8,.6,T+.1,5);k.acs(W,24.8,12.5,T,5);k.tank(W,8,9,T);k.tank(W,8,12,T);k.acs(W,3,14,T,4)}
  /* 南端矮的那一段 */
  {const p=S.plan(1.2,19,-5,0),[,R,A,Z]=k.vol(p,1,4),h=k.y(5);for(let f=1;f<=4;f++){const v=k.y(f),e=v+k.h;punched(A,q,v,k.h,{...o,bay:4.4,wide:2.4,a:.95,c:3.2,rows:2,cols:3});R.rect(q,0,R.L,v,e,0);
    if(f<4)Z.row(q,0,Z.L,v,e,[[1.2,3.7]],v+.95,v+3.2,{...o,cols:4,rows:2});else{const H=segHole(1.2,3.7,v+.95,v+2.5,.75,.25);Z.panel(q,0,Z.L,v,e,[H]);Z.quad('g_brown',H.p.map(z=>[z[0],z[1],H.d]),[0,0,1]);for(let i=1;i<4;i++)Z.rect('brown',1.2+2.5*i/4-.04,1.2+2.5*i/4+.04,v+.95,v+2.95,H.d-.05)}}
   k.roof(q,p,h,1.1);for(const w of[A,Z])w.box('mold',-.05,w.L+.05,h+1,h+1.14,-.14,0)}
  /* 門廊：寬 8、深 4 公尺，依 OSM 輪廓 */
  const z=L/2;for(const u of[z-4,z+3])E.box('porch',u,u+1,0,3.9,-4.4,-3.4,true);E.box('porch',z-4.4,z+4.4,3.8,4.4,-4.8,0);E.box('porch',z-4.9,z+4.9,4.4,5.2,-5.3,0);
  E.box('brown',z-2.9,z+2.9,3.95,5.05,-5.45,-5.3);k.sign(E,'傳播大廈',{u:z,v:4.5,w:-5.5,s:.75,gap:1.25,color:'#c9a45a'})},

 /* 管理學院：灰板夾連續綠玻璃、每層遮陽棧道、一二樓挑高柱列、東端圓弧玻璃塔。
    北面依 2025 年 1 月街景：三樓以上整片綠玻璃帷幕，下面是灰板帶和圓柱，西端有較矮的玻璃樓梯筒。西面依 2025 年 4 月街景 */
 M(k){const{b}=k,F=k.vol(b.poly,1,7),[N,E,S,W]=F,T=k.top,L=S.L;
  S.rect('g_deep',0,L,0,7.4,3);for(const[u]of bays(0,L,2.4))S.rect('frame',u,u+.09,0,7.4,2.95);S.box('grey',0,L,3.6,4.2,2.6,3);S.quad('pale',[[0,7.4,0],[L,7.4,0],[L,7.4,3],[0,7.4,3]],[0,-1,0]);S.quad('deck',[[0,.03,0],[L,.03,0],[L,.03,3],[0,.03,3]],[0,1,0]);S.rect('grey',0,L,7.4,8,0);
  for(const u of[0,L])S.quad('grey',[[u,0,0],[u,0,3],[u,7.4,3],[u,7.4,0]],[u?-1:1,0,0]);
  for(let i=0;i<=8;i++){const[x,,z]=S.at(.8+(L-1.6)*i/8,0,.75);k.p.cylinder('pale',x,z,.6,0,7.4,14)}
  const walk=(v,rail)=>{S.box('steel',0,L+.3,v,v+.08,-1.4,-.95);S.box('steel',0,L+.3,v,v+.06,-.7,-.3);for(const[u]of[...bays(0,L,2.87),[L]])S.box('steel',u,u+.1,v-.22,v+.02,-1.45,0);if(rail)for(const q of[.5,.95])S.rect('steel',0,L+.3,v+q,v+q+.05,-1.4)};
  for(let f=3;f<=7;f++){const v=k.y(f);S.row('grey',0,L,v,v+4,[[.25,L]],v+1.4,v+3.95,{d:.1,cols:24});walk(v+1.3,true)}walk(T+.5);
  for(const[u]of bays(0,L,7.2))S.rect('steel',u+3.6,u+3.66,8,T+.5,-1.42);
  for(let f=1;f<=7;f++){const v=k.y(f);E.row('grey',0,E.L,v,v+4,f===1?[[8.2,10.2]]:[[4,5.4],[9.3,10.3],[19.3,20.4]],v+(f===1?.8:1.3),v+3.2,{cols:1,rows:2,g:'g_dark'});W.row('grey',0,W.L,v,v+4,[[6.4,7.4,{cols:1}],[8.2,13.6,{cols:4}],[14.6,20.2,{cols:4}]],v+1.2,v+2.8,{d:.35,g:'g_grey'})}
  W.box('grey',0,5.6,0,T+1.3,-.7,.3,true);
  {const n=N.L,B=6.8;N.rect('g_teal',0,n,8,T+1,-.06);for(const[u]of[...bays(0,n,2.05),[n-.06]])N.rect('steel',u,u+.06,8,T+1,-.1);for(let f=3;f<=7;f++)for(const q of[0,1,3])N.rect('steel',0,n,k.y(f)+q-.04,k.y(f)+q+.04,-.1);
   N.box('grey',0,n,B,8.05,-.3,0);N.rect('g_deep',0,n,0,B,2.6);for(const[u]of bays(0,n,2.4))N.rect('frame',u,u+.09,0,B,2.55);N.box('grey',0,n,3.4,4.1,2.2,2.6);N.quad('pale',[[0,B,-.3],[n,B,-.3],[n,B,2.6],[0,B,2.6]],[0,-1,0]);N.quad('deck',[[0,.03,0],[n,.03,0],[n,.03,2.6],[0,.03,2.6]],[0,1,0]);
   for(const u of[0,n])N.quad('grey',[[u,0,0],[u,0,2.6],[u,B,2.6],[u,B,0]],[u?-1:1,0,0]);
   for(let i=0;i<=6;i++){const[x,,z]=N.at(.9+(n-1.8)*i/6,0,.8);k.p.cylinder('pale',x,z,.55,0,B,14)}
   const[x,,z]=N.at(n-3.4,0,-.5),[x2,,z2]=N.at(n-7.4,0,-2),H=20.4;k.p.cylinder('g_teal',x,z,2.3,0,H,24);k.p.disc('deck',x,z,2.3,H,24);k.p.cylinder('pale',x2,z2,.5,0,H,14);k.p.disc('pale',x2,z2,.5,H,14);
   for(let v=4;v<=H;v+=4){k.p.cylinder('frame',x,z,2.34,v-.07,v+.07,24);if(v>4)N.box('ash',n-8,n-5.2,v-.35,v+.3,-2.4,-.1)}}
  k.roof('grey',b.poly,T,1);E.box('grey',0,3.2,0,T+1.8,-.6,.6,true);E.box('grey',6.6,9.4,0,T+1.3,-.35,.4,true);
  /* 圓弧玻璃塔 */
  const arc=[[10.7,0]];for(let i=0;i<=14;i++){const t=Math.PI*i/14;arc.push([14.6-3.9*Math.cos(t),-1-3.2*Math.sin(t)])}arc.push([18.5,0]);
  for(let i=1;i<arc.length;i++){const[u0,w0]=arc[i-1],[u1,w1]=arc[i],mu=(u0+u1)/2-14.6,mw=-((w0+w1)/2+1),n=i===1?[-1,0,0]:i===arc.length-1?[1,0,0]:[mu,0,mw],q=(p,v0,v1,o)=>E.quad(p,[[u0,v0,w0],[u1,v0,w1],[u1,v1,w1],[u0,v1,w0]].map(([u,v,w])=>[14.6+(u-14.6)*o,v,w<-1?-1+(w+1)*o:w]),n);
   q('g_teal',0,T+.6,1);for(let f=1;f<=7;f++){q('frame',k.y(f+1)-.06,k.y(f+1)+.06,1.012);q('frame',k.y(f)+1.1,k.y(f)+1.18,1.012)}q('frame',T+.3,T+.6,1.015)}
  E.box('grey',7.7,10.6,3.3,3.55,-1.8,0);
  E.quad('deck',arc.map(([u,w])=>[u,T+.6,w]),[0,1,0]);
  k.hut(S,14.5,L-1.5,2,14.5,T,1.9,'pale','creamR');S.box('slate',19,23.5,T+1.9,T+2.15,6,10.5,true);k.acs(S,3,4,T,6);k.acs(S,3,8,T,6);k.tank(S,5,14,T)},

 /* 全媒體大樓：米灰小磚牆、藍灰外框把窗串成一組一組；東面掛大幅帆布。
    東、北兩面依 2025 年 1 月街景，北面五樓以上沿用三、四樓的窗型；西面依 2025 年 4 月街景遠看；南面緊貼管理學院，是推估 */
 OM(k){const{b}=k,F=k.vol(b.poly,1,8),[N,E,S,W]=F,T=k.top,q='omW',fr='omF',y=f=>k.y(f),
   grp=[[1.2,2.7],[3.25,4.75],[5.3,6.8]].map(p=>[...p,{cols:2}]),
   odd=[...grp,[9.2,12.6,{cols:3}],[13.4,14.6,{cols:1}],[16.9,18.1,{cols:1}]],even=[...grp,[9.2,12.2,{cols:3}],[12.8,18.9,{cols:5}]],low={1:[[1.2,6.4,{cols:3}],[12.7,14.9,{d:1.3,cols:2}]],2:[[1.1,6.8,{cols:4}],[9.2,14,{cols:4}],[15.1,19,{cols:3}]]};
  const box=(w,a,c,p,q)=>{for(const e of[[a,a+.35,p,q],[c-.35,c,p,q],[a+.35,c-.35,p,p+.35],[a+.35,c-.35,q-.35,q]])w.box(fr,...e,-.5,0)};
  for(let f=1;f<=8;f++){const v=y(f),g=f===1;
   N.row(q,0,N.L,v,v+k.h,low[f]||(f%2?odd:even),v+(g?.4:1),v+3,{g:'g_dark',fr,d:.35});
   E.row(q,0,E.L,v,v+k.h,[[9,11.2]],v+1,v+3.2,{d:1.2,g:'g_dark',rev:'shade',fr});E.box(q,8.8,11.4,v-.1,v+.95,-.8,0);
   S.row(q,0,S.L,v,v+k.h,bays(.6,S.L-.6,4.8).map(([s,e])=>[s+.8,e-.8]),v+.8,v+3,{g:'g_dark',fr,cols:3,d:.3});
   W.row(q,0,W.L,v,v+k.h,[[3.4,4.8],[7,8.4]],v+1.1,v+2.6,{g:'g_dark',fr,d:.25});if(!g){W.box(q,2.6,W.L-1.4,v-.12,v+.18,-.8,0);for(const u of[5.2,8.9])W.box('ac',u,u+.95,v+.18,v+.95,-.7,-.3)}}
  /* 北面的外框：左邊三格兩層一組，中間是橫板帶 */
  N.box(fr,0,N.L,y(3)-.35,y(3)+.2,-.5,0);for(const f of[4,6,7])N.box(fr,7.6,N.L,y(f)-.25,y(f)+.2,-.5,0);
  for(const[p,e]of[[y(3)+.2,y(5)],[y(5)+.25,y(7)],[y(7)+.25,T+1]]){box(N,.4,7.6,p,e);for(const u of[2.97,5.03])N.box(fr,u-.13,u+.13,p,e,-.5,0)}
  for(const u of[.3,7.1,14.4,19.4])N.box(fr,u,u+.45,0,y(3)-.35,-.4,0);N.box(fr,N.L-.5,N.L,y(3),T,-.4,0);
  /* 後門的玻璃雨遮、平台和欄杆 */
  for(const n of[1,-1])N.quad('g_grey',[[11.8,3.3,-2.4],[15.9,3.3,-2.4],[15.9,3.55,0],[11.8,3.55,0]],[0,n,0]);for(const u of[11.8,13.1,14.5,15.8])N.quad(fr,[[u,3.36,-2.4],[u+.1,3.36,-2.4],[u+.1,3.6,0],[u,3.6,0]],[0,1,0]);N.box(fr,11.8,15.9,3.22,3.4,-2.5,-2.38,true);
  N.box('slab',7.8,17,0,.4,-3.2,0);for(const v of[.85,1.3])N.box('steel',7.8,17,v,v+.05,-3.15,-3.1,true);for(const[u]of[...bays(7.8,17,1.9),[16.95]])N.box('steel',u,u+.05,.4,1.3,-3.15,-3.1,true);
  bays(.6,S.L-.6,4.8).forEach(([s,e],i)=>{for(const[p,r]of i%2?[[1,3],[4,6],[7,8]]:[[1,2],[3,5],[6,8]])box(S,s+.35,e-.35,y(p)+.45,y(r)+3.35)});box(W,.2,2.4,y(6),T+1);
  k.roof(q,b.poly,T,1.2);for(const w of F)w.box(fr,0,w.L,T+1.2,T+1.55,-.35,.2);
  /* 東面：帆布佔左邊三分之二，右邊有從北面繞過來的橫板帶 */
  box(E,.2,8.5,T-3.4,T+1);for(const f of[3,5,7])E.box(fr,8.5,E.L,y(f)-.3,y(f)+.2,-.4,0);E.box(fr,E.L-.9,E.L,y(3),T,-.2,0);
  E.box('banB',.4,8.3,4.4,T-3.7,-.4,0);for(const[c,p,r]of[['banM',10,18],['banT',18,T-3.95]])E.rect(c,.65,8.05,p,r,-.42);k.sign(E,'全媒體',{u:4.35,v:11.6,w:-.46,s:1.7,gap:1.95,color:'#dcebf2',font:'900 200px "Noto Sans TC",sans-serif'});k.tank(N,5,5,T);k.acs(N,8,6,T,3)},

 /* 智能攝製基地：上半是直立的金褐色牆板，下半灰浪板；操場側東段是玻璃大廳、深色薄雨遮。
    北面依 2025 年街景，東、西兩端從遠處看；南面是推估 */
 V(k){const{b}=k,F=k.vol(b.poly,1,1),[N,E,S,W]=F,H=5,T=k.top,out=inset(b.poly,-.35),n=N.L,g=n*.4;
  N.row('panel',0,n,0,H,[[.6,g,{cols:20,rows:3,fr:'dark'}],[n*.8,n*.8+3.4,{cols:2,g:'g_deep',fr:'steel'}]],.1,4.4,{d:.35,g:'g_dark',rev:'dark'});N.box('dark',-1.6,g+.4,H-.35,H,-1.8,0);
  for(const[w,us]of[[S,[18,40]],[E,[9]],[W,[9]]])w.row('panel',0,w.L,0,H,us.map(u=>[u,u+3.2]),.05,3.7,{d:.6,cols:2,g:'g_dark',rev:'steel',fr:'steel'});
  for(const w of F)for(const[u]of bays(0,w.L,2.4))w.rect('steel',u,u+.05,.1,H-.35,-.02);
  k.ring('shade',b.poly,out,H,H,[0,-1]);k.ring('gold',out,out,H,T,[1,0]);const q=inset(out,.35);k.ring('gold',out,q,T,T,[0,1]);k.ring('shade',q,q,T-.5,T,[-1,0]);k.flat('deck',q,T-.5);k.pv(N,3,n-3,2.2,20.4,T-.5,8)},

 /* 校本部宿舍：紅磚夾淺色直窗、每層深色樓板線。右棟（女生宿舍）蓋在高處，正面有加蓋樓梯、電梯塔和綠色玻璃走廊。
    電梯塔位置取自 OSM；樓梯兩段加中間平台、各處高度依街景和官網照片比例估計；平台旁的諮商中心門窗是推估。
    官網的 1～4 樓都指右棟，左棟的 1 樓又低 7 公尺多，所以選樓層時只切右棟 */
 K(k){const{b}=k,T=k.top,G=k.y0,skin=(F,n,v0)=>{for(const w of F){for(let f=0;f<n;f++)punched(w,'brick',v0+f*k.h,k.h,{bay:3.1,wide:1.45,a:.35,c:3.3,d:.35,cols:2,rows:3,rev:'pale',fr:'pale',g:'g_dark'});for(let f=0;f<=n;f++)if(f||v0)w.box('dark',0,w.L,v0+f*k.h-.14,v0+f*k.h+.1,-.5,0)}};
  const F=k.vol(b.poly,1,b.n),N=F[0],A=k.faces(b.low),H2=b.lowN*k.h;k.apart(b.poly,b.low);skin(F,b.n,G);skin(A,b.lowN,0);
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
