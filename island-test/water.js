/* 冰水地圖的計算，不碰畫面。資料在 data/water.json，介面在 ui.js，地圖標籤在 js/scene/index.js。改動後要跑 node tests/water.mjs */
import {fl} from '../js/data-adapter.js';

export const story=f=>f>0?`${f} 樓`:f<0?`地下 ${-f} 樓`:'';

/* 連續三層以上寫成「1～3 樓」，其他逐層列出 */
const run=a=>a.length>2&&a[0]>0&&a.every((f,i)=>!i||f===a[i-1]+1);

/* 同一棟的冰水機合成一個地點。floor 是最接近地面的那一台，地圖會亮起那一層 */
export function groupWater(points,byId){
 const all=new Map();
 for(const p of points){const b=byId[p.building];if(!b)throw Error('沒有這棟大樓：'+p.building);if(!all.has(b))all.set(b,[]);all.get(b).push(p)}
 return[...all].map(([b,list])=>{list.sort((x,y)=>x.floor-y.floor);const f=list.map(p=>p.floor),same=new Set(list.map(p=>p.place)).size===1;
  return{b,list,floor:f.reduce((x,y)=>Math.abs(y)<Math.abs(x)?y:x),
   floors:run(f)?`${f[0]}～${f.at(-1)} 樓`:f.map(story).join('、'),
   short:run(f)?`${f[0]}–${f.at(-1)}F`:f.map(fl).join('、'),
   place:same?list[0].place:list.map(p=>story(p.floor)+p.place).join('、')}})}

/* 舍我樓的 R 和 S 連在一起，要量到冰水所在的那一翼，不能碰到 R 就算到了 */
export const wing=b=>b.detail&&b.detail.model.volumes.filter(v=>v.wing===b.id).map(({rect:[x0,z0,x1,z1]})=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>[x+b.detail.origin.x,z+b.detail.origin.z]));

/* 由近到遠排好。far 是公尺：沿校內步道每一段的長度加起來，不是直線距離，也不含上下樓。
   人已經在那棟大樓裡就算 0。route 是 route.js 的 routeTo 和 within */
export const rankWater=(at,spots,{routeTo,within})=>spots.map(s=>{const w=routeTo(at,s.b,wing(s.b));return{...s,w,far:within(at,s.b)?0:w?w.length:Infinity}}).sort((a,b)=>a.far-b.far);
