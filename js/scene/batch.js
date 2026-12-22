import * as THREE from 'three';

/* 把同材質的面合併成一個網格。uv 以公尺為單位，貼圖才會是真實尺寸。 */
export class Batch{
 constructor(){this.m={}}
 bucket(k){return this.m[k]||(this.m[k]={p:[],n:[],u:[]})}
 /* pts 為凸多邊形頂點，n 是朝外的方向；會自動修正繞向 */
 face(k,pts,n){
  const b=this.bucket(k),[A,B,C]=pts,ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1,flip=x*n[0]+y*n[1]+z*n[2]<0,s=(flip?-1:1)/l;x*=s;y*=s;z*=s;
  const q=flip?[...pts].reverse():pts,h=Math.hypot(x,z),up=Math.abs(y)>.85,tx=h?z/h:1,tz=h?-x/h:0;
  for(let i=1;i<q.length-1;i++)for(const p of[q[0],q[i],q[i+1]]){b.p.push(...p);b.n.push(x,y,z);b.u.push(...(up?[p[0],p[2]]:[p[0]*tx+p[2]*tz,p[1]]))}}
 box(k,x0,y0,z0,x1,y1,z1){
  const f=(a,b,c,d,n)=>this.face(k,[a,b,c,d],n);
  f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);f([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1]);
  f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);f([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0]);
  f([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0]);f([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0])}
 /* 凸多邊形柱體 */
 prism(k,poly,y0,y1,cap=true){
  const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cz=poly.reduce((s,p)=>s+p[1],0)/poly.length;
  poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];this.face(k,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[(a[0]+b[0])/2-cx,0,(a[1]+b[1])/2-cz])});
  if(cap){this.face(k,poly.map(p=>[p[0],y1,p[1]]),[0,1,0]);this.face(k,poly.map(p=>[p[0],y0,p[1]]),[0,-1,0])}}
 /* 圓柱面，法線平滑 */
 cylinder(k,cx,cz,r,y0,y1,seg=48){
  const b=this.bucket(k);for(let i=0;i<seg;i++){const a=i/seg*2*Math.PI,c=(i+1)/seg*2*Math.PI,P=(t,y)=>{b.p.push(cx+r*Math.sin(t),y,cz+r*Math.cos(t));b.n.push(Math.sin(t),0,Math.cos(t));b.u.push(t*r,y)};
   P(a,y0);P(c,y0);P(c,y1);P(a,y0);P(c,y1);P(a,y1)}}
 /* 中空的欄板：外牆、內牆、底板和壓頂 */
 shell(k,poly,y0,y1,cap='mosaic',inside='inner',t=.86){const n=poly.length,cx=poly.reduce((s,p)=>s+p[0],0)/n,cz=poly.reduce((s,p)=>s+p[1],0)/n,q=poly.map(p=>[cx+(p[0]-cx)*t,cz+(p[1]-cz)*t]),V=(p,y)=>[p[0],y,p[1]];
  this.face(k,poly.map(p=>V(p,y0)),[0,-1,0]);this.face(inside,q.map(p=>V(p,y0+.15)),[0,1,0]);
  poly.forEach((a,i)=>{const j=(i+1)%n,b=poly[j],o=[(a[0]+b[0])/2-cx,0,(a[1]+b[1])/2-cz];this.face(k,[V(a,y0),V(b,y0),V(b,y1-.1),V(a,y1-.1)],o);this.face(cap,[V(a,y1-.1),V(b,y1-.1),V(b,y1),V(a,y1)],o);this.face(inside,[V(q[i],y0),V(q[j],y0),V(q[j],y1),V(q[i],y1)],[-o[0],0,-o[2]]);this.face(cap,[V(a,y1),V(b,y1),V(q[j],y1),V(q[i],y1)],[0,1,0])})}
 disc(k,cx,cz,r,y,seg=48){this.face(k,Array.from({length:seg},(_,i)=>[cx+r*Math.sin(i/seg*2*Math.PI),y,cz+r*Math.cos(i/seg*2*Math.PI)]),[0,1,0])}
 mesh(k,mat){const b=this.m[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));
  const e=new THREE.Mesh(g,mat);e.castShadow=e.receiveShadow=true;return e}}

/* 一面牆：u 沿牆水平、v 為高度、w 往室內為正。真的挖洞，不用貼圖畫窗。 */
export class Wall{
 constructor(batch,bars,[ox,oz],[tx,tz],[nx,nz]){Object.assign(this,{batch,bars,ox,oz,tx,tz,nx,nz})}
 at(u,v,w=0){return[this.ox+this.tx*u-this.nx*w,v,this.oz+this.tz*u-this.nz*w]}
 rect(k,u0,u1,v0,v1,w){this.batch.face(k,[this.at(u0,v0,w),this.at(u1,v0,w),this.at(u1,v1,w),this.at(u0,v1,w)],[this.nx,0,this.nz])}
 ext(u0,u1,v0,v1,w0,w1){const a=this.at(u0,v0,w0),b=this.at(u1,v1,w1),m=Math.min,M=Math.max;return[m(a[0],b[0]),v0,m(a[2],b[2]),M(a[0],b[0]),v1,M(a[2],b[2])]}
 box(k,...e){this.batch.box(k,...this.ext(...e))}
 bar(...e){this.bars.push(this.ext(...e))}
 /* 牆片，holes=[{p:[[u,v]…],d:內退深度}] */
 panel(k,u0,u1,v0,v1,holes=[]){
  if(!holes.length)return this.rect(k,u0,u1,v0,v1,0);
  const V=p=>p.map(q=>new THREE.Vector2(q[0],q[1])),c=V([[u0,v0],[u1,v0],[u1,v1],[u0,v1]]),H=holes.map(h=>V(h.p)),all=[...c,...H.flat()];
  for(const t of THREE.ShapeUtils.triangulateShape(c,H))this.batch.face(k,t.map(i=>this.at(all[i].x,all[i].y)),[this.nx,0,this.nz]);
  for(const h of holes){const mu=h.p.reduce((s,q)=>s+q[0],0)/h.p.length,mv=h.p.reduce((s,q)=>s+q[1],0)/h.p.length;
   h.p.forEach((a,i)=>{if(h.open&&!i)return;const b=h.p[(i+1)%h.p.length],du=mu-(a[0]+b[0])/2,dv=mv-(a[1]+b[1])/2;this.batch.face(k,[this.at(a[0],a[1]),this.at(b[0],b[1]),this.at(b[0],b[1],h.d),this.at(a[0],a[1],h.d)],[this.tx*du,dv,this.tz*du])})}}
 /* 玻璃加窗框，cols×rows 分割 */
 window(u0,u1,v0,v1,w,cols=2,rows=1,glass='glass',t=.06){
  this.rect(glass,u0,u1,v0,v1,w);const a=w-.07,b=w+.01;
  this.bar(u0,u1,v0,v0+t,a,b);this.bar(u0,u1,v1-t,v1,a,b);
  for(let i=0;i<=cols;i++){const u=u0+(u1-u0-t)*i/cols;this.bar(u,u+t,v0,v1,a,b)}
  for(let i=1;i<rows;i++){const v=v0+(v1-v0)*i/rows;this.bar(u0,u1,v,v+t,a,b)}}
}
export const rectHole=(u0,u1,v0,v1,d)=>({p:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],d});
export const archHole=(u0,u1,v0,spring,d,seg=10)=>{const r=(u1-u0)/2,c=(u0+u1)/2,p=[[u0,v0],[u1,v0]];for(let i=0;i<=seg;i++){const a=Math.PI*i/seg;p.push([c+r*Math.cos(a),spring+r*Math.sin(a)])}return{p,d}};
