/* 行政大樓下層的 7-ELEVEN 店面。由 adfront.js 呼叫，座標沿用 adfront.js：u 往東北，w 往室內為正。
   依 2017 年 11 月校內街景（照片只用來看，沒有描圖），2024 年 9 月街景對照牆面和鐵架的白天顏色。
   照片看到：深灰面磚牆、牆頂往外彎的欄杆、黑鋼架霧面玻璃雨庇、四根一組的門型鐵架、東端一整片密格柵、
   深深凹進去的門窗和暖色室內、長方壁燈、牆上的立體字、直立的 7 燈箱、木平台、木梯、霧面玻璃欄板、石頭駁坎和樹籬。
   推估：所有尺寸（以門高換算）、店裡的貨架和燈、各開口的間距（實際店面約 20 公尺，這裡壓在 u 15～30）。
   簡化：路面是平的，實際往東下坡，所以平台東端比照片矮；雨庇比照片低約 60 公分，才不會擋到既有的摩斯招牌。
   u 0～15 只有同一種牆、雨庇和深色玻璃，不是哪一家店的樣子。
   d 是離牆面多遠，負值是往外凸；高度都從模型的地面算起。 */
import {plantBushes} from '../scene/site.js';

const R=.7, /* 紅磚路面 */ F=1.18, /* 木平台 */ H=3.42, /* 門窗上緣 */ C=4.42, /* 雨庇上緣 */ E=-1.9, /* 平台前緣 */
 J=[0,9,12,14,30], /* 牆面和牆頂的轉折點 */
 /* 開口 [左,右,下緣,上緣] */
 PLAIN=[[.9,3.5],[4.9,7.5],[9.1,11.6],[12.5,14.3]].map(([a,b])=>[a,b,.84,3.3]),
 DOORS=[[16.8,19.2,F,H],[20.1,22.6,F,H],[23.3,24.9,F+.22,H-.06],[25.6,26.9,F+.55,H-.1],[27.55,28.1,F,H-.1]],ATTIC=[28.45,29.25,4.82,5.3];

/* 沿著牆面畫東西的工具，S 是牆面座標，o 是牆面的 w */
const tools=(S,o)=>{const at=(u,v,d)=>[u,v,o(u)+d],
  pan=(c,a,b,p,q,d=0,n=1)=>S.quad(c,[at(a,p,d),at(b,p,d),at(b,q,d),at(a,q,d)],[0,0,n]),
  side=(c,u,p,q,d,e,n)=>S.quad(c,[at(u,p,d),at(u,p,e),at(u,q,e),at(u,q,d)],[n,0,0]),
  lid=(c,a,b,v,d,e,n=1)=>S.quad(c,[at(a,v,d),at(b,v,d),at(b,v,e),at(a,v,e)],[0,n,0]),
  box=(c,a,b,p,q,d,e=0,back)=>{pan(c,a,b,p,q,d);if(back)pan(c,a,b,p,q,e,-1);side(c,a,p,q,d,e,-1);side(c,b,p,q,d,e,1);lid(c,a,b,q,d,e);lid(c,a,b,p,d,e,-1)},
  /* 垂直牆面的斜桿：(v0,d0) 到 (v1,d1)，t 是厚度 */
  tie=(c,a,b,v0,d0,v1,d1,t)=>{const P=[[v0,d0],[v1,d1],[v1-t,d1],[v0-t,d0]];for(const[u,n]of[[a,-1],[b,1]])S.quad(c,P.map(([v,d])=>at(u,v,d)),[n,0,0]);
   for(const[i,j,n]of[[0,1,1],[2,3,-1]])S.quad(c,[at(a,...P[i]),at(b,...P[i]),at(b,...P[j]),at(a,...P[j])],[0,n,0])},
  /* 凹洞的四個側面 */
  hole=(c,a,b,p,q,d,e)=>{side(c,a,p,q,d,e,1);side(c,b,p,q,d,e,-1);lid(c,a,b,q,d,e,-1);lid(c,a,b,p,d,e)};
 return{at,pan,side,lid,box,tie,hole}};

export function sevenEleven(k,poly,{S,o,r,h}){
 const QU=31.3,QE=-8.62-o(30), /* 平台在東側面的外緣，和靠牆那一端 */
  top=u=>h(u)+.35,{at,pan,side,lid,box,tie,hole}=tools(S,o),
  [cx,,cz]=S.at(22,0,-12),d=k.detail(cx,cz,190),T=d.faces(poly)[2],t=tools(T,o);

 /* 面磚牆：開口的位置留洞。橫向的磚縫近看才畫 */
 const cut=(a,b,fn)=>{for(let i=1;i<J.length;i++){const x=Math.max(a,J[i-1]),y=Math.min(b,J[i]);if(y>x+.01)fn(x,y)}},
  skin=(a,b,p,q)=>cut(a,b,(x,y)=>S.quad('svW',[at(x,p,0),at(y,p,0),[y,q??top(y),o(y)],[x,q??top(x),o(x)]],[0,0,1])),
  seam=(a,b,p,q)=>{for(let i=2;i<10;i++){const v=i*2/3-.012;if(v>p&&v<q)cut(a,b,(x,y)=>t.pan('dark',x,y,v,v+.024,-.016))}};
 {let x=0;for(const[a,b,p,q]of[...PLAIN,...DOORS,ATTIC,[30,30]]){skin(x,a,0);seam(x,a,0,x<9?5.4:6.2);if(b>a){skin(a,b,0,p);skin(a,b,q);seam(a,b,0,p);seam(a,b,q,x<9?5.4:6.2)}x=b}}
 S.quad('svW',[[30,0,o(30)],[30,0,-8.6],[30,top(30),-8.6],[30,top(30),o(30)]],[1,0,0]);
 for(let i=2;i<10;i++){const v=i*2/3-.012;T.quad('dark',[[30.016,v,o(30)],[30.016,v,-8.6],[30.016,v+.024,-8.6],[30.016,v+.024,o(30)]],[1,0,0])}
 /* 牆頂靠坡道的一面和壓頂 */
 for(let i=1;i<J.length;i++){const a=J[i-1],b=J[i],q=(c,p,n)=>S.quad(c,p,n);q('svW',[[a,h(a)-.3,r(a)],[b,h(b)-.3,r(b)],[b,top(b),r(b)],[a,top(a),r(a)]],[0,0,-1]);q('ash',[[a,top(a),o(a)],[b,top(b),o(b)],[b,top(b),r(b)],[a,top(a),r(a)]],[0,1,0])}

 /* 牆頂欄杆：立柱從牆面往外彎再收回來，四道橫桿加圓扶手 */
 {const X=[[-.34,0],[-.05,-.15],[.32,-.25],[.66,-.24],[.95,-.13]],P=[...J.slice(0,-1),30],
   post=(u,w,f)=>{for(let i=1;i<X.length;i++){const[a,p]=X[i-1],[b,q]=X[i],y=top(u);for(const s of[0,1])f([[w,y+a,p],[w,y+a,p+.09],[w,y+b,q+.09],[w,y+b,q]],s);f([[0,y+a,p],[w,y+a,p],[w,y+b,q],[0,y+b,q]],2);f([[0,y+a,p+.09],[w,y+a,p+.09],[w,y+b,q+.09],[0,y+b,q+.09]],3)}};
  for(let u=.5;u<29.9;u+=1.26)post(u,.07,(p,m)=>S.quad('steel',p.map(([x,y,e])=>[u+(m===0?0:x),y,o(u)+e]),m<2?[m?1:-1,0,0]:[0,0,m===2?1:-1]));
  for(let w=-8.9;w>o(30)+.5;w-=1.26)post(30,.07,(p,m)=>S.quad('steel',p.map(([x,y,e])=>[30-e,y,w-(m===0?0:x)]),m<2?[0,0,m?1:-1]:[m===2?1:-1,0,0]));
  for(const[v,e,s]of[[.1,-.15,.035],[.3,-.215,.035],[.5,-.22,.035],[.7,-.2,.035],[.93,-.15,.07]]){const z=30-e;
   for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],B=i===P.length-1?z:b,V=(u,y,w,U=u)=>[U,top(u)+v+y,o(u)+e+w];
    for(const[p,q,n]of[[[0,0],[s,0],[0,0,1]],[[0,s],[s,s],[0,0,-1]],[[s,0],[s,s],[0,1,0]],[[0,0],[0,s],[0,-1,0]]])S.quad('steel',[V(a,...p),V(b,...p,B),V(b,...q,B),V(a,...q)],n)}
   S.box('steel',z-s,z,top(30)+v,top(30)+v+s,o(30)+e,-8.6,true)}}

 /* 左半段：素的深色玻璃，牆腳接紅磚路 */
 for(const[a,b,p,q]of PLAIN){hole('char',a,b,p,q,0,.34);pan('g_dark',a,b,p,q,.34);for(let i=0;i<=2;i++){const u=a+(b-a-.06)*i/2;pan('jet',u,u+.06,p,q,.3)}pan('jet',a,b,q-.42,q-.36,.3)}
 {const A=[[0,-10.75],[5,-11.3],[14.9,o(14.9)+E]],G=R+.04;for(let i=1;i<3;i++){const[a,p]=A[i-1],[b,q]=A[i];S.quad('ash',[[a,G,p],[b,G,q],[b,G,o(b)],[a,G,o(a)]],[0,1,0]);S.quad('dark',[[a,G-.01,p-.24],[b,G-.01,q-.24],[b,G-.01,q],[a,G-.01,p]],[0,1,0]);S.quad('dark',[[a,0,p-.24],[b,0,q-.24],[b,G-.01,q-.24],[a,G-.01,p-.24]],[0,0,1])}}

 /* 雨庇：黑鋼架、一格一格的霧面玻璃，底下有斜撐 */
 {const c=u=>u<12?-.66-.79*u/12:-1.45;
  for(const[a,b]of[[0,12],[12,30]]){const L=(k,v,p,q,n)=>S.quad(k,[at(a,v,p(a)),at(b,v,p(b)),at(b,v,q(b)),at(a,v,q(a))],[0,n,0]),z=()=>0,f=e=>u=>c(u)+e;
   for(const[p,q,n]of[[0,0,1],[.1,.1,-1]])S.quad('jet',[at(a,C-.17,c(a)+p),at(b,C-.17,c(b)+q),at(b,C,c(b)+q),at(a,C,c(a)+p)],[0,0,n]);
   L('jet',C-.17,f(0),f(.1),-1);L('panel',C,f(-.02),f(.1),1);S.quad('panel',[at(a,C-.03,c(a)-.02),at(b,C-.03,c(b)-.02),at(b,C,c(b)-.02),at(a,C,c(a)-.02)],[0,0,1]);
   L('membraneB',C-.05,f(.1),z,1);L('svU',C-.07,f(.1),z,-1);box('jet',a,b,C-.2,C-.02,-.09)}
  for(let i=0;i<=18;i++){const u=Math.min(29.92,i*1.665);S.box('jet',u,u+.08,C-.18,C-.02,o(u)+c(u)+.1,o(u)-.09);if(i%2&&u>1)t.tie('jet',u-.02,u+.1,C-.62,0,C-.16,c(u)*.72,.14)}}

 /* 門型鐵架：前面一根方鋼、上面一根橫樑接回牆上，前後錯開。中間的短橫桿高低不一 */
 const gates=(L,base,z1,rungs,plates=[])=>{for(const[u,e]of L){box('jet',u,u+.09,base,z1,e,e+.14,true);box('jet',u,u+.09,z1-.16,z1,e+.14,0)}
   for(const[i,v]of rungs){const[a,e]=L[i],[b,g]=L[i+1];t.box('jet',a+.09,b,v,v+.05,Math.max(e,g)+.03,Math.max(e,g)+.09,true)}
   for(const[i,p,q]of plates){const[a,e]=L[i],[b,g]=L[i+1],m=Math.max(e,g)+.06;t.pan('svD',a+.09,b,p,q,m);t.pan('svD',a+.09,b,p,q,m+.02,-1)}},Z=C+.28;
 gates([[14.95,E-.17],[15.36,E+.12],[15.74,E-.17],[16.2,E+.02]],F-.3,Z,[[0,1.32],[0,2.55],[0,3.6],[1,1.9],[1,2.2],[1,3.4],[1,3.72],[2,1.4],[2,2.6],[2,4.05]],[[1,3.46,3.72]]);
 gates([[24.05,E-.17],[24.4,E+.12],[24.78,E-.17],[25.2,E+.02]],F-.3,C+.1,[[0,1.62],[0,3.72],[1,1.45],[1,2.3],[1,2.62],[1,3.4],[1,3.65],[2,1.6],[2,2.75],[2,3.85],[2,4.2]],[[0,1.68,2.75],[1,2.36,2.62]]);
 /* 東端的密格柵，西側和東側也有直桿 */
 {const L=Array.from({length:7},(_,i)=>[27.3+i*.27,E-.17+(i%2)*.24]);gates(L,F-.3,C+.26,L.slice(1).flatMap((_,i)=>[[i,1.35+(i*.37)%.6],[i,2.35+(i*.53)%.8],[i,3.5+(i*.29)%.7]]));
  for(let u=27.44;u<28.9;u+=.27)t.box('jet',u,u+.05,F,C+.1,E+.52,E+.57,true);
  for(const u of[27.3,28.93]){for(const e of[-1.5,-1.12,-.74,-.36])t.box('jet',u,u+.07,F,C+.12,e,e+.07,true);for(const v of[F+.75,F+1.45,F+2.2])t.box('jet',u+.01,u+.06,v,v+.06,E,0,true)}}

 /* 店裡：一整間暖色的房間，從門洞和窗洞看進去。夜間後牆、天花燈和壁燈會亮 */
 {const a=16.5,b=27.25,B=-7.9,V=3.62,q=(K,c,p,n)=>K.quad(c,p,n);
  for(let i=0;i<7;i++)S.rect('g_svR',a+(b-a)*i/7,a+(b-a)*(i+1)/7,F,V,B);
  q(S,'g_svY',[[b,F,o(b)+.4],[b,F,B],[b,V,B],[b,V,o(b)+.4]],[-1,0,0]);q(S,'svI',[[a,F,o(a)+.4],[a,F,B],[a,V,B],[a,V,o(a)+.4]],[1,0,0]);
  q(S,'svT',[[a,F,o(a)+.46],[b,F,o(b)+.46],[b,F,B],[a,F,B]],[0,1,0]);q(S,'svI',[[a,V,o(a)+.3],[b,V,o(b)+.3],[b,V,B],[a,V,B]],[0,-1,0]);
  /* 天花燈和吊燈泡 */
  for(const w of[-11.3,-10,-8.7])for(const u of[17.3,19.6,21.9,24.2])q(T,'g_svL',[[u,V-.02,w],[u+1.5,V-.02,w],[u+1.5,V-.02,w+.16],[u,V-.02,w+.16]],[0,-1,0]);
  for(const[u,w,v]of[[18.5,-10.9,3.1],[18.75,-10.5,2.95],[18.95,-10.9,3.2],[20.7,-10.8,3.15],[21.1,-10.5,3.05]])T.box('g_svL',u,u+.09,v,v+.13,w,w+.09,true);
  /* 貨架：深色層板夾彩色貨品，兩面都有 */
  const G=['red','cream','svG','ochreL','panelW','blueS','orange','wheat','skyL','postD'];let g=0;
  const rack=(p,n,L,v0,rows,fr)=>{q(T,fr,[p(0,v0,0),p(L,v0,0),p(L,v0+rows*.38+.08,0),p(0,v0+rows*.38+.08,0)],n);
   for(let j=0;j<rows;j++){const m=Math.round(L/.42);for(let i=0;i<m;i++){const x=L*i/m+.03,y=v0+.06+j*.38,z=.18+.1*((g*7)%3)/2;q(T,G[(g=g+3+(i%4===3))%10],[p(x,y,.02),p(x+L/m-.05,y,.02),p(x+L/m-.05,y+z,.02),p(x,y+z,.02)],n)}}};
  for(const[u,w0,w1]of[[19.75,-10.6,-8.6],[23.1,-11.1,-8.9],[25.2,-11.1,-8.9]]){rack((x,v,e)=>[u-e,v,w0+x],[-1,0,0],w1-w0,F,4,'umber');rack((x,v,e)=>[u+.5+e,v,w1-x],[1,0,0],w1-w0,F,4,'umber');q(T,'umber',[[u,F,w0],[u+.5,F,w0],[u+.5,F+1.6,w0],[u,F+1.6,w0]],[0,0,1]);q(T,'umber',[[u,F+1.6,w0],[u+.5,F+1.6,w0],[u+.5,F+1.6,w1],[u,F+1.6,w1]],[0,1,0])}
  for(const[u,L]of[[20.3,2.6],[23.7,1.4],[25.8,1.4]])rack((x,v,e)=>[u+x,v,B-.05-e],[0,0,1],L,F,5,'panelW');
  /* 最左邊門洞裡的櫃台，後面一道隔牆 */
  T.box('umber',16.55,18.05,F,F+1.05,-10.9,-10.4);T.box('woodL',16.55,18.1,F+1.05,F+1.11,-10.95,-10.35);q(T,'g_svY',[[16.5,F,-9.5],[18.15,F,-9.5],[18.15,V,-9.5],[16.5,V,-9.5]],[0,0,1]);T.box('umber',18.15,18.3,F,V,-10.9,-9.4,true);
  for(const[u,l,z,c]of[[16.62,.4,.3,'panelW'],[17.1,.32,.42,'dark'],[17.5,.45,.24,'cream']])T.box(c,u,u+l,F+1.11,F+1.11+z,-10.8,-10.5);for(const[u,c]of[[16.65,'wheat'],[17.15,'panelW'],[17.65,'orange']])T.rect(c,u,u+.42,2.75,3.15,-9.53)}

 /* 門洞和窗洞：牆很厚，側面深色。窗有往外凸的黑框 */
 for(const[i,[a,b,p,q]]of DOORS.entries()){const win=i===2||i===3;hole('dark',a,b,p,q,0,i>3?.3:.46);
  if(win){box('jet',a-.16,a+.05,p-.14,q+.14,-.12,.14);box('jet',b-.05,b+.16,p-.14,q+.14,-.12,.14);box('jet',a+.05,b-.05,q,q+.14,-.12,.14);box('jet',a+.05,b-.05,p-.14,p,-.12,.14);pan('g_svY',a+(b-a)*.56,b,p,q,.4);t.box('jet',a+(b-a)*.54,a+(b-a)*.58,p,q,.32,.42)}
  else if(i<2){for(const[x,y]of[[a,a+.09],[b-.09,b]])box('jet',x,y,p,q,.3,.42);box('jet',a,b,q-.1,q,.3,.42)}}
 /* 大門：自動門的黑框、門上一條彩色橫幅、左邊一張白色告示 */
 {const[a,b,p,q]=DOORS[1];t.box('jet',a+.09,b-.09,q-.62,q-.55,.33,.4,true);for(const u of[.78,1.52])t.box('jet',a+u,a+u+.07,p,q-.1,.34,.4,true);t.pan('cream',a+.55,b-.2,q-.5,q-.16,.3);
  for(const[x,w,c]of[[.65,.2,'railB'],[.92,.28,'svO'],[1.3,.5,'umber'],[1.9,.22,'postD']])t.pan(c,a+x,a+x+w,q-.44,q-.22,.27);t.pan('panelW',a+.16,a+.6,p+.95,p+1.5,.3);t.pan('ochreL',a+.3,a+.46,p+1.17,p+1.35,.27)}
 {const[a,b,p,q]=DOORS[0];box('jet',a+1.42,a+1.72,p,q,.32,.44);lid('ash',a,b,F+.015,-.12,.3)}
 /* 小窗裡圓形的燈牌，內容只放色塊 */
 {const[a,,p]=DOORS[3],y=p+1.28;T.quad('g_svL',Array.from({length:10},(_,i)=>t.at(a+.36+.2*Math.sin(i*.6283),y+.2*Math.cos(i*.6283),.2)),[0,0,1]);t.pan('umber',a+.3,a+.44,y-.02,y+.08,.18);t.pan('postR',a+.24,a+.48,y-.1,y-.05,.18)}
 /* 側門、旁邊的白板和通風口，牆高處的小窗 */
 {const[a,b,p,q]=DOORS[4];pan('slate',a,b,p,q,.3);t.pan('dark',a+.08,b-.08,p+.05,q-.08,.28);t.box('panelW',28.2,28.46,F+.15,F+1.75,-.03);t.box('awn',27.7,28,3.42,3.62,-.05);
  const[x,y,m,n]=ATTIC;hole('jet',x,y,m,n,0,.16);for(const s of[0,1])pan(s?'g_svR':'g_svY',x+(y-x)*s/2,x+(y-x)*(s+1)/2,m,n,.16);t.box('jet',(x+y)/2-.03,(x+y)/2+.03,m,n,.1,.16);t.box('jet',x-.1,x,m-.1,n+.1,-.05);t.box('jet',y,y+.1,m-.1,n+.1,-.05);t.box('jet',x,y,n,n+.1,-.05)}

 /* 壁燈：白色長方燈罩，三道黑框 */
 for(const u of[16.45,19.65,22.95,25.24,27.17]){const v=F+1.6;box('g_svL',u-.11,u+.11,v,v+.62,-.2,-.04);t.box('jet',u-.13,u+.13,v+.02,v+.6,-.04);for(const y of[.1,.44,.52])t.box('jet',u-.122,u+.122,v+y,v+y+.025,-.212,-.04);t.box('jet',u-.13,u+.13,v+.62,v+.65,-.22)}

 /* 牆上的立體字：一塊一塊拼的，正面是字的顏色，側面深色 */
 const slab=(K,c,p,e,b)=>{K.quad(c,p.map(([x,y])=>at(x,y,e)),[0,0,1]);const m=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);p.forEach((q,i)=>{const n=p[(i+1)%p.length];K.quad('jet',[at(q[0],q[1],e),at(n[0],n[1],e),at(n[0],n[1],b),at(q[0],q[1],b)],[(q[0]+n[0])/2-m[0],(q[1]+n[1])/2-m[1],0])})},
  bk=(a,b,p,q)=>[[a,p],[b,p],[b,q],[a,q]],EE=[bk(0,.2,0,1),bk(.2,.56,.8,1),bk(.2,.5,.41,.59),bk(.2,.56,0,.2)],
  SEVEN=[[[0,.76],[.04,1],[.66,1],[.66,.76]],[[.4,.76],[.66,.76],[.44,-.04],[.17,-.04]]],
  WORD=[['svO',.78,SEVEN],['svG',.36,[bk(0,.26,.41,.58)]],['svG',.66,EE],['svG',.58,[bk(0,.2,0,1),bk(.2,.5,0,.2)]],['svG',.66,EE],['svG',.74,[[[0,1],[.21,1],[.42,0],[.24,0]],[[.45,1],[.66,1],[.42,0],[.3,.24]]]],['svG',.66,EE],['svG',.6,[bk(0,.2,0,1),[[.2,.8],[.36,.8],[.42,1],[.2,1]],[[.36,.8],[.4,.72],[.62,.76],[.56,.93],[.42,1]],bk(.4,.62,0,.74)]]];
 {let u=24.15;const s=.67,y0=5.32;for(const[c,w,L]of WORD){for(const p of L)slab(S,c,p.map(([x,y])=>[u+x*s,y0+y*s]),-.24,-.1);u+=w*s}for(const y of[.25,.75])t.box('jet',24.25,u-.1,y0+y*s,y0+.03+y*s,-.1)}

 /* 直立的 7 燈箱，掛在格柵右上角：綠框白底、橘紅的 7，下面橘綠紅三條和藍色小圖塊 */
 {const a=29.05,b=29.87,p=3.9,q=5.12,e=E-.22,f=E+.02;box('svL',a,b,p,q,e,f,true);pan('svG',a+.03,b-.03,p+.3,q-.03,e-.016);pan('svL',a+.12,b-.12,p+.5,q-.12,e-.032);
  for(const[c,x]of[['svO',.42],['svG',.375],['postR',.33]])t.pan(c,a+.12,b-.12,p+x,p+x+.035,e-.034);
  const m=(x,y)=>[a+.2+x*.62,p+.55+y*.48];for(const[c,L]of[['svO',SEVEN[0]],['postR',SEVEN[1]]])T.quad(c,L.map(([x,y])=>t.at(...m(x,y),e-.05)),[0,0,1]);
  for(let i=0;i<3;i++)t.pan('blueS',a+.1+i*.22,a+.27+i*.22,p+.06,p+.23,e-.018);for(const v of[p+.2,q-.3])t.box('jet',28.95,a,v,v+.06,E,E+.1,true)}

 /* 木平台：木板順著牆，前緣有收邊，下面是深色木板 */
 {const a=14.9,b=QU,n=8,m=5;for(let i=0;i<n;i++)lid(i%2?'svP':'svQ',a,b,F,E+(-E)*i/n,E+(-E)*(i+1)/n);
  for(let i=0;i<m;i++)pan(i%2?'svK':'svQ',a,b,F-.08-(i+1)*.22,F-.08-i*.22,E);box('svK',a,b,F-.09,F+.012,E-.05,E+.08);side('svK',a,0,F,E,0,-1);
  /* 三階寬木梯，邊緣有淺色止滑條 */
  const s0=16.45,s1=19.85,st=(F-R)/3;for(let i=1;i<3;i++){const v=F-st*i,e=E-.34*i;box(i%2?'svP':'svQ',s0,s1,0,v,e,e+.34);pan('slab',s0,s1,v-.022,v+.012,e-.015);lid('slab',s0,s1,v+.013,e-.015,e+.035)}pan('slab',s0,s1,F-.02,F+.025,E-.066);lid('slab',s0,s1,F+.027,E-.066,E-.015);
  /* 平台腳下的水溝蓋 */
  lid('slate',19.85,23,R+.02,E-.34,E-.16)}

 /* 平台轉到東側面，接到紅磚附屬樓：同樣的木板、欄板和小雨庇，牆上一扇深色門（依同年另一張街景；門的位置是推估） */
 for(let i=0;i<4;i++)lid(i%2?'svP':'svQ',30+(QU-30)*i/4,30+(QU-30)*(i+1)/4,F,0,QE);
 side('svS',QU,.2,F-.3,E,QE,1);side('svK',QU+.012,F-.32,F+.012,E,QE,1);
 lid('membraneB',30,QU+.2,C-.05,-1.45,QE);lid('svU',30,QU+.2,C-.07,-1.45,QE,-1);box('jet',QU+.12,QU+.22,C-.17,C,-1.45,QE,true);side('jet',QU+.12,C-.17,C,-1.45,QE,-1);
 for(let i=0;i<=3;i++){const e=-1.45+(QE+1.37)*i/3;box('jet',30,QU+.12,C-.17,C-.02,e,e+.08,true)}
 {const q=(c,e0,e1,p,v,x)=>T.quad(c,[t.at(x,p,e0),t.at(x,p,e1),t.at(x,v,e1),t.at(x,v,e0)],[1,0,0]);q('jet',1.5,2.6,F,F+2.2,30.03);q('umber',1.58,2.52,F+.02,F+2.12,30.045);q('panelW',.95,1.22,F+1.1,F+1.65,30.03)}

 /* 欄板：黑框，一格一格霧面白玻璃 */
 {const y0=F-.16,y1=F+1.08,
   run=(a,b,n)=>{for(let i=0;i<=n;i++){const u=a+(b-a-.06)*i/n;box('jet',u,u+.06,y0,y1,E-.07,E+.02,true)}box('jet',a,b,y1,y1+.06,E-.09,E+.03,true);for(const s of[1,-1])for(let i=0;i<n;i++){const u=a+(b-a-.06)*i/n;pan('svF',u+.09,u+(b-a-.06)/n-.03,F+.08,F+.93,E-.02-s*.012,s)}},
   back=(u,e,n)=>{for(let i=1;i<=n;i++){const x=E+(e-E)*i/n;box('jet',u,u+.06,y0,y1,x-.06,x,true)}box('jet',u-.01,u+.07,y1,y1+.06,E-.09,e,true);for(const s of[1,-1])for(let i=0;i<n;i++){const x=E+(e-E)*i/n,z=E+(e-E)*(i+1)/n;side('svF',u+.03+s*.012,F+.08,F+.93,x+.03,z-.09,s)}};
  run(19.92,24.05,3);back(19.92,E+.62,1);run(25.3,27.3,2);run(29,QU,2);back(QU-.06,QE,5)}

 /* 平台東段前面的石頭駁坎、碎石和樹籬，外側一道路緣石。只到離牆 3.2 公尺，路還是空的 */
 {const L=[[22.9,0,R+.02],[24.4,-.42,1],[26.4,-.6,1.1],[QU+.1,-.66,1.1]],W=(u,e)=>o(u)+E+e;
  for(let i=1;i<L.length;i++){const[a,p,v]=L[i-1],[b,q,z]=L[i];S.quad('svS',[[a,v,W(a,p)],[b,z,W(b,q)],[b,.2,W(b,q-.45)],[a,.2,W(a,p-.3)]],[0,.3,1]);S.quad('umber',[[a,v,W(a,p)],[b,z,W(b,q)],[b,z,W(b,0)],[a,v,W(a,0)]],[0,1,0]);
   S.quad('slab',[[a,v+.03,W(a,p-.05)],[b,z+.03,W(b,q-.05)],[b,z+.03,W(b,q+.07)],[a,v+.03,W(a,p+.07)]],[0,1,0])}
  S.quad('svS',[[QU+.1,.2,W(30,-1.1)],[QU+.1,1.1,W(30,-.66)],[QU+.1,1.1,W(30,0)],[QU+.1,.2,W(30,0)]],[1,0,0]);
  S.quad('svC',[[23.3,.72,W(23.3,-.05)],[QU+.1,.72,W(30,-.6)],[QU+.1,.72,W(30,-1.15)],[24.6,.72,W(24.6,-1.1)]],[0,1,0]);
  for(const[[a,p],[b,q]]of[[[23.1,-.1],[24.6,-1.1]],[[24.6,-1.1],[QU+.1,-1.2]]]){const x=q-p,y=b-a,l=Math.hypot(x,y),n=[x/l,0,y/l],w=[W(a,p),W(b,q)],s=.13;S.quad('slab',[[a,.2,w[0]],[b,.2,w[1]],[b,.78,w[1]],[a,.78,w[0]]],n);S.quad('slab',[[a,.78,w[0]],[b,.78,w[1]],[b-n[0]*s,.78,w[1]+n[2]*s],[a-n[0]*s,.78,w[0]+n[2]*s]],[0,1,0])}
  S.quad('slab',[[QU+.1,.2,W(30,-1.2)],[QU+.1,.2,W(30,-.6)],[QU+.1,.78,W(30,-.6)],[QU+.1,.78,W(30,-1.2)]],[1,0,0]);
  let s=31;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  /* 駁坎上露出來的卵石 */
  for(let i=0;i<120;i++){const u=23.7+rnd()*(i%3?3.6:6.2),j=u<24.4?1:u<26.4?2:3,[a,p,v]=L[j-1],[b,q,z]=L[j],m=(u-a)/(b-a),e=p+(q-p)*m,y=v+(z-v)*m,f=rnd()*.72,x=.035+rnd()*.04,c=.028+rnd()*.025,g=.45/(y-.2),V=(du,dy)=>[u+du,y-f*(y-.76)-.06+dy,W(u,e-(f*(y-.76)+.06-dy)*g)-.03];
   T.quad(['pale','shade','stone','taupe'][i%4],[V(-x,0),V(-x*.5,-c),V(x*.6,-c),V(x,0),V(x*.4,c),V(-x*.5,c)],[0,.3,1])}
  const B=[];for(let u=27.3;u<QU;u+=.56)B.push([u,-.78-rnd()*.08,.92,.46,u%1<.5?'#7d9440':'#6b8439']);for(let u=26.7;u<QU;u+=.62)B.push([u,-.98,.62,.3,'#748a3e']);for(const[u,e,q]of[[25.6,-.9,.22],[26.2,-.88,.26],[25,-.92,.18]])B.push([u,e,.6,q,'#6f6d40']);B.push([29.7,-.3,1.35,.52,'#4a5e3b']);for(let e=.5;e<4.4;e+=.62)B.push([QU+.42,e,.75,.38+rnd()*.08,e%1.24<.62?'#6b8439':'#5d7340']);
  const P=plantBushes(k.root,B.map(([u,e,y,q,c])=>{const[x,,z]=S.at(u,0,W(u,e));return[x,y-.1,z,q,c]}),rnd);P.userData={};d.signs.push(P)}
 /* 雨庇玻璃透光、招牌字自己會亮：把法線轉向天空，才不會發黑 */
 for(const c of['svU','svG','svO','svL']){const n=k.p.m[c].n;for(let i=0;i<n.length;i+=3){const g=c==='svU',x=g?.65:n[i],y=g?.76:n[i+1]+.8,z=g?0:n[i+2],l=Math.hypot(x,y,z);n[i]=x/l;n[i+1]=y/l;n[i+2]=z/l}}}
