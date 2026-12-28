/* 世新定位測試 第 2 版。跟隨、換路線和「到了」的規則直接用正式版的 follow.js，測到的就是正式版的行為。
   座標只留在記憶體；存進手機的只有公尺數、秒數和地點名稱 */
import {M} from '../island-test/map.js';
import {D,foot,routeTo,wallTo,offCampus,locate,watch} from '../island-test/route.js';
import {createFollow,RULE} from '../island-test/follow.js';
import {draw,center,full,free,onTap} from './plan.js';

const $=i=>document.getElementById(i),KEY='shu-gps-test-2';
const m=v=>v<1?'不到 1 公尺':v<1000?Math.round(v)+' 公尺':(v/1000).toFixed(1)+' 公里';
const mid=(a,k=.5)=>a.length?[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*k))]:0;
const time=s=>s<60?Math.round(s)+' 秒':`${Math.floor(s/60)} 分 ${Math.round(s%60)} 秒`;
const way=(a,b)=>['東','東南','南','西南','西','西北','北','東北'][Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])/Math.PI*4+8)%8];
const nearest=p=>M.B.map(b=>({b,d:wallTo(p,null,b.p)})).sort((a,b)=>a.d-b.d)[0];
const say=(box,...lines)=>box.replaceChildren(...lines.filter(Boolean).map(([t,c])=>{const p=document.createElement('p');p.textContent=t;if(c)p.className=c;return p}));
const WHY={1:'沒有定位權限。到手機設定允許瀏覽器使用位置，再試一次。從 LINE 或 IG 開的話，改用 Safari 或 Chrome。',0:'這個瀏覽器不能定位。請用 Safari 或 Chrome 開。'};
const why=e=>WHY[e?.code]||'抓不到位置。確認手機的定位有打開，走到空曠一點的地方再試。';

/* ── 紀錄：存在這支手機，重新整理不會消失。open 是走到一半的那一趟 ── */
let store={rows:[],open:null},saved=true;
try{store={...store,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(store));saved=true}catch{saved=false}};
if(store.open){if(store.open.n>10)store.rows.push({...store.open,cut:true});store.open=null;keep()}
const kinds={stand:r=>`${r.at}：實際差 ${m(r.d)}（偏${r.w}），手機估 ${m(r.acc)}，大樓${r.a===r.t?'正確':`錯誤（${r.t}認成${r.a}）`}`,
 walk:r=>`${r.from} → ${r.to}${r.cut?'（中途關掉頁面）':r.kept?'（照路線走）':'（走了別條）'}：${time(r.secs)}，換路線 ${r.turns} 次，${r.done==null?'沒有判斷到達':`離終點 ${m(r.done)}時判斷到了`}`};
const more={stand:r=>`；第一筆差 ${m(r.f)}，用了 ${r.s.toFixed(1)} 秒`,
 walk:r=>`；共 ${r.n} 筆，手機估的誤差中位 ${m(r.acc)}、最大 ${m(r.accMax)}；離路線中位 ${m(r.off)}、95% ${m(r.off95)}、最遠 ${m(r.offMax)}；連續超過 20／30／40 公尺最久 ${r.over.map(s=>Math.round(s)).join('／')} 秒；訊號太差 ${r.weak} 筆，超過 5 秒沒更新 ${r.gaps} 次`
  +(r.checks.length?`；點位置核對 ${r.checks.length} 次，手機差 ${r.checks.map(c=>Math.round(c.raw)).join('、')} 公尺，藍點差 ${r.checks.map(c=>Math.round(c.dot)).join('、')} 公尺`:'')};
const phone=()=>{const u=navigator.userAgent,i=u.match(/(iPhone|iPad).*? OS ([\d_]+)/),a=u.match(/Android ([\d.]+)(?:; ([^;)]+))?/);return(i?`${i[1]} iOS ${i[2].replaceAll('_','.')}`:a?`Android ${a[1]} ${a[2]||''}`.trim():'電腦')+(/CriOS|Chrome/.test(u)?' Chrome':/Safari/.test(u)?' Safari':'')};
const report=()=>[`世新定位測試 第 2 版（${phone()}）`,`規則：超過 ${RULE.off}／${RULE.offPoor} 公尺、連續 ${RULE.wait} 秒換路線`,...store.rows.map((r,i)=>`${i+1}. ${r.when} ${r.type==='stand'?'站著':'走路'}｜${kinds[r.type](r)}${more[r.type](r)}`)].join('\n');
function list(){$('log').hidden=!store.rows.length;$('text').hidden=true;$('rows').replaceChildren(...store.rows.map(r=>{const e=document.createElement('li');e.textContent=kinds[r.type](r);return e}));$('share').hidden=!navigator.share}
function push(r){store.rows.push({...r,when:new Date().toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})});store.open=null;keep();list()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(report());$('copy').textContent='已複製';setTimeout(()=>$('copy').textContent='複製結果',2000)}catch{$('text').value=report();$('text').hidden=false;$('text').select()}};
$('share').onclick=()=>navigator.share({text:report()}).catch(()=>{});
$('wipe').onclick=()=>{if(confirm(`要清除全部 ${store.rows.length} 筆紀錄嗎？清掉就找不回來了，建議先複製。`)){store.rows=[];keep();list()}};

/* ── 切換 ── */
let tab='stand',busy=false;
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{if(busy||trip||tab===b.dataset.tab)return;tab=b.dataset.tab;for(const x of document.querySelectorAll('[data-tab]'))x.setAttribute('aria-pressed',x===b);$('stand').hidden=tab!=='stand';$('walk').hidden=tab!=='walk';fix=real=null;$('save').hidden=true;hello();draw();full()};
const hello=()=>say($('msg'),['站好不動，按「抓我的位置」。']);
/* 定位開始前後，按鈕不能重複按 */
const work=(b,on,t)=>{busy=on;b.disabled=on;b.textContent=t};

/* ── 站著測 ── */
let fix=null,real=null;
$('go').onclick=async()=>{if(busy)return;fix=real=null;$('save').hidden=true;draw();say($('msg'));work($('go'),true,'定位中，請站好…');
 const t0=performance.now();let first=null;
 /* 正式版只留最準的一筆；這裡另外記下第一筆，看等一下有沒有變準 */
 let peek=()=>{};if(navigator.geolocation)peek=watch(q=>{first=first||q;peek()},()=>{});
 try{const p=await locate().done;fix={p:p.at,acc:p.acc,s:(performance.now()-t0)/1000,f:(first||p).at}}catch(e){say($('msg'),[why(e),'ask'])}
 peek();work($('go'),false,fix?'再抓一次':'抓我的位置');if(fix){if(offCampus(fix.p)<400)center(fix.p,Math.max(.25,Math.min(1,fix.acc*5/$('svg').clientWidth)));show()}};
function show(){const c=nearest(fix.p),far=c.d>=400,t=real&&nearest(real);draw({near:far?null:c.b,raw:fix.p,acc:fix.acc,real});$('save').hidden=!real;
 say($('msg'),...real?[[`實際差了 ${m(D(fix.p,real))}`,'big'],[t.b===c.b?`大樓判斷正確：${c.b.n}`:`大樓判斷錯誤：你在${t.b.n}附近，手機抓到${c.b.n}附近`],['點錯可以再點一次。','soft']]
  :[[`手機自己估的誤差：${m(fix.acc)}`,'big'],far?[`你離校園約 ${m(c.d)}，不能和地圖對照。到學校再測。`,'ask']:['在地圖上點一下你真正站的位置。藍點是手機抓到的。','ask']])}
$('add').onclick=()=>{const a=nearest(fix.p).b.n,t=nearest(real).b.n;push({type:'stand',at:$('place').value.trim()||t+'附近',d:D(fix.p,real),w:way(real,fix.p),acc:fix.acc,s:fix.s,f:D(fix.f,real),a,t});
 $('place').value='';$('save').hidden=true;fix=real=null;draw();say($('msg'),[saved?'已記下。走到下一個地方再抓一次。':'這個瀏覽器不能儲存，重新整理會消失，請記得先複製。','ask'])};

/* ── 邊走邊測 ── */
let trip=null;
$('to').replaceChildren(...M.B.map(b=>{const o=document.createElement('option');o.textContent=b.n;return o}));
/* 走路時讓螢幕不要自動關。不支援或被系統拒絕就算了 */
let lock=null;const awake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(trip&&!document.hidden)awake()});
$('run').onclick=async()=>{if(busy)return;if(trip)return finish();
 work($('run'),true,'定位中，請站好…');say($('live'));let p;try{p=await locate().done}catch(e){$('live').hidden=false;say($('live'),[why(e),'ask']);return work($('run'),false,'開始走')}
 const b=M.B.find(b=>b.n===$('to').value),far=offCampus(p.at),w=far<400&&routeTo(p.at,null,b.p);$('live').hidden=false;
 if(!w||w.length<20){say($('live'),[far>=400?`你離校園約 ${m(far)}。到學校再測。`:w?`你就在${b.n}旁邊，換一個遠一點的地方。`:'這裡沒有路線資料，換個位置再試。','ask']);return work($('run'),false,'開始走')}
 begin(p,b,w);work($('run'),false,'走完了')};
function begin(p,b,w){const f=createFollow(w,null,b.p),t0=performance.now();$('ready').hidden=true;awake();
 const s=trip={f,b,t0,last:0,q:{at:p.at,acc:p.acc},s:f.here(),acc:[],off:[],run:[0,0,0],over:[0,0,0],turns:0,weak:0,gaps:0,checks:[],done:null,real:null,from:nearest(p.at).b.n+'附近',saved:t0};
 center(p.at,.6);live();
 s.stop=watch(q=>{const gap=s.last?(q.t-s.last)/1000:0;if(gap>5)s.gaps++;s.last=q.t;s.q=q;s.acc.push(q.acc);
  /* 到了之後正式版就停止定位；測試頁繼續記，直到按「走完了」 */
  if(s.done==null){const r=f.step(q);s.s=r;if(r.type==='turn')s.turns++;if(r.type==='weak')s.weak++;if(r.type==='done'){s.done=D(q.at,r.route.points.at(-1));navigator.vibrate?.(200)}
   const pts=r.route.points,off=Math.min(...pts.slice(1).map((c,i)=>D(q.at,foot(q.at,pts[i],c))));s.off.push(off);
   [20,30,40].forEach((k,i)=>{s.run[i]=off>k?s.run[i]+Math.min(gap,5):0;s.over[i]=Math.max(s.over[i],s.run[i])})}
  if(s.real&&q.t-s.real.t>4000)s.real=null;if(free())center(s.s.at);live();
  if(q.t-s.saved>5000){s.saved=q.t;store.open={...sum(s),when:'（未完成）'};keep()}},
  ()=>{say($('live'),[WHY[1],'ask']);finish()})}
function live(){const s=trip;draw({line:s.s.route.points,i:s.s.i,me:s.s.at,raw:s.q.at,acc:s.q.acc,real:s.real?.p});
 const now={weak:'訊號不好，藍點先停著',hold:'離紅線有點遠，觀察中',turn:'換了一條路線',done:'程式判斷：到了'}[s.done!=null?'done':s.s.type];
 say($('live'),[now||`往${s.b.n}，還有 ${m(s.s.left)}`,'big'],[`手機估誤差 ${m(s.q.acc)}。換路線 ${s.turns} 次，已核對 ${s.checks.length} 次。`],s.real?[`記下了：手機差 ${m(s.real.raw)}，藍點差 ${m(s.real.dot)}`,'ask']:['經過看得出來的地方，在地圖上點一下你真正的位置，就會記下誤差。','soft'])}
const sum=s=>({type:'walk',from:s.from,to:s.b.n,secs:(performance.now()-s.t0)/1000,n:s.acc.length,acc:mid(s.acc),accMax:Math.max(0,...s.acc),off:mid(s.off),off95:mid(s.off,.95),offMax:Math.max(0,...s.off),over:s.over,turns:s.turns,weak:s.weak,gaps:s.gaps,checks:s.checks,done:s.done});
let over=null;
function finish(){const s=trip;s.stop();lock?.release?.();lock=null;over=sum(s);store.open=over;keep();$('run').hidden=true;$('live').hidden=true;$('ask').hidden=false}
for(const b of document.querySelectorAll('[data-kept]'))b.onclick=()=>{push({...over,kept:b.dataset.kept==='1'});trip=over=null;$('ask').hidden=true;$('ready').hidden=$('run').hidden=$('live').hidden=false;$('run').textContent='開始走';draw();full();say($('live'),[saved?'已記下。可以再走下一趟。':'這個瀏覽器不能儲存，重新整理會消失，請記得先複製。','ask'])};

onTap(p=>{if(tab==='stand'){if(fix&&offCampus(fix.p)<400){real=p;show()}}
 else if(trip&&!over){const c={raw:D(p,trip.q.at),dot:D(p,trip.s.at)};trip.checks.push(c);trip.real={p,t:performance.now(),...c};live()}});
hello();list();full();
