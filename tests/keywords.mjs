/* 關鍵字和推薦測試：node tests/keywords.mjs。第一部分照 docs/search-keywords.md 的每一列，find() 本身由 tests/search.mjs 檢查。 */
import {readFileSync} from 'node:fs';
import {adapt} from '../js/data-adapter.js';
import {createFind} from '../js/search.js';
import {createSuggest} from '../js/suggest.js';

const text=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),read=f=>JSON.parse(text(f));
const data=adapt(read('data/campus.json'),[read('data/buildings/shewo.json')]),{idx,byId,site,GONE}=data,find=createFind(data),suggest=createSuggest(data,find);
/* 教室寫代碼；沒有代碼的寫「大樓/用途」；整棟寫大樓代號；地圖標籤寫 @名稱，site.places 的地點寫 @id */
const key=g=>g.spot?'@'+(g.spot.id||g.spot.name):g.f==null?g.b.id:g.code||g.b.id+'/'+g.use;
let bad=0,n=0;
const check=(ok,...why)=>{n++;if(!ok){bad++;console.error('不正確：',...why)}};
const done=t=>{console.log(`${n-bad}/${n} 筆${t}`);total+=bad;bad=n=0};let total=0;

/* ── 1. 清單。[會打的字（空格寫成底線）, 推薦, 訊息] ── */
const FIT='A/體適能中心',GYM='A/體育館（有 AED）',ICE='冰水機的位置在右下角圓鈕裡的「冰水地圖」。';
/* 地點的順序照 data/campus.json */
const SEVEN='@SEVEN-M @SEVEN',SHOP=SEVEN+' @HILIFE',FOOD='@MOS @JIADI @JIDEBAO @MILE @MAORUI @QIURONG @NAISHOU @SHENKENG @DAHAN @FEINI';
const LIST=[
 ['R602教室 R602室 R602在哪 我要找R602 R602_6樓 R-602 R0602','R602'],
 ['CB-101 傳播大廈B101','CB101'],
 ['602','R602 G602 S602 C602 M602 A602'],
 ['舍我樓602 舍我602 舍我樓R602','R602 S602'],
 ['管院303','M303'],
 ['傳院 傳播大樓','C'],['管院 管理大樓','M'],['新聞大樓 新聞館','J'],['世界大樓','W'],['舍我大樓','R S'],['廣電大樓','',GONE],['女宿 男宿','K'],
 ['2101 2102','A603'],['2103','A605'],['2104','A604'],['2105',FIT],['2106','A/體適能教室'],['2107',GYM],['2111','A606'],['2112','W301'],
 ['系辦 新聞系辦 資管系辦 觀光系辦公室 新聞系辦在哪','R902 S401 C103 M521','現在沒有各系的系辦了。'],['出納組','AD/總務處'],['註冊組 課務組','AD/教務處'],['就學貸款','AD/學務處（生輔組、生涯組、軍訓室）'],['心理諮商','K/諮商中心'],
 ['保健室 健康中心','S102'],['健身房',FIT],['籃球場',[GYM,'@操場']],['學餐','S101'],['哺乳室','R103'],['便利商店 便利店 超商',SHOP],['7-11 小七 seven 7eleven 7-1 統一超商 去7-11 校內小七',SEVEN],['711','S711 M711 '+SEVEN],
 ['寄信 邮局 寄包裹 學校郵局','@POST'],['郵局在哪裡','@POST @ATM-POST'],['hilife Hi-Life 莱尔富 萊爾','@HILIFE'],['噴水池 雕塑 管院噴水雕塑 噴水','@ORB'],
 ['早餐 早餐店 買早餐','@JIADI @JIDEBAO @MILE'],['便當 秋榮','@QIURONG'],['臭豆腐 吃臭豆腐','@SHENKENG @DAHAN'],['深坑第一家臭豆腐','@SHENKENG'],['手捲','@NAISHOU'],['麵 吃麵 啡你','@FEINI'],['貓蕊 早午餐','@MAORUI'],['吉得堡','@JIDEBAO'],['大汗','@DAHAN'],
 ['吃飯 吃什麼 美食 午餐 晚餐 宵夜','S101 '+FOOD],['新苑宿舍','@新苑宿舍'],['傳院大門','@傳播學院大門'],
 ['操場','@操場'],['學校廣場','@學校廣場'],['山洞','@山洞'],['前校門','@前校門'],['側門','@學校側門（機車出口） @管院側門'],['小門','@小門（刷學生證）'],['萊爾富','@HILIFE'],
 ['廁所 女廁 男廁','','還沒有廁所位置的資料。'],['影印 列印 影印店 影印機 印東西 印報告 複印 复印 打印','@LONGXIN @XINQIANG'],['ATM 提款機 領錢 銀行 哪裡有提款機','@ATM-CTBC @ATM-POST @ATM-FUBON'],['郵局提款機 郵局ATM','@ATM-POST'],['中華郵政','@POST @ATM-POST'],['中國信託 中信提款機','@ATM-CTBC'],['富邦 富邦提款機 管院提款機','@ATM-FUBON'],['管院7-11 管院_7-11',SEVEN],['管院711','M711'],['摩斯 MOS 摩斯汉堡 摩斯漢堡在哪 速食','@MOS'],['漢堡','@MOS @JIADI @JIDEBAO @MAORUI'],['飲水機 冰水 喝水','',ICE],
 /* 清單沒列、同一套規則要能處理的寫法 */
 ['Ｒ－６０２ 請問R602在哪裡？ R602怎麼走 6樓_R602','R602'],
 ['602教室 ６０２ 602在哪','R602 G602 S602 C602 M602 A602'],
 ['舍我樓_6樓_602 舍我樓602教室','R602 S602'],['舍我樓S602','S602 R602'],['傳院CB101 傳播大廈_CB-101','CB101'],['圖書館501','L501'],['全媒體大樓401','OM401'],
 ['管院3樓 管院999','M'],['2101教室 2101在哪','A603'],['1201','S1201'],['601-1','S601-1 C601-1'],
 ['S1201_12樓','S1201'],['S701-2教室','S701-2'],['傳院在哪','C'],['教務處在哪 請問教務處怎麼走','AD/教務處'],['廁所在哪 哪裡有廁所','','還沒有廁所位置的資料。'],['廣電大樓101','',GONE]];
const spaced=s=>s.replaceAll('_',' ');
for(const[qs,want,msg='']of LIST)for(const q of qs.split(' ').map(spaced)){const r=suggest(q),got=r.guesses.map(key),w=Array.isArray(want)?want:want?want.split(' '):[];
 /* 用途裡有空格的名稱要整串比 */
 const ok=got.join(' ')===w.join(' ')&&r.msg===msg&&!r.hits.length;
 check(ok,q,'應為',w,msg,'得到',r.hits.map(key),got,r.msg)}
done('關鍵字查詢正確');

/* ── 2. 使用者還沒確認的項目，結果要和 find() 相同 ── */
for(const q of ['國際處','A501','A402']){const r=suggest(q),f=find(q);
 check(JSON.stringify(r.hits.map(key))===JSON.stringify(f.hits.map(key))&&!r.guesses.length&&r.msg===(f.msg||''),q,r.hits.map(key),r.guesses.map(key),r.msg)}
done('保留項目和 find() 相同');

/* ── 3. 原本的 929 筆查詢：hits 不變。只有號碼的才多出推薦 ── */
const FIXED={'R602教室':'R602'},MORE={'602':6,'101':8,'餐廳':10,'商店':2,'郵局':1,'7-ELEVEN':1};
for(const{q}of read('tests/search.json')){const r=suggest(q),f=find(q),same=r.hits.length===f.hits.length&&r.hits.every((h,i)=>h===f.hits[i]||h.f==null&&h.b===f.hits[i].b||h.guess&&key(h)===key(f.hits[i]));
 if(FIXED[q]){console.log(`例外：${q}，拿掉 find() 的「${f.hits[0].use}」，改推薦 ${r.guesses.map(key)}`);check(!r.hits.length&&f.hits.length===1&&f.hits[0].guess&&r.guesses.length===1&&r.guesses[0]===idx.find(x=>x.code===FIXED[q])&&!r.msg,q)}
 else check(same&&r.guesses.length===(MORE[q]||0)&&(r.guesses.length||r.msg===(f.msg||'')),JSON.stringify(q),r.hits.map(key),r.guesses.map(key),r.msg)}
done('原有查詢的結果不變');

/* ── 4. 每一間有代碼的教室：第一筆是自己，不多出推薦 ── */
for(const x of idx.filter(x=>x.code)){const r=suggest(x.code);check(r.hits[0]===x&&!r.guesses.length&&!r.msg,x.code,r.hits.slice(0,3).map(key),r.guesses.map(key))}
done('教室代碼查得到自己');

/* ── 5. 推薦的內容來自資料：教室是同一個物件，位置取自標籤，視角在介面裡有 ── */
const ui=text('island-test/ui.js'),labels=new Map(site.labels.map(l=>[l.text,l]));
for(const g of [...LIST.flatMap(([qs])=>qs.split(' ').map(spaced)),...site.labels.map(l=>l.text.replace(/（.*/,''))].flatMap(q=>suggest(q).guesses)){
 if(g.spot?.id)check(site.places.includes(g.spot),'地點',g.spot.id);
 else if(g.spot)check(labels.get(g.spot.name)?.at===g.spot.at&&(!g.spot.preset||ui.includes(`['${g.spot.preset}','`)),'位置',g.spot);
 else check(g.f==null?byId[g.b.id]===g.b:idx.includes(g),'教室',key(g))}
done('推薦的教室和位置都在資料裡');

/* ── 6. site.places：代號不重複，樓層表的那間找得到，視角有，路線走得到門口附近 ── */
const {routeTo,around}=await import('../island-test/route.js'),scene=text('js/scene/index.js')+text('js/buildings/plaza.js'),taken=new Set([...Object.keys(byId),...idx.map(r=>r.code),...site.landmarks.map(p=>p.id)]);
const street=new Set(read('data/street.json').buildings.flatMap(b=>[...b.shops||[],...b.west||[]]).flatMap(s=>[s.t,s.bt,s.post?.t]).filter(Boolean));
for(const p of site.places){check(!taken.has(p.id)&&p.id===p.id.toUpperCase(),'代號',p.id);taken.add(p.id);
 if(p.room)check(byId[p.room[0]].rooms.some(r=>r.use===p.room[1]&&r.spot===p),'樓層表',p.id);
 if(!p.at){check(!!p.room||!!byId[p.building],'沒有位置也沒有樓層',p.id);continue}
 check(!!p.view||scene.includes(p.preset+':{eye'),'視角',p.id);check(!!p.how&&!!p.where,'說明',p.id);
 /* 店名只放使用者確認還在的，和模型招牌同一份；大汗的招牌另外畫 */
 if(p.food&&p.id!=='DAHAN'&&p.where.startsWith('試院路'))check([...street].some(t=>p.name.startsWith(t)),'店名',p.name)}
for(const p of [...site.places.filter(p=>p.at),...site.labels])for(const from of[[-308,113],[-60,10],[110,255]]){const w=routeTo(from,null,around(p.door||p.at));check(w&&w.gap<20,'路線',p.id||p.text,w?.gap)}
/* 網址 #代號 是用名稱找回同一筆 */
for(const p of site.places){const r=suggest(p.name);check([...r.hits,...r.guesses].some(x=>x.spot===p),'用名稱找不到自己',p.id)}
/* 使用者 2026-12-25：提款機自己一筆，不寫在 7-ELEVEN；7-ELEVEN 在郵局右邊（從山洞進來比較遠） */
const at=id=>site.places.find(p=>p.id===id);for(const id of['SEVEN','SEVEN-M'])check(!/ATM|提款/i.test(JSON.stringify(at(id))),'7-ELEVEN 不提提款機',id);
const far=id=>Math.hypot(at(id).at[0]+252,at(id).at[1]-63);check(far('POST')<far('MOS')&&far('MOS')<far('SEVEN'),'郵局、摩斯、7-ELEVEN 的順序');
done('地點的代號、視角和路線正確');
process.exit(total?1:0);
