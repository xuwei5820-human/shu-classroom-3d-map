import {fl} from '../js/data-adapter.js';
import {norm} from '../js/search.js';
import {routeTo,locate,offCampus} from './route.js';

const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const story=f=>f>0?`${f} 樓`:f<0?`地下 ${-f} 樓`:'';
const metres=v=>v<1000?`${Math.max(10,Math.round(v/10)*10)} 公尺`:`${(v/1000).toFixed(1)} 公里`;

export function createUI({B,byId,idx,BOX,site},find,app){
const isle=$('island'),inner=$('inner'),form=$('f'),q=$('q'),list=$('list'),pill=$('pill'),card=$('card'),side=$('side'),tab=$('tab'),veil=$('veil');
let hits=[],cur=0,goal=null,job=null,timer=0;

/* ── 懸浮島：center 置中、typing 打字、card 卡片、pill 膠囊 ── */
function settle(){const r=isle.getBoundingClientRect(),m=isle.dataset.mode;app.cover=r;
 app.pad=m==='center'?{top:0,bottom:0}:{top:Math.min(r.bottom,innerHeight*.5),bottom:36};app.view?.size()}
function mode(m,show){
 const from=isle.offsetHeight;for(const e of[form,pill,card])e.hidden=e!==show;
 document.body.dataset.mode=isle.dataset.mode=m;fit(from)}
/* 內容換了之後，讓高度平滑變化 */
function fit(from=isle.offsetHeight){
 isle.style.height='auto';const to=inner.offsetHeight;isle.style.height=from+'px';isle.offsetHeight;isle.style.height=to+'px';
 app.glass?.morph(true);clearTimeout(timer);timer=setTimeout(()=>{app.glass?.morph(false);settle()},460);
 /* 鏡頭先照變形後的位置算，不等動畫結束 */
 const m=isle.dataset.mode,top=parseFloat(getComputedStyle(isle).getPropertyValue('--y'))||12;app.pad=m==='center'?{top:0,bottom:0}:{top:Math.min(innerHeight*.5,(m==='card'?innerHeight*.09:top)+to),bottom:36};app.view?.size()}
new ResizeObserver(()=>{if(isle.style.height!==inner.offsetHeight+'px')fit()}).observe(inner);
const setHash=h=>{try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch{}};
const scene=()=>{app.view?.clear();app.view?.paint();app.view?.focus()};
const put=(html,m='card')=>{card.innerHTML=html;mode(m,card)};
const X='<button type="button" class="x" data-do="home" aria-label="關閉，重新搜尋">×</button>';

function halt(){job?.stop();job=null}
function home(focus){halt();goal=null;app.sel=null;setHash('');q.value='';list.innerHTML='';$('clear').hidden=true;mode('center',form);scene();if(focus)q.focus()}
/* 手指碰地圖：收鍵盤；還沒選教室時把對話框縮成膠囊，讓出畫面 */
function touchMap(){q.blur();shut();if(!goal&&!form.hidden){list.innerHTML='';mode('pill',pill)}}
pill.onclick=()=>{mode('center',form);q.focus()};

/* ── 選到教室或大樓：先問要不要用位置帶路 ── */
const place=r=>r.b.name+(r.f?' '+story(r.f):'');
function ask(r){halt();goal=r;app.sel=r.f==null?{b:r.b}:r;setHash(r.code||r.b.id);q.value=r.code||r.use||r.b.name;q.blur();shut();
 const whole=r.f==null,see=whole?'':BOX[r.code]?'紅色方塊就是這間。':r.f?'亮起的是所在樓層，隔間位置還沒有資料。':'官網沒有寫在哪一樓。';
 put(`${X}<h2>${esc(whole?r.b.name:r.code||r.use)}</h2><p class="at">${whole?'':`<b>${esc(place(r))}</b>`}${!whole&&r.code?`<span>${esc(r.use)}</span>`:''}</p>
 ${r.guess?'<p class="warn">官網樓層表沒有這間。樓層是依號碼推測的，請再確認。</p>':''}${see?`<p class="soft">${see}</p>`:''}
 <p class="ask">要用你現在的位置帶路嗎？</p><div class="two"><button type="button" class="go" data-do="go">帶我去</button><button type="button" data-do="pick">自己選起點</button></div><p class="soft">只抓一次位置，不上傳、不儲存。</p>`);scene()}

/* 起點都取自地圖上已有的標籤 */
const START=['前校門','言論廣場','學校廣場','試院路校門','傳播學院大門','小門（刷學生證）'].map(t=>site.labels.find(l=>l.text===t)).filter(Boolean);
function pick(why){halt();put(`${X}<h2 class="name">從哪裡出發？</h2>${why?`<p class="warn">${esc(why)}</p>`:''}<div class="from">${START.map((s,i)=>`<button type="button" data-s="${i}">${esc(s.text)}</button>`).join('')}</div>${why?'<button type="button" class="link" data-do="go">再抓一次位置</button>':''}`)}

async function go(){halt();const mine=job=locate();
 put(`${X}<h2 class="name">定位中，請站好…</h2><p class="soft">最多約 10 秒。手機會問你要不要允許使用位置。</p><button type="button" class="link" data-do="pick">不等了，自己選起點</button>`);
 let p;try{p=await mine.done}catch(e){if(job!==mine)return;return pick(e.code===1?'沒有定位權限，先選一個起點。用 LINE 或 IG 開的話，請改用 Safari 或 Chrome。':e.code===0?'這個瀏覽器不能定位，先選一個起點。':'抓不到你的位置，先選一個起點。')}
 if(job!==mine)return;const far=offCampus(p.at);
 if(far>400)return pick(`你離校園約 ${metres(far)}，先選一個起點看路線。`);
 if(p.acc>100)return pick('手機抓到的位置誤差太大，先選一個起點。');
 lead(p.at,'你的位置',p.acc)}

/* ── 帶路：對話框縮成上方的島，點一下可以展開 ── */
function lead(at,name,acc){halt();const r=goal,w=routeTo(at,r.b);if(!w)return pick('這個起點還沒有路線資料，換一個試試。');
 const here=w.length<20;
 put(`<button type="button" class="now" data-do="more" aria-expanded="false"><b>${here?'你就在'+esc(r.b.name)+'旁邊':'往'+esc(place(r))}</b><span>${here?(r.f?'上到 '+story(r.f):'抬頭就是'):`從${esc(name)}走約 ${w.minutes} 分鐘，${metres(w.length)}`}</span></button><button type="button" class="x" data-do="home" aria-label="結束帶路，重新搜尋">×</button>
 <div class="more" hidden><p>${r.b.how}</p>${r.b.tip?`<p class="warn">${r.b.tip}</p>`:''}<p class="soft">${acc>30?`位置誤差約 ${metres(acc)}。`:''}路線只到大樓旁邊，入口位置還沒確認。${w.guess?'校內有一段走線是推估的。':''}</p>${w.card?'<p class="warn">這條路會經過小門，要刷學生證。</p>':''}<div class="two"><button type="button" data-do="pick">換起點</button><button type="button" data-do="home">找別間</button></div></div>`,'pill');
 app.view?.guide(w.points,name==='你的位置'?'你在這裡':name)}
function more(){const m=card.querySelector('.more'),b=card.querySelector('.now');m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden);fit()}
card.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.s){const s=START[t.dataset.s];return lead(s.at,s.text)}({home:()=>home(true),go,pick:()=>pick(),more})[t.dataset.do]?.()});

function showB(b){ask({b})}
function showMsg(t,m){halt();goal=null;app.sel=null;shut();put(`${X}<h2 class="name">${esc(t)}</h2><p class="warn">${esc(m)}</p>`);scene()}

/* ── 搜尋。find() 沿用正式版 ── */
const choose=r=>r.f==null?ask({b:r.b}):ask(r);
function suggest(){const f=find(q.value);hits=f.hits.slice(0,8);cur=0;$('clear').hidden=!q.value;
 list.innerHTML=hits.map((r,i)=>`<li class="${i?'':'cur'}"><button type="button" data-i="${i}"><strong>${esc(r.f==null?(r.b.nocode?'大樓':r.b.id):r.code||'—')}</strong><em>${esc(r.f==null?r.b.name:r.use)}</em><i>${r.f==null?'整棟':esc(r.b.name)+' '+fl(r.f)}</i></button></li>`).join('')||(norm(q.value)?`<li><p>${esc(f.msg||'找不到「'+q.value.trim()+'」。請確認代碼，例如 R602，或改搜系所名稱。')}</p></li>`:'')}
q.addEventListener('input',()=>{if(isle.dataset.mode==='center')mode('typing',form);suggest()});
q.addEventListener('focus',()=>{shut();if(isle.dataset.mode==='center')mode('typing',form);if(q.value)suggest()});
q.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==q&&!q.value&&isle.dataset.mode==='typing')mode('center',form)},120));
q.addEventListener('keydown',e=>{if(e.key==='Escape'){list.innerHTML='';q.blur()}if((e.key==='ArrowDown'||e.key==='ArrowUp')&&hits.length){e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;[...list.children].forEach((l,i)=>l.classList.toggle('cur',i===cur))}});
list.addEventListener('click',e=>{const t=e.target.closest('button');if(t)choose(hits[t.dataset.i])});
form.addEventListener('submit',e=>{e.preventDefault();suggest();if(hits[cur])choose(hits[cur])});
$('clear').onclick=()=>{q.value='';suggest();q.focus()};

/* ── 側頁：平常收在右邊，點了才打開 ── */
const VIEWS=[['從山洞口走進來',[['gate','山洞口'],['tunnel','山洞裡'],['exit','出山洞'],['studio','廣電大樓工地'],['exterior','言論廣場'],['walk','舍我樓']]],['試院路和傳播學院',[['hall','大禮堂'],['side','學校側門'],['north','試院路校門'],['comm','傳播學院大門'],['shops','門外的店面'],['xinyuan','新苑宿舍'],['hilife','萊爾富']]],['從小門走到管院',[['alley','看全程'],['a1','小門'],['a2','試院路直走'],['a3','右轉試院路 1 巷'],['a4','左轉木柵路一段 117 巷'],['a5','管院側門']]]];
side.innerHTML=`<header><h2>大樓清單</h2><button type="button" class="x" data-shut aria-label="收起側頁">×</button></header><div class="pages">${B.map(b=>`<details name="page" data-b="${b.id}"><summary>${b.nocode?'':`<b>${b.id}</b>`}${esc(b.name)}</summary><div class="body"></div></details>`).join('')}
<details name="page"><summary>沿路看看</summary><div class="body">${VIEWS.map(([t,v])=>`<h3>${t}</h3><div class="rooms">${v.map(([k,n])=>`<button type="button" data-v="${k}">${n}</button>`).join('')}</div>`).join('')}</div></details>
<details name="page"><summary>關於這個網站</summary><div class="body"><p>學生自製，非官方。教室資料：<a href="https://www.shu.edu.tw/SHU-Building.aspx" target="_blank" rel="noopener">世新大學官網樓層表</a>（2026 年 12 月 22 日查詢）。平面輪廓、位置與步道：© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>。周邊山坡：<a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>（Mapzen；SRTM、GMTED2010 由美國地質調查局提供，ETOPO1 由 NOAA 提供）。部分走法參考 Dcard 學生整理。樓高、地形和外牆細節是示意，照片沒拍到的面是推估。</p></div></details></div>`;
/* 教室很多，翻開那一頁才產生 */
side.addEventListener('toggle',e=>{const d=e.target,b=byId[d.dataset.b],body=d.querySelector('.body');if(!d.open||!b||body.childElementCount)return;
 body.innerHTML=`<p>${b.how}</p>${b.tip?`<p class="warn">${b.tip}</p>`:''}<button type="button" class="go" data-b="${b.id}">在地圖上看這棟</button>${Object.keys(b.f).map(Number).filter(f=>b.f[f].length).sort((x,y)=>(y||-99)-(x||-99)).map(f=>`<h3>${story(f)||'官網未標樓層'}</h3><div class="rooms">${b.f[f].map(r=>`<button type="button" data-r="${idx.indexOf(r)}">${r.code?`<b>${esc(r.code)}</b> `:''}${esc(r.use)}</button>`).join('')}</div>`).join('')}`},true);
function openSide(){side.inert=false;document.body.classList.add('side');veil.hidden=false;tab.setAttribute('aria-expanded','true');side.querySelector('[data-shut]').focus({preventScroll:true})}
function shut(){if(side.inert)return;side.inert=true;document.body.classList.remove('side');veil.hidden=true;tab.setAttribute('aria-expanded','false')}
tab.onclick=openSide;veil.onclick=shut;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!side.inert){shut();tab.focus()}});
side.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if('shut'in d){shut();tab.focus()}else if(d.r)ask(idx[d.r]);else if(d.b)showB(byId[d.b]);else if(d.v){halt();goal=null;app.sel=null;setHash('');shut();mode('pill',pill);app.view?.clear();app.view?.paint();app.view?.preset(d.v)}});
/* 往右滑收起側頁 */
{let x=0,y=0;side.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});side.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(t.clientX-x>70&&Math.abs(t.clientY-y)<50)shut()},{passive:true})}

/* iPhone 的鍵盤會蓋住畫面但不改視窗高度，清單高度要看 visualViewport */
const vv=()=>document.documentElement.style.setProperty('--seen',(visualViewport?.height||innerHeight)+'px');
visualViewport?.addEventListener('resize',vv);vv();addEventListener('resize',()=>fit());

function open(h){const c=norm(decodeURIComponent(h||''));if(!c)return home();const r=idx.find(r=>r.code===c);if(r)return choose(r);if(byId[c])return showB(byId[c]);const f=find(c);if(f.hits[0]?.guess)return ask(f.hits[0]);home()}
return{open,showB,showMsg,touchMap,q}}
