import {adapt} from '../js/data-adapter.js';
import {createFind} from '../js/search.js';
import {createUI} from './ui.js';

/* 套件沒有上架 npm，鎖定 GitHub 的這個版本。載入失敗時改用 app.css 的霧面底色 */
const GLASS='https://cdn.jsdelivr.net/gh/tomacco/amazing-glass@3115241891281a5066f14a6ecfaefa9a2b7603fd/dist/core.js';
const $=i=>document.getElementById(i);
const load=async f=>{const r=await fetch(new URL('../data/'+f,import.meta.url));if(!r.ok)throw Error(f+' '+r.status);return r.json()};

async function main(){
 const[campus,shewo]=await Promise.all([load('campus.json'),load('buildings/shewo.json')]);
 const data=adapt(campus,[shewo]),app={sel:null,view:null,pad:{top:0,bottom:0},cover:null,glass:null},ui=createUI(data,createFind(data),app);
 addEventListener('hashchange',()=>ui.open(location.hash.slice(1)));
 ui.open(location.hash.slice(1));
 import(GLASS).then(({Glass})=>{app.glass=new Glass($('island'),{variant:'clear',params:{blur:9}});new Glass($('tab'),{variant:'clear',params:{blur:9}})}).catch(e=>console.warn('玻璃效果沒有載入，改用霧面底色',e));
 try{const{build3D}=await import('./scene.js');build3D(data,app,ui);app.view.paint();app.view.focus()}
 catch(e){console.error(e);app.view=null;document.documentElement.classList.add('no3d');$('nogl').hidden=false}}

main().catch(e=>{console.error(e);$('nogl').textContent='資料載入失敗。請確認網路連線，再重新整理頁面。';$('nogl').hidden=false});
