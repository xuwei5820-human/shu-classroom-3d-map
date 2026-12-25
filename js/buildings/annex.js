/* 行政大樓東端的紅磚附屬樓、電梯塔、學務處公布欄和圖書館入口。由 adfront.js 呼叫；圖書館電梯塔和通識大樓英文字由 halls.js 呼叫。
   照 2017 年 11 月校內街景（使用者的照片 3 和另外三個站位）重建。其中三個站位用通識大樓的窗格互相對準再量，
   塔、門廊、公布欄的平面位置誤差約 0.5 公尺，圖書館塔約 1 公尺。
   高度是折衷：實際附屬樓頂比廣場高約 11 公尺，模型的高台只有 P，樓層照比例壓縮；門廊和塔寬維持原尺寸。
   附屬樓實際往左多約 3 公尺，被下層店面（u<30）擋住，三排窗因此靠攏一點。
   階梯、走道的位置對照 OpenStreetMap 的步道，級數和扶手是推估；走道後段照片沒拍到，也是推估。
   座標：u 由行政大樓南角往東北，w 往室內為正。T 是公布欄上面那層平台，和通識大樓的平台同高。 */
import * as THREE from 'three';
import {inset} from '../scene/massing.js';
import {lettering} from '../scene/textures.js';
import {plantBushes} from '../scene/site.js';

/* 玻璃的明暗照位置取亂數（massing.js 的 mesh），少數會變成拉窗簾的淺色。電梯塔沒有窗簾，挪幾公釐避開 */
const clear=(F,u,v,w)=>{const x=([a,b,c])=>{const h=Math.sin(a*12.9898+b*37.719+c*78.233)*43758.5453;return h-Math.floor(h)};while(x(F.at(u,v,w))>.86)v+=.004;return v};

const G0=.25,T=3.4,AD=[[-180.2602,5.2573],[-213.4642,28.7768],[-230,0]],GS=[[-143.1824,-22.9661],[-176.6631,-4.1505],[-150,-30]];

/* 橘色金屬板的電梯塔：柱、橫樑、內凹的玻璃，頂上深色一圈和外挑的四坡小屋頂。
   panes=[[窗下緣,窗上緣,玻璃]…]，side 是側面另外的窗，m 是角柱寬；d 有給就在上面畫板縫 */
function shaft(k,d,A,v0,top,panes,{side=panes,m=.42,g='g_deep',out=.36,hip=.62,thick=.17,faces=[0,1,2,3]}={}){
 const F=k.faces(A),D=d&&d.faces(A);
 for(const i of faces){const f=F[i],P=i===2?panes:side,L=f.L;let v=v0;
  for(const[A,c,G=g]of P){const a=clear(f,m,A,.13);f.rect('axO',0,L,v,a,0);f.row('axO',0,L,a,c,[[m,L-m]],a,c,{cols:1,rows:1,d:.13,t:.06,g:G,fr:'axJ',rev:'axJ'});v=c}f.rect('axO',0,L,v,top,0);
  if(D){const l=(u0,u1,a,c)=>D[i].rect('axJ',u0,u1,a,c,-.016);let b=v0;
   for(const[a,c]of[...P,[top,top]]){for(const u of[m,L-m])l(u-.012,u+.012,b,a);if(a-b>.5){l(0,L,b+.06,b+.085);l(0,L,a-.085,a-.06);l(m,L-m,(a+b)/2-.012,(a+b)/2+.012)}if(c>a)for(const[p,q]of[[0,m],[L-m,L]])l(p,q,(a+c)/2-.012,(a+c)/2+.012);b=c}}}
 if(!hip)return;
 /* 屋頂下深色的一圈，再來是平的簷底、厚邊和四面斜坡 */
 const n=inset(A,.1),q=inset(A,-out),h=top+.26,e=h+thick,cx=q.reduce((s,p)=>s+p[0]/4,0),cz=q.reduce((s,p)=>s+p[1]/4,0);
 k.ring('jet',n,n,top,h,[1,0]);k.flat('axO',A,top);k.flat('axS',q,h,-1);k.ring('axR',q,q,h,e,[1,0]);
 q.forEach((a,i)=>{const b=q[(i+1)%4];k.p.face('axR',[[a[0],e,a[1]],[b[0],e,b[1]],[cx,e+hip,cz]],[(a[0]+b[0])/2-cx,2,(a[1]+b[1])/2-cz])})}

/* 斜的長條：上、下、前、後四面。p、q=[u,v]，w0 是外側 */
const slope=(F,c,p,q,h,w0,w1)=>{const V=(a,y,w)=>[a[0],a[1]+y,w];F.quad(c,[V(p,0,w0),V(q,0,w0),V(q,h,w0),V(p,h,w0)],[0,0,1]);F.quad(c,[V(p,0,w1),V(q,0,w1),V(q,h,w1),V(p,h,w1)],[0,0,-1]);
 F.quad(c,[V(p,h,w0),V(q,h,w0),V(q,h,w1),V(p,h,w1)],[0,1,0]);F.quad(c,[V(p,0,w0),V(q,0,w0),V(q,0,w1),V(p,0,w1)],[0,-1,0])};

/* 圖書館入口的電梯塔，金字直書「圖書館」。門開在公布欄上面那層平台 */
export function libraryLift(k){
 const S=k.faces(AD)[0],A=S.plan(46.2,48.9,10.7,13.5),c=[[4.1+T,8.6],[9.2,10.3],[11.05,12.8],[13.25,15],[15.45,17.2],[17.75,18.85],[19.3,20]];
 shaft(k,k,A,T,20.4,c,{m:.4,g:'g_teal',out:.3,hip:.75});
 k.sign(k.faces(A)[2],'圖書館',{u:1.35,v:14.13,w:-.05,s:1.5,gap:2.2,down:true,color:'#c39a48'});
 const F=k.faces(A)[2];F.rect('axJ',.62,2.02,T,T+2.2,-.034);F.rect('steel',.72,1.31,T+.03,T+2.1,-.052);F.rect('steel',1.33,1.92,T+.03,T+2.1,-.052);F.rect('axB',.12,.52,T+1,T+1.65,-.03)}

/* 幾行字畫成一塊，只多一次繪製。rows=[[字,左邊縮排]…]，s 是行高、W 是總寬、wide 是字的橫向倍率 */
export function words(k,F,rows,{u,v,w=-.06,W,s,wide=1,color}){
 const n=rows.length,m=s/110,cw=Math.ceil(W/m),e=new THREE.Mesh(new THREE.PlaneGeometry(cw*m,n*s),new THREE.MeshStandardMaterial({alphaTest:.4,roughness:.6,map:lettering(cw,n*110,color,g=>{g.font='900 112px "Arial Black","Noto Sans TC",sans-serif';g.textAlign='left';g.scale(wide,1);rows.forEach(([t,x],i)=>g.fillText(t,x/m/wide,110*(i+.54)))})}));
 e.position.set(...F.at(u+cw*m/2,v,w));e.rotation.y=Math.atan2(F.nx,F.nz);e.userData={b:k.b,y1:v+n*s/2};k.root.add(e);k.signs.push(e)}

export function annex(k,poly,{S,P}){
 const H=P+1.5,[cx,,cz]=S.at(41,0,-6),d=k.detail(cx,cz,160),D=d.faces(poly)[2],G=k.faces(GS)[0],E=d.faces(GS)[0],xz=(F,u,w)=>{const p=F.at(u,0,w);return[p[0],p[2]]},pad=(F,c,a,y,up=1)=>k.flat(c,a.map(p=>xz(F,...p)),y,up);

 /* ── 三層樓高的紅磚附屬樓。頂上是行政大樓前廣場的延伸 ── */
 const A=[[30,0],[39.75,0],[39.75,-7],[30,-7]].map(p=>xz(S,...p)),[,NE,F]=k.faces(A),X=u=>u-30,U=[31.2,33.25,35.3],R=[.68,2.98,5.22],w0=1.36,h0=1.36;
 NE.rect('axK',0,.5,0,P,0);NE.rect('axK',6.6,7,0,P,0);NE.rect('axK',.5,6.6,0,T,0);NE.rect('axK',.5,6.6,5.55,P,0);NE.row('axK',.5,6.6,T,5.55,[[.6,3.4],[3.6,6.5]],T+.12,5.45,{d:.12,cols:3,g:'g_brown',fr:'dark',rev:'dark',t:.07});
 {let v=0;R.forEach((a,j)=>{F.rect('axK',0,F.L,v,a,0);const L=U.map(u=>[X(u),X(u)+w0]);if(j===2){F.rect('axK',0,.14,a,a+h0,0);F.rect('axK',.14,.86,a,a+.42,0);F.rect('axK',.14,.86,a+.86,a+h0,0);F.win(.14,.86,clear(F,.14,a+.42,.14),a+.86,{d:.14,g:'g_deep',rev:'axK',t:.05})}
   let p=j===2?.86:0;for(const[s,e]of L){F.rect('axK',p,s,a,a+h0,0);p=e;
    /* 左右拉的鋁窗：上面一條固定窗，百葉貼著玻璃，淺灰窗台 */
    F.win(s,e,a,a+h0-.36,{d:.17,cols:2,g:'g_grey',fr:'frame',t:.055});for(const[x,m]of[[s,1],[e,-1]])F.quad('axK',[[x,a,0],[x,a,.17],[x,a+h0,.17],[x,a+h0,0]],[m,0,0]);F.rect('axB',s,e,a+h0-.36,a+h0,.13);F.quad('axK',[[s,a+h0,0],[e,a+h0,0],[e,a+h0,.17],[s,a+h0,.17]],[0,-1,0]);F.box('frame',s,e,a+h0-.39,a+h0-.34,.08,.13);
    const o=(s*7+j*3)%1;F.rect('axB',s+.06,s+w0/2-.03,a+(o>.5?.36:.07),a+h0-.4,.15);if(j!==1||o<.6)F.rect('axB',s+w0/2+.03,e-.06,a+(o<.3?.45:.07),a+h0-.4,.15);
    F.box('ash',s,e,a-.05,a,-.03,.17)}F.rect('axK',p,F.L,a,a+h0,0);v=a+h0});F.rect('axK',0,F.L,v,H,0)}
 k.flat('tileP',A,P);
 /* 女兒牆；東側往走廊的地方留開口 */
 F.quad('axK',[[0,P,.25],[F.L,P,.25],[F.L,H,.25],[0,H,.25]],[0,0,-1]);F.quad('axK',[[0,P,0],[0,P,.25],[0,H,.25],[0,H,0]],[-1,0,0]);F.box('ash',0,F.L+.03,H,H+.07,-.04,.29);NE.box('axK',.25,2.5,P,H,0,.25,true);NE.box('ash',.2,2.5,H,H+.07,-.04,.29,true);
 /* 黑色店面和磚牆之間補滿，廣場的欄杆接過來 */
 S.quad('char',[[30,0,-8.7],[30,0,-7],[30,P+.4,-7],[30,P+.4,-8.7]],[1,0,0]);for(const v of[.3,.6,.9])S.box('steel',29.92,30,P+.37+v,P+.42+v,-8.6,-7);
 /* 牆腳的黑色盆栽 */
 const bush=[];for(const[u,r,c]of[[30.7,.3,'#4c6a36'],[32.1,.4,'#5d7b3c'],[33.1,.17,'#55703a'],[34.75,.27,'#4a6638'],[36.2,.38,'#4f6d38']]){const[x,z]=xz(S,u,-7.5),q=n=>Array.from({length:6},(_,i)=>[x+n*Math.sin(i*1.0472),z+n*Math.cos(i*1.0472)]);d.p.prism('jet',q(.24),G0,G0+.42);d.p.box('umber',x-.03,G0+.42,z-.03,x+.03,G0+.6+r,z+.03);bush.push([x,G0+.3+r*.6,z,r,c]);if(u===34.75)bush.push([x,G0+1.1,z,.3,c])}

 /* ── 橘色電梯塔：正面四段玻璃在門廊上面，側面五段 ── */
 const Q=S.plan(36.9,39.5,-10,-6.7),up=[[3.15,4.65,'g_dark'],[5.5,7.05],[7.95,9.8,'g_teal'],[10.5,12.3,'g_teal']];
 shaft(k,d,Q,0,13.05,up,{side:[[.8,2.5,'g_dark'],...up]});
 /* 塔後面通到廣場的玻璃小間 */
 shaft(k,null,S.plan(37.1,39.4,-6.7,-5),P,P+2.45,[[P+.15,P+2.15]],{m:.14,hip:0,g:'g_grey',faces:[0,1,3]});k.flat('axR',S.plan(37,39.5,-6.7,-4.9),P+2.47);k.ring('axR',...Array(2).fill(S.plan(37,39.5,-6.7,-4.9)),P+2.3,P+2.47,[1,0]);
 /* 門廊：橘色方框，側牆上半是深色玻璃；裡面是電梯門和小海報 */
 {const a=37.15,b=39.85,f=-11.65,t=2.68;S.box('axO',a,b,t,t+.16,f,-10);
  for(const[p,q]of[[a,a+.1],[b-.1,b]]){S.box('axO',p,q,0,1.2,f,-10,true);S.box('axO',p,q,1.2,t,f,f+.12,true);S.box('axO',p,q,1.2,t,-10.14,-10,true);const m=(p+q)/2;for(const s of[-1,1])S.quad('axG',[[m,1.2,f+.12],[m,1.2,-10.14],[m,t,-10.14],[m,t,f+.12]],[s,0,0])}
  S.rect('axJ',37.86,39,0,2.36,-10.036);S.rect('umber',37.94,38.42,0,2.28,-10.054);S.rect('umber',38.44,38.92,0,2.28,-10.054);
  D.box('jet',37.3,37.8,1.28,2.12,-10.05,-10);D.rect('skyL',37.34,37.76,1.33,2.07,-10.07);D.rect('blueS',37.44,37.6,1.45,1.9,-10.09);D.rect('steel',39.15,39.27,1.05,1.45,-10.036);
  for(const v of[.62,1.18])D.rect('axJ',37.25,37.86,v,v+.02,-10.018);S.rect('umber',37.25,39.5,2.4,2.68,-10.036)}

 /* ── 公布欄紅磚牆。橫幅、名稱和海報只放色塊 ── */
 const f=-5.8,N=47.85,J=T+.75;
 S.box('axK',39.5,N,0,J,f,f+.25,true);S.box('ash',39.5,N+.03,J,J+.07,f-.04,f+.29,true);S.box('axK',N-.25,N,0,J,f+.25,-3.85,true);S.box('ash',N-.29,N+.03,J,J+.07,f+.29,-3.8,true);
 S.box('axN',40.6,46.95,3.02,3.95,f-.05,f);S.rect('ash',41.7,45.6,2.72,2.8,f-.02);S.box('jet',47.12,47.5,2.72,3.95,f-.06,f);
 S.box('jet',40.35,47.65,2.36,2.5,f-.3,f);S.box('jet',40.35,47.65,.86,.96,f-.12,f);
 for(const u of[40.35,42.72,45.12,47.53])S.box('jet',u,u+.12,0,2.36,f-.12,f);for(const u of[40.47,42.84,45.24])S.rect('panelW',u,u+2.28,.96,2.36,f-.03);
 {let i=0;const c=['blueS','axN','skyL','ash','ochreL','skyL','postR','sage','red','ash'];for(const[u,w,v,h]of[[40.62,.5,1.35,.82],[41.18,.52,1.4,.8],[42,.5,1.5,.62],[43,.55,1.25,.95],[43.72,.34,1.6,.6],[44.3,.6,1.25,1],[45.95,.52,1.05,.85],[46.55,.55,1.08,.88],[46.2,.3,2.02,.2],[43.1,.3,1.6,.3]])D.rect(c[i++],u,u+w,v,v+h,f-.05);
  for(let j=0;j<6;j++)D.quad(['postR','axR','ochreL','green','postR','ochreL'][j],[[40.82+j*.5,3.38,f-.067],[41.2+j*.5,3.38,f-.067],[41.2+j*.5,3.84,f-.067],[40.82+j*.5,3.84,f-.067]],[0,0,1]);for(const[u,c]of[[44.1,'umber'],[44.6,'ochreL'],[45.05,'orange'],[45.5,'pale']])D.rect(c,u,u+.3,3.3,3.62,f-.067);D.rect('postR',46.35,46.8,3.12,3.85,f-.067);for(let j=0;j<3;j++)D.rect('rose',45.95+j*.08,46.3+j*.08,3.66-j*.16,3.76-j*.16,f-.085)}
 /* 牆頂的白色細欄杆 */
 S.box('white',39.55,N,J+.27,J+.33,f+.1,f+.16,true);S.box('white',N-.15,N-.09,J+.27,J+.33,f+.16,-3.85,true);for(let u=40.3;u<N;u+=1.85)D.box('white',u,u+.05,J+.07,J+.27,f+.1,f+.16,true);

 /* ── 平台：公布欄上面，往後通到圖書館電梯 ── */
 pad(S,'paveG',[[39.6,f+.2],[N,f+.2],[47.85,-2.3],[48.66,5.64],[49.06,5.6],[49.5,10.7],[41,10.7],[40.69,0],[39.75,0]],T);
 /* 兩支深綠色陽傘和圓桌 */
 for(const[u,w]of[[43.7,-2.3],[46,-1.9]]){const[x,z]=xz(S,u,w),V=i=>[x+1.35*Math.sin(i*.7854),T+2.02,z+1.35*Math.cos(i*.7854)];for(let i=0;i<8;i++){const a=V(i),b=V(i+1),n=[(a[0]+b[0])/2-x,2,(a[2]+b[2])/2-z];d.p.face('axU',[a,b,[x,T+2.55,z]],n);d.p.face('axU',[a,b,[x,T+2.5,z]],[-n[0]*.1,-1,-n[2]*.1])}
  d.p.cylinder('dark',x,z,.035,T,T+2.6,5);d.p.disc('axU',x,z,.5,T+.74,8);d.p.cylinder('axU',x,z,.5,T+.7,T+.74,8);for(let i=0;i<3;i++){const a=i*2.1+.4,X=x+.95*Math.sin(a),Z=z+.95*Math.cos(a);d.p.box('sage',X-.2,T+.4,Z-.2,X+.2,T+.45,Z+.2);d.p.box('dark',X-.03,T,Z-.03,X+.03,T+.4,Z+.03);const e=.2*Math.sign(Math.cos(a));d.p.box('sage',X-.2,T+.45,Z+e-.02,X+.2,T+.85,Z+e+.02)}}
 /* 五球燈：平台一支，走廊轉角一支 */
 for(const[F,u,w,T]of[[G,.9,-5.4,3.4],[S,41.95,-.15,P]]){const[x,z]=xz(F,u,w);d.p.cylinder('dark',x,z,.06,T,T+2.5,6);d.p.box('dark',x-.45,T+2.4,z-.025,x+.45,T+2.45,z+.025);d.p.box('dark',x-.025,T+2.4,z-.45,x+.025,T+2.45,z+.45);
  const M=6,B=[-1.571,-.5,.5,1.571];for(const[p,q,t]of[[0,0,.35],[.45,0,0],[-.45,0,0],[0,.45,0],[0,-.45,0]])for(let i=0;i<M;i++)for(let j=0;j<3;j++){const n=(a,b)=>[Math.cos(B[b])*Math.sin(a*1.0472),Math.sin(B[b]),Math.cos(B[b])*Math.cos(a*1.0472)],L=[n(i,j),n(i+1,j),n(i+1,j+1),n(i,j+1)],K=j===0?L.slice(1):j===2?L.slice(0,3):L;d.p.face('globe',K.map(e=>[x+p+.24*e[0],T+2.62+t+.24*e[1],z+q+.24*e[2]]),L[0].map((_,s)=>L.reduce((m,e)=>m+e[s],0)))}}

 /* ── 走廊：從行政大樓廣場沿東北側通到圖書館 ── */
 {const a=[[39.75,-4.5],[42.3,-4.5],[42.3,6.2],[40.88,6.2],[40.69,0],[39.75,0]];pad(S,'tileP',a,P);pad(S,'shade',a,P-.3,-1);S.rect('ash',39.75,42.3,P-.3,P,-4.5)}
 const C=S.plan(40,42.3,-4.5,6.2),[,cr]=k.faces(C); /* cr 的 u=0 在前端 */
 cr.box('axK',0,4.5,P-.85,H-.4,0,.2,true);cr.box('ash',0,4.5,H-.4,H-.33,-.03,.23,true);cr.box('tileW',4.5,8.85,P-.45,H-.4,0,.2,true);cr.box('tileW',10.4,10.7,P-.45,H-.4,0,.2,true);cr.box('white',4.5,8.85,H-.17,H-.11,.07,.13,true);
 for(const v of[.35,.7,1.05])S.box('white',39.8,42.3,P+v-.03,P+v+.03,-4.42,-4.36,true);S.box('white',41,41.06,P,P+1.05,-4.42,-4.36,true);for(const w of[-4.4,-.4])S.box('white',42.05,42.25,T,P-.3,w,w+.2,true);
 /* 米色雨棚從磚牆往外斜，下面是店面玻璃 */
 {const a=.15,b=6.7,p=[5.8,0],q=[5.1,-1.7];for(const[o,n]of[[0,1],[-.03,-1]])NE.quad('axC',[[a,p[0]+o,p[1]],[b,p[0]+o,p[1]],[b,q[0]+o,q[1]],[a,q[0]+o,q[1]]],[0,n,0]);NE.box('axC',a,b,q[0]-.2,q[0],q[1],q[1]+.03,true);
  for(let i=0;i<=5;i++){const u=a+(b-.05-a)*i/5;NE.quad('axJ',[[u,p[0]-.05,p[1]],[u+.05,p[0]-.05,p[1]],[u+.05,q[0]-.05,q[1]],[u,q[0]-.05,q[1]]],[0,-1,0])}for(const u of[a,b])for(const m of[1,-1])NE.quad('axC',[[u,p[0],0],[u,q[0],q[1]],[u,q[0]-.2,q[1]],[u,p[0]-.35,0]],[m,0,0])}
 /* 平台上到走廊的樓梯，外側是白色小磚的斜欄板，下面封起來 */
 {const n=15,a=42.3,b=46.6,r=(P-T)/n,s=(b-a)/n;for(let i=0;i<n;i++){const u=a+i*s,v=P-i*r;S.quad('ash',[[u,v-r,4.55],[u,v-r,6.1],[u,v,6.1],[u,v,4.55]],[1,0,0]);if(i<n-1)S.quad('pale',[[u,v-r,4.55],[u+s,v-r,4.55],[u+s,v-r,6.1],[u,v-r,6.1]],[0,1,0])}
  S.quad('tileW',[[a,T,4.35],[b,T,4.35],[b,T+.95,4.35],[a,P+.95,4.35]],[0,0,1]);S.quad('tileW',[[a,P-.3,4.55],[b,T,4.55],[b,T+.95,4.55],[a,P+.95,4.55]],[0,0,-1]);S.quad('ash',[[a,P+.95,4.32],[b,T+.95,4.32],[b,T+.95,4.58],[a,P+.95,4.58]],[0,1,0]);S.box('tileW',b,b+.3,T,T+1,4.33,4.6,true);
  slope(S,'white',[a,P+1.15],[b,T+1.15],.05,4.42,4.47);D.rect('panelW',44.1,45.2,T+.45,T+1.3,4.33);D.rect('skyL',44.25,44.6,T+.6,T+1.15,4.31);D.rect('axB',42.6,43.8,T+.1,T+1.9,4.33)}
 /* 走廊面向廣場的白色小磚欄板，下面是圖書館電梯的門廳 */
 S.box('tileW',42.5,49.12,P-.45,P+1.05,6.2,6.42,true);S.box('ash',42.5,49.12,P+1.05,P+1.1,6.17,6.45,true);S.box('white',42.5,49.1,P+1.25,P+1.31,6.28,6.34,true);for(let u=43;u<49;u+=1.95)D.box('white',u,u+.05,P+1.1,P+1.25,6.28,6.34,true);
 S.rect('tileW',42.3,46.55,T,P-.45,6.22);S.box('tileW',46.55,46.95,T,P-.45,6.2,6.6,true);S.quad('pale',[[46.6,T,6.6],[46.6,T,10.7],[46.6,P-.35,10.7],[46.6,P-.35,6.6]],[1,0,0]);S.rect('pale',46.6,49.5,T,P-.35,10.73);
 pad(S,'tileP',[[40.88,6.2],[49.1,6.2],[49.95,16.4],[41.2,16.4]],P);pad(S,'shade',[[42.3,6.4],[49.1,6.4],[49.5,10.7],[42.3,10.7]],P-.35,-1);
 /* 走廊後段和往下的樓梯是推估，讓往圖書館的路接得起來 */
 {const a=41.35,b=43.9,n=26,r=(P-G0)/n,e=16.4;S.box('tileW',b,49.95,0,P+1.05,e-.2,e,true);
  for(let i=0;i<n;i++){const w=e+i*.3,v=P-i*r;S.quad('ash',[[a,v-r,w],[b,v-r,w],[b,v,w],[a,v,w]],[0,0,-1]);S.quad('pale',[[a,v-r,w],[b,v-r,w],[b,v-r,w+.3],[a,v-r,w+.3]],[0,1,0])}
  for(const[u,m]of[[a,-1],[b,1]])for(const o of[1,-1])S.quad('tileW',[[u+m*(o>0?.18:0),0,e],[u+m*(o>0?.18:0),0,e+n*.3],[u+m*(o>0?.18:0),G0+1,e+n*.3],[u+m*(o>0?.18:0),P+1,e]],[m*o,0,0]);
  for(const[u,m]of[[a,-1],[b,1]])S.quad('ash',[[u,P+1,e],[u,G0+1,e+n*.3],[u+m*.18,G0+1,e+n*.3],[u+m*.18,P+1,e]],[0,1,0])}
 /* 黑色玻璃連通道：行政大樓東北面到圖書館電梯塔 */
 {const a=41.2,b=46.25,f=11.9,g=13.9,v=P+2.2,t=P+6.3;for(const[w,s]of[[f,1],[g,-1]]){const q=(c,u0,u1,y0,y1,o)=>S.quad(c,[[u0,y0,w-o*s],[u1,y0,w-o*s],[u1,y1,w-o*s],[u0,y1,w-o*s]],[0,0,s]);q('g_dark',a,b,clear(S,s>0?a:b,v,w),t,0);for(let i=0;i<=4;i++){const u=a+(b-a-.1)*i/4;q('jet',u,u+.1,v,t,.04)}for(const y of[v,t-1.05])q('jet',a,b,y,y+.12,.055)}
  S.quad('dark',[[a,v,f],[b,v,f],[b,v,g],[a,v,g]],[0,-1,0]);S.box('jet',a,b,t,t+.16,f-.5,g+.5,true);S.box('mint',a,b,t+.02,t+.12,f-.53,f-.5);for(const u of[a+.05,b-.2])for(const w of[f,g-.12])S.box('jet',u,u+.12,P,v,w,w+.12,true)}

 /* ── 平台右端往下的樓梯，沿著通識大樓平台的紅磚牆。外側是紅磚擋土牆，白色扶手跟著折 ── */
 {const r=.182,m=T-6*r,V=[[-.35,T],[1.33,m],[2.23,m],[4.75,m-9*r]],i0=-9.5,o0=-9.72,i1=-7.98,h=.62,step=(u,s,v,r,n)=>{for(let i=0;i<n;i++){const a=u+i*s,y=v-i*r;G.quad('ash',[[a,y-r,i0],[a,y-r,i1],[a,y,i1],[a,y,i0]],[1,0,0]);if(i<n-1)G.quad('pale',[[a,y-r,i0],[a+s,y-r,i0],[a+s,y-r,i1],[a,y-r,i1]],[0,1,0])}};
  step(-.35,.28,T,r,6);G.quad('pale',[[1.05,m,i0],[2.23,m,i0],[2.23,m,i1],[1.05,m,i1]],[0,1,0]);step(2.23,.28,m,r,9);
  for(let i=1;i<4;i++){const[a,p]=V[i-1],[b,q]=V[i];G.quad('terrace',[[a,0,o0],[b,0,o0],[b,q+h,o0],[a,p+h,o0]],[0,0,1]);G.quad('terrace',[[a,p-.4,i0],[b,q-.4,i0],[b,q+h,i0],[a,p+h,i0]],[0,0,-1]);G.quad('ash',[[a,p+h+.02,o0-.03],[b,q+h+.02,o0-.03],[b,q+h+.02,i0+.03],[a,p+h+.02,i0+.03]],[0,1,0]);
   slope(G,'white',[a,p+h+.24],[b,q+h+.24],.06,-9.64,-9.58);E.box('white',b-.05,b,q+h,q+h+.24,-9.64,-9.58,true)}
  G.quad('terrace',[[4.75,0,o0],[4.75,0,i0],[4.75,m-9*r+h,i0],[4.75,m-9*r+h,o0]],[1,0,0]);
  /* 樓梯下的淺灰格子門 */
  G.box('slate',-.22,.72,0,2.28,o0-.05,o0);G.rect('steel',-.14,.64,G0,2.2,o0-.07);for(let i=1;i<6;i++)E.rect('ash',-.14,.64,G0+i*.33,G0+.03+i*.33,o0-.085);for(const u of[.1,.37])E.rect('ash',u,u+.03,G0,2.2,o0-.087)}
 /* 弧形矮花台和灌木 */
 {const a=[[.95,-9.74],[4.7,-9.74],[4.72,-10.1],[4.5,-10.55],[4,-10.85],[3.2,-11],[2.2,-10.95],[.95,-10.6]].map(p=>xz(G,...p)),c=inset(a,.2);k.ring('terrace',a,a,0,.8,[1,0]);k.ring('ash',a,c,.8,.8,[0,1]);k.flat('hedge',c,.76);
  for(let i=0;i<6;i++){const u=1.35+i*.58,[x,z]=xz(G,u,-10.25-.12*(i%2));bush.push([x,.75,z,.4+.1*(i%3),i%2?'#566f3c':'#48633a'])}for(const[u,v,r]of[[1.05,1.25,.5],[1.2,1.95,.42]]){const[x,z]=xz(G,u,-9.95);bush.push([x,v,z,r,'#4a6638'])}}

 /* ── 廣場紅磚鋪面上兩道弧形排水帶：第一道是深灰溝蓋鑲淺灰邊，第二道是整條淺灰 ── */
 for(const[p,L]of[[[[41.5,-6.1],[41.7,-8.6],[42.1,-11],[42.8,-13.4],[43.9,-15.8],[45.6,-18.4],[48,-21],[51.2,-23.4]],[['ash',-.34,.34,.27],['slate',-.22,.22,.288]]],[[[46.3,-6.1],[46.9,-8.4],[47.9,-10.7],[49.4,-13],[51.6,-15.2],[54.6,-17.1],[58.4,-18.6]],[['ash',-.3,.3,.27]]]]){
  const o=(i,s)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[i][0]-(b[1]-a[1])/l*s,p[i][1]+(b[0]-a[0])/l*s]};
  for(const[c,s,t,y]of L)for(let i=1;i<p.length;i++)S.quad(c,[o(i-1,s),o(i,s),o(i,t),o(i-1,t)].map(q=>[q[0],y,q[1]]),[0,1,0])}

 let seed=23;d.signs.push(plantBushes(k.root,bush,()=>(seed=(seed*16807)%2147483647)/2147483647))}
