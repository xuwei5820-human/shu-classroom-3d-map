/* 搜尋。find() 從原本的 index.html 原樣搬出，改動後要跑 node tests/search.mjs。 */
export const norm=s=>s.normalize('NFKC').toUpperCase().replace(/[\s　_]/g,'').replace(/教室$/,m=>m);

/* 地標（銅像等）另外找，不混進 find()，教室的查詢結果才不會變 */
export const findPlaces=(places,raw)=>{const q=norm(raw);return q.length<2?[]:(places||[]).filter(p=>[p.name,p.title,...p.aliases].some(a=>norm(a).includes(q)))};

export function createFind({B,byId,idx,ELSE}){
function find(raw){
 const q=norm(raw);if(!q)return{hits:[]};
 const s=[];
 for(const r of idx){const u=norm(r.use);let k=0;
  if(r.code===q)k=100;else if(r.code&&r.code.startsWith(q))k=60-r.code.length;else if(q.length>1&&u===q)k=50;else if(q.length>1&&u.startsWith(q))k=42;else if(q.length>1&&u.includes(q))k=34;
  if(k)s.push([k,r])}
 for(const b of B){if(b.id===q&&!b.nocode)s.push([99,{b}]);else if(q.length>1&&norm(b.name).includes(q))s.push([70,{b}])}
 s.sort((a,b)=>b[0]-a[0]);
 const hits=s.map(x=>x[1]);
 let msg='';
 if(!s.length||s[0][0]<60&&!hits[0].code?.startsWith(q)){
  const m=q.match(/^(CB|OM|[A-Z])(\d{0,4})/);
  if(m){const p=m[1];
   if(ELSE[p])msg=ELSE[p];
   else{const b=p==='CB'?byId.C:byId[p];
    if(b&&m[2].length>2){let f=+m[2].slice(0,-2);if(p==='CB')f=-f;
     if(b.f[f])hits.unshift({code:p+m[2],use:'官網沒有列出這間',b,f,guess:1});
     else msg=`${b.name}沒有 ${m[2].slice(0,-2)} 樓。請再確認課表上的代碼。`}}}}
 return{hits,msg}}
return find}
