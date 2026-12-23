import * as THREE from 'three';
import {Batch,Wall,rectHole,archHole} from '../scene/batch.js';
import {lettering} from '../scene/textures.js';
import {createFacade} from '../scene/materials.js';

/* 舍我樓（R 教學大樓＋S 研究大樓）。
   外觀依實拍照片與街景肉眼核對後重建；尺寸在 data/buildings/shewo.json 的 model，多為估計值。
   座標為公尺，x 向東、z 向南。 */
export function buildShewo(data,{sc,r},{HOT,HOTX,HOTS,GHOST},pick){
 const d=data.byId.R.detail,H=d.floorHeights[0],{volumes,towers}=d.model,V=Object.fromEntries(volumes.map(v=>[v.id,v]));
 const clip=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4),M=createFacade(r,clip),root=new THREE.Group(),b=new Batch(),bars=[],leaves=[];
 root.position.set(d.origin.x,.5,d.origin.z);sc.add(root);
 /* 這一層的平面範圍：R 棟 4 樓以上往後退 */
 const at=(v,f)=>{const[x0,z0,x1,z1]=v.rect;return[x0,v.wing==='R'&&f>3?z0+2.3:z0,x1,z1]};
 const wall=(o,t,n)=>new Wall(b,bars,o,t,n),y=f=>(f-1)*H,S=[1,0],N=[-1,0],EAST=[0,-1],WEST=[0,1];
 const bays=(L,w)=>{const n=Math.max(1,Math.round(L/w));return Array.from({length:n},(_,i)=>[L*i/n,L*(i+1)/n])};

 /* 方格深窗：窗洞內退 0.8 m */
 const gridFloor=(W,L,f,o={})=>{const v=y(f),hs=[];for(const[a,c]of bays(L-(o.from||0),3).map(q=>q.map(u=>u+(o.from||0)))){const q=[a+.32,c-.32,v+.95,v+3.15];hs.push(rectHole(...q,.8));W.window(...q,.8,3,2);W.rect('inner',q[0],q[1],q[2],q[2]+.02,.79)}
  W.panel('brick',0,L,v,v+H,hs)};
 /* 北面的方格：窗洞較淺，窗下是紅色牆板（2025 年 1 月街景） */
 const redGrid=(W,L,f)=>{const v=y(f),hs=[];for(const[a,c]of bays(L,3)){const q=[a+.3,c-.3];hs.push(rectHole(...q,v+.35,v+3.3,.4));W.rect('spandrel',...q,v+.35,v+1.3,.39);W.box('mosaic',...q,v+1.24,v+1.32,.2,.39);W.window(...q,v+1.32,v+3.3,.38,2,1)}W.panel('brick',0,L,v,v+H,hs)};
 /* 頂樓：連續高窗加米色簷帶 */
 const cleres=(W,L,f)=>{const v=y(f),q=[];W.panel('brick',0,L,v,v+.8);for(const[a,c]of bays(L,3)){q.push(rectHole(a+.1,c-.1,v+1.05,v+2.85,.16));W.window(a+.1,c-.1,v+1.05,v+2.85,.16,3,2)}
  W.panel('cream',0,L,v+.8,v+H,q);W.box('cream',-.35,L+.35,v+H-.55,v+H+.12,-.45,.1)};
 /* 開放走廊：後方是內牆和教室窗 */
 const corridor=(W,L,f,w=1.9)=>{const v=y(f);W.rect('inner',0,L,v,v+H,w);for(const[a,c]of bays(L,3))W.window(a+.5,c-.5,v+1.05,v+2.75,w-.02,2,2);W.box('inner',0,L,v-.14,v+.02,.02,w)};
 /* 弧形陽台 */
 const bow=(W,u,w,dep,v0,v1,k='brick')=>{const p=[];for(let i=0;i<=10;i++){const a=Math.PI*i/10,q=W.at(u-w/2*Math.cos(a),0,-dep*Math.sin(a));p.push([q[0],q[2]])}b.shell(k,p,v0,v1+.05)};
 const coping=(W,L,v,h=1)=>{W.panel('brick',0,L,v,v+h);W.box('brick',0,L,v,v+h-.02,.05,.3);W.box('mosaic',-.03,L+.03,v+h-.02,v+h+.1,-.06,.34)};

 /* ── R 棟西段：三段量體由西往東各高一層 ── */
 /* 4 樓以上再往南退 SB，前面留出第二層露台（使用者 2026 年 12 月俯瞰照換算） */
 const tiers=[V.R8,V.R9,V.R10],SB=2.3;
 tiers.forEach((t,k)=>{const[x0,z0,x1,z1]=t.rect,L=x1-x0,top=t.floors;
  const s=wall([x0,z1],S,[0,1]),n0=wall([x1,z0],N,[0,-1]),n1=wall([x1,z0+SB],N,[0,-1]);
  /* 南面：方格深窗；最西側留一小段實牆和窄窗 */
  for(let f=1;f<=top;f++)gridFloor(s,L,f,k?{}:{from:1.1});coping(s,L,top*H,.9);
  /* 北面（中庭側）：上層拱廊、下層方柱 */
  for(let f=1;f<top;f++){const v=y(f),hs=[],n=f>3?n1:n0;corridor(n,L,f);
   bays(L,3).forEach(([a,c],i)=>{
    if(f>=top-3){hs.push(archHole(a+.36,c-.36,v+.95,v+1.98,.38,14));n.box('mosaic',a+.32,c-.32,v+.88,v+.97,-.04,.42)}
    else hs.push(rectHole(a+.42,c-.42,v+(f===1?.02:1),v+3.15,.5));
    const alt=(i+k+f)%2;
    if(f===top-2&&(k===0||i<2)){n.box('brick',a+.3,c-.3,v+.3,v+.95,-.75,0);for(let j=0;j<3;j++)leaves.push([a+.8+j*.7,v+1.2,-.4,n])}
    else if(f===top-4||f===top-6&&alt&&f>1)bow(n,(a+c)/2,2.3,1.05,v+.1,v+1.05);
    else if(f===top-5&&f>1&&!alt)n.box('brick',a+.4,c-.4,v+.1,v+1.05,-.6,0)});
   n.panel('brick',0,L,v,v+H,hs)}
  cleres(n1,L,top);b.box('floor',x0,y(4)-.3,z0,x1,y(4)+.02,z0+SB+.1);n0.panel('brick',0,L,y(4),y(4)+.95);n0.box('brick',0,L,y(4),y(4)+.93,.05,.3);n0.box('mosaic',0,L,y(4)+.93,y(4)+1.05,-.06,.34);n0.box('mosaic',0,L,y(4)-.36,y(4)-.24,-.05,.02);
  /* 屋頂：低緩的深灰金屬四坡 */
  const o=.7,ry=top*H+.12,q=[[x0-.35,z0+SB-o],[x1+(k<2?0:.35),z0+SB-o],[x1+(k<2?0:.35),z1-.4],[x0-.35,z1-.4]],m=[[x0+2.6,z0+SB+4],[x1-1.2,z0+SB+4],[x1-1.2,z1-6],[x0+2.6,z1-6]],rise=1.5;
  q.forEach((a,i)=>{const c=q[(i+1)%4],e=m[(i+1)%4],g=m[i];b.face('metal',[[a[0],ry,a[1]],[c[0],ry,c[1]],[e[0],ry+rise,e[1]],[g[0],ry+rise,g[1]]],[(a[0]+c[0])/2-(x0+x1)/2,9,(a[1]+c[1])/2-(z0+z1)/2])});
  b.face('metal',m.map(p=>[p[0],ry+rise,p[1]]),[0,1,0]);
  for(const p of[[x0+4,z0+7],[x1-3,z1-8]])b.cylinder('frame',p[0],p[1],.35,ry+rise,ry+rise+.7,12),b.disc('frame',p[0],p[1],.35,ry+rise+.7,12);
  /* 高出前一段的西向立面 */
  if(k){const w=wall([x0,z0+SB],WEST,[-1,0]);cleres(w,z1-z0-SB,top);b.box('brick',x0-.3,top*H-H-.1,z1-.3,x0,top*H-H+1,z1)}});
 /* R 棟西端：露台、圓塔、實牆 */
 {const[x0,z0,,z1]=V.R8.rect,w=wall([x0,z0],WEST,[-1,0]),L=z1-z0;
  /* 陽台是斜角外挑的紅磚欄板，底緣和壓頂是白線；2、3 樓較寬，4 樓以上跟著退縮 */
  const up=wall([x0,z0+SB],WEST,[-1,0]);
  for(let f=1;f<=7;f++){const v=y(f),t=f>3,W=t?up:w,l=t?L-SB:L,c=t?4.1:6.4,h=f===1?archHole(1,5.4,v+.02,v+1.1,.45,14):rectHole(.5,c-.7,v+.05,v+3.15,.45);
   W.rect('inner',0,c,v,v+H,2.4);W.window(.8,c-1.4,v+.9,v+2.8,2.38,3,2);W.box('inner',0,c,v-.14,v+.02,.02,2.4);W.panel('brick',0,l,v,v+H,[h]);
   if(f>1){const p=t?[[x0,z0+SB],[x0-3.5,z0+SB-.9],[x0-2.5,10.75],[x0,10.75]]:[[x0,z0-.6],[x0-4.2,z0-1.3],[x0-3.4,10.6],[x0,10.6]],g=p.map(([a,q])=>[a-(a<x0?.06:0),q+(q<9?-.06:.02)]);
    b.shell('brick',p,v-.3,v+1.1);b.prism('mosaic',g,v-.42,v-.28);b.face('floor',p.map(q=>[q[0],v+.02,q[1]]),[0,1,0]);
    /* 欄板上的金屬扶手 */
    for(let i=0;i<3;i++){const A=p[i],B=p[i+1];b.face('frame',[[A[0],v+1.3,A[1]],[B[0],v+1.3,B[1]],[B[0],v+1.36,B[1]],[A[0],v+1.36,A[1]]],[-1,0,0])}}}
  /* 3 樓陽台上方的綠色雨棚 */
  b.box('awning',x0-3.6,y(4)-.62,z0-.9,x0+1.6,y(4)-.5,z0+SB-.2);for(const f of[6,7])b.box('awning',x0-2.4,y(f+1)-.5,z0+SB-.5,x0,y(f+1)-.4,10.6);
  w.box('brick',.2,.9,0,y(2)-.3,-3.4,-2.7);
  cleres(up,4.1,8);w.panel('brick',6.4,L,y(8),8*H+.95);w.box('brick',6.4,L,8*H,8*H+.93,.05,.3);w.box('mosaic',6.4,L,8*H+.93,8*H+1.05,-.06,.34)}
 /* R 棟東端：整面實牆 */
 {const[,z0,x1,z1]=V.R10.rect,e=wall([x1,z1],EAST,[1,0]),L=z1-z0;for(let f=1;f<=10;f++)e.panel('brick',0,f>3?L-SB:L,y(f),y(f)+H);coping(e,L-SB,10*H,.9)}

 /* ── 連接段：東西兩面都是水平長開口 ── */
 {const[x0,z0,x1,z1]=V.link.rect,L0=z1-z0;
  /* 4 樓以上接到往後退的 R 棟，所以比較長 */
  for(const[lo,hi,cv]of[[wall([x0,z0],WEST,[-1,0]),wall([x0,z0],WEST,[-1,0]),[6,8]],[wall([x1,z1],EAST,[1,0]),wall([x1,z1+SB],EAST,[1,0]),[3]]]){
   lo.panel('brick',0,L0,0,H,[rectHole(.3,L0-.3,.02,3.05,.5)]);
   for(let f=2;f<10;f++){const v=y(f),w=f>3?hi:lo,L=f>3?L0+SB:L0;w.rect('inner',0,L,v,v+H,1.3);w.window(.9,L-1.9,v+1,v+2.7,1.28,4,2);w.box('inner',0,L,v-.14,v+.02,.02,1.3);w.panel('brick',0,L,v,v+H,[rectHole(.4,L-1.5,v+1.05,v+3.1,.4),rectHole(L-1.15,L-.35,v+1.05,v+3.1,.4)]);
    if(cv.includes(f))bow(w,(L-1.1)/2,L-2.2,1,v+.05,v+1.05);w.box('mosaic',.36,L-1.46,v+.98,v+1.06,-.05,.4)}
   cleres(hi,L0+SB,10)}
  b.box('metal',x0,10*H+.1,z0,x1,10*H+.5,z1+SB)}

 /* 連接段一樓是走穿的通道；前面有上二樓的斜梯，二到四樓外側是錯開的磚欄 */
 {const[x0,z0]=V.link.rect,w=wall([x0,z0],WEST,[-1,0]);
  for(const f of[2,3,4])for(const[u0,u1,o]of[[.4,2.6,.3],[2.6,4.6,-.75]]){const v=y(f)+o;w.box('brick',u0,u1,v,v+1.15,-.55,0);w.box('mosaic',u0-.04,u1+.04,v+1.15,v+1.24,-.59,0)}
  const p=[[-2.9,0],[-1.6,0],[1.9,3],[1.9,4.7],[-2.9,1]],X=[-2.3,-.6];for(const x of X)b.face('brick',p.map(q=>[x,q[1],q[0]]),[x-X[0]-.1,0,0]);
  p.forEach((q,i)=>{const r=p[(i+1)%5];b.face(i===3?'mosaic':'brick',[[X[0],q[1],q[0]],[X[1],q[1],q[0]],[X[1],r[1],r[0]],[X[0],r[1],r[0]]],[0,i===3?1:-1,i===2?1:0])})}
 /* R 棟北側一樓：整排磚拱廊，上面是二樓露台 */
 {const x0=V.R8.rect[0],z=1.9,w=wall([-.14,z],N,[0,-1]),L=-.14-x0,e=wall([x0,z],WEST,[-1,0]);
  w.panel('brick',0,L,0,H+.95,bays(L,3).map(([a,c])=>archHole(a+.42,c-.42,.02,1.95,.55,16)));w.box('mosaic',0,L+.05,H+.95,H+1.05,-.06,.36);w.rect('brick',0,L,H,H+.95,.3);w.box('floor',0,L,H-.3,H,.05,2.67);
  e.panel('brick',0,2.67,0,H+.95,[archHole(.4,2.3,.02,1.95,.4,14)]);e.box('mosaic',0,2.67,H+.95,H+1.05,-.06,.3);
  bays(L,3).forEach(([a],i)=>{if(i%3!==1)leaves.push([a+.9,H+1.2,.35,w],[a+1.6,H+1.15,.3,w])})}
 /* 周圍的粉紅方磚、中庭左側的高椰子樹、扇形棕櫚和木平台 */
 {const pv=(x0,z0,x1,z1)=>b.face('pave',[[x0,.05,z0],[x1,.05,z0],[x1,.05,z1],[x0,.05,z1]],[0,1,0]);pv(-52,-1.9,.5,4.6);pv(-23.9,-14,.5,-1.9);pv(-52,4.6,-36.1,30);pv(-36.1,22.27,5,30);pv(.5,-5.5,52,30);
  const frond=(x,y0,z,a,len,wd,drop)=>{const P=t=>[x+Math.cos(a)*len*t,y0+len*(.55*t-drop*t*t),z+Math.sin(a)*len*t];for(let i=1;i<12;i++){const t=i/12,q=P(t),r=P(t+.075),k=wd*Math.sin(Math.PI*Math.min(1,t*.85+.1));for(const s of[-1,1])b.face('leaf',[q,r,[r[0]-Math.sin(a)*s*k,r[1]-k*.55,r[2]+Math.cos(a)*s*k]],[0,1,0])}};
  for(const[x,z,h]of[[-11.3,-8.1,3.6]]){b.cylinder('roof',x,z,.2,0,h,10);for(let i=0;i<16;i++){const a=i*2.4,e=.9-i/16*1.3,d=1.5,c=[x+Math.cos(a)*d*Math.cos(e),h+d*Math.sin(e)+.3,z+Math.sin(a)*d*Math.cos(e)];for(let j=0;j<9;j++){const p=k=>{const t=a+(k-4.5)*.3,r=1.25*(k%1?1:.8);return[c[0]+Math.cos(t)*r,c[1]+(e>0?.35:-.35)*Math.cos((k-4.5)*.3),c[2]+Math.sin(t)*r]};b.face('leaf',[c,p(j),p(j+.5)],[0,1,0])}}}
  /* 圓形入口台階（2026 年 12 月俯瞰照） */
  for(const[R,h]of[[2.7,.14],[2.2,.28]]){b.cylinder('pave',-6.5,-3.8,R,.05,h+.05,28);b.disc('pave',-6.5,-3.8,R,h+.05,28)}}

 /* ── S 棟 ── */
 const[sx0,sz0,sx1,sz1]=V.slab.rect,[,,px1,pz1]=V.stair.rect;
 {/* 西端：實牆，圓塔兩側有窄窗 */
  const w=wall([sx0,sz0],WEST,[-1,0]),L=pz1-sz0;
  for(let f=1;f<=12;f++){const v=y(f),hs=[];for(const u of[12.35,L-.95]){hs.push(rectHole(u,u+.6,v+.3,v+3.4,.3));w.window(u,u+.6,v+.3,v+3.4,.3,1,4)}w.panel('brick',0,L,v,v+H,hs)}coping(w,L,12*H,1);
  /* 南面：貼著中庭的方格深窗，東端留實牆 */
  const s=wall([px1,sz1],S,[0,1]),LS=sx1-px1,g=LS-3.6;
  for(let f=1;f<=12;f++){if(f===1){const hs=bays(g,3).map(([a,c])=>rectHole(a+.3,c-.3,.02,3,2.6));s.panel('brick',0,g,0,H,hs);s.window(.2,g-.2,.05,3,2.5,12,2)}else gridFloor(s,g,f);s.panel('brick',g,LS,y(f),y(f)+H)}coping(s,LS,12*H,1);
  /* 樓梯塔：藍綠玻璃長縫 */
  const p=wall([3,pz1],S,[0,1]),pe=wall([px1,pz1],EAST,[1,0]);
  for(let f=1;f<=12;f++){p.panel('brick',0,6,y(f),y(f)+H);pe.panel('brick',0,sz1<pz1?pz1-sz1:0,y(f),y(f)+H)}
  p.box('teal',.9,1.7,4.4,12*H-1.6,-.18,.1);for(let v=4.4;v<12*H-1.6;v+=1.23)p.bar(.88,1.72,v,v+.07,-.22,-.16);
  b.box('brick',2.6,12*H,sz1-1,px1,12*H+2.6,pz1);
  /* 東端：實牆中央一道深縫，兩側小窗；二到四樓換成外凸的方窗（2025 年 1 月街景） */
  const e=wall([sx1,sz1],EAST,[1,0]),LE=sz1-sz0,c=LE/2;
  for(let f=1;f<=12;f++){const v=y(f),hs=[rectHole(c-.6,c+.6,v+.02,v+H-.02,1)];e.window(c-.6,c+.6,v+.5,v+3,.98,1,2);e.rect('dark',c-.6,c+.6,v,v+H,1);for(const u of[c-2.9,c+2.2]){hs.push(rectHole(u,u+.7,v+1.2,v+2.6,.2));e.window(u,u+.7,v+1.2,v+2.6,.2,1,1)}e.panel('brick',0,LE,v,v+H,hs);if(f>1&&f<5)e.window(c-.95,c+.95,v+.9,v+2.7,-.72,1,2)}coping(e,LE,12*H,1);e.box('brick',c-1.35,c+1.35,H-.2,4*H-.1,-.7,0);
  /* 北面：方格窗從東端的實牆之後開始，依 2025 年 1 月街景；一樓被樹擋住，是推估 */
  const n=wall([sx1,sz0],N,[0,-1]),LN=sx1-sx0;for(let f=1;f<=12;f++)redGrid(n,LN,f);coping(n,LN,12*H,1);

  /* 西端玻璃尖窗：三角形凸窗，上下收尖 */
  const cz=sz0+6.2,x=sx0,hw=1.35,o=1.15,T=12*H-.45,B0=31.4,B1=29.2;
  for(const k of[-1,1]){const n0=[-1,0,k*.9];b.face('teal',[[x,B0,cz+k*hw],[x-o,B1,cz],[x-o,T-.5,cz],[x,T-1.1,cz+k*hw]],n0);b.face('teal',[[x,T-1.1,cz+k*hw],[x-o,T-.5,cz],[x,T+.6,cz]],[-1,1,k]);
   const strip=(p,q,w=.07)=>b.face('frame',[[p[0]-.03,p[1],p[2]+k*.03],[q[0]-.03,q[1],q[2]+k*.03],[q[0]-.03,q[1]+w,q[2]+k*.03],[p[0]-.03,p[1]+w,p[2]+k*.03]],n0);
   for(let v=B0;v<T-1;v+=1.23)strip([x,v,cz+k*hw],[x-o,v+.2,cz]);b.box('frame',x-.06,B0,cz+k*hw-.05,x,T-1.1,cz+k*hw+.05)}
  b.box('frame',x-o-.05,B1,cz-.05,x-o+.02,T-.5,cz+.05);
  /* 階梯狀斜磚扶壁 */
  const but=(z0,z1,P)=>{for(let i=0;i<P.length-1;i++){const[a,c]=P[i],[e,f]=P[i+1];b.face('brick',[[x-a,c,z0],[x-a,c,z1],[x-e,f,z1],[x-e,f,z0]],[-1,.6,0]);for(const[z,s]of[[z0,-1],[z1,1]])b.face('brick',[[x,c,z],[x-a,c,z],[x-e,f,z],[x,f,z]],[0,0,s])}};
  but(cz-2.2,cz+2.2,[[.02,31],[1.4,27.8],[1.4,23.6],[2.8,19.9],[2.8,0]]);but(cz+2.2,cz+4.7,[[.02,19.9],[1.4,16.3],[1.4,0]]);
  /* 西側二樓弧形玻璃門廳 */
  const lob=(r,g)=>[[x,sz0+1+g],...Array.from({length:13},(_,i)=>{const a=Math.PI*i/12;return[x-3.4-(r-g)*Math.sin(a),sz0+6.6-(5.6-g)*Math.cos(a)]}),[x,sz0+12.2-g]];
  b.prism('brick',lob(3,0),6.2,7.6);b.prism('glass',lob(3,.35),3.7,6.2);b.prism('cream',lob(3,.05),3.2,3.7);
  for(const p of lob(3,.7).filter((_,i)=>i%3===1))b.box('brick',p[0]-.3,0,p[1]-.3,p[0]+.3,3.2,p[1]+.3)}
 /* 入口弧形雨遮（南面，樓梯塔旁） */
 {const cx=px1+7.4,z=sz1,R=5.6,arc=(g)=>Array.from({length:21},(_,i)=>{const a=Math.PI*i/20;return[cx-(R-g)*Math.cos(a),z+(3.4-g)*Math.sin(a)]});
  b.prism('brick',arc(0),3.3,5.3);b.prism('mosaic',arc(-.06),5.3,5.42);b.prism('cream',arc(.1),3.15,3.3);for(const k of[-3.6,3.6])b.box('brick',cx+k-.35,0,z+1.7,cx+k+.35,3.2,z+2.4);
  const t=lettering(1024,256,'#e6bf62',g=>{g.font='700 118px "DFKai-SB","BiauKai","Kaiti TC","KaiTi","Noto Serif TC",serif';g.fillText('舍　我　樓',512,82);g.font='600 62px Georgia,"Times New Roman",serif';g.fillText('She-Wo  Building',512,196)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.4),new THREE.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.5,clippingPlanes:[clip]}));m.position.set(cx,4.35,z+3.45);root.add(m)}

 /* ── 圓塔：每層一組雙白線 ── */
 for(const t of towers){const[cx,cz]=t.center,R=t.diameter/2,A=t.id==='A',body=A?12*H+.5:t.height;
  b.cylinder('tower',cx,cz,R,0,body);for(let v=H;v<body+.2;v+=H)for(const q of[-.38,.12])b.cylinder('mosaic',cx,cz,R+.035,v+q-.2,v+q);
  if(A){b.cylinder('cream',cx,cz,R+.08,body,body+.35);b.cylinder('teal',cx,cz,R-.05,body+.35,body+1.5);b.cylinder('cream',cx,cz,R+.08,body+1.5,body+1.75);b.disc('roof',cx,cz,R+.08,body+1.75);
   for(let i=0;i<16;i++){const a=i/16*6.283,X=cx+R*Math.sin(a),Z=cz+R*Math.cos(a);bars.push([X-.05,body+.35,Z-.05,X+.05,body+1.5,Z+.05])}
   /* 塔身字樣 */
   const tx=lettering(512,2048,'#33363a',g=>{g.font='700 330px "DFKai-SB","BiauKai","Kaiti TC","KaiTi","Noto Serif TC",serif';['舍','我','樓'].forEach((c,i)=>g.fillText(c,256,256+i*512));g.font='800 118px Arial,sans-serif';g.fillText('She-Wo',256,1700);g.fillText('Building',256,1830)});
   const w=3.7/(R+.07),m=new THREE.Mesh(new THREE.CylinderGeometry(R+.07,R+.07,H*4,20,1,true,-Math.PI/2-w/2,w),new THREE.MeshStandardMaterial({map:tx,alphaTest:.4,roughness:.6,clippingPlanes:[clip]}));m.position.set(cx,10*H,cz);root.add(m)}
  else{b.cylinder('cream',cx,cz,R+.08,body,body+.4);b.disc('roof',cx,cz,R,body+.05);
   /* 垂直玻璃長縫 */
   b.box('glass',cx-R-.12,.6,cz-1.35,cx-R+.5,29,cz-.6);for(let v=.6;v<29;v+=1.85)bars.push([cx-R-.17,v,cz-1.38,cx-R-.1,v+.08,cz-.57])}}

 /* ── 屋頂 ── */
 for(const v of volumes){const[x0,z0,x1,z1]=v.rect,Y=v.floors*H,back=at(v,v.floors)[1];b.face('roof',[[x0,Y+.02,back],[x1,Y+.02,back],[x1,Y+.02,z1],[x0,Y+.02,z1]],[0,1,0]);
  /* 各層樓板，剖開時才看得到 */
  for(let f=1;f<=v.floors;f++)b.face('floor',[[x0+.9,y(f)+.03,at(v,f)[1]+.9],[x1-.9,y(f)+.03,at(v,f)[1]+.9],[x1-.9,y(f)+.03,z1-.9],[x0+.9,y(f)+.03,z1-.9]],[0,1,0])}
 {const Y=12*H;for(const[x,z]of[[9,-15],[14.5,-15]]){b.cylinder('frame',x,z,2.1,Y,Y+2.3,28);b.disc('frame',x,z,2.1,Y+2.3,28)}
  for(let i=0;i<7;i++)b.box('frame',20+i*1.7,Y,-9,21.1+i*1.7,Y+1.3,-8.1);b.box('cream',27,Y,-19,33,Y+2.6,-13);b.box('frame',5.9,Y+2.6,-6,6,Y+11,-5.9);
  for(const v of[1.25,1.6]){bars.push([sx0,Y+v,sz0,sx1,Y+v+.05,sz0+.05],[sx0,Y+v,sz0,sx0+.05,Y+v+.05,-9]);bars.push([sx1-.05,Y+v,sz0,sx1,Y+v+.05,sz1],[px1,Y+v,sz1-.05,sx1,Y+v+.05,sz1])}}
 /* 東側一樓餐廳附屬棟 */
 {const o=d.origin,p=data.byId.S.low.map(q=>[q[0]-o.x,q[1]-o.z]),low=[[p[0],p[1],[p[1][0],p[4][1]],p[5]],[[p[1][0],p[2][1]],p[3],p[4],[p[1][0],p[4][1]]]];for(const q of low){b.prism('cream',q,0,3.5);b.prism('metal',q,3.5,3.75)}
  const a=low[1],w=wall([a[0][0],a[3][1]],S,[0,1]),L=a[1][0]-a[0][0];for(const[u,v]of bays(L,2.3)){w.box('metal',u+.08,v-.08,.45,2.5,-.32,-.05);w.rect('glass',u+.2,v-.2,.6,2.36,-.33);w.box('metal',u-.04,u+.04,0,3.1,-2.3,-2.22)}
  /* 海報廊的黑色弧頂 */
  for(let i=0;i<5;i++){const p=t=>[2.95+.75*Math.sin(t*Math.PI/2),-2.6*(1-t)-.02],[y0,w0]=p(i/5),[y1,w1]=p((i+1)/5);for(const n of[1,-1])b.face('metal',[w.at(0,y0,w0),w.at(L,y0,w0),w.at(L,y1,w1),w.at(0,y1,w1)],[0,n,n*.5])}}

 for(const k in b.m){const e=b.mesh(k,M[k]);e.castShadow=!['pave','floor','mosaic','inner','dark','glass'].includes(k);root.add(e)}
 const o=new THREE.Object3D(),fr=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M.frame,bars.length);
 bars.forEach((e,i)=>{o.position.set((e[0]+e[3])/2,(e[1]+e[4])/2,(e[2]+e[5])/2);o.scale.set(e[3]-e[0],e[4]-e[1],e[5]-e[2]);o.updateMatrix();fr.setMatrixAt(i,o.matrix)});fr.receiveShadow=true;root.add(fr);
 const lf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.42,1),M.leaf,leaves.length);leaves.forEach(([u,v,w,W],i)=>{o.position.set(...W.at(u,v,w));o.scale.set(1,.7+i%3*.2,1);o.rotation.y=i;o.updateMatrix();lf.setMatrixAt(i,o.matrix)});root.add(lf);

 /* 點選用的隱形量體 */
 for(const v of volumes){const[x0,z0,x1,z1]=v.rect,h=v.floors*H,e=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,h,z1-z0),M.dark);e.position.set((x0+x1)/2,h/2,(z0+z1)/2);e.visible=false;e.userData={b:data.byId[v.wing]};root.add(e);pick.push(e)}

 /* 選樓層：切開上方、亮起該層、上方留半透明輪廓 */
 const mark=new THREE.Group();root.add(mark);
 const add=(x0,z0,x1,z1,y0,y1,mat,o)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat);e.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);Object.assign(e,o);mark.add(e)};
 const select=(sel,boxed)=>{for(const e of mark.children)e.geometry.dispose();mark.clear();clip.constant=1e4;
  if(!sel||!sel.b.detail||sel.f==null||!sel.f)return;const f=sel.f,wing=sel.b.id,mine=volumes.filter(v=>v.wing===wing&&v.floors>=f);
  if(f<0){for(const v of mine)add(...v.rect,f*H,(f+1)*H-.2,HOTX,{renderOrder:5});return}
  clip.constant=f*H+.5;const g=.5,rows={};
  for(const v of mine){let[x0,z0,x1,z1]=at(v,f);const near=(a,c)=>Math.abs(a-c)<.01,join=q=>mine.some(m=>m!==v&&q(m.rect));
   if(!join(m=>near(m[2],x0)&&m[1]<z1&&m[3]>z0))x0+=g;if(!join(m=>near(m[0],x1)&&m[1]<z1&&m[3]>z0))x1-=g;if(!join(m=>near(m[3],z0)&&m[0]<x1&&m[2]>x0))z0+=g;if(!join(m=>near(m[1],z1)&&m[0]<x1&&m[2]>x0))z1-=g;
   add(x0,z0,x1,z1,y(f)+.06,f*H-.25,boxed?HOTS:HOT)}
  if(wing==='S'&&f===1&&/^S10[123]$/.test(sel.code||'')){const o=d.origin,p=data.byId.S.low,xs=p.map(q=>q[0]-o.x),zs=p.map(q=>q[1]-o.z);mark.clear();add(Math.min(...xs)-.1,Math.min(...zs)+2,Math.max(...xs)+.1,Math.max(...zs)+.1,.1,3.9,HOT)}
  for(const v of volumes)if(v.floors>f){if(f<3&&v.wing==='R'){add(...v.rect,f*H+.05,3*H,GHOST);add(...at(v,4),3*H+.02,v.floors*H,GHOST)}else add(...at(v,f+1),f*H+.05,v.floors*H,GHOST)}};
 const night=on=>{M.glass.emissiveIntensity=on?.7:0;M.teal.emissiveIntensity=on?.5:0};
 return{select,night,root,fine:[fr,lf],presets:d.cameraPresets,origin:d.origin,H}}

