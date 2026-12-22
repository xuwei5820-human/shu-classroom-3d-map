/* 路線與定位。步道在 map.js（OpenStreetMap，ODbL）。座標只留在記憶體，不寫入儲存空間，也不傳出去。 */
import {M,FIT,LON,LAT} from './map.js';

const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* 點到線段最近的位置 */
const foot=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1)));return[a[0]+t*x,a[1]+t*z]};
const GAP=4,TOUCH=2.5; /* 不同塊的步道相距 4 公尺內、同一塊相距 2.5 公尺內，視為相連 */
const WALK=65; /* 每分鐘走幾公尺，和小門到管院「250 公尺、4 分鐘」同一個速度 */

/* 推估的連接線。OpenStreetMap 把學校廣場和操場畫成面積，步道走到邊緣就斷了。
   依「穿過學校廣場和操場」的文字走法，把兩端既有的步道接起來；實際走線要現場確認 */
const GATE=[136.5,69.5]; /* 小門，要刷學生證 */
const LINK=[
 [[-36.4,-14.4],[-10,-6],[8,-4]],                /* 舍我樓北側步道 → 學校廣場 */
 [[-36.4,9.2],[-10,2],[8,-4]],                   /* 舍我樓南側步道 → 學校廣場 */
 [[8.4,-22.1],[8,-4]],                           /* 試院路校門 → 學校廣場 */
 [[8,-4],[22,-4],[26.5,-22],[30.6,-26.6]],       /* 學校廣場 → 大禮堂北側階梯 */
 [[-179.5,-5.8],[-184,-10]],                    /* 通識大樓旁 → 圖書館前的階梯 */
 [[38.5,-26.4],[53.3,-26.8]],                    /* 大禮堂北側，兩段階梯之間 */
 [[90.8,-13.9],[100,-2],[133,10.5],[155,28],[149,44],[144,64],GATE], /* 操場 → 智能攝製基地東側 → 小門 */
 [[133,10.5],[166.1,-9.3]]];                     /* 操場 → 傳播大廈前的步道 */

const P=[],E=[];
const node=p=>{let i=P.findIndex(q=>D(q,p)<1.5);return i<0?P.push(p)-1:i};
for(const l of[...M.W.map(w=>w.p),M.tunnel])for(let i=1;i<l.length;i++){const a=node(l[i-1]),b=node(l[i]);if(a!==b)E.push([a,b])}
for(const l of LINK)for(let i=1;i<l.length;i++)E.push([node(l[i-1]),node(l[i]),1]);
const groups=()=>{const r=P.map((_,i)=>i),f=i=>r[i]===i?i:(r[i]=f(r[i]));for(const[a,b]of E)r[f(a)]=f(b);return P.map((_,i)=>f(i))};
const closest=(p,ok)=>{let best=null;for(const e of E){if(!ok(e))continue;const q=foot(p,P[e[0]],P[e[1]]),d=D(p,q);if(!best||d<best.d)best={d,q,e}}return best};
/* 接起小斷點 */
{const deg=P.map(()=>0);for(const[a,b]of E){deg[a]++;deg[b]++}
 for(let i=0,n=P.length;i<n;i++){if(!deg[i])continue;const g=groups(),c=closest(P[i],e=>g[e[0]]!==g[i]);if(c&&c.d<=GAP){const k=P.push(c.q)-1;E.push([k,c.e[0]],[k,c.e[1]],[k,i])}}
 for(let i=0,n=P.length;i<n;i++){if(!deg[i])continue;const c=closest(P[i],e=>e[0]!==i&&e[1]!==i&&D(P[e[0]],P[i])>TOUCH&&D(P[e[1]],P[i])>TOUCH);if(c&&c.d<=TOUCH){const k=P.push(c.q)-1;E.push([k,c.e[0]],[k,c.e[1]],[k,i])}
  for(let j=0;j<i;j++)if(deg[j]&&D(P[i],P[j])<=TOUCH)E.push([i,j])}}
/* 只留最大的一塊，避免把人帶到走不通的地方 */
const G=groups(),size={};for(const g of G)size[g]=(size[g]||0)+1;
const main=+Object.keys(size).sort((a,b)=>size[b]-size[a])[0],on=e=>G[e[0]]===main;
const near=P.map(()=>[]);for(const e of E)if(on(e)){const d=D(P[e[0]],P[e[1]]);near[e[0]].push([e[1],d]);near[e[1]].push([e[0],d])}

const shape=b=>M.B.find(m=>m.n===(b.detail?'舍我樓':b.name));
const inside=(p,g)=>{let c=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const a=g[i],b=g[j];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const wall=(p,m)=>Math.min(...m.p.map(g=>inside(p,g)?0:Math.min(...g.map((q,i)=>D(p,foot(p,q,g[(i+1)%g.length]))))));
export const offCampus=p=>Math.min(...M.B.map(m=>wall(p,m)));

/* 從 from 走到大樓 b 旁邊。回傳路線、公尺數、分鐘數，gap 是路線終點離外牆多遠，guess 表示有走到推估的連接線，card 表示會經過小門 */
export function routeTo(from,b){
 const m=shape(b);if(!m)return null;
 const s=closest(from,on),cost=P.map(()=>Infinity),prev=P.map(()=>-1),done=P.map(()=>false);
 for(const k of s.e)cost[k]=D(s.q,P[k]);
 for(;;){let u=-1;for(let i=0;i<P.length;i++)if(!done[i]&&cost[i]<(u<0?Infinity:cost[u]))u=i;if(u<0)break;done[u]=true;for(const[v,d]of near[u])if(cost[u]+d<cost[v]){cost[v]=cost[u]+d;prev[v]=u}}
 /* 外牆每 2 公尺取一點，找靠近外牆的步道，再挑走最短的那個 */
 const ends=[];for(const g of m.p)g.forEach((q,i)=>{const r=g[(i+1)%g.length],n=Math.ceil(D(q,r)/2);for(let j=0;j<n;j++)ends.push(closest([q[0]+(r[0]-q[0])*j/n,q[1]+(r[1]-q[1])*j/n],on))});
 const least=Math.min(...ends.map(e=>e.d));let best=null;
 for(const e of ends){if(e.d>least+5)continue;
  if(e.e===s.e){const d=D(s.q,e.q);if(!best||d<best.d)best={d,e,k:-1}}
  for(const k of e.e){const d=cost[k]+D(P[k],e.q);if(!best||d<best.d)best={d,e,k}}}
 if(!best||best.d===Infinity)return null;
 const line=[best.e.q];for(let k=best.k;k>=0;k=prev[k])line.unshift(P[k]);line.unshift(s.q);if(s.d>1)line.unshift(from);
 const pts=line.filter((p,i)=>!i||D(p,line[i-1])>.3),length=best.d+s.d,key=(a,b)=>a<b?a+','+b:b+','+a,drawn=new Set(E.filter(e=>e[2]).map(e=>key(e[0],e[1])));
 let guess=false;for(let k=best.k;k>=0&&prev[k]>=0;k=prev[k])if(drawn.has(key(k,prev[k])))guess=true;if(best.e.e[2]||s.e[2])guess=true;
 return{points:pts,length,minutes:Math.max(1,Math.round(length/WALK)),gap:best.e.d,guess,card:pts.slice(1,-1).some(p=>D(p,GATE)<2)}}

/* 單次定位：最多等 10 秒，取手機回報最準的一筆就停止。做法和 gps-test 相同 */
export function locate(){
 let stop=()=>{};
 const done=new Promise((ok,no)=>{
  if(!isSecureContext||!navigator.geolocation)return no({code:0});
  let id=null,first=0,best=null,timer=0,over=false;
  const end=e=>{if(over)return;over=true;if(id!=null)navigator.geolocation.clearWatch(id);clearTimeout(timer);best?ok(best):no(e||{code:3})};
  stop=()=>{best=null;end({code:-1})};
  id=navigator.geolocation.watchPosition(({coords:c})=>{const a=(c.longitude-LON)*1e5,b=(c.latitude-LAT)*1e5,q={at:FIT.map(r=>r[0]*a+r[1]*b+r[2]),acc:c.accuracy};
   if(!first){first=1;clearTimeout(timer);timer=setTimeout(end,10000)}
   if(!best||q.acc<best.acc)best=q;if(best.acc<=8)end()},e=>{if(e.code===1||!best)end(e)},{enableHighAccuracy:true,maximumAge:0,timeout:20000});
  if(over)navigator.geolocation.clearWatch(id);else if(!first)timer=setTimeout(end,60000)});
 return{done,stop:()=>stop()}}
