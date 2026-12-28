import * as THREE from 'three';
import {Kit,bays,inset} from '../scene/massing.js';
import {sidewalk,lanternOn} from './commgate.js';

/* 試院路南側：校園圍牆、學校側門（機車出口）、校門警衛亭和停車場出口，還有牆內的椰子樹和操場球場。
   圍牆走線取自 OpenStreetMap 的校園邊界；樣式依 2025 年 1 月和 4 月街景目測，尺寸由畫面比例換算。
   校門到警衛亭這一段的位置、椰子樹的確切位置和球場劃線是推估。 */
const G=.85;
/* 由西往東：校門到側門、YouBike 站後面的弧形段、操場前 */
const WEST=[[20.6,-21.5],[20.9,-25],[22.2,-28.8],[25.2,-31.6],[30,-32.6],[51.3,-31.8],[70.1,-30.2]],
 ARC=[[74.6,-20.6],[77.5,-17.7],[82,-15.8],[87.3,-15.2],[91.8,-17.2],[95.2,-20.6],[97.5,-23.8]],
 EAST=[[97.5,-23.8],[142.6,-17.2],[175.2,-11.3],[179.2,-9.85]];
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

export function buildNorthWall(site,{sc},{halls:M}){
 const root=new THREE.Group(),zones=[],zone=(x,z)=>{const o={x,z,k:new Kit({h:3,n:1},root),d:new Kit({h:3,n:1},root)};zones.push(o);return o};
 root.position.y=G;sc.add(root);
 const w=zone(45,-28),e=zone(130,-14);
 /* 從馬路看過去的牆面，路在北邊 */
 const face=(k,a,b)=>k.faces([a,b])[0];

 /* ── 圍牆：紅磚矮牆、深色鐵欄杆、磚柱，隔一根柱子放一盞燈籠燈 ── */
 const pier=({k,d},[x,z],h=1.8,lamp=true,r=.29)=>{const q=s=>[[x-s,z-s],[x+s,z-s],[x+s,z+s],[x-s,z+s]];k.ring('brickO',q(r),q(r),-.2,h-.16,[1,0]);k.ring('umber',q(r+.07),q(r+.07),h-.16,h,[1,0]);k.flat('umber',q(r+.07),h);k.flat('umber',q(r+.07),h-.16,-1);if(lamp)lanternOn(d,[x,z],h)},
  rail=(d,F,u0,u1,v0=.62)=>{for(const v of[v0+.1,1.36,1.6])F.box('dark',u0,u1,v,v+.045,.1,.15,true);const n=Math.round((u1-u0)/.27),D=(u,a,b)=>{for(const[o,m]of[[.1,1],[.15,-1]])F.quad('dark',[[u,a,o],[u+.03,a,o],[u+.03,b,o],[u,b,o]],[0,0,m])};
   for(let i=1;i<n;i++)D(u0+(u1-u0)*i/n,v0+.12,1.36);
   /* 柱子旁的圓環 */
   for(const c of[u0+.2,u1-.2])for(let i=0;i<10;i++){const p=(j,r)=>[c+r*Math.cos(j*.6283),1.17+r*Math.sin(j*.6283)],q=[p(i,.15),p(i+1,.15),p(i+1,.185),p(i,.185)];for(const[o,m]of[[.09,1],[.16,-1]])F.quad('dark',q.map(([u,v])=>[u,v,o]),[0,0,m])}},
  fence=(Z,path,step=3.7,first=true)=>{let c=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],L=len(a,b),n=Math.max(1,Math.round(L/step));
   for(let j=0;j<n;j++){const p=mix(a,b,j/n),q=mix(a,b,(j+1)/n),F=face(Z.k,p,q),D=face(Z.d,p,q);F.box('brickO',0,F.L,-.2,.52,0,.24,true);F.box('umber',0,F.L,.52,.6,-.03,.27,true);rail(Z.d,D,.3,F.L-.3);if(j||i>1||first)pier(Z,p,1.8,c++%2===0)}}
   pier(Z,path.at(-1),1.8,true)};
 fence(w,WEST);fence(e,ARC);fence(e,EAST,3.7,false);

 /* ── 學校側門（萊爾富對面的機車出口）：黑色直條門框、柵欄機、綠色鋪面 ── */
 {const a=WEST.at(-1),b=ARC[0],F=face(w.k,a,b),D=face(w.d,a,b),L=F.L,sl=(u0,u1,h)=>{for(let u=u0;u<u1;u+=.2)D.box('char',u,u+.09,-.1,h,.02,.2,true)};
  /* 兩側水泥矮牆和欄杆；u 由南往北 */
  for(const[p,q]of[[.3,2.7],[L-3,L-.3]]){F.box('conc',p,q,-.2,.62,0,.3,true);rail(w.d,D,p,q)}
  sl(2.7,3.3,2.45);sl(L-3.7,L-3,2.45);D.box('char',2.7,L-3,2.4,2.62,.02,.24,true);D.box('rosered',L*.42,L*.42+.9,2.45,2.95,-.04,.02,true);for(const u of[3.1,L-3.3])D.box('red',u,u+.18,1.55,1.8,-.14,0);
  F.quad('green',[[2.7,.02,-2.2],[L-3,.02,-2.2],[L-3,.02,4.5],[2.7,.02,4.5]],[0,1,0]);
  /* 柵欄機和黑橘斜紋的矮牆 */
  F.box('ac',4.1,4.55,0,1.15,.5,.95,true);F.box('ochre',4.1,4.55,.75,1.15,.48,.97,true);D.box('white',4.5,L-3.3,.86,.95,.68,.75,true);
  for(let i=0;i<12;i++)F.rect(i%2?'orange':'char',3.4+i*.35,3.75+i*.35,.05,.65,4.4);F.box('conc',3.4,7.6,-.1,.7,4.42,4.7,true);
  for(const v of[.95,1.35])D.box('red',L-.24,L+.24,v,v+.36,-.31,-.29);}

 /* ── 圍牆內的波浪棚頂和白色格架 ── */
 {const x0=27,x1=68,z=x=>-31.1+(x-27)*.028,p=1.15,at=x=>2.35+.3*Math.sin((x-x0)*p*2);
  for(let x=x0;x<x1;x+=.45){const y=x+.45,A=[x,at(x)],B=[y,at(y)],q=(h,c)=>[[A[0],A[1]+h,z(x)+c],[B[0],B[1]+h,z(y)+c]],R=[...q(0,0),...q(0,2.9).reverse()];w.k.p.face('tin',R,[0,1,0]);w.k.p.face('tin',R.map(v=>[v[0],v[1]-.03,v[2]]),[0,-1,0]);w.d.p.face('white',[...q(-.1,-.02),...q(.04,-.02).reverse()],[0,0,-1])}
  for(const[a,b]of bays(x0,x1,2.05)){const F=face(w.d,[a,z(a)+.25],[b,z(b)+.25]);F.box('white',0,.08,-.1,2.3,0,.08,true);F.box('white',0,F.L,1.1,1.16,0,.05,true);F.box('white',0,F.L,2,2.06,0,.05,true);for(const s of[0,1])F.quad('white',[[s?0:F.L,1.12,.02],[s?.07:F.L-.07,1.12,.02],[s?F.L:0,2.04,.02],[s?F.L-.07:.07,2.04,.02]],[0,0,1])}}

 /* ── 校門：對開鐵柵、紅磚警衛亭、停車場出口的綠色棚架 ── */
 {const leaf=(a,b,h=1.75)=>{const F=face(w.d,a,b),L=F.L;for(const v of[.12,h*.5,h-.06])F.box('steel',0,L,v,v+.05,0,.05,true);const n=Math.round(L/.2);for(let i=0;i<=n;i++){const u=(L-.04)*i/n;for(const[o,m]of[[0,1],[.05,-1]])F.quad('steel',[[u,.1,o],[u+.04,.1,o],[u+.04,h,o],[u,h,o]],[0,0,m])}
   for(let i=0;i<14;i++){const p=(j,r)=>[L/2+r*Math.cos(j*.4488),h*.52+r*Math.sin(j*.4488)],q=[p(i,.42),p(i+1,.42),p(i+1,.48),p(i,.48)];for(const[o,m]of[[-.01,1],[.06,-1]])F.quad('steel',q.map(([u,v])=>[u,v,o]),[0,0,m])}};
  const P=[[16.6,-20.6],[13.2,-20.8]];for(const p of P)pier(w,p,2.05,true,.36);leaf([20.6,-21.2],[22.4,-18.6]);leaf([13.6,-20.8],[16.2,-20.6]);for(const p of P){const F=face(w.d,[p[0]-.3,p[1]-.37],[p[0]+.3,p[1]-.37]);F.box('white',.12,.5,.75,1.45,-.03,0)}
  /* 警衛亭 */
  const c=[[6.6,-24.6],[11.4,-24.2],[11.1,-20.8],[6.3,-21.2]];for(const F of w.k.faces(c)){F.row('brickO',0,F.L,-.1,2.5,[[.5,F.L-.5]],.95,2.1,{d:.12,cols:3,g:'g_grey',fr:'pale'})}
  const o=inset(c,-.55),r=inset(c,1.5);w.k.ring('tin',o,o,2.5,2.68,[1,0]);w.k.flat('shade',o,2.5,-1);w.k.ring('tin',o,r,2.68,3.7,[1,1]);w.k.flat('tin',r,3.7);
  /* 棚架：斜頂、鋼柱；下面是車道、柵欄機和收費機 */
  const Q=[[5.8,-31.2],[5.2,-25.4],[-13.4,-28.6],[-12.2,-35.4]],h=[3.5,4.1,4.1,3.5],top=Q.map((q,i)=>[q[0],h[i],q[1]]);w.k.p.face('tin',top,[0,1,0]);w.k.p.face('green',top.map(v=>[v[0],v[1]-.12,v[2]]),[0,-1,0]);
  for(let i=0;i<4;i++){const a=top[i],b=top[(i+1)%4],n=[(a[2]-b[2]),0,(b[0]-a[0])],m=(a[0]+b[0])/2+3.6,l=(a[2]+b[2])/2+30,s=n[0]*m+n[2]*l>0?1:-1;w.k.p.face('tin',[a,b,[b[0],b[1]-.35,b[2]],[a[0],a[1]-.35,a[2]]],n.map(v=>v*s))}
  for(const t of[.04,.36,.68,.97])for(const[a,b,y]of[[Q[0],Q[3],3.4],[Q[1],Q[2],4]]){const[x,z]=mix(a,b,t);w.k.p.box('steel',x-.09,-.1,z-.09,x+.09,y,z+.09)}
  w.k.flat('road',[[6.4,-32.6],[5.4,-24.8],[-14,-28],[-13,-36.6]],-.04);
  for(const[x,z]of[[3.2,-29.4],[2.6,-27]]){w.k.p.box('ochre',x-.25,-.1,z-.2,x+.25,1.05,z+.2);w.d.p.box('white',x-.05,.88,z-3,x+.03,.97,z-.2)}w.k.p.box('green',-1,-.1,-27.6,.6,2.1,-26.6);w.d.p.box('wheat',-.8,.9,-27.66,.4,1.9,-27.6);
  /* 路邊的矮擋土牆，掛著白底布條（內容不照抄） */
  const B=[[1.4,-34],[-8,-37.4],[-18,-44],[-24,-52]];for(let i=1;i<B.length;i++){const F=face(w.k,B[i],B[i-1]);F.box('conc',0,F.L,-.3,.85,0,.35,true);for(const[u,v]of bays(.4,F.L-.4,4.5))F.box('white',u+.2,v-.2,.15,.75,-.04,0)}
  /* 舍我樓東端前面的兩間回收小屋 */
  for(const[p,y]of[[[[-31.4,-33.6],[-28.6,-31.4],[-32.4,-27.2],[-35.2,-29.4]],2.7],[[[-28.4,-37],[-25.8,-35],[-29.4,-31.2],[-32,-33.2]],2.4]]){const F=w.k.faces(p);for(const f of F)f.rect('panel',0,f.L,-.2,y,0);w.k.flat('taupe',p,y);F[0].rect('ac',.3,F[0].L-.3,0,y-.5,-.03);for(let v=.2;v<y-.6;v+=.22)F[0].rect('steel',.3,F[0].L-.3,v,v+.03,-.05);F[0].box('sea',.2,F[0].L-.2,y-.45,y-.08,-.08,0)}}

 /* ── 人行道：操場前是灰方磚，校門到側門是綠色鋪面加紅線；YouBike 站前是柏油 ── */
 {const road=site.roads[1];sidewalk(e.k,EAST,road);sidewalk(w.k,WEST.slice(4),road,{slab:'green',red:()=>true,flat:-.08});
  w.k.flat('green',[[20.2,-21.5],[20.5,-25.2],[21.8,-29.2],[25,-32],[30,-33],[30,-34.4],[24.4,-33.4],[20.4,-30],[18.9,-25.6],[18.7,-21.5]],-.06);
  e.k.flat('road',[[70,-32.8],[70.1,-30.2],...ARC,[98.9,-28],[88,-29.8]],-.07);
  for(let i=0;i<9;i++){const[x,z]=mix([80,-18.6],[93.4,-21.4],i/8),b=z+(i<5?-.9:0);e.d.p.box('ac',x-.08,-.07,b-.08,x+.08,.75,b+.08)}}

 /* ── 牆內的大王椰子 ── */
 const palm=(Z,x,z,h,s)=>{Z.k.p.cylinder('ash',x,z,.27,-.3,h,9);Z.k.p.cylinder('palm',x,z,.19,h,h+1.5,8);
  for(let i=0;i<13;i++){const a=i*2.4+s,l=3.1+(i%3)*.3,dr=.55+i%4*.26,P=t=>[x+Math.cos(a)*l*t,h+1.4+l*(.6*t-dr*t*t),z+Math.sin(a)*l*t];
   for(let j=0;j<5;j++){const p=P(j/5),q=P((j+1)/5),wd=.62*Math.sin(Math.PI*(.15+.8*(j+.5)/5));for(const m of[-1,1]){const o=v=>[v[0]-Math.sin(a)*m*wd,v[1]-wd*.45,v[2]+Math.cos(a)*m*wd],f=[p,q,o(q),o(p)];Z.k.p.face('palm',f,[0,1,0]);Z.k.p.face('palm',f,[0,-1,0])}}}};
 [104,112.5,121,130,139,148,157,166].forEach((x,i)=>palm(e,x,-23.8+(x-97.5)*.147+1.7,11.4+i%3*.9,i));palm(w,26.4,-28.6,10.6,3);palm(w,33.5,-30.4,11.4,5);

 /* ── 操場：跑道白線、藍色禁區、籃球架；西邊是藍色網球場和綠圍網 ── */
 {const[cx,cz]=site.track,t=-.158,W=(x,z)=>[cx+x*Math.cos(t)+z*Math.sin(t),cz-x*Math.sin(t)+z*Math.cos(t)],oval=(r,a,n=14)=>{const o=[];for(let i=0;i<=n;i++){const s=-Math.PI/2+Math.PI*i/n;o.push(W(a+r*Math.cos(s),r*Math.sin(s)))}for(let i=0;i<=n;i++){const s=Math.PI/2+Math.PI*i/n;o.push(W(-a+r*Math.cos(s),r*Math.sin(s)))}return o},
   up=(c,p,y)=>e.d.p.face(c,p.map(q=>[q[0],y,q[1]]),[0,1,0]),box=(x0,z0,x1,z1)=>[W(x0,z0),W(x1,z0),W(x1,z1),W(x0,z1)],line=(x0,z0,x1,z1,y=-.06)=>{const L=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/L*.04,nz=(x1-x0)/L*.04;up('white',[W(x0+nx,z0+nz),W(x1+nx,z1+nz),W(x1-nx,z1-nz),W(x0-nx,z0-nz)],y)},rect=(a,b,c,d)=>{line(a,b,c,b);line(c,b,c,d);line(c,d,a,d);line(a,d,a,b)};
  for(const r of[17.4,18.8,20.2]){const A=oval(r,21.5),B=oval(r+.07,21.5);for(let i=0;i<A.length;i++){const j=(i+1)%A.length;up('white',[A[i],A[j],B[j],B[i]],-.36)}}
  for(const x of[-15.3,0,15.3])rect(x-7,-12.4,x+7,12.4);
  for(const x of[-15.3,0,15.3])for(const s of[-1,1]){up('blueS',box(x-2.4,s*12.4,x+2.4,s*6.8),-.075);line(x-2.4,s*6.8,x+2.4,s*6.8);
   const[px,pz]=W(x,s*13.2),[bx,bz]=W(x,s*11.9),dx=(bx-px),dz=(bz-pz),l=Math.hypot(dx,dz);e.k.p.cylinder('blueS',px,pz,.13,-.1,3.1,8);e.d.p.box('steel',Math.min(px,bx)-.05,3,Math.min(pz,bz)-.05,Math.max(px,bx)+.05,3.12,Math.max(pz,bz)+.05);
   const ux=-dz/l,uz=dx/l,q=(r,a,b)=>[[bx-ux*r,a,bz-uz*r],[bx+ux*r,a,bz+uz*r],[bx+ux*r,b,bz+uz*r],[bx-ux*r,b,bz-uz*r]];for(const m of[1,-1])e.k.p.face('rosered',q(.92,2.75,3.85),[dx*m,0,dz*m]);for(const m of[1,-1])e.k.p.face('white',q(.84,2.83,3.77).map(v=>[v[0]+dx/l*.03*m,v[1],v[2]+dz/l*.03*m]),[dx*m,0,dz*m])}
  /* 網球場圍網：綠柱、橫桿，北面中段掛綠帆布 */
  const c=inset(site.court,-1);e.k.faces(c).forEach((F,i)=>{const D=e.d.faces(c)[i],L=F.L;for(const[u]of[...bays(0,L,3),[L-.07]])D.box('mesh',u,u+.07,-.3,2.9,0,.07,true);for(const v of[0,.95,1.9,2.84])D.box('mesh',0,L,v,v+.05,0,.05,true);if(i===0)for(const n of[1,-1])F.quad('mesh',[[L*.05,.1,.03],[L*.62,.1,.03],[L*.62,2.7,.03],[L*.05,2.7,.03]],[0,0,n])});
  const o=site.court,k=(a,b)=>mix(mix(o[0],o[1],a),mix(o[3],o[2],a),b);for(const[p,q]of[[[.2,.17],[.8,.17]],[[.2,.83],[.8,.83]],[[.2,.17],[.2,.83]],[[.8,.17],[.8,.83]],[[.2,.36],[.8,.36]],[[.2,.64],[.8,.64]],[[.5,.36],[.5,.64]]]){const a=k(...p),b=k(...q),L=len(a,b),nx=-(b[1]-a[1])/L*.04,nz=(b[0]-a[0])/L*.04;up('white',[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],-.32)}}

 const fine=[];for(const{x,z,k,d}of zones){const near=[],far=[];for(const[kit,L]of[[k,near],[d,far]])for(const g of[false,true]){if(!Object.keys(kit.p.m).some(n=>n.startsWith('g_')===g))continue;const m=kit.mesh(g,g?M.glass:M.wall);m.userData={};m.castShadow=kit===k;L.push(m)}
  fine.push([x,z,near],[x,z,far,260])}
 return{fine,presets:{side:{eye:[82.5,3.2,-32],look:[72.8,2.5,-25],fov:52},north:{eye:[4.5,3.6,-40],look:[17.5,4.2,-20],fov:62},hall:{eye:[40,3.4,-40],look:[46.6,11.5,-20],fov:74}}}}
