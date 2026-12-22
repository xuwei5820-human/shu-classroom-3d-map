import * as THREE from 'three';
import {std} from './materials.js';
import {walls,flat,box} from './kit.js';

/* 其他大樓的簡化量體；有細節模型的大樓（b.detail）跳過。b.m[樓層] 存該層網格，99 是屋頂裝飾。 */
export function buildMassing({B,byId},{LOOK},put){
 const pick=[];
 for(const b of B){const L=LOOK[b.look];b.m={};b.top=b.n*b.h;if(b.detail)continue;
  const one=(poly,f,y)=>{const w=put(walls(poly,b.h,L.bay),L.mw,y,{castShadow:true,receiveShadow:true}),c=put(flat(poly,b.h),L.mr,y,{castShadow:true,receiveShadow:true});
   for(const e of[w,c]){e.userData={b,f,mat:e.material};(b.m[f]=b.m[f]||[]).push(e);if(f>0)pick.push(e)}};
  for(let f=1;f<=b.n;f++)one(b.poly,f,(f-1)*b.h);
  if(b.low)for(let f=1;f<=(b.lowN||1);f++)one(b.low,f,(f-1)*b.h);
  for(let f=1;f<=(b.base||0);f++){one(b.poly,-f,-f*b.h);b.m[-f].forEach(e=>{e.visible=false;e.castShadow=false})}
  b.top=b.n*b.h}
 /* 屋頂與特徵 */
 const deco=(b,g,m,x,y,z)=>{const e=put(g,m,y,{castShadow:true});e.position.x=x;e.position.z=z;e.userData={b,f:b.n+1,mat:m};(b.m[99]=b.m[99]||[]).push(e);return e};
 {const a=byId.A;deco(a,box(22,5,44),std(0xe3e4e2),a.cx+2,a.top+2.5,a.cz);
  const w=byId.W,c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#f3f0ea';g.fillRect(0,0,512,96);g.fillStyle='#a8322c';g.font='900 64px "Noto Sans TC","Noto Sans CJK TC",sans-serif';g.textAlign='center';g.fillText('世 界 大 廈',256,72);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const [p1,p2]=w.features.sign,sg=deco(w,new THREE.PlaneGeometry(20,3.8),std(0xffffff,{map:t,side:THREE.DoubleSide}),(p1[0]+p2[0])/2,w.top+2.3,(p1[1]+p2[1])/2);sg.rotation.y=-Math.atan2(p2[1]-p1[1],p2[0]-p1[0]);
  const o=byId.OM,q=o.poly;const bn=deco(o,new THREE.PlaneGeometry(9,20),std(0x1583a8,{side:THREE.DoubleSide}),(q[2][0]+q[3][0])/2,16,(q[2][1]+q[3][1])/2+.4);bn.rotation.y=-Math.atan2(q[2][1]-q[3][1],q[2][0]-q[3][0])}
 return pick}
