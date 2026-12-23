import * as THREE from 'three';
import {std,createGround,createLeaves} from './materials.js';
import {walls,flat,box,settle} from './kit.js';
import {adMound} from '../buildings/adfront.js';

export const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};

/* 地形、道路、操場、工地和樹。 */
/* 山洞走廊：把低於洞頂的地面和樹拿掉，才不會穿進洞裡 */
export function buildSite(B,{land,river,roads,alley,wall,sideGate,tunnel,plazas,court,construction,track,hills,plazaTrees,lamps,forum},stage,pick){
 const{sc}=stage,made=[],put=(...a)=>{const e=stage.put(...a);made.push(e);return e};
 const {cut:hole,paving,campus,asphalt}=createGround(forum.pit),soil=std(0xa9a592,hole);
 const flats=[...land,...plazas,court,river,...B.map(b=>b.poly)];
 /* 行政大樓的高台：左側和背後的山坡墊高，接到坡道旁 */
 const mound=adMound(B.find(b=>b.id==='AD')),hill=(x,z)=>Math.max(slope(x,z),mound.height(x,z));
 const slope=(x,z)=>{let h=0;for(const[a,b,k,rx,rz]of hills)h+=k*Math.exp(-(((x-a)/rx)**2)-(((z-b)/rz)**2));if(h<.4)return 0;let d=1e9;
  for(const p of flats){if(inP(x,z,p))return 0;for(let i=0;i<p.length;i++)d=Math.min(d,segD(x,z,p[i],p[(i+1)%p.length]))}
  for(const{points:p,width:w}of roads)for(let i=1;i<p.length;i++)d=Math.min(d,segD(x,z,p[i-1],p[i])-w/2);
  const t=Math.max(0,Math.min(1,(d-3)/34));return h*t*t*(3-2*t)};
 const X0=-470,X1=370,Z0=-150,Z1=370,GX=168,GZ=104,g0=new THREE.PlaneGeometry(X1-X0,Z1-Z0,GX,GZ);g0.rotateX(-Math.PI/2);g0.translate((X0+X1)/2,0,(Z0+Z1)/2);
 const pos=g0.attributes.position,col=[],HH=[],cLand=new THREE.Color('#a9a592'),cWood=new THREE.Color('#5b6847'),tmp=new THREE.Color();
 for(let i=0;i<pos.count;i++){const h=hill(pos.getX(i),pos.getZ(i));HH.push(h);pos.setY(i,h);tmp.copy(cLand).lerp(cWood,Math.min(1,h/2.5));col.push(tmp.r,tmp.g,tmp.b)}
 /* 整排都是平地的格子合併成一長條，省三角形 */
 const level=[];
 {const ix=g0.index.array,keep=[],cut=t=>{const x=t.reduce((s,k)=>s+pos.getX(k),0)/3,z=t.reduce((s,k)=>s+pos.getZ(k),0)/3;return segD(x,z,...tunnel)<4.6&&Math.min(...t.map(k=>HH[k]))<7.2};
  let run=null;const end=()=>{if(run)level.push(run);run=null};
  for(let i=0;i<ix.length;i+=6){const T=[[...ix.slice(i,i+3)],[...ix.slice(i+3,i+6)]],q=T.flat();if(i%(GX*6)===0)end();
   if(q.every(k=>!HH[k])&&!T.some(cut)){const x=q.map(k=>pos.getX(k)),z=q.map(k=>pos.getZ(k));if(!run)run=[Math.min(...x),Math.min(...z),0,Math.max(...z)];run[2]=Math.max(...x);continue}
   end();for(const t of T)if(!cut(t))keep.push(...t)}
  end();g0.setIndex(keep)}
 g0.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g0.computeVertexNormals();
 put(flat([[-2600,-2600],[-2600,2600],[2600,2600],[2600,-2600]]),soil,-.6);
 const ground=put(g0,std(0xffffff,{...hole,vertexColors:true}),0,{receiveShadow:true});
 {const v=level.flatMap(([a,b,c,d])=>[a,0,b,a,0,d,c,0,d,a,0,b,c,0,d,c,0,b]),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));put(g,soil,0,{receiveShadow:true})}
 const over=(p,c,y)=>put(flat(p),c.isMaterial?c:std(c),y,{receiveShadow:true});
 land.forEach(p=>over(p,campus,.25));over(river,0x6f8587,.3);plazas.forEach(p=>over(p,paving,.5));over(court,0x4e7fa0,.5);
 const ribbon=(p,w,c,y)=>{const L=[],R=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2;L.push([q[0]+nx,q[1]+nz]);R.push([q[0]-nx,q[1]-nz])});
  const v=[];for(let i=1;i<p.length;i++){const a=L[i-1],b=R[i-1],c2=R[i],d=L[i];v.push(a[0],0,a[1],c2[0],0,c2[1],b[0],0,b[1],a[0],0,a[1],d[0],0,d[1],c2[0],0,c2[1])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(v.filter((_,i)=>i%3!==1),2));return put(g,c,y,{receiveShadow:true})};
 let route;roads.forEach(({points:p,width:w,surface},i)=>ribbon(p,w,surface==='brick'?paving:asphalt,.7+i*.05));
 /* 小門到管院側門的步行路線，淺色線疊在巷子上 */
 const path=ribbon(alley.points,1,std(0xd9c79a),1.35);
 /* 空中看小路時的透視紅線，房子擋住也看得到 */
 const trail=ribbon(alley.points,2.6,new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.5,depthTest:false,transparent:true,opacity:.85}),1.6);trail.renderOrder=6;trail.visible=false;
 /* 路邊紅線 */
 const side=(p,d)=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[q[0]-(b[1]-a[1])/l*d,q[1]+(b[0]-a[0])/l*d]});
 roads.forEach(({points:p,width:w,redLine},i)=>{if(redLine)for(const d of[-1,1])ribbon(side(p,d*(w/2-.3)),.14,std(0x9c5348),.73+i*.05)});
 /* 校園南側圍牆和小門。位置取自 OSM，樣式和高度是推估 */
 {const bar=(x,z,w,h,d,a,c,y=0)=>{const e=put(box(w,h,d),std(c),y+h/2,{castShadow:true,receiveShadow:true});e.position.x=x;e.position.z=z;e.rotation.y=a};
  const bars=[];
  wall.forEach((p,k)=>{for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=-Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
   /* 小門西側是矮牆加深色柵欄，東側是實牆 */
   if(k){bar(x,z,L+.2,2,.25,t,0xa59f95);continue}bar(x,z,L+.2,.9,.25,t,0xa59f95);for(const h of[1.05,2.1])bar(x,z,L,.05,.05,t,0x2f3335,h);
   const n=Math.round(L/.45);for(let j=0;j<=n;j++)bars.push([a[0]+(b[0]-a[0])*j/n,1.6,a[1]+(b[1]-a[1])*j/n])}});
  {const o=new THREE.Object3D(),m=new THREE.InstancedMesh(box(.035,1.3,.035),std(0x2f3335),bars.length);bars.forEach((q,i)=>{o.position.set(...q);o.updateMatrix();m.setMatrixAt(i,o.matrix)});sc.add(m)}
  /* 小門：深灰門柱、淺灰雙扇鐵門、深色平頂雨遮 */
  const p=wall[0].at(-1),q=wall[1][0],t=-Math.atan2(q[1]-p[1],q[0]-p[0]),D=(u,...r)=>bar(sideGate[0]+Math.cos(t)*u,sideGate[1]-Math.sin(t)*u,...r);
  for(const u of[-1.5,1.5])D(u,.35,2.7,.35,t,0x3a3e40);for(const u of[-.68,.68]){D(u,1.24,2.25,.07,t,0x9ea2a2,.3);D(u,.06,2.1,.1,t,0x3a3e40,.35)}D(0,4.6,.22,2.6,t,0x33373a,2.95)}
 {const a=[];for(let i=0;i<=1;i++)a.push(new THREE.Vector3(tunnel[i][0],2,tunnel[i][1]));const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(a),new THREE.LineDashedMaterial({color:0xffffff,dashSize:5,gapSize:4,depthTest:false,transparent:true}));l.computeLineDistances();l.renderOrder=4;sc.add(l);route=l}
 /* 操場 */
 {const c=track,oval=(w,h)=>{const s=new THREE.Shape(),r=h/2,a=w/2-r;s.moveTo(-a,-r);s.lineTo(a,-r);s.absarc(a,0,r,-Math.PI/2,Math.PI/2);s.lineTo(-a,r);s.absarc(-a,0,r,Math.PI/2,Math.PI*1.5);return s};
  const add=(g,c0,y)=>{g.rotateX(-Math.PI/2);g.rotateY(-.158);const e=put(g,std(c0),y,{receiveShadow:true});e.position.x=c[0];e.position.z=c[1]};
  add(new THREE.ShapeGeometry(oval(87,44),20),0x9c5a49,.45);add(new THREE.ShapeGeometry(oval(75,32),20),0x76917c,.6);add(new THREE.PlaneGeometry(46,26),0x6d8b76,.75)}
 /* 工地後段：照片沒拍到，只畫圍籬。主樓在 buildings/studio.js */
 construction.slice(1).forEach(p=>{over(p,0x96836a,.6);const w=put(walls(p,2.4,4),std(0xc79a3c,{side:THREE.DoubleSide}),0,{castShadow:true});w.userData={site:1};pick.push(w)});
 /* 樹 */
 {const cand=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<pos.count;i++)if(slope(pos.getX(i),pos.getZ(i))>1.8&&rnd()<.42&&(HH[i]>9||segD(pos.getX(i),pos.getZ(i),...tunnel)>8))cand.push([pos.getX(i)+rnd()*4-2,HH[i],pos.getZ(i)+rnd()*4-2,2.6+rnd()*2.2]);
  for(const p of plazaTrees)cand.push([p[0],.7,p[1],1.75]);
  for(const[x,z,s]of mound.trees)cand.push([x,hill(x,z)-.2,z,s]);
  plantTrees(sc,cand,rnd)}
 /* 路燈：黑色燈柱加兩盞吊掛燈籠，燈臂往上捲。樣式依使用者 2026 年 12 月照片，全高約 4.1 公尺 */
 const posts=[];
 {const o=new THREE.Object3D(),many=(g,m,L,fn)=>{const e=new THREE.InstancedMesh(g,m,L.length);L.forEach((p,i)=>{o.rotation.set(0,0,0);o.scale.set(1,1,1);fn(p,i);o.updateMatrix();e.setMatrixAt(i,o.matrix)});e.castShadow=e.receiveShadow=true;sc.add(e);posts.push(e)},
   iron=std(0x1f2826),turn=i=>i*1.1,L2=lamps.flatMap(([x,z],i)=>[-1,1].map(s=>[x+Math.cos(turn(i))*.42*s,z-Math.sin(turn(i))*.42*s,i,s]));
  many(new THREE.LatheGeometry([[.3,0],[.3,.06],[.17,.1],[.14,.5],[.1,.56],[.07,.95],[.055,1],[.04,3.7],[.07,3.74],[.03,3.95],[0,4.1]].map(p=>new THREE.Vector2(...p)),7),iron,lamps,p=>o.position.set(p[0],.5,p[1]));
  many(new THREE.TorusGeometry(.2,.02,4,9,Math.PI*1.35),iron,L2,([x,z,i,s])=>{o.position.set(x-Math.cos(turn(i))*.2*s,4.28,z+Math.sin(turn(i))*.2*s);o.rotation.y=turn(i)+(s<0?Math.PI:0);o.rotation.z=-.35});
  many(new THREE.CylinderGeometry(.13,.07,.3,6),std(0xc9c8bb,{roughness:.3}),L2,p=>o.position.set(p[0],3.92,p[1]));
  many(new THREE.ConeGeometry(.17,.16,6),iron,L2,p=>o.position.set(p[0],4.15,p[1]))}
 /* 地面和工地圍籬要點選、步行路線要開關，這幾個不合併 */
 settle(sc,made.filter(e=>![ground,trail,path].includes(e)&&!e.userData.site));
 return{ground,route,hill,trail,path,asphalt,fine:[[-75,3,posts,320]],bounds:[X0,X1,Z0,Z1]}}

/* 三種樹型：樹幹加上散布在樹冠外圍的葉簇，合併後以 InstancedMesh 繪製。山上的樹用較少、較大的葉簇。 */
export function plantTrees(sc,list,rnd,near=([x,,z])=>Math.hypot(x+75,z+16)<100){
 const mat=createLeaves(),o=new THREE.Object3D(),cc=new THREE.Color(),v=new THREE.Vector3(),e=new THREE.Euler(),tones=['#5d6e45','#6b7a4e','#788256'];
 const shape=([w,h,y0],cards)=>{const P=[],N=[],C=[],U=[];
  const trunk=new THREE.CylinderGeometry(.06,.11,1.5,cards>30?6:4,1,true).translate(0,.5,0).toNonIndexed(),p=trunk.attributes.position;
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(p.getX(i)*9,0,p.getZ(i)*9);C.push(.62,.5,.42);U.push(.96,.04)}
  for(let i=0;i<cards;i++){const a=i*2.4,t=(i+.5)/cards,c=1-2*t,r=Math.sqrt(1-c*c),k=.45+.5*rnd(),x=w*r*Math.cos(a)*k,y=y0+h*c*k,z=w*r*Math.sin(a)*k,s=(.42+.22*rnd())*(cards>30?1:1.2),sh=.62+.38*(c+1)/2;
   e.set((rnd()-.5)*2.2,rnd()*6.28,(rnd()-.5)*2.2);
   for(const[q,m]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.set(q*s,m*s,0).applyEuler(e);P.push(x+v.x,y+v.y,z+v.z);const l=Math.hypot(x+v.x*.5,y-y0+v.y*.5+.25,z+v.z*.5)||1;N.push((x+v.x*.5)/l,(y-y0+v.y*.5+.25)/l,(z+v.z*.5)/l);C.push(sh,sh,sh);U.push((q+1)/2*.92,.08+(m+1)/2*.92)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g};
 const made=[],kinds=[[.8,.55,1.45],[.6,.75,1.6],[.95,.5,1.4]];
 for(const hi of[0,1])kinds.forEach((q,k)=>{const L=list.filter((t,i)=>i%3===k&&near(t)===!!hi),m=L.length&&new THREE.InstancedMesh(shape(q,hi?70:15),mat,L.length);if(!m)return;
  L.forEach(([x,y,z,s],i)=>{const w=s*(.85+rnd()*.35);o.position.set(x,y,z);o.scale.set(w*1.15,w*(1+rnd()*.3),w*1.15);o.rotation.y=rnd()*6.28;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,cc.set(tones[Math.floor(rnd()*3)]).multiplyScalar(.85+rnd()*.3))});
  m.castShadow=m.receiveShadow=true;sc.add(m);made.push(m)});return made}

/* 樹籬和矮灌木：葉簇圍成的橢圓，list=[[x,y,z,大小,顏色]] */
export function plantBushes(sc,list,rnd){
 const P=[],N=[],C=[],U=[],v=new THREE.Vector3(),e=new THREE.Euler(),o=new THREE.Object3D(),c=new THREE.Color();
 for(let i=0;i<26;i++){const a=i*2.4,t=1-2*(i+.5)/26,r=Math.sqrt(1-t*t),x=.8*r*Math.cos(a),y=.8*t,z=.8*r*Math.sin(a),s=.42+.2*rnd(),h=.6+.4*(t+1)/2;e.set((rnd()-.5)*2,rnd()*6.28,(rnd()-.5)*2);
  for(const[q,m]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.set(q*s,m*s,0).applyEuler(e);P.push(x+v.x,y+v.y,z+v.z);const l=Math.hypot(x,y+.3,z)||1;N.push(x/l,(y+.3)/l,z/l);C.push(h,h,h);U.push((q+1)/2*.92,.08+(m+1)/2*.92)}}
 const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
 const m=new THREE.InstancedMesh(g,createLeaves(),list.length);list.forEach(([x,y,z,s,k],i)=>{o.position.set(x,y+.3,z);o.scale.setScalar(s*(.95+rnd()*.25));o.rotation.y=rnd()*6.28;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(k).multiplyScalar(.85+rnd()*.35))});m.castShadow=m.receiveShadow=true;sc.add(m);return m}
