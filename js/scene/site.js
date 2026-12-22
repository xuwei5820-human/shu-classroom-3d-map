import * as THREE from 'three';
import {std,createGround,createLeaves} from './materials.js';
import {walls,flat,box} from './kit.js';

const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};

/* 地形、道路、操場、工地和樹。 */
/* 山洞走廊：把低於洞頂的地面和樹拿掉，才不會穿進洞裡 */
export function buildSite(B,{land,river,roads,tunnel,plazas,court,construction,track,hills,plazaTrees,lamps},{sc,put},pick){
 const {paving,campus,asphalt}=createGround();
 const flats=[...land,...plazas,court,river,...B.map(b=>b.poly)];
 const hill=(x,z)=>{let h=0;for(const[a,b,k,rx,rz]of hills)h+=k*Math.exp(-(((x-a)/rx)**2)-(((z-b)/rz)**2));if(h<.4)return 0;let d=1e9;
  for(const p of flats){if(inP(x,z,p))return 0;for(let i=0;i<p.length;i++)d=Math.min(d,segD(x,z,p[i],p[(i+1)%p.length]))}
  for(const{points:p,width:w}of roads)for(let i=1;i<p.length;i++)d=Math.min(d,segD(x,z,p[i-1],p[i])-w/2);
  const t=Math.max(0,Math.min(1,(d-3)/34));return h*t*t*(3-2*t)};
 const X0=-470,X1=370,Z0=-150,Z1=370,GX=168,GZ=104,g0=new THREE.PlaneGeometry(X1-X0,Z1-Z0,GX,GZ);g0.rotateX(-Math.PI/2);g0.translate((X0+X1)/2,0,(Z0+Z1)/2);
 const pos=g0.attributes.position,col=[],HH=[],cLand=new THREE.Color('#a9a592'),cWood=new THREE.Color('#5b6847'),tmp=new THREE.Color();
 for(let i=0;i<pos.count;i++){const h=hill(pos.getX(i),pos.getZ(i));HH.push(h);pos.setY(i,h);tmp.copy(cLand).lerp(cWood,Math.min(1,h/2.5));col.push(tmp.r,tmp.g,tmp.b)}
 {const ix=g0.index.array,keep=[];for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],x=t.reduce((s,k)=>s+pos.getX(k),0)/3,z=t.reduce((s,k)=>s+pos.getZ(k),0)/3;if(segD(x,z,...tunnel)<4.6&&Math.min(...t.map(k=>HH[k]))<7.2)continue;keep.push(...t)}g0.setIndex(keep)}
 g0.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g0.computeVertexNormals();
 put(flat([[-2600,-2600],[-2600,2600],[2600,2600],[2600,-2600]]),std(0xa9a592),-.6);
 const ground=put(g0,std(0xffffff,{vertexColors:true}),0,{receiveShadow:true});
 const over=(p,c,y)=>put(flat(p),c.isMaterial?c:std(c),y,{receiveShadow:true});
 land.forEach(p=>over(p,campus,.25));over(river,0x6f8587,.3);plazas.forEach(p=>over(p,paving,.5));over(court,0x5f8474,.5);
 const ribbon=(p,w,c,y)=>{const L=[],R=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2;L.push([q[0]+nx,q[1]+nz]);R.push([q[0]-nx,q[1]-nz])});
  const v=[];for(let i=1;i<p.length;i++){const a=L[i-1],b=R[i-1],c2=R[i],d=L[i];v.push(a[0],0,a[1],c2[0],0,c2[1],b[0],0,b[1],a[0],0,a[1],d[0],0,d[1],c2[0],0,c2[1])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(v.filter((_,i)=>i%3!==1),2));put(g,c,y,{receiveShadow:true})};
 let route;roads.forEach(({points:p,width:w},i)=>ribbon(p,w,asphalt,.7+i*.05));
 {const a=[];for(let i=0;i<=1;i++)a.push(new THREE.Vector3(tunnel[i][0],2,tunnel[i][1]));const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(a),new THREE.LineDashedMaterial({color:0xffffff,dashSize:5,gapSize:4,depthTest:false,transparent:true}));l.computeLineDistances();l.renderOrder=4;sc.add(l);route=l}
 /* 操場 */
 {const c=track,oval=(w,h)=>{const s=new THREE.Shape(),r=h/2,a=w/2-r;s.moveTo(-a,-r);s.lineTo(a,-r);s.absarc(a,0,r,-Math.PI/2,Math.PI/2);s.lineTo(-a,r);s.absarc(-a,0,r,Math.PI/2,Math.PI*1.5);return s};
  const add=(g,c0,y)=>{g.rotateX(-Math.PI/2);g.rotateY(-.158);const e=put(g,std(c0),y,{receiveShadow:true});e.position.x=c[0];e.position.z=c[1]};
  add(new THREE.ShapeGeometry(oval(87,44),20),0x9c5a49,.45);add(new THREE.ShapeGeometry(oval(75,32),20),0x6a7f55,.6);add(new THREE.PlaneGeometry(46,26),0x557a70,.75)}
 /* 工地後段：照片沒拍到，只畫圍籬。主樓在 buildings/studio.js */
 construction.slice(1).forEach(p=>{over(p,0x96836a,.6);const w=put(walls(p,2.4,4),std(0xc79a3c,{side:THREE.DoubleSide}),0,{castShadow:true});w.userData={site:1};pick.push(w)});
 /* 樹 */
 {const cand=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<pos.count;i++)if(HH[i]>1.8&&rnd()<.42&&(HH[i]>9||segD(pos.getX(i),pos.getZ(i),...tunnel)>8))cand.push([pos.getX(i)+rnd()*4-2,HH[i],pos.getZ(i)+rnd()*4-2,2.6+rnd()*2.2]);
  for(const p of plazaTrees)cand.push([p[0],1,p[1],2.4]);
  plantTrees(sc,cand,rnd)}
 /* 廣場的樹穴、矮灌木和圓球路燈（樣式照實拍照片，位置是示意） */
 {const o=new THREE.Object3D(),many=(g,m,L,fn)=>{const e=new THREE.InstancedMesh(g,m,L.length);L.forEach((p,i)=>{o.rotation.set(0,0,0);o.scale.set(1,1,1);fn(p,i);o.updateMatrix();e.setMatrixAt(i,o.matrix)});e.castShadow=e.receiveShadow=true;sc.add(e)};
  many(new THREE.CylinderGeometry(1.5,1.5,.5,16),std(0x8e8880),plazaTrees,p=>o.position.set(p[0],.75,p[1]));
  many(new THREE.SphereGeometry(1.35,14,8),std(0x5d6e45),plazaTrees,p=>{o.position.set(p[0],1,p[1]);o.scale.set(1,.55,1)});
  const globes=lamps.flatMap(([x,z])=>[[-.55,0],[.55,0],[0,-.55],[0,.55]].map(q=>[x+q[0],z+q[1]]));
  many(new THREE.CylinderGeometry(.06,.09,3.6,8),std(0x2f3133),lamps,p=>o.position.set(p[0],2.3,p[1]));
  many(new THREE.BoxGeometry(1.2,.06,.06),std(0x2f3133),[...lamps,...lamps],(p,i)=>{o.position.set(p[0],3.9,p[1]);o.rotation.y=i<lamps.length?0:Math.PI/2});
  many(new THREE.SphereGeometry(.24,14,10),std(0xd9d6cc,{roughness:.35}),globes,p=>o.position.set(p[0],4.15,p[1]))}
 return{ground,route}}

/* 三種樹型：樹幹加上散布在樹冠外圍的葉簇，合併後以 InstancedMesh 繪製。 */
function plantTrees(sc,list,rnd){
 const mat=createLeaves(),o=new THREE.Object3D(),cc=new THREE.Color(),v=new THREE.Vector3(),e=new THREE.Euler(),tones=['#5d6e45','#6b7a4e','#788256'];
 const shape=([w,h,y0],cards)=>{const P=[],N=[],C=[],U=[];
  const trunk=new THREE.CylinderGeometry(.06,.11,1.5,6,1,true).translate(0,.5,0).toNonIndexed(),p=trunk.attributes.position;
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(p.getX(i)*9,0,p.getZ(i)*9);C.push(.62,.5,.42);U.push(.96,.04)}
  for(let i=0;i<cards;i++){const a=i*2.4,t=(i+.5)/cards,c=1-2*t,r=Math.sqrt(1-c*c),k=.45+.5*rnd(),x=w*r*Math.cos(a)*k,y=y0+h*c*k,z=w*r*Math.sin(a)*k,s=.42+.22*rnd(),sh=.62+.38*(c+1)/2;
   e.set((rnd()-.5)*2.2,rnd()*6.28,(rnd()-.5)*2.2);
   for(const[q,m]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.set(q*s,m*s,0).applyEuler(e);P.push(x+v.x,y+v.y,z+v.z);const l=Math.hypot(x+v.x*.5,y-y0+v.y*.5+.25,z+v.z*.5)||1;N.push((x+v.x*.5)/l,(y-y0+v.y*.5+.25)/l,(z+v.z*.5)/l);C.push(sh,sh,sh);U.push((q+1)/2*.92,.08+(m+1)/2*.92)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g};
 const kinds=[[.8,.55,1.45],[.6,.75,1.6],[.95,.5,1.4]],near=([x,,z])=>Math.hypot(x+75,z+16)<100;
 for(const hi of[0,1])kinds.forEach((q,k)=>{const L=list.filter((t,i)=>i%3===k&&near(t)===!!hi),m=new THREE.InstancedMesh(shape(q,hi?70:22),mat,L.length);
  L.forEach(([x,y,z,s],i)=>{const w=s*(.85+rnd()*.35);o.position.set(x,y,z);o.scale.set(w*1.15,w*(1+rnd()*.3),w*1.15);o.rotation.y=rnd()*6.28;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,cc.set(tones[Math.floor(rnd()*3)]).multiplyScalar(.85+rnd()*.3))});
  m.castShadow=m.receiveShadow=true;sc.add(m)})}
