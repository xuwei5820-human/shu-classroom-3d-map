import * as THREE from 'three';
import {plantBushes,plantTrees} from '../scene/site.js';
import {archHole} from '../scene/batch.js';

/* 舍我樓中庭：外梯、二樓露台、拱廊、雨棚、門廳、花台和戶外桌椅。由 shewo.js 呼叫，座標是舍我樓自己的（公尺，x 東、z 南，y=0 是一樓地坪）。
   位置用兩張照片反推相機後換算：2017 年街景（人站在 x -26.2、z -1.2）和使用者 2026 年 12 月俯瞰照，兩張差 1～2 公尺，取中間。
   高度跟著模型每層 3.7 公尺縮放，比照片略矮。 */
export function shewoCourt(k,ctx){
 const{b,H,wall,N,WEST,origin:O}=ctx,p=k.p;
 /* XF 露台前緣，ZN 露台北緣，ZA 拱廊牆面，X0 拱廊西端，TOP 欄板頂，C 天花高 */
 const XF=-10.4,ZN=-2.25,ZA=1.9,X0=-36.1,ZR=4.57,TOP=H+1.35,C=3.39;
 const d=k.detail(O.x-15,O.z-4,200,false),far=k.detail(O.x-20,O.z-12,400),q=d.p;
 let seed=71;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=L=>L[Math.floor(rnd()*L.length)];
 const flat=(t,m,poly,y,up=1)=>{for(const f of THREE.ShapeUtils.triangulateShape(poly.map(v=>new THREE.Vector2(...v)),[]))t.face(m,f.map(i=>[poly[i][0],y,poly[i][1]]),[0,up,0])},
  pad=(t,m,x0,z0,x1,z1,y,up=1)=>t.face(m,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,up,0]);
 /* 斜的方管：a、c 是兩端，r 是半徑 */
 const tube=(t,m,a,c,r)=>{const e=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],l=Math.hypot(...e),h=Math.hypot(e[0],e[2]),s=h>.01?[-e[2]/h*r,0,e[0]/h*r]:[r,0,0],u=[(e[1]*s[2]-e[2]*s[1])/l,(e[2]*s[0]-e[0]*s[2])/l,(e[0]*s[1]-e[1]*s[0])/l];
  [[s,u],[u,s.map(v=>-v)],[s.map(v=>-v),u.map(v=>-v)],[u.map(v=>-v),s]].forEach(([m0,m1])=>{const P=(o,i,j)=>o.map((v,n)=>v+i[n]+j[n]),n=m0,w=m1,x=w.map(v=>-v);t.face(m,[P(a,n,w),P(c,n,w),P(c,n,x),P(a,n,x)],n)})};
 /* 葉片兩面都用朝上的法線，底下才不會發褐 */
 const leaf=(t,m,v,n)=>{t.face(m,v,n);t.face(m,v,n.map(e=>-e));const L=t.bucket(m).n;for(let i=L.length-(v.length-2)*9;i<L.length;i++)L[i]=-L[i]};
 /* 圓球燈 */
 const orb=(t,m,x,y,z,r,nu=8,nv=5)=>{const B=t.bucket(m),V=(i,j)=>{const a=i/nu*6.2832,e=(j/nv-.5)*Math.PI;return[Math.cos(e)*Math.cos(a),Math.sin(e),Math.cos(e)*Math.sin(a)]};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[g,h]of[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]){const v=V(i+g,j+h);B.p.push(x+v[0]*r,y+v[1]*r,z+v[2]*r);B.n.push(...v);B.u.push(0,0)}};

 /* ── 有厚度的欄板 ── pts=[[x,z,底,頂]…] 是外側面的折線，o 朝外方向，t 厚度；上緣灰白壓條，foot 時底緣也有 */
 const rampart=(pts,o,t,{foot,rail=true,end=true}={})=>{const P=(v,w,y)=>[v[0]-o[0]*w,y,v[1]-o[1]*w],n=[o[0],0,o[1]],m=[-o[0],0,-o[1]];
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],strip=(mt,w,ya,yc,h,nn)=>b.face(mt,[P(a,w,ya),P(c,w,yc),P(c,w,yc+h),P(a,w,ya+h)],nn);
   for(const[w,nn]of[[0,n],[t,m]])b.face('brick',[P(a,w,a[2]),P(c,w,c[2]),P(c,w,c[3]-.12),P(a,w,a[3]-.12)],nn);
   strip('mosaic',-.04,a[3]-.14,c[3]-.14,.14,n);strip('mosaic',t+.04,a[3]-.14,c[3]-.14,.14,m);b.face('mosaic',[P(a,-.04,a[3]),P(c,-.04,c[3]),P(c,t+.04,c[3]),P(a,t+.04,a[3])],[0,1,0]);
   if(foot){strip('mosaic',-.04,a[2]-.02,c[2]-.02,.2,n);b.face('mosaic',[P(a,-.04,a[2]-.02),P(c,-.04,c[2]-.02),P(c,t,c[2]-.02),P(a,t,a[2]-.02)],[0,-1,0])}
   if(rail)tube(b,'frame',P(a,t/2,a[3]+.13),P(c,t/2,c[3]+.13),.028)}
  if(end){const a=pts[0],e=pts[1],s=[a[0]-e[0],0,a[1]-e[1]];b.face('mosaic',[P(a,-.04,a[2]),P(a,t+.04,a[2]),P(a,t+.04,a[3]),P(a,-.04,a[3])],s)}};

 /* ── 外梯：圓形台階、正面六級，轉彎後沿著圓塔前面往南爬到露台 ── */
 const Xe=-8.7,Z0=-9,Z1=-7.3,XA=-11.9,D=.35,L1=1.32,W=.25;
 {/* 圓形台階：西半圓，後面接直的 */
  const cz=(Z0+Z1)/2;for(const[r,y0,y1]of[[2.5,.03,.2],[1.85,.2,D]]){const e=[[-10.9,cz+r],...Array.from({length:17},(_,i)=>{const a=Math.PI*i/16;return[-11.6-r*Math.sin(a),cz+r*Math.cos(a)]}),[-10.9,cz-r]];
   b.prism('pave',e,y0,y1);const f=e.map(([x,z])=>[-11.5+(x+11.5)*(1-.09/r),cz+(z-cz)*(1-.09/r)]);for(let i=1;i<e.length-2;i++)q.face('ochreL',[[...e[i]],[...e[i+1]],[...f[i+1]],[...f[i]]].map(v=>[v[0],y1+.012,v[1]]),[0,1,0])}
  for(const z of[cz-2.12,cz+2.12]){p.box('char',-11.6,.2,z-.08,-11.44,1,z+.08);q.box('dark',-11.64,1,z-.12,-11.4,1.05,z+.12);q.box('creamR',-11.59,1.05,z-.07,-11.45,1.2,z+.07);q.box('dark',-11.63,1.2,z-.11,-11.41,1.25,z+.11)}
  /* 級高、級深：第一段 6 級，第二段 14 級 */
  const step=(P,y0,y1,n,nn)=>{const h=(y1-y0)/n;for(let i=0;i<n;i++){const[a,c]=P(i/(n-1)),[e,f]=P(Math.min(1,(i+1)/(n-1))),y=y0+h*(i+1);p.face('tileQ',[[a[0],y-h,a[1]],[c[0],y-h,c[1]],[c[0],y,c[1]],[a[0],y,a[1]]],nn);
   if(i<n-1){p.face('tileQ',[[a[0],y,a[1]],[c[0],y,c[1]],[f[0],y,f[1]],[e[0],y,e[1]]],[0,1,0]);q.face('ochreL',[[a[0]-nn[0]*-.004,y+.008,a[1]+nn[2]*.004],[c[0]+nn[0]*.004,y+.008,c[1]+nn[2]*.004],[c[0]-nn[0]*.05,y+.008,c[1]-nn[2]*.05],[a[0]-nn[0]*.05,y+.008,a[1]-nn[2]*.05]],[0,1,0])}}};
  step(t=>{const x=XA+.04+(XF-XA)*t;return[[x,Z0],[x,Z1]]},D,L1,6,[-1,0,0]);pad(p,'tileQ',XF-.05,Z0,Xe,Z1,L1);
  step(t=>{const z=Z1+(ZN-Z1)*t;return[[XF+W,z],[Xe,z]]},L1,H,14,[0,0,-1]);
  /* 欄板：北、東、南、西 */
  const E=Xe+W,zt=ZN+.02;
  rampart([[XA,Z0-W,.05,1.32],[XA+1.25,Z0-W,.05,2.35],[E,Z0-W,.05,2.35]],[0,-1],W);
  rampart([[E,Z0-W,.05,2.35],[E,Z1+W,.05,2.4]],[1,0],W,{end:false});rampart([[E,Z1+W,1.05,2.4],[E,zt,3.3,TOP]],[1,0],W,{foot:true,end:false});
  rampart([[XA,Z1+W,.05,1.32],[XA+1.25,Z1+W,.05,2.35],[XF+.02,Z1+W,.05,2.42]],[0,1],W);
  rampart([[XF,Z1+W,1.05,2.42],[XF,zt,3.3,TOP]],[-1,0],W,{foot:true,end:false});
  /* 梯底斜板、轉角平台下面是實心的 */
  p.face('ctCeil',[[XF+W,1.04,Z1+W],[Xe,1.04,Z1+W],[Xe,3.29,zt],[XF+W,3.29,zt]],[0,-1,.4]);b.face('brick',[[XF,.05,Z1+W],[E,.05,Z1+W],[E,1.06,Z1+W],[XF,1.06,Z1+W]],[0,0,1])}

 /* ── 二樓露台和底下的穿廊口 ── */
 {const w=wall([XF,ZN],WEST,[-1,0]),L=ZA-ZN;
  w.panel('brick',0,L,3.32,TOP-.1);w.box('mosaic',-.05,L+.06,TOP-.1,TOP,-.06,.34);w.rect('brick',0,L+.3,H,TOP-.1,.3);w.box('mosaic',.45,L,3.28,3.42,-.04,.4);
  /* 左邊的磚柱，後面一根，再過去是磚牆 */
  b.box('brick',XF,.02,ZN,XF+.9,3.4,ZN+.46);b.box('brick',-8.6,.02,ZN,-7.4,3.4,ZN+.46);b.box('brick',-5.6,.02,ZN,-.14,3.4,ZN+.4);
  /* 北緣欄板、樓板、米白天花和樑 */
  const n=wall([-.14,ZN],N,[0,-1]),M=-.14-Xe-W;n.panel('brick',0,M,3.3,TOP-.1);n.box('mosaic',0,M,TOP-.1,TOP,-.05,.34);n.rect('brick',0,M,H,TOP-.1,.3);

  /* 樓板比樓層線低 1 公分，選樓層剖開時才會留著 */
  pad(b,'floor',XF+.02,ZN+.02,-.14,ZR,H-.01);
  /* 樓板的材質不投影，另墊一片擋光，天花才不會漏光 */
  for(const y of[C,H-.03]){pad(p,'ctCeil',X0+.1,ZA+.3,-.14,ZR-.05,y,-1);pad(p,'ctCeil',XF+.4,ZN,-.14,ZA+.3,y,-1)}
  for(const x of[-7.4,-3.8])p.box('ctCeil',x-.2,3.08,ZN+.4,x+.2,C+.01,ZR-.07);
  for(const x of[-7.6,-4.2,-.9])b.box('brick',x-.45,.02,ZA,x+.45,3.4,ZA+.5);
  /* 三、四樓往外錯開的平台：正面三段，一段比一段往西，轉折處幾乎朝北（兩張照片換算） */
  for(const[f,s]of[[3,[-.75,-3.7,-6.9]],[4,[-.5,-1.95,-3.5]]]){const v=ctx.y(f),e=[[-.14,ZN],[s[0],ZN],[s[0],-.3],[s[1],.3],[s[1],1.75],[s[2],2.35],[s[2],ZR]],P=[...e,[-.14,ZR]];
   flat(b,'floor',P,v-.01);flat(b,'floor',P,v-.32,-1);
   for(let i=1;i<e.length;i++){const a=e[i-1],c=e[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),o=[(a[1]-c[1])/l,(c[0]-a[0])/l],Q=(r,t,y)=>[r[0]-o[0]*t,y,r[1]-o[1]*t],n=[o[0],0,o[1]],m=[-o[0],0,-o[1]],F=(mt,t,y0,y1,nn)=>b.face(mt,[Q(a,t,y0),Q(c,t,y0),Q(c,t,y1),Q(a,t,y1)],nn);
    F('brick',0,v-.3,v+1.06,n);F('brick',.25,v,v+1.06,m);F('mosaic',-.04,v-.34,v-.2,n);F('mosaic',-.04,v+1.05,v+1.17,n);F('mosaic',.28,v+1.05,v+1.17,m);
    b.face('mosaic',[Q(a,-.04,v+1.17),Q(c,-.04,v+1.17),Q(c,.28,v+1.17),Q(a,.28,v+1.17)],[0,1,0])}}
  /* 撐著三樓平台的磚柱 */
  b.box('brick',-3.5,H+.01,1.1,-2.9,2*H-.3,1.7);b.box('brick',-6.7,H+.01,3.8,-6.1,2*H-.3,4.4);
  /* 露台上靠教室側的斜玻璃天窗（俯瞰照），高度是推估 */
  {const x0=-19.4,x1=-11.2,z0=2.75,z1=4.1,y0=H+.35,y1=H+1.15;b.face('metal',[[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,-1]);b.face('dark',[[x0,H,z0],[x1,H,z0],[x1,y0,z0],[x0,y0,z0]],[0,0,-1]);
   for(const[x,s]of[[x0,-1],[x1,1]])b.face('dark',[[x,H,z0],[x,H,z1],[x,y1,z1],[x,y0,z0]],[s,0,0]);for(let i=0;i<=7;i++)tube(b,'frame',[x0+(x1-x0)*i/7,y0+.03,z0],[x0+(x1-x0)*i/7,y1+.03,z1],.035)}}

 /* ── R 棟北側的磚拱廊，上面是二樓露台的欄板 ── */
 const mid=Array.from({length:8},(_,i)=>1.5+3.15*i),R=1.08,SP=2.25;
 {const w=wall([XF,ZA],N,[0,-1]),L=XF-X0,holes=mid.map(u=>archHole(u-R,u+R,.02,SP,.55,16));
  w.panel('brick',0,L,0,TOP-.1,holes);w.box('mosaic',-.05,L+.06,TOP-.1,TOP,-.06,.36);w.rect('brick',0,L,H,TOP-.1,.3);w.box('floor',0,L-.08,C+.01,H-.01,.05,2.67);
  /* 牆的背面，從拱廊裡看出去才有厚度 */
  {const V=v=>v.map(e=>new THREE.Vector2(...e)),c=[[0,0],[L,0],[L,C],[0,C]],hs=holes.map(h=>h.p),all=[...c,...hs.flat()];for(const t of THREE.ShapeUtils.triangulateShape(V(c),hs.map(V)))b.face('brick',t.map(i=>w.at(...all[i],.55)),[0,0,1])}
  b.face('brick',[[XF,0,ZA],[XF,0,ZA+.55],[XF,C,ZA+.55],[XF,C,ZA]],[1,0,0]);
  /* 西端 */
  const e=wall([X0,ZA],WEST,[-1,0]);e.panel('brick',0,2.67,0,TOP-.1,[archHole(.45,2.35,.02,SP-.05,.4,14)]);e.box('mosaic',0,2.67,TOP-.1,TOP,-.06,.3);
  /* 裡面：磚牆、磚柱，天花有橫樑 */
  b.face('brick',[[X0,0,ZR-.07],[-.14,0,ZR-.07],[-.14,C,ZR-.07],[X0,C,ZR-.07]],[0,0,-1]);
  for(let i=0;i<=8;i++){const x=XF+.02-3.15*i;if(x<X0+.4)break;const X=i?x+.05:x-.2;b.box('brick',X-.3,.02,ZR-.27,X+.3,C,ZR-.08);p.box('ctCeil',X-.17,C-.28,ZA+.56,X+.17,C+.01,ZR-.27)}
  /* 拱圈：一塊塊立砌磚，比牆面凸 1.5 公分 */
  const T=['ctBrA','ctBrB','ctBrC','ctBrA','ctBrD'];
  for(const u of mid){const n=26,P=(a,r)=>w.at(u+r*Math.cos(a),SP+r*Math.sin(a),-.016);for(let i=0;i<n;i++){const a=Math.PI*i/n+.012,c=Math.PI*(i+1)/n-.012;q.face(pick(T),[P(a,R+.005),P(c,R+.005),P(c,R+.26),P(a,R+.26)],[0,0,-1])}
   const m=8;for(let i=0;i<m;i++){const A=(t,r)=>w.at(u+r*Math.cos(t),SP+r*Math.sin(t),-.008);q.face('ctJoint',[A(Math.PI*i/m,R),A(Math.PI*(i+1)/m,R),A(Math.PI*(i+1)/m,R+.27),A(Math.PI*i/m,R+.27)],[0,0,-1])}}
  /* 球形壁燈：隔一根柱子一盞，裡面牆上也有 */
  for(const i of[0,2,4,6]){const x=XF-mid[i]-1.575,z=ZA-.42,y=2.62;q.box('dark',x-.06,y-.42,ZA-.05,x+.06,y-.1,ZA);q.box('dark',x-.025,y-.3,z,x+.025,y-.25,ZA-.03);q.box('dark',x-.025,y-.46,ZA-.3,x+.025,y-.3,ZA-.25);q.box('dark',x-.08,y-.27,z-.08,x+.08,y-.19,z+.08);orb(q,'ctGlobe',x,y,z,.22);
   const X=x+1.5,zi=ZR-.5;q.box('dark',X-.025,y-.2,zi,X+.025,y-.15,ZR-.08);q.box('dark',X-.07,y-.2,zi-.07,X+.07,y-.13,zi+.07);orb(q,'ctGlobe',X,y+.02,zi,.18,7,4)}
  /* 公布欄和深色門，內容只有色塊 */
  mid.forEach((u,i)=>{const x=XF-u,z=ZR-.08;if(i===1||i===5){q.box('umber',x-1,.05,z-.05,x+1,2.45,z);for(const s of[-.94,.03])q.box('brown',x+s,.1,z-.08,x+s+.91,2.38,z-.05);q.box('dark',x-1.06,2.45,z-.09,x+1.06,2.56,z);return}
   for(const s of i%2?[0]:[-.62,.62]){const h=i%2?1.05:.52;q.box('dark',x+s-h,1.12,z-.07,x+s+h,2.24,z);q.face('pale',[[x+s-h+.07,1.19,z-.075],[x+s+h-.07,1.19,z-.075],[x+s+h-.07,2.17,z-.075],[x+s-h+.07,2.17,z-.075]],[0,0,-1]);
    for(let a=-h+.13;a<h-.3;a+=.36)for(const v of[1.25,1.72])q.face(pick(['membraneB','steelb','ctSling','rockpink','sage','mold']),[[x+s+a,v,z-.082],[x+s+a+.29,v,z-.082],[x+s+a+.29,v+.38,z-.082],[x+s+a,v+.38,z-.082]],[0,0,-1])}});
  /* 欄板上垂下來的植栽 */
  for(const x of[-13.4,-15.2,-18.6,-21.4,-24.3,-27.8,-30.4,-33.5])for(let i=0;i<17;i++){const a=x+(rnd()-.5)*(i<11?.9:1.3),up=i%4===0,l=up?-.1-rnd()*.25:.12+rnd()*.38,t=(rnd()-.5)*.26,h=.05+rnd()*.16,o=ZA-.1-rnd()*.12;b.face('leaf',[[a-.035,TOP,ZA+.12],[a+.045,TOP+h,ZA-.02],[a+t+.05,TOP-l*.55,o],[a+t*1.4,TOP-l,o-.03]],[0,.4,-1])}}

 /* ── 雨棚：平頂、前緣是圓的，從門廳前面接到樓梯後面 ── */
 {const x=-7.9,z0=-15.7,z1=ZN-.12,r=.3,y=3.62,n=6,A=i=>{const a=Math.PI*i/n;return[x-r*Math.sin(a),y+r*Math.cos(a)]};
  pad(p,'ctRoof',x,z0,-.14,z1,y+r);pad(p,'ctPipe',x,z0,-.14,z1,y+r-.05,-1);p.box('bronze',x-.04,y-r-.12,z0,x+.06,y-r+.02,z1);
  for(let i=0;i<n;i++){const a=A(i),c=A(i+1),e=Math.PI*(i+.5)/n,o=[-Math.sin(e),Math.cos(e),0];p.face('ctPipe',[[a[0],a[1],z0],[c[0],c[1],z0],[c[0],c[1],z1],[a[0],a[1],z1]],o);
   for(let z=z0;z<z1-.05;z+=1.12){const B=(s,t)=>[s[0]+o[0]*.02,s[1]+o[1]*.02,t];q.face('mold',[B(a,z),B(c,z),B(c,z+.06),B(a,z+.06)],o)}}
  p.face('ctPipe',[...Array.from({length:n+1},(_,i)=>[...A(i),z0])],[0,0,-1]);p.box('mold',x,y+r-.18,z0-.05,-6.4,y+r,z0);
  for(let z=z0+1.12;z<z1;z+=1.12)pad(p,'wheat',x,z,-.14,z+.05,y+r+.015);pad(p,'wheat',-4.9,z0,-4.84,z1,y+r+.018);
  for(let z=z0+.6;z<z1;z+=2.24)q.box('bronze',x,y+r-.2,z,-.3,y+r-.06,z+.07);
  for(const z of[z0+.2,-9.6,-6.1])p.cylinder('mold',x+.02,z,.075,.05,y-r-.1,8)
  /* 棚頂上靠門廳的冷氣室外機 */
  for(let i=0;i<4;i++){const z=-15.9+i*1.5,X=-6.95+[.05,0,.2,.75][i];p.box('ac',X,y+r-.02,z,X+.36,y+r+.42,z+.85);q.face('slate',[[X-.01,y+r+.05,z+.08],[X-.01,y+r+.05,z+.55],[X-.01,y+r+.36,z+.55],[X-.01,y+r+.36,z+.08]],[-1,0,0])}}

 /* ── 圓塔左邊二樓的弧形玻璃門廳：磚帶、玻璃帶、底下內退的門 ── */
 {const x=-.14,zc=-15.7,V=(r,e,n=20)=>[[x,zc-e],...Array.from({length:n+1},(_,i)=>{const a=Math.PI*i/n;return[x-3.4-r*Math.sin(a),zc-e*Math.cos(a)]}),[x,zc+e]],G=V(2.7,5.3,10),B0=6.35,B1=7.7;
  b.prism('brick',V(3,5.6),B0,B1);{const o=V(3.06,5.66),e=V(2.75,5.35);for(let i=1;i<o.length;i++){const a=o[i-1],c=o[i],g=e[i-1],h=e[i],m=[-1,0,(a[1]+c[1])/2>zc?1:-1];b.face('mosaic',[[a[0],B1,a[1]],[c[0],B1,c[1]],[c[0],B1+.13,c[1]],[a[0],B1+.13,a[1]]],m);b.face('mosaic',[[a[0],B1+.13,a[1]],[c[0],B1+.13,c[1]],[h[0],B1+.13,h[1]],[g[0],B1+.13,g[1]]],[0,1,0])}flat(b,'roof',V(3,5.6),B1+.02)}b.prism('mosaic',V(3.05,5.65),B0-.08,B0+.02,false);b.prism('cream',V(2.95,5.55),3.5,4.05);
  for(let i=1;i<G.length;i++){const a=G[i-1],c=G[i],o=[a[1]-c[1],0,c[0]-a[0]],F=(k,y0,y1,s)=>{const l=Math.hypot(o[0],o[2])||1,u=[((a[1]+c[1])/2-zc)>0?1:-1],q=[-Math.abs(o[0])/l*s,Math.abs(o[2])/l*s*u[0]];b.face(k,[[a[0]+q[0],y0,a[1]+q[1]],[c[0]+q[0],y0,c[1]+q[1]],[c[0]+q[0],y1,c[1]+q[1]],[a[0]+q[0],y1,a[1]+q[1]]],[-Math.abs(o[0])-.01,0,Math.abs(o[2])*u[0]])};
   F('glass',4.05,B0-.08,0);F('frame',5.68,5.75,.03);F('frame',4.05,4.13,.03);if(i>1&&i<G.length-1)b.box('frame',a[0]-.045,4.05,a[1]-.045,a[0]+.035,B0-.08,a[1]+.045)}
  /* 一樓：磚簷板、玻璃門、深色柱 */
  const X=-4.7,za=-17.6,ze=-12.4;b.box('brick',X,2.78,za,x,3.42,ze);b.box('mosaic',X-.04,2.68,za-.04,x,2.8,ze+.04);
  const f=k.faces([[X+.75,ze],[X+.75,za],[2,za]])[0],g=wall([X+.75,za],WEST,[-1,0]);f.rect('umber',0,f.L,.05,2.68,.02);
  /* 牆面的 u 由觀看者左邊（北）往右 */
  for(const[u0,u1,c]of[[.15,1.2,1],[1.45,3.95,2]]){const s=(u1-u0)/c;for(let i=0;i<c;i++){const a=u0+s*i;g.rect('glass',a+.05,a+s-.05,.2,2.1,0);g.rect('glass',a+.05,a+s-.05,2.2,2.62,0);for(const v of[a,a+s-.06])f.box('steel',v,v+.06,.08,2.66,-.03,.01);f.box('steel',a,a+s,2.1,2.2,-.03,.01);f.box('steel',a,a+s,.08,.2,-.03,.01)}}
  {const D=d.faces([[X+.75,ze],[X+.75,za],[2,za]])[0];for(const u of[1.62,2.87]){D.rect('wheat',u,u+.92,.5,2,-.012);D.rect('creamR',u+.1,u+.82,1.45,1.9,-.02);D.rect('pinkt',u+.1,u+.82,.58,.85,-.02);D.rect('ochreL',u+.1,u+.82,.98,1.32,-.02)}}
  p.box('dark',X+.05,.05,ze-.95,X+.7,2.68,ze-.35);b.box('brick',X+.3,.05,ze-.35,X+1.1,2.7,ze);b.box('brick',-2.2,.05,ze-.5,x,2.7,ze);b.box('brick',X+.3,.05,za,X+.9,2.7,za+.45)}

 /* ── 圓塔腳的矮磚檯和白色桌椅（2017 年街景；2022 年照片也有） ── */
 const chair=(x,z,a,c,fr,seat=.44)=>{const u=[Math.cos(a),Math.sin(a)],P=(f,s,y)=>[x+u[0]*f-u[1]*s,y,z+u[1]*f+u[0]*s],F=(m,v)=>{q.face(m,v,[0,1,.01]);q.face(m,v,[0,-1,-.01])};
   F(c,[P(-.21,-.21,seat),P(.22,-.21,seat+.02),P(.22,.21,seat+.02),P(-.21,.21,seat)]);
   const B=[P(-.21,-.2,seat+.08),P(-.21,.2,seat+.08),P(-.31,.17,seat+.44),P(-.31,-.17,seat+.44)];q.face(c,B,[u[0],.2,u[1]]);q.face(c,B,[-u[0],-.2,-u[1]]);
   for(const[f,s]of[[-.21,-.2],[-.21,.2],[.21,-.2],[.21,.2]])tube(q,fr,P(f*1.2,s*1.1,.05),P(f,s,seat),.014);
   if(fr!==c)for(const s of[-.24,.24]){tube(q,fr,P(.22,s,seat),P(.2,s,seat+.22),.013);tube(q,fr,P(.2,s,seat+.22),P(-.26,s,seat+.24),.013);tube(q,fr,P(-.2,s,seat),P(-.31,s*.8,seat+.46),.013)}},
  table=(x,z,r,c,leg,y=.72)=>{q.disc(c,x,z,r,y,11);q.cylinder(c,x,z,r,y-.035,y,11);q.cylinder(leg,x,z,.035,.05,y-.03,6);q.cylinder(leg,x,z,.21,.05,.08,8);q.disc(leg,x,z,.21,.08,8)};
 {const[tx,tz]=ctx.towers[0].center,r=3.55,h=.85,n=26,P=(i,s)=>{const a=Math.PI*(.42+1.16*i/n);return[tx+s*Math.cos(a),tz+s*Math.sin(a)]};
  for(let i=0;i<n;i++){const a=P(i,r),c=P(i+1,r),e=P(i,3.2),f=P(i+1,3.2);p.face('ctPlinth',[[a[0],0,a[1]],[c[0],0,c[1]],[c[0],h,c[1]],[a[0],h,a[1]]],[a[0]-tx,0,a[1]-tz]);p.face('stone',[[a[0],h,a[1]],[c[0],h,c[1]],[f[0],h,f[1]],[e[0],h,e[1]]],[0,1,0])}
  for(const[z,x,m]of[[-8.5,-5.05,1],[-7.2,-5.6,2],[-6.05,-5.75,1],[-4.4,-5.35,1],[-3,-4.35,1]]){table(x,z,.3,'white','white');chair(x+.06,z+.62,-1.6,'white','white');if(m>1)chair(x-.05,z-.6,1.5,'white','white')}}

 /* ── 地面：淺灰藍的帶子，對著掛燈的柱子，約 6.3 公尺一道；梯下的白色方框 ── */
 for(const[x,z]of[[-15,-12.6],[-21.3,-8.2],[-27.6,-.42],[-33.9,-.42]])pad(p,'ctBand',x-.22,z,x+.22,ZR-.3,.068);
 for(const[x0,z0,x1,z1]of[[-10.75,-4.8,-8.5,-2.55],[-10.2,-4.25,-9.05,-3.1]])for(const[a,e,c,f]of[[x0,z0,x1,z0+.07],[x0,z1-.07,x1,z1],[x0,z0,x0+.07,z1],[x1-.07,z0,x1,z1]])pad(q,'white',a,e,c,f,.068);

 /* ── 左邊的花園：米灰色石砌矮花台，接到雨棚旁的矮牆和欄杆 ── */
 const bush=[],G=['#3f5a35','#4c6a3a','#55733a','#47623a'],LT=['#6d8c42','#7f9a48','#668538'],edge=[[-23.55,-7.5],[-22.5,-7.6],[-18.9,-11.7],[-15.6,-13.7],[-9.2,-16.6],[-6.6,-18.2]];
 {flat(p,'ctSoil',[...edge,[-3,-18.4],[-3,-24.5],[-23.55,-24.5]],.3);
  edge.slice(1).forEach((c,i)=>{const a=edge[i],F=k.faces([c,a,c])[0],h=i<2?.46:.4;F.box('ctStone',-.12,F.L+.12,-.1,h-.1,0,.42,true);F.box('ctStone',-.14,F.L+.14,h-.1,h,-.04,.46,true);
   if(i>2){const D=d.faces([c,a,c])[0],m=Math.round(D.L/1.3);for(let j=0;j<=m;j++)D.box('bronze',D.L*j/m-.025,D.L*j/m+.025,h,h+.62,.2,.25,true);for(const v of[.3,.6])D.box('bronze',0,D.L,h+v,h+v+.035,.21,.24,true)}});
  /* 前排矮灌木、後排高一點的 */
  for(let i=1;i<edge.length;i++){const a=edge[i-1],c=edge[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=[(c[1]-a[1])/l,-(c[0]-a[0])/l],s=n[1]>0?-1:1,m=Math.max(1,Math.round(l/1.15));
   for(let j=0;j<m;j++)for(const[o,z,y,L]of[[.95,.56,.44,LT],[1.95,.85,.66,G],[3.3,1.15,1,G]]){if(o>3&&j%2)continue;const t=(j+.2+rnd()*.6)/m,x=a[0]+(c[0]-a[0])*t+n[0]*s*o,w=a[1]+(c[1]-a[1])*t+n[1]*s*o;if(x<-23.2||x>-6.8&&w>-17.8)continue;bush.push([x,y,w,z+rnd()*.25,pick(rnd()<.8?L:G)])}}
  for(const[x,z,y,s]of[[-22,-14.6,1.5,1.6],[-19.4,-15.6,1.7,1.9],[-16.4,-17,1.6,1.8],[-12,-18.6,1.6,2.1],[-17.8,-18.4,2.6,2.2],[-21.6,-17.6,2.4,2.2]])bush.push([x,y,z,s,pick(G)]);
  /* 姑婆芋：大片葉子 */
  for(const[x,z]of[[-20.2,-12.4],[-18.6,-13.6],[-21.6,-11.9],[-17,-14.6]])for(let i=0;i<8;i++){const a=i*2.4+x,e=.7+rnd()*.7,o=[x+Math.cos(a)*e,1.25+rnd()*.95,z+Math.sin(a)*e],c=[Math.cos(a),Math.sin(a)],P=(f,s,y)=>[o[0]+c[0]*f-c[1]*s,o[1]+y,o[2]+c[1]*f+c[0]*s];
   tube(q,'ctFrond',[x,.3,z],o,.022);for(const s of[1,-1])leaf(q,'ctLeaf',[P(-.12,0,.04),P(.08,.3*s,-.02),P(.42,.24*s,-.14),P(.72,0,-.3)],[0,1,0])}
  /* 雙球路燈 */
  p.cylinder('dark',-20.4,-11.6,.05,.3,2.95,8);q.box('dark',-20.72,2.82,-11.63,-20.08,2.88,-11.57);for(const x of[-20.68,-20.12])orb(p,'ctGlobe',x,3.06,-11.6,.21);
  /* 告示牌和花盆 */
  {const F=d.faces([[-16.7,-12.3],[-17.7,-11.7],[-16.7,-12.3]])[0];F.box('umber',0,F.L,.1,1.15,-.03,.03,true);F.rect('redA',.12,F.L-.12,.78,1.05,-.035);F.rect('brown',.12,F.L-.12,.2,.72,-.035);for(const[x,z]of[[-18.2,-11.5],[-16,-12.9],[-15.3,-13.1]]){q.cylinder('orange',x,z,.19,.05,.34,8);q.disc('ctSoil',x,z,.19,.33,8);bush.push([x,.35,z,.3,pick(LT)])}}}

 /* ── 扇形棕櫚：樹幹粗，樹冠大（位置兩張照片都對得上，誤差約 1.5 公尺） ── */
 {const t=far.p,x=-20.6,z=-10.9,h=4.9;t.cylinder('ctTrunk',x,z,.29,.2,1.7,10);t.cylinder('ctTrunk',x,z,.25,1.7,h,10);t.cylinder('ctFrond',x,z,.33,h-.55,h+.25,8);
  for(let i=0;i<23;i++){const a=i*2.4,e=1.35-i/22*1.75,l=1+(i*7%5)*.11,u=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],s=[-Math.sin(a),0,Math.cos(a)],v=[-Math.cos(a)*Math.sin(e),Math.cos(e),-Math.sin(a)*Math.sin(e)],c=[x+u[0]*l,h+.1+u[1]*l,z+u[2]*l],m=i>21?'ctFrond':i%2?'ctPalm':'ctPalmB';
   tube(t,'ctFrond',[x+u[0]*.2,h+.1,z+u[2]*.2],c,.025);
   for(let j=0;j<11;j++){const f=(j-5)*.44,g=(1.45+(i%4)*.09)*(1-.05*Math.abs(j-5))*(j%2?.94:1),P=(r,w,y)=>[0,1,2].map(n=>c[n]+u[n]*(Math.cos(f)*r-Math.sin(f)*w)+s[n]*(Math.sin(f)*r+Math.cos(f)*w)+v[n]*(.1*Math.cos(f*.8)-y*.16)-(n===1?r*r*.15:0)),A=P(.04,0,0),B=P(g*.5,.13,0),D=P(g,0,1.6),E=P(g*.5,-.13,0);
    leaf(t,m,[A,B,D],v);leaf(t,m,[A,D,E],v)}}}

 /* ── 紅色大陽傘、玻璃圓桌和兩組椅子 ── */
 {const x=-19.6,z=-8.2,r=1.75,Y=2.5,E=t=>[x+r*Math.sin(t),1.96,z+r*Math.cos(t)],V=t=>[x+.42*Math.sin(t),Y-.17,z+.42*Math.cos(t)];
  for(let j=0;j<8;j++){const a=j*Math.PI/4+.2,c=a+Math.PI/4,o=[Math.sin((a+c)/2),0,Math.cos((a+c)/2)];for(const n of[1,-1]){p.face('ctRed',[E(a),E(c),V(c),V(a)].map(v=>[v[0],v[1]-(n<0?.02:0),v[2]]),[o[0]*n,2*n,o[2]*n]);q.face('ctRed',[[V(a),1.12],[V(c),1.12]].map(([v,s])=>[x+(v[0]-x)*s,v[1]+.05,z+(v[2]-z)*s]).concat([[x,Y+.03,z]]),[o[0]*n,2*n,o[2]*n])}
   q.face('ctRed',[E(a),E(c),[E(c)[0],1.86,E(c)[2]],[E(a)[0],1.86,E(a)[2]]],o)}
  p.cylinder('brown',x,z,.03,.05,Y+.08,6);q.cylinder('granite',x,z,.28,.05,.16,10);q.disc('granite',x,z,.28,.16,10);
  const set=(X,Z,L)=>{table(X,Z,.52,'sage','dark');L.forEach(([a,r,c])=>chair(X+Math.cos(a)*r,Z+Math.sin(a)*r,a+Math.PI,c?'white':'ctSling',c?'white':'dark'))};
  set(-20.9,-6.4,[[2.6,.95],[3.5,1.1,1],[1.5,.95],[.4,1,1],[-.8,.95],[-1.9,.9]]);set(-16.9,-9.8,[[.3,.95],[1.7,.9],[3,.95],[4.4,1,1]])}

 /* 灌木和後面的深色樹叢 */
 d.signs.push(plantBushes(k.root,bush,rnd));
 {const T=[[-20.5,-19.5,3.5],[-15.6,-20.6,3.8],[-10.6,-21.6,3.7],[-6.6,-22,3.2]],L=T.flatMap(([x,z,s])=>[[x,.1,z,s],[0,0,0,0],[0,0,0,0]]);for(const m of plantTrees(k.root,L,rnd,v=>v[3]?true:null)){for(let i=0;i<m.count;i++)m.setColorAt(i,new THREE.Color(['#44583a','#4d6340','#3e5237','#4a5c3b'][i]));far.signs.push(m)}}
}
