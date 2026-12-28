/* 藍點跟著人走的測試：node tests/follow.mjs。用模擬走路檢查，不是真手機的數據 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adapt} from '../js/data-adapter.js';
import {D,routeTo,around,wallTo} from '../island-test/route.js';
import {createFollow,RULE} from '../island-test/follow.js';
import {M} from '../island-test/map.js';

const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const {byId}=adapt(read('data/campus.json'),[read('data/buildings/shewo.json')]);
let n=0,bad=0;
const test=(name,f)=>{n++;try{f()}catch(e){bad++;console.error('不通過：',name,'\n ',e.message)}};

/* 固定種子的亂數，每次跑結果都一樣 */
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,bell=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd());
/* 定位誤差是慢慢漂的，不是每一筆都亂跳：相關時間約 15 秒，r 是平均誤差公尺 */
const drift=r=>{const c=r/Math.SQRT2,k=Math.exp(-1/15);let x=bell()*c,z=bell()*c;return p=>{x=x*k+bell()*c*Math.sqrt(1-k*k);z=z*k+bell()*c*Math.sqrt(1-k*k);return[p[0]+x,p[1]+z]}};
const none=p=>p;
/* 沿著折線每秒走 speed 公尺 */
function*walk(pts,speed=1.08){let rest=0;yield pts[0];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=D(a,b);let d=speed-rest;for(;d<=l;d+=speed)yield[a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l];rest=l-(d-speed)}yield pts.at(-1)}
const mid=b=>{const g=b.p[0];return[0,1].map(i=>g.reduce((t,p)=>t+p[i],0)/g.length)};
/* 走一趟，回傳每一步的結果。人走完後在終點再站 20 秒 */
function trip(w,b,part,noise,acc,path=w.points){const f=createFollow(w,b,part),out=[];let t=1000;const ps=[...walk(path)];for(let i=0;i<20;i++)ps.push(ps.at(-1));
 for(const p of ps){const s=f.step({at:noise(p),acc,t});out.push({...s,real:p});t+=1000;if(s.type==='done')break}return out}
const count=(o,type)=>o.filter(s=>s.type===type).length,q=(a,k)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*k)];

const all=[];for(const a of M.B)for(const b of M.B)if(a!==b){const w=routeTo(mid(a),null,b.p);if(w&&w.length>120)all.push([w,b.p])}
test('有足夠的路線可以試',()=>assert.ok(all.length>100,String(all.length)));
test('沒有誤差時：都會到、不會換路線、剩下的距離一直變少',()=>{for(const[w,p]of all){const o=trip(w,null,p,none,5);assert.equal(o.at(-1).type,'done');assert.equal(count(o,'turn'),0);o.forEach((s,i)=>assert.ok(!i||s.left<=o[i-1].left+.01))}});
for(const[err,acc,most]of[[5,5,0],[8,8,0],[15,15,.02]])test(`平均誤差 ${err} 公尺：沒走錯就不換路線，而且會到`,()=>{let turn=0,done=0;const gap=[];for(const[w,p]of all){const o=trip(w,null,p,drift(err),acc);turn+=count(o,'turn')>0;done+=o.at(-1).type==='done';for(const s of o)gap.push(D(s.at,s.real))}
 console.log(`  誤差 ${err} 公尺：藍點離真實位置中位數 ${q(gap,.5).toFixed(1)}、95% ${q(gap,.95).toFixed(1)} 公尺；誤判走錯 ${turn}／${all.length}；有判斷到達 ${done}／${all.length}`);
 assert.ok(turn<=all.length*most,`誤判 ${turn}`);assert.ok(done>=all.length*.97,`到達 ${done}`)});
test('不會太早說到了：離目的地外牆或終點 60 公尺內',()=>{for(const[w,p]of all){const s=trip(w,null,p,drift(8),8).at(-1);if(s.type==='done')assert.ok(Math.min(wallTo(s.real,null,p),D(s.real,w.points.at(-1)))<45,String(D(s.real,w.points.at(-1))))}});

const lib=byId.R,start=[8,-4],W=routeTo(start,lib);
test('走錯路：約 5 秒後換成從現在位置出發的新路線',()=>{const f=createFollow(W,lib);let t=0,s;for(let i=0;i<4;i++)s=f.step({at:start,acc:5,t:t+=1000});
 const lost=[60,0];let k=0;do{s=f.step({at:lost,acc:5,t:t+=1000});k++}while(s.type==='hold'&&k<30);assert.equal(s.type,'turn');assert.ok(k>=5&&k<=7,String(k));assert.ok(D(s.route.points[0],lost)<20);assert.ok(s.left>W.length)});
test('只偏離一下就回來，不換路線',()=>{const f=createFollow(W,lib);let t=0;f.step({at:start,acc:5,t:t+=1000});for(let i=0;i<3;i++)assert.equal(f.step({at:[60,0],acc:5,t:t+=1000}).type,'hold');assert.notEqual(f.step({at:start,acc:5,t:t+=1000}).type,'turn')});
test('訊號太差時藍點停住',()=>{const f=createFollow(W,lib),a=f.here().at;const s=f.step({at:[-30,0],acc:80,t:1000});assert.equal(s.type,'weak');assert.deepEqual(s.at,a);assert.equal(f.step({at:[-30,0],acc:undefined,t:2000}).type,'weak')});
test('站著不動、位置漂 5 公尺以內，藍點幾乎不動',()=>{const f=createFollow(W,lib),p=[...walk(W.points)][30],go=drift(2.5);let t=0,k=0;for(let i=0;i<120;i++)k+=f.step({at:go(p),acc:5,t:t+=1000}).type==='move';assert.ok(k<=12,String(k))});
test('往回走，藍點也會往回',()=>{const f=createFollow(W,lib),ps=[...walk(W.points)].slice(0,60);let t=0,far,s;for(const p of ps)far=f.step({at:p,acc:5,t:t+=1000}).left;for(const p of ps.reverse())s=f.step({at:p,acc:5,t:t+=1000});assert.ok(s.left>far+40)});
test('關螢幕一分鐘再打開，藍點接得上',()=>{const f=createFollow(W,lib),ps=[...walk(W.points)];let t=1000;f.step({at:ps[0],acc:5,t});const s=f.step({at:ps[60],acc:5,t:t+=60000});assert.equal(s.type,'move');assert.ok(D(s.at,ps[60])<3)});
test('目的地是一個點（店家門口）也會到',()=>{const p=around([-60,0]),w=routeTo([120,0],null,p),o=trip(w,null,p,drift(5),5);assert.equal(o.at(-1).type,'done')});
test('藍點一定在路線上',()=>{for(const[w,p]of all.slice(0,40))for(const s of trip(w,null,p,drift(12),12)){const r=s.route.points;assert.ok(r.some((a,i)=>i&&Math.abs(D(r[i-1],s.at)+D(s.at,a)-D(r[i-1],a))<.01))}});
test('門檻合理',()=>assert.ok(RULE.off<RULE.offPoor&&RULE.poor<RULE.weak&&RULE.back<RULE.behind));

console.log(`${n-bad}/${n} 項跟隨定位測試通過`);
process.exit(bad?1:0);
