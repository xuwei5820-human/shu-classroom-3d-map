import * as THREE from 'three';
import {Batch,Wall,archHole} from '../scene/batch.js';
import {granite,crazy,dado,tunnelFloor,posters,signs,guideMap,stripes,brick,grid,lettering} from '../scene/textures.js';
import {std,createLeaves} from '../scene/materials.js';

/* 前校門與山洞。照網友環景（2018）、Google 街景（2017）和影片重建。
   比例由環景的視角反推：洞口淨寬、淨高都約 4.2 公尺；絕對尺寸是估計值。
   自己的座標：面對門面時 x 向右、z 朝外，山洞往 -z。 */
const R=2.1,SP=1.95,TOP=2.2; // 洞口半寬、起拱高、洞內牆高
export function buildGate([a,c],{sc}){
 const L=Math.hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,root=new THREE.Group(),b=new Batch(),inside=[];
 root.position.set(a[0],.93,a[1]);root.rotation.y=Math.atan2(-dx,-dz);sc.add(root);
 const D={side:THREE.DoubleSide},V={vertexColors:true,...D},SPOT=['#4d443d','#6a5f55','#b9ac9c','#a08f80','#c9bdae','#38322d'];
 const M={
  pink:std(0xffffff,{map:granite(['#ab9791','#a5918b','#b19d96','#a8948c'],['#8b7974','#c0aea7','#75655f','#b7a29b'],'#5c504b',{w:2.7,h:2.48,cols:3,rows:4}),roughness:.55,...D}),
  speck:std(0xffffff,{map:granite(['#887a6c','#8f8173','#827467'],SPOT,'#4b423b',{w:1.3,h:1.24,cols:2,rows:2}),roughness:.6,...D}),
  gran:std(0xffffff,{map:granite(['#8d7f70'],SPOT,null,{w:1,h:1,cols:1,rows:1}),roughness:.5,...D}),
  dark:std(0x45403c,D),white:std(0xb9b5ac,D),steel:std(0x8c9091,{metalness:.6,roughness:.4}),core:std(0x3d4c2d),ring:std(0x5f5349),
  brickIn:std(0xffffff,{...brick(['#ad7c64','#b5866d','#a2725b','#bd8f77'],'#8a7767',9,28),...V}),dado:std(0xffffff,{map:dado(),...V}),floor:std(0xffffff,{map:tunnelFloor(),...V}),vault:std(0xffffff,V),
  brick:std(0xffffff,{map:brick(['#a2664a','#aa6f52','#965c42','#b27a5c'],'#7c6757',9,28).map,...D}),tileW:std(0xffffff,{...grid(['#b9c0ba','#b0b8b2','#c1c7c1'],'#6f7773',10,1),...D}),
  lamp:std(0xfff3d8,{emissive:0xffe9c0,emissiveIntensity:.9}),crazy:std(0xffffff,{map:crazy()}),curb:std(0x8b8780),stripe:std(0xffffff,{map:stripes(),...D}),earth:std(0x3c4830,D)};
 M.bracket=M.gran;
 const q4=(k,p,n)=>b.face(k,p,n);

 /* 任意凸多邊形（xy 平面）往 z 擠出 */
 const ext=(k,p,z0,z1)=>{const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length;q4(k,p.map(q=>[q[0],q[1],z1]),[0,0,1]);
  p.forEach((q,i)=>{const r=p[(i+1)%p.length];q4(k,[[q[0],q[1],z0],[r[0],r[1],z0],[r[0],r[1],z1],[q[0],q[1],z1]],[(q[0]+r[0])/2-cx,(q[1]+r[1])/2-cy,0])})};
 /* 沿路徑掃出圓管線腳 */
 const tube=(k,path,r,seg=8)=>{const N=path.length,rings=path.map((p,i)=>{const s=path[Math.max(0,i-1)],e=path[Math.min(N-1,i+1)],l=Math.hypot(e[0]-s[0],e[1]-s[1])||1,nx=-(e[1]-s[1])/l,ny=(e[0]-s[0])/l;return Array.from({length:seg+1},(_,j)=>{const t=j/seg*2*Math.PI;return[p[0]+nx*r*Math.cos(t),p[1]+ny*r*Math.cos(t),p[2]+r*Math.sin(t),nx*Math.cos(t),ny*Math.cos(t),Math.sin(t)]})});
  for(let i=1;i<N;i++)for(let j=0;j<seg;j++){const[A,B,C,E]=[rings[i-1][j],rings[i][j],rings[i][j+1],rings[i-1][j+1]];q4(k,[A,B,C,E].map(v=>v.slice(0,3)),[A[3]+C[3],A[4]+C[4],A[5]+C[5]])}};

 /* ── 門面 ── */
 const w=new Wall(b,[],[-7,0],[1,0],[0,1]);
 w.panel('pink',7-3.25,7+3.25,0,7.7,[archHole(7-R-.05,7+R+.05,.01,SP,1.1,28)]);
 for(const s of[-1,1]){q4('pink',[[s*3.25,0,0],[s*6.75,0,0],[s*6.75,5.3,0],[s*3.25,5.3,0]],[0,0,1]);q4('pink',[[s*6.75,0,0],[s*6.75,0,-1.6],[s*6.75,5.3,-1.6],[s*6.75,5.3,0]],[s,0,0]);q4('pink',[[s*3.85,5.9,0],[s*3.85,5.9,-1.4],[s*3.85,7.7,-1.4],[s*3.85,7.7,0]],[s,0,0]);
  q4('pink',[[s*3.25,5.3,0],[s*3.85,5.3,0],[s*3.85,7.7,0],[s*3.25,7.7,0]],[0,0,1])}
 /* 拱圈：放射狀石塊、接縫、凸圓邊 */
 const RO=2.8,N=13,arc=(r,t)=>[r*Math.cos(t),SP+r*Math.sin(t)];
 for(let i=0;i<N;i++){const g=.0026,t=Math.PI*i/N+g,e=Math.PI*(i+1)/N-g,m=(t+e)/2;ext('gran',[arc(R,t),arc(RO,t),arc(RO+.012,m),arc(RO,e),arc(R,e),arc(R-.004,m)],-.6,.13)}
 for(const s of[-1,1])for(let i=0;i<3;i++){const y0=i*.65+.003,y1=(i+1)*.65-.003;ext('gran',[[s*R,y0],[s*RO,y0],[s*RO,y1],[s*R,y1]],-.6,.13)}
 for(let i=0;i<26;i++){const t=Math.PI*i/26,e=Math.PI*(i+1)/26;q4('dark',[[...arc(R,t),.05],[...arc(RO,t),.05],[...arc(RO,e),.05],[...arc(R,e),.05]],[0,0,1])}for(const s of[-1,1])q4('dark',[[s*R,0,.05],[s*RO,0,.05],[s*RO,SP,.05],[s*R,SP,.05]],[0,0,1]);
 tube('gran',[[R+.1,0,.15],[R+.1,SP*.5,.15],...Array.from({length:33},(_,i)=>[...arc(R+.1,Math.PI*i/32),.15]),[-R-.1,SP*.5,.15],[-R-.1,0,.15]],.1);
 /* 拱頂石和圓環 */
 ext('pink',[[-.27,3.98],[.27,3.98],[.43,5.02],[-.43,5.02]],0,.3);tube('ring',Array.from({length:25},(_,i)=>[.155*Math.cos(i/24*6.2832),4.62+.155*Math.sin(i/24*6.2832),.3]),.02,6);
 /* 水平線腳 */
 const strip=(x0,x1,y,h=.075,z=.06)=>b.box('gran',x0,y,0,x1,y+h,z);strip(-3.2,3.2,5.1);for(const s of[-1,1]){strip(...(s>0?[4.1,5.9]:[-5.9,-4.1]),4.2)}
 /* 往下外斜的壁柱 */
 const but=(x0,x1,y0,y1,zb,zt,sh=0)=>{const A=[x0+sh,y0,zb],B=[x1+sh,y0,zb],C=[x1,y1,zt],E=[x0,y1,zt];q4('speck',[A,B,C,E],[0,.1,1]);q4('speck',[[A[0],y0,0],A,E,[x0,y1,0]],[-1,0,0]);q4('speck',[[B[0],y0,0],B,C,[x1,y1,0]],[1,0,0])};
 but(3.17,4.1,0,5.3,.72,.2);but(-4.1,-3.17,0,5.3,.72,.2);but(5.85,6.6,0,5.3,.72,.2,.18);but(-6.6,-5.85,0,5.3,.72,.2,-.18);but(3,3.85,5.8,7.7,.2,.2);but(-3.85,-3,5.8,7.7,.2,.2);
 /* 出簷：底面外斜，上緣直立，附托塊 */
 const cor=(x0,x1,y,P,back,blocks)=>{const i=.36,f=y+.6,g=y+.82,t=y+.92,z=.12;
  q4('speck',[[x0+i,y,z],[x1-i,y,z],[x1,f,P],[x0,f,P]],[0,-1,1]);for(const[xa,xb,s]of[[x0+i,x0,-1],[x1-i,x1,1]]){q4('speck',[[xa,y,z],[xa,y,back],[xb,f,back],[xb,f,P]],[s,-1,0]);q4('speck',[[xb,f,P],[xb,f,back],[xb,g,back],[xb,g,P]],[s,0,0])}
  q4('speck',[[x0+i,y,z],[x1-i,y,z],[x1-i,y,back],[x0+i,y,back]],[0,-1,0]);q4('speck',[[x0,f,P],[x1,f,P],[x1,g,P],[x0,g,P]],[0,0,1]);b.box('gran',x0-.07,g,back,x1+.07,t,P+.08);
  for(const x of blocks)b.box('bracket',x-.13,y+.36,.55,x+.13,y+.76,P+.07)};
 cor(-3.95,3.95,7.62,.9,-1.6,[-3.4,-1.15,1.15,3.4]);cor(2.73,6.95,5.2,.95,-1.8,[3.5,6.1]);cor(-6.95,-2.73,5.2,.95,-1.8,[-6.1,-3.5]);

 /* ── 洞內 ── */
 const lamps=[];for(let z=-3.6;z>2-L;z-=6)lamps.push(z);
 const day=z=>.5*Math.exp(z/3.5)+.5*Math.exp(-(L+z)/3.5),zs=[...new Set([0,-.6,-1.2,-2,...lamps.flatMap(p=>[-.9,-.5,-.28,-.13,0,.13,.28,.5,.9].map(d=>+(p+d).toFixed(3))),...lamps.map(p=>p-3),2-L,1-L,-L].filter(z=>z<=0&&z>=-L))].sort((p,q)=>q-p);
 const glow=z=>Math.max(...lamps.map(p=>Math.exp(-(((z-p)/.27)**2))));
 const sheet=(us,pos,nor,uv,col)=>{const P=[],Q=[],U=[],C=[],I=[],n=us.length;for(const z of zs)for(const u of us){P.push(...pos(u,z));Q.push(...nor(u));U.push(...uv(u,z));C.push(...col(u,z))}
  for(let i=1;i<zs.length;i++)for(let j=1;j<n;j++){const A=(i-1)*n+j-1,B=A+1,E=i*n+j-1,F=E+1;I.push(A,E,B,B,E,F)}
  const g=new THREE.BufferGeometry();for(const[k,v,s]of[['position',P,3],['normal',Q,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,s));g.setIndex(I);return g};
 const put=(g,m,cast=false)=>{const e=new THREE.Mesh(g,m);e.castShadow=cast;root.add(e);inside.push(e);return e},rise=1.86,th=Array.from({length:19},(_,i)=>Math.PI*i/18);
 put(sheet(th,(t,z)=>[R*Math.cos(t),TOP+rise*Math.sin(t),z],t=>[-Math.cos(t),-Math.sin(t),0],(t,z)=>[t,z],(t,z)=>{const g=glow(z)*(.03+.97*Math.abs(Math.cos(t))**2.4),d=day(z),k=.2+d*.5;return[k+g*.85,k*.96+g*.47,k*.9+g*.05]}),M.vault);
 for(const s of[-1,1]){const col=(y,z)=>{const k=.46+.45*day(z)+.4*Math.exp((y-TOP)/.3);return[k,k*.97,k*.92]};
  put(sheet([.95,1.4,1.75,1.95,2.08,TOP],(y,z)=>[s*R,y,z],()=>[-s,0,0],(y,z)=>[z,y],col),M.brickIn);put(sheet([0,.95],(y,z)=>[s*R,y,z],()=>[-s,0,0],(y,z)=>[z,y],(y,z)=>{const k=.6+.4*day(z);return[k,k,k]}),M.dado);
  const x0=s>0?R-.05:-R,x1=s>0?R:-R+.05;b.box('dark',x0,.93,-L,x1,1,-1);b.box('dark',s>0?R-.2:-R,TOP,-L,s>0?R:-R+.2,TOP+.2,-1);b.box('lamp',s>0?R-.15:-R+.05,TOP-.035,1.5-L,s>0?R-.05:-R+.15,TOP,-3.4);
  b.box('white',x0,.0,-1,x1,TOP,-.6);
  lamps.forEach((z,i)=>{b.box('brick',s>0?R-.17:-R,0,z-.17,s>0?R:-R+.17,TOP,z+.17);b.box('dark',s>0?R-.24:-R+.06,TOP+.2,z-.08,s>0?R-.06:-R+.24,TOP+.34,z+.08);if(z-5>-L){b.box('steel',s>0?R-.1:-R,1.04,z-4.15,s>0?R:-R+.1,2.1,z-1.85)}})}
 put(sheet([0,.25,.5,.75,1],(u,z)=>[-R+2*R*u,.02,z],()=>[0,1,0],(u,z)=>[u,z/1.4],(u,z)=>{const k=.66+.34*day(z);return[k,k,k]}),M.floor);
 /* 左側的門 */
 b.box('dark',-R,.02,-2.75,-R+.06,2.05,-1.75);
 /* 一組貼圖小牌：燈箱、告示、導覽圖 */
 const quads=(list,m)=>{const P=[],U=[],Q=[];for(const{p,uv:[u0,v0,u1,v1],n}of list)for(const[i,u,v]of[[0,u0,v0],[1,u1,v0],[2,u1,v1],[0,u0,v0],[2,u1,v1],[3,u0,v1]]){P.push(...p[i]);U.push(u,v);Q.push(...n)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return put(g,m)};
 const pt=posters();quads(lamps.filter(z=>z-5>-L).flatMap((z,i)=>[-1,1].map(s=>{const x=s*(R-.105),k=(i*2+(s>0?1:0))%4,A=[x,1.1,z-3-s*-1.09],B=[x,1.1,z-3+s*-1.09];return{p:s>0?[[x,1.1,z-4.09],[x,1.1,z-1.91],[x,2.04,z-1.91],[x,2.04,z-4.09]].map((q,j,a)=>a[[1,0,3,2][j]]):[[x,1.1,z-1.91],[x,1.1,z-4.09],[x,2.04,z-4.09],[x,2.04,z-1.91]],uv:[k/4,0,(k+1)/4,1],n:[-s,0,0]}})),std(0xffffff,{map:pt,emissive:0xffffff,emissiveMap:pt,emissiveIntensity:.35,...D}));
 const sg=(x,y,w2,h,uv)=>({p:[[x,y,.145],[x+w2,y,.145],[x+w2,y+h,.145],[x,y+h,.145]],uv,n:[0,0,1]});
 quads([sg(2.3,1.95,.3,.3,[0,.52,.48,1]),sg(2.26,1.62,.42,.24,[0,0,.48,.48]),sg(2.26,1.32,.42,.24,[.52,0,1,.48]),sg(-2.6,1.95,.3,.3,[0,.52,.48,1]),sg(-2.66,1.55,.42,.32,[.52,.52,1,1])],std(0xffffff,{map:signs(),...D}));
 {const y0=1,y1=1.42,z0=1.95,z1=1.5;quads([{p:[[4.35,y0,z0],[6.05,y0,z0],[6.05,y1,z1],[4.35,y1,z1]],uv:[0,0,1,1],n:[0,.7,.7]}],std(0xffffff,{map:guideMap(),roughness:.5,...D}));q4('steel',[[4.27,y0-.05,z0+.03],[6.13,y0-.05,z0+.03],[6.13,y1+.03,z1-.06],[4.27,y1+.03,z1-.06]],[0,-1,-1]);for(const x of[4.45,5.85])b.box('steel',x,0,1.66,x+.1,1.18,1.78)}
 /* 跑馬燈 */
 b.box('dark',-.85,3.2,-2.5,.85,3.48,-2.36);
 const text=(tx,w2,h,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w2,h),std(0xffffff,{map:tx,alphaTest:.35,...o}));m.position.set(x,y,z);root.add(m);inside.push(m)};
 text(lettering(1024,160,'#ff3a22',g=>{g.font='700 104px "Microsoft JhengHei","Noto Sans TC",sans-serif';g.fillText('世新大學歡迎您',512,84)}),1.6,.25,0,3.34,-2.35,{emissive:0xff2a14,emissiveIntensity:.8});
 /* 門額金字：手寫體，下有英文草書 */
 text(lettering(1024,300,'#000',g=>{const zh='700 150px "DFKai-SB","BiauKai","Kaiti TC","KaiTi","Noto Serif TC",serif',en='italic 700 50px "Segoe Script","Lucida Handwriting","Brush Script MT",cursive',go=(o,f)=>{g.fillStyle=f;g.font=zh;['世','新','大','學'].forEach((ch,i)=>g.fillText(ch,512+(i-1.5)*272+o,100+o));g.font=en;['Shih','Hsin','University'].forEach((s,i)=>g.fillText(s,[215,430,760][i]+o,236+o))};go(5,'#4a3a22');go(0,'#d9b45a')}),4.1,1.2,0,6.62,.03,{roughness:.45});

 /* ── 門前 ── */
 b.face('crazy',[[-13,.01,-.6],[11,.01,-.6],[11,.01,.3],[-13,.01,18.6]],[0,1,0]);b.prism('curb',[[11,.3],[11,.62],[-13,18.92],[-13,18.6]],-.12,.07);
 /* 左側粉紅條紋擋土牆與樓梯 */
 {const T=(x0,z0,x1,z1,y0,y1)=>{q4('stripe',[[x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0]],[1,0,.6]);b.prism('curb',[[x0,z0],[x1,z1],[x1-.35,z1-.2],[x0-.35,z0-.2]],y1,y1+.12)};T(-7.3,.4,-12.2,8.6,0,2.5);T(-8.6,-.4,-13.6,7.8,2.4,4.1);b.face('earth',[[-7.6,2.55,.2],[-12.5,2.55,8.4],[-13.6,2.55,7.8],[-8.6,2.55,-.4]],[0,1,0]);
  for(let i=0;i<13;i++)b.box('curb',-8.6-i*.02,0,1.9+i*.32,-7.35-i*.19,.18*(i+1),2.22+i*.32)}
 /* 右側機車棚 */
 b.box('dark',8.9,2.7,-3.6,13.6,2.85,-.7);for(const x of[9.1,11.2,13.3])b.box('steel',x,0,-1,x+.1,2.7,-.9);

 /* ── 出口：白色小方磚拱圈、下半紅磚 ── */
 {const e=new Wall(b,[],[4.2,-L],[-1,0],[0,-1]);e.panel('tileW',0,8.4,TOP-.001,5.3,[{p:[[4.2-R,TOP],[4.2+R,TOP],...Array.from({length:25},(_,i)=>[4.2+(R+.02)*Math.cos(Math.PI*i/24),TOP+.001+(rise+.02)*Math.sin(Math.PI*i/24)])],d:.03,open:true}]);for(const s of[-1,1]){e.panel('brick',4.2+s*3.15-1.05,4.2+s*3.15+1.05,0,TOP)}}
 /* 洞頂覆土 */
 for(let i=0;i<14;i++){const t=Math.PI*i/14,e=Math.PI*(i+1)/14,p=(t2,z)=>[5.4*Math.cos(t2),5.5*Math.sin(t2)**.8,z];b.face('earth',[p(t,-1.5),p(e,-1.5),p(e,1.2-L),p(t,1.2-L)],[Math.cos(t),Math.sin(t)+.1,0])}

 /* ── 植栽：葉簇貼片 ── */
 {const P=[],Q=[],C=[],U=[],v=new THREE.Vector3(),eu=new THREE.Euler();let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,TONE=['#4a5e38','#54683f','#3f5231','#5f7247'].map(h=>new THREE.Color(h));
  const card=(x,y,z,nx,ny,nz,s,sh)=>{const t=TONE[Math.floor(rnd()*4)],k=sh*(.8+rnd()*.4);eu.set((rnd()-.5)*.9-ny*1.1,Math.atan2(nx,nz)+(rnd()-.5)*.9,rnd()*6.28);for(const[a2,c2]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.set(a2*s,c2*s,0).applyEuler(eu);P.push(x+v.x,y+v.y,z+v.z);Q.push(nx,ny,nz);C.push(t.r*k,t.g*k,t.b*k);U.push((a2+1)/2*.92,.08+(c2+1)/2*.92)}};
  /* 修剪成圓頂柱形的矮樹 */
  const topiary=(x,z,r,h)=>{const prof=t=>t<.72?r*(1.06-.16*t/.72):r*.9*Math.sqrt(Math.max(0,1-((t-.72)/.28)**2));
   for(let i=0;i<8;i++)for(let j=0;j<12;j++){const A=(q,t)=>[x+.9*prof(t)*Math.sin(q),.1+(h-.12)*t,z+.9*prof(t)*Math.cos(q)],q0=j/12*6.2832,q1=(j+1)/12*6.2832,t0=i/8,t1=(i+1)/8;b.face('core',[A(q0,t0),A(q1,t0),A(q1,t1),A(q0,t1)].filter((p,n2,a2)=>n2===0||p.some((c2,i2)=>Math.abs(c2-a2[n2-1][i2])>1e-6)),[Math.sin((q0+q1)/2),.2,Math.cos((q0+q1)/2)])}
   const n=Math.round(r*h*420);for(let i=0;i<n;i++){const t=(i+.5)/n,q=i*2.39996,p=prof(t),ny=t>.72?(t-.72)/.28:.05,l=Math.hypot(1,ny);card(x+p*Math.sin(q),.08+h*t,z+p*Math.cos(q),Math.sin(q)/l,ny/l,Math.cos(q)/l,.1+rnd()*.055,.95+.55*t)}};
  for(const[x,z,r,h]of[[3.6,1.12,.52,2.35],[5.05,.92,.5,2.3],[6.75,1.1,.72,2.3],[-3.75,1.08,.52,2.3],[-5,1.1,.55,2.35],[-6.35,1.25,.6,2.3]])topiary(x,z,r,h);
  topiary(-3.05,1.25,.26,.95);
  const crown=(x,y,z,rx,ry,n,s=.42)=>{for(let i=0;i<n;i++){const c2=1-2*(i+.5)/n,r=Math.sqrt(1-c2*c2),q=i*2.39996,k=.62+.42*rnd();card(x+rx*r*Math.cos(q)*k,y+ry*c2*k,z+rx*r*Math.sin(q)*k,r*Math.cos(q),c2*.8+.25,r*Math.sin(q),s*(.8+rnd()*.5),.55+.45*(c2+1)/2)}};
  /* 右側榕樹、門頂垂下的植物、後方山坡樹 */
  b.cylinder('curb',8.5,1,.16,0,3.4,10);crown(8.5,4.5,1,1.75,1.5,420,.34);
  crown(5.2,6.4,-.2,1.3,.35,70,.24);crown(-5,6.4,-.4,1.2,.3,50,.24);crown(3.6,6.7,-.3,.5,.55,40,.22);
  for(const[x,z,r]of[[-3.6,-5,2.6],[.2,-5.5,2.4],[3.4,-6.5,2.3],[-6.6,-3.6,2.5],[-1.8,-9.5,2.8],[2,-11,2.8],[-9,-2.5,2.4],[-11.5,.8,2.2]])crown(x,x<-6?5.4:7,z,r,r*.85,150,.62);
  /* 出口兩側和上方的藤蔓 */
  for(const s of[-1,1])for(let i=0;i<330;i++){const u=rnd(),y=rnd()*5.6,x=s*(3.35-Math.max(0,y-3)*.35+rnd()*3.4);if(Math.hypot(x,Math.max(0,y-TOP))<2.75)continue;card(x,y,-L-.08-rnd()*.25,0,.15,-1,.24+rnd()*.16,.5+.35*rnd())}
  for(let i=0;i<120;i++)card((rnd()-.5)*7,5+rnd()*.7,-L-.1-rnd()*.3,0,.3,-1,.28,.6+.3*rnd());
  for(const s of[-1,1])b.box('earth',s>0?4.2:-7,0,.3-L,s>0?7:-4.2,5.2,.05-L);
  const g=new THREE.BufferGeometry();for(const[k,a2,n2]of[['position',P,3],['normal',Q,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a2,n2));const e=new THREE.Mesh(g,createLeaves());e.castShadow=true;root.add(e)}
 /* 矮樹下的石塊收邊 */
 {const T=[];for(const s of[-1,1]){const p=[[2.92,.75],[2.98,1.5],[3.4,1.85],[8.2,2.3],[8.7,2],[8.7,.6]].map(q=>[s<0?-Math.min(q[0],7.3):q[0],q[1]]);for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),n=Math.max(1,Math.round(l/.2));for(let j=0;j<n;j++){const t=(j+.5)/n;T.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t,Math.atan2(-(p[i][1]-p[i-1][1]),p[i][0]-p[i-1][0])])}}
   b.face('earth',s>0?[[2.95,.12,0],[8.6,.12,0],[8.6,.12,2.2],[3.1,.12,1.7]]:[[-7.3,.12,0],[-2.95,.12,0],[-3.1,.12,1.7],[-7.3,.12,2.1]],[0,1,0])}
  const o=new THREE.Object3D(),m=new THREE.InstancedMesh(new THREE.BoxGeometry(.185,.24,.15),std(0x77736c),T.length);T.forEach(([x,z,r],i)=>{o.position.set(x,.1+(i%3)*.012,z);o.rotation.y=r;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;root.add(m);inside.push(m)}

 const AIR=['pink','speck','earth','crazy'];
 for(const k in b.m){const e=b.mesh(k,M[k]);e.castShadow=['pink','speck','gran','earth','core','stripe'].includes(k);root.add(e);if(!AIR.includes(k))inside.push(e)}
 root.updateMatrixWorld();
 const W=(x,y,z)=>root.localToWorld(new THREE.Vector3(x,y,z)).toArray();
 return{inside,presets:{gate:{eye:W(.8,1.7,13.8),look:W(.1,4,0),fov:42},tunnel:{eye:W(0,1.65,-4.6),look:W(0,1.8,-60),fov:42},exit:{eye:W(0,1.65,5-L),look:W(0,2.5,-L-60),fov:42}}}}
