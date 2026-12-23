/* 地標搜尋測試：node tests/places.mjs。教室的查詢結果由 tests/search.mjs 檢查。 */
import {readFileSync} from 'node:fs';
import {findPlaces} from '../js/search.js';

const {site}=JSON.parse(readFileSync(new URL('../data/campus.json',import.meta.url),'utf8')),L=site.landmarks;
const want=[['舍我爺爺',['STATUE']],['舍我爷爷',['STATUE']],['成舍我',['STATUE']],['銅像',['STATUE']],['舍我',['STATUE']],[' 銅 像 ',['STATUE']],['R602',[]],['言論廣場',[]],['舍',[]],['',[]]];
let bad=0;
for(const[q,ids]of want){const got=findPlaces(L,q).map(p=>p.id);if(got.join()!==ids.join()){bad++;console.error('不一致：',JSON.stringify(q),'應為',ids,'得到',got)}}
console.log(`${want.length-bad}/${want.length} 筆地標查詢正確`);
process.exit(bad?1:0);
