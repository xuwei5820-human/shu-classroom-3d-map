import {fl} from './data-adapter.js';
import {norm,findPlaces} from './search.js';

export const $=i=>document.getElementById(i);

/* app.sel 是目前選取的教室或大樓，app.view 是 3D 畫面（不支援 WebGL 時為 null）。 */
export function createUI({B,BOX,byId,idx,site},find,app){
const sheet=$('sheet');
/* 面板擋住的範圍：手機在下面，電腦在左邊。3D 會把主角移到看得到的地方 */
const room=()=>{app.pad=innerWidth<900?{top:104,bottom:sheet.offsetHeight}:{top:0,bottom:0,left:400};app.view?.size()};
addEventListener('resize',room);new ResizeObserver(room).observe(sheet);
/* ── 面板 ── */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SRC='<p class="src">教室資料：<a href="https://www.shu.edu.tw/SHU-Building.aspx" target="_blank" rel="noopener">世新大學官網樓層表</a>（2026 年 12 月 22 日查詢）。平面輪廓與位置：© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>。周邊山坡：<a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>（Mapzen；SRTM、GMTED2010 由美國地質調查局提供，ETOPO1 由 NOAA 提供）。部分走法參考 Dcard 學生整理。樓高、地形和外牆細節是示意，照片沒拍到的面是推估。</p>';
const lift=(b,f)=>`<h3>選樓層</h3><div class="row lift">${Object.keys(b.f).map(Number).filter(x=>x).sort((x,y)=>y-x).map(x=>`<button type="button" data-f="${x}" aria-pressed="${x===f}">${fl(x)}</button>`).join('')}</div>`;
const chips=(rs,c)=>`<div class="rooms">${rs.map(r=>`<button type="button" class="chip" data-r="${idx.indexOf(r)}" aria-current="${!!c&&r.code===c}">${r.code?`<b>${esc(r.code)}</b>`:''}<small>${esc(r.use)}</small></button>`).join('')}</div>`;
/* 有細節模型的大樓可以切換視角，讓人拿手機對照眼前的大樓 */
const views=b=>b.detail?`<div class="walk"><h3>對照眼前的大樓</h3><div class="rooms"><button type="button" class="chip" data-v="walk"><b>從言論廣場走進來</b></button><button type="button" class="chip" data-v="exterior"><b>站在言論廣場看</b></button><button type="button" class="chip" data-v="courtyard"><b>站在學校廣場看</b></button><button type="button" class="chip" data-v="overview"><b>從空中看</b></button></div></div>`:['M','OM','V'].includes(b.id)?`<div class="walk"><h3>從校內走到管院</h3><div class="rooms"><button type="button" class="chip" data-a="0"><b>看小門到管院的路</b></button></div></div>`:b.id==='A'?`<div class="walk"><h3>對照眼前的大樓</h3><div class="rooms"><button type="button" class="chip" data-v="hall"><b>站在試院路看</b></button><button type="button" class="chip" data-v="side"><b>學校側門（機車出口）</b></button><button type="button" class="chip" data-v="north"><b>試院路校門</b></button></div></div>`:b.id==='C'?`<div class="walk"><h3>對照眼前的大樓</h3><div class="rooms"><button type="button" class="chip" data-v="comm"><b>站在傳播學院大門看</b></button><button type="button" class="chip" data-v="shops"><b>門外的店面</b></button><button type="button" class="chip" data-v="xinyuan"><b>新苑宿舍</b></button><button type="button" class="chip" data-v="hilife"><b>萊爾富</b></button></div></div>`:'';
/* 小門到管院的步驟。街景連結開在 Google 地圖，畫面不放進本站 */
const ALLEY=[['小門','智能攝製基地旁的灰色鐵門，進出要刷學生證。','24.988934,121.548407',320],
 ['試院路直走','出門往右前方走，左邊是樹籬，右邊是舊水泥牆和紅屋頂平房。','24.988934,121.548407',155],
 ['右轉試院路 1 巷','走到黑灰色大樓前右轉，牆腳有三條白線。','24.987900,121.548764',255],
 ['左轉木柵路一段 117 巷','過了粉紅磚公寓左轉，前方就看得到管院的綠色玻璃塔。','24.987610,121.548225',150],
 ['管院側門','右手邊有階梯和坡道，側門在圓弧玻璃塔的左邊。','24.987400,121.548350',255]];
const allBtn='<button type="button" class="back" data-home>看整個校園</button>';
function draw(html){app.at=null;sheet.innerHTML=html;sheet.classList.toggle('home',!app.sel);{const a=sheet.querySelector('.lift [aria-pressed=true]');if(a)a.parentNode.scrollLeft=a.offsetLeft-a.parentNode.clientWidth/2}sheet.scrollTop=0;$('list').innerHTML='';room();if(app.view){app.view.paint();app.view.focus()}}
function setHash(h){try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch{}}
function showR(r){app.sel=r;const b=r.b,same=b.f[r.f]||[];setHash(r.code||b.id);
 draw(`<div class="top"><div><h2 class="${r.code?'':'name'}">${esc(r.code||r.use)}</h2><p class="where">${b.name}${r.code?'，'+esc(r.use):''}</p></div>${r.f?`<div class="fl">${fl(r.f)}</div>`:''}</div>
 ${r.guess?'<p class="tip">官網樓層表沒有這間。樓層是依號碼推測的，請再確認。</p>':''}<p>${b.how}</p>${b.tip?`<p class="tip">${b.tip}</p>`:''}
 ${BOX[r.code]?'<p>紅色方塊就是這間的位置。</p>':r.f?'<p>亮起的是所在樓層，這層的隔間位置還沒有資料。</p>':'<p>官網沒有寫在哪一樓。</p>'}
 ${lift(b,r.f)}${same.length?`<h3>同一層</h3>${chips(same,r.code)}`:''}${views(b)}${allBtn}`)}
function showB(b){app.sel={b};setHash(b.id);draw(`<h2 class="name">${b.nocode?'':b.id+'　'}${b.name}</h2><p>${b.how}</p>${b.tip?`<p class="tip">${b.tip}</p>`:''}${views(b)}${lift(b)}${b.f[0]?`<h3>官網未標樓層</h3>${chips(b.f[0])}`:''}${allBtn}`)}
function showF(b,f){app.sel={b,f,code:''};draw(`<div class="top"><h2 class="name">${b.nocode?'':b.id+'　'}${b.name}</h2><div class="fl">${fl(f)}</div></div>${lift(b,f)}<h3>這一層</h3>${b.f[f].length?chips(b.f[f]):'<p>官網沒有列出這層的教室。</p>'}${allBtn}`)}
/* i=0 是空中看全程，1～5 是站在路上看 */
function showAlley(i){app.sel=null;setHash('');const s=ALLEY[i-1];
 draw(`<h2 class="name">${s?i+'　'+s[0]:'從小門走到管院'}</h2><p>${s?s[1]:'約 250 公尺，走路約 4 分鐘。小門要刷學生證。紅線是走法，點下面的步驟，看站在路上的樣子。'}</p>
 ${s?`<p><a class="street" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${s[2]}&heading=${s[3]}&pitch=5&fov=90" target="_blank" rel="noopener">看這裡的實景照片（Google 街景）</a></p>`:''}
 <div class="row steps"><button type="button" class="chip" data-a="0" aria-current="${!i}"><b>看全程</b></button>${ALLEY.map((q,j)=>`<button type="button" class="chip" data-a="${j+1}" aria-current="${j+1===i}"><b>${j+1} ${q[0]}</b></button>`).join('')}</div>
 <button type="button" class="back" data-b="M">管理學院大樓</button>　${allBtn}`);{const c=sheet.querySelector('.steps [aria-current=true]');if(c)c.parentNode.scrollLeft=c.offsetLeft-40}app.view?.preset(i?'a'+i:'alley')}
/* 地標：說明加上走近看的視角。3D 還沒載好時先記在 app.at，載好再過去 */
function showPlace(p){app.sel=null;setHash(p.id);draw(`<h2 class="name">${esc(p.title)}</h2><p>${esc(p.text)}</p><p>${esc(p.directions)}</p>${allBtn}`);app.at=p.preset;app.view?.preset(p.preset)}
function showMsg(t,m){app.sel=null;draw(`<h2 class="name">${esc(t)}</h2><p class="tip">${esc(m)}</p>${allBtn}`)}
function showHome(){app.sel=null;setHash('');draw(`<h2 class="name">找哪一間教室？</h2><p>輸入課表上的代碼，會直接帶你到那一棟、那一層。</p><h3>試試看</h3><div class="row">${['R602','CB101','M303','J401','A301'].map(c=>`<button type="button" class="chip" data-r="${idx.findIndex(r=>r.code===c)}"><b>${c}</b></button>`).join('')}</div><div class="walk"><h3>從山洞口走進來</h3><div class="row">${[['gate','山洞口'],['tunnel','山洞裡'],['exit','出山洞'],['studio','廣電大樓工地'],['exterior','言論廣場'],['statue','舍我爺爺'],['walk','舍我樓']].map(([k,t],i)=>`<button type="button" class="chip" data-v="${k}"><b>${i+1} ${t}</b></button>`).join('')}<button type="button" class="chip" data-home><b>回到空中</b></button></div><h3>從校內走到管院</h3><div class="row"><button type="button" class="chip" data-a="0"><b>從小門走，約 4 分鐘</b></button></div></div>
 <h3>依代碼看大樓</h3><div class="rooms">${B.map(b=>`<button type="button" class="chip" data-b="${b.id}"><b>${b.nocode?'':b.id+' '}${b.name}</b></button>`).join('')}</div>${SRC}`)}
sheet.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 const at=d.v&&site.landmarks.find(p=>p.preset===d.v);
 if(at)showPlace(at);else if(d.v)app.view?.preset(d.v);else if(d.a)showAlley(+d.a);else if(d.r)pickR(idx[d.r]);else if(d.b)showB(byId[d.b]);else if(d.f)showF(app.sel.b,+d.f);else if('home'in d){$('q').value='';showHome()}});

/* ── 搜尋欄 ── */
const q=$('q'),list=$('list');let hits=[],cur=0;
function pickR(r){if(r.place){q.value=r.place.name;return showPlace(r.place)}if(r.f==null)return showB(r.b);q.value=r.code||r.use;showR(r)}
/* 地標排在教室後面 */
const spots=()=>findPlaces(site.landmarks,q.value).map(place=>({place}));
function suggest(){const f=find(q.value),P=spots();hits=[...f.hits.slice(0,8-P.length),...P];cur=0;
 list.innerHTML=hits.map((r,i)=>`<li class="${i?'':'cur'}"><button type="button" data-i="${i}">${r.place?`<strong>地標</strong><em>${esc(r.place.title)}</em><i>言論廣場</i></button></li>`:`<strong>${esc(r.f==null?(r.b.nocode?'大樓':r.b.id):r.code||r.b.name)}</strong><em>${esc(r.f==null?r.b.name:r.use)}</em><i>${r.f==null?'整棟':(r.code?r.b.name+' ':'')+fl(r.f)}</i></button></li>`}`).join('')||(norm(q.value)?`<li><p>${esc(f.msg||'找不到「'+q.value.trim()+'」。請確認代碼，例如 R602，或改搜系所名稱。')}</p></li>`:'')}
q.addEventListener('input',suggest);q.addEventListener('focus',()=>{q.select();if(q.value)suggest()});
q.addEventListener('keydown',e=>{if(e.key==='Escape')list.innerHTML='';if((e.key==='ArrowDown'||e.key==='ArrowUp')&&hits.length){e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;[...list.children].forEach((l,i)=>l.classList.toggle('cur',i===cur))}});
list.addEventListener('click',e=>{const t=e.target.closest('button');if(t){pickR(hits[t.dataset.i]);q.blur()}});
$('f').addEventListener('submit',e=>{e.preventDefault();const f=find(q.value);if(hits[cur]&&list.children.length)pickR(hits[cur]);else if(f.hits[0]||spots()[0])pickR(f.hits[0]||spots()[0]);else if(norm(q.value)){showMsg(q.value.trim(),f.msg||'找不到這間。請確認代碼，例如 R602，或改搜系所名稱。')}else return;q.blur()});
$('clear').addEventListener('click',()=>{q.value='';list.innerHTML='';showHome();q.focus()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))list.innerHTML=''});
addEventListener('claude:export',e=>e.detail.setRows('#list',idx.map(r=>({教室:r.code,用途:r.use,大樓:r.b.name,樓層:fl(r.f)}))));

function open(h){const c=norm(decodeURIComponent(h||''));if(!c)return showHome();const r=idx.find(r=>r.code===c);if(r)return pickR(r);if(byId[c])return showB(byId[c]);const p=site.landmarks.find(p=>p.id===c);if(p)return showPlace(p);const f=find(c);if(f.hits[0]?.guess)return pickR(f.hits[0]);showHome()}

return{open,showB,showMsg,showPlace,touchMap:()=>q.blur(),q}}
