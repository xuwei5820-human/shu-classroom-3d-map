import * as THREE from 'three';
import {Kit,bays,inset} from '../scene/massing.js';
import {plantTrees,plantBushes} from '../scene/site.js';

/* 傳播學院大門：試院路上的兩道鐵門、字牌牆和水池、行人小門、兩側圍牆。
   圍牆走線和南側大門位置取自 OpenStreetMap；樣式依 2025 年 4 月街景目測，尺寸由畫面比例換算。
   警衛亭位置、綠島形狀和門內步道是推估。 */
const G=.85; /* 人行道的高度，比路面高約 10 公分 */
/* 由北往南：傳播大廈北側的車輛門（V0 到 LOW 起點）、矮牆、北側鐵門、磚牆、行人小門、字牌牆、南側鐵門、南側磚牆 */
const V0=[179.4,-9.82],LOW=[[184.96,-7.86],[187.4,-7],[192.2,-3.1],[200,4.7],[209.7,14.4],[210.5,15.3]],
 N0=[210.5,15.3],N1=[215.9,21.3],P0=[216.93,24.16],S0=[217.3,25.2],S1=[216.3,30.7],D1=[219.2,36],E1=[222.4,40.3],E2=[221.9,41.1];
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

/* 圍牆到馬路之間的人行道和路緣。red 決定哪一段路緣是紅色，flat 是鋪面高度 */
export function sidewalk(k,path,{points:road,width},{slab='slab',red=()=>false,flat=0}={}){
 const near=(x,z)=>{let b=[1e9];for(let i=1;i<road.length;i++){const p=road[i-1],q=road[i],l=(q[0]-p[0])**2+(q[1]-p[1])**2,t=Math.max(0,Math.min(1,((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l)),c=mix(p,q,t),e=Math.hypot(x-c[0],z-c[1]);if(e<b[0])b=[e,c]}return b},
  line=path.flatMap((p,i,A)=>{if(!i)return[p];const n=Math.ceil(len(A[i-1],p)/2.5);return Array.from({length:n},(_,j)=>mix(A[i-1],p,(j+1)/n))}),
  edge=line.map(p=>{const[e,c]=near(...p);return mix(c,p,(width/2-.05)/e)}),up=(p,q,y)=>k.p.face(p,q.map(a=>[a[0],y,a[1]]),[0,1,0]);
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],c=edge[i],e=edge[i-1],col=red(c)?'roofred':'ash',o=[c[0]-b[0],0,c[1]-b[1]],m=mix(e,a,.16/len(e,a)),n=mix(c,b,.16/len(c,b));
  up(slab,[a,b,n,m],flat);up(col,[m,n,c,e],flat+.01);k.p.face(col,[[e[0],-.2,e[1]],[c[0],-.2,c[1]],[c[0],flat+.01,c[1]],[e[0],flat+.01,e[1]]],o)}}
/* 柱頂的燈籠燈 */
export const lanternOn=(d,[x,z],v)=>{const q=r=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]];d.ring('char',q(.05),q(.05),v,v+.1,[1,0]);d.ring('wheat',q(.085),q(.11),v+.1,v+.34,[1,0]);d.ring('char',q(.15),q(.03),v+.34,v+.46,[1,1]);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const r=.1;d.p.box('char',x+a*r-.012,v+.1,z+b*r-.012,x+a*r+.012,v+.34,z+b*r+.012)}};

export function buildCommGate(site,{sc},{halls:M}){
 const root=new THREE.Group(),k=new Kit({h:3,n:1},root),d=new Kit({h:3,n:1},root);root.position.y=G;sc.add(root);
 /* 從馬路看過去的牆面：u 由南往北 */
 const face=(kit,n,s)=>kit.faces([n,s])[0];

 /* ── 鐵門：直桿、上下橫桿和捲草花飾，兩面都看得到 ── */
 const T=.018,both=(F,p,q,w=0)=>{F.quad(p,q.map(([u,v])=>[u,v,w-T]),[0,0,1]);F.quad(p,q.map(([u,v])=>[u,v,w+T]),[0,0,-1])},
  bar=(F,u0,u1,v0,v1)=>both(F,'bronze',[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]),
  curl=(F,u,v,r0,r1,a0,a1,n)=>{const P=(i,o)=>{const t=i/n,a=a0+(a1-a0)*t,r=r0+(r1-r0)*t+o;return[u+r*Math.cos(a),v+r*Math.sin(a)]};for(let i=0;i<n;i++)both(F,'bronze',[P(i,-.013),P(i+1,-.013),P(i+1,.013),P(i,.013)])},
  grille=(F,u0,u1,h=1.9)=>{const n=Math.max(2,Math.round((u1-u0)/.14)),c=(u0+u1)/2,v=.95,R=Math.min(.3,(u1-u0)*.3);
   for(const q of[.08,.3,h-.05])bar(F,u0,u1,q,q+.045);for(let i=1;i<n;i++){const u=u0+(u1-u0)*i/n;bar(F,u-.01,u+.01,.08,h)}
   curl(F,c,v,R,R,0,Math.PI*2,16);curl(F,c,v,R*.42,R*.42,0,Math.PI*2,8);
   if(u1-u0>1.3)for(const s of[-1,1])for(const t of[-1,1])curl(F,c+s*R*1.55,v+t*R*.62,R*.5,R*.12,s>0?Math.PI:0,(s>0?Math.PI:0)+s*t*Math.PI*2.6,14)},
  post=(F,u,h=2)=>F.box('bronze',u-.05,u+.05,0,h,-.05,.05,true);
 /* 北側鐵門：四扇，關著 */
 {const F=face(d,N0,N1),B=face(k,N0,N1),L=F.L;for(let i=0;i<=4;i++)post(B,.08+(L-.16)*i/4);for(let i=0;i<4;i++)grille(F,.08+(L-.16)*i/4,.08+(L-.16)*(i+1)/4)}
 /* 傳播大廈北側的車輛門：兩扇，關著（2025 年 4 月街景） */
 {const F=face(d,V0,LOW[0]),B=face(k,V0,LOW[0]),L=F.L;for(const u of[.35,L/2,L-.35])post(B,u,1.8);grille(F,.35,L/2,1.75);grille(F,L/2,L-.35,1.75);B.quad('slab',[[0,.01,-2.6],[L,.01,-2.6],[L,.01,0],[0,.01,0]],[0,1,0])}
 /* 行人小門：單扇，頂部微彎 */
 {const F=face(d,P0,S0),B=face(k,P0,S0),L=F.L;post(B,.05,1.75);post(B,L-.05,1.75);grille(F,.05,L-.05,1.7);curl(F,L/2,1.05,.88,.88,Math.PI*.31,Math.PI*.69,8)}
 /* 南側鐵門：最南邊固定一小段；南扇往內開，北側兩扇關著 */
 {const F=face(d,S1,D1),B=face(k,S1,D1),L=F.L;for(const u of[.08,.62,.75,2.45,4.2,L-.08])post(B,u);grille(F,.08,.62);grille(F,2.45,4.2);grille(F,4.2,L-.08);
  const a=F.at(.75,0,0),b=F.at(1.45,0,1.6);grille(face(d,[b[0],b[2]],[a[0],a[2]]),0,1.72);B.box('ac',.4,.66,1.05,1.32,-.16,-.05)}

 /* ── 磚牆：石材牆腳和壓頂，上方一條紅色鏤空花磚 ── */
 const brickWall=(n,s,h)=>{const F=face(k,n,s),D=face(d,n,s),L=F.L,t=.28,a=h-.53,b=h-.38,c=h-.15;
  F.box('granite',0,L,-.1,.32,-.04,t+.04,true);F.box('brickO',0,L,.32,a,0,t,true);F.box('granite',0,L,a,b,-.03,t+.03,true);F.box('granite',-.02,L+.02,c,h,-.07,t+.07,true);F.box('red',0,L,b,c,.06,t-.06,true);
  for(const[u,e]of bays(0,L,1.6)){F.box('granite',u,u+.16,b,c,0,t,true);const m=Math.round((e-u-.16)/.15);for(let i=0;i<m;i++){const x=u+.2+(e-u-.24)*i/m;D.rect('char',x,x+.08,b+.05,b+.1,.055);D.rect('char',x+.06,x+.14,b+.13,b+.18,.055)}}return[F,D]};
 {const[F,D]=brickWall(D1,E1,2.23);brickWall(E1,E2,2.23);F.box('granite',-.22,.23,-.1,2.32,-.1,.38,true);
  /* 公告牌 */
  for(const[u,w,v0,v1,p]of[[1.7,.38,1.1,1.6,'white'],[2.15,.72,.75,1.62,'pale'],[2.95,.78,1.25,1.62,'white'],[3.82,.76,1.2,1.62,'white'],[4.05,.4,.92,1.16,'sky'],[4.66,.6,1.05,1.6,'white']]){D.box(p,u,u+w,v0,v1,-.03,0);if(p!=='sky')D.rect(u===2.15||u<2||u>4.5?'red':'slate',u+w*.32,u+w*.68,v1-w*.5,v1-w*.14,-.034)}}
 /* 燈籠燈 */
 const lantern=(p,v)=>lanternOn(d,p,v),
  pier=([x,z],h,r=.24)=>{const q=e=>[[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]];k.ring('granite',q(r+.03),q(r+.03),-.1,.25,[1,0]);k.ring('brickO',q(r),q(r),.25,h-.14,[1,0]);k.ring('granite',q(r+.05),q(r+.05),h-.14,h,[1,0]);k.flat('granite',q(r+.05),h);lantern([x,z],h)};
 pier(LOW[0],1.85);brickWall(N1,mix(P0,N1,.08),2);pier(mix(P0,N1,.08),2.05);pier(N1,2.05);
 /* 北側矮牆，每 5.5 公尺一根磚柱 */
 {let run=0,next=1.5;const R=[...LOW].reverse();pier([210.35,15.13],1.4,.16);
  for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],L=len(a,b),F=face(k,b,a);F.box('brickO',0,L,-.1,.55,0,.26,true);F.box('granite',-.03,L+.03,.55,.68,-.05,.31,true);while(next<run+L){pier(mix(a,b,(next-run)/L),1.75);next+=5.5}run+=L}}

 /* ── 字牌牆和水池 ── */
 {const F=face(k,S0,S1),D=face(d,S0,S1),L=F.L,t=.4,a=1.18,b=4.78,h=2.6;
  F.box('granite',0,L,-.1,.28,-.04,t,true);for(const[u,e]of[[.12,a],[b,L-.12]])F.box('brickO',u,e,.28,2.36,.03,t,true);for(const u of[0,L-.12])F.box('granite',u,u+.12,.28,2.36,0,t,true);
  F.box('granite',a,b,.28,2.36,-.03,t,true);F.box('granite',-.06,L+.06,2.36,h,-.09,t+.06,true);F.box('ash',a+.15,b-.15,1.84,2.33,-.06,0);
  k.sign(F,'世新大學新聞傳播學院',{u:L/2+.1,v:2.12,w:-.075,s:.27,gap:.3,color:'#a88238'});
  D.box('ac',.4,.76,1.15,1.62,-.12,.03);D.rect('white',.46,.7,1.78,2.08,.02);
  /* 出水的石槽，中間略低 */
  for(const[u0,v0,u1,v1]of[[1,1.62,3,1.46],[3,1.46,5,1.62]]){const q=(w,n)=>F.quad('granite',[[u0,v0,w],[u1,v1,w],[u1,v1+.15,w],[u0,v0+.15,w]],n);q(-.42,[0,0,1]);F.quad('ash',[[u0,v0+.15,-.42],[u1,v1+.15,-.42],[u1,v1+.15,0],[u0,v0+.15,0]],[0,1,0]);F.quad('granite',[[u0,v0,-.42],[u1,v1,-.42],[u1,v1,0],[u0,v0,0]],[0,-1,0]);for(const[u,v,n]of[[u0,v0,-1],[u1,v1,1]])F.quad('granite',[[u,v,-.42],[u,v,0],[u,v+.15,0],[u,v+.15,-.42]],[n,0,0])}
  /* 半圓分層水池：[半徑, 頂高, 水面, 顏色] */
  const c=3,arc=(r,v)=>Array.from({length:19},(_,i)=>{const s=Math.PI*i/18;return[c+r*Math.cos(s),v,-.03-r*Math.sin(s)]});
  for(const[r,v,m,p]of[[1.5,.55,.4,'granite'],[.95,.9,.84,'char'],[.42,1.24,1.18,'char']]){const o=arc(r,0),q=arc(r-.18,0);
   for(let i=1;i<o.length;i++){const s=Math.PI*(i-.5)/18,n=[Math.cos(s),0,Math.sin(s)],A=o[i-1],B=o[i],C=q[i-1],E=q[i],at=(P,y)=>[P[0],y,P[2]];
    F.quad(p,[at(A,-.1),at(B,-.1),at(B,v),at(A,v)],n);F.quad(p,[at(A,v),at(B,v),at(E,v),at(C,v)],[0,1,0]);F.quad(p,[at(C,m),at(E,m),at(E,v),at(C,v)],n.map(x=>-x));F.quad('steelb',[[c,m,-.03],at(C,m),at(E,m)],[0,1,0])}}}

 /* ── 人行道、路緣、門內鋪面 ── */
 sidewalk(k,[...LOW,N1,P0,S0,S1,D1,E1,E2],site.roads[1],{red:c=>c[1]>8&&c[1]<33});
 {const inner=[[200,48.6],[197.7,37.4],[201.3,14.7],[196.3,13.8],[196,7.5],[192.2,-3.1]],P=[...LOW.slice(2),N1,P0,S0,S1,D1,E1,E2,...inner.slice(0,-1)];k.flat('ash',P,-.02);
  /* 往操場那側的緩坡 */
  k.p.face('ash',[[200,-.02,48.6],[197.7,-.02,37.4],[193.5,-.57,38.2],[195.8,-.57,50.4]],[0,1,0]);
  /* 北側鐵門內的深灰斜條紋 */
  const F=face(d,N0,N1);for(let u=.2;u<F.L-.2;u+=.8)F.quad('slate',[[u,.02,.35],[u+.34,.02,.35],[u+1.24,.02,2.6],[u+.9,.02,2.6]],[0,1,0])}

 /* ── 綠島、警衛亭、地圖牌、門廊階梯 ── */
 const isles=[[[205,20.6],[208,19.4],[210.8,19.9],[212.8,21.8],[213.4,24.2],[204.9,22.9]],[[204.6,26],[213,27.1],[212.9,30.6],[211,33.2],[206.6,33.4],[203.6,30.8]]];
 for(const p of isles){const q=inset(p,.22);k.ring('granite',p,p,-.1,.36,[1,0]);k.ring('granite',p,q,.36,.36,[0,1]);k.flat('hedge',q,.33)}
 {const p=[[214.1,27.9],[215.6,27.9],[215.6,29.4],[214.1,29.4]],e=inset(p,-.35),r=inset(p,.45);for(const w of k.faces(p)){w.rect('pale',0,w.L,-.1,.95,0);w.win(.1,w.L-.1,.95,2,{d:.04,cols:2,g:'g_grey'});w.rect('pale',0,w.L,2,2.2,0);w.rect('pale',0,.1,.95,2,0);w.rect('pale',w.L-.1,w.L,.95,2,0)}
  k.ring('tin',e,e,2.2,2.3,[1,0]);k.flat('shade',e,2.2,-1);k.ring('tin',e,r,2.3,2.85,[1,1]);k.flat('tin',r,2.85)}
 {const F=face(k,[213.1,31.6],[212.8,32.8]),L=F.L;for(const u of[0,L-.07])F.box('sea',u,u+.07,0,2.25,-.04,.04,true);F.box('sea',0,L,.55,2.25,-.03,.03,true);F.rect('navy',.1,L*.42,.65,2.15,-.035);F.rect('wheat',L*.46,L-.1,.65,2.15,-.035);F.rect('sea',L*.6,L*.72,.8,1.7,-.04)}
 {const F=face(k,[201.2894,14.6651],[197.6923,37.3545]),c=F.L/2;for(let i=0;i<5;i++)F.box('ash',c-2.9,c+2.9,i*.15-.1,(i+1)*.15,-3.1+i*.32,0)}

 /* ── 電線桿：下段黃黑斜紋 ── */
 for(const[x,z]of[[219.75,35.75],[218.35,23.6],[207.75,10.7]]){k.p.cylinder('conc',x,z,.15,-.1,9.2,10);k.p.box('dark',x-.9,8.5,z-.05,x+.9,8.6,z+.05);
  for(let j=0;j<14;j++)for(let i=0;i<12;i++){const a=i/12*2*Math.PI,b=(i+1)/12*2*Math.PI,r=.175,v=.15+j*.17;d.p.face((i+j)%6<3?'ochre':'char',[[x+r*Math.sin(a),v,z+r*Math.cos(a)],[x+r*Math.sin(b),v,z+r*Math.cos(b)],[x+r*Math.sin(b),v+.17,z+r*Math.cos(b)],[x+r*Math.sin(a),v+.17,z+r*Math.cos(a)]],[Math.sin((a+b)/2),0,Math.cos((a+b)/2)])}}

 const out=[];for(const[kit,far]of[[k,0],[d,1]])for(const g of far?[false]:[false,true]){const e=kit.mesh(g,g?M.glass:M.wall);e.userData={};if(far){e.castShadow=false;out.push(e)}}
 for(const s of k.signs)s.userData={};

 /* ── 植栽 ── */
 let seed=47;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,L=[],tone=()=>rnd()<.5?'#5d7340':'#6b7d48';
 {const R=[...LOW].reverse();for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],l=len(a,b),n=Math.round(l/.9),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;for(let j=0;j<n;j++){const p=mix(a,b,(j+.5)/n);L.push([p[0]-Math.abs(nx)*.55,.95,p[1]+Math.abs(nz)*.55,.72,tone()])}}}
 for(const p of isles){const q=inset(p,.75);q.forEach((a,i)=>{const b=q[(i+1)%q.length],n=Math.max(1,Math.round(len(a,b)/1.1));for(let j=0;j<n;j++){const c=mix(a,b,j/n);L.push([c[0],.45,c[1],.48+rnd()*.12,tone()])}})}
 {const F=face(d,S0,S1),H=face(d,D1,E1);for(const[u,w]of[[1.25,-.55],[4.75,-.55]]){const[x,,z]=F.at(u,0,w);L.push([x,.55,z,.42,'#6b7d48'])}for(let u=.6;u<5.4;u+=.8)for(const v of[1.9,2.9]){const[x,,z]=H.at(u,0,1.2+rnd()*.5);L.push([x,v,z,.85+rnd()*.25,'#46583a'])}}
 out.push(plantBushes(root,L,rnd));
 out.push(...plantTrees(root,[[218.2,0,39.2,2.3],[219.8,0,41,2],[215.6,0,42.2,2.2],[208.4,.3,21.6,1.7],[205.4,.3,31.2,1.5],[209.4,.3,32.2,1.2],[206.6,0,13.4,2.4],[203.4,0,10.4,2.6],[200,0,7.4,2.3],[196.4,0,3.6,2.6],[191.6,0,-.6,2.4],[186.4,0,-4.4,2.6]],rnd,()=>true));
 return{fine:out,presets:{comm:{eye:[232.4,3.6,38.6],look:[216.6,3,29.6],fov:50}}}}
