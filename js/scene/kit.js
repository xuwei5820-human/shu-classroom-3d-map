import * as THREE from 'three';

/* 幾何構件。 */
export const walls=(poly,h,bay)=>{let a=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];a+=p[0]*q[1]-q[0]*p[1]});const pts=a>0?[...poly].reverse():poly,v=[],u=[];
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/bay));
   v.push(p[0],0,p[1],q[0],0,q[1],q[0],h,q[1],p[0],0,p[1],q[0],h,q[1],p[0],h,p[1]);u.push(0,0,n,0,n,1,0,0,n,1,0,1)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
export const flat=(poly,y=0)=>{const s=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,y,0);return g};
export const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
