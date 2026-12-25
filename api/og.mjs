/* 分享預覽圖。vercel.json 把 /island-test/og.jpg 轉到這裡，依台灣現在的時間回傳白天、黃昏或晚上那一張。
   LINE 等平台會把抓到的圖存一陣子，所以換圖會慢一點。改了要跑 node tests/og.mjs。 */
import {readFile} from 'node:fs/promises';

const IMG={day:new URL('../island-test/og-day.jpg',import.meta.url),dusk:new URL('../island-test/og-dusk.jpg',import.meta.url),night:new URL('../island-test/og-night.jpg',import.meta.url)};
const LAT=24.98956,LON=121.54705,RAD=Math.PI/180;

/* 學校當天的日出、日落，單位是台灣時間的分鐘。誤差幾分鐘，用來換圖夠了 */
export function sun(date){
 const t=new Date(+date+8*36e5),n=(Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate())-Date.UTC(t.getUTCFullYear(),0,0))/864e5;
 const b=2*Math.PI*(n-81)/364,eot=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),dec=23.45*RAD*Math.sin(2*Math.PI*(284+n)/365);
 const half=Math.acos((Math.sin(-.833*RAD)-Math.sin(LAT*RAD)*Math.sin(dec))/(Math.cos(LAT*RAD)*Math.cos(dec)))/RAD*4,noon=1200-4*LON-eot;
 return{rise:noon-half,set:noon+half,now:t.getUTCHours()*60+t.getUTCMinutes()}}

/* 黃昏從日落前一小時到日落後半小時 */
export function phase(date){const{rise,set,now}=sun(date);return now<rise||now>=set+30?'night':now<set-60?'day':'dusk'}

export async function GET(){
 return new Response(await readFile(IMG[phase(new Date())]),{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=300, s-maxage=300'}})}
