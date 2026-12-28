/* 帶路時讓藍點跟著人走。只算數字，不碰畫面，也不碰手機定位（定位在 route.js 的 watch）。改動後要跑 node tests/follow.mjs。
   下面的門檻是用模擬走路估的，等到學校實測後再調 */
import {D,foot,WALK,routeTo,wallTo} from './route.js';

export const RULE={
 weak:50,          /* 手機估的誤差超過 50 公尺就不用這一筆，藍點停在原地 */
 off:30,offPoor:40,/* 離路線超過 30 公尺算走錯；誤差大於 poor 時放寬到 40 */
 poor:10,
 wait:5,           /* 連續 5 秒都離太遠，才重算路線 */
 done:15,          /* 剩 15 公尺內算到了 */
 touch:5,          /* 或是離目標外牆 5 公尺內（從別的門進去，不會走到路線終點） */
 stay:3,           /* 到了的狀態要維持 3 秒 */
 ahead:2,back:6,   /* 往前 2 公尺、往回 6 公尺以上才移動藍點，站著不動時不會抖 */
 reach:40,behind:15/* 每次只在目前位置前 40、後 15 公尺的路線上找，路線繞回來時不會跳到另一段 */
};

/* w 是 routeTo 的結果；b、part 是目的地，和 routeTo 一樣 */
export function createFollow(w,b,part){
 let pts,sum,along,last=0,off=null,near=0;
 const load=r=>{w=r;pts=r.points;sum=[0];for(let i=1;i<pts.length;i++)sum.push(sum[i-1]+D(pts[i-1],pts[i]));along=0;off=null;near=0};
 load(w);
 /* 路線上離 p 最近的位置，只找離起點 lo～hi 公尺的那一段 */
 const spot=(p,lo=0,hi=Infinity)=>{let best=null;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],l=sum[i]-sum[i-1];if(sum[i]<lo||sum[i-1]>hi)continue;
   const s=Math.min(hi,Math.max(lo,sum[i-1]+D(a,foot(p,a,c)))),k=l?(s-sum[i-1])/l:0,q=[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k],d=D(p,q);
   if(!best||d<best.d)best={d,s}}
  return best};
 /* 藍點現在在哪裡。i 是它在第幾段路線上 */
 const here=type=>{let i=0;while(i<pts.length-2&&sum[i+1]<=along)i++;const a=pts[i],c=pts[i+1]||a,k=(along-sum[i])/(sum[i+1]-sum[i]||1),left=Math.max(0,sum.at(-1)-along);
  return{type,at:[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k],i,left,minutes:Math.max(1,Math.round(left/WALK)),route:w}};
 /* 每收到一筆位置 {at,acc,t（毫秒）} 呼叫一次。type：
    move 藍點動了、still 沒動、weak 訊號太差、hold 離路線太遠但還在觀察、turn 換了新路線、done 到了 */
 const step=q=>{
  if(!(q.acc<=RULE.weak))return here('weak');
  const gap=last?(q.t-last)/1000:0,limit=q.acc>RULE.poor?RULE.offPoor:RULE.off;last=q.t;
  /* 關螢幕再打開時中間會空一段，人可能已經走遠，往前多找一點（每秒 2 公尺） */
  const c=spot(q.at,along-RULE.behind,along+RULE.reach+gap*2);
  if(!c||c.d>limit){near=0;off=off||{t:q.t,n:0};off.n++;
   if(q.t-off.t<RULE.wait*1000||off.n<3)return here('hold');
   off=null;const any=spot(q.at);if(any.d<=limit){along=any.s;return here('move')}
   const r=routeTo(q.at,b,part);if(!r)return here('hold');load(r);return here('turn')}
  off=null;const go=c.s-along,moved=go>=RULE.ahead||go<=-RULE.back;if(moved)along=c.s;
  const left=sum.at(-1)-along;
  if(left<=RULE.done||left<=60&&wallTo(q.at,b,part)<=RULE.touch){near=near||q.t;if(q.t-near>=RULE.stay*1000)return here('done')}else near=0;
  return here(moved?'move':'still')};
 return{step,here:()=>here('still')}}
