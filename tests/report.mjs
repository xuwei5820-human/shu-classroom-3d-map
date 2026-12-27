/* 「遇到問題？」回報的測試：node tests/report.mjs。不連網路；資料庫規則另外測，見 tests/report-rules.mjs */
import assert from 'node:assert/strict';
import {check,body,newId,send,TEXT_MAX} from '../island-test/report.js';

let n=0,bad=0;
const test=async(name,f)=>{n++;try{await f()}catch(e){bad++;console.error('不通過：',name,'\n ',e.message)}};
const d=(text,studentId='',name='')=>({text,studentId,name}),no=(x,re)=>assert.throws(()=>check(x),re);

/* 填的內容 */
await test('只寫問題就能送',()=>assert.deepEqual(check(d(' R605 在哪 ')),{studentId:'',name:'',text:'R605 在哪'}));
await test('學校信箱只留學號',()=>assert.equal(check(d('x','A111222333@mail.shu.edu.tw ')).studentId,'A111222333'));
await test('空白不收',()=>{no(d(''),/請寫一下/);no(d(' \n '),/請寫一下/)});
await test('太長不收',()=>{check(d('字'.repeat(TEXT_MAX)));no(d('字'.repeat(TEXT_MAX+1)),/最多 500 字/);no(d('x','','名'.repeat(21)),/姓名最多/);no(d('x','1'.repeat(21)),/學號/)});
await test('學號不收別的信箱和中文',()=>{no(d('x','a@gmail.com'),/學號/);no(d('x','學號'),/學號/)});

/* 送出的資料 */
await test('編號用台灣時間開頭，不會重複',()=>{assert.match(newId(new Date('2026-12-27T16:30:05Z')),/^20261228-003005-[a-z0-9]{8}$/);assert.equal(new Set(Array.from({length:500},()=>newId())).size,500)});
await test('只帶說好的欄位，太長的來源會截短',()=>{const w=body(d('x','a1','名'),'地'.repeat(99),'瀏'.repeat(400)).writes[0],f=w.update.fields;
 assert.deepEqual(Object.keys(f).sort(),['agent','done','name','studentId','text','where']);assert.equal(f.where.stringValue.length,80);assert.equal(f.agent.stringValue.length,300);
 assert.deepEqual(w.updateTransforms,[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]);assert.deepEqual(w.currentDocument,{exists:false})});

/* 送出的結果 */
const reply=async f=>{const real=globalThis.fetch;globalThis.fetch=f;try{await send(d('x'),'首頁','test')}finally{globalThis.fetch=real}};
await test('資料庫收到才算成功',()=>reply(async(url,o)=>{assert.match(url,/^https:\/\/firestore\.googleapis\.com\/v1\/projects\/[a-z0-9-]+\/databases\/\(default\)\/documents:commit$/);assert.equal(o.method,'POST');return{ok:true,status:200}}));
for(const[status,re]of[[429,/明天再試/],[403,/沒有收下/],[500,/500/]])await test('回應 '+status,()=>assert.rejects(reply(async()=>({ok:false,status})),re));
await test('沒有網路',()=>assert.rejects(reply(async()=>{throw TypeError('Failed to fetch')}),/連不上/));

console.log(`${n-bad}/${n} 項回報測試通過`);process.exit(bad?1:0);
