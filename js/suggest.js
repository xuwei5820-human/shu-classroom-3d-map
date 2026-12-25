/* 搜尋的關鍵字和推薦，包在 find() 外面，find() 不改。清單在 docs/search-keywords.md，改了要跑 node tests/keywords.mjs。
   7-ELEVEN、郵局、店家這些地點和別名在 data/campus.json 的 site.places，這裡只寫一次要列很多家的字。
   還沒確認、先維持 find() 的結果：國際處、A501、A402。 */
import {norm} from './search.js';

/* 使用者會打的字 → 推薦。推薦的寫法：
   'S102' 教室代碼、'C' 整棟、'A/體適能中心' 沒有代碼的空間（大樓/用途開頭）、'*聯合辦公室' 用途含這幾個字的全部列出、'@操場' 地圖標籤、'@SEVEN' site.places 的 id、'#food' 全部吃的店 */
const WORDS=[
 /* 大樓俗稱。後面接號碼也認得，例如 管院303 */
 [['傳院','傳播大樓'],['C']],
 [['管院','管理大樓'],['M']],
 [['新聞大樓','新聞館'],['J']],
 [['世界大樓'],['W']],
 [['舍我大樓','舍我樓','舍我'],['R','S']],
 [['女宿','男宿'],['K']],
 /* 教務處對照表的四碼體育教室 */
 [['2101','2102'],['A603']],
 [['2103'],['A605']],
 [['2104'],['A604']],
 [['2105'],['A/體適能中心']],
 [['2106'],['A/體適能教室']],
 [['2107'],['A/體育館']],
 [['2111'],['A606']],
 [['2112'],['W301']],
 /* 辦公室 */
 [['系辦'],['*聯合辦公室']],
 [['註冊組','課務組'],['AD/教務處']],
 [['出納組'],['AD/總務處']],
 [['就學貸款'],['AD/學務處(生輔組']],
 [['心理諮商'],['K/諮商中心']],
 /* 設施和地點。戶外籃球架在操場上，沒有自己的標籤 */
 [['保健室','健康中心'],['S102']],
 [['健身房'],['A/體適能中心']],
 [['籃球場'],['A/體育館','@操場']],
 [['學餐'],['S101']],
 [['哺乳室'],['R103']],
 /* 711 也是教室號碼，教室排前面 */
 [['711'],['S711','M711','@SEVEN-M','@SEVEN']],
 [['吃飯','吃的','吃什麼','美食','小吃','午餐','晚餐','宵夜','消夜','餐廳'],['S101','#food']],
 [['傳院大門'],['@傳播學院大門']],
 [['側門'],['@學校側門','@管院側門']]];

/* 只回一句話的字 */
const NOTES=[
 [['廁所','洗手間','女廁','男廁'],'還沒有廁所位置的資料。'],
 [['飲水機','冰水','冰水機','喝水'],'冰水機的位置在右下角圓鈕裡的「冰水地圖」。']];

/* 地圖標籤 → 沿路看看的視角。操場和八風舞台沒有對應的視角 */
const PRESET={前校門:'gate',山洞:'tunnel',言論廣場:'exterior',學校廣場:'plaza',小門:'a1',管院側門:'a5',傳播學院大門:'comm',新苑宿舍:'xinyuan',學校側門:'side',試院路校門:'north'};
/* 地點用名稱、種類（早餐、超商…）和別名去對 */
const has=(p,f)=>[p.name,p.kind,...p.aliases].filter(Boolean).some(a=>f(norm(a)));

/* 各系已經沒有系辦（使用者確認，2026-12-25），所以 系名＋系辦 一律這樣回答，並列出聯合辦公室 */
const OFFICE=/系辦(公室)?$/,NOOFFICE='現在沒有各系的系辦了。';

/* 去掉「我要找」「在哪」、用空格隔開的樓層，和代碼後面的「教室」 */
const BEFORE=/^(請問)?(哪[裡里](有|可以)|我?[想要在]*[找去到])?/,AFTER=/(的?位置|是?在?(哪([裡里邊]|一?[棟層間])?|幾樓)|怎麼[走去到])[呢啊]?$/;
const clean=raw=>norm(raw.normalize('NFKC').replace(/(^|\s)B?\d{1,2}\s*(樓|F)(?=\s|$)/gi,' ')).replace(/[?!.,。]+$/,'').replace(BEFORE,'').replace(AFTER,'').replace(/([0-9A-Z])(教室|室)$/,'$1');
/* 句子裡的代碼。號碼後面還有別的數字就不認，免得把 R1011 當成 R101；緊接著樓層的除外（R602 6樓） */
const CODE=/([A-Z]{1,2})[-–—]*0*(\d{3,4}?)(-\d|[A-Z])?(?=\D|$|\d{1,2}(樓|F))/g;
const same=(a,b)=>a===b||!!a.spot&&a.spot===b.spot||!!a.b&&a.b===b.b&&a.f==null&&b.f==null;

export function createSuggest({B,byId,idx,GONE,site},find){
 const codes=new Map(idx.filter(r=>r.code).map(r=>[r.code,r])),spots=new Map(),ids=new Map(),words=new Map(),notes=new Map(),names=[];
 for(const{text,at,door}of site.labels){const k=text.replace(/（.*/,'');if(!site.places.some(p=>p.name===k))spots.set(norm(k),{spot:{name:text,at,...door&&{door},...k==='山洞'&&{y:24},...PRESET[k]&&{preset:PRESET[k]}}})}
 /* 樓層表裡已經有的（郵局、7-ELEVEN）沿用同一筆，只多記它是哪個地點，才不會列兩次 */
 const places=site.places.map(p=>{const r=p.room&&byId[p.room[0]].rooms.find(r=>r.use===p.room[1]);if(r)r.spot=p;const x=r||(p.building?{b:byId[p.building],code:'',use:p.name,f:0,spot:p}:{spot:p});ids.set(p.id,x);return x}),
  about=(c,sure)=>{if(/^\d{1,2}$/.test(c))return[];const by=f=>places.filter(x=>has(x.spot,f)),a=by(n=>n===c);if(c.length<2)return a;const b=by(n=>n.includes(c));return b.length||sure?b:by(n=>n.length>1&&c.includes(n))};
 const aim=t=>{if(t[0]==='@')return ids.get(t.slice(1))||spots.get(t.slice(1));if(t==='#food')return places.filter(x=>x.spot.food);if(t[0]==='*')return idx.filter(r=>r.use.includes(t.slice(1))).slice(0,8);if(byId[t])return{b:byId[t]};
  const[b,use]=t.split('/');return use?byId[b].rooms.find(r=>norm(r.use).startsWith(use)):codes.get(t)};
 for(const[ws,to]of WORDS){for(const w of ws)words.set(w,to.flatMap(aim).filter(Boolean));if(to.every(t=>byId[t]))for(const w of ws)names.push([w,to])}
 for(const[ws,t]of NOTES)for(const w of ws)notes.set(w,t);
 for(const b of B){const n=norm(b.name);names.push([n,[b.id]],[n.replace(/(大樓|大廈)$/,''),[b.id]])}
 names.sort((a,b)=>b[0].length-a[0].length);

 /* 大樓名稱＋號碼。同一個俗稱指兩棟時兩棟都列，代碼完全一樣的在前 */
 const split=c=>{const n=names.find(([w])=>c.startsWith(w)&&/^[A-Z]{0,2}-?\d/.test(c.slice(w.length))&&!c.startsWith('7-11',w.length));return n&&{ids:n[1],rest:c.slice(n[0].length).replace('-','')}};
 const named=c=>{const s=split(c);if(!s)return[];const own=s.ids.find(i=>s.rest.startsWith(i)),no=own?s.rest.slice(own.length):s.rest;
  return s.ids.map(i=>codes.get(i+no)).filter(Boolean).sort((a,b)=>(b.code===s.rest)-(a.code===s.rest))};
 const inText=q=>[...q.matchAll(CODE)].map(m=>codes.get(m[1]+m[2]+(m[3]||''))||codes.get(m[1]+m[2])).filter(Boolean).slice(0,3);
 /* 只有號碼：各棟都列出來，教室在前 */
 const room=r=>r.use.includes('教室'),byNo=c=>{const m=c.match(/^0*(\d{3,4}(-\d|[A-Z])?)$/);return m?idx.filter(r=>r.code.replace(/^[A-Z]+/,'')===m[1]).sort((a,b)=>room(b)-room(a)).slice(0,8):[]};

 return function suggest(raw){
  const{hits:found,msg=''}=find(raw),q=norm(raw),c=clean(raw);
  /* find() 遇到 R602教室、R0602 會說「官網沒有列出這間」，但這間其實有 */
  const wrong=found.find(h=>h.guess&&codes.has(h.code.replace(/^([A-Z]+)0+/,'$1'))),hits=wrong?found.filter(h=>h!==wrong):found;
  if(!c)return{hits,guesses:[],msg};
  const note=c.startsWith('廣電大樓')?GONE:notes.get(c);if(note)return{hits,guesses:[],msg:note};
  const office=OFFICE.test(c);let g=office?words.get('系辦'):[];
  for(const from of[()=>named(c),()=>inText(q),()=>words.get(c)||[],()=>spots.has(c)?[spots.get(c)]:[],()=>about(c,hits.length),()=>byNo(c),
   ()=>wrong?[codes.get(wrong.code.replace(/^([A-Z]+)0+/,'$1'))]:[],
   ()=>c===q||hits.length?[]:find(c).hits.filter(h=>!h.guess).slice(0,3),
   ()=>(split(c)?.ids||[]).map(i=>({b:byId[i]}))])if(!g.length)g=from();
  const guesses=g.filter((x,i)=>!hits.some(h=>same(h,x))&&g.findIndex(y=>same(x,y))===i);
  return{hits,guesses,msg:office?NOOFFICE:guesses.length?'':msg}}}
