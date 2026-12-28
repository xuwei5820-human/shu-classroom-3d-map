/* 左下角的天氣小片。平常只有圖示和氣溫，點開才有時間、日期和詳細天氣 */
import {startClock,timeText,dateText} from './clock.js';
import {startWeather,describe,tomorrow,wet} from './weather.js';
import {setRain} from './rain.js';

const CLOUD='M7 17h9.5a4 4 0 0 0 .7-7.94A5.8 5.8 0 0 0 6.2 9.9 3.6 3.6 0 0 0 7 17z',HIGH='M7 14h9.5a3.7 3.7 0 0 0 .6-7.35A5.6 5.6 0 0 0 6.4 7.4 3.3 3.3 0 0 0 7 14z',LOW='M8 20h8.5a3.4 3.4 0 0 0 .5-6.76A4.8 4.8 0 0 0 7.9 14 3 3 0 0 0 8 20z';
const ICON={
 'clear-day':'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
 'clear-night':'M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2z',
 'partly-day':LOW+'M5.6 12.4A4 4 0 1 1 12.6 9M9 2v1.4M3.3 4.3l1 1M1.6 10H3M14.7 4.3l-1 1',
 'partly-night':LOW+'M5.4 13.2A5 5 0 0 1 8.6 3.4a4.4 4.4 0 0 0 5 5.6',
 cloud:CLOUD,fog:HIGH+'M5 17.5h14M8 21h8',drizzle:HIGH+'M8.5 17.5v1M12 19.5v1M15.5 17.5v1',rain:HIGH+'M8.5 17l-1 3.5M12.5 17l-1 3.5M16.5 17l-1 3.5',
 snow:HIGH+'M8 18h.01M12 20.5h.01M16 18h.01M12 17.5h.01',thunder:HIGH+'M12.8 11.5L10 16.5h4l-2.6 5'};
const svg=(d,size,w=2)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const deg=v=>Math.round(v)||0;/* 避免出現 -0 */

/* 展開後的內容。全部是數字和固定文字 */
export function weatherHTML(state,w,now){
 if(state==='loading')return'<p class="soft2">天氣載入中…</p>';
 if(state==='error')return'<p>天氣暫時讀不到</p><p class="soft2">連上網路後會自動再試。</p>';
 const{text,icon}=describe(w.code,w.day),t=tomorrow(w,now);
 return`<p class="main">${svg(ICON[icon],24)}<b>${deg(w.temp)}°</b>${text}</p>
 <p>體感 ${deg(w.feels)}°　濕度 ${Math.round(w.humid)}%　降雨 ${w.rain?w.rain.toFixed(1):0} mm</p>
 ${t?`<p>明天 ${deg(t.lo)}–${deg(t.hi)}°${t.rain==null?'':`　降雨機率 ${Math.round(t.rain)}%`}</p>`:''}
 <p class="soft2">${state==='old'?'沒有更新，這是 ':''}${timeText(new Date(w.at)).slice(0,5)} ${state==='old'?'的資料':'更新'} · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`}

/* 小片上的內容。天氣還沒讀到或讀不到時，改放時間 */
export const chipHTML=(state,w,now)=>w&&(state==='ok'||state==='old')?`${svg(ICON[describe(w.code,w.day).icon],20,1.8)}${deg(w.temp)}°`:timeText(now).slice(0,5);

export function startDashboard(el){
 el.innerHTML=`<div id="today" inert><p class="time"></p><p class="date"></p><div id="weather"></div></div><button type="button" aria-controls="today"></button>`;
 const[card,time,date,box,chip]=['#today','.time','.date','#weather','button'].map(s=>el.querySelector(s));
 const open=v=>{card.inert=!v;el.classList.toggle('open',v);chip.setAttribute('aria-expanded',v)};
 chip.onclick=()=>open(card.inert);open(false);
 /* 點到別的地方就收起來，和右下角的圓鈕一樣 */
 addEventListener('pointerdown',e=>{if(!card.inert&&!el.contains(e.target))open(false)},true);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.inert){open(false);chip.focus()}});
 let state='loading',w=null;
 const set=(e,k,v)=>{if(e[k]!==v)e[k]=v},label=now=>{const h=chipHTML(state,w,now);if(chip.dataset.now!==h){chip.dataset.now=h;chip.innerHTML=h;chip.setAttribute('aria-label',`時間和天氣，現在 ${chip.textContent}`)}};
 startClock(now=>{set(time,'textContent',timeText(now).slice(0,5));set(date,'textContent',dateText(now));label(now)});
 /* 網址加 ?rain=1～3 可以預覽小、中、大雨，不影響面板上的真實天氣 */
 const demo=/[?&]rain=([0-3])(&|$)/.exec(location.search);
 startWeather((s,v)=>{state=s;w=v;box.innerHTML=weatherHTML(s,v,Date.now());label(new Date());setRain(demo?+demo[1]:wet(s,v))});
 el.hidden=false}
