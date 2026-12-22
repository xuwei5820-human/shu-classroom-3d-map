import * as THREE from 'three';
import {Kit,bays,inset} from '../scene/massing.js';
import {plantTrees} from '../scene/site.js';
import {std} from '../scene/materials.js';
import {flat,settle} from '../scene/kit.js';

/* 校園外 700 公尺內的房屋、道路、河、綠地和山坡。資料在 data/surround.json，由 tools/build-surround.py 產生。
   輪廓是真的；外牆顏色、窗和屋頂加蓋是推估，沒寫樓層的房屋樓層也是推估。
   分格合併網格：看不到的格子不畫。窗戶分兩級，近處一扇一扇，中距離每層一條窗帶。 */
const H=3.2,CELL=340,NEAR=470,MID=900;
/* 外牆、玻璃、每格寬 */
const HOME=[['stone','g_grey',4],['beige','g_grey',4],['pinkt','g_grey',4],['grey','g_grey',4.2],['pale','g_grey',4],['blush','g_teal',4],['ash','g_dark',4.4]],
 TOWER=[['blush','g_teal',4.2],['ash','g_dark',4.6],['taupe','g_dark',4.2],['stone','g_grey',4.2],['wheat','g_deep',4.6]],
 PUBLIC=[['stone','g_deep',4.6],['beige','g_deep',4.6],['wheat','g_deep',4.6]],
 SHED=['ac','slate','ac','tin','steelb','ash','ac','roofred'],PUB=new Set(['school','university','office','hospital','public','government','commercial','college','civic']);
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o},hash=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};

export function buildSurround(data,{sc,put},{halls:M},old,[X0,X1,Z0,Z1],asphalt){
 const root=new THREE.Group(),fine=[];sc.add(root);
 /* 高度：校園附近沿用原本的地形，往外 90 公尺漸漸換成高程資料 */
 const t=data.terrain,at=(i,j)=>t.h[Math.max(0,Math.min(t.nz-1,j))*t.nx+Math.max(0,Math.min(t.nx-1,i))],
  dem=(x,z)=>{const u=(x-t.x)/t.step,v=(z-t.z)/t.step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b},
  hill=(x,z)=>{const d=Math.hypot(Math.max(X0-x,0,x-X1),Math.max(Z0-z,0,z-Z1));if(!d)return old(x,z);const k=Math.min(1,d/90),w=k*k*(3-2*k);return dem(x,z)*w+(w<1?old(x,z)*(1-w):0)};

 /* 房屋 */
 const cells=new Map(),cell=(x,z)=>{const i=Math.floor(x/CELL),j=Math.floor(z/CELL),k=i+','+j;if(!cells.has(k))cells.set(k,{x:(i+.5)*CELL,z:(j+.5)*CELL,...Object.fromEntries(['a','b','c'].map(n=>[n,new Kit({h:H,n:1},root)]))});return cells.get(k)};
 const S=10,used=new Set(),mark=(x,z,r)=>{for(let i=Math.floor((x-r)/S);i<=(x+r)/S;i++)for(let j=Math.floor((z-r)/S);j<=(z+r)/S;j++)used.add(i+','+j)};
 for(const{p:q,f,k}of data.buildings){const p=pairs(q),n=p.length,cx=p.reduce((s,v)=>s+v[0],0)/n,cz=p.reduce((s,v)=>s+v[1],0)/n,r=hash(cx,cz),r2=hash(cz,cx),hs=p.map(v=>hill(...v)),y=Math.min(...hs),T=(y+Math.max(...hs))/2+f*H,{a,b,c:far}=cell(cx,cz),F=a.faces(p),G=b.faces(p),K=far.faces(p);
  if(y>0)for(const v of p)mark(...v,4);
  const set=PUB.has(k)?PUBLIC:f>7?TOWER:HOME,[c,g,bw]=set[Math.floor(r*set.length)],shed=f<3&&!PUB.has(k),big=F.reduce((m,w,i)=>w.L>F[m].L?i:m,0),L=F[big].L;
  for(const w of F)w.rect(shed?'pale':c,0,w.L,y-1.5,T+(shed?0:.8),0);
  if(shed){a.flat(k==='temple'?'roofred':SHED[Math.floor(r2*8)],p,T)}
  else{a.flat(r2<.1?'green':r2<.55?'deck':'ash',p,T+.05);
   /* 屋頂：老公寓的鐵皮加蓋，或樓梯間和水塔 */
   if(L>7){const e=f<8&&!PUB.has(k)&&r<.62,m=e?.12+r2*.2:.36,wd=e?L*(.35+r2*.3):Math.min(6,L*.3),q=F[big].plan(L*m,L*m+wd,e?.6:2,e?5.2:5);
    for(const w of a.faces(q))w.rect(e?'ac':c,0,w.L,T,T+(e?2.5:3),0);a.flat(e?SHED[Math.floor(r*83)%8]:'ash',q,T+(e?2.5:3))}}
  /* 高樓的窗帶一直都畫，遠看才不會是素面 */
  for(let i=0;i<F.length;i++){const w=G[i];if(w.L<3.2)continue;
   if(f>7&&w.L>6)for(let v=1;v<f;v+=2)F[i].rect(g,1,w.L-1,T-f*H+v*H+.9,T-f*H+v*H+2.5,-.05);
   for(let v=0;v<f;v++){const h=T-f*H+v*H;for(const[s,e]of bays(.2,w.L-.2,bw)){const d=(e-s)*.22;w.rect(v?g:'g_dark',s+d,e-d,h+.9,h+2.45,-.08)}
    if(v&&f>7)w.rect('shade',0,w.L,h-.12,h+.12,-.06);if(f<=7&&w.L>7)K[i].rect(v?g:'g_dark',.8,w.L-.8,h+1,h+2.2,-.05)}}}
 /* 圍牆、欄杆、樹籬 */
 for(const{t:k,p:q}of data.barriers){const p=pairs(q);for(let i=1;i<p.length;i++){const L=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(L<.4)continue;
  const n=Math.ceil(L/14);for(let j=0;j<n;j++){const m=s=>[p[i-1][0]+(p[i][0]-p[i-1][0])*s,p[i-1][1]+(p[i][1]-p[i-1][1])*s],A=m(j/n),B=m((j+1)/n),y=Math.min(hill(...A),hill(...B)),w=cell(...A).b.faces([A,B])[0];
   if(k===1){w.box('conc',0,w.L,y-.6,y+.5,-.1,.1,true);for(const v of[.95,1.8])w.box('dark',0,w.L,y+v,y+v+.06,-.03,.03,true);for(const[u]of bays(0,w.L,1.6))w.box('dark',u,u+.06,y+.5,y+1.9,-.03,.03,true)}
   else w.box(k?'hedge':'conc',0,w.L,y-.6,y+(k?1.3:2),k?-.4:-.1,k?.4:.1,true)}}}
 for(const{x,z,a,b,c}of cells.values()){const has=(k,g)=>Object.keys(k.p.m).some(n=>n.startsWith('g_')===g),L=[[],[],[]];
  [a,b,c].forEach((k,i)=>{for(const g of[false,true])if(has(k,g)){const e=k.mesh(g,g?M.glass:M.wall);e.userData={};e.castShadow=!g&&!i;L[i].push(e)}k.p=null});
  fine.push([x,z,L[1],NEAR],[x,z,L[2],MID,NEAR])}

 /* 道路：沿線每 12 公尺取一次高度，橋面往中間抬高並加護欄 */
 const V=[],R=new Kit({h:H,n:1},root),lift=.62;
 for(const{w,p:q,b}of data.roads){const src=pairs(q),p=[src[0]];
  for(let i=1;i<src.length;i++){const a=src[i-1],c=src[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=b||hill(...a)+hill(...c)>0?Math.ceil(L/12):1;for(let j=1;j<=n;j++)p.push([a[0]+(c[0]-a[0])*j/n,a[1]+(c[1]-a[1])*j/n])}
  const D=[0];for(let i=1;i<p.length;i++)D.push(D[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const E=p.map((v,i)=>{const a=p[Math.max(0,i-1)],c=p[Math.min(p.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l*w/2,nz=(c[0]-a[0])/l*w/2,A=[v[0]+nx,v[1]+nz],B=[v[0]-nx,v[1]-nz],h=Math.max(hill(...v),hill(...A),hill(...B));
   if(h>0)mark(...v,w/2+5);return[A,B,h+lift+(b?Math.min(3.2,Math.min(D[i],D.at(-1)-D[i])*.07):h>0?.25:0)]});
  for(let i=1;i<E.length;i++){const[a,c,h]=E[i-1],[d,e,g]=E[i];V.push(a[0],h,a[1],e[0],g,e[1],c[0],h,c[1],a[0],h,a[1],d[0],g,d[1],e[0],g,e[1]);
   if(b)for(const[m,n,s]of[[a,d,1],[c,e,-1]]){const o=[(a[0]-c[0])*s,0,(a[1]-c[1])*s];R.p.face('conc',[[m[0],h-.9,m[1]],[n[0],g-.9,n[1]],[n[0],g+1,n[1]],[m[0],h+1,m[1]]],o);R.p.face('conc',[[m[0],h,m[1]],[n[0],g,n[1]],[n[0],g+1,n[1]],[m[0],h+1,m[1]]],o.map(v=>-v))}}}
 {const g=new THREE.BufferGeometry(),n=V.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(V.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:n*2},(_,i)=>V[(i>>1)*3+(i&1)*2]),2));put(g,asphalt,0,{receiveShadow:true});
  if(R.p.m.conc)R.mesh(false,M.wall).userData={}}

 /* 平地、河、綠地、球場、空地 */
 const land=[],merge=(L,c,y)=>{const P=[],up=[];for(const s of L){const h=s.map(pairs),v=h.map(q=>q.map(a=>new THREE.Vector2(...a))),all=h.flat();for(const f of THREE.ShapeUtils.triangulateShape(v[0],v.slice(1))){const[a,b,d]=f.map(i=>all[i]),cw=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>0;for(const q of cw?[a,d,b]:[a,b,d]){P.push(q[0],0,q[1]);up.push(0,1,0)}}}
  if(!P.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(up,3));land.push(put(g,std(c),y,{receiveShadow:true}))};
 const x1=t.x+(t.nx-1)*t.step,z1=t.z+(t.nz-1)*t.step;
 for(const[a,b,c,d]of[[t.x,t.z,x1,Z0],[t.x,Z1,x1,z1],[t.x,Z0,X0,Z1],[X1,Z0,x1,Z1]])land.push(put(flat([[a,b],[a,d],[c,d],[c,b]]),std(0xa9a592),-.02,{receiveShadow:true}));
 merge(data.park,0x74805c,.3);merge(data.bare,0x9a8c74,.28);merge(data.pitch,0x6b7d6c,.46);merge(data.river,0x6f8587,.3);settle(sc,land);

 /* 山坡：整片樹冠起伏，路和房屋旁邊壓平 */
 {const P=[],C=[],I=[],part=new Map(),id=new Map(),c=new THREE.Color(),lo=new THREE.Color('#465238'),hi=new THREE.Color('#6b774f'),soil=new THREE.Color('#a9a592'),
   vert=(i,j)=>{const k=i+','+j;if(id.has(k))return id.get(k);const x=i*S,z=j*S,inside=x>=X0&&x<=X1&&z>=Z0&&z<=Z1,h=hill(x,z),n=hash(i,j),free=!inside&&h>1.5&&![[0,0],[-1,0],[0,-1],[-1,-1]].some(([a,b])=>used.has((i+a)+','+(j+b)));
    P.push(x,h+(free?n*4.6*Math.min(1,h/6):0),z);c.copy(lo).lerp(hi,n);c.lerp(soil,Math.max(free?0:.45,1-h/9));C.push(c.r,c.g,c.b);id.set(k,P.length/3-1);return P.length/3-1};
  for(let i=Math.ceil(t.x/S);i<Math.floor(x1/S);i++)for(let j=Math.ceil(t.z/S);j<Math.floor(z1/S);j++){const x=i*S,z=j*S;if(x>=X0&&x+S<=X1&&z>=Z0&&z+S<=Z1)continue;if(Math.max(hill(x,z),hill(x+S,z),hill(x,z+S),hill(x+S,z+S))<=.05)continue;
   const a=vert(i,j),b=vert(i+1,j),d=vert(i,j+1),e=vert(i+1,j+1),q=(i+j)%2?[a,d,b,b,d,e]:[a,d,e,a,e,b],k=Math.floor(x/600)+','+Math.floor(z/600);I.push(...q);if(!part.has(k))part.set(k,[]);part.get(k).push(...q)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  /* 分塊共用同一組頂點，看不到的塊不畫 */
  const mat=std(0xffffff,{vertexColors:true}),v=new THREE.Vector3();
  for(const L of part.values()){const s=new THREE.BufferGeometry(),box=new THREE.Box3();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(L);for(const i of L)box.expandByPoint(v.fromArray(P,i*3));s.boundingBox=box;s.boundingSphere=box.getBoundingSphere(new THREE.Sphere());put(s,mat,0,{receiveShadow:true})}}

 let seed=23;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 /* 樹分區放：站在地面時只畫附近那一區 */
 const G=900,zones=new Map();for(const[x,z]of data.trees){const k=Math.floor(x/G)+','+Math.floor(z/G);if(!zones.has(k))zones.set(k,[]);zones.get(k).push([x,hill(x,z)+.2,z,2.6+rnd()*1.6])}
 for(const[k,L]of zones){const[i,j]=k.split(',');fine.push([(+i+.5)*G,(+j+.5)*G,plantTrees(sc,L,rnd,()=>false),1e4,0,.04])}
 return{fine}}
