"""Blender 4.5 authoring: one licensed A320 exterior, whole-pose RGBA renders.
Run: blender --background --factory-startup --python scripts/render-aircraft06b.py -- --preview
The AC3D source and immutable inventory are in art-source/aircraft06b/source.
"""
from pathlib import Path
import bpy, math, json, re, shlex, sys
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT=Path(__file__).resolve().parent.parent
SOURCE=ROOT/'art-source/aircraft06b/source/Models'
OUT=ROOT/'.cache/aircraft06b/renders';OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE_NEXT'
scene.render.resolution_x=1024;scene.render.resolution_y=640;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard';scene.view_settings.look='None'
scene.render.use_freestyle=True
ink=bpy.context.view_layer.freestyle_settings.linesets[0];ink.select_silhouette=True;ink.select_border=True;ink.select_crease=False;ink.select_material_boundary=False
ink.linestyle.color=(.025,.095,.16);ink.linestyle.thickness=1.9;ink.linestyle.alpha=.85
scene.world.color=(.65,.72,.82)
if hasattr(scene,'eevee'):scene.eevee.taa_render_samples=64

def empty(name,parent=None):
 o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=parent;return o
rig=empty('A320 canonical airframe');gear_roots=[];fans=[];inventory=[]
def material(name,color,metal=.0,rough=.5):
 # Illustrated paint, not PBR metal: cool painted shadows, controlled light
 # bands and ink silhouettes match the existing saturated landscape artwork.
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;n=m.node_tree.nodes;n.clear();links=m.node_tree.links
 diffuse=n.new('ShaderNodeBsdfDiffuse');diffuse.inputs['Color'].default_value=(1,1,1,1);diffuse.inputs['Roughness'].default_value=.5
 light=n.new('ShaderNodeShaderToRGB');links.new(diffuse.outputs[0],light.inputs[0])
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.interpolation='EASE';links.new(light.outputs[0],ramp.inputs[0])
 colors=[tuple(c*.48+t for c,t in zip(color,(.015,.055,.085))),tuple(min(1,c*.78+t) for c,t in zip(color,(.035,.065,.065))),tuple(min(1,c*1.04+t) for c,t in zip(color,(.035,.035,.015)))]
 ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1]);ramp.color_ramp.elements[0].position=.12;ramp.color_ramp.elements[0].color=(*colors[0],1)
 for position,c in zip([.37,.72],colors[1:]):ramp.color_ramp.elements.new(position).color=(*c,1)
 output=n.new('ShaderNodeEmission');output.name='Illustrated output';links.new(ramp.outputs[0],output.inputs['Color']);surface=n.new('ShaderNodeOutputMaterial');links.new(output.outputs[0],surface.inputs['Surface'])
 return m
white=material('MOPzania ceramic white',(.88,.93,.97),.12,.44)
blue=material('MOPzania deep blue',(.008,.10,.38),.16,.4)
glass=material('Cabin and flight-deck glazing',(.01,.04,.08),.35,.24)
metal=material('Landing gear anodized metal',(.46,.52,.57),.64,.33)
rubber=material('Landing gear rubber',(.025,.032,.04),.05,.82)
dark=material('Engine intake and fan',(.06,.09,.12),.55,.37)
edge=material('Control surfaces and door seams',(.55,.65,.72),.2,.45)

def ac(path,parent,offset=(0,0,0),label=None):
 """Read AC3D hierarchy, faces and object transforms without third-party add-ons.
 AC3D (X aft,Y up,Z left) -> Blender/FlightGear (X aft,Y right,Z up).
 Original surfaces are retained; commercial livery textures are not applied.
 """
 lines=path.read_text().splitlines();at=0;materials=[]
 while at<len(lines) and not lines[at].startswith('OBJECT '):
  if lines[at].startswith('MATERIAL '):materials.append(shlex.split(lines[at])[1])
  at+=1
 C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
 mount=empty(label or path.stem,parent);mount.location=offset
 def parse(owner):
  nonlocal at
  typ=lines[at].split()[1];at+=1;name=path.stem;verts=[];faces=[];mats=[];loc=(0,0,0);rot=Matrix.Identity(3);children=0
  while at<len(lines):
   parts=shlex.split(lines[at]);at+=1
   if not parts:continue
   key=parts[0]
   if key=='name':name=parts[1]
   elif key=='data':at+=1
   elif key=='loc':loc=C@Vector(map(float,parts[1:4]))
   elif key=='rot':rot=C@Matrix([list(map(float,parts[1+i*3:4+i*3])) for i in range(3)])@C.inverted()
   elif key=='numvert':
    for _ in range(int(parts[1])):verts.append(tuple(C@Vector(map(float,lines[at].split()))));at+=1
   elif key=='numsurf':
    for _ in range(int(parts[1])):
     mat=0
     while True:
      s=lines[at].split();at+=1
      if s[0]=='mat':mat=int(s[1])
      if s[0]=='refs':break
     refs=[]
     for _ in range(int(s[1])):refs.append(int(lines[at].split()[0]));at+=1
     if len(set(refs))>=3:faces.append(refs);mats.append(mat)
   elif key=='kids':children=int(parts[1]);break
  mesh=None
  if verts and faces:
   keep=[i for i,m in enumerate(mats) if m>=len(materials) or materials[m].lower()!='unvisible']
   mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],[faces[i] for i in keep]);mesh.update()
   palette=[white,blue,glass,metal,rubber,dark,edge];[mesh.materials.append(m) for m in palette]
   for polygon,i in zip(mesh.polygons,keep):
    text=(name+' '+(materials[mats[i]] if mats[i]<len(materials) else '')).lower()
    selected=2 if any(s in text for s in ['glass','window','windsheild','windshield']) else 4 if any(s in text for s in ['tire','tyre','rubber']) else 5 if any(s in text for s in ['intake','nozzle','fan','blade','exhaust']) else 1 if 'vstab' in str(path).lower() or 'sharklet' in str(path).lower() else 3 if 'landinggear' in str(path).lower() else 0
    polygon.material_index=selected;polygon.use_smooth=True
  obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj);obj.parent=owner;obj.location=loc;obj.rotation_euler=rot.to_euler()
  if name.endswith('.axis') or 'interior' in name.lower():obj.hide_render=True
  for _ in range(children):parse(obj)
  return obj
 objects_before=set(bpy.data.objects)
 parse(mount)
 inventory.append({'source':path.relative_to(ROOT).as_posix(),'objects':len(set(bpy.data.objects)-objects_before)})
 return mount

body=ac(SOURCE/'Fuselages/A320/res/fuselage.ac',rig,label='Fuselage')
ac(SOURCE/'Fuselages/A320/res/hstab.ac',rig,(34.1512207,0,0),'Horizontal stabilizer')
ac(SOURCE/'Fuselages/A320/res/vstab.ac',rig,(32.2535728,0,0),'Vertical stabilizer')
wings_mount=ac(SOURCE/'Wings/res/a320.wings.ac',rig,(15.28,0,-1.06019),'Wings')
sharklets_mount=ac(SOURCE/'Wings/a320.sharklets.ac',rig,(15.28,0,-1.06019),'Sharklets')
for side in [-1,1]:
 engine=empty(f'Engine mounting {side}',rig);engine.location=(13.6412088,side*5.755,-2.0771987);engine.rotation_euler.y=math.radians(2.2)
 ac(SOURCE/'Engines/Models/a320.nacelle.cfm.ac',engine,label=f'CFM nacelle {side}')
 ac(SOURCE/f'Engines/Models/a320.pylon.cfm.{"left" if side<0 else "right"}.ac',engine,label=f'Pylon {side}')
 fan=ac(SOURCE/'Engines/Models/cfm56.ac',engine,(.941,0,0),f'CFM fan {side}');fans.append(fan)
for name,x,y,z in [('left',20.3180764,-3.795,-3.9669424),('right',20.3180764,3.795,-3.9669424),('nose',7.83,0,-1.9306008)]:
 kind='nlg' if name=='nose' else 'mlg';part=kind if name=='nose' else kind+'.'+name
 gear=ac(SOURCE/f'LandingGears/res/a320.{part}.ac',rig,(x,y,z),'Gear '+name);gear_roots.append(gear)
 ac(SOURCE/f'LandingGears/res/a320.{kind}.tires.ac',gear,(-.3061469,0,-1.9329357) if name=='nose' else (0,0,0),'Tires '+name)
bpy.context.view_layer.update()
original_points=[o.matrix_world@Vector(p) for o in rig.children_recursive if o.type=='MESH' and not o.hide_render for p in o.bound_box]
original_lo=Vector([min(p[i] for p in original_points) for i in range(3)]);original_hi=Vector([max(p[i] for p in original_points) for i in range(3)])
original_dimensions=list(original_hi-original_lo);metre_scale=37.57/(original_hi.x-original_lo.x)
span_factor=35.8/metre_scale/(original_hi.y-original_lo.y)
for mount in [wings_mount,sharklets_mount]:
 for obj in mount.children_recursive:
  if obj.type!='MESH':continue
  matrix=obj.matrix_world.copy();inverse=matrix.inverted()
  for vertex in obj.data.vertices:
   point=matrix@vertex.co;point.y*=span_factor;vertex.co=inverse@point
def ground_contact(group):
 points=[o.matrix_world@v.co for o in group.children_recursive if o.type=='MESH' and not o.hide_render for v in o.data.vertices]
 floor=min(p.z for p in points);bottom=[p for p in points if p.z<=floor+.002]
 return sum(bottom,Vector())/len(bottom)
contacts={g.name:ground_contact(g) for g in gear_roots};floor=original_hi.z-11.76/metre_scale
# FlightGear's unloaded strut meshes need a static on-ground rig pose. Align
# actual wheel tangencies, then project those vertices instead of old pivots.
for gear in gear_roots:
 dz=floor-contacts[gear.name].z;gear.location.z+=dz;contacts[gear.name].z+=dz
bpy.context.view_layer.update()
mesh_objects=[o for o in rig.children_recursive if o.type=='MESH' and not o.hide_render]
points=[o.matrix_world@Vector(p) for o in mesh_objects for p in o.bound_box]
lo=Vector([min(p[i] for p in points) for i in range(3)]);hi=Vector([max(p[i] for p in points) for i in range(3)])
native_dimensions=list(hi-lo);scale=37.57/(hi.x-lo.x)
for obj in rig.children:obj.location.x-=(hi.x+lo.x)/2
rig.scale=(scale,scale,scale)
bpy.context.view_layer.update()
main=contacts['Gear right']-Vector(((hi.x+lo.x)/2,0,0));nose=contacts['Gear nose']-Vector(((hi.x+lo.x)/2,0,0))

camera_data=bpy.data.cameras.new('Calibrated illustrated camera');camera=bpy.data.objects.new('Calibrated illustrated camera',camera_data);scene.collection.objects.link(camera);scene.camera=camera
camera.location=(17,70,18);target=Vector((0,0,1.1));camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=43.5
def area(name,position,power,size):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=position;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('Sunlit soft key',(-24,35,55),19000,35);area('Sky fill',(15,-35,28),11000,40);area('Warm rim',(30,10,30),9000,28)
beacon_material=material('Red anti-collision beacon',(.8,.025,.015),0,.35)
beacon_bsdf=beacon_material.node_tree.nodes.get('Illustrated output')
bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=6,radius=.065,location=(0,0,2.1));beacon=bpy.context.object;beacon.name='Anti-collision beacon';beacon.parent=rig;beacon.data.materials.append(beacon_material)

def project(point):
 p=world_to_camera_view(scene,camera,rig.matrix_world@point);return [p.x*1024,(1-p.y)*640]
base_hidden={o:o.hide_render for o in rig.children_recursive}
def pose(index,source):
 scene.frame_set(1+round(sum(p['holdMs'] for p in old['poses'][:index])*.06))
 phase=source['phase'];group=[i for i,p in enumerate(old['poses']) if p['phase']==phase];t=(index-group[0])/max(1,len(group)-1)
 pitch=(1+6*t) if phase=='rotate' else (7+4*t) if phase=='lift-off' else (11+3*t) if phase=='climb' else 0
 yaw=-12 if phase=='parked' else -12*(1-t) if phase=='taxi' else 0
 rig.rotation_euler=(0,math.radians(pitch),math.radians(yaw))
 retract=max(0,min(1,(t-.22)/.64)) if phase=='climb' else 0
 for g in gear_roots:
  g.rotation_euler.x=math.radians(retract*(85 if g.location.y<0 else -85)) if 'nose' not in g.name else 0
  g.rotation_euler.y=math.radians(-90*retract) if 'nose' in g.name else 0
  for child in g.children_recursive:child.hide_render=base_hidden[child] or retract>.98
 # Complete poses differ through actual turning, attitude, gear and fan geometry.
 for fan in fans:
  for o in fan.children_recursive:
   if o.type=='MESH' and any(s in o.name.lower() for s in ['fan','blade']):o.rotation_euler.x=math.radians(index*21)
 beacon_bsdf.inputs['Strength'].default_value=.4+1.6*(.5+.5*math.sin(index*.71))**4
 rig.keyframe_insert('rotation_euler')
 for g in gear_roots:
  g.keyframe_insert('rotation_euler')
  for child in g.children_recursive:child.keyframe_insert('hide_render')
 bpy.context.view_layer.update()
 scene.render.filepath=str(OUT/f'{index:03}.png');bpy.ops.render.render(write_still=True)
 return dict(index=index,phase=phase,pitch=pitch,yaw=yaw,gearRetraction=retract,mainGear=project(main),noseGear=project(nose))

timing_path=ROOT/'art-source/aircraft06b/TIMING.json'
if not timing_path.exists():
 original=json.loads((ROOT/'public/assets/airport43/flight.json').read_text(encoding='utf8'))
 timing_path.write_text(json.dumps({'poses':[{k:p[k] for k in ['phase','label','route','from','to','holdMs','onGround']} for p in original['poses']]},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
old=json.loads(timing_path.read_text(encoding='utf8'));scene.render.fps=60;scene.frame_end=1+round(sum(p['holdMs'] for p in old['poses'])*.06)
indices=[0,35,65,77,90,103] if '--preview' in sys.argv else list(range(104))
calibration=[pose(i,old['poses'][i]) for i in indices]
(OUT.parent/'render-calibration.json').write_text(json.dumps(dict(method='Whole exterior AC3D geometry; Blender Eevee, calibrated orthographic projection. Illustrated light ramps and navy ink silhouettes; no PBR metallic finish, runtime 3D or flat sprite rotations.',style='MOPzania illustrated blue/white, painted shadows and ink contours',renderSize=[1024,640],samples=64,sourceDimensions=original_dimensions,authoredDimensionsMetres=[v*scale for v in native_dimensions],uniformMetreScale=scale,wingSpanCorrection=span_factor,groundRig='Loaded struts and actual wheel tangencies aligned to official total height; no 2D scaling deformation.',referenceDimensions={'length':37.57,'span':35.8,'height':11.76},renders=calibration,sourceInventory=inventory),indent=2)+'\n',encoding='utf8')
if '--preview' not in sys.argv:
 bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art-source/aircraft06b/a320-production.blend'))
