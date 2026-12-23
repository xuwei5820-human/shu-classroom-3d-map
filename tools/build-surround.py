"""產生 data/surround.json：校園外 700 公尺內的房屋、道路、河、綠地、圍牆和山坡。

用法：python tools/build-surround.py <area.json> <dem 資料夾>
  area.json  Overpass 匯出（out geom），要含 building、highway、natural、waterway、landuse、leisure、barrier
  dem 資料夾 AWS Terrain Tiles（terrarium，zoom 14）的 14-x-y.png
需要 shapely、numpy、pillow。座標和 campus.json 相同：公尺，x 向東、z 向南。"""
import json,sys,glob,re,collections
from pathlib import Path
import numpy as np
from PIL import Image
from shapely.geometry import Polygon,LineString,Point
from shapely.geometry.polygon import orient
from shapely.ops import unary_union,linemerge,polygonize
from shapely.strtree import STRtree

SRC,DEM=sys.argv[1:3];ROOT=Path(__file__).resolve().parent.parent;RANGE=700
# 經緯度換成公尺。用 town.json 裡 82 棟、564 個頂點擬合，均方根誤差 4 公分
FIT=np.array([[1.0082869087609985,-.000696905681506212,4.793726141382567],[-.0006408692164949102,-1.108641660422257,9.739875966826114]])
LON,LAT=121.54705,24.98956
tr=lambda g:(FIT@np.array([[(p['lon']-LON)*1e5,(p['lat']-LAT)*1e5,1] for p in g]).T).T
read=lambda f:json.loads((ROOT/f).read_text(encoding='utf8'))
site=read('data/campus.json')['site'];campus=read('data/campus.json')['buildings'];town=read('data/town.json');shewo=read('data/buildings/shewo.json')
E=json.loads(Path(SRC).read_text(encoding='utf8'))['elements'];tag=lambda e,k:e.get('tags',{}).get(k)
poly=lambda p:Polygon(p).buffer(0)
land=unary_union([poly(p) for p in site['land']]);zone=land.buffer(RANGE)
parts=lambda g:[] if g.is_empty else [q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon']
lines=lambda g:[] if g.is_empty else [q for q in getattr(g,'geoms',[g]) if q.geom_type=='LineString']

def area(e):
    """封閉的 way 或 multipolygon relation 轉成多邊形"""
    if e['type']=='way':
        g=e.get('geometry',[]);return poly(tr(g)) if len(g)>3 and g[0]==g[-1] else Polygon()
    ring=lambda r:list(polygonize(unary_union([LineString(tr(m['geometry'])) for m in e['members'] if m.get('role') in r and len(m.get('geometry',[]))>1] or [LineString()])))
    return unary_union(ring(('outer','')) or [Polygon()]).difference(unary_union(ring(('inner',)) or [Polygon()]))

# ── 房屋 ──
taken=[poly(b['p']) for b in town['buildings']]+[poly(b['footprint']) for b in campus]
o=shewo['origin'];taken+=[poly([[x+o['x'],z+o['z']] for x,z in w['footprint']]) for w in shewo['wings']]
taken=unary_union(taken+[land]+[poly(p) for p in site['construction']])
num=lambda v:float(m.group()) if v and (m:=re.search(r'[\d.]+',v)) else None
raw=[]
for e in E:
    if not tag(e,'building') or tag(e,'building')=='roof':continue
    p=area(e)
    if p.is_empty or not p.centroid.within(zone) or p.area<12 or p.intersection(taken).area>.2*p.area:continue
    f=num(tag(e,'building:levels'));h=num(tag(e,'height'))
    if not f and h:f=max(1,round(h/3.2))
    for q in parts(p):
        q=q.simplify(.35)
        if q.area>=12:raw.append({'q':q,'f':int(f) if f else 0,'k':tag(e,'building'),'known':bool(f)})
raw.sort(key=lambda b:-b['q'].area);kept=[];tree=[]
for b in raw:  # 重疊的輪廓只留大的
    if any(b['q'].intersects(t) and b['q'].intersection(t).area>.5*b['q'].area for t in tree):continue
    tree.append(b['q']);kept.append(b)
raw=kept;known=[b for b in raw if b['known'] and b['f']<=7];kc=np.array([b['q'].centroid.coords[0] for b in known]);ka=np.array([b['q'].area for b in known]);kf=np.array([b['f'] for b in known])
LOW={'shed':1,'hut':1,'garage':1,'garages':1,'house':3,'temple':1,'industrial':2,'service':1,'kiosk':1,'greenhouse':1,'shrine':1,'warehouse':2}
for b in raw:  # 沒寫樓層的，取附近大小相近房屋的中位數
    if b['known']:continue
    if b['k'] in LOW:b['f']=LOW[b['k']];continue
    if b['q'].area<30:b['f']=1;continue
    c=b['q'].centroid;d=np.hypot(*(kc-[c.x,c.y]).T)+60*abs(np.log(ka/b['q'].area));b['f']=int(np.median(kf[np.argsort(d)[:7]]))

# ── 地形：高程圖磚平滑後，低於 T0 的當平地 ──
tile={tuple(map(int,Path(f).stem.split('-')[1:])):np.asarray(Image.open(f).convert('RGB')).astype(float) for f in glob.glob(DEM+'/14-*.png')}
xs,ys=[sorted({k[i] for k in tile}) for i in(0,1)];g=np.vstack([np.hstack([tile[x,y] for x in xs]) for y in ys]);H=g[...,0]*256+g[...,1]+g[...,2]/256-32768
def blur(a,s):
    k=np.exp(-np.arange(-3*s,3*s+1)**2/(2*s*s));k/=k.sum()
    for ax in(0,1):a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,3*s,mode='edge'),k,'valid'),ax,a)
    return a
H=blur(H,2);inv=np.linalg.inv(FIT[:,:2]);T0=33
def dem(x,z):
    dlon,dlat=inv@(np.array([x,z])-FIT[:,2]);lo,la=LON+dlon/1e5,np.radians(LAT+dlat/1e5)
    u=((lo+180)/360*2**14-xs[0])*256-.5;v=((1-np.log(np.tan(la)+1/np.cos(la))/np.pi)/2*2**14-ys[0])*256-.5
    i,j=int(np.clip(v,0,H.shape[0]-2)),int(np.clip(u,0,H.shape[1]-2));a,b=v-i,u-j
    return (H[i,j]*(1-a)+H[i+1,j]*a)*(1-b)+(H[i,j+1]*(1-a)+H[i+1,j+1]*a)*b
STEP=20;bx=[round(v/STEP)*STEP for v in zone.buffer(60).bounds];nx,nz=(bx[2]-bx[0])//STEP+1,(bx[3]-bx[1])//STEP+1
grid=[max(0,round(dem(bx[0]+i*STEP,bx[1]+j*STEP)-T0)) for j in range(nz) for i in range(nx)]
left=set(i for i,v in enumerate(grid) if v)  # 孤立的小鼓包多半是高程資料把樓房算進去，拿掉
while left:
    q=[left.pop()];blob=[]
    while q:
        i=q.pop();blob.append(i)
        for d in(-1,1,-nx,nx):
            if i+d in left:left.discard(i+d);q.append(i+d)
    if len(blob)<60:
        for i in blob:grid[i]=0
hill=lambda x,z:grid[min(nz-1,max(0,round((z-bx[1])/STEP)))*nx+min(nx-1,max(0,round((x-bx[0])/STEP)))]

# ── 水、綠地 ──
old=poly(site['river']);water=unary_union([area(e) for e in E if tag(e,'natural')=='water' and tag(e,'water') not in('basin',)]).intersection(zone)
river=[q for q in parts(water.difference(old.buffer(-.3)).simplify(.8)) if q.area>60]
WB=unary_union([water,old])
own=unary_union([land.buffer(1),WB]+[poly(b['footprint']) for b in campus]);green=lambda t:unary_union([a for e in E if t(e) and not (a:=area(e)).is_empty] or [Polygon()]).intersection(zone).difference(own)
park=green(lambda e:tag(e,'leisure') in('park','garden','playground') or tag(e,'landuse') in('grass','village_green','orchard','farmland','greenfield') or tag(e,'natural') in('grassland','scrub','wetland'))
pitch=green(lambda e:tag(e,'leisure') in('pitch','track'));bare=green(lambda e:tag(e,'landuse') in('construction','brownfield'))
wood=green(lambda e:tag(e,'natural')=='wood' or tag(e,'landuse')=='forest')

# ── 道路 ──
WIDTH={'primary':14,'secondary':12,'tertiary':9,'unclassified':7,'residential':6,'service':4,'pedestrian':5,'track':3,'cycleway':3}
done=unary_union([LineString(r['points']).buffer(r['width']/2-1) for r in site['roads']]+[land]);roads=[]
for e in E:
    k=tag(e,'highway')
    if e['type']!='way' or k not in WIDTH or tag(e,'tunnel') or tag(e,'area')=='yes':continue
    br=bool(tag(e,'bridge'));l=LineString(tr(e['geometry']));n=num(tag(e,'lanes'));w=WIDTH[k]
    if n and k in('primary','secondary','tertiary'):w=max(6,min(20,n*3.3+1))
    for q in lines(l.intersection(zone) if br else l.intersection(zone).difference(done)):
        if q.length>5:roads.append((k,w,br,q.simplify(.3)))
merged=[]
for key in {r[:3] for r in roads}:
    m=linemerge([r[3] for r in roads if r[:3]==key]) if sum(r[:3]==key for r in roads)>1 else next(r[3] for r in roads if r[:3]==key)
    merged+=[(*key,q) for q in lines(m)]
roads=sorted(merged,key=lambda r:(r[0],r[3].bounds))

# ── 圍牆和欄杆（校園自己的在 campus.json，不重複） ──
skip=land.buffer(3).union(unary_union([LineString(w).buffer(4) for w in site['wall']+town['walls']]));bars=[]
for e in E:
    k=tag(e,'barrier')
    if e['type']!='way' or k not in('wall','fence','retaining_wall','hedge'):continue
    for q in lines(LineString(tr(e['geometry'])).intersection(zone).difference(skip)):
        if q.length>2:bars.append(({'wall':0,'retaining_wall':0,'fence':1,'hedge':2}[k],q.simplify(.3)))

# ── 樹：公園、綠地和河岸 ──
rng=np.random.default_rng(5);solid=STRtree(tree+parts(taken));road=unary_union([r[3].buffer(r[1]/2+1.5) for r in roads]);trees=[]
for a,every in((park.difference(pitch),260),(wood,420)):
    for q in parts(a):
        for _ in range(min(26,int(q.area/every))):
            x0,z0,x1,z1=q.bounds
            for _ in range(12):
                p=Point(rng.uniform(x0,x1),rng.uniform(z0,z1))
                if q.contains(p) and hill(p.x,p.y)<2 and not road.contains(p) and not len(solid.query(p.buffer(2),'intersects')):trees.append(p);break
tube=LineString(site['tunnel']).buffer(8);trees=[p for p in trees if not tube.contains(p)]  # 山洞上方的綠地不種樹，不然會長進洞裡

r1=lambda v:int(v) if v==int(v) else v
flat=lambda c:[r1(round(float(v),1)) for p in c for v in p]
ring=lambda q:flat(orient(q).exterior.coords[:-1]);shape=lambda q:[ring(q)]+[flat(i.coords[:-1]) for i in q.interiors if Polygon(i).area>20]
out={'schemaVersion':1,'note':'校園外 700 公尺內。輪廓、道路、河、綠地和圍牆取自 OpenStreetMap；山坡取自 AWS Terrain Tiles。e=1 是樓層推估（取附近大小相近房屋的中位數）。由 tools/build-surround.py 產生，不要手改','range':RANGE,
 'terrain':{'x':bx[0],'z':bx[1],'step':STEP,'nx':nx,'nz':nz,'h':grid},
 'buildings':[{'p':ring(b['q']),'f':b['f'],'k':b['k'],**({} if b['known'] else {'e':1})} for b in raw],
 'roads':[{'k':k,'w':r1(round(w,1)),'p':flat(q.coords),**({'b':1} if br else {})} for k,w,br,q in roads],
 'river':[shape(q) for q in river],'park':[shape(q) for q in parts(park.difference(pitch).simplify(.6)) if q.area>40],'pitch':[shape(q) for q in parts(pitch.simplify(.4)) if q.area>40],'bare':[shape(q) for q in parts(bare.difference(park).simplify(.6)) if q.area>80],
 'barriers':[{'t':t,'p':flat(q.coords)} for t,q in bars],'trees':[[round(p.x),round(p.y)] for p in trees]}
f=ROOT/'data/surround.json';f.write_text('{\n'+',\n'.join(json.dumps(k)+':'+(('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in v)+'\n]') if isinstance(v,list) and v else json.dumps(v,ensure_ascii=False,separators=(',',':'))) for k,v in out.items())+'\n}\n',encoding='utf8')
print('KB',f.stat().st_size//1024,'房屋',len(raw),'推估樓層',sum(not b['known'] for b in raw),collections.Counter(b['f'] for b in raw).most_common(12))
print('道路',len(roads),'橋',sum(r[2] for r in roads),'公里',round(sum(r[3].length for r in roads)/1000,1),'河',[round(q.area) for q in river],'綠地',len(out['park']),'球場',len(out['pitch']),'圍牆',len(bars),'樹',len(trees),'格點',nx,nz,'最高',max(grid),'山坡格',sum(v>0 for v in grid))
