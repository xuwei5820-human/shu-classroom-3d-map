import * as THREE from 'three';
import {Kit,bays,inset} from '../scene/massing.js';
import {plantTrees,plantBushes} from '../scene/site.js';

/* 試院路兩側的店面、萊爾富一側、試院路南段和新苑宿舍。資料在 data/street.json。
   外觀依 2025 年 1 月和 4 月街景目測；店名只放使用者確認還在的，其他招牌留白。
   分北、門口、南三區合併；窗框、鐵窗、雨棚條紋、桌椅和店名靠近才畫。 */
const G=.85,SANS='700 190px "Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif',CENTER={north:[60,-48],gate:[214,-2],south:[256,112],dorm:[232,-44]};
/* 試院路 60 巷是上坡：從街景換算坡度約 6%，新苑門前鋪面是平的（PLAZA）。過了新苑之後真實的路還往上，這裡讓它降回平地，才接得上外面的路 */
const LANE=[[205.9,1],[221.5,-12.2],[229.5,-20.9],[239.6,-30.8],[275.5,-66.4],[284.1,-76.3],[286.4,-82.5],[286.1,-89],[284.6,-94.8]],FORK=[[239.6,-30.8],[264,-.6]],PLAZA=3.4,
 climb=s=>.68+(s<88?.058*Math.max(0,s-12):Math.max(0,4.41*(1-(s-88)/38))),fork=s=>climb(48)+(.68-climb(48))*Math.min(1,s/37),
 along=(P,x,z)=>{let b=[1e9,0],t=0;for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),k=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(z-a[1])*(c[1]-a[1]))/l/l)),e=Math.hypot(x-a[0]-(c[0]-a[0])*k,z-a[1]-(c[1]-a[1])*k);if(e<b[0])b=[e,t+k*l];t+=l}return b};
/* 坡地的高度：路面兩側 5 公尺內跟著路，再往外斜下去 */
export const rise=(x,z)=>{if(x<196||x>312||z<-122||z>16)return 0;let h=0;for(const[P,f]of[[LANE,climb],[FORK,fork]]){const[e,s]=along(P,x,z),y=f(s)-(P===FORK?.88:.68);if(y>0){const t=Math.max(0,1-Math.max(0,e-5)/(7+y*4));h=Math.max(h,y*t*t*(3-2*t))}}return h};
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],hash=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};
/* 由正面左右端點和深度算出順時針輪廓，第一條邊是正面 */
const plot=({p,L,R,d,sb=0})=>{if(p)return p;const l=len(L,R),n=[(R[1]-L[1])/l,-(R[0]-L[0])/l],m=(q,t)=>[q[0]+n[0]*t,q[1]+n[1]*t];return[m(R,sb),m(L,sb),m(L,sb+d),m(R,sb+d)]};

/* ── 樓上的窗：一格一種。F 是遠近都畫的牆和玻璃，D 是靠近才畫的細節 ── */
const HOLE={W:[2,.95,2.35,.18],w:[1.4,.95,2.3,.18],s:[.9,1.3,2.1,.15],C:[2.7,.85,2.45,.25],G:[3,.95,2.5,.12],B:[3.6,.1,2.6,1],H:[3.4,.9,2.4,.3],F:[2.9,.7,1.9,.12],A:[2.2,.7,2.7,.25],V:[2.6,.8,2.5,-.35]};
function cell(F,D,k,a,e,v,h,b,r){const c=(a+e)/2,wall=b.wall;
 if(k==='-'){F.rect(wall,a,e,v,v+h,0);return}
 if(k==='Y'){F.rect(wall,a,e,v,v+h,0);const u0=c-Math.min(1.5,(e-a)*.45),u1=2*c-u0,o=-.75;F.box(wall,u0,u1,v+.1,v+h-.15,o,0);F.rect('g_grey',u0+.12,u1-.12,v+1,v+2.4,o-.03);
  for(const u of[u0+.12,c-.35,c+.3,u1-.18])D.rect('white',u,u+.06,v+1,v+2.4,o-.05);D.rect('white',u0+.12,u1-.12,v+1.9,v+1.96,o-.05);F.box('brickO',u0+.1,u1-.1,v+.4,v+.92,o-.4,o);
  if(b.green&&r>.55)D.quad('green',[[u0-.1,v+2.55,o],[u1+.1,v+2.55,o],[u1+.1,v+2.3,o-.7],[u0-.1,v+2.3,o-.7]],[0,1,0]);return}
 const[w0,p,q,d]=HOLE[k],w=b.wide?(e-a)*.82:Math.min(w0,(e-a)*.86),u0=c-w/2,u1=c+w/2,y0=v+p,y1=v+Math.min(q,h-.2);
 if(k==='V'){/* 三面凸窗 */F.rect(wall,a,e,v,v+h,0);const s=[[u0,0],[u0+.5,d*2],[u1-.5,d*2],[u1,0]];for(let i=1;i<4;i++){const A=s[i-1],B=s[i],n=i===1?[-.8,0,.6]:i===3?[.8,0,.6]:[0,0,1],Q=(k2,m,n2,o=0)=>F.quad(k2,[[A[0],m,A[1]-o],[B[0],m,B[1]-o],[B[0],n2,B[1]-o],[A[0],n2,A[1]-o]],n);Q(wall,v,v+h);Q('g_teal',y0,y1,.03);D.quad('white',[[A[0],y0,A[1]-.05],[B[0],y0,B[1]-.05],[B[0],y0+.08,B[1]-.05],[A[0],y0+.08,A[1]-.05]],n)}return}
 F.rect(wall,a,u0,v,v+h,0);F.rect(wall,u1,e,v,v+h,0);F.rect(wall,u0,u1,v,y0,0);F.rect(wall,u0,u1,y1,v+h,0);
 F.quad('shade',[[u0,y0,0],[u1,y0,0],[u1,y0,d],[u0,y0,d]],[0,1,0]);F.quad('shade',[[u0,y1,0],[u1,y1,0],[u1,y1,d],[u0,y1,d]],[0,-1,0]);
 if(d>.5)for(const[u,n]of[[u0,1],[u1,-1]])F.quad('shade',[[u,y0,0],[u,y0,d],[u,y1,d],[u,y1,0]],[n,0,0]);
 F.rect(r>.5?'g_grey':'g_dark',u0,u1,y0,y1,d);const n=Math.max(2,Math.round(w/.8));for(let i=0;i<=n;i++){const u=u0+(w-.05)*i/n;D.rect('frame',u,u+.05,y0,y1,d-.04)}D.rect('frame',u0,u1,(y0+y1)/2+.2,(y0+y1)/2+.25,d-.04);
 if(k==='A'){F.rect(wall,u0,u0+.3,y1-.35,y1,-.01);F.rect(wall,u1-.3,u1,y1-.35,y1,-.01)}
 if(k==='B'){const o=b.bow?-.7:-.35;F.box(b.bc||b.trim||wall,u0-.2,u1+.2,v+.05,v+1.05,o,0,true);F.box('shade',u0-.2,u1+.2,v-.1,v+.05,o,0)}
 if(k==='H'){F.box('conc',u0-.35,u1+.35,y1,y1+.3,-.55,0);F.box('conc',u0-.35,u1+.35,y0-.2,y0,-.3,0);for(const u of[u0-.35,u1+.17])F.box('conc',u,u+.18,y1-.35,y1,-.5,0);D.box(wall,c-.3,c+.3,y0,y1,.02,d)}
 if(k==='G'){/* 加蓋的窗臺 */F.box('white',u0-.1,u1+.1,v+.15,v+.95,-.8,0);F.rect('g_grey',u0-.1,u1+.1,v+.95,v+2.35,-.76);for(const[u]of[...bays(u0-.1,u1+.1,.8),[u1+.04]])D.box('wheat',u,u+.06,v+.95,v+2.35,-.8,-.74);F.box('ash',u0-.2,u1+.2,v+2.35,v+2.45,-1,0)}
 if(k==='C'){const o=-.6;D.box('slate',u0-.1,u1+.1,y0-.35,y0-.28,o,0,true);D.quad(b.green&&r>.4?'green':'steel',[[u0-.15,y1+.3,0],[u1+.15,y1+.3,0],[u1+.15,y1+.12,o-.15],[u0-.15,y1+.12,o-.15]],[0,1,0]);
  for(let u=u0-.1;u<=u1+.1;u+=.2)D.box('slate',u,u+.03,y0-.3,y1+.14,o,o+.03);for(const y of[y0+.2,(y0+y1)/2+.1])D.box('slate',u0-.1,u1+.1,y,y+.03,o,o+.03)}
 if(r>.62&&k!=='B'&&k!=='F'){D.box('ac',u1-.75,u1-.02,v+.12,v+.62,-.42,-.02)}
 if(b.green&&k!=='C'&&r<.35)D.quad('green',[[u0-.1,y1+.22,0],[u1+.1,y1+.22,0],[u1+.1,y1-.02,-.7],[u0-.1,y1-.02,-.7]],[0,1,0])}

/* ── 一樓店面 ── */
function shop(F,D,u0,u1,g,s,b,sign){const k=s.k,top=Math.min(2.75,g-.35),wall=s.c&&k==='wall'?s.c:b.wall,m=.16,a=u0+m,e=u1-m,rnd=i=>hash(u0*7+i,g+i);
 if(k==='wall'){F.rect(wall,u0,u1,-1,g,0)}
 else if(k==='wins'){F.rect(b.wall,u0,u1,-1,g,0);for(const[x,y]of bays(u0,u1,3.2)){const c=(x+y)/2;F.rect('g_dark',c-.8,c+.8,1,2.5,-.03);for(let i=0;i<=8;i++)D.rect('slate',c-.8+i*.2,c-.77+i*.2,1,2.5,-.06)}}
 else if(k==='high'){F.rect(b.wall,u0,u1,-1,g,0);F.box(s.c,u0,u1-.6,-.2,1.9,-.6,0);F.rect('g_dark',u0+.3,u1-.9,2,2.7,-.5);F.box('taupe',u0,u1-.6,1.9,2.9,-.45,0)}
 else{F.rect(b.wall,u0,u1,top,g,0);for(const[x,y]of[[u0,a],[e,u1]])F.box(b.post||'porch',x,y,-1,top,-.03,.5);F.rect('conc',a,e,-1,.06,-.01);
  const H=(c,w,v0=.06,v1=top)=>F.rect(c,a,e,v0,v1,w),lines=(c,w,st)=>{for(let v=.2;v<top;v+=st)D.rect(c,a,e,v,v+.025,w)};
  if(k==='shut'){H(s.c,.1);lines('dark',.085,.17)}
  if(k==='door'){H('steel',.15);D.rect('slate',(a+e)/2-.015,(a+e)/2+.015,.06,top,.13);for(const x of[a+(e-a)*.25,a+(e-a)*.75])D.rect('g_dark',x-.3,x+.3,1.2,2.2,.13);F.rect('shade',a,e,top-.5,top,.12)}
  if(k==='cage'||k==='yard'){H('g_dark',.3);for(let u=a;u<e;u+=.16)D.box(k==='yard'?'green':'slate',u,u+.03,k==='yard'?.9:.06,k==='yard'?2:top,k==='yard'?-1.5:.05,k==='yard'?-1.47:.08);if(k==='yard'){F.box('tileW',u0,u1,-.8,.85,-1.6,-1.4,true);F.box('blush',u0,u1,.72,.9,-1.62,-1.38,true);F.box('steel',u0,u1,2.7,2.78,-1.9,0)}}
  if(k==='glass'){const lo=s.low?1:.12;if(s.low)H(s.low,.02,.06,1);F.rect('g_dark',a,e,lo,top,.12);const n=Math.max(2,Math.round((e-a)/1.3));for(let i=0;i<=n;i++){const u=a+(e-a-.07)*i/n;D.rect('frame',u,u+.07,lo,top,.08)}D.rect('frame',a,e,top-.55,top-.49,.08);
   if(s.menu){F.box(s.menu,a+.15,e-.1,.2,.98,-.06,.02);F.box(s.menu,a+.15,e-.1,2.15,2.6,-.05,.1);if(s.t)sign(F,s.t,{u:(a+e)/2+.03,v:.6,w:-.09,s:Math.min(.34,(e-a-.4)/s.t.length*.92),gap:(e-a-.4)/s.t.length,color:s.tc,font:SANS})}}
  if(k==='open'){const d=2.4,q=(c,p,n)=>F.quad(c,p,n);if(s.low)F.box(s.low,a,e,.06,1.1,0,.2);q('ash',[[a,.06,0],[e,.06,0],[e,.06,d],[a,.06,d]],[0,1,0]);q('dark',[[a,top,0],[e,top,0],[e,top,d],[a,top,d]],[0,-1,0]);F.rect('umber',a,e,.06,top,d);for(const[u,n]of[[a,1],[e,-1]])q('taupe',[[u,.06,0],[u,.06,d],[u,top,d],[u,top,0]],[n,0,0]);
   F.box(rnd(1)>.5?'ac':'skyL',a+.3,a+(e-a)*.62,.06,1.05,1,1.6);D.rect('wheat',a+.4,e-.4,1.7,2.3,d-.03);if(s.drape)for(const u of[a,e-.8])D.box(s.drape,u,u+.8,1.1,top,.05,.18)}}
 /* 雨棚：單色或條紋，前緣有垂布 */
 if(s.aw){const o=-(s.ao||2),y0=2.98,y1=2.98+o*.26,n=s.aw.length>1?Math.round((u1-u0)/.4):1;for(let i=0;i<n;i++){const x=u0+(u1-u0)*i/n,y=u0+(u1-u0)*(i+1)/n,c=s.aw[i%s.aw.length];F.quad(c,[[x,y0,0],[y,y0,0],[y,y1,o],[x,y1,o]],[0,1,.2]);F.rect(c,x,y,y1-.22,y1,o)}
  F.quad('shade',[[u0,y0-.04,0],[u1,y0-.04,0],[u1,y1-.04,o],[u0,y1-.04,o]],[0,-1,0]);for(const[u,z]of[[u0,-1],[u1,1]])F.quad(s.aw[0],[[u,y0,0],[u,y1,o],[u,y1-.22,o],[u,y0-.3,0]],[z,0,0]);if(s.band)F.box(s.band,u0+.1,u1-.1,y1-.42,y1+.02,o-.06,o)}
 /* 招牌 */
 if(s.sg){const y0=Math.min(3.02,g-.95),y1=y0+.85;F.box(s.sg,u0+.04,u1-.04,y0,y1,-.32,-.02);if(s.foot)F.rect(s.foot,u0+.04,u1-.04,y0,y0+.2,-.335);const w=u1-u0;if(s.plate)F.rect(s.plate,u0+.2,u0+w*.62,y0+.08,y1-.08,-.34);
  if(s.t){const n=s.t.length,W=(s.plate?w*.56:w-.6)-.1,z=Math.min(.58,W/n*.92);sign(F,s.t,{u:s.plate?u0+w*.41:(u0+u1)/2,v:(y0+y1)/2+(s.foot?.08:0),w:-.36,s:z,gap:Math.min(z*1.5,W/n),color:s.tc,font:SANS})}}
 if(s.bx){const x=u1-.12;F.box(s.bx,x-.12,x+.12,3,4.1,-1.75,-.35,true);if(s.bt){const n=s.bt.length,z=n>3?.21:.5;for(const o of[-1,1]){const S=F.batch,p=F.at(x,0,-1.75),q=F.at(x,0,-.35),A=o<0?[p,q]:[q,p],K=sign.side(S,[A[0][0],A[0][2]],[A[1][0],A[1][2]]);sign(K,s.bt,{u:K.L/2,v:3.55,w:-.15,s:z,gap:z*1.08,color:s.tc,font:SANS})}}}
 if(s.bxr){const[x,y,z]=F.at(u0+.2,2.2,-.7);D.box(s.bxr,u0+.15,u0+.23,1.95,2.65,-1.1,-.4,true)}
 if(s.round){const c=(u0+u1)/2,P=Array.from({length:20},(_,i)=>[c+.8*Math.cos(i*Math.PI/10),3.7+.8*Math.sin(i*Math.PI/10),-.4]);F.quad(s.round,P,[0,0,1]);F.box('white',c-.55,c+.55,3.15,4.25,-.38,0)}
 if(s.pipe){F.box('steel',u0+.2,u1-.2,2.5,2.85,-.75,-.3)}
 if(s.post){const x=u0+.1;F.box('slate',x-.04,x+.04,-.1,2.6,-3.4,-3.32,true);F.box(s.post.c,x-.65,x+.65,2.6,3.3,-3.45,-3.27,true);sign(F,s.post.t,{u:x,v:2.97,w:-3.48,s:.46,gap:.56,color:s.post.tc,font:SANS})}
 for(let i=0;i<(s.tb||0);i++){const x=u0+.8+(u1-u0-1.6)*(i+.5)/s.tb,z=-1.2-rnd(i+3)*1.7;D.box('wheat',x-.4,x+.4,.68,.73,z-.4,z+.4,true);D.box('dark',x-.04,x+.04,0,.68,z-.04,z+.04,true);for(const o of[-.62,.62])D.box(rnd(i+5)>.6?'redbrown':'brown',x+o-.13,x+o+.13,0,.43,z-.13,z+.13,true)}}

export function buildStreet(data,site,{sc},{halls:M}){
 const zones={},fine=[],zone=n=>zones[n]||(zones[n]=(()=>{const root=new THREE.Group();root.position.y=n==='dorm'?PLAZA:G;sc.add(root);return{root,k:new Kit({h:3,n:1},root),d:new Kit({h:3,n:1},root),bush:[],tree:[]}})());
 const writer=z=>Object.assign((F,t,o)=>z.k.sign(F,t,o),{side:(b,a,c)=>z.k.faces([a,c])[0]});

 for(const b of data.buildings){const z=zone(b.at),{k,d}=z,p=plot(b),y0=b.y0||0,g=b.g,T=g+(b.f-1)*b.h,lift=f=>{f.at=(at=>(u,v,w)=>at(u,v+y0,w))(f.at.bind(f));return f},F=k.faces(p).map(lift),D=d.faces(p).map(lift),sign=writer(z),r0=hash(p[0][0],p[0][1]);
  F.forEach((f,i)=>{const shops=i===0?b.shops:b.west&&i===3?b.west:null,front=i===0||b.west&&i<4;
   if(shops){const s=shops.reduce((a,x)=>a+x.w,0);let u=0;for(const x of shops){const e=u+x.w/s*f.L;shop(f,D[i],u,e,g,x,b,sign);u=e}}else f.rect(b.west&&i<4?'char':b.side||b.wall,0,f.L,-1.2-y0,g,0);
   if(y0&&shops)f.rect('conc',0,f.L,-1.2-y0,-.9,0);
   for(let n=0;n<b.f-1;n++){const v=g+n*b.h,top=n===b.f-2,B={...b,wall:top&&b.top||(front?b.wall:b.side||b.wall)};
    if(front&&b.row&&f.L>3){const R=i===0?(n&&b.up||b.row):['B','w','B'];bays(0,f.L,f.L/R.length).forEach(([a,e],j)=>cell(f,D[i],R[j],a,e,v,b.h,B,hash(j*3.7+n*9.1+r0*50,i+n)))}
    else if(f.L<3.4||b.row&&b.row[0]==='-')f.rect(B.wall,0,f.L,v,v+b.h,0);
    else bays(0,f.L,5).forEach(([a,e],j)=>cell(f,D[i],hash(j+n*.7,r0*9+i)>.35?'s':'-',a,e,v,b.h,{...B,green:0},.3))}
   if(b.band)f.box(b.band,0,f.L,g-.15,g+.15,-.3,0);if(b.trim&&i===0)for(let n=1;n<b.f;n++)f.box(b.trim,0,f.L,g+(n-1)*b.h-.1,g+(n-1)*b.h+.08,-.08,0);
   if(b.edge&&i===0)for(const u of[0,f.L-.7])f.box(b.edge,u,u+.7,-1,T+.9,-.25,.1)});
  if(b.fin)for(const j of b.fin){const u=F[0].L*j/b.row.length;F[0].box('tileW',u-.22,u+.22,g+.4,T+.6,-.95,0)}
  const R=y0+T,q=inset(p,-.4);
  if(b.roof==='lean'){const f=F[0];f.quad('tin',[[-1,g-.05,-1.3],[f.L+.6,g-.05,-1.3],[f.L+.6,g+.75,4.6],[-1,g+.75,4.6]],[0,1,0]);f.quad('shade',[[-1,g-.1,-1.3],[f.L+.6,g-.1,-1.3],[f.L+.6,g+.7,4.6],[-1,g+.7,4.6]],[0,-1,0]);f.box('white',-1,f.L+.6,g-.4,g-.05,-1.32,-1.24,true);for(const u of[.1,1.7,f.L-.2])f.box('grey',u,u+.22,-1,g-.2,-1.2,-.98,true)}
  else if(b.roof==='tin'){k.ring('tin',q,inset(p,1.6),R,R+.9,[1,1]);k.flat('tin',inset(p,1.6),R+.9)}
  else if(b.roof==='gable'){const f=F[0],W=b.d+.6,m=b.d/2,e=f.L;for(const[w0,w1,n]of[[-.8,m,1],[W,m,-1]])f.quad('roofred',[[-.5,R,w0],[e+.5,R,w0],[e+.5,R+1.5,w1],[-.5,R+1.5,w1]],[0,1,n]);for(const[w0,w1,n]of[[-.8,m,1],[W,m,-1]]){f.quad('shade',[[-.5,R-.1,w0],[e+.5,R-.1,w0],[e+.5,R+1.4,w1],[-.5,R+1.4,w1]],[0,-1,-n]);for(const[u,o]of[[-.5,-1],[e+.5,1]])f.quad('roofred',[[u,R-.12,w0],[u,R+.1,w0],[u,R+1.6,w1],[u,R+1.38,w1]],[o,0,0])}for(const[u,n]of[[0,-1],[e,1]])f.quad('conc',[[u,R-.1,0],[u,R-.1,b.d],[u,R+1.35,m]],[n,0,0]);f.box('roofred',-.5,e+.5,R-.12,R,-.85,-.75,true)}
  else{k.roof(b.top==='roofred'?'roofred':b.side||b.wall,p,R,.9);if(b.roof==='redslope'){const f=F[0];f.quad('roofred',[[-.3,T+.2,-.7],[f.L+.3,T+.2,-.7],[f.L+.3,T+2.6,1.6],[-.3,T+2.6,1.6]],[0,.6,.8]);k.flat('roofred',inset(p,1.2),R+2.5);k.ring('roofred',q,inset(p,1.2),R+.4,R+2.5,[1,.6])}
   if(b.f>3){const f=F[0];f.box(b.side||b.wall,f.L*.3,f.L*.3+Math.min(4,f.L*.5),T,T+2.8,2.5,6,true);if(f.L>4)k.tank(F[0],f.L*.75,4,y0+T,.8);if(r0>.35)f.box(r0>.7?'ac':'tin',.6,f.L-.6,T+2.2,T+2.35,.6,Math.min(6,f.L),true)}}}

 /* ── 人行道：從房屋正面鋪到路邊，北側外緣是綠色人行道 ── */
 const roads=site.roads.slice(0,3),near=q=>{let b=[1e9];for(const{points:P,width:w}of roads)for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],l=len(a,c)**2,t=Math.max(0,Math.min(1,((q[0]-a[0])*(c[0]-a[0])+(q[1]-a[1])*(c[1]-a[1]))/l)),m=mix(a,c,t),e=len(q,m);if(e<b[0])b=[e,m,w/2-.05]}return b};
 for(const s of data.pave){const{k}=zone(s.at),up=(c,q,y)=>k.p.face(c,q.map(a=>[a[0],y,a[1]]),[0,1,0]),P=s.p.flatMap((q,i,A)=>{if(!i)return[q];const n=Math.ceil(len(A[i-1],q)/3);return Array.from({length:n},(_,j)=>mix(A[i-1],q,(j+1)/n))}),
  E=P.map(q=>{const[e,m,w]=near(q);return e>w+.3?mix(m,q,w/e):q});
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],c=E[i],e=E[i-1],W=len(a,e)+len(b,c);if(W<.5)continue;const t=x=>Math.min(.9,x/Math.max(.2,W/2)),m=mix(e,a,t(.16)),n=mix(c,b,t(.16)),m2=s.bike?mix(e,a,t(1.7)):m,n2=s.bike?mix(c,b,t(1.7)):n;
   up('slab',[a,b,n2,m2],0);if(s.bike)up('green',[m2,n2,n,m],.005);up('roofred',[m,n,c,e],.01);k.p.face('ash',[[e[0],-.2,e[1]],[c[0],-.2,c[1]],[c[0],.01,c[1]],[e[0],.01,e[1]]],[c[0]-b[0],0,c[1]-b[1]])}}

 hilife(zone('north'),data,writer(zone('north')));extras(zone('north'),writer(zone('north')));dorm(zone('dorm'));slope(sc,zone('gate'));tower(zone('north'));parking(zone('gate'));

 let seed=71;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(const n in zones){const z=zones[n],out=[];for(const g of[false,true]){const e=z.k.mesh(g,g?M.glass:M.wall);e.userData={}}
  if(Object.keys(z.d.p.m).length){const g=Object.keys(z.d.p.m).some(x=>x.startsWith('g_'));for(const q of g?[false,true]:[false]){const e=z.d.mesh(q,q?M.glass:M.wall);e.userData={};e.castShadow=false;out.push(e)}}
  for(const s of z.k.signs){s.userData={};out.push(s)}if(z.bush.length)out.push(plantBushes(z.root,z.bush,rnd));if(z.tree.length)out.push(...plantTrees(z.root,z.tree,rnd,()=>true));fine.push([...CENTER[n],out,300])}
 return{fine}}

/* 萊爾富：白底加粉紅、藍色橫條的招牌，從正面繞到東側 */
function hilife({k,d},data,sign){const b=data.buildings.find(b=>b.id==='104'),p=plot(b),N=k.faces(p)[0],E=k.faces(p)[3];
 const band=(f,u0,u1,w0)=>{f.box('white',u0,u1,2.85,4.25,w0,0);for(const[c,a,e]of[['navy',4.17,4.27],['rose',3.55,3.95],['sky',3.12,3.24]])f.rect(c,u0,u1,a,e,w0-.02)};
 band(N,-.2,N.L+1,-1.05);band(E,-1,2.6,-1);N.box('white',2.9,4.5,2.95,4.12,-1.1,-1);sign(N,'萊爾富',{u:3.7,v:3.53,w:-1.13,s:.5,gap:.52,color:'#b23a40',font:SANS});
 N.box('ash',0,N.L,-.9,.12,-1.1,0);const f=k.faces(p)[3];f.quad('tin',[[2.8,2.95,0],[f.L+1.5,2.95,0],[f.L+1.5,2.4,-1.8],[2.8,2.4,-1.8]],[0,1,.2]);f.quad('shade',[[2.8,2.9,0],[f.L+1.5,2.9,0],[f.L+1.5,2.35,-1.8],[2.8,2.35,-1.8]],[0,-1,0])}

/* 大汗的平台和木樓梯、144 號的露台、磚屋、墨綠帆布棚、圍牆 */
function extras(z,sign){const{k,d,bush,tree}=z,face=(L,R,q=k)=>q.faces([R,L])[0];
 {const f=face([-4.6,-48.4],[4,-46.8]),D=face([-4.6,-48.4],[4,-46.8],d),L=f.L;f.box('hedge',0,3.6,-.2,3.7,-.05,.2);f.box('conc',0,L,3.55,3.8,0,7.5,true);f.rect('tileW',3.6,L,-1,3.6,3);for(const u of[0,3.5])f.box('stone',u,u+.35,-1,7.2,-.1,.3,true);
  f.box('rose',.35,3.5,5.7,7,-.05,.12,true);sign(f,'大汗',{u:1.9,v:6.35,w:-.09,s:.95,gap:1.15,color:'#f0e9df',font:SANS});for(let u=0;u<L;u+=.22)D.box('pale',u,u+.04,3.8,4.75,-.02,.02,true);D.box('pale',0,L,4.75,4.82,-.04,.04,true);
  const P=Array.from({length:20},(_,i)=>[1.2+.45*Math.cos(i*Math.PI/10),2.1+.45*Math.sin(i*Math.PI/10),-.1]);f.quad('rosered',P,[0,0,1]);
  /* 木樓梯由左往右上到平台 */
  const n=20,u0=.6,u1=7.6;for(let i=0;i<n;i++){const u=u0+(u1-u0)*i/n;f.box('brown',u,u+(u1-u0)/n+.04,3.65*i/n,3.65*(i+1)/n,-1.5,-.3,true)}for(const w of[-1.5,-.32]){D.quad('brown',[[u0,.95,w],[u1,4.6,w],[u1,4.75,w],[u0,1.1,w]],[0,0,1]);D.quad('brown',[[u0,.95,w],[u1,4.6,w],[u1,4.75,w],[u0,1.1,w]],[0,0,-1]);for(let i=0;i<=7;i++){const u=u0+(u1-u0)*i/7;D.box('brown',u,u+.09,3.65*i/7,3.65*i/7+1.1,w,w+.09,true)}}}
 {/* 144 號：墊高的露台、褐色雨棚、白色圓燈、磚砌花台、右側階梯 */
  const f=face([7,-49],[25.5,-53.5]),D=face([7,-49],[25.5,-53.5],d),L=f.L;f.box('white',0,L-2.6,-1,2.5,-3.2,0);f.box('brickO',0,L-2.6,2.3,2.6,-3.3,-3.05,true);f.quad('umber',[[-.4,5.5,0],[L,5.5,0],[L,5,-3.4],[-.4,5,-3.4]],[0,1,.2]);f.quad('shade',[[-.4,5.45,0],[L,5.45,0],[L,4.95,-3.4],[-.4,4.95,-3.4]],[0,-1,0]);
  for(const[u]of bays(0,L-2.6,2.7)){f.box('blush',u,u+.3,2.5,3.9,-3.3,-3,true);f.box('steel',u+.12,u+.2,3.9,5,-3.2,-3.12,true);const c=[u+.15,4.12,-3.15];D.box('white',u,u+.3,3.98,4.28,-3.3,-3,true)}for(let u=0;u<L-2.6;u+=.2)D.box('umber',u,u+.05,2.6,3.5,-3.15,-3.1,true);
  f.box('blush',0,L-3,-1,.75,-5,-4.7,true);f.box('hedge',.1,L-3.1,-1,.6,-4.7,-3.2,true);for(let i=0;i<9;i++)f.box('blush',L-2.5,L,-1+i*.05,.28*(i+1),-4.6+i*.36,0);for(let u=.8;u<L-3;u+=1.3){const[x,,zz]=f.at(u,0,-4);bush.push([x,.75,zz,.55+hash(u,3)*.35,u%3<1?'#8a8a52':'#5a7040'])}}
 {/* 138 號路口的磚屋和卵石矮牆 */
  const p=[[45,-46.9],[41.8,-45.6],[40.9,-49.4],[44.1,-50.7]];for(const w of k.faces(p)){w.rect('redbrown',0,w.L,-1,2.4,0);w.rect('g_dark',w.L*.3,w.L*.65,.9,2,-.03)}const q=inset(p,-.35);k.ring('blush',q,q,2.35,2.75,[1,0]);k.flat('shade',q,2.35,-1);k.flat('green',q,2.75);
  const f=face([45.2,-46.6],[54,-44]);f.box('ash',0,f.L,-1,1.25,0,.4,true);k.flat('hedge',[[45.4,-47],[54,-44.6],[52.5,-58],[43.8,-57]],.9);for(const[x,zz,s]of[[47,-49,.7],[50,-49.5,.6],[52.4,-50,.8],[47.5,-55,.8],[51,-56,.7]])bush.push([x,1.1,zz,s,'#55683f']);tree.push([49.5,.9,-52,2.4])}
 {/* 墨綠帆布棚包著大樹；燈箱留白 */
  const f=face([54.4,-42.6],[60.2,-41.2]),L=f.L;f.box('ash',0,3,-1,1.35,-.1,.3,true);f.box('green',2.4,L-1.2,0,1.5,-.16,-.1,true);f.quad('hedge',[[-.4,1.7,-.4],[L,2,-.5],[L,2.7,2],[-.4,2.8,1.8]],[0,1,.4]);f.quad('hedge',[[-.4,2.8,1.8],[L,2.7,2],[L,1.7,3.8],[-.4,1.5,3.8]],[0,1,-.4]);f.quad('hedge',[[-.4,.8,-.4],[-.4,1.7,-.4],[-.4,2.8,1.8],[-.4,1.5,3.8],[-.4,.8,3.8]],[-1,0,0]);f.box('white',1.1,1.8,1.35,2.35,-.2,.25,true);f.box('navy',1.1,1.8,1.35,1.6,-.21,-.2);const[x,,zz]=f.at(1.6,0,2.2);k.p.cylinder('umber',x,zz,.42,0,4.2,10);tree.push([x,3.2,zz,4])}}

/* 102-1 號大樓：淺褐磚、深灰石片、白色大框、水平陽台 */
function tower({k,d,bush}){const p=[[107.8,-60.3],[104.2,-46.2],[97.2,-48],[95.6,-49.5],[85.6,-52],[85.4,-51.3],[77.9,-53.2],[81.5,-67.5],[89.2,-65.6],[90.3,-69.9],[100.5,-67.4],[99.4,-63.3]],h=3.1,n=13,g=4,T=g+(n-1)*h,F=k.faces(p),D=d.faces(p);
 F.forEach((f,i)=>{const Q=D[i];f.rect('char',0,f.L,-1,g,.3);const front=i>=1&&i<=5;for(let j=0;j<n-1;j++){const v=g+j*h;if(f.L<3){f.rect('taupe',0,f.L,v,v+h,0);continue}
   for(const[a,e]of bays(0,f.L,3.6)){const u=(e-a)*.14;f.rect('taupe',a,a+u,v,v+h,0);f.rect('taupe',e-u,e,v,v+h,0);f.rect('taupe',a+u,e-u,v,v+.6,0);f.rect('taupe',a+u,e-u,v+2.6,v+h,0);f.rect('g_dark',a+u,e-u,v+.6,v+2.6,.35);f.quad('shade',[[a+u,v+2.6,0],[e-u,v+2.6,0],[e-u,v+2.6,.35],[a+u,v+2.6,.35]],[0,-1,0]);for(const x of[a+u,(a+e)/2,e-u-.06])Q.rect('dark',x,x+.06,v+.6,v+2.6,.3)}
   if(front&&j%2)f.box('white',0,f.L,v-.15,v+.1,-.9,0);if(front)Q.rect('g_grey',.3,f.L-.3,v+.1,v+.95,-.85)}});
 const S=F[3],E=F[1];for(const[f,a,e,q,r]of[[S,.4,8,0,2],[S,2.6,9.6,3,5],[E,.6,6.6,3,7],[F[5],.3,7.2,6,9]]){const v0=g+q*h-.2,v1=g+r*h+.3,x=Math.min(e,f.L-.2);f.box('white',a,x,v1-.6,v1,-1.2,0);f.box('white',a,x,v0,v0+.5,-1.2,0);for(const u of[a,x-.5])f.box('white',u,u+.5,v0,v1,-1.2,0)}
 for(const u of[1.2,3])S.box('char',u,u+.9,g,T-8,-.35,0);k.roof('taupe',p,T,1.1);S.box('taupe',2,8,T,T+4,3,9,true);
 /* 門樓和樹籬 */
 const f=k.faces([[89.6,-45.4],[79.4,-48.6]])[0];f.box('conc',0,f.L,3.1,3.9,0,1.4,true);for(const u of[0,f.L-.8])f.box('conc',u,u+.8,-1,3.1,0,1.4,true);f.rect('umber',.8,f.L*.6,.05,2.4,.5);f.rect('umber',f.L*.75,f.L-.8,.05,2.4,.5);f.box('char',f.L*.6,f.L*.75,-1,2.7,.2,.9,true);
 for(let i=0;i<=9;i++)bush.push([91+i*.95,1.1,-44.8+i*.62,.9,'#50643a'])}

/* 84 巷口的世新停車場：米色鐵門、白色圍籬、攀藤鐵網 */
function parking({k,d,bush}){const f=(a,b)=>k.faces([b,a])[0],a=f([150.6,-36],[155.2,-34.4]);a.box('wheat',0,a.L/2-.05,0,2.1,0,.08,true);a.box('wheat',a.L/2+.05,a.L,0,2.1,0,.08,true);const b=f([155.3,-34.3],[168.6,-32]);b.box('white',0,b.L,0,2.3,0,.08,true);const c=f([155.4,-28.8],[168.6,-26.9]),D=d.faces([[168.6,-26.9],[155.4,-28.8]])[0];for(const[u]of[...bays(0,c.L,2.3),[c.L-.06]])D.box('steel',u,u+.06,0,1.9,0,.06,true);D.box('steel',0,c.L,1.85,1.9,0,.05,true);
 for(let i=0;i<14;i++){const[x,,z]=c.at(.5+i*.95,0,.25);bush.push([x,.55+hash(i,2)*.35,z,.6,'#6b7d48'])}const s=f([155.3,-29.4],[156.7,-29.2]);for(const u of[0,1.35])s.box('slate',u,u+.07,0,2.9,0,.07,true);s.box('slate',0,1.42,1.3,2.9,-.03,.1,true);s.rect('white',.12,1.3,2.2,2.75,-.05);s.rect('blueS',.18,.55,2.28,2.68,-.06);const w=f([148.6,-30.2],[150.4,-36]);w.box('conc',0,w.L,-.5,1.1,0,.2,true)}

/* 60 巷的斜坡、綠色人行道、往東的岔路和新苑左側車道 */
function slope(sc,{k,d}){const S=3,X=196,Z=-122,nx=39,nz=46,P=[],C=[],I=[],lo=new THREE.Color('#a9a592'),hi=new THREE.Color('#6a7650'),c=new THREE.Color();
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X+i*S,z=Z+j*S,h=rise(x,z),e=Math.min(along(LANE,x,z)[0],along(FORK,x,z)[0]);P.push(x,h>0?h+.36:-.4,z);c.copy(lo).lerp(hi,Math.min(1,Math.max(0,(e-5)/4))*Math.min(1,h));C.push(c.r,c.g,c.b);if(i<nx&&j<nz){const a=j*(nx+1)+i;if(rise(x,z)+rise(x+S,z)+rise(x,z+S)+rise(x+S,z+S)>.02)I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));m.receiveShadow=true;sc.add(m);
 const strip=(L,f,a,b,col,o,s0=0)=>{let s=0;const Q=[];L.forEach((q,i)=>{const l=i?len(L[i-1],q):0,n=Math.max(1,Math.ceil(l/4));for(let j=i?1:n;j<=n;j++)Q.push([...(i?mix(L[i-1],q,j/n):q),s+l*j/n]);s+=l});const R=Q.map((q,i)=>{const u=Q[Math.max(0,i-1)],v=Q[Math.min(Q.length-1,i+1)],l=len(u,v),x=(v[1]-u[1])/l,z=-(v[0]-u[0])/l;return[[q[0]+x*a,f(q[2])+o-G,q[1]+z*a],[q[0]+x*b,f(q[2])+o-G,q[1]+z*b],q[2]]});for(let i=1;i<R.length;i++)if(R[i][2]>s0)k.p.face(col,[R[i-1][0],R[i][0],R[i][1],R[i-1][1]],[0,1,0])};
 strip(FORK,fork,-2.6,2.6,'road',.05);strip(LANE,climb,-3,3,'road',.08);strip(LANE,climb,1.5,2.95,'green',.12,22);strip(LANE,climb,1.35,1.5,'roofred',.125,14);
 /* 左側車道：由 60 巷往裡走，兩側有黃黑警示柱 */
 k.p.face('conc',[[219.4,climb(16)-G+.05,-12.4],[226.6,climb(26)-G+.05,-19.6],[215.5,.2,-32],[208.5,.05,-26.5]],[0,1,0]);
 for(const[x,z,s]of[[221,-14.6,18],[226.2,-20.4,27]]){const y=climb(s)-G;for(let i=0;i<4;i++)k.p.cylinder(i%2?'ochre':'char',x,z,.07,y+i*.26,y+(i+1)*.26,8)}}

/* 新苑宿舍：八層。一樓玻璃門、二樓磚框陽台配深色玻璃欄板、樓上深灰陽台框和直格柵 */
function dorm({k,d,bush,tree}){const p=[[250.7,-56.5],[224.7,-29.2],[207.9,-45.1],[233.8,-72.4]],F=k.faces(p),D=d.faces(p),N=F[0],Q=D[0],L=N.L,a=3.9,c=7,v0=9.6,h=2.9,n=5,T=v0+n*h;
 /* 一樓：退縮的玻璃門，柱子和壁燈 */
 const gl=[[3.6,9.2],[10.8,17],[18.4,23.8],[25.2,29.6]];N.rect('greyT',0,L,-1,.05,0);let u=0;/* 高度 0 是門前鋪面 */for(const[s,e]of gl){N.rect('greyT',u,s,.05,a,1.5);N.rect('g_dark',s,e,.05,a-.5,1.55);N.rect('char',s,e,a-.5,a,1.5);const m=Math.round((e-s)/1.15);for(let i=0;i<=m;i++)Q.rect('dark',s+(e-s-.08)*i/m,s+(e-s-.08)*i/m+.08,.05,a-.5,1.5);Q.rect('dark',s,e,2.5,2.58,1.5);u=e}N.rect('greyT',u,L,.05,a,1.5);
 for(const s of[0,9.2,17,23.8,29.6,L-1.4]){N.box('greyT',s,s+1.4,-1,a,0,1.6);Q.box('white',s+.6,s+.8,1.9,2.6,-.12,0)}N.quad('ash',[[0,.05,0],[L,.05,0],[L,.05,1.5],[0,.05,1.5]],[0,1,0]);N.quad('shade',[[0,a,0],[L,a,0],[L,a,1.5],[0,a,1.5]],[0,-1,0]);
 /* 二樓磚框 */
 N.box('brickL',-.4,L+.4,a,a+1,-1.7,.6);N.box('brickL',-.4,L+.4,c,c+.45,-1.7,.6);for(const s of[-.4,L-.2])N.box('brickL',s,s+.6,a+1,c,-1.7,.6);N.rect('greyT',0,L,a+1,c,.6);N.box('greyT',.5,5.2,a+2.1,c,-1.3,.6);N.quad('shade',[[0,c,-1.6],[L,c,-1.6],[L,c,.6],[0,c,.6]],[0,-1,0]);
 for(let i=0;i<7;i++){const s=6.4+i*4.4;N.rect('g_dark',s,s+2.4,a+1.2,c-.45,.57);Q.rect('dark',s,s+2.4,c-1.1,c-1.03,.54);Q.rect('dark',s+1.17,s+1.23,a+1.2,c-.45,.54);if(i)N.box('greyT',s-1.4,s-.7,a+1,c,-.5,.6)}
 N.rect('g_dark',.3,L-.3,a+1,a+2.05,-1.62);for(let s=.4;s<L-.3;s+=1.15)Q.box('steel',s,s+.06,a+1,a+2.12,-1.7,-1.64);
 /* 三樓：灰色欄板，後面磚牆和窗相間 */
 N.rect('brickL',4.4,L,c+.45,v0,0);N.rect('greyT',0,4.4,c+.45,v0,0);N.box('greyT',5,L-.6,c+.45,c+1.35,-1.25,-1.1,true);for(let i=0;i<6;i++){const s=6.6+i*5;N.rect('g_dark',s,s+3.4,c+.5,v0-.35,-.03);N.box('greyT',s+3.5,s+3.7,c+.45,v0,-1.2,0)}N.box('greyL',4.4,L-6,v0-.15,v0+.15,-.5,0);
 /* 四到八樓 */
 for(let i=0;i<n;i++){const v=v0+i*h;N.rect('greyT',0,4.4,v,v+h,0);for(const s of[1,1.9,2.8]){N.rect('g_teal',s,s+.65,v+.35,v+2.5,-.03);Q.rect('greyT',s,s+.65,v+1.05,v+1.13,-.05);Q.rect('greyT',s,s+.65,v+1.75,v+1.83,-.05)}}
 for(const s of[.75,1.68,2.58,3.5])N.box('slate',s,s+.2,c+.6,T+.4,-.4,0);
 const col=[[5.6,10.6,0],[12.2,19.4,1],[20.8,28,1],[29.2,32.6,0]];
 for(let i=0;i<n;i++){const v=v0+i*h;let x=4.4;for(const[s,e,two]of col){N.rect('greyL',x,s,v,v+h,0);const y1=v+h-.3;N.rect('greyL',s,e,y1,v+h,0);N.rect('g_dark',s,e,v+.05,y1,1.3);N.quad('ash',[[s,v+.05,0],[e,v+.05,0],[e,v+.05,1.3],[s,v+.05,1.3]],[0,1,0]);N.quad('shade',[[s,y1,0],[e,y1,0],[e,y1,1.3],[s,y1,1.3]],[0,-1,0]);for(const[q,m]of[[s,1],[e,-1]])N.quad('greyT',[[q,v,0],[q,v,1.3],[q,y1,1.3],[q,y1,0]],[m,0,0]);
   if(two)N.box('greyT',(s+e)/2-.12,(s+e)/2+.12,v,y1,-.25,1.3);N.rect('g_grey',s+.1,e-.1,v+.1,v+1.05,-.12);Q.rect('white',s+.1,e-.1,v+1.05,v+1.09,-.14);
   /* 直格柵 */
   for(const q of two?[s+.25,e-1.35]:[e-1.45])for(let j=0;j<5;j++)Q.box('slate',q+j*.27,q+j*.27+.09,v+.1,y1,-.42,-.3);
   /* 外凸的框，兩到三層一組 */
   const lo=i===0||i===2,hi=i===1||i===n-1,o=i<2?-.75:-.45;for(const q of[s-.3,e])N.box('slate',q,q+.3,v-(lo?.15:0),v+h-(hi?.1:0),o,0);if(lo||!two)N.box('slate',s-.3,e+.3,v-.2,v+.12,o,0);else N.box('greyL',s,e,v-.12,v+.08,-.2,0);if(hi)N.box('slate',s-.3,e+.3,v+h-.32,v+h-.05,o,0);x=e}
  N.rect('greyL',x,33.2,v,v+h,0);N.rect('greyT',33.2,34,v,v+h,0);N.rect('brickL',34,L-.6,v,v+h,1.4);N.rect('g_dark',34.6,L-1.2,v+.3,v+2.4,1.37);N.box('greyT',34,L,v-.15,v+.2,-.1,1.4);N.rect('g_grey',34,L-.5,v+.2,v+1.05,-.05);N.box('greyT',L-.6,L,v,v+h,-.1,1.4)}
 N.quad('shade',[[33.9,T-.02,0],[L,T-.02,0],[L,T-.02,1.4],[33.9,T-.02,1.4]],[0,-1,0]);N.box('greyT',33.2,L,T-.3,T+.5,-.1,.3)
 /* 左側面：每層一道水平板和窄窗；其他面沿用，是推估 */
 F.forEach((f,i)=>{if(!i)return;f.rect('greyT',0,f.L,-3.4,T,0);for(let j=0;j<8;j++){const v=j?a+(j-1)*2.98:0,y=j<2?v+1:v0-h+(j-2)*h;if(j<2)continue;for(const[s,e]of bays(1,f.L-1,f.L/3)){f.box('slate',s+.3,e-.5,y+.1,y+.4,-.45,0);f.rect('g_dark',s+.6,s+1.7,y+.7,y+2.3,-.03);Q&&D[i].rect('dark',s+1.12,s+1.18,y+.7,y+2.3,-.05)}}for(const s of[f.L*.34,f.L-.9])f.box('greyT',s,s+.9,-3.4,T,-.5,0)});
 /* 左側車道旁的矮量體 */
 F[1].box('greyT',9,F[1].L-1.5,-3.4,3.6,-4.6,0);F[1].rect('g_teal',F[1].L-6,F[1].L-4.4,-1.6,1.4,-4.63);for(let v=-1.6;v<1.5;v+=.5)D[1].rect('green',F[1].L-6,F[1].L-4.4,v,v+.05,-4.66);
 k.roof('greyT',p,T,.5);const q=inset(p,.6);d.ring('g_grey',q,q,T+.5,T+1.5,[1,0]);N.box('greyT',2,9,T,T+3.2,3,9,true);N.box('greyT',20,27,T,T+2.8,8,14,true);
 /* 門前鋪面、灰白磚矮牆、黑色欄杆 */
 N.quad('slab',[[-1,0,-6.3],[L+1,0,-6.3],[L+1,0,0],[-1,0,0]],[0,1,0]);N.rect('ash',-1,L+1,-2.6,0,-6.3);N.quad('ash',[[-1,-3,-6.3],[-1,-3,0],[-1,0,0],[-1,0,-6.3]],[-1,0,0]);Q.quad('ochre',[[9,.02,-5.6],[L,.02,-5.6],[L,.02,-5.45],[9,.02,-5.45]],[0,1,0]);
 N.box('greyL',-3.4,9,-3,1.5,-6.5,-6.2,true);N.box('greyL',8.7,9,-.6,1.5,-6.5,-4.2,true);N.box('greyL',-3.4,-3.1,-3.2,1.5,-6.5,1.5,true);for(const v of[.5,1])N.box('steel',-1,8.6,v,v+.05,-4.3,-4.25,true);for(let s=21;s<L+1;s+=1.5)N.box('dark',s,s+.12,0,1.15,-6.2,-6.08,true);for(const y of[.35,.95])N.box('dark',21,L+1,y,y+.08,-6.18,-6.1,true);
 for(let i=0;i<8;i++){const[x,,z]=N.at(L+2.2+i*.2,0,-5+i*1.6);bush.push([x,.6,z,.9,'#5d7340'])}for(const[s,w]of[[L+9,-1],[L+7,6],[-5,3]]){const[x,,z]=N.at(s,0,w);tree.push([x,0,z,2.8])}}
