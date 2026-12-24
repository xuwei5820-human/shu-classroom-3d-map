import {adapt} from '../js/data-adapter.js';
import {createFind} from '../js/search.js';
import {createUI} from './ui.js';

/* 套件沒有上架 npm，鎖定 GitHub 的這個版本。載入失敗時改用 app.css 的霧面底色 */
const GLASS='https://cdn.jsdelivr.net/gh/tomacco/amazing-glass@3115241891281a5066f14a6ecfaefa9a2b7603fd/dist/';
const $=i=>document.getElementById(i);
const load=async f=>{const r=await fetch(new URL('../data/'+f,import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return r.json()};
const sheet=href=>new Promise((ok,no)=>{const l=document.createElement('link');Object.assign(l,{rel:'stylesheet',href,onload:ok,onerror:no});document.head.prepend(l)});

async function main(){
 const[campus,shewo]=await Promise.all([load('campus.json'),load('buildings/shewo.json')]);
 const data=adapt(campus,[shewo]),app={sel:null,view:null,pad:{top:0,bottom:0},cover:null,glass:null},ui=createUI(data,createFind(data),app);
 addEventListener('hashchange',()=>ui.open(location.hash.slice(1)));
 ui.start(location.hash.slice(1));
 /* 時間和天氣：載入失敗也不影響搜尋和 3D */
 const dash=import('./dashboard.js').then(({startDashboard})=>{startDashboard($('dash'));return true}).catch(e=>console.warn('時間和天氣面板沒有載入',e));
 /* 搜尋到這裡就能用；玻璃和 3D 隨後補上 */
 Promise.all([import(GLASS+'core.js'),sheet(GLASS+'amazing-glass.css')]).then(([{Glass}])=>{app.glass=new Glass($('island'),{variant:'clear',params:{blur:9}});new Glass($('tab'),{variant:'clear',params:{blur:9}});dash.then(ok=>ok&&new Glass($('dash'),{variant:'clear',params:{blur:9}}))}).catch(e=>console.warn('玻璃效果沒有載入，改用霧面底色',e));
 try{const{build3D}=await import('./scene.js');await build3D(data,app,ui);ui.ready();$('wait').hidden=true;app.extra()}
 catch(e){console.error(e);app.view=null;document.documentElement.classList.add('no3d');$('wait').hidden=true;$('nogl').hidden=false}}

main().catch(e=>{console.error(e);$('wait').hidden=true;$('nogl').textContent='資料載入失敗。請確認網路連線，再重新整理頁面。';$('nogl').hidden=false});
