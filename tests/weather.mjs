/* 時間和天氣測試：node tests/weather.mjs。加上 --live 會實際呼叫一次 Open-Meteo */
import assert from 'node:assert/strict';
import {mock} from 'node:test';
import {timeText,dateText,dayKey} from '../island-test/clock.js';
import {API,EVERY,KEEP,describe,parse,retryIn,startWeather,status,tomorrow,wet} from '../island-test/weather.js';
import {chipHTML,weatherHTML} from '../island-test/dashboard.js';

let n=0,bad=0;
const test=(name,f)=>{n++;try{f()}catch(e){bad++;console.error('不通過：',name,'\n ',e.message)}};
const at=s=>new Date(s),sample=()=>({current:{time:'2026-12-24T17:00',temperature_2m:22.8,apparent_temperature:24,relative_humidity_2m:76,precipitation:0,weather_code:2,is_day:1},
 daily:{time:['2026-12-24','2026-12-25','2026-12-26'],temperature_2m_max:[25.3,19.5,13.1],temperature_2m_min:[17.7,13,10.5],precipitation_probability_max:[10,96,null]}});

/* 時間：用 UTC 時刻檢查台北時間，和執行的電腦在哪個時區無關 */
test('台北時間',()=>assert.equal(timeText(at('2026-12-24T05:38:26Z')),'13:38:26'));
test('午夜是 00 不是 24',()=>assert.equal(timeText(at('2026-12-24T16:00:00Z')),'00:00:00'));
test('日期和星期',()=>assert.equal(dateText(at('2026-12-24T05:38:26Z')),'2026 年 12 月 24 日 · 星期四'));
test('UTC 還在前一天時，台北已經換日',()=>assert.equal(dateText(at('2026-12-24T16:00:00Z')),'2026 年 12 月 25 日 · 星期五'));
test('跨年的明天',()=>assert.equal(dayKey(at('2026-12-31T04:00:00Z'),1),'2027-01-01'));

/* 天氣代碼：官方文件列出的全部都要有文字 */
test('官方代碼都有對照',()=>{for(const c of[0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,97,99])assert.ok(describe(c,true).text,`代碼 ${c}`)});
test('晴天分日夜',()=>{assert.equal(describe(0,true).icon,'clear-day');assert.equal(describe(0,false).icon,'clear-night')});
test('雨天不分日夜',()=>assert.equal(describe(63,true).icon,describe(63,false).icon));
test('沒見過的代碼不亂猜',()=>assert.deepEqual(describe(42,true),{text:'',icon:'cloud'}));

/* 雨勢：決定要不要畫雨絲、畫多密 */
const rainy=(code,rain=0,state='ok')=>wet(state,{code,rain});
test('晴、陰、霧不下雨',()=>{for(const c of[0,1,2,3,45,48])assert.equal(rainy(c),0,`代碼 ${c}`)});
test('面板寫雨的代碼都會下雨',()=>{for(const c of[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,97,99])assert.ok(rainy(c)>0,`代碼 ${c}`)});
test('雨越大越密',()=>{assert.ok(rainy(61)<rainy(63)&&rainy(63)<rainy(65));assert.ok(rainy(80)<rainy(81)&&rainy(81)<rainy(82))});
test('代碼是陰天但有雨量時算小雨',()=>assert.equal(rainy(3,.2),1));
test('下雪不畫雨',()=>{for(const c of[71,73,75,77,85,86])assert.equal(rainy(c,1),0)});
test('沒有資料時不下雨',()=>{assert.equal(wet('loading',null),0);assert.equal(rainy(65,3,'error'),0);assert.equal(rainy(65,3,'old'),3)});

/* 資料整理 */
test('時間當成台北時間讀',()=>assert.equal(parse(sample()).at,Date.parse('2026-12-24T09:00:00Z')));
test('缺主要數字算失敗',()=>{const j=sample();delete j.current.temperature_2m;assert.throws(()=>parse(j));assert.throws(()=>parse({error:true}));assert.throws(()=>parse(null))});
test('沒有預報仍可顯示現在的天氣',()=>{const j=sample();delete j.daily;assert.equal(tomorrow(parse(j),at('2026-12-24T09:00:00Z')),null)});
test('明天用日期對',()=>assert.deepEqual(tomorrow(parse(sample()),at('2026-12-24T09:00:00Z')),{lo:13,hi:19.5,rain:96}));
test('過了午夜，明天要跟著換',()=>assert.equal(tomorrow(parse(sample()),at('2026-12-24T16:05:00Z')).lo,10.5));

/* 更新頻率和失敗處理 */
test('更新間隔 15 分鐘',()=>assert.equal(EVERY,15*60e3));
test('重試間隔逐次拉長，最多 15 分鐘',()=>assert.deepEqual([1,2,3,4,5,9].map(f=>retryIn(f)/60e3),[1,2,4,8,15,15]));
test('四種狀態',()=>{const w={got:0};assert.equal(status(null,0,0),'loading');assert.equal(status(null,1,0),'error');assert.equal(status(w,0,1),'ok');assert.equal(status(w,2,1),'old');assert.equal(status(w,2,KEEP),'error')});

/* 畫面文字 */
const now=at('2026-12-24T09:05:00Z'),html=(s,j=sample())=>weatherHTML(s,s==='ok'||s==='old'?parse(j):null,now).replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const chip=(s,j=sample())=>chipHTML(s,s==='ok'||s==='old'?parse(j):null,now).replace(/<[^>]+>/g,'');
test('小片放氣溫',()=>{assert.equal(chip('ok'),'23°');assert.equal(chip('old'),'23°')});
test('沒有天氣時小片改放時間',()=>{assert.equal(chip('loading'),'17:05');assert.equal(chip('error'),'17:05')});
test('正常',()=>{const t=html('ok');for(const s of['23°','多雲','體感 24°','濕度 76%','降雨 0 mm','明天 13–20°','降雨機率 96%','17:00 更新','Open-Meteo'])assert.ok(t.includes(s),`少了「${s}」：${t}`)});
test('不顯示風速',()=>{assert.ok(!/風/.test(html('ok')));assert.ok(!API.includes('wind'))});
test('用上一筆時要註明時間',()=>assert.ok(html('old').includes('沒有更新，這是 17:00 的資料')));
test('載入中和讀不到',()=>{assert.ok(html('loading').includes('載入中'));assert.ok(html('error').includes('暫時讀不到'))});
test('零度左右不寫成 -0',()=>{const j=sample();j.current.temperature_2m=-.3;assert.ok(!html('ok',j).includes('-0'))});
test('降雨機率沒資料就不寫',()=>{const j=sample();j.daily.precipitation_probability_max=[];assert.ok(!/降雨機率|NaN|undefined|null/.test(html('ok',j)))});

/* 實際跑一遍更新流程：用假的時鐘、網路和瀏覽器，不用真的等 */
{const real=globalThis.fetch,warn=console.warn,hear={},box={},MIN=60e3;let calls=0,down=false,seen=[];console.warn=()=>{};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>box[k]??null,setItem:(k,v)=>{box[k]=v}}});
 globalThis.document={hidden:false,addEventListener:(k,f)=>{hear[k]=f}};globalThis.addEventListener=(k,f)=>{hear[k]=f};
 globalThis.fetch=async()=>{calls++;if(down)throw Error('斷線');return{ok:true,json:async()=>sample()}};
 mock.timers.enable({apis:['setTimeout','Date'],now:+now});
 const rest=()=>new Promise(r=>setImmediate(r)),pass=async m=>{for(let i=0;i<m*2;i++){mock.timers.tick(MIN/2);await rest();await rest()}},last=()=>seen.at(-1);
 startWeather(s=>seen.push(s));const first=seen[0];await pass(1);
 test('一開始是載入中，抓到後變正常',()=>{assert.equal(first,'loading');assert.equal(last(),'ok');assert.equal(calls,1)});
 await pass(60);test('一小時只再抓 4 次',()=>assert.equal(calls,5));
 document.hidden=true;hear.visibilitychange();await pass(60);test('在背景時完全不抓',()=>assert.equal(calls,5));
 document.hidden=false;hear.visibilitychange();await pass(1);test('回到畫面就補抓一次',()=>assert.equal(calls,6));
 down=true;await pass(20);test('斷線時留著上一筆',()=>assert.equal(last(),'old'));
 await pass(120);test('斷線超過 2 小時改成讀不到',()=>assert.equal(last(),'error'));
 const before=calls;down=false;hear.online();await pass(1);test('恢復連線就馬上更新',()=>{assert.equal(calls,before+1);assert.equal(last(),'ok')});
 const again=calls;startWeather(()=>{});await pass(1);test('15 分鐘內重新整理不再抓',()=>assert.equal(calls,again));
 mock.timers.reset();globalThis.fetch=real;console.warn=warn}

if(process.argv.includes('--live')){const r=await fetch(API),j=await r.json();test('實際呼叫 API',()=>{assert.equal(r.status,200);assert.equal(j.utc_offset_seconds,28800);const w=parse(j);assert.ok(Math.abs(Date.now()-w.at)<36e5,'資料時間差超過 1 小時');assert.ok(tomorrow(w,new Date()),'沒有明天的預報')});console.log('API 目前回傳：',JSON.stringify(j.current))}

console.log(`${n-bad}/${n} 項時間和天氣測試通過`);
process.exit(bad?1:0);
