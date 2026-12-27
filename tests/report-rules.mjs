/* 回報的資料庫規則測試：node tests/report-rules.mjs
   要先在自己的電腦上開 Firestore 模擬器（需要 Java 21），不會碰到正式資料庫：
   1. 在專案外的資料夾 npm install firebase-tools@15，複製一份 firestore.rules 過去
   2. 同一個資料夾放 firebase.json：{"emulators":{"firestore":{"port":8080,"host":"127.0.0.1"},"ui":{"enabled":false}},"firestore":{"rules":"firestore.rules"}}
   3. npx firebase emulators:start --only firestore --project demo-classroom */
import assert from 'node:assert/strict';
import {body,newId} from '../island-test/report.js';

const P='demo-classroom',DB=`http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`;
let n=0,bad=0;
const test=async(name,f)=>{n++;try{await f()}catch(e){bad++;console.error('不通過：',name,'\n ',e.message)}};
const call=(path,method='GET',data,owner)=>fetch(DB+path,{method,headers:{'Content-Type':'application/json',...(owner&&{Authorization:'Bearer owner'})},body:data&&JSON.stringify(data)}).then(r=>r.status);
/* change 用來把正常的回報改壞 */
const post=(change=()=>{},id=newId())=>{const b=body({text:'R605 在哪',studentId:'A111222333',name:'測試'},'R605（舍我樓 6 樓）','test',id,P),w=b.writes[0];change(w.update.fields,w,b);return call(':commit','POST',b)};
const s=v=>({stringValue:v}),ok=async p=>assert.equal(await p,200),no=async p=>assert.equal(await p,403);

try{await call('/problems','GET',null,true)}catch{console.error('連不上模擬器。做法寫在這個檔案最上面。');process.exit(1)}

await test('正常的回報收得到',()=>ok(post()));
await test('只寫問題也可以',()=>ok(post(f=>{f.studentId=s('');f.name=s('')})));
await test('剛好 500 字可以，501 字不行',async()=>{await ok(post(f=>{f.text=s('字'.repeat(500))}));await no(post(f=>{f.text=s('字'.repeat(501))}))});
await test('空白的問題不收',async()=>{await no(post(f=>{f.text=s('')}));await no(post(f=>{f.text=s('  \n ')}))});
await test('每個欄位的長度都有上限',async()=>{for(const[k,v]of[['studentId','1'.repeat(21)],['name','名'.repeat(21)],['where','地'.repeat(81)],['agent','a'.repeat(301)]])await no(post(f=>{f[k]=s(v)}))});
await test('學號只收英文和數字',()=>no(post(f=>{f.studentId=s('a@b')})));
await test('少欄位、多欄位、型別不對都不收',async()=>{for(const k of['text','studentId','name','where','agent','done'])await no(post(f=>{delete f[k]}));await no(post(f=>{f.more=s('x')}));await no(post(f=>{f.text={integerValue:'1'}}))});
await test('時間一定要由資料庫填',async()=>{await no(post((f,w)=>{delete w.updateTransforms}));await no(post((f,w)=>{delete w.updateTransforms;f.at={timestampValue:'2020-01-01T00:00:00Z'}}))});
await test('不能一送出就標成處理好',()=>no(post(f=>{f.done={booleanValue:true}})));
await test('編號格式固定',()=>no(post(()=>{},'x'.repeat(24))));
await test('不能寫到別的地方',()=>no(post((f,w)=>{w.update.name=w.update.name.replace('/problems/','/other/')})));

const id=newId();await ok(post(()=>{},id));
await test('從網站讀不到、改不了、刪不掉',async()=>{await no(call('/problems'));await no(call('/problems/'+id));await no(call('/problems/'+id,'DELETE'));
 await no(post((f,w)=>{delete w.currentDocument;f.text=s('改掉')},id));await no(call('/problems/'+id+'?updateMask.fieldPaths=done','PATCH',{fields:{done:{booleanValue:true}}}))});
await test('專案擁有者看得到',()=>ok(call('/problems/'+id,'GET',null,true)));

console.log(`${n-bad}/${n} 項資料庫規則測試通過`);process.exit(bad?1:0);
