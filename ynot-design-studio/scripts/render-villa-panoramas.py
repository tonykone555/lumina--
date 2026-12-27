import bpy, math, random, json, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
random.seed(41)
OUT=os.environ.get('YNOT_RENDER_OUTPUT',os.path.dirname(os.path.abspath(__file__)));os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,rough=.7,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
stone=mat('Warm limestone',(.68,.57,.43)); wall=mat('Lime plaster',(.86,.80,.69)); wood=mat('Oak',(.42,.26,.12)); dark=mat('Bronze frames',(.12,.10,.08),.45,.5); roofmat=mat('Travertine roof',(.65,.61,.52)); concrete=mat('Concrete',(.40,.37,.31)); cream=mat('Natural linen',(.78,.71,.58)); white=mat('Ivory linen',(.89,.84,.72)); olive=mat('Olive upholstery',(.25,.30,.21)); water=mat('Pool water',(.035,.28,.31),.2,.15); grass=mat('Dry coastal grass',(.15,.20,.10)); earth=mat('Coastal terrain',(.28,.29,.19)); pale=mat('Light travertine floor',(.83,.73,.60)); ceramic=mat('Ceramic',(.86,.85,.77)); glass=mat('Tinted glazing',(.18,.31,.32),.15,.42); foliage=[mat('Olive leaf '+str(i),c) for i,c in enumerate([(.11,.18,.07),(.19,.28,.12),(.25,.32,.13),(.33,.37,.19)])]
def texture(m,scale=10,strength=.18):
 n=m.node_tree.nodes; l=m.node_tree.links;p=n.get('Principled BSDF'); no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;no.inputs['Detail'].default_value=3
 b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=.06;l.new(no.outputs['Fac'],b.inputs['Height']);l.new(b.outputs['Normal'],p.inputs['Normal'])
for m in [stone,wall,wood,pale,earth,grass,concrete]: texture(m,10 if m!=earth else 3,.23)
groups={}; active='site'
def assign(o,m):
 o.data.materials.append(m);groups.setdefault(active,[]).append(o);return o
def cube(n,x,y,z,w,d,h,m,bevel=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=n;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  mod=o.modifiers.new('Soft edges','BEVEL');mod.width=bevel;mod.segments=2
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return assign(o,m)
def sphere(n,x,y,z,sx,sy,sz,m):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(x,y,z));o=bpy.context.object;o.name=n;o.scale=(sx,sy,sz);return assign(o,m)
def cylinder(n,x,y,z,r,h,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=h,location=(x,y,z));return assign(bpy.context.object,m)
def box(n,x,y,z,w,d,h,m):return cube(n,x,y,z+h/2,w,d,h,m)
# terrain, terraces, pool
cube('Terrain',0,0,-.55,42,38,.85,earth,.2)
cube('Limestone terrace',0,-2,-.08,19.5,17,.4,stone,.12)
cube('Terrace slab',0,-2,.12,18.9,16.4,.15,pale)
# pool, coping and water
cube('Pool vessel',1.8,-7.3,.19,11,3.8,.33,dark,.08)
cube('Turquoise water',1.8,-7.3,.38,10.55,3.35,.04,water,.05)
for x in [-3.65,7.25]:cube('Coping',x,-7.3,.42,.3,3.8,.16,wall)
for y in [-9.1,-5.5]:cube('Coping',1.8,y,.42,11,.3,.16,wall)
for i in range(8):cube('Pool step',-3.1+i*.12,-7.3,.42,.085,3.0,.07,stone,.01)
for x in [-6,-7.6]:
 box('Lounger frame',x,-6.8,.25,1.05,2.4,.21,wood);box('Lounger cushion',x,-6.8,.46,.91,2.2,.19,white)
cylinder('Outdoor side table',-6.8,-5.75,.6,.35,.55,stone)
# gardens, trees, paths
for i in range(34):
 x=random.uniform(-15,15);y=random.uniform(-13,15)
 if -10<x<10 and -10<y<8:continue
 r=random.uniform(.8,1.8);h=random.uniform(2.2,4.0)
 cylinder('Trunk',x,y,h*.34,.13,h*.68,wood)
 for j in range(5):sphere('Olive crown',x+random.uniform(-.7,.7),y+random.uniform(-.7,.7),h+random.uniform(-.3,.5),r*.75,r*.75,r*.58,random.choice(foliage))
for i in range(95):
 x=random.uniform(-13,13);y=random.uniform(-12,10)
 if -9.7<x<9.7 and -9.8<y<7:continue
 s=random.uniform(.18,.7);sphere('Coastal planting',x,y,s*.35,s,s*.8,s*.72,random.choice(foliage))
# room data, exact floorplan boundaries metres
floors={
 'ground':[('living','Living room',-7,-3.2,0,1.2,'Open lounge with full-height glazing facing the pool.'),('dining','Dining room',0,-3.2,4.3,1.2,'Dining terrace and six-seat sculptural table.'),('kitchen','Kitchen',4.3,-3.2,7,5.2,'Oak cabinetry, limestone counters and island.'),('entry','Entrance',-7,1.2,-4,5.2,'A sheltered entrance and stair to the upper level.'),('guest','Guest bedroom',-4,1.2,1.4,5.2,'Private guest suite with warm linen and timber.'),('bath','Bathroom',1.4,1.2,4.3,5.2,'Stone bathroom with freestanding bath.')],
 'upper':[('primary','Primary suite',-7,-3.2,-.5,1.2,'A generous bedroom overlooking the Mediterranean terrace.'),('lounge','Private lounge',-.5,-3.2,4.3,1.2,'Relaxed sitting room opening onto the balcony.'),('terrace','Upper terrace',4.3,-3.2,7,5.2,'An open-air lounge with views across the landscape.'),('landing','Landing',-7,1.2,-4,5.2,'Central stair and gallery.'),('bedroom','Bedroom',-4,1.2,1.4,5.2,'Quiet double bedroom with natural oak detailing.'),('en-suite','En suite',1.4,1.2,4.3,5.2,'A private bathing space with stone finishes.')]
}
def wallseg(x1,y1,x2,y2,z,h,m=wall):
 dx=x2-x1;dy=y2-y1; length=math.hypot(dx,dy);o=box('Wall', (x1+x2)/2,(y1+y2)/2,z,length+.12,.17,h,m);o.rotation_euler.z=math.atan2(dy,dx)
def sofa(x,y,z,w=2.8,d=1.0,m=cream):
 box('Sofa base',x,y,z,w,d,.38,m);box('Backrest',x,y+d*.37,z+.38,w,.23,.55,m)
 for xx in [x-w*.44,x+w*.44]:box('Arm',xx,y,z+.38,.22,d,.32,m)
 for i in range(3):box('Seat cushion',x+(i-1)*w*.27,y-.08,z+.39,w*.26,.70,.18,white)
def bed(x,y,z,w=1.9):
 box('Bed base',x,y,z,w,2.35,.4,wood);box('Mattress',x,y,z+.4,w,2.25,.25,white);box('Duvet',x,y-.35,z+.66,w,1.45,.12,cream);box('Headboard',x,y+1.16,z,w+.15,.18,1.15,wood)
 for j in [-.48,.48]:box('Pillow',x+j,y+.69,z+.67,.72,.48,.18,white)
 for j in [-1,1]:box('Bedside',x+j*(w/2+.38),y+.72,z,.57,.6,.57,wood)
def table(x,y,z,w,d):
 box('Rug',x,y,z,w+1,d+1,.035,cream,.02) if False else None
 box('Table',x,y,z+.68,w,d,.12,wood);box('Pedestal',x,y,z,.32,.6,.68,wood)
 for xx in [-.65,.65]:
  for side in [-1,1]:
   box('Chair',x+xx,y+side*(d/2+.40),z,.55,.55,.5,olive);box('Chair back',x+xx,y+side*(d/2+.63),z+.5,.55,.12,.43,olive)
def build_level(name,z):
 global active
 active=name
 box('Floor slab',0,1,z-.18,14.4,8.8,.18,stone)
 for i,(id,label,x,y,X,Y,desc) in enumerate(floors[name]):
  w=X-x;d=Y-y;cx=(x+X)/2;cy=(y+Y)/2
  box('Floor '+label,cx,cy,z,w-.025,d-.025,.045,wood if 'bedroom' in id or id in ['guest','primary'] else pale)
  # faint joints in stone
  if id not in ['guest','primary','bedroom']:
   for j in range(1,int(w/.9)+1):box('Floor joint',x+j*.9,cy,z+.047,.014,d-.04,.006,stone)
  # back and side cutaway low walls with openings facing foreground
  wallseg(x,Y,X,Y,z,.99)
  wallseg(x,y+.13,x,Y,z,.91)
  if X>=6.9:wallseg(X,y,X,Y,z,.88)
  if id in ['living','lounge','terrace']:
   sofa(cx,cy+.65,z+.05,min(3.0,w-.5),.95)
   cylinder('Coffee table',cx,cy-.60,z+.35,.63,.58,stone)
   box('Rug',cx,cy-.15,z+.048,min(w-.18,3.5),min(d-.2,2.5),.018,cream)
  elif id=='dining':table(cx,cy,z+.05,min(2.3,w-1),1.0)
  elif id=='kitchen':
   for j in range(5):box('Oak cabinet',X-.33,y+.7+j*1.35,z+.05,.65,1.28,.88,wood)
   box('Limestone worktop',X-.33,cy,z+.93,.72,d-.25,.12,stone)
   box('Kitchen island',cx-.25,cy,z+.05,.85,2.05,.86,wood);box('Island top',cx-.25,cy,z+.91,.95,2.18,.12,wall)
  elif id in ['guest','primary','bedroom']:bed(cx,cy,z+.05,min(2.0,w-1.6))
  elif id in ['bath','en-suite']:
   box('Bath',cx,cy+.55,z+.05,1.1,1.8,.5,ceramic);box('Vanity',cx,cy-1.15,z+.05,1.65,.55,.8,wood);box('Basin',cx,cy-1.15,z+.86,.57,.4,.15,ceramic)
  else:
   for j in range(8):box('Stair tread',x+.6+j*.29,cy,z+.03,.3,1.05,.12+j*.11,wood)
 # front glazing mullions and threshold, low section cutaway
 for xx in [-7,-4,-1,2,4.3,7]:
  box('Bronze mullion',xx,-3.2,z,.085,.10,.85,dark)
 box('Glazing sill',0,-3.2,z,14,.12,.09,dark)
 if name=='upper':
  box('Balcony',0,-4.05,z-.08,14.4,1.5,.18,pale)
build_level('ground',.24);build_level('upper',3.24)
active='shell'
# full exterior with clear facade composition (opaque glazing stylized)
for z in [.24,3.24]:
 for x in [-7.05,7.05]:box('End facade',x,1,z,.21,8.6,2.94,wall)
 box('Back facade',0,5.28,z,14.3,.25,2.94,wall)
 for x,w in [(-5.4,2.7),(-1.85,3.6),(2.15,3.7),(5.65,2.45)]:
  box('Glazed facade',x,-3.2,z+.16,w,.10,2.6,glass)
  for off in [-w*.5,0,w*.5]:box('Mullion',x+off,-3.29,z+.1,.085,.12,2.78,dark)
 box('Horizontal fascia',0,-3.24,z+2.80,14.4,.29,.24,wall)
box('Roof slab',0,1,6.12,15.2,9.3,.27,wall)
box('Terrace roof',0,1,6.38,14.55,8.65,.07,roofmat)
for x in [-7.25,7.25]:box('Parapet',x,1,6.38,.22,8.65,.43,wall)
for y in [-3.33,5.33]:box('Parapet',0,y,6.38,14.6,.22,.43,wall)
# overhead pergola strips
for x in range(-6,7):box('Roof louver',x,-4.05,6.32,.16,1.5,.18,wood)
# scene
scene=bpy.context.scene
bpy.ops.object.camera_add(location=(17,-25,27));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-.6,1.9))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=29;scene.camera=cam
bpy.ops.object.light_add(type='SUN',location=(0,0,15));sun=bpy.context.object;sun.rotation_euler=(math.radians(25),math.radians(-28),math.radians(-28));sun.data.energy=2.5;sun.data.angle=math.radians(10)
scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.57,.66,.79,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.cycles.max_bounces=4
scene.render.resolution_x=1200;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.view_settings.view_transform='AgX'

# Eye-level, true full-sphere renders, from the same model and room dimensions.
scene.render.resolution_x=1440;scene.render.resolution_y=720;scene.cycles.samples=12
scene.cycles.max_bounces=4
cam.data.type='PANO';cam.data.panorama_type='EQUIRECTANGULAR'
cam.data.cycles if hasattr(cam.data,'cycles') else None
# Soft natural daylight and warm architectural fill (inside, without an external asset).
active='interior-shell'
ceiling=mat('Warm ceiling',(.78,.74,.66))
for level,z in [('ground',.24),('upper',3.24)]:
 active='shell-'+level
 # full-height portion over the cutaway walls, with front glazing open to the garden
 for id,label,x,y,X,Y,desc in floors[level]:
  wallseg(x,Y,X,Y,z+.99,1.98)
  wallseg(x,y+.13,x,Y,z+.91,2.06)
  if X>=6.9:wallseg(X,y,X,Y,z+.88,2.09)
  # upper front facade header and outer bronze frames, uninterrupted views in front rooms
  if y<0:
   for xx in [x,X]:
    box('Tall bronze frame',xx,y,z+.85,.08,.10,2.06,dark)
   box('Window header',(x+X)/2,y,z+2.85,X-x,.14,.12,dark)
  # room ceiling and light fixture
  if id!='terrace':
   box('Ceiling', (x+X)/2,(y+Y)/2,z+2.98,X-x,Y-y,.15,ceiling)
   for xx,yy in [((x+X)/2,(y+Y)/2),((x+X)/2,y+.65)]:
    cylinder('Recessed light',xx,yy,z+2.96,.085,.027,ceramic)
   bpy.ops.object.light_add(type='AREA',location=((x+X)/2,(y+Y)/2,z+2.78))
   l=bpy.context.object;l.name=level+' '+id+' soft fill'; l.data.energy=180 if X-x>4 else 120;l.data.color=(1,.87,.70);l.data.shape='DISK';l.data.size=min(2.6,X-x-.45,Y-y-.45);l.rotation_euler=(0,0,0);groups.setdefault(active,[]).append(l)
# Explicit viewpoints inside the room envelope, not in furniture.
views={
 'ground':{'living':(-5.8,-2.35,1,1),'dining':(.65,-2.35,1,1),'kitchen':(4.65,-2.35,0,1),'entry':(-6.60,1.7,0,1),'guest':(-3.55,1.7,1,1),'bath':(1.75,1.7,1,1)},
 'upper':{'primary':(-6.5,-2.35,1,1),'lounge':(.0,-2.35,1,1),'terrace':(4.7,-2.35,0,1),'landing':(-6.55,1.7,0,1),'bedroom':(-3.55,1.7,1,1),'en-suite':(1.75,1.7,1,1)}
}
# Lit glass-free front makes it possible to see the terrace. Keep the underlying level for upper panorama.
for level,z in [('ground',.24),('upper',3.24)]:
 for g,objects in groups.items():
  visible=g in ['site',level,'shell-'+level] or (level=='upper' and g=='ground')
  for o in objects:o.hide_render=not visible
 for rid,(x,y,dx,dy) in views[level].items():
  cam.location=(x,y,z+1.54)
  cam.rotation_euler=Vector((dx,dy,0)).to_track_quat('-Z','Y').to_euler()
  scene.render.filepath=OUT+'/'+level+'-'+rid+'.png'
  bpy.ops.render.render(write_still=True)
