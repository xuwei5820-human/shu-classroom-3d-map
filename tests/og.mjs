/* 分享預覽圖測試：node tests/og.mjs。日出日落的對照值取自 Open-Meteo（2026-12-25 查詢）。 */
import {readFileSync} from 'node:fs';
import {GET,phase,sun} from '../api/og.mjs';

let bad=0,n=0;const check=(ok,...why)=>{n++;if(!ok){bad++;console.error('不正確：',...why)}};
const at=s=>new Date(s+':00+08:00'),min=s=>+s.slice(0,2)*60+ +s.slice(3);
for(const[d,rise,set]of[['2026-03-20','05:58','18:05'],['2026-06-21','05:05','18:46'],['2026-09-23','05:42','17:49'],['2025-12-25','06:36','17:11']]){const s=sun(at(d+'T12:00'));check(Math.abs(s.rise-min(rise))<4&&Math.abs(s.set-min(set))<4,d,s)}
/* 冬天和夏天各一天；同一個時間（17:50）冬天已經晚上，夏天才剛黃昏 */
for(const[t,want]of[['2026-12-25T00:10','night'],['2026-12-25T06:20','night'],['2026-12-25T06:50','day'],['2026-12-25T12:00','day'],['2026-12-25T16:00','day'],['2026-12-25T16:20','dusk'],['2026-12-25T17:30','dusk'],['2026-12-25T17:50','night'],['2026-06-21T05:20','day'],['2026-06-21T17:30','day'],['2026-06-21T17:50','dusk'],['2026-06-21T19:30','night'],['2026-12-31T23:59','night'],['2027-01-01T08:00','day']])check(phase(at(t))===want,t,'應為',want,'得到',phase(at(t)));
const r=await GET(),b=Buffer.from(await r.arrayBuffer());
check(r.status===200&&r.headers.get('content-type')==='image/jpeg'&&b[0]===255&&b[1]===216,'回傳的不是 JPEG');
check(b.equals(readFileSync(new URL(`../island-test/og-${phase(new Date())}.jpg`,import.meta.url))),'回傳的不是現在該用的那張');
for(const k of['day','dusk','night'])check(readFileSync(new URL(`../island-test/og-${k}.jpg`,import.meta.url)).length<3e5,k,'超過 300 KB');
console.log(`${n-bad}/${n} 項預覽圖測試通過`);process.exit(bad?1:0);
