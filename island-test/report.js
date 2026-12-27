/* 「遇到問題？」的回報：檢查填的內容，送進 Firestore。改了要跑 node tests/report.mjs。
   能不能寫入由 firestore.rules 決定，這裡的檢查只是讓畫面給出清楚的說明。
   直接呼叫 Firestore 的網址，不載入 Firebase 套件。專案 ID 不是密碼，可以公開。 */
const PROJECT='shu-classroom-3d';
export const TEXT_MAX=500,NAME_MAX=20,ID_MAX=20,WHERE_MAX=80,AGENT_MAX=300,SCHOOL='mail.shu.edu.tw';

/* 有人會直接貼學校信箱，只留前面的學號 */
export const studentNo=s=>s.trim().replace(/@mail\.shu\.edu\.tw$/i,'');

/* 整理並檢查，不合規定就丟出中文訊息。字數用 .length，和資料庫規則的 size() 對得上 */
export function check(d){
 const text=d.text.trim(),name=d.name.trim(),studentId=studentNo(d.studentId);
 if(!text)throw Error('請寫一下遇到什麼問題。');
 if(text.length>TEXT_MAX)throw Error(`遇到的問題最多 ${TEXT_MAX} 字，現在是 ${text.length} 字。`);
 if(!/^[a-z0-9]*$/i.test(studentId)||studentId.length>ID_MAX)throw Error('學號只能有英文字母和數字，也可以不填。');
 if(name.length>NAME_MAX)throw Error(`姓名最多 ${NAME_MAX} 個字。`);
 return{studentId,name,text}}

/* 編號用台灣時間開頭，在主控台會照時間排 */
export function newId(now=new Date()){
 const t=new Date(+now+8*36e5).toISOString().replace(/[-:]/g,'').replace('T','-').slice(0,15);
 return t+'-'+[...crypto.getRandomValues(new Uint8Array(8))].map(n=>(n%36).toString(36)).join('')}

/* 時間由資料庫填，手機的時鐘不準也沒關係 */
export function body(d,where,agent,id=newId(),project=PROJECT){
 const s=v=>({stringValue:v}),{studentId,name,text}=check(d);
 return{writes:[{update:{name:`projects/${project}/databases/(default)/documents/problems/${id}`,
  fields:{text:s(text),studentId:s(studentId),name:s(name),where:s(where.slice(0,WHERE_MAX)),agent:s(agent.slice(0,AGENT_MAX)),done:{booleanValue:false}}},
  updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]}}

/* 資料庫確認收到才算完成 */
export async function send(d,where,agent){
 const data=JSON.stringify(body(d,where,agent));let r;
 try{r=await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:commit`,{method:'POST',headers:{'Content-Type':'application/json'},body:data,signal:AbortSignal.timeout(15000)})}
 catch{throw Error('現在連不上，沒有確認送出。檢查網路後再按一次。')}
 if(r.ok)return;
 throw Error(r.status===429?'今天的回報量滿了，沒有送出。請明天再試。':r.status===403?'資料庫沒有收下。請重新整理網頁，再試一次。':`沒有送出（${r.status}），請再試一次。`)}
