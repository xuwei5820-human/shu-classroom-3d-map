import * as THREE from 'three';
import {brick,grid,stain,skyEnv,foliage} from './textures.js';

/* 共用材質與外牆貼圖。一律 MeshStandardMaterial。 */
const cache=new Map();
/* 同色、沒有其他設定的材質共用一份 */
export const std=(c,o)=>{if(o)return new THREE.MeshStandardMaterial({color:c,roughness:.92,...o});if(!cache.has(c))cache.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.92}));return cache.get(c)};

export function createMaterials(){
 /* 立面：每格代表一個開間、一層樓，依官網照片的配色繪製 */
 const LOOK={
  terra:{bay:7,wall:'#b5654c',roof:'#a89c92',d(g,c){g.fillStyle=c.glass;g.fillRect(0,14,128,72);g.fillStyle=c.trim;for(const x of[0,42,84])g.fillRect(x,14,3,72);g.fillRect(0,46,128,2);g.fillStyle=c.dark;g.fillRect(0,0,9,128)},glass:'#5fb0ad',trim:'#d9efec',dark:'#77726f'},
  arch:{bay:5,wall:'#cf9468',roof:'#b98e6c',d(g,c){g.fillStyle=c.dark;g.beginPath();g.moveTo(22,92);g.lineTo(22,56);g.arc(64,56,42,Math.PI,0);g.lineTo(106,92);g.fill();g.fillStyle=c.glass;g.fillRect(40,50,48,42);g.fillStyle=c.trim;g.fillRect(0,96,128,6);g.fillRect(0,122,128,6)},glass:'#6d6a66',trim:'#e6b98f',dark:'#5b3d2c'},
  slot:{bay:9,wall:'#cf9a72',roof:'#b98e6c',d(g,c){g.fillStyle=c.dark;g.fillRect(8,26,112,50);g.fillStyle=c.glass;g.fillRect(14,36,46,38);g.fillRect(66,36,48,38);g.fillStyle=c.trim;g.fillRect(0,86,128,8)},glass:'#7f95a0',trim:'#e8c09c',dark:'#6b4a38'},
  white:{bay:9,wall:'#ecebe6',roof:'#cfcac0',d(g,c){g.fillStyle=c.glass;g.fillRect(8,20,50,62);g.fillStyle=c.trim;g.fillRect(24,20,2,62);g.fillRect(41,20,2,62);g.fillStyle=c.dark;g.fillRect(66,18,56,40);g.fillStyle=c.trim;g.fillRect(66,58,56,26)},glass:'#4aa3b5',trim:'#f8f8f5',dark:'#5a5d5e'},
  plain:{bay:6,wall:'#dcd9d2',roof:'#c6c1b7',d(g,c){g.fillStyle=c.glass;g.fillRect(24,28,80,56);g.fillStyle=c.trim;g.fillRect(63,28,3,56)},glass:'#94a7ae',trim:'#efece6',dark:'#888'},
  tile:{bay:8,wall:'#f0eeea',roof:'#d6d1c8',d(g,c){g.fillStyle=c.dark;g.fillRect(0,84,128,3);g.fillStyle=c.glass;g.fillRect(26,34,32,40);g.fillRect(70,34,32,40);g.fillStyle=c.trim;g.fillRect(41,34,2,40);g.fillRect(85,34,2,40)},glass:'#5fa79e',trim:'#fff',dark:'#c9c4bb'},
  fin:{bay:6,wall:'#f1eee8',roof:'#d9d4ca',d(g,c){g.fillStyle=c.dark;g.fillRect(34,0,34,128);g.fillStyle=c.glass;g.fillRect(38,10,26,46);g.fillRect(38,68,26,46);g.fillStyle=c.red;g.fillRect(100,0,14,128)},glass:'#66757f',trim:'#fff',dark:'#3c4247',red:'#b03a35'},
  glass:{bay:6,wall:'#8fc4b8',roof:'#c8cdca',d(g,c){g.fillStyle=c.glass;g.fillRect(0,20,128,88);g.fillStyle=c.trim;for(const x of[0,43,86])g.fillRect(x,0,3,128);g.fillRect(0,108,128,6);g.fillStyle=c.dark;g.fillRect(0,12,128,7)},glass:'#5cab9c',trim:'#e3efeb',dark:'#8d9896'},
  frame:{bay:6,wall:'#d8bd97',roof:'#b9a68b',d(g,c){g.fillStyle=c.dark;g.fillRect(20,18,88,76);g.fillStyle=c.glass;g.fillRect(28,26,72,60);g.fillStyle=c.dark;g.fillRect(0,116,128,12)},glass:'#7d97a3',trim:'#fff',dark:'#54504d'},
  metal:{bay:12,wall:'#dfe3e4',roof:'#96735c',d(g,c){g.fillStyle=c.red;g.fillRect(0,0,128,60);g.fillStyle=c.dark;g.fillRect(0,60,128,4);g.fillRect(56,84,20,44)},glass:'#7d97a3',trim:'#fff',dark:'#4d5560',red:'#96735c'},
  admin:{bay:9,wall:'#f3f2ee',roof:'#dad7cf',d(g,c){g.fillStyle=c.dark;g.fillRect(40,0,48,128);g.fillStyle=c.glass;g.fillRect(43,0,20,120);g.fillRect(66,0,19,120)},glass:'#5e9c86',trim:'#fff',dark:'#e0ddd4'},
  brick:{bay:5,wall:'#a8583f',roof:'#9c8a7c',d(g,c){g.fillStyle=c.trim;g.fillRect(0,100,128,8);g.fillStyle=c.dark;g.fillRect(26,24,76,66);g.fillStyle=c.glass;g.fillRect(32,30,64,54)},glass:'#7c8b8a',trim:'#cbb8a6',dark:'#5a3a2e'}
 };
 const tex=(L,night)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const p=night?{glass:'#ffc56b',trim:'#000',dark:'#000',red:'#000'}:L;g.fillStyle=night?'#000':L.wall;g.fillRect(0,0,128,128);L.d(g,p);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;return t};
 const wallMats=[];
 for(const L of Object.values(LOOK)){L.mw=std(0xffffff,{map:tex(L),emissiveMap:tex(L,1),emissive:0});L.mr=std(L.roof);wallMats.push(L.mw)}
 const HOT=new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.35}),
  HOTX=new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.6,depthTest:false,transparent:true,opacity:1}),
  HOTS=new THREE.MeshStandardMaterial({color:0xff7d9f,emissive:0xe8114f,emissiveIntensity:.2,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),
  GHOST=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false}),
  ROOM=new THREE.MeshStandardMaterial({color:0xe8114f,emissive:0xe8114f,emissiveIntensity:.6,transparent:true});
 return{LOOK,wallMats,HOT,HOTX,HOTS,GHOST,ROOM}}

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
  inner:M(0x75655a,.94,{side:THREE.DoubleSide}),
  floor:M(0xb9ac99,.92,{side:THREE.DoubleSide}),
  pave:M(0xffffff,.92,grid(['#c39c8f','#caa497','#bb9386','#cdab9d'],'#7f6961',10)),
  wood:M(0x8a6a4a,.9),
  dark:M(0x4a4138,.95),
  glass:M(0x4f5f66,.12,{envMap:env,envMapIntensity:1,emissive:0xffc56b,emissiveIntensity:0}),
  teal:M(0x3a7570,.12,{envMap:env,envMapIntensity:1.1,emissive:0x8fd8d0,emissiveIntensity:0}),
  frame:M(0xc9c8c2,.45,{metalness:.6,envMap:env}),
  metal:M(0x5f676a,.6,{metalness:.35,envMap:env}),
  roof:M(0x9a958c,.95),
  leaf:M(0x55663f,.95,{side:THREE.DoubleSide})}}

/* 地面貼圖 */
export const createGround=()=>({
 paving:std(0xffffff,grid(['#a98a7c','#b09183','#a28376','#ad8d80'],'#7e6a61',10)),
 campus:std(0xffffff,grid(['#aca296','#b1a79b','#a79d91','#b0a094'],'#8f877d',8)),
 asphalt:std(0xffffff,{...grid(['#5b5b5a','#616160','#565655','#5e5e5c'],'#5a5a59',128),side:THREE.DoubleSide})});

export const createLeaves=()=>{const m=std(0xffffff,{map:foliage(),alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.95});
 /* 葉片兩面都用樹冠的朝外法線，背面才不會發黑 */
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};return m};
