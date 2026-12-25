/* 舍我樓一樓的穿廊和南面正門。由 shewo.js 呼叫，座標是舍我樓自己的（公尺，x 東、z 南，y=0 是一樓地坪）。
   依使用者給的 2017 年街景（穿廊、正門各一張），再對照 2021 年新聞照片和使用者 2026 年 12 月的學校廣場照片。只用來看，沒有描圖。
   照片看到：南面七欄方格窗、二樓高窗、四樓窗下外凸的磚板、五樓以上窗下的紅色牆板、扁弧形雨遮和金字、早餐店店面、公布欄、
   東端凹進去的白門、海報廊、三階淺階、地上的灰色磚帶；穿廊裡的公布欄、公用電話、木櫃台、條板天花。
   推估：正門以窗格反推相機位置換算比例，模型的 S 棟比實際長，寬度一律放大約 1.2 倍；九樓以上沿用五到八樓的樣子。
   簡化：實際的穿廊約 11 公尺長、中庭比學校廣場低約 45 公分；這裡穿廊縮成 5 公尺，高低差只用三道 5 公分的薄階表示。
   店名還沒確認，看板只放色塊。 */
import * as THREE from 'three';
import {rectHole} from '../scene/batch.js';
import {lettering} from '../scene/textures.js';

/* S 棟南牆：左端接樓梯間，u 往東。比量體往外 3 公分，選樓層時才不會和亮起的方塊疊在一起閃爍 */
const SX=9,SZ=-5.47,LS=27.1,COL=[[.12,1.85],...Array.from({length:6},(_,i)=>[2.45+i*3.55,5.4+i*3.55])];

export function shewoFront(k,ctx){
 const{b,wall,origin:o}=ctx,s=wall([SX,SZ],[1,0],[0,1]),near=k.detail(o.x+20,o.z-2,170),hall=k.detail(o.x+2.5,o.z+1.3,120);
 /* 一片玻璃加平貼的深灰窗框。at 是直框的位置（0～1），rail 是橫框的高度 */
 const pane=(w,a,c,p,q,d,at=[],rail=[],t=.07)=>{w.rect('glass',a,c,p,q,d);const m=(...e)=>w.rect('metal',...e,d-.05);m(a,a+t,p,q);m(c-t,c,p,q);m(a,c,p,p+t);m(a,c,q-t,q);for(const r of at){const u=a+(c-a)*r;m(u-t/2,u+t/2,p,q)}for(const v of rail)m(a,c,v,v+t)};
 southFace(ctx,s,pane);canopy(k,near,ctx);ground(k,near,ctx,s,pane);terrace(near);gallery(k,near);yard(k,b);passage(k,hall,ctx)}

/* ── 南面二樓以上 ── */
function southFace({b,H,y,bars},s,pane){
 /* 窗簾：借用馬賽克貼圖裡的兩個淺色點，深淺相間當作皺褶 */
 const curtain=(a,c,p,q,w)=>{const n=Math.max(3,Math.round((c-a)/.2)),m=b.bucket('mosaic');for(let i=0;i<n;i++){const j=m.u.length;s.rect('mosaic',a+(c-a)*i/n,a+(c-a)*(i+1)/n,p,q,w);for(let e=j;e<m.u.length;e+=2){m.u[e]=[.025,.125,.525][i%3];m.u[e+1]=1.975}}};
 for(let f=2;f<=12;f++){const v=y(f),hs=[];
  COL.forEach(([a,c],i)=>{const at=i?[.24,.74]:[.36,.68];
   if(f===2){/* 二樓：窗洞最高最深，上下各一道橫框 */
    hs.push(rectHole(a,c,v+.5,v+3.05,.85));pane(s,a,c,v+.5,v+3.05,.83,[.5],[v+1,v+2.4]);curtain(a+.1,c-.1,v+1.08,v+(i%3===1?2.4:2.9),.81);return}
   const p=v+(f===3?.95:f===4?1.42:1.55),q=v+3.2;
   if(f<5)hs.push(rectHole(a,c,p,q,.45));
   else{/* 五樓以上：窗下是凹進去的紅色牆板，上面一道外挑的磚窗台 */
    hs.push(rectHole(a,c,v+.84,q,.45));s.rect('spandrel',a,c,v+.84,p-.1,.42);s.box('brick',a,c,p-.13,p,.02,.45)}
   /* 四樓：窗下外凸的磚板 */
   if(f===4){s.box('brick',a-.1,c+.05,v+.46,p+.02,-.14,.02);s.rect('dark',a-.17,c+.05,v+.38,v+.46,-.015);s.rect('dark',a-.17,a-.1,v+.46,p,-.015)}
   pane(s,a,c,p,q-.42,.43,at);if(f===3)curtain(a+(c-a)*(i%2?.26:.06),a+(c-a)*(i%3?.72:.94),p+.07,q-.56,.41);
   /* 窗洞上緣是暗的，前面一道淺色橫桿 */
   s.rect('inner',a,c,q-.42,q,.43);   bars.push([SX+a,q-.46,SZ-.1,SX+c,q-.38,SZ-.03])});
  s.panel('brick',0,LS,v,v+H,hs)}
 /* 東端實牆上的直溝 */
 s.rect('dark',23.85,23.97,4,12*H,-.015)}

/* ── 弧形雨遮 ── d 是離牆多遠 */
const ARC=(()=>{const p=[[1.85,.22],[3.15,.3]];for(let i=1;i<=14;i++){const t=i/14;p.push([3.15+13.85*t,.3+.95*t+4.6*t*(1-t)])}p.push([17.6,1.17]);return p})();
function canopy(k,near,{b,M}){
 const P=([u,d],y,e=0)=>[SX+u,y,SZ+d+e],n=ARC.length-1,run=[0];
 for(let i=0;i<n;i++)run.push(run[i]+Math.hypot(ARC[i+1][0]-ARC[i][0],ARC[i+1][1]-ARC[i][1]));
 for(let i=0;i<n;i++){const A=ARC[i],C=ARC[i+1],flat=!i||i===n-1,m=b.bucket('brick'),j=m.u.length,F=(c,...e)=>b.face(c,...e);
  /* 兩端連著磚柱，磚是橫的；中間是直貼的面磚 */
  F('brick',[P(A,flat?0:3.3),P(C,flat?0:3.3),P(C,5.05),P(A,5.05)],[0,0,1]);
  if(!flat)for(let e=j;e<m.u.length;e+=2){const q=e/2*3,x=m.p[q]-SX;m.u[e]=m.p[q+1];m.u[e+1]=run[i]+(run[i+1]-run[i])*(x-A[0])/(C[0]-A[0])}
  /* 上緣薄壓條、下緣淺色收邊 */
  F('mosaic',[P(A,5.05,.045),P(C,5.05,.045),P(C,5.17,.045),P(A,5.17,.045)],[0,0,1]);F('mosaic',[P(A,5.17,.045),P(C,5.17,.045),P(C,5.17,-.25),P(A,5.17,-.25)],[0,1,0]);F('mosaic',[P(A,5.05,.045),P(C,5.05,.045),P(C,5.05),P(A,5.05)],[0,-1,0]);
  F('brick',[P(A,4.15,-.25),P(C,4.15,-.25),P(C,5.17,-.25),P(A,5.17,-.25)],[0,0,-1]);
  F('roof',[P(A,4.15,-.25),P(C,4.15,-.25),[SX+C[0],4.15,SZ],[SX+A[0],4.15,SZ]],[0,1,0]);
  if(flat)continue;
  F('mosaic',[P(A,3.2,.035),P(C,3.2,.035),P(C,3.31,.035),P(A,3.31,.035)],[0,0,1]);F('mosaic',[P(A,3.31,.035),P(C,3.31,.035),P(C,3.31),P(A,3.31)],[0,1,0]);
  k.p.face('frSoff',[P(A,3.2,.035),P(C,3.2,.035),[SX+C[0],3.2,SZ],[SX+A[0],3.2,SZ]],[0,-1,0])}
 /* 左右兩端和磚柱的側面 */
 const side=(u,d0,d1,y0,y1,nx,c='brick')=>b.face(c,[[SX+u,y0,SZ+d0],[SX+u,y0,SZ+d1],[SX+u,y1,SZ+d1],[SX+u,y1,SZ+d0]],[nx,0,0]);
 side(1.85,0,.22,0,5.05,-1);side(3.15,0,.3,0,3.2,1);side(17.6,0,1.17,0,5.05,1);side(17,0,1.25,0,3.2,-1);b.box('mosaic',SX+17.4,5.05,SZ,SX+17.645,5.17,SZ+1.2);b.box('mosaic',SX+1.805,5.05,SZ,SX+2.05,5.17,SZ+.25);
 /* 嵌燈 */
 for(const u of[5.6,9.2,12.6,15.4])near.p.face('panelW',[[SX+u,3.18,SZ+.5],[SX+u+.6,3.18,SZ+.5],[SX+u+.6,3.18,SZ+.7],[SX+u,3.18,SZ+.7]],[0,-1,0]);
 /* 金字，在弧線的右半邊 */
 const t=lettering(1024,256,'#e6bf62',g=>{g.font='700 118px "DFKai-SB","BiauKai","Kaiti TC","KaiTi","Noto Serif TC",serif';g.fillText('舍　我　樓',512,82);g.font='600 62px Georgia,"Times New Roman",serif';g.fillText('She-Wo  Building',512,196)}),
 e=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.5,clippingPlanes:M.brick.clippingPlanes}));e.position.set(SX+11.2,4.24,SZ+2.02);k.root.add(e)}

/* ── 一樓店面、公布欄和門 ── */
function ground(k,near,{b,H},s,pane){
 const front=[[SX+LS,SZ],[SX,SZ]],F=k.faces(front)[0],D=near.faces(front)[0];
 s.panel('brick',0,LS,0,H,[rectHole(.12,1.85,.55,3.1,.5),rectHole(3.15,8.95,.02,3.2,.45),rectHole(9.55,12.5,.02,3.2,.5),rectHole(13.1,16.05,.02,3.2,.5),rectHole(17.9,19.6,.95,2.9,.5),rectHole(20.2,23.15,.02,3,1)]);
 pane(s,.12,1.85,.55,3.1,.48,[.5],[2.3]);pane(s,17.9,19.6,.95,2.9,.48,[.5]);
 /* 店門：門洞裡看得到暖色的內牆 */
 const a=3.15,c=5.3,d=2.4,q=(m,...e)=>F.quad(m,...e);
 q('woodD',[[a,.06,d],[c,.06,d],[c,2.72,d],[a,2.72,d]],[0,0,1]);q('woodD',[[a,.06,.45],[a,.06,d],[a,2.72,d],[a,2.72,.45]],[1,0,0]);q('woodD',[[c,.06,.45],[c,.06,d],[c,2.72,d],[c,2.72,.45]],[-1,0,0]);
 q('umber',[[a,.07,.45],[c,.07,.45],[c,.07,d],[a,.07,d]],[0,1,0]);q('umber',[[a,2.72,.45],[c,2.72,.45],[c,2.72,d],[a,2.72,d]],[0,-1,0]);
 F.box('brown',a,c,2.7,3.2,.4,.5);D.box('woodD',a+.2,c-.7,.06,1.05,1.5,1.9);D.rect('frYel',3.4,4.4,1.7,2.2,d-.02);D.rect('sage',4.5,5.1,1.5,2.3,d-.02);
 /* 往外開的深色門扇 */
 F.box('umber',5.24,5.3,.08,2.68,-.35,.45,true);D.box('steel',5.22,5.32,.9,1.3,-.4,-.35);
 /* 出餐口：木色牆板、橘白綠橫條的鐵捲門 */
 F.rect('brown',c,8.95,2.1,3.2,.45);s.rect('brick',c,6.1,0,1.2,.44);F.rect('panelW',5.5,6.05,1.2,2.1,.42);F.rect('umber',c,8.95,1.1,2.1,.45);
 for(let i=0;i<6;i++)F.box(i%2?'frPlank':'frPlankD',6.1,8.95,.03+i*.18,.03+(i+1)*.18,i%2?.4:.415,.45);
 F.box('frPlankD',6.1,8.95,2.74,3.2,.36,.45);F.box('woodL',6.1,8.95,1.11,1.16,.3,.45);
 for(const[m,p,r]of[['frGreen',1.16,1.58],['white',1.58,2.4],['frOrange',2.4,2.68]])F.rect(m,6.18,8.87,p,r,.41);
 for(let v=1.26;v<2.66;v+=.12)D.rect('ash',6.18,8.87,v,v+.012,.395);
 D.rect('jet',6.4,6.78,2.79,3.14,.345);D.rect('frOrange',6.43,6.75,3.05,3.11,.33);D.rect('jet',6.4,6.72,.52,.86,.385);D.rect('frOrange',6.43,6.69,.77,.83,.37);D.rect('ash',6.45,6.67,.6,.72,.37);D.rect('ash',6.46,6.72,2.86,3,.33);for(let i=0;i<4;i++)D.rect('ash',5.55,6,1.32+i*.2,1.35+i*.2,.405);
 /* 玻璃門、窗和兩面公布欄 */
 const board=(u0,u1)=>{F.box('inox',u0,u1,1.18,2.52,.36,.48);F.rect('frBlue',u0+.06,u1-.06,1.24,2.46,.345);D.rect('steelb',u0+.06,u1-.06,2.26,2.46,.33);
  const N=u1-u0>2?6:4,w=(u1-u0-.2)/N,T=['panelW','ochreL','frOrange','ash','panelW','sage'];for(let i=0;i<N;i++){const x=u0+.12+i*w;D.rect(T[(i*2+N)%6],x,x+w*.8,1.72,2.2,.33);D.rect(T[(i*3+1)%6],x,x+w*.78,1.3,1.64,.33)}},
 bay=(u0,u1,n)=>{F.rect('frAlu',u0,u1,0,3.2,.5);const w=(u1-u0)/n;for(let i=0;i<n;i++)F.rect(i%2?'cream':'sage',u0+i*w+.06,u0+(i+1)*w-.06,2.66,3.12,.48)};
 bay(9.55,12.5,4);bay(13.1,16.05,4);s.rect('glass',9.68,10.55,.2,2.55,.48);F.box('frAlu',10.1,10.15,.1,2.58,.42,.5);D.box('inox',10.02,10.07,.95,1.35,.36,.4);
 for(const[u,v]of[[10.7,11.5],[11.6,12.4],[13.2,14.1],[14.2,15],[15.1,15.95]])F.rect('cream',u,v,.18,1.02,.48);board(10.72,12.36);board(13.42,15.8);
 near.p.box('char',SX+9.5,.05,SZ+.05,SX+11,.075,SZ+.85);
 /* 磚柱上的黑色壁燈 */
 for(const u of[5.72,12.8])for(const e of[[-.05,.05,2.5,2.75,-.1,0],[-.09,.09,2.75,2.98,-.26,-.08]])D.box('jet',u+e[0],u+e[1],e[2],e[3],e[4]+(u<6?.42:0),e[5]+(u<6?.42:0));
 /* 右側磚牆內側：紅褐色框和深色公布欄 */
 {const Q=k.faces([[SX+17,SZ+1.25],[SX+17,SZ]])[0],E=near.faces([[SX+17,SZ+1.25],[SX+17,SZ]])[0];Q.box('redbrown',.04,1.12,.06,3.12,-.05,0);Q.rect('umber',.12,1.04,.15,1.2,-.065);Q.rect('dark',.12,1.04,1.32,2.62,-.065);
  for(const e of[[.12,1.04,1.32,1.37],[.12,1.04,2.57,2.62],[.12,.17,1.32,2.62],[.99,1.04,1.32,2.62]])E.rect('steel',...e,-.08);E.rect('frBlue',.24,.5,1.6,2.3,-.08);E.rect('panelW',.62,.9,1.7,2.4,-.08);for(const v of[.45,.8])E.box('steel',.12,1.04,v,v+.04,-.1,-.06)}
 F.box('dark',18,19.5,3.04,3.1,-.5,0,true);
 /* 東端凹進去的白色雙扇門 */
 s.rect('brick',20.2,23.15,0,3,1);F.box('steel',20.95,22.75,.14,2.9,.93,1);for(const u of[21.01,21.88]){F.rect('white',u,u+.81,.18,2.12,.915);F.rect('ash',u,u+.81,2.22,2.84,.915);D.box('steel',u<21.5?u+.7:u+.06,u<21.5?u+.75:u+.11,1,1.25,.86,.91)}
 F.box('concL',20.2,23.4,.05,.14,-.45,1);
 globe(near,SX+19.9,SZ,2.62,0,1);globe(near,SX,-3.3,2.72,1,0)}

/* 球形壁燈：黑色燈臂往外伸，球在上面 */
function globe(k,x,z,y,dx,dz){
 const b=k.p,X=x+dx*.42,Z=z+dz*.42,r=.17,m=5,n=9,V=(i,j)=>{const a=Math.PI*i/m,t=j/n*6.2832;return[X+r*Math.sin(a)*Math.sin(t),y+.24+r*Math.cos(a),Z+r*Math.sin(a)*Math.cos(t)]};
 b.box('jet',x-(dx?0:.06),y-.14,z-(dz?0:.06),x+(dx?.04:.06),y+.1,z+(dz?.04:.06));b.box('jet',Math.min(x,X)-(dx?0:.02),y-.05,Math.min(z,Z)-(dz?0:.02),Math.max(x,X)+.02,y-.01,Math.max(z,Z)+.02);b.cylinder('jet',X,Z,.05,y-.05,y+.09,6);
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const p=i?i<m-1?[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)]:[V(i,j),V(m,0),V(i,j+1)]:[V(0,0),V(1,j),V(1,j+1)],c=p.reduce((s,q)=>s.map((e,h)=>e+q[h]/p.length),[0,0,0]);b.face('globe',p,[c[0]-X,c[1]-y-.24,c[2]-Z])}}

/* ── 正門前的兩支黃陽傘和兩組鐵桌椅 ── */
function terrace(k){
 const b=k.p,umb=(x,z,a)=>{const R=1.62,c=i=>[x+R*Math.sin(a+i*Math.PI/2),2.16,z+R*Math.cos(a+i*Math.PI/2)],low=p=>[p[0],p[1]-.13,p[2]],T=[x,2.66,z],e=i=>{const p=c(i);return[x+(p[0]-x)*.2,2.62,z+(p[2]-z)*.2]};
  for(let i=0;i<4;i++){const p=c(i),q=c(i+1),m=[(p[0]+q[0])/2-x,0,(p[2]+q[2])/2-z];b.face('frYel',[p,q,T],[m[0],2,m[2]]);b.face('frYelD',[p,q,T],[-m[0],-2,-m[2]]);b.face('frYel',[low(p),low(q),q,p],m);b.face('frYelD',[low(p),low(q),q,p],[-m[0],0,-m[2]]);b.face('frYel',[e(i),e(i+1),[x,2.78,z]],[m[0],2,m[2]])}
  b.cylinder('woodD',x,z,.025,.1,2.7,6);b.cylinder('char',x,z,.24,.05,.13,12);b.disc('char',x,z,.24,.13,12)},
 table=(x,z)=>{b.cylinder('jet',x,z,.42,.7,.74,18);b.disc('slate',x,z,.41,.735,18);b.face('jet',Array.from({length:12},(_,i)=>[x+.42*Math.sin(i*.5236),.7,z+.42*Math.cos(i*.5236)]),[0,-1,0]);for(let i=0;i<3;i++){const a=i*2.094+.4,p=[x+.3*Math.sin(a),z+.3*Math.cos(a)];b.box('jet',p[0]-.015,.05,p[1]-.015,p[0]+.015,.7,p[1]+.015)}b.cylinder('jet',x,z,.16,.34,.36,8)},
 /* 椅背朝 a 的方向 */
 chair=(x,z,a)=>{const t=[Math.cos(a),-Math.sin(a)],n=[Math.sin(a),Math.cos(a)],p=s=>[x+t[0]*.24*s+n[0]*.24,z+t[1]*.24*s+n[1]*.24],F=k.faces([p(1),p(-1)])[0],B=(...e)=>F.box('jet',...e);
  for(const u of[0,.45]){B(u,u+.03,.05,.9,0,.03,true);B(u,u+.03,.05,.66,.42,.45,true);B(u,u+.03,.64,.67,.03,.45,true)}
  B(.02,.46,.43,.46,.02,.46,true);for(let i=0;i<4;i++)B(.03,.45,.56+i*.09,.6+i*.09,0,.02,true)};
 umb(13.1,-2.4,.35);umb(10.7,-3.75,.2);table(13.1,-2.4);table(13.8,.6);
 for(const[x,z,a]of[[12.42,-2.7,-1.9],[13.75,-2.1,1.1],[12.85,-1.7,-.35],[14.1,-.1,2.7],[14.55,.85,1.2],[13.5,1.3,-.4]])chair(x,z,a)}

/* ── 海報廊：後低前高的弧形黑鋼架，下面一排公布欄 ── */
function gallery(k,near){
 const b=k.p,X0=36.9,W=2.15,N=9,X1=X0+W*N,Z=-6.35,G=6,R=(i,e=0)=>{const a=Math.PI/2*i/G;return[2.3+(1.15-e)*Math.sin(a),Z+(2.3-e)*(1-Math.cos(a))+e]};
 for(let i=0;i<G;i++){const[y0,z0]=R(i),[y1,z1]=R(i+1),q=[[X0-.15,y0,z0],[X1+.15,y0,z0],[X1+.15,y1,z1],[X0-.15,y1,z1]];b.face('steel',q,[0,1,-1]);b.face('slate',q.map(p=>[p[0],p[1]-.03,p[2]]),[0,-1,1])}
 b.box('jet',X0-.15,3.38,Z+2.24,X1+.15,3.47,Z+2.32);
 for(let j=0;j<=N;j++){const x=X0+j*W;b.box('jet',x-.05,0,Z-.05,x+.05,2.32,Z+.05);
  /* 弧形肋和斜撐 */
  for(let i=0;i<G;i++){const[y0,z0]=R(i,.03),[y1,z1]=R(i+1,.03),[y2,z2]=R(i,.11),[y3,z3]=R(i+1,.11);for(const s of[-1,1])near.p.face('jet',[[x+s*.03,y0,z0],[x+s*.03,y1,z1],[x+s*.03,y3,z3],[x+s*.03,y2,z2]],[s,0,0]);near.p.face('jet',[[x-.03,y2,z2],[x+.03,y2,z2],[x+.03,y3,z3],[x-.03,y3,z3]],[0,-1,1])}
  near.p.face('jet',[[x,1.9,Z+.05],[x,2,Z+.05],[x,3.12,Z+1.25],[x,3.02,Z+1.25]],[1,0,0]);near.p.face('jet',[[x,1.9,Z+.05],[x,2,Z+.05],[x,3.12,Z+1.25],[x,3.02,Z+1.25]],[-1,0,0])}
 for(const i of[2,3.5,5]){const[y,z]=R(i,.05);near.p.box('jet',X0,y-.05,z-.03,X1,y,z+.03)}
 /* 公布欄：黑框、內凹的海報。最西邊一格是深色板 */
 const F=k.faces([[X1,Z+.1],[X0,Z+.1]])[0],D=near.faces([[X1,Z+.1],[X0,Z+.1]])[0],T=[['navy','tinD'],['railB','wheat'],['slate','skyL'],['umber','taupe'],['steelb','pale'],['railB','rockpink'],['green','sage'],['navy','ash']];
 F.box('jet',0,F.L,.32,2.31,-.12,.14,true);
 for(let j=1;j<N;j++){const u=j*W+.14,v=(j+1)*W-.14,[c,e]=T[j-1];F.rect(c,u,v,.44,2.1,-.135);D.rect(e,u+.1,v-.1,.98,2,-.15);D.rect('dark',u+.1,v-.1,.98,1.3,-.165);D.rect('ash',u+.35,v-.35,.66,.76,-.15);
  for(let i=0;i<4;i++)D.rect(i%2?'umber':c,u+.28+i*.36,u+.5+i*.36,1.3,1.58+(i*7+j*3)%4*.07,-.165)}}

/* ── 正門外的地面：灰色磚帶、排水溝和通往廣場的三道淺階 ── */
function yard(k,b){
 const g=(c,x0,z0,x1,z1,y=.066)=>k.p.face(c,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,1,0]),CX=33,CZ=8.6;
 g('frBand',18.05,SZ+.9,18.5,CZ-.15);g('frBand',26.75,SZ+1.4,27.2,CZ-.15);g('char',5.35,-2.15,5.58,CZ-.15);
 /* 沿 L 形往外掃：內角是直的，外圍是圓角。靠近大樓的北端漸漸和地面齊平 */
 const st=[[CX,-5.45,1,0,.02],[CX,-1.6,1,0,1],[CX,CZ,1,0,1]];for(let i=1;i<=8;i++){const a=Math.PI/2*i/8;st.push([CX,CZ,Math.cos(a),Math.sin(a),1])}st.push([4.9,CZ,0,1,1]);
 const sweep=(c,d0,y0,d1,y1,B=k.p)=>{for(let i=0;i<st.length-1;i++){const P=([x,z,m,n,h],d,y)=>[x+m*d,.05+(y-.05)*h,z+n*d],A=st[i],C=st[i+1],m=A[2]+C[2],n=A[3]+C[3],q=[P(A,d0,y0),P(C,d0,y0),P(C,d1,y1),P(A,d1,y1)];
   /* 內角的那一點重疊時少一個頂點 */
   B.face(c,d0||A[0]!==C[0]||A[1]!==C[1]?q:[q[0],q[2],q[3]],d0===d1?[-m,0,-n]:[0,1,0])}};
 g('frStep',CX-.33,-1.6,CX,CZ);g('frStep',4.9,CZ-.33,CX-.33,CZ);
 sweep('ash',0,.066,.12,.066);
 let y=.05;for(const d of[.8,1.6,2.4]){const Y=y+.055;sweep('frStep',d,y,d,Y);sweep('frStep',d,Y,d+.14,Y);sweep('pave',d+.14,Y,d<2.4?d+.8:3,Y,b);y=Y}
 sweep('pave',3,y,4.5,.03,b)}

/* ── 穿廊 ── x -0.14～4.84、z -1.9～4.5。東側出口從連接段往外接到 R 棟轉角，照片裡出口和兩側外牆是平的 */
function passage(k,near,{b,wall,H}){
 const X0=-.14,X1=4.84,Z0=-1.9,Z1=4.5,L=X1-X0,T=3.1,n=wall([X0,Z0],[1,0],[0,1]),s=wall([X1,Z1],[-1,0],[0,-1]),e=wall([X1,4.57],[0,-1],[1,0]),
 A=k.faces([[X1,Z0],[X0,Z0]])[0],B=k.faces([[X0,Z1],[X1,Z1]])[0],a=near.faces([[X1,Z0],[X0,Z0]])[0],c=near.faces([[X0,Z1],[X1,Z1]])[0];
 /* 出口：兩側磚柱、上面磚樑和女兒牆，二樓以上維持原樣 */
 e.panel('brick',0,6.77,0,4.08,[rectHole(.37,6.17,.02,2.9,.5)]);e.box('brick',0,6.77,H,4.06,.05,.28);e.box('mosaic',0,6.77,4.08,4.18,-.05,.32);b.face('roof',[[3,3.75,-2.2],[X1,3.75,-2.2],[X1,3.75,4.57],[3,3.75,4.57]],[0,1,0]);
 b.face('brick',[[X1-.5,2.9,Z0],[X1-.5,2.9,Z1],[X1-.5,T,Z1],[X1-.5,T,Z0]],[-1,0,0]);
 /* 天花：深灰金屬條板、中間的風口、一道淺灰橫樑 */
 k.p.face('frCeilD',[[X0,T,Z0],[X1-.5,T,Z0],[X1-.5,T,Z1],[X0,T,Z1]],[0,-1,0]);for(let z=Z0+.03;z<Z1-.13;z+=.17)near.p.face('frCeil',[[X0,T-.02,z],[X1-.5,T-.02,z],[X1-.5,T-.02,z+.135],[X0,T-.02,z+.135]],[0,-1,0]);
 near.p.face('ash',[[2.5,T-.04,.75],[2.95,T-.04,.75],[2.95,T-.04,1.95],[2.5,T-.04,1.95]],[0,-1,0]);near.p.face('jet',[[2.55,T-.055,.8],[2.9,T-.055,.8],[2.9,T-.055,1.9],[2.55,T-.055,1.9]],[0,-1,0]);
 k.p.box('frSoff',.35,2.86,Z0,.7,T,Z1);
 /* 左牆：櫃台、磚柱、大公布欄和公用電話、往內的開口、深色柱 */
 n.panel('brick',0,L,0,T,[rectHole(2.85,3.7,.02,2.5,.25)]);A.rect('umber',2.85,3.7,.02,2.5,.24);a.rect('brown',2.98,3.57,.08,2.2,.225);a.rect('slate',3.2,3.35,1.2,1.75,.21);n.box('brick',.78,1.12,0,T,-.14,0);n.box('inner',3.74,4.08,0,T,-.3,0);n.box('brick',4.5,L-.02,0,T,-.28,0);A.rect('brown',4.08,4.5,0,T,-.015);
 A.box('woodD',0,.7,0,.84,-.52,0);A.box('woodL',-.02,.74,.84,.88,-.56,0);a.rect('umber',.06,.64,.12,.72,-.535);
 A.box('postD',1.2,2.7,1.28,2.5,-.2,0);A.rect('inox',1.24,2.66,1.32,2.46,-.215);A.rect('umber',1.3,2.6,1.38,2.4,-.23);a.box('panelW',1.75,2.15,2.52,2.6,-.24,-.02);
 for(const u of[1.42,2.02]){a.box('jet',u,u+.3,.66,1.14,-.17,0);a.box('dark',u+.03,u+.09,.78,1.08,-.23,-.17);a.rect('ash',u+.14,u+.26,.94,1.06,-.185);a.rect('steel',u+.14,u+.26,.74,.9,-.185)}for(const u of[1.78,2.42])a.rect('panelW',u,u+.17,.92,1.18,-.015);
 a.rect('ash',3.85,3.97,1.45,1.62,-.315);
 /* 右牆（u 從出口往裡）：兩根磚柱夾著側邊的開口、小窗、兩扇深色門、紅褐色公布欄 */
 s.panel('brick',.38,L,0,T,[rectHole(.5,1.05,.02,2.6,.06),rectHole(2.1,2.75,.02,2.35,.05),rectHole(2.98,3.63,.02,2.35,.05)]);s.box('brick',.02,.45,0,T,-.28,.06);s.box('brick',1.08,1.42,0,T,-.28,0);
 for(const u of[2.1,2.98]){B.rect('umber',u,u+.65,.02,2.35,.045);c.rect('railB',u+.06,u+.59,.08,2.28,.03);c.box('steel',u+.08,u+.12,1,1.2,-.03,.03)}B.rect('dark',.5,1.05,.02,2.6,.055);
 c.box('ash',1.5,1.98,2.32,2.55,-.05,0);c.rect('slate',1.54,1.94,2.35,2.52,-.065);c.box('ash',2.3,2.6,2.5,2.62,-.1,0);
 B.box('redA',3.78,4.86,1.25,2.25,-.06,0);B.rect('redbrown',3.83,4.81,1.3,2.2,-.075);c.rect('panelW',4.02,4.42,1.42,2.12,-.09);c.rect('dark',4.5,4.72,1.6,2.05,-.09);c.rect('ash',4.52,4.7,1.45,1.57,-.09);
 globe(near,X1,-1.72,2.4,1,0)}
