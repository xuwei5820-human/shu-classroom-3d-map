import {fl} from '../js/data-adapter.js';
import {norm,findPlaces} from '../js/search.js';
import {story,groupWater,rankWater,wing} from './water.js';
import {send,studentNo,TEXT_MAX,SCHOOL} from './report.js';

/* 步道資料要用到才載入，不拖慢開頁 */
const paths=()=>Promise.all([import('./route.js'),import('./follow.js')]).then(([a,b])=>({...a,...b}));

const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const metres=v=>v<1000?`${Math.max(10,Math.round(v/10)*10)} 公尺`:`${(v/1000).toFixed(1)} 公里`;

export function createUI({B,byId,idx,BOX,site},find,recommend,app){
const isle=$('island'),inner=$('inner'),form=$('f'),q=$('q'),list=$('list'),pill=$('pill'),card=$('card'),side=$('side'),tab=$('tab'),veil=$('veil'),cup=$('ice'),menu=$('menu'),tools=$('tools'),knob=$('fold');
let hits=[],cur=0,goal=null,job=null,timer=0,shown=null,ice=null,trip=null;

/* ── 懸浮島：固定在上方。center 搜尋、typing 打字、card 卡片、pill 膠囊 ── */
/* 鏡頭要讓開的範圍。寬螢幕環繞時多讓一點，校園才會在畫面中間，不會下半部都是民宅 */
const room=low=>{app.pad=isle.dataset.mode==='center'&&innerWidth>=900?{top:innerHeight*.26,bottom:0}:{top:Math.min(low,innerHeight*.5),bottom:36};app.view?.size()};
function settle(){app.cover=isle.getBoundingClientRect();room(app.cover.bottom)}
function mode(m,show){
 const from=isle.offsetHeight;for(const e of[form,pill,card])e.hidden=e!==show;
 document.body.dataset.mode=isle.dataset.mode=m;fit(from);
 /* 搜尋框開著（包含打字時）就讓校園環繞，選到教室或碰到地圖就停 */
 app.tour=m==='center'||m==='typing';app.view?.tour()}
/* 內容換了之後，讓高度平滑變化 */
function fit(from=isle.offsetHeight){
 isle.style.height='auto';const to=inner.offsetHeight;isle.style.height=from+'px';isle.offsetHeight;isle.style.height=to+'px';
 app.glass?.morph(true);clearTimeout(timer);timer=setTimeout(()=>{app.glass?.morph(false);settle()},460);
 /* 鏡頭先照變形後的位置算，不等動畫結束 */
 room(isle.offsetTop+to)}
/* 計時器可能比動畫早到，量到移動中的位置，所以動畫真的停下時再量一次 */
isle.addEventListener('transitionend',e=>{if(e.target===isle&&e.propertyName==='height')settle()});
new ResizeObserver(()=>{if(isle.style.height!==inner.offsetHeight+'px')fit()}).observe(inner);
const setHash=h=>{try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch{}};
const scene=()=>{app.view?.clear();app.view?.paint();look()};
const put=(html,m='card')=>{card.innerHTML=html;mode(m,card)};
const X='<button type="button" class="x" data-do="home" aria-label="關閉，重新搜尋">×</button>';
/* 展開的卡片最下面都放這一行，按了開回報表單 */
const HELP='<button type="button" class="link" data-do="report">遇到問題？</button>';

/* 目標 goal 可能是教室、整棟大樓，或地圖上的一個點（店家、郵局、操場…，放在 spot）。3D 用 app.mark 知道要標哪個點 */
const onMap=r=>!!r?.spot?.at;
Object.defineProperty(app,'mark',{get:()=>onMap(goal)&&!goal.spot.tagged?goal.spot:null});
const look=()=>onMap(goal)?visit(goal.spot):app.view?.focus();

function halt(){job?.stop?.();trip?.stop();job=shown=trip=null}
function home(focus){halt();dry();goal=null;app.sel=null;setHash('');q.value='';list.innerHTML='';$('clear').hidden=true;mode('center',form);scene();if(focus)q.focus()}
/* 手指碰地圖：收鍵盤；還沒選教室時把對話框縮成膠囊，讓出畫面 */
function touchMap(){q.blur();shut();if(trip)trip.held=true;if(!goal&&!form.hidden){list.innerHTML='';mode('pill',pill)}}
pill.onclick=()=>{mode('center',form);q.focus()};

/* ── 選到教室或大樓：先問要不要用位置帶路 ── */
const place=r=>r.b.name+(r.f?' '+story(r.f):'');
const nameOf=r=>onMap(r)?r.spot.name:r.code||r.use||r.b.name,whereOf=r=>onMap(r)?r.spot.where||'地圖上的位置':r.f==null?r.b.name:place(r);
const KEEP='帶路時會持續更新位置，到了就停。不上傳、不儲存。';
const OFFER='<p class="ask">要用你現在的位置帶路嗎？</p><div class="two"><button type="button" class="go" data-do="go">帶我去</button><button type="button" data-do="later">先不用</button></div><p class="soft">'+KEEP+'</p>';
function ask(r){halt();dry();goal=r;app.sel=r.f==null?{b:r.b}:r;setHash(r.code||r.spot?.id||r.b.id);q.value=r.code||r.use||r.b.name;q.blur();shut();
 const whole=r.f==null,see=whole?'':BOX[r.code]?'紅色方塊就是這間。':r.f?'亮起的是所在樓層，隔間位置還沒有資料。':esc(r.spot?.how||'官網沒有寫在哪一樓。');
 put(`${X}<h2${!whole&&!r.code&&r.use.length>6?' class="name"':''}>${esc(whole?r.b.name:r.code||r.use)}</h2><p class="at">${whole?'':`<b>${esc(place(r))}</b>`}${!whole&&r.code?`<span>${esc(r.use)}</span>`:''}</p>
 ${r.guess?'<p class="warn">官網樓層表沒有這間。樓層是依號碼推測的，請再確認。</p>':''}${see?`<p class="soft">${see}</p>`:''}
 ${OFFER}`);scene();paths()}

/* 縮成上方的島，點一下展開走法 */
const TOP=(a,b,x=X)=>`<button type="button" class="now" data-do="more" aria-expanded="false"><b>${a}</b><span>${b}</span></button>${x}`;
const how=r=>onMap(r)?`${r.spot.how?`<p>${esc(r.spot.how)}</p>`:''}${r.spot.food?'<p class="soft">2026 年 12 月確認過還在，營業時間請看店家公告。</p>':''}`:`${r.spot?.how?`<p>${esc(r.spot.how)}</p>`:''}<p>${r.b.how}</p>${r.b.tip?`<p class="warn">${r.b.tip}</p>`:''}`;
const NEXT=(go,r,act='go')=>`<div class="two"><button type="button" class="go" data-do="${act}">${go}</button><button type="button" data-do="home">${onMap(r)?'找別的':'找別間'}</button></div>${HELP}`;
function later(){halt();const r=goal;put(`${TOP(esc(nameOf(r)),esc(whereOf(r)))}<div class="more" hidden>${how(r)}${NEXT('帶我去',r)}</div>`,'pill');app.view?.clear();look()}

/* 沒辦法帶路時說明原因和怎麼處理。不列地點讓人選：新生不認得校內的大樓 */
const IOS=/iPhone|iPad/.test(navigator.userAgent);
function stuck(title,why){halt();app.view?.clear();put(`${X}<h2 class="name">${title}</h2><p class="warn">${why}</p><div class="two"><button type="button" class="go" data-do="go">再試一次</button><button type="button" data-do="later">先看地圖</button></div>`)}
const WHY={1:['手機沒有允許定位',(IOS?'到「設定 → 隱私權與安全性 → 定位服務 → Safari 網站」，改成「使用 App 期間」。':'點網址列左邊的圖示，在「權限」把「位置」打開。')+'從 LINE 或 IG 開的話，請改用 Safari 或 Chrome。'],0:['這個瀏覽器不能定位','請改用 Safari 或 Chrome 開這個網頁。']};

/* 抓一次位置，帶路和冰水地圖共用。成功是 {p,m}，沒辦法用是 {why}，中途取消是 null。then 是「到學校後再按一次，」的下一句 */
async function where(mine,then){
 let p,m;try{m=await paths();if(job!==mine)return null;const l=m.locate();mine.stop=l.stop;p=await l.done}
 catch(e){return job!==mine?null:{why:WHY[e.code]||['抓不到你的位置','確認手機的定位有打開，走到空曠一點的地方再試一次。']}}
 if(job!==mine)return null;const far=m.offCampus(p.at);
 if(far>400&&p.acc<far)return{why:['您似乎不在學校',`離校園約 ${metres(far)}。到學校後再按一次，${then}`]};
 if(p.acc>100)return{why:['位置還不夠準',`現在的誤差約 ${metres(p.acc)}，可能會帶錯路。走到空曠的地方，並確認手機有開「精確位置」。`]};
 return{p,m}}

async function go(){halt();const mine=job={};
 put(`${X}<h2 class="name">定位中，請站好…</h2><p class="soft">通常幾秒就好。手機會問你要不要允許使用位置。</p>`);
 const r=await where(mine,'就會從您站的地方開始帶路。');if(!r)return;if(r.why)return stuck(...r.why);
 const to=onMap(goal)?[null,r.m.around(goal.spot.door||goal.spot.at)]:[goal.b];lead(r.m,r.m.routeTo(r.p.at,...to),r.p.acc,to)}

/* ── 帶路 ── */
function lead(m,w,acc,to){halt();const r=goal;if(!w)return stuck('這裡還沒有路線資料','換個位置再試一次。');
 const here=w.length<20,point=onMap(r);shown=w.points;const near=[point?`你就在${nameOf(r)}附近`:`你就在${r.b.name}旁邊`,point?whereOf(r):r.f?'上到 '+story(r.f):'抬頭就是'];
 put(`${here?TOP(...near.map(esc)):TOP('往'+esc(point?nameOf(r):place(r)),`從你的位置走約 ${w.minutes} 分鐘，${metres(w.length)}`)}
 <div class="more" hidden>${how(r)}${GATED(w)}<p class="soft">${acc>30?`位置誤差約 ${metres(acc)}。`:''}${!point?'路線只到大樓旁邊，入口位置還沒確認。':w.gap>12?`路線只到附近的路上，離它約 ${metres(w.gap)}。`:'路線只到附近的路上。'}${w.guess?'校內有一段走線是推估的。':''}</p>${here?NEXT('更新我的位置',r):NEXT('看整條路線',r,'whole')}</div>`,'pill');
 app.view?.guide(shown,ME);if(!here)track(m,w,to,170,t=>t.done?near:[null,togo(t)])}
/* 帶路中：藍點跟著人走，計算在 follow.js。to 是目的地（給 routeTo 用的大樓和範圍），words 把現在的狀態寫成標題和說明，標題是 null 表示不換 */
const ME='你在這裡',QUIET=15000,GATED=w=>`<p class="warn" data-gate${w.card?'':' hidden'}>這條路會經過小門，要刷學生證。</p>`;
const togo=t=>`還有 ${metres(t.left)}，約 ${t.minutes} 分鐘`;
function track(m,w,to,least,words){
 const f=m.createFollow(w,...to),mine=trip={left:w.length,minutes:w.minutes,words,held:false};let hush=0,turned=0;
 /* 太久沒有新位置也算訊號不好 */
 const quiet=()=>{clearTimeout(hush);hush=setTimeout(()=>{mine.weak=true;tell()},QUIET)};
 const off=m.watch(q=>{quiet();const s=f.step(q);
  mine.weak=s.type==='weak';if(!mine.weak)mine.from=q.at;
  Object.assign(mine,{left:s.left,minutes:s.minutes,here:s});
  if(s.type==='turn'){shown=s.route.points;turned=q.t;app.view?.guide(shown,ME,least,mine.held?'hold':'fit')}
  else if(s.type==='move'||s.type==='done')app.view?.move(s.at,s.i);
  mine.fresh=turned&&q.t-turned<6000;if(s.type==='done'){mine.done=true;mine.stop()}
  tell()},()=>{mine.lost=true;mine.stop();tell()});
 mine.stop=()=>{clearTimeout(hush);off()};quiet()}
/* 把帶路的狀態寫到卡片上。正在寫回報時先不動，回來時再補 */
function tell(){const t=trip,b=card.querySelector('.now b'),s=card.querySelector('.now span');if(!t||!s||writing())return;
 const[title,sub]=t.words(t),text=t.done?sub:t.lost?'定位被關掉了，藍點不會再動':t.weak?'訊號不好，藍點先停在剛剛的位置':(t.fresh?'換了一條路。':'')+sub;
 /* 距離一直變，不讓報讀軟體每次都念；到了才念 */
 s.setAttribute('aria-live',t.done||t.lost?'polite':'off');
 if(title&&b.textContent!==title)b.textContent=title;if(s.textContent!==text)s.textContent=text;
 const gate=card.querySelector('[data-gate]'),w=card.querySelector('[data-do=whole]');if(gate&&t.here)gate.hidden=!t.here.route.card;
 if(w&&(t.done||t.lost)){w.dataset.do='go';w.textContent='更新我的位置'}}
const whole=()=>{if(trip)trip.held=false;app.view?.whole()};
/* ── 冰水地圖：從右下角圓鈕進來。地圖只留冰水標籤，並自動說出走路最近的一台 ── */
const NOICE='<button type="button" class="x" data-do="dry" aria-label="關閉冰水地圖">×</button>',GLASSES='<svg class="cup" aria-hidden="true"><use href="#cup"/></svg>';
let taps=null;const water=async()=>{if(!taps){const r=await fetch(new URL('../data/water.json',import.meta.url));if(!r.ok)throw Error('water.json '+r.status);taps=groupWater((await r.json()).points,byId)}return taps};
const same=(a,b)=>a===b||!!a.detail&&a.detail===b.detail; /* 舍我樓點 R 或 S 都算同一棟 */
/* 標籤交給 3D；3D 還沒載好時，ready() 會再補一次 */
const pour=()=>app.view?.water(ice&&ice.spots.map(s=>({b:s.b,html:`${GLASSES}<i>${esc(s.b.name)}</i><b>${s.short}</b>`})),b=>writing()||iceAt(b));
function dry(){if(!ice)return;ice=null;cup.setAttribute('aria-pressed','false');pour()}
async function findIce(){halt();goal=null;app.sel=null;setHash('');q.value='';list.innerHTML='';$('clear').hidden=true;q.blur();shut();
 app.view?.clear();app.view?.paint();
 const mine=job={};ice={spots:[],acc:null};cup.setAttribute('aria-pressed','true');
 put(`${NOICE}<h2 class="name">正在找離你最近的冰水…</h2><p class="soft">手機會問你要不要允許使用位置。${KEEP}</p>`);
 try{const s=await water();if(job!==mine)return;ice.spots=s}catch(e){console.error(e);if(job===mine)put(`${NOICE}<h2 class="name">冰水資料沒有載入</h2><p class="warn">確認網路有連上，再試一次。</p><div class="two"><button type="button" class="go" data-do="water">再試一次</button></div>`);return}
 lift();app.view?.clear();pour();app.view?.focus();
 const r=await where(mine,'就會告訴您最近的冰水在哪裡。');if(!r)return;if(r.why)return iceAll(...r.why);
 ice.spots=rankWater(r.p.at,ice.spots,r.m);ice.acc=r.p.acc;ice.m=r.m;iceAt(ice.spots[0].b)}
/* 天氣小片和圓鈕佔住最下面一排，鏡頭要避開 */
const lift=()=>{app.low=innerHeight-knob.getBoundingClientRect().top};
/* 清單：算得出距離時由近到遠 */
const rows=skip=>`<ul class="spots">${ice.spots.map((s,i)=>s===skip?'':`<li><button type="button" data-ice="${i}"><b>${esc(s.b.name)} ${s.floors}</b><span>${esc(s.place)}</span>${ice.acc==null?'':`<i>${s.far?metres(s.far):'這棟'}</i>`}</button></li>`).join('')}</ul>`;
/* 走了一段才換地方看時，距離從現在的位置重算 */
const recount=()=>{if(trip?.from&&ice?.m)ice.spots=rankWater(trip.from,ice.spots,ice.m)};
/* 整張冰水地圖。title、why 是沒辦法算距離的原因 */
function iceAll(title,why){recount();halt();lift();app.sel=null;const n=ice.spots.reduce((t,s)=>t+s.list.length,0);
 put(`${TOP(title||`冰水地圖，共 ${n} 台`,title?`點這裡看原因，和全部 ${n} 台冰水`:'點標籤看位置，點這裡看清單',NOICE)}<div class="more" hidden>${why?`<p class="warn">${why}</p>`:''}<div class="two one"><button type="button" class="go" data-do="water">${title?'再試一次':'更新我的位置'}</button></div>${rows()}${HELP}</div>`,'pill');
 app.view?.clear();app.view?.paint();app.view?.focus()}
/* 其中一棟的冰水。有位置就畫路線，沒有就只看那一層 */
function iceAt(b){recount();const s=ice?.spots.find(s=>same(s.b,b));if(!s)return;halt();app.sel={b:s.b,f:s.floor,code:'',use:'冰水'};
 const at=esc(s.b.name)+' '+s.floors,known=ice.acc!=null,here=known&&s.far<20,road=known&&s.far>0&&s.w;
 put(`${TOP((known&&s===ice.spots[0]?'最近的冰水：':'')+at,esc(s.place)+(!known?'':s.far===0?'。你就在這棟':here?'。你就在旁邊':`。走約 ${metres(s.far)}，${s.w.minutes} 分鐘`),NOICE)}
 <div class="more" hidden>${how(s)}${road?GATED(road):''}<p class="soft">${known&&ice.acc>30?`位置誤差約 ${metres(ice.acc)}，最近的可能是隔壁那棟。`:''}${known?'距離算到大樓旁邊，不含上下樓。':''}冰水位置參考網路貼文，還沒到現場核對。</p><div class="two"><button type="button" class="go" data-do="water">${known?'重新找最近的':'找最近的'}</button><button type="button" data-do="all">看整張地圖</button></div><h3>其他冰水</h3>${rows(s)}${HELP}</div>`,'pill');
 app.view?.clear();app.view?.paint();if(road){shown=road.points;app.view?.guide(shown,ME,300);if(!here){const spot=s.b.name+' '+s.floors;track(ice.m,road,[s.b,wing(s.b)||undefined],300,t=>t.done?['到了：'+spot,s.place+'。你就在旁邊']:[null,s.place+'。'+togo(t)])}}else app.view?.focus()}
cup.onclick=()=>{fold();ice?home():findIce()};
/* 3D 比介面晚載好時，補上目前的教室和路線 */
function ready(){if(ice)pour();scene();if(shown){app.view.guide(shown,ME);if(trip?.here)app.view.move(trip.here.at,trip.here.i)}}
function more(){const m=card.querySelector('.more'),b=card.querySelector('.now');m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden);fit()}
card.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.ice)return iceAt(ice.spots[t.dataset.ice].b);({home:()=>home(true),go,later,more,whole,water:findIce,all:()=>iceAll(),dry:()=>home(),report,back:()=>back()})[t.dataset.do]?.()});

/* ── 「遇到問題？」：從右下角圓鈕、展開的卡片和搜尋找不到時進來。送出和檢查在 report.js ── */
/* draft 留著寫到一半的字，不小心關掉再打開還在；只在這一頁的記憶體裡，不存進手機 */
const draft={studentId:'',name:'',text:''};let back=home,about='';
/* 正在寫的時候，點到地圖不會跳走 */
const writing=()=>!card.hidden&&!!card.querySelector('.report');
/* 現在看的是什麼，跟著回報一起送 */
const seeing=()=>{const s=q.value.trim();return ice?['冰水地圖',app.sel&&app.sel.b.name+' '+story(app.sel.f)].filter(Boolean).join('｜'):goal?[...new Set([nameOf(goal),whereOf(goal)])].join('｜'):s?`搜尋「${s}」`:'首頁'};
const BACK='<button type="button" class="x" data-do="back" aria-label="關閉，回到剛剛的畫面">×</button>';
function report(){shut();fold();if(writing())return;
 about=seeing();const m=isle.dataset.mode,was=[form,pill,card].find(e=>!e.hidden),html=card.innerHTML;
 /* 還在定位就先停下來，不然抓到位置時會蓋掉表單 */
 if(job){halt();back=goal?later:()=>home()}else back=()=>{card.innerHTML=html;mode(m,was);tell()};
 const v=k=>esc(draft[k]);
 put(`${BACK}<h2 class="name" tabindex="-1">遇到問題？</h2><p class="soft">不用登入，寫完按送出就好。</p>
 <form class="report" autocomplete="off" novalidate><div class="pair"><label>學號（可不填）<input name="studentId" value="${v('studentId')}" autocapitalize="none" spellcheck="false"></label><label>姓名（可不填）<input name="name" value="${v('name')}"></label></div>
 <label>遇到的問題<textarea name="text" rows="4" placeholder="例如：教室樓層不對、路線走不通、按鈕沒反應">${v('text')}</textarea></label>
 <p class="soft under"><span>有留學號才能回覆你，會寄到學校信箱。</span><span id="count" aria-live="off"></span></p>
 <p class="warn" role="alert" hidden></p><button type="submit" class="go">送出</button>
 <p class="soft">只有網站管理員看得到。會一起送出你正在看的畫面（${esc(about)}）和瀏覽器版本，不含你的位置。</p></form>`);
 count();card.querySelector('h2').focus({preventScroll:true})}
function count(){const n=draft.text.trim().length,c=$('count');c.textContent=`${n}／${TEXT_MAX}`;c.classList.toggle('over',n>TEXT_MAX)}
card.addEventListener('input',e=>{if(e.target.name in draft){draft[e.target.name]=e.target.value;count()}});
card.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('.go'),err=f.querySelector('.warn'),parts=[...f.elements];
 err.hidden=true;b.textContent='送出中…';const sent=send(draft,about,navigator.userAgent);for(const x of parts)x.disabled=true;
 try{await sent}catch(x){for(const y of parts)y.disabled=false;b.textContent='送出';err.textContent=x.message;err.hidden=false;err.scrollIntoView({block:'nearest'});return}
 const no=studentNo(draft.studentId);Object.assign(draft,{studentId:'',name:'',text:''});if(!f.isConnected)return;
 put(`${BACK}<h2 class="name" tabindex="-1">我們已收到你的資料</h2><p>後續會有專人為您服務。</p><p class="soft">${no?`需要回覆時，會寄到 ${esc(no)}@${SCHOOL}。`:'你沒有留學號，我們會看你寫的問題，但沒辦法另外回覆。'}</p><div class="two one"><button type="button" class="go" data-do="back">回到剛剛的畫面</button></div>`);
 card.querySelector('h2').focus({preventScroll:true})});
$('trouble').onclick=report;

function showB(b){ask({b})}
/* 有沿路視角的走近看，沒有的從空中看 */
const visit=p=>{const v=p.view||p.preset;v?app.view?.preset(v):app.view?.near(...p.at)};
/* 地標：說明卡加上走近看的視角。地圖上本來就有它的標籤，不用再標一次（tagged） */
function showPlace(p){halt();dry();goal={spot:{...p,tagged:true,where:'言論廣場',how:p.directions}};app.sel=null;setHash(p.id);q.value='';q.blur();shut();put(`${TOP(esc(p.name),'言論廣場')}<div class="more" hidden><h2 class="name">${esc(p.title)}</h2><p>${esc(p.text)}</p><p>${esc(p.directions)}</p>${NEXT('帶我去',goal)}</div>`,'pill');scene();paths()}
/* 店家、郵局、操場…：地圖上的一個點，和教室一樣先問要不要帶路 */
function showSpot(s){halt();dry();goal={spot:s};app.sel=null;setHash(s.id||'');q.value=s.name;q.blur();shut();
 put(`${X}<h2${s.name.length>6?' class="name"':''}>${esc(s.name)}</h2><p class="at"><b>${esc(whereOf(goal))}</b></p>${how(goal)}${OFFER}`);scene();paths()}
function showMsg(t,m){halt();dry();goal=null;app.sel=null;shut();put(`${X}<h2 class="name">${esc(t)}</h2><p class="warn">${esc(m)}</p>`);scene()}

/* ── 搜尋。find() 沿用正式版 ── */
const choose=r=>r.place?showPlace(r.place):onMap(r)?showSpot(r.spot):r.f==null?ask({b:r.b}):ask(r);
const row=(r,i)=>{const[a,b,c]=r.place?['地標',r.place.title,'言論廣場']:onMap(r)?[r.spot.kind||'地點',r.spot.name,r.spot.where||'在地圖上']:r.f==null?[r.b.nocode?'大樓':r.b.id,r.b.name,'整棟']:[r.code||r.spot?.kind||'—',r.use,r.spot?.where||r.b.name+' '+fl(r.f)];
 return`<li class="${i===cur?'cur':''}"><button type="button" data-i="${i}"><strong>${esc(a)}</strong><em>${esc(b)}</em><i>${esc(c)}</i></button></li>`};
/* 地標排在教室後面，猜的放最下面。只有猜的而且不只一個時不先選好，讓使用者自己挑 */
function suggest(){const f=recommend(q.value),P=findPlaces(site.landmarks,q.value).map(place=>({place})),sure=[...f.hits.slice(0,8-P.length),...P],n=sure.length;hits=[...sure,...f.guesses];cur=n||hits.length===1?0:-1;$('clear').hidden=!q.value;
 const say=n?'':f.msg||(hits.length||!norm(q.value)?'':'找不到「'+q.value.trim()+'」。請確認代碼，例如 R602，或改搜系所名稱。');
 list.innerHTML=(say?`<li><p>${esc(say)}</p></li>`:'')+sure.map(row).join('')+(f.guesses.length?'<li class="hint"><p>你是不是要找</p></li>'+f.guesses.map((r,i)=>row(r,n+i)).join(''):'')
 +(hits.length||!norm(q.value)?'':'<li><button type="button" data-report><strong>遇到問題？</strong><em>告訴我們你要找什麼</em></button></li>')}
q.addEventListener('input',()=>{if(isle.dataset.mode==='center')mode('typing',form);suggest()});
q.addEventListener('focus',()=>{shut();if(isle.dataset.mode==='center')mode('typing',form);if(q.value)suggest()});
q.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==q&&!q.value&&isle.dataset.mode==='typing')mode('center',form)},120));
q.addEventListener('keydown',e=>{if(e.key==='Escape'){list.innerHTML='';q.blur()}if((e.key==='ArrowDown'||e.key==='ArrowUp')&&hits.length){e.preventDefault();cur=cur<0?(e.key==='ArrowDown'?0:hits.length-1):(cur+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;for(const b of list.querySelectorAll('[data-i]'))b.parentNode.classList.toggle('cur',+b.dataset.i===cur)}});
list.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if('report'in t.dataset)report();else choose(hits[t.dataset.i])});
form.addEventListener('submit',e=>{e.preventDefault();const at=cur;suggest();if(hits[at])choose(hits[at]);else q.blur()});
$('clear').onclick=()=>{q.value='';suggest();q.focus()};

/* ── 右下角的圓鈕：點了往上展開；選了功能、點到別的地方就收起來 ── */
function fold(open=false){if(!open&&tools.contains(document.activeElement))knob.focus({preventScroll:true});
 tools.inert=!open;menu.classList.toggle('open',open);knob.setAttribute('aria-expanded',open);knob.setAttribute('aria-label',open?'收起':'更多功能')}
knob.onclick=()=>fold(tools.inert);
addEventListener('pointerdown',e=>{if(!tools.inert&&!menu.contains(e.target))fold()},true);

/* ── 側頁：從右下角圓鈕的「大樓清單」打開 ── */
const VIEWS=[['從山洞口走進來',[['gate','山洞口'],['tunnel','山洞裡'],['exit','出山洞'],['studioG','播客直播間'],['studio','廣電大樓工地'],['exterior','言論廣場'],['statue','舍我爺爺'],['forum','舍我爺爺旁的平台'],['walk','舍我樓'],['plaza','學校廣場']]],['試院路和傳播學院',[['hall','大禮堂'],['side','學校側門'],['north','試院路校門'],['comm','傳播學院大門'],['shops','門外的店面'],['xinyuan','新苑宿舍'],['hilife','萊爾富']]],['從小門走到管院',[['alley','看全程'],['a1','小門'],['a2','試院路直走'],['a3','右轉試院路 1 巷'],['a4','左轉木柵路一段 117 巷'],['a5','管院側門'],['orb','管院噴水雕塑']]]];
side.innerHTML=`<header><h2>大樓清單</h2><button type="button" class="x" data-shut aria-label="收起側頁">×</button></header><div class="pages">${B.map(b=>`<details name="page" data-b="${b.id}"><summary>${b.nocode?'':`<b>${b.id}</b>`}${esc(b.name)}</summary><div class="body"></div></details>`).join('')}
<details name="page"><summary>沿路看看</summary><div class="body">${VIEWS.map(([t,v])=>`<h3>${t}</h3><div class="rooms">${v.map(([k,n])=>`<button type="button" data-v="${k}">${n}</button>`).join('')}</div>`).join('')}</div></details>
<details name="page"><summary>關於這個網站</summary><div class="body"><p>學生自製，非官方。教室資料：<a href="https://www.shu.edu.tw/SHU-Building.aspx" target="_blank" rel="noopener">世新大學官網樓層表</a>（2026 年 12 月 22 日查詢）。平面輪廓、位置與步道：© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>。周邊山坡：<a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>（Mapzen；SRTM、GMTED2010 由美國地質調查局提供，ETOPO1 由 NOAA 提供）。冰水位置：網路貼文「冰水地點速覽」（2026 年 12 月 25 日取得），還沒到現場核對。天氣：<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>（<a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hant" target="_blank" rel="noopener">CC BY 4.0</a>），是氣象模型的估計值，不是現場測量。「遇到問題？」送出的內容存在 Google Firebase，只有網站管理員看得到。部分走法參考 Dcard 學生整理。樓高、地形和外牆細節是示意，照片沒拍到的面是推估。</p></div></details></div>`;
/* 教室很多，翻開那一頁才產生 */
side.addEventListener('toggle',e=>{const d=e.target,b=byId[d.dataset.b],body=d.querySelector('.body');if(!d.open||!b||body.childElementCount)return;
 body.innerHTML=`<p>${b.how}</p>${b.tip?`<p class="warn">${b.tip}</p>`:''}<button type="button" class="go" data-b="${b.id}">在地圖上看這棟</button>${Object.keys(b.f).map(Number).filter(f=>b.f[f].length).sort((x,y)=>(y||-99)-(x||-99)).map(f=>`<h3>${story(f)||'官網未標樓層'}</h3><div class="rooms">${b.f[f].map(r=>`<button type="button" data-r="${idx.indexOf(r)}">${r.code?`<b>${esc(r.code)}</b> `:''}${esc(r.spot?.name||r.use)}</button>`).join('')}</div>`).join('')}`},true);
/* 清單開著時暫停環繞，關掉後從原處接著轉 */
const hold=v=>{app.hold=v;app.view?.wake()};
function openSide(){side.inert=false;hold(true);document.body.classList.add('side');veil.hidden=false;tab.setAttribute('aria-expanded','true');side.querySelector('[data-shut]').focus({preventScroll:true})}
function shut(){if(side.inert)return;side.inert=true;hold(false);document.body.classList.remove('side');veil.hidden=true;tab.setAttribute('aria-expanded','false')}
tab.onclick=()=>{fold();openSide()};veil.onclick=shut;
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!side.inert){shut();knob.focus()}else if(!tools.inert)fold()});
side.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if('shut'in d){shut();knob.focus()}else if(d.r)choose(idx[d.r]);else if(d.b)showB(byId[d.b]);else if(site.landmarks.some(p=>p.preset===d.v))showPlace(site.landmarks.find(p=>p.preset===d.v));else if(d.v){halt();dry();goal=null;app.sel=null;setHash('');shut();mode('pill',pill);app.view?.clear();app.view?.paint();app.view?.preset(d.v)}});
/* 往右滑收起側頁 */
{let x=0,y=0;side.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});side.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(t.clientX-x>70&&Math.abs(t.clientY-y)<50)shut()},{passive:true})}

/* iPhone 的鍵盤會蓋住畫面但不改視窗高度，清單高度要看 visualViewport */
const vv=()=>document.documentElement.style.setProperty('--seen',(visualViewport?.height||innerHeight)+'px');
visualViewport?.addEventListener('resize',vv);vv();addEventListener('resize',()=>fit());

function open(h){const c=norm(decodeURIComponent(h||''));if(!c)return home();const r=idx.find(r=>r.code===c);if(r)return choose(r);if(byId[c])return showB(byId[c]);const p=site.landmarks.find(p=>p.id===c);if(p)return showPlace(p);const s=site.places.find(p=>p.id===c);if(s){const f=recommend(s.name);return choose([...f.hits,...f.guesses].find(x=>x.spot===s))}const f=find(c);if(f.hits[0]?.guess)return ask(f.hits[0]);home()}
/* 程式載好前就先打的字要留著 */
const early=q.value;
function start(h){open(h);if(early&&!goal){q.value=early;mode('typing',form);suggest()}}
/* 地圖上的點選。冰水地圖開著時只認有冰水的大樓，不小心點到別的不會跳走；正在寫回報時都不跳 */
return{open,start,ready,showB:b=>writing()||(ice?iceAt(b):showB(b)),showMsg:(t,m)=>writing()||ice||showMsg(t,m),showPlace:p=>writing()||ice||showPlace(p),touchMap,q}}
