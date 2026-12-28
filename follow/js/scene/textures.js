import * as THREE from 'three';

/* 程式產生的可重複貼圖，一格對應 2×2 公尺。不使用任何照片。 */
const canvas=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tile=(c,rep,color)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;return t};
const random=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;

/* 交丁磚：混色面磚加灰縫 */
export function brick(colors,grout,cols=10,rows=30){
 const rnd=random(11),[c,g]=canvas(512),[b,k]=canvas(512),w=512/cols,h=512/rows,
 pick=Array.from({length:rows},()=>Array.from({length:cols},rnd));
 g.fillStyle=grout;g.fillRect(0,0,512,512);k.fillStyle='#555';k.fillRect(0,0,512,512);
 for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){const X=(x+(y%2)*.5)*w,i=Math.floor(pick[y][(x+cols)%cols]*colors.length),v=Math.round(200+rnd()*40);
  g.fillStyle=colors[i];g.fillRect(X+1,y*h+1,w-2,h-2);k.fillStyle=`rgb(${v},${v},${v})`;k.fillRect(X+1,y*h+1,w-2,h-2)}
 return{map:tile(c,.5,true),bumpMap:tile(b,.5,false)}}

/* 小方格馬賽克或地磚 */
export function grid(colors,grout,n,rep=.5){
 const rnd=random(23),[c,g]=canvas(512),s=512/n;g.fillStyle=grout;g.fillRect(0,0,512,512);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle=colors[Math.floor(rnd()*colors.length)];g.fillRect(x*s+.6,y*s+.6,s-1.2,s-1.2)}
 return{map:tile(c,rep,true)}}

/* 大尺度髒污，避免整面牆一樣平 */
export function stain(){
 const rnd=random(5),[c,g]=canvas(256);g.fillStyle='#fff';g.fillRect(0,0,256,256);
 for(let i=0;i<70;i++){const x=rnd()*256,y=rnd()*256,r=14+rnd()*46,a=.03+rnd()*.08;for(const dx of[-256,0,256])for(const dy of[-256,0,256]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,`rgba(40,30,25,${a})`);q.addColorStop(1,'rgba(40,30,25,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}}
 return tile(c,1/24,false)}

/* 天空漸層，給玻璃和金屬反射 */
export function skyEnv(renderer){
 const [c,g]=canvas(64,32),q=g.createLinearGradient(0,0,0,32);[[0,'#8fa9c0'],[.45,'#dfe6ea'],[.52,'#9a978c'],[1,'#57534b']].forEach(([o,s])=>q.addColorStop(o,s));g.fillStyle=q;g.fillRect(0,0,64,32);
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;
 const p=new THREE.PMREMGenerator(renderer),e=p.fromEquirectangular(t).texture;t.dispose();p.dispose();return e}

/* 夜間亮燈：每格約一間教室（3×3.6 公尺），有的亮、有的暗 */
export function rooms(){const rnd=random(61),[c,g]=canvas(16);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=rnd()<.3?18:Math.round(120+rnd()*135);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,1)}
 const t=tile(c,1,true);t.repeat.set(1/48,1/57.6);t.magFilter=THREE.NearestFilter;return t}

/* 透明底的字樣 */
export function lettering(w,h,color,draw){const [c,g]=canvas(w,h);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';draw(g);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

/* 一簇葉子（透明底）。右下角留一塊實色給樹幹用。 */
export function foliage(){
 const rnd=random(31),[c,g]=canvas(256);
 for(let i=0;i<620;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*112*(.8+.2*Math.sin(a*5)),x=128+d*Math.cos(a),y=128+d*Math.sin(a),v=Math.round(150+rnd()*105);
  g.fillStyle=`rgb(${v},${v},${Math.round(v*.86)})`;g.beginPath();g.ellipse(x,y,5+rnd()*5,2.4+rnd()*2.4,rnd()*6.283,0,6.283);g.fill()}
 g.fillStyle='#fff';g.fillRect(236,236,20,20);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

/* 施工帆布：每格 1.83 公尺寬，有接縫、皺摺和通風孔 */
export function netting(){
 const rnd=random(41),[c,g]=canvas(512);g.fillStyle='#4bb083';g.fillRect(0,0,512,512);
 for(let i=0;i<150;i++){const x=rnd()*512,y=rnd()*512,l=30+rnd()*90,a=(rnd()-.5)*1.6;g.strokeStyle=rnd()<.5?'rgba(15,70,45,.16)':'rgba(150,215,180,.13)';g.lineWidth=2+rnd()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*Math.sin(a),y+l*Math.cos(a));g.stroke()}
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const X=i*256,Y=j*256;g.fillStyle='rgba(20,75,50,.55)';g.fillRect(X,Y,4,256);g.fillRect(X,Y,256,3);g.fillStyle='#123c29';for(const[x,y]of[[70,64],[186,64],[70,190],[186,190]]){g.beginPath();g.arc(X+x,Y+y+rnd()*8,8,0,6.283);g.fill()}}
 const t=tile(c,1/3.66,true);return t}

/* 工程看板：自行重畫的簡化版，不是照片 */
export function banner(){
 const [c,g]=canvas(1024,532),q=g.createLinearGradient(0,0,0,400);q.addColorStop(0,'#6f93d2');q.addColorStop(1,'#bcd0ea');g.fillStyle=q;g.fillRect(0,0,1024,532);
 g.fillStyle='#8aa3c0';g.beginPath();g.moveTo(0,330);g.quadraticCurveTo(120,270,300,350);g.lineTo(0,400);g.fill();
 const rnd=random(9);for(let i=0;i<240;i++){g.fillStyle=['#4b6b3e','#5d7d49','#3f5c36'][i%3];g.beginPath();g.arc(rnd()*1024,372+rnd()*50,14+rnd()*18,0,6.283);g.fill()}
 g.fillStyle='#d3cfc8';g.fillRect(0,412,640,22);g.fillStyle='#5b5470';g.fillRect(0,434,1024,98);
 /* 新大樓示意 */
 g.fillStyle='#8fb9d4';g.fillRect(650,130,290,330);g.strokeStyle='#dcebf4';g.lineWidth=2;for(let x=650;x<=940;x+=18){g.beginPath();g.moveTo(x,130);g.lineTo(x,460);g.stroke()}for(let y=130;y<460;y+=22){g.beginPath();g.moveTo(650,y);g.lineTo(940,y);g.stroke()}
 const fr=(x,y,w,h)=>{g.fillStyle='#f1f1f4';g.fillRect(x,y,w,h);g.fillStyle='#4a5f8c';g.fillRect(x+12,y+12,w-24,h-24)};fr(640,110,130,90);fr(640,222,130,44);fr(800,150,150,84);fr(828,330,130,44);g.fillStyle='#f1f1f4';g.fillRect(640,360,310,16);g.fillRect(640,376,40,84);g.fillStyle='#caa56a';g.fillRect(700,380,120,78);
 g.textAlign='left';g.textBaseline='middle';g.fillStyle='#a8683c';g.font='700 46px "DFKai-SB","BiauKai","KaiTi",serif';g.fillText('世新大學',120,62);
 g.fillStyle='#fff';g.font='700 50px "Noto Sans TC","Microsoft JhengHei",sans-serif';g.fillText('綜合教學大樓新建工程',56,146);g.fillRect(56,184,520,2);g.font='600 28px "Noto Sans TC","Microsoft JhengHei",sans-serif';g.fillText('智慧學習新地標　啟動未來新世代',56,214);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

/* 以下給山洞口用。sized 的貼圖以公尺為單位：w×h 公尺鋪一次。 */
const sized=(c,w,h)=>{const t=tile(c,1,true);t.repeat.set(1/w,1/h);return t};
const speck=(g,rnd,W,H,n,colors,max=2.2)=>{for(let i=0;i<n;i++){g.fillStyle=colors[Math.floor(rnd()*colors.length)];const s=.7+rnd()*max;g.fillRect(rnd()*W,rnd()*H,s,s)}};

/* 花崗石板：麻點加接縫 */
export function granite(tones,spots,joint,{w,h,cols,rows}){
 const rnd=random(53),[c,g]=canvas(512),W=512/cols,H=512/rows;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){g.fillStyle=tones[Math.floor(rnd()*tones.length)];g.fillRect(x*W,y*H,W+1,H+1)}
 speck(g,rnd,512,512,15000,spots);
 if(joint){g.fillStyle=joint;for(let x=0;x<cols;x++)g.fillRect(x*W,0,2.2,512);for(let y=0;y<rows;y++)g.fillRect(0,y*H,512,2.2)}
 return sized(c,w,h)}

/* 亂石拼片：不規則石片加淺色灰縫 */
export function crazy(){
 const rnd=random(71),n=14,N=512,[c,g]=canvas(N),im=g.createImageData(N,N),tone=[[118,88,78],[129,98,86],[106,80,72],[136,107,94],[113,92,84],[124,90,76]],P=Array.from({length:n*n},(_,i)=>[(i%n+.12+rnd()*.76)/n,(Math.floor(i/n)+.12+rnd()*.76)/n,Math.floor(rnd()*6),.88+rnd()*.22]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,cx=Math.floor(u*n),cy=Math.floor(v*n);let a=9,b=9,k=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const q=(cy+j+n)%n*n+(cx+i+n)%n,p=P[q];let dx=Math.abs(p[0]-u),dy=Math.abs(p[1]-v);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const d=Math.hypot(dx,dy);if(d<a){b=a;a=d;k=q}else if(d<b)b=d}
  const e=(b-a)*n,p=P[k],s=p[3]*(.86+rnd()*.24),t=e<.075?[150,136,121]:tone[p[2]].map(q=>q*s),o=(y*N+x)*4;im.data[o]=t[0];im.data[o+1]=t[1];im.data[o+2]=t[2];im.data[o+3]=255}
 g.putImageData(im,0,0);return sized(c,3.4,3.4)}

/* 洞內牆腳：灰綠面磚夾一道磚紅色線 */
export function dado(){
 const rnd=random(83),[c,g]=canvas(512);g.fillStyle='#7f8a82';g.fillRect(0,0,512,512);
 for(let y=0;y<9;y++)for(let x=-1;x<8;x++){const r=y===3;g.fillStyle=(r?['#955d4e','#8b5446']:['#707d75','#79867d','#69766f','#818d84'])[Math.floor(rnd()*(r?2:4))];g.fillRect((x+(y%2)*.5)*64+1.5,y*57+1.5,61,54)}
 const t=sized(c,1.7,.95);return t}

/* 洞內地面：紅米色小磚，深灰格線分區，兩側灰色走邊。寬 4.2、每 1.4 公尺重複 */
export function tunnelFloor(){
 const rnd=random(97),nx=42,ny=14,s=20,[c,g]=canvas(nx*s,ny*s);g.fillStyle='#4f4a48';g.fillRect(0,0,c.width,c.height);
 const A=['#ad9084','#bba598','#c6b6a8','#a28478','#b3988b'],B=['#6a6a6c','#727274','#626264'],E=['#858a8d','#8d9294','#7d8285'];
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const L=x<5||x>36?E:x===14||x===15||x===26||x===27||y<2?B:A;g.fillStyle=L[Math.floor(rnd()*L.length)];g.fillRect(x*s+1,y*s+1,s-2,s-2)}
 const t=tile(c,1,true);return t}

/* 洞內燈箱海報、告示牌、導覽圖、跑馬燈。內容是自行畫的示意 */
export function posters(){
 const rnd=random(19),[c,g]=canvas(1024,256),PH=[['#54707f','#a9b3ae'],['#7b5f4c','#c0ab93'],['#4f6351','#a7ae90'],['#5a5470','#b3a7ad'],['#8a7044','#cbbb93'],['#3f4f63','#8fa0ad']];
 for(let i=0;i<4;i++){const x=i*256;g.fillStyle=['#c9c8c0','#b4bfc3','#cfc8b6','#bcc4bb'][i];g.fillRect(x,0,256,256);g.fillStyle='rgba(60,66,70,.75)';g.fillRect(x+14,16,120+rnd()*50,11);
  const cell=[[14,40,108,84],[134,40,108,84],[14,136,72,56],[96,136,72,56],[178,136,64,56]];for(const[X,Y,w,h]of cell){const[p,q]=PH[Math.floor(rnd()*6)],l=g.createLinearGradient(0,Y,0,Y+h);l.addColorStop(0,q);l.addColorStop(.55,p);l.addColorStop(1,'#3c3a38');g.fillStyle=l;g.fillRect(x+X,Y,w,h);for(let k=0;k<4;k++){g.fillStyle=PH[Math.floor(rnd()*6)][1];g.globalAlpha=.5;g.fillRect(x+X+rnd()*w*.8,Y+h*.4+rnd()*h*.3,5+rnd()*9,h*.3);g.globalAlpha=1}}
  g.fillStyle='rgba(70,70,70,.6)';for(let k=0;k<4;k++)g.fillRect(x+14,206+k*11,150+rnd()*70,4)}
 return tile(c,1,true)}
export function signs(){
 const [c,g]=canvas(256);g.fillStyle='#dfe0dc';g.fillRect(0,0,256,256);g.strokeStyle='#b3261e';g.lineWidth=11;
 for(const[x,y,r]of[[64,58,38],[40,180,22],[168,180,22]]){g.beginPath();g.arc(x,y,r,0,6.3);g.stroke();g.beginPath();g.moveTo(x-r*.7,y-r*.7);g.lineTo(x+r*.7,y+r*.7);g.stroke();g.fillStyle='#333';g.fillRect(x-r*.6,y-3,r*1.2,7)}
 g.fillStyle='#4f7fa8';g.fillRect(134,14,112,88);g.fillStyle='#e6d58a';g.fillRect(146,26,88,50);g.fillStyle='#444';for(const x of[74,202])for(let k=0;k<4;k++)g.fillRect(x-4,160+k*13,46,5);
 g.fillStyle='#8f8070';g.fillRect(124,0,8,256);g.fillRect(0,122,256,8);return tile(c,1,true)}
export function guideMap(){
 const [c,g]=canvas(512,256);g.fillStyle='#d9d4c4';g.fillRect(0,0,512,256);g.fillStyle='#2c4f8c';g.fillRect(0,0,512,26);g.fillStyle='#d8bf4a';g.beginPath();[[90,60],[250,44],[430,80],[470,170],[360,220],[210,190],[120,226],[60,150]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();
 g.fillStyle='#4a6fae';for(const[x,y,w,h]of[[150,90,46,22],[215,70,30,40],[270,110,60,24],[360,100,28,48],[300,160,44,20],[120,160,34,26]])g.fillRect(x,y,w,h);g.strokeStyle='#f3efe0';g.lineWidth=7;g.beginPath();g.moveTo(70,190);g.lineTo(200,130);g.lineTo(330,146);g.lineTo(450,130);g.stroke();return tile(c,1,true)}
export function stripes(){
 const [c,g]=canvas(64,256);g.fillStyle='#b4827d';g.fillRect(0,0,64,256);g.fillStyle='#b9b3a8';g.fillRect(0,0,64,52);g.fillStyle='#6f7270';g.fillRect(0,52,64,7);g.fillStyle='#a37470';g.fillRect(0,150,64,5);return sized(c,1,1.15)}
