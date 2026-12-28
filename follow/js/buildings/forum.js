import * as THREE from 'three';
import {Kit,bays} from '../scene/massing.js';
import {plantBushes,plantTrees} from '../scene/site.js';

/* 言論廣場的兩塊新東西，照 2026 年 9～12 月的新聞、社群和使用者照片重建：
   1. 舍我爺爺右邊的木平台：四階木梯、三片白色膜頂棚、深褐色欄杆，中間是往地下的車道。
   2. 通識大樓平台下的圓桌影音播客直播間和上面的圓形遮棚。
   位置：平台區用銅像當比例尺，再和使用者從通識大樓高樓層拍的俯瞰照互相核對，誤差約 2 公尺；
   遮棚用 2017 年街景的方位換算，誤差約 3 公尺。車道深度、頂棚高度是照旁邊的人估計。
   座標是全校座標，y=0 是廣場地面。車道的洞由 site.js 的地面材質挖空，範圍在 campus.json 的 site.forum.pit。 */
export function buildForum({forum:{pit:[X0,Z0,X1,Z1]}},{sc},{halls:M}){
 const root=new THREE.Group();root.position.y=.5;sc.add(root);
 const k=new Kit({h:1,n:1},root),d=new Kit({h:1,n:1},root),t=new Kit({h:1,n:1},root),b=k.p,q=(c,p,n)=>b.face(c,p,n),bush=[];
 let seed=31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

 /* 欄杆：扶手、底桿、立柱和細直桿。y 是站的地面 */
 const rail=(pts,y=0,H=1.05)=>{for(let i=1;i<pts.length;i++){const[a,c]=[pts[i-1],pts[i]],w=k.faces([a,c,a])[0],n=Math.max(1,Math.round(w.L/1.9));
  w.box('railB',0,w.L,y+H-.09,y+H,-.05,.05,true);w.box('railB',0,w.L,y+.12,y+.17,-.02,.02,true);w.box('railB',0,w.L,y+H-.25,y+H-.21,-.02,.02,true);
  for(let j=0;j<=n;j++){const u=(w.L-.09)*j/n;w.box('railB',u,u+.09,y,y+H,-.045,.045,true)}
  const D=d.faces([a,c,a])[0];for(let u=.15;u<D.L-.05;u+=.16)for(const[s,o]of[[-.012,-1],[.012,1]])D.quad('railB',[[u,y+.17,s],[u+.03,y+.17,s],[u+.03,y+H-.25,s],[u,y+H-.25,s]],[0,0,o])}};

 /* ── 往地下的車道：西端和廣場同高，往東降到平台下面 ── */
 {const D=-2.7,h=.12;q('concL',[[X0,-.04,Z0],[X1,D,Z0],[X1,D,Z1],[X0,-.04,Z1]],[0,1,0]);
  for(const[z,n]of[[Z0,1],[Z1,-1]])q('white',[[X0,-.04,z],[X1,D,z],[X1,h,z],[X0,h,z]],[0,0,n]);
  q('white',[[X1,-.55,Z0],[X1,h,Z0],[X1,h,Z1],[X1,-.55,Z1]],[-1,0,0]);
  /* 平台底下的開口，中間一根柱子 */
  q('dark',[[X1+2.2,D,Z0],[X1+2.2,-.5,Z0],[X1+2.2,-.5,Z1],[X1+2.2,D,Z1]],[-1,0,0]);q('concL',[[X1,D,Z0],[X1+2.2,D,Z0],[X1+2.2,D,Z1],[X1,D,Z1]],[0,1,0]);q('shade',[[X1,-.55,Z0],[X1+2.2,-.55,Z0],[X1+2.2,-.55,Z1],[X1,-.55,Z1]],[0,-1,0]);
  for(const[z,n]of[[Z0,1],[Z1,-1]])q('shade',[[X1,D,z],[X1+2.2,D,z],[X1+2.2,-.5,z],[X1,-.5,z]],[0,0,n]);
  const m=(Z0+Z1)/2;b.box('white',X1,D,m-.25,X1+.5,-.5,m+.25);
  /* 洞口四周的白色收邊 */
  b.box('white',X0,-.3,Z1,X1,h,Z1+.25);b.box('white',X0,-.3,Z0-.25,X1,h,Z0);
  q('slate',[[X1-1.6,D*.86+.03,Z0+.1],[X1-1.3,D*.89+.03,Z0+.1],[X1-1.3,D*.89+.03,Z1-.1],[X1-1.6,D*.86+.03,Z1-.1]],[0,1,0])}

 /* 車道口前的木紋地坪、淺色框，和廣場的深淺兩道排水帶 */
 const pad=(c,x0,z0,x1,z1,y)=>q(c,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,1,0]);
 pad('granL',-127.9,-25,X0,Z1+1.1,.07);pad('woodL',-127,-24.1,X0-.35,Z1+.1,.085);for(let x=-126.4;x<X0-.4;x+=.62)pad('woodD',x,-24.1,x+.05,Z1+.1,.09);
 {const P=[[-139.6,-19.6],[-128.6,-16.6],[-116.6,-15.6]],off=(i,s)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(2,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return[P[i][0]-(c[1]-a[1])/l*s,P[i][1]+(c[0]-a[0])/l*s]};
  for(let i=1;i<3;i++)for(const[c,s,t]of[['slate',-.75,0],['granL',0,.8]]){const[a,e,f,g]=[off(i-1,s),off(i,s),off(i,t),off(i-1,t)];q(c,[a,e,f,g].map(p=>[p[0],.075,p[1]]),[0,1,0])}}

 /* ── 平台 1：緊鄰銅像的木牆。前緣西段是四階木梯 ── */
 const H1=.6,B1=-31.5,F1=Z0-.6;
 {const p=[[-127.6,F1],[-126.6,-28.6],[-125,B1],[X1,B1],[X1,F1]];k.flat('woodL',p,H1);k.ring('woodD',p,p,-.3,H1,[1,0]);for(let z=B1+.5;z<F1;z+=.5)pad('woodD',-124.9,z,X1,z+.04,H1+.01);
  for(let i=0;i<4;i++){const y=H1*(1-i/4)-.15,z=F1+.32*(i+1);b.box('woodL',-127.4,-.1,z-.32,-123.9,y,z)}
  rail([[-127.5,F1+1.2],[-127.6,F1-.1],[-128.3,-27.6]],.15);rail([[-123.8,F1+1.2],[-123.8,F1]],.15);rail([[-123.8,F1],[X1,F1]],H1);rail([[-125,B1],[X1,B1]],H1)}

 /* ── 平台 2：靠舍我樓，四張長椅 ── */
 const H2=.45,E2=-98.6;
 {const p=[[X1,B1],[X1,Z1],[E2,Z1],[E2,B1]];k.flat('woodL',p,H2);k.ring('ash',p,p,-.3,H2,[1,0]);for(let x=X1+.6;x<E2;x+=.6)pad('woodD',x,B1,x+.04,Z1,H2+.01);
  rail([[X1+.05,F1],[X1+.05,Z1],[-103.6,Z1]],H2);rail([[-100.6,Z1],[E2,Z1],[E2,B1],[X1,B1]],H2);
  for(let i=0;i<3;i++)b.box('ash',-103.5,-.1,Z1+.3*i,-100.7,H2-.15*i-.01,Z1+.3*(i+1));
  for(const[x,z]of[[-109.3,-20.6],[-109.3,-23.6],[-103.6,-21.8],[-103.6,-24.8]]){b.box('woodR',x-1.7,H2+.38,z-.28,x+1.7,H2+.46,z+.28);for(const u of[-1.4,1.4])b.box('dark',x+u-.05,H2,z-.24,x+u+.05,H2+.38,z+.24)}}
 rail([[X0-.1,Z1+.12],[X1,Z1+.12]],.1);rail([[X0-.1,Z0],[X0-.1,Z1]]);
 /* 平台前的矮花台 */
 for(const[a,c]of[[-118.6,X1-.2],[X1+.2,-104]]){b.box('ash',a,-.1,Z1+.5,c,.42,Z1+1.35);b.box('tileP',a-.02,.12,Z1+1.35,c+.02,.22,Z1+1.38);for(let x=a+.35;x<c-.2;x+=.55)bush.push([x,.5+.5,Z1+.92,.36+rnd()*.06,rnd()<.5?'#6d8c42':'#5f7f3a'])}

 /* ── 白色膜頂棚：中間拱起的膜面、鋼柱和弧形鋼樑 ── */
 const sail=(x0,z0,x1,z1,y0,y1,rise,posts)=>{const N=8,m=5,P=(i,j)=>{const s=i/N,t=j/m;return[x0+(x1-x0)*s,y0+(y1-y0)*t+rise*4*s*(1-s)*(.55+.45*t)-.35*Math.sin(Math.PI*t)*(1-.6*Math.sin(Math.PI*s)),z1+(z0-z1)*t]};
  for(let i=0;i<N;i++)for(let j=0;j<m;j++){const p=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];for(const t of[[0,1,2],[0,2,3]]){const f=t.map(n=>p[n]);q('membrane',f,[0,1,0]);q('membraneB',f.map(v=>[v[0],v[1]-.03,v[2]]),[0,-1,0])}}
  /* 邊緣和中間的白色鋼樑 */
  const beam=(a,c,r=.07)=>{const l=Math.hypot(c[0]-a[0],c[2]-a[2])||1,nx=-(c[2]-a[2])/l*r,nz=(c[0]-a[0])/l*r;for(const s of[-1,1])q('white',[[a[0]+nx*s,a[1]-.2,a[2]+nz*s],[c[0]+nx*s,c[1]-.2,c[2]+nz*s],[c[0]+nx*s,c[1]+.02,c[2]+nz*s],[a[0]+nx*s,a[1]+.02,a[2]+nz*s]],[nx*s,0,nz*s]);q('white',[[a[0]-nx,a[1]-.2,a[2]-nz],[a[0]+nx,a[1]-.2,a[2]+nz],[c[0]+nx,c[1]-.2,c[2]+nz],[c[0]-nx,c[1]-.2,c[2]-nz]],[0,-1,0])};
  for(const j of[0,m])for(let i=0;i<N;i++)beam(P(i,j),P(i+1,j));for(const i of[0,2,4,6,N])for(let j=0;j<m;j++)beam(P(i,j),P(i,j+1),i%N?.04:.07);
  for(const[i,j,y]of posts){const p=P(i,j);b.cylinder('white',p[0],p[2],.13,y,p[1],12)}};
 sail(-125.2,-31.3,-113.6,F1+.5,3.7,4.3,.75,[[1,0,H1],[7,0,H1],[1,5,H1],[7,5,H1]]);
 sail(-111.4,-24.9,-100.2,Z1+.15,4.2,4.7,.8,[[0,0,H2],[8,0,H2],[0,5,H2],[8,5,H2]]);
 sail(-109.4,-31.3,-97.8,-24.3,3.4,3.7,.65,[[1,0,H2],[7,0,H2],[1,5,H2],[7,5,H2]]);

 /* ── 圓形遮棚和直播間：沿用通識大樓東南面的方向，u 由左往右，w 往廣場為負 ── */
 const S=k.faces([[-143.1824,-22.9661],[-176.6631,-4.1505],[-150,-30]])[0],U=15.5,W0=-8,arc=(a,c,n,t0=0,t1=1)=>Array.from({length:n+1},(_,i)=>{const t=Math.PI*(t0+(t1-t0)*i/n);return[U-a*Math.cos(t),W0-c*Math.sin(t)]});
 /* 牆面的 u 由觀看者左邊起算，和 halls.js 的 SE 相同 */
 const band=(c,a,e,n,v0,v1,o={})=>{const p=arc(a,e,n),r=o.top?arc(o.top[0],o.top[1],n):p;for(let i=0;i<n;i++)S.quad(c,[[p[i][0],v0,p[i][1]],[p[i+1][0],v0,p[i+1][1]],[r[i+1][0],v1,r[i+1][1]],[r[i][0],v1,r[i][1]]],o.n||[(p[i][0]+p[i+1][0])/2-U,0,(W0-(p[i][1]+p[i+1][1])/2)])},
  fan=(c,a,e,n,v,up=1,v2=v)=>{const p=arc(a,e,n);for(let i=0;i<n;i++)S.quad(c,[[U,v2,W0],[p[i][0],v,p[i][1]],[p[i+1][0],v,p[i+1][1]]],[0,up,0])};
 for(let i=0;i<3;i++){const a=12.6-i*.45,e=11.4-i*.45;band('granite',a,e,28,i*.14-.05,(i+1)*.14);fan(i<2?'ash':'paver',a,e,28,(i+1)*.14)}
 {const y=.42,a=6.6,e=4.3;band('dark',a,e,18,y,y+.32);band('g_dark',a-.02,e-.02,18,y+.32,y+2.5);band('char',a+.03,e+.03,18,y+2.5,y+2.72);band('brickO',a+.05,e+.05,24,y+2.72,y+3.3);
  /* 直條窗框、深灰白相間的飾帶 */
  arc(a+.03,e+.03,9).forEach(([u,w])=>S.box('char',u-.04,u+.04,y+.3,y+2.5,w-.03,w+.03));for(let i=0;i<7;i++)band(i%2?'pale':'char',a+.12,e+.12,24,y+3.3+i*.14,y+3.44+i*.14);
  k.sign(S,'圓桌影音播客直播間',{u:U,v:y+3.02,w:W0-e-.2,s:.42,gap:.55,color:'#2c2f31',font:'700 200px "Noto Sans TC","Microsoft JhengHei",sans-serif'});S.box('granL',U-2.75,U+2.75,y+2.68,y+3.36,W0-e-.16,W0-e-.05)}
 /* 遮棚：外低內高的深灰頂、放射狀骨架、外斜的鋼柱 */
 {const A=10.6,E=9.4,n=28,y0=4.75,y1=5.7;band('char',A,E,n,y0-.42,y0);fan('slate',A,E,n,y0,1,y1);fan('mold',A-.02,E-.02,n,y0-.3,-1,y1-.4);
  for(let j=1;j<=9;j++){const t=j/9.6,p=arc(A*t,E*t,18),v=y1-.42+(y0-y1+.1)*t;for(let i=0;i<18;i++){const[a,c]=[p[i],p[i+1]],m=[.985,.985];S.quad('dark',[[a[0],v,a[1]],[c[0],v,c[1]],[U+(c[0]-U)*m[0],v,W0+(c[1]-W0)*m[1]],[U+(a[0]-U)*m[0],v,W0+(a[1]-W0)*m[1]]],[0,-1,0])}}
  for(const[u,w]of arc(A-.1,E-.1,12))S.quad('steel',[[U-.05,y1-.5,W0],[U+.05,y1-.5,W0],[u+.05,y0-.38,w],[u-.05,y0-.38,w]],[0,-1,0]);
  for(const[t]of[[.06],[.27],[.5],[.73],[.94]]){const[[u,w]]=arc(A*.9,E*.9,1,t,t),[[x,z]]=arc(A*.97,E*.97,1,t,t),p=S.at(x,.42,z),r=S.at(u,y0-.1,w);for(const[dx,dz]of[[.08,0],[-.08,0],[0,.08],[0,-.08]]){const o=dx?[0,.08]:[.08,0];q('steel',[[p[0]+dx-o[0],p[1],p[2]+dz-o[1]],[p[0]+dx+o[0],p[1],p[2]+dz+o[1]],[r[0]+dx+o[0],r[1],r[2]+dz+o[1]],[r[0]+dx-o[0],r[1],r[2]+dz-o[1]]],[dx,0,dz])}}}

 /* ── 三棵大王椰子（2017、2026 年照片都有，由兩張照片的方位折衷，誤差約 4 公尺） ── */
 [[-147.5,3.8,13],[-143,6,14],[-138,8,12.5]].forEach(([x,z,h],n)=>{t.p.cylinder('conc',x,z,.25,0,h,10);t.p.cylinder('palm',x,z,.18,h,h+1.4,8);t.p.cylinder('ash',x,z,.95,0,.35,14);t.p.disc('hedge',x,z,.95,.33,14);
  for(let i=0;i<13;i++){const a=i*2.4+n,l=3.1+(i%3)*.3,dr=.55+i%4*.26,P=t=>[x+Math.cos(a)*l*t,h+1.3+l*(.6*t-dr*t*t),z+Math.sin(a)*l*t];
   for(let j=0;j<5;j++){const p=P(j/5),r=P((j+1)/5),w=.62*Math.sin(Math.PI*(.15+.8*(j+.5)/5));for(const m of[-1,1]){const o=v=>[v[0]-Math.sin(a)*m*w,v[1]-w*.45,v[2]+Math.cos(a)*m*w],f=[p,r,o(r),o(p)];t.p.face('palm',f,[0,1,0]);t.p.face('palm',f,[0,-1,0])}}}});

 /* ── 平台後面的山坡樹林（使用者 2026 年 12 月俯瞰照），樹的位置是示意 ── */
 pad('hedge',-129,-46,-97.6,B1-.4,-.18);
 const wood=[];for(let i=0;i<30;i++){const x=-130+(i%8)*5.6+rnd()*3,z=-34.5-Math.floor(i/8)*6-rnd()*3;if(x<-86)wood.push([x,0,z,2.9+rnd()*1.2])}
 for(let x=-128;x<-98;x+=1.5)bush.push([x+rnd(),.7,B1-1.3-rnd()*1.2,.85+rnd()*.5,rnd()<.5?'#3f5a35':'#4c6a3a']);

 /* 膜透光，底面用朝上的法線，才不會發黑 */
 for(let n=b.m.membraneB.n,i=1;i<n.length;i+=3)n[i]=1;

 const out=[];for(const g of[false,true]){const e=k.mesh(g,g?M.glass:M.wall);e.userData={}}
 {const e=d.mesh(false,M.wall);e.userData={};e.castShadow=false;out.push(e)}for(const s of k.signs)s.userData={};
 const palms=t.mesh(false,M.wall);palms.userData={};
 out.push(plantBushes(sc,bush,rnd));plantTrees(sc,wood,rnd,()=>false);
 return{fine:[[(X0+X1)/2,(Z0+Z1)/2,out,220],[-143,6,[palms],380]],presets:{forum:{eye:[-126.5,2.3,-8.5],look:[-114.5,2.4,-23],fov:56,near:3,half:26},studioG:{eye:[-150,2.6,18.5],look:[-158.6,5.2,-3],fov:62,near:3,half:30}}}}
