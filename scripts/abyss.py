"""blender -b -t 2 -P scripts/abyss.py -- /tmp/abyss 0 1 ..."""
import bpy as b, sys, random, os
from math import sin,cos,pi,exp
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
out=args[0]
os.makedirs(out,exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=24
sc.cycles.max_bounces=3
sc.cycles.use_denoising=False
sc.render.film_transparent=True
sc.render.resolution_x=sc.render.resolution_y=540
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=b.data.worlds.new('sky')
sc.world.color=(.13,.12,.17)
def aim(o,t):
 o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-16,3.8))
cam=sc.camera=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=5.8
aim(cam,(0,0,2))
for pos,color,w,r in [((4,-5,7),(1,.82,.59),540,2.4),((-4,-3,4),(.6,.68,1),155,2.6),((-2,2,6),(1,.62,.27),670,2)]:
 b.ops.object.light_add(type='AREA',location=pos)
 l=b.context.object;l.data.energy=w;l.data.color=color;l.data.size=r;aim(l,(0,0,2))
def mat(name,rgb,rough=.52,tex=0):
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;s=n.get('Principled BSDF');link=m.node_tree.links.new
 s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Roughness'].default_value=rough
 if tex:
  no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=tex;no.inputs['Detail'].default_value=4
  link(n.new('ShaderNodeTexCoord').outputs['Object'],no.inputs[0])
  ramp=n.new('ShaderNodeValToRGB')
  for e,v,g in zip(ramp.color_ramp.elements,[.31,.66],[.26,1.3]):e.position=v;e.color=(*(c*g for c in rgb),1)
  link(no.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],s.inputs[0])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.55;bump.inputs['Distance'].default_value=.044
  link(no.outputs[0],bump.inputs['Height']);link(bump.outputs[0],s.inputs['Normal'])
 return m
skin=mat('sponge',(.59,.33,.023),.62,13)
fold=mat('fold',(.53,.225,.032),.68,16)
socket=mat('sockets',(.16,.049,.015),.58,12)
dark=mat('mouth',(.025,.003,.004))
white=mat('linen',(.79,.71,.55),.71,30)
red=mat('silk',(.5,.015,.008))
brown=mat('corduroy',(.215,.073,.029),.67,28)
enamel=mat('teeth',(.84,.72,.44),.35,20)
eye=mat('eye',(.56,.42,.29),.22)
iris=mat('iris',(.042,.135,.119),.2,36)
black=mat('black',(.003,.002,.003),.19)
pink=mat('mesh',(.97,.155,.31))
def obj(m):
 o=b.context.object;o.parent=parent;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def ball(p,r,m):
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=p)
 o=obj(m);o.scale=r if isinstance(r,tuple) else (r,r,r);return o
def box(p,d,m,r=.04):
 b.ops.mesh.primitive_cube_add(size=1,location=p)
 o=obj(m)
 for v in o.data.vertices:
  for k in range(3):v.co[k]*=d[k]
 mod=o.modifiers.new('round','BEVEL');mod.width=r;mod.segments=5
 o.modifiers.new('normals','WEIGHTED_NORMAL')
 return o
def stroke(pts,r,m):
 cu=b.data.curves.new('line','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;cu.use_fill_caps=True
 sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for v,p in zip(sp.bezier_points,pts):v.co=p;v.handle_left_type=v.handle_right_type='AUTO'
 o=b.data.objects.new('curve',cu);sc.collection.objects.link(o);o.parent=parent;cu.materials.append(m)
def arc(x,z,y,w,h,r,m,start=0,end=2*pi):
 stroke([(x+w*cos(start+(end-start)*k/18),y,z+h*sin(start+(end-start)*k/18)) for k in range(19)],r,m)
def group():
 o=b.data.objects.new('pivot',None);sc.collection.objects.link(o);return o
def face():
 o=box((0,0,2.77),(2.05,1.11,2.09),skin,.19)
 b.context.view_layer.objects.active=o
 o.modifiers.remove(o.modifiers[-1])
 b.ops.object.modifier_apply(modifier='round')
 sub=o.modifiers.new('detail','SUBSURF');sub.subdivision_type='SIMPLE';sub.levels=5
 b.ops.object.modifier_apply(modifier='detail')
 holes=[(random.uniform(-1,1),random.uniform(-1,1),random.uniform(.045,.127)) for _ in range(38)]
 for v in o.data.vertices:
  x,y,z=v.co
  u=x if y<-.48 else 2*y
  dent=sum(r*.84*exp(-2*((u-a)**2+(z-d)**2)/r**2) for a,d,r in holes if abs(u-a)<r*2 and abs(z-d)<r*2)
  v.co.x*=1+.09*z+.025*sin(14*z+x)-dent*(abs(y)<.48)
  v.co.y*=1+.03*sin(x*14+z*4)-1.9*dent*(y<-.48)
  v.co.z+=.029*sin(x*10+z*5)+.011*cos(y*16+x*5)
 for s in [-1,1]:
  x=.428*s
  ball((x,-.554,2.995),(.399,.135,.407),socket)
  arc(x,3.015,-.727,.306,.274,.05,fold,0,3.14)
  for j in range(3):
   arc(x,3,-.67,.332+.047*j,.323+.04*j,.047-j*.007,fold if j!=1 else skin,3.2,6.21)
  ball((x,-.626,3.005),(.302,.23,.293),eye)
  ball((x+.056,-.839,3.013),(.134,.039,.14),red if monster else iris)
  ball((x+.061,-.869,3.012),(.073,.021,.086),black)
  ball((x+.101,-.89,3.07),.022,white)
  arc(x,3.015,-.727,.306,.274,.05,fold,0,3.14)
  for j in range(3):
   z=3.23+.085*j
   stroke([(s*.045,-.69,z-.035),(x,-.697,z+.125),(s*.853,-.592,z-.086)],.062-.012*j,skin if j!=1 else fold)
  stroke([(s*.165,-.692,2.62),(s*.62,-.646,2.52),(s*.805,-.56,2.07)],.042,fold)
 ball((0,-.787,2.765),(.139,.244,.335),fold).rotation_euler.x=-.38
 h=.41 if monster else .278
 ball((0,-.594,2.22),(.703,.113,h),dark)
 arc(0,2.22,-.627,.705,h+.018,.046,fold)
 for s in [-1,1]:
  for j in range(9):
   x=(j-4)*.141;z=2.22+s*((1-(x/.7)**2)**.5*h-.063)
   tooth=box((x,-.694,z),(.106,.091,random.uniform(.095,.223)* (1.45 if monster else 1)),enamel,.029)
   tooth.rotation_euler.y=random.uniform(-.16,.16)
 for j in range(2):arc(0,2.21,-.57,.6-j*.06,h+.112+j*.052,.024,fold,3.65,5.76)
 box((0,0,1.685),(1.834,1.035,.312),white,.09)
 box((0,0,1.38),(1.78,1.015,.405),brown,.104)
 box((0,0,1.49),(1.81,1.03,.095),black,.025)
 box((0,-.6,1.69),(.175,.147,.162),red).rotation_euler.y=.74
 box((0,-.586,1.443),(.148,.09,.36),red).rotation_euler.y=.12
def limbs(i):
 for s in [-1,1]:
  near=s==-1
  hip=(s*.51,0,1.27);knee=(s*.83,-.18,.69);foot=(s*.96,0,.105)
  if i==2 and not near:knee=(1.03,-.33,1.76);foot=(2.05,-.45,2.14)
  if i in (3,5,11):
   sign=s*(-1 if i==11 else 1)
   knee=(sign*.84,-.23,.7 if sign<0 else .96);foot=(-1.43,0,.78) if sign<0 else (1.14,0,.105)
  if i==9:knee=(s*.94,-.44,1.42);foot=(s*.67,-.29,.94)
  if i==10:knee=(s*1.14,-.38,1.12);foot=(s*1.08,-.12,.75)
  if i==7:knee=(s*.36,0,.65);foot=(s*.44,0,.16)
  stroke([hip,knee],.107,skin);ball(knee,.117,fold);stroke([knee,foot],.088,skin)
  x,y,z=foot
  ball((x+.08,y-.09,z),(.175,.215,.095),skin)
  for j in range(4):ball((x+.035+j*.069,y-.271,z-.02),(.046,.109,.054),fold)
  shoulder=(s*.86,-.06,1.85)
  ball(shoulder,(.24,.23,.22),white)
  elbow=(s*1.33,-.37,1.48);hand=(s*1.21,-.94,2.24)
  if i==1 and not near:elbow=(1.51,-.47,2.06);hand=(2.14,-.69,2.42)
  if i==4:elbow=(.12,-1.02,1.65) if near else (1.49,0,1.85);hand=(1.24,-1.52,2.05) if near else (2.03,-.32,2.36)
  if i==5 and not near:hand=(1.44,-.64,2.11)
  if i==6:hand=(s*1.66,-.52,3.14);elbow=(s*1.5,-.4,2.28)
  if i==7:hand=(s*1.06,0,.94);elbow=(s*1.21,0,1.41)
  if i==8:hand=(s*.37,-1.12,2.89);elbow=(s*.79,-.85,1.97)
  if i in (3,11) and near:hand=(-1.62,-.55,1.75)
  stroke([shoulder,elbow],.102,skin);ball(elbow,.11,fold);stroke([elbow,hand],.087,skin)
  ball(hand,(.17,.145,.164),skin)
  x,y,z=hand
  for j in range(4):
   a=x+(j-1.5)*.084
   if i in (4,6):stroke([(a,y,z),(a+.06,y-.09,z+.15),(a+.155,y-.21,z+.225-j*.019)],.042,skin)
   else:ball((a,y-.092,z+.04),(.055,.078,.115),fold)
  ball((x+.08,y-.142,z-.053),(.113,.066,.06),skin)
 if i==5:
  stroke([(1.28,-.64,1.72),(1.94,-.64,3.1)],.041,brown)
  arc(2.07,3.48,-.64,.417,.44,.037,pink)
  for k in range(-3,4):
   u=k*.11;v=(.417**2-u*u)**.5
   stroke([(2.07+u,-.64,3.48+v),(1.82+u,-.13,3.22),(2.07+u,-.64,3.48-v)],.011,white)
   stroke([(2.07-v,-.64,3.48+u),(1.82,-.13,3.22+u),(2.07+v,-.64,3.48+u)],.011,white)
for i in map(int,args[1:]):
 random.seed(23);monster=i==6
 parent=group()
 parent.rotation_euler.z=.53 if i!=7 else .08
 if i==7:
  parent.rotation_euler.y=pi/2;parent.location=(-2,0,1.23)
 face();limbs(i)
 sc.render.filepath=out+'/'+str(i)+'.png'
 b.ops.render.render(write_still=True)
 for ob in list(sc.objects):
  if ob.type not in ('LIGHT','CAMERA'):b.data.objects.remove(ob,do_unlink=True)
