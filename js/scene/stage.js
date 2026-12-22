import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

/* renderer、相機、光照、控制器。 */
export function createStage(el,still){
 const r=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});
 r.setPixelRatio(Math.min(window.devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.localClippingEnabled=true;
 el.append(r.domElement);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,1,3000);
 const hemi=new THREE.HemisphereLight(0xc9d6e2,0xa89b88,2.6),sun=new THREE.DirectionalLight(0xfff1dc,2.7);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sc.add(hemi,sun,sun.target);
 /* 陰影範圍貼著正在看的區域：half 是半徑（公尺） */
 const shadowAt=(x,z,half)=>{const d=half*1.6+120,c=sun.shadow.camera;sun.target.position.set(x,0,z);
  sun.position.set(x-.62*d,.62*d,z+.48*d);Object.assign(c,{left:-half,right:half,top:half,bottom:-half,near:1,far:d*2+half});c.updateProjectionMatrix();
  sun.shadow.bias=-.0004;sun.shadow.normalBias=half>200?.6:.06;r.shadowMap.needsUpdate=true};
 const ctl=new OrbitControls(cam,r.domElement);
 Object.assign(ctl,{enableDamping:!still.matches,dampingFactor:.09,minDistance:55,maxDistance:1500,maxPolarAngle:1.4,screenSpacePanning:false});
 ctl.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};
 const put=(g,m,y=0,o)=>{const e=new THREE.Mesh(g,m);e.position.y=y;Object.assign(e,o);sc.add(e);return e};
 return{r,sc,cam,hemi,sun,ctl,put,shadowAt}}
