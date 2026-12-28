import * as THREE from 'three';
import {Batch,Wall} from './batch.js';
import {lettering} from './textures.js';
import {HALLS} from '../buildings/halls.js';

/* 舍我樓以外各棟的共用做法。
   每棟合併成「牆」和「玻璃」兩個網格，顏色寫在頂點上，全校共用同一組材質。
   PAL：[顏色, 貼圖倍率]。1 是 10 公分小磚，.15 約 70 公分石板，0 是素面。g_ 開頭是玻璃。 */
const PAL={
 salmon:['#c6907e',1],salmonD:['#a97a6a',0],white:['#dedcd6',0],tileW:['#dddbd4',1],whiteP:['#d8d6cf',.15],pale:['#d3cfc5',0],stone:['#cac7bf',.15],grey:['#a3a5a5',.15],
 steel:['#85898a',0],frame:['#cfcfcb',0],brown:['#5c4739',0],beige:['#bfa27a',1],umber:['#554c48',0],brick:['#95685a',1],red:['#8f3f37',0],roofred:['#94584a',0],deck:['#96928a',.3],
 brownM:['#86695b',1],dark:['#3d3f40',0],shade:['#8c8a84',0],porch:['#8b857b',.15],navy:['#2f3b52',0],green:['#4f7065',0],sky:['#4f8797',0],sea:['#33657f',0],ac:['#bfc1c0',0],
 char:['#4a4c4f',.3],slate:['#6a6d70',0],ash:['#b9b8b3',.3],taupe:['#96877a',.3],pinkt:['#a97f78',1],blush:['#c0a9a3',1],wheat:['#c2b08d',.3],tin:['#64806f',0],steelb:['#5f7886',0],conc:['#96918a',.3],hedge:['#4a5a35',0],
 granite:['#7b7870',.3],omW:['#c8beb4',1],omF:['#7a828d',0],podium:['#c4b3aa',0],cream:['#d3c1a6',0],gold:['#b88f5a',.3],panel:['#9a9fa1',.3],maroon:['#6b3446',0],rockpink:['#cbaca2',0],palm:['#5f7a45',0],mesh:['#4b9468',0],banT:['#3478a6',0],banM:['#45a6cc',0],banB:['#35557a',0],brickO:['#aa765c',1],bronze:['#675b43',0],ochre:['#b08a35',0],slab:['#8d8a83',.35],
 greyT:['#94979b',1],greyL:['#cfd0cf',1],brickL:['#c28c6c',1],pinkL:['#b48d80',1],mosaicG:['#7f7e7b',1],redbrown:['#6e3f37',1],rose:['#a9707a',0],rosed:['#94506a',0],rosered:['#97434a',0],orange:['#a95a3c',0],blueS:['#4d6c8a',0],skyL:['#86a0ab',0],violet:['#4a4462',0],road:['#5b5b5a',0],
 tileP:['#c5a79f',.6],tileQ:['#cdc5b6',.6],tileD:['#626366',.6],paver:['#a5877a',1],lawn:['#6a7a45',0],globe:['#cdb06a',0],
 terra:['#b2988a',0],terraD:['#998275',0],plaque:['#a8978f',0],mint:['#a5c2bc',0],mold:['#8b857b',0],creamR:['#c4bda9',.3],sage:['#aaa99b',0],pv:['#36445c',.2],
 ochreL:['#c3a266',0],bench:['#8d6a60',.3],paveG:['#b9a59a',.6],terrace:['#a87362',1],sprout:['#a9b77e',0],jet:['#23262d',0],chrome:['#b9c0c4',0],redA:['#7f423d',0],concL:['#ada292',0],granL:['#c4beb2',.3],woodL:['#a98a68',0],woodD:['#8a6c4e',0],woodR:['#8d5138',0],railB:['#54433a',0],membrane:['#eceae3',0],membraneB:['#cfccc3',0],panelW:['#e3e2dd',0],seam:['#c4c3be',0],tinB:['#a7b3b5',0],tinD:['#93a0a3',0],
 postR:['#a4474d',0],postD:['#8c3a45',0],postG:['#4f8263',0],navyB:['#40608f',0],cope:['#8a5f50',0],inox:['#c1bfbb',0],awn:['#82898a',0],frost:['#e2efff',0],
 /* 郵局 */
 poWall:['#86817e',2.5],poSeam:['#59575b',0],poHood:['#443230',0],poSil:['#a9acad',0],poLil:['#9f93ad',0],poAwn:['#7a7b7c',0],poGrate:['#6f7376',0],poIron:['#454a52',0],poPane:['#8fa39f',0],
 /* 7-ELEVEN */
 svW:['#86817e',1.8],svU:['#a9b6b1',0],svL:['#e6e4de',0],svF:['#aab7b2',0],svP:['#78655a',0],svQ:['#665449',0],svK:['#50443d',0],svO:['#d9683f',0],svG:['#48a873',0],svD:['#66383a',0],svI:['#a98a5e',0],svT:['#94734f',.6],svS:['#6a655a',.6],svC:['#a39d90',1.6],
 g_svR:['#c4965a',.489],g_svL:['#f3ead8',.489],g_svY:['#bd9b60',.489],
 /* 行政大樓東端、圖書館入口 */
 axO:['#b77b5d',0],axJ:['#83503d',0],axR:['#7b4338',0],axS:['#54433f',0],axU:['#345149',0],axC:['#c3b183',0],axB:['#aaaea7',0],axN:['#546f85',0],axG:['#3f4a4b',0],axK:['#97705c',1],
 /* 舍我樓中庭 */
 ctBrA:['#c08463',0],ctBrB:['#b19472',0],ctBrC:['#a08669',0],ctBrD:['#c99a76',0],ctJoint:['#a39584',0],ctGlobe:['#dcd3a4',0],ctPipe:['#a79d83',0],ctRoof:['#b28e6c',0],ctPlinth:['#c0ab93',1],ctCeil:['#ddd6c6',0],ctBand:['#c3cccb',.5],
 ctStone:['#b3a993',.3],ctSoil:['#4d4a35',0],ctLeaf:['#5c7a45',0],ctFrond:['#7d7a55',0],ctPalm:['#66795a',0],ctPalmB:['#5a6d4d',0],ctTrunk:['#6e6353',0],ctRed:['#9c3541',0],ctSling:['#8d8055',0],
 /* 舍我樓穿廊和正門 */
 frSoff:['#bdbfbd',0],frPlank:['#a5835d',0],frPlankD:['#947350',0],frOrange:['#c08a3e',0],frGreen:['#6f9450',0],frBlue:['#7698a9',0],frAlu:['#6c665c',0],frYel:['#dac95e',0],frYelD:['#b5a24a',0],frBand:['#c2c2bb',.5],frStep:['#66655f',.3],frCeil:['#94969a',0],frCeilD:['#505256',0],
 g_teal:['#54807d'],g_sky:['#769f9d'],g_deep:['#3a5f5d'],g_dark:['#394246'],g_grey:['#647977'],g_brown:['#5b5853']};

const BLIND=new THREE.Color('#a9aba3'),P2=a=>[a[0],a[2]];
export const bays=(a,c,w)=>{const n=Math.max(1,Math.round((c-a)/w));return Array.from({length:n},(_,i)=>[a+(c-a)*i/n,a+(c-a)*(i+1)/n])};
/* 順時針輪廓往內縮 d（負值是往外擴） */
export const inset=(p,d)=>p.map((q,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],N=(s,e)=>{const l=Math.hypot(e[0]-s[0],e[1]-s[1]);return[(e[1]-s[1])/l,-(e[0]-s[0])/l]},m=N(a,q),n=N(q,c),k=d/(1+m[0]*n[0]+m[1]*n[1]);return[q[0]-(m[0]+n[0])*k,q[1]-(m[1]+n[1])*k]});

/* 任意方向的一面牆。u 由觀看者的左邊往右，v 是高度，w 往室內為正。 */
class Face extends Wall{
 constructor(b,q,r){const L=Math.hypot(r[0]-q[0],r[1]-q[1]),tx=(q[0]-r[0])/L,tz=(q[1]-r[1])/L;super(b,null,r,[tx,tz],[-tz,tx]);this.L=L}
 quad(k,p,n){this.batch.face(k,p.map(q=>this.at(...q)),[this.tx*n[0]+this.nx*n[2],n[1],this.tz*n[0]+this.nz*n[2]])}
 box(k,u0,u1,v0,v1,w0,w1,back){
  this.quad(k,[[u0,v0,w0],[u1,v0,w0],[u1,v1,w0],[u0,v1,w0]],[0,0,1]);if(back)this.quad(k,[[u0,v0,w1],[u1,v0,w1],[u1,v1,w1],[u0,v1,w1]],[0,0,-1]);
  this.quad(k,[[u0,v0,w0],[u0,v0,w1],[u0,v1,w1],[u0,v1,w0]],[-1,0,0]);this.quad(k,[[u1,v0,w0],[u1,v0,w1],[u1,v1,w1],[u1,v1,w0]],[1,0,0]);
  this.quad(k,[[u0,v1,w0],[u1,v1,w0],[u1,v1,w1],[u0,v1,w1]],[0,1,0]);this.quad(k,[[u0,v0,w0],[u1,v0,w0],[u1,v0,w1],[u0,v0,w1]],[0,-1,0])}
 /* 內凹的窗：窗洞側面、玻璃、窗框 */
 win(u0,u1,v0,v1,{d=.22,cols=2,rows=1,g='g_teal',fr='frame',rev,t=.07}={}){
  if(rev){this.quad(rev,[[u0,v0,0],[u1,v0,0],[u1,v0,d],[u0,v0,d]],[0,1,0]);this.quad(rev,[[u0,v1,0],[u1,v1,0],[u1,v1,d],[u0,v1,d]],[0,-1,0]);
   this.quad(rev,[[u0,v0,0],[u0,v0,d],[u0,v1,d],[u0,v1,0]],[1,0,0]);this.quad(rev,[[u1,v0,0],[u1,v0,d],[u1,v1,d],[u1,v1,0]],[-1,0,0])}
  /* 寬窗一格一片玻璃，明暗才會每格不同；格子很多的大窗連橫向也分 */
  const nu=cols>2?cols:1,nv=rows>3?rows:1;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)this.rect(g,u0+(u1-u0)*i/nu,u0+(u1-u0)*(i+1)/nu,v0+(v1-v0)*j/nv,v0+(v1-v0)*(j+1)/nv,d);const w=d-.05;
  for(let i=0;i<=cols;i++){const u=u0+(u1-u0-t)*i/cols;this.rect(fr,u,u+t,v0,v1,w)}
  for(let i=0;i<=rows;i++){const v=v0+(v1-v0-t)*i/rows;this.rect(fr,u0,u1,v,v+t,w)}}
 /* 一整排窗。holes=[[左,右,個別設定]…]，a、c 是窗的下緣和上緣 */
 row(k,u0,u1,v0,v1,holes,a,c,o){
  if(a>v0)this.rect(k,u0,u1,v0,a,0);if(v1>c)this.rect(k,u0,u1,c,v1,0);let p=u0;
  for(const[s,e,x]of holes){if(s>p)this.rect(k,p,s,a,c,0);this.win(s,e,a,c,{rev:k,...o,...x});p=e}
  if(u1>p)this.rect(k,p,u1,a,c,0)}
 /* 在牆面座標上圈一塊長方形平面，給屋頂量體和電梯塔用 */
 plan(u0,u1,w0,w1){return[[u0,w1],[u1,w1],[u1,w0],[u0,w0]].map(([u,w])=>P2(this.at(u,0,w)))}}

export class Kit{
 constructor(b,root){Object.assign(this,{b,root,p:new Batch(),signs:[],vols:[],more:[],h:b.h,y0:b.y0||0,top:(b.y0||0)+b.n*b.h})}
 /* y0：1 樓比馬路高多少 */
 y(f){return this.y0+(f-1)*this.h}
 /* 選樓層時 other 這塊保持完整，不跟 poly 一起切。分界面取兩塊輪廓中間 */
 apart(poly,other){const mid=p=>p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),a=mid(poly),c=mid(other),l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=[(c[0]-a[0])/l,(c[1]-a[1])/l],on=q=>q[0]*n[0]+q[1]*n[1];
  this.keep=[...n,-(Math.max(...poly.map(on))+Math.min(...other.map(on)))/2]}
 /* 近看才畫的細節：另開一份構件，鏡頭離 (x,z) 超過 far 公尺就不畫。要用它自己的 faces() 取牆面 */
 detail(x,z,far=200,shadow=true){const d=new Kit(this.b,this.root);this.more.push({d,x,z,far,shadow});return d}
 faces(poly){return poly.map((q,i)=>new Face(this.p,q,poly[(i+1)%poly.length]))}
 /* 這塊輪廓包含 f0 到 f1 樓，選樓層時用 */
 vol(poly,f0,f1){this.vols.push({poly,f0,f1});return this.faces(poly)}
 flat(k,poly,y,up=1){for(const t of THREE.ShapeUtils.triangulateShape(poly.map(q=>new THREE.Vector2(...q)),[]))this.p.face(k,t.map(i=>[poly[i][0],y,poly[i][1]]),[0,up,0])}
 ring(k,a,c,y0,y1,n){a.forEach((q,i)=>{const j=(i+1)%a.length,r=a[j],l=[r[1]-q[1],-(r[0]-q[0])],m=Math.hypot(...l);this.p.face(k,[[q[0],y0,q[1]],[r[0],y0,r[1]],[c[j][0],y1,c[j][1]],[c[i][0],y1,c[i][1]]],[l[0]/m*n[0],n[1],l[1]/m*n[0]])})}
 /* 平屋頂加女兒牆 */
 roof(k,poly,y,par=.9){const q=inset(poly,.28);this.ring(k,poly,poly,y,y+par,[1,0]);this.ring(k,poly,q,y+par,y+par,[0,1]);this.ring(k,q,q,y,y+par,[-1,0]);this.flat('deck',q,y+.03)}
 /* 往外挑的屋簷：斜底加厚板 */
 eave(k,poly,y,out,thick,rise=.3){const q=inset(poly,-out);this.ring(k,poly,q,y-rise,y,[.2,-1]);this.ring(k,q,q,y,y+thick,[1,0]);this.ring(k,q,poly,y+thick,y+thick,[0,1]);this.flat('deck',poly,y+thick)}
 tank(F,u,w,y,r=1.1){const[x,,z]=F.at(u,0,w);this.p.cylinder('ac',x,z,r,y,y+2,12);this.p.disc('ac',x,z,r,y+2,12)}
 acs(F,u,w,y,n){for(let i=0;i<n;i++)F.box('ac',u+i*1.6,u+i*1.6+1.2,y,y+1.3,w,w+.8,true)}
 /* 屋頂太陽能板：n 排，每排前低後高。位置和排數對照衛星影像目測 */
 pv(F,u0,u1,w0,w1,y,n){const d=(w1-w0)/n;for(let i=0;i<n;i++){const a=w0+i*d,c=a+d*.84;F.quad('pv',[[u0,y+.4,a],[u1,y+.4,a],[u1,y+.85,c],[u0,y+.85,c]],[0,1,0]);
  F.quad('steel',[[u0,y,a],[u1,y,a],[u1,y+.4,a],[u0,y+.4,a]],[0,0,1]);F.quad('slate',[[u0,y,c],[u1,y,c],[u1,y+.85,c],[u0,y+.85,c]],[0,0,-1])}}
 /* 屋頂上的小屋 */
 hut(F,u0,u1,w0,w1,y,h,wall='pale',top='deck'){const p=F.plan(u0,u1,w0,w1);for(const w of this.faces(p))w.rect(wall,0,w.L,y,y+h,0);this.flat(top,p,y+h)}
 /* 玻璃電梯塔 */
 lift(poly,H,post,step=3.4){for(const F of this.faces(poly)){F.rect('g_deep',.45,F.L-.45,0,H,.1);F.rect(post,0,.45,0,H,0);F.rect(post,F.L-.45,F.L,0,H,0);for(let v=step;v<H-.5;v+=step)F.rect(post,.45,F.L-.45,v-.2,v+.2,.02);F.rect('frame',F.L/2-.04,F.L/2+.04,0,H,.06)}}
 /* 立體字的位置；down 是直書。s 是字高、gap 是字距（公尺） */
 sign(F,text,{u,v,w=-.06,s=1,gap=s*1.15,color='#9c2a26',down,font='700 200px "DFKai-SB","BiauKai","KaiTi","Noto Serif TC",serif'}){
  const T=[...text],n=T.length,px=256*gap/(s*1.15),W=down?256:px*n,H=down?px*n:256,m=s*1.15/256,
  map=lettering(W,H,color,g=>{g.font=font;T.forEach((c,i)=>down?g.fillText(c,128,px*(i+.5)):g.fillText(c,px*(i+.5),128))}),
  e=new THREE.Mesh(new THREE.PlaneGeometry(W*m,H*m),new THREE.MeshStandardMaterial({map,alphaTest:.4,roughness:.6}));
  e.position.set(...F.at(u,v,w));e.rotation.y=Math.atan2(F.nx,F.nz);e.userData={b:this.b,y1:v+H*m/2};this.root.add(e);this.signs.push(e);return e}
 mesh(glass,mat){const P=[],N=[],U=[],C=[],c=new THREE.Color();
  for(const k in this.p.m){if(k.startsWith('g_')!==glass)continue;const q=this.p.m[k],[hex,s=1]=PAL[k];c.set(hex);for(const v of q.p)P.push(v);for(const v of q.n)N.push(v);for(const v of q.u)U.push(glass||s?v*s:.02);
   if(!glass){for(let i=0;i<q.p.length;i+=3)C.push(c.r,c.g,c.b);continue}
   /* 每片玻璃明暗略有不同，少數像拉上窗簾；整片帷幕（g_sky）的差別較小。同一片的三角形都從同一個頂點開始 */
   const calm=k==='g_sky';let r=1,g=0,at='';for(let i=0;i<q.p.length;i+=9){const id=q.p[i]+','+q.p[i+1]+','+q.p[i+2];
    if(id!==at){at=id;const h=Math.sin(q.p[i]*12.9898+q.p[i+1]*37.719+q.p[i+2]*78.233)*43758.5453,x=h-Math.floor(h);r=calm?.92+.16*(x*7%1):.8+.4*(x*7%1);g=x>(calm?.96:.88)?calm?.25:.42:0}
    for(let j=0;j<3;j++)C.push(c.r*r+(BLIND.r-c.r*r)*g,c.g*r+(BLIND.g-c.g*r)*g,c.b*r+(BLIND.b-c.b*r)*g)}}
  const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  const e=new THREE.Mesh(g,mat);e.castShadow=e.receiveShadow=true;e.userData={b:this.b};this.root.add(e);return e}}

/* 把一份構件和它的近看細節變成網格。回傳近看細節的清單 [x,z,網格,距離]，格式同 index.js 的 fine */
export const finish=(k,M,main=()=>{})=>{const two=d=>[false,true].filter(g=>Object.keys(d.p.m).some(c=>c.startsWith('g_')===g)).map(g=>d.mesh(g,g?M.glass:M.wall));
 for(const e of two(k))main(e);
 return k.more.map(({d,x,z,far,shadow})=>{const L=two(d);for(const e of L)e.castShadow=shadow;return[x,z,[...L,...d.signs],far]})};

export function buildMassing({B},{halls:M,HOT,HOTX,HOTS,GHOST},{sc},pick){
 const root=new THREE.Group(),mark=new THREE.Group(),Y=.25,all=new Map(),fine=[];root.position.y=Y;root.add(mark);sc.add(root);
 for(const b of B){b.top=b.y0+b.n*b.h;if(b.detail)continue;const k=new Kit(b,root);HALLS[b.id](k);
  k.wall=k.mesh(false,M.wall);k.glass=k.mesh(true,M.glass);k.p=null;pick.push(k.wall,k.glass);all.set(b,k);
  /* 大樓外的坡道和店面：選樓層時不剖開、不隱藏 */
  if(k.base){fine.push(...finish(k.base,M,e=>pick.push(e)));k.base=null}}
 const slab=(poly,y0,y1,mat,o)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(q=>new THREE.Vector2(q[0],-q[1]))),{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);const e=new THREE.Mesh(g,mat);e.position.y=y0;Object.assign(e,o);mark.add(e)};
 /* 選樓層：切開上方、亮起該層、上方留半透明輪廓。做法和舍我樓一致 */
 const select=(sel,boxed)=>{for(const e of mark.children)e.geometry.dispose();mark.clear();
  for(const k of all.values()){k.wall.material=M.wall;k.glass.material=M.glass;for(const s of[k.wall,k.glass,...k.signs])s.visible=true}
  const k=sel&&all.get(sel.b),f=sel&&sel.f;if(!k||!f)return;const h=k.h,y0=k.y0;
  if(f<0){for(const s of[k.wall,k.glass,...k.signs])s.visible=false;for(const{poly,f0,f1}of k.vols)slab(poly,y0+(f0-1)*h,y0+f1*h,GHOST);slab(k.b.poly,y0+f*h,y0+(f+1)*h-.2,HOTX,{renderOrder:5});return}
  M.clip.constant=y0+f*h+Y;const[nx,nz,d]=k.keep||[1,0,-1e6];M.keep.normal.set(nx,0,nz);M.keep.constant=d;k.wall.material=M.wallCut;k.glass.material=M.glassCut;for(const s of k.signs)s.visible=s.userData.y1<=y0+f*h;
  for(const{poly,f0,f1}of k.vols){if(f>=f0&&f<=f1)slab(inset(poly,.5),y0+(f-1)*h+.06,y0+f*h-.25,boxed?HOTS:HOT);if(f1>f)slab(poly,y0+Math.max(f,f0-1)*h+.05,y0+f1*h,GHOST)}};
 const night=on=>{for(const m of[M.glass,M.glassCut])m.emissiveIntensity=on?.75:0};
 return{select,night,fine}}
