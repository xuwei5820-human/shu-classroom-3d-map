import {adapt} from './data-adapter.js';
import {createFind} from './search.js';
import {$,createUI} from './ui.js';

const load=async f=>{const r=await fetch(new URL('../data/'+f,import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return r.json()};

async function main(){
 const [campus,shewo]=await Promise.all([load('campus.json'),load('buildings/shewo.json')]);
 const data=adapt(campus,[shewo]),app={sel:null,view:null,pad:{top:0,bottom:0},sky:'#a3adb4'},ui=createUI(data,createFind(data),app);
  addEventListener('hashchange',()=>ui.open(location.hash.slice(1)));
 const hot=self.claude?.hot;
 hot?.snapshot?.(()=>({q:ui.q.value,h:app.sel?(app.sel.code||app.sel.b.id):''}));
 const start=d=>{ui.open(location.hash.slice(1)||d?.h);if(d?.q)ui.q.value=d.q};
 hot?.ready?hot.ready(start):start(hot?.data);
 /* 面板先可用，3D 再載入；載入失敗也不影響查詢 */
 try{const{build3D}=await import('./scene/index.js');await build3D(data,app,ui);app.view.paint();app.view.focus();if(app.at)app.view.preset(app.at);app.extra()}catch(e){console.error(e);app.view=null;document.documentElement.classList.add('no3d');$('nogl').hidden=false}}

main().catch(e=>{console.error(e);$('sheet').innerHTML='<h2 class="name">資料載入失敗</h2><p>請確認網路連線，再重新整理頁面。</p>'});
