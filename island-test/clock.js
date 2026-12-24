/* 台北時間。只算文字，不碰 3D 畫面 */
const ZONE={timeZone:'Asia/Taipei'};
const TIME=new Intl.DateTimeFormat('zh-TW',{...ZONE,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const DATE=new Intl.DateTimeFormat('zh-TW',{...ZONE,year:'numeric',month:'numeric',day:'numeric',weekday:'long'});
const DAY=new Intl.DateTimeFormat('en-CA',{...ZONE,year:'numeric',month:'2-digit',day:'2-digit'});
const parts=(f,d)=>Object.fromEntries(f.formatToParts(d).map(p=>[p.type,p.value]));

export const timeText=d=>{const p=parts(TIME,d);return`${p.hour}:${p.minute}:${p.second}`};
export const dateText=d=>{const p=parts(DATE,d);return`${p.year} 年 ${p.month} 月 ${p.day} 日 · ${p.weekday}`};
/* 台北的日期，寫成 2026-12-24。台灣沒有日光節約時間，加一天就是加 24 小時 */
export const dayKey=(d,add=0)=>{const p=parts(DAY,new Date(+d+add*864e5));return`${p.year}-${p.month}-${p.day}`};

/* 對齊整秒更新。網頁切到背景就停，回來立刻補上 */
export function startClock(show){
 let timer=0;
 const tick=()=>{clearTimeout(timer);if(document.hidden)return;const now=new Date();show(now);timer=setTimeout(tick,1000-now%1000+5)};
 document.addEventListener('visibilitychange',tick);tick()}
