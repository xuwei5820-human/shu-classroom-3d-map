import * as THREE from 'three';

/* 大樓與地點標籤。 */
export function createLabels({B,GONE,site},cam,tags,ui){
 const lab=[];
 /* 標籤都從左上角開始排，第一張畫面畫好前還沒有位置，會疊成一團。先整個藏起來，drawTags 算好位置再逐個顯示 */
 tags.style.visibility='hidden';
 const tag=(html,x,y,z,pr,fn)=>{const e=document.createElement(fn?'button':'span');e.innerHTML=html;if(fn)e.onclick=fn;tags.append(e);const o={e,v:new THREE.Vector3(x,y,z),pr};lab.push(o);return o};
 const pin=tag('',0,0,0,-1,()=>{});pin.e.className='on';pin.off=true;
 for(const b of B)b.tag=tag((b.nocode?'':`<b>${b.id}</b>`)+b.name,b.cx,(b.crown||b.top)+7,b.cz,{R:0,C:1,M:2,A:3,J:4,G:5,S:6,L:7,W:8}[b.id]??10,()=>ui.showB(b));
 {const p=site.constructionCenter;tag('廣電大樓改建中',p[0],34,p[1],9,()=>ui.showMsg('廣電大樓',GONE+site.constructionNote))}
 for(const p of site.landmarks||[])tag(p.name,p.at[0],p.y,p.at[1],11,()=>ui.showPlace(p));
 for(const{text:s,at:p}of site.labels){tag(s,p[0],s==='山洞'?24:4,p[1],20)}
 const v=new THREE.Vector3(),NUDGE=[[0,0],[0,-1],[0,1],[1,0],[-1,0],[1,-1],[1,1],[-1,-1],[-1,1],[0,-2],[0,2],[1,-2],[1,2],[2,0],[-2,0],[2,-1],[2,1]]; /* 單位是半個標籤，由近到遠試 */
 const drawTags=(W,H)=>{const used=[];
  for(const l of [...lab].sort((a,b)=>a.pr-b.pr)){v.copy(l.v).project(cam);const x=(v.x+1)*W/2,y=(1-v.y)*H/2,w=l.w||(l.w=l.e.offsetWidth),h=l.hh||(l.hh=l.e.offsetHeight);
   const bx=[x-w/2,y-h,x+w/2,y],hd=innerWidth<900?104:0;
   /* nudge：冰水標籤太擠時往旁邊挪開，不藏起來 */
   if(l.nudge&&!l.off)for(const[i,j]of NUDGE){const a=i*w/2,c=j*h/2;if(x+a-w/2>=4&&x+a+w/2<=W-4&&!used.some(u=>bx[0]+a<u[2]+3&&bx[2]+a>u[0]-3&&bx[1]+c<u[3]+3&&bx[3]+c>u[1]-3)){bx[0]+=a;bx[2]+=a;bx[1]+=c;bx[3]+=c;break}}
   const hide=l.off||l.far||v.z>1||x<0||x>W||y<hd||y>H||l!==pin&&used.some(u=>bx[0]<u[2]+3&&bx[2]>u[0]-3&&bx[1]<u[3]+3&&bx[3]>u[1]-3);
   l.e.style.visibility=hide?'hidden':'visible';if(!hide){used.push(bx);l.e.style.transform=`translate(${Math.round(bx[0])}px,${Math.round(bx[1])}px)`}}};
 return{lab,pin,drawTags}}
