import * as THREE from 'three';
import {std,plain} from './materials.js';

/* 幾何構件。 */
export const walls=(poly,h,bay)=>{let a=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];a+=p[0]*q[1]-q[0]*p[1]});const pts=a>0?[...poly].reverse():poly,v=[],u=[];
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/bay));
   v.push(p[0],0,p[1],q[0],0,q[1],q[0],h,q[1],p[0],0,p[1],q[0],h,q[1],p[0],h,p[1]);u.push(0,0,n,0,n,1,0,0,n,1,0,1)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
export const flat=(poly,y=0)=>{const s=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,y,0);return g};
export const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);

/* 把不會動、也不會單獨隱藏的小網格合併，減少繪製次數。
   只有顏色的材質改記在頂點上，全部併成一個；有貼圖的只跟同材質合併。畫面和合併前相同。 */
let tint;
export function settle(sc,list){
 const sets=new Map();
 for(const e of list){const k=(plain(e.material)?'':e.material.uuid)+e.castShadow+e.receiveShadow;if(!sets.has(k))sets.set(k,[]);sets.get(k).push(e)}
 for(const L of sets.values()){if(L.length<2)continue;const flatCol=plain(L[0].material),out={position:[],normal:[],[flatCol?'color':'uv']:[]};
  for(const e of L){e.updateMatrix();const g=(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix),{r,g:gr,b}=e.material.color;
   for(const k in out)if(k!=='color')for(const v of g.attributes[k].array)out[k].push(v);
   if(flatCol)for(let i=g.attributes.position.count;i--;)out.color.push(r,gr,b);
   sc.remove(e);e.geometry.dispose()}
  const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,new THREE.Float32BufferAttribute(out[k],k==='uv'?2:3));
  const m=new THREE.Mesh(g,flatCol?tint||(tint=std(0xffffff,{vertexColors:true})):L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=L[0].receiveShadow;sc.add(m)}}
