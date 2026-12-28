import * as THREE from 'three';
import {Kit,bays,inset} from '../scene/massing.js';
import {plantTrees,plantBushes,inP,segD} from '../scene/site.js';

/* 校園外的房屋、行道樹和小門到管院沿路的街景。
   輪廓取自 OpenStreetMap；沿路外觀依 2025 年 1 月街景目測，其他房屋的樓層和外觀是推估。資料在 data/town.json。 */
const H=3.2;
/* 牆、玻璃、每格寬、窗寬、窗下緣、窗上緣、陽台 */
const STYLE={
 dark:['char','g_dark',4,2.9,.5,2.8,'slate'],pier:['ash','g_dark',4.4,3.2,.35,2.9],stone:['taupe','g_dark',3.6,2.7,.3,2.8],pink:['pinkt','g_grey',3.8,2,.95,2.6,'pinkt'],
 tilegreen:['blush','g_teal',3.6,2.3,.9,2.7],gov:['wheat','g_deep',4.6,3.9,1.1,2.6],beige:['beige','g_grey',3.8,2,.95,2.6,'pale'],tile:['stone','g_grey',3.8,2.1,.95,2.6],grey:['grey','g_grey',3.8,2.1,.95,2.6]};
const ROOF={metalred:'roofred',metalgreen:'tin',metal:'ac',metalblue:'steelb',red:'roofred',shed:'tin'};

/* 貼近牆面的薄玻璃，給遠處和背對小路的牆 */
const plain=(w,c,g,f,y,bw)=>{w.rect(c,0,w.L,y-3,y+f*H,0);if(w.L<3.2)return;for(let i=0;i<f;i++)for(const[m,n]of bays(0,w.L,bw)){const d=(n-m)*.24;w.rect(g,m+d,n-d,y+i*H+.95,y+i*H+2.5,-.04)}};

/* 沿路：窗真的內凹，有陽台、女兒牆和屋頂設備 */
function near(k,{p,f,s},y,seen){const F=k.faces(p),T=y+f*H;
 if(ROOF[s]){const open=s==='shed',e=inset(p,-.5),r=inset(p,1.6);
  for(const w of F){if(open){for(const[u]of[...bays(0,w.L,3),[w.L]])w.box('steel',Math.min(u,w.L-.12),Math.min(u,w.L-.12)+.12,y,T-.3,0,.12);continue}
   w.rect('pale',0,w.L,y-2,T,0);if(w.L>3)for(const[a,c]of bays(0,w.L,3.6))w.win((a+c)/2-.7,(a+c)/2+.7,y+1,y+2.3,{d:-.02,g:'g_grey',cols:2})}
  k.ring(ROOF[s],e,e,T-.3,T-.1,[1,0]);k.flat('shade',e,T-.3,-1);k.ring(ROOF[s],e,r,T-.1,T+(open?.5:1.5),[1,1]);k.flat(ROOF[s],r,T+(open?.5:1.5));return}
 const[c,g,bw,ww,a,b,bal]=STYLE[s];
 for(const w of F){if(w.L<2.4){w.rect(c,0,w.L,y-1,T,0);continue}
  if(!seen(w)){plain(w,c,g,f,y,5);continue}
  const B=bays(.2,w.L-.2,bw);w.rect(c,0,w.L,y-1,y+a,0);
  for(let i=0;i<f;i++){const v=y+i*H,top=i<f-1?v+H+a:T;w.rect(c,0,w.L,v+b,top,0);let q=0;
   B.forEach(([m,n],j)=>{const u=(m+n)/2-Math.min(ww,n-m-.5)/2,e=m+n-u;w.rect(c,q,u,v+a,v+b,0);q=e;
    w.quad('shade',[[u,v+a,0],[e,v+a,0],[e,v+a,.3],[u,v+a,.3]],[0,1,0]);w.quad('shade',[[u,v+b,0],[e,v+b,0],[e,v+b,.3],[u,v+b,.3]],[0,-1,0]);
    w.rect(i?g:'g_dark',u-.35,e+.35,v+a,v+b,.3);w.rect('frame',(u+e)/2-.04,(u+e)/2+.04,v+a,v+b,.25);
    if(bal&&i&&w.L>8&&j%2===0)w.box(bal,m+.1,n-.1,v-.15,v+.9,-1,0)});w.rect(c,q,w.L,v+a,v+b,0)}
  if(s==='stone'||s==='pier')for(const[m]of[...B,[w.L-.2]])w.box(c,Math.max(0,m-.3),Math.min(w.L,m+.3),y,T,-.35,0)}
 k.roof(c,p,T,.9);if(F[0].L>5)F[0].box('ash',1,4,T,T+2.6,1,4,true);/* 1 巷口牆腳的三條白線 */
 if(s==='dark')for(const w of F)if(w.nz>.7&&w.L>4)for(const u of[1.2,2.1,3])w.box('white',w.L-u-.4,w.L-u,y,y+2.9,-.4,0)}

/* 遠處：窗是貼近牆面的薄玻璃，低矮房子用鐵皮斜頂 */
function far(k,{p,f,s},y){const F=k.faces(p),T=y+f*H,low=ROOF[s],[c,g]=low?['pale','g_grey']:STYLE[s];
 for(const w of F)plain(w,c,g,f,y,6.2);
 if(low){const e=inset(p,-.35);k.ring(low,e,inset(p,1.2),T,T+1,[1,1]);k.flat(low,inset(p,1.2),T+1)}else{k.flat('deck',p,T+.02);const w=F.reduce((a,b)=>b.L>a.L?b:a);if(w.L>7)w.box('ash',w.L*.3,w.L*.3+3,T,T+2.4,1.2,4,true)}}

export function buildTown(town,site,{sc},{halls:M},hill){
 const root=new THREE.Group(),N=new Kit({h:H,n:1},root),R=new Kit({h:H,n:1},root),ps=town.buildings.map(b=>b.p),road=(x,z,d)=>site.roads.some(({points:q,width:w})=>q.some((a,i)=>i&&segD(x,z,q[i-1],a)<w/2+d));
 root.position.y=.25;sc.add(root);
 /* 從小路上看得到的牆：離路 30 公尺內，而且朝著路 */
 const way=site.alley.points,seen=w=>{const[x,,z]=w.at(w.L/2,0);return way.some((q,i)=>{if(!i)return false;for(let t=0;t<=1;t+=.25){const a=way[i-1],X=a[0]+(q[0]-a[0])*t-x,Z=a[1]+(q[1]-a[1])*t-z;if(Math.hypot(X,Z)<30&&X*w.nx+Z*w.nz>1)return true}return false})};
 for(const b of town.buildings){if(b.own)continue;const y=Math.min(...b.p.map(q=>hill(...q)));(b.near?near:far)(b.near?N:R,b,y,seen)}
 /* 管院側門前：沿巷子的擋土花台、階梯、坡道扶手 */
 const lane=N.faces([[125.6,238.1],[126.9,237.3],[135.7,252.3],[134.3,253.1]]);
 /* 小門外窄巷右側的舊水泥牆 */
 for(const p of town.walls)for(let i=1;i<p.length;i++){const w=N.faces([p[i],p[i-1],p[i]])[0];w.box('conc',0,w.L,0,1.9,-.12,.12,true)}
 for(const w of lane)w.rect('conc',0,w.L,0,1.35,0);N.flat('hedge',[[125.6,238.1],[126.9,237.3],[135.7,252.3],[134.3,253.1]],1.3);
 for(let i=0;i<4;i++){const q=[[130.6,254.6],[137.2-i*.9,254.6],[138.6-i*.9,257.6],[131.2,257.6]];N.ring('ash',q,q,i*.2,i*.2+.2,[1,0]);N.flat('ash',q,i*.2+.2)}
 const rail=N.faces([[131,253.9],[136.6,253.9],[136.6,254],[131,254]])[0];rail.box('steel',0,rail.L,1.55,1.62,0,.06,true);for(const[u]of bays(0,rail.L,1.6))rail.box('steel',u,u+.05,.4,1.55,0,.05,true);
 for(const[grp,near]of[[N,1],[R,0]]){const w=grp.mesh(false,M.wall),g=grp.mesh(true,M.glass);for(const m of[w,g])m.userData={};if(!near)g.castShadow=false}
 /* 樹：行道樹依街景，樹叢依空照圖範圍 */
 let seed=17;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,T=town.trees.map(([x,z,s])=>[x,hill(x,z)+.2,z,s]);
 for(const[cx,cz,rx,rz,n]of town.groves)for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.sqrt(rnd()),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(!road(x,z,2)&&!ps.some(p=>inP(x,z,p)))T.push([x,hill(x,z),z,2.8+rnd()*1.8])}
 plantTrees(sc,T,rnd,([x,,z])=>x>120&&x<200&&z>60&&z<262);
 return{fine:[plantBushes(sc,town.hedges.flatMap(({from:[a,b],to:[c,d],h,tone,y=0})=>{const n=Math.round(Math.hypot(c-a,d-b)/.95);return Array.from({length:n+1},(_,i)=>[a+(c-a)*i/n,y+h*.55,b+(d-b)*i/n,h*.62,tone])}),rnd)]}}
