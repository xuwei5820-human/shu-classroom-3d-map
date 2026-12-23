import * as THREE from 'three';
import {Batch} from '../scene/batch.js';
import {std} from '../scene/materials.js';
import {plantTrees,plantBushes} from '../scene/site.js';

/* 言論廣場的舍我爺爺（創辦人成舍我銅像）：銅像、三階弧形台階、木柵牆和石碑。
   銅像照使用者 2026-12-23 提供的三張照片，台階和木牆照 2023～2026 年新聞照片重建；位置由 2017 年 11 月校內街景的方位和高度差換算，誤差約 3 公尺。
   銅像、校徽和字是 data/statue.glb，由 tools/build-statue.py（Blender）產生。
   自己的座標：原點在銅像底座中央，u 往觀看者的右邊，w 朝觀看者（廣場），y=0 是廣場地面。 */
const TOP=.45,STEP=.15,TREAD=.42,PITCH=.45,BACK=-.62;
/* 台階最上層的前緣，由左後往右後 */
const EDGE=[[-3.35,BACK],[-3.4,.5],[-3.1,1.45],[-2.3,1.85],[-1.55,1.95],[-1.05,2.35],[-.55,2.9],[.1,3.1],[.75,3],[1.2,2.5],[1.45,1.4],[1.75,BACK]];

export function buildStatue({at:[X,Z],turn},{sc,r},pick){
 const t=turn*Math.PI/180,c=Math.cos(t),s=Math.sin(t),W=(u,w)=>[X+u*c+w*s,Z-u*s+w*c],b=new Batch(),root=new THREE.Group(),near=[];
 root.position.set(X,.5,Z);root.rotation.y=t;sc.add(root);
 let seed=19;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pickOf=a=>a[Math.floor(rnd()*a.length)];

 /* 台階：平滑的弧線，下面兩階往外退 */
 const curve=[];for(let i=0;i<EDGE.length-1;i++){const p=j=>EDGE[Math.max(0,Math.min(EDGE.length-1,j))],[A,B,C,D]=[p(i-1),p(i),p(i+1),p(i+2)];
  for(let j=0;j<3;j++){const q=j/3;curve.push([0,1].map(k=>.5*(2*B[k]+(C[k]-A[k])*q+(2*A[k]-5*B[k]+4*C[k]-D[k])*q*q+(3*B[k]-A[k]-3*C[k]+D[k])*q**3)))}}
 curve.push(EDGE.at(-1));
 const out=d=>curve.map((p,i)=>{const a=curve[Math.max(0,i-1)],e=curve[Math.min(curve.length-1,i+1)],l=Math.hypot(e[0]-a[0],e[1]-a[1]);return[p[0]-(e[1]-a[1])/l*d,Math.max(BACK,p[1]+(e[0]-a[0])/l*d)]});
 for(let k=0;k<3;k++){const o=out(k*TREAD),y=TOP-k*STEP,V=o.map(p=>new THREE.Vector2(...p));
  for(const f of THREE.ShapeUtils.triangulateShape(V,[]))b.face('slate',f.map(i=>[o[i][0],y,o[i][1]]),[0,1,0]);
  for(let i=1;i<o.length;i++){const p=o[i-1],q=o[i],n=[-(q[1]-p[1]),0,q[0]-p[0]];b.face('riser',[[p[0],y-STEP,p[1]],[q[0],y-STEP,q[1]],[q[0],y,q[1]],[p[0],y,p[1]]],n);
   /* 嵌在立面的步道燈 */
   if(i%5===3){const L=Math.hypot(n[0],n[2]),m=[(p[0]+q[0])/2+n[0]/L*.01,(p[1]+q[1])/2+n[2]/L*.01],h=[(q[0]-p[0])/L*.1,(q[1]-p[1])/L*.1];b.face('ink',[[m[0]-h[0],y-.11,m[1]-h[1]],[m[0]+h[0],y-.11,m[1]+h[1]],[m[0]+h[0],y-.05,m[1]+h[1]],[m[0]-h[0],y-.05,m[1]-h[1]]],n)}}}

 /* 木柵牆：每片由細木條組成，片和片之間退後一塊深色板 */
 const F=-1.135,N0=-13,N1=9,U=i=>-.02+PITCH*i;
 for(let i=N0;i<=N1;i++){const u=U(i),h=TOP+2.7+(rnd()-.5)*.09;b.box('board',u-.18,0,F-.09,u+.18,h,F-.02);
  for(let j=0;j<8;j++){const a=u-.178+j*.0452,e=a+.036,k=pickOf(['wood','wood','wood2','wood3']);b.face(k,[[a,.3,F],[e,.3,F],[e,h,F],[a,h,F]],[0,0,1]);for(const[x,n]of[[a,-1],[e,1]])b.face('board',[[x,.3,F-.02],[x,.3,F],[x,h,F],[x,h,F-.02]],[n,0,0])}
  if(i<N1)b.box('dark',u+.18,0,F-.16,u+PITCH-.18,h-.14,F-.11)}
 /* 牆前花台：一排短木樁圍著矮籬 */
 const L0=U(N0)-.3,L1=U(N1)+.3;for(let u=L0;u<L1;u+=.14)b.box(pickOf(['log','log2','log3']),u+.004,0,BACK-.07,u+.136,TOP+.4+rnd()*.07,BACK);
 b.box('soil',L0,0,F-.01,L1,TOP+.36,BACK-.07);
 /* 左側的紅磚花台，接到通識大樓 */
 b.box('brick',-8.5,0,-1.3,-6.35,.62,.5);b.box('cap',-8.56,.62,-1.36,-6.29,.7,.56);

 /* 石碑：灰石座，正面是往後捲的曲面，貼兩塊金屬牌 */
 {const u0=1.24,u1=1.66,w=-.24,P=[[.17,0],[.17,.2],[.145,.215],[.10,.43],[.085,.46],[.068,.62],[.06,.76],[.04,.87],[-.005,.935],[-.07,.96],[-.16,.965],[-.16,0]].map(([z,y])=>[z+w,y+TOP]);
  const mid=[P.reduce((a,p)=>a+p[0],0)/P.length,TOP+.5];
  P.forEach((p,i)=>{const q=P[(i+1)%P.length];b.face(i<2?'granite2':'granite',[[u0,p[1],p[0]],[u1,p[1],p[0]],[u1,q[1],q[0]],[u0,q[1],q[0]]],[0,(p[1]+q[1])/2-mid[1],(p[0]+q[0])/2-mid[0]+.02]);
   const plate=(a,e)=>b.face('plate',[[u0+.035,a[1],a[0]],[u1-.035,a[1],a[0]],[u1-.035,e[1],e[0]],[u0+.035,e[1],e[0]]],[0,.3,1]);
   if(i===2)plate([p[0]+.006,p[1]+.01],[q[0]+.006,q[1]-.005]);if(i>3&&i<9)plate([p[0]+.006,p[1]+.004],[q[0]+.006,q[1]+.004])});
  for(const[u,n]of[[u0,-1],[u1,1]])for(const f of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]))b.face('granite2',f.map(i=>[u,P[i][1],P[i][0]]),[n,0,0])}

 /* 牆後的山坡 */
 const sm=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},hill=(u,w)=>3.4*sm((u+9.6)/3.2)*sm((8.2-u)/4)*sm((w+13)/6)*(.62+.38*sm((-1.2-w)/3));
 for(let i=0;i<12;i++)for(let j=0;j<8;j++){const u=-9.6+i*17.8/12,e=u+17.8/12,w=-13+j*11.7/8,f=w+11.7/8,p=(x,z)=>[x,hill(x,z)-.2,z];b.face('earth',[p(u,f),p(e,f),p(e,w)],[0,1,0]);b.face('earth',[p(u,f),p(e,w),p(u,w)],[0,1,0])}

 /* 只有顏色，合成一個網格 */
 const C={slate:'#676c6e',riser:'#7b8081',ink:'#24282a',wood:'#80492f',wood2:'#74412b',wood3:'#8d5437',board:'#4a2b20',dark:'#33211b',log:'#76503a',log2:'#67452f',log3:'#825a42',soil:'#4a3d30',brick:'#a9705c',cap:'#8b8d8a',granite:'#a3a6a5',granite2:'#858988',plate:'#d5d8d8',earth:'#56633f'};
 {const P=[],N=[],K=[],col=new THREE.Color();for(const k in b.m){const m=b.m[k];col.set(C[k]);for(const v of m.p)P.push(v);for(const v of m.n)N.push(v);for(let i=m.p.length/3;i--;)K.push(col.r,col.g,col.b)}
  const g=new THREE.BufferGeometry();for(const[k,v]of[['position',P],['normal',N],['color',K]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,3));
  const e=new THREE.Mesh(g,std(0xffffff,{vertexColors:true,roughness:.85}));e.castShadow=e.receiveShadow=true;e.userData={place:'STATUE'};pick.push(e);root.add(e);near.push(e)}

 /* 矮籬、牆後的灌木和樹 */
 const bush=[],put=(u,w,y,k,col)=>{const[x,z]=W(u,w);bush.push([x,.5+y,z,k,col])};
 for(let u=L0+.2;u<L1;u+=.36)put(u,-.86+(rnd()-.5)*.08,TOP+.3,.27+rnd()*.05,pickOf(['#5f7f3a','#6d8c42','#577338']));
 for(let u=-6;u<4.6;u+=1.15){put(u+rnd()*.4,-2.75,2.3,.8+rnd()*.25,pickOf(['#48663a','#557240','#3f5a35']));put(u+rnd()*.5,-3.9,2.9,1.1+rnd()*.3,pickOf(['#48663a','#3f5a35']))}
 for(const[u,w,k]of[[-8,-.5,.95],[-7.2,-.7,1.05],[-6.8,.05,.7]])put(u,w,.8,k,'#3f5a35');
 near.push(plantBushes(sc,bush,rnd),...plantTrees(sc,[[-5.2,-5.6,2.7],[-.6,-6.4,3],[3.4,-5.4,2.6]].map(([u,w,k])=>{const[x,z]=W(u,w);return[x,hill(u,w)+.2,z,k]}),rnd,()=>true));

 /* 銅像檔較大，等其他東西畫好或有人要看時才載入，只載一次 */
 const bronze=new THREE.Group();bronze.position.y=TOP;root.add(bronze);let job;
 const load=()=>job||(job=(async()=>{const{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{scene}=await new GLTFLoader().loadAsync(new URL('../../data/statue.glb',import.meta.url).href);
  /* 銅像用烘好的銅鏽和刀痕貼圖；眼鏡、筆、校徽和字只有顏色 */
  scene.traverse(e=>{if(e.isMesh){Object.assign(e.material,{roughness:.62,metalness:.12});e.castShadow=e.receiveShadow=true;e.userData={place:'STATUE'};pick.push(e)}});bronze.add(scene);r.shadowMap.needsUpdate=true})().catch(e=>{job=null;throw e}));

 const[ex,ez]=W(2.5,7),[lx,lz]=W(-.75,-.3);
 return{load,fine:[[X,Z,near,260],[X,Z,[bronze],120]],presets:{statue:{eye:[ex,2.3,ez],look:[lx,2.05,lz],fov:40,near:3,half:16}}}}
