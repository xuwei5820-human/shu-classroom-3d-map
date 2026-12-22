/* 校園定位測試。座標只留在記憶體，不寫入儲存空間，也不傳出去。 */
import {FIT,LON,LAT,M} from './map.js';
const $=i=>document.getElementById(i),svg=$('svg'),NS='http://www.w3.org/2000/svg';
const el=(t,a,p=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
const line=(t,s,...x)=>{const p=document.createElement('p');p.textContent=t;if(s)p.className=s;$('msg').append(p,...x);return p};
const say=()=>$('msg').replaceChildren();
/* 經緯度換成地圖公尺 */
const toMap=c=>{const a=(c.longitude-LON)*1e5,b=(c.latitude-LAT)*1e5;return FIT.map(r=>r[0]*a+r[1]*b+r[2])};
const seg=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*z)};
const inside=(p,g)=>{let c=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const a=g[i],b=g[j];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const nearest=p=>M.B.map(b=>({b,d:Math.min(...b.p.map(g=>inside(p,g)?0:Math.min(...g.map((q,i)=>seg(p,q,g[(i+1)%g.length])))))})).sort((a,b)=>a.d-b.d)[0];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),m=v=>v<1?'不到 1 公尺':v<1000?Math.round(v)+' 公尺':(v/1000).toFixed(1)+' 公里';
const dir=(a,b)=>['東','東南','南','西南','西','西北','北','東北'][Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])/Math.PI*4+8)%8];

/* 平面圖 */
const pts=g=>g.map(q=>q.join()).join(' '),poly=(g,c)=>el('polygon',{points:pts(g),class:c});
M.land.forEach(g=>poly(g,'land'));M.plazas.forEach(g=>poly(g,'plaza'));poly(M.court,'court');
el('rect',{x:M.track[0]-43,y:M.track[1]-22,width:86,height:44,rx:22,class:'track',transform:`rotate(9 ${M.track[0]} ${M.track[1]})`});
for(const w of M.W)el('polyline',{points:pts(w.p),class:'w'+w.k});
el('polyline',{points:pts(M.tunnel),class:'tun'});
for(const b of M.B)b.e=b.p.map(g=>poly(g,'b'));
const dots=[],text=[],label=(t,x,y,up)=>{const e=el('text',{x,y,class:'lb'});e.textContent=t;text.push({e,t,x,y,up})};
for(const b of M.B){const q=b.p.flat(),mid=i=>(Math.min(...q.map(p=>p[i]))+Math.max(...q.map(p=>p[i])))/2;label(b.n,mid(0),mid(1),0)}
for(const[t,q]of M.marks){dots.push([el('circle',{cx:q[0],cy:q[1],class:'mk'}),3]);label(t,...q,1)}
const over=el('g',{});

/* 檢視範圍：cx、cy 是中心，k 是每像素幾公尺 */
const v={x:-80,y:95,k:1.8};
function paint(){const w=svg.clientWidth,h=svg.clientHeight;svg.setAttribute('viewBox',`${v.x-w*v.k/2} ${v.y-h*v.k/2} ${w*v.k} ${h*v.k}`);
 for(const[e,r]of dots)e.setAttribute('r',r*v.k);
 const used=[];for(const o of text){const W=o.t.length*13+6,x=(o.x-v.x)/v.k,y=(o.y-v.y)/v.k+(o.up?-9:5),r=[x-W/2,y-14,x+W/2,y+4],hit=used.some(u=>r[0]<u[2]&&r[2]>u[0]&&r[1]<u[3]&&r[3]>u[1]);
  o.e.style.display=hit?'none':'';if(hit)continue;used.push(r);o.e.setAttribute('font-size',13*v.k);o.e.setAttribute('y',o.y+(o.up?-9:5)*v.k)}
}
const full=()=>{v.x=-80;v.y=95;v.k=Math.max(630/svg.clientWidth,400/svg.clientHeight);paint()};
const at=(X,Y)=>{const r=svg.getBoundingClientRect();return[v.x+(X-r.left-r.width/2)*v.k,v.y+(Y-r.top-r.height/2)*v.k]};
const zoom=(f,X,Y)=>{const r=svg.getBoundingClientRect(),c=X==null?[r.left+r.width/2,r.top+r.height/2]:[X,Y],a=at(...c);v.k=Math.max(.08,Math.min(6,v.k*f));const b=at(...c);v.x+=a[0]-b[0];v.y+=a[1]-b[1];paint()};
$('in').onclick=()=>zoom(.6);$('out').onclick=()=>zoom(1/.6);$('all').onclick=full;
svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:1/1.15,e.clientX,e.clientY)},{passive:false});

/* 拖曳、雙指縮放、點一下 */
const fing=new Map();let moved=0,multi=false;
svg.onpointerdown=e=>{if(!fing.size){moved=0;multi=false}fing.set(e.pointerId,[e.clientX,e.clientY]);if(fing.size>1)multi=true;svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{const a=fing.get(e.pointerId);if(!a)return;const n=[e.clientX,e.clientY];
 if(fing.size===1){moved+=dist(a,n);if(moved>8||multi){v.x-=(n[0]-a[0])*v.k;v.y-=(n[1]-a[1])*v.k;paint()}}
 else{const o=[...fing].find(([i])=>i!==e.pointerId)[1],d0=dist(a,o),d1=dist(n,o);v.x-=(n[0]-a[0])/2*v.k;v.y-=(n[1]-a[1])/2*v.k;if(d0&&d1)zoom(d0/d1,(n[0]+o[0])/2,(n[1]+o[1])/2);else paint()}
 fing.set(e.pointerId,n)};
svg.onpointerup=e=>{const tap=fing.size===1&&!multi&&moved<=8;fing.delete(e.pointerId);if(tap&&fix){real=at(e.clientX,e.clientY);show()}};
svg.onpointercancel=e=>fing.delete(e.pointerId);

/* 定位：最多等 10 秒，取手機回報最準的一筆，然後停止 */
let fix=null,real=null,busy=false;const log=[];
$('go').onclick=()=>{if(busy)return;say();
 if(!isSecureContext||!navigator.geolocation){line('這個瀏覽器不能定位。請用 Safari 或 Chrome 開 https 網址。');return}
 busy=true;fix=real=null;draw();$('save').hidden=true;$('go').disabled=true;$('go').textContent='定位中，請站好…';
 const t0=Date.now();let first=null,best=null,timer=0,id;
 const end=err=>{if(!busy)return;busy=false;navigator.geolocation.clearWatch(id);clearTimeout(timer);$('go').disabled=false;$('go').textContent=best||err?'再抓一次':'抓我的位置';
  if(best){fix={...best,first};const c=nearest(fix.p);if(c.d<400){v.x=fix.p[0];v.y=fix.p[1];v.k=Math.max(.25,Math.min(1.2,fix.acc*5/svg.clientWidth))}show()}
  else line(err?.code===1?'沒有定位權限。請到手機設定允許瀏覽器使用位置，再試一次。用 LINE 或 IG 開的話，請改用 Safari 或 Chrome。':'抓不到位置。請確認手機定位已開啟，或走到比較空曠的地方再試。')};
 id=navigator.geolocation.watchPosition(g=>{if(!busy)return;const q={p:toMap(g.coords),acc:g.coords.accuracy,s:(Date.now()-t0)/1000};
  if(!first){first=q;clearTimeout(timer);timer=setTimeout(end,Math.max(0,10000-(Date.now()-t0)))}
  if(!best||q.acc<best.acc)best=q;if(best.acc<=5)end()},e=>{if(e.code===1||!best)end(e)},{enableHighAccuracy:true,maximumAge:0,timeout:20000});
 if(!busy)navigator.geolocation.clearWatch(id);else if(!first)timer=setTimeout(()=>end({code:3}),60000)};

function draw(){over.replaceChildren();while(dots.length>M.marks.length)dots.pop();for(const b of M.B)b.e.forEach(e=>e.classList.remove('near'));
 if(fix){nearest(fix.p).b.e.forEach(e=>e.classList.add('near'));const[x,y]=fix.p;el('circle',{cx:x,cy:y,r:fix.acc,class:'acc'},over);
  if(real){el('line',{x1:x,y1:y,x2:real[0],y2:real[1],class:'gap'},over);dots.push([el('circle',{cx:real[0],cy:real[1],class:'real'},over),7])}
  dots.push([el('circle',{cx:x,cy:y,class:'me'},over),8])}
 paint()}
function show(){draw();say();const c=nearest(fix.p),far=c.d>=400;
 line(`手機自己估的誤差：${m(fix.acc)}`,'big');
 if(far)line(`你離校園約 ${m(c.d)}，可以看手機估的誤差，但不能和地圖對照。`);
 else if(fix.acc<=100)line(c.d<1?`判斷你在：${c.b.n}裡面`:`判斷你在：${c.b.n}旁邊，距離${c.d<1?'':'約 '}${m(c.d)}`);
 if(fix.acc>100)line('誤差太大，判斷不出你在哪一棟。請檢查手機是否關掉了「精確位置」，或是在室內。','ask');
 if(!far&&!real)line('接著在地圖上點一下你真正站的位置。藍點是手機抓到的。','ask');
 if(real){const t=nearest(real);line(`實際差了 ${m(dist(fix.p,real))}`,'big');line(t.b===c.b?`大樓判斷正確：${c.b.n}`:`大樓判斷錯誤：你在${t.b.n}附近，手機抓到${c.b.n}附近`);line('點錯可以再點一次。','soft')}
 $('save').hidden=!real}
$('add').onclick=()=>{const a=nearest(fix.p).b.n,t=nearest(real).b.n;
 log.push({n:$('place').value.trim()||t+'附近',d:dist(fix.p,real),w:dir(real,fix.p),acc:fix.acc,s:fix.s,f:dist(fix.first.p,real),a,t});
 $('place').value='';$('save').hidden=true;fix=real=null;draw();say();line('已記下。走到下一個地方再抓一次。');list()};
const row=r=>`${r.n}：實際差 ${m(r.d)}（偏${r.w}），手機估 ${m(r.acc)}，大樓${r.a===r.t?'正確':`錯誤（${r.t}→${r.a}）`}`;
const total=()=>{const d=log.map(r=>r.d).sort((a,b)=>a-b),n=d.length,k=n>>1;return`共 ${n} 次，中位數 ${m(n%2?d[k]:(d[k-1]+d[k])/2)}，最大 ${m(d[n-1])}，大樓判斷正確 ${log.filter(r=>r.a===r.t).length} 次`};
function list(){$('log').hidden=false;$('rows').replaceChildren(...log.map(r=>{const e=document.createElement('li');e.textContent=row(r);return e}));$('sum').textContent=total()}
$('copy').onclick=async()=>{const t=['世新定位測試',...log.map((r,i)=>`${i+1}. ${row(r)}；第一筆差 ${m(r.f)}，用了 ${r.s.toFixed(1)} 秒`),total()].join('\n');
 try{await navigator.clipboard.writeText(t);$('copy').textContent='已複製';setTimeout(()=>$('copy').textContent='複製結果',2000)}catch{const e=document.createElement('textarea');e.value=t;e.rows=6;e.style.width='100%';$('copy').after(e);e.select()}};
new ResizeObserver(paint).observe(svg);full();
