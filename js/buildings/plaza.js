import * as THREE from 'three';
import {Kit,inset} from '../scene/massing.js';
import {plantBushes} from '../scene/site.js';

/* 學校廣場的休憩區和管理學院北側的噴水雕塑。
   廣場依使用者 2026 年 12 月的兩張照片，用反推的相機位置換算座標，誤差約 3 公尺；南側的舞台只看到一角，大小是推估。
   照片裡的聖誕樹、白色帳篷和校慶直幅是臨時的，沒有做。
   雕塑依學校 2026 年 9 月提供給媒體的照片，位置由全媒體大樓帆布和管院玻璃帷幕的相對位置推估，誤差約 4 公尺。 */
export function buildPlaza({plazaTrees,plazaBeds},{sc},{halls:M}){
 const root=new THREE.Group();root.position.y=.5;sc.add(root);
 const k=new Kit({h:1,n:1},root),w=new Kit({h:1,n:1},root),b=k.p,q=(c,p,n)=>b.face(c,p,n),bush=[],bloom=[];
 let seed=53;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const box=(c,x,z,w,d,y0,y1)=>b.box(c,x-w/2,y0,z-d/2,x+w/2,y1,z+d/2);

 /* 樹下的方形花台，和紅褐色石椅圍著的矮灌木 */
 for(const[x,z]of plazaTrees){box('granite',x,z,1.9,1.9,0,.42);box('hedge',x,z,1.7,1.7,.42,.46);for(const[a,c]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])bush.push([x+a,.95,z+c,.62,rnd()<.5?'#4c6634':'#5a7440']);
  for(let i=0;i<34;i++){const a=i*2.4,r=.5+rnd()*1.6;bloom.push([x+Math.cos(a)*r,2.7+rnd()*1.9,z+Math.sin(a)*r,.05+rnd()*.06])}}
 for(const[x,z,w,d]of plazaBeds){box('redbrown',x,z,w-.7,d-.7,0,.42);
  for(const[c,e,l,m]of[[0,-d/2+.2,w,.42],[0,d/2-.2,w,.42],[-w/2+.2,0,.42,d-.84],[w/2-.2,0,.42,d-.84]])box('bench',x+c,z+e,l,m,.38,.5);
  for(const a of[-.38,0,.38])for(const e of[-1,1])box('bench',x+a*w,z+e*(d/2-.2),.28,.32,0,.38);
  for(let u=-w/2+.75;u<w/2-.4;u+=.6)for(let v=-d/2+.7;v<d/2-.4;v+=.6)bush.push([x+u,.98,z+v,.52+rnd()*.12,rnd()<.4?'#7a7a48':'#667a40'])}

 /* 野餐桌和陽傘 */
 for(let i=0;i<7;i++){const x=6.2-i*3.1,z=19.6+i*.35;box('umber',x,z,1.9,.8,.7,.76);for(const s of[-1,1]){box('umber',x,z+s*.78,1.9,.28,.42,.47);
   for(const u of[-.7,.7]){q('umber',[[x+u-.05,0,z+s*.85],[x+u+.05,0,z+s*.85],[x+u+.05,.7,z+s*.15],[x+u-.05,.7,z+s*.15]],[0,.3,s]);q('umber',[[x+u-.05,0,z+s*.85],[x+u-.05,0,z+s*.72],[x+u-.05,.7,z+s*.05],[x+u-.05,.7,z+s*.18]],[-1,0,0])}}
  if(i<5){const X=x+1.5,Z=z+1.3,c=['char','sprout','sprout','white','char'][i],P=t=>[X+1.6*Math.sin(t),2.35,Z+1.6*Math.cos(t)];for(let j=0;j<8;j++){const a=j*Math.PI/4;for(const n of[1,-1])q(c,[P(a),P(a+Math.PI/4),[X,2.95,Z]],[0,n,0])}box('steel',X,Z,.06,.06,0,2.95);box('granite',X,Z,.5,.5,0,.12)}}

 /* 涼亭：深色木柱、四角攢尖的深色瓦頂 */
 {const x=-10.5,z=28,p=[[x-3,z-3],[x+3,z-3],[x+3,z+3],[x-3,z+3]],e=inset(p,-.8);k.ring('ash',p,p,0,.3,[1,0]);k.flat('ash',p,.3);
  for(const[a,c]of inset(p,.25))box('umber',a,c,.28,.28,.3,3);for(const s of[-1,1]){box('umber',x,z+s*2.75,5.6,.16,2.7,2.95);box('umber',x+s*2.75,z,.16,5.6,2.7,2.95);box('umber',x,z+s*2.5,5,.4,.7,.78)}
  k.ring('dark',e,e,2.9,3.05,[1,0]);k.flat('umber',e,2.9,-1);k.ring('dark',e,inset(p,2.6),3.05,5,[1,1]);k.flat('dark',inset(p,2.6),5)}

 /* 八風舞台：木地板、黑白直條格柵、白色斜頂 */
 {const x0=9,x1=19.5,z0=28,z1=37,H=.6;b.box('woodL',x0,0,z0,x1,H,z1);for(const[z,s]of[[z0,1],[z1,-1]])for(let x=x0,i=0;x<x1;x+=.42,i++)if(s<0||x>x1-3)b.box(i%2?'dark':'pale',x,H,z-.06,x+.2,3.3,z+.06);
  for(let z=z0,i=0;z<z1;z+=.42,i++)b.box(i%2?'dark':'pale',x1-.06,H,z,x1+.06,3.3,z+.2);for(const x of[x0+.2,x1-.2])for(const z of[z0+.2,z1-.2])box('steel',x,z,.16,.16,H,3.6);
  const R=[[x0-.8,3.5,z1+.8],[x1+.5,3.9,z1+.8],[x1+.5,3.9,z0-.8],[x0-.8,3.5,z0-.8]];q('membrane',R,[0,1,0]);q('membraneB',R.map(p=>[p[0],p[1]-.12,p[2]]),[0,-1,0]);for(let i=0;i<4;i++){const a=R[i],c=R[(i+1)%4];q('steel',[a,c,[c[0],c[1]-.15,c[2]],[a[0],a[1]-.15,a[2]]],[(a[0]+c[0])/2-14,0,(a[2]+c[2])/2-32.5])}
  for(let i=0;i<3;i++)b.box('ash',x0-.35*(i+1),0,z0+1,x0-.35*i,H-.2*(i+1)+.05,z1-1)}

 /* ── 管理學院北側：八角水盆、鏡面球和環繞的金屬圓環 ── */
 {const X=101,Z=233,Y=-.25,oct=(r,o=.3927)=>Array.from({length:8},(_,i)=>[X-r*Math.cos(o+i*Math.PI/4),Z-r*Math.sin(o+i*Math.PI/4)]),A=oct(2.1),I=oct(1.75);
  w.p.disc('granL',X,Z,6.4,Y+.02,40);w.p.cylinder('slate',X,Z,4.6,Y,Y+.04,40);w.p.disc('slate',X,Z,4.6,Y+.04,40);w.p.disc('granL',X,Z,4.25,Y+.05,40);
  for(const p of w.faces(A))p.rect('jet',0,p.L,Y,Y+.62,0);w.ring('jet',A,I,Y+.62,Y+.62,[0,1]);w.ring('jet',I,I,Y+.4,Y+.62,[-1,0]);w.flat('g_deep',I,Y+.5);
  /* 四段弧形黑石椅 */
  for(let s=0;s<4;s++)for(let i=0;i<3;i++){const a=s*Math.PI/2+.35+i*.3,c=a+.28,P=(t,r)=>[X+Math.cos(t)*r,Z+Math.sin(t)*r];w.p.prism('jet',[P(a,4.9),P(c,4.9),P(c,5.5),P(a,5.5)],Y,Y+.45)}
  const hoop=(R,cy,tilt,yaw,r=.045,n=36)=>{const V=t=>{const x=R*Math.cos(t),y=R*Math.sin(t)*Math.cos(tilt),z=R*Math.sin(t)*Math.sin(tilt);return[X+x*Math.cos(yaw)+z*Math.sin(yaw),cy+y,Z-x*Math.sin(yaw)+z*Math.cos(yaw)]};
   for(let i=0;i<n;i++){const a=V(i/n*6.2832),c=V((i+1)/n*6.2832),m=[(a[0]+c[0])/2-X,(a[1]+c[1])/2-cy,(a[2]+c[2])/2-Z],l=Math.hypot(...m),o=m.map(v=>v/l*r),d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],e=[d[1]*o[2]-d[2]*o[1],d[2]*o[0]-d[0]*o[2],d[0]*o[1]-d[1]*o[0]],f=Math.hypot(...e),s=e.map(v=>v/f*r),C=[o,s,o.map(v=>-v),s.map(v=>-v)];
    for(let j=0;j<4;j++){const g=C[j],h=C[(j+1)%4];w.p.face('chrome',[a.map((v,x)=>v+g[x]),c.map((v,x)=>v+g[x]),c.map((v,x)=>v+h[x]),a.map((v,x)=>v+h[x])],g.map((v,x)=>v+h[x]))}}};
  const C=Y+1.75;hoop(1.65,C,0,.3);hoop(1.65,C,0,1.87);hoop(1.5,C,Math.PI/2,0,.07);hoop(1.42,C-.06,Math.PI/2,0,.04);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.98,32,20),new THREE.MeshStandardMaterial({color:0xc9d2d8,metalness:.95,roughness:.12,envMap:M.glass.envMap,envMapIntensity:1.3}));ball.position.set(X,C-.12,Z);ball.castShadow=true;root.add(ball);
  var near=[ball]}

 for(let n=b.m.membraneB.n,i=1;i<n.length;i+=3)n[i]=1;
 const out=[],deep=k.mesh(false,M.wall),orb=w.mesh(false,M.wall),gl=w.mesh(true,M.glass);for(const m of[deep,orb,gl])m.userData={};
 {const g=new THREE.OctahedronGeometry(1,0),m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xb0638f,roughness:.9}),bloom.length),o=new THREE.Object3D();bloom.forEach(([x,y,z,s],i)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});sc.add(m);out.push(m)}
 out.push(plantBushes(sc,bush,rnd));
 return{fine:[[-15,5,out,200],[-15,5,[deep],340],[101,233,[...near,orb,gl],320]],presets:{plaza:{eye:[-54.2,2.6,-4.3],look:[-5,9.5,2],fov:52},orb:{eye:[112,2.2,229.5],look:[98,3.6,234.5],fov:58,near:3,half:30}}}}
