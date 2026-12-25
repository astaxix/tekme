# Builds public/town.json from Overture Maps GeoJSON extracts (OpenStreetMap, ODbL).
import json,sys,math,collections
import shapely.geometry as G, shapely.ops as O, shapely.affinity as A
src,out=sys.argv[1:3]
W,S,E,N=7.9705,49.8512,7.9995,49.8674
KX=111320*math.cos(math.radians((S+N)/2));KY=111240
width=round((E-W)*KX);height=round((N-S)*KY)
frame=G.box(0,0,width,height)
proj=lambda x,y,z=None:((x-W)*KX,(N-y)*KY)
def load(t):
 for f in json.load(open(f'{src}/{t}.json'))['features']:
  g=O.transform(lambda x,y,z=None:proj(x,y),G.shape(f['geometry']))
  if not g.is_valid:g=g.buffer(0)
  if g.intersects(frame):yield f['properties'],g
name=lambda p:(p.get('names')or{}).get('primary')
def pts(c,close=False):
 c=list(c)
 if close:c=c[:-1]
 return [round(v*10) for p in c for v in p[:2]]
def polys(g):
 if g.geom_type=='Polygon':return [g]
 return [q for q in getattr(g,'geoms',[]) for q in polys(q)]
def lines(g):
 if g.geom_type=='LineString':return [g]
 return [q for q in getattr(g,'geoms',[]) for q in lines(q)]
wide=frame.buffer(60)
D=dict(w=width,h=height,origin=[W,N,KX,KY],source='© OpenStreetMap-Mitwirkende (ODbL), Overture Maps 2026-12-16')
roadw=dict(motorway=20,secondary=8,tertiary=7,residential=6,unclassified=6,living_street=5.5,pedestrian=6,service=4,track=3,path=1.8,footway=2,cycleway=2.5,steps=2,unknown=3)
roads=[];rails=[];names=[]
for p,g in load('segment'):
 for l in lines(g.intersection(wide)):
  l=l.simplify(.25)
  if p['subtype']=='rail':rails.append(pts(l.coords));continue
  n=name(p)
  if n and n not in names:names.append(n)
  # connector vertices are kept by simplify only when they bend, so re-add junctions below
  roads.append([p['class'],names.index(n) if n else -1,l])
# junctions: every segment endpoint or connector must be a vertex on all roads through it
con=[]
for p,g in load('segment'):
 if p['subtype']!='road':continue
 for c in p.get('connectors')or[]:
  q=g.interpolate(c['at'],normalized=True);con.append((round(q.x,1),round(q.y,1)))
con=[c for c,k in collections.Counter(con).items() if k>1]
from shapely.strtree import STRtree
tree=STRtree([G.Point(c) for c in con])
R=[]
kinds=list(roadw)
for c,n,l in roads:
 d={0:l.coords[0],l.length:l.coords[-1]}
 s=0;cs=list(l.coords)
 for a,b in zip(cs,cs[1:]):
  s+=math.dist(a,b);d[s]=b
 for i in tree.query(l.buffer(.6)):
  q=G.Point(con[i])
  if q.distance(l)<.6:
   at=l.project(q)
   for k in [k for k in d if abs(k-at)<.6]:del d[k]
   d[at]=con[i]
 v=[d[k] for k in sorted(d)]
 if len(v)>1:R.append([kinds.index(c),n]+pts(v))
D['kinds']=[[k,roadw[k]] for k in kinds];D['names']=names;D['roads']=R;D['rails']=rails
water=[];ponds=[]
for p,g in load('water'):
 g=g.intersection(wide)
 if p['class'] in('wastewater',):continue
 for l in lines(g):water.append([3.6 if name(p)=='Wiesbach' else 1.6]+pts(l.simplify(.4).coords))
 for q in polys(g):ponds.append([1 if p['class']=='swimming_pool' else 0]+pts(q.simplify(.3).exterior.coords,1))
D['water']=water;D['ponds']=ponds
code=dict(vineyard='v',farmland='f',meadow='m',pitch='p',garden='g',grass='m',farmyard='y',residential='r',allotments='g',commercial='c',industrial='c',playground='s',cemetery='k',school='e',kindergarten='e',water_park='w',plaza='q',construction='y',greenfield='m',recreation_ground='m',grassland='m',scrub='b',wood='t',forest='t',shrubbery='b',orchard='o',plant_nursery='g',greenhouse_horticulture='g',railway='a',track='p',parking='l')
areas=[];trees=[]
order='rfmygvocaetbkwplqs'
for t in ['land_use','land','infrastructure']:
 for p,g in load(t):
  c=p.get('class')
  if t=='infrastructure' and c!='parking':continue
  if c=='tree':trees.append(pts([(g.x,g.y)]));continue
  if c=='tree_row':
   for l in lines(g):
    for i in range(int(l.length//9)+1):q=l.interpolate(i*9);trees.append(pts([(q.x,q.y)]))
   continue
  k='u' if name(p)=='Solarpark Sprendlingen' else code.get(c)
  if not k:continue
  for q in polys(g.intersection(wide)):
   if q.area<25:continue
   # drop rings into one outline; holes matter little on this map
   areas.append((order.find(k)if k!='u' else 6,-q.area,[k]+pts(q.simplify(.5).exterior.coords,1)))
areas.sort(key=lambda a:a[:2]);D['areas']=[a[2] for a in areas]
D['trees']=[t for t in trees if 0<=t[0]<=width*10 and 0<=t[1]<=height*10]
style=dict(garage='g',garages='g',shed='g',hut='g',shelter='g',roof='g',barn='b',warehouse='i',industrial='i',supermarket='i',commercial='i',greenhouse='w',retail='i',office='i',church='k',school='s',farm_auxiliary='b',fire_station='i',civic='i')
B=[]
for p,g in load('building'):
 for q in polys(g):
  q=q.simplify(.35)
  if q.area<9 or not frame.contains(q.centroid):continue
  s=style.get(p.get('class'),'h')
  if s=='h' and q.area<38:s='g'
  if s=='h' and q.area>650:s='i'
  h=p.get('height')or(p.get('num_floors')or 0)*3
  B.append((q.bounds[3],[s,round(h)]+pts(q.exterior.coords,1)))
B.sort(key=lambda b:b[0]);D['buildings']=[b[1] for b in B]
json.dump(D,open(out,'w'),separators=(',',':'),ensure_ascii=False)
print(width,height,{k:len(v) for k,v in D.items() if isinstance(v,list)},collections.Counter(b[1][0] for b in B),len(json.dumps(D)))
