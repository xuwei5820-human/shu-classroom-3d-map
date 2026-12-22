/* 搜尋回歸測試：node tests/search.mjs。search.json 是拆檔前的查詢結果，不要為了通過測試而重新產生。 */
import {readFileSync} from 'node:fs';
import {adapt} from '../js/data-adapter.js';
import {createFind} from '../js/search.js';

const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const find=createFind(adapt(read('data/campus.json'),[read('data/buildings/shewo.json')]));
const key=h=>[h.code??'',h.b.id,h.f??'整棟',h.use??'',h.guess?'推測':''].join('|');
const cases=read('tests/search.json');
let bad=0;
for(const c of cases){const r=find(c.q),got={q:c.q,total:r.hits.length,top:r.hits.slice(0,8).map(key),msg:r.msg??null};
 if(JSON.stringify(got)!==JSON.stringify(c)){bad++;console.error('不一致：',c.q,'\n  原本',c,'\n  現在',got)}}
console.log(`${cases.length-bad}/${cases.length} 筆查詢一致`);
process.exit(bad?1:0);
