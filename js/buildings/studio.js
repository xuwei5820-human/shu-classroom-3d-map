import * as THREE from 'three';
import {Batch,Wall} from '../scene/batch.js';
import {grid,brick,netting,banner} from '../scene/textures.js';
import {std} from '../scene/materials.js';

/* 廣電大樓現況：整棟包綠色帆布的施工外觀，照使用者 2026-12 提供的現場照片重建。
   照片只拍到朝八方廣場的北面，其他三面沿用同樣的帆布；高度依鷹架格數換算，屬估計。 */
export function buildStudio([poly],{sc},pick){
 const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),xm=poly[4][0],zm=poly[5][1];
 const TOP=28,b=new Batch(),bars=[],root=new THREE.Group(),D={side:THREE.DoubleSide};root.position.y=.5;sc.add(root);
 const M={net:std(0xffffff,{map:netting(),roughness:.7,...D}),fan:std(0xffffff,{...grid(['#5f8773','#68917c','#577d6a'],'#33493f',8),...D}),
  fence:std(0xffffff,{map:brick(['#b9705a','#c07a62','#ad6652','#c58870'],'#d8b7a5',5,14).map}),frame:std(0x8d9291,{metalness:.4,roughness:.5}),concrete:std(0x9a968d),dark:std(0x3a3b3c,D),
  board:std(0xe4e6e0,{roughness:.4}),p1:std(0x7d2338),p2:std(0x8fb8a4),p3:std(0xc9a86a),grass:std(0x5f7a45)};
 const W=[[[x0,z0],[-1,0],[0,-1],x1-x0,[x1,z0]],[[x1,z0],[0,-1],[1,0],z1-z0,[x1,z1]],[[x0,z0],[0,1],[-1,0],zm-z0,[x0,z0]],[[x0,zm],[1,0],[0,1],xm-x0,[x0,zm]],[[xm,zm],[0,1],[-1,0],z1-zm,[xm,zm]],[[xm,z1],[1,0],[0,1],x1-xm,[xm,z1]]];
 W.forEach(([,t,n,L,o],i)=>{const w=new Wall(b,bars,o,t,n);w.rect('net',0,L,0,TOP,0);
  /* 鷹架立柱與頂端露出的骨架 */
  const k=Math.round(L/1.83);for(let j=0;j<=k;j++){const u=L*j/k;w.bar(u-.03,u+.03,0,TOP+1.5,-.1,-.04)}for(const v of[TOP+.7,TOP+1.4])w.bar(0,L,v,v+.05,-.1,-.05);
  /* 兩道外斜的防護網 */
  if(i<3)for(const v of[8.4,19.6]){b.face('fan',[w.at(-.9,v+1.3,-1.8),w.at(L+.9,v+1.3,-1.8),w.at(L,v,0),w.at(0,v,0)],[n[0],-.5,n[1]]);for(let j=0;j<=k;j+=1){const u=L*j/k;w.bar(u-.03,u+.03,v+1.25,v+1.32,-1.8,0)}w.bar(-.9,L+.9,v+1.28,v+1.34,-1.83,-1.77)}});
 b.box('concrete',x0+.4,TOP-.6,z0+.4,x1-.4,TOP-.2,zm-.4);b.box('concrete',xm+.4,TOP-.6,zm-.4,x1-.4,TOP-.2,z1-.4);b.box('concrete',x1-12,TOP-.2,z0+2,x1-3.5,TOP+2.4,z0+9);
 /* 北面：看板、磚紋圍籬、佈告欄、遮陽傘 */
 const n=new Wall(b,bars,[x1,z0],[-1,0],[0,-1]),L=x1-x0,m=new THREE.Mesh(new THREE.PlaneGeometry(18.5,9.6),std(0xffffff,{map:banner(),roughness:.6}));m.position.set((x0+x1)/2,14.4,z0-.16);m.rotation.y=Math.PI;root.add(m);
 n.box('fence',-.4,L+.4,0,4.1,-1.5,-1.2);n.box('grass',-.4,L+.4,2.95,3.25,-1.62,-1.5);
 for(let i=0,u=.6;u+3.4<L;u+=3.65,i++){n.box('dark',u,u+3.4,.35,2.35,-1.85,-1.5);n.box('board',u+.12,u+3.28,.5,2.2,-1.9,-1.85);[.3,1.3,2.3].forEach((q,j)=>n.box(['p1','p2','p3'][(i+j)%3],u+q,u+q+.78,.7,1.95,-1.93,-1.9))}
 for(let i=0;i<5;i++){const x=x0+4+i*6.2,z=z0-4.6,P=t=>[x+1.65*Math.sin(t),2.35,z+1.65*Math.cos(t)];for(let j=0;j<8;j++)b.face('dark',[P(j*.7854),P(j*.7854+.7854),[x,2.95,z]],[Math.sin(j*.7854+.39),1,Math.cos(j*.7854+.39)]);bars.push([x-.03,0,z-.03,x+.03,2.9,z+.03]);b.cylinder('concrete',x,z,.45,.7,.76,12);b.disc('concrete',x,z,.45,.76,12)}
 for(const k in b.m){const e=b.mesh(k,M[k]);e.castShadow=['net','fan','fence','concrete'].includes(k)||k==='dark';if(k==='net'||k==='fence'){e.userData={site:1};pick.push(e)}root.add(e)}
 const o=new THREE.Object3D(),fr=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M.frame,bars.length);bars.forEach((e,i)=>{o.position.set((e[0]+e[3])/2,(e[1]+e[4])/2,(e[2]+e[5])/2);o.scale.set(e[3]-e[0],e[4]-e[1],e[5]-e[2]);o.updateMatrix();fr.setMatrixAt(i,o.matrix)});root.add(fr);
 const cx=(x0+x1)/2;return{presets:{studio:{eye:[cx+7,2.2,z0-39],look:[cx,15,z0],fov:42}}}}
