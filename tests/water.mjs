/* 冰水地圖測試：node tests/water.mjs。檢查資料對不對得上大樓，以及「最近的一台」算得對不對 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adapt} from '../js/data-adapter.js';
import {groupWater,rankWater} from '../island-test/water.js';
import * as route from '../island-test/route.js';

const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const {byId,idx}=adapt(read('data/campus.json'),[read('data/buildings/shewo.json')]),{points}=read('data/water.json'),spots=groupWater(points,byId);
const of=id=>spots.find(s=>s.b.id===id),from=at=>rankWater(at,spots,route);

let n=0,bad=0;
const test=(name,f)=>{n++;try{f()}catch(e){bad++;console.error('不通過：',name,'\n ',e.message)}};

/* 資料 */
test('13 台，編號不重複',()=>{assert.equal(points.length,13);assert.equal(new Set(points.map(p=>p.no)).size,13)});
test('大樓都存在，樓層都在範圍內',()=>{for(const p of points){const b=byId[p.building];assert.ok(b,p.no);assert.ok(p.floor&&p.floor<=b.n&&p.floor>=-b.base,`${p.no} 的樓層 ${p.floor}`)}});
test('J310 真的在新聞大廈 3 樓',()=>{const r=idx.find(r=>r.code==='J310'),p=points.find(p=>p.place.includes('J310'));assert.equal(r.b.id,p.building);assert.equal(r.f,p.floor)});
test('不知道座標就填 null，不猜',()=>{for(const p of points)assert.equal(p.anchor,null,p.no)});

/* 同一棟合成一個地點 */
test('分成 9 棟',()=>assert.equal(spots.map(s=>s.b.id).join(),'J,W,AD,L,G,M,S,A,C'));
test('連續樓層寫成一段',()=>{assert.equal(of('AD').floors,'1～3 樓');assert.equal(of('AD').short,'1–3F');assert.equal(of('AD').place,'中央')});
test('不連續的樓層逐層寫',()=>{assert.equal(of('S').floors,'4 樓、8 樓');assert.equal(of('S').place,'電梯旁茶水間')});
test('地下樓層和不同的地點',()=>{assert.equal(of('C').floors,'地下 2 樓、4 樓');assert.equal(of('C').short,'B2、4F');assert.equal(of('C').place,'地下 2 樓電梯前、4 樓廁所茶水間')});
test('亮起最接近地面的那一台',()=>{assert.equal(of('AD').floor,1);assert.equal(of('S').floor,4);assert.equal(of('C').floor,-2)});
test('大樓代碼打錯會報錯',()=>assert.throws(()=>groupWater([{building:'Z',floor:1,place:''}],byId)));

/* 最近的一台 */
test('由近到遠，每一棟都走得到',()=>{for(const at of[[-60,0],[-250,90],[120,0],[100,240]]){const r=from(at);assert.equal(r.length,9);r.forEach((s,i)=>{assert.ok(Number.isFinite(s.far),s.b.name);assert.ok(!i||s.far>=r[i-1].far)})}});
test('人在大樓裡，那棟就是 0 公尺',()=>{for(const s of spots){if(s.b.detail)continue;const p=s.b.poly,at=[p.reduce((t,q)=>t+q[0],0)/p.length,p.reduce((t,q)=>t+q[1],0)/p.length];if(!route.within(at,s.b))continue;const r=from(at)[0];assert.equal(r.b.id,s.b.id);assert.equal(r.far,0)}});
test('走路距離不會比直線短',()=>{const at=[8,-4];for(const s of from(at)){if(!s.w)continue;const e=s.w.points.at(-1);assert.ok(s.w.length+3>=Math.hypot(e[0]-at[0],e[1]-at[1]),s.b.name)}});
test('舍我樓量到 S 翼，不是碰到 R 就算到',()=>{const at=[-132,-15],s=from(at).find(s=>s.b.id==='S');assert.ok(s.far>route.routeTo(at,s.b).length+20)});
test('管院要走小門，會提醒刷學生證',()=>assert.ok(from([8,-4]).find(s=>s.b.id==='M').w.card));

console.log(`${n-bad}/${n} 項冰水地圖測試通過`);
process.exit(bad?1:0);
