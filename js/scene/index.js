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

/* 組裝校園場景，負責按需重繪、鏡頭移動、選取樣式和點選。 */
export function build3D(data,app,ui){
 const {B,BOX,GONE}=data,el=document.getElementById('stage'),sheet=document.getElementById('sheet'),still=matchMedia('(prefers-reduced-motion:reduce)');
 const stage=createStage(el,still),{r,sc,cam,hemi,sun,ctl,put,shadowAt}=stage;
 const mats=createMaterials(),{wallMats,HOT,HOTX,HOTS,GHOST,ROOM}=mats;
 const pick=buildMassing(data,mats,put),{ground:terrain,route}=buildSite(B,data.site,stage,pick);
 const shewo=buildShewo(data,stage,mats,pick),gate=buildGate(data.site.tunnel,stage),walk={...gate.presets,...buildStudio(data.site.construction,stage,pick).presets};
 const {lab,pin,drawTags}=createLabels(data,cam,document.getElementById('tags'),ui);

 let W=1,H=1,ox=0,oy=0,until=0,fly=null,raf=0;
 const frame=now=>{raf=0;
  if(fly){const t=Math.min(1,(now-fly.t)/fly.d),k=t<.5?4*t**3:1-((2-2*t)**3)/2;ctl.target.lerpVectors(fly.a,fly.b,k);cam.position.lerpVectors(fly.c,fly.e,k);if(t>=1)fly=null;until=now+300}
  ctl.update();if(cam.position.y<1.6)cam.position.y=1.6;r.render(sc,cam);drawTags(W,H);if(fly||now<until)wake(0)};
 const wake=(ms=900)=>{until=Math.max(until,performance.now()+ms);if(!raf)raf=requestAnimationFrame(frame)};
 ctl.addEventListener('change',()=>wake(500));ctl.addEventListener('start',()=>{fly=null;wake()});
 /* 站在地面看時，手機以面板上方看得到的範圍計算視角，才不會切掉塔頂 */
 let base=38,ground=false;
 const fit=()=>{const vis=innerWidth<900?Math.max(220,innerHeight-104-sheet.offsetHeight):innerHeight;cam.fov=ground?2*Math.atan(Math.tan(base*Math.PI/360)*innerHeight/vis)*180/Math.PI:base};
 const size=()=>{W=innerWidth;H=innerHeight;const big=W>=900,sh=sheet.offsetHeight;ox=big?-200:0;oy=big?0:(sh-104)/2;r.setSize(W,H);cam.aspect=W/H;fit();cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();wake(100)};
 const go=(x,y,z,dist,az,pol)=>{const b=new THREE.Vector3(x,y,z),e=new THREE.Vector3().setFromSphericalCoords(dist,pol,az).add(b);
  fly={t:performance.now(),d:still.matches?1:1300,a:ctl.target.clone(),b,c:cam.position.clone(),e};wake()};
 const wide=()=>{const k=Math.max(1,1.15/Math.min(1.6,innerWidth/(innerHeight*.62)));return k};
 const home=()=>innerWidth<900?go(-75,0,25,1010,-1.05,.7):go(-20,0,95,760,.2,.84);
 let roomBox=null;
 const paint=()=>{for(const b of B)for(const k in b.m)for(const e of b.m[k]){const f=+k;e.renderOrder=0;
   if(!app.sel||app.sel.b!==b||app.sel.f==null){e.material=e.userData.mat;e.visible=f>0;continue}
   const s=app.sel.f;
   if(f===s){e.visible=true;const bx=BOX[app.sel.code];e.material=s<0?HOTX:bx?HOTS:HOT;if(s<0)e.renderOrder=5}
   else if(f<0)e.visible=false;
   else{e.visible=true;e.material=f>s?GHOST:e.userData.mat}}
  if(roomBox){sc.remove(roomBox);roomBox.geometry.dispose();roomBox=null}
  shewo.select(app.sel,!!(app.sel&&BOX[app.sel.code]));
  pin.off=true;for(const b of B)b.tag.off=false;
  if(app.sel&&app.sel.f!=null){const b=app.sel.b,y=app.sel.f>0?(app.sel.f-1)*b.h:app.sel.f*b.h;let x=b.cx,z=b.cz;const low=b.low&&/^S10[123]$/.test(app.sel.code||'');
   if(BOX[app.sel.code]){const p=BOX[app.sel.code],s=new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],-q[1]))),g=new THREE.ExtrudeGeometry(s,{depth:b.h-.6,bevelEnabled:false});g.rotateX(-Math.PI/2);roomBox=put(g,ROOM,y+.3,{renderOrder:6});x=(p[0][0]+p[2][0])/2;z=(p[0][1]+p[2][1])/2}
   else if(low){x=b.low.reduce((s,p)=>s+p[0],0)/6;z=b.low.reduce((s,p)=>s+p[1],0)/6}
   pin.e.textContent=(app.sel.code||b.name)+' · '+fl(app.sel.f);pin.v.set(x,y+b.h+1.5,z);pin.w=pin.hh=0;pin.off=false;b.tag.off=true;
  }
  r.shadowMap.needsUpdate=true;wake()};
 const lens=(fov,g=false)=>{base=fov;ground=g;route.visible=!g;for(const e of gate.inside)e.visible=g;for(const l of lab)l.far=g&&l!==pin;Object.assign(ctl,g?{minDistance:12,maxPolarAngle:1.95}:{minDistance:55,maxPolarAngle:1.4});fit();cam.updateProjectionMatrix()};
 /* 沿路視角：eye 是人站的位置，look 是看的方向（世界座標） */
 const preset=name=>{const o=shewo.origin,g=walk[name],p=g||shewo.presets[name];if(!p)return;
  if(g)shadowAt(p.look[0],p.look[2],70);else shadowAt(o.x,o.z,72);r.shadowMap.needsUpdate=true;
  if(g||p.position){const e=g?new THREE.Vector3(...p.eye):new THREE.Vector3(p.position[0]+o.x,p.position[1]+.5,p.position[2]+o.z),b=g?new THREE.Vector3(...p.look):new THREE.Vector3(p.target[0]+o.x,p.target[1],p.target[2]+o.z),q=new THREE.Spherical().setFromVector3(e.clone().sub(b));lens(p.fov,true);return go(b.x,b.y,b.z,q.radius,q.theta,q.phi)}
  const f=app.sel&&app.sel.f||0;lens(p.fov);go(p.target[0]+o.x,p.target[1]==='floor'?(f-.5)*shewo.H:p.target[1],p.target[2]+o.z,p.distance*Math.max(1,wide()*.95),p.azimuth,p.polar)};
 const focus=()=>{lens(38);const s=app.sel,b=s&&s.b;shadowAt(...(b?[b.detail?shewo.origin.x:b.cx,b.detail?shewo.origin.z:b.cz,b.detail?72:95]:[-40,70,420]));
  if(!s)return home();
  if(b.detail&&!(s.f<0)&&!/^S10[123]$/.test(s.code||''))return preset(s.f?'cutaway':'overview');
  const y=s.f==null?b.top*.45:s.f>0?(s.f-.5)*b.h:s.f*b.h*.6;
  go(b.cx,y,b.cz,(s.f==null?200:165)*Math.max(1,wide()*.9),b.id==='M'||b.id==='OM'?.25:b.id==='J'?.1:b.id==='G'||b.id==='AD'?.75:b.id==='L'?.9:b.id==='S'?2.45:-.45,s.f<0?.85:1.05)};
 /* 點選大樓 */
 let dn=null;const ray=new THREE.Raycaster();
 r.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY,performance.now()];ui.q.blur()});
 r.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>7||performance.now()-dn[2]>500)return;
  ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam);const h=ray.intersectObjects([...pick,terrain])[0];
  if(h&&h.object.userData.site)ui.showMsg('廣電大樓',GONE+data.site.constructionNote);else if(h&&h.object.userData.b)ui.showB(h.object.userData.b)});
 const theme=()=>{const a=document.documentElement.dataset.theme,d=a?a==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
  const c=new THREE.Color(d?'#16253b':'#a3adb4');sc.background=c;sc.fog=new THREE.Fog(c,700,2400);
  r.toneMappingExposure=d?1.05:.84;hemi.intensity=d?.9:2.35;hemi.color.set(d?0x9fb8e8:0xc9d6e2);sun.intensity=d?.6:2.4;sun.color.set(d?0xb9ccff:0xfff1dc);shewo.night(d);wallMats.forEach(m=>{m.emissive.set(d?0xffffff:0);m.emissiveIntensity=d?.75:0});wake()};
 new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
 addEventListener('resize',size);const ro=new ResizeObserver(size);ro.observe(sheet);
 document.fonts?.ready.then(()=>{lab.forEach(l=>l.w=l.hh=0);wake()});
 app.view={paint,focus,size,home,preset,info:r.info};theme();
 cam.position.set(-20,560,520);ctl.target.set(-45,0,62);size()}
