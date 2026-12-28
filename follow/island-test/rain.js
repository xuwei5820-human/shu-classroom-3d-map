/* 下雨時在地圖上面畫雨絲。自己一層畫布，3D 不用跟著重畫；沒下雨時整層拿掉。
   天空變灰由 js/scene/index.js 和 dashboard.css 看 <html data-rain> 決定 */
const root=()=>document.documentElement,is=q=>matchMedia(q).matches;
/* 雨勢 0～3 的疏密。每秒最多畫約 30 次，省電 */
const MUCH=[0,.45,.9,1.7],STEP=30,LEAN=.16;
let level=0,cv=null,pen,W=0,H=0,drops=[],raf=0,last=0,ready=false;

/* 不同遠近的雨分三組，近的又長又亮又快 */
const FAR=[.5,.75,1],drop=()=>({x:Math.random()*(W+H*LEAN),y:Math.random()*H,z:FAR[Math.floor(Math.random()*3)]});
const size=()=>{if(!cv)return;const d=Math.min(devicePixelRatio,1.5);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;pen.setTransform(d,0,0,d,0,0);pen.lineCap='round';
 drops=Array.from({length:Math.round(MUCH[level]*(60+W*H/9000))},drop)};

const fall=t=>{raf=requestAnimationFrame(fall);if(t-last<STEP)return;const dt=Math.min(.05,(t-last)/1000),dark=is('(prefers-color-scheme:dark)');last=t;
 pen.clearRect(0,0,W,H);
 for(const z of FAR){const long=18+26*z;pen.beginPath();pen.lineWidth=z*1.25;pen.strokeStyle=dark?`rgba(200,220,255,${.16+.2*z})`:`rgba(255,255,255,${.22+.32*z})`;
  for(const p of drops){if(p.z!==z)continue;pen.moveTo(p.x,p.y);pen.lineTo(p.x-long*LEAN,p.y+long);
   const go=(700+900*z)*dt;p.y+=go;p.x-=go*LEAN;if(p.y>H){p.y=-50;p.x=Math.random()*(W+H*LEAN)}}
  pen.stroke()}};

/* 裝置設定「減少動態效果」時不畫雨，只有天空變灰 */
const update=()=>{cancelAnimationFrame(raf);raf=0;
 if(!level||is('(prefers-reduced-motion:reduce)')){cv?.remove();cv=null;drops=[];return}
 if(!cv){cv=document.createElement('canvas');cv.id='rain';cv.setAttribute('aria-hidden','true');pen=cv.getContext('2d');document.getElementById('stage').after(cv)}
 size();raf=requestAnimationFrame(fall)};

export function setRain(n){if(n===level)return;level=n;
 if(!ready){ready=true;addEventListener('resize',size);matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',update)}
 if(n)root().dataset.rain=n;else delete root().dataset.rain;update()}
