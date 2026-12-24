/* 校園天氣，資料來自 Open-Meteo（CC BY 4.0）。這是氣象模型的估計值，不是測站實測。
   只送出校園的固定座標，不使用、也不傳送使用者的位置 */
import {dayKey} from './clock.js';

const MIN=6e4;
/* 來源本身每 15 分鐘才有新資料，抓得更勤沒有用。失敗時 1、2、4、8 分鐘後再試，之後每 15 分鐘一次 */
export const EVERY=15*MIN,KEEP=120*MIN,TIMEOUT=8000;
export const retryIn=fails=>Math.min(EVERY,MIN*2**(fails-1));

/* cell_selection=nearest：預設會選到學校西邊約 6 公里的格點，這樣選的約 3.6 公里 */
export const API='https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:24.98956,longitude:121.54705,cell_selection:'nearest',timezone:'Asia/Taipei',forecast_days:3,
 current:'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,is_day',daily:'temperature_2m_max,temperature_2m_min,precipitation_probability_max'});

/* WMO 天氣代碼 → 文字和圖示 */
const CODES={0:['晴','clear'],1:['晴時多雲','partly'],2:['多雲','partly'],3:['陰','cloud'],45:['有霧','fog'],48:['有霧','fog'],
 51:['毛毛雨','drizzle'],53:['毛毛雨','drizzle'],55:['毛毛雨','drizzle'],56:['凍雨','drizzle'],57:['凍雨','drizzle'],
 61:['小雨','rain'],63:['下雨','rain'],65:['大雨','rain'],66:['凍雨','rain'],67:['凍雨','rain'],
 71:['小雪','snow'],73:['下雪','snow'],75:['大雪','snow'],77:['下雪','snow'],
 80:['短暫陣雨','rain'],81:['陣雨','rain'],82:['強陣雨','rain'],85:['陣雪','snow'],86:['大陣雪','snow'],
 95:['雷雨','thunder'],96:['雷雨夾冰雹','thunder'],97:['強雷雨','thunder'],99:['雷雨夾冰雹','thunder']};
/* 只有晴和多雲分日夜。沒見過的代碼不亂猜，只顯示雲和溫度 */
export const describe=(code,day)=>{const[text,icon]=CODES[code]||['','cloud'];return{text,icon:icon==='clear'||icon==='partly'?icon+(day?'-day':'-night'):icon}};

/* 現在的雨勢：0 沒下、1 小、2 中、3 大，給雨絲用。和面板看同一筆資料，讀不到就當作沒下。
   代碼不是雨、但有測到雨量時算小雨；下雪不算 */
const WET={51:1,53:1,55:1,56:1,57:1,61:1,80:1,63:2,66:2,81:2,95:2,65:3,67:3,82:3,96:3,97:3,99:3};
export const wet=(state,w)=>!w||state!=='ok'&&state!=='old'?0:WET[w.code]||(w.rain>0&&describe(w.code).icon!=='snow'?1:0);

const num=v=>typeof v==='number'&&Number.isFinite(v);
/* 整理成畫面要用的欄位。缺了主要數字就當作失敗，不顯示 undefined 或 NaN */
export function parse(j){
 const c=j?.current,at=Date.parse(`${c?.time}+08:00`);
 if(!c||!Number.isFinite(at)||![c.temperature_2m,c.apparent_temperature,c.relative_humidity_2m,c.precipitation,c.weather_code].every(num))throw Error('天氣資料格式不對');
 const d=j.daily||{},days={};
 (d.time||[]).forEach((t,i)=>{const lo=d.temperature_2m_min?.[i],hi=d.temperature_2m_max?.[i],rain=d.precipitation_probability_max?.[i];if(num(lo)&&num(hi))days[t]={lo,hi,rain:num(rain)?rain:null}});
 return{at,temp:c.temperature_2m,feels:c.apparent_temperature,humid:c.relative_humidity_2m,rain:c.precipitation,code:c.weather_code,day:c.is_day!==0,days}}

/* 用日期去對「明天」，過了午夜也不會拿錯天 */
export const tomorrow=(w,now)=>w.days[dayKey(now,1)]||null;

/* 目前該顯示什麼：loading 還沒抓到、ok 正常、old 抓不到新的但上一筆還能用、error 沒有能用的資料。
   新舊看「幾點抓到的」（got），裝置時間不準也不會誤判 */
export const status=(w,fails,now)=>w&&now-w.got<KEEP?(fails?'old':'ok'):fails?'error':'loading';

/* 記住上一筆，15 分鐘內重新整理不用再抓 */
const BOX='shu-weather-1';
const recall=()=>{try{const w=JSON.parse(localStorage.getItem(BOX));return w&&num(w.got)&&w.got<=Date.now()&&num(w.at)&&w.days?w:null}catch{return null}};
const save=w=>{try{localStorage.setItem(BOX,JSON.stringify(w))}catch{}};

export function startWeather(show){
 let w=recall(),due=w?w.got+EVERY:0,fails=0,timer=0,busy=false;
 const tell=()=>show(status(w,fails,Date.now()),w);
 /* 和時鐘分開計時。網頁在背景時不抓，回來時到期了才抓 */
 const plan=()=>{clearTimeout(timer);if(!document.hidden&&!busy)timer=setTimeout(pull,Math.max(0,due-Date.now()))};
 const pull=async()=>{busy=true;const stop=new AbortController(),limit=setTimeout(()=>stop.abort(),TIMEOUT);
  try{const r=await fetch(API,{signal:stop.signal});if(!r.ok)throw Error('天氣 '+r.status);w={...parse(await r.json()),got:Date.now()};fails=0;due=w.got+EVERY;save(w)}
  catch(e){fails++;due=Date.now()+retryIn(fails);console.warn('天氣沒有更新，稍後再試',e)}
  clearTimeout(limit);busy=false;tell();plan()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tell();plan()});
 addEventListener('online',()=>{if(fails){due=0;plan()}});
 tell();plan()}
