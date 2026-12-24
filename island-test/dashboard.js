/* 左下角的時間和天氣面板。平常只有時間和日期，按縮放按鈕才展開天氣 */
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

export function startDashboard(el){
 el.innerHTML=`<p class="place">SHU CAMPUS · TAIPEI</p><p class="time"></p><p class="date"></p><div id="weather" hidden></div>
 <button type="button" aria-controls="weather"><i>${svg('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',15,2.6)}${svg('M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7',15,2.6)}</i></button>`;
 const[time,date,box,btn]=['.time','.date','#weather','button'].map(s=>el.querySelector(s));
 const open=v=>{box.hidden=!v;el.classList.toggle('open',v);btn.setAttribute('aria-expanded',v);btn.setAttribute('aria-label',v?'收起天氣':'展開天氣')};
 btn.onclick=()=>open(box.hidden);open(false);
 startClock(now=>{time.textContent=timeText(now);const d=dateText(now);if(date.textContent!==d)date.textContent=d});
 /* 網址加 ?rain=1～3 可以預覽小、中、大雨，不影響面板上的真實天氣 */
 const demo=/[?&]rain=([0-3])(&|$)/.exec(location.search);
 startWeather((state,w)=>{box.innerHTML=weatherHTML(state,w,Date.now());setRain(demo?+demo[1]:wet(state,w))});
 /* 選了教室就收起天氣，把畫面留給地圖 */
 let was=document.body.dataset.mode;
 new MutationObserver(()=>{const m=document.body.dataset.mode;if(m===was)return;was=m;if(m==='card')open(false)}).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
 el.hidden=false}
