import * as THREE from 'three';
import {fl} from '../data-adapter.js';
import {createStage} from './stage.js';
import {createMaterials} from './materials.js';
import {buildMassing} from './massing.js';
import {buildSite} from './site.js';
import {createLabels} from './labels.js';
import {buildShewo} from '../buildings/shewo.js';
import {buildGate} from '../buildings/gate.js';
import {buildStudio} from '../buildings/studio.js';
import {buildStatue} from '../buildings/statue.js';
import {buildForum} from '../buildings/forum.js';
import {buildPlaza} from '../buildings/plaza.js';
import {buildCommGate} from '../buildings/commgate.js';
import {buildNorthWall} from '../buildings/northwall.js';
import {buildTown} from '../buildings/town.js';
import {buildStreet,rise} from '../buildings/street.js';
import {buildSurround} from '../buildings/surround.js';

/* 開場空拍環繞：一圈幾秒，繞著哪一點轉（公尺）。r 是距離、pol 是和正上方的夾角，分手機、電腦。
   鏡頭高度是 r×cos(pol)，約 131 和 135 公尺；路線上的山最高約 93 公尺，再低要先確認不會撞到 */
const LAP=80,HUB=[-60,22],SKY={phone:{r:480,pol:1.285,az:-1.05},desk:{r:430,pol:1.26,az:.2}};

/* 每棟從最好認的那一面看：0 是南面，往東為正（弧度） */
const AZ={J:.15,W:-.6,AD:.1,G:.3,L:-.55,A:-2.65,C:1.15,M:.5,OM:2.1,V:2.75,K:-2.45,S:2.45};

/* 組裝校園場景，負責按需重繪、鏡頭移動、選取樣式和點選。新舊介面共用，差別由 app 傳進來：
   pad 是被面板擋住的範圍 {top,bottom,left}，cover 是要避開標籤的面板，tour 是要不要環繞，sky 是白天的天空色。 */
/* 讓出一小段時間給畫面和觸控 */
const rest=()=>new Promise(r=>setTimeout(r));
export async function build3D(data,app,ui){
 const {B,BOX,GONE}=data,el=document.getElementById('stage'),still=matchMedia('(prefers-reduced-motion:reduce)');
 const stage=createStage(el,still),{r,sc,cam,hemi,sun,ctl,put,shadowAt}=stage;await rest();
 const mats=createMaterials(r),{ROOM}=mats;await rest();
 const pick=[],halls=buildMassing(data,mats,stage,pick);await rest();
 const {ground:terrain,route,hill,trail,path,asphalt,bounds,fine:posts}=buildSite(B,data.site,stage,pick);await rest();
 const shewo=buildShewo(data,stage,mats,pick);await rest();
 const gate=buildGate(data.site.tunnel,stage);await rest();
 const comm=buildCommGate(data.site,stage,mats);await rest();
 const north=buildNorthWall(data.site,stage,mats);await rest();
 const statue=buildStatue(data.site.statue,stage,pick);await rest();
 const forum=buildForum(data.site,stage,mats),plaza=buildPlaza(data.site,stage,mats);await rest();
 const walk={...statue.presets,...forum.presets,...plaza.presets,...gate.presets,...comm.presets,...north.presets,...buildStudio(data.site.construction,stage,pick).presets,shops:{eye:[203.4,3.4,3.4],look:[191.5,5.6,-17],fov:54},xinyuan:{eye:[237.5,4.6,-20.5],look:[233.5,10.2,-44],fov:66},hilife:{eye:[79,3.4,-32],look:[66,4.4,-42],fov:60},alley:{eye:[255,235,310],look:[138,0,163],fov:38,air:true},
  /* 小門到管院，站在路上看（位置和方向對應街景） */
  a1:{eye:[147.5,2.6,86],look:[136.5,3.2,69.5],fov:48},a2:{eye:[143.6,2.6,80.4],look:[160,5,112],fov:48},a3:{eye:[181.5,2.6,194.5],look:[150,6.5,203.5],fov:48},a4:{eye:[119.6,2.6,219.8],look:[141,6.5,256],fov:48},a5:{eye:[141.4,2.8,253.6],look:[127.5,6.2,252.6],fov:56}};
 const {lab,pin,drawTags}=createLabels(data,cam,document.getElementById('tags'),ui);

 /* 冰水地圖：開著時收起平常的標籤，每個有冰水的大樓放一個冰水標籤 */
 const own=lab.filter(l=>l!==pin);let ice=[];
 const water=(spots,tap)=>{for(const t of ice){lab.splice(lab.indexOf(t),1);t.e.remove()}
  ice=(spots||[]).map(({b,html},i)=>{const e=document.createElement('button');e.innerHTML=html;e.onclick=()=>tap(b);document.getElementById('tags').append(e);const t={e,b,i,nudge:true,v:new THREE.Vector3(b.cx,(b.crown||b.top)+7,b.cz)};lab.push(t);return t});paint()};
 /* 整張冰水地圖：反覆調整距離和中心，讓每個標籤都落在卡片和時間面板之間。角度是試算過、手機上能拉最近又最不擠的一個 */
 const survey=()=>{const phone=innerWidth<900,az=phone?-1.9:.2,pol=phone?.62:.8,eye=new THREE.PerspectiveCamera(base,W/H,1,5000),at=new THREE.Vector3(-60,0,60),p=new THREE.Vector3();let d=900;
  const T=app.pad.top+58,half=ice.map(t=>t.e.offsetWidth/2+10),D=H-Math.max(app.pad.bottom,app.low||0)-10,tall=2*Math.tan(base*Math.PI/360)/H;
  for(let n=0;n<14;n++){eye.position.setFromSphericalCoords(d,pol,az).add(at);eye.lookAt(at);eye.updateMatrixWorld();
   const xs=[],ys=[];let l=0,r=0;for(const t of ice){p.copy(t.v).project(eye);xs.push((p.x+1)*W/2);ys.push((1-p.y)*H/2-oyTo)}
   xs.forEach((x,i)=>{if(x-half[i]<xs[l]-half[l])l=i;if(x+half[i]>xs[r]+half[r])r=i});
   const L=half[l],R=W-half[r],x0=xs[l],x1=xs[r],y0=Math.min(...ys),y1=Math.max(...ys),dx=((x0+x1)-(L+R))/2*d*tall,dy=((y0+y1)-(T+D))/2*d*tall/Math.cos(pol);
   at.x+=Math.cos(az)*dx+Math.sin(az)*dy;at.z+=-Math.sin(az)*dx+Math.cos(az)*dy;d*=Math.max((x1-x0)/(R-L),(y1-y0)/(D-T))}
  go(at.x,0,at.z,Math.max(400,d),az,pol)};

 /* 遠看不到的細節（窗框、欄杆、樹籬）：離中心太遠就不畫，預設 420 公尺，舍我樓的窗框最多最細，280 公尺外就看不到。鏡頭越低，遠處越容易被擋住，所以周邊房屋的距離跟著縮短；手機環繞時全部再縮短，守住手機的三角形上限（見 CLAUDE.md） */
 const fine=[[shewo.origin.x,shewo.origin.z,shewo.fine,280],...shewo.more,...halls.fine,[214,24,comm.fine],...north.fine,...statue.fine,...forum.fine,...plaza.fine,...posts],lod=()=>{const lite=thumb.matches&&roaming();for(const[x,z,L,far=420,from=0,low=.4]of fine){const v=Math.hypot(cam.position.x-x,cam.position.y,cam.position.z-z),k=far<=420?lite?.5:ground?.55:1:ground?low:Math.min(1,.4+cam.position.y/840)*(lite?.5:1),on=v<far*k&&v>=from*k;for(const e of L)e.visible=on}};
 let W=1,H=1,ox=0,oy=0,oyTo=0,until=0,fly=null,raf=0,way=null;
 const free=()=>Math.max(220,innerHeight-app.pad.top-app.pad.bottom);
 /* 環繞只在搜尋框開著時進行；手機每秒畫 30 次就好，省電也不影響打字。app.hold 是暫停（大樓清單開著），鏡頭留在原處，關掉後接著轉 */
 const thumb=matchMedia('(pointer:coarse)'),roaming=()=>!!app.tour&&!still.matches,touring=()=>roaming()&&!app.hold;let last=0,first=true,round=false;ctl.autoRotateSpeed=60/LAP;
 const frame=now=>{raf=0;ctl.autoRotate=touring()&&!fly;if(ctl.autoRotate&&thumb.matches&&now-last<30)return wake(0);
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(fly){const t=Math.min(1,(now-fly.t)/fly.d),k=t<.5?4*t**3:1-((2-2*t)**3)/2;ctl.target.lerpVectors(fly.a,fly.b,k);cam.position.lerpVectors(fly.c,fly.e,k);if(t>=1)fly=null;until=now+300}
  if(oy!==oyTo){oy=still.matches||Math.abs(oyTo-oy)<.5?oyTo:oy+(oyTo-oy)*.14;cam.setViewOffset(W,H,ox,oy,W,H);until=Math.max(until,now+60)}
  if(way&&way.t<1){way.t=still.matches?1:Math.min(1,Math.max(0,(now-way.from)/1300));way.show();until=Math.max(until,now+60)}
  if(way&&way.glide){const{a,b,t}=way.glide,k=Math.min(1,(now-t)/400);way.place([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);if(k===1)way.glide=null;until=Math.max(until,now+60)}
  ctl.update(dt);if(cam.position.y<1.6)cam.position.y=1.6;lod();r.render(sc,cam);drawTags(W,H);under();if(fly||touring()||now<until)wake(0)};
 /* 被懸浮島蓋住的標籤不顯示，字才不會疊在一起 */
 const spot=new THREE.Vector3(),under=()=>{const c=app.cover;if(!c)return;for(const l of lab){if(l.e.style.visibility==='hidden')continue;spot.copy(l.v).project(cam);const x=(spot.x+1)*W/2,y=(1-spot.y)*H/2;if(x+l.w/2>c.left-4&&x-l.w/2<c.right+4&&y>c.top-4&&y-l.hh<c.bottom+4)l.e.style.visibility='hidden'}};
 let on=false;const wake=(ms=900)=>{until=Math.max(until,performance.now()+ms);if(on&&!raf)raf=requestAnimationFrame(frame)};
 ctl.addEventListener('change',()=>wake(500));ctl.addEventListener('start',()=>{fly=null;wake()});
 /* 站在地面看時，手機以面板上方看得到的範圍計算視角，才不會切掉塔頂 */
 let base=38,ground=false;
 const fit=()=>{const vis=free();cam.fov=ground?2*Math.atan(Math.tan(base*Math.PI/360)*innerHeight/vis)*180/Math.PI:base};
 const size=()=>{W=innerWidth;H=innerHeight;ox=-(app.pad.left||0)/2;oyTo=(app.pad.bottom-app.pad.top)/2;r.setSize(W,H);cam.aspect=W/H;fit();cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();wake(100)};
 const go=(x,y,z,dist,az,pol)=>{const b=new THREE.Vector3(x,y,z),e=new THREE.Vector3().setFromSphericalCoords(dist,pol,az).add(b);
  fly={t:performance.now(),d:still.matches?1:1300,a:ctl.target.clone(),b,c:cam.position.clone(),e};first=false;wake()};
 const wide=()=>{const k=Math.max(1,1.15/Math.min(1.6,innerWidth/(innerHeight*.62)));return k};
 /* 開著搜尋框就飛到環繞高度，從目前的方向接著繞；要求減少動態的裝置維持靜止的俯瞰 */
 const home=()=>{if(!roaming())return rest0();const s=innerWidth<900?SKY.phone:SKY.desk;go(HUB[0],0,HUB[1],s.r,first?s.az:ctl.getAzimuthalAngle(),s.pol)};
 const tour=()=>{const t=roaming();if(t&&!round)focus();round=t;wake()};
 const rest0=()=>innerWidth<900?go(-75,0,25,1010,-1.05,.7):go(-20,0,95,760,.2,.84);
 let roomBox=null;
 const paint=()=>{
  if(roomBox){sc.remove(roomBox);roomBox.geometry.dispose();roomBox=null}
  for(const m of[shewo,halls])m.select(app.sel,!!(app.sel&&BOX[app.sel.code]));
  pin.off=true;for(const l of own)l.off=ice.length>0;
  for(const t of ice){const on=app.sel?.b===t.b;t.e.className=on?'ice on':'ice';t.pr=on?-1:t.i;t.w=t.hh=0}
  if(app.sel&&app.sel.f!=null){const b=app.sel.b,y=b.y0+(app.sel.f>0?(app.sel.f-1)*b.h:app.sel.f*b.h);let x=b.cx,z=b.cz;const low=b.low&&/^S10[123]$/.test(app.sel.code||'');
   if(BOX[app.sel.code]){const p=BOX[app.sel.code],s=new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],-q[1]))),g=new THREE.ExtrudeGeometry(s,{depth:b.h-.6,bevelEnabled:false});g.rotateX(-Math.PI/2);roomBox=put(g,ROOM,y+.3,{renderOrder:6});x=(p[0][0]+p[2][0])/2;z=(p[0][1]+p[2][1])/2}
   else if(low){x=b.low.reduce((s,p)=>s+p[0],0)/6;z=b.low.reduce((s,p)=>s+p[1],0)/6}
   pin.e.textContent=(app.sel.code||b.name)+(app.sel.f?' · '+fl(app.sel.f):'');/* f 是 0 表示不知道在哪一樓 */pin.v.set(x,y+b.h+1.5,z);pin.w=pin.hh=0;pin.off=ice.length>0;b.tag.off=true;
  }else if(app.mark){/* 選到店家或地點：只在選著的時候標出名稱 */const{name,at:[x,z],y=5.6}=app.mark;pin.e.textContent=name;pin.v.set(x,Math.max(0,hill(x,z))+y,z);pin.w=pin.hh=0;pin.off=false}
  r.shadowMap.needsUpdate=true;wake()};
 const lens=(fov,g=false)=>{base=fov;ground=g;el.classList.remove('inside');route.visible=path.visible=!g;trail.visible=false;for(const e of gate.inside)e.visible=g;for(const l of lab)l.far=g&&l!==pin;Object.assign(ctl,g?{minDistance:12,maxPolarAngle:1.95}:{minDistance:55,maxPolarAngle:1.4});fit();cam.updateProjectionMatrix()};
 /* 銅像模型：載好後重畫一次。失敗時台階和木牆還在 */
 const bronze=()=>statue.load().then(()=>wake()).catch(e=>console.error(e));
 /* 沿路視角：eye 是人站的位置，look 是看的方向（世界座標）。name 也可以直接給一個視角（店家的 view） */
 const preset=name=>{if(name==='statue')bronze();const o=shewo.origin,g=name.eye?name:walk[name],p=g||shewo.presets[name];if(!p)return;
  if(g)shadowAt(p.look[0],p.look[2],p.half||(p.air?130:60));else shadowAt(o.x,o.z,72);r.shadowMap.needsUpdate=true;
  if(g||p.position){const e=g?new THREE.Vector3(...p.eye):new THREE.Vector3(p.position[0]+o.x,p.position[1]+.5,p.position[2]+o.z),b=g?new THREE.Vector3(...p.look):new THREE.Vector3(p.target[0]+o.x,p.target[1],p.target[2]+o.z),q=new THREE.Spherical().setFromVector3(e.clone().sub(b));lens(p.fov,!p.air);/* 山洞裡不下雨 */if(name==='tunnel')el.classList.add('inside');/* 店家的視角離得近，最近距離也要跟著放寬，不然鏡頭會一直被推開、停不下來 */if(p.near||name.eye)ctl.minDistance=p.near||6;trail.visible=!!p.air;return go(b.x,b.y,b.z,q.radius*(p.air&&innerWidth<900?Math.min(2.8,innerHeight/free()):1),q.theta,q.phi)}
  const f=app.sel&&app.sel.f||0;lens(p.fov);go(p.target[0]+o.x,p.target[1]==='floor'?(f-.5)*shewo.H:p.target[1],p.target[2]+o.z,p.distance*Math.max(1,wide()*.95),p.azimuth,p.polar)};
 const focus=()=>{lens(38);const s=app.sel,b=s&&s.b;shadowAt(...(b?[b.detail?shewo.origin.x:b.cx,b.detail?shewo.origin.z:b.cz,b.detail?72:95]:[-40,70,420]));
  if(!s)return ice.length?survey():home();
  if(b.detail&&!(s.f<0)&&!/^S10[123]$/.test(s.code||''))return preset(s.f?'cutaway':'overview');
  const y=s.f==null?b.top*.45:s.f>0?b.y0+(s.f-.5)*b.h:b.y0+s.f*b.h*.6;
  go(b.cx,y,b.cz,(s.f==null?200:165)*Math.max(1,wide()*.9),AZ[b.id]??-.45,s.f<0?.85:1.05)};
 /* 地圖上的地點：從空中靠近看，方向不變 */
 const near=(x,z)=>{lens(38);shadowAt(x,z,95);go(x,Math.max(0,hill(x,z)),z,190*Math.max(1,wide()*.9),ctl.getAzimuthalAngle(),.95)};
 /* 路線：從起點畫到大樓旁。鏡頭轉到「往前走就是往畫面上方」。走到一半換路線時，aim 用 'fit'（不轉方向，只把整條路線放進畫面）或 'hold'（使用者自己動過地圖，鏡頭不動） */
 const glow=(c,o=1)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.55,depthTest:false,transparent:true,opacity:o}),RED=glow(0xe8114f,.92),PALE=glow(0xd9b8c1,.8),BLUE=glow(0x1769d2),WHITE=glow(0xffffff);
 const clear=()=>{if(!way)return;for(const e of way.all){sc.remove(e);e.geometry.dispose()}lab.splice(lab.indexOf(way.tag),1);way.tag.e.remove();way=null;wake()};
 const guide=(pts,name,least=170,aim='turn')=>{clear();lens(38);
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),mid=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2],R=Math.max(45,...pts.map(p=>Math.hypot(p[0]-mid[0],p[1]-mid[1]))),half=Math.tan(base*Math.PI/360),dist=R*1.2/Math.min(half*W/H,half*free()/innerHeight),w=Math.min(7,Math.max(2.4,dist*.009)),y=p=>Math.max(0,hill(p[0],p[1]))+1.6;
  /* 每一段是一條寬 w 的帶子，兩個三角形 */
  const n=pts.length-1,quad=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l*w/2,uz=(b[1]-a[1])/l*w/2,A=[a[0]-ux*.6,a[1]-uz*.6],B2=[b[0]+ux*.6,b[1]+uz*.6],ya=y(a),yb=y(b);return[A[0]-uz,ya,A[1]+ux,B2[0]+uz,yb,B2[1]-ux,A[0]+uz,ya,A[1]-ux,A[0]-uz,ya,A[1]+ux,B2[0]-uz,yb,B2[1]+ux,B2[0]+uz,yb,B2[1]-ux]},v=pts.slice(1).flatMap((b,i)=>quad(pts[i],b));
  const strip=(m,o)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));return put(g,m,0,{renderOrder:o})};
  /* old 是走過的部分，墊在紅線下面，開始走才出現 */
  const old=strip(PALE,5),line=strip(RED,6),me=[],pos=line.geometry.attributes.position,dot=(p,r,m,o)=>{const e=put(new THREE.CylinderGeometry(r,r,.2,28),m,y(p)+.2,{renderOrder:o});e.position.x=p[0];e.position.z=p[1];return e},s=pts[0],t=pts[n];
  const e=document.createElement('span');e.className='me';e.textContent=name;document.getElementById('tags').append(e);const tag={e,v:new THREE.Vector3(s[0],y(s)+w*2,s[1]),pr:-2};lab.push(tag);
  old.visible=false;line.geometry.setDrawRange(0,0);me.push(dot(s,w*1.5,WHITE,7),dot(s,w*1.05,BLUE,8));
  way={i:0,t:0,from:performance.now()+(still.matches||aim!=='turn'?0:700),tag,at:s,glide:null,all:[old,line,...me,dot(t,w*1.2,WHITE,7),dot(t,w*.8,RED,8)],
   show(){line.geometry.setDrawRange(this.i*6,Math.max(0,Math.ceil(n*this.t)-this.i)*6)},
   place(p){this.at=p;for(const e of me)e.position.set(p[0],y(p)+.2,p[1]);tag.v.set(p[0],y(p)+w*2,p[1])},
   /* 紅線改從第 i 段的 p 開始；上次剪短的那一段先還原，往回走時才接得起來 */
   cut(i,p){pos.array.set(quad(pts[this.i],pts[this.i+1]),this.i*18);pos.array.set(quad(p,pts[i+1]),i*18);pos.needsUpdate=true;this.i=i;old.visible=true;this.show()},
   fit(az){go(mid[0],0,mid[1],Math.max(least,dist),az,.62)},ahead:Math.atan2(s[0]-t[0],s[1]-t[1])};
  if(aim==='hold')wake();else way.fit(aim==='fit'?ctl.getAzimuthalAngle():way.ahead)};
 /* 藍點跟著人走到第 i 段的 p。在螢幕上移動超過 5 像素才滑過去，其他時候只重畫一張，省電 */
 const move=(p,i)=>{if(!way)return;const far=Math.hypot(p[0]-way.at[0],p[1]-way.at[1])*H/2/Math.tan(cam.fov*Math.PI/360)/cam.position.distanceTo(way.tag.v);
  way.cut(i,p);way.glide=far>5&&!still.matches?{a:way.at,b:p,t:performance.now()}:null;if(!way.glide)way.place(p);wake(0)};
 /* 回到看得到整條路線的角度 */
 const whole=()=>way?.fit(way.ahead);
 /* 點選大樓 */
 let dn=null;const ray=new THREE.Raycaster();
 r.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY,performance.now()];ui.touchMap()});
 /* 滾輪和觸控板縮放也算碰到地圖，不然會邊繞邊拉近，低空穿過大樓 */
 r.domElement.addEventListener('wheel',()=>ui.touchMap(),{passive:true});
 r.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>7||performance.now()-dn[2]>500)return;
  ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam);const h=ray.intersectObjects([...pick,terrain])[0];
  if(h&&h.object.userData.place)ui.showPlace(data.site.landmarks.find(p=>p.id===h.object.userData.place));else if(h&&h.object.userData.site)ui.showMsg('廣電大樓',GONE+data.site.constructionNote);else if(h&&h.object.userData.b)ui.showB(h.object.userData.b)});
 const theme=()=>{const a=document.documentElement.dataset.theme,d=a?a==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
  const c=new THREE.Color(d?'#16253b':document.documentElement.dataset.rain?'#8b98a3':app.sky||'#8fb3d3');sc.background=c;sc.fog=new THREE.Fog(c,700,2400);
  r.toneMappingExposure=d?1.05:.84;hemi.intensity=d?.9:2.35;hemi.color.set(d?0x9fb8e8:0xc9d6e2);sun.intensity=d?.6:2.4;sun.color.set(d?0xb9ccff:0xfff1dc);shewo.night(d);halls.night(d);wake()};
 new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-rain']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
 addEventListener('resize',size);
 /* 網頁字型比標籤晚到時，標籤寬度要重量 */
 document.fonts?.ready.then(()=>{lab.forEach(l=>l.w=l.hh=0);wake()});
 /* 周邊房屋不影響查教室，晚一點再載入；失敗也不影響其他功能。先近後遠 */
 const get=f=>fetch(new URL('../../data/'+f,import.meta.url)).then(q=>q.json());
 /* 等畫面畫好、也沒有人在打字時才建，不搶手機的運算 */
 const calm=async()=>{await new Promise(r=>setTimeout(r,250));for(let i=0;i<40&&document.activeElement===ui.q;i++)await new Promise(r=>setTimeout(r,250))};
 app.extra=async()=>{for(const[f,build]of[['town.json',t=>[[150,160,buildTown(t,data.site,stage,mats,(x,z)=>Math.max(hill(x,z),rise(x,z))).fine]]],['street.json',t=>buildStreet(t,data.site,stage,mats).fine],['surround.json',t=>buildSurround(t,stage,mats,hill,bounds,asphalt).fine]])
  try{const t=await get(f);await calm();fine.push(...build(t));r.shadowMap.needsUpdate=true;wake()}catch(e){console.error(e)}
  await calm();await bronze()};
 app.view={paint,focus,size,home,tour,preset,near,guide,move,whole,clear,water,wake,info:r.info};theme();
 cam.position.set(-20,560,520);ctl.target.set(-45,0,62);size();
 /* 先在背景編譯材質再畫第一張，避免卡住 */
 await r.compileAsync(sc,cam);on=true;wake()}
