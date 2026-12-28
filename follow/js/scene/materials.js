import * as THREE from 'three';
import {brick,grid,stain,skyEnv,foliage,rooms} from './textures.js';

/* 共用材質與外牆貼圖。一律 MeshStandardMaterial。 */
const cache=new Map();
/* 同色、沒有其他設定的材質共用一份 */
export const std=(c,o)=>{if(o)return new THREE.MeshStandardMaterial({color:c,roughness:.92,...o});if(!cache.has(c))cache.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.92}));return cache.get(c)};
/* 是不是上面那種只有顏色的共用材質 */
export const plain=m=>cache.get(m.color.getHex())===m;

export function createMaterials(renderer){
 /* 舍我樓以外各棟共用：牆和玻璃各一種，顏色在頂點上（色號在 massing.js 的 PAL）。Cut 是選樓層時的剖面版：
    高過 clip 而且在 keep 分界後面的才切掉。keep 平常設在極遠處，等於整棟都切 */
 const clip=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4),keep=new THREE.Plane(new THREE.Vector3(1,0,0),-1e6),cut={clippingPlanes:[clip,keep],clipIntersection:true,clipShadows:true,side:THREE.DoubleSide},
  W={vertexColors:true,...grid(['#ffffff','#f3f3f3','#eaeaea','#f8f8f8'],'#c9c9c9',20),aoMap:stain(),aoMapIntensity:1},
  G={vertexColors:true,roughness:.12,envMap:skyEnv(renderer),emissive:0xffc56b,emissiveMap:rooms(),emissiveIntensity:0},
  halls={clip,keep,wall:std(0xffffff,W),wallCut:std(0xffffff,{...W,...cut}),glass:std(0xffffff,G),glassCut:std(0xffffff,{...G,...cut})};
 const HOT=new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.35}),
  HOTX=new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.6,depthTest:false,transparent:true,opacity:1}),
  HOTS=new THREE.MeshStandardMaterial({color:0xff7d9f,emissive:0xe8114f,emissiveIntensity:.2,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),
  GHOST=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false}),
  ROOM=new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.6,transparent:true});
 return{halls,HOT,HOTX,HOTS,GHOST,ROOM}}

/* 舍我樓的外牆材質。色號對照實拍照片和街景調整。clip 是選樓層時的剖面。 */
export function createFacade(renderer,clip){
 const env=skyEnv(renderer),dirt=stain(),base={clippingPlanes:[clip],clipShadows:true},
  b=brick(['#b77d5b','#bd8663','#ad7556','#bb9372','#ab8a69','#9a7e66','#a4775d','#c29474'],'#968879'),
  M=(color,roughness,o)=>new THREE.MeshStandardMaterial({color,roughness,...base,...o});
 return{
  brick:M(0xffffff,.9,{...b,bumpScale:.5,aoMap:dirt,side:THREE.DoubleSide}),
  tower:M(0xffffff,.88,{...grid(['#cba084','#c99c80','#cda489','#c79a7d'],'#bb917a',40),aoMap:dirt}),
  mosaic:M(0xffffff,.8,grid(['#d6d2c8','#c3c0b8','#e2ded4','#b4b1aa'],'#8f8b84',40)),
  cream:M(0xcdb792,.85,{aoMap:dirt}),
  spandrel:M(0xb5665c,.9),
  inner:M(0x75655a,.94,{side:THREE.DoubleSide}),
  floor:M(0xb9ac99,.92,{side:THREE.DoubleSide}),
  pave:M(0xffffff,.92,grid(['#c39c8f','#caa497','#bb9386','#cdab9d'],'#7f6961',10)),
  wood:M(0x8a6a4a,.9),
  dark:M(0x4a4138,.95),
  awning:M(0x4c6455,.8),
  glass:M(0x4f5f66,.12,{envMap:env,envMapIntensity:1,emissive:0xffc56b,emissiveIntensity:0}),
  teal:M(0x3a7570,.12,{envMap:env,envMapIntensity:1.1,emissive:0x8fd8d0,emissiveIntensity:0}),
  frame:M(0xc9c8c2,.45,{metalness:.6,envMap:env}),
  metal:M(0x5f676a,.6,{metalness:.35,envMap:env}),
  roof:M(0x9a958c,.95),
  leaf:M(0x55663f,.95,{side:THREE.DoubleSide})}}

/* 地面貼圖 */
/* hole=[x0,z0,x1,z1] 是地面挖空的範圍（往地下的車道） */
export const createGround=([x0,z0,x1,z1])=>{const V=(x,z,c)=>new THREE.Plane(new THREE.Vector3(x,0,z),c),cut={clippingPlanes:[V(-1,0,x0),V(1,0,-x1),V(0,-1,z0),V(0,1,-z1)],clipIntersection:true};return{cut,
 paving:std(0xffffff,{...cut,...grid(['#a5857a','#ab8c7f','#998579','#a47f74'],'#7b6a62',10)}),
 campus:std(0xffffff,{...cut,...grid(['#aca296','#b1a79b','#a79d91','#b0a094'],'#8f877d',8)}),
 asphalt:std(0xffffff,{...grid(['#5b5b5a','#616160','#565655','#5e5e5c'],'#5a5a59',128),side:THREE.DoubleSide})}};

export const createLeaves=()=>{const m=std(0xffffff,{map:foliage(),alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.95});
 /* 葉片兩面都用樹冠的朝外法線，背面才不會發黑 */
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};return m};
