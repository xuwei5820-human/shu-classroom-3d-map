/* 把 data/ 的 JSON 轉成搜尋、面板和 3D 使用的格式。搜尋拿到的東西和拆檔前相同。 */
export const fl=f=>f<0?'B'+-f:f===0?'？':f+'F';

const shift=(p,o)=>p.map(([x,z])=>[x+o.x,z+o.z]);

/* 目前每棟只支援單一層高，取 floorHeights 的第一個。 */
function building(d,id,name,o,rooms,src,BOX){
 const b={id,name,n:d.floorCount,base:d.basementCount,h:src.floorHeights[0],y0:d.baseHeight??0,look:d.look,nocode:d.codeHidden,how:d.directions,tip:d.tip,poly:shift(d.footprint,o),f:{},rooms:[],features:{}};
 if(d.annex){b.low=shift(d.annex.footprint,o);b.lowN=d.annex.floorCount}
 for(const[k,v]of Object.entries(d.features||{}))b.features[k]=Array.isArray(v[0])?shift(v,o):shift([v],o)[0];
 for(const r of rooms){const f=r.floor??0,x={code:r.roomCode??'',use:r.use,b,f};(b.f[f]=b.f[f]||[]).push(x);b.rooms.push(x);
  if(r.outline)BOX[r.roomCode]=shift(r.outline,o)}
 for(let f=-b.base;f<=b.n;f++)if(f&&!b.f[f])b.f[f]=[];
 b.cx=b.poly.reduce((s,p)=>s+p[0],0)/b.poly.length;b.cz=b.poly.reduce((s,p)=>s+p[1],0)/b.poly.length;
 return b}

/* detailed：有獨立檔案的大樓（目前只有舍我樓），排在其他大樓前面。 */
export function adapt(campus,detailed){
 const B=[],BOX={},byId={},idx=[],here={x:0,z:0};
 for(const d of detailed)for(const w of d.wings){const b=building(w,w.id,w.displayName,d.origin,d.rooms.filter(r=>r.wing===w.id),d,BOX);b.detail=d;B.push(b);
  /* 標籤和鏡頭對準實際量體的中心 */
  const v=d.model.volumes.filter(v=>v.wing===w.id).map(v=>v.rect);b.cx=(Math.min(...v.map(r=>r[0]))+Math.max(...v.map(r=>r[2])))/2+d.origin.x;b.cz=(Math.min(...v.map(r=>r[1]))+Math.max(...v.map(r=>r[3])))/2+d.origin.z}
 for(const d of campus.buildings)B.push(building(d,d.code,d.displayName,here,d.rooms,d,BOX));
 for(const b of B){byId[b.id]=b;idx.push(...b.rooms)}
 const GONE=campus.closed.message,ELSE={...campus.otherCodes};
 for(const c of campus.closed.codes)ELSE[c]=GONE;
 return{B,BOX,byId,idx,GONE,ELSE,site:campus.site}}
