/* 平面圖：畫大樓和步道、拖曳縮放、點一下。單位公尺，x 向東、z 向南。資料和正式版共用 */
import {M} from '../island-test/map.js';
const svg=document.getElementById('svg'),NS='http://www.w3.org/2000/svg';
const el=(t,a,p=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
const pts=g=>g.map(q=>q.join()).join(' '),poly=(g,c)=>el('polygon',{points:pts(g),class:c});
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

M.land.forEach(g=>poly(g,'land'));M.plazas.forEach(g=>poly(g,'plaza'));poly(M.court,'court');
el('rect',{x:M.track[0]-43,y:M.track[1]-22,width:86,height:44,rx:22,class:'track',transform:`rotate(9 ${M.track[0]} ${M.track[1]})`});
for(const w of M.W)el('polyline',{points:pts(w.p),class:'w'+w.k});
el('polyline',{points:pts(M.tunnel),class:'tun'});
const shapes=new Map(M.B.map(b=>[b,b.p.map(g=>poly(g,'b'))]));
/* 點的大小、字的大小跟著縮放換算，畫面上看起來一樣大 */
const dots=[],text=[],label=(t,x,y,up)=>{const e=el('text',{x,y,class:'lb'});e.textContent=t;text.push({e,t,x,y,up})};
for(const b of M.B){const q=b.p.flat(),mid=i=>(Math.min(...q.map(p=>p[i]))+Math.max(...q.map(p=>p[i])))/2;label(b.n,mid(0),mid(1),0)}
for(const[t,q]of M.marks){dots.push([el('circle',{cx:q[0],cy:q[1],class:'mk'}),3]);label(t,...q,1)}
const over=el('g',{}),fixed=dots.length;

/* 檢視範圍：x、y 是中心，k 是每像素幾公尺 */
const v={x:-80,y:95,k:1.8};let drag=0;
function paint(){const w=svg.clientWidth,h=svg.clientHeight;svg.setAttribute('viewBox',`${v.x-w*v.k/2} ${v.y-h*v.k/2} ${w*v.k} ${h*v.k}`);
 for(const[e,r]of dots)e.setAttribute('r',r*v.k);
 const used=[];for(const o of text){const W=o.t.length*13+6,x=(o.x-v.x)/v.k,y=(o.y-v.y)/v.k+(o.up?-9:5),r=[x-W/2,y-14,x+W/2,y+4],hit=used.some(u=>r[0]<u[2]&&r[2]>u[0]&&r[1]<u[3]&&r[3]>u[1]);
  o.e.style.display=hit?'none':'';if(hit)continue;used.push(r);o.e.setAttribute('font-size',13*v.k);o.e.setAttribute('y',o.y+(o.up?-9:5)*v.k)}}
export const full=()=>{v.x=-80;v.y=95;v.k=Math.max(630/svg.clientWidth,400/svg.clientHeight);paint()};
export const center=(p,k=v.k)=>{v.x=p[0];v.y=p[1];v.k=k;paint()};
/* 手指剛拖過地圖的 8 秒內，不要自動移回來 */
export const free=()=>performance.now()-drag>8000||!drag;
const at=(X,Y)=>{const r=svg.getBoundingClientRect();return[v.x+(X-r.left-r.width/2)*v.k,v.y+(Y-r.top-r.height/2)*v.k]};
const zoom=(f,X,Y)=>{drag=performance.now();const r=svg.getBoundingClientRect(),c=X==null?[r.left+r.width/2,r.top+r.height/2]:[X,Y],a=at(...c);v.k=Math.max(.08,Math.min(6,v.k*f));const b=at(...c);v.x+=a[0]-b[0];v.y+=a[1]-b[1];paint()};
document.getElementById('in').onclick=()=>zoom(.6);document.getElementById('out').onclick=()=>zoom(1/.6);document.getElementById('all').onclick=()=>{drag=performance.now();full()};
svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:1/1.15,e.clientX,e.clientY)},{passive:false});

/* 拖曳、雙指縮放、點一下 */
let tapped=()=>{};export const onTap=f=>{tapped=f};
const fing=new Map();let moved=0,multi=false;
svg.onpointerdown=e=>{if(!fing.size){moved=0;multi=false}fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size>1)multi=true;svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{const a=fing.get(e.pointerId);if(!a)return;const n=[e.clientX,e.clientY];
 if(fing.size===1){moved+=dist(a,n);if(moved>8||multi){drag=performance.now();v.x-=(n[0]-a[0])*v.k;v.y-=(n[1]-a[1])*v.k;paint()}}
 else{const o=[...fing].find(([i])=>i!==e.pointerId)[1],d0=dist(a,o),d1=dist(n,o);v.x-=(n[0]-a[0])/2*v.k;v.y-=(n[1]-a[1])/2*v.k;if(d0&&d1)zoom(d0/d1,(n[0]+o[0])/2,(n[1]+o[1])/2);else paint()}
 fing.set(e.pointerId,n)};
svg.onpointerup=e=>{const tap=fing.size===1&&!multi&&moved<=8;fing.delete(e.pointerId);if(tap)tapped(at(e.clientX,e.clientY))};
svg.onpointercancel=e=>fing.delete(e.pointerId);

/* 疊在地圖上的東西，每次整批重畫。near 是要標色的大樓，raw 手機抓到的、me 貼到路線後的藍點、real 使用者點的真實位置 */
export function draw({near,line,i,me,raw,acc,real}={}){over.replaceChildren();dots.length=fixed;
 for(const[b,e]of shapes)for(const x of e)x.classList.toggle('near',b===near);
 const dot=(p,c,r)=>dots.push([el('circle',{cx:p[0],cy:p[1],class:c},over),r]),from=me||raw;
 if(line){if(me){el('polyline',{points:pts([...line.slice(0,i+1),me]),class:'past'},over);el('polyline',{points:pts([me,...line.slice(i+1)]),class:'route'},over)}else el('polyline',{points:pts(line),class:'route'},over)}
 if(raw&&acc)el('circle',{cx:raw[0],cy:raw[1],r:acc,class:'acc'},over);
 if(real&&from)el('line',{x1:from[0],y1:from[1],x2:real[0],y2:real[1],class:'gap'},over);
 if(raw)dot(raw,me?'raw':'me',me?6:8);if(me)dot(me,'me',9);if(real)dot(real,'real',7);
 paint()}
new ResizeObserver(paint).observe(svg);
